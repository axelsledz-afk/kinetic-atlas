/** Pull-ups, pulldowns, rows and shrugs. */
import { V, D, X, Y, Z, DOWN, Torso, lerp, mix, rot, smooth, stand, sit, hipFrom, holdBar, holdBells, holdHandle, handLoad, midGrip, grips, place, straight, hang, knot, clearLegs, track, SEAT, SHO, PEL, REACH } from './moves.js';
import { rack, smith, boomTower, rowStation, assistTower, SINK } from './gym.js';
import { cyl, rbox, Rope } from './kit.js';

const AX = { pron: V(-1, 0, 0), sup: V(1, 0, 0), neut: V(0, 0, -1) };
const vert = (w, r = REACH) => Math.sqrt(Math.max(0.05, r * r - (w - 0.17) * (w - 0.17)));

/** Hinged stance: torso pitch with soft knees. Returns torso, legs and the hip point. */
export function hinge(pitch, { shank = 10, thigh = 34, w = 0.15, out = 14, y = 0 } = {}) { const h = hipFrom(shank, thigh, { out, y }); return { t: new Torso(h, pitch), hip: h, legs: { L: { p: V(w, y, 0.107), r: [0, -6, 0] } } }; }

/** Pull-up family: the hands stay, the body moves. */
export function pullup(k, { grip = 'pron', w = 0.36, assist = false, top = 0.10, belt = false } = {}) {
  const yb = assist ? 2.22 : 2.30, g = V(w, yb, 0), a = AX[grip].clone(), chin = grip !== 'pron', neut = grip === 'neut', tower = assist ? assistTower(k, { yb, w, neutral: neut }) : null; let hang = vert(w);
  if (!tower) { rack(k, { z: neut ? 0.24 : 0, h: yb + 0.03, x: 0.6, depth: 0.75, bar: true, f: -1 }); if (neut) for (const s of [-1, 1]) { k.tube([[s * w, yb, 0.24], [s * w, yb, -0.12]], { r: 0.0125, bend: 0, mat: 'chrome' }); k.grip(0.17, { p: [s * w, yb, -0.005], r: [0, 90, 0] }); } }
  const pole = chin ? V(0.30, -1, 0.75) : V(0.95, -1, 0.18), plate = belt ? k.part() : null, chain = belt ? k.cable(0.004) : null; if (plate) k.plate(0.15, 0.035, 0, plate);
  const pose = (p, dy = lerp(-hang, -top, p)) => { const a0 = lerp(2, chin ? -16 : -14, p), sz = lerp(-0.02, chin ? -0.13 : -0.12, smooth(0, 1, p)), t = new Torso(V(0, 0, 0), a0), off = t.at(0, PEL + SHO, 0); t.p.set(0, yb + dy - off.y, sz - off.z);
      const legs = assist ? { L: { u: V(0.04, -1, 0.10 + 0.0 * p), f: V(0, -0.06, -1), pole: Z, ank: 60 } } : { L: { u: t.dir(0.02, -1, 0.10), f: t.dir(0, -1, -0.42), pole: t.dir(0, 0, 1), ank: 32 } };
      return { root: t.root, spine: { f: lerp(2, -10, p) }, neck: { look: lerp(14, 6, p) }, arms: { L: { g, a, pole, rad: 0.016, gird: { el: lerp(16, -7, smooth(0, 0.45, p)), pro: lerp(4, -9, p), up: lerp(4, -6, p) } } }, legs }; };
  hang = -straight(k, (v) => pose(0, v), -0.86, -0.45);
  return { stretch: 0, pose,
    sync: (rig, p) => { tower?.follow(rig, 0.55 - 0.5 * p); if (plate) { const c = rig.at('pelvis', V(0, 1.0, 0.134)), e = c.clone().add(V(0, -0.36, 0.09)); plate.position.copy(e).add(V(0, -0.04, 0)); plate.rotation.set(0, Math.PI / 2, 0); k.span(chain, c, e); } },
    load: (rig) => ({ at: midGrip(rig), dir: Y, ground: true }) };
}

/** Lat pulldown with different bars. */
export function pulldown(k, { grip = 'wide', w, lean = [-8, -19], to = [1.40, 0.175] } = {}) {
  const t0 = sit({ H: 0.5, foot: 0.40, w: 0.16 }), one = grip === 'one', wide = grip === 'wide'; w = w ?? (wide ? 0.495 : grip === 'neut' ? 0.11 : grip === 'mag' ? 0.33 : grip === 'one' ? 0.17 : 0.21);
  const tw = boomTower(k, { seat: t0.t, z: 0.98, boom: 0.13 }), bar = wide ? k.latbar(1.2) : one ? k.dhandle() : grip === 'sup' ? k.latbar(1.2) : k.neutralbar(w * 2);
  const a = wide ? V(-0.944, 0.33, 0) : grip === 'sup' ? AX.sup.clone() : AX.neut.clone(), dy = wide ? 0.036 - (0.495 - w) * 0.35 : 0, y0 = 0.5 + SEAT + SHO + vert(w) - 0.0, B = one ? V(0.20, 1.25, 0.10) : V(w, to[0], to[1]);
  const pole = wide ? V(1, -1, 0.1) : V(0.35, -1, one ? 0.35 : 0.5), top = V(0, 0, 0);
  let yA = y0; const pose = (p, ya = yA) => { const t = new Torso(t0.t.p, lerp(lean[0], lean[1], p), one ? lerp(-9, 7, p) : 0), A = V(w, ya, one ? 0.10 : 0.075), g = mix(A, t.at(B.x, B.y, B.z), p), d = tw.P.clone().sub(g).setX(0).normalize(); if (wide) a.set(-0.944, 0.33 * d.y, 0.33 * d.z); return { root: t.root, spine: { f: lerp(2, -9, p), l: one ? lerp(-6, 6, p) : 0 }, neck: { look: 4 }, arms: { L: { g, a: one ? rot(AX.neut, Y, lerp(-70, 0, p)) : grip === 'neut' || grip === 'mag' ? V(0, d.z, -d.y) : a, pole, rad: 0.0155, gird: { el: lerp(14, -6, smooth(0, 0.5, p)), pro: lerp(4, -11, p), up: lerp(4, -5, p) } }, ...(one ? { R: 'hip' } : {}) }, legs: t0.legs }; };
  yA = straight(k, (v) => pose(0, v), y0 - 0.2, y0 + 0.2);
  return { stretch: 0, side: one ? 0 : undefined, pose,
    sync: (rig) => { const g = grips(rig, 0.0155); if (one) { tw.set(holdHandle(bar, g[0].g, g[0].a, tw.P, top)); return; } const c = midGrip(rig, V()); if (grip === 'neut' || grip === 'mag') place(bar, c, X, tw.P.clone().sub(c)); else { place(bar, c, X, tw.P.clone().sub(c)); bar.position.addScaledVector(Y.clone().applyQuaternion(bar.quaternion), dy); } top.set(0, bar.userData.top, 0).applyQuaternion(bar.quaternion).add(bar.position); tw.set(top); },
    load: (rig) => { const c = one ? grips(rig)[0].g.clone() : midGrip(rig, V()); return { at: c, dir: tw.P.clone().sub(c).normalize() }; } };
}

/** Seated cable row. */
export function cableRow(k, { grip = 'neut', w, to = [1.13, 0.17], elbow, y: yP, one = false } = {}) {
  const wide = grip === 'wide' || grip === 'sup', T = new Torso(V(0, 0.44 + SEAT, 0), 0), y = yP ?? (wide ? 0.88 : 0.72), rs = rowStation(k, T, { y }); w = w ?? (one ? 0.14 : grip === 'wide' ? 0.42 : wide ? 0.22 : 0.055); const bar = one ? k.dhandle() : wide ? k.straightbar(grip === 'sup' ? 0.62 : 1.06) : k.neutralbar(w * 2), pole = V(...(elbow || (grip === 'wide' ? [1, 0.05, -0.8] : [0.35, -0.7, -1])));
  const legs = { L: { p: V(0.16, 0.33, 0.785), r: [-62, -14, 0], pole: V(0.25, 1, 0.2) } }, top = V();
  const E = new Torso(T.p, -7).at(w, to[0], to[1]); let zA = 0.7; const pose = (p, za = zA) => { const t = new Torso(T.p, lerp(17, -7, smooth(0, 1, p))), g = mix(V(w, lerp(1.0, y, 0.35), za), E, p), d = rs.P.clone().sub(g).setX(0).normalize();
      return { root: t.root, spine: { f: lerp(16, -7, p), r: one ? lerp(-8, 8, p) : 0 }, neck: { look: 2 }, arms: { L: { g, a: wide ? V(grip === 'sup' ? 1 : -1, 0, 0) : V(0, d.z, -d.y), pole, rad: 0.0155, gird: { pro: lerp(16, -14, p), el: lerp(4, -3, p) } }, ...(one ? { R: { g: V(-0.185, 0.672, 0.325), flat: [V(0.12, -0.10, 1).normalize(), V(-0.05, -1, -0.12).normalize()], rad: 0, pole: V(-1, 0.05, -0.55), curl: 0.12, spread: 4 } } : {}) }, legs }; };
  zA = straight(k, (v) => pose(0, v), 0.4, 1.0);
  return { stretch: 0, side: one ? 0 : undefined, pose,
    sync: (rig) => { if (one) { const g = grips(rig, 0.0155)[0]; rs.set(holdHandle(bar, g.g, g.a, rs.P, top)); return; } const c = midGrip(rig, V()); place(bar, c, X, rs.P.clone().sub(c)); top.set(0, bar.userData.top, 0).applyQuaternion(bar.quaternion).add(bar.position); rs.set(top); },
    load: (rig) => { const c = one ? grips(rig, 0.0155)[0].g.clone() : midGrip(rig, V()); return { at: c, dir: rs.P.clone().sub(c).normalize() }; } };
}

/** Bent-over row with a barbell, a smith bar or two dumbbells. */
export function barRow(k, { pitch = [64, 58], w = 0.29, grip = 'pron', plates = [0.2, 0.2], to = [1.13, 0.165], floor = false, impl = 'bar' } = {}) {
  const sm = impl === 'smith', db = impl === 'db', bells = db ? [k.dumbbell(0.074, 0.095), k.dumbbell(0.074, 0.095)] : null, bar = db ? null : sm ? smith(k, { z: 0.115, plates }) : k.barbell({ plates: floor ? [0.225, 0.225] : plates }), pole = db ? V(0.4, 0.85, -0.9) : grip === 'sup' ? V(0.15, 0.6, -1) : V(0.75, 0.7, -0.6);
  return { stretch: 0, free: !sm,
    pose: (p) => { const h = floor ? hinge(lerp(80, 76, p), { shank: 8, thigh: 52, w: 0.14 }) : hinge(lerp(pitch[0], pitch[1], p), { shank: 8, thigh: 40, w: 0.14 }), s = h.t.at(0, PEL + SHO, 0), A = V(w, floor ? 0.227 : s.y - vert(w), s.z - 0.04), g = mix(A, h.t.at(db ? w + 0.02 : w, to[0], to[1]), p); if (!db) g.z = Math.max(g.z, clearLegs(h.hip, g.y)); if (sm) { g.z = 0.115; if (p === 0) g.y = s.y - Math.sqrt(0.628 ** 2 - (w - 0.17) ** 2 - (s.z - 0.115) ** 2); } return { root: h.t.root, spine: { f: lerp(2, -6, p) }, neck: { f: -16 }, arms: { L: { g, a: db ? mix(V(-0.75, 0, 0.65), V(-0.12, 0.1, 1), smooth(0, 0.7, p)).normalize() : AX[grip].clone(), pole, ...(db ? { rad: 0.0155 } : {}), gird: { pro: lerp(12, -14, p) } } }, legs: h.legs }; },
    sync: (rig) => { if (db) { holdBells(bells, rig); return; } holdBar(bar, rig); if (sm) bar.position.z = 0.115; }, load: db ? (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN, both: true }) : handLoad };
}

/** One-arm dumbbell row with knee and hand on a bench. */
export function dbRow(k) {
  const bell = k.dumbbell(0.078, 0.10), H = 0.44, bx = -0.10; const t = new Torso(V(0, 0.918, -0.30), 79); // bench along Z under the right side
  k.pad(0.28, 1.15, { p: [bx - 0.02, H, 0.12], h: 0.065 }); for (const z of [-0.34, 0.58]) { k.tube([[bx - 0.02, 0.05, z], [bx - 0.02, H - 0.07, z]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[bx - 0.24, 0.035, z], [bx + 0.2, 0.035, z]], { w: 0.07, h: 0.05, bend: 0 }); for (const s of [-1, 1]) k.foot(bx - 0.02 + s * 0.18, z); } k.tube([[bx - 0.02, 0.05, -0.34], [bx - 0.02, 0.05, 0.58]], { w: 0.07, h: 0.05, bend: 0 });
  return { stretch: 0, side: 0, free: true,
    pose: (p) => { const s = t.at(0.17, PEL + SHO, 0), A = V(0.24, s.y - 0.62, s.z + 0.03), B = t.at(0.25, 1.10, 0.035), g = mix(A, B, p); g.z = lerp(A.z, B.z, p * p * 0.4 + p * 0.6); return { root: { p: t.p, r: [79, 0, lerp(-2, 5, p)] }, spine: { f: -2, r: lerp(3, -5, p) }, neck: { f: -20 }, arms: { L: { g, a: Z, pole: V(0.3, 0.9, -0.8), rad: 0.0155, gird: { pro: lerp(16, -14, p), el: 0 } }, R: { g: V(bx - 0.06, H + 0.0, s.z + 0.02), flat: [V(0.1, 0, 1), DOWN], rad: 0, curl: 0.0, pole: V(-1, 0.2, -0.5), thumb: 0.1, gird: { pro: lerp(3, 12, p) } } }, legs: { L: { p: V(0.24, 0, -0.16), r: [0, 4, 0] }, R: { u: V(-0.05, -1, 0.30), f: V(0, -0.02, -1), pole: Z, ank: 70 } } }; },
    sync: (rig) => { const g = grips(rig, 0.0155)[0]; place(bell, g.g, g.a, Y); }, load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: DOWN }) };
}

/** Plate-loaded T-bar row between the legs. */
export function tbarRow(k) {
  const piv = V(0, 0.10, -1.15), arm = k.part(), hz = 1.45, L = 1.74; arm.position.copy(piv); k.tube([[0, 0, 0], [0, 0, L]], { r: 0.0145, bend: 0, mat: 'chrome', to: arm }); const sl = k.part(arm); sl.position.set(0, 0, L); sl.rotation.y = -Math.PI / 2; k.add(cyl(0.025, 0.34, 24), 'chrome', { p: [0.13, 0, 0], r: [0, 0, 90], to: sl }); let x = 0; for (const r of [0.165, 0.165]) { k.plate(r, 0.046, x + 0.03, sl); x += 0.048; } k.add(cyl(0.036, 0.024, 20), 'rubber', { p: [x + 0.02, 0, 0], r: [0, 0, 90], to: sl });
  k.add(rbox(0.3, 0.02, 0.24, 0.006, 2), 'dark', { p: [0, 0.01, -1.15] }); k.add(cyl(0.03, 0.09, 20), 'dark', { p: [0, 0.055, -1.15] });
  // double handle that hangs under the bar, one grip on each side of it
  for (const s of [-1, 1]) { k.grip(0.135, { p: [s * 0.095, 0, hz], r: [0, 90, 0], to: arm }); k.tube([[s * 0.095, 0, hz - 0.068], [s * 0.075, -0.034, hz - 0.045], [0, -0.034, hz - 0.02]], { r: 0.0075, bend: 0.02, mat: 'chrome', to: arm }); k.tube([[s * 0.095, 0, hz + 0.068], [s * 0.075, -0.034, hz + 0.045], [0, -0.034, hz + 0.02]], { r: 0.0075, bend: 0.02, mat: 'chrome', to: arm }); }
  return { stretch: 0, free: true,
    pose: (p) => { const h = hinge(lerp(60, 54, p), { shank: 8, thigh: 46, w: 0.25, out: 24 }), s = h.t.at(0, PEL + SHO, 0), y0 = s.y - 0.615, y1 = h.t.at(0, 1.27, 0.20).y, y = lerp(y0, y1, p), th = Math.asin((y - piv.y) / hz); return { root: h.t.root, spine: { f: lerp(3, -6, p) }, neck: { f: -14 }, arms: { L: { g: V(0.095, y, piv.z + hz * Math.cos(th)), a: V(0, Math.sin(th), Math.cos(th)), pole: V(0.5, 0.7, -1), rad: 0.0165, gird: { pro: lerp(14, -14, p) } } }, legs: h.legs }; },
    sync: (rig) => { const c = midGrip(rig, V()); arm.rotation.x = -Math.atan2(c.y - piv.y, c.z - piv.z); }, load: handLoad };
}

/** Body row under a fixed bar, or in the handles of a suspension trainer (`straps`). */
export function invertedRow(k, { h = 0.98, w = 0.30, straps = false } = {}) {
  const top = V(0, 2.20, 0), H = straps ? [0, 1].map(() => ({ o: k.dhandle(), c: k.cable(0.0065) })) : null, e = V();
  if (straps) { rack(k, { z: 0, h: 2.25, x: 0.6, depth: 0.6 }); k.add(rbox(0.05, 0.05, 0.05, 0.012, 2), 'dark', { p: [0, 2.205, 0] }); } else { rack(k, { z: 0.02, h: 1.9, x: 0.6, depth: 0.6, bar: false, hook: h - 0.0 }); const b = k.barbell({ plates: [], len: 2.0 }); b.position.set(0, h, 0.0); }
  return { stretch: 0,
    pose: (p) => { const sy = h - lerp(0.585, 0.235, p), ha = 0.055, L = PEL + SHO - 0.02, sg = Math.asin((sy - ha) / L) / D, t = new Torso(V(0, 0, 0), sg - 90), o = t.at(0, PEL + SHO, 0); const sz = lerp(-0.01, -0.045, p); t.p.set(0, sy - o.y, sz - o.z); return { root: t.root, spine: { f: -3 }, neck: { f: 6 }, arms: { L: straps ? { g: V(lerp(0.12, 0.245, smooth(0, 1, p)), h - 0.012 * p, 0), a: t.t.clone(), pole: V(0.35, -1, 0.3), rad: 0.0155, gird: { pro: lerp(12, -14, p) } } : { g: V(w, h, 0), a: V(-1, 0, 0), pole: V(0.8, -1, 0.35), gird: { pro: lerp(12, -14, p) } } }, legs: { L: { u: t.dir(0.02, -1, 0), f: t.dir(0, -1, 0), pole: t.dir(0, 0, 1), ank: -4 } } }; },
    sync: (rig) => { if (H) { const g = grips(rig, 0.0155); H.forEach(({ o, c }, i) => k.span(c, top, holdHandle(o, g[i].g, g[i].a, top, e))); } },
    load: (rig) => ({ at: midGrip(rig), dir: Y, ground: true }) };
}

/** Machine row with chest pad and two levers. */
export function machineRow(k, { grip = 'wide', high = false } = {}) {
  const t0 = sit({ H: 0.5, pitch: 7, foot: 0.40, w: 0.24 }), T = t0.t, wide = grip === 'wide', w = wide ? 0.40 : 0.22, sy = 0.5, ti = high ? 34 : 0;
  k.pad(0.34, 0.36, { p: [0, sy - SINK, 0.03], h: 0.07 }); k.pad(0.24, 0.36, { p: T.at(0, 1.30, 0.152).toArray(), r: [-83, 0, 0], h: 0.07 }); const cp = T.at(0, 1.25, 0.25); k.tube([[0, 0.05, 0.05], [0, sy - 0.07, 0.05]], { w: 0.08, h: 0.08, bend: 0 }); k.tube([cp.toArray(), [0, cp.y - 0.02, 0.56], [0, 0.05, 0.60]], { w: 0.07, h: 0.07, bend: 0.12 }); k.tube([[0, 0.04, -0.3], [0, 0.04, 1.02]], { w: 0.09, h: 0.06, bend: 0 }); k.tube([[-0.3, 0.035, -0.3], [0.3, 0.035, -0.3]], { w: 0.07, h: 0.05, bend: 0 }); for (const s of [-1, 1]) k.foot(s * 0.26, -0.3);
  const st = k.stack({ p: [0, 0, 1.06], rot: 180, n: 15, k: 7, h: 1.62 }), piv = high ? V(0, 2.0, 0.66) : V(0, 1.96, 0.42), A = T.at(0, high ? 1.50 : 1.36, 0), end = T.at(0, high ? 1.20 : 1.22, -0.02); A.z = A.z + (high ? 0.52 : 0.575); if (high) A.y += 0.22;
  const R = A.clone().sub(piv), Re = end.clone().sub(piv), a0 = Math.atan2(R.z, -R.y), a1 = Math.atan2(Re.z, -Re.y), rad = R.length(), at = (p) => { const q = lerp(a0, a1, p); return V(0, piv.y - rad * Math.cos(q), piv.z + rad * Math.sin(q)); };
  const arms = [1, -1].map((s) => { const g = k.part(); g.position.copy(piv); const x0 = 0.47; if (wide) { k.tube([[s * 0.40, 0, 0], [s * x0, R.y * 0.75, R.z * 0.75], [s * (w + 0.085), R.y, R.z], [s * (w - 0.08), R.y, R.z]], { r: 0.021, bend: 0.08, to: g }); k.grip(0.14, { p: [s * (w - 0.005), R.y, R.z], rad: 0.024, to: g }); }
    else { const xo = w + 0.085, uy = 0.068 * Math.cos(ti * D), uz = -0.068 * Math.sin(ti * D); k.tube([[s * 0.40, 0, 0], [s * x0, R.y * 0.6, R.z * 0.6], [s * (xo + 0.03), R.y * 0.86, R.z * 0.86], [s * xo, R.y + 0.02, R.z]], { r: 0.021, bend: 0.1, to: g }); k.tube([[s * w, R.y + uy, R.z + uz], [s * xo, R.y + uy, R.z + uz], [s * xo, R.y - uy, R.z - uz], [s * w, R.y - uy, R.z - uz]], { r: 0.0125, bend: 0.025, to: g }); k.grip(0.136, { p: [s * w, R.y, R.z], r: [-ti, 0, 90], rad: 0.0185, to: g }); }
    k.add(cyl(0.045, 0.09, 28), 'dark', { p: [s * 0.42, 0, 0], r: [0, 0, 90], to: g }); return g; });
  k.tube([[-0.46, piv.y, piv.z], [0.46, piv.y, piv.z]], { r: 0.018, bend: 0, mat: 'chrome' }); for (const s of [-1, 1]) k.tube([[s * 0.33, 0.04, 1.0], [s * 0.33, piv.y - 0.02, 0.98], [s * 0.33, piv.y - 0.02, piv.z]], { w: 0.065, h: 0.065, bend: 0.14 }); k.tube([[-0.36, 0.04, 1.0], [0.36, 0.04, 1.0]], { w: 0.09, h: 0.06, bend: 0 }); k.tube([[-0.33, 1.9, 0.985], [0.33, 1.9, 0.985]], { w: 0.065, h: 0.05, bend: 0 });
  return { stretch: 0, cam: [0.95, 1, 0.9],
    pose: (p) => { const g = at(p), q = lerp(a0, a1, p) - a0; g.x = w; return { root: T.root, spine: { f: lerp(3, -5, p) }, neck: { look: 0 }, arms: { L: { g, a: wide ? V(-1, 0, 0) : V(0, Math.cos(q + ti * D), -Math.sin(q + ti * D)), pole: wide ? V(1, high ? -0.5 : 0.1, -0.7) : V(0.4, -0.5, -1), rad: wide ? 0.024 : 0.0185, gird: { pro: lerp(16, -15, p), el: high ? lerp(8, -4, p) : 0 } } }, legs: t0.legs }; },
    sync: (rig, p) => { const q = lerp(a0, a1, p) - a0; arms.forEach((g) => { g.rotation.x = -q; }); st.lift(p * 0.38); },
    load: (rig, p) => { const q = lerp(a0, a1, p); return { at: midGrip(rig), dir: V(0, Math.sin(q), Math.cos(q)) }; } };
}

/** Rope to the face, high elbows. */
export function facePull(k, { y = 1.72 } = {}) {
  const tw = k.tower({ p: [0, 0, 1.45], rot: 180, h: y }), rope = new Rope(k, { from: -1 }), s = stand({ w: 0.14, knee: 14, pitch: -4 });
  return { stretch: 0,
    pose: (p) => { const t = new Torso(s.t.p.clone().add(V(0, 0, -0.02)), lerp(2, -7, p)), sh = t.at(0, PEL + SHO, 0), A = V(0.075, sh.y + 0.07, sh.z + 0.59), B = V(0.245, sh.y + 0.13, sh.z + 0.085), g = mix(A, B, p); g.x = lerp(A.x, B.x, smooth(0, 1, p)); return { root: t.root, spine: { f: lerp(3, -5, p) }, neck: { look: 0 }, arms: { L: { g, a: mix(V(0.12, 0.8, -0.62), V(-0.62, 0.35, -0.7), smooth(0.1, 1, p)).normalize(), pole: V(1, 0.12, -0.35), rad: 0.0135, gird: { pro: lerp(14, -15, p), el: 0 } } }, legs: s.legs }; },
    sync: (rig) => { const g = grips(rig, 0.0135), tip = knot(g, tw.P); rope.set(tip, g); tw.set(tip, 0.72); },
    load: (rig) => { const c = midGrip(rig, V()); return { at: c, dir: tw.P.clone().sub(c).normalize() }; } };
}

/** Shrugs: barbell, dumbbells, trap bar or a low cable. */
export function shrug(k, { impl = 'bar', lean = 4 } = {}) {
  const s = stand({ w: 0.12, knee: 8 }), db = impl === 'db', trap = impl === 'trap', cab = impl === 'cable', sm = impl === 'smith', bz = trap ? 0.035 : 0.092, xw = trap ? 0.32 : 0.215, bar = db ? null : cab ? k.straightbar(0.72) : trap ? k.trapbar() : sm ? smith(k, { z: bz, plates: [0.225] }) : k.barbell({ plates: [0.225, 0.225] }), bells = db ? [k.dumbbell(0.08, 0.11), k.dumbbell(0.08, 0.11)] : null, tw = cab ? k.tower({ p: [0, 0, 0.70], rot: 180, h: 0.2 }) : null, top = V(); if (!db && !trap && !cab && !sm) rack(k, { z: 0.72, x: 0.6, h: 1.5, hook: 0.86, f: -1, depth: 0.5, bar: false });
  // the hands stay where they took hold of the bar; only its height follows the shoulders
  const make = (y, p) => { const t = new Torso(s.t.p, trap ? 2 : lean), gird = { el: lerp(-3, 30, p), up: lerp(-2, 9, p), pro: lerp(3, -3, p) }, L = db ? hang(t.at(0.17, PEL + SHO, 0), 0.33, 0.03, { gird }) : { g: V(xw, y, bz), a: trap ? Z : V(-1, 0, 0), pole: V(0.5, 0, -1), ...(trap ? { rad: 0.0172 } : {}), gird }; return { root: t.root, spine: { f: -2 }, neck: { look: 0 }, arms: { L }, legs: s.legs }; }, yh = db ? () => 0 : track(k, make, (r) => r.gap[0], -0.001, 0.72, 1.05, 4);
  return { stretch: 0, free: !cab && !sm, pose: (p) => make(yh(p), p),
    sync: (rig) => { if (db) holdBells(bells, rig); else if (cab) { const c = midGrip(rig, V()); place(bar, c, X, tw.P.clone().sub(c)); top.set(0, bar.userData.top, 0).applyQuaternion(bar.quaternion).add(bar.position); tw.set(top, 0.60); } else { holdBar(bar, rig); if (sm) bar.position.z = bz; } },
    load: (rig) => { const c = midGrip(rig, V()); return { at: c, dir: cab ? tw.P.clone().sub(c).normalize() : DOWN }; } };
}

/** Upright row, cable or barbell. */
export function uprightRow(k, { w = 0.28, cable = true } = {}) {
  const s = stand({ w: 0.14, knee: 8 }), bar = cable ? k.straightbar(0.72) : k.barbell({ plates: [0.14] }), tw = cable ? k.tower({ p: [0, 0, 0.72], rot: 180, h: 0.22 }) : null, top = V();
  return { stretch: 0, free: !cable,
    pose: (p) => { const A = V(w, (cable ? 0.86 : 0.877) + Math.max(0, w - 0.3) * 0.45, 0.16), B = V(w, 1.37, 0.185); return { root: s.t.root, spine: { f: -3 }, neck: { look: 0 }, arms: { L: { g: mix(A, B, p), a: V(-1, 0, 0), pole: V(1, 0.75, 0.05), rad: 0.0155, ext: -12 * p, gird: { el: lerp(-2, 9, p) } } }, legs: s.legs }; },
    sync: (rig) => { const c = midGrip(rig, V()); if (tw) { place(bar, c, X, tw.P.clone().sub(c)); top.set(0, bar.userData.top, 0).applyQuaternion(bar.quaternion).add(bar.position); tw.set(top, 0.68); } else holdBar(bar, rig); },
    load: (rig) => { const c = midGrip(rig, V()); return { at: c, dir: tw ? tw.P.clone().sub(c).normalize() : DOWN }; } };
}
