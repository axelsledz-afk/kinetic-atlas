/** Pressing, dips and push-ups. */
import { V, D, X, Y, Z, DOWN, Torso, lerp, mix, rot, clamp, smooth, solve1, stand, sit, holdBar, holdBells, handLoad, midGrip, BACK, SEAT, SHO, PEL, ANK, T1, REACH } from './moves.js';
import { bench, pressStation, smith, seatStation, rack, base, ankleRollers, assistTower } from './gym.js';
import { rbox, cyl } from './kit.js';

const reachUp = (w) => Math.sqrt(Math.max(0.05, REACH * REACH - (w - 0.17) * (w - 0.17)));

/**
 * Lying or seated free-weight press.
 * th: bench angle (0 flat, 30 incline, 80 upright) · w: half grip width · touch: where the bar lands [height, depth] on the standing body
 */
export function press(k, { th = 0, impl = 'bar', w = 0.39, top = null, touch = [1.27, 0.165], plates = [0.19, 0.19], arch = 7, elbow = [0.62, -1, 0.3], neutral = 0, start = 0, foot = 0.42, station = true, H, twist = 0 } = {}) {
  const seated = th > 12, dec = th < -5, h = H ?? (seated ? 0.45 : dec ? 0.5 : 0.43);
  const t = new Torso(V(0, h + (seated ? SEAT : BACK), 0.30 * Math.cos(th * D) + (seated ? 0 : 0.02)), th - 90), db = impl === 'db';
  bench(k, t, { flat: !seated && !dec, high: seated ? 1.76 : 1.87 });
  const sh = t.at(0.17, PEL + SHO, 0), tw = top ?? (db ? 0.13 : w), y0 = sh.y + reachUp(tw) - (dec ? 0.034 : 0.009);
  const A = V(tw, y0, sh.z + (seated && th > 60 ? 0.01 : 0)), B = db ? t.at(w, touch[0], touch[1]) : t.at(0, touch[0], touch[1]); B.x = w;
  if (impl === 'smith') { A.z = B.z; A.y = sh.y + Math.sqrt(Math.max(0.05, REACH * REACH - (tw - 0.17) ** 2 - (B.z - sh.z) ** 2)) - 0.012; }
  const pole = V(...elbow).addScaledVector(t.t, -0.3), ax = rot(V(-1, 0, 0), Y, 0).addScaledVector(t.t, neutral ? Math.tan(neutral * D) : 0).normalize();
  let bar, bells; if (impl === 'smith') bar = smith(k, { z: A.z, plates }); else if (db) bells = [k.dumbbell(0.075, 0.09), k.dumbbell(0.075, 0.09)]; else { bar = k.barbell({ plates }); if (station) pressStation(k, sh.z - 0.16, y0 - 0.06); }
  if (dec) { const a = V(0, t.p.y - 0.13, t.p.z + 0.655), kn = V(0, t.p.y + 0.045, t.p.z + 0.33); ankleRollers(k, V(0, a.y + 0.05, a.z + 0.075), { r: 0.048 }); ankleRollers(k, kn, { r: 0.055 }); k.tube([[0, 0.05, kn.z + 0.03], [0, kn.y, kn.z]], { w: 0.06, h: 0.06, bend: 0 }); k.tube([[0, 0.05, a.z + 0.02], [0, a.y + 0.05, a.z + 0.075]], { w: 0.05, h: 0.05, bend: 0 }); k.tube([[0, 0.045, t.p.z - 0.2], [0, 0.045, a.z + 0.08]], { w: 0.07, h: 0.05, bend: 0 }); k.tube([[-0.22, 0.035, a.z + 0.06], [0.22, 0.035, a.z + 0.06]], { w: 0.07, h: 0.05, bend: 0 }); }
  const legs = dec ? { L: { u: V(0.03, 0.26, 0.96), f: V(0, -0.86, 0.5), pole: Y, ank: 10 } } : { L: { p: V(0.25, 0, t.p.z + foot + (seated ? 0.03 : 0)), r: [0, 6, 0], pole: V(0.35, 0.4, 1) } };
  return {
    stretch: start ? 0 : 1, free: true,
    pose: (p) => { const q = start ? 1 - p : p, g = mix(A, B, q); if (!db && th < 60) g.z = lerp(A.z, B.z, q * (2 - q) * 0.5 + q * 0.5);
      return { root: t.root, spine: { f: -arch, w: [arch * 0.5, 0, 0, -arch * 0.5] }, neck: { f: seated && th > 60 ? 0 : 6 }, arms: { L: { g, a: twist ? rot(V(-1, 0, 0), Y, -180 * smooth(0.05, 0.85, q)) : ax, pole: twist ? mix(V(0.6, -1, 0.25), pole, q) : pole, ext: impl === 'bar' ? 8 : 4, gird: { pro: -7, tilt: 4 } } }, legs }; },
    sync: (rig) => { if (bells) holdBells(bells, rig); else { holdBar(bar, rig); if (impl === 'smith') bar.position.z = A.z; } },
    load: handLoad,
  };
}

/** Standing overhead press. */
export function ohp(k, { impl = 'bar', w = 0.27, plates = [0.17], push = 0 } = {}) {
  const s = stand({ w: 0.15, knee: 8 }), db = impl === 'db', A = V(w, 1.475, 0.125), B = V(db ? 0.16 : w, 1.47 + reachUp(db ? 0.16 : w) + 0.045, -0.015); if (db) { A.set(0.30, 1.52, 0.05); }
  const bar = db ? null : k.barbell({ plates }), bells = db ? [k.dumbbell(0.07, 0.08), k.dumbbell(0.07, 0.08)] : null; if (!db) rack(k, { z: -0.62, hook: 1.36, x: 0.6, h: 2.3 });
  const y0 = s.t.p.y;
  return { stretch: 0, free: true,
    pose: (p) => { const g = mix(A, B, p); g.z += 0.028 * Math.sin(Math.PI * clamp(p * 1.7)) * (db ? 0 : 1); const dip = push ? push * Math.max(0, Math.sin(Math.PI * clamp(p / 0.42))) : 0, t = new Torso(V(0, y0 - dip, 0.004), -5 + 4 * p); return { root: t.root, spine: { f: -5 + 3 * p }, neck: { look: 4 }, arms: { L: { g, a: V(-1, 0, 0), pole: V(0.55, -1, 0.55 - 0.35 * p), ext: 10, gird: { el: 6 * p } } }, legs: s.legs }; },
    sync: (rig) => { if (db) holdBells(bells, rig); else holdBar(bar, rig); }, load: handLoad };
}

/** Push-up family: hands on the floor, on handles or on a bench (`desk`), feet on the floor or raised, or on the knees. */
export function pushup(k, { w = 0.3, feetY = 0, handY = 0, desk = false, knees = false, low = 0.175, top = 0.575, diamond = false, elbow = [0.75, 0.25, -1] } = {}) {
  const za = -0.86, step = handY > 0.02 && !desk, stool = (y, z) => { k.pad(0.9, 0.34, { p: [0, y, z], h: 0.07 }); base(k, z - 0.13, z + 0.13, { w: 0.8, spine: false }); for (const s of [-1, 1]) k.tube([[s * 0.3, 0.05, z], [s * 0.3, y - 0.08, z]], { w: 0.06, h: 0.06, bend: 0 }); };
  if (feetY) stool(feetY, za - 0.03);
  if (step) for (const s of [-1, 1]) { k.grip(0.13, { p: [s * w, handY, 0.36], r: [0, 90, 0], rad: 0.017 }); k.tube([[s * w, handY - 0.0, 0.29], [s * w, 0.02, 0.25], [s * w, 0.012, 0.47], [s * w, handY, 0.43]], { r: 0.011, bend: 0.03, mat: 'dark' }); }
  else if (!desk) k.add(rbox(0.72, 0.012, 1.95, 0.005, 1), 'mat', { p: [0, 0.0, -0.22] });
  // the body turns as one plank round the ankles, or round the knees
  const piv = knees ? V(0, 0.064, -0.36) : V(0, feetY + 0.105 + (step || feetY || desk ? 0 : 0.006), za), L = knees ? T1 : PEL - ANK, plank = (a) => new Torso(V(0, piv.y + L * Math.sin(a * D), piv.z + L * Math.cos(a * D)), 90 - a), tilt = (hs) => Math.asin((hs - piv.y) / (L + SHO)) / D;
  let up = tilt(top + handY), down = tilt(low + handY), zh = plank(up).at(0, PEL + SHO, 0).z - 0.02;
  if (desk) { down = solve1((a) => plank(a).at(0, 1.30, 0.135).y - handY - 0.03, 0, 70); zh = plank(down).at(0, 1.33, 0).z + 0.02; up = solve1((a) => plank(a).at(0.17, PEL + SHO, 0).distanceTo(V(w, handY, zh)) - 0.6, down, 80); stool(handY, zh + 0.06); }
  const g = V(w, handY + (step ? 0 : 0.006), step ? 0.36 : zh), hand = step ? { g, a: Z, pole: V(...elbow), rad: 0.017 } : { g, flat: [V(diamond ? -0.36 : 0.08, 0, 1).normalize(), DOWN], rad: 0, pole: V(...elbow), curl: -0.1, thumb: diamond ? 0 : 0.1, spread: 5 };
  return { stretch: 1,
    pose: (p) => { const t = plank(desk ? lerp(up, down, p) : tilt(lerp(top, low, p) + handY));
      return { root: t.root, spine: { f: -1 }, neck: { f: knees ? -24 : -14 }, arms: { L: { ...hand, gird: { pro: 6 - 12 * p } } }, legs: { L: knees ? { u: t.dir(0.02, -1, 0), f: V(-0.03, 0.30, -1), pole: V(0, -1, 0.3), ank: 52 } : { p: V(0.09, feetY + (feetY || desk ? 0 : 0.006), za - 0.045), r: [82, 0, 0], pole: V(0, -1, 0.2), toe: 45 } } }; },
    load: (rig) => { const c = midGrip(rig); c.y = handY; return { at: c, dir: Y, ground: true }; } };
}

/** Seated dip machine: handles beside the hips, pushed straight down. */
export function dipMachine(k, { w = 0.30 } = {}) {
  const s0 = sit({ H: 0.52, pitch: -5, foot: 0.46, w: 0.17 }), T = s0.t, { st } = seatStation(k, T, { back: [0.99, 1.60], stackAt: [0, 0, -0.80] }), sh = T.at(0, PEL + SHO, 0), hi = sh.y - 0.35, lo = sh.y - 0.592, piv = V(0, (hi + lo) / 2, -0.60), R = V(0, hi - piv.y, sh.z + 0.09 - piv.z), ang = 2 * Math.atan2(R.y, R.z) / D, at = (p) => rot(R, X, ang * p).add(piv).setX(w), lever = k.part(); lever.position.copy(piv);
  for (const s of [-1, 1]) { k.tube([[s * 0.42, 0, 0], [s * 0.42, R.y * 0.7, R.z * 0.62], [s * w, R.y, R.z - 0.10], [s * w, R.y, R.z + 0.085]], { r: 0.021, bend: 0.08, to: lever }); k.grip(0.14, { p: [s * w, R.y, R.z], r: [0, 90, 0], rad: 0.0245, to: lever }); k.add(cyl(0.05, 0.08, 28), 'dark', { p: [s * 0.42, 0, 0], r: [0, 0, 90], to: lever }); k.tube([[s * 0.42, 0.04, -0.72], [s * 0.42, piv.y - 0.03, piv.z]], { w: 0.07, h: 0.07, bend: 0 }); k.foot(s * 0.42, -0.72); }
  k.tube([[-0.44, piv.y, piv.z], [0.44, piv.y, piv.z]], { r: 0.018, bend: 0, mat: 'chrome' }); k.tube([[-0.42, 0.04, -0.72], [0.42, 0.04, -0.72]], { w: 0.09, h: 0.06, bend: 0 });
  return { stretch: 0, cam: [0.9, 1, 0.88],
    pose: (p) => ({ root: T.root, spine: { f: 3 }, neck: { look: 2 }, arms: { L: { g: at(p), a: Z, pole: V(0.35, 0.25, -1), rad: 0.0245, gird: { el: lerp(5, -6, p), pro: -4 } } }, legs: s0.legs }),
    sync: (rig, p) => { lever.rotation.x = ang * p * D; st.lift(p * 0.36); }, load: (rig, p) => ({ at: midGrip(rig), dir: rot(R, X, ang * p - 90).normalize() }) };
}

/** Parallel-bar dip; `lean` decides chest or triceps. `assist`: kneeling on the pad of the assist tower. */
export function dip(k, { lean = [10, 30], w = 0.27, belt = true, assist = false, deep = 0.262, elbow = [0.35, 0.3, -1] } = {}) {
  const H = 1.34, tower = assist ? assistTower(k, { yb: 2.42, dip: [w, H, 0] }) : null; if (!assist) { for (const s of [-1, 1]) { k.tube([[s * w, H, 0.24], [s * w, H, -0.52], [s * (w + 0.12), 0.9, -0.62], [s * (w + 0.12), 0.03, -0.62]], { r: 0.021, bend: 0.12 }); k.grip(0.2, { p: [s * w, H, 0.02], r: [0, 90, 0], rad: 0.0235 }); k.tube([[s * (w + 0.12), 0.035, -0.72], [s * (w + 0.12), 0.035, 0.5]], { ...{ w: 0.07, h: 0.05 }, bend: 0 }); k.foot(s * (w + 0.12), 0.44); k.foot(s * (w + 0.12), -0.66); k.tube([[s * (w + 0.12), 0.05, 0.12], [s * (w + 0.12), 0.66, -0.6]], { w: 0.045, h: 0.045, bend: 0 }); } k.tube([[-w - 0.12, 0.8, -0.62], [w + 0.12, 0.8, -0.62]], { w: 0.07, h: 0.05, bend: 0 }); k.tube([[-w - 0.12, 0.1, -0.62], [w + 0.12, 0.1, -0.62]], { w: 0.07, h: 0.05, bend: 0 }); }
  const g = V(w, H + 0.0, 0.0), plate = belt ? k.part() : null; if (plate) { k.plate(0.15, 0.035, 0, plate); }
  const chain = belt ? k.cable(0.004) : null;
  return { stretch: 1,
    pose: (p) => { const a = lerp(lean[0], lean[1], p), dy = lerp(0.592, deep, p), sz = lerp(0.015, 0.10 + lean[1] * 0.0022, p), t = new Torso(V(0, 0, 0), a), off = t.at(0, PEL + SHO, -0.004); t.p.set(0, H + dy - off.y, sz - off.z);
      return { root: t.root, spine: { f: 6 }, neck: { look: 6 }, arms: { L: { g, a: Z, pole: V(...elbow), rad: 0.022, ext: 0, gird: { el: -6 * (1 - p), pro: -4 } } }, legs: { L: assist ? { u: V(0.04, -1, 0.10), f: V(0, -0.06, -1), pole: Z, ank: 60 } : { u: t.dir(0.05, -1, 0.14), f: t.dir(0.03, -0.55, -0.85), pole: t.dir(0, 0, 1), ank: 34 } } }; },
    sync: (rig, p) => { tower?.follow(rig, 0.06 + 0.34 * p); if (plate) { const c = rig.joint('pelvis'); plate.position.set(0, c.y - 0.44, c.z + 0.16); plate.rotation.set(0, Math.PI / 2, 0); k.span(chain, V(0, c.y + 0.02, c.z + 0.13), V(0, c.y - 0.42, c.z + 0.16)); } },
    load: (rig) => ({ at: midGrip(rig), dir: Y, ground: true }) };
}

/** Selector chest or shoulder press with guided levers. dir: 'chest' | 'incline' | 'shoulder' */
export function pressMachine(k, { dir = 'chest', w = 0.36 } = {}) {
  const sh = dir === 'shoulder', inc = dir === 'incline', t = sit({ H: 0.5, z: 0, pitch: sh ? -8 : inc ? -22 : -6, foot: 0.50, w: 0.21 }), T = t.t;
  const { st } = seatStation(k, T, { back: [0.99, sh ? 1.66 : 1.62], head: true, stackAt: [0, 0, -0.78] });
  // handle path: an arc round the lever's pivot
  const yS = T.at(0, PEL + SHO, 0), A = sh ? T.at(0, 1.50, 0.06) : T.at(0, inc ? 1.36 : 1.30, 0.175), piv = sh ? V(0, yS.y - 0.12, yS.z - 0.62) : inc ? V(0, 2.02, -0.52) : V(0, 1.98, 0.03), R = A.clone().sub(piv), ang = sh ? -47 : inc ? -21 : -20.5;
  const at = (p) => rot(R, X, ang * p).add(piv).setX(0), arms = [1, -1].map((s) => { const g = k.part(); g.position.copy(piv); return { g, s }; });
  for (const { g, s } of arms) {
    const e = R, xh = w, o = 0.5;
    if (sh) { k.tube([[s * o, 0, 0], [s * o, e.y * 0.35, e.z * 0.62], [s * (xh + 0.09), e.y, e.z], [s * (xh - 0.09), e.y, e.z]], { r: 0.022, bend: 0.09, to: g }); k.grip(0.14, { p: [s * (xh - 0.005), e.y, e.z], rad: 0.0245, to: g }); }
    else { k.tube([[s * o, 0, 0], [s * o, e.y * 0.8, e.z * 0.8 - (inc ? 0 : 0)], [s * (xh + 0.1), e.y, e.z], [s * (xh - 0.08), e.y, e.z]], { r: 0.022, bend: 0.1, to: g }); k.grip(0.14, { p: [s * (xh - 0.005), e.y, e.z], rad: 0.0245, to: g }); }
    k.add(cyl(0.045, 0.09, 28), 'dark', { p: [s * o, 0, 0], r: [0, 0, 90], to: g });
  }
  k.tube([[-0.56, piv.y, piv.z], [0.56, piv.y, piv.z]], { r: 0.018, bend: 0, mat: 'chrome' });
  if (sh) for (const s of [-1, 1]) k.tube([[s * 0.4, 0.04, -0.72], [s * 0.4, piv.y - 0.03, piv.z]], { w: 0.07, h: 0.07, bend: 0 }); else for (const s of [-1, 1]) k.tube([[s * 0.4, 0.04, -0.72], [s * 0.4, 1.9, -0.6], [s * 0.4, piv.y - (inc ? 0.04 : 0.03), piv.z + (inc ? 0.06 : 0)]], { w: 0.07, h: 0.07, bend: inc ? 0.03 : 0.16 });
  k.tube([[-0.44, 0.04, -0.72], [0.44, 0.04, -0.72]], { w: 0.09, h: 0.06, bend: 0 }); if (!sh) k.tube([[-0.4, 1.86, -0.58], [0.4, 1.86, -0.58]], { w: 0.07, h: 0.05, bend: 0 });
  return { stretch: 0, cam: [0.92, 1, 0.86],
    pose: (p) => { const g = at(p); g.x = w; return { root: T.root, spine: { f: -5 }, neck: { look: 0 }, arms: { L: { g, a: V(-1, 0, 0), pole: sh ? V(0.7, -1, 0.35) : V(0.8, inc ? -0.9 : -0.62, -0.4), rad: 0.024, ext: 10, gird: { pro: -8 + 6 * p, tilt: 4 } } }, legs: t.legs }; },
    sync: (rig, p) => { for (const a of arms) a.g.rotation.x = ang * p * D; st.lift(p * 0.4); },
    load: (rig, p) => ({ at: midGrip(rig), dir: rot(R, X, ang * p + (ang > 0 ? -90 : 90)).normalize() }) };
}
