/**
 * Gym: the machines and stations, assembled from the kit. Each builder places
 * itself around the lifter (a Torso) so pads, seats and pivots line up with
 * the body, and returns the parts that have to move.
 */
import { V, cyl, rbox } from './kit.js';
import { D, lerp, BACK, SEAT } from './moves.js';

const P = (v) => [v.x, v.y, v.z];
const F = { w: 0.07, h: 0.05, bend: 0.05 }, F2 = { w: 0.05, h: 0.05, bend: 0.04 };
/** Pad lying against the body: centre of its face, face normal pitch in degrees (0 = facing up, 90 = facing forward). */
const facePad = (k, w, len, c, pitch, o = {}) => k.pad(w, len, { p: P(c), r: [pitch, 0, 0], ...o });

/** Base frame: two cross feet joined by a spine. */
export function base(k, z0, z1, { w = 0.6, w1 = w, y = 0.035, spine = true, o = {} } = {}) {
  for (const [z, b] of [[z0, w], [z1, w1]]) { k.tube([[-b / 2, y, z], [b / 2, y, z]], { ...F, bend: 0, ...o }); for (const s of [-1, 1]) k.foot(s * (b / 2 - 0.05), z, o); }
  if (spine) k.tube([[0, y + 0.01, z0], [0, y + 0.01, z1]], { ...F, bend: 0, ...o });
}

/** Adjustable or flat bench under a torso. */
export function bench(k, t, { flat = false, w = 0.265, seatTilt = 5, legs = true, low = 0.86, high = 1.76 } = {}) {
  const th = 90 + t.r[0], c = (y) => t.at(0, y, -BACK - SINK), zp = t.p.z;
  if (flat) { low = 0.80; high = 1.87; }
  facePad(k, w, high - low, c((low + high) / 2), th, { h: 0.065 });
  const under = (y, d = 0.085) => t.at(0, y, -BACK - d);
  if (flat && th === 0) {
    const y0 = under(1).y; base(k, c(high).z + 0.13, c(low).z - 0.12, { w: 0.5 });
    for (const y of [high - 0.17, low + 0.16]) k.tube([[0, 0.05, c(y).z], [0, y0, c(y).z]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([P(under(high - 0.06)), P(under(low + 0.06))], { w: 0.05, h: 0.05, bend: 0 });
    return;
  }
  if (th > 12) { // separate seat
    const sy = t.p.y - SEAT; k.pad(0.32, 0.36, { p: [0, sy - SINK, zp + 0.09], r: [-seatTilt, 0, 0], h: 0.065 });
    if (legs) { base(k, Math.min(c(high).z + 0.02, zp - 0.52), zp + 0.27, { w: 0.52, w1: 0.28 }); k.tube([[0, 0.05, zp + 0.06], [0, sy - 0.07, zp + 0.06]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([P(under(low + 0.02, 0.09)), P(under(high - 0.22, 0.09))], { w: 0.05, h: 0.05, bend: 0 }); const m = under(lerp(low, high, 0.52), 0.11); k.tube([P(m), [0, 0.06, Math.min(m.z - 0.02, zp - 0.36)]], { w: 0.045, h: 0.045, bend: 0 }); k.tube([[0, sy - 0.09, zp + 0.14], [0, sy - 0.09, zp - 0.13], P(under(low + 0.1, 0.09))], { w: 0.05, h: 0.05, bend: 0.03 }); k.bolt([0.034, sy - 0.09, zp - 0.13], [0, 0, 90]); }
    return;
  }
  // decline: long pad plus ankle rollers
  const y0 = under(1.7).y; base(k, c(high).z + 0.12, c(low).z + 0.3, { w: 0.52 }); k.tube([[0, 0.05, c(1.62).z], [0, y0 + 0.03, c(1.62).z]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[0, 0.05, c(0.9).z], P(under(0.9))], { w: 0.07, h: 0.07, bend: 0 }); k.tube([P(under(high - 0.05)), P(under(low + 0.02))], { w: 0.05, h: 0.05, bend: 0 });
}
/** Two rollers that hold the ankles or shins. */
export function ankleRollers(k, at, { w = 0.5, r = 0.05, from } = {}) { k.roller(0.19, r, { p: [at.x + 0.13, at.y, at.z] }); k.roller(0.19, r, { p: [at.x - 0.13, at.y, at.z] }); k.tube([[-w / 2, at.y, at.z], [w / 2, at.y, at.z]], { r: 0.012, bend: 0, mat: 'chrome' }); if (from) k.tube([P(from), [0, at.y, at.z]], { ...F2, bend: 0.03 }); }

/** Decline bench: a roller under the knees and one over the ankles of legs that point along u and f. */
export function legHold(k, t, { u, f }) {
  const kn = V(0, t.p.y, t.p.z).addScaledVector(u, 0.442), an = kn.clone().addScaledVector(f, 0.424), inn = f.clone().sub(u).normalize(), fr = f.clone().multiplyScalar(inn.dot(f)).sub(inn).normalize(); kn.setX(0); an.setX(0); const a = kn.addScaledVector(inn, 0.098).setX(0), b = an.addScaledVector(f, -0.055).addScaledVector(fr, 0.066).setX(0), x = 0.135, base1 = t.p.z - 0.2;
  for (const [q, r] of [[a, 0.055], [b, 0.046]]) { for (const s of [-1, 1]) k.roller(0.19, r, { p: [s * x, q.y, q.z] }); k.tube([[-0.24, q.y, q.z], [0.24, q.y, q.z]], { r: 0.012, bend: 0, mat: 'chrome' }); k.tube([[0, 0.05, q.z], [0, q.y, q.z]], { w: 0.05, h: 0.05, bend: 0 }); }
  k.tube([[0, 0.045, base1], [0, 0.045, b.z + 0.06]], { w: 0.07, h: 0.05, bend: 0 }); k.tube([[-0.24, 0.035, b.z + 0.05], [0.24, 0.035, b.z + 0.05]], { w: 0.07, h: 0.05, bend: 0 }); for (const s of [-1, 1]) k.foot(s * 0.2, b.z + 0.05);
}

/** Upright with a row of adjustment holes. */
export function upright(k, x, z, h, { s = 0.07, holes = true, mat = 'frame', y0 = 0 } = {}) {
  k.tube([[x, y0, z], [x, h, z]], { w: s, h: s, bend: 0, mat, up: [0, 0, 1] });
  if (holes) for (let y = y0 + 0.3; y < h - 0.1; y += 0.075) for (const f of [-1, 1]) { k.add(cyl8(), 'rubber', { p: [x, y, z + f * (s / 2 + 0.0003)], r: [90, 0, 0] }); k.add(cyl8(), 'rubber', { p: [x + f * (s / 2 + 0.0003), y, z], r: [0, 0, 90] }); }
}
const cyl8 = () => cyl(0.0105, 0.001, 10);
/** J-hook at the front of an upright. */
/** How far a body sinks into upholstery. */
export const SINK = 0.012;
export function jhook(k, x, y, z, f = 1) { k.add(rbox(0.05, 0.1, 0.012, 0.004, 1), 'dark', { p: [x, y - 0.045, z + f * 0.005] }); k.add(rbox(0.05, 0.014, 0.075, 0.004, 1), 'dark', { p: [x, y - 0.024, z + f * 0.04] }); k.add(rbox(0.05, 0.045, 0.012, 0.004, 1), 'dark', { p: [x, y - 0.006, z + f * 0.074] }); k.add(rbox(0.046, 0.006, 0.055, 0.002, 1), 'pad', { p: [x, y - 0.0155, z + f * 0.04] }); }

/** Half rack behind the lifter: uprights, crossmembers, hooks and optional safeties. */
export function rack(k, { z = -0.35, x = 0.6, h = 2.25, hook, safe, bar = true, depth = 0.62, f = 1 } = {}) {
  for (const s of [-1, 1]) { upright(k, s * x, z, h); upright(k, s * x, z - f * depth, h, { holes: false }); k.tube([[s * x, 0.035, z - f * (depth + 0.05)], [s * x, 0.035, z + f * 0.5]], { ...F, bend: 0 }); k.foot(s * x, z + f * 0.44); k.foot(s * x, z - f * depth); k.tube([[s * x, h - 0.04, z], [s * x, h - 0.04, z - f * depth]], { ...F2, bend: 0 });
    if (hook) jhook(k, s * x, hook, z + f * 0.035, f); if (safe) { k.tube([[s * x, safe, z + f * 0.03], [s * x, safe, z + f * 0.5]], { w: 0.05, h: 0.06, bend: 0, mat: 'dark' }); k.add(rbox(0.05, 0.05, 0.012, 0.004, 1), 'dark', { p: [s * x, safe + 0.045, z + f * 0.5] }); } }
  k.tube([[-x, h - 0.04, z - f * depth], [x, h - 0.04, z - f * depth]], { ...F, bend: 0 }); k.tube([[-x, 0.12, z - f * depth], [x, 0.12, z - f * depth]], { ...F, bend: 0 });
  if (bar) k.tube([[-x, h - 0.03, z], [x, h - 0.03, z]], { r: 0.016, bend: 0, mat: 'chrome' }); else k.tube([[-x, h - 0.04, z], [x, h - 0.04, z]], { ...F, bend: 0 });
}
/** Bench-press station: short uprights beside the head. */
export function pressStation(k, z, y, x = 0.6, cross = 0.3) { for (const s of [-1, 1]) { upright(k, s * x, z, y + 0.22); jhook(k, s * x, y, z + 0.035); k.tube([[s * x, 0.035, z - 0.34], [s * x, 0.035, z + 0.42]], { ...F, bend: 0 }); k.foot(s * x, z + 0.36); k.foot(s * x, z - 0.3); k.tube([[s * x, 0.05, z - 0.3], [s * x, 0.5, z - 0.03]], { ...F2, bend: 0 }); } k.tube([[-x, cross, z - (cross < 0.2 ? 0.34 : 0.02)], [x, cross, z - (cross < 0.2 ? 0.34 : 0.02)]], { ...F, bend: 0 }); }

/** Smith machine: guided bar on two rails. Returns the bar group. */
export function smith(k, { z = 0, h = 2.2, tilt = 0, plates = [0.19, 0.19], x = 0.66, rear = 0.62 } = {}) {
  const tz = (y) => z + Math.tan(tilt * D) * (y - 1);
  for (const s of [-1, 1]) { k.tube([[s * x, 0.05, tz(0.05)], [s * x, h - 0.05, tz(h - 0.05)]], { r: 0.017, bend: 0, mat: 'chrome' }); k.tube([[s * (x + 0.005), 0, z - 0.17], [s * (x + 0.005), h, z - 0.17]], { w: 0.07, h: 0.09, bend: 0, up: [0, 0, 1] }); k.tube([[s * x, 0.035, z - rear], [s * x, 0.035, z + 0.62]], { ...F, bend: 0 }); k.foot(s * x, z + 0.56); k.foot(s * x, z + 0.06 - rear); k.tube([[s * x, h - 0.03, z - 0.2], [s * x, h - 0.03, z + 0.08]], { ...F, bend: 0 }); k.tube([[s * x, 0.05, z - 0.58], [s * x, 0.95, z - 0.19]], { ...F2, bend: 0 }); for (let y = 0.35; y < h - 0.25; y += 0.15) k.tube([[s * (x - 0.036), y, z - 0.17], [s * (x - 0.066), y, z - 0.17]], { r: 0.009, bend: 0, mat: 'chrome' }); }
  k.tube([[-x, h - 0.03, z - 0.17], [x, h - 0.03, z - 0.17]], { ...F, bend: 0 }); k.tube([[-x, 0.09, z + 0.06 - rear], [x, 0.09, z + 0.06 - rear]], { ...F, bend: 0 });
  const b = k.barbell({ plates, len: 1.98 }); for (const s of [-1, 1]) { k.add(cyl(0.03, 0.11, 24), 'dark', { p: [s * x, 0, 0], to: b }); k.add(rbox(0.026, 0.05, 0.07, 0.006, 2), 'dark', { p: [s * (x - 0.05), 0, -0.05], to: b }); k.tube([[s * (x - 0.05), 0.012, -0.07], [s * (x - 0.05), 0.03, -0.13]], { r: 0.007, bend: 0, mat: 'chrome', to: b }); }
  return b;
}

/** Selector machine body: seat, back pad, post, stack behind. */
export function seatStation(k, t, { back = [0.98, 1.62], bw = 0.27, sw = 0.34, sl = 0.35, stackAt = [0, 0, -0.62], stackRot = 0, n = 15, k: kk = 7, h = 1.62, head = false, seatFwd = 0.1 } = {}) {
  const zp = t.p.z, sy = t.p.y - SEAT, th = 90 + t.r[0];
  k.pad(sw, sl, { p: [0, sy - SINK - 0.006, zp + seatFwd - 0.01], r: [4, 0, 0], h: 0.07 });
  if (back) { facePad(k, bw, back[1] - back[0], t.at(0, (back[0] + back[1]) / 2, -BACK - SINK), th, { h: 0.065 }); if (head) facePad(k, 0.2, 0.15, t.at(0, 1.70, -BACK - 0.006), th, { h: 0.05 }); k.tube([[0, sy - 0.08, zp - 0.05], P(t.at(0, back[0] + 0.02, -BACK - 0.11)), P(t.at(0, back[1] - 0.05, -BACK - 0.11))], { w: 0.07, h: 0.05, bend: 0.06 }); }
  k.tube([[0, 0.05, zp + 0.08], [0, sy - 0.07, zp + 0.08]], { w: 0.09, h: 0.09, bend: 0 }); k.tube([[0, 0.14, zp + 0.08], [0, sy - 0.15, zp + 0.08]], { w: 0.075, h: 0.075, bend: 0, mat: 'chrome' }); k.add(cyl(0.012, 0.05, 12), 'pin', { p: [0.06, sy - 0.17, zp + 0.08], r: [0, 0, 90] });
  const st = stackAt ? k.stack({ p: [stackAt[0], 0, zp + stackAt[2]], rot: stackRot, n, k: kk, h }) : null;
  k.tube([[0, 0.04, zp + (stackAt ? stackAt[2] + 0.06 : -0.5)], [0, 0.04, zp + 0.24]], { w: 0.09, h: 0.06, bend: 0 }); k.tube([[-0.2, 0.035, zp + 0.19], [0.2, 0.035, zp + 0.19]], { ...F, bend: 0 }); for (const s of [-1, 1]) k.foot(s * 0.16, zp + 0.19);
  return { st };
}

/** Cable tower with an overhead boom: pulldowns, pushdowns, kneeling crunches. The lifter faces the stack. */
export function boomTower(k, { z = 0.95, boom = 0.12, y = 2.16, n = 16, kk = 7, seat = null } = {}) {
  const st = k.stack({ p: [0, 0, z], rot: 180, n, k: kk, h: y + 0.02 }); k.tube([[0, y + 0.02, z + 0.05], [0, y + 0.02, boom - 0.05]], { w: 0.07, h: 0.09, bend: 0 }); k.tube([[-0.3, 0.035, z + 0.12], [0.3, 0.035, z + 0.12]], { w: 0.07, h: 0.05, bend: 0 }); for (const s of [-1, 1]) k.foot(s * 0.27, z + 0.12);
  k.pulley([0, y - 0.075, boom], { rad: 0.05 }); for (const s of [-1, 1]) k.add(rbox(0.006, 0.12, 0.06, 0.002, 1), 'dark', { p: [s * 0.018, y - 0.05, boom] }); k.pulley([0, y - 0.075, z - 0.09], { rad: 0.05 }); const run = k.cable(); k.span(run, V(0, y - 0.026, boom), V(0, y - 0.026, z - 0.09));
  if (seat) { const t = seat, sy = t.p.y - SEAT, zp = t.p.z; k.pad(0.34, 0.33, { p: [0, sy - SINK - 0.006, zp + 0.03], r: [4, 0, 0], h: 0.07 }); k.tube([[0, 0.05, zp + 0.06], [0, sy - 0.07, zp + 0.06]], { w: 0.08, h: 0.08, bend: 0 }); k.tube([[0, 0.04, zp - 0.2], [0, 0.04, z]], { w: 0.09, h: 0.06, bend: 0 }); k.tube([[-0.26, 0.035, zp - 0.2], [0.26, 0.035, zp - 0.2]], { w: 0.07, h: 0.05, bend: 0 }); for (const s of [-1, 1]) k.foot(s * 0.23, zp - 0.2);
    const ry = sy + SEAT + 0.164, rz = zp + 0.285; k.roller(0.2, 0.058, { p: [0.14, ry, rz] }); k.roller(0.2, 0.058, { p: [-0.14, ry, rz] }); k.tube([[-0.25, ry, rz], [0.25, ry, rz]], { r: 0.014, bend: 0, mat: 'chrome' }); k.tube([[0, ry, rz], [0, ry + 0.02, rz + 0.12], [0, 0.05, rz + 0.13]], { w: 0.055, h: 0.055, bend: 0.05 }); }
  const P0 = V(0, y - 0.12, boom), cab = k.cable(); let L0 = null;
  return { P: P0, st, set: (end) => { k.span(cab, P0, end); const l = P0.distanceTo(end); if (L0 === null) L0 = l; st.lift(l - L0); }, zero: (l) => { L0 = l; } };
}
/** Assisted pull-up and dip tower: a kneeling pad on guide rods, pushed up by the stack in front. `yb` = pull-up handles, `dip` = [half width, height, depth] of the dip handles. */
export function assistTower(k, { yb = 2.22, w = 0.24, neutral = true, dip = [0.30, 1.12, 0.10] } = {}) {
  const st = k.stack({ p: [0, 0, 0.72], rot: 180, n: 15, k: 8, h: 1.75 }), pad = k.part(), [dx, dy, dz] = dip;
  for (const s of [-1, 1]) {
    k.tube([[s * 0.42, 0.03, 0.62], [s * 0.42, yb + 0.09, 0.62], [s * 0.42, yb + 0.09, 0.1], [s * (w - 0.075), yb, 0], [s * (w + 0.09), yb, 0]].slice(0, neutral ? 3 : 5), { r: 0.027, bend: 0.12 }); if (neutral) k.tube([[s * 0.42, yb + 0.09, 0.1], [s * w, yb, 0.09], [s * w, yb, -0.1]], { r: 0.018, bend: 0.03 });
    k.tube([[s * 0.42, 0.035, 0.75], [s * 0.42, 0.035, -0.5]], { w: 0.07, h: 0.05, bend: 0 }); k.foot(s * 0.42, -0.45); k.foot(s * 0.42, 0.7);
    k.tube([[s * 0.42, dy, 0.62], [s * dx, dy, 0.34], [s * dx, dy, dz - 0.08]], { r: 0.022, bend: 0.1 }); k.grip(0.15, { p: [s * dx, dy, dz], r: [0, 90, 0], rad: 0.0245 });
    k.tube([[s * 0.1, 0.1, 0.6], [s * 0.1, 1.5, 0.6]], { r: 0.016, bend: 0, mat: 'chrome' }); k.tube([[s * 0.1, -0.08, 0.1], [s * 0.1, -0.08, 0.6]], { w: 0.04, h: 0.05, bend: 0, to: pad });
  }
  for (const y of [0.1, yb - 0.25]) k.tube([[-0.42, y, 0.62], [0.42, y, 0.62]], { w: 0.06, h: 0.06, bend: 0 });
  k.pad(0.36, 0.42, { p: [0, 0, -0.02], h: 0.06, to: pad }); k.tube([[-0.14, -0.08, 0.56], [0.14, -0.08, 0.56]], { w: 0.06, h: 0.08, bend: 0, mat: 'dark', to: pad });
  return { st, follow: (rig, up) => { const n = rig.joint('knee'); pad.position.set(0, n.y - 0.055, n.z - 0.10); st.lift(up); } };
}
/** Low or mid row station: long seat, foot plates, pulley in front. */
export function rowStation(k, t, { y = 0.62, z = 1.18, plateZ = 0.80, plateY = 0.30, tilt = 62 } = {}) {
  const sy = t.p.y - SEAT; k.pad(0.32, 0.92, { p: [0, sy - SINK, t.p.z - 0.02], h: 0.07 }); k.tube([[0, 0.04, -0.52], [0, 0.04, z + 0.12]], { w: 0.09, h: 0.06, bend: 0 }); for (const q of [-0.36, 0.28]) k.tube([[0, 0.05, q], [0, sy - 0.07, q]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[-0.28, 0.035, -0.52], [0.28, 0.035, -0.52]], { w: 0.07, h: 0.05, bend: 0 }); for (const s of [-1, 1]) k.foot(s * 0.25, -0.52);
  for (const s of [-1, 1]) { k.add(rbox(0.15, 0.32, 0.012, 0.005, 2), 'dark', { p: [s * 0.16, plateY + 0.02, plateZ + 0.03], r: [90 - tilt, 0, 0] }); for (let i = -2; i < 3; i++) k.add(rbox(0.13, 0.006, 0.006, 0.002, 1), 'rubber', { p: [s * 0.16, plateY + 0.02 + i * 0.052 * Math.cos((90 - tilt) * D), plateZ + 0.022 + i * 0.052 * Math.sin((90 - tilt) * D)], r: [90 - tilt, 0, 0] }); } k.tube([[-0.24, plateY - 0.02, plateZ + 0.07], [0.24, plateY - 0.02, plateZ + 0.07]], { w: 0.05, h: 0.05, bend: 0 }); k.tube([[0, 0.05, plateZ + 0.12], [0, plateY - 0.02, plateZ + 0.07]], { w: 0.06, h: 0.06, bend: 0 });
  const st = k.stack({ p: [0, 0, z + 0.2], rot: 180, n: 15, k: 6, h: 1.7 }); k.pulley([0, y, z], { rad: 0.05 }); for (const s of [-1, 1]) k.tube([[s * 0.02, y, z], [s * 0.02, y, z + 0.13]], { w: 0.008, h: 0.05, bend: 0, mat: 'dark' });
  const P0 = V(0, y, z - 0.05), cab = k.cable(); let L0 = null; return { P: P0, st, set: (e) => { k.span(cab, P0, e); const l = P0.distanceTo(e); if (L0 === null) L0 = l; st.lift(l - L0); } };
}

/** Two cable towers left and right of the lifter, joined at the top. `h` = pulley height. */
export function crossover(k, { h = 1.2, z = -0.12, x = 1.18, y2 = 2.18, link = true } = {}) {
  const R = k.tower({ p: [-x, 0, z], rot: 90, h, H: y2 }), L = k.tower({ p: [x, 0, z], rot: -90, h, H: y2 });
  if (link) { k.tube([[-x, y2 + 0.02, z], [x, y2 + 0.02, z]], { w: 0.08, h: 0.06, bend: 0 }); }
  return { L, R };
}
/** Steep or flat support pad on a post, for preacher and prone work. */
export function preacher(k, { y = 1.0, z = 0.2, tilt = 48, w = 0.56, len = 0.36, seat = true, seatY = 0.45, seatZ = -0.18 } = {}) {
  const c = V(0, y, z), m = V(0, -Math.sin(tilt * D), Math.cos(tilt * D)), ctr = c.clone().addScaledVector(m, len / 2);
  k.pad(w, len, { p: [ctr.x, ctr.y, ctr.z], r: [tilt, 0, 0], h: 0.06 }); k.tube([[0, 0.05, z + 0.12], [0, ctr.y - 0.12, z + 0.12], [0, ctr.y - 0.07, ctr.z - 0.02]], { w: 0.07, h: 0.07, bend: 0.05 });
  if (seat) { k.pad(0.34, 0.32, { p: [0, seatY, seatZ], h: 0.065 }); k.tube([[0, 0.05, seatZ], [0, seatY - 0.07, seatZ]], { w: 0.07, h: 0.07, bend: 0 }); }
  k.tube([[0, 0.04, seatZ - 0.16], [0, 0.04, z + 0.3]], { w: 0.08, h: 0.05, bend: 0 }); for (const q of [seatZ - 0.16, z + 0.3]) { k.tube([[-0.26, 0.035, q], [0.26, 0.035, q]], { w: 0.07, h: 0.05, bend: 0 }); for (const s of [-1, 1]) k.foot(s * 0.22, q); }
}
