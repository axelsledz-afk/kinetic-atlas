/**
 * Body: loads the packed anatomical model and draws it with a muscle shader.
 *
 * The file holds the left half plus the midline; the right half is the same
 * geometry drawn mirrored. Every anatomical structure has its own row in a
 * small data texture, so tension, swelling, focus and ghosting are set per
 * muscle and per side without touching the geometry.
 */
import {
  BufferGeometry, BufferAttribute, InterleavedBuffer, InterleavedBufferAttribute, DataTexture, RGBAFormat, FloatType, NearestFilter,
  Mesh, Group, MeshStandardMaterial, MeshDepthMaterial, ShaderMaterial, RGBADepthPacking, FrontSide, BackSide, DoubleSide, Vector2, Vector3, Color, Sphere, NormalBlending,
} from 'three';
import { MeshoptDecoder } from '../../vendor/meshopt_decoder.mjs';
import { Rig } from './rig.js';

const COVER = [[/^ascending part of left trapezius/i, 330], [/trapezius/, 240], [/latissimus/, 215], [/deltoid/, 80], [/clavicular part of left pectoralis/i, 220], [/pectoralis major/, 55], [/gluteus maximus/, 70], [/external oblique/, 25], [/serratus anterior/, 15], [/gluteus medius/, 20], [/gastrocnemius/, 25]];

const VERT_PARS = /* glsl */`
attribute vec3 aAux; attribute float aAng; attribute vec3 aPart; attribute float aS; attribute vec4 aBone; attribute vec4 aWeight;
uniform highp sampler2D tBones; uniform highp sampler2D tPart; uniform float uSide, uOff, uNT; uniform vec3 uMin; uniform float uExt;
varying vec4 vAux; varying vec2 vZ; varying vec4 vPart; varying vec3 vRest; flat varying float vId, vK;
vec3 bPos, bNor;
// nearer depth without moving the vertex on screen
void coverBias(inout vec4 clip, vec4 mv){ if (aPart.z > .5) { float z = aPart.z == 220. ? aPart.z * (1. - smoothstep(.5, .82, aS)) + 40. : aPart.z == 330. ? mix(440. - 110. * smoothstep(1.30, 1.36, vRest.y), 80., smoothstep(1.375, 1.415, vRest.y) * (1. - smoothstep(.02, .045, abs(vRest.x)))) : aPart.z; bool pec = aPart.z == 55.; float o = pec ? smoothstep(.32, .68, aAux.y) : smoothstep(.10, .45, aAux.y); z = mix(pec ? -120. : 0., z, o); vec4 c = projectionMatrix * (mv + vec4(0., 0., z * 1e-4, 0.)); clip.z = c.z / c.w * clip.w; } }
void bodySkin(vec3 nrm){
  vec3 p = position * uExt + uMin; p.x *= uSide; nrm.x *= uSide; vRest = p;
  vec4 part = texelFetch(tPart, ivec2(int(aPart.x + .5), uSide > 0. ? 0 : 1), 0); vPart = part; vId = aPart.x; vK = aPart.y;
  float th = aAng * 6.28318530718; vZ = vec2(cos(th), sin(th)); vAux = vec4(aAux.x, aAux.y, aS, aAux.z);
  vec4 r0 = vec4(0.), r1 = vec4(0.), r2 = vec4(0.);
  for (int k = 0; k < 4; k++) { float w = aWeight[k]; if (w <= 0.) continue; int b = int(aBone[k] + .5); if (float(b) >= uNT) b += int(uOff);
    r0 += w * texelFetch(tBones, ivec2(0, b), 0); r1 += w * texelFetch(tBones, ivec2(1, b), 0); r2 += w * texelFetch(tBones, ivec2(2, b), 0); }
  vec4 q = vec4(p, 1.); bPos = vec3(dot(r0, q), dot(r1, q), dot(r2, q)); bNor = normalize(vec3(dot(r0.xyz, nrm), dot(r1.xyz, nrm), dot(r2.xyz, nrm)));
  float belly = pow(max(sin(3.14159 * clamp(aS, 0., 1.)), 0.), .8) * (1. - aAux.x);
  bPos += bNor * (aAux.z * .06) * part.y * belly;
}
`;

const FIBRE = /* glsl */`
float h31(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
// height of the fibre bundles and its screen-space gradient
vec3 fibre(vec2 z, float K, float jit){
  float l2 = max(dot(z, z), 1e-4), th = atan(z.y, z.x); vec2 dx = dFdx(z), dy = dFdy(z);
  vec2 g = K * vec2(z.x*dx.y - z.y*dx.x, z.x*dy.y - z.y*dy.x) / l2; float w = length(g), H = 0., sum = 0.; vec2 G = vec2(0.);
  float ks[4]; ks[0] = 1.; ks[1] = 3.; ks[2] = 8.; ks[3] = 21.; float as[4]; as[0] = .50; as[1] = .62; as[2] = .46; as[3] = .26;
  for (int i = 0; i < 4; i++) { float k = ks[i], fade = 1. - smoothstep(.8, 2.2, k * w); if (fade <= 0.) break; float ph = k * K * th + jit * (1.5 + 1.6 * float(i));
    float c = .5 + .5 * cos(ph), a = as[i] * fade; H += a * (1. - c*c*c); G += a * (1.5 * c*c * sin(ph)) * sqrt(k) * g; sum += a; }
  return sum > 0. ? vec3(mix(.70, H / sum, min(1., sum * 1.2)), G) : vec3(.70, 0., 0.);
}
`;

const FRAG_PARS = /* glsl */`
varying vec4 vAux; varying vec2 vZ; varying vec4 vPart; varying vec3 vRest; flat varying float vId, vK;
uniform float uMute, uTime, uZoom, uGlow, uTendonGlow, uIsoPulse, uMobStretch; uniform vec3 uHot, uHotLo, uHotHi; uniform vec2 uRA;
vec3 gF; float gAct, gSel, gTen, gAO;
` + FIBRE;

const MUSCLE_COLOR = /* glsl */`
  if (vPart.z > .5) discard;
  gAct = clamp(vPart.x, 0., 1.3); gSel = vPart.w; gTen = smoothstep(.12, .88, vAux.x); gAO = vAux.y;
  if (vId > uRA.x - .5 && vId < uRA.y + .5) { float t = 0., ax = abs(vRest.x); for (int i = 0; i < 3; i++) { float y0 = i == 0 ? 1.090 : i == 1 ? 1.148 : 1.217; float d = abs(vRest.y - y0 - .0035 * sin(ax * 95. + float(i) * 2.) - .0022 * (vn(vRest * 120.) - .5)); t = max(t, 1. - smoothstep(.0012, .0050, d)); } gTen = max(gTen, t * .72 * smoothstep(.02, .06, vRest.z)); }
  float n1 = vn(vRest * 34.), n2 = vn(vRest * 150.);
  gF = fibre(vZ, vK, n1 * 2.4 + n2 * .5);
  float hh = mix(.62, gF.x, .85);
  vec3 rest = mix(vec3(.300, .058, .046), vec3(.215, .062, .054), uMute);           // calm flesh
  vec3 deep = rest * vec3(.46, .36, .36);
  vec3 flesh = mix(deep, rest * 1.18, hh) * (.86 + .28 * n1);
  float a1 = smoothstep(.02, .85, gAct);
  float strK = uMobStretch * smoothstep(.015, -.075, vPart.y - min(1., gAct) * .055);
  vec3 hotBase = mix(uHotLo, uHotHi, smoothstep(.3, 1., gAct));
  vec3 hot = mix(hotBase, vec3(.34, .54, .98), strK * .62) * (.40 + .72 * hh);
  flesh = mix(flesh, hot, a1);
  vec3 tend = vec3(.60, .515, .42) * (.80 + .26 * gF.x) * mix(1., .72, uMute);
  tend = mix(tend, mix(tend * 1.1, mix(uHotHi, vec3(.45, .64, 1.05), strK * .55) * 1.15, .68), a1 * (.38 + .54 * uTendonGlow));
  vec3 col = mix(flesh, tend, gTen * .92);
  col *= mix(1., .80, uMute * (1. - a1));
  col *= mix(vec3(.55,.42,.42), vec3(1.), smoothstep(.0, .75, gAO));
  col = mix(col, col * 1.45 + uHot * .05, clamp(gSel, 0., 1.) * .55);
  diffuseColor.rgb = col;
`;
const MUSCLE_EMIS = /* glsl */`
  { float fr = clamp(dot(normal, normalize(vViewPosition)), 0., 1.);
    float tenKeep = 1. - gTen * mix(.80, .14, uTendonGlow);
    float e = pow(clamp(gAct, 0., 1.3), 1.85) * tenKeep * mix(.08, 1., pow(gF.x, 1.55)) * mix(.32, 1., smoothstep(.05, .7, gAO)) * (.86 + .28 * vn(vRest * 34.));
    float pulse = 1.;
    float pAmt = max(uZoom, uIsoPulse * .78);
    if (pAmt > .01) { float w = vAux.z * 6. - uTime * (.45 + .9 * gAct), b = .5 + .5 * sin(w * 6.2831); pulse = mix(1., .80 + .46 * b * b, pAmt * smoothstep(.05, .4, gAct)); }
    float strK = uMobStretch * smoothstep(.015, -.075, vPart.y - min(1., gAct) * .055);
    vec3 emHue = mix(uHot, vec3(.38, .62, 1.08), strK * .65);
    totalEmissiveRadiance += emHue * e * uGlow * pulse * (.38 + .82 * fr * fr) * 1.12;
    totalEmissiveRadiance += uHot * clamp(gSel, 0., 1.) * pow(1. - fr, 2.2) * .60; }
`;
const NORMAL_BUMP = /* glsl */`
  { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1) * faceDirection;
    float amp = mix(.00042, .00016, gTen) * uBump; vec3 gr = sign(det) * (gF.y * r1 + gF.z * r2) * amp; normal = normalize(abs(det) * normal - gr); }
`;

function hook(mat, uniforms, { depth = false, bone = false } = {}) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    let v = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_PARS);
    v = v.replace('void main() {', `void main() { bodySkin(${depth ? 'vec3(0.,1.,0.)' : 'normal'});`);
    if (!depth) v = v.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = bNor;');
    v = v.replace('#include <begin_vertex>', 'vec3 transformed = bPos;');
    if (!depth) v = v.replace('#include <project_vertex>', '#include <project_vertex>\ncoverBias(gl_Position, mvPosition);');
    sh.vertexShader = v;
    let f = sh.fragmentShader;
    if (depth) { f = f.replace('#include <common>', '#include <common>\nvarying vec4 vPart;').replace('void main() {', 'void main() { if (vPart.z > .5) discard;'); }
    else if (bone) {
      f = f.replace('#include <common>', '#include <common>\n' + FRAG_PARS)
        .replace('#include <color_fragment>', /* glsl */`
          if (vPart.z > .5) discard;
          { float k = vAux.z, n = vn(vRest * 60.), m = vn(vRest * 260.); gAO = vAux.y; gAct = 0.; gTen = 1.; gF = vec3(.5, 0., 0.);
            vec3 c = vec3(.60, .54, .44) * (.86 + .2 * n + .08 * m); c = mix(c, vec3(.52, .53, .50), smoothstep(.4, .5, k) * step(k, .8)); c = mix(c, vec3(.36, .235, .185) * (.85 + .3 * n), smoothstep(.05, .09, k) * step(k, .15)); c = mix(c, vec3(.80, .78, .72), smoothstep(.2, .28, k) * step(k, .4));
            if (k > .8) { vec3 e = vRest - vec3(sign(vRest.x) * uEye.x, uEye.y, uEye.z); float a = length(e.xy) / max(e.z, 1e-4); c = mix(vec3(.008), mix(vec3(.085,.05,.03), vec3(.62,.56,.53), smoothstep(.36,.42,a)), smoothstep(.15,.18,a)); if (e.z < 0.) c = vec3(.5); }
            c *= mix(1., .62, uMute); diffuseColor.rgb = c * mix(vec3(.42,.34,.30), vec3(1.), smoothstep(0., .8, gAO)); }`);
    } else {
      f = f.replace('#include <common>', '#include <common>\n' + FRAG_PARS + 'uniform float uBump;')
        .replace('#include <color_fragment>', MUSCLE_COLOR)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness; roughnessFactor = mix(mix(.50, .40, gAct), .46, gTen) + .10 * (1. - gF.x);')
        .replace('#include <normal_fragment_maps>', NORMAL_BUMP)
        .replace('#include <emissivemap_fragment>', MUSCLE_EMIS);
    }
    if (!depth) f = f.replace('#include <aomap_fragment>', `{ float ao = smoothstep(-.05, .95, gAO); reflectedLight.indirectDiffuse *= ao; reflectedLight.indirectSpecular *= ao * ao; reflectedLight.directSpecular *= smoothstep(.05,.6,gAO) * (1. - .55 * smoothstep(.2, .9, gAct)); reflectedLight.indirectSpecular *= 1. - .5 * smoothstep(.2, .9, gAct); reflectedLight.directDiffuse *= mix(.45, 1., ao); }`);
    sh.fragmentShader = f;
  };
  mat.customProgramCacheKey = () => (depth ? 'd' : bone ? 'b' : 'm') + 'katl4';
  return mat;
}

export async function loadBody(url, onProgress) {
  const res = await fetch(url); if (!res.ok) throw new Error('model ' + res.status);
  let buf;
  const total = +res.headers.get('content-length') || 0;
  if (res.body && onProgress && total) {
    const rd = res.body.getReader(); const chunks = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; chunks.push(value); n += value.length; onProgress(Math.min(1, n / total)); }
    const u = new Uint8Array(n); let o = 0; for (const c of chunks) { u.set(c, o); o += c.length; } buf = u.buffer;
  } else buf = await res.arrayBuffer();
  await MeshoptDecoder.ready;
  const dv = new DataView(buf), hl = dv.getUint32(4, true); const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, hl)));
  const sect = head.sect.map(([o, n]) => new Uint8Array(buf, 8 + hl + o, n)), nv = head.nv;
  const P = new Uint8Array(nv * 8), N = new Uint8Array(nv * 8), B = new Uint8Array(nv * 8), A = new Uint8Array(nv * 8), I = new Uint8Array(head.ni * 4);
  MeshoptDecoder.decodeVertexBuffer(P, nv, 8, sect[0]); MeshoptDecoder.decodeVertexBuffer(N, nv, 8, sect[1], 'OCTAHEDRAL');
  MeshoptDecoder.decodeVertexBuffer(B, nv, 8, sect[2]); MeshoptDecoder.decodeVertexBuffer(A, nv, 8, sect[3]); MeshoptDecoder.decodeIndexBuffer(I, head.ni, 4, sect[4]);
  return new Body(head, { P: new Uint16Array(P.buffer), N: new Int16Array(N.buffer), B, A, I: new Uint32Array(I.buffer) });
}

export class Body {
  constructor(head, d) {
    this.head = head; this.data = d; this.rig = new Rig(head); this.parts = head.parts; this.app = head.app;
    this.group = new Group(); const nP = this.nParts = head.parts.length;
    this.partData = new Float32Array(nP * 2 * 4); this.partTex = new DataTexture(this.partData, nP, 2, RGBAFormat, FloatType); this.partTex.minFilter = this.partTex.magFilter = NearestFilter; this.partTex.needsUpdate = true;
    this.boneTex = new DataTexture(this.rig.matrices, 3, this.rig.names.length, RGBAFormat, FloatType); this.boneTex.minFilter = this.boneTex.magFilter = NearestFilter;

    // shared vertex buffers
    // index, fibre count and a depth bias (0.1 mm): covering sheets win from what lies just beneath them
    const partId = new Uint16Array(head.nv * 4); const bias = (n) => { for (const [rx, b] of COVER) if (rx.test(n)) return b; return 0; };
    head.parts.forEach((p, i) => { const b = bias(p.n); for (let v = p.v[0]; v < p.v[0] + p.v[1]; v++) { const o = v * 4; partId[o] = i; partId[o + 1] = p.K || 1; partId[o + 2] = b; } });
    const ip = new InterleavedBuffer(d.P, 4), ib = new InterleavedBuffer(d.B, 8), inn = new InterleavedBuffer(d.N, 4), ia = new InterleavedBuffer(d.A, 8), ia16 = new InterleavedBuffer(new Uint16Array(d.A.buffer), 4);
    const attrs = { position: new InterleavedBufferAttribute(ip, 3, 0, true), aS: new InterleavedBufferAttribute(ip, 1, 3, true), normal: new InterleavedBufferAttribute(inn, 3, 0, true),
      aBone: new InterleavedBufferAttribute(ib, 4, 0, false), aWeight: new InterleavedBufferAttribute(ib, 4, 4, true), aAux: new InterleavedBufferAttribute(ia, 3, 0, true), aAng: new InterleavedBufferAttribute(ia16, 1, 2, true), aPart: new InterleavedBufferAttribute(new InterleavedBuffer(partId, 4), 3, 0, false) };
    const geo = (sel) => { const list = head.parts.filter(sel); let n = 0; list.forEach((p) => { n += p.i[1]; }); const ix = new Uint32Array(n); let o = 0; for (const p of list) { ix.set(d.I.subarray(p.i[0], p.i[0] + p.i[1]), o); o += p.i[1]; }
      const g = new BufferGeometry(); for (const k in attrs) g.setAttribute(k, attrs[k]); g.setIndex(new BufferAttribute(ix, 1)); g.boundingSphere = new Sphere(new Vector3(0, 1, 0), 6); return g; };
    const eye = head.parts.find((p) => /sclera/i.test(p.n)); const ec = new Vector3(.032, 1.68, .08);
    if (eye) { const mn = [9, 9, 9], mx = [-9, -9, -9]; for (let i = eye.v[0]; i < eye.v[0] + eye.v[1]; i++) for (let k = 0; k < 3; k++) { const x = d.P[i * 4 + k] / 65535 * head.ext + head.min[k]; mn[k] = Math.min(mn[k], x); mx[k] = Math.max(mx[k], x); } ec.set((mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2); }

    this.shared = { tBones: { value: this.boneTex }, tPart: { value: this.partTex }, uNT: { value: head.nt }, uMin: { value: new Vector3(...head.min) }, uExt: { value: head.ext },
      uMute: { value: 0 }, uTime: { value: 0 }, uZoom: { value: 0 }, uGlow: { value: 1.0 }, uTendonGlow: { value: 0.0 }, uIsoPulse: { value: 0.0 }, uMobStretch: { value: 0.0 },
      uHot: { value: new Color(1.0, 0.04, 0.14) }, uHotLo: { value: new Color(0.46, 0.025, 0.055) }, uHotHi: { value: new Color(0.88, 0.045, 0.155) },
      uBump: { value: 1 }, uEye: { value: ec }, uRA: { value: new Vector2(...['upper-abs', 'lower-abs'].map((id) => head.parts.findIndex((p) => head.app[p.a] === id && /rectus/.test(p.n)))) } };
    const isB = (p) => p.l === 'b';
    // buried muscles that are only drawn when the layer above them is made see-through
    head.parts.forEach((p) => { p.deep = /pectoralis minor|rhomboid|internal oblique|quadratus lumborum|multifidus/i.test(p.n) && p.l === 'd'; });
    this.meshes = []; this.ghosts = [];
    for (const side of [1, -1]) {
      const u = { ...this.shared, uSide: { value: side }, uOff: { value: side > 0 ? 0 : head.ns } }; const cull = side > 0 ? FrontSide : BackSide; const mine = (p) => side > 0 || !p.m;
      const gm = geo((p) => !isB(p) && mine(p)), gb = geo((p) => isB(p) && mine(p));
      const mm = hook(new MeshStandardMaterial({ roughness: .45, metalness: 0, side: cull, envMapIntensity: .9 }), u);
      const mb = hook(new MeshStandardMaterial({ roughness: .62, metalness: 0, side: cull, envMapIntensity: .8 }), u, { bone: true });
      const fix = (m) => { const o = m.onBeforeCompile; m.onBeforeCompile = (sh) => { o(sh); if (side < 0) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(-vNormal); vec3 nonPerturbedNormal = normal;'); else sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
        if (m === mb) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uEye;'); }; const k = m.customProgramCacheKey(); m.customProgramCacheKey = () => k + side; };
      fix(mm); fix(mb);
      for (const [g, m, kind] of [[gm, mm, 'm'], [gb, mb, 'b']]) {
        const me = new Mesh(g, m); me.frustumCulled = false; me.castShadow = true; me.receiveShadow = true; me.userData.kind = kind; me.userData.uniforms = u;
        me.customDepthMaterial = hook(new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: cull }), u, { depth: true }); this.group.add(me); this.meshes.push(me);
      }
      // see-through copy of muscles that cover the one in focus
      const gh = new ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: cull, blending: NormalBlending,
        vertexShader: VERT_PARS + 'varying vec3 vN, vV; void main(){ bodySkin(normal); vec4 mv = modelViewMatrix * vec4(bPos,1.); vN = normalMatrix * bNor; vV = -mv.xyz; gl_Position = projectionMatrix * mv; coverBias(gl_Position, mv); }',
        fragmentShader: 'varying vec4 vPart; varying vec3 vN, vV; void main(){ if (vPart.z < .5 || vPart.z > 1.5) discard; float f = 1. - abs(dot(normalize(vN), normalize(vV))); float a = .035 + .30 * pow(f, 2.4); gl_FragColor = vec4(vec3(.80,.50,.46), a); }' });
      const gmsh = new Mesh(gm, gh); gmsh.frustumCulled = false; gmsh.visible = false; gmsh.renderOrder = 5; this.group.add(gmsh); this.ghosts.push(gmsh);
    }
    // GPU picking
    this.pickMats = [1, -1].map((side, k) => new ShaderMaterial({ uniforms: this.meshes[k * 2].userData.uniforms, side: side > 0 ? FrontSide : BackSide,
      vertexShader: VERT_PARS + 'void main(){ bodySkin(normal); vec4 mv = modelViewMatrix * vec4(bPos,1.); gl_Position = projectionMatrix * mv; coverBias(gl_Position, mv); }',
      fragmentShader: `varying vec4 vPart; flat varying float vId; void main(){ if (vPart.z > .5) discard; float i = floor(vId + .5) + 1.; gl_FragColor = vec4(mod(i, 256.) / 255., floor(i / 256.) / 255., ${side > 0 ? '0.' : '1.'}, 1.); }` }));

    // the same, but the inside of an open sheet is marked: used to choose the best camera for a close-up
    this.surveyMats = [1, -1].map((side, k) => new ShaderMaterial({ uniforms: this.meshes[k * 2].userData.uniforms, side: DoubleSide, vertexShader: this.pickMats[k].vertexShader,
      fragmentShader: `varying vec4 vPart; flat varying float vId; void main(){ if (vPart.z > .5) discard; float i = floor(vId + .5) + 1.; bool f = ${side > 0 ? '' : '!'}gl_FrontFacing; gl_FragColor = f ? vec4(mod(i, 256.) / 255., floor(i / 256.) / 255., ${side > 0 ? '0.' : '1.'}, 1.) : vec4(0., 0., 128. / 255., 1.); }` }));

    this.#prepMuscles(); this.setGhost(null);
    this.rig.solve({}); this.update();
  }

  /** Which structures belong to which muscle group, plus centre and outward direction. */
  #prepMuscles() {
    const { P, N, A, B } = this.data, h = this.head; this.muscles = {}; this.partInfo = [];
    h.parts.forEach((p, i) => {
      if (p.l === 'b') { this.partInfo.push(null); return; }
      const c = [0, 0, 0], n = [0, 0, 0]; let w = 0, r = 0; const step = Math.max(1, Math.floor(p.v[1] / 400));
      for (let v = p.v[0]; v < p.v[0] + p.v[1]; v += step) { const ao = Math.max(0.01, A[v * 8 + 1] / 255 - 0.12) * (1 - A[v * 8] / 300); w += ao; for (let k = 0; k < 3; k++) { c[k] += (P[v * 4 + k] / 65535 * h.ext + h.min[k]) * ao; n[k] += N[v * 4 + k] / 32767 * ao; } }
      for (let k = 0; k < 3; k++) c[k] /= w;
      const bw = {}; for (let v = p.v[0]; v < p.v[0] + p.v[1]; v += step) { const d = Math.hypot(P[v * 4] / 65535 * h.ext + h.min[0] - c[0], P[v * 4 + 1] / 65535 * h.ext + h.min[1] - c[1], P[v * 4 + 2] / 65535 * h.ext + h.min[2] - c[2]); r = Math.max(r, d); if (d < 0.05) for (let k = 0; k < 4; k++) bw[B[v * 8 + k]] = (bw[B[v * 8 + k]] || 0) + B[v * 8 + 4 + k]; }
      const top = Object.entries(bw).sort((x, y) => y[1] - x[1]).slice(0, 4), s = top.reduce((t, x) => t + x[1], 0) || 1; while (top.length < 4) top.push([0, 0]);
      const nl = Math.hypot(...n) || 1; const info = { c, n: n.map((x) => x / nl), b: top.map((x) => +x[0]), w: top.map((x) => x[1] / s), r, area: w, path: p.p, L0: 0, len: [0, 0], ratio: [1, 1] };
      this.partInfo.push(info); const id = this.app[p.a]; (this.muscles[id] || (this.muscles[id] = { id, parts: [] })).parts.push(i);
    });
    const a = new Vector3(), b = new Vector3();
    this.partInfo.forEach((f) => { if (!f || !f.path) return; let L = 0; f.path.forEach((q, k) => { a.set(q[0], q[1], q[2]); if (k) L += a.distanceTo(b); b.copy(a); }); f.L0 = L; });
  }

  /** tension: {muscleId: value | [left,right]} 0..1 */
  setTension(map) {
    const d = this.partData, n = this.nParts;
    for (const id in this.muscles) { const t = map[id] || 0, l = Array.isArray(t) ? t[0] : t, r = Array.isArray(t) ? t[1] : t; for (const i of this.muscles[id].parts) { d[i * 4] = l; d[(n + i) * 4] = r; } }
  }
  setFx(map) { const d = this.partData, n = this.nParts; for (const id in this.muscles) for (const i of this.muscles[id].parts) { d[i * 4 + 3] = map[id] || 0; d[(n + i) * 4 + 3] = map[id] || 0; } }
  /** Make covering muscles see-through (list of muscle ids or structure name patterns). */
  setGhost(test) {
    const d = this.partData, n = this.nParts; let any = false; const any0 = !!test;
    this.parts.forEach((p, i) => { const g = p.l !== 'b' && test ? (test(this.app[p.a], p.n) ? 1 : 0) : 0; if (g) any = true; const h = g || (p.deep && !any0 ? 2 : 0); d[i * 4 + 2] = h; d[(n + i) * 4 + 2] = h; });
    this.ghosts.forEach((m) => { m.visible = any; });
  }
  /** Upload the pose; muscles thicken as they shorten and firm up under tension. */
  update() { this.#lengths(null); this.partTex.needsUpdate = true; this.boneTex.needsUpdate = true; }
  /** Only work out the lengths of a few muscles for the current pose (no drawing). */
  measure(ids) { for (const id of ids) if (this.muscles[id]) this.#lengths(this.muscles[id].parts); }
  #lengths(list) {
    const { rig, partData: d, nParts: n } = this, a = _a, b = _b;
    const one = (i) => {
      const f = this.partInfo[i]; if (!f || !f.L0) return;
      for (let s = 0; s < 2; s++) {
        let L = 0; const pa = f.path; for (let k = 0; k < pa.length; k++) { const q = pa[k]; rig.blend(q[0], q[1], q[2], [q[3], q[4], q[5], q[6]], [q[7], q[8], q[9], q[10]], s, a); if (k) L += a.distanceTo(b); b.copy(a); }
        const ra = f.L0 / Math.max(L, 1e-3); f.len[s] = L; f.ratio[s] = L / f.L0; const o = (s * n + i) * 4;
        d[o + 1] = Math.min(.34, Math.max(-.22, Math.sqrt(ra) - 1)) * .62 + Math.min(1, d[o]) * .055;
      }
    };
    if (list) list.forEach(one); else for (let i = 0; i < this.partInfo.length; i++) one(i);
  }
  /** World-space centre and outward direction of a muscle (side 0 = left, 1 = right). */
  locate(id, side = 0, outC = new Vector3(), outN = new Vector3()) {
    const m = this.muscles[id]; outC.set(0, 0, 0); outN.set(0, 0, 0); if (!m) return null; let W = 0, r = 0;
    for (const i of m.parts) { const f = this.partInfo[i]; this.rig.blend(f.c[0], f.c[1], f.c[2], f.b, f.w, side, _a); this.rig.blend(f.c[0] + f.n[0] * .1, f.c[1] + f.n[1] * .1, f.c[2] + f.n[2] * .1, f.b, f.w, side, _b); outC.addScaledVector(_a, f.area); outN.addScaledVector(_b.sub(_a), f.area); W += f.area; }
    outC.divideScalar(W); outN.normalize(); for (const i of m.parts) { const f = this.partInfo[i]; r = Math.max(r, f.r * .8 + (m.parts.length > 1 ? .02 : 0)); }
    return { c: outC, n: outN, r };
  }
  /** mean length ratio of a muscle group versus the standing pose, and its range */
  length(id, side = 0) { const m = this.muscles[id]; if (!m) return 1; let s = 0, w = 0; for (const i of m.parts) { const f = this.partInfo[i]; if (!f.L0) continue; s += f.ratio[side] * f.area; w += f.area; } return w ? s / w : 1; }
  /** Line of pull: world polyline from origin to insertion of the biggest structure. */
  line(id, side, out) { const m = this.muscles[id]; if (!m) return 0; let best = -1, ba = -1; for (const i of m.parts) { const f = this.partInfo[i]; if (f.L0 && f.area > ba && !/pectoralis minor/.test(this.parts[i].n)) { ba = f.area; best = i; } } if (best < 0) return 0; const pa = this.partInfo[best].path; pa.forEach((q, k) => this.rig.blend(q[0], q[1], q[2], [q[3], q[4], q[5], q[6]], [q[7], q[8], q[9], q[10]], side, out[k]));
    // iron out small kinks where bones share the work
    const n = pa.length; if (n > 3) { for (let t = id === 'obliques' ? 12 : 3; t > 0; t--) for (let k = 1; k < n - 1; k++) { _a.copy(out[k - 1]).add(out[k + 1]).multiplyScalar(.5); out[k].lerp(_a, .5); } for (const [e, p, q] of [[0, 1, 2], [n - 1, n - 2, n - 3]]) { _a.copy(out[p]).sub(out[q]); const l = _a.length() || 1; _a.multiplyScalar(out[e].distanceTo(out[p]) / l).add(out[p]); out[e].lerp(_a, .3); } }
    return n;
  }
  /** Every point of the lines of pull of a muscle group, for framing. */
  extent(id, side, add) { const m = this.muscles[id]; if (m) for (const i of m.parts) { const pa = this.partInfo[i].path; if (pa) for (const q of pa) add(this.rig.blend(q[0], q[1], q[2], [q[3], q[4], q[5], q[6]], [q[7], q[8], q[9], q[10]], side, new Vector3())); } }
}
const _a = new Vector3(), _b = new Vector3();
