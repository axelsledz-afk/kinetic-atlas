/**
 * Tension model: how hard each muscle works at every point of a repetition.
 *
 * The height of the curve is the exercise's score for that muscle. The shape
 * comes from the geometry of the movement itself: the distance between the
 * joint and the line of the load (the lever arm). A longer lever means the
 * muscle has to pull harder. Machines with a cam use their own profile.
 */
import { Vector3 } from 'three';
import { clamp, lerp, smooth } from './moves.js';

export const N = 32;
const V = () => new Vector3();
const SH = 'shoulder', EL = 'elbow', WR = 'wrist', SP = 'spine', HI = 'hip', KN = 'knee', AN = 'ankle';
/** Joint that each muscle works on. */
export const JOINT = {
  'upper-chest': SH, 'mid-lower-chest': SH, 'front-delts': SH, 'side-delts': SH, 'rear-delts': SH, 'rotator-cuff': SH, lats: SH, serratus: SH,
  'upper-traps': 'scap', 'mid-traps': 'scap', 'lower-traps': 'scap',
  'biceps-long': EL, 'biceps-short': EL, brachialis: EL, 'triceps-long': EL, 'triceps-lateral': EL, forearms: WR, 'forearm-extensors': WR,
  'upper-abs': SP, 'lower-abs': SP, obliques: SP, 'lower-back': SP,
  'hip-flexors': HI, 'glute-max': HI, 'glute-med': HI, adductors: HI, 'hamstrings-outer': HI, 'hamstrings-inner': HI,
  'quads-outer': KN, 'quads-center': KN, 'quads-inner': KN, 'calves-gastroc': AN, 'calves-soleus': AN, tibialis: AN, neck: 'neck',
};
const TRUNK = new Set(['upper-abs', 'lower-abs', 'obliques', 'lower-back', 'neck']);
const PRESS = /^(press|ohp|pushup|dip|dipMachine|handstand|landmine|benchDip|cablePress|pikePushup|thruster|jmPress|ringDip|kneelDbOhp|zPress|kbCleanPress|serratusPunch|supineSerratus|kneelLandPress)$/;
const ARM = new Set([SH, EL, WR, 'scap']);

/** Muscles that brace instead of moving: nearly even tension, whatever the lever does. */
const HOLD = /^(plank|weightedPlank|carry|deadHang|sled|reverseSled|platePinch|heelWalk)$/;
/** Standing leg work: the weight of body and load together passes through the middle of the foot. */
const FOOT = /^(squat|hackSquat|deadlift|singleRdl|lunge|pendulum|lateralLunge|thruster|doubleKbSquat|overheadSquat|skaterSquat|atgSplit|spanishSquat|poliquin|suitcaseDl|stepDown|landSlRdl)$/;
const HINGE = /^(deadlift|singleRdl|swing|barRow|tbarRow|backExtension|dbRow|pullThrough|meadows|reverseHyper|gluteHam|seatedGM|slBackExt|gorillaRow|suitcaseDl|hangClean|kbHighPull|rearDeltBarRow|snatchHighPull|landSlRdl)$/;
/** Holding a weight up with the shoulder girdle: the lever starts where the collarbone meets the breastbone. */
const SHRUG = /^(shrug|carry|deadlift|overheadShrug|hangClean|kbHighPull|oneArmShrug|snatchHighPull)$/;
const LEGS = /^(squat|hackSquat|legPress|deadlift|singleRdl|lunge|swing|calfRaise|hipThrust|sissy|nordic|carry|pullThrough|wallSit|pendulum|lateralLunge|donkeyCalf|dbCalf|dbStandCalf|barStandCalf|slSeatedCalf|bentStandCalf|dbTibRaise|bandTib|bandedTke|doubleKbSquat|overheadSquat|skaterSquat|atgSplit|spanishSquat|poliquin|copeRaise|slBackExt|seatedGM|gluteHam|reverseHyper|sled|reverseSled|suitcaseDl|cableLegExt|seatBandAbd|stepDown|landSlRdl|slLyingCurl|heelWalk)$/;

/** Hand-made profiles [start, middle, end] where the simple lever model falls short: pattern|muscle group. */
const PROFILE = {
  'pushupPlus|serratus': [0.40, 0.75, 1], 'press|serratus': [1, 0.7, 0.45], 'pushup|serratus': [1, 0.7, 0.5], 'supineSerratus|serratus': [0.38, 0.78, 1], 'supineSerratus|scap': [0.38, 0.78, 1],
  'shrug|scap': [0.42, 0.80, 1], 'kelsoShrug|scap': [0.38, 0.78, 1], 'overheadShrug|scap': [0.38, 0.78, 1], 'oneArmShrug|scap': [0.40, 0.80, 1], 'snatchHighPull|scap': [0.35, 0.78, 1], 'snatchHighPull|shoulder': [0.38, 0.84, 1], 'scapDip|scap': [0.35, 0.76, 1],
  'facePull|scap': [0.42, 0.80, 1], 'uprightRow|scap': [0.38, 0.80, 1], 'uprightRow|shoulder': [0.38, 0.85, 1],
  'barRow|scap': [0.50, 0.84, 1], 'rearDeltBarRow|scap': [0.46, 0.84, 1], 'rearDeltBarRow|shoulder': [0.52, 1, 0.78], 'rearDeltBarRow|elbow': [0.50, 1, 0.84],
  'proneWRaise|scap': [0.42, 0.82, 1], 'proneWRaise|shoulder': [0.42, 0.84, 1], 'proneCuff90|shoulder': [0.40, 0.85, 1], 'swimPull|shoulder': [1, 0.48, 1],
  'dbRow|scap': [0.48, 0.84, 1], 'tbarRow|scap': [0.50, 0.84, 1], 'machineRow|scap': [0.50, 0.86, 1], 'proneRow|scap': [0.48, 0.84, 1], 'cableRow|scap': [0.50, 0.86, 1], 'invertedRow|scap': [0.50, 0.84, 1], 'pulldown|scap': [0.42, 0.80, 1], 'pullup|scap': [0.42, 0.80, 1], 'towelPullup|scap': [0.42, 0.82, 1], 'pecDeck|scap': [0.45, 0.84, 1],
  'pullup|shoulder': [0.56, 1, 0.74], 'pulldown|shoulder': [0.56, 1, 0.76], 'towelPullup|shoulder': [0.54, 1, 0.76], 'towelPullup|wrist': [0.46, 0.94, 1],
  'cableRow|shoulder': [0.55, 1, 0.70], 'machineRow|shoulder': [0.56, 1, 0.72], 'proneRow|shoulder': [0.54, 1, 0.78], 'barRow|shoulder': [0.58, 1, 0.78], 'dbRow|shoulder': [0.54, 1, 0.74], 'tbarRow|shoulder': [0.58, 1, 0.74], 'invertedRow|shoulder': [0.56, 1, 0.80],
  'pullup|elbow': [0.52, 1, 0.84], 'pulldown|elbow': [0.52, 1, 0.84], 'towelPullup|elbow': [0.48, 1, 0.84], 'cableRow|elbow': [0.52, 1, 0.84], 'machineRow|elbow': [0.52, 1, 0.84], 'proneRow|elbow': [0.52, 1, 0.84], 'barRow|elbow': [0.52, 1, 0.84], 'dbRow|elbow': [0.52, 1, 0.84], 'tbarRow|elbow': [0.52, 1, 0.84], 'invertedRow|elbow': [0.52, 1, 0.84],
  'crunch|spine': [0.40, 0.78, 1], 'pallof|spine': [0.48, 0.82, 1], 'deadBug|spine': [1, 0.45, 1], 'birdDog|spine': [0.42, 0.75, 1], 'birdDog|hip': [0.40, 0.75, 1], 'birdDog|shoulder': [0.40, 0.75, 1], 'bicycle|spine': [1, 0.45, 1], 'cableCrunch|spine': [0.45, 0.84, 1], 'reverseCrunch|spine': [0.38, 0.75, 1], 'vup|spine': [0.48, 0.80, 1], 'twist|spine': [1, 0.45, 1], 'woodchop|spine': [0.48, 1, 0.68], 'sideBend|spine': [1, 0.75, 0.35], 'abWheel|spine': [0.38, 0.76, 1], 'standAbWheel|spine': [0.32, 0.74, 1], 'barRollout|spine': [0.32, 0.74, 1], 'bodySaw|spine': [0.42, 0.80, 1], 'legRaise|spine': [0.20, 0.60, 1], 'weightedKneeRaise|spine': [0.22, 0.62, 1], 'lyingRaise|spine': [1, 0.78, 0.50], 'lyingRaise|hip': [1, 0.52, 0.58], 'lsit|spine': [0.50, 0.80, 1], 'superman|spine': [0.42, 0.78, 1], 'renegade|spine': [0.42, 0.82, 1], 'suitcaseDl|spine': [1, 0.78, 0.44], 'climber|hip': [1, 0.42, 1], 'climber|spine': [0.65, 0.95, 0.65],
  'hipThrust|hip': [0.50, 0.82, 1], 'swing|hip': [1, 0.75, 0.50], 'swing|spine': [1, 0.75, 0.55], 'gluteMachine|hip': [0.52, 0.84, 1], 'slider|knee': [0.48, 0.82, 1], 'slLyingCurl|knee': [0.55, 1, 0.48], 'bandedTke|knee': [0.32, 0.76, 1],
  'copeRaise|hip': [0.38, 0.80, 1], 'copeRaise|spine': [0.45, 0.84, 1], 'bandWalk|hip': [0.40, 0.82, 1], 'seatBandAbd|hip': [0.35, 0.78, 1], 'sideLying|hip': [0.38, 0.80, 1], 'sideAdd|hip': [0.38, 0.82, 1], 'hipLift|hip': [0.35, 0.76, 1], 'hipCable|hip': [0.45, 0.92, 1],
  'calfRaise|ankle': [0.38, 0.88, 1], 'seatedCalf|ankle': [0.38, 0.88, 1], 'legPress|ankle': [0.38, 0.88, 1], 'donkeyCalf|ankle': [0.38, 0.88, 1], 'dbCalf|ankle': [0.38, 0.88, 1], 'dbStandCalf|ankle': [0.38, 0.88, 1], 'barStandCalf|ankle': [0.38, 0.88, 1], 'slSeatedCalf|ankle': [0.38, 0.88, 1], 'bentStandCalf|ankle': [0.38, 0.88, 1],
  'tibRaise|ankle': [0.38, 0.82, 1], 'shinRaise|ankle': [0.38, 0.82, 1], 'bandTib|ankle': [0.38, 0.80, 1],
  'press|elbow': [0.58, 1, 0.72], 'pressMachine|elbow': [0.65, 1, 0.58], 'ohp|elbow': [0.58, 1, 0.68], 'facePull|shoulder': [0.52, 1, 0.84], 'facePull|elbow': [0.52, 1, 0.84],
  'cuff|shoulder': [0.42, 1, 0.56], 'cuffInt90|shoulder': [0.44, 1, 0.58], 'bandCuffEr|shoulder': [0.36, 0.78, 1], 'bandCuffIr|shoulder': [0.36, 0.78, 1],
  'legPress|hip': [0.50, 0.80, 1], 'hackSquat|hip': [0.48, 0.80, 1], 'shrug|wrist': [1, 1, 1],
  'kneelPulldown|scap': [0.42, 0.80, 1], 'kneelPulldown|shoulder': [0.56, 1, 0.76], 'kneelPulldown|elbow': [0.52, 1, 0.84], 'scapPull|scap': [0.45, 0.82, 1], 'scapPull|shoulder': [0.50, 0.82, 1],
  'sealRow|scap': [0.50, 0.84, 1], 'sealRow|shoulder': [0.56, 1, 0.78], 'sealRow|elbow': [0.52, 1, 0.84], 'chestTbar|scap': [0.50, 0.86, 1], 'chestTbar|shoulder': [0.56, 1, 0.76], 'chestTbar|elbow': [0.52, 1, 0.84], 'meadows|scap': [0.48, 0.84, 1], 'meadows|shoulder': [0.54, 1, 0.76], 'meadows|elbow': [0.52, 1, 0.84], 'renegade|scap': [0.48, 0.84, 1], 'renegade|shoulder': [0.52, 1, 0.76], 'renegade|elbow': [0.52, 1, 0.84],
  'cablePress|serratus': [0.42, 0.75, 1], 'cablePress|elbow': [0.65, 1, 0.65], 'pikePushup|serratus': [1, 0.7, 0.45], 'pikePushup|shoulder': [0.40, 0.80, 1], 'pikePushup|elbow': [0.40, 0.84, 1],
  'plateRaise|scap': [0.35, 0.75, 1], 'cuffKnee|shoulder': [1, 0.85, 0.35], 'thruster|shoulder': [0.35, 0.80, 1], 'thruster|elbow': [0.30, 0.80, 1], 'thruster|scap': [0.40, 0.80, 1], 'thruster|serratus': [0.35, 0.75, 1],
  'pendulum|hip': [0.48, 0.80, 1],
  'wristCurl|wrist': [0.42, 1, 0.58], 'wristBack|wrist': [0.42, 1, 0.58], 'cableRevWrist|wrist': [0.35, 0.85, 1], 'wristRoller|wrist': [1, 0.45, 1], 'radialDev|wrist': [0.38, 0.82, 1],
  'neckMachine|neck': [0.40, 0.84, 1], 'bandNeck|neck': [0.35, 0.76, 1], 'bandSideNeck|neck': [0.35, 0.76, 1], 'cableNeckExt|neck': [0.38, 0.80, 1], 'bandNeckFlex|neck': [0.35, 0.76, 1],
  'heelTaps|spine': [1, 0.45, 1], 'wipers|spine': [1, 0.48, 1], 'hangWiper|spine': [1, 0.48, 1], 'landmineTwist|spine': [1, 0.50, 1], 'sideBend45|spine': [0.55, 1, 0.55],
  'preacherCurl|elbow': [0.95, 1, 0.45], 'handstand|shoulder': [0.48, 0.86, 1], 'benchDip|shoulder': [0.40, 0.80, 1],
  'plyoJump|knee': [0.55, 1, 0.72], 'plyoJump|hip': [0.52, 1, 0.70], 'plyoJump|ankle': [0.65, 1, 0.82], 'plyoJump|spine': [0.6, 0.9, 0.75],
  'plyoUpper|shoulder': [0.5, 1, 0.65], 'plyoUpper|elbow': [0.5, 1, 0.68], 'plyoUpper|scap': [0.5, 1, 0.70], 'plyoUpper|spine': [0.55, 1, 0.72], 'plyoUpper|wrist': [0.65, 1, 0.80],
  'stabMove|spine': [0.75, 1, 0.85], 'stabMove|shoulder': [0.68, 1, 0.82], 'stabMove|hip': [0.68, 1, 0.82], 'stabMove|knee': [0.65, 1, 0.80], 'stabMove|neck': [0.72, 1, 0.85],
};
const through = ([a, b, c], p) => (p < 0.5 ? lerp(a, b, p * 2) : lerp(b, c, p * 2 - 1));
const soft = (k, p) => through(k, p) * 0.6 + through(k, clamp(p - 0.12)) * 0.2 + through(k, clamp(p + 0.12)) * 0.2;

/**
 * Sample a movement. Returns per muscle a curve T (0..1), the point of highest
 * tension and, for the drawing, the joint whose lever matters most.
 */
export function analyse(ex, mv, rig, body, only) {
  const kind = ex.move[0], ids = ex.top.map((t) => t[0]), main = ids[0], work = mv.side ?? 0, n = N + 1;
  const C = Object.fromEntries(ids.map((m) => [m, []])), M = Object.fromEntries(ids.map((m) => [m, new Float32Array(n)])), len = Object.fromEntries(ids.map((m) => [m, new Float32Array(n)])), box = [], path = [];
  const g = { g: V(), a: V(), n: V(), d: V() }, at = V(), d = V(), J = V();
  for (let i = 0; i < n; i++) {
    const p = i / N; rig.solve(mv.pose(p)); mv.sync?.(rig, p); const L = mv.load(rig, p); path.push(L.at.clone());
    if (body && i % 2 === 0) { body.measure(only || ids); for (const m of ids) len[m][i] = body.length(m, work); }
    if (i % 8 === 0) {
      for (const nm of ['elbow', 'knee', 'ankle', 'shoulder', 'hip']) for (const s of [0, 1]) box.push(rig.joint(nm, s).clone());
      for (const [a, b, l] of [['neck', 'head', 0.19], ['elbow', 'wrist', 0.15], ['ankle', 'toes', 0.07]]) for (const s of [0, 1]) { const e = rig.joint(b, s).clone(); box.push(e.addScaledVector(e.clone().sub(rig.joint(a, s)).normalize(), l)); }
    }
    d.copy(L.dir).normalize(); rig.grip(work, g);
    for (const m of ids) {
      setLever(jointOf(m, mv, kind), kind, rig, L, work, g, J, at);
      C[m].push(J.clone().sub(at).cross(d));
    }
  }
  // a lever only counts while the load works against the muscle
  for (const m of ids) { let k = 0; C[m].forEach((c, i) => { if (c.lengthSq() > C[m][k].lengthSq()) k = i; }); const r = C[m][k].clone().normalize(); C[m].forEach((c, i) => { const l = c.length(); M[m][i] = l * smooth(-0.35, 0.35, l > 1e-5 ? c.dot(r) / l : 1) * (kind === 'lunge' && mv.stretch ? lerp(0.5, 1, i / N) : 1); }); }
  if (body) for (const m of ids) for (let i = 1; i < N; i += 2) len[m][i] = (len[m][i - 1] + len[m][i + 1]) / 2;
  const isStatic = ex.liveMode === 'static' || ex.mod === 'iso' || !!mv.still;
  const isPlyoImpulse = ex.mod === 'plyo' && typeof mv.impulseAt === 'function';
  const isStabCtrl = ex.mod === 'stab' && !isStatic;
  const out = {};
  for (const [m, score] of ex.top) {
    const jn = jointOf(m, mv, kind), mx = Math.max(...M[m]), grip = /^forearm/.test(m) && m !== main && !/^(wrist(Curl|Back|Roller)|cableRevWrist|radialDev)$/.test(kind),
      rawCam = mv.cam && !LEGS.test(kind) && jn === jointOf(main, mv, kind) ? mv.cam : null,
      cam = rawCam ? rawCam.map((v) => clamp(1 - (1 - v) * 2.4, 0.38, 1)) : null,
      shape = kind === 'twist' && cam ? null : PROFILE[`${kind}|${m}`] || PROFILE[`${kind}|${jn}`], prof = shape && mv.swap ? [1, shape[1], 1] : shape,   // left and right in turn: the same at both ends
      hold = isStatic || HOLD.test(kind) || (grip && !/curl/i.test(kind)) || (LEGS.test(kind) && ARM.has(jn)) || (TRUNK.has(m) && !prof && mv.joint !== SP && !HINGE.test(kind) && !/neck/i.test(kind) && mv.joint !== 'neck') || (!ARM.has(jn) && jn !== SP && ARM.has(JOINT[main]) && !HINGE.test(kind)), T = new Float32Array(n);
    const base = isStabCtrl ? 0.68 : score >= 66 ? 0.3 : 0.45;
    for (let i = 0; i < n; i++) {
      const p = i / N;
      const s = hold ? 1 : isPlyoImpulse ? mv.impulseAt(p) : prof ? soft(prof, p) : cam ? soft(cam, p) : mx < 0.05 ? 0.8 : M[m][i] / mx;
      T[i] = score / 100 * (base + (1 - base) * s);
    }
    let pk = 0; for (let i = 1; i < n; i++) if (T[i] > T[pk] + 1e-4) pk = i; const top = T[pk] || 1, k = score / 100 / top; for (let i = 0; i < n; i++) T[i] *= k;
    out[m] = { T, len: len[m], peak: pk / N, joint: jn };
  }
  return { m: out, main, box, path: path.some((v) => v.distanceTo(path[0]) > 0.03) ? path : [] };
}
const jointOf = (m, mv, kind) => { const j = JOINT[m]; if (/^hamstrings/.test(m) && (/^(kneeMachine|lyingCurl|slLyingCurl|nordic|slider|gluteHam)$/.test(kind) || (kind === 'hipCable' && mv.joint === KN))) return KN; if (m === 'quads-center' && mv.joint === HI) return HI; if (/^forearm/.test(m) && /curl/i.test(kind) && kind !== 'wristCurl') return EL; if (/^(upper-abs|lower-abs|obliques)$/.test(m)) return SP; return j; };

/** Joint J and a point on the line of the load: the distance between them is the lever arm. */
function setLever(jn, kind, rig, L, work, g, J, at) {
  J.copy(rig.joint(jn === SP ? 'lumbar' : jn === 'scap' ? (SHRUG.test(kind) ? 'clav' : SH) : jn, work)); at.copy(L.at); const mid = Math.abs(at.x) < 0.03;
  if (kind === 'hipThrust' && (jn === HI || jn === KN)) { at.copy(rig.joint('ankle', work)); at.x = J.x; } // the floor pushes back through the feet
  else if (FOOT.test(kind) && (jn === HI || jn === KN)) {
    const an = rig.joint('ankle', work).clone(), fw = rig.joint('toes', work).clone().sub(an); at.copy(an).addScaledVector(fw, 0.42);
    if (jn === HI) at.x = J.x; else { fw.y = 0; fw.normalize(); const l = J.clone().sub(at), k = l.dot(fw); at.copy(J).addScaledVector(fw, -k); if (kind === 'hackSquat') at.y -= l.y; }
  } else if (ARM.has(jn)) { if (PRESS.test(kind) && jn === SH) at.copy(rig.joint(EL, work)); else if (mid || L.ground) at.copy(g.g); } else if (mid || jn === SP) at.x = J.x;
}
const _g = { g: V(), a: V(), n: V(), d: V() };
/** For the drawing: joint, foot of the perpendicular on the line of the load, and the lever arm in metres. */
export function leverArm(ex, mv, rig, L, m, side, out) {
  rig.grip(side, _g); setLever(jointOf(m, mv, ex.move[0]), ex.move[0], rig, L, side, _g, out.J, out.F);
  const d = L.dir, k = (out.J.x - out.F.x) * d.x + (out.J.y - out.F.y) * d.y + (out.J.z - out.F.z) * d.z; out.F.addScaledVector(d, k); out.len = out.J.distanceTo(out.F); return out;
}

/** Curve value at phase p. */
export const at = (a, p) => { const x = clamp(p) * N, i = Math.min(N - 1, Math.floor(x)); return lerp(a[i], a[i + 1], x - i); };

/** Left and right share of a value for one-sided and alternating movements. */
export function sides(v, m, mv, p, ex) {
  if (mv.sideOf) { const [l, r] = mv.sideOf(p); return m === 'obliques' || !TRUNK.has(m) ? [v * l, v * r] : v; }
  if (mv.swap) { const r = clamp(p * 1.4 - 0.2), low = TRUNK.has(m) ? 0.8 : 0.35; return TRUNK.has(m) && m !== 'obliques' ? v : [v * lerp(1, low, 1 - r), v * lerp(low, 1, 1 - r)]; }
  if (mv.side === undefined) return v;
  if (ex.id === 'suitcase-carry') return m === 'obliques' || m === 'glute-med' ? [v * 0.45, v] : TRUNK.has(m) ? v : [v, v * 0.12];
  if (ex.move[0] === 'sideBend') return m === 'obliques' || m === 'lower-back' ? [v * 0.35, v] : [v, v * 0.1];
  if (mv.both) return v;
  if (TRUNK.has(m) && m !== 'obliques') return v;
  const o = m === 'obliques' ? 0.6 : 0.1; return mv.side ? [v * o, v] : [v, v * o];
}
