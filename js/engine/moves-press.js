/** Pressing, dips and push-ups. */
import { V, D, X, Y, Z, DOWN, Torso, lerp, mix, rot, clamp, smooth, solve1, stand, sit, holdBar, holdBells, handLoad, midGrip, grips, place, fit, straight, BACK, SEAT, SHO, PEL, ANK, T1, REACH, onToes } from './moves.js';
import { bench, pressStation, smith, seatStation, rack, base, legHold, assistTower } from './gym.js';
import { rbox, cyl } from './kit.js';

const reachUp = (w) => Math.sqrt(Math.max(0.05, REACH * REACH - (w - 0.17) * (w - 0.17)));

/**
 * Lying or seated free-weight press.
 * th: bench angle (0 flat, 30 incline, 80 upright) · w: half grip width · touch: where the bar lands [height, depth] on the standing body
 * floor: on a mat, the elbows stop on the floor · one: left arm only · sup: underhand grip
 */
export function press(k, { th = 0, impl = 'bar', w = 0.39, top = null, touch = [1.27, 0.165], plates = [0.19, 0.19], arch = 7, elbow = [0.62, -1, 0.3], neutral = 0, start = 0, foot = 0.42, station = true, H, twist = 0, one = false, sup = false, floor = false } = {}) {
  const seated = th > 12, dec = th < -5, h = H ?? (floor ? 0.018 : seated ? 0.45 : dec ? 0.5 : 0.43);
  const t = new Torso(V(0, h + (seated ? SEAT : BACK), 0.30 * Math.cos(th * D) + (seated ? 0 : 0.02)), th - 90), db = impl === 'db';
  if (floor) k.add(rbox(0.72, 0.012, 1.95, 0.005, 1), 'mat', { p: [0, 0, 0.12] }); else bench(k, t, { flat: !seated && !dec, high: seated ? 1.76 : 1.87 });
  const sh = t.at(0.17, PEL + SHO, 0), tw = top ?? (db ? 0.13 : w), y0 = sh.y + reachUp(tw) - (dec ? 0.034 : 0.009);
  const A = V(tw, y0, sh.z + (seated && th > 60 ? 0.01 : 0)), B = db ? t.at(w, touch[0], touch[1]) : t.at(0, touch[0], touch[1]); B.x = w;
  if (impl === 'smith') { A.z = B.z; A.y = sh.y + Math.sqrt(Math.max(0.05, REACH * REACH - (tw - 0.17) ** 2 - (B.z - sh.z) ** 2)) - 0.012; }
  const pole = V(...elbow).addScaledVector(t.t, -0.3), ax = V(sup ? 1 : -1, 0, 0).addScaledVector(t.t, neutral ? Math.tan(neutral * D) : 0).normalize();
  let bar, bells; if (impl === 'smith') bar = smith(k, { z: A.z, plates }); else if (db) bells = [k.dumbbell(0.075, 0.09), one ? null : k.dumbbell(0.075, 0.09)]; else { bar = k.barbell({ plates }); if (seated && th > 60) rack(k, { z: sh.z - 0.24, h: 2.05, x: 0.6, depth: 0.55, hook: sh.y + 0.42 }); else if (station && !floor) pressStation(k, sh.z - 0.16, y0 - 0.06, 0.6, dec ? 0.1 : 0.3); }
  const hook = { u: V(0.07, 0.24, 0.96).normalize(), f: V(0.02, -0.9, 0.42).normalize(), pole: Y, ank: 6 }; if (dec) legHold(k, t, hook);
  const legs = dec ? { L: hook } : floor ? { L: { p: V(0.17, 0.008, t.p.z + 0.50), r: [0, -4, 0], pole: V(0.12, 1, 0.3) } } : { L: { p: V(0.25, 0, t.p.z + foot + (seated ? 0.03 : 0)), r: [0, 6, 0], pole: V(0.35, 0.4, 1) } };
  const pose = (p, ya = A.y) => { const q = start ? 1 - p : p, g = mix(A.clone().setY(ya), B, q); if (!db && th < 60) g.z = lerp(A.z, B.z, q * (2 - q) * 0.5 + q * 0.5);
    return { root: t.root, spine: { f: -arch, w: [arch * 0.5, 0, 0, -arch * 0.5] }, neck: { f: seated && th > 60 ? 9 : 13 }, arms: { L: { g, a: twist ? rot(V(-1, 0, 0), Y, -180 * smooth(0.05, 0.85, q)) : ax, pole: twist ? mix(V(0.6, -1, 0.25), pole, q) : pole, ext: impl === 'bar' ? 8 : 4, gird: { pro: -7, tilt: 4 } }, ...(one ? { R: 'hip' } : {}) }, legs }; };
  A.y = straight(k, (v) => pose(start ? 1 : 0, v), A.y - 0.15, A.y + 0.08); if (floor) B.y = fit(k, (v) => { B.y = v; return pose(start ? 0 : 1); }, (r) => r.joint('elbow', 0).y, 0.068, 0.2, 0.6);
  return { stretch: start ? 0 : 1, free: true, side: one ? 0 : undefined, pose, load: one ? (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN }) : handLoad, sync: (rig) => { if (bells) holdBells(bells, rig); else { holdBar(bar, rig); if (impl === 'smith') bar.position.z = A.z; } } };
}

/** Standing overhead press. `one`: left arm only, with a dumbbell or a kettlebell. */
export function ohp(k, { impl = 'bar', w = 0.27, plates = [0.17], push = 0, one = false } = {}) {
  if (one) return ohpOne(k, impl === 'kb');
  const s = stand({ w: 0.15, knee: 8 }), db = impl === 'db', A = V(w, 1.475, 0.125), B = V(db ? 0.16 : w, 1.47 + reachUp(db ? 0.16 : w) + 0.045, -0.015); if (db) { A.set(0.30, 1.52, 0.05); }
  const bar = db ? null : k.barbell({ plates }), bells = db ? [k.dumbbell(0.07, 0.08), k.dumbbell(0.07, 0.08)] : null; if (!db) rack(k, { z: -0.62, hook: 1.36, x: 0.6, h: 2.3 });
  const y0 = s.t.p.y;
  return { stretch: 0, free: true,
    pose: (p) => { const g = mix(A, B, p); g.z += 0.028 * Math.sin(Math.PI * clamp(p * 1.7)) * (db ? 0 : 1); const dip = push ? push * Math.max(0, Math.sin(Math.PI * clamp(p / 0.42))) : 0, t = new Torso(V(0, y0 - dip, 0.004), -5 + 4 * p); return { root: t.root, spine: { f: -5 + 3 * p }, neck: { look: 4 }, arms: { L: { g, a: V(-1, 0, 0), pole: V(0.55, -1, 0.55 - 0.35 * p), ext: 10, gird: { el: 6 * p } } }, legs: s.legs }; },
    sync: (rig) => { if (db) holdBells(bells, rig); else holdBar(bar, rig); }, load: handLoad };
}

/** One-arm press from the shoulder. A kettlebell lies against the outside of the forearm. */
function ohpOne(k, kb) {
  const s = stand({ w: 0.15, knee: 8 }), t = s.t, o = kb ? k.kettlebell() : k.dumbbell(0.07, 0.08), A = t.at(0.205, 1.475, 0.105), B = V(0.185, t.at(0.17, PEL + SHO, 0).y + 0.665, 0.0);
  return { stretch: 0, side: 0, free: true,
    pose: (p) => { const q = smooth(0.1, 0.75, p); return { root: { p: t.p, r: [-1, 0, lerp(0, -2, p)] }, spine: { f: -3, l: -2 * p }, neck: { look: 2 }, arms: { L: { g: mix(A, B, p).add(V(0.02 * Math.sin(Math.PI * p), 0, 0.015 * Math.sin(Math.PI * p))), a: mix(V(-0.35, 0.1, -1), V(-1, 0, -0.18), q).normalize(), pole: mix(V(0.32, -1, 0.25), V(0.75, -1, 0.2), p), rad: kb ? 0.0165 : 0.0155, gird: { el: 7 * p, up: 4 * p } }, R: 'hip' }, legs: s.legs }; },
    sync: (rig) => { const g = grips(rig, kb ? 0.0165 : 0.0155)[0]; place(o, g.g, g.a, kb ? g.n.clone().multiplyScalar(0.96).addScaledVector(g.d, 0.28) : Y); }, load: (rig) => ({ at: grips(rig, 0.0165)[0].g.clone(), dir: DOWN }) };
}

/** Push-up family: hands on the floor, on handles or on a bench (`desk`), feet on the floor or raised, or on the knees. `plate`: extra weight on the upper back. */
export function pushup(k, { w = 0.3, feetY = 0, handY = 0, desk = false, knees = false, low = 0.175, top = 0.565, plate = false, diamond = false, elbow = diamond ? [1, 0.1, -0.45] : [0.75, 0.25, -1], yaw = diamond ? -0.12 : 0.08 } = {}) {
  const hw = diamond ? Math.max(w, 0.11) : w;
  const hyaw = diamond ? 0.55 : yaw;
  const helb = diamond ? [0.25, 0.45, -1] : elbow;
  const step = handY > 0.02 && !desk, m = feetY || desk ? 0 : 0.006, hy = desk || step ? handY : 0.006, toe = onToes(0.10, feetY + m, -0.90), za = toe.ankle.z, stool = (y, z) => { k.pad(0.9, 0.34, { p: [0, y, z], h: 0.07 }); base(k, z - 0.13, z + 0.13, { w: 0.8, spine: false }); for (const s of [-1, 1]) k.tube([[s * 0.3, 0.05, z], [s * 0.3, y - 0.08, z]], { w: 0.06, h: 0.06, bend: 0 }); };
  const pl = plate ? k.part() : null; if (pl) k.plate(0.17, 0.046, 0, pl); if (feetY) stool(feetY, za + 0.03);
  if (step) for (const s of [-1, 1]) { k.grip(0.13, { p: [s * hw, handY, 0.36], r: [0, 90, 0], rad: 0.017 }); k.tube([[s * hw, handY, 0.29], [s * hw, 0.02, 0.25], [s * hw, 0.012, 0.47], [s * hw, handY, 0.43]], { r: 0.011, bend: 0.03, mat: 'dark' }); }
  if (!desk && !feetY) k.add(rbox(0.72, 0.012, 1.95, 0.005, 1), 'mat', { p: [0, 0.0, -0.22] });
  // the body turns as one plank round the ankles, or round the knees
  const piv = knees ? V(0, 0.068, -0.36) : toe.ankle.clone().setX(0), L = knees ? T1 : PEL - ANK, plank = (a) => new Torso(V(0, piv.y + L * Math.sin(a * D), piv.z + L * Math.cos(a * D)), 90 - a), tilt = (hs) => Math.asin((hs - piv.y) / (L + SHO)) / D;
  let up = tilt(top + handY), down = tilt(low + handY), zh = plank(up).at(0, PEL + SHO, 0).z - 0.02;
  if (desk) { down = solve1((a) => plank(a).at(0, 1.30, 0.135).y - handY - 0.03, 0, 70); zh = plank(down).at(0, 1.33, 0).z + 0.02; up = solve1((a) => plank(a).at(0.17, PEL + SHO, 0).distanceTo(V(hw, handY, zh)) - 0.582, down, 80); stool(handY, zh + 0.06); }
  const g = V(hw, hy, step ? 0.36 : zh), hand = step ? { g, a: Z, pole: V(...helb), rad: 0.017 } : { g, flat: [V(hyaw, 0, 1).normalize(), DOWN], rad: 0, pole: V(...helb), spread: 5 };
  return { stretch: 1,
    pose: (p) => { const t = plank(desk ? lerp(up, down, p) : tilt(lerp(top, low, p) + handY));
      return { root: t.root, spine: { f: -1 }, neck: { f: knees ? -24 : -14 }, arms: { L: { ...hand, gird: { pro: 6 - 12 * p } } }, legs: { L: knees ? { u: t.dir(0.02, -1, 0), f: V(-0.03, 0.30, -1), pole: V(0, -1, 0.3), ank: 52 } : toe.leg } }; },
    sync: (rig) => { if (pl) { const q = rig.q[rig.idx.thorax]; place(pl, rig.at('thorax', V(0, 1.335, -0.126)), V(0, 0, 1).applyQuaternion(q), V(0, 1, 0).applyQuaternion(q)); } },
    load: (rig) => { const c = midGrip(rig); c.y = handY; return { at: c, dir: Y, ground: true }; } };
}

/** Seated dip machine: handles beside the hips, pushed straight down. */
export function dipMachine(k, { w = 0.30 } = {}) {
  const s0 = sit({ H: 0.52, pitch: -5, foot: 0.46, w: 0.17 }), T = s0.t, { st } = seatStation(k, T, { back: [0.99, 1.60], stackAt: [0, 0, -0.80] }), sh = T.at(0, PEL + SHO, 0), hi = sh.y - 0.35, lo = sh.y - 0.592, piv = V(0, (hi + lo) / 2, -0.60), R = V(0, hi - piv.y, sh.z + 0.09 - piv.z), ang = 2 * Math.atan2(R.y, R.z) / D, at = (p) => rot(R, X, ang * p).add(piv).setX(w), lever = k.part(); lever.position.copy(piv);
  for (const s of [-1, 1]) { k.tube([[s * 0.42, 0, 0], [s * 0.42, R.y * 0.7, R.z * 0.62], [s * w, R.y, R.z - 0.10], [s * w, R.y, R.z + 0.085]], { r: 0.021, bend: 0.08, to: lever }); k.grip(0.14, { p: [s * w, R.y, R.z], r: [0, 90, 0], rad: 0.0245, to: lever }); k.add(cyl(0.05, 0.08, 28), 'dark', { p: [s * 0.42, 0, 0], r: [0, 0, 90], to: lever }); k.tube([[s * 0.42, 0.04, -0.72], [s * 0.42, piv.y - 0.03, piv.z]], { w: 0.07, h: 0.07, bend: 0 }); k.foot(s * 0.42, -0.72); }
  k.tube([[-0.44, piv.y, piv.z], [0.44, piv.y, piv.z]], { r: 0.018, bend: 0, mat: 'chrome' }); k.tube([[-0.42, 0.04, -0.72], [0.42, 0.04, -0.72]], { w: 0.09, h: 0.06, bend: 0 });
  return { stretch: 0, cam: [0.9, 1, 0.88],
    pose: (p) => ({ root: T.root, spine: { f: 3 }, neck: { look: 2 }, arms: { L: { g: at(p), a: rot(Z, X, ang * p), pole: V(0.35, 0.25, -1), rad: 0.0245, gird: { el: lerp(5, -6, p), pro: -4 } } }, legs: s0.legs }),
    sync: (rig, p) => { lever.rotation.x = ang * p * D; st.lift(p * 0.36); }, load: (rig, p) => ({ at: midGrip(rig), dir: rot(R, X, ang * p - 90).normalize() }) };
}

/** Parallel-bar dip; `lean` decides chest or triceps. `assist`: kneeling on the pad of the assist tower. */
export function dip(k, { lean = [10, 30], w = 0.27, belt = true, assist = false, deep = 0.262, elbow = [0.35, 0.3, -1] } = {}) {
  const H = 1.34, tower = assist ? assistTower(k, { yb: 2.42, dip: [w, H, 0] }) : null; if (!assist) { for (const s of [-1, 1]) { k.tube([[s * w, H, 0.24], [s * w, H, -0.70], [s * (w + 0.12), 0.9, -0.84], [s * (w + 0.12), 0.03, -0.84]], { r: 0.021, bend: 0.12 }); k.grip(0.2, { p: [s * w, H, 0.02], r: [0, 90, 0], rad: 0.0235 }); k.tube([[s * (w + 0.12), 0.035, -0.94], [s * (w + 0.12), 0.035, 0.42]], { w: 0.07, h: 0.05, bend: 0 }); k.foot(s * (w + 0.12), 0.36); k.foot(s * (w + 0.12), -0.88); k.tube([[s * (w + 0.12), 0.05, -0.2], [s * (w + 0.12), 0.62, -0.82]], { w: 0.045, h: 0.045, bend: 0 }); } for (const y of [0.86, 0.1]) k.tube([[-w - 0.12, y, -0.84], [w + 0.12, y, -0.84]], { w: 0.07, h: 0.05, bend: 0 }); }
  const g = V(w, H, 0), plate = belt ? k.part() : null; if (plate) k.plate(0.15, 0.035, 0, plate);
  const chain = belt ? k.cable(0.004) : null;
  return { stretch: 1,
    pose: (p) => { const a = lerp(lean[0], lean[1], p), dy = lerp(0.592, deep, p), sz = lerp(0.015, 0.10 + lean[1] * 0.0022, p), t = new Torso(V(0, 0, 0), a), off = t.at(0, PEL + SHO, -0.004); t.p.set(0, H + dy - off.y, sz - off.z);
      return { root: t.root, spine: { f: 6 }, neck: { look: 6 }, arms: { L: { g, a: Z, pole: V(...elbow), rad: 0.022, ext: 0, gird: { el: -6 * (1 - p), pro: -4 } } }, legs: { L: assist ? { u: V(0.04, -1, 0.10), f: V(0, -0.06, -1), pole: Z, ank: 60 } : { u: t.dir(0.05, -1, 0.16), f: t.dir(0.03, -0.75, -0.72), pole: t.dir(0, 0, 1), ank: 34 } } }; },
    sync: (rig, p) => { tower?.follow(rig, 0.06 + 0.34 * p); if (plate) { const c = rig.at('pelvis', V(0, 1.0, 0.134)), e = c.clone().add(V(0, -0.40, 0.035)); plate.position.copy(e).add(V(0, -0.04, 0)); plate.rotation.set(0, Math.PI / 2, 0); k.span(chain, c, e); } },
    load: (rig) => ({ at: midGrip(rig), dir: Y, ground: true }) };
}

/** Selector chest or shoulder press with guided levers. dir: 'chest' | 'incline' | 'decline' | 'shoulder' */
export function pressMachine(k, { dir = 'chest', w = 0.36 } = {}) {
  const sh = dir === 'shoulder', inc = dir === 'incline', dec = dir === 'decline', t = sit({ H: 0.5, z: 0, pitch: sh ? -8 : inc ? -22 : -6, foot: 0.50, w: 0.21 }), T = t.t;
  const { st } = seatStation(k, T, { back: [0.99, sh ? 1.66 : 1.62], bw: 0.25, head: true, stackAt: [0, 0, -0.78] });
  // handle path: an arc round the lever's pivot
  const yS = T.at(0, PEL + SHO, 0), A = sh ? T.at(0, 1.50, 0.06) : T.at(0, inc ? 1.36 : dec ? 1.20 : 1.30, 0.175), piv = sh ? V(0, yS.y - 0.12, yS.z - 0.62) : inc ? V(0, 2.02, -0.52) : dec ? V(0, 1.98, 0.42) : V(0, 1.98, 0.03), R = A.clone().sub(piv), ang = sh ? -47 : inc ? -21 : dec ? -13.8 : -20.5;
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
    pose: (p) => { const g = at(p); g.x = w; return { root: T.root, spine: { f: -5 }, neck: { look: 0 }, arms: { L: { g, a: V(-1, 0, 0), pole: sh ? V(0.7, -1, 0.35) : V(0.8, inc ? -0.9 : dec ? -0.35 : -0.62, dec ? -0.6 : -0.4), rad: 0.024, ext: 10, gird: { pro: -8 + 6 * p, tilt: 4 } } }, legs: t.legs }; },
    sync: (rig, p) => { for (const a of arms) a.g.rotation.x = ang * p * D; st.lift(p * 0.4); },
    load: (rig, p) => ({ at: midGrip(rig), dir: rot(R, X, ang * p + (ang > 0 ? -90 : 90)).normalize() }) };
}
