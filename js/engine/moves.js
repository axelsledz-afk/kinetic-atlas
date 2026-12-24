/**
 * Moves: every exercise is a movement pattern plus a few parameters.
 *
 * A pattern receives the equipment kit and returns
 *   pose(p)      the goals for the rig at phase p (0 = start, 1 = other end)
 *   sync(rig, p) puts bars, handles, cables and levers where the body put them
 *   load(rig, p) where the resistance acts and in which direction (for vectors
 *                and for the tension curve)
 *
 * World: metres, Y up, the figure faces +Z, its left side is +X.
 */
import { Matrix4 } from 'three';
import { V } from './kit.js';
import { euler } from './rig.js';

export const D = Math.PI / 180;
export const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), DOWN = V(0, -1, 0);
export const lerp = (a, b, t) => a + (b - a) * t;
export const mix = (a, b, t) => a.clone().lerp(b, t);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rot = (v, axis, deg) => v.clone().applyAxisAngle(axis, deg * D);
/** Piecewise value through [phase, value] keys, eased between them. */
export const keys = (p, ks) => { for (let i = 1; i < ks.length; i++) if (p <= ks[i][0] || i === ks.length - 1) { const [a, x] = ks[i - 1], [b, y] = ks[i], t = clamp((p - a) / (b - a)); return x + (y - x) * t; } return ks[0][1]; };
/** Root of a monotonic function by bisection. */
export const solve1 = (f, lo, hi, n = 26) => { const s = Math.sign(f(lo)) || 1; for (let i = 0; i < n; i++) { const m = (lo + hi) / 2; if (Math.sign(f(m)) === s) lo = m; else hi = m; } return (lo + hi) / 2; };

// --- body landmarks in the standing figure (metres) -------------------------
export const PEL = 0.934, SHO = 0.528, BACK = 0.103, SEAT = 0.086, T1 = 0.4419, T2 = 0.4239, ANK = 0.0693, REACH = 0.628;

/** A torso frame: pelvis position plus pitch; turns standing coordinates into world coordinates. */
export class Torso {
  constructor(p, pitch, lean = 0, yaw = 0) { this.p = p; this.r = [pitch, yaw, lean]; const q = euler(this.r); this.x = V(1, 0, 0).applyQuaternion(q); this.t = V(0, 1, 0).applyQuaternion(q); this.n = V(0, 0, 1).applyQuaternion(q); }
  /** (x, height in the standing figure, depth) → world */
  at(x, y, z) { return this.p.clone().addScaledVector(this.x, x).addScaledVector(this.t, y - PEL).addScaledVector(this.n, z); }
  /** direction in body coordinates → world */
  dir(x, y, z) { return V().addScaledVector(this.x, x).addScaledVector(this.t, y).addScaledVector(this.n, z).normalize(); }
  get root() { return { p: this.p, r: this.r }; }
}

/** Arm by angles: upper-arm direction, elbow hinge, elbow flexion and forearm roll (0 palm up, 90 thumb up, 180 palm down). */
export function bend(u, hinge, flex, roll = 90, more = {}) {
  const h = hinge.clone().addScaledVector(u, -hinge.dot(u)).normalize(), f = rot(u, h, flex), side = rot(f, h, 90);
  return { u, f, a: h.clone().multiplyScalar(-Math.cos(roll * D)).addScaledVector(side, Math.sin(roll * D)), pole: rot(u, h, 90).negate(), ...more };
}
/** Orient an object: local X along `x`, local Y as close as possible to `y`. */
const _m = new Matrix4(), _x = V(), _y = V(), _z = V();
export function place(o, at, x, y) { _x.copy(x).normalize(); _z.crossVectors(_x, y); if (_z.lengthSq() < 1e-6) _z.crossVectors(_x, Math.abs(_x.y) > 0.9 ? Z : Y); _z.normalize(); _y.crossVectors(_z, _x); _m.makeBasis(_x, _y, _z); o.quaternion.setFromRotationMatrix(_m); o.position.copy(at); return o; }

const G = [{ g: V(), a: V(), n: V(), d: V() }, { g: V(), a: V(), n: V(), d: V() }], _t = V(), _u = V();
export const grips = (rig, rad) => { rig.grip(0, G[0], rad); rig.grip(1, G[1], rad); return G; };
export const midGrip = (rig, out = V()) => { grips(rig); return out.copy(G[0].g).add(G[1].g).multiplyScalar(0.5); };

/** Bar held in both hands: centre between the grips, axis from right to left. */
export function holdBar(bar, rig, up = Y, dy = 0) { const g = grips(rig); _t.copy(g[0].g).add(g[1].g).multiplyScalar(0.5); _u.copy(g[0].g).sub(g[1].g); place(bar, _t, _u, up); if (dy) bar.position.addScaledVector(_y, dy); return bar; }
/** Dumbbells: one per hand, handle in the fist. */
export function holdBells(list, rig) { const g = grips(rig, 0.0155); list.forEach((o, i) => { if (o) place(o, g[i].g, g[i].a, Math.abs(g[i].a.y) > 0.9 ? Z : Y); }); }
/** Cable handle: grip in the fist, ring pointing at the pulley. Returns the ring's position. */
export function holdHandle(o, g, a, pulley, out = V()) { _u.copy(pulley).sub(g).normalize(); place(o, g, a, _u); return out.set(0, o.userData.top, 0).applyQuaternion(o.quaternion).add(o.position); }

const gravity = (at) => ({ at, dir: DOWN });
export const handLoad = (rig) => gravity(midGrip(rig));

// --- standing and sitting ----------------------------------------------------
/** Standing: feet `w` from the midline, knees a little soft. */
export function stand({ w = 0.13, knee = 6, pitch = 0, z = 0, y = 0, yaw = 0, toe = 0 } = {}) {
  const drop = (T1 + T2) * (1 - Math.cos(knee * D / 2)), t = new Torso(V(0, PEL - 0.004 - drop - (w > 0.16 ? (w - 0.16) * 0.22 : 0) + y, z), pitch, 0, yaw);
  return { t, legs: { L: { p: V(w, y, z + 0.107), r: [0, toe, 0] } } };
}
/** Sitting on a surface at height H. The back leans by `pitch` (negative = backwards). */
export function sit({ H = 0.46, z = 0, pitch = 0, w = 0.17, foot = 0.42, fy = 0, toe = 0, fp = 0 } = {}) { const t = new Torso(V(0, H + SEAT, z), pitch); return { t, legs: { L: { p: V(w, fy, z + foot), r: [fp, toe, 0] } } }; }

/** Squat geometry in the side view: ankle and hip angles in, pelvis out. */
export function hipFrom(shank, thigh, { out = 25, z = 0.004, y = 0 } = {}) { const c = Math.cos(out * D), a = V(0, y + ANK, z), n = V(0, a.y + T2 * Math.cos(shank * D), z + T2 * Math.sin(shank * D) * lerp(1, c, 0.5)), h = V(0, n.y + T1 * Math.cos(thigh * D), n.z - T1 * Math.sin(thigh * D) * c); h.knee = n; h.ankle = a; return h; }
/** Outline of the front of the leg: [share of the way up, distance from the bone axis]. */
const SHIN = [[0, 0.03], [0.12, 0.018], [0.3, 0.024], [0.5, 0.034], [0.7, 0.044], [0.82, 0.056], [1, 0.063]], QUAD = [[0, 0.063], [0.12, 0.073], [0.25, 0.08], [0.45, 0.087], [0.6, 0.085], [0.7, 0.076], [0.85, 0.064], [1, 0.062]];
/** How far forward a bar must stay at height y to clear shins, knees and thighs. `hip` comes from hipFrom. */
export function clearLegs(hip, y, gap = 0.019) { const { knee: n, ankle: a } = hip, low = y < n.y, [p, q, tab] = low ? [a, n, SHIN] : [n, hip, QUAD], t = (y - p.y) / (q.y - p.y); if (t < 0 || t > 1.12) return -9; const c = (q.y - p.y) / Math.hypot(q.y - p.y, q.z - p.z); return lerp(p.z, q.z, t) + (keys(clamp(t), tab) + gap) / Math.max(0.35, c); }

/** The trunk in a given posture: points and directions of the standing figure in world space, per bone ('pelvis', 'thorax', 'head'). */
export function trunk(k, pose) { const r = k.rig; r.trunk(pose); return { at: (b, x, y, z) => r.at(b, V(x, y, z)), dir: (b, x, y, z) => V(x, y, z).normalize().applyQuaternion(r.q[r.idx[b]]) }; }
/** Two-bone limb: directions of its upper and lower part so that the far joint lands on `to`. */
export function limb(from, to, pole, l1 = T1, l2 = T2) { const d = to.clone().sub(from), l = clamp(d.length(), Math.abs(l1 - l2) + 0.02, (l1 + l2) * 0.9995); d.normalize(); const c = (l1 * l1 + l * l - l2 * l2) / (2 * l1 * l), o = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(), u = d.clone().multiplyScalar(c).addScaledVector(o, Math.sqrt(Math.max(0, 1 - c * c))); return { u, f: d.clone().multiplyScalar(l).addScaledVector(u, -l1).normalize(), pole: pole.clone() }; }
/** A free leg whose ankle goes to a point; side 0 = left. */
export const legTo = (k, pose, side, ankle, pole, more = {}) => ({ ...limb(trunk(k, pose).at('pelvis', side ? -0.0913 : 0.0913, 0.934, -0.0006), ankle, pole), ...more });
/** Foot on its toes with the heel up: goal for the leg, and where the ankle ends up. */
export const onToes = (x, y, z, pitch = 80, more = {}) => { const c = Math.cos(pitch * D), s = Math.sin(pitch * D); return { leg: { p: V(x, y, z), r: [pitch, 0, 0], pole: V(0, -1, 0.2), ...more }, ankle: V(x - 0.0415, y + 0.0206 + 0.0487 * c + 0.1028 * s, z + 0.0487 * s - 0.1028 * c) }; };
/** Arm that hangs from the shoulder to a point `x` beside the midline and `z` in front of it. */
export const hang = (s, x, z, more = {}) => { const u = V(x - s.x, -Math.sqrt(Math.max(0.05, 0.392 - (x - s.x) ** 2 - (z - s.z) ** 2)), z - s.z).normalize(); return { u, f: u.clone().add(V(0, 0, 0.06)).normalize(), pole: V(Math.sign(x) * 0.3, 0, -1), a: Z, ...more }; };
/** Lying on the right side: head on the outstretched lower arm, knees soft. `over` is a resting top leg. */
export const sideRest = (k) => { const b = { root: { p: V(0, 0.190, 0), r: [0, 0, -85] }, neck: { l: -8 } }, foot = { ank: 14, yaw: -24 }; return { ...b, under: { u: V(-0.98, -0.035, 0.2), f: V(-0.72, 0.05, 0.7), pole: V(0, 0, -1), pron: 70, curl: 0.15 }, lower: legTo(k, b, 1, V(0.80, 0.092, -0.05), Z, foot), over: legTo(k, b, 0, V(0.79, 0.176, -0.02), Z, foot) }; };
/** Grips of a pose, worked out beforehand: for handles that must sit exactly in the hands. */
export const probe = (k, pose, rad) => { k.rig.solve(pose); return grips(k.rig, rad).map((g) => ({ g: g.g.clone(), a: g.a.clone(), n: g.n.clone(), d: g.d.clone() })); };
/** Plate hugged to the chest, under the hands of the resting places 'hug' and 'hug2'. */
export const hugPlate = (pl, rig) => { const q = rig.q[rig.idx.thorax]; place(pl, rig.at('thorax', V(0, 1.335, 0.171)), V(0, 0, 1).applyQuaternion(q), V(0, 1, 0).applyQuaternion(q)); };
/** Value v for which get(rig) hits `want` in the pose make(v). */
export const fit = (k, make, get, want, lo, hi) => solve1((v) => { k.rig.solve(make(v)); return get(k.rig) - want; }, lo, hi, 18);
/** The same for a whole movement: p → v. make(v, p) builds the pose. */
export const track = (k, make, get, want, lo, hi, n = 8) => { const T = Array.from({ length: n + 1 }, (_, i) => fit(k, (v) => make(v, i / n), get, typeof want === 'function' ? want(i / n) : want, lo, hi)); return (p) => { const q = clamp(p) * n, i = Math.min(n - 1, Math.floor(q)); return lerp(T[i], T[i + 1], q - i); }; };
/** Shoulder bridge: upper back and head stay on the floor. at(p) gives the pitch of the pelvis `a`, the spine `f` and where the shoulders lie `z`. */
export function bridge(k, at, y = 0.011) {
  const low = (r, bone, pts) => Math.min(...pts.map(([h, z]) => r.at(bone, V(0, h, z)).y)), BK = [[1.28, -0.096], [1.32, -0.108], [1.36, -0.105], [1.40, -0.099], [1.44, -0.101], [1.48, -0.095], [1.52, -0.080], [1.55, -0.060]], HD = [[1.62, -0.066], [1.66, -0.09], [1.70, -0.102], [1.74, -0.099]];
  const make = (n, p) => { const { a, f = 0, z = 0 } = at(p), pose = { root: { p: V(0, 0, 0), r: [a, 0, 0] }, spine: { f }, neck: { f: n } }; k.rig.trunk(pose); const s = k.rig.at('thorax', V(0, PEL + SHO, 0)); pose.root.p.set(0, y - low(k.rig, 'thorax', BK), z - s.z); return pose; }, nk = track(k, make, (r) => low(r, 'head', HD), y, -20, 60, 6);
  return (p) => make(nk(p), p);
}
/** Keep a goal for the hand within reach r of the shoulder s. */
export const within = (s, g, r = 0.60) => { const d = g.clone().sub(s), l = d.length(); return l > r ? s.clone().addScaledVector(d, r / l) : g; };
/** Knot of a triceps rope: `l` = length of each half. */
export const knot = (g, pulley, l = 0.31) => { const c = g[0].g.clone().add(g[1].g).multiplyScalar(0.5), h = g[0].g.distanceTo(g[1].g) / 2; return c.add(pulley.clone().sub(c).setLength(Math.sqrt(Math.max(0.012, l * l - h * h)))); };

/** Torso pitch that keeps a load, carried at (dy, dz) from the pelvis, above `zm`. */
export const leanFor = (hipZ, dy, dz, zm) => solve1((f) => hipZ + dy * Math.sin(f * D) + dz * Math.cos(f * D) - zm, -20, 88);

/** Largest v for which the left arm still reaches its grip almost straight: used to find hanging and stretched positions. */
export const straight = (k, make, lo, hi, side = 0) => (k.rig ? solve1((v) => { k.rig.solve(make(v)); return k.rig.gap[side]; }, lo, hi, 16) : (lo + hi) / 2);

export { V };
