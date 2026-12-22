/**
 * KINETIC ATLAS 3D — X-Ray Biomechanical Male Rig with Internal Skeleton & 31 Glowing Muscle Fibers
 *
 * Three synchronized anatomical layers:
 *  1. Outer Sculpted Male Body Shell (switchable: Translucent X-Ray Fresnel Glass vs Solid Pearl)
 *  2. Internal 3D Anatomical Skeleton (spine, ribcage, clavicles, pelvis, humeri, radii, femurs, tibiae)
 *  3. 31 Individual Internal 3D Anatomical Muscle Bellies with Custom GLSL Fiber-Tension Shaders
 *     that glow from inside the body and bulge subtly during peak contraction.
 */

import * as THREE from 'three';

export const RIG_LEN = {
  torso: 0.50,
  neckHead: 0.27,
  upperArm: 0.30,
  forearm: 0.27,
  thigh: 0.43,
  shin: 0.41,
  foot: 0.16,
  shoulderHalf: 0.215,
  hipHalf: 0.102
};

/**
 * Custom GLSL Translucent X-Ray Fresnel Skin Shader (zero orange — sleek ice/cyan rim glow)
 * Clear facing camera so internal muscles & skeleton shine through; luminous contour along rim.
 */
export function createXRaySkinMaterial(rimHex = '#38bdf8') {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    uniforms: {
      uBaseColor: { value: new THREE.Color('#cbd5e1') },
      uRimColor: { value: new THREE.Color(rimHex) },
      uOpacity: { value: 1.0 }
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uBaseColor;
      uniform vec3 uRimColor;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float ndv = abs(dot(normalize(vNormal), normalize(vView)));
        float fresnel = pow(1.0 - ndv, 2.35);
        vec3 col = mix(uBaseColor, uRimColor, fresnel * 0.82);
        float key = 0.72 + 0.28 * max(dot(normalize(vNormal), normalize(vec3(0.35, 0.7, 0.65))), 0.0);
        float alpha = (0.08 + 0.56 * fresnel) * uOpacity;
        gl_FragColor = vec4(col * key, alpha);
      }
    `
  });
}

/**
 * Custom GLSL Animated Internal Muscle-Fiber & Tension Shader
 * Renders anatomical striations & flowing luminous activation pulses inside the X-Ray body!
 */
export function createMuscleFiberMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uBaseCol: { value: new THREE.Color('#8da2bf') },
      uGlowCol: { value: new THREE.Color('#00f0ff') },
      uCoreCol: { value: new THREE.Color('#e0faff') },
      uActivation: { value: 0.0 },
      uTension: { value: 0.0 },
      uTime: { value: 0.0 },
      uHover: { value: 0.0 },
      uSelected: { value: 0.0 }
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vLocalPos;
      varying vec2 vUv;
      void main() {
        vLocalPos = position;
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uBaseCol;
      uniform vec3 uGlowCol;
      uniform vec3 uCoreCol;
      uniform float uActivation;
      uniform float uTension;
      uniform float uTime;
      uniform float uHover;
      uniform float uSelected;
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vLocalPos;
      varying vec2 vUv;

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vView);
        vec3 L1 = normalize(vec3(0.45, 0.75, 0.6));
        vec3 L2 = normalize(vec3(-0.6, 0.2, -0.7));

        float diff = max(dot(N, L1), 0.0) * 0.72 + max(dot(N, L2), 0.0) * 0.25 + 0.28;
        float fresnel = pow(1.0 - abs(dot(N, V)), 2.2);

        // Longitudinal muscle-fiber striation texture + animated contraction energy wave
        float fiberLines = 0.5 + 0.5 * sin(vUv.x * 58.0 + sin(vUv.y * 12.0) * 1.4);
        float tensionWave = 0.5 + 0.5 * sin(vUv.y * 16.0 - uTime * 5.2);

        float act = clamp(uActivation, 0.0, 1.0);
        float activeGlow = act * (0.55 + 0.45 * uTension);

        // Inactive muscle: cool dark-titanium anatomical fiber silhouette inside the X-Ray body
        vec3 inactiveCol = uBaseCol * diff * (0.86 + 0.14 * fiberLines);

        // Active glowing muscle: vibrant bioluminescent core + glowing striations + fresnel rim
        vec3 activeCol = mix(uGlowCol, uCoreCol, activeGlow * (0.28 + 0.32 * tensionWave * fiberLines));
        activeCol *= (0.72 + 0.55 * diff + 0.45 * activeGlow);
        activeCol += uGlowCol * fresnel * (0.65 + 0.6 * activeGlow);

        vec3 finalCol = mix(inactiveCol, activeCol, smoothstep(0.02, 0.22, act));
        if (uSelected > 0.5) {
          finalCol += uCoreCol * fresnel * 0.55;
        }
        if (uHover > 0.5) {
          finalCol += uGlowCol * (0.24 + 0.35 * fresnel);
        }

        gl_FragColor = vec4(finalCol, 1.0);
      }
    `
  });
}

function createSculptedLimbGeo(pointsXZ, radialSegs = 22) {
  const rings = pointsXZ.length;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i < rings; i++) {
    const [y, rx, rz, zOff = 0] = pointsXZ[i];
    const v = i / (rings - 1);
    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const theta = u * Math.PI * 2;
      positions.push(Math.cos(theta) * rx, y, Math.sin(theta) * rz + zOff);
      uvs.push(u, v);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < rings - 1; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = a + stride;
      indices.push(a, a + 1, b);
      indices.push(a + 1, b + 1, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createMuscleBellyGeo(rx, ry, rz, taperTop = 0.72, taperBot = 0.72, flattenBack = false) {
  const geo = new THREE.SphereGeometry(1, 20, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const t = y > 0 ? THREE.MathUtils.lerp(1, taperTop, y) : THREE.MathUtils.lerp(1, taperBot, -y);
    x *= rx * t;
    y *= ry;
    z *= rz * t;
    if (flattenBack && z < 0) z *= 0.48;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createAthleticMaleRig({ castShadow = true, xrayDefault = true } = {}) {
  const root = new THREE.Group();
  root.name = 'AthleticMaleRig';

  const xraySkinMat = createXRaySkinMaterial('#38bdf8');
  const solidSkinMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#dde6f3'),
    roughness: 0.44,
    metalness: 0.06,
    clearcoat: 0.16,
    clearcoatRoughness: 0.42,
    sheen: 0.32,
    sheenColor: new THREE.Color('#ffffff')
  });

  const boneMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#cbd5e1'),
    roughness: 0.62,
    metalness: 0.12,
    transparent: true,
    opacity: 0.42
  });

  const jointRingMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#38bdf8'),
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide
  });

  const shoeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1c2638'),
    roughness: 0.5,
    metalness: 0.2
  });

  const skinMeshes = [];
  const boneGroupMeshes = [];
  const muscleMap = new Map();
  const clickableMeshes = [];

  function addSkinMesh(geo, parent) {
    const m = new THREE.Mesh(geo, xrayDefault ? xraySkinMat : solidSkinMat);
    m.renderOrder = 3;
    m.castShadow = !xrayDefault && castShadow;
    m.receiveShadow = true;
    parent.add(m);
    skinMeshes.push(m);
    return m;
  }

  function addBoneMesh(geo, parent, pos = [0, 0, 0], rot = [0, 0, 0]) {
    const m = new THREE.Mesh(geo, boneMat);
    m.position.set(pos[0], pos[1], pos[2]);
    m.rotation.set(rot[0], rot[1], rot[2]);
    m.renderOrder = 1;
    parent.add(m);
    boneGroupMeshes.push(m);
    return m;
  }

  function registerMuscle(id, mesh, parent) {
    let entry = muscleMap.get(id);
    if (!entry) {
      entry = { id, material: createMuscleFiberMaterial(), meshes: [] };
      muscleMap.set(id, entry);
    }
    mesh.material = entry.material;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    mesh.renderOrder = 2;
    mesh.userData.muscleId = id;
    parent.add(mesh);
    entry.meshes.push({ mesh, baseScale: mesh.scale.clone() });
    clickableMeshes.push(mesh);
    return mesh;
  }

  function addBilateralMuscle(id, geo, pos, rot, parent) {
    for (const side of [1, -1]) {
      const m = new THREE.Mesh(geo);
      m.position.set(pos[0] * side, pos[1], pos[2]);
      if (rot) m.rotation.set(rot[0], rot[1] * side, rot[2] * side);
      registerMuscle(id, m, parent);
    }
  }

  // =========================================================================
  // 1. TORSO, PELVIS & INTERNAL SKELETON (Spine, Ribcage, Clavicles, Pelvis)
  // =========================================================================
  const torso = new THREE.Group();
  root.add(torso);

  // Outer sculpted male torso shell (slightly inflated around internal muscles!)
  const torsoShellGeo = createSculptedLimbGeo([
    [-0.085, 0.145, 0.115, -0.004],
    [-0.02,  0.175, 0.132, -0.002],
    [0.05,   0.168, 0.122,  0.002],
    [0.13,   0.152, 0.114,  0.004],
    [0.22,   0.162, 0.124,  0.006],
    [0.32,   0.194, 0.138,  0.006],
    [0.42,   0.220, 0.136,  0.002],
    [0.49,   0.198, 0.116, -0.002],
    [0.53,   0.098, 0.080, -0.004]
  ], 28);
  addSkinMesh(torsoShellGeo, torso);

  // Internal Spine Column (segmented vertebrae)
  addBoneMesh(new THREE.CylinderGeometry(0.020, 0.024, 0.48, 12), torso, [0, 0.25, -0.045]);
  // Internal Ribcage Rings
  for (let r = 0; r < 5; r++) {
    const ry = 0.25 + r * 0.044;
    const rad = 0.118 + Math.sin((r / 4) * Math.PI) * 0.022;
    const rib = new THREE.TorusGeometry(rad, 0.0085, 8, 22);
    const m = addBoneMesh(rib, torso, [0, ry, 0.002], [Math.PI / 2, 0, 0]);
    m.scale.set(1.08, 0.72, 1);
  }
  // Sternum & Clavicles
  addBoneMesh(new THREE.BoxGeometry(0.028, 0.16, 0.014), torso, [0, 0.36, 0.088]);
  for (const side of [1, -1]) {
    addBoneMesh(new THREE.CylinderGeometry(0.009, 0.010, 0.19, 8), torso, [0.098 * side, 0.462, 0.048], [0, 0, (Math.PI / 2 - 0.12) * side]);
  }
  // Internal Pelvis Ring
  const pelvisRing = addBoneMesh(new THREE.TorusGeometry(0.102, 0.018, 10, 22), torso, [0, 0.01, -0.008], [Math.PI / 2 + 0.15, 0, 0]);
  pelvisRing.scale.set(1.22, 0.75, 1);

  // --- INTERNAL TORSO MUSCLES (Nestled cleanly inside outer X-Ray shell!) ---
  addBilateralMuscle('upper-chest', createMuscleBellyGeo(0.080, 0.039, 0.034, 0.8, 0.95, true), [0.084, 0.430, 0.088], [-0.14, 0.24, -0.1], torso);
  addBilateralMuscle('mid-lower-chest', createMuscleBellyGeo(0.086, 0.056, 0.040, 0.95, 0.78, true), [0.086, 0.358, 0.094], [0.1, 0.24, 0.05], torso);

  addBilateralMuscle('upper-abs', createMuscleBellyGeo(0.034, 0.032, 0.022, 0.9, 0.9, true), [0.039, 0.264, 0.092], [0, 0.1, 0], torso);
  addBilateralMuscle('upper-abs', createMuscleBellyGeo(0.033, 0.032, 0.022, 0.9, 0.9, true), [0.038, 0.198, 0.090], [0, 0.1, 0], torso);
  addBilateralMuscle('lower-abs', createMuscleBellyGeo(0.032, 0.032, 0.021, 0.92, 0.85, true), [0.036, 0.134, 0.089], [0, 0.1, 0], torso);
  addBilateralMuscle('lower-abs', createMuscleBellyGeo(0.028, 0.044, 0.019, 0.95, 0.55, true), [0.030, 0.068, 0.088], [0.06, 0.1, -0.06], torso);

  addBilateralMuscle('obliques', createMuscleBellyGeo(0.032, 0.104, 0.052, 0.85, 0.85), [0.124, 0.178, 0.042], [0, -0.45, -0.08], torso);
  addBilateralMuscle('hip-flexors', createMuscleBellyGeo(0.044, 0.050, 0.034, 0.85, 0.72), [0.114, 0.024, 0.068], [0.15, 0.45, -0.22], torso);
  addBilateralMuscle('upper-traps', createMuscleBellyGeo(0.076, 0.042, 0.054, 0.65, 0.95), [0.086, 0.498, -0.022], [0.18, -0.18, -0.42], torso);
  addBilateralMuscle('mid-traps', createMuscleBellyGeo(0.066, 0.080, 0.034, 0.88, 0.82), [0.060, 0.402, -0.098], [0, -0.16, 0.06], torso);
  addBilateralMuscle('lower-traps', createMuscleBellyGeo(0.046, 0.076, 0.028, 0.98, 0.48), [0.038, 0.276, -0.095], [0, -0.12, 0.16], torso);
  addBilateralMuscle('lats', createMuscleBellyGeo(0.054, 0.128, 0.056, 0.92, 0.58), [0.138, 0.310, -0.048], [0.06, 0.52, -0.18], torso);
  addBilateralMuscle('lower-back', createMuscleBellyGeo(0.042, 0.072, 0.032, 0.82, 0.85), [0.044, 0.132, -0.086], [0, -0.1, 0], torso);
  addBilateralMuscle('glute-med', createMuscleBellyGeo(0.060, 0.042, 0.050, 0.8, 0.92), [0.114, 0.040, -0.060], [0, 0.52, -0.12], torso);
  addBilateralMuscle('glute-max', createMuscleBellyGeo(0.078, 0.080, 0.068, 0.88, 0.82), [0.080, -0.036, -0.082], [-0.08, 0.18, 0.04], torso);

  // =========================================================================
  // 2. NECK & SCULPTED MALE HEAD
  // =========================================================================
  const headGroup = new THREE.Group();
  root.add(headGroup);

  addBoneMesh(new THREE.CylinderGeometry(0.017, 0.020, 0.12, 10), headGroup, [0, 0.05, -0.012]);
  addBoneMesh(new THREE.SphereGeometry(0.058, 14, 12), headGroup, [0, 0.195, -0.004]);

  const headShellGeo = createSculptedLimbGeo([
    [-0.01, 0.066, 0.064, 0],
    [0.055, 0.058, 0.058, 0.002],
    [0.092, 0.048, 0.058, 0.022], // chin
    [0.122, 0.068, 0.080, 0.016], // strong jawline
    [0.160, 0.078, 0.090, 0.010], // cheekbones
    [0.200, 0.084, 0.096, 0.004], // brow
    [0.244, 0.080, 0.093, -0.002],
    [0.278, 0.054, 0.064, -0.005],
    [0.292, 0.004, 0.004, -0.005]
  ], 24);
  addSkinMesh(headShellGeo, headGroup);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.044, 8), xrayDefault ? xraySkinMat : solidSkinMat);
  nose.position.set(0, 0.165, 0.093);
  nose.rotation.x = 0.25;
  nose.renderOrder = 3;
  headGroup.add(nose);
  skinMeshes.push(nose);

  // =========================================================================
  // 3. LEFT & RIGHT ARMS (X-Ray Shell + Internal Humerus/Forearm Bones + Muscles)
  // =========================================================================
  function buildArm(side) {
    const upper = new THREE.Group();
    const lower = new THREE.Group();
    root.add(upper, lower);

    // Outer X-Ray upper arm shell
    const uShell = createSculptedLimbGeo([
      [0.04,  0.054, 0.056, 0],
      [-0.01, 0.070, 0.068, 0],
      [-0.10, 0.064, 0.064, 0],
      [-0.19, 0.060, 0.060, 0],
      [-0.27, 0.050, 0.050, 0],
      [-0.31, 0.044, 0.044, 0]
    ], 20);
    addSkinMesh(uShell, upper);

    // Internal Humerus bone + shoulder/elbow joint spheres
    addBoneMesh(new THREE.CylinderGeometry(0.014, 0.013, 0.28, 10), upper, [0, -0.15, 0]);
    addBoneMesh(new THREE.SphereGeometry(0.022, 12, 10), upper, [0, -0.01, 0]);
    const jRing = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.003, 6, 20), jointRingMat);
    jRing.position.set(0, -0.30, 0);
    jRing.rotation.x = Math.PI / 2;
    upper.add(jRing);
    boneGroupMeshes.push(jRing);

    // Internal Shoulder & Arm Muscles
    const fDelt = new THREE.Mesh(createMuscleBellyGeo(0.034, 0.058, 0.036, 0.8, 0.65));
    fDelt.position.set(0.010 * side, -0.022, 0.038);
    fDelt.rotation.set(0.14, 0.3 * side, -0.1 * side);
    registerMuscle('front-delts', fDelt, upper);

    const sDelt = new THREE.Mesh(createMuscleBellyGeo(0.038, 0.068, 0.040, 0.82, 0.58));
    sDelt.position.set(0.034 * side, -0.026, 0.002);
    sDelt.rotation.set(0, 0, -0.12 * side);
    registerMuscle('side-delts', sDelt, upper);

    const rDelt = new THREE.Mesh(createMuscleBellyGeo(0.034, 0.058, 0.038, 0.8, 0.65));
    rDelt.position.set(0.012 * side, -0.022, -0.038);
    rDelt.rotation.set(-0.14, -0.3 * side, -0.1 * side);
    registerMuscle('rear-delts', rDelt, upper);

    const bLong = new THREE.Mesh(createMuscleBellyGeo(0.026, 0.084, 0.029, 0.72, 0.68));
    bLong.position.set(0.016 * side, -0.165, 0.032);
    registerMuscle('biceps-long', bLong, upper);

    const bShort = new THREE.Mesh(createMuscleBellyGeo(0.025, 0.080, 0.028, 0.74, 0.68));
    bShort.position.set(-0.014 * side, -0.165, 0.030);
    registerMuscle('biceps-short', bShort, upper);

    const tLat = new THREE.Mesh(createMuscleBellyGeo(0.028, 0.080, 0.031, 0.72, 0.68));
    tLat.position.set(0.018 * side, -0.155, -0.032);
    registerMuscle('triceps-lateral', tLat, upper);

    const tLong = new THREE.Mesh(createMuscleBellyGeo(0.028, 0.090, 0.033, 0.78, 0.65));
    tLong.position.set(-0.014 * side, -0.162, -0.034);
    registerMuscle('triceps-long', tLong, upper);

    // Forearm Shell + Radius/Ulna + Forearm Muscles + Hand
    const fShell = createSculptedLimbGeo([
      [0.01,  0.044, 0.044, 0],
      [-0.06, 0.052, 0.050, 0],
      [-0.14, 0.045, 0.043, 0],
      [-0.22, 0.035, 0.032, 0],
      [-0.28, 0.031, 0.027, 0]
    ], 18);
    addSkinMesh(fShell, lower);

    addBoneMesh(new THREE.CylinderGeometry(0.010, 0.009, 0.25, 8), lower, [0.008 * side, -0.135, 0]);
    addBoneMesh(new THREE.CylinderGeometry(0.010, 0.008, 0.25, 8), lower, [-0.008 * side, -0.135, -0.004]);

    const fFlex = new THREE.Mesh(createMuscleBellyGeo(0.031, 0.084, 0.025, 0.82, 0.52));
    fFlex.position.set(0.004 * side, -0.115, 0.023);
    registerMuscle('forearms', fFlex, lower);

    const fExt = new THREE.Mesh(createMuscleBellyGeo(0.031, 0.082, 0.025, 0.82, 0.52));
    fExt.position.set(0.006 * side, -0.115, -0.023);
    registerMuscle('forearm-extensors', fExt, lower);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), xrayDefault ? xraySkinMat : solidSkinMat);
    hand.scale.set(0.74, 1.32, 0.58);
    hand.position.set(0, -0.305, 0.005);
    hand.renderOrder = 3;
    lower.add(hand);
    skinMeshes.push(hand);

    return { upper, lower };
  }

  const lArm = buildArm(1);
  const rArm = buildArm(-1);

  // =========================================================================
  // 4. LEFT & RIGHT LEGS (X-Ray Shell + Internal Femur/Tibia + Muscles + Shoe)
  // =========================================================================
  function buildLeg(side) {
    const thigh = new THREE.Group();
    const shin = new THREE.Group();
    const foot = new THREE.Group();
    root.add(thigh, shin, foot);

    const tShell = createSculptedLimbGeo([
      [0.04,  0.084, 0.086, 0],
      [-0.07, 0.104, 0.104, 0.004],
      [-0.19, 0.095, 0.096, 0.006],
      [-0.32, 0.079, 0.081, 0.004],
      [-0.42, 0.064, 0.066, 0.002],
      [-0.45, 0.058, 0.060, 0]
    ], 22);
    addSkinMesh(tShell, thigh);

    // Internal Femur + Patella + Knee Ring
    addBoneMesh(new THREE.CylinderGeometry(0.019, 0.017, 0.40, 10), thigh, [0, -0.21, 0]);
    addBoneMesh(new THREE.SphereGeometry(0.026, 12, 10), thigh, [0, -0.425, 0.020]);
    const kRing = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.0035, 6, 22), jointRingMat);
    kRing.position.set(0, -0.43, 0);
    kRing.rotation.x = Math.PI / 2;
    thigh.add(kRing);
    boneGroupMeshes.push(kRing);

    // Internal Thigh Muscles
    const qOut = new THREE.Mesh(createMuscleBellyGeo(0.042, 0.160, 0.048, 0.8, 0.65));
    qOut.position.set(0.048 * side, -0.205, 0.036);
    registerMuscle('quads-outer', qOut, thigh);

    const qMid = new THREE.Mesh(createMuscleBellyGeo(0.036, 0.156, 0.040, 0.85, 0.68));
    qMid.position.set(0.004 * side, -0.195, 0.060);
    registerMuscle('quads-center', qMid, thigh);

    const qIn = new THREE.Mesh(createMuscleBellyGeo(0.036, 0.078, 0.038, 0.72, 0.85));
    qIn.position.set(-0.034 * side, -0.320, 0.044);
    registerMuscle('quads-inner', qIn, thigh);

    const add = new THREE.Mesh(createMuscleBellyGeo(0.040, 0.122, 0.044, 0.92, 0.56));
    add.position.set(-0.050 * side, -0.148, 0.010);
    registerMuscle('adductors', add, thigh);

    const hOut = new THREE.Mesh(createMuscleBellyGeo(0.038, 0.150, 0.042, 0.85, 0.64));
    hOut.position.set(0.034 * side, -0.215, -0.052);
    registerMuscle('hamstrings-outer', hOut, thigh);

    const hIn = new THREE.Mesh(createMuscleBellyGeo(0.038, 0.148, 0.042, 0.85, 0.64));
    hIn.position.set(-0.028 * side, -0.215, -0.054);
    registerMuscle('hamstrings-inner', hIn, thigh);

    // Shin Shell + Tibia + Shin/Calf Muscles
    const sShell = createSculptedLimbGeo([
      [0.02,  0.058, 0.060, 0],
      [-0.08, 0.066, 0.068, -0.004],
      [-0.17, 0.062, 0.066, -0.006],
      [-0.28, 0.049, 0.051, -0.002],
      [-0.38, 0.040, 0.042, 0],
      [-0.41, 0.038, 0.040, 0]
    ], 20);
    addSkinMesh(sShell, shin);

    addBoneMesh(new THREE.CylinderGeometry(0.015, 0.012, 0.38, 10), shin, [0, -0.20, 0.006]);

    const tib = new THREE.Mesh(createMuscleBellyGeo(0.024, 0.118, 0.026, 0.76, 0.52));
    tib.position.set(0.020 * side, -0.175, 0.038);
    registerMuscle('tibialis', tib, shin);

    const gastroc = new THREE.Mesh(createMuscleBellyGeo(0.044, 0.092, 0.040, 0.78, 0.68));
    gastroc.position.set(0.0, -0.128, -0.038);
    registerMuscle('calves-gastroc', gastroc, shin);

    const soleus = new THREE.Mesh(createMuscleBellyGeo(0.035, 0.084, 0.031, 0.88, 0.50));
    soleus.position.set(0.0, -0.258, -0.030);
    registerMuscle('calves-soleus', soleus, shin);

    // Sleek Athletic Training Shoe
    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.128, 8, 14), shoeMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.scale.set(1.12, 1.0, 0.78);
    shoe.position.set(0, -0.022, 0.052);
    shoe.castShadow = castShadow;
    shoe.receiveShadow = true;
    foot.add(shoe);

    return { thigh, shin, foot };
  }

  const lLeg = buildLeg(1);
  const rLeg = buildLeg(-1);

  // =========================================================================
  // 5. SHELL MODE TOGGLE (X-Ray Glass vs Solid Athlete) & ORTHONORMAL POSE
  // =========================================================================
  function setXRayMode(enabled) {
    // X-Ray ON: Translucent holographic glass male skin + internal skeleton + glowing internal muscles
    // X-Ray OFF: Pure anatomical muscle figure (clean dark-titanium muscles & blazing active targets, zero shell clipping!)
    for (const m of skinMeshes) {
      m.material = xraySkinMat;
      m.visible = enabled;
      m.castShadow = false;
    }
    for (const b of boneGroupMeshes) {
      b.visible = true;
    }
  }

  const _y = new THREE.Vector3();
  const _x = new THREE.Vector3();
  const _z = new THREE.Vector3();
  const _m = new THREE.Matrix4();

  function orientPart(group, origin, upVec, frontHint) {
    group.position.copy(origin);
    _y.copy(upVec);
    if (_y.lengthSq() < 1e-6) _y.set(0, 1, 0);
    else _y.normalize();

    _x.crossVectors(_y, frontHint);
    if (_x.lengthSq() < 1e-5) {
      const alt = Math.abs(_y.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1);
      _x.crossVectors(_y, alt);
    }
    _x.normalize();
    _z.crossVectors(_x, _y).normalize();

    _m.makeBasis(_x, _y, _z);
    group.quaternion.setFromRotationMatrix(_m);
  }

  function applyPose(p) {
    const upTorso = p.shoulderCenter.clone().sub(p.pelvis);
    const torsoFront = p.frontDir || new THREE.Vector3(0, 0, 1);
    orientPart(torso, p.pelvis, upTorso, torsoFront);

    const upHead = p.headTop.clone().sub(p.neckBase);
    orientPart(headGroup, p.neckBase, upHead, p.headFront || torsoFront);

    orientPart(lArm.upper, p.lShoulder, p.lShoulder.clone().sub(p.lElbow), p.lArmFront || torsoFront);
    orientPart(lArm.lower, p.lElbow,    p.lElbow.clone().sub(p.lHand),     p.lForearmFront || p.lArmFront || torsoFront);
    orientPart(rArm.upper, p.rShoulder, p.rShoulder.clone().sub(p.rElbow), p.rArmFront || torsoFront);
    orientPart(rArm.lower, p.rElbow,    p.rElbow.clone().sub(p.rHand),     p.rForearmFront || p.rArmFront || torsoFront);

    orientPart(lLeg.thigh, p.lHip,  p.lHip.clone().sub(p.lKnee),  p.lLegFront || torsoFront);
    orientPart(lLeg.shin,  p.lKnee, p.lKnee.clone().sub(p.lAnkle), p.lShinFront || p.lLegFront || torsoFront);
    orientPart(rLeg.thigh, p.rHip,  p.rHip.clone().sub(p.rKnee),  p.rLegFront || torsoFront);
    orientPart(rLeg.shin,  p.rKnee, p.rKnee.clone().sub(p.rAnkle), p.rShinFront || p.rLegFront || torsoFront);

    orientPart(lLeg.foot, p.lAnkle, p.lKnee.clone().sub(p.lAnkle), p.lToe.clone().sub(p.lAnkle));
    orientPart(rLeg.foot, p.rAnkle, p.rKnee.clone().sub(p.rAnkle), p.rToe.clone().sub(p.rAnkle));
  }

  function applyNeutralPose(breath = 0) {
    const b = Math.sin(breath) * 0.007;
    applyPose({
      pelvis: new THREE.Vector3(0, 0.93, 0),
      shoulderCenter: new THREE.Vector3(0, 1.43 + b, 0),
      neckBase: new THREE.Vector3(0, 1.44 + b, -0.005),
      headTop: new THREE.Vector3(0, 1.73 + b, -0.005),
      lShoulder: new THREE.Vector3(0.22, 1.41 + b, 0),
      rShoulder: new THREE.Vector3(-0.22, 1.41 + b, 0),
      lElbow: new THREE.Vector3(0.285, 1.12 + b * 0.5, -0.01),
      rElbow: new THREE.Vector3(-0.285, 1.12 + b * 0.5, -0.01),
      lHand: new THREE.Vector3(0.34, 0.86 + b * 0.3, 0.03),
      rHand: new THREE.Vector3(-0.34, 0.86 + b * 0.3, 0.03),
      lHip: new THREE.Vector3(0.105, 0.90, 0),
      rHip: new THREE.Vector3(-0.105, 0.90, 0),
      lKnee: new THREE.Vector3(0.115, 0.48, 0.015),
      rKnee: new THREE.Vector3(-0.115, 0.48, 0.015),
      lAnkle: new THREE.Vector3(0.125, 0.065, 0),
      rAnkle: new THREE.Vector3(-0.125, 0.065, 0),
      lToe: new THREE.Vector3(0.145, 0.055, 0.16),
      rToe: new THREE.Vector3(-0.145, 0.055, 0.16),
      frontDir: new THREE.Vector3(0, 0, 1)
    });
  }

  function updateMuscleHighlights({
    levels = {},
    selectedId = null,
    hoveredId = null,
    tensionWave = 1.0,
    elapsed = 0,
    themeColors
  }) {
    xraySkinMat.uniforms.uRimColor.value.set(themeColors.bright);
    jointRingMat.color.set(themeColors.bright);

    const cLow = new THREE.Color(themeColors.low);
    const cMid = new THREE.Color(themeColors.mid);
    const cHigh = new THREE.Color(themeColors.high);

    for (const [id, entry] of muscleMap.entries()) {
      const lvl = levels[id] || 0;
      const u = entry.material.uniforms;
      u.uTime.value = elapsed;
      u.uActivation.value = lvl;
      u.uTension.value = tensionWave;
      u.uSelected.value = id === selectedId ? 1.0 : 0.0;
      u.uHover.value = id === hoveredId ? 1.0 : 0.0;

      if (lvl >= 0.74) u.uGlowCol.value.copy(cHigh);
      else if (lvl >= 0.48) u.uGlowCol.value.copy(cMid);
      else u.uGlowCol.value.copy(cLow);

      // Subtle physical contraction pump on activated muscles!
      const pump = lvl > 0.05 ? 1 + lvl * tensionWave * 0.095 : (id === hoveredId ? 1.04 : 1.0);
      for (const item of entry.meshes) {
        item.mesh.scale.set(
          item.baseScale.x * pump,
          item.baseScale.y,
          item.baseScale.z * pump
        );
      }
    }
  }

  applyNeutralPose(0);

  return {
    root,
    muscleMap,
    clickableMeshes,
    setXRayMode,
    applyPose,
    applyNeutralPose,
    updateMuscleHighlights
  };
}
