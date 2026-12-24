/** Squats, hinges, lunges, leg machines, hips and calves. */
import { Quaternion, TorusGeometry } from 'three';
import { V, D, X, Y, Z, DOWN, Torso, lerp, mix, rot, clamp, smooth, keys, sit, hipFrom, leanFor, solve1, holdBar, holdBells, handLoad, midGrip, grips, place, hang, trunk, bridge, straight, within, knot, clearLegs, hugPlate, BACK, SEAT, SHO, PEL, ANK, T1, T2 } from './moves.js';
import { rack, smith, seatStation, base, SINK } from './gym.js';
import { chest } from './moves-core.js';
import { cyl, rbox, Rope } from './kit.js';

const LEG = T1 + T2, BALL = V(0.1177, 0, 0.1071), JA = V(0.0762, 0.0693, 0.0043), HEEL = V(0.072, 0, -0.056), TOES = V(0.1177, 0.0206, 0.1071);
const footQ = (v, r) => { const q = v.clone(); if (r[2]) q.applyAxisAngle(Z, -r[2] * D); if (r[0]) q.applyAxisAngle(X, r[0] * D); if (r[1]) q.applyAxisAngle(Y, r[1] * D); return q; };
/** Ball of the foot when the ankle, or the heel, is at a given place. */
export const ballFromAnkle = (a, r) => a.clone().add(footQ(BALL.clone().sub(JA), r));
export const ankleFromBall = (b, r) => b.clone().add(footQ(JA.clone().sub(BALL), r));
export const ballFromHeel = (h, r) => h.clone().add(footQ(BALL.clone().sub(HEEL), r));

/** Foot on its ball with the heel up (+) or down (-); the toes stay flat. */
export const rollFoot = (b, pitch, yaw = 0, more = {}) => ({ p: b, r: [pitch, yaw, 0], ...(pitch <= 4 ? { toe: pitch } : {}), ...more });
/** Where the ankle ends up for such a foot. */
export const rolledAnkle = (b, pitch, yaw = 0) => (pitch > 4 ? b.clone().add(footQ(JA.clone().sub(TOES), [pitch, yaw, 0])).add(V(0, TOES.y, 0)) : ankleFromBall(b, [pitch, yaw, 0]));

/** How much lower the hips sit when the feet stand wide. */
const wide = (w) => LEG - Math.sqrt(LEG * LEG - Math.max(0, w - 0.133) ** 2);

const ARMS_SIDE = { L: { u: V(0.20, -1, 0), f: V(0.09, -1, 0.12), pole: V(0, 0, -1), a: Z } };
const strap = (k) => { const g = k.part(); k.add(cyl(0.044, 0.05, 24), 'pad', { to: g }); return g; };
/** Cable to an ankle cuff on the left leg; the clip sits on the side of the cuff that faces the pulley. */
function ankleCable(k, P, rotY) { const tw = k.tower({ p: P.clone().add(V(0, 0, 0)).toArray().map((v, i) => (i === 1 ? 0 : v)), rot: rotY, h: P.y }), cuff = strap(k), e = V(); let rest = null; return { tw, at: e, sync: (rig) => { const a = rig.joint('ankle', 0), n = rig.joint('knee', 0), d = n.clone().sub(a).normalize(); e.copy(a).addScaledVector(d, 0.05); place(cuff, e, V(1, 0, 0).addScaledVector(d, -d.x), d); const o = tw.P.clone().sub(e); o.addScaledVector(d, -o.dot(d)).setLength(0.05); e.add(o); tw.set(e, rest ?? (rest = tw.P.distanceTo(e))); }, load: () => ({ at: e.clone(), dir: tw.P.clone().sub(e).normalize() }) }; }
/** Free hand on a post. */
const HOLD = (x, y, z) => ({ g: V(x, y, z), a: V(0, 1, 0), pole: V(x > 0 ? 0.6 : -0.6, -0.6, -1), rad: 0.02 });

/** Squat patterns with the load kept over the middle of the foot. */
export function squat(k, { load = 'high', one = false, shank = 35, thigh = 103, w = 0.20, out = 26, toe = 2, heel = 0, plates = [0.2, 0.2], box = false } = {}) {
  const zm = 0.05, fr = load === 'front', low = load === 'low', zer = load === 'zercher', gob = load === 'goblet', sumo = load === 'sumo', sm = load === 'smith', dbs = load === 'db', own = load === 'none', lm = load === 'landmine', belt = load === 'belt';
  const spot = fr ? [0.542, 0.108] : low ? [0.533, -0.112] : zer ? [0.27, 0.17] : gob ? [0.34, 0.08] : lm ? [0.42, 0.10] : sumo || belt ? [0.26, 0.02] : dbs ? [0.3, 0] : own ? [0.36, 0.08] : [0.566, -0.098], fwd = sm ? 0.13 : 0;
  const bar = gob || sumo || dbs || own || lm || belt ? null : sm ? smith(k, { z: zm - 0.01, plates }) : k.barbell({ plates }), kb = gob ? k.kettlebell() : null, db = sumo ? k.dumbbell(0.085, 0.12) : null, bells = dbs ? [k.dumbbell(0.075, 0.09), k.dumbbell(0.075, 0.09)] : null;
  if (bar && !sm) rack(k, { z: -0.56, x: 0.6, hook: fr ? 1.34 : zer ? 1.06 : 1.40, h: 2.2, safe: 0.62, depth: 0.6 });
  if (heel) { const a = Math.asin(clamp(heel / 0.165)), s = 0.105, y = 0.004 + s * Math.sin(a) - 0.011, z = 0.107 - s * Math.cos(a); k.add(rbox(0.62, 0.018, 0.20, 0.005, 2), 'rubber', { p: [0, y, z], r: [a / D, 0, 0] }); for (const q of [-0.27, 0, 0.27]) k.add(rbox(0.035, heel * 0.72, 0.045, 0.004, 1), 'dark', { p: [q, heel * 0.36, z - 0.058] }); }   // slant board
  if (sumo || belt) for (const s of [-1, 1]) k.add(rbox(0.3, 0.11, 0.42, 0.012, 3), 'dark', { p: [s * w, 0.055, 0.045] });
  const yF = sumo || belt ? 0.11 : 0, r = [heel ? Math.asin(clamp(heel / 0.165)) / D : 0, toe, 0], AH = heel ? ankleFromBall(V(w, 0.004, 0.107), r) : null;
  const at = (p) => { const h = hipFrom(lerp(lm ? 9 : 2, shank, p) - fwd * 40 * p, lerp(lm ? -9 : 3, thigh, p), { out: lerp(6, out, p), y: yF + (AH ? AH.y - ANK : 0), z: 0.004 + fwd + (AH ? AH.z - 0.0043 : 0) }), f = lm ? lerp(10, 26, p) : zer ? leanFor(h.z, spot[0], spot[1], zm + 0.085 * (1 - p)) : sm ? solve1((a) => h.z + spot[0] * Math.sin(a * D) + spot[1] * Math.cos(a * D) - (zm - 0.01), -20, 88) : leanFor(h.z, spot[0], spot[1], zm); if (sumo) h.z += 0.03 * p; if (one) h.x = w - 0.085; h.y -= wide(w) * (1 - p); return new Torso(h, sumo || belt ? lerp(2, 20, p) : f); };
  const free1 = (p) => { const a = lerp(9, 87, smooth(0, 0.78, p)) * D; return { u: V(-0.05, -Math.cos(a), Math.sin(a)), f: V(0, -Math.cos(a), Math.sin(a)), pole: V(0, Math.sin(a), Math.cos(a)), ank: 6 }; }; // the free leg of a pistol squat
  if (box) { const e = at(1).p, y = e.y - SEAT, d = 0.42; k.add(rbox(0.5, y - 0.03, d, 0.012, 3), 'dark', { p: [0, (y - 0.03) / 2, e.z - 0.09] }); k.add(rbox(0.51, 0.045, d + 0.01, 0.018, 3), 'pad', { p: [0, y - 0.0225 - SINK, e.z - 0.09] }); }
  // landmine: the sleeve end of a bar that is hinged on the floor in front
  const piv = V(0, 0.06, 1.72), LB = 1.86, RB = LB - 0.045, swivel = lm ? k.part() : null, tip = (T) => { const c = T.at('thorax', 0, 1.36, 0.240); return c.setZ(piv.z - Math.sqrt(RB * RB - (c.y - piv.y) ** 2)); };
  if (lm) { const c = trunk(k, { root: at(1).root, spine: { f: -7 } }).at('thorax', 0, 1.36, 0.240); piv.z = c.z + Math.sqrt(RB * RB - (c.y - piv.y) ** 2); landBar(k, swivel, LB); landBase(k, piv); }   // in the bottom position the end of the bar just reaches the chest
  const tw = belt ? k.part() : null, chain = belt ? k.cable(0.0045) : null, rail = belt ? V(0.20, 1.24, 0.50) : null, st = belt ? k.stack({ p: [0, 0, 0.98], n: 16, k: 9, h: 1.5 }) : null, floorP = V(0, 0.125, 0.05); if (belt) { const z0 = 0.70; k.tube([[-0.46, 0.05, z0], [-0.46, 1.16, z0], [-0.46, 1.24, 0.50], [0.46, 1.24, 0.50], [0.46, 1.16, z0], [0.46, 0.05, z0]], { r: 0.02, bend: 0.06 }); for (const s of [-1, 1]) { k.tube([[s * 0.46, 0.035, 1.04], [s * 0.46, 0.035, -0.45]], { w: 0.07, h: 0.05, bend: 0 }); k.foot(s * 0.46, 1.0); k.foot(s * 0.46, -0.41); } k.tube([[-0.46, 0.05, 0.045], [0.46, 0.05, 0.045]], { w: 0.09, h: 0.06, bend: 0 }); k.tube([[-0.46, 0.05, 0.98], [0.46, 0.05, 0.98]], { w: 0.09, h: 0.06, bend: 0 }); k.tube([[0, 0.05, 0.05], [0, 0.05, 0.96]], { w: 0.09, h: 0.06, bend: 0 }); k.add(cyl(0.045, 0.022, 32), 'pin', { p: [0, 0.085, 0.05], r: [0, 0, 90] }); for (const s of [-1, 1]) k.add(rbox(0.008, 0.10, 0.06, 0.003, 1), 'dark', { p: [s * 0.017, 0.09, 0.05] }); const bl = k.part(); tw.userData.belt = bl; k.add(new TorusGeometry(0.155, 0.02, 10, 44), 'pad', { r: [90, 0, 0], s: [1.08, 0.78, 2.2], to: bl }); }
  const strap = belt ? [k.cable(0.006), k.cable(0.006)] : null;
  return { stretch: 1, free: !sm && !belt, side: one ? 0 : undefined,
    pose: (p) => { const t = at(p), pose = { root: t.root, spine: { f: lerp(-3, sumo ? -4 : -7, p) }, neck: { look: lerp(0, 4, p) } }, T = trunk(k, pose), B = T.at('thorax', 0, low ? 1.462 : fr ? 1.473 : 1.496, fr ? 0.109 : low ? -0.114 : -0.106); let L, R;
      if (fr) L = { g: V(0.232, B.y - 0.002, B.z + 0.006), a: V(-1, 0, 0), pole: t.dir(0.10, 0.2, 1), ext: 44, curl: 0.8, gird: { pro: 14, el: 12 } };
      else if (zer) L = { u: T.dir('thorax', -0.04, -0.86, 0.52), f: T.dir('thorax', -0.18, 0.80, 0.56), pole: t.dir(0, -1, -0.4), a: T.dir('thorax', -0.2, 0.5, -0.7), empty: true, gird: { pro: 8 } };
      else if (gob) { const c = T.at('thorax', 0.064, 1.335, 0.232); L = { g: c, a: T.dir('thorax', -0.16, 1, 0.02), pole: V(0.45, -1, -0.15), rad: 0.0165 }; }
      else if (sumo) { const s = T.at('thorax', 0.17, PEL + SHO, 0), z = Math.max(s.z + 0.01, t.p.z + lerp(0.205, 0.25, p)), y = s.y - Math.sqrt(0.585 ** 2 - 0.0072 - (z - s.z) ** 2); L = { g: V(0.085, y, z), flat: [DOWN, V(-1, 0, 0)], plate: 0.075, wrap: true, pole: V(0.9, 0.1, -0.5), gird: { el: -2 } }; }
      else if (dbs) L = hang(t.at(0.17, PEL + SHO, 0), lerp(0.325, 0.43, smooth(0, 0.8, p)), t.at(0, PEL + SHO, 0).z + 0.005);
      else if (lm) { const c = tip(T); L = { g: c.add(V(0.036, -0.012, 0)), flat: [V(-0.10, 0.52, 0.85), V(-1, 0.25, 0)], rad: 0, curl: 0.55, pole: V(0.6, -1, -0.1) }; }
      else if (belt) L = { g: V(rail.x, rail.y, rail.z), a: V(-1, 0, 0), pole: V(0.5, -1, -0.3), rad: 0.02 };
      else if (own) { const q = smooth(0, 0.65, p), d = V(lerp(0.30, -0.05, q), lerp(-1, 0.05, q), lerp(0.06, 1, q)); L = { u: d, f: d.clone().setX(lerp(0.06, -0.10, q)), pole: V(0.6, -0.7, -0.4), pron: 90, curl: 0.1, thumb: 0.12 }; }
      else L = { g: V(sm ? 0.40 : low ? 0.42 : 0.37, B.y - 0.002, B.z), a: V(-1, 0, 0), pole: t.dir(0.1, -1, low ? -0.6 : -0.32), ext: 18, gird: { pro: -12 } };
      return { ...pose, arms: R ? { L, R } : { L }, legs: { L: { p: V(w, yF + (heel ? 0.004 : 0), 0.107 + fwd), r }, ...(one ? { R: free1(p) } : {}) } }; },
    sync: (rig) => { if (kb) { const c = midGrip(rig, V()), g = grips(rig)[0]; place(kb, c.addScaledVector(g.a, 0.032), X, g.a); } else if (db) { const c = rig.at('hand_L', rig.knuck).add(rig.at('hand_R', rig.knuck.clone().setX(-rig.knuck.x))).multiplyScalar(0.5); place(db, c.setY(c.y - 0.1455), Y, X); } else if (bells) holdBells(bells, rig); else if (zer) { const e = rig.joint('elbow', 0), u = rig.joint('shoulder', 0).sub(e).normalize(), f = rig.joint('wrist', 0).sub(e).normalize(); e.addScaledVector(u.add(f).normalize(), 0.062).setX(0); place(bar, e, X, Y); } else if (lm) { const c = grips(rig, 0), m = c[0].g.clone().add(c[1].g).multiplyScalar(0.5); swivel.position.copy(piv); swivel.quaternion.setFromUnitVectors(V(0, 0, -1), m.sub(piv).normalize()); } else if (belt) { const b = rig.at('pelvis', V(0, 0.965, 0.0)), q = rig.q[rig.idx.pelvis]; tw.userData.belt.position.copy(b); tw.userData.belt.quaternion.copy(q); const c = rig.at('pelvis', V(0, 0.935, 0.135)), v = c.clone().sub(floorP).normalize(), m = c.clone().addScaledVector(v, -0.10); k.span(chain, m, floorP); for (const [i, s] of [[0, -1], [1, 1]]) k.span(strap[i], rig.at('pelvis', V(s * 0.10, 0.955, 0.105)), m); st.lift((c.y - floorP.y - 0.18) * 0.5); } else if (bar) holdBar(bar, rig); },
    load: (rig) => { if (own) return { at: rig.joint('thoracic'), dir: DOWN }; if (belt) return { at: rig.at('pelvis', V(0, 0.95, 0.10)), dir: DOWN }; if (zer) return { at: rig.joint('elbow', 0).setX(0), dir: DOWN }; const c = midGrip(rig, V()); if (dbs) return { at: grips(rig)[0].g.clone(), dir: DOWN, both: true }; return { at: c, dir: DOWN }; } };
}

/** Sled machines: 45° hack squat. */
export function hackSquat(k, { travel = 0.42, foot = 0.10 } = {}) {
  const A = 42, t0 = new Torso(V(0, 1.10, -0.18), -A), dn = t0.t.clone().negate(), n = t0.n, F = t0.p.clone().addScaledVector(dn, 0.855).addScaledVector(n, foot), fr = [-26, 2, 0], ankleT = F.clone(); // ankle target on the plate
  const ball = ballFromAnkle(V(0.17, ankleT.y, ankleT.z), fr), pn = V(0, Math.cos(26 * D), -Math.sin(26 * D)), plateC = V(0, ball.y, ball.z).addScaledVector(V(0, -Math.sin(26 * D), -Math.cos(26 * D)), -0.02);
  k.add(rbox(0.68, 0.024, 0.52, 0.006, 2), 'dark', { p: plateC.clone().addScaledVector(pn, -0.013).toArray(), r: [-26, 0, 0] }); for (let i = -5; i <= 5; i++) k.add(rbox(0.64, 0.005, 0.008, 0.001, 1), 'rubber', { p: plateC.clone().addScaledVector(V(0, Math.sin(26 * D), Math.cos(26 * D)), i * 0.045).toArray(), r: [-26, 0, 0] });
  const back = (y, d) => t0.at(0, y, -BACK - d), up = back(1.98, 0.16), lo = back(-0.14, 0.16).addScaledVector(dn, 0.10); for (const s of [-1, 1]) { k.tube([[s * 0.2, up.y, up.z], [s * 0.2, lo.y, lo.z]], { r: 0.024, bend: 0, mat: 'chrome' }); k.tube([[s * 0.34, 0.035, up.z - 0.02], [s * 0.34, 0.035, lo.z + 0.16]], { w: 0.07, h: 0.05, bend: 0 }); k.tube([[s * 0.2, up.y, up.z], [s * 0.34, 0.05, up.z + 0.02]], { w: 0.06, h: 0.06, bend: 0 }); k.tube([[s * 0.2, lo.y, lo.z], [s * 0.34, 0.05, lo.z + 0.04]], { w: 0.06, h: 0.06, bend: 0 }); k.foot(s * 0.34, up.z + 0.02); k.foot(s * 0.34, lo.z + 0.12); k.tube([[s * 0.28, plateC.y - 0.03, plateC.z], [s * 0.34, 0.05, plateC.z + 0.05]], { w: 0.05, h: 0.05, bend: 0 }); }
  k.tube([[-0.22, up.y, up.z], [0.22, up.y, up.z]], { w: 0.06, h: 0.06, bend: 0 }); k.tube([[-0.34, 0.035, up.z + 0.06], [0.34, 0.035, up.z + 0.06]], { w: 0.07, h: 0.05, bend: 0 });
  const sled = k.part(); const L = (y, d, x = 0) => t0.at(x, y, -BACK - d); k.pad(0.34, 0.80, { p: L(1.24, 0).toArray(), r: [90 - A, 0, 0], h: 0.07, to: sled }); for (const s of [-1, 1]) { const c = t0.at(s * 0.135, 1.535, -0.005); k.pad(0.10, 0.26, { p: c.toArray(), r: [90 - A - 90 + 180, 0, 0], h: 0.07, to: sled }); const h1 = t0.at(s * 0.30, 1.50, 0.18); k.tube([L(1.50, 0.1, s * 0.12).toArray(), L(1.50, 0.1, s * 0.30).toArray(), h1.toArray()], { r: 0.015, bend: 0.05, mat: 'chrome', to: sled }); k.tube([L(1.60, 0.12, s * 0.2).toArray(), L(0.92, 0.12, s * 0.2).toArray()], { w: 0.06, h: 0.05, bend: 0, to: sled }); const pg = k.part(sled); pg.position.copy(L(0.98, 0.13, s * 0.40)); k.add(cyl(0.025, 0.26, 20), 'chrome', { p: [s * -0.02, 0, 0], r: [0, 0, 90], to: pg }); k.plate(0.21, 0.046, s * 0.0, pg); k.plate(0.21, 0.046, s * 0.05, pg); }
  k.tube([L(1.46, 0.11, -0.2).toArray(), L(1.46, 0.11, 0.2).toArray()], { w: 0.06, h: 0.05, bend: 0, to: sled }); k.tube([L(0.98, 0.12, -0.3).toArray(), L(0.98, 0.12, 0.3).toArray()], { w: 0.06, h: 0.05, bend: 0, to: sled });
  return { stretch: 1, cam: [0.9, 1, 1], joint2: 'legpress',
    pose: (p) => { const o = dn.clone().multiplyScalar(travel * p), t = new Torso(t0.p.clone().add(o), -A), hz = t.at(0.30, 1.50, 0.15); return { root: t.root, spine: { f: 2 }, neck: { f: 12 }, arms: { L: { g: hz, a: t.dir(0, 0, -1), pole: t.dir(0.8, -1, 0.2), rad: 0.017 } }, legs: { L: { p: ball, r: fr } } }; },
    sync: (rig, p) => { sled.position.copy(dn).multiplyScalar(travel * p); },
    load: (rig, p) => ({ at: t0.at(0, 1.50, -0.02).addScaledVector(dn, travel * p), dir: dn.clone() }) };
}

/** Leg press. ang: direction of the push above the horizontal (45 = plate loaded, 8 = seated selector). calf: only the ankle moves. */
const PU = 0.09, PD = 0.31;
export function legPress(k, { ang = 45, travel = 0.42, w = 0.17, foot = 0.02, calf = false, bent = 0, toe = 2, one = false } = {}) {
  const sel = ang < 30, d = V(0, Math.sin(ang * D), Math.cos(ang * D)), pitch = sel ? -28 : -50, H = sel ? 0.52 : 0.36, z0 = sel ? -0.45 : -0.55, t = new Torso(V(0, H + SEAT, z0), pitch), r0 = -(90 + ang), up = V(0, d.z, -d.y), hip = V(0.0913, t.p.y, t.p.z);
  const len0 = calf ? (bent ? 0.60 : LEG * 0.993) : LEG * 0.975, A0 = hip.clone().setX(w).addScaledVector(d, len0).addScaledVector(up, foot), plateAt = (p) => { const r = calf ? [r0 + lerp(-20, 30, p), toe, 0] : [r0, toe, 0]; if (calf) { const b = ballFromAnkle(A0, r); return { ball: b, r }; } return { ball: ballFromAnkle(A0.clone().addScaledVector(d, -travel * p), r), r }; };
  // seat and back
  const th = 90 + pitch; k.pad(0.44, 0.80, { p: t.at(0, 1.30, -BACK).toArray(), r: [th, 0, 0], h: 0.08 }); k.pad(0.40, 0.40, { p: [0, H - 0.008, z0 + 0.06], r: [-10, 0, 0], h: 0.08 }); k.pad(0.26, 0.16, { p: t.at(0, 1.68, -BACK + 0.016).toArray(), r: [th, 0, 0], h: 0.055 });
  const B = plateAt(0).ball, sled = k.part(), c = V(0, B.y, B.z).addScaledVector(d, 0.002).addScaledVector(up, calf ? 0.08 : -0.03); k.add(rbox(0.62, 0.028, 0.48, 0.006, 2), 'rubber', { p: c.clone().addScaledVector(d, 0.014).toArray(), r: [r0 + 180 - 180 + 0, 0, 0], to: sled }); for (let i = -4; i <= 4; i++) k.add(rbox(0.58, 0.005, 0.008, 0.001, 1), 'dark', { p: c.clone().addScaledVector(up, i * 0.05).toArray(), r: [r0, 0, 0], to: sled });
  let st = null;
  if (!sel) { // rails, carriage and plates
    const rl = (s, a, b) => [V(s * 0.27, c.y, c.z).addScaledVector(up, -0.33).addScaledVector(d, a).toArray(), V(s * 0.27, c.y, c.z).addScaledVector(up, -0.33).addScaledVector(d, b).toArray()]; for (const s of [-1, 1]) { const [p0, p1] = rl(s, -0.62, 0.42); k.tube([p0, p1], { r: 0.024, bend: 0, mat: 'chrome' }); k.tube([p1, [s * 0.36, 0.05, p1[2] + 0.02]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([p0, [s * 0.36, 0.05, p0[2]]], { w: 0.06, h: 0.06, bend: 0 }); k.tube([[s * 0.36, 0.035, z0 - 0.42], [s * 0.36, 0.035, p1[2] + 0.12]], { w: 0.07, h: 0.05, bend: 0 }); k.foot(s * 0.36, z0 - 0.38); k.foot(s * 0.36, p1[2] + 0.08); const [q0, q1] = rl(s, 0.0, 0.20); k.tube([q0, q1], { w: 0.085, h: 0.085, bend: 0, mat: 'dark', to: sled }); const mid = V(s * 0.27, c.y, c.z).addScaledVector(up, -0.33).addScaledVector(d, 0.1); k.tube([mid.toArray(), V(s * 0.27, c.y, c.z).addScaledVector(up, 0.10).addScaledVector(d, 0.05).toArray()], { w: 0.06, h: 0.06, bend: 0, to: sled });
      // the plates sit behind the footplate, so feet and shins stay in sight
      const at = V(s * 0.27, c.y, c.z).addScaledVector(up, PU).addScaledVector(d, PD); k.tube([V(s * 0.27, c.y, c.z).addScaledVector(up, -0.33).addScaledVector(d, 0.17).toArray(), at.toArray()], { w: 0.06, h: 0.06, bend: 0, to: sled }); const pg = k.part(sled); pg.position.copy(at).setX(s * 0.45); k.add(cyl(0.025, 0.36, 20), 'chrome', { p: [0, 0, 0], r: [0, 0, 90], to: pg }); for (const q of [-0.03, 0.02]) k.plate(0.22, 0.046, s * q, pg); }
    k.tube([rl(-1, 0.41, 0)[0], rl(1, 0.41, 0)[0]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[-0.36, 0.035, z0 - 0.3], [0.36, 0.035, z0 - 0.3]], { w: 0.07, h: 0.05, bend: 0 }); k.tube([t.at(0, 1.5, -BACK - 0.1).toArray(), [0, 0.05, t.at(0, 1.5, 0).z + 0.05]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[0, H - 0.08, z0 + 0.05], [0, 0.05, z0 + 0.05]], { w: 0.08, h: 0.08, bend: 0 }); k.tube([[0, 0.04, z0 - 0.42], [0, 0.04, 0.4]], { w: 0.09, h: 0.06, bend: 0 });
  } else { st = k.stack({ p: [0.0, 0, z0 - 0.72], n: 17, k: 9, h: 1.6 }); k.tube([[0, 0.045, z0 - 0.66], [0, 0.045, c.z + 0.2]], { w: 0.12, h: 0.07, bend: 0 }); k.tube([[-0.34, 0.035, c.z + 0.2], [0.34, 0.035, c.z + 0.2]], { w: 0.07, h: 0.05, bend: 0 }); for (const s of [-1, 1]) k.foot(s * 0.3, c.z + 0.2); k.tube([[0, H - 0.08, z0 + 0.05], [0, 0.06, z0 + 0.05]], { w: 0.09, h: 0.09, bend: 0 }); k.tube([t.at(0, 1.4, -BACK - 0.1).toArray(), t.at(0, 0.98, -BACK - 0.1).toArray(), [0, 0.06, z0 - 0.1]], { w: 0.07, h: 0.07, bend: 0.08 }); k.tube([[0, c.y - 0.05, c.z + 0.05], [0, c.y - 0.05, c.z + 0.16], [0, 0.12, c.z + 0.12]], { w: 0.09, h: 0.09, bend: 0.06, to: sled }); k.add(rbox(0.16, 0.09, 0.22, 0.014, 3), 'dark', { p: [0, 0.12, c.z + 0.12], to: sled }); }
  for (const s of [-1, 1]) { k.tube([[s * 0.24, H - 0.05, z0 - 0.055], [s * 0.345, H + 0.05, z0 - 0.055], [s * 0.345, H + 0.05, z0 + 0.095]], { r: 0.015, bend: 0.03, mat: 'chrome' }); k.grip(0.12, { p: [s * 0.345, H + 0.05, z0 + 0.035], r: [0, 90, 0], rad: 0.0185 }); }
  const b0 = plateAt(0).ball;
  return { stretch: calf ? 0 : 1, side: one ? 0 : undefined, cam: sel ? [0.95, 1, 1] : undefined, load2: true,
    pose: (p) => { const q = plateAt(p); return { root: t.root, spine: { f: lerp(4, 8, calf ? 0 : p) }, neck: { f: 10 }, arms: { L: { g: V(0.345, H + 0.05, z0 + 0.035), a: Z, pole: V(0.8, -0.1, -1), rad: 0.0185 } }, legs: { L: { p: q.ball, r: q.r, toe: calf ? lerp(-20, 30, p) : 0 }, ...(one ? { R: { p: V(-0.17, 0, z0 + 0.50), r: [0, -4, 0], pole: V(-0.2, 1, 0.4) } } : {}) } }; },
    sync: (rig, p) => { const q = plateAt(p).ball, m = q.clone().sub(b0).dot(d); sled.position.copy(d).multiplyScalar(m); if (st) st.lift(0.42 * (calf ? p * 0.3 : 1 - p) + 0.02); },
    load: (rig, p) => { const q = plateAt(p).ball; return { at: V(0, q.y, q.z), dir: d.clone().negate() }; } };
}

/** Hinge patterns: Romanian and conventional deadlift, good morning. */
export function deadlift(k, { kind = 'rdl', w = 0.24, stance = 0.13, impl = 'bar', plates, out = 12, toe = -6, up = 0, split = false } = {}) {
  const trap = kind === 'trap', floor = kind === 'floor' || kind === 'sumo' || trap || kind === 'kb', sumo = kind === 'sumo' || kind === 'kb', kbell = kind === 'kb', gm = kind === 'gm', rk = kind === 'rack', db = impl === 'db', sm = impl === 'smith', bar = db || kbell ? null : trap ? k.trapbar() : sm ? smith(k, { z: 0.115, plates: [0.2] }) : k.barbell({ plates: plates || (floor ? [0.225, 0.225] : [0.2, 0.2]) }), bells = db ? [k.dumbbell(0.075, 0.09), k.dumbbell(0.075, 0.09)] : null, kb = kbell ? k.kettlebell() : null;
  if (gm) rack(k, { z: 0.6, x: 0.6, hook: 1.40, h: 2.2, f: -1, depth: 0.6 }); if (rk) for (const s of [-1, 1]) k.add(rbox(0.3, 0.30, 0.42, 0.012, 2), 'dark', { p: [s * 0.86, 0.15, 0.09] });
  if (up) k.add(rbox(0.56, up, 0.44, 0.01, 2), 'dark', { p: [0, up / 2, 0.055] });
  const S = kind === 'floor' ? { f: [[0, 65], [0.42, 52], [1, -2]], s: [[0, 11], [0.42, 4], [1, 1]], t: [[0, 76], [0.42, 46], [1, 2]] } : trap ? { f: [[0, 50], [0.45, 38], [1, -2]], s: [[0, 22], [0.45, 9], [1, 1]], t: [[0, 74], [0.45, 45], [1, 2]] } : sumo ? { f: [[0, 48], [0.42, 40], [1, -2]], s: [[0, 6], [0.42, 3], [1, 1]], t: [[0, 80], [0.42, 52], [1, 2]] } : rk ? { f: [[0, 48], [1, -2]], s: [[0, 5], [1, 1]], t: [[0, 44], [1, 2]] } : kind === 'sldl' ? { f: [[0, 0], [1, 82]], s: [[0, 0], [1, 1]], t: [[0, 1], [1, 27]] } : gm ? { f: [[0, 2], [1, 66]], s: [[0, 2], [1, 9]], t: [[0, 3], [1, 37]] } : { f: [[0, 0], [1, 71]], s: [[0, 2], [1, 8]], t: [[0, 3], [1, 40]] };
  const O = sumo ? 48 : out, W = kbell ? 0.36 : sumo ? 0.44 : stance, long = [0.62, 0.62], start = kbell ? 0.285 : rk ? 0.53 : trap ? 0.317 : 0.227, pull = floor || rk; let dT = 0;
  const body = (p, dt = dT) => { const h = hipFrom(keys(p, S.s), keys(p, S.t) + dt * (1 - smooth(0, 0.42, p)), { out: lerp(O, 6, floor ? p : 0), y: up }); if (sumo) h.y -= wide(W) * p; const t = new Torso(h, keys(p, S.f)); t.hip = h; return t; };
  // arms hang straight; the load stays as close to the legs as it can
  const gap = db ? 0.082 : 0.019, arm = (t, reach) => { const s = t.at(0, PEL + SHO - 0.012, 0), dx = w - 0.185; let y = s.y - reach, z = s.z; for (let i = 0; i < 5; i++) { z = trap ? 0.055 : kbell ? lerp(0.186, 0.085, clamp(t.r[0] / 42)) : sm ? 0.115 : Math.max(clearLegs(t.hip, y, gap), s.z - 0.30); y = s.y - Math.sqrt(Math.max(0.05, reach * reach - dx * dx - (s.z - z) ** 2)); } return { dir: V(dx, y - s.y, z - s.z).normalize(), y, z }; };
  const pose = (p, reach = lerp(long[0], long[1], p) - 0.015 * Math.sin(Math.PI * p)) => { const t = body(p), { dir, y, z } = arm(t, reach), pose = { root: t.root, spine: { f: kind === 'sldl' ? lerp(0, 8, p) : -4 }, neck: { f: -lerp(2, 14, clamp(t.r[0] / 70)) } }; let L; if (gm) { const B = trunk(k, pose).at('thorax', 0, 1.496, -0.106); L = { g: V(0.38, B.y, B.z), a: V(-1, 0, 0), pole: t.dir(0.1, -1, -0.3), ext: 18, gird: { pro: -12 } }; } else if (db) L = { u: dir, f: dir, pole: V(0.3, 0, -1), a: V(-1, 0, 0.45).normalize() }; else if (kbell) L = { g: V(0.043, y, z), a: V(-1, 0, 0), pole: V(0.6, 0, -1), rad: 0.0165 }; else if (trap) L = { g: V(w, y, z), a: Z, pole: V(0.5, 0, -1), rad: 0.0172, gird: { el: -2 } }; else L = { g: V(w, y, z), a: V(-1, 0, 0), pole: V(0.5, 0, -1), gird: { el: -2, pro: lerp(0, 4, floor ? 1 - p : p) } };
      const foot = { p: V(W, up, 0.107), r: [0, sumo ? 22 : toe, 0] }; return { ...pose, arms: { L }, legs: { L: foot, ...(split ? { R: { p: V(-W, up, -0.19), r: [34, 0, 0], pole: V(-0.1, 0, 1) } } : {}) } }; };
  if (!gm && !db) for (let i = 0; i < 3; i++) { if (pull) dT = solve1((v) => arm(body(0, v), long[0]).y - start, -30, 30); for (const e of [0, 1]) long[e] = straight(k, (v) => pose(e, v), 0.54, 0.70) - 0.001; }
  return { stretch: pull ? 0 : 1, free: !sm, side: split ? 0 : undefined, pose,
    sync: (rig) => { if (db) holdBells(bells, rig); else if (kb) { const c = midGrip(rig, V()); place(kb, c, X, Y); } else { holdBar(bar, rig); if (sm) bar.position.z = 0.115; } }, load: handLoad };
}

/** Kettlebell swing. */
export function swing(k) {
  const kb = k.kettlebell();
  return { stretch: 0, free: true,
    pose: (p) => { const h = hipFrom(lerp(9, 0, p), lerp(44, 1, p), { out: 20 }); h.y -= wide(0.26) * p; const t = new Torso(h, lerp(58, -4, p)), a = lerp(-30, 84, p) * D, u = V(-0.24, -Math.cos(a), Math.sin(a)); return { root: t.root, spine: { f: -3 }, neck: { f: lerp(-16, 0, p) }, arms: { L: { u, f: V(-0.215, u.y, u.z), pole: V(0.6, -0.2, -1), a: V(-1, 0, 0), rad: 0.0165 } }, legs: { L: { p: V(0.26, 0, 0.107), r: [0, 8, 0] } } }; },
    sync: (rig) => { const c = midGrip(rig, V()), s = rig.joint('shoulder', 0).add(rig.joint('shoulder', 1)).multiplyScalar(0.5); place(kb, c, X, s.sub(c)); }, load: (rig) => { const c = midGrip(rig, V()), s = rig.joint('shoulder', 0).add(rig.joint('shoulder', 1)).multiplyScalar(0.5), d = c.clone().sub(s).normalize(); return { at: c.addScaledVector(d, 0.13), dir: DOWN }; } };
}

/** One leg Romanian deadlift. */
export function singleRdl(k) {
  const bell = k.dumbbell(0.075, 0.09);
  return { stretch: 1, side: 0, free: true,
    pose: (p) => { const h = hipFrom(lerp(3, 9, p), lerp(5, 34, p), { out: 6 }), t = new Torso(h.clone().setX(0.035), lerp(0, 74, p)), bk = rot(V(0, -1, 0), X, lerp(4, 80, p)), fb = rot(bk, X, lerp(48, 7, smooth(0, 0.7, p))), s = t.at(0.17, PEL + SHO, 0); let y = s.y - 0.62, z = 0.2; for (let i = 0; i < 4; i++) { z = clearLegs(h, y, 0.102); y = s.y - Math.sqrt(0.392 - (0.12 - s.x) ** 2 - (s.z - z) ** 2); } return { root: { p: t.p, r: t.r }, spine: { f: -2 }, neck: { f: -lerp(2, 16, p) }, arms: { L: { g: V(0.12, y, z), pole: V(0.4, 0, -1), a: V(-0.86, 0, 0.5), rad: 0.0155 }, R: { u: V(-0.34, -1, lerp(0, -0.1, p)), f: V(-0.25, -1, 0.1), pole: V(0, 0, -1), pron: 70, curl: 0.3 } }, legs: { L: { p: V(0.10, 0, 0.107), r: [0, -8, 0] }, R: { u: V(-0.02, bk.y, bk.z), f: V(-0.02, fb.y, fb.z), pole: V(0, -Math.sin(p) * 0.5, 1), ank: 12 } } }; },
    sync: (rig) => { const g = grips(rig, 0.0155)[0]; place(bell, g.g, g.a, Y); }, load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: DOWN }) };
}

/** Split squat, lunge, step-up. The left leg works. */
export function lunge(k, { kind = 'split', impl = 'db', lean = [6, 12], rise = 0 } = {}) {
  const bul = kind === 'bulgarian', step = kind === 'step', curt = kind === 'curtsy', back = kind === 'reverse' || curt, walk = kind === 'walk', sm = impl === 'smith', own = impl === 'none', zf = bul ? 0.27 : 0.30, zb = 0.03 + 0.562 * Math.sin(4 * D) - 0.108 * Math.cos(4 * D);
  const bells = impl === 'db' ? [k.dumbbell(0.07, 0.085), k.dumbbell(0.07, 0.085)] : null, bar = sm ? smith(k, { z: zb, plates: [0.2], rear: 0.88 }) : impl === 'bar' ? k.barbell({ plates: [0.18] }) : null;
  if (rise) { k.add(rbox(0.5, rise - 0.006, 0.42, 0.01, 2), 'dark', { p: [0.11, rise / 2 - 0.003, zf - 0.05] }); k.add(rbox(0.48, 0.008, 0.40, 0.003, 1), 'rubber', { p: [0.11, rise - 0.004, zf - 0.05] }); }
  if (bul) { k.pad(0.9, 0.30, { p: [0, 0.44, -0.715], h: 0.07 }); for (const s of [-1, 1]) k.tube([[s * 0.34, 0.03, -0.815], [s * 0.34, 0.36, -0.755], [s * 0.34, 0.36, -0.675], [s * 0.34, 0.03, -0.615]], { w: 0.05, h: 0.05, bend: 0.04 }); } if (step) { k.add(rbox(0.62, 0.42, 0.46, 0.012, 3), 'dark', { p: [0, 0.21, zf - 0.06] }); k.add(rbox(0.60, 0.012, 0.44, 0.005, 1), 'rubber', { p: [0, 0.422, zf - 0.06] }); }
  const pos = (p) => { if (step) return V(0, lerp(0.885, 1.345, p), lerp(-0.02, 0.27, smooth(0, 0.8, p))); if (bul) return V(0, lerp(0.86, 0.50, p), lerp(0.13, -0.045, p)); if (back) return V(0, lerp(0.924, 0.515, smooth(0.08, 1, p)), lerp(0.197, -0.015, smooth(0, 0.88, p))); if (walk) return V(0, lerp(0.924, 0.515, smooth(0.12, 1, p)), lerp(-0.50, -0.015, smooth(0, 0.85, p))); return V(0, lerp(0.782, 0.515, p) + rise * lerp(0, 0.35, p), lerp(0.03, -0.015, p)); };
  const pitch = (p, c) => (sm ? solve1((a) => c.z + 0.562 * Math.sin(a * D) - 0.108 * Math.cos(a * D) - zb, -20, 60) : step ? lerp(26, 2, smooth(0, 0.9, p)) : lerp(back || walk ? 1 : lean[0], lean[1], p));
  return { stretch: step ? 0 : 1, side: 0, free: true,
    pose: (p) => { const c = pos(p), t = new Torso(c, pitch(p, c)); let R, L = { p: V(0.11, step ? 0.43 : rise, zf), r: [0, -10, 0] };
      if (step) R = { p: V(-0.13, 0.50 * smooth(0.05, 0.7, p) - 0.07 * smooth(0.8, 1, p), lerp(-0.235, 0.24, smooth(0.62, 1, p))), r: [lerp(30, 0, smooth(0, 0.35, p)) + 22 * Math.sin(Math.PI * clamp(p)), 0, 0], pole: V(-0.1, 0.1, 1) };
      else if (bul) R = { p: V(-0.10, 0.502, -0.675), r: [lerp(160, 172, p), 0, 0], pole: V(-0.05, -0.8, 1) };
      else if (back) { const q = smooth(0, 0.74, p); R = { p: V(curt ? lerp(-0.11, 0.30, smooth(0.1, 0.9, q)) : -0.11, 0.075 * Math.sin(Math.PI * clamp(p / 0.74)), lerp(0.30, curt ? -0.44 : -0.52, q)), r: [lerp(0, 62, smooth(0, 0.85, p)), curt ? -14 * p : 0, 0], pole: V(curt ? -0.05 + 0.4 * p : -0.05, lerp(0, -0.6, p), 1) }; }
      else if (walk) { const q = smooth(0, 0.7, p); L = { p: V(0.11, 0.10 * Math.sin(Math.PI * clamp(p / 0.7)), lerp(-0.40, zf, q)), r: [-14 * Math.sin(Math.PI * clamp(p / 0.7)), -8, 0] }; R = { p: V(-0.11, 0, -0.40 - 0.12 * 0), r: [lerp(0, 60, smooth(0.15, 1, p)), 0, 0], pole: V(-0.05, lerp(0, -0.6, p), 1) }; }
      else R = { p: V(-0.11, 0, sm ? -0.485 : -0.52), r: [lerp(48, 62, p), 0, 0], pole: V(-0.05, -0.6, 1) };
      const pose = { root: t.root, spine: { f: -2 }, neck: { look: 4 } }; let arms; if (bar) { const B = trunk(k, pose).at('thorax', 0, 1.496, -0.106); if (sm) { t.p.z += zb - B.z; B.z = zb; } arms = { L: { g: V(sm ? 0.40 : 0.38, B.y, B.z), a: V(-1, 0, 0), pole: t.dir(0.1, -1, -0.3), ext: 18, gird: { pro: -12 } } }; } else if (own) arms = { L: 'waist' }; else { const s = t.at(0.17, PEL + SHO, 0); arms = { L: hang(s, 0.335, s.z) }; }
      return { ...pose, arms, legs: { L, R } }; },
    sync: (rig) => { if (bells) holdBells(bells, rig); else if (bar) holdBar(bar, rig); if (sm) bar.position.z = zb; }, load: (rig) => ({ at: own ? rig.joint('thoracic') : midGrip(rig, V()), dir: DOWN, com: true }) };
}

/** Barbell or machine hip thrust; upper back on a bench. */
const FROG = [0, 0, -82];   // soles together: the foot lies on its outer edge
export function hipThrust(k, { one = false, load = 'bar', floor = false, split = false, frog = false } = {}) {
  const mach = load === 'machine';
  const yb = floor ? 0.012 : 0.42, zb = -0.40, c = V(0, yb, zb), bar = load === 'bar' ? k.barbell({ plates: [0.175, 0.175] }) : null, pad = bar ? k.part() : null; if (pad) k.add(rbox(0.36, 0.085, 0.085, 0.04, 5), 'pad', { to: pad });
  if (!floor) { k.pad(mach ? 0.68 : 1.0, 0.34, { p: [0, yb, zb - 0.15], h: 0.08 }); for (const s of [-1, 1]) { k.tube([[s * 0.36, 0.03, zb - 0.28], [s * 0.36, yb - 0.09, zb - 0.28]], { w: 0.06, h: 0.06, bend: 0 }); k.tube([[s * 0.36, 0.03, zb - 0.04], [s * 0.36, yb - 0.09, zb - 0.04]], { w: 0.06, h: 0.06, bend: 0 }); k.tube([[s * 0.36, 0.03, zb - 0.32], [s * 0.36, 0.03, zb + 0.0]], { w: 0.06, h: 0.05, bend: 0 }); } k.tube([[-0.36, 0.2, zb - 0.16], [0.36, 0.2, zb - 0.16]], { w: 0.05, h: 0.05, bend: 0 }); } else k.add(rbox(0.7, 0.012, 1.8, 0.005, 1), 'mat', { p: [0, 0.0, -0.1] });
  const rest = V(0, 1.31, -0.107); // contact: just under the shoulder blades
  const body = (p) => { const a = floor ? lerp(-90, -114, p) : lerp(-52, -91, p), t = new Torso(V(0, 0, 0), a), r = floor ? V(0, 1.40, -0.108) : rest, o = t.at(0, r.y, r.z); t.p.set(0, c.y - o.y, c.z - o.z); return t; };
  const lie = floor ? bridge(k, (p) => ({ a: lerp(-91, -112, p), f: lerp(1, 8, p), z: -0.40 })) : null, zs = floor ? trunk(k, lie(0)).at('thorax', 0, PEL + SHO, 0).z : 0;
  const hips = (t) => t.at(0, PEL + 0.045, 0.175), spot = (p) => { if (!floor) return hips(body(p)); const q = lie(p).root; return hips(new Torso(q.p, q.r[0])); }, lever = mach ? k.part() : null, LR = mach ? hips(body(0)).distanceTo(c) : 0, tip = (p) => { const B = hips(body(p)); return Math.atan2(B.y - c.y, B.z - c.z); };
  if (mach) { // the lever turns round the edge of the back pad, exactly like the body
    lever.position.copy(c); k.roller(0.46, 0.052, { p: [0, 0, LR], to: lever }); k.tube([[-0.46, 0, LR], [0.46, 0, LR]], { r: 0.017, bend: 0, mat: 'chrome', to: lever });
    for (const s of [-1, 1]) { k.tube([[s * 0.43, 0, 0], [s * 0.43, 0, LR + 0.24]], { w: 0.045, h: 0.07, bend: 0, to: lever }); k.add(cyl(0.05, 0.075, 28), 'dark', { p: [s * 0.43, 0, 0], r: [0, 0, 90], to: lever }); k.grip(0.12, { p: [s * 0.345, 0.045, LR - 0.15], rad: 0.0185, to: lever }); k.tube([[s * 0.41, 0, LR - 0.15], [s * 0.40, 0.045, LR - 0.15], [s * 0.29, 0.045, LR - 0.15]], { r: 0.0125, bend: 0.02, mat: 'chrome', to: lever }); const h = k.part(lever); h.position.set(0, 0, LR + 0.19); k.plate(0.17, 0.046, s * 0.505, h); k.plate(0.17, 0.046, s * 0.553, h); k.add(cyl(0.025, 0.17, 24), 'chrome', { p: [s * 0.52, 0, 0], r: [0, 0, 90], to: h }); k.tube([[s * 0.43, 0.035, zb - 0.42], [s * 0.43, 0.035, 0.72]], { w: 0.07, h: 0.05, bend: 0 }); k.tube([[s * 0.43, 0.05, zb], [s * 0.43, yb, zb]], { w: 0.06, h: 0.07, bend: 0 }); k.foot(s * 0.43, zb - 0.38); k.foot(s * 0.43, 0.68); }
    k.tube([[-0.43, 0.035, zb - 0.38], [0.43, 0.035, zb - 0.38]], { w: 0.07, h: 0.05, bend: 0 }); k.add(rbox(0.8, 0.02, 0.36, 0.006, 2), 'dark', { p: [0, 0.012, 0.52] }); k.add(rbox(0.7, 0.004, 0.32, 0.002, 1), 'rubber', { p: [0, 0.0215, 0.52] });
  }
  const grab = (p) => { const a = tip(p), z = LR - 0.15, y = 0.045; return V(0.345, y * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - y * Math.sin(a)).add(c); };
  return { stretch: 0, side: one || split ? 0 : undefined, free: !mach,
    pose: (p) => { const t = body(p), B = spot(p), legs = { L: { p: V(0.17, mach ? 0.022 : 0, floor ? 0.44 : 0.50), r: [0, 4, 0], pole: V(0.18, 1, 0.3) } }; if (one) legs.R = floor ? { u: V(-0.05, lerp(0.86, 0.5, p), 1), f: V(-0.02, lerp(0.86, 0.5, p), 1), pole: Y, ank: 6 } : { u: t.dir(-0.06, lerp(-0.15, -0.35, p), 1), f: t.dir(0, -1, 0.1), pole: t.dir(0, 0.3, 1), ank: 0 }; if (split) legs.R = { p: ballFromHeel(V(-0.17, 0.003, 0.60), [-16, -4, 0]), r: [-16, -4, 0], pole: V(-0.18, 1, 0.3) }; if (frog) legs.L = { p: ballFromAnkle(V(0.050, 0.100, lie(0).root.p.z + 0.35), FROG), r: FROG, pole: V(1, 0.45, 0.12) };
      return { root: t.root, spine: { f: lerp(6, 3, p) }, neck: { f: lerp(12, 26, p) }, ...(floor ? lie(p) : {}), arms: { L: bar ? { g: V(floor ? 0.235 : 0.32, B.y, B.z), a: V(-1, 0, 0), pole: V(0.8, -0.6, -0.5), ext: 0 } : mach ? { g: grab(p), a: V(-1, 0, 0), pole: V(0.9, -0.25, -0.5), rad: 0.0185, ext: 0 } : floor ? { g: V(0.27, 0.007, zs + 0.545), flat: [Z, DOWN], rad: 0, pole: V(1, 0.35, -0.2), spread: 4 } : { g: V(0.45, yb + 0.006, zb - 0.13), flat: [V(0.92, 0, 0.38), V(0, -1, 0)], rad: 0, pole: V(0.3, 0.5, -1), curl: 0.05, thumb: 0.15, spread: 4 } }, legs }; },
    sync: (rig, p) => { if (lever) lever.rotation.x = -tip(p); if (!bar) return; const B = spot(p); bar.position.copy(B); pad.position.copy(B); }, load: (rig, p) => ({ at: bar || mach ? spot(p) : body(p).at(0, PEL + 0.03, 0.06), dir: DOWN }) };
}

/** Seated knee machines: extension or curl. `one`: the left leg works, the right one hangs. */
export function kneeMachine(k, { kind = 'ext', from, to, one = false } = {}) {
  const ext = kind === 'ext', H = 0.62, t = new Torso(V(0, H + SEAT, -0.16), ext ? -14 : -18), { st } = seatStation(k, t, { back: [0.97, 1.55], stackAt: [0, 0, -0.80], k: one ? 4 : 6, sl: 0.42, seatFwd: 0.10, h: 1.55 }), a0 = from ?? (ext ? 102 : 8), a1 = to ?? (ext ? 6 : 104), u = V(0.02, ext ? 0.02 : 0.0, 1).normalize();
  const g = k.part(), kn = V(0, t.p.y + 0.02 * 0.44, t.p.z + T1), R = 0.355, off = ext ? 0.085 : -0.098; k.roller(one ? 0.20 : 0.40, 0.055, { p: [one ? 0.10 : 0, -R, off], to: g }); for (const s of [1]) { k.tube([[s * 0.29, 0, 0], [s * 0.29, -R * 0.75, 0], [s * 0.29, -R, off], [s * 0.05, -R, off]], { r: 0.02, bend: 0.05, to: g }); k.add(cyl(0.075, 0.03, 36), 'dark', { p: [s * 0.29, 0, 0], r: [0, 0, 90], to: g }); k.tube([[s * 0.32, kn.y, kn.z], [s * 0.32, 0.05, kn.z - 0.06]], { w: 0.055, h: 0.07, bend: 0 }); k.tube([[s * 0.32, 0.04, kn.z - 0.06], [0, 0.04, kn.z - 0.06]], { w: 0.06, h: 0.05, bend: 0 }); }
  if (!ext) { k.roller(0.36, 0.052, { p: [0, kn.y + 0.135, kn.z - 0.09] }); k.tube([[0.32, kn.y, kn.z - 0.02], [0.32, kn.y + 0.135, kn.z - 0.09], [0.05, kn.y + 0.135, kn.z - 0.09]], { r: 0.016, bend: 0.05, mat: 'chrome' }); }
  for (const s of [-1, 1]) { k.tube([[s * 0.2, H - 0.05, t.p.z - 0.07], [s * 0.265, H + 0.05, t.p.z - 0.07], [s * 0.265, H + 0.05, t.p.z + 0.09]], { r: 0.014, bend: 0.03, mat: 'chrome' }); k.grip(0.115, { p: [s * 0.265, H + 0.05, t.p.z + 0.035], r: [0, 90, 0], rad: 0.0185 }); }
  const f = (p) => { const a = lerp(a0, a1, p) * D; return V(0.0, -Math.sin(a), Math.cos(a)); };
  return { stretch: 0, side: one ? 0 : undefined, cam: ext ? [0.92, 1, 0.9] : [0.95, 1, 0.9],
    pose: (p) => ({ root: t.root, spine: { f: 3 }, neck: { look: 6 }, arms: { L: { g: V(0.265, H + 0.05, t.p.z + 0.035), a: Z, pole: V(0.7, 0, -1), rad: 0.0185 } }, legs: { L: { u, f: f(p), pole: Y, ank: ext ? lerp(6, 0, p) : -6 }, ...(one ? { R: { u: V(-0.02, u.y, 1), f: V(0, -1, ext ? -0.14 : 0.02), pole: Y, ank: 8 } } : {}) } }),
    sync: (rig, p) => { const n = rig.joint('knee', 0), a = rig.joint('ankle', 0); g.position.set(0, n.y, n.z); g.rotation.x = -Math.atan2(a.z - n.z, -(a.y - n.y)); st.lift(p * 0.36); },
    load: (rig) => { const n = rig.joint('knee', 0), a = rig.joint('ankle', 0), d = a.clone().sub(n).setX(0).normalize(), at = n.clone().setX(one ? n.x : 0).addScaledVector(d, R); return { at, dir: ext ? V(0, -d.z, d.y) : V(0, d.z, -d.y) }; } };
}

/** Lying leg curl. */
export function lyingCurl(k) {
  const H = 0.62, t = new Torso(V(0, H + 0.125, 0.0), 86), kz = -T1; // face down, head towards +Z
  k.pad(0.42, 0.62, { p: [0, H - 0.005, 0.36], r: [3, 0, 0], h: 0.07 }); k.pad(0.42, 0.42, { p: [0, H + 0.012, -0.17], r: [-5, 0, 0], h: 0.07 }); base(k, -0.46, 0.62, { w: 0.56 }); for (const z of [-0.12, 0.44]) k.tube([[0, 0.05, z], [0, H - 0.07, z]], { w: 0.08, h: 0.08, bend: 0 }); k.tube([[0, H - 0.09, -0.36], [0, H - 0.09, 0.6]], { w: 0.06, h: 0.05, bend: 0 });
  const st = k.stack({ p: [0, 0, 1.02], rot: 180, n: 14, k: 5, h: 1.5 }); k.tube([[0, 0.045, 0.6], [0, 0.045, 0.98]], { w: 0.09, h: 0.06, bend: 0 }); const g = k.part(), R = 0.37; k.roller(0.40, 0.052, { p: [0, 0.096, -R], to: g }); k.tube([[0.28, 0, 0], [0.28, 0, -R * 0.8], [0.28, 0.096, -R], [0.05, 0.096, -R]], { r: 0.02, bend: 0.05, to: g }); k.add(cyl(0.07, 0.03, 36), 'dark', { p: [0.28, 0, 0], r: [0, 0, 90], to: g }); k.tube([[0.31, H + 0.07, kz], [0.31, 0.05, kz + 0.04]], { w: 0.055, h: 0.07, bend: 0 }); k.tube([[0.31, 0.04, kz + 0.04], [0, 0.04, kz + 0.04]], { w: 0.06, h: 0.05, bend: 0 });
  for (const s of [-1, 1]) { k.tube([[s * 0.19, H - 0.06, 0.60], [s * 0.24, H - 0.07, 0.66], [s * 0.24, H - 0.13, 0.66]], { r: 0.014, bend: 0.03, mat: 'chrome' }); k.grip(0.115, { p: [s * 0.24, H - 0.16, 0.66], r: [0, 0, 90], rad: 0.0185 }); }
  return { stretch: 0, cam: [0.95, 1, 0.88],
    pose: (p) => { const a = lerp(6, 118, p) * D, u = V(0.02, -0.055, -1).normalize(); return { root: t.root, spine: { f: -4 }, neck: { f: -10, r: 0 }, arms: { L: { g: V(0.24, H - 0.16, 0.66), a: Y, pole: V(1, -0.3, -0.2), rad: 0.0185 } }, legs: { L: { u, f: V(0, Math.sin(a), -Math.cos(a)), pole: V(0, -1, 0), ank: 12 } } }; },
    sync: (rig, p) => { const n = rig.joint('knee', 0), a = rig.joint('ankle', 0); g.position.set(0, n.y, n.z); g.rotation.x = Math.atan2(a.y - n.y, -(a.z - n.z)); st.lift(p * 0.36); },
    load: (rig) => { const n = rig.joint('knee', 0), a = rig.joint('ankle', 0), d = a.clone().sub(n).setX(0).normalize(); return { at: n.clone().setX(0).addScaledVector(d, R), dir: V(0, d.z, -d.y) }; } };
}

/** Hip abduction and adduction machine. */
export function hipMachine(k, { kind = 'abd' } = {}) {
  const ab = kind === 'abd', H = 0.52, t = new Torso(V(0, H + SEAT, -0.12), ab ? -12 : -14), { st } = seatStation(k, t, { back: [0.97, 1.58], stackAt: [0, 0, -0.80], k: 6, h: 1.55 }), A = ab ? [6, 42] : [44, 6], hipX = 0.0913;
  const arms = [1, -1].map((s) => { const g = k.part(); g.position.set(s * hipX, t.p.y, t.p.z); const yL = -0.20, x = ab ? 0.105 : -0.092; k.pad(0.20, 0.22, { p: [s * x, 0.0, T1 - 0.06], r: [0, 0, s * (ab ? 90 : -90)], h: 0.055, to: g }); k.tube([[0, yL, 0.05], [0, yL, 0.30], [s * (x + (ab ? 0.085 : -0.085)), yL, T1 - 0.06], [s * (x + (ab ? 0.085 : -0.085)), 0.0, T1 - 0.06]], { r: 0.02, bend: 0.05, to: g }); k.add(rbox(0.13, 0.022, 0.26, 0.006, 2), 'dark', { p: [s * -0.0, -0.487, T1 + 0.03], to: g }); k.tube([[s * (x + (ab ? 0.085 : -0.085)), yL, T1 - 0.06], [s * (x + (ab ? 0.085 : -0.085)), -0.485, T1 - 0.02], [0, -0.485, T1 - 0.0]], { r: 0.016, bend: 0.04, to: g }); return g; });
  k.tube([[0, H - 0.12, t.p.z + 0.05], [0, H - 0.12, t.p.z + 0.32]], { w: 0.16, h: 0.05, bend: 0, mat: 'dark' });
  for (const s of [-1, 1]) { k.tube([[s * 0.19, H - 0.05, t.p.z - 0.10], [s * 0.255, H + 0.05, t.p.z - 0.10], [s * 0.255, H + 0.05, t.p.z + 0.05]], { r: 0.014, bend: 0.03, mat: 'chrome' }); k.grip(0.115, { p: [s * 0.255, H + 0.05, t.p.z], r: [0, 90, 0], rad: 0.0185 }); }
  const an = (p) => lerp(A[0], A[1], p) * D;
  return { stretch: 0, cam: [0.92, 1, 0.92], joint: 'hip',
    pose: (p) => { const a = an(p), u = V(Math.sin(a), 0.02, Math.cos(a)); return { root: t.root, spine: { f: 2 }, neck: { look: 2 }, arms: { L: { g: V(0.255, H + 0.05, t.p.z), a: Z, pole: V(0.7, 0, -1), rad: 0.0185 } }, legs: { L: { u, f: V(0.0, -1, 0.08), pole: Y, ank: 4 } } }; },
    sync: (rig, p) => { arms[0].rotation.y = an(p); arms[1].rotation.y = -an(p); st.lift(p * 0.34); },
    load: (rig) => { const n = rig.joint('knee', 0), h = rig.joint('hip', 0), d = n.clone().sub(h).setY(0).normalize(); return { at: n, dir: V(d.z, 0, -d.x).multiplyScalar(ab ? -1 : 1), both: true }; } };
}

/** Standing cable work for the hip: kickback, abduction, adduction, knee drive. */
export function hipCable(k, { kind = 'kick' } = {}) {
  const bar = kind === 'kick' || kind === 'curl', P = { kick: V(0.09, 0.16, 0.92), curl: V(0.09, 0.11, 0.98), abd: V(-1.05, 0.20, 0.27), add: V(1.08, 0.16, 0.10), drive: V(0.09, 0.16, -1.05) }[kind], c = ankleCable(k, P.clone().add(bar ? V(0, 0, 0.115) : kind === 'drive' ? V(0, 0, -0.115) : V(Math.sign(P.x) * 0.115, 0, 0)), { kick: 180, curl: 180, abd: 90, add: -90, drive: 0 }[kind]);
  if (bar) { k.tube([[-0.17, 1.24, 0.98], [-0.17, 1.24, 0.70], [0.24, 1.24, 0.70], [0.24, 1.24, 0.98]], { r: 0.015, bend: 0.05, mat: 'chrome' }); }
  const post = bar ? null : kind === 'drive' ? V(-0.34, 1.12, 0.42) : V(-0.14, 1.14, 0.50); if (post) { k.tube([[post.x, 0.02, post.z], [post.x, 1.5, post.z]], { r: 0.02, bend: 0 }); k.add(cyl(0.16, 0.022, 36), 'dark', { p: [post.x, 0.011, post.z] }); }
  const y0 = 0.05, box = V(-0.115, y0 / 2, 0.04); k.add(rbox(0.22, y0, 0.36, 0.008, 2), 'dark', { p: box.toArray() }); // standing foot on a low step so the working leg swings free
  const L = kind === 'kick' ? { t: (p) => new Torso(V(-0.02, PEL - 0.012 + y0, -0.03), lerp(20, 26, p)), leg: (p) => { const a = lerp(26, -30, p) * D; return { u: V(0.04, -Math.cos(a), Math.sin(a)), f: V(0.02, -Math.cos(a - 0.22), Math.sin(a - 0.22)), pole: Z, ank: 4 }; } }
    : kind === 'curl' ? { t: () => new Torso(V(-0.02, PEL - 0.012 + y0, -0.03), 16), leg: (p) => { const b = lerp(6, 94, p) * D; return { u: V(0.03, -1, 0.05), f: V(0.0, -Math.cos(b), -Math.sin(b)), pole: Z, ank: lerp(4, -4, p) }; } }
    : kind === 'abd' ? { t: () => new Torso(V(-0.045, PEL - 0.012 + y0, 0), 2, -3), leg: (p) => { const a = lerp(-7, 36, p) * D, z = lerp(0.27, 0.12, p); return { u: V(Math.sin(a), -Math.cos(a), z), f: V(Math.sin(a), -Math.cos(a), z - 0.05), pole: Z, ank: 4 }; } }
    : kind === 'add' ? { t: () => new Torso(V(-0.045, PEL - 0.012 + y0, 0), 2, -2), leg: (p) => { const a = lerp(34, -11, p) * D, z = lerp(0.12, 0.30, p); return { u: V(Math.sin(a), -Math.cos(a), z), f: V(Math.sin(a), -Math.cos(a), z - 0.05), pole: Z, ank: 4 }; } }
    : { t: (p) => new Torso(V(-0.02, PEL - 0.012 + y0, 0), lerp(6, -2, p)), leg: (p) => { const a = lerp(-16, 98, p) * D, b = lerp(12, 88, smooth(0, 0.7, p)) * D; return { u: V(0.03, -Math.cos(a), Math.sin(a)), f: V(0.02, -Math.cos(a - b), Math.sin(a - b)), pole: Z, ank: 2 }; } };
  const arms = bar ? { L: { g: V(0.15, 1.24, 0.70), a: V(-1, 0, 0), pole: V(0.6, -1, -0.2), rad: 0.0155 }, R: { g: V(-0.10, 1.24, 0.70), a: V(1, 0, 0), pole: V(-0.6, -1, -0.2), rad: 0.0155 } } : { L: kind === 'drive' ? { u: V(0.42, -1, -0.12), f: V(0.12, -0.85, 0.5), pole: V(0.3, 0, -1), pron: 75, curl: 0.3 } : 'hip', R: HOLD(post.x, post.y, post.z) };
  return { stretch: 0, side: 0, joint: kind === 'curl' ? 'knee' : 'hip',
    pose: (p) => { const t = L.t(p); return { root: t.root, spine: { f: 0 }, neck: { look: 4 }, arms, legs: { L: L.leg(p), R: { p: V(-0.115, y0, 0.107), r: [0, 4, 0] } } }; },
    sync: (rig) => c.sync(rig), load: () => c.load() };
}

/** Kneeling glute machine: one leg drives a foot plate back. */
export function gluteMachine(k) {
  const t0 = new Torso(V(0, 0.80, -0.02), 50), c = t0.at(0, 1.26, 0.152), piv = V(0.10, 1.15, -0.20), arm = k.part(); arm.position.copy(piv);
  k.pad(0.32, 0.34, { p: t0.at(0, 1.33, 0.146).toArray(), r: [-40, 0, 0], h: 0.07 }); k.tube([[0, c.y - 0.08, c.z + 0.02], [0, 0.05, c.z + 0.1]], { w: 0.08, h: 0.08, bend: 0 }); k.pad(0.17, 0.46, { p: [-0.125, 0.318, -0.05], h: 0.06 }); k.tube([[-0.125, 0.25, 0.0], [-0.125, 0.05, 0.0]], { w: 0.06, h: 0.06, bend: 0 }); base(k, -0.42, 0.72, { w: 0.6 });
  const st = k.stack({ p: [0, 0, 1.02], rot: 180, n: 14, k: 6, h: 1.55 }); k.tube([[0.37, 0.05, -0.05], [0.37, piv.y, piv.z]], { w: 0.06, h: 0.07, bend: 0 }); k.tube([[0.37, 0.04, -0.05], [0, 0.04, -0.05]], { w: 0.06, h: 0.05, bend: 0 }); for (const s of [-1, 1]) k.grip(0.13, { p: [s * 0.2, 1.0, 0.70], rad: 0.0185 }); k.tube([[-0.27, 1.0, 0.70], [0.27, 1.0, 0.70]], { r: 0.013, bend: 0, mat: 'chrome' }); k.tube([[0, 1.0, 0.70], [0, 0.05, 0.68]], { w: 0.05, h: 0.05, bend: 0 });
  const R = 0.95, ga = (p) => lerp(15, -27, p), ft = (p) => { const a = ga(p) * D; return V(0.10, piv.y - R * Math.cos(a), piv.z + R * Math.sin(a)); }; k.tube([[0.24, 0, 0], [0.24, -R + 0.03, 0], [0.12, -R + 0.03, 0.0]], { r: 0.02, bend: 0.06, to: arm }); k.add(rbox(0.13, 0.26, 0.02, 0.006, 2), 'dark', { p: [0.0, -R + 0.02, -0.055], to: arm }); k.add(cyl(0.05, 0.06, 28), 'dark', { p: [0.24, 0, 0], r: [0, 0, 90], to: arm });
  return { stretch: 0, side: 0, cam: [0.92, 1, 0.95], joint: 'hip',
    pose: (p) => { const a = ga(p), b = ft(p); return { root: t0.root, spine: { f: -2 }, neck: { f: -16 }, arms: { L: { g: V(0.2, 1.0, 0.70), a: V(-1, 0, 0), pole: V(0.6, -1, -0.4), rad: 0.0185 } }, legs: { L: { p: b, r: [90 - a, 0, 0], pole: V(0.1, -0.35, 1) }, R: { u: V(-0.05, -1, 0.24), f: V(0, 0.02, -1), pole: Z, ank: 60 } } }; },
    sync: (rig, p) => { arm.rotation.x = -ga(p) * D; st.lift(p * 0.34); }, load: (rig, p) => { const a = ga(p) * D; return { at: ft(p), dir: V(0, Math.sin(a), Math.cos(a)) }; } };
}

/** 45° back extension; the pads end below the hip crease so the trunk can fold. */
export function backExtension(k, { plate = true, round = false } = {}) {
  const A = 47, line = new Torso(V(0, 0.98, 0.06), A), yp = PEL - 0.205, pc = line.at(0, yp, 0.076), under = line.at(0, yp, 0.170); for (const s of [-1, 1]) k.pad(0.17, 0.22, { p: V(s * 0.115, pc.y, pc.z).toArray(), r: [-(90 - A), 0, 0], h: 0.07 });
  k.tube([[-0.2, under.y, under.z], [0.2, under.y, under.z]], { w: 0.06, h: 0.06, bend: 0 }); const rail = [under.toArray(), line.at(0, 0.05, 0.19).toArray()]; k.tube(rail, { w: 0.07, h: 0.07, bend: 0 }); k.tube([[0, under.y - 0.02, under.z], [0, 0.05, under.z + 0.12]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([rail[1], [0, 0.05, rail[1][2] - 0.02]], { w: 0.07, h: 0.07, bend: 0 }); base(k, rail[1][2] - 0.1, under.z + 0.16, { w: 0.62 });
  k.add(rbox(0.46, 0.02, 0.24, 0.006, 2), 'rubber', { p: line.at(0, -0.012, 0.045).toArray(), r: [A, 0, 0] }); const rl = (x, y, z) => line.at(x, y, z).toArray(); for (const s of [-1, 1]) k.roller(0.17, 0.045, { p: rl(s * 0.12, 0.135, -0.090) }); k.tube([rl(-0.24, 0.135, -0.090), rl(0.24, 0.135, -0.090)], { r: 0.012, bend: 0, mat: 'chrome' }); k.tube([rl(0.24, 0.135, -0.090), rl(0.24, 0.02, 0.17), rl(0, 0.02, 0.17)], { r: 0.014, bend: 0.03, mat: 'chrome' }); for (const s of [-1, 1]) k.tube([[s * 0.2, under.y - 0.0, under.z], [s * 0.33, under.y - 0.02, under.z + 0.06], [s * 0.33, under.y + 0.1, under.z + 0.24]], { r: 0.015, bend: 0.04, mat: 'dark' });
  const pl = plate ? k.part() : null; if (pl) k.plate(0.15, 0.036, 0, pl);
  return { stretch: 0, free: true, joint: 'hip',
    pose: (p) => { const a = lerp(117, A - 1, p), t = new Torso(line.p, a); return { root: t.root, spine: { f: lerp(round ? 46 : 22, round ? 2 : -5, p) }, neck: { f: lerp(8, -4, p) }, arms: plate ? { L: 'hug', R: 'hug2' } : { L: 'chest', R: 'chest2' }, legs: { L: { u: line.dir(0.02, -1, 0), f: line.dir(0, -1, -0.03), pole: line.dir(0, 0, 1), ank: 2 } } }; },
    sync: (rig) => { if (pl) hugPlate(pl, rig); },
    load: (rig) => ({ at: rig.joint('thoracic').lerp(rig.joint('neck'), 0.35), dir: DOWN }) };
}

/** Nordic curl: body lowered from the knees, ankles held. */
export function nordic(k) {
  const kz = -0.20, ky = 0.095; k.pad(0.5, 0.36, { p: [0, 0.055, kz + 0.02], h: 0.05, back: false }); k.roller(0.4, 0.05, { p: [0, 0.202, kz - 0.335] }); for (const s of [-1, 1]) k.tube([[s * 0.24, 0.02, kz - 0.335], [s * 0.24, 0.202, kz - 0.335], [s * 0.1, 0.202, kz - 0.335]], { r: 0.017, bend: 0.03 }); k.tube([[-0.3, 0.02, kz - 0.46], [0.3, 0.02, kz - 0.46]], { w: 0.08, h: 0.04, bend: 0 }); k.tube([[0, 0.02, kz - 0.46], [0, 0.02, kz + 0.2]], { w: 0.08, h: 0.04, bend: 0 });
  return { stretch: 1, joint: 'knee',
    pose: (p) => { const a = lerp(4, 72, p), h = V(0, ky + T1 * Math.cos(a * D), kz + T1 * Math.sin(a * D)), t = new Torso(h, a + lerp(0, 6, p)); return { root: t.root, spine: { f: 0 }, neck: { f: -8 }, arms: { L: { g: t.at(0.24, 1.30, lerp(0.27, 0.23, p)), flat: [t.dir(-0.05, 1, 0), t.dir(0, 0, 1)], rad: 0, pole: t.dir(0.5, -1, -0.1), spread: 4 } }, legs: { L: { u: V(0, -Math.cos(a * D), -Math.sin(a * D)), f: V(0, 0.03, -1), pole: Z, ank: 66 } } }; },
    load: (rig) => ({ at: rig.joint('lumbar').lerp(rig.joint('thoracic'), 0.35), dir: DOWN }) };
}

/** Calf raises. kind: 'machine' | 'smith' | 'single' | 'body' */
export function calfRaise(k, { kind = 'machine', toe = 0 } = {}) {
  const sm = kind === 'smith', one = kind === 'single', own = kind === 'body', yb = 0.115, zb = 0.10; k.add(rbox(0.62, yb, 0.26, 0.014, 3), 'dark', { p: [0, yb / 2, zb + 0.10] }); k.add(rbox(0.60, 0.008, 0.22, 0.003, 1), 'rubber', { p: [0, yb + 0.001, zb + 0.10] });
  const ax = V(0, 0.5, -0.866), qx = new Quaternion().setFromUnitVectors(X, ax), hy = -0.025, hz = 0.20, zB = -0.07; let bar, yoke, st;
  if (sm) bar = smith(k, { z: zB, plates: [0.2] });
  else if (!one && !own) { st = k.stack({ p: [0, 0, 0.74], rot: 180, n: 17, k: 10, h: 1.72 }); yoke = k.part(); for (const s of [-1, 1]) { k.pad(0.12, 0.30, { p: [s * 0.135, 0, 0.0], r: [180, 0, 0], h: 0.075, to: yoke }); k.tube([[s * 0.135, 0.10, -0.08], [s * 0.135, 0.11, 0.24], [s * 0.10, 0.11, 0.60]], { w: 0.05, h: 0.05, bend: 0.05, to: yoke }); const e = (q) => [s * 0.24, hy + ax.y * q, hz + ax.z * q]; k.grip(0.13, { p: e(0), q: qx, to: yoke }); k.tube([[s * 0.135, 0.105, 0.06], [s * 0.24, 0.105, 0.06], e(0.066)], { r: 0.0135, bend: 0.03, mat: 'chrome', to: yoke }); k.tube([[s * 0.33, 0.035, -0.32], [s * 0.33, 0.035, 0.80]], { w: 0.07, h: 0.05, bend: 0 }); k.foot(s * 0.33, -0.28); } k.tube([[-0.33, 0.035, 0.5], [0.33, 0.035, 0.5]], { w: 0.07, h: 0.05, bend: 0 }); }
  else { k.tube([[0.0, 0.02, 0.50], [0.0, 1.22, 0.50], [-0.34, 1.22, 0.50]], { r: 0.02, bend: 0.05 }); if (own) k.tube([[0, 1.22, 0.5], [0.34, 1.22, 0.5]], { r: 0.02, bend: 0 }); k.add(cyl(0.18, 0.022, 36), 'dark', { p: [0, 0.011, 0.50] }); }
  const bell = one ? k.dumbbell(0.075, 0.09) : null, body = (p) => { const r = lerp(-20, 36, p), b = V(0.115, yb + 0.006, zb), a = rolledAnkle(b, r), z = sm ? zB + 0.107 : a.z + lerp(0.02, 0.012, p); return { r, b, t: new Torso(V(0, a.y + Math.sqrt((LEG * 0.9985) ** 2 - (z - a.z) ** 2), z), 1) }; };
  return { stretch: 0, side: one ? 0 : undefined, joint: 'ankle', cam: sm || one || own ? undefined : [1, 1, 0.95],
    pose: (p) => { const q = body(p), t = q.t, B = t.at(0, 1.496, -0.107); let arms; if (sm) arms = { L: { g: V(0.40, B.y, zB), a: V(-1, 0, 0), pole: V(0.1, -1, -0.3), ext: 18, gird: { pro: -12 } } }; else if (one) arms = { L: { ...ARMS_SIDE.L }, R: { g: V(-0.20, 1.22, 0.50), a: V(1, 0, 0), pole: V(-0.4, -1, -0.2), rad: 0.02 } }; else if (own) arms = { L: { g: V(0.20, 1.22, 0.50), a: V(-1, 0, 0), pole: V(0.4, -1, -0.2), rad: 0.02 } }; else arms = { L: { g: V(0.24, t.at(0, 1.525, 0).y + hy, t.p.z + hz), a: ax, pole: V(0.6, -1, 0.1), rad: 0.0165 } };
      return { root: t.root, spine: { f: -2 }, neck: { look: 0 }, arms, legs: { L: rollFoot(q.b, q.r, toe), ...(one ? { R: { u: V(-0.02, -1, 0.10), f: V(0, -0.35, -1), pole: Z, ank: 30 } } : {}) } }; },
    sync: (rig, p) => { const q = body(p); if (bar) { holdBar(bar, rig); bar.position.z = zB; } if (yoke) { yoke.position.set(0, q.t.at(0, 1.525, 0).y, q.t.p.z); st.lift(0.05 + p * 0.10); } if (bell) { const g = grips(rig, 0.0155)[0]; place(bell, g.g, g.a, Y); } },
    load: (rig) => { const s = rig.joint('neck'); return { at: s, dir: DOWN }; } };
}

/** Seated calf raise with a thigh pad on a lever. */
export function seatedCalf(k) {
  const H = 0.47, t0 = sit({ H, z: -0.24, foot: 0.5, w: 0.12 }), t = t0.t, yb = 0.10, zb = 0.235; k.pad(0.34, 0.36, { p: [0, H - SINK, -0.22], h: 0.07 }); k.tube([[0, 0.05, -0.22], [0, H - 0.07, -0.22]], { w: 0.08, h: 0.08, bend: 0 }); base(k, -0.42, 0.66, { w: 0.5 }); k.add(rbox(0.46, 0.03, 0.12, 0.008, 2), 'dark', { p: [0, yb - 0.015, zb + 0.04] }); for (const s of [-1, 1]) k.tube([[s * 0.2, 0.05, zb + 0.05], [s * 0.2, yb - 0.02, zb + 0.05]], { w: 0.04, h: 0.05, bend: 0 });
  const piv = V(0, 0.42, 0.60), arm = k.part(), hh = V(0.17, 0.315, -0.43); arm.position.copy(piv); k.tube([[0, 0.05, 0.60], [0, piv.y, piv.z]], { w: 0.07, h: 0.07, bend: 0 }); k.pad(0.42, 0.13, { p: [0, 0.14, -0.44], r: [180, 0, 0], h: 0.07, to: arm }); k.tube([[0, 0, 0], [0, 0.23, -0.20], [0, 0.23, -0.44]], { w: 0.06, h: 0.06, bend: 0.06, to: arm }); const pg = k.part(arm); pg.position.set(0, 0.02, 0.16); k.tube([[0, 0, 0], [0, 0.02, 0.16]], { w: 0.05, h: 0.05, bend: 0, to: arm }); k.add(cyl(0.024, 0.34, 20), 'chrome', { r: [0, 0, 90], to: pg }); for (const s of [-1, 1]) { k.plate(0.17, 0.04, s * 0.07, pg); } k.tube([[0, 0.23, -0.43], [0, hh.y, hh.z]], { w: 0.04, h: 0.04, bend: 0, to: arm }); k.tube([[-0.245, hh.y, hh.z], [0.245, hh.y, hh.z]], { r: 0.0135, bend: 0, mat: 'chrome', to: arm }); for (const s of [-1, 1]) k.grip(0.125, { p: [s * hh.x, hh.y, hh.z], to: arm });
  const legs = (p) => ({ L: rollFoot(V(0.13, yb + 0.004, zb + 0.02), lerp(-20, 32, p), -4, { pole: V(0.05, 1, 0.4) }) }), turn = (rig) => { const n = rig.joint('knee', 0); return Math.atan2(n.y + 0.072 - piv.y, -(n.z - 0.04 - piv.z)) - Math.atan2(0.14, 0.44); };
  const tab = [0, 0.25, 0.5, 0.75, 1].map((p) => { k.rig.solve({ root: t.root, legs: legs(p) }); return [p, turn(k.rig)]; }), hand = (p) => hh.clone().applyAxisAngle(X, keys(p, tab)).add(piv);
  return { stretch: 0, joint: 'ankle',
    pose: (p) => ({ root: t.root, spine: { f: 4 }, neck: { look: 6 }, arms: { L: { g: hand(p), a: V(-1, 0, 0), pole: V(0.7, -0.4, -1), rad: 0.0165 } }, legs: legs(p) }),
    sync: (rig, p) => { arm.rotation.x = keys(p, tab); },
    load: (rig) => { const n = rig.joint('knee', 0); return { at: V(0, n.y + 0.07, n.z - 0.03), dir: DOWN }; } };
}

/** Shin work: standing against a wall, seated with a tib bar, or seated with a cable. */
export function tibRaise(k, { kind = 'wall' } = {}) {
  const wall = kind === 'wall', bar = kind === 'bar'; let t, heel, back = null, pl, tw, e = V(), rest = null, rr = wall ? [2, -30] : [24, -26];
  if (wall) { t = new Torso(V(0, PEL - 0.115, -0.30), -7); const wz = t.at(0, 1.35, -BACK - 0.01).z; k.add(rbox(1.3, 2.1, 0.05, 0.01, 1), 'dark', { p: [0, 1.05, wz - 0.028] }); heel = V(0.12, 0.002, 0.045); } else { const H = 0.50; t = new Torso(V(0, H + SEAT, -0.42), bar ? -4 : -10); k.pad(0.36, 0.90, { p: [0, H - SINK, -0.34], h: 0.07 }); for (const q of [-0.68, 0.0]) { k.tube([[0, 0.05, q], [0, H - 0.07, q]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[-0.22, 0.035, q], [0.22, 0.035, q]], { w: 0.07, h: 0.05, bend: 0 }); for (const x of [-1, 1]) k.foot(x * 0.19, q); } k.tube([[0, 0.05, -0.68], [0, 0.05, 0.0]], { w: 0.07, h: 0.05, bend: 0 }); back = H; }
  const straightLeg = !wall, ank = straightLeg ? V(0.095, back + SEAT + 0.012 - 0.0, -0.42 + LEG * 0.985) : null; if (bar) { pl = k.part(); k.tube([[-0.18, 0, 0], [0.18, 0, 0]], { r: 0.013, bend: 0, mat: 'chrome', to: pl }); k.roller(0.26, 0.026, { p: [0, 0.055, 0.0], to: pl }); k.roller(0.26, 0.026, { p: [0, -0.03, 0.02], to: pl }); const q = k.part(pl); q.position.set(0, 0, 0.0); q.rotation.y = 0; k.tube([[0, 0, 0], [0, 0.0, 0.12]], { r: 0.013, bend: 0, mat: 'chrome', to: pl }); const g = k.part(pl); g.position.set(0, 0, 0.14); g.rotation.y = Math.PI / 2; k.plate(0.11, 0.03, 0, g); } else if (!wall) tw = k.tower({ p: [0.0, 0, 1.55], rot: 180, h: 0.34 });
  if (straightLeg) k.pad(0.36, 0.13, { p: [0, back + 0.012, -0.42 + LEG - 0.12], h: 0.06 }), k.tube([[0, back - 0.05, -0.42 + LEG - 0.12], [0, 0.05, -0.42 + LEG - 0.12]], { w: 0.06, h: 0.06, bend: 0 }), k.tube([[-0.18, 0.035, -0.42 + LEG - 0.12], [0.18, 0.035, -0.42 + LEG - 0.12]], { w: 0.07, h: 0.05, bend: 0 });
  const foot = (p) => { const r = [lerp(rr[0], rr[1], p) - (straightLeg ? 82 : 0), wall ? -4 : -14, 0]; return { r, p: wall ? ballFromHeel(heel, r) : ballFromAnkle(ank, r) }; };
  return { stretch: 0, joint: 'ankle',
    pose: (p) => { const f = foot(p); return { root: t.root, spine: { f: 2 }, neck: { look: 4 }, arms: { L: wall ? { u: V(0.22, -1, 0.02), f: V(0.12, -1, 0.12), pole: V(0, 0, -1), pron: 60, curl: 0.3, thumb: 0.15 } : 'thigh' }, legs: { L: { p: f.p, r: f.r, pole: wall ? V(0.1, 0, 1) : V(0.1, 1, 0) } } }; },
    sync: (rig, p) => { const f = foot(p), up = footQ(Y, f.r), c = V(0, f.p.y, f.p.z); if (pl) { place(pl, c.addScaledVector(up, 0.032), X, up); } if (tw) { e.copy(c).addScaledVector(up, 0.03); tw.set(e, rest ?? (rest = tw.P.distanceTo(e))); } },
    load: (rig, p) => { const f = foot(p), fw = footQ(Z, f.r), c = V(0, f.p.y, f.p.z); if (tw) return { at: c, dir: tw.P.clone().sub(c).normalize() }; return bar ? { at: c.addScaledVector(fw, 0.1), dir: DOWN } : { at: c, dir: DOWN, ground: true }; } };
}

/** Sissy squat: knees travel far forward, hips stay open. */
export function sissy(k, { plate = true } = {}) {
  k.add(rbox(0.5, 0.03, 0.6, 0.008, 2), 'dark', { p: [0, 0.015, 0.0] }); k.roller(0.34, 0.055, { p: [0, 0.40, -0.115] }); k.roller(0.34, 0.042, { p: [0, 0.137, 0.072] }); for (const s of [-1, 1]) { k.tube([[s * 0.2, 0.03, -0.20], [s * 0.2, 0.40, -0.115], [s * 0.1, 0.40, -0.115]], { w: 0.045, h: 0.045, bend: 0.04 }); k.tube([[s * 0.2, 0.03, 0.072], [s * 0.2, 0.137, 0.072], [s * 0.1, 0.137, 0.072]], { r: 0.014, bend: 0.02 }); } const pl = plate ? k.part() : null; if (pl) k.plate(0.15, 0.036, 0, pl);
  return { stretch: 1, joint: 'knee',
    pose: (p) => { const sh = lerp(1, 16, p), th = lerp(1, 78, p), kn = V(0, 0.03 + ANK + T2 * Math.cos(sh * D), 0.004 + T2 * Math.sin(sh * D)), h = V(0, kn.y + T1 * Math.cos(th * D), kn.z - T1 * Math.sin(th * D)), t = new Torso(h, lerp(0, 22, p)); return { root: t.root, spine: { f: -3 }, neck: { look: 4 }, arms: plate ? { L: 'hug', R: 'hug2' } : { L: 'chest', R: 'chest2' }, legs: { L: { p: V(0.12, 0.031, 0.107), r: [0, -14, 0] } } }; },
    sync: (rig) => { if (pl) hugPlate(pl, rig); }, load: (rig) => ({ at: rig.joint('thoracic'), dir: DOWN, com: true }) };
}

/** Seated hip flexion with a weight on the foot. */
export function hipLift(k) {
  const H = 0.50, s = sit({ H, z: -0.10, foot: 0.46, w: 0.13, pitch: -25 }), t = s.t, kb = k.kettlebell(); k.pad(0.36, 0.90, { p: [0, H - SINK, -0.215], h: 0.07 }); for (const q of [-0.5, 0.10]) { k.tube([[0, 0.05, q], [0, 0.42, q]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[-0.22, 0.035, q], [0.22, 0.035, q]], { w: 0.07, h: 0.05, bend: 0 }); for (const x of [-1, 1]) k.foot(x * 0.19, q); } k.tube([[0, 0.05, -0.5], [0, 0.05, 0.10]], { w: 0.07, h: 0.05, bend: 0 });
  return { stretch: 0, side: 0, joint: 'hip',
    pose: (p) => { const a = lerp(2, 34, p) * D; return { root: t.root, spine: { f: 2 }, neck: { look: 4 }, arms: { L: { g: V(0.150, H - SINK + 0.004, -0.375), flat: [V(1, 0, -0.35), DOWN], rad: 0, pole: V(0.5, 0.2, -1), spread: 4 } }, legs: { L: { u: V(0.05, Math.sin(a), Math.cos(a)), f: V(0, -1, -0.02), pole: Y, ank: -8 }, R: { p: V(-0.13, 0, 0.36), r: [0, 0, 0] } } }; },
    sync: (rig) => { const a = rig.joint('toes', 0); kb.position.set(a.x - 0.03, a.y + 0.035, a.z - 0.045); }, load: (rig) => { const a = rig.joint('toes', 0); a.y -= 0.1; return { at: a, dir: DOWN }; } };
}

/** Cable pull-through: a hinge against a low cable that runs back between the legs. */
export function pullThrough(k) {
  const W = 0.29, tw = k.tower({ p: [0, 0, -1.34], rot: 0, h: 0.2 }), rope = new Rope(k, { from: -1 }), tip = V(); let rest = null;
  const body = (p) => { const h = hipFrom(lerp(1, 12, p), lerp(2, 46, p), { out: 22 }); h.y -= wide(W) * (1 - p); return new Torso(h, lerp(3, 66, p)); };
  return { stretch: 1,
    pose: (p) => { const t = body(p), pose = { root: t.root, spine: { f: -3 }, neck: { f: -lerp(0, 12, p) } }, s = trunk(k, pose).at('thorax', 0.17, PEL + SHO, 0), b = Math.sin(Math.PI * p), g = within(s, V(0.045, lerp(0.80, 0.590, p) - 0.02 * b, lerp(0.165, -0.04, p) + 0.05 * b), 0.622), f = g.clone().sub(s).setX(0).normalize(), away = g.clone().sub(tw.P).setX(0).normalize(), a = V(0, f.z, -f.y).lerp(away, 0.45).normalize(); return { ...pose, arms: { L: { g, a, pole: mix(V(1, 0, 0.35), V(0.8, 0, -0.6), smooth(0, 0.6, p)), rad: 0.0135, gird: { el: -5 } } }, legs: { L: { p: V(W, 0, 0.107), r: [0, 10, 0] } } }; },
    sync: (rig) => { const g = grips(rig, 0.0135); tip.copy(knot(g, tw.P)); rope.set(tip, g); tw.set(tip, rest ?? (rest = tw.P.distanceTo(tip) - 0.02)); },
    load: (rig) => { const c = midGrip(rig, V()); return { at: c, dir: tw.P.clone().sub(c).normalize() }; } };
}

/** Wall sit: thighs level, back against the wall, nothing moves. */
export function wallSit(k) {
  const wz = -0.46, t = new Torso(V(0, ANK + T2 + 0.012, wz + BACK + 0.024), 0), kz = t.p.z + T1; k.add(rbox(1.3, 2.1, 0.05, 0.01, 1), 'dark', { p: [0, 1.05, wz - 0.026] });
  return { stretch: 0, still: true, joint: 'knee',
    pose: (p) => ({ root: t.root, spine: { f: lerp(0, 1.5, p) }, neck: { look: 4 }, arms: { L: { u: V(0.20, -1, 0.05), f: V(0.04, -1, 0.10), pole: V(0.2, 0, -1), pron: 70, curl: 0.25, thumb: 0.15 } }, legs: { L: { p: V(0.15, 0, kz + 0.103), r: [0, 0, 0], pole: V(0.12, 0.4, 1) } } }),
    load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN }) };
}

/** Selector machine for the lower back: the hips stay in the seat, a roller behind the shoulder blades moves. */
export function backMachine(k) {
  const H = 0.52, root = (p) => new Torso(V(0, H + SEAT, 0), lerp(12, -5, p)), bow = (p) => lerp(40, -12, p), up = (p) => chest(root(p), bow(p)), piv = V(0, H + SEAT + 0.13, -0.03), spot = (p, y) => up(p).at(0, y, -0.172).sub(piv), LR = spot(1, 1.40).length();
  const seat = (p) => spot(p, solve1((y) => spot(p, y).length() - LR, 1.22, 1.62)), an = (p) => { const v = seat(p); return Math.atan2(v.z, v.y); }, a1 = an(1), z0 = seat(1), lever = k.part(), st = k.stack({ p: [-0.76, 0, -0.12], rot: 90, n: 14, k: 6, h: 1.62 }); lever.position.copy(piv);
  k.roller(0.40, 0.058, { p: z0.toArray(), to: lever }); for (const s of [-1, 1]) { k.tube([[s * 0.27, 0, 0], [s * 0.27, z0.y, z0.z], [s * 0.18, z0.y, z0.z]], { r: 0.02, bend: 0.05, to: lever }); k.add(cyl(0.052, 0.06, 28), 'dark', { p: [s * 0.27, 0, 0], r: [0, 0, 90], to: lever }); k.tube([[s * 0.31, piv.y, piv.z], [s * 0.31, 0.05, -0.12]], { w: 0.06, h: 0.07, bend: 0 }); k.tube([[s * 0.31, 0.04, -0.12], [0, 0.04, -0.12]], { w: 0.07, h: 0.05, bend: 0 }); k.foot(s * 0.29, -0.12); }
  k.pad(0.34, 0.38, { p: [0, H - SINK, 0.06], h: 0.07 }); k.pad(0.32, 0.15, { p: root(1).at(0, 0.985, -0.112).toArray(), r: [84, 0, 0], h: 0.06 }); k.tube([[0, 0.05, 0.06], [0, H - 0.07, 0.06]], { w: 0.09, h: 0.09, bend: 0 }); k.tube([[0, H - 0.10, 0.02], [0, H - 0.10, -0.22], [0, H + 0.13, -0.20]], { w: 0.06, h: 0.05, bend: 0.05 });
  k.tube([[0, 0.04, -0.12], [0, 0.04, 0.72]], { w: 0.09, h: 0.06, bend: 0 }); k.tube([[-0.72, 0.04, -0.12], [-0.31, 0.04, -0.12]], { w: 0.07, h: 0.05, bend: 0 }); k.tube([[-0.28, 0.035, 0.72], [0.28, 0.035, 0.72]], { w: 0.07, h: 0.05, bend: 0 }); for (const s of [-1, 1]) k.foot(s * 0.24, 0.72); k.add(rbox(0.46, 0.02, 0.34, 0.006, 2), 'dark', { p: [0, 0.075, 0.50] });
  return { stretch: 0, joint: 'spine', cam: [0.9, 1, 0.85],
    pose: (p) => ({ root: root(p).root, spine: { f: bow(p) }, neck: { f: lerp(6, 0, p) }, arms: { L: 'chest', R: 'chest2' }, legs: { L: { p: V(0.13, 0.085, 0.52), r: [0, 0, 0], pole: V(0.1, 1, 0.6) } } }),
    sync: (rig, p) => { lever.rotation.x = an(p) - a1; st.lift(p * 0.34); }, load: (rig, p) => { const v = seat(p), d = v.clone().normalize(); return { at: v.add(piv), dir: V(0, -d.z, d.y) }; } };
}

/** Bar for landmine work: hinged at its origin, sleeve and plates at -Z. */
export function landBar(k, arm, L = 1.86, plates = [0.16]) { k.tube([[0, 0, 0], [0, 0, -L]], { r: 0.0145, bend: 0, mat: 'chrome', to: arm }); k.tube([[0, 0, -L + 0.34], [0, 0, -L - 0.02]], { r: 0.0245, bend: 0, mat: 'chrome', to: arm }); const g = k.part(arm); g.position.set(0, 0, -L + 0.40); g.rotation.y = Math.PI / 2; let x = 0; for (const r of plates) { k.plate(r, 0.04, x, g); x -= 0.042; } }

/** Floor hinge of a landmine. */
export function landBase(k, piv) { k.add(rbox(0.3, 0.02, 0.24, 0.006, 2), 'dark', { p: [piv.x, 0.01, piv.z] }); k.add(cyl(0.03, 0.09, 20), 'dark', { p: [piv.x, 0.055, piv.z] }); }
