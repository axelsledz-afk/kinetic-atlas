/** Trunk, carries, static holds, neck and the remaining bodyweight work. */
import { V, D, X, Y, Z, DOWN, Torso, lerp, clamp, smooth, stand, sit, holdBells, holdHandle, handLoad, midGrip, grips, place, straight, BACK, SEAT, SHO, PEL, ANK, T1 } from './moves.js';
import { bench, rack, base, ankleRollers } from './gym.js';
import { ropeAxis } from './moves-pull.js';
import { cyl, rbox, Rope } from './kit.js';

const SP = [[1.034, 0.24, -0.002], [1.104, 0.26, 0.018], [1.173, 0.27, 0.017], [1.267, 0.23, -0.002]];
/** Follow the spine: where the chest ends up when the trunk flexes by f degrees. Returns the chest frame. */
export function chest(t, f) { let a = t.r[0], y0 = PEL, z0 = -0.001; const c = t.p.clone(); for (const [y, w, z] of SP) { const F = a * D, dy = y - y0, dz = z - z0; c.y += dy * Math.cos(F) - dz * Math.sin(F); c.z += dy * Math.sin(F) + dz * Math.cos(F); a += f * w; y0 = y; z0 = z; } const T = new Torso(c, a); T.at = (x, y, z) => c.clone().addScaledVector(X, x).addScaledVector(T.t, y - 1.267).addScaledVector(T.n, z); return T; }
/** Pelvis placed so the chest stays where it is while the lower trunk curls up. */
export function curlUp(tc, f) { const t = new Torso(V(0, 0, 0), tc.r[0] - f), c = chest(t, f), want = tc.at(0, 1.267, 0); t.p.copy(want).sub(c.p); return t; }

const mat = (k, z = 0, len = 1.95) => k.add(rbox(0.68, 0.014, len, 0.005, 1), 'mat', { p: [0, 0.0, z] });
/** Hands lightly behind the head, elbows wide. */
const HEAD = (c) => ({ u: c.dir(0.86, 0.46, 0.10), f: c.dir(-0.92, 0.33, 0.10), pole: c.dir(0.8, 0.2, -0.2), pron: 40, curl: 0.35, thumb: 0.1, gird: { up: 6 } });
/** Weight hugged to the chest. */
const HUG = (c) => ({ u: c.dir(-0.02, -0.62, 0.72), f: c.dir(-0.76, 0.60, 0.22), pole: c.dir(0.6, -1, 0.2), a: c.dir(0.5, 0.8, 0.2), curl: 0.6 });
const hug = (pl, c) => place(pl, c.at(0, PEL + 0.42, 0.205), c.n, c.t);

/** Floor or decline crunch. */
export function crunch(k, { decline = 0, weight = false, situp = 0, legs: lg = 'bent', f = [0, 58] } = {}) {
  const H = decline ? 0.62 : 0.0; const t = new Torso(V(0, H + BACK + (decline ? 0 : 0.006), 0.36), -90 - decline), pl = weight ? k.part() : null; if (pl) k.plate(0.15, 0.036, 0, pl);
  if (decline) { const c = t.at(0, 1.33, -BACK); k.pad(0.30, 1.12, { p: c.toArray(), r: [-decline, 0, 0], h: 0.065 }); const u = (y, d) => t.at(0, y, -BACK - d).toArray(); k.tube([u(0.80, 0.09), u(1.84, 0.09)], { w: 0.06, h: 0.05, bend: 0 }); const a = u(0.92, 0.09), b = u(1.72, 0.09); k.tube([a, [0, 0.05, a[2] + 0.05]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([b, [0, 0.05, b[2]]], { w: 0.07, h: 0.07, bend: 0 }); base(k, b[2] - 0.12, a[2] + 0.62, { w: 0.55 }); } else mat(k);
  const hold = decline ? { ank: t.p.clone().add(V(0.12, -0.12, 0.62)) } : null; if (hold) { ankleRollers(k, V(0, hold.ank.y + 0.05, hold.ank.z + 0.075), { r: 0.048 }); ankleRollers(k, V(0, t.p.y + 0.06, t.p.z + 0.33), { r: 0.055 }); k.tube([[0, 0.05, t.p.z + 0.36], [0, t.p.y + 0.06, t.p.z + 0.33]], { w: 0.06, h: 0.06, bend: 0 }); k.tube([[0, 0.05, hold.ank.z + 0.0], [0, hold.ank.y + 0.05, hold.ank.z + 0.075]], { w: 0.05, h: 0.05, bend: 0 }); }
  const L = lg === 'table' ? { u: V(0.05, 1, 0.12), f: V(0, 0.02, 1), pole: Y, ank: 10 } : { p: V(0.13, 0.008, 0.36 + 0.47), r: [0, -8, 0], pole: V(0.05, 1, 0.3) };
  return { stretch: 0, joint: 'spine',
    pose: (p) => { const ff = lerp(f[0], f[1], p), rr = situp * smooth(0.35, 1, p), r1 = smooth(0.35, 1, p), t2 = situp ? new Torso(decline ? t.p : t.p.clone().add(V(0, (SEAT - BACK) * r1, 0.02 * r1)), t.r[0] + rr) : t, c = chest(t2, ff); return { root: t2.root, spine: { f: ff }, neck: { f: lerp(4, 22, p) }, arms: { L: weight ? HUG(c) : HEAD(c) }, legs: { L: decline ? { u: V(0.03, 0.30, 0.95), f: V(0, -0.86, 0.5), pole: Y, ank: 10 } : L } }; },
    sync: (rig, p) => { if (pl) { const ff = lerp(f[0], f[1], p), rr = situp * smooth(0.35, 1, p); hug(pl, chest(new Torso(t.p, t.r[0] + rr), ff)); } },
    load: (rig) => ({ at: rig.joint('neck'), dir: DOWN }) };
}

/** Bicycle crunch: elbow to opposite knee, side to side. */
export function bicycle(k) {
  mat(k); const t = new Torso(V(0, BACK + 0.012, 0.30), -90);
  return { stretch: 0, joint: 'spine', swap: true,
    pose: (p) => { const s = lerp(-1, 1, p), c = chest(t, 42), leg = (q) => { const a = lerp(28, 108, q) * D, b = lerp(8, 108, q) * D; return { u: V(0, Math.sin(a), Math.cos(a)), f: V(0, Math.sin(a - b), Math.cos(a - b)), pole: Y, ank: 20 }; }; return { root: t.root, spine: { f: 42, r: s * 34 }, neck: { f: 18 }, arms: { L: HEAD(c), R: { ...HEAD(c), u: mirrorX(HEAD(c).u), f: mirrorX(HEAD(c).f), pole: mirrorX(HEAD(c).pole) } }, legs: { L: leg((1 - s) / 2), R: leg((1 + s) / 2) } }; },
    load: (rig) => ({ at: rig.joint('neck'), dir: DOWN }), sideOf: (p) => [lerp(0.55, 1, 1 - p), lerp(0.55, 1, p)] };
}
const mirrorX = (v) => V(-v.x, v.y, v.z);

/** Kneeling rope crunch. */
export function cableCrunch(k) {
  const tw = k.tower({ p: [0, 0, 0.82], rot: 180, h: 1.96 }), rope = new Rope(k), top = V(); mat(k, -0.05, 1.1);
  const body = (p) => { const th = lerp(20, 34, p), h = V(0, 0.062 + T1 * Math.cos(th * D), -0.12 - T1 * Math.sin(th * D) + 0.10), t = new Torso(h, lerp(16, 34, p)); return { t, th, f: lerp(4, 66, p) }; };
  return { stretch: 0, joint: 'spine',
    pose: (p) => { const { t, th, f } = body(p), c = chest(t, f), g = c.at(0.105, 1.655, 0.10); return { root: t.root, spine: { f }, neck: { f: 20 }, arms: { L: { g, a: c.dir(-0.15, -1, -0.2).negate(), pole: c.dir(0.55, -1, 0.75), rad: 0.0135 } }, legs: { L: { u: V(0.05, -Math.cos(th * D), Math.sin(th * D)), f: V(0, 0.02, -1), pole: Z, ank: 66 } } }; },
    sync: (rig) => { const g = grips(rig, 0.0135), c = midGrip(rig, V()); top.copy(c).add(tw.P.clone().sub(c).setLength(0.23)); rope.set(top, [[g[0].g, ropeAxis(top, g[0].g)], [g[1].g, ropeAxis(top, g[1].g)]]); tw.set(top, 0.42); },
    load: (rig) => { const c = midGrip(rig, V()); return { at: c, dir: tw.P.clone().sub(c).normalize() }; } };
}

/** Hanging or supported leg raise. */
export function legRaise(k, { kind = 'hang', bent = false, twist = 0 } = {}) {
  const chair = kind === 'chair', yb = 2.32; let H = 0;
  if (chair) { const y = 1.16; H = y + 0.045; k.pad(0.34, 0.60, { p: [0, 1.36, -0.115], r: [90, 0, 0], h: 0.07 }); for (const s of [-1, 1]) { k.pad(0.11, 0.38, { p: [s * 0.27, y, 0.10], h: 0.055 }); k.grip(0.13, { p: [s * 0.27, y + 0.075, 0.31], r: [90, 0, 0], rad: 0.0185 }); k.tube([[s * 0.27, y - 0.075, -0.20], [s * 0.27, y - 0.075, 0.31], [s * 0.27, y + 0.03, 0.31]], { r: 0.017, bend: 0.04 }); k.tube([[s * 0.33, 0.03, -0.34], [s * 0.33, 1.95, -0.34]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[s * 0.33, 0.035, -0.55], [s * 0.33, 0.035, 0.42]], { w: 0.07, h: 0.05, bend: 0 }); k.foot(s * 0.33, 0.38); k.foot(s * 0.33, -0.5); k.tube([[s * 0.27, y - 0.075, -0.20], [s * 0.33, y - 0.075, -0.33]], { w: 0.05, h: 0.05, bend: 0 }); } k.tube([[-0.33, 1.36, -0.34], [0.33, 1.36, -0.34]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[0, 1.36, -0.32], [0, 1.36, -0.20]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[-0.33, 0.1, -0.36], [0.33, 0.1, -0.36]], { w: 0.07, h: 0.05, bend: 0 }); k.tube([[-0.5, 1.98, -0.30], [0.5, 1.98, -0.30]], { r: 0.017, bend: 0, mat: 'chrome' }); } else rack(k, { z: 0, h: yb + 0.03, x: 0.6, depth: 0.75 });
  let hang = 0.6; const pose = (p, h = hang) => { const f = lerp(-3, bent ? 34 : 40, smooth(0.2, 1, p)), a = lerp(chair ? 2 : 3, bent ? 122 : 104, p) * D, b = (bent ? lerp(6, 100, smooth(0, 0.6, p)) : 6) * D, tw = twist * smooth(0.2, 1, p);
    let t; const tc = new Torso(V(0, 0, 0), lerp(0, chair ? 0 : -9, p)); if (chair) { tc.at = (x, y, z) => V(x, H + 0.285 + 0.01 + (y - (PEL + SHO)), z + 0.0); } else { tc.p.set(0, 0, 0); const s = tc.at(0, PEL + SHO, 0), o = V(0, yb - h + (twist ? 0.022 * p : 0), lerp(-0.01, -0.09, p)).sub(s); tc.p.add(o); }
    t = curlUp(tc, f); const arms = chair ? { L: { u: V(0.30, -1, 0.05), f: V(-0.02, 0.0, 1), pole: V(0, 0, -1), a: Y, curl: 1, gird: { el: -5 } } } : { L: { g: V(0.24, yb, 0), a: V(-1, 0, 0), pole: V(0.95, -1, 0.18), rad: 0.016, gird: { el: 12, up: 3 } } };
    return { root: { p: t.p, r: [t.r[0], tw * 0.55, 0] }, spine: { f, r: -tw * 0.6 }, neck: { look: 2 }, arms, legs: { L: { u: V(0.02 + tw * 0.004, -Math.cos(a), Math.sin(a)), f: V(tw * 0.004, -Math.cos(a - b), Math.sin(a - b)), pole: Z, ank: 24 } , ...(tw ? { R: { u: V(0.05 + tw * 0.004, -Math.cos(a), Math.sin(a)), f: V(tw * 0.004, -Math.cos(a - b), Math.sin(a - b)), pole: Z, ank: 24 } } : {}) } }; };
  if (!chair) hang = straight(k, (v) => pose(0, v), 0.88, 0.40);
  return { stretch: 0, joint: 'hip', pose, load: (rig) => { const a = rig.joint('knee', 0).add(rig.joint('knee', 1)).multiplyScalar(0.5).lerp(rig.joint('ankle', 0).add(rig.joint('ankle', 1)).multiplyScalar(0.5), bent ? 0.2 : 0.3); return { at: a, dir: DOWN }; } };
}

/** Reverse crunch on a bench, optionally against a low cable. */
export function reverseCrunch(k, { th = 0, cable = false } = {}) {
  const incl = th > 0, H = incl ? 0.72 : 0.43, tc = new Torso(V(0, H + BACK, 0.18), -90 + th), c = tc.at(0, 1.33, -BACK); if (incl) { k.pad(0.30, 1.12, { p: c.toArray(), r: [th, 0, 0], h: 0.065 }); const u = (y, d) => tc.at(0, y, -BACK - d).toArray(), a = u(0.92, 0.09), b = u(1.72, 0.09); k.tube([u(0.80, 0.09), u(1.86, 0.09)], { w: 0.06, h: 0.05, bend: 0 }); k.tube([a, [0, 0.05, a[2]]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([b, [0, 0.05, b[2]]], { w: 0.07, h: 0.07, bend: 0 }); base(k, b[2] - 0.12, a[2] + 0.2, { w: 0.55 }); const hb = tc.at(0, 1.92, -0.05); k.tube([tc.at(-0.16, 1.92, -0.05).toArray(), tc.at(0.16, 1.92, -0.05).toArray()], { r: 0.016, bend: 0, mat: 'chrome' }); k.tube([hb.toArray(), u(1.86, 0.09)], { w: 0.05, h: 0.04, bend: 0 }); } else bench(k, tc, { flat: true, high: 1.80 });
  const tw = cable ? k.tower({ p: [0, 0, 1.62], rot: 180, h: 0.36 }) : null, e = V(); let rest = null; const cuff = cable ? k.part() : null; if (cuff) k.add(rbox(0.26, 0.05, 0.05, 0.02, 3), 'pad', { to: cuff });
  const gp = incl ? tc.at(0.11, 1.92, -0.05) : tc.at(0.15, 1.80, -BACK - 0.02);
  return { stretch: 0, joint: 'spine',
    pose: (p) => { const f = lerp(-2, 52, smooth(0.15, 1, p)), t = curlUp(tc, f), a = lerp(incl ? 62 : 72, 118, smooth(0, 0.6, p)), u = t.dir(0.03, -Math.cos(a * D), Math.sin(a * D)), b = lerp(84, 104, p), ff = t.dir(0, -Math.cos((a - b) * D), Math.sin((a - b) * D)); return { root: t.root, spine: { f }, neck: { f: 4 }, arms: { L: { g: gp, a: V(-1, 0, 0), pole: V(0.9, 0.6, 0.1), rad: incl ? 0.016 : 0.022, gird: { up: 4 } } }, legs: { L: { u, f: ff, pole: t.dir(0, 0, 1), ank: 16 } } }; },
    sync: (rig) => { if (!tw) return; const a = rig.joint('ankle', 0).add(rig.joint('ankle', 1)).multiplyScalar(0.5); cuff.position.copy(a); e.copy(a); tw.set(e, rest ?? (rest = tw.P.distanceTo(e))); },
    load: (rig) => { const a = rig.joint('knee', 0).add(rig.joint('knee', 1)).multiplyScalar(0.5); if (tw) { const n = rig.joint('ankle', 0).setX(0); return { at: n, dir: tw.P.clone().sub(n).normalize() }; } return { at: a, dir: DOWN }; } };
}

/** Kneeling rollout with an ab wheel. */
export function abWheel(k) {
  const w = k.part(); k.add(cyl(0.085, 0.028, 40), 'rubber', { p: [-0.018, 0, 0], r: [0, 0, 90], to: w }); k.add(cyl(0.085, 0.028, 40), 'rubber', { p: [0.018, 0, 0], r: [0, 0, 90], to: w }); k.add(cyl(0.062, 0.07, 32), 'dark', { r: [0, 0, 90], to: w }); k.tube([[-0.2, 0, 0], [0.2, 0, 0]], { r: 0.011, bend: 0, mat: 'chrome', to: w }); for (const s of [-1, 1]) k.grip(0.12, { p: [s * 0.125, 0, 0], rad: 0.0165, to: w }); mat(k, -0.25, 0.8); let z1 = 1.0;
  const kn = V(0, 0.062, -0.42), pose = (p, zz) => { const a = lerp(34, 74, p), h = V(0, kn.y + T1 * Math.cos(a * D), kn.z + T1 * Math.sin(a * D)), t = new Torso(h, lerp(66, 82, p)), f = lerp(18, 2, p), z = zz ?? lerp(0.30, z1, p); return { root: t.root, spine: { f }, neck: { f: -6 }, arms: { L: { g: V(0.125, 0.085, z), a: V(-1, 0, 0), pole: V(0.8, 0.5, -0.4), rad: 0.0165, gird: { pro: 6 } } }, legs: { L: { u: V(0.04, -Math.cos(a * D), -Math.sin(a * D)), f: V(0, 0.02, -1), pole: Z, ank: 66 } } }; };
  z1 = straight(k, (v) => pose(1, v), 0.6, 1.4);
  return { stretch: 1, joint: 'spine', pose: (p) => pose(p), sync: (rig, p) => { const c = midGrip(rig, V()); w.position.copy(c); w.rotation.x = p * 6; }, load: (rig) => ({ at: rig.joint('lumbar'), dir: DOWN, brace: true }) };
}

/** Plank on the forearms; saw: small rocking motion. */
export function plank(k, { side = false, cope = false } = {}) {
  if (side) { // left side down
    const L = PEL + SHO - ANK, hs = 0.355, y0 = cope ? 0.36 : 0.07; if (cope) { k.pad(0.34, 1.0, { p: [-0.86, 0.42, 0.0], h: 0.065 }); for (const s of [-1, 1]) k.tube([[-0.86, 0.05, s * 0.36], [-0.86, 0.35, s * 0.36]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[-0.86, 0.05, -0.4], [-0.86, 0.05, 0.4]], { w: 0.07, h: 0.05, bend: 0 }); for (const s of [-1, 1]) { k.tube([[-1.08, 0.035, s * 0.4], [-0.64, 0.035, s * 0.4]], { w: 0.07, h: 0.05, bend: 0 }); } } k.add(rbox(1.95, 0.014, 0.68, 0.005, 1), 'mat', { p: [-0.05, 0, 0] });
    return { stretch: 0, side: 0, joint: 'spine',
      pose: (p) => { const dip = lerp(0.085, 0, p), a = Math.asin((hs - y0) / L) / D, lean = 90 - a, ty = Math.cos(lean * D), tx = Math.sin(lean * D), x0 = 0.52, sx = x0, h = V(sx - SHO * tx, hs - SHO * ty + 0.17 * tx - dip * 0.8, 0); const t = { p: h, r: [0, 0, lean + dip * 60] }; return { root: t, spine: { l: -dip * 150 }, neck: { l: -6 }, arms: { L: { u: V(0.02, -1, 0.02), f: V(0.12, 0.02, 1), pole: V(0, -1, -0.3), pron: 88, curl: 0.8 }, R: { u: V(-0.75, 0.55, -0.10), f: V(0.35, -0.86, 0.35), pole: V(-0.2, 1, -0.3), pron: 70, curl: 0.5 } }, legs: cope ? { L: { u: V(-0.92, -0.38, 0.10), f: V(-0.95, 0.05, -0.05), pole: Z, ank: 10 }, R: { u: V(-0.98, 0.02, 0.05), f: V(-1, -0.03, 0), pole: Z, ank: 6 } } : { L: { u: V(-tx, -ty, 0), f: V(-tx, -ty + 0.02, 0), pole: Z, ank: 6 }, R: { u: V(-tx, -ty - 0.05, 0), f: V(-tx, -ty - 0.04, 0), pole: Z, ank: 6 } } }; },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, brace: true }) };
  }
  mat(k, 0); const za = -0.86, ank = V(0, 0.112, za), L = PEL - ANK;
  return { stretch: 0, joint: 'spine',
    pose: (p) => { const hs = lerp(0.355, 0.36, p), sg = Math.asin((hs - ank.y) / (L + SHO)) / D, sag = lerp(0.05, 0, p), t = new Torso(V(0, ank.y + L * Math.sin(sg * D) - sag, ank.z + L * Math.cos(sg * D)), 90 - sg - sag * 60); return { root: t.root, spine: { f: lerp(-9, 4, p) }, neck: { f: -12 }, arms: { L: { u: V(0.03, -1, -0.04), f: V(-0.18, 0.01, 1), pole: V(0, -1, -0.4), pron: 92, curl: 0.85, gird: { pro: 7 } } }, legs: { L: { p: V(0.10, 0.006, za - 0.045), r: [82, 0, 0], pole: V(0, -1, 0.2), toe: 45 } } }; },
    load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, brace: true }) };
}

/** Diagonal cable chop. */
export function woodchop(k, { from = 'high' } = {}) {
  const hi = from === 'high', P = V(-1.08, hi ? 1.98 : 0.26, 0.10), tw = k.tower({ p: [P.x - 0.115, 0, P.z], rot: 90, h: P.y }), h = k.dhandle(), e = V(), axis = V(0, 1, 0); let rest = null;
  return { stretch: 0, side: 0, joint: 'spine', both: true,
    pose: (p) => { const w = lerp(-46, 44, p), y = lerp(hi ? 1.72 : 0.92, hi ? 0.92 : 1.70, p), a = lerp(-62, 58, p) * D, t = new Torso(V(lerp(-0.05, 0.06, p), 0.865 - 0.03 * Math.abs(p - 0.5), 0), 8 + (hi ? 8 * p : 8 * (1 - p)), 0, w * 0.45), r = 0.46, g = V(t.p.x + r * Math.sin(a), y, 0.02 + r * Math.cos(a)); const dv = g.clone().sub(V(t.p.x, 1.32, 0.02)).normalize(), ax = V(0, 1, 0).addScaledVector(dv, -dv.y).normalize(); axis.copy(ax);
      return { root: { p: t.p, r: [t.r[0], w * 0.45, 0] }, spine: { f: hi ? lerp(-4, 12, p) : lerp(12, -4, p), r: w * 0.62 }, neck: { r: -w * 0.25 }, arms: { L: { g: g.clone().addScaledVector(ax, 0.03), a: ax, pole: V(0.8, -0.8, -0.3), rad: 0.0155 }, R: { g: g.clone().addScaledVector(ax, -0.045), a: ax, pole: V(-0.8, -0.8, -0.3), rad: 0.0155 } }, legs: { L: { p: V(0.27, 0, 0.10), r: [lerp(0, 0, p), 4, 0] }, R: { p: V(-0.27, 0, 0.10), r: [lerp(0, 26, p), -4, 0] } } }; },
    sync: (rig) => { const c = midGrip(rig, V()); holdHandle(h, c, axis, tw.P, e); tw.set(e, rest ?? (rest = tw.P.distanceTo(e))); }, load: (rig) => { const c = midGrip(rig, V()); return { at: c, dir: tw.P.clone().sub(c).normalize() }; } };
}

/** Pallof press: arms push out, trunk refuses to turn. */
export function pallof(k) {
  const P = V(-1.10, 1.22, 0.20), tw = k.tower({ p: [P.x - 0.115, 0, P.z], rot: 90, h: P.y }), h = k.dhandle(), s = stand({ w: 0.19, knee: 18 }), e = V(); let rest = null;
  return { stretch: 0, side: 1, joint: 'spine', both: true,
    pose: (p) => { const g = V(0, 1.24, lerp(0.21, 0.585, p)); return { root: s.t.root, spine: { f: -1 }, neck: { look: 0 }, arms: { L: { g: g.clone().add(V(0.0, 0.03, 0)), a: Y, pole: V(0.8, -1, -0.4), rad: 0.0155, gird: { pro: 8 * p } }, R: { g: g.clone().add(V(0, -0.045, 0)), a: Y, pole: V(-0.8, -1, -0.4), rad: 0.0155, gird: { pro: 8 * p } } }, legs: s.legs }; },
    sync: (rig) => { const c = midGrip(rig, V()); holdHandle(h, c, Y, tw.P, e); tw.set(e, rest ?? (rest = tw.P.distanceTo(e))); }, load: (rig) => { const c = midGrip(rig, V()); return { at: c, dir: tw.P.clone().sub(c).normalize() }; } };
}

/** Seated trunk rotation, on a machine or with a weight. */
export function twist(k, { machine = false } = {}) {
  if (machine) {
    const t0 = sit({ H: 0.52, foot: 0.40, w: 0.15 }), t = t0.t; k.pad(0.38, 0.38, { p: [0, 0.524, 0.05], h: 0.07 }); k.tube([[0, 0.05, 0.05], [0, 0.45, 0.05]], { w: 0.10, h: 0.10, bend: 0 }); for (const s of [-1, 1]) k.pad(0.10, 0.20, { p: [s * 0.055 + s * 0.0, 0.70, 0.36], r: [0, 0, s * 90], h: 0.045 }); k.tube([[0, 0.60, 0.47], [0, 0.05, 0.48]], { w: 0.06, h: 0.06, bend: 0 }); k.tube([[0, 0.04, -0.74], [0, 0.04, 0.5]], { w: 0.09, h: 0.06, bend: 0 }); k.tube([[-0.3, 0.035, 0.5], [0.3, 0.035, 0.5]], { w: 0.07, h: 0.05, bend: 0 }); for (const s of [-1, 1]) k.foot(s * 0.26, 0.5);
    const st = k.stack({ p: [0, 0, -0.78], n: 14, k: 5, h: 1.6 }), g = k.part(); g.position.set(0, 0, 0); k.pad(0.42, 0.16, { p: [0, 1.30 - PEL + t.p.y, 0.165], r: [-90, 0, 0], h: 0.05, to: g }); const y = 1.30 - PEL + t.p.y; for (const s of [-1, 1]) { k.tube([[s * 0.2, y, 0.215], [s * 0.30, y, 0.20], [s * 0.30, y + 0.12, 0.20]], { r: 0.016, bend: 0.04, to: g }); k.grip(0.13, { p: [s * 0.30, y + 0.15, 0.20], r: [0, 0, 90], rad: 0.0185, to: g }); k.tube([[s * 0.2, y, 0.215], [s * 0.34, y - 0.0, 0.05], [s * 0.2, y, -0.2]], { r: 0.018, bend: 0.12, to: g }); } k.tube([[-0.2, y, -0.2], [0.2, y, -0.2]], { r: 0.018, bend: 0, to: g }); k.add(cyl(0.07, 0.10, 30), 'dark', { p: [0, y, -0.24], to: g }); k.tube([[0, y, -0.72], [0, y, -0.26]], { w: 0.07, h: 0.07, bend: 0 });
    return { stretch: 0, joint: 'spine', cam: [0.95, 1, 0.92], both: true, side: 0,
      pose: (p) => { const w = lerp(-42, 42, p), c = V(0.30, y + 0.15, 0.20), a = w * 0.93 * D, R = (v) => V(v.x * Math.cos(a) + v.z * Math.sin(a), v.y, -v.x * Math.sin(a) + v.z * Math.cos(a)); return { root: t.root, spine: { f: 0, r: w }, neck: { r: -w * 0.3 }, arms: { L: { g: R(c), a: Y, pole: R(V(0.8, -1, -0.2)), rad: 0.0185 }, R: { g: R(V(-c.x, c.y, c.z)), a: Y, pole: R(V(-0.8, -1, -0.2)), rad: 0.0185 } }, legs: t0.legs }; },
      sync: (rig, p) => { g.rotation.y = lerp(-42, 42, p) * 0.93 * D; st.lift(p * 0.26); }, load: (rig, p) => { const a = lerp(-42, 42, p) * D; return { at: V(0.30 * Math.cos(a) + 0.2 * Math.sin(a), y, -0.30 * Math.sin(a) + 0.2 * Math.cos(a)), dir: V(Math.sin(a), 0, Math.cos(a)) }; } };
  }
  mat(k); const t = new Torso(V(0, 0.105, -0.16), -36), pl = k.part(); k.plate(0.13, 0.034, 0, pl);
  return { stretch: 0, joint: 'spine', both: true, side: 0,
    pose: (p) => { const w = lerp(-40, 40, p), f = 16, c = chest(t, f), a = w * 1.35 * D, r = 0.30, y = c.at(0, 1.16, 0.16).y + 0.02, cx = V(r * Math.sin(a), y, c.p.z + 0.04 + r * Math.cos(a)), sd = V(Math.cos(a), 0, -Math.sin(a)); return { root: { p: t.p, r: [t.r[0], 0, 0] }, spine: { f, r: w }, neck: { r: -w * 0.2, f: 10 }, arms: { L: { g: cx.clone().addScaledVector(sd, 0.125), a: Y.clone(), pole: V(0.7, -0.6, -0.6), rad: 0.017 }, R: { g: cx.clone().addScaledVector(sd, -0.125), a: Y.clone(), pole: V(-0.7, -0.6, -0.6), rad: 0.017 } }, legs: { L: { u: V(0.05, 0.62, 0.80), f: V(0, -0.28, 1), pole: Y, ank: 16 } } }; },
    sync: (rig, p) => { const c = midGrip(rig, V()), a = lerp(-40, 40, p) * 1.35 * D; place(pl, c, V(Math.sin(a), 0, Math.cos(a)), Y); }, load: handLoad };
}

/** Selector crunch machine. */
export function abMachine(k) {
  const t0 = sit({ H: 0.5, pitch: -8, foot: 0.40, w: 0.13 }), t = t0.t, st = k.stack({ p: [0, 0, -0.80], n: 14, k: 6, h: 1.62 }), arm = k.part(), piv = V(0, 1.02, 0.03); arm.position.copy(piv);
  k.pad(0.36, 0.36, { p: [0, 0.504, 0.04], h: 0.07 }); k.tube([[0, 0.05, 0.04], [0, 0.43, 0.04]], { w: 0.09, h: 0.09, bend: 0 }); k.pad(0.30, 0.22, { p: t.at(0, 1.08, -0.085).toArray(), r: [82, 0, 0], h: 0.06 }); k.tube([[0, 0.05, -0.30], [0, 0.98, -0.30], [0, t.at(0, 1.08, -0.2).y, -0.22]], { w: 0.07, h: 0.07, bend: 0.05 }); k.tube([[0, 0.04, -0.76], [0, 0.04, 0.56]], { w: 0.09, h: 0.06, bend: 0 }); k.tube([[-0.28, 0.035, 0.24], [0.28, 0.035, 0.24]], { w: 0.07, h: 0.05, bend: 0 }); for (const s of [-1, 1]) k.foot(s * 0.24, 0.24); k.roller(0.34, 0.045, { p: [0, 0.16, 0.50] }); k.tube([[0, 0.05, 0.56], [0, 0.16, 0.50]], { w: 0.05, h: 0.05, bend: 0 });
  const c0 = chest(t, 0), g0 = c0.at(0.20, 1.60, 0.06).sub(piv), pz = c0.at(0, 1.44, -0.115).sub(piv); k.pad(0.34, 0.20, { p: pz.toArray(), r: [82, 0, 0], h: 0.06, to: arm }); for (const s of [-1, 1]) { k.tube([[s * 0.27, 0, 0], [s * 0.27, pz.y, pz.z - 0.09], [s * 0.12, pz.y, pz.z - 0.09]], { r: 0.02, bend: 0.07, to: arm }); k.add(cyl(0.05, 0.05, 28), 'dark', { p: [s * 0.27, 0, 0], r: [0, 0, 90], to: arm }); k.tube([[s * 0.27, pz.y - 0.02, pz.z - 0.09], [s * 0.27, g0.y - 0.075, g0.z - 0.15], [s * 0.20, g0.y - 0.06, g0.z - 0.105], [s * 0.20, g0.y, g0.z]], { r: 0.0145, bend: 0.04, mat: 'chrome', to: arm }); k.grip(0.13, { p: [s * 0.20, g0.y, g0.z], r: [-30, -90, 0], rad: 0.0185, to: arm }); k.tube([[s * 0.30, piv.y, piv.z], [s * 0.30, 0.9, -0.28], [0, 0.9, -0.30]], { w: 0.05, h: 0.05, bend: 0.06 }); }
  const an = (p) => lerp(0, 52, p), at = (v, a) => V(v.x, v.y * Math.cos(a) - v.z * Math.sin(a), v.y * Math.sin(a) + v.z * Math.cos(a)).add(piv);
  return { stretch: 0, joint: 'spine', cam: [0.92, 1, 0.92],
    pose: (p) => { const a = an(p) * D, f = lerp(0, 56, p), t2 = new Torso(t.p, t.r[0] + lerp(0, 4, p)); return { root: t2.root, spine: { f }, neck: { f: 10 * p }, arms: { L: { g: at(g0, a), a: at(V(0, -0.5, -0.866), a).sub(piv), pole: at(V(0.35, -0.55, 1), a).sub(piv), rad: 0.0185 } }, legs: t0.legs }; },
    sync: (rig, p) => { arm.rotation.x = an(p) * D; st.lift(p * 0.32); }, load: (rig, p) => { const a = an(p) * D, v = at(pz, a), d = v.clone().sub(piv).setX(0).normalize(); return { at: v, dir: V(0, d.z, -d.y) }; } };
}

/** Dead bug: opposite arm and leg reach out. */
export function deadBug(k) {
  mat(k); const t = new Torso(V(0, BACK + 0.008, 0.10), -90);
  return { stretch: 1, joint: 'spine', swap: true,
    pose: (p) => { const s = lerp(-1, 1, p), q = Math.max(0, s), r = Math.max(0, -s), arm = (x, e) => { const a = lerp(88, 172, e) * D; return { u: V(0.05 * x, Math.sin(a), Math.cos(a)), f: V(0.02 * x, Math.sin(a), Math.cos(a)), pole: V(0, -0.3, 1), pron: 70, curl: 0.15 }; }, leg = (x, e) => { const a = lerp(90, 12, e) * D, b = lerp(90, 6, e) * D; return { u: V(0.05 * x, Math.sin(a), Math.cos(a)), f: V(0, Math.sin(a - b), Math.cos(a - b)), pole: Y, ank: 6 }; }; return { root: t.root, spine: { f: 6 }, neck: { f: 6 }, arms: { L: arm(1, r), R: arm(-1, q) }, legs: { L: leg(1, q), R: leg(-1, r) } }; },
    load: (rig, p) => ({ at: rig.joint('ankle', p > 0.5 ? 0 : 1), dir: DOWN, brace: true }) };
}
/** V-up: arms and legs meet over the hips. */
export function vup(k, { hold = false } = {}) {
  mat(k); const t = new Torso(V(0, BACK + 0.008, 0.02), -90);
  if (hold) return { stretch: 0, joint: 'spine', still: true, // hollow hold: shoulders and legs just off the floor
    pose: (p) => { const f = lerp(16, 18, p), t2 = new Torso(t.p, -88), c = chest(t2, f), a = lerp(13, 12, p) * D; return { root: t2.root, spine: { f }, neck: { f: 6 }, arms: { L: { u: c.dir(0.10, 1, -0.16), f: c.dir(-0.02, 1, -0.10), pole: c.dir(0.8, 0, -0.5), pron: 90, curl: 0.05 } }, legs: { L: { u: V(0.01, Math.sin(a), Math.cos(a)), f: V(0, Math.sin(a), Math.cos(a)), pole: Y, ank: 34 } } }; },
    load: (rig) => ({ at: rig.joint('knee', 0).setX(0), dir: DOWN }) };
  return { stretch: 0, joint: 'spine',
    pose: (p) => { const f = lerp(4, 52, p), t2 = new Torso(t.p.clone().add(V(0, 0.012 * p, 0)), -90 + 14 * p), c = chest(t2, f), a = lerp(6, 72, p) * D; return { root: t2.root, spine: { f }, neck: { f: 8 }, arms: { L: { u: c.dir(0.05, lerp(0.95, 0.05, p), lerp(0.2, 1, p)), f: c.dir(0.0, lerp(0.95, 0.10, p), lerp(0.2, 1, p)), pole: V(0.3, -1, 0), pron: 90, curl: 0.05 } }, legs: { L: { u: V(0.03, Math.sin(a), Math.cos(a)), f: V(0.0, Math.sin(a), Math.cos(a)), pole: Y, ank: 30 } } }; },
    load: (rig) => ({ at: rig.joint('knee', 0).setX(0), dir: DOWN }) };
}
/** Mountain climber. */
export function climber(k) {
  mat(k, -0.2); const za = -0.86, ank = V(0, 0.112, za), L = PEL - ANK, hs = 0.565, sg = Math.asin((hs - ank.y) / (L + SHO)) / D, t = new Torso(V(0, ank.y + L * Math.sin(sg * D) + 0.03, ank.z + L * Math.cos(sg * D)), 90 - sg + 3), zh = t.at(0, PEL + SHO, 0).z;
  return { stretch: 0, joint: 'hip', swap: true,
    pose: (p) => { const leg = (x, q) => (q < 0.02 ? { p: V(0.10 * x, 0.006, za - 0.045), r: [82, 0, 0], pole: V(0, -1, 0.2), toe: 45 } : { p: V(0.10 * x, 0.006 + 0.10 * Math.sin(Math.PI * clamp(q)), lerp(za - 0.045, -0.20, q)), r: [lerp(82, 70, q), 0, 0], pole: V(0.1 * x, -0.4, 1), toe: 40 }); return { root: t.root, spine: { f: 8 }, neck: { f: -12 }, arms: { L: { g: V(0.24, 0.006, zh - 0.01), flat: [V(0.05, 0, 1), DOWN], rad: 0, pole: V(0.75, 0.25, -1), curl: -0.1, thumb: 0.1, gird: { pro: 8 } } }, legs: { L: leg(1, p), R: leg(-1, 1 - p) } }; },
    load: (rig, p) => ({ at: rig.joint('knee', p > 0.5 ? 0 : 1), dir: DOWN }) };
}

/** Loaded walk. */
export function carry(k, { one = false } = {}) {
  const b = [k.dumbbell(0.085, 0.13), one ? null : k.dumbbell(0.085, 0.13)];
  return { stretch: 0, walk: true, joint: 'grip', side: one ? 0 : undefined,
    pose: (p) => { const s = lerp(-1, 1, p), leg = (x, q) => { const z = 0.107 + q * 0.27, lift = 0; return { p: V(0.10 * x, lift, z), r: [q < 0 ? -q * 40 : -8 * q, 0, 0], toe: q < 0 ? -q * 30 : 0 }; }; return { root: { p: V(0, 0.885, 0.02), r: [2, s * 5, 0] }, spine: { f: -2, r: -s * 7 }, neck: { look: 0 }, arms: { L: { u: V(0.14, -1, -0.04 - s * 0.03), f: V(0.05, -1, 0.10), pole: V(0, 0, -1), a: Z, gird: { el: 2 } }, ...(one ? { R: { u: V(-0.2, -1, 0.05 * s), f: V(-0.12, -1, 0.25), pole: V(0, 0, -1), pron: 60, curl: 0.3, thumb: 0.15 } } : {}) }, legs: { L: leg(1, s), R: leg(-1, -s) } }; },
    sync: (rig) => holdBells(b, rig), load: (rig) => ({ at: one ? grips(rig)[0].g.clone() : grips(rig)[0].g.clone(), dir: DOWN, both: !one, brace: true }) };
}
/** Hanging from the bar. */
export function deadHang(k) {
  const yb = 2.30; rack(k, { z: 0, h: yb + 0.03, x: 0.6, depth: 0.75 }); let h = 0.6; const pose = (p, v = h) => { const t = new Torso(V(0, yb - v - SHO, -0.02), 1); return { root: t.root, spine: { f: 0 }, neck: { look: 4 }, arms: { L: { g: V(0.24, yb, 0), a: V(-1, 0, 0), pole: V(0.9, -1, 0.2), rad: 0.016, gird: { el: lerp(18, 13, p), up: 4 } } }, legs: { L: { u: V(0.03, -1, 0.05), f: V(0, -1, -0.22), pole: Z, ank: 34 } } }; }; h = straight(k, (v) => pose(0, v), 0.88, 0.42);
  return { stretch: 0, joint: 'grip', still: true, pose, load: (rig) => ({ at: midGrip(rig), dir: Y, ground: true, brace: true }) };
}
/** Static L-sit between parallel bars. */
export function lsit(k) {
  const H = 0.42, w = 0.27; for (const s of [-1, 1]) { k.tube([[s * w, 0.03, -0.22], [s * w, H, -0.20], [s * w, H, 0.20], [s * w, 0.03, 0.22]], { r: 0.018, bend: 0.05 }); k.grip(0.15, { p: [s * w, H, 0], r: [0, 90, 0], rad: 0.0205 }); k.tube([[s * w - 0.14, 0.02, -0.22], [s * w + 0.14, 0.02, -0.22]], { r: 0.016, bend: 0 }); k.tube([[s * w - 0.14, 0.02, 0.22], [s * w + 0.14, 0.02, 0.22]], { r: 0.016, bend: 0 }); }
  return { stretch: 0, joint: 'hip',
    pose: (p) => { const t = new Torso(V(0, H + 0.595 - SHO + 0.0, -0.06), lerp(-2, -4, p)), a = lerp(20, 91, p) * D, b = lerp(96, 3, smooth(0.2, 1, p)) * D; return { root: t.root, spine: { f: 10 }, neck: { look: 2 }, arms: { L: { g: V(w, H, 0), a: Z, pole: V(0.3, 0.2, -1), rad: 0.0205, gird: { el: -8, pro: 5 } } }, legs: { L: { u: V(0.02, -Math.cos(a), Math.sin(a)), f: V(0, -Math.cos(a - b), Math.sin(a - b)), pole: Z, ank: 26 } } }; },
    load: (rig) => ({ at: rig.joint('knee', 0).setX(0), dir: DOWN }) };
}
/** Dumbbell side bend. */
export function sideBend(k) {
  const b = k.dumbbell(0.075, 0.09), s = stand({ w: 0.17, knee: 6 });
  return { stretch: 0, side: 1, joint: 'spine', both: true,
    pose: (p) => { const l = lerp(27, -10, p); return { root: s.t.root, spine: { l }, neck: { l: -l * 0.3 }, arms: { L: { u: V(0.10 + l * 0.0035, -1, 0), f: V(0.05, -1, 0.10), pole: V(0, 0, -1), a: Z }, R: { u: V(-0.55, -0.9, -0.3), f: V(0.75, -0.55, 0.45), pole: V(-1, 0, -0.6), pron: 80, curl: 0.55, thumb: 0.3 } }, legs: s.legs }; },
    sync: (rig) => { const g = grips(rig, 0.0155)[0]; place(b, g.g, g.a, Y); }, load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: DOWN }) };
}
/** Neck flexion or extension on a bench with a plate. */
export function neck(k, { dir = 'flex' } = {}) {
  const fl = dir === 'flex', t = fl ? new Torso(V(0, 0.43 + BACK, 0.42), -90) : new Torso(V(0, 0.43 + 0.13, -0.42), 90), pl = k.part(); k.plate(0.11, 0.03, 0, pl); const lo = 0.80, hi = 1.50; k.pad(0.3, hi - lo, { p: t.at(0, (lo + hi) / 2, fl ? -BACK : 0.132).toArray(), h: 0.065 }); const za = t.at(0, 0.92, 0).z, zb = t.at(0, 1.40, 0).z; for (const z of [za, zb]) { k.tube([[0, 0.05, z], [0, 0.36, z]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[-0.22, 0.035, z], [0.22, 0.035, z]], { w: 0.07, h: 0.05, bend: 0 }); for (const s of [-1, 1]) k.foot(s * 0.19, z); } k.tube([[0, 0.05, za], [0, 0.05, zb]], { w: 0.07, h: 0.05, bend: 0 });
  const nf = (p) => (fl ? lerp(-30, 40, p) : lerp(36, -34, p));
  return { stretch: 0, joint: 'neck',
    pose: (p) => { const a = (t.r[0] + nf(p)) * D, nb = t.at(0, 1.53, -0.005), c = V(0, nb.y + 0.13 * Math.cos(a) - (fl ? 0.135 : -0.115) * Math.sin(a), nb.z + 0.13 * Math.sin(a) + (fl ? 0.135 : -0.115) * Math.cos(a)); return { root: t.root, neck: { f: nf(p) }, arms: { L: { g: c.clone().add(V(0.115, 0, 0)), a: V(0, fl ? Math.sin(a) : 0, -1).normalize(), pole: fl ? V(1, -0.2, 0.6) : V(1, -0.6, -0.4), rad: 0.016, curl: 0.8 } }, legs: { L: fl ? { p: V(0.22, 0, 0.42 + 0.42), r: [0, 6, 0], pole: V(0.3, 0.4, 1) } : { u: V(0.05, -0.32, -1), f: V(0.02, -0.55, -1), pole: DOWN, ank: 30 } } }; },
    sync: (rig, p) => { const a = (t.r[0] + nf(p)) * D, nb = t.at(0, 1.53, -0.005), d = fl ? 0.135 : -0.115; place(pl, V(0, nb.y + 0.13 * Math.cos(a) - d * Math.sin(a), nb.z + 0.13 * Math.sin(a) + d * Math.cos(a)), V(0, -Math.sin(a), Math.cos(a)), X); }, load: (rig) => ({ at: midGrip(rig, V()), dir: DOWN }) };
}

/** Side-lying hip abduction. */
export function sideLying(k, { clam = false } = {}) {
  k.add(rbox(1.95, 0.014, 0.68, 0.005, 1), 'mat', { p: [-0.1, 0, 0] });
  return { stretch: 0, side: 0, joint: 'hip',
    pose: (p) => { const a = lerp(2, 40, p) * D, c = lerp(4, 46, p) * D, open = { L: { u: V(0.70, 0.71 * Math.sin(c) - 0.03, 0.71 * Math.cos(c)), f: V(0.70, -0.71 * Math.sin(c), -0.71 * Math.cos(c)), pole: V(0, Math.sin(c), Math.cos(c)), ank: 6 }, R: { u: V(0.70, -0.06, 0.71), f: V(0.70, 0.0, -0.71), pole: Z, ank: 6 } }; return { root: { p: V(0, 0.165, 0), r: [0, 0, -88] }, neck: { l: -8 }, arms: { R: { u: V(-0.96, -0.12, 0.25), f: V(-0.75, 0.25, 0.4), pole: V(-0.3, -1, 0.2), pron: 60, curl: 0.4 }, L: { u: V(0.35, -0.15, 0.95), f: V(-0.25, -0.75, 0.55), pole: V(0.5, 0.8, 0), pron: 150, curl: 0.1 } }, legs: clam ? open : { L: { u: V(Math.cos(a), Math.sin(a), -0.10), f: V(Math.cos(a), Math.sin(a), -0.14), pole: Z, ank: 4 }, R: { u: V(0.88, -0.05, 0.46), f: V(0.93, -0.02, -0.40), pole: Z, ank: 10 } } }; },
    load: (rig) => ({ at: rig.joint('knee', 0).lerp(rig.joint('ankle', 0), clam ? 0 : 0.3), dir: DOWN }) };
}
/** Bridge with the heels sliding in. */
export function slider(k) {
  const sl = {}; mat(k, -0.3, 1.3); for (const s of [-1, 1]) k.add(cyl(0.085, 0.012, 32), 'dark', { p: [0, 0, 0], to: (sl[s] = k.part()) });
  const rest = V(0, 1.40, -0.108); return { stretch: 0, joint: 'knee',
    pose: (p) => { const a = lerp(-103, -116, p), t = new Torso(V(0, 0, 0), a), o = t.at(0, rest.y, rest.z); t.p.set(0, 0.012 - o.y, -0.42 - o.z); const hz = lerp(t.p.z + 0.80, t.p.z + 0.40, p), r = [-20, 0, 0], b = V(0.13, 0.055, hz + 0.155); return { root: t.root, spine: { f: 2 }, neck: { f: 24 }, arms: { L: { u: t.dir(0.55, -0.75, -0.28), f: t.dir(0.1, -1, -0.12), pole: V(0.5, -0.4, -1), pron: 150, curl: 0.1 } }, legs: { L: { p: b, r, pole: V(0.05, 1, 0.2) } } }; },
    sync: (rig) => { for (const s of [-1, 1]) { const a = rig.joint('ankle', s > 0 ? 0 : 1); sl[s].position.set(a.x, 0.006, a.z - 0.03); } }, load: (rig) => ({ at: rig.joint('ankle', 0).setX(0), dir: Z.clone() }) };
}
/** Reverse Nordic: lean back from the knees with the hips open. */
export function reverseNordic(k) {
  k.pad(0.5, 0.9, { p: [0, 0.055, -0.22], h: 0.05, back: false }); const ky = 0.118;
  return { stretch: 1, joint: 'knee',
    pose: (p) => { const a = lerp(2, 62, p), h = V(0, ky + T1 * Math.cos(a * D), 0.10 - T1 * Math.sin(a * D)), t = new Torso(h, -a - lerp(0, -4, p)); return { root: t.root, spine: { f: 2 }, neck: { f: lerp(0, 22, p) }, arms: { L: HUG2(t) }, legs: { L: { u: V(0.03, -Math.cos(a * D), Math.sin(a * D)), f: V(0, 0.0, -1), pole: Z, ank: 66 } } }; },
    load: (rig) => ({ at: rig.joint('lumbar').lerp(rig.joint('thoracic'), 0.35), dir: DOWN }) };
}
const HUG2 = (t) => ({ u: t.dir(0.02, -0.72, 0.62), f: t.dir(-0.86, 0.42, 0.22), pole: t.dir(0.6, -1, 0.1), pron: 110, curl: 0.2 });

/** Bench dip. */
export function benchDip(k) {
  const H = 0.46; k.pad(1.0, 0.32, { p: [0, H, -0.24], h: 0.07 }); for (const s of [-1, 1]) for (const z of [-0.36, -0.12]) k.tube([[s * 0.36, 0.02, z], [s * 0.36, H - 0.08, z]], { w: 0.06, h: 0.06, bend: 0 }); k.tube([[-0.36, 0.2, -0.24], [0.36, 0.2, -0.24]], { w: 0.05, h: 0.05, bend: 0 });
  return { stretch: 1,
    pose: (p) => { const t = new Torso(V(0, lerp(H + 0.535 - SHO, 0.235, p), lerp(0.055, 0.085, p)), lerp(2, 5, p)); return { root: t.root, spine: { f: 2 }, neck: { look: 4 }, arms: { L: { g: V(0.21, H + 0.0, -0.13), flat: [V(0.12, -0.25, 1).normalize(), V(0, -1, -0.25).normalize()], rad: 0, curl: 0.35, thumb: 0.2, pole: V(0.25, 0.4, -1), gird: { el: lerp(-6, 9, p) } } }, legs: { L: { p: V(0.12, 0.05, 0.92), r: [-34, 0, 0], pole: V(0.05, 1, 0.1) } } }; },
    load: (rig) => { const c = midGrip(rig); return { at: c, dir: Y, ground: true }; } };
}
/** Handstand push-up against a wall. */
export function handstand(k) {
  k.add(rbox(1.3, 2.2, 0.05, 0.01, 1), 'dark', { p: [0, 1.1, 0.245] }); k.add(rbox(0.9, 0.014, 0.8, 0.005, 1), 'mat', { p: [0, 0, -0.19] }); k.pad(0.3, 0.26, { p: [0, 0.055, 0.075], h: 0.05, back: false });
  return { stretch: 1,
    pose: (p) => { const y = lerp(0.605, 0.335, p), t = new Torso(V(0, y + SHO, lerp(0.0, 0.085, p)), 180), ll = lerp(0.135, 0.035, p); return { root: { p: t.p, r: [180, 0, 0] }, spine: { f: -4 }, neck: { f: -6 }, arms: { L: { g: V(0.27, 0.006, -0.03), flat: [V(0.12, 0, 1).normalize(), DOWN], rad: 0, curl: -0.1, thumb: 0.1, pole: V(0.75, 0.3, -0.6), gird: { el: lerp(10, 2, p) } } }, legs: { L: { u: V(0.03, 1, ll), f: V(0, 1, ll + 0.02), pole: V(0, 0, -1), ank: 24 } } }; },
    load: (rig) => { const c = midGrip(rig); c.y = 0; return { at: c, dir: Y, ground: true }; } };
}
/** One-arm landmine press. */
export function landmine(k) {
  const piv = V(0.12, 0.06, 1.55), arm = k.part(); arm.position.copy(piv); const L = 1.86; k.tube([[0, 0, 0], [0, 0, -L]], { r: 0.0145, bend: 0, mat: 'chrome', to: arm }); k.tube([[0, 0, -L + 0.34], [0, 0, -L - 0.02]], { r: 0.0245, bend: 0, mat: 'chrome', to: arm }); const g = k.part(arm); g.position.set(0, 0, -L + 0.42); g.rotation.y = Math.PI / 2; k.plate(0.14, 0.034, 0, g); k.add(rbox(0.3, 0.02, 0.24, 0.006, 2), 'dark', { p: [piv.x, 0.01, piv.z] }); k.add(cyl(0.03, 0.09, 20), 'dark', { p: [piv.x, 0.055, piv.z] });
  const R = L - 0.03, ang = (p) => lerp(50, 66, p) * D;
  return { stretch: 0, side: 0, free: true,
    pose: (p) => { const a = ang(p), h = V(piv.x + 0.04, piv.y + R * Math.sin(a) * 0.985, piv.z - R * Math.cos(a) - 0.12), t = new Torso(V(0, 0.878, lerp(0, 0.05, p)), lerp(4, 12, p)); return { root: t.root, spine: { f: -2, r: lerp(6, -8, p) }, neck: { look: 4 }, arms: { L: { g: h, a: V(-1, 0.25, 0.1), pole: V(0.6, -1, -0.2), rad: 0.024, ext: 16, gird: { pro: lerp(-6, 14, p), up: lerp(0, 6, p) } }, R: { u: V(-0.42, -1, -0.28), f: V(0.55, -0.62, 0.52), pole: V(-1, 0, -0.6), pron: 80, curl: 0.55, thumb: 0.3 } }, legs: { L: { p: V(0.13, 0, -0.18), r: [20, 0, 0] }, R: { p: V(-0.13, 0, 0.32), r: [0, 0, 0] } } }; },
    sync: (rig) => { const c = grips(rig, 0.024)[0].g; arm.rotation.set(0, 0, 0); const d = c.clone().sub(piv); arm.quaternion.setFromUnitVectors(V(0, 0, -1), d.normalize()); }, load: (rig) => ({ at: grips(rig, 0.024)[0].g.clone(), dir: DOWN }) };
}
/** Push-up plus: only the shoulder blades move. */
export function pushupPlus(k) {
  mat(k, -0.2); const za = -0.86, ank = V(0, 0.112, za), L = PEL - ANK; return { stretch: 0, joint: 'scap',
    pose: (p) => { const hs = lerp(0.530, 0.578, p), sg = Math.asin((hs - ank.y) / (L + SHO)) / D, t = new Torso(V(0, ank.y + L * Math.sin(sg * D), ank.z + L * Math.cos(sg * D)), 90 - sg); return { root: t.root, spine: { f: lerp(-2, 6, p) }, neck: { f: -14 }, arms: { L: { g: V(0.26, 0.006, 0.44), flat: [V(0.08, 0, 1).normalize(), DOWN], rad: 0, pole: V(0.75, 0.25, -1), curl: -0.1, thumb: 0.1, spread: 5, gird: { pro: lerp(-15, 19, p), up: lerp(0, 5, p) } } }, legs: { L: { p: V(0.09, 0.006, za - 0.045), r: [82, 0, 0], pole: V(0, -1, 0.2), toe: 45 } } }; },
    load: (rig) => { const c = midGrip(rig); c.y = 0; return { at: c, dir: Y, ground: true }; } };
}
/** Bird dog and prone extension. */
export function birdDog(k, { kick = false } = {}) {
  mat(k); const h = 0.062 + T1; return { stretch: 0, joint: 'hip', side: 0, both: !kick,
    pose: (p) => { const t = new Torso(V(0, h + 0.012, -0.24), 88), a = lerp(0, 92, p) * D, b = lerp(90, 4, smooth(0, 0.7, p)) * D, s = t.at(0, PEL + SHO, 0); if (kick) { const c = lerp(-12, 93, p) * D; return { root: t.root, spine: { f: -2 }, neck: { f: -8 }, arms: { L: { g: V(0.17, 0.006, s.z), flat: [V(0.05, 0, 1), DOWN], rad: 0, pole: V(0.4, 0.2, -1), curl: -0.1, thumb: 0.1 } }, legs: { R: { u: V(-0.02, -1, 0), f: V(0, 0.02, -1), pole: Z, ank: 66 }, L: { u: V(0.02, -Math.cos(c), -Math.sin(c)), f: V(0, Math.sin(c), -Math.cos(c)), pole: V(0, -Math.sin(c), Math.cos(c)), ank: 4 } } }; }
      return { root: t.root, spine: { f: -2 }, neck: { f: -8 }, arms: { L: { g: V(0.17, 0.006, s.z), flat: [V(0.05, 0, 1), DOWN], rad: 0, pole: V(0.4, 0.2, -1), curl: -0.1, thumb: 0.1 }, R: { u: V(-0.08, -Math.cos(a), Math.sin(a)), f: V(-0.05, -Math.cos(a), Math.sin(a)), pole: V(-0.4, 0, -1), pron: 80, curl: 0 } }, legs: { R: { u: V(-0.02, -1, 0), f: V(0, 0.02, -1), pole: Z, ank: 66 }, L: { u: V(0.02, -Math.cos(a), -Math.sin(a)), f: V(0, -Math.cos(a + b), -Math.sin(a + b)), pole: V(0, 0, 1), ank: 10 } } }; },
    load: (rig) => ({ at: rig.joint('knee', 0), dir: DOWN }) };
}
export function superman(k) {
  mat(k); const t = new Torso(V(0, 0.128, -0.05), 90); return { stretch: 0, joint: 'spine',
    pose: (p) => { const e = lerp(0, -20, p), a = lerp(1, 13, p) * D, c = chest(t, e); return { root: t.root, spine: { f: e }, neck: { f: lerp(-4, -8, p) }, arms: { L: { u: c.dir(0.35, 1, lerp(-0.02, -0.14, p)), f: c.dir(0.22, 1, lerp(0.0, -0.12, p)), pole: V(1, 0, 0), pron: 100, curl: 0 } }, legs: { L: { u: V(0.05, Math.sin(a), -Math.cos(a)), f: V(0.03, Math.sin(a), -Math.cos(a)), pole: DOWN, ank: 40 } } }; },
    load: (rig) => ({ at: rig.joint('neck'), dir: DOWN }) };
}

/** Lying leg raise: long legs, back flat on the floor, the pelvis tips up at the end. */
export function lyingRaise(k) {
  mat(k); const tc = new Torso(V(0, BACK + 0.008, 0.10), -90);
  return { stretch: 0, joint: 'hip',
    pose: (p) => { const q = smooth(0.7, 1, p), f = lerp(0, 16, q), t = curlUp(tc, f), a = lerp(7, 90, p) * D, b = lerp(3, 9, p) * D; return { root: t.root, spine: { f }, neck: { f: 4 }, arms: { L: { g: V(0.225, 0.016, 0.06), flat: [V(-0.12, 0, 1).normalize(), DOWN], rad: 0, pole: V(1, 0.25, -0.1), curl: 0, thumb: 0.1, spread: 4 } }, legs: { L: { u: V(0.01, Math.sin(a), Math.cos(a)), f: V(0, Math.sin(a - b), Math.cos(a - b)), pole: V(0, Math.cos(a), -Math.sin(a)), ank: 24 } } }; },
    load: (rig) => ({ at: rig.joint('knee', 0).lerp(rig.joint('ankle', 0), 0.12).setX(0), dir: DOWN }) };
}
