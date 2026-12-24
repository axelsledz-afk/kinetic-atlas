/** Trunk, carries, static holds, neck and the remaining bodyweight work. */
import { V, D, X, Y, Z, DOWN, Torso, lerp, clamp, smooth, stand, sit, holdBells, holdHandle, handLoad, midGrip, grips, place, straight, trunk, probe, fit, track, bridge, knot, hang, legTo, onToes, sideRest, hugPlate, BACK, SEAT, SHO, PEL, ANK, T1 } from './moves.js';
import { bench, rack, base, legHold, SINK } from './gym.js';
import { ballFromHeel, landBar, landBase } from './moves-legs.js';
import { cyl, rbox, Rope } from './kit.js';

const SP = [[1.034, 0.24, -0.002], [1.104, 0.26, 0.018], [1.173, 0.27, 0.017], [1.267, 0.23, -0.002]];
/** Follow the spine: where the chest ends up when the trunk flexes by f degrees. Returns the chest frame. */
export function chest(t, f) { let a = t.r[0], y0 = PEL, z0 = -0.001; const c = t.p.clone(); for (const [y, w, z] of SP) { const F = a * D, dy = y - y0, dz = z - z0; c.y += dy * Math.cos(F) - dz * Math.sin(F); c.z += dy * Math.sin(F) + dz * Math.cos(F); a += f * w; y0 = y; z0 = z; } const T = new Torso(c, a); T.at = (x, y, z) => c.clone().addScaledVector(X, x).addScaledVector(T.t, y - 1.267).addScaledVector(T.n, z); return T; }
/** Pelvis placed so the chest stays where it is while the lower trunk curls up. */
export function curlUp(tc, f) { const t = new Torso(V(0, 0, 0), tc.r[0] - f), c = chest(t, f), want = tc.at(0, 1.267, 0); t.p.copy(want).sub(c.p); return t; }

const mat = (k, z = 0, len = 1.95) => k.add(rbox(0.68, 0.014, len, 0.005, 1), 'mat', { p: [0, 0.0, z] });

/** Floor or decline crunch. */
export function crunch(k, { decline = 0, weight = false, situp = 0, legs: lg = 'bent', f = [0, 58] } = {}) {
  const H = decline ? 0.62 : 0.0; const t = new Torso(V(0, H + BACK + (decline ? 0 : 0.006), 0.36), -90 - decline), pl = weight ? k.part() : null; if (pl) k.plate(0.15, 0.036, 0, pl);
  if (decline) { const c = t.at(0, 1.33, -BACK - SINK); k.pad(0.28, 1.12, { p: c.toArray(), r: [-decline, 0, 0], h: 0.065 }); const u = (y, d) => t.at(0, y, -BACK - d).toArray(); k.tube([u(0.80, 0.09), u(1.84, 0.09)], { w: 0.06, h: 0.05, bend: 0 }); const a = u(0.92, 0.09), b = u(1.72, 0.09); k.tube([a, [0, 0.05, a[2] + 0.05]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([b, [0, 0.05, b[2]]], { w: 0.07, h: 0.07, bend: 0 }); base(k, b[2] - 0.12, a[2] + 0.30, { w: 0.55, w1: 0.3 }); } else mat(k);
  const hook = decline ? { u: V(0.07, 0.24, 0.96).normalize(), f: V(0.02, -0.9, 0.42).normalize(), pole: Y, ank: 6 } : null; if (hook) legHold(k, t, hook);
  const L = lg === 'table' ? { u: V(0.05, 1, 0.12), f: V(0, 0.02, 1), pole: Y, ank: 10 } : { p: V(0.13, 0.008, 0.36 + 0.47), r: [0, -8, 0], pole: V(0.05, 1, 0.3) };
  return { stretch: 0, joint: 'spine',
    pose: (p) => { const ff = lerp(f[0], f[1], p), r1 = smooth(0.35, 1, p), t2 = situp ? new Torso(decline ? t.p : t.p.clone().add(V(0, (SEAT - BACK) * r1, 0.02 * r1)), t.r[0] + situp * r1) : t; return { root: t2.root, spine: { f: ff }, neck: { f: lerp(decline ? 4 : 13, 24, p) }, arms: weight ? { L: 'hug', R: 'hug2' } : { L: 'head' }, legs: { L: hook || L } }; },
    sync: (rig) => { if (pl) hugPlate(pl, rig); },
    load: (rig) => ({ at: rig.joint('neck'), dir: DOWN }) };
}

/** Bicycle crunch: elbow to opposite knee, side to side. */
export function bicycle(k) {
  mat(k); const t = new Torso(V(0, BACK + 0.012, 0.30), -90);
  return { stretch: 0, joint: 'spine', swap: true,
    pose: (p) => { const s = lerp(-1, 1, p), leg = (q) => { const a = lerp(28, 108, q) * D, b = lerp(8, 108, q) * D; return { u: V(0, Math.sin(a), Math.cos(a)), f: V(0, Math.sin(a - b), Math.cos(a - b)), pole: Y, ank: 20 }; }; return { root: t.root, spine: { f: 42, r: s * 34 }, neck: { f: 18 }, arms: { L: 'head' }, legs: { L: leg((1 - s) / 2), R: leg((1 + s) / 2) } }; },
    load: (rig) => ({ at: rig.joint('neck'), dir: DOWN }), sideOf: (p) => [lerp(0.55, 1, 1 - p), lerp(0.55, 1, p)] };
}

/** Kneeling rope crunch: the hands stay beside the forehead, the trunk curls. */
export function cableCrunch(k, { stand: up = false } = {}) {
  const tw = k.tower({ p: [0, 0, up ? 0.86 : 0.86], rot: 180, h: up ? 2.02 : 1.96 }), rope = new Rope(k), top = V(); if (!up) mat(k, -0.05, 1.1);
  const s = up ? stand({ w: 0.15, knee: 24 }) : null, body = (p) => { if (up) return { t: new Torso(s.t.p.clone().add(V(0, 0, -0.10 * p)), lerp(6, 22, p)), f: lerp(2, 62, p) }; const th = lerp(20, 34, p), h = V(0, 0.062 + T1 * Math.cos(th * D), -0.02 - T1 * Math.sin(th * D)), t = new Torso(h, lerp(16, 34, p)); return { t, th, f: lerp(4, 66, p) }; };
  return { stretch: 0, joint: 'spine',
    pose: (p) => { const { t, th, f } = body(p), base0 = { root: t.root, spine: { f }, neck: { f: lerp(8, 20, p) } }, T = trunk(k, base0), g = T.at('head', 0.152, 1.66, 0.155), d = tw.P.clone().sub(g).normalize(), a = V(-0.2, d.y, d.z - 0.9 * (1 - 0.6 * p)).normalize(); return { ...base0, arms: { L: { g, a, pole: T.dir('thorax', 1.3, 0.1, 1), rad: 0.0135 } }, legs: up ? s.legs : { L: { u: V(0.05, -Math.cos(th * D), Math.sin(th * D)), f: V(0, 0.02, -1), pole: Z, ank: 66 } } }; },
    sync: (rig) => { const g = grips(rig, 0.0135); top.copy(knot(g, tw.P, 0.33)); rope.set(top, g, 0.062); tw.set(top, 0.42); },
    load: (rig) => { const c = midGrip(rig, V()); return { at: c, dir: tw.P.clone().sub(c).normalize() }; } };
}

/** Hanging or supported leg raise. */
export function legRaise(k, { kind = 'hang', bent = false, twist = 0, high = false } = {}) {
  const chair = kind === 'chair', yb = 2.32; let H = 0, gp = null;
  const chairArm = { u: V(0.26, -1, 0.05), f: V(-0.02, 0.0, 1), pole: V(0, 0, -1), a: Y, rad: 0.0185, gird: { el: -5 } };
  let hang = () => 0.6; const pose = (p, h = hang(p)) => { const top = high ? 191 : bent ? 122 : 104, f = lerp(-3, high ? 60 : bent ? 34 : 40, smooth(0.2, 1, p)), a = lerp(chair ? 2 : 3, top, p) * D, b = (bent ? lerp(6, 100, smooth(0, 0.6, p)) : 6) * D, tw = twist * smooth(0.2, 1, p);
    let t; const tc = new Torso(V(0, 0, 0), lerp(0, chair ? 0 : high ? -23.5 : -9, p)); if (chair) { tc.at = (x, y, z) => V(x, H + 0.285 + 0.01 + (y - (PEL + SHO)), z + 0.0); } else { tc.p.set(0, 0, 0); const s = tc.at(0, PEL + SHO, 0), z = lerp(-0.01, high ? -0.27 : -0.09, p), o = V(0, yb - Math.sqrt(h * h - z * z) + (twist ? 0.022 * p : 0), z).sub(s); tc.p.add(o); }
    t = curlUp(tc, f); const arms = { L: chair ? chairArm : { g: V(0.24, yb, 0), a: V(-1, 0, 0), pole: V(0.95, -1, 0.18), rad: 0.016, gird: { el: 12, up: 3 } } };
    return { root: { p: t.p, r: [t.r[0], tw * 0.55, 0] }, spine: { f, r: -tw * 0.6 }, neck: { look: high ? 6 * p : 2 }, arms, legs: { L: { u: V(0.02 + tw * 0.004, -Math.cos(a), Math.sin(a)), f: V(tw * 0.004, -Math.cos(a - b), Math.sin(a - b)), pole: Z, ank: 24 }, ...(tw ? { R: { u: V(0.05 + tw * 0.004, -Math.cos(a), Math.sin(a)), f: V(tw * 0.004, -Math.cos(a - b), Math.sin(a - b)), pole: Z, ank: 24 } } : {}) } }; };
  if (chair) { const y = 1.20; H = y + 0.034; gp = probe(k, pose(0), 0.0185)[0]; k.pad(0.32, 0.60, { p: [0, 1.40, -0.115], r: [90, 0, 0], h: 0.07 }); for (const s of [-1, 1]) { const x = s * gp.g.x, yo = gp.g.y; k.pad(0.11, 0.36, { p: [x, y, 0.06], h: 0.055 }); k.grip(0.13, { p: [x, yo, gp.g.z], r: [0, 0, 90], rad: 0.0185 }); k.tube([[x, y - 0.075, -0.20], [x, y - 0.075, gp.g.z], [x, yo - 0.05, gp.g.z]], { r: 0.017, bend: 0.03 }); k.tube([[s * 0.33, 0.03, -0.34], [s * 0.33, 1.95, -0.34]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[s * 0.33, 0.035, -0.55], [s * 0.33, 0.035, 0.42]], { w: 0.07, h: 0.05, bend: 0 }); k.foot(s * 0.33, 0.38); k.foot(s * 0.33, -0.5); k.tube([[x, y - 0.075, -0.20], [s * 0.33, y - 0.075, -0.33]], { w: 0.05, h: 0.05, bend: 0 }); } k.tube([[-0.33, 1.40, -0.34], [0.33, 1.40, -0.34]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[0, 1.40, -0.32], [0, 1.40, -0.20]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[-0.33, 0.1, -0.36], [0.33, 0.1, -0.36]], { w: 0.07, h: 0.05, bend: 0 }); k.tube([[-0.5, 1.98, -0.30], [0.5, 1.98, -0.30]], { r: 0.017, bend: 0, mat: 'chrome' }); }
  else { rack(k, { z: 0, h: yb + 0.03, x: 0.6, depth: 0.75 }); hang = track(k, (v, p) => pose(p, v), (r) => r.gap[0], 0, 0.40, 0.88, 6); }
  return { stretch: 0, joint: 'hip', pose, load: (rig) => { const a = rig.joint('knee', 0).add(rig.joint('knee', 1)).multiplyScalar(0.5).lerp(rig.joint('ankle', 0).add(rig.joint('ankle', 1)).multiplyScalar(0.5), bent ? 0.2 : 0.3); return { at: a, dir: DOWN }; } };
}

/** Reverse crunch on a bench, optionally against a low cable, or on the `floor`. `drag`: the body stays long (dragon flag). */
export function reverseCrunch(k, { th = 0, cable = false, drag = false, floor = false } = {}) {
  const incl = th > 0, H = incl ? 0.72 : floor ? 0.008 : 0.43, tc = new Torso(V(0, H + BACK, 0.18), -90 + th), c = tc.at(0, 1.33, -BACK - SINK); if (floor) mat(k, 0.05); else if (incl) { k.pad(0.28, 1.12, { p: c.toArray(), r: [th, 0, 0], h: 0.065 }); const u = (y, d) => tc.at(0, y, -BACK - d).toArray(), a = u(0.92, 0.09), b = u(1.72, 0.09); k.tube([u(0.80, 0.09), u(1.86, 0.09)], { w: 0.06, h: 0.05, bend: 0 }); k.tube([a, [0, 0.05, a[2]]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([b, [0, 0.05, b[2]]], { w: 0.07, h: 0.07, bend: 0 }); base(k, b[2] - 0.12, a[2] + 0.2, { w: 0.55 }); k.tube([tc.at(0, 1.92, -0.05).toArray(), u(1.86, 0.09)], { w: 0.05, h: 0.04, bend: 0 }); } else { bench(k, tc, { flat: true, high: 1.80 }); k.tube([tc.at(0, 1.92, -0.05).toArray(), tc.at(0, 1.92, -BACK - 0.10).toArray(), tc.at(0, 1.70, -BACK - 0.10).toArray()], { w: 0.05, h: 0.04, bend: 0.03 }); }
  if (!floor) k.tube([tc.at(-0.19, 1.92, -0.05).toArray(), tc.at(0.19, 1.92, -0.05).toArray()], { r: 0.016, bend: 0, mat: 'chrome' });
  const flag = drag ? bridge(k, (p) => ({ a: -90 - lerp(52, 7, p), f: lerp(6, 1, p), z: tc.at(0, PEL + SHO, 0).z }), H - SINK) : null;   // the upper back and head stay on the bench, everything below is one line
  const tw = cable ? k.tower({ p: [0, 0, 1.62], rot: 180, h: 0.36 }) : null, e = V(); let rest = null; const cuff = cable ? k.part() : null; if (cuff) k.add(rbox(0.26, 0.05, 0.05, 0.02, 3), 'pad', { to: cuff });
  const arm = floor ? { g: V(0.30, 0.009, 0.14), flat: [V(-0.10, 0, 1).normalize(), DOWN], rad: 0, pole: V(1, 0.25, -0.1), curl: 0, thumb: 0.1, spread: 4 } : { g: tc.at(0.125, 1.92, -0.05), a: V(-1, 0, 0), pole: V(0.9, 0.6, 0.1), rad: 0.016, gird: { up: 4 } };   // both hands on the bar behind the head
  return { stretch: drag ? 1 : 0, joint: 'spine',
    pose: (p) => { if (drag) { const b = flag(p), t = new Torso(b.root.p, b.root.r[0]); return { ...b, arms: { L: arm }, legs: { L: { u: t.dir(0.01, -1, 0.05), f: t.dir(0, -1, 0.02), pole: t.dir(0, 0, 1), ank: 30 } } }; }
      const f = lerp(-2, 52, smooth(0.15, 1, p)), t = curlUp(tc, f), a = lerp(incl ? 62 : 72, 118, smooth(0, 0.6, p)), u = t.dir(0.03, -Math.cos(a * D), Math.sin(a * D)), b = lerp(84, 104, p), ff = t.dir(0, -Math.cos((a - b) * D), Math.sin((a - b) * D)); return { root: t.root, spine: { f }, neck: { f: 4 }, arms: { L: arm }, legs: { L: { u, f: ff, pole: t.dir(0, 0, 1), ank: 16 } } }; },
    sync: (rig) => { if (!tw) return; const a = rig.joint('ankle', 0).add(rig.joint('ankle', 1)).multiplyScalar(0.5), n = rig.joint('knee', 0).setX(0).sub(a).normalize(), o = tw.P.clone().sub(a); cuff.position.copy(a).addScaledVector(n, 0.03); e.copy(cuff.position).addScaledVector(o.addScaledVector(n, -o.dot(n)).normalize(), 0.045); tw.set(e, rest ?? (rest = tw.P.distanceTo(e))); },
    load: (rig) => { const a = rig.joint('knee', 0).add(rig.joint('knee', 1)).multiplyScalar(0.5); if (tw) { const n = rig.joint('ankle', 0).setX(0); return { at: n, dir: tw.P.clone().sub(n).normalize() }; } return { at: drag ? a.lerp(rig.joint('ankle', 0).setX(0), 0.2) : a, dir: DOWN }; } };
}

/** Kneeling rollout with an ab wheel. */
export function abWheel(k) {
  const w = k.part(); k.add(cyl(0.085, 0.028, 40), 'rubber', { p: [-0.018, 0, 0], r: [0, 0, 90], to: w }); k.add(cyl(0.085, 0.028, 40), 'rubber', { p: [0.018, 0, 0], r: [0, 0, 90], to: w }); k.add(cyl(0.062, 0.07, 32), 'dark', { r: [0, 0, 90], to: w }); k.tube([[-0.2, 0, 0], [0.2, 0, 0]], { r: 0.011, bend: 0, mat: 'chrome', to: w }); for (const s of [-1, 1]) k.grip(0.12, { p: [s * 0.125, 0, 0], rad: 0.0165, to: w }); mat(k, -0.25, 0.8); let z1 = 1.0;
  const kn = V(0, 0.062, -0.42), pose = (p, zz) => { const a = lerp(30, 74, p), h = V(0, kn.y + T1 * Math.cos(a * D), kn.z + T1 * Math.sin(a * D)), t = new Torso(h, lerp(58, 82, p)), f = lerp(20, 2, p), s = chest(t, f).at(0.17, PEL + SHO, 0), z = zz ?? Math.min(lerp(s.z + Math.sqrt(Math.max(0.01, 0.34 - (s.y - 0.085) ** 2)), z1, p), s.z + Math.sqrt(Math.max(0.01, 0.366 - (s.y - 0.085) ** 2))); return { root: t.root, spine: { f }, neck: { f: -6 }, arms: { L: { g: V(0.125, 0.085, z), a: V(-1, 0, 0), pole: V(0.8, 0.5, -0.4), rad: 0.0165, gird: { pro: 6 } } }, legs: { L: { u: V(0.04, -Math.cos(a * D), -Math.sin(a * D)), f: V(0, 0.02, -1), pole: Z, ank: 66 } } }; };
  z1 = straight(k, (v) => pose(1, v), 0.6, 1.4);
  return { stretch: 1, joint: 'spine', pose: (p) => pose(p), sync: (rig, p) => { const c = midGrip(rig, V()); w.position.copy(c); w.rotation.x = p * 6; }, load: (rig) => ({ at: rig.joint('lumbar'), dir: DOWN, brace: true }) };
}

/** Planks: on the forearms, on the side, on the side with the top leg on a bench. `raise`: the top leg lifts, `dip`: how far the hips drop. */
export function plank(k, { side = false, cope = false, dip = 0.075, raise = false, reach = false, long = false } = {}) {
  const elbow = 0.047;   // height of the elbow joint with the forearm on the mat
  if (side) { // left side down, feet towards -X
    const top = 0.42, x0 = 0.52, end = 0.853; k.add(rbox(1.95, 0.014, 0.68, 0.005, 1), 'mat', { p: [-0.05, 0, 0.02] });
    if (cope) { const bx = -0.885, y0 = top - SINK; k.pad(0.30, 0.86, { p: [bx, y0, 0.02], h: 0.07 }); for (const s of [-1, 1]) { k.tube([[bx, 0.05, s * 0.33 + 0.02], [bx, y0 - 0.08, s * 0.33 + 0.02]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[bx - 0.22, 0.035, s * 0.36 + 0.02], [bx + 0.22, 0.035, s * 0.36 + 0.02]], { w: 0.07, h: 0.05, bend: 0 }); for (const q of [-1, 1]) k.foot(bx + q * 0.18, s * 0.36 + 0.02); } k.tube([[bx, y0 - 0.095, -0.33], [bx, y0 - 0.095, 0.37]], { w: 0.05, h: 0.05, bend: 0 }); }
    // the shoulder stays over the elbow, the lower foot (or the upper one on the bench) carries the other end
    const phi = cope ? 5.2 : 11.6, arm = { u: V(0.012, -1, 0.015), f: V(0.05, -0.085, 1), pole: V(0, -1, -0.3), a: V(0.05, 1, 0.085), empty: true, gird: { el: -3 } };
    const trunkAt = (p, hs) => { const d = raise ? 0 : dip * (1 - p), deep = dip > 0.1, pose = { root: { p: V(), r: [0, 0, 90 - phi + d * (deep ? 44 : 62)] }, spine: { l: -d * (deep ? 205 : 128) }, neck: { l: -4 + d * (deep ? 110 : 60) } }; const s = trunk(k, pose).at('thorax', 0.17, PEL + SHO, 0); pose.root.p.set(x0, hs, 0).sub(s); return pose; };
    const hs = fit(k, (v) => ({ ...trunkAt(1, v), arms: { L: arm, R: 'hip' } }), (r) => r.joint('elbow', 0).y, elbow, 0.22, 0.5), P1 = trunkAt(1, hs).root.p, low = V(P1.x - end, 0.094, -0.012);
    return { stretch: cope || dip < 0.09 ? 0 : 1, side: 0, joint: raise ? 'hip' : 'spine', still: !cope && !raise && dip <= 0.03,
      pose: (p) => { const pose = trunkAt(p, hs), P = pose.root.p, d = P1.y - P.y; let L, R;
        if (cope) { R = legTo(k, pose, 1, V(-0.835, top + 0.016, 0.02), Z, { ank: 14, yaw: -10 }); L = legTo(k, pose, 0, V(P.x - 0.80, 0.245 - 0.25 * d, 0.06), Z, { ank: 8, yaw: -8 }); }
        else { L = legTo(k, pose, 0, low, Z, { ank: 12, yaw: -22 }); if (raise) { const a = lerp(9, 38, p) * D; R = { u: V(-Math.cos(a), Math.sin(a), 0.03), f: V(-Math.cos(a), Math.sin(a), 0.0), pole: Z, ank: 8 }; } else R = legTo(k, pose, 1, low.clone().add(V(0.012, 0.078, 0.028)), Z, { ank: 12, yaw: -12 }); }
        return { ...pose, arms: { L: arm, R: reach ? { u: V(-0.05, 1, 0.04), f: V(-0.05, 1, 0.02), pole: V(-0.6, 0, -1), pron: 90, curl: 0.05 } : 'hip' }, legs: { L, R } }; },
      load: (rig) => ({ at: raise ? rig.joint('knee', 1).lerp(rig.joint('ankle', 1), 0.3) : rig.joint('pelvis'), dir: DOWN, brace: !raise }) };
  }
  mat(k, 0); const toe = onToes(0.10, 0.006, -0.905), za = toe.ankle.z, ya = toe.ankle.y, L = PEL - ANK;
  const at = (sg, p) => { const sag = lerp(0.045, 0, p), t = new Torso(V(0, ya + L * Math.sin(sg * D) - sag, za + L * Math.cos(sg * D)), 90 - sg - sag * 60); return { root: t.root, spine: { f: lerp(-8, 4, p) }, neck: { f: -12 }, arms: { L: { u: V(0.03, -1, long ? 0.62 : -0.03), f: V(-0.16, -0.095, 1), pole: V(0, -1, -0.4), a: V(-0.05, 1, 0.095), empty: true, gird: { pro: 7 } } }, legs: { L: toe.leg } }; };
  const rise = track(k, at, (r) => r.joint('elbow', 0).y, elbow, 2, 24, 6);
  return { stretch: 0, joint: 'spine', pose: (p) => at(rise(p), p), load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, brace: true }) };
}

/** Diagonal cable chop. `from`: 'high', 'low' or 'mid' (flat rotation). */
export function woodchop(k, { from = 'high' } = {}) {
  const hi = from === 'high', mid = from === 'mid', P = V(-1.12, hi ? 1.98 : mid ? 1.24 : 0.26, hi ? 0.60 : 0.34), tw = k.tower({ p: [P.x - 0.115, 0, P.z], rot: 90, h: P.y }), h = k.dhandle(), e = V(), axis = V(0, 1, 0); let rest = null;
  return { stretch: 0, side: 0, joint: 'spine', both: true,
    pose: (p) => { const w = lerp(-46, 44, p), y = mid ? 1.22 : lerp(hi ? 1.66 : 0.94, hi ? 0.94 : 1.66, p), a = lerp(-58, 58, p) * D, bow = mid ? 0 : hi ? p : 1 - p, t = new Torso(V(lerp(-0.05, 0.06, p), 0.865 - 0.03 * Math.abs(p - 0.5), 0), 8 + 8 * bow, 0, w * 0.45), r = 0.50, g = V(t.p.x + r * Math.sin(a), y, 0.02 + r * Math.cos(a)); const dv = g.clone().sub(V(t.p.x, 1.32, 0.02)).normalize(), ax = V(0, 1, 0).addScaledVector(dv, -dv.y).normalize(); axis.copy(ax); const up = lerp(hi ? 0.55 : 0.1, hi ? 0.1 : 0.55, p), q = p - 0.5;
      return { root: { p: t.p, r: [t.r[0], w * 0.45, 0] }, spine: { f: mid ? 2 : hi ? lerp(-4, 12, p) : lerp(12, -4, p), r: w * 0.62 }, neck: { r: -w * 0.25 }, arms: { L: { g: g.clone().addScaledVector(ax, 0.036), a: ax, pole: V(0.7 + 0.3 * q, -0.75 + up * 0.4, -0.5), rad: 0.0155 }, R: { g: g.clone().addScaledVector(ax, -0.046), a: ax, pole: V(-0.7 + 0.3 * q, -0.75 + up * 0.4, -0.5), rad: 0.0155 } }, legs: { L: { p: V(0.27, 0, 0.10), r: [0, 6, 0] }, R: { p: V(-0.27, 0, 0.10), r: [lerp(0, 26, p), -6, 0] } } }; },
    sync: (rig) => { const c = midGrip(rig, V()); holdHandle(h, c, axis, tw.P, e); tw.set(e, rest ?? (rest = tw.P.distanceTo(e))); }, load: (rig) => { const c = midGrip(rig, V()); return { at: c, dir: tw.P.clone().sub(c).normalize() }; } };
}

/** Pallof press: arms push out, trunk refuses to turn. */
export function pallof(k) {
  const P = V(-1.10, 1.22, 0.20), tw = k.tower({ p: [P.x - 0.115, 0, P.z], rot: 90, h: P.y }), h = k.dhandle(), s = stand({ w: 0.19, knee: 18 }), e = V(); let rest = null;
  return { stretch: 0, side: 1, joint: 'spine', both: true,
    pose: (p) => { const g = V(0, 1.24, lerp(0.21, 0.565, p)); return { root: s.t.root, spine: { f: -1 }, neck: { look: 0 }, arms: { L: { g: g.clone().add(V(0.0, 0.03, 0)), a: Y, pole: V(0.8, -1, -0.4), rad: 0.0155, gird: { pro: 8 * p } }, R: { g: g.clone().add(V(0, -0.045, 0)), a: Y, pole: V(-0.8, -1, -0.4), rad: 0.0155, gird: { pro: 8 * p } } }, legs: s.legs }; },
    sync: (rig) => { const c = midGrip(rig, V()); holdHandle(h, c, Y, tw.P, e); tw.set(e, rest ?? (rest = tw.P.distanceTo(e))); }, load: (rig) => { const c = midGrip(rig, V()); return { at: c, dir: tw.P.clone().sub(c).normalize() }; } };
}

/** Seated trunk rotation, on a machine or with a weight. */
export function twist(k, { machine = false } = {}) {
  if (machine) {
    const t0 = sit({ H: 0.52, foot: 0.40, w: 0.17 }), t = t0.t; k.pad(0.34, 0.38, { p: [0, 0.52 - SINK, 0.05], h: 0.07 }); k.tube([[0, 0.05, 0.05], [0, 0.45, 0.05]], { w: 0.10, h: 0.10, bend: 0 }); for (const s of [-1, 1]) k.pad(0.10, 0.18, { p: [s * 0.034, 0.655, 0.40], r: [0, 0, s * -90], h: 0.030 }); k.tube([[0, 0.60, 0.47], [0, 0.05, 0.48]], { w: 0.05, h: 0.06, bend: 0 }); k.tube([[0, 0.04, -0.74], [0, 0.04, 0.5]], { w: 0.09, h: 0.06, bend: 0 }); k.tube([[-0.3, 0.035, 0.62], [0.3, 0.035, 0.62]], { w: 0.07, h: 0.05, bend: 0 }); k.tube([[0, 0.04, 0.48], [0, 0.04, 0.62]], { w: 0.09, h: 0.06, bend: 0 }); for (const s of [-1, 1]) k.foot(s * 0.26, 0.62);
    const st = k.stack({ p: [0, 0, -0.78], n: 14, k: 5, h: 1.6 }), g = k.part(), y = 1.30 - PEL + t.p.y; g.position.set(0, 0, 0); k.pad(0.36, 0.15, { p: [0, y, 0.150], r: [-90, 0, 0], h: 0.05, to: g }); const yw = y - 0.215; for (const s of [-1, 1]) { k.tube([[s * 0.12, y, 0.222], [s * 0.30, y, 0.232], [s * 0.30, y + 0.09, 0.2265]], { r: 0.015, bend: 0.045, to: g }); k.tube([[s * 0.30, y + 0.075, 0.2265], [s * 0.30, y + 0.225, 0.2265]], { r: 0.0125, bend: 0, mat: 'chrome', to: g }); k.grip(0.13, { p: [s * 0.30, y + 0.15, 0.2265], r: [0, 0, 90], rad: 0.0185, to: g }); k.tube([[0, yw, 0.232], [s * 0.27, yw, 0.232], [s * 0.27, yw, -0.24], [0, yw, -0.24]], { r: 0.017, bend: 0.12, to: g }); } k.tube([[0, y, 0.20], [0, y, 0.236], [0, yw, 0.236]], { w: 0.05, h: 0.03, bend: 0.02, to: g }); k.add(cyl(0.06, 0.09, 30), 'dark', { p: [0, yw, -0.275], to: g }); k.tube([[0, yw, -0.72], [0, yw, -0.30]], { w: 0.07, h: 0.07, bend: 0 });
    return { stretch: 0, joint: 'spine', cam: [0.95, 1, 0.92], both: true, side: 0,
      pose: (p) => { const w = lerp(-42, 42, p), c = V(0.30, y + 0.15, 0.2265), a = w * 0.93 * D, R = (v) => V(v.x * Math.cos(a) + v.z * Math.sin(a), v.y, -v.x * Math.sin(a) + v.z * Math.cos(a)); return { root: t.root, spine: { f: 0, r: w }, neck: { r: -w * 0.3 }, arms: { L: { g: R(c), a: Y, pole: R(V(0.8, -1, -0.2)), rad: 0.0185 }, R: { g: R(V(-c.x, c.y, c.z)), a: Y, pole: R(V(-0.8, -1, -0.2)), rad: 0.0185 } }, legs: t0.legs }; },
      sync: (rig, p) => { g.rotation.y = lerp(-42, 42, p) * 0.93 * D; st.lift(p * 0.26); }, load: (rig, p) => { const a = lerp(-42, 42, p) * D; return { at: V(0.30 * Math.cos(a) + 0.2 * Math.sin(a), y, -0.30 * Math.sin(a) + 0.2 * Math.cos(a)), dir: V(Math.sin(a), 0, Math.cos(a)) }; } };
  }
  mat(k); const t = new Torso(V(0, 0.105, -0.16), -36), pl = k.part(), R0 = 0.13; k.plate(R0, 0.034, 0, pl);
  return { stretch: 0, joint: 'spine', both: true, side: 0,
    pose: (p) => { const w = lerp(-40, 40, p), f = 16, pose = { root: { p: t.p, r: [t.r[0], 0, 0] }, spine: { f, r: w }, neck: { r: -w * 0.2, f: 10 } }, T = trunk(k, pose), c = T.at('thorax', 0, 1.235, 0.375), n = T.dir('thorax', 0, 0.12, 1), sd = T.dir('thorax', 1, 0, 0); const arm = (s) => ({ g: c.clone().addScaledVector(sd, s * R0), flat: [n.clone(), sd.clone().multiplyScalar(-s)], plate: 0.034, pole: T.dir('thorax', 0.7 * s, -1, -0.3) });
      return { ...pose, arms: { L: arm(1), R: arm(-1) }, legs: { L: { u: V(0.05, 0.62, 0.80), f: V(0, -0.28, 1), pole: Y, ank: 16 } } }; },
    sync: (rig) => { const q = rig.q[rig.idx.thorax]; place(pl, rig.at('thorax', V(0, 1.235, 0.375)), V(0, 0.12, 1).normalize().applyQuaternion(q), V(0, 1, 0).applyQuaternion(q)); }, load: handLoad };
}

/** Selector crunch machine. */
export function abMachine(k) {
  const t0 = sit({ H: 0.5, pitch: -8, foot: 0.40, w: 0.13 }), t = t0.t, st = k.stack({ p: [0, 0, -0.80], n: 14, k: 6, h: 1.62 }), arm = k.part(), piv = V(0, 1.02, 0.03); arm.position.copy(piv);
  k.pad(0.34, 0.36, { p: [0, 0.5 - SINK, 0.04], h: 0.07 }); k.tube([[0, 0.05, 0.04], [0, 0.43, 0.04]], { w: 0.09, h: 0.09, bend: 0 }); k.pad(0.30, 0.22, { p: t.at(0, 1.08, -0.085).toArray(), r: [82, 0, 0], h: 0.06 }); k.tube([[0, 0.05, -0.30], [0, 0.98, -0.30], [0, t.at(0, 1.08, -0.2).y, -0.22]], { w: 0.07, h: 0.07, bend: 0.05 }); k.tube([[0, 0.04, -0.76], [0, 0.04, 0.56]], { w: 0.09, h: 0.06, bend: 0 }); k.tube([[-0.28, 0.035, 0.12], [0.28, 0.035, 0.12]], { w: 0.07, h: 0.05, bend: 0 }); for (const s of [-1, 1]) k.foot(s * 0.24, 0.12); k.roller(0.34, 0.045, { p: [0, 0.16, 0.50] }); k.tube([[0, 0.05, 0.56], [0, 0.16, 0.50]], { w: 0.05, h: 0.05, bend: 0 });
  const c0 = chest(t, 0), g0 = c0.at(0.20, 1.60, 0.06).sub(piv), pz = c0.at(0, 1.44, -0.115).sub(piv); k.pad(0.34, 0.20, { p: pz.toArray(), r: [82, 0, 0], h: 0.06, to: arm }); for (const s of [-1, 1]) { k.tube([[s * 0.27, 0, 0], [s * 0.27, pz.y, pz.z - 0.09], [s * 0.12, pz.y, pz.z - 0.09]], { r: 0.02, bend: 0.07, to: arm }); k.add(cyl(0.05, 0.05, 28), 'dark', { p: [s * 0.27, 0, 0], r: [0, 0, 90], to: arm }); k.tube([[s * 0.27, pz.y - 0.02, pz.z - 0.09], [s * 0.27, g0.y - 0.075, g0.z - 0.15], [s * 0.20, g0.y - 0.06, g0.z - 0.105], [s * 0.20, g0.y, g0.z]], { r: 0.0145, bend: 0.04, mat: 'chrome', to: arm }); k.grip(0.13, { p: [s * 0.20, g0.y, g0.z], r: [0, -90, 30], rad: 0.0185, to: arm }); k.tube([[s * 0.30, piv.y, piv.z], [s * 0.30, 0.9, -0.28], [0, 0.9, -0.30]], { w: 0.05, h: 0.05, bend: 0.06 }); }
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
    pose: (p) => { const f = lerp(4, 52, p), t2 = new Torso(t.p.clone().add(V(0, 0.012 * p, 0)), -90 + 14 * p), c = chest(t2, f), a = lerp(6, 72, p) * D; return { root: t2.root, spine: { f }, neck: { f: 8 }, arms: { L: { u: c.dir(lerp(0.05, 0.12, p), lerp(0.95, 0.05, p), lerp(0.2, 1, p)), f: c.dir(lerp(0, 0.06, p), lerp(0.95, 0.10, p), lerp(0.2, 1, p)), pole: V(0.3, -1, 0), pron: lerp(90, 40, p), curl: 0.05 } }, legs: { L: { u: V(-0.02, Math.sin(a), Math.cos(a)), f: V(-0.03, Math.sin(a), Math.cos(a)), pole: Y, ank: 30 } } }; },
    load: (rig) => ({ at: rig.joint('knee', 0).setX(0), dir: DOWN }) };
}
/** Mountain climber. */
export function climber(k) {
  mat(k, -0.2); const toe = onToes(0.10, 0.006, -0.905), hy = 0.53, za = toe.ankle.z, ya = toe.ankle.y, L = PEL - ANK, t = new Torso(V(0, hy, za + Math.sqrt(L * L - (hy - ya) ** 2)), 86), s = t.at(0, PEL + SHO, 0);
  return { stretch: 0, joint: 'hip', swap: true,
    pose: (p) => { const leg = (x, q) => (q < 0.02 ? { ...toe.leg, p: V(0.10 * x, 0.006, -0.905) } : { p: V(0.10 * x, 0.006 + 0.075 * Math.sin(Math.PI * clamp(q)), lerp(-0.905, -0.125, q)), r: [lerp(80, 62, q), 0, 0], pole: V(0.12 * x, -0.4, 1) }); return { root: t.root, spine: { f: 8 }, neck: { f: -12 }, arms: { L: { g: V(0.20, 0.006, s.z + 0.01), flat: [V(0.05, 0, 1), DOWN], rad: 0, pole: V(0.75, 0.25, -1), spread: 4, gird: { pro: 8 } } }, legs: { L: leg(1, p), R: leg(-1, 1 - p) } }; },
    load: (rig, p) => ({ at: rig.joint('knee', p > 0.5 ? 0 : 1), dir: DOWN }) };
}

/** Loaded walk, with the weights at the sides or overhead (`over`). */
export function carry(k, { one = false, over = false } = {}) {
  const size = over ? [0.07, 0.08] : [0.085, 0.13], b = [k.dumbbell(...size), one ? null : k.dumbbell(...size)];
  return { stretch: 0, walk: true, joint: 'grip', side: one ? 0 : undefined,
    pose: (p) => { const s = lerp(-1, 1, p), leg = (x, q) => { const z = 0.107 + q * 0.27, lift = 0; return { p: V(0.10 * x, lift, z), r: [q < 0 ? -q * 40 : -8 * q, 0, 0], toe: q < 0 ? -q * 30 : 0 }; }; return { root: { p: V(0, 0.885, 0.02), r: [2, s * 5, 0] }, spine: { f: -2, r: -s * 7 }, neck: { look: 0 }, arms: { L: over ? { u: V(0.09, 1, 0.03), f: V(0.0, 1, -0.02), pole: V(0.6, 0, -1), a: V(-0.5, 0, -0.87), gird: { el: 12, up: 6 } } : { u: V(0.20, -1, -0.04 - s * 0.03), f: V(0.12, -1, 0.10), pole: V(0, 0, -1), a: Z, gird: { el: 2 } }, ...(one ? { R: { u: V(-0.2, -1, 0.05 * s), f: V(-0.12, -1, 0.25), pole: V(0, 0, -1), pron: 60, curl: 0.3, thumb: 0.15 } } : {}) }, legs: { L: leg(1, s), R: leg(-1, -s) } }; },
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
    pose: (p) => { const t = new Torso(V(0, H + 0.595 - SHO + 0.0, -0.06), lerp(-1, -4, p)), a = lerp(67, 90, p) * D, b = lerp(4, 3, p) * D; return { root: t.root, spine: { f: 10 }, neck: { look: 2 }, arms: { L: { g: V(w, H, 0), a: Z, pole: V(0.3, 0.2, -1), rad: 0.0205, gird: { el: -8, pro: 5 } } }, legs: { L: { u: V(0.02, -Math.cos(a), Math.sin(a)), f: V(0, -Math.cos(a - b), Math.sin(a - b)), pole: Z, ank: 26 } } }; },
    load: (rig) => ({ at: rig.joint('knee', 0).setX(0), dir: DOWN }) };
}
/** Dumbbell or cable side bend. */
export function sideBend(k, { cable = false } = {}) {
  const b = cable ? k.dhandle() : k.dumbbell(0.075, 0.09), s = stand({ w: 0.17, knee: 6 }), tw = cable ? k.tower({ p: [0.93, 0, 0], rot: -90, h: 0.22 }) : null, e = V(); let rest = null;
  return { stretch: 0, side: 1, joint: 'spine', both: true, free: !cable,
    pose: (p) => { const l = lerp(27, -10, p), pose = { root: s.t.root, spine: { l }, neck: { l: -l * 0.3 } }, S = trunk(k, pose).at('thorax', 0.17, PEL + SHO, 0); return { ...pose, arms: { L: hang(S, Math.max(S.x + 0.045, 0.325), 0.01), R: 'hip' }, legs: s.legs }; },
    sync: (rig) => { const g = grips(rig, 0.0155)[0]; if (!cable) { place(b, g.g, g.a, Y); return; } holdHandle(b, g.g, g.a, tw.P, e); tw.set(e, rest ?? (rest = tw.P.distanceTo(e))); }, load: (rig) => { const c = grips(rig)[0].g.clone(); return { at: c, dir: cable ? tw.P.clone().sub(c).normalize() : DOWN }; } };
}
/** Neck flexion or extension on a bench with a plate. */
export function neck(k, { dir = 'flex' } = {}) {
  const fl = dir === 'flex', t = fl ? new Torso(V(0, 0.43 + BACK, 0.42), -90) : new Torso(V(0, 0.43 + 0.13, -0.42), 90), pl = k.part(), R0 = 0.11; k.plate(R0, 0.03, 0, pl); const lo = 0.80, hi = 1.47; k.pad(0.28, hi - lo, { p: t.at(0, (lo + hi) / 2, fl ? -BACK - SINK : 0.135).toArray(), h: 0.065 }); const za = t.at(0, 0.92, 0).z, zb = t.at(0, 1.38, 0).z; for (const z of [za, zb]) { k.tube([[0, 0.05, z], [0, 0.36, z]], { w: 0.07, h: 0.07, bend: 0 }); k.tube([[-0.18, 0.035, z], [0.18, 0.035, z]], { w: 0.07, h: 0.05, bend: 0 }); for (const s of [-1, 1]) k.foot(s * 0.15, z); } k.tube([[0, 0.05, za], [0, 0.05, zb]], { w: 0.07, h: 0.05, bend: 0 });
  const nf = (p) => (fl ? lerp(-30, 40, p) : lerp(36, -34, p)), C = fl ? [0, 1.715, 0.131] : [0, 1.715, -0.121], N = fl ? [0, 0.25, 0.97] : [0, 0.06, -1];
  return { stretch: 0, joint: 'neck',
    pose: (p) => { const pose = { root: t.root, neck: { f: nf(p) } }, T = trunk(k, pose), n = T.dir('head', ...N); return { ...pose, arms: { L: { g: T.at('head', ...C).addScaledVector(n, 0.016).add(V(0.082, 0, 0)), flat: [T.dir('head', -1, fl ? 0.30 : 0.42, 0), n.clone().negate()], rad: 0, curl: 0.04, pole: fl ? V(1, -0.35, 0.45) : V(1, -0.2, -0.6) } }, legs: { L: fl ? { p: V(0.22, 0, 0.42 + 0.42), r: [0, 6, 0], pole: V(0.3, 0.4, 1) } : { u: V(0.05, -0.32, -1), f: V(0.02, -0.55, -1), pole: DOWN, ank: 30 } } }; },
    sync: (rig) => { const q = rig.q[rig.idx.head]; place(pl, rig.at('head', V(...C)), V(...N).normalize().applyQuaternion(q), X); }, load: (rig) => ({ at: rig.at('head', V(...C)), dir: DOWN }) };
}

/** Side-lying hip abduction, or the clamshell. */
export function sideLying(k, { clam = false } = {}) {
  k.add(rbox(1.95, 0.014, 0.68, 0.005, 1), 'mat', { p: [-0.1, 0, 0.04] }); const b = sideRest(k), R = clam ? legTo(k, b, 1, V(0.60, 0.092, 0.005), Z, { ank: 14, yaw: -24 }) : b.lower;
  return { stretch: 0, side: 0, joint: 'hip',
    pose: (p) => { const a = lerp(-3, 40, p) * D, c = lerp(4, 46, p) * D, L = clam ? legTo(k, b, 0, V(0.60, 0.172, 0.005), V(0, Math.sin(c), Math.cos(c)), { ank: 14, yaw: -10 }) : { u: V(Math.cos(a), Math.sin(a), -0.08), f: V(Math.cos(a), Math.sin(a), -0.12), pole: Z, ank: 6 }; return { root: b.root, neck: b.neck, arms: { R: b.under, L: { g: V(-0.40, 0.007, 0.36), flat: [V(-0.42, 0, 1).normalize(), DOWN], rad: 0, pole: V(0.75, 1, -0.1), spread: 4 } }, legs: { L, R } }; },
    load: (rig) => ({ at: rig.joint('knee', 0).lerp(rig.joint('ankle', 0), clam ? 0 : 0.3), dir: DOWN }) };
}
/** Bridge with the heels sliding in. */
export function slider(k) {
  const sl = {}; mat(k, -0.3, 1.3); for (const s of [-1, 1]) k.add(cyl(0.085, 0.012, 32), 'dark', { p: [0, 0, 0], to: (sl[s] = k.part()) });
  const lie = bridge(k, (p) => ({ a: lerp(-101, -113, p), f: lerp(4, 9, p), z: -0.42 })), zs = lie(0).root.p.z;
  return { stretch: 0, joint: 'knee',
    pose: (p) => { const b = lie(p), hz = lerp(zs + 0.79, b.root.p.z + 0.40, p); return { ...b, arms: { L: { g: V(0.27, 0.007, 0.125), flat: [Z, DOWN], rad: 0, pole: V(1, 0.35, -0.2), spread: 4 } }, legs: { L: { p: V(0.13, 0.055, hz + 0.155), r: [-20, 0, 0], pole: V(0.05, 1, 0.2) } } }; },
    sync: (rig) => { for (const s of [-1, 1]) { const a = rig.joint('ankle', s > 0 ? 0 : 1); sl[s].position.set(a.x, 0.006, a.z - 0.03); } }, load: (rig) => ({ at: rig.joint('ankle', 0).setX(0), dir: Z.clone() }) };
}
/** Reverse Nordic: lean back from the knees with the hips open. */
export function reverseNordic(k) {
  k.pad(0.5, 0.9, { p: [0, 0.055, -0.22], h: 0.05, back: false }); const ky = 0.118;
  return { stretch: 1, joint: 'knee',
    pose: (p) => { const a = lerp(2, 62, p), h = V(0, ky + T1 * Math.cos(a * D), 0.10 - T1 * Math.sin(a * D)), t = new Torso(h, -a - lerp(0, -4, p)); return { root: t.root, spine: { f: 2 }, neck: { f: lerp(0, 22, p) }, arms: { L: 'chest', R: 'chest2' }, legs: { L: { u: V(0.03, -Math.cos(a * D), Math.sin(a * D)), f: V(0, 0.0, -1), pole: Z, ank: 66 } } }; },
    load: (rig) => ({ at: rig.joint('lumbar').lerp(rig.joint('thoracic'), 0.35), dir: DOWN }) };
}

/** Bench dip: heels far in front, hands on the edge of the bench. */
export function benchDip(k) {
  const H = 0.46, r = [-24, 0, 0]; k.pad(1.0, 0.32, { p: [0, H, -0.24], h: 0.07 }); for (const s of [-1, 1]) for (const z of [-0.36, -0.12]) k.tube([[s * 0.36, 0.02, z], [s * 0.36, H - 0.08, z]], { w: 0.06, h: 0.06, bend: 0 }); k.tube([[-0.36, 0.2, -0.24], [0.36, 0.2, -0.24]], { w: 0.05, h: 0.05, bend: 0 });
  const foot = ballFromHeel(V(0.12, 0.003, 0.795), r);
  return { stretch: 1,
    pose: (p) => { const t = new Torso(V(0, lerp(H + 0.555 - SHO, 0.245, p), lerp(0.045, 0.080, p)), lerp(2, 5, p)); return { root: t.root, spine: { f: 2 }, neck: { look: 4 }, arms: { L: { g: V(0.205, H - 0.001, -0.118), flat: [V(0.2, -0.42, 1).normalize(), V(0, -1, -0.42).normalize()], rad: 0, curl: 0.22, pole: V(0.25, 0.4, -1), gird: { el: lerp(-6, 9, p) } } }, legs: { L: { p: foot, r, pole: V(0.05, 1, 0.1) } } }; },
    load: (rig) => { const c = midGrip(rig); return { at: c, dir: Y, ground: true }; } };
}
/** Handstand push-up against a wall. */
export function handstand(k) {
  k.add(rbox(1.3, 2.2, 0.05, 0.01, 1), 'dark', { p: [0, 1.1, 0.245] }); k.add(rbox(0.9, 0.014, 0.8, 0.005, 1), 'mat', { p: [0, 0, -0.19] }); k.pad(0.3, 0.26, { p: [0, 0.055, 0.075], h: 0.05, back: false });
  return { stretch: 1,
    pose: (p) => { const y = lerp(0.605, 0.388, p), t = new Torso(V(0, y + SHO, lerp(0.0, 0.085, p)), 180), ll = lerp(0.135, 0.035, p); return { root: { p: t.p, r: [180, 0, 0] }, spine: { f: -4 }, neck: { f: -6 }, arms: { L: { g: V(0.27, 0.006, -0.03), flat: [V(0.12, 0, 1).normalize(), DOWN], rad: 0, curl: -0.1, thumb: 0.1, pole: V(0.75, 0.3, -0.6), gird: { el: lerp(10, 2, p) } } }, legs: { L: { u: V(0.03, 1, ll), f: V(0, 1, ll + 0.02), pole: V(0, 0, -1), ank: 24 } } }; },
    load: (rig) => { const c = midGrip(rig); c.y = 0; return { at: c, dir: Y, ground: true }; } };
}
/** One-arm landmine press. */
export function landmine(k) {
  const piv = V(0.12, 0.06, 1.55), arm = k.part(), L = 1.86, R = L - 0.045; landBar(k, arm, L, [0.14]); landBase(k, piv); arm.position.copy(piv);
  const at = (p) => { const a = lerp(48, 65, p) * D, y = lerp(-3.5, 1, p) * D; return V(R * Math.cos(a) * Math.sin(-y), R * Math.sin(a), -R * Math.cos(a)).add(piv); };
  return { stretch: 0, side: 0, free: true,
    pose: (p) => { const h = at(p), t = new Torso(V(0, 0.878, lerp(0, 0.05, p)), lerp(4, 12, p)); return { root: t.root, spine: { f: -2, r: lerp(6, -8, p) }, neck: { look: 4 }, arms: { L: { g: h, a: h.clone().sub(piv).normalize(), pole: V(0.6, -1, -0.2), rad: 0.0245, gird: { pro: lerp(-6, 14, p), up: lerp(0, 6, p) } }, R: 'hip' }, legs: { L: { p: V(0.13, 0, -0.18), r: [20, 0, 0] }, R: { p: V(-0.13, 0, 0.32), r: [0, 0, 0] } } }; },
    sync: (rig) => { const c = grips(rig, 0.0245)[0].g; arm.quaternion.setFromUnitVectors(V(0, 0, -1), c.clone().sub(piv).normalize()); }, load: (rig) => ({ at: grips(rig, 0.0245)[0].g.clone(), dir: DOWN }) };
}
/** Push-up plus: only the shoulder blades move. */
export function pushupPlus(k) {
  mat(k, -0.2); const toe = onToes(0.10, 0.006, -0.905), za = toe.ankle.z, ya = toe.ankle.y, L = PEL - ANK, plank0 = (hs) => { const sg = Math.asin((hs - ya) / (L + SHO)) / D; return new Torso(V(0, ya + L * Math.sin(sg * D), za + L * Math.cos(sg * D)), 90 - sg); }, zh = plank0(0.555).at(0, PEL + SHO, 0).z;
  return { stretch: 0, joint: 'scap',
    pose: (p) => { const t = plank0(lerp(0.530, 0.578, p)); return { root: t.root, spine: { f: lerp(-2, 6, p) }, neck: { f: -14 }, arms: { L: { g: V(0.24, 0.006, zh), flat: [V(0.08, 0, 1).normalize(), DOWN], rad: 0, pole: V(0.75, 0.25, -1), spread: 5, gird: { pro: lerp(-15, 19, p), up: lerp(0, 5, p) } } }, legs: { L: toe.leg } }; },
    load: (rig) => { const c = midGrip(rig); c.y = 0; return { at: c, dir: Y, ground: true }; } };
}
/** Bird dog and donkey kick on hands and knees. `side`: the bent leg opens sideways (fire hydrant). */
export function birdDog(k, { kick = false, side = false } = {}) {
  mat(k); const h = 0.062 + T1, t = new Torso(V(0, h + 0.012, -0.24), 88), s = t.at(0, PEL + SHO, 0), hand = { g: V(0.17, 0.006, s.z), flat: [V(0.05, 0, 1), DOWN], rad: 0, pole: V(0.4, 0.2, -1), spread: 4 }, knee = { u: V(-0.02, -1, 0), f: V(0, 0.02, -1), pole: Z, ank: 66 };
  return { stretch: 0, joint: 'hip', side: 0, both: !kick && !side,
    pose: (p) => { const base0 = { root: t.root, spine: { f: -2 }, neck: { f: -8 } };
      if (kick) { const c = lerp(0, 93, p) * D; return { ...base0, arms: { L: hand }, legs: { R: knee, L: { u: V(0.02, -Math.cos(c), -Math.sin(c)), f: V(0, Math.sin(c), -Math.cos(c)), pole: V(0, -Math.sin(c), Math.cos(c)), ank: lerp(66, 4, smooth(0, 0.35, p)) } } }; }
      if (side) { const c = lerp(0, 72, p) * D; return { ...base0, arms: { L: hand }, legs: { R: knee, L: { u: V(Math.sin(c), -Math.cos(c), 0.05 * p), f: V(0.05 * p, 0.02, -1), pole: V(Math.sin(c) * 0.5, -Math.cos(c) * 0.2, 1), ank: lerp(66, 20, smooth(0, 0.3, p)) } } }; }
      const a = lerp(0, 91, p) * D, q = smooth(0, 0.8, p), len = lerp(0.524, 0.598, q), ankle = V(0.10, lerp(0.071, h + 0.035, q), lerp(-0.664, -1.098, smooth(0, 0.9, p)));
      return { ...base0, arms: { L: hand, R: { g: V(-0.17, s.y - len * Math.cos(a), s.z + len * Math.sin(a)), flat: [Z, DOWN], rad: 0, pole: V(-0.5, 0, -1) } }, legs: { R: knee, L: legTo(k, base0, 0, ankle, V(0, -1, 0.7), { ank: lerp(66, 14, smooth(0.3, 0.9, p)) }) } }; },
    load: (rig) => ({ at: rig.joint('knee', 0), dir: DOWN }) };
}
export function superman(k) {
  mat(k); const t = new Torso(V(0, 0.145, -0.05), 90); return { stretch: 0, joint: 'spine',
    pose: (p) => { const e = lerp(0, -20, p), a = lerp(1, 13, p) * D, c = chest(t, e); return { root: t.root, spine: { f: e }, neck: { f: lerp(-4, -8, p) }, arms: { L: { u: c.dir(0.35, 1, lerp(-0.02, -0.14, p)), f: c.dir(0.22, 1, lerp(0.0, -0.12, p)), pole: V(1, 0, 0), pron: 100, curl: 0 } }, legs: { L: { u: V(0.05, Math.sin(a), -Math.cos(a)), f: V(0.03, Math.sin(a), -Math.cos(a)), pole: DOWN, ank: 40 } } }; },
    load: (rig) => ({ at: rig.joint('neck'), dir: DOWN }) };
}

/** Lying leg raise: long legs, back flat on the floor, the pelvis tips up at the end. `flutter`: small alternating kicks. */
export function lyingRaise(k, { flutter = false } = {}) {
  mat(k); const tc = new Torso(V(0, BACK + 0.008, 0.10), -90), hand = { g: V(0.225, 0.016, 0.06), flat: [V(-0.12, 0, 1).normalize(), DOWN], rad: 0, pole: V(1, 0.25, -0.1), curl: 0, thumb: 0.1, spread: 4 };
  if (flutter) return { stretch: 0, joint: 'hip', swap: true,
    pose: (p) => { const s = lerp(-1, 1, p), leg = (q) => { const a = (19 + 11 * q) * D, b = 4 * D; return { u: V(0.015, Math.sin(a), Math.cos(a)), f: V(0, Math.sin(a - b), Math.cos(a - b)), pole: Y, ank: 32 }; }, L = leg(-s), R = leg(s); R.u.x *= -1; return { root: tc.root, spine: { f: 8 }, neck: { f: 16 }, arms: { L: hand }, legs: { L, R } }; },
    load: (rig, p) => ({ at: rig.joint('knee', p > 0.5 ? 1 : 0).lerp(rig.joint('ankle', p > 0.5 ? 1 : 0), 0.12), dir: DOWN }) };
  return { stretch: 0, joint: 'hip',
    pose: (p) => { const q = smooth(0.7, 1, p), f = lerp(0, 16, q), t = curlUp(tc, f), a = lerp(7, 90, p) * D, b = lerp(3, 9, p) * D; return { root: t.root, spine: { f }, neck: { f: 4 }, arms: { L: hand }, legs: { L: { u: V(0.01, Math.sin(a), Math.cos(a)), f: V(0, Math.sin(a - b), Math.cos(a - b)), pole: V(0, Math.cos(a), -Math.sin(a)), ank: 24 } } }; },
    load: (rig) => ({ at: rig.joint('knee', 0).lerp(rig.joint('ankle', 0), 0.12).setX(0), dir: DOWN }) };
}
