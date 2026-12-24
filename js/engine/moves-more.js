/** More stations and postures: cable press, seal row, pendulum squat, sled, glute-ham raise, neck machine and others. */
import { V, D, X, Y, Z, DOWN, Torso, lerp, mix, rot, clamp, smooth, keys, solve1, stand, sit, hipFrom, holdBar, holdBells, holdHandle, handLoad, midGrip, grips, place, trunk, legTo, onToes, sideRest, straight, BACK, SEAT, SHO, PEL, T1, T2, ANK } from './moves.js';
import { crossover, rack, base, SINK } from './gym.js';
import { hinge } from './moves-pull.js';
import { ballFromAnkle, ballFromHeel, rollFoot, rolledAnkle, landBar, landBase } from './moves-legs.js';
import { cyl, rbox, Flex } from './kit.js';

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
