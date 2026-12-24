/** Raises, flies, curls and triceps work: movements round one joint. */
import { Quaternion } from 'three';
import { V, D, X, Y, Z, DOWN, Torso, lerp, mix, rot, clamp, smooth, stand, sit, bend, holdBar, holdBells, holdHandle, handLoad, midGrip, grips, place, solve1, probe, knot, sideRest, BACK, SEAT, SHO, PEL } from './moves.js';
import { bench, seatStation, crossover, preacher, base, upright, SINK } from './gym.js';
import { hinge } from './moves-pull.js';
import { cyl, rbox, Rope, Flex } from './kit.js';

/** Slope of the outer grips of an EZ bar, degrees. */
const EZ = 33;

/** Where the body is while the arms work. `t` turns body directions into world directions. */
const BODY = {
  stand: (k, o) => { const s = stand({ w: o.stance ?? 0.14, knee: 10, pitch: o.lean ?? 2, yaw: 0 }); return { t: s.t, legs: s.legs }; },
  split: (k, o) => { const t = new Torso(V(0, 0.885, 0), o.lean ?? 10); return { t, legs: { L: { p: V(0.12, 0, 0.36), r: [0, 0, 0] }, R: { p: V(-0.12, 0, -0.14), r: [18, 0, 0] } } }; },
  lean: (k, o) => { const s = stand({ w: 0.12, knee: 8 }), a = o.lean ?? 14; return { t: new Torso(V(-0.02, s.t.p.y - 0.02, 0), 0, a), legs: { L: { p: V(0.05, 0, 0.107), r: [0, 0, 0] }, R: { p: V(-0.12, 0, 0.107), r: [0, 0, 0] } }, leanDeg: a }; },
  hinge: (k, o) => hinge(o.lean ?? 74, { shank: 10, thigh: 38, w: o.stance ?? 0.15 }),
  seat: (k, o) => { const s = sit({ H: 0.46, foot: 0.46, w: 0.2, pitch: o.lean ?? 0 }); if (o.bare) { k.pad(0.32, 0.9, { p: [0, 0.46 - SINK, 0.05], h: 0.065 }); for (const q of [-0.30, 0.16]) { k.tube([[0, 0.05, q], [0, 0.39, q]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[-0.22, 0.035, q], [0.22, 0.035, q]], { w: 0.07, h: 0.05, bend: 0 }); for (const x of [-1, 1]) k.foot(x * 0.19, q); } k.tube([[0, 0.05, -0.30], [0, 0.05, 0.16]], { w: 0.07, h: 0.05, bend: 0 }); } return s; },
  upright: (k, o) => { const th = o.th ?? 78, t = new Torso(V(0, 0.46 + SEAT, 0.05), th - 90); bench(k, t, { high: o.high ?? 1.76 }); return { t, legs: { L: { p: V(0.22, 0, 0.51), r: [0, 6, 0], pole: V(0.3, 0.4, 1) } } }; },
  supine: (k, o) => { const th = o.th ?? 0, H = 0.43, t = new Torso(V(0, H + (th > 12 ? SEAT + 0.02 : BACK), 0.30), th - 90); bench(k, t, { flat: th < 12 }); return { t, legs: { L: { p: V(0.25, 0, 0.30 + (th > 12 ? 0.45 : 0.42)), r: [0, 6, 0], pole: V(0.35, 0.4, 1) } } }; },
  prone: (k, o) => { // chest on an incline bench
    const th = o.th ?? 40, t = new Torso(V(0, 0.86 - 0.0035 * th * 0, -0.36), 90 - th), c = (y) => t.at(0, y, 0.15), mid = c(1.30); k.pad(0.27, 0.74, { p: [mid.x, mid.y, mid.z], r: [-th, 0, 0], h: 0.065 }); const a = t.at(0, 0.98, 0.24), b = t.at(0, 1.60, 0.24); k.tube([a.toArray(), b.toArray()], { w: 0.05, h: 0.05, bend: 0 }); k.tube([t.at(0, 1.42, 0.25).toArray(), [0, 0.06, t.at(0, 1.42, 0.25).z + 0.02]], { w: 0.06, h: 0.06, bend: 0 }); base(k, -0.36, b.z + 0.05, { w: 0.5 }); k.tube([a.toArray(), [0, 0.06, a.z - 0.04]], { w: 0.06, h: 0.06, bend: 0 }); return { t, legs: { L: { p: V(0.17, 0, -0.72), r: [34, 0, 0], pole: V(0.1, 0, 1) } } }; },
};

/**
 * One arc of the upper arm from direction s to direction e (left arm, body axes).
 * bendTo +1: elbows bend in the direction of travel, -1: they trail behind it.
 */
export function arc(k, o) {
  const { s, e, flex = [16, 12], bendTo = 1, axis, load = 'db', body = 'stand', pulley, one = false, gird0 = {}, gird1 = {}, spine = 0, knob = 0.055, w0 = 0.075, ext = 0, look = 0, stretch = 0, gear } = o;
  const B = BODY[body](k, o), t = B.t, S0 = V(...s).normalize(), E0 = V(...e).normalize(), ax = S0.clone().cross(E0).normalize(), ang = S0.angleTo(E0) / D, wd = (v) => t.dir(v.x, v.y, v.z);
  const dirAt = (p) => rot(S0, ax, ang * p), hin = wd(ax).multiplyScalar(bendTo), gA = Array.isArray(axis) ? axis.map((v) => V(...v)) : null;
  const bells = load === 'db' ? [k.dumbbell(knob, w0), one ? null : k.dumbbell(knob, w0)] : null, H = load === 'cable' ? [k.dhandle(), one ? null : k.dhandle()] : null, bar = load === 'bar' ? k.straightbar(0.5) : null, rope = load === 'rope' ? new Rope(k) : null, band = load === 'band' ? new Flex(k, 0.0055) : null;
  let tw = []; const P = pulley ? V(...pulley) : null;
  if (P && (load === 'cable') && !one) { const c = crossover(k, { h: P.y, z: P.z, x: Math.abs(P.x) + 0.115 }); tw = P.x > 0 ? [c.L, c.R] : [c.R, c.L]; } else if (P && load === 'cable') { tw = [k.tower({ p: [P.x + Math.sign(P.x) * 0.115 * (Math.abs(P.x) > 0.3 ? 1 : 0), 0, P.z + (Math.abs(P.x) > 0.3 ? 0 : Math.sign(P.z) * 0.115)], rot: Math.abs(P.x) > 0.3 ? (P.x > 0 ? -90 : 90) : (P.z > 0 ? 180 : 0), h: P.y })]; } else if (P) tw = [k.tower({ p: [0, 0, P.z + Math.sign(P.z) * 0.115], rot: P.z > 0 ? 180 : 0, h: P.y })];
  const ends = [V(), V()], rest = [null, null], mk = (p) => { const u = wd(dirAt(p)), a = gA ? wd(mix(gA[0], gA[1] || gA[0], p)) : null, gd = {}; for (const n of ['el', 'pro', 'up', 'tilt']) gd[n] = lerp(gird0[n] || 0, gird1[n] || 0, p); return bend(u, hin, lerp(flex[0], flex[1], p), 90, { ...(a ? { a } : {}), ext, gird: gd, rad: load === 'rope' ? 0.0135 : 0.0155 }); };
  const G = gear ? gear(k, { t, dirAt, wd, B }) : null;
  return { stretch, side: one ? 0 : undefined, free: load === 'db', cam: o.cam,
    pose: (p) => ({ root: t.root, spine: { f: spine, l: B.leanDeg ? -B.leanDeg * 0.0 : 0 }, neck: body === 'supine' || body === 'prone' ? { f: body === 'prone' ? -12 : 4 } : { look }, arms: { L: mk(p), ...(one ? { R: o.brace || 'hip' } : {}) }, legs: B.legs }),
    sync: (rig, p) => { const g = grips(rig, rope ? 0.0135 : 0.0155); if (bells) holdBells(bells, rig); if (H) H.forEach((h, i) => { if (!h) return; const end = holdHandle(h, g[i].g, g[i].a, tw[i].P, ends[i]); tw[i].set(end, rest[i] ?? (rest[i] = o.slack ?? tw[i].P.distanceTo(end))); });
      if (bar) { const c = midGrip(rig, V()); place(bar, c, X, tw[0].P.clone().sub(c)); ends[0].set(0, bar.userData.top, 0).applyQuaternion(bar.quaternion).add(bar.position); tw[0].set(ends[0], rest[0] ?? (rest[0] = tw[0].P.distanceTo(ends[0]))); }
      if (rope) { ends[0].copy(knot(g, tw[0].P)); rope.set(ends[0], g); tw[0].set(ends[0], rest[0] ?? (rest[0] = tw[0].P.distanceTo(ends[0]))); }
      if (band) { const c = Math.max((g[0].g.z + g[1].g.z) / 2, t.at(0, 1.44, 0.128).z), y = (g[0].g.y + g[1].g.y) / 2, half = ({ g: q, a }, s) => [q.clone().addScaledVector(a, -0.055), q.clone(), q.clone().addScaledVector(a, 0.05), V(s * Math.max(0.1, Math.abs(q.x) * 0.45), y, Math.max(c, lerp(c, q.z, 0.35)))]; band.set([...half(g[0], 1), ...half(g[1], -1).reverse()]); }
      G?.sync?.(rig, p, g); },
    load: G?.load || ((rig) => { const g = grips(rig, 0.0155); if (band) return { at: g[0].g.clone(), dir: V(0, g[0].g.y, Math.max(g[0].g.z, t.at(0, 1.44, 0.128).z)).sub(g[0].g).normalize(), both: true }; if (load === 'db') return { at: one ? g[0].g.clone() : (o.show ? g[0].g.clone() : g[0].g.clone()), dir: DOWN, both: !one }; const c = load === 'cable' ? g[0].g.clone() : midGrip(rig, V()); return { at: c, dir: tw[0].P.clone().sub(c).normalize(), both: load === 'cable' && !one }; }) };
}

/** Pec deck and its reverse: levers that swing round a vertical axis at the shoulders. */
export function pecDeck(k, { reverse = false } = {}) {
  const pitch = reverse ? 4 : -4, t0 = sit({ H: 0.5, pitch, foot: 0.44, w: 0.22 }), t = t0.t, sy = 0.5, dir = reverse ? 1 : -1, sh = t.at(0.17, PEL + SHO, 0), yH = sh.y - (reverse ? 0.03 : 0.05), zt = reverse ? 0.62 : -0.62;
  if (reverse) { k.pad(0.34, 0.36, { p: [0, sy - SINK, 0.0], h: 0.07 }); const c = t.at(0, 1.29, 0.152); k.pad(0.24, 0.40, { p: c.toArray(), r: [-86, 0, 0], h: 0.07 }); k.tube([[0, 0.05, 0.02], [0, sy - 0.07, 0.02]], { w: 0.08, h: 0.08, bend: 0 }); k.tube([[0, c.y - 0.02, c.z + 0.09], [0, c.y - 0.02, zt - 0.02]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[0, 0.04, -0.3], [0, 0.04, zt]], { w: 0.09, h: 0.06, bend: 0 }); k.tube([[-0.3, 0.035, -0.3], [0.3, 0.035, -0.3]], { w: 0.07, h: 0.05, bend: 0 }); for (const s of [-1, 1]) k.foot(s * 0.26, -0.3); }
  const st = reverse ? k.stack({ p: [0, 0, 0.92], rot: 180, n: 15, k: 6, h: 1.7 }) : seatStation(k, t, { back: [0.98, 1.66], bw: 0.27, stackAt: [0, 0, -0.92], k: 6, h: 1.7 }).st;
  const yT = 1.96, pv = V(0.19, yT, sh.z), R = 0.572, th = reverse ? [100, -8] : [-14, 102];   // angle: 0 = straight out to the side, 90 = to the front
  k.tube([[0, 0.05, zt], [0, yT + 0.05, zt], [0, yT + 0.05, pv.z]], { w: 0.09, h: 0.09, bend: 0.12 }); k.tube([[-0.24, yT + 0.05, pv.z], [0.24, yT + 0.05, pv.z]], { w: 0.09, h: 0.07, bend: 0 });
  const arms = [1, -1].map((s) => { const g = k.part(); g.position.set(s * pv.x, yT, pv.z); k.add(cyl(0.05, 0.08, 28), 'dark', { p: [0, -0.01, 0], to: g }); k.tube([[0, -0.03, 0], [s * R, -0.03, 0], [s * R, yH - yT - 0.16, 0]], { r: 0.022, bend: 0.12, to: g }); k.grip(0.2, { p: [s * R, yH - yT, 0], r: [0, 0, 90], rad: 0.024, to: g }); return g; });
  const ang = (p) => lerp(th[0], th[1], p), at = (p) => V(pv.x + R * Math.cos(ang(p) * D), yH, pv.z + R * Math.sin(ang(p) * D));
  return { stretch: 0, cam: [0.95, 1, 0.92],
    pose: (p) => ({ root: t.root, spine: { f: reverse ? 0 : -5 }, neck: { look: 0 }, arms: { L: { g: at(p), a: Y, pole: reverse ? V(0.6, -0.25, -1 + p) : V(0.5, -0.55, -1), rad: 0.024, gird: reverse ? { pro: lerp(12, -8, p) } : { pro: lerp(-8, 6, p) } } }, legs: t0.legs }),
    sync: (rig, p) => { arms.forEach((g, i) => { g.rotation.y = (i ? 1 : -1) * ang(p) * D; }); st.lift(p * 0.42); },
    load: (rig, p) => { const a = ang(p) * D, s = reverse ? 1 : -1; return { at: at(p), dir: V(Math.sin(a) * s * -1, 0, Math.cos(a) * s).multiplyScalar(1), both: true }; }, dirSign: dir };
}

/** Seated lateral raise machine: pads against the upper arms, hands on the handles in front of them. */
export function lateralMachine(k) {
  const t0 = sit({ H: 0.5, pitch: -3, foot: 0.44, w: 0.2 }), t = t0.t, { st } = seatStation(k, t, { back: [1.0, 1.60], stackAt: [0, 0, -0.74], k: 5 }), sh = t.at(0.171, PEL + SHO - 0.004, 0), R = 0.29, an = (p) => lerp(-74, 2, p);
  const pose = (p) => { const a = an(p) * D, u = V(Math.cos(a), Math.sin(a), 0.05), h = V(Math.sin(a), -Math.cos(a), 0); return { root: t.root, neck: { look: 0 }, arms: { L: bend(u, h, 88, 90, { a: V(-Math.sin(a) * 0.96, Math.cos(a) * 0.96, 0.28), rad: 0.0155, gird: { el: 4 * p } }) }, legs: t0.legs }; };
  const turn = (rig) => { const c = rig.joint('shoulder', 0), e = rig.joint('elbow', 0); return { c, a: Math.atan2(e.y - c.y, e.x - c.x) }; };
  const g0 = probe(k, pose(0.5), 0.0155)[0], T0 = turn(k.rig), loc = (v) => rot(v, Z, -T0.a / D), hg = loc(g0.g.clone().sub(T0.c)), ha = loc(g0.a.clone());
  const arms = [1, -1].map((s) => { const m = (v) => [s * v.x, v.y, v.z], g = k.part(); g.position.set(s * sh.x, sh.y, sh.z); k.add(cyl(0.042, 0.07, 28), 'dark', { p: [0, 0, -0.20], r: [90, 0, 0], to: g }); k.tube([[0, 0, -0.20], [s * (R + 0.02), -0.02, -0.20], [s * (R + 0.075), 0.075, -0.10]], { r: 0.02, bend: 0.06, to: g });
    k.roller(0.2, 0.05, { p: [s * (R - 0.03), 0.100, 0.03], r: [0, 90, 0], to: g }); k.tube([[s * (R + 0.075), 0.075, -0.10], [s * (R + 0.075), 0.10, 0.03], [s * (R - 0.13), 0.10, 0.03]], { r: 0.012, bend: 0.03, mat: 'chrome', to: g });
    const a = hg.clone().addScaledVector(ha, 0.075), b = hg.clone().addScaledVector(ha, -0.075), q = V(R + 0.075, 0.10, 0.03); k.tube([m(q), m(V(q.x, a.y + 0.01, hg.z - 0.05)), m(a), m(b)], { r: 0.012, bend: 0.03, mat: 'chrome', to: g }); k.grip(0.115, { p: m(hg), q: new Quaternion().setFromUnitVectors(X, V(s * ha.x, ha.y, ha.z)), rad: 0.0155, to: g }); return g; });
  k.tube([[0, 0.05, -0.55], [0, sh.y, -0.55], [0, sh.y, -0.36]], { w: 0.08, h: 0.08, bend: 0.1 }); k.tube([[-sh.x, sh.y, sh.z - 0.24], [sh.x, sh.y, sh.z - 0.24]], { w: 0.06, h: 0.06, bend: 0 }); k.tube([[0, sh.y, -0.34], [0, sh.y, sh.z - 0.24]], { w: 0.06, h: 0.06, bend: 0 });
  return { stretch: 0, cam: [0.9, 1, 1], pose,
    sync: (rig, p) => { const { c, a } = turn(rig); arms[0].rotation.z = a; arms[1].rotation.z = -a; arms[0].position.copy(c); arms[1].position.set(-c.x, c.y, c.z); st.lift(p * 0.36); },
    load: (rig) => { const c = rig.joint('shoulder', 0), e = rig.joint('elbow', 0), d = e.clone().sub(c).normalize(); return { at: e.addScaledVector(d, -0.02), dir: V(d.y, -d.x, 0), both: true }; } };
}

/** Dumbbell row with the chest on an incline bench. `end`: where the hands finish [side, height, depth]; `wide`: elbows out, palms facing back. */
export function proneRow(k, { th = 38, end = [0.30, 1.13, 0], wide = false } = {}) {
  const B = BODY.prone(k, { th }), t = B.t, bells = [k.dumbbell(0.068, 0.085), k.dumbbell(0.068, 0.085)], s = t.at(0.17, PEL + SHO, 0), A = V(wide ? 0.26 : 0.215, s.y - 0.61, s.z + 0.03), E = t.at(...end);
  return { stretch: 0, free: true,
    pose: (p) => ({ root: t.root, spine: { f: lerp(2, -5, p) }, neck: { f: -12 }, arms: { L: { g: mix(A, E, p), a: wide ? V(-1, 0, 0.25).normalize() : mix(V(-0.7, 0, 0.7), V(-0.3, 0, 1), p).normalize(), pole: wide ? V(1, 0.7, 0.25) : V(0.8, 0.9, -0.5), rad: 0.0155, gird: { pro: lerp(15, -14, p) } } }, legs: B.legs }),
    sync: (rig) => holdBells(bells, rig), load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN, both: true }) };
}

/** Curls: the upper arm stays (nearly) still, the elbow bends. Directions are world directions of the left arm; `hinge`: axis of the elbow, for arms held out to the side. */
export function curl(k, o = {}) {
  const { u = [[0.06, -1, -0.02], [0.06, -1, 0.10]], flex = [10, 135], load = 'db', body = 'stand', pulley, one = false, ext = 0, twist = 0, spine = 0, look = 0, gear, knob = 0.058, brace, inward = 0, wide } = o, hin = o.hinge ? V(...o.hinge).normalize() : rot(V(-1, 0, 0), Y, -inward), ez = load === 'ez', roll = ez ? ((o.roll || 0) > 90 ? 180 - EZ : EZ) : o.roll || 0;
  const B = BODY[body] ? BODY[body](k, o) : o.make(k), t = B.t, bells = load === 'db' ? [k.dumbbell(knob, 0.072), one ? null : k.dumbbell(knob, 0.072)] : null, bar = load === 'bar' ? k.barbell({ plates: [0.14], len: 1.8 }) : ez ? k.barbell({ ez: true, len: 1.2, plates: [0.14] }) : load === 'cbar' ? k.straightbar(0.56) : null, H = load === 'cable' ? [k.dhandle(), one ? null : k.dhandle()] : null, rope = load === 'rope' ? new Rope(k, { from: pulley[1] < 0.6 ? -1 : 1 }) : null;
  const P = pulley ? V(...pulley) : null, end = V(), rest = [null, null]; let tw = [];
  if (P && load === 'cable' && !one) { const c = crossover(k, { h: P.y, z: P.z, x: Math.abs(P.x) + 0.115 }); tw = [c.L, c.R]; } else if (P) tw = [k.tower({ p: [P.x, 0, P.z + Math.sign(P.z) * 0.115], rot: P.z > 0 ? 180 : 0, h: P.y })];
  const G = gear ? gear(k, { t, B }) : null, U0 = V(...u[0]).normalize(), U1 = V(...u[1]).normalize(), rigid = bar && !ez, rad = rope ? 0.0135 : load === 'none' ? o.rad || 0.0145 : 0.0145;
  const turn = o.turn ? (p) => lerp(o.turn[0], o.turn[1], smooth(0.1, 0.75, p)) : (p) => lerp(roll + twist, roll, smooth(0.05, 0.6, p));
  const raw = (p) => { const arm = bend(U0.clone().lerp(U1, p).normalize(), hin, lerp(flex[0], flex[1], p), turn(p), { ext: Array.isArray(ext) ? lerp(ext[0], ext[1], p) : ext, rad, gird: { el: 0, pro: o.pro || 0 } }); if (rigid) arm.a = V(roll > 90 ? -1 : 1, 0, 0); return arm; };
  const wrap = (arm) => ({ root: t.root, spine: { f: spine }, neck: B.neck || (body === 'supine' || body === 'upright' ? {} : { look }), arms: { L: arm, ...(one ? { R: brace || 'hip' } : {}) }, legs: B.legs });
  if ((bar || rope) && body === 'stand' && flex[0] < 40) { const z = () => probe(k, wrap(raw(0)), rad)[0].g.z; if (z() < 0.132) U0.z = solve1((q) => { U0.z = q; return z() - 0.132; }, U0.z, 0.6, 14); }   // starts in front of the thighs
  // a bar keeps both hands where they took hold of it: same path as the free arm, at a fixed width
  let path = null, xw = 0; const N = 16, hold = bar || o.width;
  if (hold) {
    xw = ez ? 0.205 : wide ?? o.width ?? clamp(probe(k, wrap(raw(0)), rad)[0].g.x, 0.17, 0.26);
    path = Array.from({ length: N + 1 }, (_, i) => { const a = raw(i / N), g = probe(k, wrap(a), rad)[0].g, s = k.rig.joint('shoulder', 0), e = k.rig.joint('elbow', 0), w = k.rig.joint('wrist', 0); return { g: g.setX(xw), a: a.a, pole: e.sub(s.add(w).multiplyScalar(0.5)).setX(e.x * 0.5).normalize() }; });
  }
  const arm = (p) => { if (!path) return raw(p); const q = Math.min(N - 1e-6, Math.max(0, p * N)), i = Math.floor(q), f = q - i, A = path[i], C = path[i + 1]; return { g: mix(A.g, C.g, f), a: mix(A.a, C.a, f).normalize(), pole: mix(A.pole, C.pole, f), rad, ext: Array.isArray(ext) ? lerp(ext[0], ext[1], p) : ext, gird: { el: 0, pro: o.pro || 0 } }; };
  return { stretch: o.stretch ?? 0, side: one ? 0 : undefined, free: !P && !G, cam: o.cam, pose: (p) => wrap(arm(p)),
    sync: (rig, p) => { const g = grips(rig, rad); if (bells) holdBells(bells, rig);
      if (bar && load !== 'cbar') holdBar(bar, rig, ez ? g[0].n.clone().add(g[1].n).negate() : Y, ez ? 0.004 : 0);
      if (load === 'cbar') { const c = midGrip(rig, V()); place(bar, c, X, tw[0].P.clone().sub(c)); end.set(0, bar.userData.top, 0).applyQuaternion(bar.quaternion).add(bar.position); tw[0].set(end, rest[0] ?? (rest[0] = tw[0].P.distanceTo(end))); }
      if (H) H.forEach((h, i) => { if (!h) return; holdHandle(h, g[i].g, g[i].a, tw[i].P, end); tw[i].set(end, rest[i] ?? (rest[i] = tw[i].P.distanceTo(end))); });
      if (rope) { end.copy(knot(g, tw[0].P)); rope.set(end, g); tw[0].set(end, rest[0] ?? (rest[0] = tw[0].P.distanceTo(end))); }
      G?.sync?.(rig, p, g); },
    load: G?.load || ((rig) => { const g = grips(rig, rad), pair = load === 'db' || load === 'cable', c = one || pair ? g[0].g.clone() : midGrip(rig, V()); return { at: c, dir: P ? tw[0].P.clone().sub(c).normalize() : DOWN, both: pair && !one }; }) };
}
/** Seat and arm pad of a preacher bench: the pad follows the upper arms, its edge sits against the chest. */
const seatPreacher = (k) => { const s0 = sit({ H: 0.45, z: -0.16, pitch: 16, foot: 0.44, w: 0.24 }), d = V(0, -Math.sin(50 * D), Math.cos(50 * D)); s0.legs.L.pole = V(0.4, 0.5, 1); k.rig.solve({ root: s0.t.root, spine: { f: 12 }, arms: { L: { u: d, f: d, pole: V(0, -1, -1), a: X, gird: { pro: 13 } } }, legs: s0.legs }); const S = k.rig.joint('shoulder', 0), n = V(0, Math.cos(50 * D), Math.sin(50 * D)), p0 = S.addScaledVector(d, 0.155).addScaledVector(n, -0.047); preacher(k, { y: p0.y, z: p0.z, tilt: 50, w: 0.52, len: 0.27, seatY: 0.45 - SINK, seatZ: -0.17 }); return { t: s0.t, legs: s0.legs, neck: { look: 14 } }; };
/** Preacher curl on a bench, or on a machine with a lever and stack. */
export function preacherCurl(k, { machine = false, load = 'ez', one = false, roll = 0 } = {}) {
  const L = 0.337, gear = machine ? (kk) => { const e = kk.rig.joint('elbow', 0), g = kk.part(); g.position.set(0, e.y, e.z); for (const s of [-1, 1]) { kk.add(cyl(0.05, 0.05, 28), 'dark', { p: [s * 0.33, 0, 0], r: [0, 0, 90], to: g }); kk.tube([[s * 0.33, 0, 0], [s * 0.33, 0, L], [0, 0, L]], { r: 0.017, bend: 0.06, to: g }); kk.tube([[s * 0.33, e.y, e.z], [s * 0.33, 0.05, e.z + 0.03]], { w: 0.055, h: 0.055, bend: 0 }); kk.grip(0.13, { p: [s * 0.2, 0, L], rad: 0.021, to: g }); } const st = kk.stack({ p: [0, 0, e.z + 0.62], rot: 180, n: 13, k: 5, h: 1.5 }); kk.tube([[0, 0.04, e.z + 0.03], [0, 0.04, e.z + 0.6]], { w: 0.08, h: 0.05, bend: 0 }); kk.tube([[-0.33, 0.04, e.z + 0.03], [0.33, 0.04, e.z + 0.03]], { w: 0.07, h: 0.05, bend: 0 });
    return { sync: (rig, p) => { const m = midGrip(rig, V()), c = rig.joint('elbow', 0); g.position.set(0, c.y, c.z); g.rotation.x = -Math.atan2(m.y - c.y, m.z - c.z); st.lift(p * 0.34); }, load: (rig) => { const m = midGrip(rig, V()), c = rig.joint('elbow', 0), f = V(0, m.y - c.y, m.z - c.z).normalize(); return { at: m, dir: V(0, -f.z, f.y) }; } }; } : null;
  const dv = [0.0, -Math.sin(50 * D), Math.cos(50 * D)];
  return curl(k, { make: seatPreacher, body: '-', u: [dv, dv], flex: [12, machine ? 128 : 122], load: machine ? 'none' : load, one, roll, width: machine ? 0.2 : undefined, rad: machine ? 0.021 : undefined, gear, spine: 12, cam: machine ? [0.9, 1, 0.92] : undefined, pro: 13, brace: 'knee' });
}
/** Seated concentration curl with the elbow against the inner thigh. */
export function concentrationCurl(k) {
  const make = (kk) => { const s = sit({ H: 0.46, foot: 0.36, w: 0.34, pitch: 34 }); s.legs.L.r = [0, 14, 0]; s.legs.L.pole = V(0.8, 0.5, 1); kk.pad(0.32, 0.9, { p: [0, 0.46 - SINK, -0.12], h: 0.065 }); for (const q of [-0.45, 0.12]) { kk.tube([[0, 0.05, q], [0, 0.39, q]], { w: 0.07, h: 0.07, bend: 0 }); kk.tube([[-0.2, 0.035, q], [0.2, 0.035, q]], { w: 0.07, h: 0.05, bend: 0 }); for (const x of [-1, 1]) kk.foot(x * 0.17, q); } kk.tube([[0, 0.05, -0.45], [0, 0.05, 0.12]], { w: 0.07, h: 0.05, bend: 0 }); return { t: s.t, legs: s.legs, neck: { f: 24, r: 14 } }; };
  return curl(k, { make, body: '-', u: [[0.0, -1, 0.02], [0.0, -1, 0.02]], flex: [14, 132], roll: 0, load: 'db', one: true, spine: 26, brace: 'knee' });
}

/** Wrist curls with the forearms on the thighs. */
export function wristCurl(k, { palm = 'up', load = 'bar' } = {}) {
  const s = BODY.seat(k, { bare: true, lean: 26 }), up = palm === 'up', bar = load === 'bar' ? k.barbell({ plates: [0.11], len: 1.3 }) : load === 'cable' ? k.straightbar(0.6) : null, bells = load === 'db' ? [k.dumbbell(0.05, 0.06), k.dumbbell(0.05, 0.06)] : null, tw = load === 'cable' ? k.tower({ p: [0, 0, 1.36], rot: 180, h: 0.26 }) : null, end = V(); let rest = null; s.legs.L.p.x = 0.16;
  return { stretch: 0, free: !tw, joint: 'wrist',
    pose: (p) => ({ root: s.t.root, spine: { f: 24 }, neck: { f: 10 }, arms: { L: { u: V(up ? -0.02 : 0.10, -0.90, 0.50), f: V(up ? -0.03 : -0.12, 0.02, 1), pole: V(up ? 0.2 : 0.75, -1, -0.6), a: V(up ? 1 : -1, 0, 0), ext: lerp(up ? 46 : -44, up ? -46 : 46, p), curl: up ? lerp(0.72, 1, smooth(0, 0.4, p)) : 1, gird: { pro: 8 } } }, legs: s.legs }),
    sync: (rig) => { if (tw) { const c = midGrip(rig, V()); place(bar, c, X, tw.P.clone().sub(c)); end.set(0, bar.userData.top, 0).applyQuaternion(bar.quaternion).add(bar.position); tw.set(end, rest ?? (rest = tw.P.distanceTo(end))); } else if (bar) holdBar(bar, rig); else holdBells(bells, rig); }, load: tw ? (rig) => { const c = midGrip(rig, V()); return { at: c, dir: tw.P.clone().sub(c).normalize() }; } : handLoad };
}

/** Elbow extension with the upper arm fixed: pushdowns, overhead work, skull crushers, kickbacks. */
export const triceps = (k, o) => curl(k, { stretch: 0, flex: [110, 6], roll: 180, ...o });

/** One dumbbell held under its upper head by both flat hands. `c` = middle of that head's inner face, `v` = bell axis (up), `d` = where the fingers point. */
const cup = (c, v, d, pole) => ({ g: c.clone().add(V(0.052, 0, 0)), flat: [d.clone().add(V(-0.26, 0, 0)).normalize(), v], rad: 0, pole, curl: 0.04, spread: 3 });
/** One dumbbell held overhead in both hands. */
export function dbOverheadExt(k) {
  const B = BODY.upright(k, { th: 80, high: 1.34 }), t = B.t, bell = k.dumbbell(0.07, 0.085), v = V(0, 1, 0), d = V(0, 0, -1), at = (p) => { const a = lerp(212, 97, p) * D, r = lerp(0.30, 0.292, p); return t.at(0, 1.755 + r * Math.sin(a), 0.045 + r * Math.cos(a)); };
  return { stretch: 0, free: true,
    pose: (p) => ({ root: t.root, neck: { f: 8 }, arms: { L: { ...cup(at(p), v, d, t.dir(0.42, 1, 1.1)), gird: { el: 4, up: 6 } } }, legs: B.legs }),
    sync: (rig, p) => place(bell, at(p).addScaledVector(v, -0.065), v, X), load: handLoad };
}

/** Triceps extension machine: elbows on a pad, lever turns at the elbow. */
export function tricepsMachine(k) {
  const t0 = sit({ H: 0.5, pitch: -4, foot: 0.44, w: 0.2 }), t = t0.t, { st } = seatStation(k, t, { back: [1.0, 1.58], stackAt: [0, 0, -0.74], k: 6 }), U = V(0.02, -0.46, 0.89).normalize(), girdle = { pro: 4 }, L = 0.335, xw = 0.17, tilt = Math.asin(-U.y) / D, n = V(0, U.z, -U.y).normalize();
  k.rig.solve({ root: t.root, spine: { f: 2 }, arms: { L: bend(U.clone(), V(-1, 0, 0), 60, 90, { rad: 0.0185, gird: girdle }) } }); const e = k.rig.joint('elbow', 0), g = k.part(), pc = e.clone().addScaledVector(U, -0.065).addScaledVector(n, -0.052);
  k.pad(0.50, 0.15, { p: [0, pc.y, pc.z], r: [tilt, 0, 0], h: 0.055 }); k.tube([[0, pc.y - 0.07, pc.z + 0.01], [0, pc.y - 0.12, pc.z + 0.16], [0, 0.05, pc.z + 0.24]], { w: 0.06, h: 0.06, bend: 0.06 }); k.tube([[0, 0.04, 0.1], [0, 0.04, pc.z + 0.26]], { w: 0.09, h: 0.06, bend: 0 });
  for (const s of [-1, 1]) { k.add(cyl(0.048, 0.05, 28), 'dark', { p: [s * 0.34, 0, 0], r: [0, 0, 90], to: g }); k.tube([[s * 0.34, 0, 0], [s * 0.34, 0, L], [s * 0.255, 0, L]], { r: 0.017, bend: 0.05, to: g }); k.tube([[s * xw, 0.066, L], [s * 0.26, 0.066, L], [s * 0.26, -0.066, L], [s * xw, -0.066, L]], { r: 0.0115, bend: 0.022, to: g }); k.grip(0.132, { p: [s * xw, 0, L], r: [0, 0, 90], rad: 0.0185, to: g }); k.tube([[s * 0.34, e.y, e.z], [s * 0.34, e.y - 0.14, e.z + 0.10], [0, pc.y - 0.13, pc.z + 0.17]], { w: 0.045, h: 0.045, bend: 0.05 }); }
  g.position.set(0, e.y, e.z); const f = (p) => rot(U.clone().setX(0).normalize(), X, -lerp(116, 12, p)), at = (p) => V(xw, e.y, e.z).addScaledVector(f(p), L);
  return { stretch: 0, cam: [0.95, 1, 0.88],
    pose: (p) => ({ root: t.root, spine: { f: 2 }, neck: { look: 4 }, arms: { L: { g: at(p), a: rot(f(p), X, -90), pole: U.clone().add(V(0.05, -0.35, 0)), rad: 0.0185, gird: girdle } }, legs: t0.legs }),
    sync: (rig, p) => { const v = f(p); g.rotation.x = -Math.atan2(v.y, v.z); st.lift(p * 0.34); },
    load: (rig, p) => { const v = f(p); return { at: at(p).setX(0), dir: V(0, v.z, -v.y) }; } };
}

/** Cable rotation of the upper arm, elbow at the side, or raised to shoulder height (`high`). */
export function cuff(k, { dir = 'ext', high = false } = {}) {
  if (high) {
    const s = stand({ w: 0.15, knee: 8 }), tw = k.tower({ p: [0.46, 0, 1.18], rot: 180, h: 0.98 }), h = k.dhandle(), end = V(); let rest = null;
    return { stretch: 0, side: 0,
      pose: (p) => { const a = lerp(-14, 88, p) * D; return { root: s.t.root, neck: { look: 0 }, arms: { L: { u: V(1, 0.02, 0.16), f: V(-0.04, Math.sin(a), Math.cos(a)), pole: V(0, -0.3, -1), a: V(-1, 0, 0), rad: 0.0155, gird: { el: 2, pro: lerp(3, -5, p) } }, R: 'hip' }, legs: s.legs }; },
      sync: (rig) => { const g = grips(rig, 0.0155)[0]; holdHandle(h, g.g, g.a, tw.P, end); tw.set(end, rest ?? (rest = tw.P.distanceTo(end))); }, load: (rig) => { const g = grips(rig, 0.0155)[0].g.clone(); return { at: g, dir: tw.P.clone().sub(g).normalize() }; } };
  }
  const ex = dir === 'ext', s = stand({ w: 0.13, knee: 6 }), P = V(ex ? -1.0 : 1.0, 1.10, 0.18), tw = k.tower({ p: [P.x * 1.115, 0, P.z], rot: ex ? 90 : -90, h: P.y }), h = k.dhandle(), end = V(); let rest = null;
  return { stretch: 0, side: 0,
    pose: (p) => { const a = lerp(ex ? -40 : 48, ex ? 52 : -40, p) * D; return { root: s.t.root, neck: { look: 0 }, arms: { L: { u: V(0.20, -1, 0.10), f: V(Math.sin(a), 0, Math.cos(a)), pole: V(0, 0, -1), a: Y, rad: 0.0155, gird: { pro: ex ? lerp(5, -8, p) : 2 } }, R: 'hip' }, legs: s.legs }; },
    sync: (rig) => { const g = grips(rig, 0.0155)[0]; holdHandle(h, g.g, g.a, tw.P, end); tw.set(end, rest ?? (rest = tw.P.distanceTo(end))); }, load: (rig) => { const g = grips(rig, 0.0155)[0].g.clone(); return { at: g, dir: tw.P.clone().sub(g).normalize() }; } };
}

/** Lying dumbbell pullover. */
export function pullover(k) {
  const B = BODY.supine(k, { th: 0 }), t = B.t, bell = k.dumbbell(0.07, 0.085), arm = (p) => { const a = lerp(2, 84, p) * D; return { a: V(0, 0, 0).addScaledVector(t.t, Math.cos(a)).addScaledVector(t.n, Math.sin(a)), d: V(0, 0, 0).addScaledVector(t.t, Math.sin(a)).addScaledVector(t.n, -Math.cos(a)) }; };
  const at = (p) => { const { a } = arm(p); return t.at(0, PEL + SHO, 0).addScaledVector(a, 0.545); }, axis = (p) => { const { a } = arm(p); return a.clone().lerp(Y, 0.3 * (1 - p)).normalize(); }, tips = (p) => { const v = axis(p), { d } = arm(p); return d.clone().addScaledVector(v, -d.dot(v)).normalize(); };
  return { stretch: 0, free: true,
    pose: (p) => ({ root: t.root, spine: { f: lerp(-9, -3, p) }, neck: { f: lerp(26, 17, p) }, arms: { L: { ...cup(at(p), axis(p), tips(p), t.dir(1, 0.1, -0.1)), gird: { el: lerp(9, 0, p) } } }, legs: B.legs }),
    sync: (rig, p) => { const v = axis(p); place(bell, at(p).addScaledVector(v, -0.065), v, X); }, load: handLoad };
}
/** Lateral raise while leaning away from a post: the right hand holds on, the left arm works. */
export function leanRaise(k, { lean = 17 } = {}) {
  const c = Math.cos(lean * D), n = Math.sin(lean * D), F = V(-0.10, 0, 0), at = (x, y, z) => V(F.x + x * c + y * n, y * c - x * n, z), bell = k.dumbbell(0.055, 0.075), px = -0.458;
  upright(k, px, 0, 2.05, { s: 0.06 }); k.tube([[px, 0.035, -0.42], [px, 0.035, 0.42]], { w: 0.07, h: 0.05, bend: 0 }); k.tube([[px - 0.34, 0.035, 0], [px, 0.035, 0]], { w: 0.07, h: 0.05, bend: 0 }); for (const z of [-0.37, 0.37]) k.foot(px, z); k.foot(px - 0.3, 0); k.tube([[px, 1.5, 0.075], [px, 1.3, 0.075]], { r: 0.017, bend: 0, mat: 'chrome' }); for (const y of [1.3, 1.5]) k.tube([[px, y, 0], [px, y, 0.075]], { r: 0.012, bend: 0, mat: 'dark' });
  const root = { p: at(0, PEL - 0.012, 0), r: [0, 0, lean] };
  return { stretch: 0, free: true, side: 0,
    pose: (p) => { const a = lerp(-89, 4, p) * D, u = V(Math.cos(a), Math.sin(a), lerp(0.05, 0.24, smooth(0, 1, p))).normalize(), h = V(Math.sin(a), -Math.cos(a), 0); return { root, neck: { l: -lean * 0.6 }, arms: { L: bend(u, h, lerp(6, 12, p), 90, { a: V(-0.2 * p, 0, 1), rad: 0.0155, gird: { el: 5 * p } }), R: { g: V(px, 1.415, 0.075), a: V(0, 1, 0), pole: V(-0.2, -1, -0.5), rad: 0.017 } }, legs: { L: { p: V(0.02, 0, 0.107), r: [0, 0, 0] }, R: { p: V(-0.17, 0, 0.107), r: [0, 0, 0] } } }; },
    sync: (rig) => { const g = grips(rig, 0.0155)[0]; place(bell, g.g, g.a, Y); }, load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN }) };
}

/** Side-lying external rotation with a dumbbell: the top arm works. */
export function cuffLying(k) {
  k.add(rbox(1.95, 0.014, 0.68, 0.005, 1), 'mat', { p: [-0.1, 0, 0.04] }); const bell = k.dumbbell(0.042, 0.05), b = sideRest(k);
  return { stretch: 0, free: true, side: 0,
    pose: (p) => { const a = lerp(-22, 62, p) * D; return { root: b.root, neck: b.neck, arms: { R: b.under, L: { u: V(0.99, -0.03, 0.03), f: V(0.02, Math.sin(a), Math.cos(a)), pole: V(0, -0.2, -1), a: V(-1, 0, 0), rad: 0.0155, gird: { pro: lerp(4, -6, p) } } }, legs: { L: b.over, R: b.lower } }; },
    sync: (rig) => { const g = grips(rig, 0.0155)[0]; place(bell, g.g, g.a, Y); }, load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN }) };
}
