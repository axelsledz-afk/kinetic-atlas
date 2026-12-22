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
  constructor(p, pitch, lean = 0, yaw = 0) { this.p = p; this.r = [pitch, yaw, lean]; const f = pitch * D; this.t = V(0, Math.cos(f), Math.sin(f)); this.n = V(0, -Math.sin(f), Math.cos(f)); if (yaw) { this.t.applyAxisAngle(Y, yaw * D); this.n.applyAxisAngle(Y, yaw * D); } this.x = yaw ? V(1, 0, 0).applyAxisAngle(Y, yaw * D) : X; }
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
export function hipFrom(shank, thigh, { out = 25, z = 0.004, y = 0 } = {}) { const c = Math.cos(out * D); return V(0, y + ANK + T2 * Math.cos(shank * D) + T1 * Math.cos(thigh * D), z + T2 * Math.sin(shank * D) * lerp(1, c, 0.5) - T1 * Math.sin(thigh * D) * c); }
/** Torso pitch that keeps a load, carried at (dy, dz) from the pelvis, above `zm`. */
export const leanFor = (hipZ, dy, dz, zm) => solve1((f) => hipZ + dy * Math.sin(f * D) + dz * Math.cos(f * D) - zm, -20, 88);

/** Largest v for which the left arm still reaches its grip almost straight: used to find hanging and stretched positions. */
export const straight = (k, make, lo, hi, side = 0) => (k.rig ? solve1((v) => { k.rig.solve(make(v)); return k.rig.gap[side]; }, lo, hi, 16) : (lo + hi) / 2);

export { V };
