/** Raises, flies, curls and triceps work: movements round one joint. */
import { V, D, X, Y, Z, DOWN, Torso, lerp, mix, rot, smooth, stand, sit, bend, holdBar, holdBells, holdHandle, handLoad, midGrip, grips, place, BACK, SEAT, SHO, PEL } from './moves.js';
import { bench, seatStation, crossover, preacher, base, upright } from './gym.js';
import { hinge, ropeAxis } from './moves-pull.js';
import { cyl, rbox, Rope } from './kit.js';

const HIP = (rot0 = 0) => ({ u: V(-0.42, -1, -0.28), f: V(0.55, -0.62, 0.52), pole: V(-1, 0, -0.6), pron: 80, curl: 0.55, thumb: 0.3, ext: rot0 });   // free hand on the hip (right arm)

/** Where the body is while the arms work. `t` turns body directions into world directions. */
const BODY = {
  stand: (k, o) => { const s = stand({ w: 0.14, knee: 10, pitch: o.lean ?? 2, yaw: 0 }); return { t: s.t, legs: s.legs }; },
  split: (k, o) => { const t = new Torso(V(0, 0.885, 0), o.lean ?? 10); return { t, legs: { L: { p: V(0.12, 0, 0.36), r: [0, 0, 0] }, R: { p: V(-0.12, 0, -0.14), r: [18, 0, 0] } } }; },
  lean: (k, o) => { const s = stand({ w: 0.12, knee: 8 }), a = o.lean ?? 14; return { t: new Torso(V(-0.02, s.t.p.y - 0.02, 0), 0, a), legs: { L: { p: V(0.05, 0, 0.107), r: [0, 0, 0] }, R: { p: V(-0.12, 0, 0.107), r: [0, 0, 0] } }, leanDeg: a }; },
  hinge: (k, o) => hinge(o.lean ?? 74, { shank: 10, thigh: 38, w: 0.15 }),
  seat: (k, o) => { const s = sit({ H: 0.46, foot: 0.46, w: 0.2, pitch: o.lean ?? 0 }); if (o.bare) { k.pad(0.34, 0.9, { p: [0, 0.464, 0.05], h: 0.065 }); for (const q of [-0.26, 0.36]) { k.tube([[0, 0.05, q], [0, 0.39, q]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[-0.22, 0.035, q], [0.22, 0.035, q]], { w: 0.07, h: 0.05, bend: 0 }); for (const x of [-1, 1]) k.foot(x * 0.19, q); } k.tube([[0, 0.05, -0.26], [0, 0.05, 0.36]], { w: 0.07, h: 0.05, bend: 0 }); } return s; },
  upright: (k, o) => { const th = o.th ?? 78, t = new Torso(V(0, 0.46 + SEAT, 0.05), th - 90); bench(k, t, {}); return { t, legs: { L: { p: V(0.22, 0, 0.51), r: [0, 6, 0], pole: V(0.3, 0.4, 1) } } }; },
  supine: (k, o) => { const th = o.th ?? 0, H = 0.43, t = new Torso(V(0, H + (th > 12 ? SEAT + 0.02 : BACK), 0.30), th - 90); bench(k, t, { flat: th < 12 }); return { t, legs: { L: { p: V(0.25, 0, 0.30 + (th > 12 ? 0.45 : 0.42)), r: [0, 6, 0], pole: V(0.35, 0.4, 1) } } }; },
  prone: (k, o) => { // chest on an incline bench
    const th = o.th ?? 40, t = new Torso(V(0, 0.86 - 0.0035 * th * 0, -0.36), 90 - th), c = (y) => t.at(0, y, 0.15), mid = c(1.30); k.pad(0.27, 0.74, { p: [mid.x, mid.y, mid.z], r: [-th, 0, 0], h: 0.065 }); const a = t.at(0, 0.98, 0.24), b = t.at(0, 1.60, 0.24); k.tube([a.toArray(), b.toArray()], { w: 0.05, h: 0.05, bend: 0 }); k.tube([t.at(0, 1.42, 0.25).toArray(), [0, 0.06, t.at(0, 1.42, 0.25).z + 0.02]], { w: 0.06, h: 0.06, bend: 0 }); base(k, -0.36, b.z + 0.05, { w: 0.5 }); k.tube([a.toArray(), [0, 0.06, a.z - 0.04]], { w: 0.06, h: 0.06, bend: 0 }); return { t, legs: { L: { p: V(0.17, 0, -0.72), r: [34, 0, 0], toe: 25, pole: V(0.1, 0, 1) } } }; },
};

/**
 * One arc of the upper arm from direction s to direction e (left arm, body axes).
 * bendTo +1: elbows bend in the direction of travel, -1: they trail behind it.
 */
export function arc(k, o) {
  const { s, e, flex = [16, 12], bendTo = 1, axis, load = 'db', body = 'stand', pulley, one = false, gird0 = {}, gird1 = {}, spine = 0, knob = 0.055, w0 = 0.075, ext = 0, look = 0, stretch = 0, gear } = o;
  const B = BODY[body](k, o), t = B.t, S0 = V(...s).normalize(), E0 = V(...e).normalize(), ax = S0.clone().cross(E0).normalize(), ang = S0.angleTo(E0) / D, wd = (v) => t.dir(v.x, v.y, v.z);
  const dirAt = (p) => rot(S0, ax, ang * p), hin = wd(ax).multiplyScalar(bendTo), gA = Array.isArray(axis) ? axis.map((v) => V(...v)) : null;
  const bells = load === 'db' ? [k.dumbbell(knob, w0), one ? null : k.dumbbell(knob, w0)] : null, H = load === 'cable' ? [k.dhandle(), one ? null : k.dhandle()] : null, bar = load === 'bar' ? k.straightbar(0.5) : null, rope = load === 'rope' ? new Rope(k) : null;
  let tw = []; const P = pulley ? V(...pulley) : null;
  if (P && (load === 'cable') && !one) { const c = crossover(k, { h: P.y, z: P.z, x: Math.abs(P.x) + 0.115 }); tw = P.x > 0 ? [c.L, c.R] : [c.R, c.L]; } else if (P && load === 'cable') { tw = [k.tower({ p: [P.x + Math.sign(P.x) * 0.115 * (Math.abs(P.x) > 0.3 ? 1 : 0), 0, P.z + (Math.abs(P.x) > 0.3 ? 0 : Math.sign(P.z) * 0.115)], rot: Math.abs(P.x) > 0.3 ? (P.x > 0 ? -90 : 90) : (P.z > 0 ? 180 : 0), h: P.y })]; } else if (P) tw = [k.tower({ p: [0, 0, P.z + Math.sign(P.z) * 0.115], rot: P.z > 0 ? 180 : 0, h: P.y })];
  const ends = [V(), V()], rest = [null, null], mk = (p) => { const u = wd(dirAt(p)), a = gA ? wd(mix(gA[0], gA[1] || gA[0], p)) : null, gd = {}; for (const n of ['el', 'pro', 'up', 'tilt']) gd[n] = lerp(gird0[n] || 0, gird1[n] || 0, p); return bend(u, hin, lerp(flex[0], flex[1], p), 90, { ...(a ? { a } : {}), ext, gird: gd, rad: load === 'rope' ? 0.0135 : 0.0155 }); };
  const G = gear ? gear(k, { t, dirAt, wd, B }) : null;
  return { stretch, side: one ? 0 : undefined, free: load === 'db', cam: o.cam,
    pose: (p) => ({ root: t.root, spine: { f: spine, l: B.leanDeg ? -B.leanDeg * 0.0 : 0 }, neck: body === 'supine' || body === 'prone' ? { f: body === 'prone' ? -12 : 4 } : { look }, arms: { L: mk(p), ...(one ? { R: o.brace || HIP() } : {}) }, legs: B.legs }),
    sync: (rig, p) => { const g = grips(rig, 0.0155); if (bells) holdBells(bells, rig); if (H) H.forEach((h, i) => { if (!h) return; const end = holdHandle(h, g[i].g, g[i].a, tw[i].P, ends[i]); tw[i].set(end, rest[i] ?? (rest[i] = o.slack ?? tw[i].P.distanceTo(end))); });
      if (bar) { const c = midGrip(rig, V()); place(bar, c, X, tw[0].P.clone().sub(c)); ends[0].set(0, bar.userData.top, 0).applyQuaternion(bar.quaternion).add(bar.position); tw[0].set(ends[0], rest[0] ?? (rest[0] = tw[0].P.distanceTo(ends[0]))); }
      if (rope) { const c = midGrip(rig, V()); ends[0].copy(c).add(tw[0].P.clone().sub(c).setLength(0.24)); rope.set(ends[0], [[g[0].g, ropeAxis(ends[0], g[0].g)], [g[1].g, ropeAxis(ends[0], g[1].g)]]); tw[0].set(ends[0], rest[0] ?? (rest[0] = tw[0].P.distanceTo(ends[0]))); }
      G?.sync?.(rig, p, g); },
    load: G?.load || ((rig) => { const g = grips(rig, 0.0155); if (load === 'db') return { at: one ? g[0].g.clone() : (o.show ? g[0].g.clone() : g[0].g.clone()), dir: DOWN, both: !one }; const c = load === 'cable' ? g[0].g.clone() : midGrip(rig, V()); return { at: c, dir: tw[0].P.clone().sub(c).normalize(), both: load === 'cable' && !one }; }) };
}

/** Pec deck and its reverse: levers that swing round a vertical axis at the shoulders. */
export function pecDeck(k, { reverse = false } = {}) {
  const pitch = reverse ? 4 : -4, t0 = sit({ H: 0.5, pitch, foot: 0.44, w: 0.22 }), t = t0.t, sy = 0.5, dir = reverse ? 1 : -1, sh = t.at(0.17, PEL + SHO, 0), yH = sh.y - (reverse ? 0.03 : 0.05), zt = reverse ? 0.62 : -0.62;
  if (reverse) { k.pad(0.34, 0.36, { p: [0, sy + 0.004, 0.0], h: 0.07 }); const c = t.at(0, 1.29, 0.152); k.pad(0.26, 0.46, { p: c.toArray(), r: [-86, 0, 0], h: 0.07 }); k.tube([[0, 0.05, 0.02], [0, sy - 0.07, 0.02]], { w: 0.08, h: 0.08, bend: 0 }); k.tube([[0, c.y - 0.02, c.z + 0.09], [0, c.y - 0.02, zt - 0.02]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[0, 0.04, -0.3], [0, 0.04, zt]], { w: 0.09, h: 0.06, bend: 0 }); k.tube([[-0.3, 0.035, -0.3], [0.3, 0.035, -0.3]], { w: 0.07, h: 0.05, bend: 0 }); for (const s of [-1, 1]) k.foot(s * 0.26, -0.3); }
  const st = reverse ? k.stack({ p: [0, 0, 0.92], rot: 180, n: 15, k: 6, h: 1.7 }) : seatStation(k, t, { back: [0.98, 1.66], bw: 0.27, stackAt: [0, 0, -0.92], k: 6, h: 1.7 }).st;
  const yT = 1.96, pv = V(0.19, yT, sh.z), R = 0.60, th = reverse ? [100, -8] : [-14, 102];   // angle: 0 = straight out to the side, 90 = to the front
  k.tube([[0, 0.05, zt], [0, yT + 0.05, zt], [0, yT + 0.05, pv.z]], { w: 0.09, h: 0.09, bend: 0.12 }); k.tube([[-0.24, yT + 0.05, pv.z], [0.24, yT + 0.05, pv.z]], { w: 0.09, h: 0.07, bend: 0 });
  const arms = [1, -1].map((s) => { const g = k.part(); g.position.set(s * pv.x, yT, pv.z); k.add(cyl(0.05, 0.08, 28), 'dark', { p: [0, -0.01, 0], to: g }); k.tube([[0, -0.03, 0], [s * R, -0.03, 0], [s * R, yH - yT - 0.16, 0]], { r: 0.022, bend: 0.12, to: g }); k.grip(0.2, { p: [s * R, yH - yT, 0], r: [0, 0, 90], rad: 0.024, to: g }); return g; });
  const ang = (p) => lerp(th[0], th[1], p), at = (p) => V(pv.x + R * Math.cos(ang(p) * D), yH, pv.z + R * Math.sin(ang(p) * D));
  return { stretch: 0, cam: [0.95, 1, 0.92],
    pose: (p) => ({ root: t.root, spine: { f: reverse ? 0 : -5 }, neck: { look: 0 }, arms: { L: { g: at(p), a: Y, pole: reverse ? V(0.6, -0.25, -1 + p) : V(0.5, -0.55, -1), rad: 0.024, gird: reverse ? { pro: lerp(12, -8, p) } : { pro: lerp(-8, 6, p) } } }, legs: t0.legs }),
    sync: (rig, p) => { arms.forEach((g, i) => { g.rotation.y = (i ? 1 : -1) * ang(p) * D; }); st.lift(p * 0.42); },
    load: (rig, p) => { const a = ang(p) * D, s = reverse ? 1 : -1; return { at: at(p), dir: V(Math.sin(a) * s * -1, 0, Math.cos(a) * s).multiplyScalar(1), both: true }; }, dirSign: dir };
}

/** Seated lateral raise machine: pads on the elbows. */
export function lateralMachine(k) {
  const t0 = sit({ H: 0.5, pitch: -3, foot: 0.44, w: 0.2 }), t = t0.t, { st } = seatStation(k, t, { back: [1.0, 1.60], stackAt: [0, 0, -0.74], k: 5 }), sh = t.at(0.171, PEL + SHO - 0.004, 0), R = 0.29;
  const arms = [1, -1].map((s) => { const g = k.part(); g.position.set(s * sh.x, sh.y, sh.z); k.add(cyl(0.042, 0.07, 28), 'dark', { p: [0, 0, -0.20], r: [90, 0, 0], to: g }); k.tube([[0, 0, -0.20], [s * (R + 0.02), -0.02, -0.20], [s * (R + 0.06), 0.09, -0.02]], { r: 0.02, bend: 0.06, to: g }); k.roller(0.2, 0.05, { p: [s * (R - 0.02), 0.098, 0.06], r: [0, 90, 0], to: g }); k.tube([[s * (R + 0.02), 0.09, -0.12], [s * (R + 0.02), 0.09, 0.2], [s * (R + 0.0), 0.0, 0.26]], { r: 0.012, bend: 0.03, mat: 'chrome', to: g }); return g; });
  k.tube([[0, 0.05, -0.55], [0, sh.y, -0.55], [0, sh.y, -0.36]], { w: 0.08, h: 0.08, bend: 0.1 }); k.tube([[-sh.x, sh.y, sh.z - 0.24], [sh.x, sh.y, sh.z - 0.24]], { w: 0.06, h: 0.06, bend: 0 }); k.tube([[0, sh.y, -0.34], [0, sh.y, sh.z - 0.24]], { w: 0.06, h: 0.06, bend: 0 });
  const an = (p) => lerp(-76, 2, p);
  return { stretch: 0, cam: [0.9, 1, 1],
    pose: (p) => { const a = an(p) * D, u = V(Math.cos(a), Math.sin(a), 0.05), h = V(Math.sin(a), -Math.cos(a), 0); return { root: t.root, neck: { look: 0 }, arms: { L: bend(u, h, 88, 90, { curl: 0.8, gird: { el: 4 * p } }) }, legs: t0.legs }; },
    sync: (rig, p) => { const c = rig.joint('shoulder', 0), e = rig.joint('elbow', 0), a = Math.atan2(e.y - c.y, e.x - c.x); arms[0].rotation.z = a; arms[1].rotation.z = -a; arms[0].position.copy(c); arms[1].position.set(-c.x, c.y, c.z); st.lift(p * 0.36); },
    load: (rig) => { const c = rig.joint('shoulder', 0), e = rig.joint('elbow', 0), d = e.clone().sub(c).normalize(); return { at: e.addScaledVector(d, -0.02), dir: V(d.y, -d.x, 0), both: true }; } };
}

/** Dumbbell row with the chest on an incline bench. */
export function proneRow(k, { th = 38 } = {}) {
  const B = BODY.prone(k, { th }), t = B.t, bells = [k.dumbbell(0.068, 0.085), k.dumbbell(0.068, 0.085)], s = t.at(0.17, PEL + SHO, 0), A = V(0.215, s.y - 0.61, s.z + 0.03), E = t.at(0.30, 1.13, 0.0);
  return { stretch: 0, free: true,
    pose: (p) => ({ root: t.root, spine: { f: lerp(2, -5, p) }, neck: { f: -12 }, arms: { L: { g: mix(A, E, p), a: mix(V(-0.7, 0, 0.7), V(-0.3, 0, 1), p).normalize(), pole: V(0.8, 0.9, -0.5), rad: 0.0155, gird: { pro: lerp(15, -14, p) } } }, legs: B.legs }),
    sync: (rig) => holdBells(bells, rig), load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN, both: true }) };
}

/** Curls: the upper arm stays (nearly) still, the elbow bends. Directions are world directions of the left arm. */
export function curl(k, o = {}) {
  const { u = [[0.06, -1, -0.02], [0.06, -1, 0.10]], flex = [10, 135], roll = 0, load = 'db', body = 'stand', pulley, one = false, ext = 0, twist = 0, spine = 0, look = 0, gear, knob = 0.058, brace, fixA = false, inward = 0 } = o, hin = rot(V(-1, 0, 0), Y, -inward);
  const B = BODY[body] ? BODY[body](k, o) : o.make(k), t = B.t, bells = load === 'db' ? [k.dumbbell(knob, 0.072), one ? null : k.dumbbell(knob, 0.072)] : null, bar = load === 'bar' ? k.barbell({ plates: [0.14], len: 1.8 }) : load === 'ez' ? k.barbell({ ez: true, len: 1.2, plates: [0.14] }) : load === 'cbar' ? k.straightbar(0.5) : null, H = load === 'cable' ? k.dhandle() : null, rope = load === 'rope' ? new Rope(k) : null;
  const P = pulley ? V(...pulley) : null, tw = P ? k.tower({ p: [P.x, 0, P.z + Math.sign(P.z) * 0.115], rot: P.z > 0 ? 180 : 0, h: P.y }) : null, end = V(); let rest = null; const G = gear ? gear(k, { t, B }) : null, U0 = V(...u[0]).normalize(), U1 = V(...u[1]).normalize();
  const rigid = bar && !fixA;
  return { stretch: o.stretch ?? 0, side: one ? 0 : undefined, free: !tw && !G, cam: o.cam,
    pose: (p) => { const uu = U0.clone().lerp(U1, p).normalize(), r = lerp(roll + twist, roll, smooth(0.05, 0.6, p)); const arm = bend(uu, hin, lerp(flex[0], flex[1], p), r, { ext: Array.isArray(ext) ? lerp(ext[0], ext[1], p) : ext, rad: load === 'rope' ? 0.0135 : 0.0145, gird: { el: 0, pro: o.pro || 0 } }); if (rigid) arm.a = V(roll > 90 ? -1 : 1, 0, 0); if (load === 'ez') arm.a = V(roll > 90 ? -1 : 0.95, roll > 90 ? 0.1 : -0.0, 0).normalize();
      return { root: t.root, spine: { f: spine }, neck: B.neck || (body === 'supine' || body === 'upright' ? {} : { look }), arms: { L: arm, ...(one ? { R: brace || HIP() } : {}) }, legs: B.legs }; },
    sync: (rig, p) => { const g = grips(rig, load === 'rope' ? 0.0135 : 0.0145); if (bells) holdBells(bells, rig);
      if (bar && load !== 'cbar') { const f = g[0].d.clone().add(g[1].d); holdBar(bar, rig, load === 'ez' ? f.negate() : Y); }
      if (load === 'cbar') { const c = midGrip(rig, V()); place(bar, c, X, tw.P.clone().sub(c)); end.set(0, bar.userData.top, 0).applyQuaternion(bar.quaternion).add(bar.position); tw.set(end, rest ?? (rest = tw.P.distanceTo(end))); }
      if (H) { holdHandle(H, g[0].g, g[0].a, tw.P, end); tw.set(end, rest ?? (rest = tw.P.distanceTo(end))); }
      if (rope) { const c = midGrip(rig, V()), v = tw.P.clone().sub(c), l = Math.max(0.16, 0.30 - Math.abs(g[0].g.x - g[1].g.x) * 0.3); end.copy(c).add(v.setLength(l)); rope.set(end, [[g[0].g, ropeAxis(end, g[0].g)], [g[1].g, ropeAxis(end, g[1].g)]]); tw.set(end, rest ?? (rest = tw.P.distanceTo(end))); }
      G?.sync?.(rig, p, g); },
    load: G?.load || ((rig) => { const g = grips(rig, 0.0145), c = one || load === 'db' ? g[0].g.clone() : midGrip(rig, V()); return { at: c, dir: tw ? tw.P.clone().sub(c).normalize() : DOWN, both: load === 'db' && !one }; }) };
}
const seatPreacher = (k) => { const t0 = sit({ H: 0.45, z: -0.16, pitch: 10, foot: 0.40, w: 0.26 }), t = t0.t, sh = t.at(0.17, PEL + SHO, 0); preacher(k, { y: sh.y - 0.10, z: sh.z + 0.09, tilt: 50, seatY: 0.45, seatZ: -0.16 }); return { t, legs: t0.legs, neck: { look: 14 } }; };
/** Preacher curl on a bench, or on a machine with a lever and stack. */
export function preacherCurl(k, { machine = false } = {}) {
  const gear = machine ? (kk, { t }) => { const sh = t.at(0.17, PEL + SHO, 0), d = V(0, -Math.sin(50 * D), Math.cos(50 * D)), e = sh.clone().addScaledVector(d, 0.292), g = kk.part(); g.position.set(0, e.y, e.z); const L = 0.335; for (const s of [-1, 1]) { kk.add(cyl(0.05, 0.05, 28), 'dark', { p: [s * 0.33, 0, 0], r: [0, 0, 90], to: g }); kk.tube([[s * 0.33, 0, 0], [s * 0.33, 0, L], [0, 0, L]], { r: 0.017, bend: 0.06, to: g }); kk.tube([[s * 0.33, e.y, e.z], [s * 0.33, 0.05, e.z + 0.03]], { w: 0.055, h: 0.055, bend: 0 }); kk.grip(0.13, { p: [s * 0.2, 0, L], rad: 0.021, to: g }); } const st = kk.stack({ p: [0, 0, e.z + 0.62], rot: 180, n: 13, k: 5, h: 1.5 }); kk.tube([[0, 0.04, e.z + 0.03], [0, 0.04, e.z + 0.6]], { w: 0.08, h: 0.05, bend: 0 }); kk.tube([[-0.33, 0.04, e.z + 0.03], [0.33, 0.04, e.z + 0.03]], { w: 0.07, h: 0.05, bend: 0 });
    let a = 0; return { sync: (rig, p) => { const m = midGrip(rig, V()), c = rig.joint('elbow', 0); g.position.set(0, c.y, c.z); a = Math.atan2(m.y - c.y, m.z - c.z); g.rotation.x = -a; st.lift(p * 0.34); }, load: (rig) => { const m = midGrip(rig, V()), c = rig.joint('elbow', 0), f = V(0, m.y - c.y, m.z - c.z).normalize(); return { at: m, dir: V(0, -f.z, f.y) }; } }; } : null;
  const dv = [0.0, -Math.sin(50 * D), Math.cos(50 * D)];
  return curl(k, { make: seatPreacher, body: '-', u: [dv, dv], flex: [12, machine ? 128 : 122], load: machine ? 'none' : 'ez', gear, spine: 8, cam: machine ? [0.9, 1, 0.92] : undefined, pro: 6 });
}
/** Seated concentration curl with the elbow against the inner thigh. */
export function concentrationCurl(k) {
  const make = (kk) => { const s = sit({ H: 0.46, foot: 0.36, w: 0.34, pitch: 34 }); s.legs.L.r = [0, 14, 0]; s.legs.L.pole = V(0.8, 0.5, 1); kk.pad(0.34, 0.9, { p: [0, 0.464, -0.12], h: 0.065 }); for (const q of [-0.45, 0.12]) { kk.tube([[0, 0.05, q], [0, 0.39, q]], { w: 0.07, h: 0.07, bend: 0 }); kk.tube([[-0.2, 0.035, q], [0.2, 0.035, q]], { w: 0.07, h: 0.05, bend: 0 }); for (const x of [-1, 1]) kk.foot(x * 0.17, q); } kk.tube([[0, 0.05, -0.45], [0, 0.05, 0.12]], { w: 0.07, h: 0.05, bend: 0 }); return { t: s.t, legs: s.legs, neck: { f: 24, r: 14 } }; };
  return curl(k, { make, body: '-', u: [[0.0, -1, 0.02], [0.0, -1, 0.02]], flex: [14, 132], roll: 0, load: 'db', one: true, spine: 26, brace: { g: V(-0.27, 0.66, 0.33), flat: [V(0.2, -0.4, 1), V(0.1, -1, -0.2)], rad: 0, curl: 0.35, thumb: 0.2, pole: V(-1, 0.3, -0.3) } });
}

/** Wrist curls with the forearms on the thighs. */
export function wristCurl(k, { palm = 'up', load = 'bar' } = {}) {
  const s = BODY.seat(k, { bare: true, lean: 26 }), up = palm === 'up', bar = load === 'bar' ? k.barbell({ plates: [0.11], len: 1.3 }) : null, bells = load === 'db' ? [k.dumbbell(0.05, 0.06), k.dumbbell(0.05, 0.06)] : null; s.legs.L.p.x = 0.16;
  return { stretch: 0, free: true, joint: 'wrist',
    pose: (p) => ({ root: s.t.root, spine: { f: 24 }, neck: { f: 10 }, arms: { L: { u: V(-0.02, -0.90, 0.50), f: V(-0.03, 0.02, 1), pole: V(0.2, -1, -0.6), a: V(up ? 1 : -1, 0, 0), ext: lerp(up ? 46 : -44, up ? -46 : 46, p), curl: up ? lerp(0.72, 1, smooth(0, 0.4, p)) : 1, gird: { pro: 8 } } }, legs: s.legs }),
    sync: (rig) => { if (bar) holdBar(bar, rig); else holdBells(bells, rig); }, load: handLoad };
}

/** Elbow extension with the upper arm fixed: pushdowns, overhead work, skull crushers, kickbacks. */
export const triceps = (k, o) => curl(k, { stretch: 0, flex: [110, 6], roll: 180, ...o });

/** One dumbbell held overhead in both hands. */
export function dbOverheadExt(k) {
  const B = BODY.upright(k, { th: 80 }), bell = k.dumbbell(0.07, 0.085);
  return { stretch: 0, free: true,
    pose: (p) => ({ root: B.t.root, neck: { look: 0 }, arms: { L: bend(V(0.10, 1, lerp(0.16, 0.10, p)).normalize(), V(-1, 0.05, 0.22), lerp(118, 16, p), 118, { ext: 24, curl: 0.62, thumb: 0.5, gird: { el: 4 } }) }, legs: B.legs }),
    sync: (rig) => { const c = midGrip(rig, V()), e = rig.joint('elbow', 0), e2 = rig.joint('elbow', 1).add(e).multiplyScalar(0.5), v = c.clone().sub(e2).normalize(); place(bell, c.addScaledVector(v, 0.035), v, Z); }, load: handLoad };
}

/** Triceps extension machine: elbows on a pad, lever turns at the elbow. */
export function tricepsMachine(k) {
  const t0 = sit({ H: 0.5, pitch: -4, foot: 0.44, w: 0.2 }), t = t0.t, { st } = seatStation(k, t, { back: [1.0, 1.58], stackAt: [0, 0, -0.74], k: 6 }), sh = t.at(0.17, PEL + SHO, 0), U = V(0.02, -0.62, 0.78).normalize(), e = sh.clone().addScaledVector(U, 0.30), g = k.part();
  k.pad(0.54, 0.24, { p: [0, e.y - 0.045, e.z - 0.055], r: [38, 0, 0], h: 0.055 }); k.tube([[0, e.y - 0.12, e.z - 0.02], [0, e.y - 0.16, e.z + 0.14], [0, 0.05, e.z + 0.18]], { w: 0.06, h: 0.06, bend: 0.06 }); k.tube([[0, 0.04, 0.1], [0, 0.04, e.z + 0.2]], { w: 0.09, h: 0.06, bend: 0 });
  for (const s of [-1, 1]) { k.add(cyl(0.048, 0.05, 28), 'dark', { p: [s * 0.34, 0, 0], r: [0, 0, 90], to: g }); k.tube([[s * 0.34, 0, 0], [s * 0.34, 0, 0.30], [s * 0.17, 0, 0.345]], { r: 0.017, bend: 0.06, to: g }); k.grip(0.12, { p: [s * 0.185, 0, 0.345], r: [90, 0, 0], rad: 0.021, to: g }); k.tube([[s * 0.34, e.y, e.z], [s * 0.34, e.y - 0.14, e.z + 0.10], [0, e.y - 0.16, e.z + 0.14]], { w: 0.045, h: 0.045, bend: 0.05 }); }
  return { stretch: 0, cam: [0.95, 1, 0.88],
    pose: (p) => ({ root: t.root, spine: { f: 2 }, neck: { look: 4 }, arms: { L: bend(U.clone(), V(-1, 0, 0), lerp(118, 12, p), 90, { rad: 0.021, gird: { pro: 4 } }) }, legs: t0.legs }),
    sync: (rig, p) => { const c = rig.joint('elbow', 0), m = midGrip(rig, V()); g.position.set(0, c.y, c.z); g.rotation.x = -Math.atan2(m.y - c.y, m.z - c.z); st.lift(p * 0.34); },
    load: (rig) => { const c = rig.joint('elbow', 0), m = midGrip(rig, V()), f = V(0, m.y - c.y, m.z - c.z).normalize(); return { at: m, dir: V(0, f.z, -f.y) }; } };
}

/** Cable rotation of the upper arm, elbow at the side. */
export function cuff(k, { dir = 'ext' } = {}) {
  const ex = dir === 'ext', s = stand({ w: 0.13, knee: 6 }), P = V(ex ? -1.0 : 1.0, 1.10, 0.18), tw = k.tower({ p: [P.x * 1.115, 0, P.z], rot: ex ? 90 : -90, h: P.y }), h = k.dhandle(), end = V(); let rest = null;
  return { stretch: 0, side: 0,
    pose: (p) => { const a = lerp(ex ? -58 : 48, ex ? 48 : -58, p) * D; return { root: s.t.root, neck: { look: 0 }, arms: { L: { u: V(0.10, -1, 0.02), f: V(Math.sin(a), 0, Math.cos(a)), pole: V(0, 0, -1), a: Y, rad: 0.0155, gird: { pro: ex ? lerp(5, -8, p) : 0 } }, R: HIP() }, legs: s.legs }; },
    sync: (rig) => { const g = grips(rig, 0.0155)[0]; holdHandle(h, g.g, g.a, tw.P, end); tw.set(end, rest ?? (rest = tw.P.distanceTo(end))); }, load: (rig) => { const g = grips(rig, 0.0155)[0].g.clone(); return { at: g, dir: tw.P.clone().sub(g).normalize() }; } };
}

/** Lying dumbbell pullover. */
export function pullover(k) {
  const B = BODY.supine(k, { th: 0 }), bell = k.dumbbell(0.07, 0.085);
  return { stretch: 0, free: true,
    pose: (p) => { const u = B.t.dir(-0.10, lerp(0.99, 0.12, p), lerp(0.02, 1, p)); return { root: B.t.root, spine: { f: lerp(-9, -3, p) }, neck: { f: 2 }, arms: { L: bend(u, V(-1, 0, 0), 22, 118, { ext: 22, curl: 0.62, thumb: 0.5, gird: { el: lerp(9, 0, p) } }) }, legs: B.legs }; },
    sync: (rig) => { const c = midGrip(rig, V()), e = rig.joint('elbow', 0).add(rig.joint('elbow', 1)).multiplyScalar(0.5), v = c.clone().sub(e).normalize(); place(bell, c.addScaledVector(v, 0.035), v, X); }, load: handLoad };
}
/** Lateral raise while leaning away from a post: the right hand holds on, the left arm works. */
export function leanRaise(k, { lean = 17 } = {}) {
  const c = Math.cos(lean * D), n = Math.sin(lean * D), F = V(-0.10, 0, 0), at = (x, y, z) => V(F.x + x * c + y * n, y * c - x * n, z), bell = k.dumbbell(0.055, 0.075), px = -0.458;
  upright(k, px, 0, 2.05, { s: 0.06 }); k.tube([[px, 0.035, -0.42], [px, 0.035, 0.42]], { w: 0.07, h: 0.05, bend: 0 }); k.tube([[px - 0.34, 0.035, 0], [px, 0.035, 0]], { w: 0.07, h: 0.05, bend: 0 }); for (const z of [-0.37, 0.37]) k.foot(px, z); k.foot(px - 0.3, 0); k.tube([[px, 1.5, 0.055], [px, 1.3, 0.055]], { r: 0.017, bend: 0, mat: 'chrome' }); for (const y of [1.3, 1.5]) k.tube([[px, y, 0], [px, y, 0.055]], { r: 0.012, bend: 0, mat: 'dark' });
  const root = { p: at(0, PEL - 0.012, 0), r: [0, 0, lean] };
  return { stretch: 0, free: true, side: 0,
    pose: (p) => { const a = lerp(-89, 4, p) * D, u = V(Math.cos(a), Math.sin(a), lerp(0.05, 0.24, smooth(0, 1, p))).normalize(), h = V(Math.sin(a), -Math.cos(a), 0); return { root, neck: { l: -lean * 0.6 }, arms: { L: bend(u, h, lerp(6, 12, p), 90, { a: V(-0.2 * p, 0, 1), rad: 0.0155, gird: { el: 5 * p } }), R: { g: V(px, 1.415, 0.055), a: V(0, 1, 0), pole: V(-0.2, -1, -0.5), rad: 0.017 } }, legs: { L: { p: V(0.02, 0, 0.107), r: [0, 0, 0] }, R: { p: V(-0.17, 0, 0.107), r: [0, 0, 0] } } }; },
    sync: (rig) => { const g = grips(rig, 0.0155)[0]; place(bell, g.g, g.a, Y); }, load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN }) };
}

/** Side-lying external rotation with a dumbbell: the top arm works. */
export function cuffLying(k) {
  k.add(rbox(1.95, 0.014, 0.68, 0.005, 1), 'mat', { p: [-0.1, 0, 0.04] }); const bell = k.dumbbell(0.042, 0.05);
  return { stretch: 0, free: true, side: 0,
    pose: (p) => { const a = lerp(-24, 62, p) * D; return { root: { p: V(0, 0.165, 0), r: [0, 0, -88] }, neck: { l: -8 }, arms: { R: { u: V(-0.96, -0.12, 0.25), f: V(-0.75, 0.25, 0.4), pole: V(-0.3, -1, 0.2), pron: 60, curl: 0.4 }, L: { u: V(0.99, 0.02, 0.03), f: V(0.02, Math.sin(a), Math.cos(a)), pole: V(0, -0.2, -1), a: V(-1, 0, 0), rad: 0.0155, gird: { pro: lerp(4, -6, p) } } }, legs: { L: { u: V(0.86, 0.02, 0.50), f: V(0.80, -0.10, -0.62), pole: Z, ank: 12 }, R: { u: V(0.90, -0.05, 0.42), f: V(0.88, -0.02, -0.48), pole: Z, ank: 12 } } }; },
    sync: (rig) => { const g = grips(rig, 0.0155)[0]; place(bell, g.g, g.a, Y); }, load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN }) };
}
