/**
 * KINETIC ATLAS 3D — Real High-Definition CC0 Rigged Muscular 3D Male Athlete
 *
 * Loads real MakeHuman/MPFB CC0 skinned 3D male mesh (`base_body.glb`), sleek athletic compression
 * briefs (`clothing_briefs.glb`), and training shoes (`clothing_shoes.glb`) via jsDelivr CDN,
 * applies clean athletic male muscularity morphs (zero ribcage pinching!), injects a tight
 * bind-pose GLSL subsurface 31-muscle glow & fiber-tension shader onto BOTH skin & compression
 * trunks, and drives the real 53-bone humanoid skeleton via exact world-space quaternion aiming.
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const BASE_CDN = 'https://cdn.jsdelivr.net/gh/kblood/CharacterCreator@e41b9b4368fe923ea2d83e4e635b898ce233d815/output';
const BODY_URL = `${BASE_CDN}/base_body.glb`;
const BRIEFS_URL = `${BASE_CDN}/clothing_briefs.glb`;
const SHOES_URL = `${BASE_CDN}/clothing_shoes.glb`;

export const MUSCLE_ORDER = [
  'upper-chest', 'mid-lower-chest', 'front-delts', 'side-delts', 'rear-delts',
  'upper-traps', 'mid-traps', 'lower-traps', 'lats', 'lower-back',
  'biceps-long', 'biceps-short', 'triceps-long', 'triceps-lateral', 'forearms', 'forearm-extensors',
  'upper-abs', 'lower-abs', 'obliques', 'hip-flexors',
  'glute-max', 'glute-med', 'quads-outer', 'quads-center', 'quads-inner', 'adductors',
  'hamstrings-outer', 'hamstrings-inner', 'calves-gastroc', 'calves-soleus', 'tibialis'
];

/**
 * Precision 31 anatomical muscle-zone ellipsoids calibrated to exact POST-MORPH
 * ATHLETIC_MALE_MORPHS vertex slices of base_body.glb (x: ±0.576, y: 0..1.732, z: -0.093..+0.375).
 * Tight front/back Z radii prevent any front-to-back bleed-through!
 */
const ZONE_DATA = [
  [0.092, 1.365,  0.115, 0.098, 0.050, 0.055], // 0 upper-chest
  [0.098, 1.280,  0.125, 0.105, 0.062, 0.058], // 1 mid-lower-chest
  [0.215, 1.385,  0.058, 0.064, 0.066, 0.050], // 2 front-delts
  [0.246, 1.375,  0.010, 0.072, 0.078, 0.060], // 3 side-delts
  [0.215, 1.380, -0.045, 0.064, 0.066, 0.050], // 4 rear-delts
  [0.095, 1.445, -0.015, 0.095, 0.055, 0.062], // 5 upper-traps
  [0.072, 1.335, -0.082, 0.088, 0.082, 0.052], // 6 mid-traps
  [0.050, 1.205, -0.078, 0.068, 0.078, 0.048], // 7 lower-traps
  [0.148, 1.230, -0.056, 0.082, 0.135, 0.060], // 8 lats
  [0.054, 1.045, -0.072, 0.072, 0.082, 0.048], // 9 lower-back
  [0.295, 1.265,  0.048, 0.072, 0.088, 0.050], // 10 biceps-long
  [0.265, 1.250,  0.052, 0.068, 0.084, 0.048], // 11 biceps-short
  [0.268, 1.255, -0.028, 0.068, 0.088, 0.050], // 12 triceps-long
  [0.300, 1.270, -0.022, 0.072, 0.084, 0.050], // 13 triceps-lateral
  [0.425, 1.115,  0.125, 0.095, 0.088, 0.085], // 14 forearms
  [0.435, 1.125,  0.065, 0.095, 0.088, 0.072], // 15 forearm-extensors
  [0.048, 1.155,  0.118, 0.074, 0.078, 0.050], // 16 upper-abs
  [0.044, 1.015,  0.116, 0.070, 0.074, 0.050], // 17 lower-abs
  [0.138, 1.085,  0.042, 0.066, 0.115, 0.058], // 18 obliques
  [0.120, 0.945,  0.102, 0.066, 0.068, 0.050], // 19 hip-flexors
  [0.088, 0.905, -0.054, 0.130, 0.118, 0.092], // 20 glute-max
  [0.152, 0.985, -0.014, 0.078, 0.072, 0.068], // 21 glute-med
  [0.165, 0.700,  0.055, 0.072, 0.185, 0.072], // 22 quads-outer
  [0.122, 0.705,  0.102, 0.068, 0.185, 0.068], // 23 quads-center
  [0.095, 0.585,  0.076, 0.062, 0.112, 0.062], // 24 quads-inner
  [0.072, 0.755,  0.022, 0.068, 0.145, 0.068], // 25 adductors
  [0.155, 0.675, -0.036, 0.074, 0.185, 0.066], // 26 hamstrings-outer
  [0.098, 0.675, -0.038, 0.070, 0.185, 0.066], // 27 hamstrings-inner
  [0.175, 0.365, -0.042, 0.068, 0.115, 0.056], // 28 calves-gastroc
  [0.180, 0.230, -0.028, 0.062, 0.098, 0.052], // 29 calves-soleus
  [0.182, 0.310,  0.044, 0.056, 0.135, 0.050]  // 30 tibialis
];

const ATHLETIC_MALE_MORPHS = {
  gender_male: 1.0,
  muscle_max: 1.0,
  corr_gender_male__muscle_max: 1.0,
  proportions_ideal: 0.75
};

/**
 * Injects bind-pose subsurface muscle-activation & animated fiber-tension shader
 * onto a PBR SkinnedMesh material (works on both sculpted skin and compression briefs!).
 */
function createSubsurfaceGlowUniforms() {
  return {
    uMuscleAct: { value: new Float32Array(31) },
    uZoneCenter: { value: ZONE_DATA.map((z) => new THREE.Vector3(z[0], z[1], z[2])) },
    uZoneInvR: { value: ZONE_DATA.map((z) => new THREE.Vector3(1 / z[3], 1 / z[4], 1 / z[5])) },
    uGlowLow: { value: new THREE.Color('#38bdf8') },
    uGlowHigh: { value: new THREE.Color('#00f0ff') },
    uTension: { value: 0.85 },
    uTime: { value: 0.0 },
    uXRayBoost: { value: 0.0 },
    uSideMask: { value: 0.0 } // 0 = bilateral, -1 = right-side unilateral, +1 = left-side unilateral
  };
}

function attachMuscleGlowShader(mat, sharedUniforms, strengthMult = 1.0, cacheTag = 'skin') {
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, sharedUniforms);
    shader.uniforms.uStrengthMult = { value: strengthMult };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vRestPos;`
      )
      .replace(
        '#include <morphtarget_vertex>',
        `#include <morphtarget_vertex>
         vRestPos = transformed;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vRestPos;
         uniform float uMuscleAct[31];
         uniform vec3 uZoneCenter[31];
         uniform vec3 uZoneInvR[31];
         uniform vec3 uGlowLow;
         uniform vec3 uGlowHigh;
         uniform float uTension;
         uniform float uTime;
         uniform float uXRayBoost;
         uniform float uSideMask;
         uniform float uStrengthMult;`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
         vec3 pSym = vec3(abs(vRestPos.x), vRestPos.y, vRestPos.z);
         float actHeat = 0.0;
         for (int i = 0; i < 31; i++) {
           float a = uMuscleAct[i];
           if (a > 0.05) {
             vec3 d = (pSym - uZoneCenter[i]) * uZoneInvR[i];
             float dist2 = dot(d, d);
             if (dist2 < 1.32) {
               float w = smoothstep(1.32, 0.14, dist2);
               actHeat = max(actHeat, a * w);
             }
           }
         }
         if (abs(uSideMask) > 0.5) {
           // In base_body.glb: right limb is vRestPos.x < 0, left limb is vRestPos.x > 0
           float sideFactor = (uSideMask < 0.0)
             ? mix(0.14, 1.0, smoothstep(0.05, -0.05, vRestPos.x))
             : mix(0.14, 1.0, smoothstep(-0.05, 0.05, vRestPos.x));
           actHeat *= sideFactor;
         }
         if (actHeat > 0.01) {
           float fibers = 0.62 + 0.38 * sin(vRestPos.x * 118.0 + sin(vRestPos.y * 28.0) * 1.5);
           float pulseWave = 0.65 + 0.35 * sin(vRestPos.y * 22.0 - uTime * 5.2);
           vec3 glowCol = mix(uGlowLow, uGlowHigh, smoothstep(0.28, 0.78, actHeat));
           // Saturate diffuse into deep accent hue first so ACES Filmic stays vivid electric color instead of blowing out to white!
           float tintAmt = clamp(actHeat * 0.92 * min(uStrengthMult, 1.15), 0.0, 0.92);
           diffuseColor.rgb = mix(diffuseColor.rgb, glowCol * 0.42, tintAmt);
           float intensity = actHeat * (0.72 + 0.78 * uTension) * (0.78 + 0.34 * fibers * pulseWave) * uStrengthMult;
           totalEmissiveRadiance += glowCol * intensity * (1.28 + uXRayBoost * 0.65);
         }`
      );
  };
  mat.customProgramCacheKey = () => `kinetic-atlas-muscle-glow-v4-${cacheTag}`;
  mat.needsUpdate = true;
}

function applyMorphsToMesh(mesh, morphMap) {
  if (!mesh.morphTargetDictionary || !mesh.morphTargetInfluences) return;
  // CRITICAL: base_body.glb exports all 92 morph weights defaulted to 1.0! Zero every target first!
  mesh.morphTargetInfluences.fill(0);
  for (const [name, weight] of Object.entries(morphMap)) {
    const idx = mesh.morphTargetDictionary[name];
    if (idx !== undefined) mesh.morphTargetInfluences[idx] = weight;
  }
}

export async function loadRealMuscularAthlete3D() {
  const loader = new GLTFLoader();
  const [bodyGltf, briefsGltf, shoesGltf] = await Promise.all([
    loader.loadAsync(BODY_URL),
    loader.loadAsync(BRIEFS_URL).catch(() => null),
    loader.loadAsync(SHOES_URL).catch(() => null)
  ]);

  const root = new THREE.Group();
  root.name = 'RealMuscularAthlete3D';
  const scene = bodyGltf.scene;
  root.add(scene);

  const glowUniforms = createSubsurfaceGlowUniforms();
  let bodySkinned = null;
  const bones = {};

  scene.traverse((obj) => {
    if (obj.isBone) bones[obj.name] = obj;
    if (obj.isSkinnedMesh || obj.isMesh) {
      applyMorphsToMesh(obj, ATHLETIC_MALE_MORPHS);
      obj.castShadow = true;
      obj.receiveShadow = true;
      obj.frustumCulled = false;

      const nm = (obj.name || '').toLowerCase();
      if (obj.isSkinnedMesh && !bodySkinned && (nm.includes('body') || nm.includes('base') || obj.geometry.attributes.position.count > 8000)) {
        bodySkinned = obj;
        const orig = Array.isArray(obj.material) ? obj.material[0] : obj.material;
        const phys = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#c2cede'), // Sculpted athletic graphite-alabaster skin
          normalMap: orig?.normalMap || null,
          roughnessMap: orig?.roughnessMap || null,
          normalScale: new THREE.Vector2(1.55, 1.55),
          roughness: 0.40,
          metalness: 0.14,
          clearcoat: 0.22,
          clearcoatRoughness: 0.40
        });
        attachMuscleGlowShader(phys, glowUniforms, 1.0, 'skin');
        obj.material = phys;
      } else if (nm.includes('eye') || nm.includes('brow') || nm.includes('lash')) {
        obj.material = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35, metalness: 0.2 });
      }
    }
  });

  // Sleek dark athletic compression briefs (exposes 100% of sculpted quads & hamstrings + vivid X-ray EMG shine-through for glutes!)
  const briefsMat = new THREE.MeshStandardMaterial({
    color: '#111827',
    roughness: 0.72,
    metalness: 0.10
  });
  attachMuscleGlowShader(briefsMat, glowUniforms, 1.40, 'briefs');

  const shoeMat = new THREE.MeshStandardMaterial({
    color: '#1b2638',
    roughness: 0.50,
    metalness: 0.22
  });

  function attachGarment(gltf, mat) {
    if (!gltf || !bodySkinned?.skeleton) return;
    const gMeshes = [];
    gltf.scene.traverse((obj) => {
      if (obj.isSkinnedMesh) {
        applyMorphsToMesh(obj, ATHLETIC_MALE_MORPHS);
        obj.material = mat;
        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.frustumCulled = false;
        gMeshes.push(obj);
      }
    });
    for (const m of gMeshes) {
      const mappedBones = m.skeleton.bones.map((gb) => bones[gb.name] || gb);
      const newSkel = new THREE.Skeleton(mappedBones, m.skeleton.boneInverses);
      scene.add(m);
      m.bind(newSkel, bodySkinned.bindMatrix);
    }
  }

  attachGarment(briefsGltf, briefsMat);
  attachGarment(shoesGltf, shoeMat);

  // Snapshot native rest-pose transforms (ZERO corrupted bone offsets -> zero abdomen pinching!)
  scene.updateMatrixWorld(true);
  const restLocalQ = {};
  const restWorldQ = {};
  for (const [name, b] of Object.entries(bones)) {
    restLocalQ[name] = b.quaternion.clone();
    restWorldQ[name] = b.getWorldQuaternion(new THREE.Quaternion());
  }
  const restPelvisLocalPos = bones.pelvis ? bones.pelvis.position.clone() : new THREE.Vector3(0, 0.874, 0);

  const _wA = new THREE.Vector3();
  const _wB = new THREE.Vector3();
  const _curDir = new THREE.Vector3();
  const _tgtDir = new THREE.Vector3();
  const _dq = new THREE.Quaternion();
  const _curQ = new THREE.Quaternion();
  const _parentQ = new THREE.Quaternion();
  const _matBasis = new THREE.Matrix4();
  const _xAx = new THREE.Vector3();
  const _yAx = new THREE.Vector3();
  const _zAx = new THREE.Vector3();
  const _qBasis = new THREE.Quaternion();

  function resetToRest() {
    for (const [name, b] of Object.entries(bones)) {
      b.quaternion.copy(restLocalQ[name]);
    }
    if (bones.pelvis) bones.pelvis.position.copy(restPelvisLocalPos);
    scene.updateMatrixWorld(true);
  }

  function aimBone(boneName, childName, targetA, targetB) {
    const b = bones[boneName];
    const ch = bones[childName];
    if (!b || !ch || !b.parent) return;

    b.getWorldPosition(_wA);
    ch.getWorldPosition(_wB);
    _curDir.subVectors(_wB, _wA);
    _tgtDir.subVectors(targetB, targetA);
    if (_curDir.lengthSq() < 1e-6 || _tgtDir.lengthSq() < 1e-6) return;
    _curDir.normalize();
    _tgtDir.normalize();

    _dq.setFromUnitVectors(_curDir, _tgtDir);
    b.getWorldQuaternion(_curQ);
    _curQ.premultiply(_dq);
    b.parent.getWorldQuaternion(_parentQ);
    b.quaternion.copy(_parentQ.invert().multiply(_curQ));
    b.updateMatrixWorld(true);
  }

  function applyPose(p) {
    resetToRest();
    if (!bones.pelvis) return;

    _yAx.copy(p.shoulderCenter).sub(p.pelvis).normalize();
    const front = p.frontDir || new THREE.Vector3(0, 0, 1);
    _xAx.crossVectors(_yAx, front);
    if (_xAx.lengthSq() < 1e-5) _xAx.set(1, 0, 0);
    _xAx.normalize();
    _zAx.crossVectors(_xAx, _yAx).normalize();
    _matBasis.makeBasis(_xAx, _yAx, _zAx);
    _qBasis.setFromRotationMatrix(_matBasis);

    const pelWorldQ = _qBasis.clone().multiply(restWorldQ.pelvis);
    bones.pelvis.parent.getWorldQuaternion(_parentQ);
    bones.pelvis.quaternion.copy(_parentQ.invert().multiply(pelWorldQ));

    const pelLocal = p.pelvis.clone();
    bones.pelvis.parent.worldToLocal(pelLocal);
    bones.pelvis.position.copy(pelLocal);
    bones.pelvis.updateMatrixWorld(true);

    // Subtle natural neck/head aim
    aimBone('neck_01', 'head', p.neckBase, p.headTop);

    // Arms Top-Down
    aimBone('upperarm_l', 'lowerarm_l', p.lShoulder, p.lElbow);
    aimBone('lowerarm_l', 'hand_l',     p.lElbow,    p.lHand);
    aimBone('upperarm_r', 'lowerarm_r', p.rShoulder, p.rElbow);
    aimBone('lowerarm_r', 'hand_r',     p.rElbow,    p.rHand);

    // Legs Top-Down
    aimBone('thigh_l', 'calf_l', p.lHip,   p.lKnee);
    aimBone('calf_l',  'foot_l', p.lKnee,  p.lAnkle);
    aimBone('foot_l',  'ball_l', p.lAnkle, p.lToe);

    aimBone('thigh_r', 'calf_r', p.rHip,   p.rKnee);
    aimBone('calf_r',  'foot_r', p.rKnee,  p.rAnkle);
    aimBone('foot_r',  'ball_r', p.rAnkle, p.rToe);

    scene.updateMatrixWorld(true);
  }

  function updateMuscleHighlights({ levels = {}, tensionWave = 1.0, elapsed = 0, themeColors, xrayBoost = 0, sideMask = 0 }) {
    const arr = glowUniforms.uMuscleAct.value;
    for (let i = 0; i < MUSCLE_ORDER.length; i++) {
      arr[i] = levels[MUSCLE_ORDER[i]] || 0;
    }
    glowUniforms.uGlowLow.value.set(themeColors.low);
    glowUniforms.uGlowHigh.value.set(themeColors.high);
    glowUniforms.uTension.value = tensionWave;
    glowUniforms.uTime.value = elapsed;
    glowUniforms.uXRayBoost.value = xrayBoost;
    glowUniforms.uSideMask.value = sideMask;
  }

  function setXRayMode(flag) {
    if (!bodySkinned) return;
    bodySkinned.material.color.set(flag ? '#6e7e98' : '#c2cede');
    glowUniforms.uXRayBoost.value = flag ? 1.0 : 0.0;
  }

  return {
    root,
    bones,
    applyPose,
    updateMuscleHighlights,
    setXRayMode
  };
}
