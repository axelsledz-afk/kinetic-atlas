/** More stations and postures: cable press, seal row, pendulum squat, sled, glute-ham raise, neck machine and others. */
import { TorusGeometry } from 'three';
import { V, D, X, Y, Z, DOWN, Torso, lerp, mix, rot, clamp, smooth, keys, solve1, stand, sit, hipFrom, leanFor, holdBar, holdBells, holdHandle, handLoad, midGrip, grips, place, trunk, legTo, onToes, sideRest, straight, bend, fit, track, clearLegs, hang, probe, within, BACK, SEAT, SHO, PEL, T1, T2, ANK, REACH } from './moves.js';
import { bench, pressStation, seatStation, crossover, rack, base, upright, SINK } from './gym.js';
import { hinge } from './moves-pull.js';
import { ballFromAnkle, ankleFromBall, ballFromHeel, rollFoot, rolledAnkle, landBar, landBase } from './moves-legs.js';
import { chest, curlUp } from './moves-core.js';
import { cyl, rbox, Flex } from './kit.js';

const footQ = (v, r) => { const q = v.clone(); if (r[2]) q.applyAxisAngle(Z, -r[2] * D); if (r[0]) q.applyAxisAngle(X, r[0] * D); if (r[1]) q.applyAxisAngle(Y, r[1] * D); return q; };

const LEG = T1 + T2, BOX = { w: 0.07, h: 0.07, bend: 0 }, RAIL = { w: 0.07, h: 0.05, bend: 0 };
const mat = (k, z = 0, len = 1.95) => k.add(rbox(0.68, 0.014, len, 0.005, 1), 'mat', { p: [0, 0, z] });
/** Knee, ankle and toes of a kneeling leg. */
const KNEEL = { u: V(-0.02, -1, 0), f: V(0, 0.02, -1), pole: Z, ank: 66 };
/** Flat bench or box seat along Z between z0 and z1, top at height H. */
function seatBench(k, z0, z1, H, { w = 0.32, x = 0, in: d = 0.1 } = {}) {
  k.pad(w, z1 - z0, { p: [x, H - SINK, (z0 + z1) / 2], h: 0.065 });
  for (const q of [z0 + d, z1 - d]) { k.tube([[x, 0.05, q], [x, H - 0.07, q]], BOX); k.tube([[x - 0.21, 0.035, q], [x + 0.21, 0.035, q]], RAIL); for (const s of [-1, 1]) k.foot(x + s * 0.18, q); }
  k.tube([[x, 0.05, z0 + d], [x, 0.05, z1 - d]], RAIL);
}
/** Follow a handle with a cable: returns sync for one tower and one D-handle. */
const follow = (tw, h, e = V()) => { let rest = null; return (g) => { holdHandle(h, g.g, g.a, tw.P, e); tw.set(e, rest ?? (rest = tw.P.distanceTo(e))); }; };
const toward = (tw, c) => ({ at: c, dir: tw.P.clone().sub(c).normalize() });

/** Chest press on the feet between two cable towers. */
export function cablePress(k) {
  const t = new Torso(V(0, 0.885, 0.02), 9), c = crossover(k, { h: 1.05, z: -0.42 }), tw = [c.L, c.R], go = tw.map((q) => follow(q, k.dhandle())), s = t.at(0.17, PEL + SHO, 0), A = t.at(0.35, 1.30, 0.13), B = V(0.095, s.y - 0.09, s.z + 0.575);
  return { stretch: 0,
    pose: (p) => ({ root: t.root, spine: { f: lerp(-3, 2, p) }, neck: { look: 2 }, arms: { L: { g: mix(A, B, p), a: mix(V(-0.92, 0.36, 0.1), V(-1, 0.1, 0), p).normalize(), pole: mix(V(1, -0.4, -0.6), V(1, -0.7, 0), p), rad: 0.0155, gird: { pro: lerp(-9, 11, p) } } }, legs: { L: { p: V(0.12, 0, 0.38), r: [0, 0, 0] }, R: { p: V(-0.12, 0, -0.12), r: [18, 0, 0] } } }),
    sync: (rig) => { const g = grips(rig, 0.0155); go.forEach((f, i) => f(g[i])); }, load: (rig) => ({ ...toward(tw[0], grips(rig, 0.0155)[0].g.clone()), both: true }) };
}

/** Push-up with the hips high: a shoulder press against the floor. */
export function pikePushup(k) {
  mat(k, -0.12); const toe = onToes(0.10, 0.006, -0.80), R = LEG * 0.985, at = (p) => { const a = lerp(53, 43, p) * D; return new Torso(V(0, toe.ankle.y + R * Math.sin(a), toe.ankle.z + R * Math.cos(a)), lerp(138, 135, p)); }, s0 = at(0).at(0.17, PEL + SHO, 0), zh = s0.z + Math.sqrt(0.585 ** 2 - s0.y ** 2);
  return { stretch: 1,
    pose: (p) => ({ root: at(p).root, spine: { f: 2 }, neck: { f: lerp(2, 4, p) }, arms: { L: { g: V(0.25, 0.006, zh), flat: [V(0.12, 0, 1).normalize(), DOWN], rad: 0, pole: V(0.7, 0.5, -1), spread: 5, gird: { el: 6, up: 5 } } }, legs: { L: { ...toe.leg, pole: V(0, -0.4, 1) } } }),
    load: (rig) => { const c = midGrip(rig); c.y = 0; return { at: c, dir: Y, ground: true }; } };
}

/** Front raise with one plate held by its rim. */
export function plateRaise(k) {
  const s = stand({ w: 0.14, knee: 8, pitch: -1 }), sh = s.t.at(0, PEL + SHO, 0), R0 = 0.16, pl = k.part(); k.plate(R0, 0.034, 0, pl);
  const at = (p) => { const a = lerp(-67, 6, p) * D, b = a + lerp(27, 5, p) * D; return { c: V(0, sh.y + 0.575 * Math.sin(a), sh.z + 0.575 * Math.cos(a)), n: V(0, Math.sin(b), Math.cos(b)) }; };
  return { stretch: 0, free: true,
    pose: (p) => { const { c, n } = at(p); return { root: s.t.root, spine: { f: -2 }, neck: { look: 0 }, arms: { L: { g: c.clone().setX(R0), flat: [n, V(-1, 0, 0)], plate: 0.034, pole: V(0.9, -0.8, -0.4), gird: { el: 5 * p, pro: 5 } } }, legs: s.legs }; },
    sync: (rig, p) => { const { c, n } = at(p); place(pl, c, n, V(0, n.z, -n.y)); }, load: (rig, p) => ({ at: at(p).c, dir: DOWN }) };
}

/** Bodyweight skull crusher on a bar in a rack: the head dips under the bar. */
export function bwTriceps(k) {
  const toe = onToes(0.10, 0.006, -1.05), L = PEL - ANK, plank = (a) => new Torso(V(0, toe.ankle.y + L * Math.sin(a * D), toe.ankle.z + L * Math.cos(a * D)), 90 - a), hi = plank(41), s = hi.at(0.17, PEL + SHO, 0), b = s.clone().addScaledVector(rot(hi.n, X, solve1((q) => Math.hypot(...['y', 'z'].map((c) => s[c] + 0.622 * rot(hi.n, X, q)[c] - toe.ankle[c])) - 1.785, -60, 0)), 0.622);
  rack(k, { z: b.z + 0.075, x: 0.6, h: 1.95, hook: b.y, bar: false, depth: 0.6, f: -1 }); const bar = k.barbell({ plates: [], len: 1.9 }); bar.position.set(0, b.y, b.z);
  return { stretch: 0,
    pose: (p) => ({ root: plank(lerp(26, 41, p)).root, spine: { f: -1 }, neck: { f: lerp(12, -8, p) }, arms: { L: { g: V(0.19, b.y, b.z), a: V(-1, 0, 0), pole: V(0.12, -1, 0.72), gird: { pro: 4 } } }, legs: { L: toe.leg } }),
    load: (rig) => ({ at: midGrip(rig), dir: Y, ground: true }) };
}

/** Seated external rotation: elbow on the raised knee, foot on the bench. */
export function cuffKnee(k) {
  const H = 0.46, t = new Torso(V(0, H + SEAT, -0.20), 11), bell = k.dumbbell(0.046, 0.052), body = { root: t.root, spine: { f: 9 } }; seatBench(k, -0.52, 0.76, H, { w: 0.34 });
  const hip = trunk(k, body).at('pelvis', 0.0913, 0.934, -0.0006), dirU = (e) => V(0.10, -Math.sin(e * D), Math.cos(e * D)).normalize(), arm = (u, th = 0) => { const up = V(0, 1, 0).addScaledVector(u, -u.y).normalize(), f = rot(up, u, th); return { u, f, a: u.clone().negate(), pole: f.clone().negate(), rad: 0.0155, gird: { pro: 5 } }; };
  const knee = (e) => { k.rig.solve({ ...body, arms: { L: arm(dirU(e)) } }); return k.rig.joint('elbow', 0).add(V(-0.01, -0.112, 0.012)); }, e0 = solve1((e) => knee(e).distanceTo(hip) - T1, 5, 85, 18), K = knee(e0), u = dirU(e0), ya = H - SINK + ANK, A = V(0.075, ya, K.z + Math.sqrt(T2 * T2 - (K.y - ya) ** 2 - (K.x - 0.075) ** 2));
  return { stretch: 0, side: 0, free: true,
    pose: (p) => ({ ...body, neck: { f: 10 }, arms: { L: arm(u, lerp(98, 2, p)), R: 'thigh' }, legs: { L: { p: ballFromAnkle(A, [0, -4, 0]), r: [0, -4, 0], pole: K.clone().sub(hip.clone().add(A).multiplyScalar(0.5)) }, R: { p: V(-0.27, 0, 0.22), r: [0, 8, 0], pole: V(-0.35, 0.4, 1) } } }),
    sync: (rig) => { const g = grips(rig, 0.0155)[0]; place(bell, g.g, g.a, Y); }, load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN }) };
}

/** Pull-up without bending the elbows: only the shoulder blades move. */
export function scapPull(k) {
  const yb = 2.30; rack(k, { z: 0, h: yb + 0.03, x: 0.6, depth: 0.75 });
  const make = (p, v) => { const t = new Torso(V(), lerp(1, -10, p)), o = t.at(0, PEL + SHO, 0); t.p.set(0, yb - v - o.y, lerp(-0.02, -0.06, p) - o.z); return { root: t.root, spine: { f: lerp(1, -7, p) }, neck: { look: lerp(6, 14, p) }, arms: { L: { g: V(0.26, yb, 0), a: V(-1, 0, 0), pole: V(0.95, -1, 0.18), rad: 0.016, gird: { el: lerp(19, -9, p), up: lerp(4, -7, p), pro: lerp(4, -9, p) } } }, legs: { L: { u: t.dir(0.02, -1, 0.08), f: t.dir(0, -1, -0.40), pole: t.dir(0, 0, 1), ank: 32 } } }; };
  const T = [0, 0.25, 0.5, 0.75, 1].map((p) => [p, straight(k, (v) => make(p, v), 0.88, 0.42)]);
  return { stretch: 0, joint: 'scap', pose: (p) => make(p, keys(p, T)), load: (rig) => ({ at: midGrip(rig), dir: Y, ground: true }) };
}

/** Half-kneeling pulldown with one arm; the cable comes from high in front. */
export function kneelPulldown(k) {
  const tw = k.tower({ p: [0.15, 0, 1.34], rot: 180, h: 2.0 }), go = follow(tw, k.dhandle()), yk = 0.04 + 0.057, P = V(0, yk + T1 * 0.998, 0); k.add(rbox(0.46, 0.05, 0.5, 0.02, 3), 'mat', { p: [0.09, 0.0155, -0.12] });
  const t = (p) => new Torso(P, lerp(11, -3, p)), s = t(0).at(0.17, PEL + SHO + 0.03, 0.02), A = s.clone().addScaledVector(tw.P.clone().sub(s).normalize(), 0.60), B = t(1).at(0.235, 1.245, 0.12);
  return { stretch: 0, side: 0,
    pose: (p) => { const q = t(p), g = mix(A, B, p).add(V(0.03 * Math.sin(Math.PI * p), 0, 0)), d = tw.P.clone().sub(g).setX(0).normalize(); return { root: q.root, spine: { f: lerp(5, -6, p), l: lerp(-5, 4, p) }, neck: { look: 6 }, arms: { L: { g, a: V(lerp(-0.5, 0, p), d.z, -d.y).normalize(), pole: V(0.45, -1, -0.15 - 0.5 * p), rad: 0.0155, gird: { el: lerp(13, -6, p), pro: lerp(8, -10, p) } }, R: 'thigh' }, legs: { L: KNEEL, R: { p: V(-0.13, 0, 0.535), r: [0, 0, 0], pole: V(-0.05, 0.5, 1) } } }; },
    sync: (rig) => go(grips(rig, 0.0155)[0]), load: (rig) => toward(tw, grips(rig, 0.0155)[0].g.clone()) };
}

/** Row lying face down on a high flat bench. */
export function sealRow(k) {
  const H = 0.93, t = new Torso(V(0, H + 0.13, -0.42), 90), z = (y) => t.at(0, y, 0).z, lo = 0.56, hi = 1.45, s = t.at(0.17, PEL + SHO, 0), w = 0.33; k.pad(0.26, hi - lo, { p: t.at(0, (lo + hi) / 2, 0.135).toArray(), h: 0.05 });
  const zs = [z(0.62), z(1.12)]; for (const q of zs) { k.tube([[0, 0.05, q], [0, H - 0.06, q]], BOX); k.tube([[-0.3, 0.035, q], [0.3, 0.035, q]], RAIL); for (const x of [-1, 1]) { k.foot(x * 0.26, q); k.tube([[x * 0.27, 0.05, q], [0, 0.42, q]], { w: 0.045, h: 0.045, bend: 0 }); } } k.tube([[0, 0.05, zs[0]], [0, 0.05, zs[1]]], RAIL); k.tube([[0, H - 0.085, zs[0]], [0, H - 0.085, zs[1]]], { w: 0.05, h: 0.05, bend: 0 });
  const bar = k.barbell({ plates: [0.17, 0.17] }), A = V(w, s.y - 0.605, s.z + 0.005), B = V(w, H - 0.095, z(1.33));
  return { stretch: 0, free: true,
    pose: (p) => ({ root: t.root, spine: { f: lerp(3, -4, p) }, neck: { f: -10 }, arms: { L: { g: mix(A, B, p), a: V(-1, 0, 0), pole: V(0.95, 0.75, -0.25), gird: { pro: lerp(15, -14, p) } } }, legs: { L: { u: V(0.03, -0.045, -1), f: V(0, 0.02, -1), pole: DOWN, ank: 34 } } }),
    sync: (rig) => holdBar(bar, rig), load: handLoad };
}

/** T-bar row with the chest on a sloping pad; two lever arms carry the plates. */
export function chestTbar(k) {
  const a0 = 47, t = new Torso(V(0, 1.0, -0.30), a0), w = 0.265, s = t.at(0.17, PEL + SHO, 0), A = V(0, s.y - 0.612, s.z + 0.02), B = t.at(0, 1.205, 0.10), M = A.clone().add(B).multiplyScalar(0.5), ab = B.clone().sub(A).normalize(), piv = M.clone().addScaledVector(V(0, -ab.z, ab.y), 0.86), R = A.clone().sub(piv), Rb = B.clone().sub(piv), ang = Math.atan2(Rb.y, -Rb.z) - Math.atan2(R.y, -R.z), at = (p) => rot(R, X, ang * p / D).add(piv);
  const c = t.at(0, 1.28, 0.150); k.pad(0.25, 0.40, { p: c.toArray(), r: [-(90 - a0), 0, 0], h: 0.07 }); const u = t.at(0, 1.26, 0.255); k.tube([u.toArray(), [0, u.y - 0.30, u.z + 0.10], [0, 0.05, u.z + 0.16]], { ...BOX, bend: 0.1 });
  const zf = -0.50, zp = piv.z; k.add(rbox(0.66, 0.02, 0.42, 0.006, 2), 'dark', { p: [0, 0.11, zf + 0.03] }); k.add(rbox(0.62, 0.006, 0.38, 0.002, 1), 'rubber', { p: [0, 0.121, zf + 0.03] }); for (const x of [-1, 1]) { k.tube([[x * 0.28, 0.035, zf - 0.2], [x * 0.28, 0.035, zp + 0.1]], RAIL); k.foot(x * 0.28, zf - 0.16); k.foot(x * 0.28, zp + 0.06); k.tube([[x * 0.28, 0.05, zf + 0.03], [x * 0.28, 0.10, zf + 0.03]], { w: 0.05, h: 0.3, bend: 0 }); k.tube([[x * 0.28, 0.05, zp], [x * 0.28, piv.y + 0.03, zp]], BOX); }
  k.tube([[-0.28, 0.035, u.z + 0.16], [0.28, 0.035, u.z + 0.16]], RAIL); k.tube([[-0.28, piv.y - 0.2, zp], [0.28, piv.y - 0.2, zp]], RAIL); k.tube([[-0.38, piv.y, zp], [0.38, piv.y, zp]], { r: 0.017, bend: 0, mat: 'chrome' });
  const arm = k.part(); arm.position.copy(piv); for (const x of [-1, 1]) { k.add(cyl(0.045, 0.07, 28), 'dark', { p: [x * 0.375, 0, 0], r: [0, 0, 90], to: arm }); k.tube([[x * 0.375, 0, 0], [x * 0.375, R.y, R.z], [x * 0.17, R.y, R.z]], { r: 0.021, bend: 0.05, to: arm }); k.grip(0.14, { p: [x * w, R.y, R.z], rad: 0.0245, to: arm }); const q = k.part(arm); q.position.set(0, R.y * 0.60, R.z * 0.60); k.add(cyl(0.024, 0.20, 20), 'chrome', { p: [x * 0.485, 0, 0], r: [0, 0, 90], to: q }); k.plate(0.18, 0.044, x * 0.44, q); k.plate(0.18, 0.044, x * 0.488, q); k.add(cyl(0.036, 0.022, 20), 'rubber', { p: [x * 0.525, 0, 0], r: [0, 0, 90], to: q }); }
  k.tube([[-0.375, R.y * 0.30, R.z * 0.30], [0.375, R.y * 0.30, R.z * 0.30]], { r: 0.018, bend: 0, to: arm });
  return { stretch: 0,
    pose: (p) => ({ root: t.root, spine: { f: lerp(4, -5, p) }, neck: { f: -14 }, arms: { L: { g: at(p).setX(w), a: V(-1, 0, 0), pole: V(0.95, 0.35, -0.75), rad: 0.0245, gird: { pro: lerp(15, -14, p) } } }, legs: { L: { p: V(0.15, 0.124, zf + 0.107), r: [0, 0, 0], pole: V(0, 0, 1) } } }),
    sync: (rig, p) => { arm.rotation.x = ang * p; }, load: (rig, p) => { const v = at(p), r = v.clone().sub(piv).normalize(); return { at: v, dir: V(0, r.z, -r.y) }; } };
}

/** One-arm row with the end of a landmine bar that lies beside the lifter. */
export function meadows(k) {
  const h = hinge(58, { shank: 14, thigh: 40, w: 0.13 }), t = h.t, s = t.at(0.17, PEL + SHO, 0), A = V(0.29, s.y - 0.600, s.z + 0.02), B = t.at(0.36, 1.13, 0.03), L = 1.86, R = L - 0.045, piv = V(A.x + Math.sqrt(R * R - (A.y - 0.06) ** 2), 0.06, A.z - 0.10), arm = k.part(); landBar(k, arm, L, [0.17, 0.17]); landBase(k, piv); arm.position.copy(piv);
  const at = (p) => mix(A, B, p).sub(piv).setLength(R).add(piv);
  return { stretch: 0, side: 0, free: true,
    pose: (p) => { const g = at(p); return { root: { p: t.p, r: [58, 0, lerp(-3, 3, p)] }, spine: { f: 2, r: lerp(5, -4, p) }, neck: { f: -16 }, arms: { L: { g, a: g.clone().sub(piv).normalize(), pole: V(0.95, 0.75, -0.55), rad: 0.0245, gird: { pro: lerp(16, -14, p) } }, R: 'knee' }, legs: { L: { p: V(0.13, 0, -0.27), r: [24, 0, 0] }, R: { p: V(-0.13, 0, 0.36), r: [0, 0, 0] } } }; },
    sync: (rig) => { const c = grips(rig, 0.0245)[0].g; arm.quaternion.setFromUnitVectors(V(0, 0, -1), c.clone().sub(piv).normalize()); }, load: (rig) => ({ at: grips(rig, 0.0245)[0].g.clone(), dir: DOWN }) };
}

/** Plank on two dumbbells, rowing one of them. */
export function renegade(k) {
  mat(k, -0.22); const r = 0.066, bells = [k.dumbbell(r, 0.085), k.dumbbell(r, 0.085)], toe = onToes(0.21, 0.006, -0.88), L = PEL - ANK, hy = r + 0.007, sg = Math.asin((hy + 0.578 - toe.ankle.y) / (L + SHO)) / D, t = new Torso(V(0, toe.ankle.y + L * Math.sin(sg * D), toe.ankle.z + L * Math.cos(sg * D)), 90 - sg), s = t.at(0.17, PEL + SHO, 0), A = V(0.20, hy, s.z), B = t.at(0.27, 1.13, 0.06);
  const pole = V(0.75, 0.25, -1), row = (p) => { const g = mix(A, B, smooth(0, 1, p)); return { g, a: V(0, 0.18 * p, 1).normalize(), pole: V(0.55, 0.9, -1), rad: 0.0155, gird: { pro: lerp(8, -14, p) } }; };
  return { stretch: 0, side: 0, free: true,
    pose: (p) => ({ root: { p: t.p, r: [t.r[0], 0, lerp(0, 3, p)] }, spine: { f: 0, r: -3 * p }, neck: { f: -12 }, arms: { L: row(p), R: { g: V(-A.x, hy, A.z), a: Z, pole: V(-pole.x, pole.y, pole.z), rad: 0.0155, gird: { pro: 8 } } }, legs: { L: { ...toe.leg }, R: { ...toe.leg, p: toe.leg.p.clone().setX(-0.21) } } }),
    sync: (rig) => holdBells(bells, rig), load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN }) };
}

/** Wrist curl with the bar behind the body. */
export function wristBack(k) {
  const s = stand({ w: 0.13, knee: 6, pitch: 3 }), bar = k.barbell({ plates: [0.15] });
  return { stretch: 0, free: true, joint: 'wrist',
    pose: (p) => ({ root: s.t.root, spine: { f: -2 }, neck: { look: 0 }, arms: { L: { u: V(0.13, -1, -0.24), f: V(0.03, -1, -0.24), pole: V(0.5, 0, -1), a: V(-1, 0, 0), ext: lerp(26, -50, p), curl: lerp(0.78, 1, smooth(0, 0.4, p)) } }, legs: s.legs }),
    sync: (rig) => holdBar(bar, rig), load: handLoad };
}

/** Stick with a cord and a plate, rolled up by the wrists. */
export function wristRoller(k) {
  const s = stand({ w: 0.14, knee: 6, pitch: -3 }), stick = k.part(), pl = k.part(), cord = k.cable(0.0045), wind = k.part(stick); k.tube([[-0.24, 0, 0], [0.24, 0, 0]], { r: 0.0135, bend: 0, mat: 'chrome', to: stick }); for (const x of [-1, 1]) k.grip(0.14, { p: [x * 0.125, 0, 0], to: stick }); k.add(cyl(0.021, 0.05, 20), 'rope', { r: [0, 0, 90], to: wind }); k.plate(0.11, 0.03, 0, pl);
  return { stretch: 0, free: true, joint: 'wrist', swap: true,
    pose: (p) => { const e = lerp(-1, 1, p) * 32, arm = (x, ext) => ({ g: s.t.at(x * 0.118, 1.305, 0.535), pole: V(0.6 * x, -1, 0), a: V(-x, 0, 0), ext, rad: 0.0155 }); return { root: s.t.root, spine: { f: -3 }, neck: { look: 4 }, arms: { L: arm(1, -e), R: arm(-1, e) }, legs: s.legs }; },
    sync: (rig, p) => { const g = grips(rig, 0.0155), c = g[0].g.clone().add(g[1].g).multiplyScalar(0.5); place(stick, c, g[0].g.clone().sub(g[1].g), Y); wind.rotation.x = -p * 3; const y = lerp(0.30, 0.62, p), q = V(c.x, y, c.z + 0.02); pl.position.copy(q); k.span(cord, c.clone().add(V(0, 0, 0.02)), q.clone().add(V(0, 0.028, 0))); }, load: (rig) => { const c = midGrip(rig, V()); return { at: c, dir: DOWN }; } };
}

/** Pendulum squat: back and shoulders in a carriage on a swinging arm, hinged behind the lifter. */
export function pendulum(k) {
  const T0 = 15, fr = [-T0, 4, 0], A = V(0.16, 0.215, 0.34), H0 = V(0, 1.045, 0.163), H1 = V(0, 0.483, -0.01), half = 17, M = H0.clone().add(H1).multiplyScalar(0.5), ch = H1.clone().sub(H0), l = ch.length() / 2; ch.normalize(); const piv = M.clone().addScaledVector(V(0, -ch.z, ch.y), l / Math.tan(half * D)), a0 = -20;
  const at = (p) => new Torso(rot(H0.clone().sub(piv), X, 2 * half * p).add(piv), a0 + 2 * half * p), t0 = at(0), ball = ballFromAnkle(A, fr), up = V(0, Math.sin(T0 * D), Math.cos(T0 * D)), pn = V(0, up.z, -up.y), pc = V(0, ball.y, ball.z).addScaledVector(up, -0.02);
  k.add(rbox(0.64, 0.024, 0.46, 0.006, 2), 'dark', { p: pc.clone().addScaledVector(pn, -0.013).toArray(), r: [-T0, 0, 0] }); for (let i = -4; i <= 4; i++) k.add(rbox(0.60, 0.005, 0.008, 0.001, 1), 'rubber', { p: pc.clone().addScaledVector(up, i * 0.047).toArray(), r: [-T0, 0, 0] });
  for (const s of [-1, 1]) { const x = s * 0.40; k.tube([[x, 0.035, piv.z - 0.5], [x, 0.035, pc.z + 0.30]], RAIL); k.foot(x, piv.z - 0.46); k.foot(x, pc.z + 0.26); k.tube([[x, 0.05, piv.z], [x, piv.y + 0.04, piv.z]], { w: 0.09, h: 0.07, bend: 0 }); k.tube([[x, 0.05, piv.z - 0.42], [x, piv.y - 0.25, piv.z - 0.03]], { w: 0.05, h: 0.05, bend: 0 }); k.tube([[s * 0.28, pc.y - 0.04, pc.z], [x, 0.05, pc.z + 0.02]], { w: 0.05, h: 0.05, bend: 0 }); }
  for (const z of [piv.z - 0.46, pc.z + 0.26]) k.tube([[-0.40, 0.035, z], [0.40, 0.035, z]], RAIL); k.tube([[-0.36, piv.y, piv.z], [0.36, piv.y, piv.z]], { r: 0.019, bend: 0, mat: 'chrome' });
  const sw = k.part(), L = (x, y, d) => t0.at(x, y, -BACK - d).sub(piv).toArray(); sw.position.copy(piv); k.pad(0.34, 0.80, { p: L(0, 1.24, 0), r: [90 + a0, 0, 0], h: 0.07, to: sw }); const q = V(...L(0, 1.16, 0.125));
  for (const s of [-1, 1]) { k.pad(0.10, 0.26, { p: t0.at(s * 0.135, 1.535, -0.005).sub(piv).toArray(), r: [180 + a0, 0, 0], h: 0.07, to: sw }); k.tube([L(s * 0.12, 1.50, 0.1), L(s * 0.30, 1.50, 0.1), t0.at(s * 0.30, 1.50, 0.18).sub(piv).toArray()], { r: 0.015, bend: 0.05, mat: 'chrome', to: sw }); k.tube([L(s * 0.12, 1.60, 0.12), L(s * 0.12, 0.92, 0.12)], { w: 0.06, h: 0.05, bend: 0, to: sw }); k.tube([[s * 0.30, 0, 0], [s * 0.30, q.y, q.z]], { w: 0.05, h: 0.08, bend: 0, to: sw }); k.add(cyl(0.05, 0.08, 28), 'dark', { p: [s * 0.32, 0, 0], r: [0, 0, 90], to: sw }); k.tube([[s * 0.30, 0, 0], [s * 0.30, -0.02, -0.40]], { w: 0.05, h: 0.07, bend: 0, to: sw });
    const g = k.part(sw); g.position.set(s * 0.33, q.y * 0.62, q.z * 0.62); k.add(cyl(0.024, 0.26, 20), 'chrome', { p: [s * 0.10, 0, 0], r: [0, 0, 90], to: g }); k.plate(0.20, 0.046, s * 0.075, g); k.plate(0.20, 0.046, s * 0.125, g); }
  k.tube([[-0.30, q.y, q.z], [0.30, q.y, q.z]], { w: 0.06, h: 0.06, bend: 0, to: sw }); k.tube([[-0.30, -0.02, -0.40], [0.30, -0.02, -0.40]], { w: 0.06, h: 0.06, bend: 0, to: sw }); const cw = k.part(sw); cw.position.set(0, -0.02, -0.40); k.plate(0.15, 0.046, -0.05, cw, 'dark'); k.plate(0.15, 0.046, 0.05, cw, 'dark');
  return { stretch: 1, cam: [0.9, 1, 1],
    pose: (p) => { const t = at(p); return { root: t.root, spine: { f: 2 }, neck: { f: lerp(12, 2, p) }, arms: { L: { g: t.at(0.30, 1.50, 0.15), a: t.dir(0, 0, -1), pole: t.dir(0.8, -1, 0.2), rad: 0.017 } }, legs: { L: { p: ball, r: fr, pole: V(0.14, 0.2, 1) } } }; },
    sync: (rig, p) => { sw.rotation.x = 2 * half * p * D; }, load: (rig, p) => { const c = at(p).at(0, 1.50, -0.02), r = c.clone().sub(piv); return { at: c, dir: V(0, -r.z, r.y).normalize() }; } };
}

/** Squat with dumbbells on the shoulders that flows into an overhead press. */
export function thruster(k) {
  const bells = [k.dumbbell(0.062, 0.078), k.dumbbell(0.062, 0.078)], at = (q) => { const h = hipFrom(lerp(2, 34, q), lerp(3, 101, q), { out: lerp(6, 24, q) }); h.y -= 0.004 * (1 - q); return new Torso(h, solve1((f) => h.z + 0.55 * Math.sin(f * D) + 0.05 * Math.cos(f * D) - 0.055, -20, 80)); };
  return { stretch: 0, free: true,
    pose: (p) => { const q = 1 - smooth(0, 0.6, p), r = smooth(0.4, 1, p), t = at(q), s = t.at(0.17, PEL + SHO, 0), g = mix(t.at(0.215, 1.545, 0.128), V(0.18, s.y + 0.672, s.z + 0.005), r); g.z += 0.05 * Math.sin(Math.PI * r) * (1 - r); return { root: t.root, spine: { f: lerp(-3, -6, q) }, neck: { look: lerp(2, 5, q) }, arms: { L: { g, a: mix(t.dir(-0.15, 0.12, -1), V(-0.35, 0, -1), r).normalize(), pole: mix(V(0.45, -1, 0.75), V(0.8, -0.6, 0.4), r), rad: 0.0155, gird: { el: 6 * r, up: 4 * r } } }, legs: { L: { p: V(0.19, 0, 0.107), r: [0, 2, 0] } } }; },
    sync: (rig) => holdBells(bells, rig), load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN, both: true }) };
}

/** Side lunge: one leg bends, the other stays straight. `deep`: Cossack squat without weight. */
export function lateralLunge(k, { deep = false } = {}) {
  const w = deep ? 0.57 : 0.50, ax = w - 0.0415, xe = deep ? 0.335 : 0.265, ze = deep ? -0.12 : -0.20, kb = deep ? null : k.kettlebell(), hip = (p) => { const x = xe * p, z = lerp(-0.006, ze, p); return V(x, ANK + Math.sqrt(0.861 ** 2 - (x - 0.0913 + ax) ** 2 - (z - 0.0043) ** 2), z); };
  return { stretch: 1, side: 0, free: true,
    pose: (p) => { const t = new Torso(hip(p), lerp(2, deep ? 27 : 37, p)), pose = { root: t.root, spine: { f: lerp(-2, -4, p) }, neck: { look: lerp(2, 6, p) } }, T = trunk(k, pose), r = [deep ? lerp(0, -30, smooth(0.2, 1, p)) : 0, -4, 0], b = ballFromHeel(V(ax - 0.0042, 0.001, -0.056), r), hold = (s) => ({ g: T.at('thorax', s * 0.064, 1.335, 0.232), a: T.dir('thorax', -s * 0.16, 1, 0.02), pole: V(s * 0.45, -1, -0.15), rad: 0.0165 }); let L, R;
      if (kb) { L = hold(1); R = hold(-1); } else { const q = smooth(0, 0.6, p), d = V(lerp(0.40, -0.05, q), lerp(-1, 0.10, q), lerp(0.34, 1, q)); L = { u: d, f: d.clone().setX(lerp(0.16, -0.12, q)), pole: V(0.6, -0.7, -0.4), pron: 90, curl: 0.1, thumb: 0.12 }; }
      return { ...pose, arms: { L, ...(R ? { R } : {}) }, legs: { L: { p: V(w, 0, 0.107), r: [0, 6, 0], pole: V(0.25, 0.1, 1) }, R: { p: b.setX(-b.x), r: [r[0], 4, 0], pole: V(-0.1, 0.1, 1) } } }; },
    sync: (rig) => { if (kb) { const c = midGrip(rig, V()), g = grips(rig)[0]; place(kb, c.addScaledVector(g.a, 0.032), X, g.a); } }, load: (rig) => (kb ? handLoad(rig) : { at: rig.joint('thoracic'), dir: DOWN }) };
}

/** Reverse hyperextension: the trunk lies on a high pad, the legs swing a loaded pendulum. */
export function reverseHyper(k) {
  const H = 1.02, t = new Torso(V(0, H + 0.133, 0), 90), hy = t.p.y, lo = 1.005, hi = 1.45, c = t.at(0, (lo + hi) / 2, 0.133), x0 = 0.31; k.pad(0.40, hi - lo, { p: c.toArray(), h: 0.085 });
  for (const s of [-1, 1]) { const x = s * x0; k.tube([[x, 0.05, 0], [x, hy + 0.03, 0]], { w: 0.09, h: 0.07, bend: 0 }); k.tube([[x, 0.035, -0.42], [x, 0.035, 0.72]], RAIL); k.foot(x, -0.38); k.foot(x, 0.68); k.tube([[x, 0.05, 0.60], [x, H - 0.13, 0.42], [x, H - 0.13, 0.02]], { w: 0.06, h: 0.06, bend: 0.08 }); k.tube([[s * 0.10, H - 0.15, 0.42], [s * 0.10, H - 0.15, 0.62], [s * 0.34, H - 0.15, 0.62]], { r: 0.014, bend: 0.04, mat: 'chrome' }); k.grip(0.14, { p: [s * 0.255, H - 0.15, 0.62] }); }
  for (const z of [0.42, 0.16]) k.tube([[-x0, H - 0.13, z], [x0, H - 0.13, z]], { w: 0.06, h: 0.05, bend: 0 }); for (const z of [-0.38, 0.68]) k.tube([[-x0, 0.035, z], [x0, 0.035, z]], RAIL);
  const sw = k.part(); sw.position.set(0, hy, 0); for (const s of [-1, 1]) { k.add(cyl(0.045, 0.06, 28), 'dark', { p: [s * 0.255, 0, 0], r: [0, 0, 90], to: sw }); k.tube([[s * 0.245, 0, 0], [s * 0.245, -0.80, -0.092], [s * 0.12, -0.80, -0.092]], { w: 0.045, h: 0.05, bend: 0.04, to: sw }); k.roller(0.17, 0.045, { p: [s * 0.095, -0.80, -0.092], to: sw }); const g = k.part(sw); g.position.set(s * 0.245, -0.64, -0.074); k.add(cyl(0.024, 0.22, 20), 'chrome', { p: [s * 0.09, 0, 0], r: [0, 0, 90], to: g }); k.plate(0.16, 0.044, s * 0.075, g); }
  return { stretch: 0, joint: 'hip',
    pose: (p) => { const c1 = lerp(76, -2, p) * D, b = 3 * D, dir = (a) => V(0, -Math.sin(a), -Math.cos(a)); return { root: t.root, spine: { f: lerp(5, -3, p) }, neck: { f: -8 }, arms: { L: { g: V(0.255, H - 0.15, 0.62), a: V(-1, 0, 0), pole: V(1, -0.15, -0.35), rad: 0.0165 } }, legs: { L: { u: dir(c1), f: dir(c1 - b), pole: V(0, -Math.cos(c1), Math.sin(c1)), ank: 12 } } }; },
    sync: (rig, p) => { sw.rotation.x = (90 - lerp(76, -2, p)) * D; }, load: (rig) => ({ at: rig.joint('ankle', 0).setX(0), dir: DOWN }) };
}

/** Glute-ham raise: the feet are locked, the knees turn on two round pads. */
export function gluteHam(k) {
  const ky = 1.0, za = -T2, rl = 0.13; for (const s of [-1, 1]) { k.roller(0.20, rl, { p: [s * 0.108, ky - 0.080 - rl, 0.095] }); k.roller(0.17, 0.045, { p: [s * 0.10, ky + 0.098, za + 0.055] }); k.roller(0.17, 0.045, { p: [s * 0.10, ky - 0.072, za + 0.120] }); k.tube([[s * 0.24, ky - 0.10, -0.12], [s * 0.24, ky + 0.10, -0.02], [s * 0.24, ky + 0.10, 0.14]], { r: 0.015, bend: 0.05, mat: 'dark' }); }
  k.add(rbox(0.46, 0.34, 0.018, 0.006, 2), 'rubber', { p: [0, ky - 0.045, za - 0.085] }); k.tube([[-0.21, ky - 0.080 - rl, 0.095], [0.21, ky - 0.080 - rl, 0.095]], { r: 0.03, bend: 0 }); k.tube([[-0.24, ky - 0.10, -0.12], [0.24, ky - 0.10, -0.12]], { w: 0.05, h: 0.05, bend: 0 });
  for (const s of [-1, 1]) { k.tube([[s * 0.225, ky + 0.098, za + 0.055], [s * 0.225, ky - 0.072, za + 0.120], [s * 0.225, ky - 0.20, za - 0.03]], { w: 0.04, h: 0.04, bend: 0.02 }); k.tube([[s * 0.05, ky + 0.098, za + 0.055], [s * 0.225, ky + 0.098, za + 0.055]], { r: 0.012, bend: 0, mat: 'chrome' }); k.tube([[s * 0.05, ky - 0.072, za + 0.120], [s * 0.225, ky - 0.072, za + 0.120]], { r: 0.012, bend: 0, mat: 'chrome' }); }
  const yr = ky - 0.24; k.tube([[-0.225, ky - 0.20, za - 0.03], [0.225, ky - 0.20, za - 0.03]], { w: 0.05, h: 0.05, bend: 0 }); k.tube([[0, yr, za - 0.12], [0, yr, 0.12]], { w: 0.07, h: 0.08, bend: 0 }); k.tube([[0, 0.05, 0.22], [0, yr, 0.095]], BOX); k.tube([[0, 0.05, za - 0.16], [0, yr, za - 0.05]], BOX); base(k, za - 0.22, 0.30, { w: 0.68 });
  return { stretch: 0, joint: 'knee',
    pose: (p) => { const a = lerp(89, 12, p) * D, h = V(0, ky + T1 * Math.cos(a), T1 * Math.sin(a)), t = new Torso(h, a / D - 1); return { root: t.root, spine: { f: 0 }, neck: { f: lerp(-10, -2, p) }, arms: { L: 'chest', R: 'chest2' }, legs: { L: { u: V(0, -Math.cos(a), -Math.sin(a)), f: V(0, 0.004, -1), pole: V(0, -1, 0.5), ank: 4 } } }; },
    load: (rig) => ({ at: rig.joint('lumbar').lerp(rig.joint('thoracic'), 0.35), dir: DOWN }) };
}

/** Side steps with an elastic band just above the knees. */
export function bandWalk(k) {
  const rows = [0, 1, 2, 3].map(() => new Flex(k, 0.0068, 'rope', 64, 8)), H = hipFrom(22, 48, { out: 10 });
  const ring = (rig, u) => { const leg = [0, 1].map((s) => { const n = rig.joint('knee', s), v = rig.joint('hip', s).sub(n).normalize(), f = Z.clone().addScaledVector(v, -v.z).normalize(); return { c: n.addScaledVector(v, u), f, x: s ? -1 : 1 }; }), P = (q, a, b) => q.c.clone().addScaledVector(q.f, a).add(V(q.x * b, 0, 0)), [l, r] = leg; const front = [P(l, 0.083, 0.012), P(l, 0.058, 0.052), P(l, 0.010, 0.070), P(l, -0.036, 0.046), P(l, -0.052, 0.004)], back = [P(r, -0.052, 0.004), P(r, -0.036, 0.046), P(r, 0.010, 0.070), P(r, 0.058, 0.052), P(r, 0.083, 0.012)], m = front[0].clone().add(back[4]).multiplyScalar(0.5); return [m, ...front, front[4].clone().add(back[0]).multiplyScalar(0.5), ...back, m.clone()]; };
  return { stretch: 0, side: 0, both: true, joint: 'hip',
    pose: (p) => { const xl = lerp(0.135, 0.335, p), x = lerp(-0.01, 0.075, p), t = new Torso(V(x, H.y - 0.012 * p, H.z), 30); return { root: { p: t.p, r: [30, 0, lerp(-2, 2, p)] }, spine: { f: -6 }, neck: { f: -12 }, arms: { L: 'waist' }, legs: { L: { p: V(xl, 0.05 * Math.sin(Math.PI * clamp(p)), 0.107), r: [0, 0, 0], pole: V(0.16, 0, 1) }, R: { p: V(-0.135, 0, 0.107), r: [0, 0, 0], pole: V(-0.12, 0, 1) } } }; },
    sync: (rig) => rows.forEach((f, i) => f.set(ring(rig, 0.085 + i * 0.0125))), load: (rig) => { const a = rig.joint('knee', 0), b = rig.joint('knee', 1); return { at: a.clone(), dir: b.sub(a).normalize() }; } };
}

/** Lying on the side, the lower leg lifts; the upper foot stands in front of it. */
export function sideAdd(k) {
  k.add(rbox(1.95, 0.014, 0.80, 0.005, 1), 'mat', { p: [-0.1, 0, 0.10] }); const b = sideRest(k), A = V(0.43, 0.007 + ANK, 0.285), r = [0, 58, 0];
  return { stretch: 0, side: 1, joint: 'hip',
    pose: (p) => { const a = lerp(2, 23, p) * D, u = V(Math.cos(a), Math.sin(a), -0.03); return { root: b.root, neck: b.neck, arms: { R: b.under, L: { g: V(-0.40, 0.007, 0.36), flat: [V(-0.42, 0, 1).normalize(), DOWN], rad: 0, pole: V(0.75, 1, -0.1), spread: 4 } }, legs: { L: { p: ballFromAnkle(A, r), r, pole: V(-0.35, 1, 0.55) }, R: { u, f: u.clone().add(V(0, 0, -0.03)), pole: Z, ank: 6 } } }; },
    load: (rig) => ({ at: rig.joint('knee', 1).lerp(rig.joint('ankle', 1), 0.35), dir: DOWN }) };
}

/** Pushing a loaded sled: long arms, body in one line, short powerful steps. */
export function sled(k) {
  const z0 = 0.96, y0 = 0.99, x0 = 0.225; for (const s of [-1, 1]) { k.tube([[s * 0.29, 0.10, z0 - 0.24], [s * 0.29, 0.028, z0 - 0.16], [s * 0.29, 0.028, z0 + 0.72], [s * 0.29, 0.10, z0 + 0.80]], { w: 0.075, h: 0.045, bend: 0.05 }); k.tube([[s * x0, 0.06, z0], [s * x0, 1.16, z0]], { r: 0.021, bend: 0, mat: 'chrome' }); k.tube([[s * x0, 0.06, z0], [s * 0.29, 0.06, z0]], { w: 0.07, h: 0.05, bend: 0 }); k.tube([[s * x0, 0.55, z0 + 0.005], [s * x0, 0.06, z0 + 0.32]], { r: 0.015, bend: 0 }); }
  for (const z of [z0, z0 + 0.36, z0 + 0.66]) k.tube([[-0.29, 0.06, z], [0.29, 0.06, z]], { w: 0.07, h: 0.045, bend: 0 }); k.tube([[0, 0.06, z0], [0, 0.06, z0 + 0.66]], { w: 0.07, h: 0.045, bend: 0 }); k.add(cyl(0.024, 0.36, 20), 'chrome', { p: [0, 0.26, z0 + 0.36] }); const st = k.part(); st.position.set(0, 0, z0 + 0.36); st.rotation.z = Math.PI / 2; for (let i = 0; i < 3; i++) k.plate(0.21, 0.046, 0.108 + i * 0.048, st);
  const P = V(0, 0.775, 0), leg = (x, q) => rollFoot(V(0.095 * x, 0.001, lerp(-0.505, 0.115, (q + 1) / 2)), lerp(50, 20, (q + 1) / 2), 0, { pole: V(0.05 * x, -0.1, 1) });
  return { stretch: 0, walk: true, swap: true,
    pose: (p) => { const s = lerp(-1, 1, p); return { root: { p: P, r: [52, s * 4, 0] }, spine: { f: 0, r: -s * 5 }, neck: { f: -22 }, arms: { L: { g: V(x0, y0, z0), a: Y, pole: V(0.7, -1, -0.1), rad: 0.021, gird: { pro: 9 } } }, legs: { L: leg(1, s), R: leg(-1, -s) } }; },
    load: (rig) => ({ at: grips(rig, 0.021)[0].g.clone(), dir: V(0, 0, -1), both: true }) };
}

/** Calf raise bent over, with the load on the hips. */
export function donkeyCalf(k) {
  const yb = 0.115, zb = 0.06, ys = 1.135; k.add(rbox(0.62, yb, 0.24, 0.014, 3), 'dark', { p: [0, yb / 2, zb + 0.09] }); k.add(rbox(0.60, 0.008, 0.20, 0.003, 1), 'rubber', { p: [0, yb + 0.001, zb + 0.09] });
  const RL = Math.sqrt((LEG * 0.9985) ** 2 - 0.0242 ** 2), a0 = rolledAnkle(V(0.115, yb + 0.006, zb), 8), y0 = a0.y + RL, S = V(0, ys, a0.z + Math.sqrt(SHO ** 2 - (ys - y0) ** 2));   // the shoulders stay above the elbows
  const body = (p) => { const r = lerp(-20, 36, p), b = V(0.115, yb + 0.006, zb), a = rolledAnkle(b, r).setX(0), e = S.clone().sub(a), l = e.length(), c = (RL * RL + l * l - SHO * SHO) / (2 * RL * l); e.normalize(); const h = a.clone().addScaledVector(e, RL * c).addScaledVector(V(0, e.z, -e.y), RL * Math.sqrt(1 - c * c)); return { r, b, t: new Torso(h, Math.atan2(S.z - h.z, S.y - h.y) / D) }; };
  const arm = { u: V(0.05, -1, 0.05), f: V(-0.16, 0.03, 1), a: Y, rad: 0.0165, pole: V(0.2, 0, -1) }, m = body(0.5); k.rig.solve({ root: m.t.root, arms: { L: arm } }); const e = k.rig.joint('elbow', 0), g = grips(k.rig, 0.0165)[0].g.clone(), yp = e.y - 0.045; k.pad(0.52, 0.24, { p: [0, yp, e.z + 0.10], h: 0.07 }); for (const s of [-1, 1]) { k.grip(0.13, { p: [s * g.x, g.y, g.z], r: [0, 0, 90] }); k.tube([[s * g.x, g.y - 0.06, g.z], [s * g.x, yp - 0.10, g.z], [s * g.x, yp - 0.10, e.z + 0.12]], { r: 0.014, bend: 0.03, mat: 'chrome' }); }
  k.tube([[0, 0.05, e.z + 0.16], [0, yp - 0.08, e.z + 0.12]], BOX); k.tube([[-0.21, yp - 0.105, e.z + 0.12], [0.21, yp - 0.105, e.z + 0.12]], { w: 0.05, h: 0.05, bend: 0 });
  const zp = -0.60, yv = 1.26; for (const s of [-1, 1]) { k.tube([[s * 0.36, 0.035, zp - 0.28], [s * 0.36, 0.035, e.z + 0.34]], RAIL); k.foot(s * 0.36, zp - 0.24); k.foot(s * 0.36, e.z + 0.30); } for (const z of [zp, e.z + 0.16]) k.tube([[-0.36, 0.035, z], [0.36, 0.035, z]], RAIL); k.tube([[0, 0.05, zp], [0, yv + 0.05, zp]], { w: 0.09, h: 0.09, bend: 0 }); const st = k.stack({ p: [0, 0, zp - 0.17], n: 15, k: 8, h: 1.42 });
  const sit0 = (p) => body(p).t.at(0, 0.955, -0.103), c = sit0(0.5), yoke = k.part(), rel = V(0, c.y - yv, c.z - zp), len = Math.hypot(rel.y, rel.z), turn = (p) => { const q = sit0(p); return Math.asin(clamp((q.y - yv) / len, -1, 1)) - Math.asin(rel.y / len); }; yoke.position.set(0, yv, zp); k.add(cyl(0.05, 0.13, 28), 'dark', { r: [0, 0, 90], to: yoke }); k.tube([[0, 0, 0], [0, 0.02, rel.z * 0.6], [0, rel.y + 0.115, rel.z + 0.02]], { w: 0.06, h: 0.07, bend: 0.1, to: yoke }); k.pad(0.36, 0.19, { p: [0, rel.y, rel.z], r: [180 - 7, 0, 0], h: 0.07, to: yoke });
  return { stretch: 0, joint: 'ankle', cam: [1, 1, 0.95],
    pose: (p) => { const q = body(p); return { root: q.t.root, spine: { f: 2 }, neck: { f: -12 }, arms: { L: { g, a: Y, pole: V(0.12, -1, -0.35), rad: 0.0165 } }, legs: { L: rollFoot(q.b, q.r, 0) } }; },
    sync: (rig, p) => { yoke.rotation.x = -turn(p); st.lift(0.03 + p * 0.10); }, load: (rig, p) => ({ at: sit0(p), dir: DOWN }) };
}

/** Seated calf raise with a dumbbell standing on each thigh. */
export function dbCalf(k) {
  const H = 0.47, t = sit({ H, z: -0.24, w: 0.12 }).t, yb = 0.10, zb = 0.235, bells = [k.dumbbell(0.070, 0.085), k.dumbbell(0.070, 0.085)]; seatBench(k, -0.56, -0.02, H, { w: 0.38 }); k.add(rbox(0.52, yb, 0.22, 0.014, 3), 'dark', { p: [0, yb / 2, zb + 0.085] }); k.add(rbox(0.50, 0.008, 0.18, 0.003, 1), 'rubber', { p: [0, yb + 0.001, zb + 0.085] });
  const legs = (p) => ({ L: rollFoot(V(0.13, yb + 0.006, zb + 0.02), lerp(-20, 32, p), -4, { pole: V(0.05, 1, 0.4) }) }), at = (p) => { k.rig.solve({ root: t.root, legs: legs(p) }); const n = k.rig.joint('knee', 0), v = k.rig.joint('hip', 0).sub(n).normalize(), a = V(0, 1, 0).addScaledVector(v, -v.y).normalize(); return { g: n.addScaledVector(v, 0.10).addScaledVector(a, 0.078 + 0.150), a }; };
  const T = [0, 0.25, 0.5, 0.75, 1].map(at), hand = (p) => { const q = clamp(p) * 4, i = Math.min(3, Math.floor(q)); return { g: mix(T[i].g, T[i + 1].g, q - i), a: mix(T[i].a, T[i + 1].a, q - i).normalize() }; };
  return { stretch: 0, joint: 'ankle', free: true,
    pose: (p) => ({ root: t.root, spine: { f: 5 }, neck: { look: 8 }, arms: { L: { ...hand(p), pole: V(0.9, -0.55, -0.7), rad: 0.0155 } }, legs: legs(p) }),
    sync: (rig) => holdBells(bells, rig), load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN, both: true }) };
}

/** Seated shin raise: heels on the floor, or one foot in the air with a kettlebell on it. */
export function shinRaise(k, { kind = 'own' } = {}) {
  const loose = kind === 'kb', H = loose ? 0.72 : 0.46, z = -0.28, t = new Torso(V(0, H + SEAT, z), loose ? -4 : 0); seatBench(k, z - 0.26, loose ? 0.04 : 0.02, H, { w: 0.42 });
  if (!loose) { const heel = V(0.12, 0.002, 0.235), foot = (p) => { const r = [lerp(1, -30, p), -4, 0]; return { r, p: ballFromHeel(heel, r) }; };
    return { stretch: 0, joint: 'ankle', pose: (p) => ({ root: t.root, spine: { f: 3 }, neck: { look: 10 }, arms: { L: 'thigh' }, legs: { L: { ...foot(p), pole: V(0.08, 1, 0.5) } } }), load: (rig) => ({ at: rig.joint('toes', 0), dir: DOWN, both: true }) }; }
  const bell = k.kettlebell(), hang0 = (rig) => rig.at('foot_L', V(0.111, 0.041, 0.090)).add(V(0, 0.0165, 0));
  return { stretch: 0, joint: 'ankle', side: 0, free: true,
    pose: (p) => ({ root: t.root, spine: { f: 3 }, neck: { look: 12 }, arms: { L: 'thigh' }, legs: { L: { u: V(0.03, -0.015, 1), f: V(0, -1, 0.05), pole: V(0, 1, 1), ank: lerp(15, -19, p) }, R: { u: V(-0.05, -0.015, 1), f: V(0, -1, 0.02), pole: V(0, 1, 1), ank: 20 } } }),
    sync: (rig) => place(bell, hang0(rig), X, Y), load: (rig) => ({ at: hang0(rig), dir: DOWN }) };
}

/** All fours with the knees just off the floor. */
export function bear(k) {
  mat(k, -0.12); const kz = -0.24, o = onToes(0.10, 0.006, 0), pose = (p) => { const y = lerp(0.098, 0.115, p), h = V(0, y + T1 * 0.997, kz + 0.02), az = kz - Math.sqrt(T2 * T2 - (o.ankle.y - y) ** 2), t = new Torso(h, 88), s = t.at(0, PEL + SHO, 0); return { root: t.root, spine: { f: 3 }, neck: { f: -10 }, arms: { L: { g: V(0.19, 0.006, s.z + 0.005), flat: [V(0.05, 0, 1), DOWN], rad: 0, pole: V(0.6, 0.2, -1), spread: 4, gird: { pro: 9 } } }, legs: { L: onToes(0.10, 0.006, az - o.ankle.z, 80, { pole: V(0, -1, 0.3) }).leg } }; };
  return { stretch: 0, joint: 'spine', still: true, pose, load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, brace: true }) };
}

/** Lying side bends: reach for one heel, then for the other. */
export function heelTaps(k) {
  mat(k); const t = new Torso(V(0, BACK + 0.008, 0.26), -90);
  return { stretch: 0, joint: 'spine', swap: true,
    pose: (p) => { const s = lerp(-1, 1, p), arm = (x, q) => ({ u: V(x * 0.42, -0.42, 1), f: V(x * lerp(0.25, 0.12, q), -0.06, 1), pole: V(x, 0.2, -0.2), pron: 80, curl: 0.05, thumb: 0.1, gird: { el: lerp(4, -6, q) } }); return { root: t.root, spine: { f: 30, l: s * 17 }, neck: { f: 16, l: s * 4 }, arms: { L: arm(1, (s + 1) / 2), R: arm(-1, (1 - s) / 2) }, legs: { L: { p: V(0.13, 0.008, 0.26 + 0.40), r: [0, -6, 0], pole: V(0.05, 1, 0.3) } } }; },
    load: (rig) => ({ at: rig.joint('neck'), dir: DOWN }) };
}

/** Side bend over a 45° bench: hip on the pad, one foot in front of the other. */
export function sideBend45(k) {
  const A = 47, line = new Torso(V(0, 0.98, 0.06), 0, -A, 90), L = (y, d, w = 0) => line.at(-d, y, w), yp = PEL - 0.075, pc = L(yp, 0.160), under = L(yp, 0.255); k.pad(0.36, 0.24, { p: pc.toArray(), r: [-(90 - A), 0, 0], h: 0.07 });
  k.tube([[-0.18, under.y, under.z], [0.18, under.y, under.z]], { w: 0.06, h: 0.06, bend: 0 }); const rail = [under.toArray(), L(0.03, 0.235).toArray()]; k.tube(rail, BOX); k.tube([[0, under.y - 0.02, under.z], [0, 0.05, under.z + 0.12]], BOX); k.tube([rail[1], [0, 0.05, rail[1][2] - 0.02]], BOX); base(k, rail[1][2] - 0.1, under.z + 0.16, { w: 0.62 });
  k.add(rbox(0.50, 0.02, 0.26, 0.006, 2), 'rubber', { p: L(0.008, 0.01).toArray(), r: [A, 0, 0] }); const y1 = 0.15, d1 = -0.142; for (const s of [-1, 1]) k.roller(0.17, 0.045, { p: L(y1, d1, s * 0.115).toArray() }); k.tube([L(y1, d1, -0.24).toArray(), L(y1, d1, 0.24).toArray()], { r: 0.012, bend: 0, mat: 'chrome' }); k.tube([L(y1, d1, -0.24).toArray(), L(0.02, 0.22, -0.24).toArray(), L(0.02, 0.22, 0).toArray()], { r: 0.014, bend: 0.03, mat: 'chrome' });
  return { stretch: 0, side: 0, joint: 'spine', free: true,
    pose: (p) => { const pose = { root: { p: line.p, r: [0, 90, lerp(-53, -A, p)] }, spine: { l: lerp(-36, 7, p) }, neck: { l: lerp(-6, 3, p) } }, leg = (s, x, w) => legTo(k, pose, s, line.at(x, 0.0955, w), line.dir(0, 0, 1), { ank: 2, yaw: 0 }); return { ...pose, arms: { L: 'chest', R: 'chest2' }, legs: { L: leg(0, 0.052, 0.12), R: leg(1, -0.058, -0.11) } }; },
    load: (rig) => ({ at: rig.joint('thoracic').lerp(rig.joint('neck'), 0.35), dir: DOWN }) };
}

/** Lying on the back, straight legs swing from side to side. */
export function wipers(k) {
  k.add(rbox(1.72, 0.014, 1.5, 0.005, 1), 'mat', { p: [0, 0, -0.12] }); const q0 = V(0, 0, 0), qa = k.rig.q[0].clone();
  return { stretch: 0, joint: 'spine', swap: true,
    pose: (p) => { const th = lerp(-52, 52, p), f = th * 0.62, a = Math.abs(f) * D, y = 0.008 + Math.max(BACK * Math.cos(a), 0.125 * Math.sin(a) + 0.072 * Math.cos(a)), dn = Math.asin((y - 0.008 - BACK) / 0.42), q = qa.clone().setFromAxisAngle(X, -Math.PI / 2 - dn).multiply(qa.clone().setFromAxisAngle(Y, f * D)); q0.set(0, y, 0.12); const s = Math.sin(th * D), c = Math.cos(th * D); return { root: { p: q0.clone(), q }, spine: { f: 2, r: -f }, neck: { f: 6 }, arms: { L: { g: V(0.70, 0.010, -0.30), flat: [V(1, 0, 0.18).normalize(), DOWN], rad: 0, pole: V(0, -0.1, -1), spread: 4 } }, legs: { L: { u: V(s, c, 0.05), f: V(s, c, -0.02), pole: V(0, 0, -1), ank: 14 }, R: { u: V(s, c, 0.05), f: V(s, c, -0.02), pole: V(0, 0, -1), ank: 14 } } }; },
    load: (rig) => ({ at: rig.joint('knee', 0).add(rig.joint('knee', 1)).multiplyScalar(0.5), dir: DOWN }) };
}

/** Standing rotation with the end of a landmine bar in both hands. */
export function landmineTwist(k) {
  const piv = V(0, 0.06, 1.50), L = 1.86, R = L - 0.05, arm = k.part(), sp = (v, a) => rot(v, Y, a); landBar(k, arm, L, [0.15]); landBase(k, piv); arm.position.copy(piv);
  const at = (p) => { const w = lerp(-1, 1, p), az = w * 16.5 * D, el = lerp(57, 35, w * w) * D; return V(R * Math.cos(el) * Math.sin(az), R * Math.sin(el), -R * Math.cos(el) * Math.cos(az)).add(piv); };
  return { stretch: 0, joint: 'spine', swap: true, free: true,
    pose: (p) => { const w = lerp(-1, 1, p), c = at(p), y = w * 34, t = new Torso(V(w * 0.05, 0.868 - 0.012 * w * w, -0.03), 5 + 5 * w * w), hand = (s) => ({ g: c.clone().add(sp(V(s * 0.036, -0.012, 0), y)), flat: [sp(V(-0.10 * s, 0.52, 0.85), y).normalize(), sp(V(-s, 0.25, 0), y).normalize()], rad: 0, curl: 0.55, pole: sp(V(0.8 * s, -1, -0.1), y) }), foot = (s) => { const q = clamp(-s * w); return { p: V(s * 0.25, 0, 0.10), r: [22 * q, s * 6 + -s * 22 * q, 0], toe: 22 * q }; }; return { root: { p: t.p, r: [t.r[0], w * 14, 0] }, spine: { f: 1, r: w * 27 }, neck: { r: -w * 6 }, arms: { L: hand(1), R: hand(-1) }, legs: { L: foot(1), R: foot(-1) } }; },
    sync: (rig, p) => arm.quaternion.setFromUnitVectors(V(0, 0, -1), at(p).sub(piv).normalize()), load: (rig, p) => ({ at: at(p), dir: DOWN }) };
}

/** Neck machine: a pad beside the head on a lever that turns at the base of the neck. */
export function neckMachine(k) {
  const s0 = sit({ H: 0.5, foot: 0.43, w: 0.17 }), t = s0.t, H = 0.5; k.pad(0.34, 0.36, { p: [0, H - SINK, 0.06], h: 0.07 }); k.pad(0.27, 0.50, { p: t.at(0, 1.20, -BACK - SINK).toArray(), r: [90, 0, 0], h: 0.065 }); const piv = t.at(0, 1.545, 0), zb = -0.30;
  k.tube([[0, 0.05, 0.08], [0, H - 0.07, 0.08]], BOX); k.tube([[0, 0.04, zb - 0.38], [0, 0.04, 0.24]], { w: 0.09, h: 0.06, bend: 0 }); k.tube([[-0.24, 0.035, 0.22], [0.24, 0.035, 0.22]], RAIL); for (const s of [-1, 1]) { k.foot(s * 0.2, 0.22); k.grip(0.15, { p: [s * 0.27, H + 0.035, 0.09], r: [0, 90, 0] }); k.tube([[s * 0.27, H + 0.035, 0.16], [s * 0.27, H - 0.10, 0.16], [0, H - 0.10, 0.10]], { r: 0.014, bend: 0.03, mat: 'chrome' }); }
  k.tube([[0, 0.05, zb], [0, piv.y, zb]], { w: 0.09, h: 0.08, bend: 0 }); k.tube([[0, piv.y, zb], [0, piv.y, -0.19]], { w: 0.06, h: 0.06, bend: 0 }); for (const y of [1.02, 1.34]) k.tube([[0, t.at(0, y, 0).y, zb], [0, t.at(0, y, 0).y, -0.18]], { w: 0.05, h: 0.05, bend: 0 }); const st = k.stack({ p: [0, 0, zb - 0.32], n: 12, k: 3, h: 1.45, w: 0.24 });
  const sw = k.part(), C = V(0.088, 1.665, 0.015), r0 = V(C.x, C.y - 1.545, 0), a0 = Math.atan2(r0.y, r0.x); sw.position.set(0, piv.y, piv.z); k.add(cyl(0.042, 0.06, 28), 'dark', { p: [0, 0, -0.165], r: [90, 0, 0], to: sw }); k.tube([[0, 0, -0.165], [0.19, 0.03, -0.165], [0.19, r0.y, -0.10], [0.165, r0.y, C.z]], { r: 0.0155, bend: 0.045, to: sw }); k.pad(0.12, 0.13, { p: [C.x + 0.004, r0.y, C.z], r: [0, 0, 90], h: 0.05, to: sw, round: 0.022 });
  const side = (rig) => { const c = rig.at('head', C); return { c, a: Math.atan2(c.y - piv.y, c.x) }; };
  return { stretch: 0, side: 0, joint: 'neck',
    pose: (p) => ({ root: t.root, spine: { f: -1 }, neck: { l: lerp(-20, 30, p) }, arms: { L: { g: V(0.27, H + 0.035, 0.09), a: Z, pole: V(0.6, 0, -1), rad: 0.0165 } }, legs: s0.legs }),
    sync: (rig, p) => { sw.rotation.z = side(rig).a - a0; st.lift(p * 0.14); }, load: (rig) => { const { c, a } = side(rig); return { at: c, dir: V(-Math.sin(a), Math.cos(a), 0) }; } };
}

/** Neck extension with a plate on a head strap, hands on the knees. */
export function neckHarness(k) {
  const h = hinge(44, { shank: 16, thigh: 46, w: 0.17, out: 18 }), hd = k.part(), pl = k.part(), ch = [k.cable(0.0035), k.cable(0.0035), k.cable(0.0035)], ring = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 2 * Math.PI, z = Math.sin(a); return [0.0945 * Math.cos(a), 1.712 + 0.010 * z, 0.006 + (z > 0 ? 0.112 : 0.114) * z]; }), top = Array.from({ length: 15 }, (_, i) => { const a = i / 14 * Math.PI; return [0.0935 * Math.cos(a), 1.712 + 0.099 * Math.sin(a), 0]; });
  k.tube(ring, { w: 0.007, h: 0.034, bend: 0, closed: true, up: [0, 1, 0], mat: 'rope', to: hd }); k.tube(top, { w: 0.03, h: 0.006, bend: 0, up: [1, 0, 0], mat: 'rope', to: hd }); for (const s of [-1, 1]) k.add(cyl(0.012, 0.012, 14), 'chrome', { p: [s * 0.101, 1.706, 0.03], r: [0, 0, 90], to: hd }); k.plate(0.125, 0.034, 0, pl);
  const ends = (rig) => [0.104, -0.104].map((x) => rig.at('head', V(x, 1.702, 0.03)));
  return { stretch: 0, joint: 'neck', free: true,
    pose: (p) => ({ root: h.t.root, spine: { f: 4 }, neck: { f: lerp(30, -28, p) }, arms: { L: 'knee' }, legs: h.legs }),
    sync: (rig) => { hd.position.copy(rig.at('head', V())); hd.quaternion.copy(rig.q[rig.idx.head]); const [a, b] = ends(rig), m = a.clone().add(b).multiplyScalar(0.5), q = m.clone().add(V(0, -0.40, 0)); k.span(ch[0], a, q); k.span(ch[1], b, q); k.span(ch[2], q, q.clone().add(V(0, -0.06, 0))); pl.position.copy(q).add(V(0, -0.085, 0)); pl.rotation.y = Math.PI / 2; }, load: (rig) => { const [a, b] = ends(rig); return { at: a.add(b).multiplyScalar(0.5), dir: DOWN }; } };
}

// =============================================================================
// EXPANSION STRENGTH PATTERNS (Group A)
// =============================================================================

/** Single-arm standing cable serratus punch: straight arm protracts forward against a rear tower. */
export function serratusPunch(k) {
  const tw = k.tower({ p: [0.22, 0, -1.08], rot: 0, h: 1.24 }), go = follow(tw, k.dhandle());
  const t = new Torso(V(0, 0.885, 0.04), 6);
  return { stretch: 0, side: 0,
    pose: (p) => {
      const u = V(0.02, lerp(-0.04, 0.08, p), 1).normalize(), f = u.clone().add(V(-0.02, 0.02, 0)).normalize();
      return {
        root: t.root, spine: { f: lerp(-2, 3, p), r: lerp(6, -10, p) }, neck: { look: 2, r: lerp(-4, 6, p) },
        arms: { L: { u, f, a: Y, pole: V(0.7, -0.8, -0.3), rad: 0.0155, gird: { pro: lerp(-16, 22, p), up: lerp(-2, 7, p), el: lerp(-2, 3, p) } }, R: 'hip' },
        legs: { L: { p: V(0.13, 0, -0.14), r: [18, 0, 0] }, R: { p: V(-0.13, 0, 0.36), r: [0, 0, 0] } },
      };
    },
    sync: (rig) => go(grips(rig, 0.0155)[0]),
    load: (rig) => toward(tw, grips(rig, 0.0155)[0].g.clone()) };
}

/** Barbell Z-press: seated directly on a mat with straight V-spread legs and upright torso. */
export function zPress(k) {
  mat(k, 0.22, 2.05);
  const bar = k.barbell({ plates: [0.15] }), w = 0.29, y0 = 0.007 + SEAT + 0.016, z0 = -0.34;
  const t0 = new Torso(V(0, y0, z0), 2), sh = t0.at(0.17, PEL + SHO, 0);
  const A = t0.at(w, 1.475, 0.13);
  const leg = { u: V(0.30, -0.02, 0.954).normalize(), f: V(0.30, -0.03, 0.954).normalize(), pole: Y, ank: -8 };
  let yTop = sh.y + 0.68;
  const pose = (p, yt = yTop) => {
    const t = new Torso(V(0, y0, z0), lerp(3, -1, p)), B = V(w, yt, sh.z - 0.02), g = mix(A, B, p);
    g.z += 0.026 * Math.sin(Math.PI * clamp(p * 1.7));
    return {
      root: t.root, spine: { f: lerp(-4, -2, p) }, neck: { look: 2 },
      arms: { L: { g, a: V(-1, 0, 0), pole: V(0.55, -1, 0.55 - 0.35 * p), ext: 10, gird: { el: 6 * p, up: 4 * p } } },
      legs: { L: leg },
    };
  };
  yTop = straight(k, (v) => pose(1, v), sh.y + 0.52, sh.y + 0.80) - 0.008;
  return { stretch: 0, free: true, pose: (p) => pose(p), sync: (rig) => holdBar(bar, rig), load: handLoad };
}

/** Single-arm kettlebell clean & press: athletic hike -> front rack -> overhead lockout. */
export function kbCleanPress(k) {
  const kb = k.kettlebell(), w = 0.21;
  const standH = hipFrom(3, 5, { out: 8 }), tRack = new Torso(standH, -1), shRack = tRack.at(0.17, PEL + SHO, 0);
  const A0 = V(0.04, 0.50, 0.05), A1 = tRack.at(0.195, 1.475, 0.112);
  const a0 = V(-0.96, 0.08, -0.26).normalize(), a1 = V(-0.35, 0.10, -1).normalize(), a2 = V(-1, 0, -0.18).normalize();
  let yTop = shRack.y + 0.69;
  const pose = (p, yt = yTop) => {
    const c = smooth(0, 0.45, p), r = smooth(0.45, 1, p);
    const h = hipFrom(lerp(13, 3, c), lerp(48, 5, c), { out: lerp(22, 8, c) });
    h.y -= 0.016 * (1 - c);
    const t = new Torso(h, lerp(52, -1, c), lerp(0, -2.5, r)), A2 = V(0.185, yt, shRack.z - 0.01);
    let g, a, pole;
    if (p <= 0.45) {
      g = mix(A0, A1, c); g.z += 0.055 * Math.sin(Math.PI * c); g.x += 0.025 * Math.sin(Math.PI * c);
      a = mix(a0, a1, smooth(0.62, 1.0, c)).normalize();
      pole = mix(V(0.45, -0.2, -1), V(0.32, -1, 0.25), c);
    } else {
      g = mix(A1, A2, r); g.x += 0.02 * Math.sin(Math.PI * r); g.z += 0.015 * Math.sin(Math.PI * r);
      a = mix(a1, a2, smooth(0.1, 0.78, r)).normalize();
      pole = mix(V(0.32, -1, 0.25), V(0.75, -1, 0.2), r);
    }
    return {
      root: t.root, spine: { f: -3, l: -2.5 * r, r: lerp(-5, 0, c) }, neck: { look: lerp(-10, 2, c) },
      arms: {
        L: { g, a, pole, rad: 0.0165, gird: { el: 7 * r, up: 4 * r } },
        R: { u: V(-0.36, -0.90, lerp(-0.22, 0.05, c)).normalize(), f: V(-0.22, -0.88, lerp(0.16, 0.36, c)).normalize(), pole: V(-0.4, 0, -1), pron: 80, curl: 0.75 },
      },
      legs: { L: { p: V(w, 0, 0.107), r: [0, 8, 0] } },
    };
  };
  yTop = straight(k, (v) => pose(1, v), shRack.y + 0.56, shRack.y + 0.80) - 0.008;
  return { stretch: 0, side: 0, free: true, pose: (p) => pose(p),
    sync: (rig, p) => {
      const g = grips(rig, 0.0165)[0], sh = rig.joint('shoulder', 0);
      const uSwing = sh.clone().sub(g.g).normalize(), uRack = g.n.clone().multiplyScalar(0.96).addScaledVector(g.d, 0.28).normalize();
      place(kb, g.g, g.a, mix(uSwing, uRack, smooth(0.18, 0.44, p)).normalize());
    },
    load: (rig) => ({ at: grips(rig, 0.0165)[0].g.clone(), dir: DOWN }) };
}

/** Cross-body overhead cable triceps extension ("Katana"): dual crossover cables behind back. */
export function katanaExt(k) {
  const c = crossover(k, { h: 0.92, z: -0.48, x: 1.12 }), tw = [c.R, c.L], go = tw.map((q) => follow(q, k.dhandle()));
  const t = new Torso(V(0, 0.875, 0.22), 18);
  return { stretch: 0,
    pose: (p) => {
      const u = V(lerp(0.38, 0.56, p), lerp(0.88, 0.80, p), lerp(0.28, 0.20, p)).normalize();
      const hin = V(-0.82, 0.36, -0.44).normalize();
      return {
        root: t.root, spine: { f: -2 }, neck: { look: 2 },
        arms: { L: bend(u, hin, lerp(118, 8, p), 90, { rad: 0.0155, gird: { up: 10, el: 5 } }) },
        legs: { L: { p: V(0.14, 0, 0.56), r: [0, 0, 0] }, R: { p: V(-0.14, 0, 0.04), r: [18, 0, 0] } },
      };
    },
    sync: (rig) => { const g = grips(rig, 0.0155); go.forEach((f, i) => f(g[i])); },
    load: (rig) => ({ ...toward(tw[0], grips(rig, 0.0155)[0].g.clone()), both: true }) };
}

/** Full-range lateral raise (Lu raise): lateral sweep through 90° rotating palms up to overhead meet. */
export function luRaise(k) {
  const s = stand({ w: 0.15, knee: 8, pitch: 1 }), bells = [k.dumbbell(0.052, 0.068), k.dumbbell(0.052, 0.068)];
  return { stretch: 0, free: true,
    pose: (p) => {
      const el = lerp(-82, 87, p) * D, z = 0.22 * Math.sin(Math.PI * p);
      const u = V(Math.cos(el), Math.sin(el), z).normalize();
      const q = smooth(0.45, 0.96, p);
      const h = mix(V(Math.sin(el), -Math.cos(el), 0), V(0, 0, 1), q).normalize();
      const roll = lerp(90, 26, smooth(0.32, 0.68, p)) + lerp(0, 58, smooth(0.66, 1, p));
      return {
        root: s.t.root, spine: { f: -2 }, neck: { look: 0 },
        arms: { L: bend(u, h, lerp(8, 12, Math.sin(Math.PI * p)), roll, { rad: 0.0155, gird: { el: lerp(0, 12, smooth(0.35, 1, p)), up: lerp(0, 20, smooth(0.35, 1, p)), pro: lerp(2, -4, p) } }) },
        legs: s.legs,
      };
    },
    sync: (rig) => holdBells(bells, rig),
    load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN, both: true }) };
}

/** Dumbbell Cuban rotation: upper arms pinned at 90° abduction, forearms rotate -86° to +88°. */
export function cubanRot(k) {
  const s = stand({ w: 0.15, knee: 8, pitch: 2 }), bells = [k.dumbbell(0.045, 0.056), k.dumbbell(0.045, 0.056)];
  const u = V(0.985, 0.02, 0.17).normalize(), ax = u.clone().negate();
  return { stretch: 0, free: true,
    pose: (p) => {
      const a = lerp(-86, 88, p) * D;
      const f = V(-0.17 * Math.cos(a), Math.sin(a), 0.985 * Math.cos(a)).normalize();
      return {
        root: s.t.root, spine: { f: -2 }, neck: { look: 0 },
        arms: { L: { u, f, a: ax, pole: V(0, -Math.cos(a), -Math.sin(a)), rad: 0.0155, gird: { el: 2, pro: lerp(6, -10, p) } } },
        legs: s.legs,
      };
    },
    sync: (rig) => holdBells(bells, rig),
    load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN, both: true }) };
}

/** Incline chest-supported Kelso shrug: arms hang straight while shoulder blades protract and retract. */
export function kelsoShrug(k) {
  const th = 38, t = new Torso(V(0, 0.86, -0.36), 90 - th), bells = [k.dumbbell(0.072, 0.092), k.dumbbell(0.072, 0.092)];
  const c = (y) => t.at(0, y, 0.15), mid = c(1.30);
  k.pad(0.27, 0.74, { p: mid.toArray(), r: [-th, 0, 0], h: 0.065 });
  const pa = t.at(0, 0.98, 0.24), pb = t.at(0, 1.60, 0.24);
  k.tube([pa.toArray(), pb.toArray()], { w: 0.05, h: 0.05, bend: 0 });
  k.tube([t.at(0, 1.42, 0.25).toArray(), [0, 0.06, t.at(0, 1.42, 0.25).z + 0.02]], { w: 0.06, h: 0.06, bend: 0 });
  base(k, -0.36, pb.z + 0.05, { w: 0.5 });
  k.tube([pa.toArray(), [0, 0.06, pa.z - 0.04]], { w: 0.06, h: 0.06, bend: 0 });
  const s = t.at(0.17, PEL + SHO, 0), legs = { L: { p: V(0.17, 0, -0.72), r: [34, 0, 0], pole: V(0.1, 0, 1) } };
  const make = (y, p) => ({
    root: t.root, spine: { f: lerp(4, -5, p) }, neck: { f: -12 },
    arms: { L: { g: V(0.22, y, s.z), a: Z, pole: V(0.6, 0.4, -1), rad: 0.0155, gird: { pro: lerp(22, -20, p), el: lerp(-3, -1, p), up: lerp(-2, -6, p) } } },
    legs,
  });
  const yh = track(k, make, (r) => r.gap[0], 0.004, s.y - 0.72, s.y - 0.46, 6);
  return { stretch: 0, joint: 'scap', free: true,
    pose: (p) => make(yh(p), p),
    sync: (rig) => holdBells(bells, rig),
    load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN, both: true }) };
}

/** Standing bilateral crossed-cable Y-raise from low crossover towers. */
export function cableYRaise(k) {
  const c = crossover(k, { h: 0.30, z: 0.32, x: 1.12 }), tw = [c.R, c.L], go = tw.map((q) => follow(q, k.dhandle()));
  const s = stand({ w: 0.16, knee: 10, pitch: 7 });
  const arm = (side, p) => {
    const sx = side ? -1 : 1, zOff = side ? -0.05 : 0.05;
    const u0 = V(-sx * 0.22, -0.92, 0.34 + zOff).normalize(), u1 = V(sx * 0.64, 0.74, 0.20).normalize();
    const u = mix(u0, u1, p).add(V(sx * 0.14 * Math.sin(Math.PI * p), 0, 0.32 * Math.sin(Math.PI * p))).normalize();
    const hin = V(-sx * 0.45, -0.55, 0.70).normalize();
    return bend(u, hin, lerp(14, 10, p), lerp(110, 48, p), { rad: 0.0155, gird: { pro: lerp(12, -12, p), up: lerp(0, 14, p), el: lerp(-2, 6, p) } });
  };
  return { stretch: 0,
    pose: (p) => ({ root: s.t.root, spine: { f: lerp(3, -5, p) }, neck: { look: 2 }, arms: { L: arm(0, p), R: arm(1, p) }, legs: s.legs }),
    sync: (rig) => { const g = grips(rig, 0.0155); go.forEach((f, i) => f(g[i])); },
    load: (rig) => ({ ...toward(tw[0], grips(rig, 0.0155)[0].g.clone()), both: true }) };
}

/** Kneeling high-cable straight-arm bar pullover on a mat. */
export function kneelPullover(k) {
  mat(k, -0.10, 1.15);
  const tw = k.tower({ p: [0, 0, 1.44], rot: 180, h: 1.98 }), bar = k.straightbar(0.56), top = V(); let rest = null;
  const ky = 0.062, w = 0.22;
  const body = (p) => {
    const th = lerp(18, 12, p), h = V(0, ky + T1 * Math.cos(th * D), -0.04 - T1 * Math.sin(th * D)), t = new Torso(h, lerp(38, 22, p));
    return { th, t, pose: { root: t.root, spine: { f: lerp(3, -5, p) }, neck: { f: lerp(-6, -2, p) } } };
  };
  const make = (rad, p) => {
    const b = body(p), sh = trunk(k, b.pose).at('thorax', 0.17, PEL + SHO, 0), ang = lerp(52, -70, p) * D;
    const g = V(w, sh.y + rad * Math.sin(ang), sh.z + rad * Math.cos(ang));
    return {
      ...b.pose,
      arms: { L: { g, a: V(-1, 0, 0), pole: V(0.45, -0.35, -1), rad: 0.0155, gird: { el: lerp(12, -6, p), up: lerp(10, -4, p), pro: lerp(6, -6, p) } } },
      legs: { L: { u: V(0.05, -Math.cos(b.th * D), Math.sin(b.th * D)), f: V(0, 0.02, -1), pole: Z, ank: 66 } },
    };
  };
  const rr = track(k, make, (r) => r.gap[0], -0.008, 0.50, 0.72, 6);
  return { stretch: 0, pose: (p) => make(rr(p), p),
    sync: (rig) => { const c = midGrip(rig, V()); place(bar, c, X, tw.P.clone().sub(c)); top.set(0, bar.userData.top, 0).applyQuaternion(bar.quaternion).add(bar.position); tw.set(top, rest ?? (rest = tw.P.distanceTo(top))); },
    load: (rig) => toward(tw, midGrip(rig, V())) };
}

/** Alternating wide-stance kettlebell gorilla row off the floor between the feet. */
export function gorillaRow(k) {
  const kbs = [k.kettlebell(), k.kettlebell()], w = 0.36, h = hipFrom(18, 62, { out: 32 });
  const t = new Torso(h, 74), zKB = 0.14;
  const floorL = V(0.125, 0.226, zKB), floorR = V(-0.125, 0.226, zKB);
  const topL = t.at(0.24, 1.12, 0.05), topR = t.at(-0.24, 1.12, 0.05);
  return { stretch: 0, swap: true, free: true,
    pose: (p) => {
      const lUp = smooth(0.46, 0, p), rUp = smooth(0.54, 1, p);
      return {
        root: t.root, spine: { f: -2, r: lerp(-5, 5, p) }, neck: { f: -18 },
        arms: {
          L: { g: mix(floorL, topL, lUp), a: Z, pole: V(0.45, 0.9, -0.85), rad: 0.0165, gird: { pro: lerp(12, -14, lUp) } },
          R: { g: mix(floorR, topR, rUp), a: Z, pole: V(-0.45, 0.9, -0.85), rad: 0.0165, gird: { pro: lerp(12, -14, rUp) } },
        },
        legs: { L: { p: V(w, 0, 0.107), r: [0, 16, 0] } },
      };
    },
    sync: (rig) => { const g = grips(rig, 0.0165); kbs.forEach((kb, i) => place(kb, g[i].g, g[i].a, Y)); },
    load: (rig, p) => ({ at: grips(rig, 0.0165)[p < 0.5 ? 0 : 1].g.clone(), dir: DOWN }) };
}

/** Dumbbell Zottman curl: supinated curl up -> pronate at top -> slow pronated lower -> reset. */
export function zottmanCurl(k) {
  const s = stand({ w: 0.14, knee: 8, pitch: 1 }), bells = [k.dumbbell(0.056, 0.072), k.dumbbell(0.056, 0.072)];
  return { stretch: 0, free: true, oneWay: true, continuous: true, dur: 3.6, gap: 0,
    pose: (p) => {
      let flex, roll;
      if (p < 0.38) { flex = lerp(10, 134, smooth(0, 0.38, p)); roll = 4; }
      else if (p < 0.50) { flex = 134; roll = lerp(4, 172, smooth(0.38, 0.50, p)); }
      else if (p < 0.88) { flex = lerp(134, 10, smooth(0.50, 0.88, p)); roll = 172; }
      else { flex = 10; roll = lerp(172, 4, smooth(0.88, 1, p)); }
      const q = (flex - 10) / 124, u = V(lerp(0.20, 0.11, q), -1, lerp(-0.02, 0.10, q)).normalize();
      return {
        root: s.t.root, spine: { f: -2 }, neck: { look: 0 },
        arms: { L: bend(u, V(-1, 0, 0), flex, roll, { rad: 0.0155 }) },
        legs: s.legs,
      };
    },
    sync: (rig) => holdBells(bells, rig),
    load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN, both: true }) };
}

/** Seated low-cable reverse wrist curl with a straight bar and forearms resting on thighs. */
export function cableRevWrist(k) {
  const H = 0.46, s = sit({ H, foot: 0.46, w: 0.16, pitch: 24 });
  seatBench(k, -0.35, 0.22, H, { w: 0.32 });
  const bar = k.straightbar(0.58), tw = k.tower({ p: [0, 0, 1.36], rot: 180, h: 0.24 }), end = V(); let rest = null;
  return { stretch: 0, joint: 'wrist',
    pose: (p) => ({
      root: s.t.root, spine: { f: 22 }, neck: { f: 10 },
      arms: { L: { u: V(0.10, -0.90, 0.50), f: V(-0.12, 0.02, 1), pole: V(0.75, -1, -0.6), a: V(-1, 0, 0), ext: lerp(-44, 44, p), rad: 0.0155, gird: { pro: 8 } } },
      legs: s.legs,
    }),
    sync: (rig) => { const c = midGrip(rig, V()); place(bar, c, X, tw.P.clone().sub(c)); end.set(0, bar.userData.top, 0).applyQuaternion(bar.quaternion).add(bar.position); tw.set(end, rest ?? (rest = tw.P.distanceTo(end))); },
    load: (rig) => toward(tw, midGrip(rig, V())) };
}

/** Suspension face pull: leaning straight-body plank on overhead straps pulling wide to temples. */
export function suspFacePull(k) {
  const top = V(0, 2.22, 0.76), H = [0, 1].map(() => ({ o: k.dhandle(), c: k.cable(0.0065) })), e = V();
  rack(k, { z: 0.76, h: 2.25, x: 0.6, depth: 0.6, f: -1 });
  k.add(rbox(0.05, 0.05, 0.05, 0.012, 2), 'dark', { p: [0, 2.205, 0.76] });
  const piv = V(0, ANK, 0.44), L = PEL - ANK, R = 0.87;
  const gEnd = (p) => {
    const lean = lerp(-36, -13, p), a = lean * D;
    const t = new Torso(V(0, piv.y + L * Math.cos(a), piv.z + L * Math.sin(a)), lean);
    const sh = t.at(0, PEL + SHO, 0), d0 = top.clone().sub(sh).normalize();
    const A = sh.clone().addScaledVector(d0, 0.61).setX(0.09);
    const B = t.at(0.26, PEL + SHO + 0.13, 0.08);
    const g = mix(A, B, p); g.x = lerp(A.x, B.x, smooth(0, 1, p));
    const v = g.clone().sub(top); v.setLength(R); g.copy(top).add(v);
    return { t, g, lean };
  };
  return { stretch: 0,
    pose: (p) => {
      const { t, g } = gEnd(p), fp = [lerp(-14, -4, p), 4, 0];
      return {
        root: t.root, spine: { f: lerp(2, -5, p) }, neck: { look: 0 },
        arms: { L: { g, a: mix(V(0.14, 0.78, -0.60), V(-0.56, 0.42, -0.71), smooth(0.1, 1, p)).normalize(), pole: V(1, 0.22, -0.35), rad: 0.0155, gird: { pro: lerp(14, -16, p), el: 0 } } },
        legs: { L: { p: ballFromHeel(V(0.14, 0.002, 0.38), fp), r: fp, pole: V(0.05, 0, 1) } },
      };
    },
    sync: (rig) => { const g = grips(rig, 0.0155); H.forEach(({ o, c }, i) => k.span(c, top, holdHandle(o, g[i].g, g[i].a, top, e))); },
    load: (rig) => { const c = midGrip(rig, V()); return { at: c, dir: top.clone().sub(c).normalize() }; } };
}

/** Two-hand kettlebell high pull: hip-hinge swing exploding into high wide elbows at clavicle. */
export function kbHighPull(k) {
  const kb = k.kettlebell(), w = 0.28;
  return { stretch: 0, free: true,
    pose: (p) => {
      const q = smooth(0, 0.50, p), r = smooth(0.28, 1, p);
      const h = hipFrom(lerp(10, 2, q), lerp(48, 3, q), { out: lerp(24, 12, q) });
      h.y -= 0.02 * q;
      const t = new Torso(h, lerp(56, -3, q)), sh = t.at(0.17, PEL + SHO, 0);
      const gx = 0.056, gy = Math.max(sh.y - 0.585, lerp(0.49, 1.35, r));
      const gz = Math.max(clearLegs(h, gy, 0.03), lerp(0.05, 0.34, r) + 0.06 * Math.sin(Math.PI * r));
      const d = V(gx - sh.x, gy - sh.y, gz - sh.z);
      if (d.length() > 0.595) d.setLength(0.595);
      const g = V(gx, sh.y + d.y, sh.z + d.z);
      return {
        root: t.root, spine: { f: -3 }, neck: { f: lerp(-14, 0, q) },
        arms: { L: { g, a: V(-1, 0, 0), pole: mix(V(0.55, -0.2, -1), V(0.75, 0.65, -1), r), rad: 0.0165, gird: { el: lerp(-2, 14, r), pro: lerp(6, -14, r) } } },
        legs: { L: { p: V(w, 0, 0.107), r: [0, 10, 0] } },
      };
    },
    sync: (rig, p) => {
      const c = midGrip(rig, V()), s = rig.joint('shoulder', 0).add(rig.joint('shoulder', 1)).multiplyScalar(0.5);
      place(kb, c, X, mix(s.sub(c).normalize(), Y, smooth(0.25, 0.65, p)).normalize());
    },
    load: handLoad };
}

/** Poliquin heel-elevated step-up: working left leg on slant wedge atop step, straight right heel taps floor. */
export function poliquinStep(k) {
  const bells = [k.dumbbell(0.065, 0.08), k.dumbbell(0.065, 0.08)], yStep = 0.14, slant = 18;
  k.add(rbox(0.36, yStep, 0.44, 0.012, 3), 'dark', { p: [0.16, yStep / 2, 0.06] });
  const a = slant * D, sw = 0.105, wy = yStep + 0.004 + sw * Math.sin(a) - 0.010, wz = 0.107 - sw * Math.cos(a);
  k.add(rbox(0.32, 0.016, 0.20, 0.005, 2), 'rubber', { p: [0.16, wy, wz], r: [slant, 0, 0] });
  for (const q of [0.04, 0.16, 0.28]) k.add(rbox(0.032, 0.042, 0.045, 0.004, 1), 'dark', { p: [q, yStep + 0.021, wz - 0.056] });
  const rL = [slant, -4, 0], bL = V(0.11, yStep + 0.006, 0.107), AH = ankleFromBall(bL, rL);
  return { stretch: 1, side: 0, free: true,
    pose: (p) => {
      const h = hipFrom(lerp(3, 38, p), lerp(4, 62, p), { out: 8, y: AH.y - ANK, z: AH.z });
      h.x = 0.045;
      const t = new Torso(h, lerp(3, 11, p)), s = t.at(0.17, PEL + SHO, 0);
      const rR = [-22, -4, 0], yHeel = Math.max(0.004, h.y - 0.825);
      const dz = Math.sqrt(Math.max(0.02, 0.850 ** 2 - (h.y - (yHeel + 0.085)) ** 2));
      const heelR = V(-0.14, yHeel, h.z + dz);
      return {
        root: t.root, spine: { f: -2 }, neck: { look: 4 },
        arms: { L: hang(s, 0.34, s.z) },
        legs: {
          L: { p: bL, r: rL, pole: V(0.08, 0.2, 1) },
          R: { p: ballFromHeel(heelR, rR), r: rR, pole: V(-0.08, 0.4, 1) },
        },
      };
    },
    sync: (rig) => holdBells(bells, rig),
    load: (rig) => ({ at: midGrip(rig, V()), dir: DOWN, com: true }) };
}

/** ATG full-range knee-over-toe split squat with dumbbells and straight trailing leg. */
export function atgSplit(k) {
  const bells = [k.dumbbell(0.068, 0.084), k.dumbbell(0.068, 0.084)];
  return { stretch: 1, side: 0, free: true,
    pose: (p) => {
      const h = V(0, lerp(0.83, 0.415, p), lerp(-0.02, 0.25, p));
      const t = new Torso(h, lerp(4, 12, p)), s = t.at(0.17, PEL + SHO, 0);
      return {
        root: t.root, spine: { f: -2 }, neck: { look: 4 },
        arms: { L: hang(s, 0.35, s.z) },
        legs: {
          L: { p: V(0.12, 0, 0.35), r: [0, -6, 0], pole: V(0.08, 0.2, 1) },
          R: { p: V(-0.12, 0, -0.50), r: [lerp(56, 66, p), 0, 0], pole: V(-0.04, -0.35, 1) },
        },
      };
    },
    sync: (rig) => holdBells(bells, rig),
    load: (rig) => ({ at: midGrip(rig, V()), dir: DOWN, com: true }) };
}

/** Banded Spanish squat: heavy strap anchored in front behind both knees, vertical shins and upright torso. */
export function spanishSquat(k) {
  const zP = 0.96;
  upright(k, 0, zP, 1.75, { s: 0.07 });
  k.tube([[-0.34, 0.035, zP], [0.34, 0.035, zP]], RAIL);
  k.tube([[0, 0.035, zP - 0.24], [0, 0.035, zP + 0.18]], RAIL);
  for (const x of [-0.30, 0.30]) k.foot(x, zP);
  k.foot(0, zP - 0.20); k.foot(0, zP + 0.14);
  const bands = [0, 1, 2].map(() => new Flex(k, 0.011, 'rope', 44, 8));
  return { stretch: 1,
    pose: (p) => {
      const h = hipFrom(lerp(1, 0, p), lerp(4, 88, p), { out: lerp(6, 16, p) });
      const t = new Torso(h, lerp(2, 9, p)), q = smooth(0, 0.7, p);
      const d = V(lerp(0.28, -0.04, q), lerp(-1, 0.04, q), lerp(0.08, 1, q));
      return {
        root: t.root, spine: { f: -3 }, neck: { look: 2 },
        arms: { L: { u: d, f: d.clone().setX(lerp(0.06, -0.08, q)), pole: V(0.6, -0.7, -0.4), pron: 90, curl: 0.1, thumb: 0.12 } },
        legs: { L: { p: V(0.18, 0, 0.107), r: [0, 4, 0], pole: V(0.12, 0.1, 1) } },
      };
    },
    sync: (rig) => {
      const nL = rig.joint('knee', 0), nR = rig.joint('knee', 1);
      bands.forEach((b, i) => {
        const dy = (i - 1) * 0.022, yA = nL.y + dy;
        b.set([
          V(0.036, yA, zP - 0.035), V(nL.x + 0.062, nL.y + dy, nL.z + 0.03),
          V(nL.x + 0.055, nL.y + dy, nL.z - 0.048), V(nL.x, nL.y + dy, nL.z - 0.064),
          V(0, nL.y + dy, nL.z - 0.060),
          V(nR.x, nR.y + dy, nR.z - 0.064), V(nR.x - 0.055, nR.y + dy, nR.z - 0.048),
          V(nR.x - 0.062, nR.y + dy, nR.z + 0.03), V(-0.036, yA, zP - 0.035),
        ]);
      });
    },
    load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }) };
}

/** Dynamic Copenhagen adduction raise: left side down, top right leg on bench, full hip + bottom-leg lift. */
export function copeRaise(k) {
  const elbow = 0.047, top = 0.42, x0 = 0.52, bx = -0.94, y0 = top - SINK;
  k.add(rbox(1.95, 0.014, 0.68, 0.005, 1), 'mat', { p: [-0.05, 0, 0.02] });
  k.pad(0.30, 0.86, { p: [bx, y0, 0.02], h: 0.07 });
  for (const s of [-1, 1]) {
    k.tube([[bx, 0.05, s * 0.33 + 0.02], [bx, y0 - 0.08, s * 0.33 + 0.02]], BOX);
    k.tube([[bx - 0.22, 0.035, s * 0.36 + 0.02], [bx + 0.22, 0.035, s * 0.36 + 0.02]], RAIL);
    for (const q of [-1, 1]) k.foot(bx + q * 0.18, s * 0.36 + 0.02);
  }
  k.tube([[bx, y0 - 0.095, -0.33], [bx, y0 - 0.095, 0.37]], { w: 0.05, h: 0.05, bend: 0 });
  const phi = 5.2, arm = { u: V(0.012, -1, 0.015), f: V(0.05, -0.085, 1), pole: V(0, -1, -0.3), a: V(0.05, 1, 0.085), empty: true, gird: { el: -3 } };
  const trunkAt = (p, hs) => {
    const d = lerp(0.22, -0.01, p);
    const pose = { root: { p: V(), r: [0, 0, 90 - phi + d * 44] }, spine: { l: -d * 185 }, neck: { l: -4 + d * 95 } };
    const s = trunk(k, pose).at('thorax', 0.17, PEL + SHO, 0);
    pose.root.p.set(x0, hs, 0).sub(s);
    return pose;
  };
  const hs = fit(k, (v) => ({ ...trunkAt(1, v), arms: { L: arm, R: 'hip' } }), (r) => r.joint('elbow', 0).y, elbow, 0.22, 0.50);
  return { stretch: 0, side: 1, joint: 'hip',
    pose: (p) => {
      const pose = trunkAt(p, hs), P = pose.root.p;
      return {
        ...pose, arms: { L: arm, R: 'hip' },
        legs: {
          R: legTo(k, pose, 1, V(-0.885, top + 0.016, 0.02), Z, { ank: 14, yaw: -10 }),
          L: legTo(k, pose, 0, V(P.x - 0.84, lerp(0.11, 0.285, p), 0.04), Z, { ank: 8, yaw: -8 }),
        },
      };
    },
    load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN }) };
}

/** Standing bilateral dumbbell calf raise on a raised calf block. */
export function dbStandCalf(k) {
  const yb = 0.115, zb = 0.10, bells = [k.dumbbell(0.075, 0.095), k.dumbbell(0.075, 0.095)];
  k.add(rbox(0.62, yb, 0.26, 0.014, 3), 'dark', { p: [0, yb / 2, zb + 0.10] });
  k.add(rbox(0.60, 0.008, 0.22, 0.003, 1), 'rubber', { p: [0, yb + 0.001, zb + 0.10] });
  const body = (p) => {
    const r = lerp(-20, 36, p), b = V(0.12, yb + 0.006, zb), a = rolledAnkle(b, r), z = a.z + lerp(0.02, 0.012, p);
    return { r, b, t: new Torso(V(0, a.y + Math.sqrt((LEG * 0.9985) ** 2 - (z - a.z) ** 2), z), 1) };
  };
  return { stretch: 0, joint: 'ankle', free: true,
    pose: (p) => {
      const q = body(p), s = q.t.at(0.17, PEL + SHO, 0);
      return { root: q.t.root, spine: { f: -2 }, neck: { look: 0 }, arms: { L: hang(s, 0.33, s.z + 0.01) }, legs: { L: rollFoot(q.b, q.r, 0) } };
    },
    sync: (rig) => holdBells(bells, rig),
    load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN, both: true }) };
}

/** Seated banded tibialis dorsiflexion on the left forefoot against a front anchor post. */
export function bandTib(k) {
  const H = 0.50, t = new Torso(V(0, H + SEAT, -0.42), -10), zPost = 1.36;
  seatBench(k, -0.78, 0.10, H, { w: 0.36 });
  k.pad(0.36, 0.13, { p: [0, H + 0.012, -0.42 + LEG - 0.12], h: 0.06 });
  k.tube([[0, H - 0.05, -0.42 + LEG - 0.12], [0, 0.05, -0.42 + LEG - 0.12]], { w: 0.06, h: 0.06, bend: 0 });
  k.tube([[-0.18, 0.035, -0.42 + LEG - 0.12], [0.18, 0.035, -0.42 + LEG - 0.12]], RAIL);
  upright(k, 0.095, zPost, 0.68, { s: 0.06, holes: false });
  k.tube([[-0.12, 0.035, zPost], [0.31, 0.035, zPost]], RAIL);
  for (const x of [-0.08, 0.27]) k.foot(x, zPost);
  const ankL = V(0.095, H + SEAT + 0.012, -0.42 + LEG * 0.985), ankR = V(-0.095, H + SEAT + 0.012, -0.42 + LEG * 0.985);
  const rR = [14 - 82, 10, 0], fR = { p: ballFromAnkle(ankR, rR), r: rR, pole: V(-0.1, 1, 0) };
  const anchor = V(0.095, 0.44, zPost - 0.032), bands = [0, 1].map(() => new Flex(k, 0.0065, 'rope', 32, 8));
  const footL = (p) => { const r = [lerp(28, -28, p) - 82, -10, 0]; return { r, p: ballFromAnkle(ankL, r) }; };
  return { stretch: 0, side: 0, joint: 'ankle',
    pose: (p) => {
      const f = footL(p);
      return { root: t.root, spine: { f: 2 }, neck: { look: 6 }, arms: { L: 'thigh' }, legs: { L: { p: f.p, r: f.r, pole: V(0.1, 1, 0) }, R: fR } };
    },
    sync: (rig) => {
      const top = rig.at('foot_L', V(0.111, 0.048, 0.090)), out = rig.at('foot_L', V(0.155, 0.024, 0.090)), inn = rig.at('foot_L', V(0.068, 0.024, 0.090));
      bands.forEach((b, i) => {
        const dz = (i - 0.5) * 0.014, a = anchor.clone().add(V(0, dz, 0));
        b.set([a, out.clone().add(V(0, 0, dz)), top.clone().add(V(0, 0, dz)), inn.clone().add(V(0, 0, dz)), a.clone()]);
      });
    },
    load: (rig) => { const c = rig.at('foot_L', V(0.111, 0.048, 0.090)); return { at: c, dir: anchor.clone().sub(c).normalize() }; } };
}

/** Single-leg 45° Roman chair back extension: left leg locked under roller, right leg free behind. */
export function slBackExt(k) {
  const A = 47, line = new Torso(V(0, 0.98, 0.06), A), yp = PEL - 0.205, pc = line.at(0, yp, 0.076), under = line.at(0, yp, 0.170);
  for (const s of [-1, 1]) k.pad(0.17, 0.22, { p: V(s * 0.115, pc.y, pc.z).toArray(), r: [-(90 - A), 0, 0], h: 0.07 });
  k.tube([[-0.2, under.y, under.z], [0.2, under.y, under.z]], { w: 0.06, h: 0.06, bend: 0 });
  const rail = [under.toArray(), line.at(0, 0.05, 0.19).toArray()];
  k.tube(rail, BOX); k.tube([[0, under.y - 0.02, under.z], [0, 0.05, under.z + 0.12]], BOX); k.tube([rail[1], [0, 0.05, rail[1][2] - 0.02]], BOX);
  base(k, rail[1][2] - 0.1, under.z + 0.16, { w: 0.62 });
  k.add(rbox(0.46, 0.02, 0.24, 0.006, 2), 'rubber', { p: line.at(0, -0.012, 0.045).toArray(), r: [A, 0, 0] });
  const rl = (x, y, z) => line.at(x, y, z).toArray();
  for (const s of [-1, 1]) k.roller(0.17, 0.045, { p: rl(s * 0.12, 0.135, -0.090) });
  k.tube([rl(-0.24, 0.135, -0.090), rl(0.24, 0.135, -0.090)], { r: 0.012, bend: 0, mat: 'chrome' });
  k.tube([rl(0.24, 0.135, -0.090), rl(0.24, 0.02, 0.17), rl(0, 0.02, 0.17)], { r: 0.014, bend: 0.03, mat: 'chrome' });
  for (const s of [-1, 1]) k.tube([[s * 0.2, under.y, under.z], [s * 0.33, under.y - 0.02, under.z + 0.06], [s * 0.33, under.y + 0.1, under.z + 0.24]], { r: 0.015, bend: 0.04, mat: 'dark' });
  return { stretch: 0, side: 0, free: true, joint: 'hip',
    pose: (p) => {
      const a = lerp(115, A - 1, p), t = new Torso(line.p, a);
      return {
        root: t.root, spine: { f: lerp(18, -4, p) }, neck: { f: lerp(6, -4, p) },
        arms: { L: 'chest', R: 'chest2' },
        legs: {
          L: { u: line.dir(0.02, -1, 0), f: line.dir(0, -1, -0.03), pole: line.dir(0, 0, 1), ank: 2 },
          R: { u: line.dir(-0.04, -0.98, -0.20), f: line.dir(-0.02, -0.50, -0.86), pole: line.dir(0, 0, 1), ank: 20 },
        },
      };
    },
    load: (rig) => ({ at: rig.joint('thoracic').lerp(rig.joint('neck'), 0.35), dir: DOWN }) };
}

/** Seated barbell good morning: straddling a flat bench, deep flat-back forward hip hinge. */
export function seatedGM(k) {
  const H = 0.46, bar = k.barbell({ plates: [0.17] });
  seatBench(k, -0.48, 0.24, H, { w: 0.30 });
  return { stretch: 1, joint: 'hip', free: true,
    pose: (p) => {
      const t = new Torso(V(0, H + SEAT, lerp(-0.04, 0.02, p)), lerp(3, 56, p));
      const pose = { root: t.root, spine: { f: -5 }, neck: { f: lerp(0, -14, p) } };
      const B = trunk(k, pose).at('thorax', 0, 1.496, -0.106);
      return {
        ...pose,
        arms: { L: { g: V(0.37, B.y, B.z), a: V(-1, 0, 0), pole: t.dir(0.1, -1, -0.32), ext: 18, gird: { pro: -12 } } },
        legs: { L: { p: V(0.38, 0, 0.36), r: [0, 22, 0], pole: V(0.85, 0.5, 1) } },
      };
    },
    sync: (rig) => holdBar(bar, rig), load: handLoad };
}

/** Garhammer raise: supine on mat, thighs start vertical (90°) and pelvis curls knees toward chest. */
export function garhammer(k) {
  mat(k, 0.08);
  const tc = new Torso(V(0, BACK + 0.008, 0.14), -90);
  const hand = { g: V(0.28, 0.016, 0.12), flat: [V(-0.10, 0, 1).normalize(), DOWN], rad: 0, pole: V(1, 0.25, -0.1), curl: 0, thumb: 0.1, spread: 4 };
  return { stretch: 0, joint: 'spine',
    pose: (p) => {
      const f = lerp(4, 54, p), t = curlUp(tc, f), a = lerp(90, 128, p) * D, b = lerp(94, 102, p) * D;
      return {
        root: t.root, spine: { f }, neck: { f: 5 },
        arms: { L: hand },
        legs: { L: { u: t.dir(0.14, -Math.cos(a), Math.sin(a)), f: t.dir(-0.04, -Math.cos(a - b), Math.sin(a - b)), pole: t.dir(0.2, 0, 1), ank: 16 } },
      };
    },
    load: (rig) => ({ at: rig.joint('knee', 0).add(rig.joint('knee', 1)).multiplyScalar(0.5), dir: DOWN }) };
}

/** Half-kneeling high-to-low cable chop: right knee down, left foot forward, cable high on the right. */
export function kneelChop(k) {
  const P = V(-1.12, 1.94, 0.36), tw = k.tower({ p: [P.x - 0.115, 0, P.z], rot: 90, h: P.y }), h = k.dhandle(), e = V(), axis = V(0, 1, 0); let rest = null;
  const yk = 0.04 + 0.057, P0 = V(0, yk + T1 * 0.998, 0);
  k.add(rbox(0.46, 0.05, 0.50, 0.02, 3), 'mat', { p: [-0.09, 0.0155, -0.12] });
  return { stretch: 0, side: 0, joint: 'spine', both: true,
    pose: (p) => {
      const w = lerp(-40, 38, p), a = lerp(-50, 52, p) * D, y = lerp(1.36, 0.76, p), r = 0.46;
      const t = new Torso(P0, lerp(3, 9, p), 0, w * 0.18);
      const g = V(r * Math.sin(a), y, 0.06 + r * Math.cos(a));
      const dv = g.clone().sub(V(0, 1.06, 0.04)).normalize(), ax = V(0, 1, 0).addScaledVector(dv, -dv.y).normalize();
      axis.copy(ax);
      const q = p - 0.5, up = lerp(0.5, 0.1, p);
      return {
        root: t.root, spine: { f: lerp(-3, 10, p), r: w * 0.78 }, neck: { r: -w * 0.30, look: lerp(6, -6, p) },
        arms: {
          L: { g: g.clone().addScaledVector(ax, 0.036), a: ax, pole: V(0.72 + 0.25 * q, -0.7 + up * 0.35, -0.5), rad: 0.0155 },
          R: { g: g.clone().addScaledVector(ax, -0.046), a: ax, pole: V(-0.72 + 0.25 * q, -0.7 + up * 0.35, -0.5), rad: 0.0155 },
        },
        legs: {
          L: { p: V(0.14, 0, 0.52), r: [0, 0, 0], pole: V(0.05, 0.5, 1) },
          R: { u: V(0.02, -1, 0), f: V(0, 0.02, -1), pole: Z, ank: 66 },
        },
      };
    },
    sync: (rig) => { const c = midGrip(rig, V()); holdHandle(h, c, axis, tw.P, e); tw.set(e, rest ?? (rest = tw.P.distanceTo(e))); },
    load: (rig) => toward(tw, midGrip(rig, V())) };
}

/** Standing ab wheel rollout: standing pike rolling all the way out to long-lever plank on toes. */
export function standAbWheel(k) {
  mat(k, 0.12, 2.45);
  const w = k.part();
  k.add(cyl(0.085, 0.028, 40), 'rubber', { p: [-0.018, 0, 0], r: [0, 0, 90], to: w });
  k.add(cyl(0.085, 0.028, 40), 'rubber', { p: [0.018, 0, 0], r: [0, 0, 90], to: w });
  k.add(cyl(0.062, 0.07, 32), 'dark', { r: [0, 0, 90], to: w });
  k.tube([[-0.2, 0, 0], [0.2, 0, 0]], { r: 0.011, bend: 0, mat: 'chrome', to: w });
  for (const s of [-1, 1]) k.grip(0.12, { p: [s * 0.125, 0, 0], rad: 0.0165, to: w });
  const zFoot = -0.84;
  const make = (dz, p) => {
    const fp = lerp(6, 76, smooth(0, 0.75, p)), b = V(0.11, 0.006, zFoot), ank = rolledAnkle(b, fp);
    const legA = lerp(10, 74, p) * D, rl = LEG * lerp(0.980, 0.994, p);
    const h = V(0, ank.y + rl * Math.cos(legA), ank.z + rl * Math.sin(legA));
    const t = new Torso(h, lerp(110, 83, p)), f = lerp(16, 4, p), sh = chest(t, f).at(0.17, PEL + SHO, 0);
    return {
      root: t.root, spine: { f }, neck: { f: lerp(-4, -10, p) },
      arms: { L: { g: V(0.125, 0.085, sh.z + dz), a: V(-1, 0, 0), pole: V(0.75, 0.45, -0.45), rad: 0.0165, gird: { pro: 6, up: lerp(0, 12, p) } } },
      legs: { L: rollFoot(b, fp, 0, { pole: V(0.05, -0.3, 1) }) },
    };
  };
  const dzw = track(k, make, (r) => r.gap[0], -0.008, 0.06, 0.72, 8);
  k.rig.solve(make(dzw(0), 0));
  const z0 = midGrip(k.rig, V()).z;
  return { stretch: 1, joint: 'spine',
    pose: (p) => make(dzw(p), p),
    sync: (rig) => { const c = midGrip(rig, V()); w.position.copy(c); w.rotation.x = (c.z - z0) / 0.085; },
    load: (rig) => ({ at: rig.joint('lumbar'), dir: DOWN, brace: true }) };
}

/** Standing kettlebell foot-hook psoas march: light KB hooked over left forefoot, driving knee past hip. */
export function kbPsoasMarch(k) {
  const yStep = 0.20, kb = k.kettlebell();
  k.add(rbox(0.30, yStep, 0.40, 0.01, 3), 'dark', { p: [-0.14, yStep / 2, 0.04] });
  k.add(rbox(0.28, 0.008, 0.38, 0.003, 1), 'rubber', { p: [-0.14, yStep + 0.001, 0.04] });
  k.tube([[-0.44, 0.02, 0.16], [-0.44, 1.62, 0.16]], { r: 0.02, bend: 0 });
  k.add(cyl(0.16, 0.022, 36), 'dark', { p: [-0.44, 0.011, 0.16] });
  const t = new Torso(V(-0.04, PEL - 0.012 + yStep, 0), 1);
  const hang0 = (rig) => rig.at('foot_L', V(0.111, 0.041, 0.090)).add(V(0, 0.0165, 0));
  return { stretch: 0, side: 0, joint: 'hip', free: true,
    pose: (p) => {
      const a = lerp(6, 108, p) * D, b = lerp(14, 98, smooth(0, 0.85, p)) * D;
      return {
        root: t.root, spine: { f: -2 }, neck: { look: 0 },
        arms: { L: 'hip', R: { g: V(-0.44, 1.24 + yStep, 0.16), a: Y, pole: V(-0.6, -0.6, -1), rad: 0.02 } },
        legs: {
          L: { u: V(0.03, -Math.cos(a), Math.sin(a)), f: V(0.01, -Math.cos(a - b), Math.sin(a - b)), pole: Z, ank: lerp(-16, -18, p) },
          R: { p: V(-0.14, yStep + 0.005, 0.107), r: [0, 4, 0] },
        },
      };
    },
    sync: (rig) => place(kb, hang0(rig), X, Y),
    load: (rig) => ({ at: hang0(rig).add(V(0, -0.10, 0)), dir: DOWN }) };
}

/** Forearm plank body saw on floor sliders: elbows stay planted while body glides backward and forward. */
export function bodySaw(k) {
  k.add(rbox(0.68, 0.014, 0.78, 0.005, 1), 'mat', { p: [0, 0, 0.36] });
  const sl = {}; for (const s of [-1, 1]) k.add(cyl(0.085, 0.012, 32), 'dark', { to: (sl[s] = k.part()) });
  const elbow = 0.047, L = PEL - ANK;
  const at = (sg, p, dz = 0) => {
    const zToe = lerp(-0.88, -1.14, p) + dz, toe = onToes(0.10, 0.012, zToe);
    const t = new Torso(V(0, toe.ankle.y + L * Math.sin(sg * D), toe.ankle.z + L * Math.cos(sg * D)), 90 - sg);
    const u = V(0.03, -1, lerp(-0.04, 0.78, p)).normalize();
    return {
      root: t.root, spine: { f: lerp(2, 4, p) }, neck: { f: -12 },
      arms: { L: { u, f: V(-0.16, -0.095, 1), pole: V(0, -1, -0.4), a: V(-0.05, 1, 0.095), empty: true, gird: { pro: lerp(6, 12, p) } } },
      legs: { L: toe.leg },
    };
  };
  const rise = track(k, (v, p) => at(v, p, 0), (r) => r.joint('elbow', 0).y, elbow, 2, 26, 8);
  k.rig.solve(at(rise(0), 0, 0));
  const ez0 = k.rig.joint('elbow', 0).z;
  const shift = track(k, (v, p) => at(rise(p), p, v), (r) => r.joint('elbow', 0).z, ez0, -0.20, 0.20, 8);
  return { stretch: 1, joint: 'spine',
    pose: (p) => at(rise(p), p, shift(p)),
    sync: (rig) => { for (const s of [-1, 1]) { const t = rig.joint('toes', s > 0 ? 0 : 1); sl[s].position.set(t.x, 0.006, t.z); } },
    load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, brace: true }) };
}

/** Seated banded neck extension: band anchored to a front post looping behind the head. */
export function bandNeck(k) {
  const H = 0.46, s = sit({ H, z: -0.02, pitch: 0, w: 0.17, foot: 0.44 }), zPost = 1.06;
  seatBench(k, -0.34, 0.24, H, { w: 0.34 });
  upright(k, 0, zPost, 1.85, { s: 0.065 });
  k.tube([[-0.28, 0.035, zPost], [0.28, 0.035, zPost]], RAIL);
  k.tube([[0, 0.035, zPost - 0.20], [0, 0.035, zPost + 0.18]], RAIL);
  for (const x of [-0.24, 0.24]) k.foot(x, zPost);
  k.foot(0, zPost - 0.16); k.foot(0, zPost + 0.14);
  const anchor = V(0, 1.33, zPost - 0.035), bands = [0, 1].map(() => new Flex(k, 0.0065, 'rope', 44, 8));
  return { stretch: 0, joint: 'neck',
    pose: (p) => ({ root: s.t.root, spine: { f: -2 }, neck: { f: lerp(28, -24, p) }, arms: { L: 'thigh' }, legs: s.legs }),
    sync: (rig) => {
      bands.forEach((b, i) => {
        const dy = (i - 0.5) * 0.016, a = anchor.clone().add(V(0, dy, 0));
        const pt = (x, z) => rig.at('head', V(x, 1.712 + dy, z));
        b.set([a, pt(0.104, 0.02), pt(0.088, -0.072), pt(0, -0.116), pt(-0.088, -0.072), pt(-0.104, 0.02), a.clone()]);
      });
    },
    load: (rig) => { const c = rig.at('head', V(0, 1.712, -0.114)); return { at: c, dir: anchor.clone().sub(c).normalize() }; } };
}

// =============================================================================
// ROUND 2 EXPANSION STRENGTH PATTERNS (25)
// =============================================================================

/** Barbell JM press: flat-bench hybrid close-grip press & skull crusher folding toward upper chest/chin. */
export function jmPress(k) {
  const H = 0.43, w = 0.22, t = new Torso(V(0, H + BACK, 0.32), -90);
  bench(k, t, { flat: true, high: 1.87 });
  const sh = t.at(0.17, PEL + SHO, 0), bar = k.barbell({ plates: [0.18, 0.18] });
  const B = t.at(w, 1.44, 0.245), legs = { L: { p: V(0.25, 0, t.p.z + 0.42), r: [0, 6, 0], pole: V(0.35, 0.4, 1) } };
  let yTop = sh.y + 0.61;
  const pose = (p, yt = yTop) => {
    const A = V(w, yt, sh.z + 0.055), g = mix(A, B, p);
    g.z = lerp(A.z, B.z, smooth(0, 1, p));
    return {
      root: t.root, spine: { f: -6, w: [3, 0, 0, -3] }, neck: { f: 13 },
      arms: { L: { g, a: V(-1, 0, 0), pole: mix(V(0.32, -0.95, 0.55), V(0.24, -0.18, 1), smooth(0, 1, p)), ext: lerp(8, 12, p), gird: { pro: -6, tilt: 4 } } },
      legs,
    };
  };
  yTop = straight(k, (v) => pose(0, v), sh.y + 0.48, sh.y + 0.66) - 0.005;
  pressStation(k, sh.z - 0.16, yTop - 0.06, 0.6, 0.3);
  return { stretch: 1, free: true, pose: (p) => pose(p), sync: (rig) => holdBar(bar, rig), load: handLoad };
}

/** Gymnastic ring dip: full-ROM dynamic dip on overhead straps + wooden rings with RTO lockout. */
export function ringDip(k) {
  const H = 1.34, yTop = 2.28, wAnc = 0.275;
  rack(k, { z: 0, h: yTop + 0.04, x: 0.64, depth: 0.68 });
  const rings = [1, -1].map((s) => {
    const rg = k.part();
    k.add(new TorusGeometry(0.105, 0.0155, 16, 32), 'wood', { to: rg });
    return { rg, strap: k.cable(0.0075), s };
  });
  return { stretch: 1,
    pose: (p) => {
      const lean = lerp(6, 24, p), dy = lerp(0.585, 0.270, p), sz = lerp(0.015, 0.125, p);
      const t = new Torso(V(), lean), off = t.at(0, PEL + SHO, -0.004);
      t.p.set(0, H + dy - off.y, sz - off.z);
      const g = V(lerp(0.255, 0.295, p), H, lerp(0, 0.032, p));
      const a = mix(V(0.44, 0, 0.90), V(0.06, 0, 0.998), smooth(0, 0.62, p)).normalize();
      return {
        root: t.root, spine: { f: lerp(3, 6, p) }, neck: { look: lerp(2, 6, p) },
        arms: { L: { g, a, pole: mix(V(0.28, 0.22, -1), V(0.38, 0.30, -1), p), rad: 0.016, gird: { el: lerp(-7, 2, p), pro: lerp(2, -5, p) } } },
        legs: { L: { u: t.dir(0.04, -1, 0.14), f: t.dir(0.02, -0.76, -0.68), pole: t.dir(0, 0, 1), ank: 32 } },
      };
    },
    sync: (rig) => {
      const g = grips(rig, 0.016);
      rings.forEach(({ rg, strap, s }, i) => {
        const anc = V(s * wAnc, yTop, 0), up = anc.clone().sub(g[i].g).normalize();
        const c = g[i].g.clone().addScaledVector(up, 0.105);
        place(rg, c, g[i].a, up);
        k.span(strap, anc, c.clone().addScaledVector(up, 0.105));
      });
    },
    load: (rig) => ({ at: midGrip(rig), dir: Y, ground: true }) };
}

/** Half-kneeling single-arm dumbbell overhead press: left knee down on pad, left arm presses strictly overhead. */
export function kneelDbOhp(k) {
  const yk = 0.04 + 0.057, P = V(0, yk + T1 * 0.998, 0), bell = k.dumbbell(0.068, 0.082);
  k.add(rbox(0.46, 0.05, 0.50, 0.02, 3), 'mat', { p: [0.09, 0.0155, -0.12] });
  const t0 = new Torso(P, 1), sh = t0.at(0.17, PEL + SHO, 0), A = t0.at(0.215, 1.480, 0.110);
  const legs = { L: KNEEL, R: { p: V(-0.14, 0, 0.535), r: [0, 0, 0], pole: V(-0.05, 0.5, 1) } };
  let yTop = sh.y + 0.67;
  const pose = (p, yt = yTop) => {
    const t = new Torso(P, lerp(1, -1, p), lerp(0, -1.5, p));
    const B = V(0.185, yt, sh.z - 0.01), g = mix(A, B, p);
    g.x += 0.018 * Math.sin(Math.PI * p); g.z += 0.016 * Math.sin(Math.PI * p);
    return {
      root: t.root, spine: { f: -2, l: -1.5 * p }, neck: { look: 2 },
      arms: {
        L: { g, a: mix(V(-0.42, 0.08, -0.90), V(-1, 0, -0.18), smooth(0.1, 0.78, p)).normalize(), pole: mix(V(0.35, -1, 0.35), V(0.75, -1, 0.20), p), rad: 0.0155, gird: { el: 7 * p, up: 4 * p } },
        R: 'hip',
      },
      legs,
    };
  };
  yTop = straight(k, (v) => pose(1, v), sh.y + 0.54, sh.y + 0.78) - 0.006;
  return { stretch: 0, side: 0, free: true, pose: (p) => pose(p),
    sync: (rig) => { const g = grips(rig, 0.0155)[0]; place(bell, g.g, g.a, Y); },
    load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN }) };
}

/** Scapular dip: parallel bars, locked straight elbows, pure scapular elevation -> maximal depression. */
export function scapDip(k) {
  const H = 1.34, w = 0.27;
  for (const s of [-1, 1]) {
    k.tube([[s * w, H, 0.24], [s * w, H, -0.70], [s * (w + 0.12), 0.9, -0.84], [s * (w + 0.12), 0.03, -0.84]], { r: 0.021, bend: 0.12 });
    k.grip(0.20, { p: [s * w, H, 0.02], r: [0, 90, 0], rad: 0.0235 });
    k.tube([[s * (w + 0.12), 0.035, -0.94], [s * (w + 0.12), 0.035, 0.42]], RAIL);
    k.foot(s * (w + 0.12), 0.36); k.foot(s * (w + 0.12), -0.88);
    k.tube([[s * (w + 0.12), 0.05, -0.2], [s * (w + 0.12), 0.62, -0.82]], { w: 0.045, h: 0.045, bend: 0 });
  }
  for (const y of [0.86, 0.1]) k.tube([[-w - 0.12, y, -0.84], [w + 0.12, y, -0.84]], RAIL);
  const make = (p, v) => {
    const t = new Torso(V(), lerp(8, 3, p)), off = t.at(0, PEL + SHO, -0.004);
    t.p.set(0, H + v - off.y, lerp(0.016, 0.006, p) - off.z);
    return {
      root: t.root, spine: { f: lerp(5, 1, p) }, neck: { look: lerp(6, 2, p) },
      arms: { L: { g: V(w, H, 0), a: Z, pole: V(0.28, 0.2, -1), rad: 0.022, gird: { el: lerp(18, -14, p), up: lerp(6, -5, p), pro: lerp(6, -6, p) } } },
      legs: { L: { u: t.dir(0.04, -1, 0.12), f: t.dir(0.02, -0.78, -0.64), pole: t.dir(0, 0, 1), ank: 32 } },
    };
  };
  const T = [0, 0.25, 0.5, 0.75, 1].map((p) => [p, straight(k, (v) => make(p, v), 0.44, 0.72) - 0.004]);
  return { stretch: 0, joint: 'scap', pose: (p) => make(p, keys(p, T)), load: (rig) => ({ at: midGrip(rig), dir: Y, ground: true }) };
}

/** 90° standing cable internal rotation: facing away from mid-high cable behind, rotating +88° down to -12°. */
export function cuffInt90(k) {
  const s = stand({ w: 0.15, knee: 8 }), tw = k.tower({ p: [0.52, 0, -1.18], rot: 0, h: 1.38 }), go = follow(tw, k.dhandle());
  return { stretch: 0, side: 0,
    pose: (p) => {
      const a = lerp(88, -12, p) * D;
      return {
        root: s.t.root, spine: { f: -1 }, neck: { look: 0 },
        arms: {
          L: { u: V(0.985, 0.02, 0.16).normalize(), f: V(-0.04, Math.sin(a), Math.cos(a)).normalize(), pole: V(0, -0.3, -1), a: V(-1, 0, 0), rad: 0.0155, gird: { el: 2, pro: lerp(-4, 6, p) } },
          R: 'hip',
        },
        legs: s.legs,
      };
    },
    sync: (rig) => go(grips(rig, 0.0155)[0]),
    load: (rig) => toward(tw, grips(rig, 0.0155)[0].g.clone()) };
}

/** Banded external rotation: Flex band anchored to vertical post on right (-X), left elbow pinned at 90°. */
export function bandCuffEr(k) {
  const s = stand({ w: 0.14, knee: 6 }), xP = -1.06, zP = 0.24, yA = 1.12;
  upright(k, xP, zP, 1.85, { s: 0.065 });
  k.tube([[xP - 0.22, 0.035, zP], [xP + 0.24, 0.035, zP]], RAIL);
  k.tube([[xP, 0.035, zP - 0.22], [xP, 0.035, zP + 0.22]], RAIL);
  for (const x of [xP - 0.18, xP + 0.20]) k.foot(x, zP);
  for (const z of [zP - 0.18, zP + 0.18]) k.foot(xP, z);
  const anchor = V(xP + 0.035, yA, zP), bands = [0, 1].map(() => new Flex(k, 0.006, 'rope', 32, 8));
  return { stretch: 0, side: 0,
    pose: (p) => {
      const a = lerp(-38, 52, p) * D;
      return {
        root: s.t.root, spine: { f: -1 }, neck: { look: 0 },
        arms: {
          L: { u: V(0.20, -1, 0.10), f: V(Math.sin(a), 0, Math.cos(a)), pole: V(0, 0, -1), a: Y, rad: 0.014, gird: { pro: lerp(6, -9, p) } },
          R: 'hip',
        },
        legs: s.legs,
      };
    },
    sync: (rig) => {
      const g = grips(rig, 0.014)[0];
      bands.forEach((b, i) => {
        const sgn = i ? 1 : -1, aPt = anchor.clone().add(V(0, sgn * 0.012, 0));
        const h1 = g.g.clone().addScaledVector(g.a, sgn * 0.042), h2 = g.g.clone().addScaledVector(g.a, -sgn * 0.020);
        b.set([aPt, aPt.clone().lerp(h1, 0.5), h1, h2]);
      });
    },
    load: (rig) => { const g = grips(rig, 0.014)[0].g.clone(); return { at: g, dir: anchor.clone().sub(g).normalize() }; } };
}

/** Nautilus-style machine pullover: seated back pad & rear stack, shoulder-pivot lever sweeping ~150°. */
export function machinePullover(k) {
  const t0 = sit({ H: 0.50, pitch: -8, foot: 0.44, w: 0.17 }), t = t0.t;
  const { st } = seatStation(k, t, { back: [0.98, 1.62], bw: 0.27, stackAt: [0, 0, -0.78], k: 7, h: 1.68 });
  const sh = t.at(0.17, PEL + SHO, 0), piv = V(0, sh.y, sh.z), thAt = (p) => lerp(118, -32, p) * D;
  const pose = (p) => {
    const th = thAt(p), u = V(0.03, Math.sin(th), Math.cos(th)).normalize();
    return {
      root: t.root, spine: { f: lerp(-4, 2, p) }, neck: { look: 2 },
      arms: { L: bend(u, V(-1, 0, 0), 86, 180, { a: V(-1, 0, 0), rad: 0.018, gird: { el: lerp(14, -6, p), up: lerp(12, -4, p), pro: lerp(2, -6, p) } }) },
      legs: t0.legs,
    };
  };
  const thMid = thAt(0.5), g0 = probe(k, pose(0.5), 0.018)[0], el0 = k.rig.joint('elbow', 0).clone();
  const relE = el0.clone().sub(piv), relG = g0.g.clone().sub(piv);
  const arm = k.part(); arm.position.copy(piv);
  for (const s of [-1, 1]) {
    k.tube([[s * 0.40, 0.04, -0.72], [s * 0.40, piv.y, -0.72], [s * 0.40, piv.y, piv.z]], { w: 0.065, h: 0.065, bend: 0.10 });
    k.foot(s * 0.40, -0.72);
    k.add(cyl(0.055, 0.07, 28), 'dark', { p: [s * 0.39, 0, 0], r: [0, 0, 90], to: arm });
    k.tube([[s * 0.39, 0, 0], [s * 0.39, relE.y, relE.z], [s * (relE.x + 0.03), relE.y - 0.035, relE.z - 0.035]], { r: 0.020, bend: 0.06, to: arm });
    k.roller(0.13, 0.042, { p: [s * relE.x, relE.y - 0.042, relE.z - 0.038], to: arm });
    k.tube([[s * 0.39, relE.y, relE.z], [s * 0.39, relG.y, relG.z], [s * (relG.x - 0.08), relG.y, relG.z]], { r: 0.016, bend: 0.05, mat: 'chrome', to: arm });
    k.grip(0.135, { p: [s * relG.x, relG.y, relG.z], rad: 0.018, to: arm });
  }
  k.tube([[-0.40, 0.04, -0.72], [0.40, 0.04, -0.72]], { w: 0.09, h: 0.06, bend: 0 });
  return { stretch: 0, cam: [0.85, 1, 0.90], pose,
    sync: (rig, p) => { arm.rotation.x = thMid - thAt(p); st.lift(p * 0.42); },
    load: (rig, p) => { const e = rig.joint('elbow', 0), th = thAt(p); return { at: e.clone(), dir: V(0, Math.cos(th), -Math.sin(th)), both: true }; } };
}

/** Dumbbell Powell raise: right-side-lying on elevated flat bench, left arm sweeps from hang to vertical. */
export function powellRaise(k) {
  const H = 0.44, bell = k.dumbbell(0.048, 0.060);
  k.pad(1.36, 0.28, { p: [-0.08, H - SINK, -0.04], h: 0.065 });
  for (const x of [-0.58, 0.42]) {
    k.tube([[x, 0.05, -0.04], [x, H - 0.07, -0.04]], BOX);
    k.tube([[x, 0.035, -0.25], [x, 0.035, 0.17]], RAIL);
    for (const z of [-0.21, 0.13]) k.foot(x, z);
  }
  k.tube([[-0.58, 0.05, -0.04], [0.42, 0.05, -0.04]], RAIL);
  const b = { root: { p: V(0, H - SINK + 0.180, 0.04), r: [0, 0, -87] }, neck: { l: -6 } };
  const under = { u: V(-0.92, -0.10, 0.36).normalize(), f: V(-0.48, 0.05, 0.88).normalize(), pole: V(0, 0, -1), pron: 70, curl: 0.15 };
  const lower = legTo(k, b, 1, V(0.58, H + 0.068, -0.05), Z, { ank: 14, yaw: -20 });
  const over = legTo(k, b, 0, V(0.56, H + 0.148, 0.04), Z, { ank: 14, yaw: -16 });
  return { stretch: 0, side: 0, free: true,
    pose: (p) => {
      const a = lerp(-66, 86, p) * D, u = V(0.04, Math.sin(a), Math.cos(a)).normalize();
      return {
        ...b,
        arms: {
          L: bend(u, V(-1, 0, 0), 10, 180, { a: V(-1, 0, 0), rad: 0.0155, gird: { pro: lerp(12, -12, p), el: lerp(0, 4, p) } }),
          R: under,
        },
        legs: { L: over, R: lower },
      };
    },
    sync: (rig) => { const g = grips(rig, 0.0155)[0]; place(bell, g.g, g.a, Y); },
    load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN }) };
}

/** Prone single-arm Trap-3 raise: chest-supported on 40° incline bench, left arm raises at ~35° Y angle thumb-up. */
export function trap3Raise(k) {
  const th = 40, t = new Torso(V(0, 0.86, -0.36), 90 - th), bell = k.dumbbell(0.046, 0.056);
  const c = (y) => t.at(0, y, 0.15), mid = c(1.30);
  k.pad(0.27, 0.74, { p: mid.toArray(), r: [-th, 0, 0], h: 0.065 });
  const pa = t.at(0, 0.98, 0.24), pb = t.at(0, 1.60, 0.24);
  k.tube([pa.toArray(), pb.toArray()], { w: 0.05, h: 0.05, bend: 0 });
  k.tube([t.at(0, 1.42, 0.25).toArray(), [0, 0.06, t.at(0, 1.42, 0.25).z + 0.02]], { w: 0.06, h: 0.06, bend: 0 });
  base(k, -0.36, pb.z + 0.05, { w: 0.5 });
  k.tube([pa.toArray(), [0, 0.06, pa.z - 0.04]], { w: 0.06, h: 0.06, bend: 0 });
  const u0 = V(0.18, -0.96, 0.20).normalize(), u1 = t.dir(0.56, 0.82, -0.02).normalize();
  const ax = u0.clone().cross(u1).normalize(), ang = u0.angleTo(u1) / D;
  const rRest = { u: t.dir(-0.36, 0.58, 0.72).normalize(), f: t.dir(0.88, 0.30, -0.18).normalize(), pole: t.dir(-0.8, 0, -0.4), pron: 100, curl: 0.15 };
  const legs = { L: { p: V(0.17, 0, -0.72), r: [34, 0, 0], pole: V(0.1, 0, 1) } };
  return { stretch: 0, side: 0, free: true,
    pose: (p) => {
      const u = rot(u0, ax, ang * p), aThumb = ax.clone().cross(u).normalize();
      return {
        root: t.root, spine: { f: lerp(2, -5, p) }, neck: { f: -12 },
        arms: {
          L: bend(u, ax, lerp(8, 6, p), 90, { a: aThumb, rad: 0.0155, gird: { el: lerp(-2, 4, p), up: lerp(0, 16, p), pro: lerp(10, -15, p) } }),
          R: rRest,
        },
        legs,
      };
    },
    sync: (rig) => { const g = grips(rig, 0.0155)[0]; place(bell, g.g, g.a, Y); },
    load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN }) };
}

/** Barbell hang power clean: mid-thigh hang -> triple-extension shrug + high pull -> quarter-squat front rack catch. */
export function hangClean(k) {
  const bar = k.barbell({ plates: [0.225, 0.225] });
  const interp = (ks, p) => {
    for (let i = 1; i < ks.length; i++) {
      if (p <= ks[i][0] || i === ks.length - 1) {
        const [a, va] = ks[i - 1], [b, vb] = ks[i];
        return mix(va, vb, smooth(a, b, p)).normalize();
      }
    }
    return ks[0][1].clone().normalize();
  };
  const uKeys = [
    [0.00, V(0.24, -0.96, -0.16)],
    [0.48, V(0.84,  0.10,  0.34)],
    [0.70, V(0.32, -0.82,  0.34)],
    [0.86, V(0.06, -0.45,  0.89)],
    [1.00, V(-0.12, -0.02, 0.99)],
  ];
  const fKeys = [
    [0.00, V(0.02, -0.99,  0.14)],
    [0.48, V(-0.56, -0.68, 0.48)],
    [0.70, V(-0.06,  0.88, 0.46)],
    [0.86, V( 0.22,  0.86, -0.46)],
    [1.00, V( 0.42,  0.40, -0.81)],
  ];
  const pKeys = [
    [0.00, V(0.4, 0, -1)],
    [0.48, V(0.8, 0.6, -0.2)],
    [0.70, V(0.4, -0.9, 0.1)],
    [1.00, V(0.1, 0.2, 1)],
  ];
  return { stretch: 0, free: true,
    pose: (p) => {
      const extP = smooth(0, 0.48, p), catP = smooth(0.48, 1, p);
      const heelP = 16 * Math.sin(Math.PI * clamp((p - 0.22) / 0.36));
      const bFoot = V(0.16, 0.001, 0.107), ank = rolledAnkle(bFoot, heelP, 6);
      const shank = lerp(12, 1, extP) + lerp(0, 21, catP);
      const thigh = lerp(42, 1, extP) + lerp(0, 51, catP);
      const out = lerp(16, 8, extP) + lerp(0, 14, catP);
      const pitch = lerp(44, -5, extP) + lerp(0, 19, catP);
      const h = hipFrom(shank, thigh, { out, y: ank.y - ANK, z: ank.z });
      const t = new Torso(h, pitch);
      const shrugPeak = Math.sin(Math.PI * clamp((p - 0.20) / 0.42));
      return {
        root: t.root, spine: { f: lerp(-3, -5, catP) }, neck: { look: lerp(-8, 4, extP) },
        arms: { L: { u: interp(uKeys, p), f: interp(fKeys, p), a: V(-1, 0, 0), pole: interp(pKeys, p), ext: lerp(0, 42, smooth(0.76, 1.0, p)), curl: lerp(1, 0.80, smooth(0.75, 1, p)), gird: { el: lerp(-2, 12, catP) + 16 * shrugPeak, up: 6 * shrugPeak, pro: lerp(4, -8, extP) + lerp(0, 22, catP) } } },
        legs: { L: rollFoot(bFoot, heelP, 6) },
      };
    },
    sync: (rig) => holdBar(bar, rig),
    load: handLoad };
}

/** Overhead barbell shrug: wide snatch-grip bar locked straight overhead, pure scapular elevation. */
export function overheadShrug(k) {
  const s = stand({ w: 0.16, knee: 6, pitch: -1 }), bar = k.barbell({ plates: [0.16] }), w = 0.44;
  const make = (p, y) => ({
    root: s.t.root, spine: { f: -2 }, neck: { look: 0 },
    arms: { L: { g: V(w, y, 0.01), a: V(-1, 0, 0), pole: V(0.8, -0.5, -0.35), ext: 14, gird: { el: lerp(-10, 26, p), up: lerp(-6, 18, p), pro: lerp(3, -7, p) } } },
    legs: s.legs,
  });
  const T = [0, 0.25, 0.5, 0.75, 1].map((p) => [p, straight(k, (v) => make(p, v), 1.78, 2.26) - 0.005]);
  return { stretch: 0, joint: 'scap', free: true,
    pose: (p) => make(p, keys(p, T)),
    sync: (rig) => holdBar(bar, rig), load: handLoad };
}

/** Towel pull-up: two vertical hanging towels draped over pull-up bar, neutral crushing grip pull. */
export function towelPullup(k) {
  const yb = 2.48, yg = 2.22, w = 0.21;
  rack(k, { z: 0, h: yb + 0.03, x: 0.62, depth: 0.72 });
  for (const s of [-1, 1]) k.add(cyl(0.026, 0.065, 16), 'mark', { p: [s * w, yb, 0], r: [0, 0, 90] });
  const towels = [1, -1].map((s) => ({ fl: new Flex(k, 0.020, 'mark', 20, 10), s }));
  const g = V(w, yg, 0.02), a = V(0, 0.44, -0.90).normalize(), pole = V(0.35, -1, 0.75);
  let hangH = 0.58;
  const pose = (p, dy = lerp(-hangH, -0.14, p)) => {
    const a0 = lerp(2, -14, p), sz = lerp(-0.04, -0.13, smooth(0, 1, p)), t = new Torso(V(), a0), off = t.at(0, PEL + SHO, 0);
    t.p.set(0, yg + dy - off.y, sz - off.z);
    return {
      root: t.root, spine: { f: lerp(2, -9, p) }, neck: { look: lerp(12, 6, p) },
      arms: { L: { g, a, pole, rad: 0.020, gird: { el: lerp(15, -7, smooth(0, 0.45, p)), pro: lerp(4, -9, p), up: lerp(4, -6, p) } } },
      legs: { L: { u: t.dir(0.02, -1, 0.14), f: t.dir(0, -0.45, -0.89), pole: t.dir(0, 0, 1), ank: 32 } },
    };
  };
  hangH = -straight(k, (v) => pose(0, v), -0.82, -0.40) - 0.006;
  return { stretch: 0, pose: (p) => pose(p),
    sync: (rig) => {
      const gs = grips(rig, 0.020);
      towels.forEach(({ fl, s }, i) => {
        const c = gs[i].g, top = V(s * w, yb, 0);
        fl.set([top, top.clone().lerp(c, 0.5), c.clone(), c.clone().add(V(0, -0.12, 0.005)), c.clone().add(V(0, -0.25, 0.01))]);
      });
    },
    load: (rig) => ({ at: midGrip(rig), dir: Y, ground: true }) };
}

/** Reverse sled drag: weighted sled in front (+Z) with two taut straps, backward strides with crisp TKE. */
export function reverseSled(k) {
  const z0 = 1.48;
  for (const s of [-1, 1]) {
    k.tube([[s * 0.29, 0.10, z0 - 0.24], [s * 0.29, 0.028, z0 - 0.16], [s * 0.29, 0.028, z0 + 0.64], [s * 0.29, 0.10, z0 + 0.72]], { w: 0.075, h: 0.045, bend: 0.05 });
    k.add(cyl(0.014, 0.03, 14), 'chrome', { p: [s * 0.24, 0.12, z0 - 0.16], r: [90, 0, 0] });
  }
  for (const z of [z0 - 0.10, z0 + 0.24, z0 + 0.56]) k.tube([[-0.29, 0.06, z], [0.29, 0.06, z]], { w: 0.07, h: 0.045, bend: 0 });
  k.tube([[0, 0.06, z0 - 0.10], [0, 0.06, z0 + 0.56]], { w: 0.07, h: 0.045, bend: 0 });
  k.add(cyl(0.024, 0.36, 20), 'chrome', { p: [0, 0.26, z0 + 0.24] });
  const st = k.part(); st.position.set(0, 0, z0 + 0.24); st.rotation.z = Math.PI / 2;
  for (let i = 0; i < 3; i++) k.plate(0.21, 0.046, 0.108 + i * 0.048, st);
  const straps = [1, -1].map((s) => ({ h: k.dhandle(), c: k.cable(0.0075), anc: V(s * 0.24, 0.12, z0 - 0.16) })), e = V();
  const P = V(0, 0.835, 0.02);
  const leg = (x, q) => {
    const u = (q + 1) / 2, pitch = lerp(28, 0, smooth(0, 0.55, u));
    return rollFoot(V(0.11 * x, 0.001, lerp(-0.22, 0.42, u)), pitch, 0, { pole: V(0.05 * x, 0.1, 1) });
  };
  return { stretch: 0, walk: true, swap: true,
    pose: (p) => {
      const s = lerp(-1, 1, p), t = new Torso(P, -15, 0, s * 4);
      const shL = t.at(0.17, PEL + SHO, 0), shR = t.at(-0.17, PEL + SHO, 0);
      const dL = straps[0].anc.clone().sub(shL).normalize(), dR = straps[1].anc.clone().sub(shR).normalize();
      const aL = V(0, dL.z, -dL.y).normalize(), aR = V(0, dR.z, -dR.y).normalize();
      return {
        root: t.root, spine: { f: 2, r: -s * 4 }, neck: { look: 2 },
        arms: {
          L: { g: shL.clone().addScaledVector(dL, 0.585), a: aL, pole: V(0.6, -1, -0.3), rad: 0.0155, gird: { pro: 10, el: -3 } },
          R: { g: shR.clone().addScaledVector(dR, 0.585), a: aR, pole: V(-0.6, -1, -0.3), rad: 0.0155, gird: { pro: 10, el: -3 } },
        },
        legs: { L: leg(1, s), R: leg(-1, -s) },
      };
    },
    sync: (rig) => {
      const g = grips(rig, 0.0155);
      straps.forEach(({ h, c, anc }, i) => k.span(c, anc, holdHandle(h, g[i].g, g[i].a, anc, e)));
    },
    load: (rig) => { const g = grips(rig, 0.0155)[0].g.clone(); return { at: g, dir: straps[0].anc.clone().sub(g).normalize(), both: true }; } };
}

/** Seated dumbbell tibialis raise: lower legs on bench, single DB pinched vertically between feet. */
export function dbTibRaise(k) {
  const H = 0.50, t = new Torso(V(0, H + SEAT, -0.44), -4), bell = k.dumbbell(0.068, 0.072);
  seatBench(k, -0.78, 0.34, H, { w: 0.38 });
  const ank = V(0.072, H + SEAT + 0.005, -0.44 + LEG * 0.985);
  const foot = (p) => { const r = [lerp(26, -26, p) - 82, -4, 0]; return { r, p: ballFromAnkle(ank, r) }; };
  return { stretch: 0, joint: 'ankle', free: true,
    pose: (p) => {
      const f = foot(p);
      return { root: t.root, spine: { f: 3 }, neck: { look: 8 }, arms: { L: 'thigh' }, legs: { L: { p: f.p, r: f.r, pole: V(0.06, 1, 0) } } };
    },
    sync: (rig, p) => {
      const f = foot(p), up = footQ(Y, f.r), c = V(0, f.p.y, f.p.z);
      place(bell, c.addScaledVector(up, 0.008), up, X);
    },
    load: (rig, p) => { const f = foot(p); return { at: V(0, f.p.y, f.p.z), dir: DOWN }; } };
}

/** Banded terminal knee extension (TKE): thick Flex band anchored to front post looping behind left knee. */
export function bandedTke(k) {
  const xP = 0.11, zP = 0.96, yA = 0.48;
  upright(k, xP, zP, 1.72, { s: 0.065 });
  k.tube([[xP - 0.28, 0.035, zP], [xP + 0.28, 0.035, zP]], RAIL);
  k.tube([[xP, 0.035, zP - 0.20], [xP, 0.035, zP + 0.20]], RAIL);
  for (const x of [xP - 0.24, xP + 0.24]) k.foot(x, zP);
  for (const z of [zP - 0.16, zP + 0.16]) k.foot(xP, z);
  const anchor = V(xP, yA, zP - 0.035), bands = [0, 1, 2].map(() => new Flex(k, 0.0085, 'rope', 36, 8));
  const bL = V(0.11, 0.001, 0.24);
  return { stretch: 0, side: 0, joint: 'knee',
    pose: (p) => {
      const fp = lerp(16, 0, p), aL = rolledAnkle(bL, fp, -2);
      const h = hipFrom(lerp(24, 2, p), lerp(14, 2, p), { out: 6, y: aL.y - ANK - 0.008, z: aL.z });
      h.x = 0.02;
      const t = new Torso(h, lerp(4, 1, p));
      return {
        root: t.root, spine: { f: -2 }, neck: { look: 2 },
        arms: { L: 'waist' },
        legs: {
          L: rollFoot(bL, fp, -2, { pole: V(0.06, 0.1, 1) }),
          R: { p: V(-0.15, 0, 0.18), r: [0, -6, 0], pole: V(-0.08, 0.2, 1) },
        },
      };
    },
    sync: (rig) => {
      const nL = rig.joint('knee', 0);
      bands.forEach((b, i) => {
        const dy = (i - 1) * 0.018, a = anchor.clone().add(V(0, dy, 0));
        b.set([
          a.clone().add(V(0.028, 0, 0)), V(nL.x + 0.062, nL.y + dy, nL.z + 0.03),
          V(nL.x + 0.056, nL.y + dy, nL.z - 0.048), V(nL.x, nL.y + dy, nL.z - 0.064),
          V(nL.x - 0.056, nL.y + dy, nL.z - 0.048), V(nL.x - 0.062, nL.y + dy, nL.z + 0.03),
          a.clone().add(V(-0.028, 0, 0)),
        ]);
      });
    },
    load: (rig) => { const n = rig.joint('knee', 0); return { at: n.clone(), dir: anchor.clone().sub(n).normalize() }; } };
}

/** Double kettlebell front squat: bilateral deep upright front squat holding two racked kettlebells. */
export function doubleKbSquat(k) {
  const kbs = [k.kettlebell(), k.kettlebell()], w = 0.20, zm = 0.05;
  return { stretch: 1, free: true,
    pose: (p) => {
      const h = hipFrom(lerp(2, 36, p), lerp(3, 104, p), { out: lerp(6, 26, p) });
      h.y -= (LEG - Math.sqrt(LEG * LEG - (w - 0.133) ** 2)) * (1 - p);
      const t = new Torso(h, leanFor(h.z, 0.44, 0.12, zm));
      const pose = { root: t.root, spine: { f: lerp(-3, -6, p) }, neck: { look: lerp(0, 4, p) } };
      const T = trunk(k, pose);
      return {
        ...pose,
        arms: { L: { g: T.at('thorax', 0.14, 1.395, 0.185), a: T.dir('thorax', -0.44, 0.22, -0.87).normalize(), pole: T.dir('thorax', 0.26, -1, 0.58), rad: 0.0165, gird: { pro: 6 } } },
        legs: { L: { p: V(w, 0, 0.107), r: [0, 6, 0] } },
      };
    },
    sync: (rig) => {
      const g = grips(rig, 0.0165);
      kbs.forEach((kb, i) => place(kb, g[i].g, g[i].a, g[i].n.clone().multiplyScalar(0.68).addScaledVector(Y, 0.73).normalize()));
    },
    load: handLoad };
}

/** Barbell overhead squat: wide snatch-grip bar locked straight overhead over mid-foot through full depth. */
export function overheadSquat(k) {
  const bar = k.barbell({ plates: [0.19, 0.19] }), w = 0.50, wF = 0.22, zm = 0.045;
  const make = (dy, p) => {
    const h = hipFrom(lerp(2, 36, p), lerp(3, 104, p), { out: lerp(6, 26, p) });
    h.y -= (LEG - Math.sqrt(LEG * LEG - (wF - 0.133) ** 2)) * (1 - p);
    const t = new Torso(h, leanFor(h.z, 0.56, 0.02, zm));
    const pose = { root: t.root, spine: { f: lerp(-3, -7, p) }, neck: { look: lerp(0, 4, p) } };
    const sh = trunk(k, pose).at('thorax', 0.17, PEL + SHO, 0);
    return {
      ...pose,
      arms: { L: { g: V(w, sh.y + dy, zm), a: V(-1, 0, 0), pole: V(0.85, -0.5, -0.35), ext: 14, gird: { el: 10, up: 14, pro: -6 } } },
      legs: { L: { p: V(wF, 0, 0.107), r: [0, 8, 0] } },
    };
  };
  const dyAt = track(k, make, (r) => r.gap[0], -0.006, 0.30, 0.65, 8);
  return { stretch: 1, free: true, pose: (p) => make(dyAt(p), p), sync: (rig) => holdBar(bar, rig), load: handLoad };
}

/** Skater squat: left-leg hip-dominant squat, light counterbalance DBs, trailing right knee kisses low pad (toes off floor). */
export function skaterSquat(k) {
  const bells = [k.dumbbell(0.048, 0.060), k.dumbbell(0.048, 0.060)];
  k.pad(0.36, 0.36, { p: [-0.08, 0.050, -0.47], h: 0.046, back: false });
  return { stretch: 1, side: 0, free: true,
    pose: (p) => {
      const h = hipFrom(lerp(3, 26, p), lerp(5, 86, p), { out: lerp(6, 10, p) });
      h.x = 0.035;
      const t = new Torso(h, lerp(4, 34, p)), q = smooth(0, 0.85, p);
      const uArm = V(lerp(0.16, 0.10, q), lerp(-0.97, -0.06, q), lerp(0.15, 0.99, q)).normalize();
      const fArm = V(lerp(0.08, 0.04, q), lerp(-0.96, 0.02, q), lerp(0.24, 0.99, q)).normalize();
      const uR = V(-0.03, lerp(-0.96, -0.87, p), lerp(-0.28, -0.49, p)).normalize();
      const fR = V(-0.02, lerp(-0.28, 0.46, p), lerp(-0.96, -0.89, p)).normalize();
      return {
        root: t.root, spine: { f: lerp(-2, -4, p) }, neck: { look: lerp(2, 6, p) },
        arms: { L: { u: uArm, f: fArm, pole: V(0.5, -1, -0.3), a: mix(Z, Y, q).normalize(), rad: 0.0155 } },
        legs: {
          L: { p: V(0.11, 0, 0.107), r: [0, -4, 0], pole: V(0.08, 0.2, 1) },
          R: { u: uR, f: fR, pole: Z, ank: 12 },
        },
      };
    },
    sync: (rig) => holdBells(bells, rig),
    load: (rig) => ({ at: rig.joint('thoracic'), dir: DOWN, com: true }) };
}

/** Standing barbell calf raise: bilateral straight-knee raise on raised block with free barbell on upper traps. */
export function barStandCalf(k) {
  const yb = 0.115, zb = 0.10, bar = k.barbell({ plates: [0.20, 0.20] });
  k.add(rbox(0.62, yb, 0.26, 0.014, 3), 'dark', { p: [0, yb / 2, zb + 0.10] });
  k.add(rbox(0.60, 0.008, 0.22, 0.003, 1), 'rubber', { p: [0, yb + 0.001, zb + 0.10] });
  return { stretch: 0, joint: 'ankle', free: true,
    pose: (p) => {
      const r = lerp(-20, 36, p), b = V(0.115, yb + 0.006, zb), a = rolledAnkle(b, r), z = a.z + lerp(0.02, 0.012, p);
      const t = new Torso(V(0, a.y + Math.sqrt((LEG * 0.9985) ** 2 - (z - a.z) ** 2), z), 2);
      const pose = { root: t.root, spine: { f: -2 }, neck: { look: 0 } };
      const B = trunk(k, pose).at('thorax', 0, 1.496, -0.106);
      return {
        ...pose,
        arms: { L: { g: V(0.37, B.y - 0.002, B.z), a: V(-1, 0, 0), pole: t.dir(0.1, -1, -0.32), ext: 18, gird: { pro: -12 } } },
        legs: { L: rollFoot(b, r, 0) },
      };
    },
    sync: (rig) => holdBar(bar, rig), load: handLoad };
}

/** Single-leg seated calf raise: machine working left soleus, right foot flat on floor beside block. */
export function slSeatedCalf(k) {
  const H = 0.47, t = sit({ H, z: -0.24, foot: 0.5, w: 0.12 }).t, yb = 0.10, zb = 0.235;
  k.pad(0.34, 0.36, { p: [0, H - SINK, -0.22], h: 0.07 });
  k.tube([[0, 0.05, -0.22], [0, H - 0.07, -0.22]], { w: 0.08, h: 0.08, bend: 0 });
  base(k, -0.42, 0.66, { w: 0.5 });
  k.add(rbox(0.24, 0.03, 0.12, 0.008, 2), 'dark', { p: [0.13, yb - 0.015, zb + 0.04] });
  k.tube([[0.13, 0.05, zb + 0.05], [0.13, yb - 0.02, zb + 0.05]], { w: 0.04, h: 0.05, bend: 0 });
  const piv = V(0, 0.42, 0.60), arm = k.part(), hh = V(0.17, 0.315, -0.43);
  arm.position.copy(piv);
  k.tube([[0, 0.05, 0.60], [0, piv.y, piv.z]], BOX);
  k.pad(0.22, 0.13, { p: [0.11, 0.14, -0.44], r: [180, 0, 0], h: 0.07, to: arm });
  k.tube([[0, 0, 0], [0, 0.23, -0.20], [0, 0.23, -0.44], [0.11, 0.23, -0.44]], { w: 0.06, h: 0.06, bend: 0.06, to: arm });
  const pg = k.part(arm); pg.position.set(0, 0.02, 0.16);
  k.tube([[0, 0, 0], [0, 0.02, 0.16]], { w: 0.05, h: 0.05, bend: 0, to: arm });
  k.add(cyl(0.024, 0.34, 20), 'chrome', { r: [0, 0, 90], to: pg });
  for (const s of [-1, 1]) k.plate(0.16, 0.04, s * 0.07, pg);
  k.tube([[0, 0.23, -0.43], [0, hh.y, hh.z]], { w: 0.04, h: 0.04, bend: 0, to: arm });
  k.tube([[-0.245, hh.y, hh.z], [0.245, hh.y, hh.z]], { r: 0.0135, bend: 0, mat: 'chrome', to: arm });
  for (const s of [-1, 1]) k.grip(0.125, { p: [s * hh.x, hh.y, hh.z], to: arm });
  const legs = (p) => ({
    L: rollFoot(V(0.13, yb + 0.004, zb + 0.02), lerp(-20, 32, p), -4, { pole: V(0.05, 1, 0.4) }),
    R: { p: V(-0.20, 0, 0.26), r: [0, -6, 0], pole: V(-0.10, 1, 0.4) },
  });
  const turn = (rig) => { const n = rig.joint('knee', 0); return Math.atan2(n.y + 0.072 - piv.y, -(n.z - 0.04 - piv.z)) - Math.atan2(0.14, 0.44); };
  const tab = [0, 0.25, 0.5, 0.75, 1].map((p) => { k.rig.solve({ root: t.root, legs: legs(p) }); return [p, turn(k.rig)]; });
  const hand = (p) => hh.clone().applyAxisAngle(X, keys(p, tab)).add(piv);
  return { stretch: 0, side: 0, joint: 'ankle',
    pose: (p) => ({ root: t.root, spine: { f: 4 }, neck: { look: 6 }, arms: { L: { g: hand(p), a: V(-1, 0, 0), pole: V(0.7, -0.4, -1), rad: 0.0165 } }, legs: legs(p) }),
    sync: (rig, p) => { arm.rotation.x = keys(p, tab); },
    load: (rig) => { const n = rig.joint('knee', 0); return { at: V(n.x, n.y + 0.07, n.z - 0.03), dir: DOWN }; } };
}

/** GHD sit-up: supine on GHD bench with feet anchored in rollers, lowering to horizontal -> sitting tall to touch toe pads. */
export function ghdSitup(k) {
  const yPad = 0.94, zFoot = 0.86, zRol = 0.74, rl = 0.135;
  for (const s of [-1, 1]) {
    k.roller(0.20, rl, { p: [s * 0.11, yPad - 0.135, -0.05] });
    k.roller(0.17, 0.045, { p: [s * 0.105, yPad + 0.095, zRol] });
    k.roller(0.17, 0.045, { p: [s * 0.105, yPad - 0.072, zRol - 0.03] });
    k.tube([[s * 0.24, yPad - 0.14, 0.12], [s * 0.24, yPad + 0.04, 0.02], [s * 0.24, yPad + 0.04, -0.12]], { r: 0.015, bend: 0.05, mat: 'dark' });
    k.tube([[s * 0.225, yPad + 0.095, zRol], [s * 0.225, yPad - 0.072, zRol - 0.03], [s * 0.225, yPad - 0.20, zRol + 0.05]], { w: 0.04, h: 0.04, bend: 0.02 });
    k.tube([[s * 0.05, yPad + 0.095, zRol], [s * 0.225, yPad + 0.095, zRol]], { r: 0.012, bend: 0, mat: 'chrome' });
    k.tube([[s * 0.05, yPad - 0.072, zRol - 0.03], [s * 0.225, yPad - 0.072, zRol - 0.03]], { r: 0.012, bend: 0, mat: 'chrome' });
  }
  k.add(rbox(0.46, 0.34, 0.018, 0.006, 2), 'rubber', { p: [0, yPad - 0.01, zFoot] });
  k.tube([[-0.21, yPad - 0.135, -0.05], [0.21, yPad - 0.135, -0.05]], { r: 0.03, bend: 0 });
  k.tube([[-0.225, yPad - 0.20, zRol + 0.05], [0.225, yPad - 0.20, zRol + 0.05]], { w: 0.05, h: 0.05, bend: 0 });
  const yr = yPad - 0.26;
  k.tube([[0, yr, -0.10], [0, yr, zFoot + 0.04]], { w: 0.07, h: 0.08, bend: 0 });
  k.tube([[0, 0.05, -0.18], [0, yr, -0.05]], BOX);
  k.tube([[0, 0.05, zFoot + 0.06], [0, yr, zFoot - 0.04]], BOX);
  base(k, -0.24, zFoot + 0.12, { w: 0.68 });
  const ank = V(0.105, yPad + 0.012, zRol + 0.05);
  return { stretch: 0, joint: 'spine',
    pose: (p) => {
      const pitch = lerp(-90, 22, p), spF = lerp(-6, 22, p);
      const t = new Torso(V(0, yPad + lerp(0.065, 0.085, p), lerp(0.04, -0.02, p)), pitch);
      const base0 = { root: t.root, spine: { f: spF }, neck: { f: lerp(6, 14, p) } };
      const legL = legTo(k, base0, 0, ank, Y, { ank: 4 });
      const ang = lerp(-172, -32, p) * D;
      const u = V(lerp(0.14, 0.04, p), Math.sin(ang), Math.cos(ang)).normalize();
      const f = V(lerp(0.08, 0.02, p), Math.sin(ang + 6 * D), Math.cos(ang + 6 * D)).normalize();
      return {
        ...base0,
        arms: { L: { u, f, pole: V(0.45, -1, 0), pron: 90, curl: 0.12, thumb: 0.1 } },
        legs: { L: legL },
      };
    },
    load: (rig) => ({ at: rig.joint('thoracic').lerp(rig.joint('neck'), 0.4), dir: DOWN }) };
}

/** Half-kneeling low-to-high cable lift: right knee down on mat, low pulley on right (-X), diagonal upward lift. */
export function kneelLift(k) {
  const P = V(-1.10, 0.28, 0.32), tw = k.tower({ p: [P.x - 0.115, 0, P.z], rot: 90, h: P.y }), h = k.dhandle(), e = V(), axis = V(0, 1, 0);
  let rest = null;
  const yk = 0.04 + 0.057, P0 = V(0, yk + T1 * 0.998, 0);
  k.add(rbox(0.46, 0.05, 0.50, 0.02, 3), 'mat', { p: [-0.09, 0.0155, -0.12] });
  return { stretch: 0, side: 0, joint: 'spine', both: true,
    pose: (p) => {
      const w = lerp(-38, 40, p), a = lerp(-52, 50, p) * D, y = lerp(0.74, 1.42, p), r = 0.45;
      const t = new Torso(P0, lerp(9, 1, p), 0, w * 0.14);
      const g = V(r * Math.sin(a), y, 0.08 + r * Math.cos(a));
      const dv = g.clone().sub(V(0, 1.06, 0.04)).normalize(), ax = V(0, 1, 0).addScaledVector(dv, -dv.y).normalize();
      axis.copy(ax);
      const q = p - 0.5, up = lerp(0.1, 0.5, p);
      return {
        root: t.root, spine: { f: lerp(8, -4, p), r: w * 0.80 }, neck: { r: -w * 0.30, look: lerp(-6, 6, p) },
        arms: {
          L: { g: g.clone().addScaledVector(ax, 0.036), a: ax, pole: V(0.72 + 0.25 * q, -0.7 + up * 0.35, -0.5), rad: 0.0155 },
          R: { g: g.clone().addScaledVector(ax, -0.046), a: ax, pole: V(-0.72 + 0.25 * q, -0.7 + up * 0.35, -0.5), rad: 0.0155 },
        },
        legs: {
          L: { p: V(0.14, 0, 0.52), r: [0, 0, 0], pole: V(0.05, 0.5, 1) },
          R: { u: V(0.02, -1, 0), f: V(0, 0.02, -1), pole: Z, ank: 66 },
        },
      };
    },
    sync: (rig) => { const c = midGrip(rig, V()); holdHandle(h, c, axis, tw.P, e); tw.set(e, rest ?? (rest = tw.P.distanceTo(e))); },
    load: (rig) => toward(tw, midGrip(rig, V())) };
}

/** Suitcase deadlift: athletic hinge lifting one heavy kettlebell beside left foot with dead-level shoulders. */
export function suitcaseDl(k) {
  const kb = k.kettlebell(), wF = 0.135, xKB = 0.33, zKB = 0.06, yFloor = 0.226;
  const bodyAt = (p, th0 = 82) => {
    const h = hipFrom(lerp(22, 2, p), lerp(th0, 3, p), { out: lerp(12, 6, p) });
    return new Torso(h, lerp(60, 1, p));
  };
  const th0 = solve1((v) => bodyAt(0, v).at(0.17, PEL + SHO, 0).y - 0.578 - yFloor, 56, 98, 22);
  let yTop = 0.85;
  const pose = (p, yt = yTop) => {
    const t = bodyAt(p, th0), sh = t.at(0.17, PEL + SHO, 0);
    const gx = lerp(xKB, 0.305, p), gz = lerp(zKB, 0.04, p);
    const yWant = lerp(yFloor, yt, p), g = within(sh, V(gx, yWant, gz), 0.595);
    return {
      root: t.root, spine: { f: -3 }, neck: { f: lerp(-14, 0, p) },
      arms: {
        L: { g, a: Z, pole: V(0.35, 0, -1), rad: 0.0165, gird: { el: -3 } },
        R: { u: V(-0.34, -0.92, 0.05).normalize(), f: V(-0.26, -0.92, 0.22).normalize(), pole: V(-0.4, 0, -1), pron: 80, curl: 0.85 },
      },
      legs: { L: { p: V(wF, 0, 0.107), r: [0, 4, 0] }, R: { p: V(-wF, 0, 0.107), r: [0, -4, 0] } },
    };
  };
  yTop = straight(k, (v) => pose(1, v), 0.72, 0.96) + 0.006;
  return { stretch: 0, side: 0, free: true, pose: (p) => pose(p),
    sync: (rig) => { const g = grips(rig, 0.0165)[0]; place(kb, g.g, g.a, Y); },
    load: (rig) => ({ at: grips(rig, 0.0165)[0].g.clone(), dir: DOWN }) };
}

/** Banded lateral neck flexion: seated tall side-on to right post (-X), Flex band at head height tilting away. */
export function bandSideNeck(k) {
  const H = 0.46, s = sit({ H, z: -0.02, pitch: 0, w: 0.17, foot: 0.44 }), xP = -1.04;
  seatBench(k, -0.34, 0.24, H, { w: 0.34 });
  upright(k, xP, 0, 1.85, { s: 0.065 });
  k.tube([[xP - 0.22, 0.035, 0], [xP + 0.22, 0.035, 0]], RAIL);
  k.tube([[xP, 0.035, -0.22], [xP, 0.035, 0.22]], RAIL);
  for (const x of [xP - 0.18, xP + 0.18]) k.foot(x, 0);
  for (const z of [-0.18, 0.18]) k.foot(xP, z);
  const anchor = V(xP + 0.035, 1.33, 0), bands = [0, 1].map(() => new Flex(k, 0.0065, 'rope', 44, 8));
  return { stretch: 0, side: 0, joint: 'neck',
    pose: (p) => ({ root: s.t.root, spine: { f: -1 }, neck: { l: lerp(-18, 30, p) }, arms: { L: 'thigh' }, legs: s.legs }),
    sync: (rig) => {
      bands.forEach((b, i) => {
        const dy = (i - 0.5) * 0.016, a = anchor.clone().add(V(0, dy, 0));
        const pt = (x, z) => rig.at('head', V(x, 1.712 + dy, z));
        b.set([a, pt(-0.02, 0.118), pt(0.072, 0.086), pt(0.102, 0), pt(0.072, -0.082), pt(-0.02, -0.112), a.clone()]);
      });
    },
    load: (rig) => { const c = rig.at('head', V(0.100, 1.712, 0)); return { at: c, dir: anchor.clone().sub(c).normalize() }; } };
}

/** Plate pinch carry: upright walk pinching a vertical smooth weight plate by its top rim in each hand. */
export function platePinch(k) {
  const R0 = 0.175, pls = [0, 1].map(() => { const g = k.part(); k.plate(R0, 0.036, 0, g); return g; });
  const leg = (x, q) => ({ p: V(0.105 * x, 0, 0.107 + q * 0.25), r: [q < 0 ? -q * 36 : -6 * q, 0, 0], toe: q < 0 ? -q * 28 : 0 });
  return { stretch: 0, walk: true, swap: true, joint: 'grip', free: true,
    pose: (p) => {
      const s = lerp(-1, 1, p), t = new Torso(V(0, 0.888, 0.02), 1.5, 0, s * 4);
      const shL = t.at(0.17, PEL + SHO, 0), shR = t.at(-0.17, PEL + SHO, 0);
      const arm = (sx, sh, sw) => ({
        g: V(sx * 0.31, sh.y - 0.575, sh.z + 0.02 - sw * 0.025),
        flat: [V(sx * 0.92, -0.39, 0).normalize(), V(-sx * 0.39, -0.92, 0).normalize()],
        plate: 0.036, pole: V(sx * 0.35, 0, -1), gird: { el: 2, pro: -3 },
      });
      return {
        root: t.root, spine: { f: -2, r: -s * 6 }, neck: { look: 0 },
        arms: { L: arm(1, shL, s), R: arm(-1, shR, -s) },
        legs: { L: leg(1, s), R: leg(-1, -s) },
      };
    },
    sync: (rig) => {
      const g = grips(rig, 0);
      pls.forEach((pl, i) => {
        const sx = i ? -1 : 1, c = g[i].g.clone().add(V(-sx * 0.008, -R0 + 0.012, 0));
        place(pl, c, V(sx, 0, 0), Y);
      });
    },
    load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: DOWN, both: true, brace: true }) };
}

// =============================================================================
// v16 EXPANSION STRENGTH PATTERNS (26)
// =============================================================================

/** Supine dumbbell serratus punch: flat bench, elbows locked straight, pure scapular retraction -> protraction. */
export function supineSerratus(k) {
  const H = 0.43, t = new Torso(V(0, H + BACK, 0.30), -90);
  bench(k, t, { flat: true, high: 1.87 });
  const bells = [k.dumbbell(0.062, 0.075), k.dumbbell(0.062, 0.075)];
  const legs = { L: { p: V(0.25, 0, t.p.z + 0.42), r: [0, 6, 0], pole: V(0.35, 0.4, 1) } };
  return { stretch: 0, joint: 'scap', free: true,
    pose: (p) => ({
      root: t.root, spine: { f: -4, w: [2, 0, 0, -2] }, neck: { f: 13 },
      arms: { L: { u: V(0.01, 1, 0.02).normalize(), f: V(0.0, 1, 0.02).normalize(), a: V(-1, 0, 0), pole: V(0.7, 0, 0.7), rad: 0.0155, gird: { pro: lerp(-16, 22, p), up: lerp(-2, 6, p), tilt: lerp(4, -4, p) } } },
      legs,
    }),
    sync: (rig) => holdBells(bells, rig),
    load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN, both: true }) };
}

/** Gymnastic ring chest fly: leaning plank on overhead wooden rings opening wide into a deep chest stretch. */
export function ringFly(k) {
  mat(k, -0.35, 1.95);
  const yTop = 2.28, zBar = 0.28, wAnc = 0.28, Rstrap = 1.835;
  rack(k, { z: zBar, h: yTop + 0.04, x: 0.78, depth: 0.65 });
  const rings = [1, -1].map((s) => {
    const rg = k.part();
    k.add(new TorusGeometry(0.105, 0.0155, 16, 32), 'wood', { to: rg });
    return { rg, strap: k.cable(0.0075), s };
  });
  const toe = onToes(0.12, 0.006, -1.06), piv = toe.ankle.clone().setX(0), L = PEL - ANK;
  const ringPt = (p) => {
    const x = lerp(0.15, 0.65, smooth(0, 1, p)), z = lerp(0.24, 0.29, p);
    const dy = Math.sqrt(Math.max(0.2, Rstrap * Rstrap - (x - wAnc) ** 2 - (z - zBar) ** 2));
    return V(x, yTop - dy, z);
  };
  return { stretch: 1,
    pose: (p) => {
      const a = lerp(37, 21, p), t = new Torso(V(0, piv.y + L * Math.sin(a * D), piv.z + L * Math.cos(a * D)), 90 - a);
      const sh = t.at(0.17, PEL + SHO, 0), g = within(sh, ringPt(p), 0.605);
      return {
        root: t.root, spine: { f: 1 }, neck: { f: -14 },
        arms: { L: { g, a: mix(V(0.18, 0.08, 0.98), V(-0.18, 0.12, 0.97), p).normalize(), pole: mix(V(0.85, 0.12, -0.35), V(0.45, 0.35, -0.82), p), rad: 0.016, gird: { pro: lerp(12, -16, p) } } },
        legs: { L: toe.leg },
      };
    },
    sync: (rig) => {
      const g = grips(rig, 0.016);
      rings.forEach(({ rg, strap, s }, i) => {
        const anc = V(s * wAnc, yTop, zBar), up = anc.clone().sub(g[i].g).normalize();
        const c = g[i].g.clone().addScaledVector(up, 0.105);
        place(rg, c, g[i].a, up);
        k.span(strap, anc, c.clone().addScaledVector(up, 0.105));
      });
    },
    load: (rig) => { const g = grips(rig, 0.016)[0].g.clone(); return { at: g, dir: V(wAnc, yTop, zBar).sub(g).normalize(), both: true }; } };
}

/** Half-kneeling landmine chest press: facing landmine anchor, both hands cupping bar at sternum pressing 45° up. */
export function kneelLandPress(k) {
  const yk = 0.04 + 0.057, P = V(0, yk + T1 * 0.998, 0);
  k.add(rbox(0.46, 0.05, 0.50, 0.02, 3), 'mat', { p: [0.09, 0.0155, -0.12] });
  const piv = V(0, 0.06, 1.83), LB = 1.86, RB = LB - 0.045, arm = k.part();
  landBar(k, arm, LB, [0.16]); landBase(k, piv); arm.position.copy(piv);
  const atEl = (el) => V(0, piv.y + RB * Math.sin(el * D), piv.z - RB * Math.cos(el * D));
  const legs = { L: KNEEL, R: { p: V(-0.14, 0, 0.535), r: [0, 0, 0], pole: V(-0.05, 0.5, 1) } };
  const el0 = 28.5;
  let el1 = 46;
  const pose = (p, e1 = el1) => {
    const t = new Torso(P, lerp(2, 11, p)), c = atEl(lerp(el0, e1, p));
    const hand = (s) => ({
      g: c.clone().add(V(s * 0.036, -0.012, 0)),
      flat: [V(-0.10 * s, 0.52, 0.85).normalize(), V(-s, 0.25, 0).normalize()],
      rad: 0, curl: 0.55, pole: V(0.68 * s, -1, -0.25),
      gird: { pro: lerp(-8, 18, p), up: lerp(0, 10, p), el: lerp(-2, 6, p) },
    });
    return { root: t.root, spine: { f: lerp(-3, 2, p) }, neck: { look: lerp(2, 6, p) }, arms: { L: hand(1), R: hand(-1) }, legs };
  };
  el1 = straight(k, (v) => pose(1, v), 36, 54) - 0.8;
  return { stretch: 0, free: true, pose: (p) => pose(p),
    sync: (rig, p) => { arm.quaternion.setFromUnitVectors(V(0, 0, -1), atEl(lerp(el0, el1, p)).sub(piv).normalize()); },
    load: (rig, p) => ({ at: atEl(lerp(el0, el1, p)), dir: DOWN }) };
}

/** Side-lying incline lateral raise: lying on right side atop a 30° bench, top left arm raising in scapular plane. */
export function sideInclineRaise(k) {
  const th = 30, bell = k.dumbbell(0.046, 0.058);
  const t = new Torso(V(0.14, 0.56, 0.02), 0, -(90 - th));
  const mid = t.at(-0.145, 1.32, 0), sSeat = V(0.24, 0.44 - SINK, 0.02);
  k.pad(0.84, 0.28, { p: mid.toArray(), r: [0, 0, -th], h: 0.065 });
  k.pad(0.36, 0.30, { p: sSeat.toArray(), r: [0, 0, 5], h: 0.065 });
  const bLo = t.at(-0.23, 0.96, 0), bHi = t.at(-0.23, 1.66, 0), bMid = t.at(-0.24, 1.36, 0);
  k.tube([bLo.toArray(), bHi.toArray()], { w: 0.05, h: 0.05, bend: 0 });
  k.tube([bMid.toArray(), [bMid.x - 0.04, 0.05, 0.02]], { w: 0.05, h: 0.05, bend: 0 });
  k.tube([[0.22, 0.37, 0.02], [0.22, 0.05, 0.02]], BOX);
  k.tube([[bMid.x - 0.08, 0.04, 0.02], [0.36, 0.04, 0.02]], RAIL);
  for (const x of [bMid.x - 0.06, 0.32]) {
    k.tube([[x, 0.035, -0.22], [x, 0.035, 0.26]], RAIL);
    for (const z of [-0.18, 0.22]) k.foot(x, z);
  }
  const base0 = { root: t.root, spine: { f: 2 }, neck: { l: -6 } };
  const under = { u: t.dir(-0.34, 0.68, 0.65).normalize(), f: t.dir(0.32, 0.72, 0.62).normalize(), pole: t.dir(-0.6, -0.3, -0.7), pron: 70, curl: 0.15 };
  const legR = { p: V(0.76, 0, -0.04), r: [0, -34, 0], pole: V(0.2, 0.5, 1) };
  const legL = { p: V(0.74, 0, 0.14), r: [0, -28, 0], pole: V(0.25, 0.55, 1) };
  const u0 = t.dir(0.14, -0.97, 0.20).normalize(), u1 = t.dir(0.95, 0.16, 0.26).normalize();
  const ax = u0.clone().cross(u1).normalize(), ang = u0.angleTo(u1) / D;
  return { stretch: 0, side: 0, free: true,
    pose: (p) => {
      const u = rot(u0, ax, ang * p);
      return {
        ...base0,
        arms: {
          L: bend(u, ax, lerp(8, 12, p), 115, { rad: 0.0155, gird: { el: lerp(-2, 6, p), up: lerp(0, 10, p) } }),
          R: under,
        },
        legs: { L: legL, R: legR },
      };
    },
    sync: (rig) => { const g = grips(rig, 0.0155)[0]; place(bell, g.g, g.a, Y); },
    load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN }) };
}

/** Dumbbell PJR pullover: flat bench, single DB cupped by upper plate, deep elbow flex behind head -> vertical lockout. */
export function pjrPullover(k) {
  const H = 0.43, t = new Torso(V(0, H + BACK, 0.30), -90);
  bench(k, t, { flat: true, high: 1.80 });
  const bell = k.dumbbell(0.072, 0.088), sh = t.at(0, PEL + SHO, 0);
  const legs = { L: { p: V(0.25, 0, t.p.z + 0.42), r: [0, 6, 0], pole: V(0.35, 0.4, 1) } };
  const cup = (c, v, d, pole) => ({ g: c.clone().add(V(0.052, 0, 0)), flat: [d.clone().add(V(-0.26, 0, 0)).normalize(), v], rad: 0, pole, curl: 0.04, spread: 3 });
  const at = (p) => {
    const q = smooth(0, 1, p);
    const y = lerp(0.45, sh.y + 0.565, q) + 0.08 * Math.sin(Math.PI * p);
    const z = lerp(sh.z - 0.42, sh.z - 0.05, q) - 0.02 * Math.sin(Math.PI * p);
    return V(0, y, z);
  };
  const axis = (p) => mix(V(0, 0.62, -0.78), V(0, 0.99, -0.14), smooth(0, 1, p)).normalize();
  const tips = (p) => { const v = axis(p), d = mix(V(0, -0.78, -0.62), V(0, -0.14, -0.99), smooth(0, 1, p)); return d.addScaledVector(v, -d.dot(v)).normalize(); };
  return { stretch: 0, free: true,
    pose: (p) => ({
      root: t.root, spine: { f: lerp(-8, -3, p) }, neck: { f: lerp(22, 16, p) },
      arms: { L: { ...cup(at(p), axis(p), tips(p), mix(V(0.55, 0.95, -0.18), V(0.88, -0.12, 0.32), smooth(0, 1, p))), gird: { el: lerp(10, 0, p), up: lerp(8, 0, p) } } },
      legs,
    }),
    sync: (rig, p) => { const v = axis(p); place(bell, at(p).addScaledVector(v, -0.065), v, X); },
    load: handLoad };
}

/** Banded internal rotation: Flex band anchored to post on left (+X), left elbow pinned at 90°, rotating across belly. */
export function bandCuffIr(k) {
  const s = stand({ w: 0.14, knee: 6 }), xP = 1.06, zP = 0.22, yA = 1.17;
  upright(k, xP, zP, 1.85, { s: 0.065 });
  k.tube([[xP - 0.24, 0.035, zP], [xP + 0.22, 0.035, zP]], RAIL);
  k.tube([[xP, 0.035, zP - 0.22], [xP, 0.035, zP + 0.22]], RAIL);
  for (const x of [xP - 0.20, xP + 0.18]) k.foot(x, zP);
  for (const z of [zP - 0.18, zP + 0.18]) k.foot(xP, z);
  const anchor = V(xP - 0.035, yA, zP), bands = [0, 1].map(() => new Flex(k, 0.006, 'rope', 32, 8));
  return { stretch: 0, side: 0,
    pose: (p) => {
      const a = lerp(48, -40, p) * D;
      return {
        root: s.t.root, spine: { f: -1 }, neck: { look: 0 },
        arms: {
          L: { u: V(0.20, -1, 0.10), f: V(Math.sin(a), 0, Math.cos(a)), pole: V(0, 0, -1), a: Y, rad: 0.014, gird: { pro: lerp(-4, 6, p) } },
          R: 'hip',
        },
        legs: s.legs,
      };
    },
    sync: (rig) => {
      const g = grips(rig, 0.014)[0];
      bands.forEach((b, i) => {
        const sgn = i ? 1 : -1, aPt = anchor.clone().add(V(0, sgn * 0.012, 0));
        const h1 = g.g.clone().addScaledVector(g.a, sgn * 0.042), h2 = g.g.clone().addScaledVector(g.a, -sgn * 0.020);
        b.set([aPt, aPt.clone().lerp(h1, 0.5), h1, h2]);
      });
    },
    load: (rig) => { const g = grips(rig, 0.014)[0].g.clone(); return { at: g, dir: anchor.clone().sub(g).normalize() }; } };
}

/** Dryland cable freestyle swim pull: 50° hinged stance facing twin high towers, alternating catch -> high-elbow pull -> hip finish. */
export function swimPull(k) {
  const h = hinge(50, { shank: 14, thigh: 38, w: 0.18 }), t = h.t;
  const tw = [k.tower({ p: [0.36, 0, 1.28], rot: 180, h: 1.56 }), k.tower({ p: [-0.36, 0, 1.28], rot: 180, h: 1.56 })];
  const go = tw.map((q) => follow(q, k.dhandle()));
  const arm = (sx, q) => {
    const sh = t.at(sx * 0.17, PEL + SHO, 0);
    const g0 = V(sx * 0.24, sh.y + 0.14, sh.z + 0.55);
    const gM = V(sx * 0.25, sh.y - 0.34, sh.z + 0.15);
    const g1 = V(sx * 0.26, sh.y - 0.14, sh.z - 0.50);
    const u = smooth(0, 1, q), om = 1 - u;
    const raw = g0.clone().multiplyScalar(om * om).addScaledVector(gM, 2 * om * u).addScaledVector(g1, u * u);
    const g = within(sh, raw, 0.595);
    const pole = mix(mix(V(sx * 0.85, 0.50, 0.15), V(sx * 1.0, 0.45, 0.25), smooth(0, 0.5, q)), V(sx * 0.55, 0.85, -0.35), smooth(0.45, 1, q));
    return { g, a: V(-sx, 0, 0), pole, rad: 0.0155, gird: { el: lerp(12, -5, q), pro: lerp(10, -12, q), up: lerp(8, -4, q) } };
  };
  return { stretch: 0, swap: true,
    pose: (p) => ({
      root: t.root, spine: { f: -2, r: lerp(6, -6, p) }, neck: { f: -14 },
      arms: { L: arm(1, p), R: arm(-1, 1 - p) },
      legs: h.legs,
    }),
    sync: (rig) => { const g = grips(rig, 0.0155); go.forEach((f, i) => f(g[i])); },
    load: (rig) => toward(tw[0], grips(rig, 0.0155)[0].g.clone()) };
}

/** Wide-grip barbell rear delt row: deep 68° hinge, wide grip pulling bar to upper chest with elbows flared ~80°. */
export function rearDeltBarRow(k) {
  const bar = k.barbell({ plates: [0.18, 0.18] }), w = 0.44;
  return { stretch: 0, free: true,
    pose: (p) => {
      const h = hinge(lerp(70, 66, p), { shank: 10, thigh: 44, w: 0.15 }), s = h.t.at(0, PEL + SHO, 0);
      const A = V(w, s.y - Math.sqrt(0.605 ** 2 - (w - 0.17) ** 2), s.z + 0.02);
      const B = h.t.at(w, 1.35, 0.18), g = mix(A, B, p);
      g.z = Math.max(g.z, clearLegs(h.hip, g.y, 0.022));
      return {
        root: h.t.root, spine: { f: lerp(2, -5, p) }, neck: { f: -16 },
        arms: { L: { g, a: V(-1, 0, 0), pole: V(1.0, 0.45, 0.22), gird: { pro: lerp(14, -18, p), el: lerp(-2, 4, p) } } },
        legs: h.legs,
      };
    },
    sync: (rig) => holdBar(bar, rig), load: handLoad };
}

/** Prone bench W-raise: chest-supported on 35° incline bench, pulling elbows back 45° with ER forearms into a crisp W. */
export function proneWRaise(k) {
  const th = 35, t = new Torso(V(0, 0.86, -0.36), 90 - th), bells = [k.dumbbell(0.044, 0.052), k.dumbbell(0.044, 0.052)];
  const mid = t.at(0, 1.30, 0.15), pa = t.at(0, 0.98, 0.24), pb = t.at(0, 1.60, 0.24);
  k.pad(0.27, 0.74, { p: mid.toArray(), r: [-th, 0, 0], h: 0.065 });
  k.tube([pa.toArray(), pb.toArray()], { w: 0.05, h: 0.05, bend: 0 });
  k.tube([t.at(0, 1.42, 0.25).toArray(), [0, 0.06, t.at(0, 1.42, 0.25).z + 0.02]], { w: 0.06, h: 0.06, bend: 0 });
  base(k, -0.36, pb.z + 0.05, { w: 0.5 });
  k.tube([pa.toArray(), [0, 0.06, pa.z - 0.04]], { w: 0.06, h: 0.06, bend: 0 });
  const legs = { L: { p: V(0.17, 0, -0.72), r: [34, 0, 0], pole: V(0.1, 0, 1) } };
  const u0 = V(0.16, -0.97, 0.16).normalize(), u1 = t.dir(0.72, -0.56, -0.40).normalize();
  const axU = u0.clone().cross(u1).normalize(), angU = u0.angleTo(u1) / D;
  const f1 = t.dir(0.38, 0.82, -0.42).normalize(), h1 = u1.clone().cross(f1).normalize();
  const h0 = h1.clone().addScaledVector(u0, -h1.dot(u0)).normalize();
  return { stretch: 0, free: true,
    pose: (p) => {
      const q = smooth(0, 1, p), u = rot(u0, axU, angU * q);
      const h = mix(h0, h1, q).normalize();
      return {
        root: t.root, spine: { f: lerp(2, -5, p) }, neck: { f: -12 },
        arms: { L: bend(u, h, lerp(10, 92, q), lerp(85, 128, q), { rad: 0.0155, gird: { pro: lerp(10, -18, p), el: lerp(0, -5, p) } }) },
        legs,
      };
    },
    sync: (rig) => holdBells(bells, rig),
    load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN, both: true }) };
}

/** Prone 90/90 dumbbell external rotation: face down on high flat bench, upper arms at 90°, rotating forearms up. */
export function proneCuff90(k) {
  const H = 0.82, t = new Torso(V(0, H + 0.13, -0.42), 90), z = (y) => t.at(0, y, 0).z, lo = 0.56, hi = 1.45;
  k.pad(0.26, hi - lo, { p: t.at(0, (lo + hi) / 2, 0.135).toArray(), h: 0.05 });
  const zs = [z(0.62), z(1.12)];
  for (const q of zs) {
    k.tube([[0, 0.05, q], [0, H - 0.06, q]], BOX);
    k.tube([[-0.3, 0.035, q], [0.3, 0.035, q]], RAIL);
    for (const x of [-1, 1]) { k.foot(x * 0.26, q); k.tube([[x * 0.27, 0.05, q], [0, 0.42, q]], { w: 0.045, h: 0.045, bend: 0 }); }
  }
  k.tube([[0, 0.05, zs[0]], [0, 0.05, zs[1]]], RAIL);
  k.tube([[0, H - 0.085, zs[0]], [0, H - 0.085, zs[1]]], { w: 0.05, h: 0.05, bend: 0 });
  const bells = [k.dumbbell(0.042, 0.050), k.dumbbell(0.042, 0.050)];
  const u = V(0.995, -0.02, 0.05).normalize(), ax = u.clone().negate();
  return { stretch: 0, free: true,
    pose: (p) => {
      const a = lerp(-86, 16, p) * D;
      const f = V(-0.05 * Math.cos(a), Math.sin(a), 0.995 * Math.cos(a)).normalize();
      return {
        root: t.root, spine: { f: lerp(2, -4, p) }, neck: { f: -10 },
        arms: { L: { u, f, a: ax, pole: V(0, -Math.cos(a), -Math.sin(a)), rad: 0.0155, gird: { pro: lerp(4, -12, p), el: -2 } } },
        legs: { L: { u: V(0.03, -0.045, -1), f: V(0, 0.02, -1), pole: DOWN, ank: 34 } },
      };
    },
    sync: (rig) => holdBells(bells, rig),
    load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN, both: true }) };
}

/** Snatch-grip barbell high pull: wide snatch grip from mid-thigh hang -> explosive triple extension + high elbow pull. */
export function snatchHighPull(k) {
  const bar = k.barbell({ plates: [0.225, 0.225] }), w = 0.44;
  return { stretch: 0, free: true,
    pose: (p) => {
      const q = smooth(0, 0.54, p), r = smooth(0.30, 1, p);
      const heelP = 18 * smooth(0.28, 0.72, p) * (1 - 0.28 * smooth(0.76, 1, p));
      const bFoot = V(0.16, 0.001, 0.107), ank = rolledAnkle(bFoot, heelP, 6);
      const h = hipFrom(lerp(12, 1, q), lerp(42, 1, q), { out: lerp(16, 8, q), y: ank.y - ANK, z: ank.z });
      const t = new Torso(h, lerp(46, -5, q)), sh = t.at(0.17, PEL + SHO, 0);
      const gy = lerp(sh.y - 0.525, 1.38, r), gz = Math.max(clearLegs(h, gy, 0.026), lerp(0.14, 0.21, r));
      const g = within(sh, V(w, gy, gz), 0.595);
      return {
        root: t.root, spine: { f: -3 }, neck: { look: lerp(-8, 4, q) },
        arms: { L: { g, a: V(-1, 0, 0), pole: mix(V(0.55, -0.2, -1), V(0.95, 0.78, -0.15), r), ext: lerp(0, -14, r), gird: { el: lerp(-2, 22, r), up: lerp(0, 10, r), pro: lerp(6, -12, r) } } },
        legs: { L: rollFoot(bFoot, heelP, 6) },
      };
    },
    sync: (rig) => holdBar(bar, rig), load: handLoad };
}

/** Single-arm dumbbell shrug: standing tall, heavy DB in left hand, right hand on hip, pure scapular elevation. */
export function oneArmShrug(k) {
  const s = stand({ w: 0.14, knee: 6, pitch: 2 }), bell = k.dumbbell(0.080, 0.105);
  return { stretch: 0, side: 0, joint: 'scap', free: true,
    pose: (p) => {
      const sh = s.t.at(0.17, PEL + SHO, 0);
      return {
        root: s.t.root, spine: { f: -2, l: lerp(2, -1, p) }, neck: { look: 0, l: lerp(-2, 0, p) },
        arms: {
          L: hang(sh, 0.335, sh.z + 0.01, { gird: { el: lerp(-12, 32, p), up: lerp(-5, 10, p), pro: lerp(4, -5, p) } }),
          R: 'hip',
        },
        legs: s.legs,
      };
    },
    sync: (rig) => { const g = grips(rig, 0.0155)[0]; place(bell, g.g, g.a, Y); },
    load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN }) };
}

/** Seated dumbbell radial deviation: left forearm neutral along thigh holding lever-offset DB, ulnar dip -> radial lift. */
export function radialDev(k) {
  const H = 0.46, s = sit({ H, foot: 0.46, w: 0.16, pitch: 22 });
  seatBench(k, -0.35, 0.22, H, { w: 0.32 });
  // Lever-offset dumbbell: grip near rear cap (-0.055), heavy weight head offset forward along +X (+0.16)
  const bell = k.part();
  k.add(cyl(0.0155, 0.23, 20), 'chrome', { p: [0.055, 0, 0], r: [0, 0, 90], to: bell });
  k.add(cyl(0.024, 0.018, 20), 'rubber', { p: [-0.06, 0, 0], r: [0, 0, 90], to: bell });
  k.plate(0.068, 0.026, 0.145, bell);
  k.plate(0.062, 0.024, 0.173, bell);
  k.add(cyl(0.026, 0.016, 20), 'rubber', { p: [0.193, 0, 0], r: [0, 0, 90], to: bell });
  const u = V(0.06, -0.88, 0.48).normalize(), f = V(-0.08, -0.22, 0.97).normalize();
  const nRad = Y.clone().addScaledVector(f, -f.y).normalize();
  return { stretch: 0, side: 0, joint: 'wrist', free: true,
    pose: (p) => {
      const dev = lerp(-28, 32, p) * D;
      const a = nRad.clone().multiplyScalar(Math.cos(dev)).addScaledVector(f, -Math.sin(dev)).normalize();
      return {
        root: s.t.root, spine: { f: 18 }, neck: { f: 12 },
        arms: { L: { u, f, a, pole: V(0.55, -1, -0.5), rad: 0.0155, gird: { pro: 6 } }, R: 'thigh' },
        legs: s.legs,
      };
    },
    sync: (rig) => { const g = grips(rig, 0.0155)[0]; place(bell, g.g, g.a, g.d); },
    load: (rig) => { const g = grips(rig, 0.0155)[0]; return { at: g.g.clone().addScaledVector(g.a, 0.16), dir: DOWN }; } };
}

/** Seated cable leg extension: high flat bench facing away from low rear pulley, ankle cuff on left leg extending knee. */
export function cableLegExt(k) {
  const H = 0.62, t = new Torso(V(0, H + SEAT, -0.14), -8);
  seatBench(k, -0.50, 0.18, H, { w: 0.34 });
  const tw = k.tower({ p: [0.10, 0, -1.04], rot: 0, h: 0.16 });
  const cuff = k.part(); k.add(cyl(0.044, 0.05, 24), 'pad', { to: cuff });
  const e = V(); let rest = null;
  const hand = { g: V(0.185, H - 0.018, -0.14), a: Z, pole: V(0.65, -0.15, -1), rad: 0.024, gird: { el: -8 } };
  return { stretch: 0, side: 0, joint: 'knee',
    pose: (p) => {
      const a = lerp(98, 6, p) * D;
      return {
        root: t.root, spine: { f: 4 }, neck: { look: 6 },
        arms: { L: hand },
        legs: {
          L: { u: V(0.02, 0.02, 1).normalize(), f: V(0, -Math.sin(a), Math.cos(a)), pole: Y, ank: lerp(6, -2, p) },
          R: { u: V(-0.04, 0.02, 1).normalize(), f: V(0, -0.98, 0.18).normalize(), pole: Y, ank: 10 },
        },
      };
    },
    sync: (rig) => {
      const a = rig.joint('ankle', 0), n = rig.joint('knee', 0), d = n.clone().sub(a).normalize();
      e.copy(a).addScaledVector(d, 0.05);
      place(cuff, e, V(1, 0, 0).addScaledVector(d, -d.x), d);
      const o = tw.P.clone().sub(e); o.addScaledVector(d, -o.dot(d)).setLength(0.05);
      e.add(o);
      tw.set(e, rest ?? (rest = tw.P.distanceTo(e)));
    },
    load: () => ({ at: e.clone(), dir: tw.P.clone().sub(e).normalize() }) };
}

/** Seated banded hip abduction: flat bench with slight forward hinge, loop Flex band above knees driving knees wide. */
export function seatBandAbd(k) {
  const H = 0.46, t = new Torso(V(0, H + SEAT, -0.02), 14);
  seatBench(k, -0.38, 0.24, H, { w: 0.34 });
  const rows = [0, 1, 2, 3].map(() => new Flex(k, 0.0068, 'rope', 64, 8));
  const ring = (rig, u) => {
    const leg = [0, 1].map((s) => {
      const n = rig.joint('knee', s), v = rig.joint('hip', s).sub(n).normalize();
      const up = Y.clone().addScaledVector(v, -v.y).normalize();
      const out = s ? up.clone().cross(v).normalize() : v.clone().cross(up).normalize();
      return { c: n.addScaledVector(v, u), up, out };
    });
    const P = (q, a, b) => q.c.clone().addScaledVector(q.up, a).addScaledVector(q.out, b);
    const [l, r] = leg;
    const ls = [P(l, 0.078, 0.012), P(l, 0.056, 0.058), P(l, 0.004, 0.074), P(l, -0.048, 0.055), P(l, -0.068, 0.010)];
    const rs = [P(r, -0.068, 0.010), P(r, -0.048, 0.055), P(r, 0.004, 0.074), P(r, 0.056, 0.058), P(r, 0.078, 0.012)];
    const mTop = ls[0].clone().add(rs[4]).multiplyScalar(0.5), mBot = ls[4].clone().add(rs[0]).multiplyScalar(0.5);
    return [mTop, ...ls, mBot, ...rs, mTop.clone()];
  };
  const hand = { g: V(0.185, H - 0.018, 0.06), a: Z, pole: V(0.65, -0.15, -1), rad: 0.024, gird: { el: -6 } };
  return { stretch: 0, joint: 'hip',
    pose: (p) => {
      const q = smooth(0, 1, p);
      return {
        root: t.root, spine: { f: -2 }, neck: { look: 6 },
        arms: { L: hand },
        legs: { L: { p: V(lerp(0.15, 0.19, q), 0, 0.44), r: [0, lerp(2, 16, q), lerp(0, -10, q)], pole: V(lerp(0.12, 0.88, q), lerp(0.95, 0.60, q), 0.45) } },
      };
    },
    sync: (rig) => rows.forEach((f, i) => f.set(ring(rig, 0.078 + i * 0.0125))),
    load: (rig) => { const a = rig.joint('knee', 0), b = rig.joint('knee', 1); return { at: a.clone(), dir: b.sub(a).normalize(), both: true }; } };
}

/** Controlled eccentric lateral step-down: left foot on 0.26 m box, free right heel lowers straight down to floor tap. */
export function stepDown(k) {
  const yStep = 0.26;
  k.add(rbox(0.34, yStep, 0.44, 0.012, 3), 'dark', { p: [0.18, yStep / 2, 0.06] });
  k.add(rbox(0.32, 0.008, 0.42, 0.003, 1), 'rubber', { p: [0.18, yStep + 0.001, 0.06] });
  return { stretch: 1, side: 0, free: true,
    pose: (p) => {
      const h = hipFrom(lerp(3, 38, p), lerp(4, 70, p), { out: 8, y: yStep + 0.005 });
      h.x = 0.045;
      const t = new Torso(h, lerp(3, 18, p)), q = smooth(0, 0.85, p);
      const yHeel = lerp(0.32, 0.004, p), rR = [-24, -4, 0];
      const ankY = Math.max(yHeel + 0.088, h.y - 0.795), dx = -0.14 - (h.x - 0.0913);
      const dy = h.y - ankY;
      const dz = Math.sqrt(Math.max(0.01, 0.820 ** 2 - dx * dx - dy * dy));
      const ankR = V(-0.14, ankY, h.z + dz);
      const uArm = V(lerp(0.18, 0.04, q), lerp(-0.96, -0.02, q), lerp(0.14, 0.99, q)).normalize();
      const fArm = V(lerp(0.10, -0.02, q), lerp(-0.94, 0.04, q), lerp(0.24, 0.99, q)).normalize();
      return {
        root: t.root, spine: { f: -2 }, neck: { look: 4 },
        arms: { L: { u: uArm, f: fArm, pole: V(0.55, -0.8, -0.35), pron: 90, curl: 0.12, thumb: 0.12 } },
        legs: {
          L: { p: V(0.12, yStep + 0.005, 0.107), r: [0, -2, 0], pole: V(0.08, 0.2, 1) },
          R: { p: ballFromAnkle(ankR, rR), r: rR, pole: V(-0.08, 0.4, 1) },
        },
      };
    },
    load: (rig) => ({ at: rig.joint('thoracic'), dir: DOWN, com: true }) };
}

/** Landmine single-leg RDL: standing on left leg, contralateral right hand gripping landmine sleeve while hinging. */
export function landSlRdl(k) {
  const piv = V(-0.14, 0.06, 1.72), LB = 1.86, RB = LB - 0.045, arm = k.part();
  landBar(k, arm, LB, [0.16]); landBase(k, piv); arm.position.copy(piv);
  const at = (p) => {
    const el = lerp(25.5, 11.5, p) * D;
    return V(piv.x, piv.y + RB * Math.sin(el), piv.z - RB * Math.cos(el));
  };
  return { stretch: 1, side: 0, free: true,
    pose: (p) => {
      const h = hipFrom(lerp(3, 10, p), lerp(5, 36, p), { out: 6 });
      const t = new Torso(h.clone().setX(0.035), lerp(2, 72, p));
      const bk = rot(V(0, -1, 0), X, lerp(4, 78, p)), fb = rot(bk, X, lerp(42, 6, smooth(0, 0.7, p)));
      const shR = t.at(-0.17, PEL + SHO, 0), gR = within(shR, at(p), 0.585);
      return {
        root: t.root, spine: { f: -2 }, neck: { f: -lerp(2, 16, p) },
        arms: {
          L: { u: V(0.34, -0.92, lerp(0.08, -0.16, p)).normalize(), f: V(0.24, -0.92, lerp(0.22, -0.02, p)).normalize(), pole: V(0.4, 0, -1), pron: 75, curl: 0.25 },
          R: { g: gR, a: piv.clone().sub(gR).normalize(), pole: V(-0.35, -0.2, -1), rad: 0.0245, gird: { el: -3 } },
        },
        legs: {
          L: { p: V(0.10, 0, 0.107), r: [0, -6, 0], pole: V(0.08, 0.2, 1) },
          R: { u: V(-0.02, bk.y, bk.z), f: V(-0.02, fb.y, fb.z), pole: V(0, -Math.sin(p) * 0.5, 1), ank: 12 },
        },
      };
    },
    sync: (rig) => { const c = grips(rig, 0.0245)[1].g; arm.quaternion.setFromUnitVectors(V(0, 0, -1), c.clone().sub(piv).normalize()); },
    load: (rig) => ({ at: grips(rig, 0.0245)[1].g.clone(), dir: DOWN }) };
}

/** Bent-knee standing calf raise: bilateral on raised block with front rail, knees locked ~38° through full ankle ROM. */
export function bentStandCalf(k) {
  const yb = 0.115, zb = 0.10, zRail = 0.44, yRail = 1.18;
  k.add(rbox(0.62, yb, 0.26, 0.014, 3), 'dark', { p: [0, yb / 2, zb + 0.10] });
  k.add(rbox(0.60, 0.008, 0.22, 0.003, 1), 'rubber', { p: [0, yb + 0.001, zb + 0.10] });
  for (const s of [-1, 1]) {
    k.tube([[s * 0.36, 0.035, zRail - 0.16], [s * 0.36, 0.035, zRail + 0.16]], RAIL);
    k.foot(s * 0.36, zRail - 0.12); k.foot(s * 0.36, zRail + 0.12);
    k.tube([[s * 0.36, 0.05, zRail], [s * 0.36, yRail, zRail]], { r: 0.020, bend: 0 });
    k.grip(0.14, { p: [s * 0.22, yRail, zRail], rad: 0.017 });
  }
  k.tube([[-0.36, yRail, zRail], [0.36, yRail, zRail]], { r: 0.016, bend: 0, mat: 'chrome' });
  k.tube([[-0.36, 0.05, zRail], [0.36, 0.05, zRail]], RAIL);
  return { stretch: 0, joint: 'ankle',
    pose: (p) => {
      const r = lerp(-20, 34, p), b = V(0.12, yb + 0.006, zb), a = rolledAnkle(b, r);
      const h = hipFrom(19, 19, { out: 6, y: a.y - ANK, z: a.z });
      const t = new Torso(h, 6);
      return {
        root: t.root, spine: { f: -2 }, neck: { look: 2 },
        arms: { L: { g: V(0.22, yRail, zRail), a: V(-1, 0, 0), pole: V(0.55, -1, -0.35), rad: 0.017 } },
        legs: { L: rollFoot(b, r, 0, { pole: V(0.08, 0.2, 1) }) },
      };
    },
    load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }) };
}

/** Single-leg lying leg curl: prone on lying leg-curl machine, left leg curling roller 6° -> 118°, right leg straight. */
export function slLyingCurl(k) {
  const H = 0.62, t = new Torso(V(0, H + 0.125, 0.0), 86), kz = -T1;
  k.pad(0.42, 0.62, { p: [0, H - 0.005, 0.36], r: [3, 0, 0], h: 0.07 });
  k.pad(0.42, 0.42, { p: [0, H + 0.012, -0.17], r: [-5, 0, 0], h: 0.07 });
  base(k, -0.46, 0.62, { w: 0.56 });
  for (const z of [-0.12, 0.44]) k.tube([[0, 0.05, z], [0, H - 0.07, z]], { w: 0.08, h: 0.08, bend: 0 });
  k.tube([[0, H - 0.09, -0.36], [0, H - 0.09, 0.6]], { w: 0.06, h: 0.05, bend: 0 });
  const st = k.stack({ p: [0, 0, 1.02], rot: 180, n: 14, k: 4, h: 1.5 });
  k.tube([[0, 0.045, 0.6], [0, 0.045, 0.98]], { w: 0.09, h: 0.06, bend: 0 });
  const g = k.part(), R = 0.37;
  k.roller(0.22, 0.052, { p: [0.10, 0.096, -R], to: g });
  k.tube([[0.28, 0, 0], [0.28, 0, -R * 0.8], [0.28, 0.096, -R], [0.10, 0.096, -R]], { r: 0.02, bend: 0.05, to: g });
  k.add(cyl(0.07, 0.03, 36), 'dark', { p: [0.28, 0, 0], r: [0, 0, 90], to: g });
  k.tube([[0.31, H + 0.07, kz], [0.31, 0.05, kz + 0.04]], { w: 0.055, h: 0.07, bend: 0 });
  k.tube([[0.31, 0.04, kz + 0.04], [0, 0.04, kz + 0.04]], { w: 0.06, h: 0.05, bend: 0 });
  for (const s of [-1, 1]) {
    k.tube([[s * 0.19, H - 0.06, 0.60], [s * 0.24, H - 0.07, 0.66], [s * 0.24, H - 0.13, 0.66]], { r: 0.014, bend: 0.03, mat: 'chrome' });
    k.grip(0.115, { p: [s * 0.24, H - 0.16, 0.66], r: [0, 0, 90], rad: 0.0185 });
  }
  return { stretch: 0, side: 0, joint: 'knee', cam: [0.95, 1, 0.88],
    pose: (p) => {
      const a = lerp(6, 118, p) * D;
      return {
        root: t.root, spine: { f: -4 }, neck: { f: -10 },
        arms: { L: { g: V(0.24, H - 0.16, 0.66), a: Y, pole: V(1, -0.3, -0.2), rad: 0.0185 } },
        legs: {
          L: { u: V(0.02, -0.055, -1).normalize(), f: V(0, Math.sin(a), -Math.cos(a)), pole: V(0, -1, 0), ank: 12 },
          R: { u: V(-0.04, -0.055, -1).normalize(), f: V(-0.02, -0.02, -1).normalize(), pole: V(0, -1, 0), ank: 16 },
        },
      };
    },
    sync: (rig, p) => { const n = rig.joint('knee', 0), a = rig.joint('ankle', 0); g.position.set(0, n.y, n.z); g.rotation.x = Math.atan2(a.y - n.y, -(a.z - n.z)); st.lift(p * 0.36); },
    load: (rig) => { const n = rig.joint('knee', 0), a = rig.joint('ankle', 0), d = a.clone().sub(n).setX(0).normalize(); return { at: n.clone().addScaledVector(d, R), dir: V(0, d.z, -d.y) }; } };
}

/** Dumbbell heel walk: upright carry taking short crisp strides strictly on heels with toes dorsiflexed clear off floor. */
export function heelWalk(k) {
  const bells = [k.dumbbell(0.068, 0.085), k.dumbbell(0.068, 0.085)];
  const leg = (x, q) => {
    const u = (q + 1) / 2, pitch = lerp(-24, -34, u);
    const r = [pitch, 0, 0], heel = V(0.105 * x, 0.002, lerp(-0.18, 0.22, u));
    return { p: ballFromHeel(heel, r), r, toe: 0, pole: V(0.05 * x, 0.15, 1) };
  };
  return { stretch: 0, walk: true, swap: true, joint: 'ankle', free: true,
    pose: (p) => {
      const s = lerp(-1, 1, p);
      const arm = (sx, sw) => ({ u: V(0.20 * sx, -1, -0.02 - sw * 0.04).normalize(), f: V(0.11 * sx, -1, 0.10 - sw * 0.04).normalize(), pole: V(0.25 * sx, 0, -1), a: Z, rad: 0.0155, gird: { el: 2 } });
      return {
        root: { p: V(0, 0.892, 0.02), r: [1.5, s * 4, 0] },
        spine: { f: -2, r: -s * 6 }, neck: { look: 0 },
        arms: { L: arm(1, s), R: arm(-1, -s) },
        legs: { L: leg(1, s), R: leg(-1, -s) },
      };
    },
    sync: (rig) => holdBells(bells, rig),
    load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN, both: true, brace: true }) };
}

/** Weighted hanging knee raise: hanging from pull-up bar with dumbbell pinched between feet, curling knees & pelvis up. */
export function weightedKneeRaise(k) {
  const yb = 2.30, bell = k.dumbbell(0.060, 0.072);
  rack(k, { z: 0, h: yb + 0.03, x: 0.6, depth: 0.75 });
  let hangH = () => 0.6;
  const pose = (p, h = hangH(p)) => {
    const f = lerp(-2, 42, smooth(0.22, 1, p)), a = lerp(8, 124, p) * D, b = lerp(34, 102, smooth(0, 0.65, p)) * D;
    const tc = new Torso(V(0, 0, 0), lerp(0, -12, p));
    const s = tc.at(0, PEL + SHO, 0), z = lerp(-0.01, -0.10, p);
    tc.p.add(V(0, yb - Math.sqrt(Math.max(0.1, h * h - z * z)), z).sub(s));
    const t = curlUp(tc, f);
    return {
      root: t.root, spine: { f }, neck: { look: 4 },
      arms: { L: { g: V(0.24, yb, 0), a: V(-1, 0, 0), pole: V(0.95, -1, 0.18), rad: 0.016, gird: { el: 12, up: 3 } } },
      legs: { L: { u: V(-0.055, -Math.cos(a), Math.sin(a)).normalize(), f: V(-0.035, -Math.cos(a - b), Math.sin(a - b)).normalize(), pole: Z, ank: 12 } },
    };
  };
  hangH = track(k, (v, p) => pose(p, v), (r) => r.gap[0], -0.004, 0.42, 0.86, 6);
  const footCenter = (rig) => {
    const aL = rig.joint('ankle', 0), aR = rig.joint('ankle', 1), tL = rig.joint('toes', 0), tR = rig.joint('toes', 1);
    const c = aL.clone().add(aR).add(tL).add(tR).multiplyScalar(0.25);
    const fw = tL.clone().add(tR).sub(aL).sub(aR).normalize();
    const up = fw.clone().cross(X).normalize();
    return { c, up };
  };
  return { stretch: 0, joint: 'hip', free: true, pose: (p) => pose(p),
    sync: (rig) => { const { c, up } = footCenter(rig); place(bell, c, up, X); },
    load: (rig) => ({ at: footCenter(rig).c, dir: DOWN }) };
}

/** Hanging windshield wiper: high piked hang from pull-up bar sweeping straight legs smoothly side to side. */
export function hangWiper(k) {
  const yb = 2.30;
  rack(k, { z: 0, h: yb + 0.03, x: 0.65, depth: 0.75 });
  let hangH = () => 0.58;
  const pose = (p, h = hangH(p)) => {
    const th = lerp(-54, 54, p), s = Math.sin(th * D), c = Math.cos(th * D);
    const f = 34, tc = new Torso(V(0, 0, 0), -34);
    const sh = tc.at(0, PEL + SHO, 0), z = -0.18;
    tc.p.add(V(0, yb - Math.sqrt(Math.max(0.1, h * h - z * z)), z).sub(sh));
    const t = curlUp(tc, f);
    const dir = V(s * 0.92, c * 0.92, 0.39).normalize();
    const pole = V(-s * 0.35, 0.35, -0.88).normalize();
    return {
      root: { p: t.p, r: [t.r[0], th * 0.28, -th * 0.16] },
      spine: { f, r: -th * 0.28, l: th * 0.16 },
      neck: { look: 8 },
      arms: { L: { g: V(0.26, yb, 0), a: V(-1, 0, 0), pole: V(0.85, -1, 0.25), rad: 0.016, gird: { el: 10, up: 4 } } },
      legs: {
        L: { u: dir, f: dir, pole, ank: 20 },
        R: { u: dir, f: dir, pole, ank: 20 },
      },
    };
  };
  hangH = track(k, (v, p) => pose(p, v), (r) => Math.max(r.gap[0], r.gap[1]), -0.008, 0.34, 0.84, 8);
  return { stretch: 0, joint: 'spine', swap: true, pose: (p) => pose(p),
    load: (rig) => ({ at: rig.joint('knee', 0).add(rig.joint('knee', 1)).multiplyScalar(0.5), dir: DOWN }) };
}

/** Cable neck extension: seated tall facing head-height pulley with head strap, flexing chin down -> extending back. */
export function cableNeckExt(k) {
  const H = 0.46, s = sit({ H, z: -0.02, pitch: 0, w: 0.17, foot: 0.44 });
  seatBench(k, -0.34, 0.24, H, { w: 0.34 });
  const tw = k.tower({ p: [0, 0, 1.26], rot: 180, h: 1.36 });
  const hd = k.part(), ch = [k.cable(0.004), k.cable(0.004)];
  const ring = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 2 * Math.PI, z = Math.sin(a); return [0.0945 * Math.cos(a), 1.712 + 0.010 * z, 0.006 + (z > 0 ? 0.112 : 0.114) * z]; });
  const top = Array.from({ length: 15 }, (_, i) => { const a = i / 14 * Math.PI; return [0.0935 * Math.cos(a), 1.712 + 0.099 * Math.sin(a), 0]; });
  k.tube(ring, { w: 0.007, h: 0.032, bend: 0, closed: true, up: [0, 1, 0], mat: 'rope', to: hd });
  k.tube(top, { w: 0.028, h: 0.006, bend: 0, up: [1, 0, 0], mat: 'rope', to: hd });
  for (const sx of [-1, 1]) k.add(cyl(0.011, 0.011, 14), 'chrome', { p: [sx * 0.101, 1.712, 0.04], r: [0, 0, 90], to: hd });
  let rest = null;
  return { stretch: 0, joint: 'neck',
    pose: (p) => ({ root: s.t.root, spine: { f: -2 }, neck: { f: lerp(28, -26, p) }, arms: { L: 'thigh' }, legs: s.legs }),
    sync: (rig) => {
      hd.position.copy(rig.at('head', V())); hd.quaternion.copy(rig.q[rig.idx.head]);
      const aL = rig.at('head', V(0.104, 1.712, 0.04)), aR = rig.at('head', V(-0.104, 1.712, 0.04));
      const fore = rig.at('head', V(0, 1.712, 0.15)), q = fore.clone().addScaledVector(tw.P.clone().sub(fore).normalize(), 0.14);
      k.span(ch[0], aL, q); k.span(ch[1], aR, q);
      tw.set(q, rest ?? (rest = tw.P.distanceTo(q)));
    },
    load: (rig) => { const c = rig.at('head', V(0, 1.712, -0.114)); return { at: c, dir: tw.P.clone().sub(c).normalize() }; } };
}

/** Banded anterior neck flexion: seated tall facing away from rear post, Flex band across forehead tucking chin down. */
export function bandNeckFlex(k) {
  const H = 0.46, s = sit({ H, z: 0.02, pitch: 0, w: 0.17, foot: 0.44 }), zPost = -1.10;
  seatBench(k, -0.24, 0.34, H, { w: 0.34 });
  upright(k, 0, zPost, 1.85, { s: 0.065 });
  k.tube([[-0.28, 0.035, zPost], [0.28, 0.035, zPost]], RAIL);
  k.tube([[0, 0.035, zPost - 0.18], [0, 0.035, zPost + 0.20]], RAIL);
  for (const x of [-0.24, 0.24]) k.foot(x, zPost);
  k.foot(0, zPost - 0.14); k.foot(0, zPost + 0.16);
  const anchor = V(0, 1.33, zPost + 0.035), bands = [0, 1].map(() => new Flex(k, 0.0065, 'rope', 44, 8));
  return { stretch: 0, joint: 'neck',
    pose: (p) => ({ root: s.t.root, spine: { f: -1 }, neck: { f: lerp(-24, 30, p) }, arms: { L: 'thigh' }, legs: s.legs }),
    sync: (rig) => {
      bands.forEach((b, i) => {
        const dy = (i - 0.5) * 0.016, a = anchor.clone().add(V(0, dy, 0));
        const pt = (x, z) => rig.at('head', V(x, 1.712 + dy, z));
        b.set([a, pt(0.104, -0.02), pt(0.088, 0.072), pt(0, 0.118), pt(-0.088, 0.072), pt(-0.104, -0.02), a.clone()]);
      });
    },
    load: (rig) => { const c = rig.at('head', V(0, 1.712, 0.116)); return { at: c, dir: anchor.clone().sub(c).normalize() }; } };
}

/** Weighted plank: rock-solid static forearm plank on mat with weight plate resting flat across upper-mid back. */
export function weightedPlank(k) {
  mat(k, 0);
  const pl = k.part(); k.plate(0.18, 0.044, 0, pl);
  const elbow = 0.047, toe = onToes(0.10, 0.006, -0.905), za = toe.ankle.z, ya = toe.ankle.y, L = PEL - ANK;
  const make = (sg) => {
    const t = new Torso(V(0, ya + L * Math.sin(sg * D), za + L * Math.cos(sg * D)), 90 - sg);
    return {
      root: t.root, spine: { f: 3 }, neck: { f: -12 },
      arms: { L: { u: V(0.03, -1, -0.03), f: V(-0.16, -0.095, 1), pole: V(0, -1, -0.4), a: V(-0.05, 1, 0.095), empty: true, gird: { pro: 8 } } },
      legs: { L: toe.leg },
    };
  };
  const fixed = make(fit(k, make, (r) => r.joint('elbow', 0).y, elbow, 2, 24));
  return { stretch: 0, joint: 'spine', still: true, free: true,
    pose: () => fixed,
    sync: (rig) => {
      const q = rig.q[rig.idx.thorax];
      place(pl, rig.at('thorax', V(0, 1.335, -0.126)), V(0, 0, 1).applyQuaternion(q), V(0, 1, 0).applyQuaternion(q));
    },
    load: (rig) => ({ at: rig.joint('thoracic'), dir: DOWN, brace: true }) };
}

/** Barbell ab rollout: kneeling on mat gripping loaded barbell (R=0.175) rolling forward into long-lever extension. */
export function barRollout(k) {
  mat(k, -0.42, 0.85);
  const R = 0.175, w = 0.28, bar = k.barbell({ plates: [R, R] }), kn = V(0, 0.062, -0.42);
  let z1 = 1.12;
  const pose = (p, zz) => {
    const a = lerp(18, 74, p), h = V(0, kn.y + T1 * Math.cos(a * D), kn.z + T1 * Math.sin(a * D));
    const t = new Torso(h, lerp(48, 80, p)), f = lerp(18, 2, p), sh = chest(t, f).at(0.17, PEL + SHO, 0);
    const maxDz = Math.sqrt(Math.max(0.01, 0.582 ** 2 - (sh.y - R) ** 2 - (w - 0.17) ** 2));
    const z0 = sh.z + Math.min(0.16, maxDz * 0.85);
    const z = zz ?? Math.min(lerp(z0, z1, p), sh.z + maxDz);
    return {
      root: t.root, spine: { f }, neck: { f: -8 },
      arms: { L: { g: V(w, R, z), a: V(-1, 0, 0), pole: V(0.78, 0.52, -0.42), rad: 0.0142, gird: { pro: 6, up: lerp(0, 12, p) } } },
      legs: { L: { u: V(0.04, -Math.cos(a * D), -Math.sin(a * D)), f: V(0, 0.02, -1), pole: Z, ank: 66 } },
    };
  };
  z1 = straight(k, (v) => pose(1, v), 0.75, 1.45) - 0.008;
  k.rig.solve(pose(0));
  const zStart = midGrip(k.rig, V()).z;
  return { stretch: 1, joint: 'spine', free: true,
    pose: (p) => pose(p),
    sync: (rig) => {
      const c = midGrip(rig, V()), ang = (c.z - zStart) / R;
      holdBar(bar, rig, V(0, Math.cos(ang), Math.sin(ang)));
    },
    load: (rig) => ({ at: rig.joint('lumbar'), dir: DOWN, brace: true }) };
}
