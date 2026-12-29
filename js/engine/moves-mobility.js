/**
 * Mobility 3D movement patterns — slow, calm, biomechanically grounded active
 * ROM & end-range control drills across all major joint complexes:
 *   1. mobHip9090     ('switch' | 'lift' | 'pigeon' | 'hipCars' | 'shinBox' | 'airplane' | 'bandHip' | 'figure4Bench')
 *   2. mobThoracic    ('openBook' | 'threadNeedle' | 'catCamel' | 'scorpion' | 'wallWindmill' | 'benchExt' | 'prayerBench')
 *   3. mobShoulderCar ('cars' | 'scapCars' | 'wallSlide' | 'sleeper' | 'pecWall' | 'latBench' | 'reverseFlyOpen'
 *                      | 'dowelPass' | 'swimmer' | 'armBar' | 'butcherBlock' | 'wallAngel' | 'bandDistract'
 *                      | 'dbPullover' | 'erPails' | 'streamlineWall' | 'swimRecovery')
 *   4. mobSquatPry    ('pry' | 'cossack' | 'deepReach' | 'kneelAdductor' | 'gobletPry')
 *   5. mobHingeMob    ('jefferson' | 'pancake' | 'goodMorning' | 'activeLegLower' | 'elephantWalk' | 'pikeLiftoff' | 'hamPails' | 'bandHamFloss')
 *   6. mobAnkleMob    ('pailsRails' | 'soleusWall' | 'gastrocDrive' | 'shinKneel' | 'ankleCars' | 'slantGastroc' | 'bandGlide' | 'toeRock' | 'downDogPedal')
 *   7. mobHipFlexor   ('couch' | 'wgs' | 'frogRock' | 'quadReach' | 'quadPull' | 'psoasReach')
 *   8. mobArmMob      ('bicepsOpen' | 'tricepsOverhead' | 'wristFlex' | 'wristExt' | 'wristCars' | 'dowelForearm' | 'wallBiceps' | 'revTable')
 *   9. mobNeckCar     ('cars' | 'chinGlide' | 'levator' | 'trapAnchor')
 *  10. mobCoreMob     ('crabReach' | 'cobraPress' | 'sideBendReach' | 'ironCross')
 *
 * World conventions: metres, Y up, figure faces +Z, left side is +X.
 * All continuous/oneWay loops strictly satisfy pose(0) === pose(1).
 */
import { Quaternion } from 'three';
import {
  V, D, X, Y, Z, DOWN, Torso, lerp, mix, rot, clamp, smooth, solve1,
  stand, sit, hipFrom, holdBar, handLoad, midGrip, grips, place, trunk,
  limb, legTo, onToes, clearLegs, PEL, SHO, BACK, SEAT, T1, T2, ANK,
} from './moves.js';
import { euler } from './rig.js';
import { ballFromHeel, ankleFromBall, rollFoot, rolledAnkle } from './moves-legs.js';
import { rbox, cyl, Flex } from './kit.js';
import { SINK } from './gym.js';

const LEG = T1 + T2;
const MAT_T = 0.014; // floor mat thickness; rests on y = 0 so top surface is y = 0.014
const BALL_L = V(0.1177, 0, 0.1071);
const ANK_L = V(0.0762, 0.0693, 0.0043);

/** Grounded studio floor mat: bottom at y = 0.000, top surface at y = 0.014. */
const mat = (k, z = 0, len = 1.95, w = 0.82) =>
  k.add(rbox(w, MAT_T, len, 0.005, 1), 'mat', { p: [0, MAT_T / 2, z] });

/** Grounded studio floor mat placed at custom (x, z). */
const matAt = (k, x, z, len = 1.65, w = 0.82) =>
  k.add(rbox(w, MAT_T, len, 0.005, 1), 'mat', { p: [x, MAT_T / 2, z] });

/** Grounded vertical balance / band-anchor post (circular weighted base on y = 0). */
const post = (k, x, z, h = 1.48) => {
  k.tube([[x, 0.02, z], [x, h, z]], { r: 0.02, bend: 0 });
  k.add(cyl(0.16, 0.022, 36), 'dark', { p: [x, 0.011, z] });
};

/** Exact ball position matching rig.js euler(r) so the ankle joint stays fixed at `a` (requires toe: 0). */
const ballFromAnkleE = (a, r) => a.clone().add(BALL_L.clone().sub(ANK_L).applyQuaternion(euler(r)));

/** Smooth C1-continuous periodic Catmull-Rom interpolation across scalar/tuple keyframes on p in [0, 1). */
function cyclicCatmull(keys, p) {
  const n = keys.length;
  const u = wrap01(p) * n;
  const i = Math.floor(u) % n;
  const t = u - Math.floor(u);
  const t2 = t * t, t3 = t2 * t;
  const k0 = keys[(i - 1 + n) % n], k1 = keys[i], k2 = keys[(i + 1) % n], k3 = keys[(i + 2) % n];
  return k1.map((_, j) =>
    0.5 * (
      2 * k1[j]
      + (-k0[j] + k2[j]) * t
      + (2 * k0[j] - 5 * k1[j] + 4 * k2[j] - k3[j]) * t2
      + (-k0[j] + 3 * k1[j] - 3 * k2[j] + k3[j]) * t3
    ));
}

/** Grounded architectural studio wall panel (bottom at y = 0). */
const wall = (k, x, z, { w = 1.25, h = 2.12, d = 0.06, rotY = 0 } = {}) => {
  k.add(rbox(w, h, d, 0.01, 2), 'dark', { p: [x, h / 2, z], r: [0, rotY, 0] });
  k.add(rbox(w + 0.01, 0.06, d + 0.01, 0.005, 1), 'rubber', { p: [x, 0.03, z], r: [0, rotY, 0] });
};

/** Grounded padded mobility bench / box (bottom feet at y = 0, top surface at y = H). */
function mobBench(k, { x = 0, z = 0, H = 0.44, w = 0.64, d = 0.40 } = {}) {
  const padH = 0.065;
  k.pad(w, d, { p: [x, H, z], h: padH });
  const legX = w * 0.40, legZ = d * 0.34;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      k.tube([[x + sx * legX, 0.022, z + sz * legZ], [x + sx * legX, H - padH - 0.01, z + sz * legZ]], { w: 0.05, h: 0.05, bend: 0 });
      k.foot(x + sx * legX, z + sz * legZ);
    }
    k.tube([[x + sx * legX, 0.14, z - legZ], [x + sx * legX, 0.14, z + legZ]], { w: 0.04, h: 0.04, bend: 0 });
  }
  k.tube([[x - legX, 0.14, z], [x + legX, 0.14, z]], { w: 0.04, h: 0.04, bend: 0 });
}

/** Light wooden mobility dowel with rubber end-caps along X. */
function dowel(k, len = 1.32, r = 0.0145) {
  const g = k.part();
  k.add(cyl(r, len, 20), 'wood', { r: [0, 0, 90], to: g });
  for (const s of [-1, 1]) k.add(cyl(r + 0.0025, 0.03, 18), 'rubber', { p: [s * (len / 2 - 0.01), 0, 0], r: [0, 0, 90], to: g });
  return g;
}

/** Periodic phase wrapped so p = 1 maps identically to p = 0 (exact pose(0) === pose(1)). */
const wrap01 = (p) => (p >= 1 || p <= 0 ? 0 : p);
/** C2-continuous smootherstep. */
const quint = (t) => { const u = clamp(t); return u * u * u * (u * (6 * u - 15) + 10); };
const seg = (a, b, p) => quint((p - a) / (b - a));
/** Smooth plateau pulse: ramp up [a,b], hold 1 [b,c], ramp down [c,d]. */
const pulse = (a, b, c, d, p) => (p <= a || p >= d ? 0 : p < b ? seg(a, b, p) : p <= c ? 1 : 1 - seg(c, d, p));

const KNEEL = { u: V(-0.02, -1, 0), f: V(0, 0.02, -1), pole: Z, ank: 66 };

/** Safe normalized vector blend (never returns zero-length). */
function mixDir(a, b, t, fallback = Y) {
  const v = a.clone().lerp(b, clamp(t));
  return v.lengthSq() > 1e-6 ? v.normalize() : fallback.clone();
}

// =============================================================================
// 1. HIP 90/90 MOBILITY ('switch' | 'lift' | 'pigeon')
// =============================================================================

export function mobHip9090(k, { kind = 'switch' } = {}) {
  // ---- 1A. Seated 90/90 Windshield Switches (continuous smooth loop) ----
  if (kind === 'switch') {
    mat(k, 0.08, 1.55, 1.55);
    // Reference directions for Left leg at ER (+1), center V-sit (0), and IR (-1); gentle positive Y keeps feet clear of mat
    const uER = V(0.18, 0.02, 0.98).normalize();
    const fER = V(-0.96, 0.04, 0.24).normalize();
    const uMid = V(0.42, 0.72, 0.56).normalize();
    const fMid = V(0.24, -0.62, 0.74).normalize();
    const uIR = V(0.95, 0.02, 0.16).normalize();
    const fIR = V(0.18, 0.04, -0.96).normalize();

    const legAt = (s, isRight) => {
      // s = +1 -> this leg is ER front; s = 0 -> center V-sit; s = -1 -> IR trail
      const sx = isRight ? -1 : 1;
      const u = s >= 0 ? mixDir(uMid, uER, s) : mixDir(uMid, uIR, -s);
      const f = s >= 0 ? mixDir(fMid, fER, s) : mixDir(fMid, fIR, -s);
      if (isRight) { u.x = -u.x; f.x = -f.x; }
      return { u, f, pole: V(sx * 0.35, 1, 0.2), ank: lerp(-22, -10, Math.abs(s)) };
    };

    const swVal = (p) => Math.cos(wrap01(p) * Math.PI * 2);

    return {
      stretch: 0, mobility: true, oneWay: true, continuous: true, linear: true, dur: 5.8, joint: 'hip',
      pose: (p) => {
        const s = swVal(p); // +1 = Left-lead 90/90, 0 = center V-sit, -1 = Right-lead 90/90
        const mid = 1 - Math.abs(s);
        const pel = V(0, 0.138 + 0.014 * mid, -0.10);
        const t = new Torso(pel, lerp(-4, -12, mid), 0, s * 22);
        const pose = { root: t.root, spine: { f: lerp(4, 2, mid), r: s * 10 }, neck: { f: 4, r: -s * 8 } };
        const T = trunk(k, pose);
        // Active no-hands chest-height counterbalance arms
        const arm = (sx) => ({
          u: T.dir('thorax', sx * 0.32, -0.52, 0.78),
          f: T.dir('thorax', -sx * 0.38, 0.12, 0.92),
          pole: T.dir('thorax', sx * 0.75, -0.6, -0.25),
          pron: 85, curl: 0.18, thumb: 0.15,
        });
        return {
          ...pose,
          arms: { L: arm(1), R: arm(-1) },
          legs: { L: legAt(s, false), R: legAt(-s, true) },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
      sideOf: (p) => {
        const s = swVal(p);
        return [0.65 + 0.35 * Math.max(0, s), 0.65 + 0.35 * Math.max(0, -s)];
      },
    };
  }

  // ---- 1B. 90/90 Active Trail-Leg Lift (PAILs/RAILs hip internal rotation) ----
  if (kind === 'lift') {
    mat(k, 0.06, 1.55, 1.55);
    const uFrontR = V(-0.18, -0.02, 0.98).normalize();
    const fFrontR = V(0.96, -0.04, 0.24).normalize();
    return {
      stretch: 0, mobility: true, side: 0, joint: 'hip',
      pose: (p) => {
        const lift = p;
        const pel = V(0, 0.116, -0.10);
        const t = new Torso(pel, lerp(26, 30, lift), -lerp(13, 17, lift), -22);
        const basePose = { root: t.root, spine: { f: 8, l: -lerp(5, 8, lift), r: -8 }, neck: { f: 4, r: 10 } };
        const T = trunk(k, basePose);
        const shL = T.at('thorax', 0.17, PEL + SHO, 0);
        const shR = T.at('thorax', -0.17, PEL + SHO, 0);
        // Left trail leg: knee anchored on mat while foot/shin actively lifts into peak hip IR
        const uTrailL = V(0.95, lerp(-0.03, 0.02, lift), 0.16).normalize();
        const fTrailL = V(0.16, lerp(-0.04, 0.48, lift), lerp(-0.98, -0.86, lift)).normalize();
        return {
          ...basePose,
          arms: {
            R: { g: V(shR.x - 0.10, MAT_T, shR.z + 0.06), flat: [V(-0.55, 0, 0.84).normalize(), DOWN], rad: 0, spread: 4, pole: V(-0.5, 0.3, -1) },
            L: { g: V(shL.x - 0.02, MAT_T, shL.z + 0.08), flat: [V(-0.15, 0, 0.98).normalize(), DOWN], rad: 0, spread: 4, pole: V(0.5, 0.3, -1) },
          },
          legs: {
            L: { u: uTrailL, f: fTrailL, pole: V(0.2, 1, 0), ank: -10 },
            R: { u: uFrontR, f: fFrontR, pole: V(-0.2, 1, 0), ank: 6 },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('ankle', 0), dir: DOWN }),
    };
  }

  // ---- 1D. Standing 360° Single-Leg Hip CARs (continuous smooth loop) ----
  if (kind === 'hipCars') {
    const px = -0.36, pz = 0.08;
    post(k, px, pz, 1.46);
    // [flexDeg, abdDeg, irDeg, kneeBendDeg] around a true 360° capsular trace
    const KEYS = [
      [20, 6, 0, 88],     // 0: neutral hover start
      [68, -4, -14, 92],  // 1: rising flexion + slight ER
      [94, 12, -16, 94],  // 2: peak hip flexion
      [66, 52, -14, 92],  // 3: wide abduction opening
      [30, 60, 10, 90],   // 4: lateral apex -> initiating axial IR
      [-2, 42, 34, 90],   // 5: axial IR sweep behind hip
      [-20, 18, 22, 88],  // 6: peak hip extension
      [-4, 8, 6, 86],     // 7: return sweep beside stance leg
    ];
    return {
      stretch: 0, mobility: true, oneWay: true, continuous: true, linear: true, dur: 5.6, side: 0, joint: 'hip',
      pose: (p) => {
        const [flex, abd, ir, knee] = cyclicCatmull(KEYS, p);
        const qHip = new Quaternion().setFromAxisAngle(Z, abd * D)
          .multiply(new Quaternion().setFromAxisAngle(X, -flex * D));
        const u = V(0, -1, 0).applyQuaternion(qHip).normalize();
        const h0 = V(1, 0, 0).applyQuaternion(qHip).normalize();
        const h = rot(h0, u, ir).normalize();
        const f = rot(u, h, knee).normalize();
        const pole = rot(u, h, -90).normalize();
        // Subtle athletic weight shift onto planted right leg; torso locked tall
        const t = new Torso(V(-0.045, PEL - 0.012, 0), 1, -2.5, 0);
        return {
          root: t.root,
          spine: { f: -2, l: 1.5 },
          neck: { look: 0 },
          arms: {
            // Irradiated left fist braced out-down to lock pelvis/ribcage
            L: { u: V(0.36, -0.91, 0.14).normalize(), f: V(0.38, -0.88, 0.24).normalize(), pole: V(0.4, 0, -1), pron: 90, curl: 0.94 },
            // Right hand firmly gripping vertical balance post
            R: { g: V(px, 1.12, pz), a: Y, pole: V(-0.6, -0.5, -1), rad: 0.02 },
          },
          legs: {
            L: { u, f, pole, ank: -6 },
            R: { p: V(-0.115, 0, 0.107), r: [0, 3, 0] },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('knee', 0), dir: DOWN }),
    };
  }

  // ---- 1E. 90/90 Shin-Box to Tall Hip Extension ----
  if (kind === 'shinBox') {
    mat(k, 0.04, 1.65, 1.65);
    // Both knees stay 100% pinned to the mat while the pelvis pivots upward on the exact spherical hinge
    const yawDeg = 24;
    const eX = V(Math.cos(yawDeg * D), 0, -Math.sin(yawDeg * D)); // right-knee -> left-knee axis
    const eFwd = V(Math.sin(yawDeg * D), 0, Math.cos(yawDeg * D)); // facing direction perpendicular to knees
    const dK = 0.285; // half knee-to-knee span
    const midK = V(-0.02, 0.072, 0.14);
    const KL = midK.clone().addScaledVector(eX, dK);
    const KR = midK.clone().addScaledVector(eX, -dK);
    const Rarc = Math.sqrt(T1 * T1 - (dK - 0.0913) ** 2);
    // Shins rest cleanly on the mat throughout the lift (slight upward tilt keeps toes clear above mat)
    const fL = V(-0.88, 0.04, 0.47).normalize();
    const fR = V(0.38, 0.04, -0.92).normalize();

    return {
      stretch: 0, mobility: true, joint: 'hip',
      pose: (p) => {
        const th = lerp(82, -8, p) * D; // 82° seated behind knees -> -8° tall glute hip extension
        const pel = midK.clone()
          .addScaledVector(eFwd, -Rarc * Math.sin(th))
          .addScaledVector(Y, Rarc * Math.cos(th));
        const t = new Torso(pel, lerp(12, -3, p), 0, yawDeg);
        const pose = { root: t.root, spine: { f: lerp(4, -5, p) }, neck: { f: lerp(2, 0, p) } };
        const T = trunk(k, pose);
        const HL = T.at('pelvis', 0.0913, PEL, -0.0006);
        const HR = T.at('pelvis', -0.0913, PEL, -0.0006);
        const uL = KL.clone().sub(HL).normalize();
        const uR = KR.clone().sub(HR).normalize();
        // Arms counterbalance forward while seated, then open tall & back as hips lock out
        const arm = (sx) => ({
          u: T.dir('thorax', sx * lerp(0.24, 0.34, p), lerp(-0.36, -0.84, p), lerp(0.90, -0.18, p)),
          f: T.dir('thorax', sx * lerp(-0.18, 0.28, p), lerp(-0.04, -0.78, p), lerp(0.98, 0.08, p)),
          pole: T.dir('thorax', sx * 0.65, -0.55, -0.45),
          pron: lerp(85, 70, p), curl: 0.14, thumb: 0.14,
        });
        return {
          ...pose,
          arms: { L: arm(1), R: arm(-1) },
          legs: {
            L: { u: uL, f: fL, pole: V(0.2, 1, 0.2), ank: 62 },
            R: { u: uR, f: fR, pole: V(-0.2, 1, -0.2), ank: 62 },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 1F. Supported Hip Airplane (stance-hip axial IR <-> ER rotation) ----
  if (kind === 'airplane') {
    const px = -0.26, pz = 0.56;
    post(k, px, pz, 1.32);
    const hipLPos = V(0.10, 0.875, 0.01); // left stance hip socket fixed cleanly over planted left foot
    const hipOffL = V(0.0913, 0, -0.0006);
    const qBase = euler([74, 0, 0]); // horizontal athletic single-leg hinge

    return {
      stretch: 0, mobility: true, side: 0, joint: 'hip',
      pose: (p) => {
        // p = 0: closed hip IR (-22° roll) -> p = 1: wide open hip ER (+42° roll)
        const rollDeg = lerp(-22, 42, p);
        const qPel = new Quaternion().setFromAxisAngle(Z, -rollDeg * D).multiply(qBase);
        const pel = hipLPos.clone().sub(hipOffL.clone().applyQuaternion(qPel));
        const pose = {
          root: { p: pel, q: qPel },
          spine: { f: -4, r: lerp(-4, 8, p) },
          neck: { f: -14, r: lerp(4, -6, p) },
        };
        const T = trunk(k, pose);
        // Right trail leg extends straight back along pelvis longitudinal axis (-Y local)
        const trailDir = T.dir('pelvis', -0.04, -0.995, -0.06);
        const trailPole = T.dir('pelvis', 0, 0, 1);
        // Left arm wings straight out laterally like an airplane wing, rotating with the chest
        const uL = T.dir('thorax', 0.96, -0.10, 0.24);
        const fL = T.dir('thorax', 0.98, -0.08, 0.16);
        const poleL = T.dir('thorax', 0.15, -0.2, -0.96);
        // Right hand slides gently along the vertical support post to stay effortlessly within reach
        const gripY = lerp(0.84, 1.06, p);
        return {
          ...pose,
          arms: {
            L: { u: uL, f: fL, pole: poleL, pron: 95, curl: 0.08, thumb: 0.1, gird: { pro: -8 } },
            R: { g: V(px, gripY, pz), a: Y, pole: V(-0.6, -0.4, -0.7), rad: 0.02 },
          },
          legs: {
            L: { p: V(0.10, 0, 0.107), r: [0, -2, 0], pole: V(0.05, 0.2, 1) },
            R: { u: trailDir, f: trailDir, pole: trailPole, ank: 22 },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 1G. Banded Hip Capsule Posterior / Lateral Distraction ----
  if (kind === 'bandHip') {
    mat(k, -0.04, 1.55, 1.05);
    // Anchor post sits cleanly to back-left (+X, -Z) so the taut band distracts the left hip crease laterally & posteriorly
    const ancX = 0.78, ancZ = -0.58, ancY = 0.42;
    post(k, ancX, ancZ, 0.92);
    const anc = V(ancX - 0.02, ancY, ancZ + 0.02);
    const band = new Flex(k, 0.0095, 'rope');
    const ky = 0.070, kz = -0.22;

    return {
      stretch: 0, mobility: true, side: 0, joint: 'hip',
      pose: (p) => {
        // Quadruped hip rocks smoothly back & slightly left into posterior-lateral capsule distraction
        const a = lerp(4, -34, p) * D;
        const pel = V(lerp(0, 0.02, p), ky + T1 * Math.cos(a), kz + T1 * Math.sin(a));
        const t = new Torso(pel, lerp(82, 88, p));
        return {
          root: t.root,
          spine: { f: lerp(2, -4, p) },
          neck: { f: -10 },
          arms: {
            L: { g: V(0.18, MAT_T, 0.36), flat: [V(0.05, 0, 1).normalize(), DOWN], rad: 0, spread: 4, pole: V(0.5, 0.2, -1) },
            R: { g: V(-0.18, MAT_T, 0.36), flat: [V(-0.05, 0, 1).normalize(), DOWN], rad: 0, spread: 4, pole: V(-0.5, 0.2, -1) },
          },
          legs: {
            L: { u: V(0.10, -Math.cos(a), -Math.sin(a)).normalize(), f: V(0.02, 0.02, -1).normalize(), pole: V(0.25, 0.1, 1), ank: 64 },
            R: { u: V(-0.02, -Math.cos(a), -Math.sin(a)).normalize(), f: V(0, 0.02, -1).normalize(), pole: Z, ank: 66 },
          },
        };
      },
      sync: (rig) => {
        // Loop band snugly around proximal left thigh / hip crease straight to post
        const hipL = rig.joint('hip', 0);
        const knL = rig.joint('knee', 0);
        const crease = hipL.clone().lerp(knL, 0.22);
        const fwd = crease.clone().add(V(0.03, 0.03, 0.07));
        const back = crease.clone().add(V(0.02, -0.02, -0.065));
        const mid1 = fwd.clone().lerp(anc, 0.5);
        const mid2 = back.clone().lerp(anc, 0.5);
        band.set([
          anc.clone().add(V(0, 0.016, 0.016)),
          mid1,
          fwd,
          crease.clone().add(V(-0.055, 0.005, 0.01)),
          back,
          mid2,
          anc.clone().add(V(0, -0.016, -0.016)),
        ]);
      },
      load: (rig) => {
        const hipL = rig.joint('hip', 0);
        return { at: hipL.clone(), dir: anc.clone().sub(hipL).normalize() };
      },
    };
  }

  // ---- 1H. Seated Bench Figure-4 Piriformis & Glute Rock ----
  if (kind === 'figure4Bench') {
    const H = 0.46;
    mobBench(k, { x: 0, z: -0.06, H, w: 0.62, d: 0.44 });
    const pel = V(0, H + SEAT - SINK, -0.04);
    // Left outer ankle rests cleanly atop distal right thigh just behind right knee (zero leg-through-leg clip)
    const hipL = V(0.0913, pel.y, pel.z - 0.0006);
    const ankL = V(-0.11, 0.562, 0.30);
    const fig4L = limb(hipL, ankL, V(0.96, -0.14, 0.24));
    const knL = hipL.clone().addScaledVector(fig4L.u, T1);

    return {
      stretch: 0, mobility: true, side: 0, joint: 'hip',
      pose: (p) => {
        // Tall flat-spine hinge forward over the crossed figure-4 shin
        const t = new Torso(pel, lerp(12, 44, p));
        return {
          root: t.root,
          spine: { f: -3 },
          neck: { look: lerp(0, -14, p) },
          arms: {
            // Left hand rests lightly on inner distal thigh/knee; right hand steadies crossed left ankle
            L: { g: hipL.clone().lerp(knL, 0.72).add(V(-0.01, 0.055, 0.01)), flat: [V(0.25, -0.35, 0.90).normalize(), DOWN], rad: 0, curl: 0.16, pole: V(0.85, -0.35, -0.4) },
            R: { g: ankL.clone().add(V(-0.02, 0.048, 0.02)), flat: [V(0.55, -0.35, 0.76).normalize(), DOWN], rad: 0, curl: 0.18, pole: V(-0.75, -0.45, -0.4) },
          },
          legs: {
            L: { u: fig4L.u, f: fig4L.f, pole: fig4L.pole, ank: -14 },
            R: { p: V(-0.15, 0, 0.40), r: [0, -4, 0], pole: V(-0.08, 0.65, 0.75) },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('thoracic'), dir: DOWN, ground: true }),
    };
  }

  // ---- 1C. Active Pigeon Hip Lift-Off / Fold ----
  mat(k, -0.05, 1.95, 1.05);
  return {
    stretch: 0, mobility: true, side: 0, joint: 'hip',
    pose: (p) => {
      const pel = V(0.02, lerp(0.175, 0.160, p), 0.12);
      const t = new Torso(pel, lerp(10, 52, p), 0, -4);
      const pose = { root: t.root, spine: { f: lerp(-2, 8, p) }, neck: { f: lerp(0, -10, p) } };
      const T = trunk(k, pose);
      // Active hands reaching forward just off floor to show active hip & glute end-range control
      const arm = (sx) => ({
        u: T.dir('thorax', sx * 0.24, lerp(-0.45, 0.35, p), lerp(0.84, 0.90, p)),
        f: T.dir('thorax', sx * 0.14, lerp(-0.15, 0.55, p), lerp(0.96, 0.82, p)),
        pole: T.dir('thorax', sx * 0.7, -0.7, -0.2),
        pron: 120, curl: 0.08, thumb: 0.1,
      });
      return {
        ...pose,
        arms: { L: arm(1), R: arm(-1) },
        legs: {
          L: { u: V(0.24, -0.08, 0.96).normalize(), f: V(-0.96, -0.02, 0.26).normalize(), pole: V(0.2, 1, 0), ank: 8 },
          R: { u: V(-0.08, -0.14, -0.98).normalize(), f: V(-0.05, -0.01, -1).normalize(), pole: DOWN, ank: 58 },
        },
      };
    },
    load: (rig) => ({ at: rig.joint('thoracic'), dir: DOWN, ground: true }),
  };
}

// =============================================================================
// 2. THORACIC MOBILITY ('openBook' | 'threadNeedle' | 'catCamel' | 'scorpion')
// =============================================================================

export function mobThoracic(k, { kind = 'openBook' } = {}) {
  // ---- 2A. Side-Lying Thoracic Open-Book ----
  if (kind === 'openBook') {
    mat(k, 0.06, 1.45, 1.95);
    // Foam roller under top flexed knee to lock lumbar spine
    const rollR = 0.068;
    k.roller(0.32, rollR, { p: [0.30, MAT_T + rollR, 0.38], r: [0, 90, 0] });
    const basePose = { root: { p: V(0, 0.194, 0), r: [0, 0, -85] } };
    const lowerLeg = legTo(k, basePose, 1, V(0.78, 0.098, -0.08), Z, { ank: 14, yaw: -22 });
    const topLeg = { u: V(0.36, -0.02, 0.93).normalize(), f: V(0.92, -0.16, -0.35).normalize(), pole: V(0, 1, 0.4), ank: 6 };

    return {
      stretch: 0, mobility: true, side: 0, joint: 'spine',
      pose: (p) => {
        const ang = lerp(8, 162, p) * D;
        const twist = lerp(-4, 68, p);
        const uL = V(-0.06, Math.sin(ang), Math.cos(ang)).normalize();
        const fL = V(-0.04, Math.sin(ang + 0.08), Math.cos(ang + 0.08)).normalize();
        return {
          root: basePose.root,
          spine: { f: 2, r: twist },
          neck: { l: -6, r: lerp(-8, 46, p) },
          arms: {
            R: { u: V(-0.06, -0.02, 0.998).normalize(), f: V(-0.04, 0.03, 0.999).normalize(), pole: V(0, -1, 0), pron: 18, curl: 0.08 },
            L: { u: uL, f: fL, pole: V(-1, 0.1, 0), pron: lerp(135, 35, p), curl: 0.06, thumb: 0.1, gird: { pro: lerp(12, -16, p) } },
          },
          legs: { L: topLeg, R: lowerLeg },
        };
      },
      load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: DOWN }),
    };
  }

  // ---- 2B. Quadruped Thread-the-Needle ----
  if (kind === 'threadNeedle') {
    mat(k, -0.04, 1.65, 1.15);
    const ky = 0.070, h = ky + T1;
    const baseT = new Torso(V(0, h + 0.008, -0.26), 88);
    const sZ = baseT.at(0, PEL + SHO, 0).z;

    return {
      stretch: 0, mobility: true, side: 0, joint: 'spine',
      pose: (p) => {
        // p = 0: threaded under right side; p = 0.5: neutral; p = 1: open tall to sky
        const under = 1 - smooth(0, 0.48, p);
        const open = smooth(0.48, 1, p);
        const twist = lerp(-42, 0, 1 - under) + lerp(0, 56, open);
        const hip = V(lerp(-0.03, 0.02, p), h + 0.008 - 0.045 * under, -0.26);
        const t = new Torso(hip, lerp(94, 86, p));
        // Left arm sweeps smoothly from threaded under (-X) hovering cleanly above mat to open high sky (+Y)
        const sw = lerp(-158, 62, p) * D;
        const fwd = 0.26 + 0.40 * Math.sin(p * Math.PI);
        // Smooth C1 vertical profile prevents the arm/fingers from dipping into the mat during mid-sweep
        const ySky = smooth(0.32, 0.72, p);
        const uY = lerp(-0.14, Math.sin(sw), ySky);
        const fY = lerp(-0.04, Math.sin(sw + 0.14), ySky);
        const uL = V(Math.cos(sw), Math.max(-0.22, uY), fwd).normalize();
        const fL = V(Math.cos(sw + 0.16), Math.max(-0.10, fY), fwd * 0.86).normalize();

        return {
          root: t.root,
          spine: { f: lerp(6, -6, p), r: twist },
          neck: { f: -8, r: lerp(-22, 34, p) },
          arms: {
            R: { g: V(-0.18, MAT_T, sZ), flat: [V(-0.05, 0, 1).normalize(), DOWN], rad: 0, spread: 4, pole: V(-0.55, 0.25, -1), gird: { pro: 6 } },
            L: { u: uL, f: fL, pole: V(0, 0.3, -1), pron: lerp(155, 45, p), curl: 0.06, thumb: 0.1, gird: { pro: lerp(16, -16, p) } },
          },
          legs: { L: KNEEL, R: KNEEL },
        };
      },
      load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: DOWN }),
    };
  }

  // ---- 2C. Quadruped Segmental Cat-Camel ----
  if (kind === 'catCamel') {
    mat(k, -0.04, 1.65, 0.90);
    const ky = 0.070, h = ky + T1;
    const refT = new Torso(V(0, h + 0.004, -0.26), 88);
    const sZ = refT.at(0, PEL + SHO, 0).z;
    const spineAt = (p) => {
      const s0 = smooth(0.00, 0.55, p), s1 = smooth(0.12, 0.70, p);
      const s2 = smooth(0.25, 0.85, p), s3 = smooth(0.38, 1.00, p);
      return { s0, s1, s2, s3, w: [lerp(-11, 13, s0), lerp(-12, 15, s1), lerp(-12, 15, s2), lerp(-10, 13, s3)] };
    };
    const makeTrunk = (pelPitch, p) => {
      const { w } = spineAt(p);
      return { root: new Torso(V(0, h + 0.004, -0.26), pelPitch).root, spine: { f: 0, w }, neck: { f: lerp(-22, 32, smooth(0.45, 1.0, p)) } };
    };
    // Pre-solve exact pelvis pitch across p so shoulders remain steadily stacked at y = 0.515 above planted hands
    const PITCH_TAB = Array.from({ length: 17 }, (_, i) => {
      const q = i / 16;
      return solve1((a) => trunk(k, makeTrunk(a, q)).at('thorax', 0.17, PEL + SHO, 0).y - 0.515, 55, 125, 18);
    });
    const pitchAt = (p) => { const x = clamp(p) * 16, i = Math.min(15, Math.floor(x)); return lerp(PITCH_TAB[i], PITCH_TAB[i + 1], x - i); };

    return {
      stretch: 0, mobility: true, joint: 'spine',
      pose: (p) => {
        const { s3 } = spineAt(p);
        const basePose = makeTrunk(pitchAt(p), p);
        return {
          ...basePose,
          arms: {
            L: { g: V(0.18, MAT_T, sZ), flat: [V(0.04, 0, 1).normalize(), DOWN], rad: 0, spread: 4, pole: V(0.45, 0.2, -1), gird: { pro: lerp(-10, 16, s3) } },
          },
          legs: { L: KNEEL },
        };
      },
      load: (rig) => ({ at: rig.joint('thoracic'), dir: DOWN, ground: true }),
    };
  }

  // ---- 2E. Half-Kneeling Wall Thoracic Windmill (wall at -X, camera view(38, 10)) ----
  if (kind === 'wallWindmill') {
    const wallX = -0.34;
    wall(k, wallX - 0.03, 0.04, { w: 0.06, h: 2.12, d: 1.65 });
    matAt(k, -0.02, -0.02, 1.55, 0.62);
    const ky = 0.070, kz = -0.18;
    const pel = V(-0.02, ky + T1, kz);

    return {
      stretch: 0, mobility: true, side: 0, joint: 'spine',
      pose: (p) => {
        const t = new Torso(pel, 2, 0, 0);
        // Left arm traces a full 170° rainbow windmill arc: forward (+Z) -> overhead (+Y) -> back (-Z)
        const ang = lerp(8, 174, p) * D;
        const outX = 0.18 + 0.34 * Math.sin(p * Math.PI) + 0.18 * smooth(0.55, 1, p);
        const uL = V(outX, Math.sin(ang), Math.cos(ang)).normalize();
        const fL = V(outX * 0.92, Math.sin(ang + 0.05), Math.cos(ang + 0.05)).normalize();
        const poleL = V(0.45, -Math.cos(ang), Math.sin(ang)).normalize();
        return {
          root: t.root,
          spine: { f: lerp(2, -6, p), r: lerp(-8, 62, p) },
          neck: { f: lerp(0, -4, Math.sin(p * Math.PI)), r: lerp(-6, 42, p) },
          arms: {
            // Inside right arm stays anchored straight forward along the -X wall (palm inward +X, thumb up)
            R: { g: V(wallX + 0.035, 1.04, 0.40), flat: [Z, V(1, 0, 0)], rad: 0, spread: 4, pole: V(-0.35, -0.8, -0.4) },
            L: {
              u: uL, f: fL, pole: poleL,
              pron: lerp(90, 42, p), curl: 0.06, thumb: 0.1,
              gird: { up: 18 * Math.sin(p * Math.PI), pro: lerp(10, -18, p), el: 8 * Math.sin(p * Math.PI) },
            },
          },
          legs: {
            L: KNEEL,
            // Inside right knee pinned close to the -X wall to lock pelvis forward
            R: { p: V(-0.22, MAT_T, 0.42), r: [0, 0, 0], pole: V(-0.10, 0.25, 1) },
          },
        };
      },
      load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: DOWN }),
    };
  }

  // ---- 2F. Bench-Supported Segmental Thoracic Extension ----
  if (kind === 'benchExt') {
    const H = 0.41;
    mat(k, 0.20, 1.25, 0.90);
    mobBench(k, { x: 0, z: -0.58, H, w: 0.72, d: 0.40 });
    // Keep pelvis low/quiet while mid-thoracic spine rests flush on the front padded edge of the bench
    const makeTrunk = (py, p) => ({
      root: new Torso(V(0, py, -0.01), -55).root,
      spine: {
        f: 0,
        w: [0, lerp(3, -5, p), lerp(5, -18, p), lerp(5, -21, p)],
      },
      neck: { f: lerp(14, -4, p) },
    });
    // Pre-solve pelvis y across p so mid-thoracic back contact stays tangent to bench top (y = H)
    const PY_TAB = Array.from({ length: 17 }, (_, i) => {
      const q = i / 16;
      return solve1((py) => trunk(k, makeTrunk(py, q)).at('thorax', 0, 1.32, -0.106).y - (H + 0.004), 0.14, 0.44, 18);
    });
    const pyAt = (p) => { const x = clamp(p) * 16, i = Math.min(15, Math.floor(x)); return lerp(PY_TAB[i], PY_TAB[i + 1], x - i); };

    return {
      stretch: 0, mobility: true, joint: 'spine',
      pose: (p) => ({
        ...makeTrunk(pyAt(p), p),
        arms: { L: 'head' },
        legs: { L: { p: V(0.18, MAT_T, 0.50), r: [0, 6, 0], pole: V(0.16, 1, 0.25) } },
      }),
      load: (rig) => ({ at: rig.joint('thoracic'), dir: DOWN, ground: true }),
    };
  }

  // ---- 2G. Kneeling Bench Prayer Thoracic & Lat Opener ----
  if (kind === 'prayerBench') {
    const H = 0.42, bz = 0.46;
    mat(k, -0.24, 1.38, 0.90);
    mobBench(k, { x: 0, z: bz, H, w: 0.72, d: 0.40 });
    const stick = dowel(k, 0.78);
    const ky = 0.070, kz = -0.26;
    const elbowTarget = V(0.165, H + 0.042, bz - 0.12);

    return {
      stretch: 0, mobility: true, joint: 'spine',
      pose: (p) => {
        // Keep hips mostly stacked over knees so motion focuses on pure segmental mid-thoracic extension
        const a = lerp(2, 18, p) * D;
        const hip = V(0, ky + T1 * Math.cos(a), kz - T1 * Math.sin(a));
        const t = new Torso(hip, lerp(68, 92, p));
        const pose = {
          root: t.root,
          spine: { f: 0, w: [0, lerp(2, -9, p), lerp(2, -16, p), lerp(2, -15, p)] },
          neck: { f: lerp(-6, -12, p) },
        };
        const sh = trunk(k, pose).at('thorax', 0.17, PEL + SHO, 0);
        const u = elbowTarget.clone().sub(sh).normalize();
        const fAng = lerp(94, 138, p) * D;
        const f = V(-0.03, Math.sin(fAng), Math.cos(fAng)).normalize();
        return {
          ...pose,
          arms: {
            L: { u, f, a: V(1, 0, 0), pole: V(0.12, -1, 0.12), rad: 0.0145, gird: { up: lerp(14, 24, p), el: lerp(6, 14, p) } },
          },
          legs: { L: { u: V(-0.02, -Math.cos(a), Math.sin(a)), f: V(0, 0.02, -1), pole: Z, ank: 66 } },
        };
      },
      sync: (rig) => holdBar(stick, rig),
      load: (rig) => ({ at: rig.joint('thoracic'), dir: DOWN, ground: true }),
    };
  }

  // ---- 2D. Prone Alternating Scorpion Opener (continuous smooth loop) ----
  mat(k, -0.05, 1.95, 1.65);
  const qProne = euler([90, 0, 0]);
  const sZ = -0.04 + SHO;
  return {
    stretch: 0, mobility: true, oneWay: true, continuous: true, linear: true, dur: 5.4, joint: 'spine',
    pose: (p) => {
      const ph = wrap01(p);
      // Left leg sweeps over right in first half, Right leg sweeps over left in second half
      const lAct = pulse(0.04, 0.22, 0.30, 0.48, ph);
      const rAct = pulse(0.54, 0.72, 0.80, 0.98, ph);
      const rollDeg = 44 * (lAct - rAct); // + lifts left hip up, - lifts right hip up
      const qRoll = new Quaternion().setFromAxisAngle(Z, rollDeg * D).multiply(qProne);
      const py = 0.148 + 0.048 * Math.sin(Math.abs(rollDeg) * D);

      const uL = mixDir(V(0.06, -0.05, -0.997), V(-0.56, 0.36, -0.74), lAct);
      const fL = mixDir(V(0.04, -0.03, -0.998), V(-0.48, -0.44, -0.76), lAct);
      const uR = mixDir(V(-0.06, -0.05, -0.997), V(0.56, 0.36, -0.74), rAct);
      const fR = mixDir(V(-0.04, -0.03, -0.998), V(0.48, -0.44, -0.76), rAct);

      return {
        root: { p: V(0, py, -0.04), q: qRoll },
        spine: { f: -4 - 6 * (lAct + rAct), r: -rollDeg * 0.78 },
        neck: { f: -6, r: -rollDeg * 0.35 },
        arms: {
          L: { g: V(0.64, MAT_T, sZ - 0.02), flat: [V(1, 0, 0), DOWN], rad: 0, spread: 4, pole: V(0, 0.2, -1) },
          R: { g: V(-0.64, MAT_T, sZ - 0.02), flat: [V(-1, 0, 0), DOWN], rad: 0, spread: 4, pole: V(0, 0.2, -1) },
        },
        legs: {
          L: { u: uL, f: fL, pole: mixDir(DOWN, V(0, 1, 0), lAct), ank: lerp(52, 20, lAct) },
          R: { u: uR, f: fR, pole: mixDir(DOWN, V(0, 1, 0), rAct), ank: lerp(52, 20, rAct) },
        },
      };
    },
    load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    sideOf: (p) => {
      const ph = wrap01(p);
      return [0.60 + 0.40 * pulse(0.04, 0.22, 0.30, 0.48, ph), 0.60 + 0.40 * pulse(0.54, 0.72, 0.80, 0.98, ph)];
    },
  };
}

// =============================================================================
// 3. SHOULDER & SCAPULAR MOBILITY
//    ('cars' | 'scapCars' | 'wallSlide' | 'sleeper' | 'pecWall' | 'latBench' | 'reverseFlyOpen')
// =============================================================================

export function mobShoulderCar(k, { kind = 'cars' } = {}) {
  // ---- 3A. Standing 360° Single-Arm Shoulder CARs (continuous smooth loop) ----
  if (kind === 'cars') {
    const s = stand({ w: 0.16, knee: 6 });
    return {
      stretch: 0, mobility: true, oneWay: true, continuous: true, linear: true, dur: 5.0, side: 0, joint: 'shoulder',
      pose: (p) => {
        const th = wrap01(p) * Math.PI * 2;
        const ux = 0.22 - 0.11 * Math.sin(th) + 0.04 * Math.sin(2 * th);
        const uy = -Math.cos(th);
        const uz = Math.sin(th);
        const u = V(ux, uy, uz).normalize();
        // Slight soft elbow micro-bend (6°) along smooth orthogonal normal
        const up01 = 0.5 - 0.5 * Math.cos(th);
        const pole = V(0.95, 0.14 * Math.cos(th), -0.14 * Math.sin(th)).normalize();
        const pron = 105 - 55 * Math.sin(th); // external/supinated front -> internal behind back
        return {
          root: s.t.root,
          spine: { f: -2 },
          neck: { look: 0 },
          arms: {
            L: { u, f: u.clone(), pole, pron, curl: 0.14, thumb: 0.15, gird: { up: 12 * up01, pro: 7 * Math.sin(th), el: 9 * up01 } },
            // Irradiated opposite fist braced at side to lock torso
            R: { u: V(-0.34, -0.92, 0.14).normalize(), f: V(-0.36, -0.90, 0.22).normalize(), pole: V(-0.4, 0, -1), pron: 90, curl: 0.95 },
          },
          legs: s.legs,
        };
      },
      load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: DOWN }),
    };
  }

  // ---- 3B. Standing Scapular CARs (continuous smooth loop) ----
  if (kind === 'scapCars') {
    const s = stand({ w: 0.16, knee: 6 });
    return {
      stretch: 0, mobility: true, oneWay: true, continuous: true, linear: true, dur: 4.6, joint: 'scap',
      pose: (p) => {
        const th = wrap01(p) * Math.PI * 2;
        const el = 20 * Math.sin(th);   // elevation (+) -> depression (-)
        const pro = 22 * Math.cos(th);  // protraction (+) -> retraction (-)
        const up = 9 * Math.sin(th);
        return {
          root: s.t.root,
          spine: { f: -1 + 3 * Math.cos(th) },
          neck: { look: 0 },
          arms: {
            L: {
              u: V(0.06, -0.16, 0.985).normalize(),
              f: V(0.04, -0.14, 0.989).normalize(),
              pole: V(0.5, -1, 0), pron: 90, curl: 0.35,
              gird: { el, pro, up, tilt: -5 * Math.cos(th) },
            },
          },
          legs: s.legs,
        };
      },
      load: (rig) => ({ at: midGrip(rig), dir: DOWN, brace: true }),
    };
  }

  // ---- 3C. Back-to-Wall Overhead Scapular Slide & End-Range Lift-Off ----
  if (kind === 'wallSlide') {
    wall(k, 0, -0.165, { w: 1.32, h: 2.15, d: 0.06 });
    const t = new Torso(V(0, PEL - 0.025, 0), -2);
    return {
      stretch: 0, mobility: true, joint: 'scap',
      pose: (p) => {
        const slide = smooth(0, 0.76, p);
        const liftOff = smooth(0.74, 1.0, p);
        // W (elbows ~65 deg out, forearms vertical) -> Y (overhead ~145 deg) -> forward lift-off
        const uAng = lerp(-12, 58, slide) * D;
        const fAng = lerp(88, 66, slide) * D;
        const fwd = lerp(-0.02, 0.28, liftOff);
        const u = V(Math.cos(uAng), Math.sin(uAng), fwd - 0.04).normalize();
        const f = V(Math.cos(fAng), Math.sin(fAng), fwd + 0.04).normalize();
        return {
          root: t.root,
          spine: { f: -3 },
          neck: { look: 0 },
          arms: {
            L: { u, f, pole: V(0.2, -0.4, -1), pron: 15, curl: 0.06, thumb: 0.1, gird: { pro: lerp(-10, -14, liftOff), up: lerp(4, 22, slide), el: lerp(0, 10, slide) } },
          },
          legs: { L: { p: V(0.16, 0, 0.24), r: [0, 4, 0] } },
        };
      },
      load: (rig) => ({ at: midGrip(rig), dir: DOWN }),
    };
  }

  // ---- 3D. Side-Lying Sleeper Internal/External Rotation Control ----
  if (kind === 'sleeper') {
    mat(k, 0.06, 1.45, 1.95);
    // Left side down (r: [0,0,+85]) so working left shoulder faces front (+Z) cleanly
    const basePose = { root: { p: V(0, 0.194, 0), r: [0, 0, 85] }, neck: { l: 8 } };
    const lowerLeg = legTo(k, basePose, 0, V(-0.62, 0.098, 0.22), Z, { ank: 14, yaw: 22 });
    const topLeg = legTo(k, basePose, 1, V(-0.60, 0.178, 0.25), Z, { ank: 14, yaw: 20 });

    return {
      stretch: 0, mobility: true, side: 0, joint: 'shoulder',
      pose: (p) => {
        // Forearm sweeps in X-Y plane around forward (+Z) left humerus: 94 deg (up) -> 162 deg (deep IR toward mat)
        const ang = lerp(94, 162, p) * D;
        const uL = V(0.02, -0.04, 0.998).normalize();
        const fL = V(Math.cos(ang), Math.sin(ang), 0.02).normalize();
        // Top right hand gently rests above/guides left wrist along the arc
        const shL = trunk(k, basePose).at('thorax', 0.17, PEL + SHO, 0);
        const elL = shL.clone().addScaledVector(uL, 0.292);
        const wrL = elL.clone().addScaledVector(fL, 0.245);
        const guideG = wrL.clone().add(V(0.02, 0.032, 0.02));
        const guideN = V(-Math.sin(ang), Math.cos(ang), 0).normalize();
        const guideD = V(-Math.cos(ang), -Math.sin(ang), 0.25).normalize();
        return {
          ...basePose,
          arms: {
            L: { u: uL, f: fL, pole: V(0, 0, -1), pron: 90, curl: 0.12, thumb: 0.1 },
            R: { g: guideG, flat: [guideD, guideN], rad: 0, curl: 0.12, spread: 3, pole: V(-0.4, 0.7, 0.5) },
          },
          legs: { L: lowerLeg, R: topLeg },
        };
      },
      load: (rig) => ({ at: rig.joint('wrist', 0), dir: DOWN }),
    };
  }

  // ---- 3E. Split-Stance Doorway/Wall Active Pec & Anterior-Delt Opener ----
  if (kind === 'pecWall') {
    const wallX = 0.54;
    wall(k, wallX + 0.04, 0.16, { w: 0.08, h: 2.15, d: 0.52 });
    return {
      stretch: 0, mobility: true, side: 0, joint: 'shoulder',
      pose: (p) => {
        const z = lerp(-0.02, 0.12, p);
        const yaw = lerp(0, -24, p);
        const t = new Torso(V(0.02, 0.875, z), lerp(2, 6, p), 0, yaw);
        return {
          root: t.root,
          spine: { f: lerp(-2, -8, p), r: lerp(0, -18, p) },
          neck: { r: lerp(0, -12, p), look: 0 },
          arms: {
            L: { g: V(wallX, 1.50, 0.18), flat: [Y, X], rad: 0, spread: 4, pole: V(0.55, -0.1, -1), gird: { pro: lerp(-4, -18, p) } },
            R: 'hip',
          },
          legs: {
            L: { p: V(0.14, 0, 0.38), r: [0, 2, 0] },
            R: { p: V(-0.14, 0, -0.22), r: [lerp(12, 24, p), -4, 0] },
          },
        };
      },
      load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: V(0, 0, -1) }),
    };
  }

  // ---- 3F. Kneeling Bench Overhead Lat & Thoracic Extension Stretch ----
  if (kind === 'latBench') {
    const H = 0.45, bz = 0.44;
    mat(k, -0.24, 1.32, 0.88);
    mobBench(k, { x: 0, z: bz, H, w: 0.68, d: 0.36 });
    const stick = dowel(k, 0.86);
    const ky = 0.070, kz = -0.22;
    const elbowTarget = V(0.19, H + 0.042, bz - 0.12);

    return {
      stretch: 0, mobility: true, joint: 'shoulder',
      pose: (p) => {
        const a = lerp(4, 28, p) * D;
        const hip = V(0, ky + T1 * Math.cos(a), kz - T1 * Math.sin(a));
        const t = new Torso(hip, lerp(62, 88, p));
        const pose = { root: t.root, spine: { f: lerp(2, -18, p) }, neck: { f: lerp(-6, -12, p) } };
        const sh = trunk(k, pose).at('thorax', 0.17, PEL + SHO, 0);
        // Upper arm runs straight from shoulder to elbow resting cleanly on top of bench
        const u = elbowTarget.clone().sub(sh).normalize();
        // Forearm hinges back over bench toward head as chest melts downward
        const fAng = lerp(74, 134, p) * D;
        const f = V(-0.04, Math.sin(fAng), Math.cos(fAng)).normalize();
        return {
          ...pose,
          arms: {
            L: { u, f, a: V(-1, 0, 0), pole: V(0.15, -1, 0.15), rad: 0.0145, gird: { up: lerp(14, 24, p), el: lerp(8, 14, p) } },
          },
          legs: { L: { u: V(-0.02, -Math.cos(a), Math.sin(a)), f: V(0, 0.02, -1), pole: Z, ank: 66 } },
        };
      },
      sync: (rig) => holdBar(stick, rig),
      load: (rig) => ({ at: rig.joint('thoracic'), dir: DOWN, ground: true }),
    };
  }

  // ---- 3H. Standing Wide-Grip Dowel Shoulder Pass-Through ----
  if (kind === 'dowelPass') {
    const s = stand({ w: 0.16, knee: 7 });
    const stick = dowel(k, 1.66);
    const sh = s.t.at(0.17, PEL + SHO, 0);
    return {
      stretch: 0, mobility: true, joint: 'shoulder',
      pose: (p) => {
        // Sweep straight arms along clean wide circle from front of thighs (26°) over top (180°) to behind hips (316°)
        const th = lerp(26, 316, p) * D;
        const over = Math.sin(clamp((th - 40 * D) / (260 * D)) * Math.PI);
        const behind = smooth(0.45, 0.85, p);
        const gx = lerp(0.50, 0.56, Math.sin(p * Math.PI));
        const dx = gx - sh.x;
        const rYZ = Math.sqrt(Math.max(0.06, 0.585 * 0.585 - dx * dx));
        const gy = sh.y - rYZ * Math.cos(th);
        const gz = sh.z + rYZ * Math.sin(th);
        // Smooth radial elbow pole so forearm pronation stays strictly inside anatomical range all 290°
        const pole = V(0.42, -0.55 * Math.sin(th) - 0.18, -0.82 * Math.cos(th) - 0.15).normalize();
        return {
          root: s.t.root,
          spine: { f: lerp(-2, -6, behind) },
          neck: { look: 0 },
          arms: {
            L: {
              g: V(gx, gy, gz), a: V(-1, 0, 0), pole, rad: 0.0145,
              gird: { up: 22 * over, el: 10 * over, pro: lerp(6, -14, behind) },
            },
          },
          legs: s.legs,
        };
      },
      sync: (rig) => holdBar(stick, rig),
      load: handLoad,
    };
  }

  // ---- 3I. Prone Swimmer Hover (IR behind low back <-> wide T <-> ER overhead Y) ----
  if (kind === 'swimmer') {
    mat(k, 0, 1.95, 1.32);
    const baseT = new Torso(V(0, 0.148, -0.06), 90);
    return {
      stretch: 0, mobility: true, joint: 'shoulder',
      pose: (p) => {
        // Smooth spherical horizontal azimuth sweep (-126° behind low back -> 0° wide T -> +66° overhead Y)
        const az = lerp(-126, 66, p) * D;
        const liftY = 0.16 + 0.11 * Math.sin(p * Math.PI) + 0.08 * smooth(0.5, 1, p);
        const u = V(Math.cos(az), liftY, Math.sin(az)).normalize();
        // Elbow unfolds smoothly in the horizontal hover plane from 94° behind lumbar to straight wide T & overhead Y
        const bendDeg = 94 * (1 - smooth(0.0, 0.44, p));
        const f = rot(u, Y, -bendDeg).normalize();
        const pole = V(0.35 * Math.cos(az) + 0.2, 0.25 - 0.55 * smooth(0.45, 1, p), -0.82).normalize();
        return {
          root: baseT.root,
          spine: { f: -10 },
          neck: { f: -8 },
          arms: {
            L: {
              u, f, pole,
              pron: lerp(156, 44, p), curl: 0.08, thumb: 0.12,
              gird: { pro: lerp(-8, -14, Math.sin(p * Math.PI)), up: lerp(0, 22, smooth(0.45, 1, p)), el: lerp(-4, 8, smooth(0.45, 1, p)) },
            },
          },
          legs: { L: { u: V(0.06, -0.05, -0.997).normalize(), f: V(0.04, -0.03, -0.998).normalize(), pole: DOWN, ank: 56 } },
        };
      },
      load: (rig) => ({ at: midGrip(rig), dir: DOWN }),
    };
  }

  // ---- 3J. Kettlebell Arm Bar Opener (vertical KB locked over rolling thoracic/shoulder) ----
  if (kind === 'armBar') {
    mat(k, 0.06, 1.50, 1.95);
    const kb = k.kettlebell();
    // Spine aligned along -X (head) to +X (feet) just like openBook; rolls from supine toward right side (+Z)
    const qBase = euler([0, 0, -85]);
    const legRFlat = { u: V(0.996, -0.02, -0.05).normalize(), f: V(0.996, 0.02, -0.05).normalize(), pole: Z, ank: -4 };

    return {
      stretch: 0, mobility: true, side: 0, joint: 'shoulder',
      pose: (p) => {
        // Roll pelvis from semi-supine (-54° back from side-lying) into deep side-lying arm bar (+4°)
        const relRoll = lerp(-54, 4, p);
        const qPel = new Quaternion().setFromAxisAngle(X, relRoll * D).multiply(qBase);
        const py = lerp(0.168, 0.194, p);
        const basePose = {
          root: { p: V(0, py, 0), q: qPel },
          spine: { f: lerp(2, -4, p), r: lerp(6, 22, p) },
          neck: { l: -6, r: lerp(4, 18, p) },
        };
        // Top left leg sweeps smoothly from bent semi-supine over onto mat in front (+Z)
        const uL = mixDir(V(0.28, 0.80, 0.53), V(0.32, -0.03, 0.94), p);
        const fL = mixDir(V(0.86, -0.42, 0.24), V(0.94, -0.14, -0.28), p);
        return {
          ...basePose,
          arms: {
            // Direct strictly vertical (+Y) left arm keeps kettlebell stacked 0.0 cm directly over shoulder socket
            L: { u: Y, f: Y, a: V(-0.96, 0, -0.26).normalize(), pole: V(0.06, 0, -1), rad: 0.0165, gird: { up: 12, pro: lerp(0, -12, p) } },
            // Bottom right arm stretched smoothly overhead (-X) on mat as head support
            R: { u: V(-0.98, -0.02, 0.16).normalize(), f: V(-0.95, 0.03, 0.30).normalize(), pole: V(0, -1, 0), pron: 45, curl: 0.08 },
          },
          legs: {
            L: { u: uL, f: fL, pole: V(0, 1, 0.35), ank: 6 },
            R: legRFlat,
          },
        };
      },
      sync: (rig) => {
        const g = grips(rig, 0.0165)[0];
        place(kb, g.g, g.a, g.n.clone().multiplyScalar(0.96).addScaledVector(g.d, 0.28));
      },
      load: (rig) => ({ at: grips(rig, 0.0165)[0].g.clone(), dir: DOWN }),
    };
  }

  // ---- 3K. Butcher's Block Bench Lat & Triceps Opener ----
  if (kind === 'butcherBlock') {
    const H = 0.50, bz = 0.44;
    mat(k, -0.24, 1.35, 0.88);
    mobBench(k, { x: 0, z: bz, H, w: 0.64, d: 0.36 });
    const stick = dowel(k, 0.68);
    const ky = 0.070, kz = -0.22;
    const elbowTarget = V(0.145, H + 0.042, bz - 0.10);

    return {
      stretch: 0, mobility: true, joint: 'shoulder',
      pose: (p) => {
        // Deeper hip sit-back and deep elbow flexion tucking narrow dowel behind neck/upper back
        const a = lerp(8, 38, p) * D;
        const hip = V(0, ky + T1 * Math.cos(a), kz - T1 * Math.sin(a));
        const t = new Torso(hip, lerp(58, 86, p));
        const pose = { root: t.root, spine: { f: lerp(2, -20, p) }, neck: { f: lerp(-6, -14, p) } };
        const sh = trunk(k, pose).at('thorax', 0.17, PEL + SHO, 0);
        const u = elbowTarget.clone().sub(sh).normalize();
        const fAng = lerp(82, 142, p) * D;
        const f = V(-0.02, Math.sin(fAng), Math.cos(fAng)).normalize();
        return {
          ...pose,
          arms: {
            // Supinated underhand grip (thumbs outward +X) promotes shoulder ER and keeps forearm twist neutral
            L: { u, f, a: V(1, 0, 0), pole: V(0.10, -1, 0.10), rad: 0.0145, gird: { up: lerp(16, 26, p), el: lerp(8, 16, p) } },
          },
          legs: { L: { u: V(-0.02, -Math.cos(a), Math.sin(a)), f: V(0, 0.02, -1), pole: Z, ank: 66 } },
        };
      },
      sync: (rig) => holdBar(stick, rig),
      load: (rig) => ({ at: rig.joint('thoracic'), dir: DOWN, ground: true }),
    };
  }

  // ---- 3L. Seated Back-to-Wall Angel (wall at -Z, front-3/4 view(34, 10)) ----
  if (kind === 'wallAngel') {
    wall(k, 0, -0.175, { w: 1.48, h: 1.85, d: 0.06 });
    mat(k, 0.24, 1.30, 1.20);
    const t = new Torso(V(0, 0.118, -0.02), -1);
    // Compact seated tailor/butterfly base keeps pelvis neutral against the -Z wall
    const uLeg = V(0.62, -0.03, 0.78).normalize();
    const fLeg = V(-0.78, -0.02, 0.62).normalize();
    return {
      stretch: 0, mobility: true, joint: 'scap',
      pose: (p) => {
        // Smooth W-goalpost -> high Y-angel glide parallel to the -Z wall
        const uAng = lerp(-12, 62, p) * D;
        const fAng = lerp(88, 72, p) * D;
        const u = V(Math.cos(uAng), Math.sin(uAng), -0.02).normalize();
        const f = V(Math.cos(fAng), Math.sin(fAng), 0.04).normalize();
        return {
          root: t.root,
          spine: { f: -2 },
          neck: { look: 0 },
          arms: {
            L: {
              u, f, pole: V(0.15, -0.35, -1), pron: 15, curl: 0.06, thumb: 0.1,
              gird: { pro: -12, up: lerp(4, 24, p), el: lerp(-2, 10, p) },
            },
          },
          legs: { L: { u: uLeg, f: fLeg, pole: V(0.3, 1, 0.2), ank: 12 } },
        };
      },
      load: (rig) => ({ at: midGrip(rig), dir: DOWN }),
    };
  }

  // ---- 3M. Banded Overhead Lat & Shoulder Capsule Distraction ----
  if (kind === 'bandDistract') {
    const ancX = 0.16, ancZ = 1.04, ancY = 1.88;
    post(k, ancX, ancZ, 2.08);
    const anc = V(ancX, ancY, ancZ - 0.02);
    const band = new Flex(k, 0.0085, 'rope');
    return {
      stretch: 0, mobility: true, side: 0, joint: 'shoulder',
      pose: (p) => {
        // Staggered hip-back hinge sinking smoothly into overhead band distraction
        const h = hipFrom(lerp(8, 12, p), lerp(18, 42, p), { out: 10 });
        const pel = V(lerp(0, -0.02, p), h.y, h.z - lerp(0.02, 0.14, p));
        const t = new Torso(pel, lerp(36, 74, p), 0, lerp(0, -8, p));
        const pose = { root: t.root, spine: { f: lerp(-2, -8, p), r: lerp(0, -12, p) }, neck: { f: lerp(-6, -12, p) } };
        const shL = trunk(k, pose).at('thorax', 0.17, PEL + SHO, 0);
        // Straight arm tracks directly toward the high band anchor for authentic axial distraction
        const dirL = anc.clone().sub(shL).normalize();
        return {
          ...pose,
          arms: {
            L: {
              u: dirL, f: dirL, pole: V(0.4, -0.8, -0.4),
              pron: lerp(88, 44, p), curl: 0.82,
              gird: { up: lerp(20, 34, p), el: lerp(8, 18, p), pro: lerp(6, 16, p) },
            },
            R: 'hip',
          },
          legs: {
            L: { p: V(0.14, 0, -0.14), r: [0, 4, 0], pole: V(0.06, 0.2, 1) },
            R: { p: V(-0.16, 0, 0.20), r: [0, -4, 0], pole: V(-0.06, 0.2, 1) },
          },
        };
      },
      sync: (rig) => {
        const g = grips(rig, 0.014)[0];
        const side = g.a.clone().multiplyScalar(0.04);
        const mid = g.g.clone().lerp(anc, 0.5);
        band.set([
          anc.clone().add(V(0.018, 0, 0)),
          mid.clone().add(V(0.012, 0, 0)),
          g.g.clone().add(side),
          g.g.clone().sub(side),
          mid.clone().sub(V(0.012, 0, 0)),
          anc.clone().sub(V(0.018, 0, 0)),
        ]);
      },
      load: (rig) => {
        const g = grips(rig)[0].g.clone();
        return { at: g, dir: anc.clone().sub(g).normalize() };
      },
    };
  }

  // ---- 3N. Loaded Dumbbell Pullover Thoracic & Lat Opener ----
  if (kind === 'dbPullover') {
    const H = 0.44, bz = -0.34;
    mobBench(k, { x: 0, z: bz, H, w: 0.88, d: 0.36 });
    const bell = k.dumbbell(0.068, 0.082);
    // Upper back anchored across bench pad while hips drop slightly lower to open thoracic spine & lats
    const rest = V(0, 1.32, -0.106);
    const bodyAt = (p) => {
      const a = lerp(-84, -92, p);
      const t = new Torso(V(0, 0, 0), a);
      const o = t.at(0, rest.y, rest.z);
      t.p.set(0, H - o.y - 0.008 * p, bz + 0.04 - o.z);
      return t;
    };
    const cup = (c, v, d, pole) => ({
      g: c.clone().add(V(0.052, 0, 0)),
      flat: [d.clone().add(V(-0.26, 0, 0)).normalize(), v],
      rad: 0, pole, curl: 0.04, spread: 3,
    });
    const armFrame = (t, p) => {
      // Sweep from vertical above chest (82°) back into deep overhead stretch behind crown (2°)
      const a = lerp(82, 2, p) * D;
      return {
        a: V(0, 0, 0).addScaledVector(t.t, Math.cos(a)).addScaledVector(t.n, Math.sin(a)),
        d: V(0, 0, 0).addScaledVector(t.t, Math.sin(a)).addScaledVector(t.n, -Math.cos(a)),
      };
    };
    const bellAt = (t, p) => {
      const { a, d } = armFrame(t, p);
      const at = t.at(0, PEL + SHO, 0).addScaledVector(a, 0.545);
      const axis = a.clone().lerp(Y, 0.25 * p).normalize();
      const tips = d.clone().addScaledVector(axis, -d.dot(axis)).normalize();
      return { at, axis, tips };
    };

    return {
      stretch: 0, mobility: true, joint: 'shoulder',
      pose: (p) => {
        const t = bodyAt(p);
        const { at, axis, tips } = bellAt(t, p);
        return {
          root: t.root,
          spine: { f: lerp(-2, -13, p) },
          neck: { f: lerp(14, 24, p) },
          arms: {
            L: { ...cup(at, axis, tips, t.dir(1, 0.1, -0.1)), gird: { el: lerp(0, 11, p), up: lerp(4, 16, p) } },
          },
          legs: {
            L: { p: V(0.22, 0, 0.44), r: [0, 6, 0], pole: V(0.20, 1, 0.30) },
          },
        };
      },
      sync: (rig, p) => {
        const t = bodyAt(p);
        const { at, axis } = bellAt(t, p);
        place(bell, at.addScaledVector(axis, -0.065), axis, X);
      },
      load: handLoad,
    };
  }

  // ---- 3O. Standing 90/90 Shoulder External Rotation PAILs/RAILs (wall at -Z, view(36, 10)) ----
  if (kind === 'erPails') {
    const wallZ = -0.24;
    wall(k, 0, wallZ - 0.03, { w: 1.38, h: 2.12, d: 0.06 });
    const t = new Torso(V(0, PEL - 0.015, -0.08), -1);
    const uL = V(0.992, 0.03, -0.12).normalize(); // strict 90° humeral abduction
    return {
      stretch: 0, mobility: true, side: 0, joint: 'shoulder',
      pose: (p) => {
        // Forearm rotates cleanly in sagittal plane around abducted humerus from ~54° ER back to ~96° wall-flush ER
        const ang = lerp(54, 96, p) * D;
        const fL = V(0.03, Math.sin(ang), Math.cos(ang)).normalize();
        return {
          root: t.root,
          spine: { f: -2 },
          neck: { look: 0 },
          arms: {
            L: {
              u: uL, f: fL, pole: V(0.15, -0.98, 0.08),
              pron: lerp(78, 22, p), curl: 0.08, thumb: 0.1,
              gird: { pro: lerp(-6, -14, p), up: 10 },
            },
            R: 'hip',
          },
          legs: {
            L: { p: V(0.16, 0, 0.18), r: [0, 4, 0] },
            R: { p: V(-0.16, 0, 0.10), r: [0, -4, 0] },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('wrist', 0), dir: V(0, 0, 1) }),
    };
  }

  // ---- 3P. Swimmer Back-to-Wall Overhead Streamline Reach (wall at -Z, view(36, 9)) ----
  if (kind === 'streamlineWall') {
    const wallZ = -0.175;
    wall(k, 0, wallZ - 0.03, { w: 1.38, h: 2.28, d: 0.06 });
    const t = new Torso(V(0, PEL - 0.025, -0.02), -1);
    return {
      stretch: 0, mobility: true, joint: 'shoulder',
      pose: (p) => {
        // Straight arms sweep smoothly up sagittal plane into tight overhead swimmer streamline hugging ears
        const ang = lerp(24, 175, p) * D;
        const inX = lerp(-0.08, -0.115, smooth(0.25, 1, p));
        const u = V(inX, -Math.cos(ang), Math.sin(ang)).normalize();
        const f = V(inX * 0.88, -Math.cos(ang + 3 * D), Math.sin(ang + 3 * D)).normalize();
        const pole = V(0.32, -Math.sin(ang), -Math.cos(ang)).normalize();
        return {
          root: t.root,
          spine: { f: -2 },
          neck: { look: 0 },
          arms: {
            L: {
              u, f, pole,
              pron: lerp(90, 74, p), curl: 0.04, thumb: 0.08,
              gird: { up: lerp(2, 30, p), el: lerp(0, 16, p), pro: lerp(4, -6, p) },
            },
          },
          legs: { L: { p: V(0.14, 0, 0.24), r: [0, 3, 0] } },
        };
      },
      load: (rig) => ({ at: midGrip(rig), dir: DOWN }),
    };
  }

  // ---- 3Q. Side-Lying Freestyle High-Elbow Shoulder ER Recovery Sweep (view(34, 18)) ----
  if (kind === 'swimRecovery') {
    mat(k, 0.04, 1.50, 1.95);
    // Side-lying with head at -X, feet at +X, chest facing +Z toward camera (left working arm on top)
    const basePose = { root: { p: V(0, 0.194, 0), r: [0, 0, -85] }, neck: { l: -6 } };
    const lowerLeg = legTo(k, basePose, 1, V(0.76, 0.098, 0.16), Z, { ank: 12, yaw: -20 });
    const topLeg = legTo(k, basePose, 0, V(0.74, 0.178, 0.20), Z, { ank: 12, yaw: -18 });

    return {
      stretch: 0, mobility: true, side: 0, joint: 'shoulder',
      pose: (p) => {
        // Sweep top left arm: hip pocket (+X) -> high-elbow ER apex (+Y/+Z) -> full overhead streamline entry (-X)
        const ang = lerp(12, 168, p) * D;
        const apex = Math.sin(p * Math.PI);
        const uL = V(Math.cos(ang), Math.sin(ang) * 0.92 + 0.06, 0.22 + 0.16 * apex).normalize();
        // High-elbow bend peaks cleanly at mid-recovery (~76°) while forearm/hand trail cleanly above ribs
        const bendDeg = 76 * Math.pow(apex, 1.15);
        const hinge = V(0, 0, -1);
        const fL = rot(uL, hinge, -bendDeg).normalize();
        // Pole strictly aligned opposite the elbow bend (consistent with cross(uL, fL) = +Z -> zero collinearity flip)
        const poleL = rot(uL, hinge, 90).normalize();
        return {
          ...basePose,
          spine: { f: 0, r: lerp(-4, 10, p) },
          arms: {
            L: {
              u: uL, f: fL, pole: poleL,
              pron: lerp(130, 52, p), curl: 0.06, thumb: 0.10,
              gird: { up: lerp(0, 24, p), el: lerp(-2, 10, p), pro: lerp(4, -10, apex) },
            },
            // Bottom right arm extended overhead on mat supporting head
            R: { u: V(-0.98, -0.02, 0.16).normalize(), f: V(-0.95, 0.03, 0.30).normalize(), pole: V(0, -1, 0), pron: 45, curl: 0.08 },
          },
          legs: { L: topLeg, R: lowerLeg },
        };
      },
      load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: DOWN }),
    };
  }

  // ---- 3G. Standing Active Horizontal Shoulder Opening / Band Chest Stretch ----
  const band = new Flex(k, 0.006);
  const s = stand({ w: 0.16, knee: 8 });
  return {
    stretch: 0, mobility: true, joint: 'shoulder',
    pose: (p) => {
      const gx = lerp(0.22, 0.65, p);
      const gz = lerp(0.56, -0.02, p);
      return {
        root: s.t.root,
        spine: { f: lerp(2, -10, p) },
        neck: { look: lerp(0, 4, p) },
        arms: {
          L: { g: V(gx, 1.40, gz), a: mixDir(Y, V(0.25, 0.96, 0.10), p), pole: V(0.45, -0.55, -0.85), rad: 0.014, gird: { pro: lerp(8, -16, p) } },
        },
        legs: s.legs,
      };
    },
    sync: (rig) => {
      const g = grips(rig);
      const chestZ = s.t.at(0, 1.44, 0.135).z;
      const y = (g[0].g.y + g[1].g.y) / 2;
      const half = ({ g: q, a }, sx) => [
        q.clone().addScaledVector(a, -0.055), q.clone(), q.clone().addScaledVector(a, 0.05),
        V(sx * Math.max(0.10, Math.abs(q.x) * 0.45), y, Math.max(chestZ, lerp(chestZ, q.z, 0.35))),
      ];
      band.set([...half(g[0], 1), ...half(g[1], -1).reverse()]);
    },
    load: (rig) => {
      const g = grips(rig);
      return { at: g[0].g.clone(), dir: V(0, g[0].g.y, Math.max(g[0].g.z, 0.14)).sub(g[0].g).normalize(), both: true };
    },
  };
}

// =============================================================================
// 4. SQUAT & COSSACK MOBILITY ('pry' | 'cossack' | 'deepReach')
// =============================================================================

export function mobSquatPry(k, { kind = 'pry' } = {}) {
  // ---- 4A. Deep Squat Elbow-Inside-Knee Pry ----
  if (kind === 'pry') {
    const w = 0.25;
    return {
      stretch: 0, mobility: true, joint: 'hip',
      pose: (p) => {
        const h = hipFrom(lerp(24, 34, p), lerp(88, 108, p), { out: lerp(26, 44, p) });
        const t = new Torso(h, lerp(28, 34, p));
        const pose = { root: t.root, spine: { f: lerp(-2, -8, p) }, neck: { look: 2 } };
        const T = trunk(k, pose);
        const pray = T.at('thorax', 0.030, 1.33, 0.235);
        return {
          ...pose,
          arms: {
            L: {
              g: pray,
              flat: [T.dir('thorax', 0, 0.62, 0.78), T.dir('thorax', -1, 0, 0)],
              rad: 0, curl: 0.04, spread: 2,
              pole: T.dir('thorax', 1, -0.45, lerp(0.15, 0.45, p)),
              gird: { pro: lerp(4, -6, p) },
            },
          },
          legs: { L: { p: V(w, 0, 0.107), r: [0, 18, 0], pole: V(lerp(0.45, 0.78, p), 0.15, 1) } },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 4B. Wide-Stance Side-to-Side Cossack Mobility Shift (continuous loop) ----
  if (kind === 'cossack') {
    const w = 0.54, ax = w - 0.0415, R = LEG - 0.011;
    return {
      stretch: 0, mobility: true, oneWay: true, continuous: true, linear: true, dur: 5.4, joint: 'hip',
      pose: (p) => {
        const a = wrap01(p) * Math.PI * 2;
        const s = Math.sin(a); // 0 -> +1 (left Cossack) -> 0 -> -1 (right Cossack) -> 0
        const mag = Math.abs(s);
        const x = 0.305 * s;
        const z = lerp(-0.01, -0.14, mag * mag);
        const dx = Math.abs(x) + ax - 0.0913;
        const hipY = ANK + Math.sqrt(Math.max(0.18, R * R - dx * dx - (z - 0.0043) ** 2));
        const t = new Torso(V(x, hipY, z), lerp(4, 28, mag));
        const toeUp = lerp(0, -34, smooth(0.22, 0.92, mag));

        const lStraight = s < 0, rStraight = s > 0;
        const rL = [lStraight ? toeUp : 0, 8, 0];
        const rR = [rStraight ? toeUp : 0, -8, 0];
        const bL = lStraight ? ballFromHeel(V(ax - 0.0042, 0.001, -0.056), rL) : V(w, 0, 0.107);
        const bR = rStraight ? ballFromHeel(V(ax - 0.0042, 0.001, -0.056), [rR[0], 8, 0]) : V(w, 0, 0.107);
        bR.x = -bR.x;

        const q = smooth(0, 0.72, mag);
        const elA = lerp(14, 78, q) * D;
        const faA = elA + 34 * D;
        const armL = {
          u: V(lerp(0.22, 0.06, q), -Math.cos(elA), Math.sin(elA)).normalize(),
          f: V(lerp(0.12, -0.14, q), -Math.cos(faA), Math.sin(faA)).normalize(),
          pole: V(0.45, -Math.sin(elA), -Math.cos(elA)).normalize(),
          pron: 90, curl: 0.14,
        };
        const armR = {
          u: V(-armL.u.x, armL.u.y, armL.u.z),
          f: V(-armL.f.x, armL.f.y, armL.f.z),
          pole: V(-armL.pole.x, armL.pole.y, armL.pole.z),
          pron: 90, curl: 0.14,
        };

        return {
          root: t.root,
          spine: { f: lerp(-2, -5, mag) },
          neck: { look: 2 },
          arms: { L: armL, R: armR },
          legs: {
            L: { p: bL, r: rL, pole: V(0.32, 0.12, 1) },
            R: { p: bR, r: rR, pole: V(-0.32, 0.12, 1) },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
      sideOf: (p) => {
        const s = Math.sin(wrap01(p) * Math.PI * 2);
        return [0.55 + 0.45 * Math.max(0, s), 0.55 + 0.45 * Math.max(0, -s)];
      },
    };
  }

  // ---- 4D. Half-Kneeling Lateral Adductor Rock ----
  if (kind === 'kneelAdductor') {
    matAt(k, 0.24, -0.06, 1.55, 1.55);
    const ky = 0.070, kz = -0.22;
    return {
      stretch: 0, mobility: true, side: 0, joint: 'hip',
      pose: (p) => {
        // Right knee anchored on mat at (-0.14, ky, kz); hips rock smoothly backward toward heel
        const a = lerp(2, -32, p) * D;
        const hipR = V(-0.14, ky + T1 * Math.cos(a), kz + T1 * Math.sin(a));
        const pel = V(hipR.x + 0.0913, hipR.y, hipR.z);
        const t = new Torso(pel, lerp(80, 86, p));
        return {
          root: t.root,
          spine: { f: lerp(2, -3, p) },
          neck: { f: -10 },
          arms: {
            L: { g: V(0.14, MAT_T, 0.37), flat: [V(0.06, 0, 1).normalize(), DOWN], rad: 0, spread: 4, pole: V(0.5, 0.2, -1) },
            R: { g: V(-0.22, MAT_T, 0.37), flat: [V(-0.06, 0, 1).normalize(), DOWN], rad: 0, spread: 4, pole: V(-0.5, 0.2, -1) },
          },
          legs: {
            // Left leg extended straight laterally with foot planted flat on mat
            L: { p: V(0.75, MAT_T, -0.20), r: [0, 6, 0], pole: V(0.25, 0.65, 0.72) },
            R: { u: V(0, -Math.cos(a), -Math.sin(a)), f: V(0, 0.02, -1), pole: Z, ank: 66 },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 4E. Loaded Goblet Kettlebell Squat Pry ----
  if (kind === 'gobletPry') {
    const w = 0.25;
    const kb = k.kettlebell();
    return {
      stretch: 0, mobility: true, joint: 'hip',
      pose: (p) => {
        const h = hipFrom(lerp(26, 35, p), lerp(92, 108, p), { out: lerp(26, 46, p) });
        const t = new Torso(h, lerp(24, 30, p));
        const pose = { root: t.root, spine: { f: lerp(-3, -9, p) }, neck: { look: 2 } };
        const T = trunk(k, pose);
        // Classic goblet horn grip at chest; elbows pry smoothly outward inside knees
        const c = T.at('thorax', 0.064, 1.335, 0.232);
        return {
          ...pose,
          arms: {
            L: {
              g: c,
              a: T.dir('thorax', -0.16, 1, 0.02),
              pole: T.dir('thorax', lerp(0.55, 0.92, p), -0.95, lerp(-0.08, 0.14, p)),
              rad: 0.0165,
              gird: { pro: lerp(2, -8, p) },
            },
          },
          legs: { L: { p: V(w, 0, 0.107), r: [0, 18, 0], pole: V(lerp(0.45, 0.80, p), 0.15, 1) } },
        };
      },
      sync: (rig) => {
        const c = midGrip(rig, V()), g = grips(rig, 0.0165)[0];
        place(kb, c.addScaledVector(g.a, 0.032), X, g.a);
      },
      load: handLoad,
    };
  }

  // ---- 4C. Deep Squat Single-Arm Thoracic Sky Rotation ----
  const w = 0.25;
  const h = hipFrom(34, 108, { out: 34 });
  return {
    stretch: 0, mobility: true, side: 0, joint: 'spine',
    pose: (p) => {
      const t = new Torso(h, lerp(44, 38, p));
      const uL = mixDir(V(0.14, -0.82, 0.55), V(0.54, 0.83, 0.10), p);
      const fL = mixDir(V(-0.18, -0.45, 0.87), V(0.46, 0.88, 0.10), p);
      return {
        root: t.root,
        spine: { f: lerp(2, -8, p), r: lerp(-10, 56, p) },
        neck: { f: -4, r: lerp(-6, 36, p) },
        arms: {
          L: { u: uL, f: fL, pole: V(0.35, -0.2, -1), pron: lerp(95, 35, p), curl: 0.06, thumb: 0.1, gird: { pro: lerp(10, -14, p) } },
          R: { g: V(-0.22, 0.16, 0.16), flat: [V(-0.2, -0.7, 0.7).normalize(), V(-0.85, -0.5, 0).normalize()], rad: 0, curl: 0.2, pole: V(-0.85, -0.2, -0.4) },
        },
        legs: { L: { p: V(w, 0, 0.107), r: [0, 16, 0], pole: V(0.60, 0.15, 1) } },
      };
    },
    load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: DOWN }),
  };
}

// =============================================================================
// 5. HINGE & POSTERIOR-CHAIN MOBILITY ('jefferson' | 'pancake' | 'goodMorning' | 'activeLegLower')
// =============================================================================

export function mobHingeMob(k, { kind = 'jefferson' } = {}) {
  // ---- 5A. Segmental Elevated Jefferson Curl ----
  if (kind === 'jefferson') {
    const boxH = 0.18;
    k.add(rbox(0.56, boxH - 0.01, 0.44, 0.012, 2), 'wood', { p: [0, (boxH - 0.01) / 2, 0.05] });
    k.add(rbox(0.54, 0.012, 0.42, 0.004, 1), 'rubber', { p: [0, boxH - 0.006, 0.05] });
    const bar = k.barbell({ plates: [0.085], len: 1.36 });

    return {
      stretch: 0, mobility: true, joint: 'spine',
      pose: (p) => {
        // Sequential top-down roll: neck -> upper thoracic -> mid -> lumbar -> hip fold
        const sNeck = smooth(0.00, 0.28, p);
        const sThor = smooth(0.10, 0.48, p);
        const sMid = smooth(0.22, 0.65, p);
        const sLow = smooth(0.34, 0.80, p);
        const sHip = smooth(0.42, 1.00, p);

        const h = hipFrom(lerp(2, 4, sHip), lerp(3, 10, sHip), { out: 6, y: boxH });
        const t = new Torso(h, lerp(0, 62, sHip));
        const pose = {
          root: t.root,
          spine: { f: 0, w: [lerp(0, 17, sLow), lerp(0, 19, sMid), lerp(0, 20, sMid), lerp(0, 18, sThor)] },
          neck: { f: lerp(0, 38, sNeck) },
        };
        const T = trunk(k, pose);
        const sh = T.at('thorax', 0.17, PEL + SHO, 0);
        const reach = 0.565;
        let gy = sh.y - reach, gz = sh.z + 0.02;
        for (let i = 0; i < 4; i++) {
          gz = Math.max(clearLegs(h, gy, 0.028), sh.z + 0.01);
          gy = Math.max(0.105, sh.y - Math.sqrt(Math.max(0.04, reach * reach - (0.21 - sh.x) ** 2 - (gz - sh.z) ** 2)));
        }
        return {
          ...pose,
          arms: { L: { g: V(0.21, gy, gz), a: V(-1, 0, 0), pole: V(0.35, 0, -1), rad: 0.0145, gird: { pro: lerp(0, 10, sThor) } } },
          legs: { L: { p: V(0.12, boxH, 0.107), r: [0, 2, 0] } },
        };
      },
      sync: (rig) => holdBar(bar, rig),
      load: handLoad,
    };
  }

  // ---- 5B. Seated Wide-Straddle Loaded Pancake Forward Fold ----
  if (kind === 'pancake') {
    mat(k, 0.10, 1.45, 1.75);
    const R0 = 0.125, pl = k.part();
    k.plate(R0, 0.032, 0, pl);
    const straddleU = V(0.74, -0.02, 0.67).normalize();
    return {
      stretch: 0, mobility: true, joint: 'hip',
      pose: (p) => {
        const t = new Torso(V(0, 0.108, -0.18), lerp(4, 66, p));
        const pose = { root: t.root, spine: { f: lerp(-2, 12, p) }, neck: { f: lerp(0, -8, p) } };
        const T = trunk(k, pose);
        const c = T.at('thorax', 0, 1.32, 0.25);
        c.y = Math.max(0.16, c.y);
        const n = T.dir('thorax', 0, 0.15, 1);
        const arm = (sx) => ({
          g: c.clone().add(V(sx * R0, 0, 0)),
          flat: [n.clone(), V(-sx, 0, 0)],
          plate: 0.032,
          pole: T.dir('thorax', sx * 0.75, -0.85, -0.25),
        });
        return {
          ...pose,
          arms: { L: arm(1), R: arm(-1) },
          legs: { L: { u: straddleU, f: straddleU, pole: Y, ank: -12 } },
        };
      },
      sync: (rig) => {
        const g = grips(rig, 0);
        const c = g[0].g.clone().add(g[1].g).multiplyScalar(0.5);
        const q = rig.q[rig.idx.thorax];
        place(pl, c, V(0, 0.15, 1).normalize().applyQuaternion(q), V(0, 1, 0).applyQuaternion(q));
      },
      load: handLoad,
    };
  }

  // ---- 5C. Seated Straddle Good Morning (light bar/dowel) ----
  if (kind === 'goodMorning') {
    const H = 0.44;
    mobBench(k, { x: 0, z: -0.08, H, w: 0.44, d: 0.86 });
    const stick = dowel(k, 1.42);
    return {
      stretch: 0, mobility: true, joint: 'hip',
      pose: (p) => {
        const t = new Torso(V(0, H + SEAT - SINK, -0.04), lerp(2, 62, p));
        const pose = { root: t.root, spine: { f: -3 }, neck: { f: lerp(0, -14, p) } };
        const B = trunk(k, pose).at('thorax', 0, 1.496, -0.106);
        return {
          ...pose,
          arms: { L: { g: V(0.38, B.y, B.z), a: V(-1, 0, 0), pole: t.dir(0.15, -1, -0.35), ext: 16, rad: 0.0145, gird: { pro: -12 } } },
          legs: { L: { p: V(0.42, 0, 0.36), r: [0, 24, 0], pole: V(0.75, 0.55, 1) } },
        };
      },
      sync: (rig) => holdBar(stick, rig),
      load: handLoad,
    };
  }

  // ---- 5E. Alternating Standing Elephant Walk (continuous smooth loop) ----
  if (kind === 'elephantWalk') {
    const blkH = 0.22, blkZ = 0.42;
    k.add(rbox(0.52, blkH - 0.01, 0.26, 0.010, 2), 'wood', { p: [0, (blkH - 0.01) / 2, blkZ] });
    k.add(rbox(0.50, 0.012, 0.24, 0.004, 1), 'rubber', { p: [0, blkH - 0.006, blkZ] });
    const swVal = (p) => Math.sin(wrap01(p) * Math.PI * 2);

    return {
      stretch: 0, mobility: true, oneWay: true, continuous: true, linear: true, dur: 4.8, joint: 'hip',
      pose: (p) => {
        const s = swVal(p); // +1: Left knee straight + Right knee bent; -1: Right straight + Left bent
        const lBend = Math.max(0, -s);
        const rBend = Math.max(0, s);
        // Roll around WORLD Z so the straight-leg hip lifts directly up to lock knee straight while bent hip drops
        const worldRoll = 11 * s;
        const yawDeg = -10 * s;
        const qPel = new Quaternion().setFromAxisAngle(Z, worldRoll * D).multiply(euler([124, yawDeg, 0]));
        const pel = V(0.02 * s, 0.912 + 0.010 * Math.abs(s), -0.015);
        const lPitch = 28 * lBend;
        const rPitch = 28 * rBend;
        return {
          root: { p: pel, q: qPel },
          spine: { f: 8, r: -yawDeg * 0.55 },
          neck: { f: 6 },
          arms: {
            L: { g: V(0.19, blkH, blkZ), flat: [V(0.06, 0, 1).normalize(), DOWN], rad: 0, spread: 4, pole: V(0.70, 0.45, -0.55) },
            R: { g: V(-0.19, blkH, blkZ), flat: [V(-0.06, 0, 1).normalize(), DOWN], rad: 0, spread: 4, pole: V(-0.70, 0.45, -0.55) },
          },
          legs: {
            L: rollFoot(V(0.14, 0, 0.107), lPitch, 2, { pole: V(0.05, 0.12, 1) }),
            R: rollFoot(V(-0.14, 0, 0.107), rPitch, -2, { pole: V(-0.05, 0.12, 1) }),
          },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
      sideOf: (p) => {
        const s = swVal(p);
        return [0.55 + 0.45 * Math.max(0, s), 0.55 + 0.45 * Math.max(0, -s)];
      },
    };
  }

  // ---- 5F. Seated Pike Compression Lift-Off ----
  if (kind === 'pikeLiftoff') {
    mat(k, 0.14, 1.85, 0.96);
    return {
      stretch: 0, mobility: true, joint: 'hip',
      pose: (p) => {
        const t = new Torso(V(0, 0.114, -0.22), lerp(24, 30, p));
        const legAng = lerp(-1.4, 13.5, p) * D;
        const u = V(0.03, Math.sin(legAng), Math.cos(legAng)).normalize();
        return {
          root: t.root,
          spine: { f: lerp(12, 16, p) },
          neck: { f: lerp(4, 8, p) },
          arms: {
            // Palms planted flat on mat beside mid-thighs to anchor active compression
            L: { g: V(0.24, MAT_T, 0.22), flat: [V(0.08, 0, 0.996).normalize(), DOWN], rad: 0, spread: 4, pole: V(0.45, 0.35, -1), gird: { pro: lerp(6, 12, p), el: -4 } },
          },
          legs: { L: { u, f: u, pole: Y, ank: lerp(24, 42, p) } },
        };
      },
      load: (rig) => ({ at: rig.joint('ankle', 0), dir: DOWN }),
    };
  }

  // ---- 5G. Half-Kneeling Straight-Leg Hamstring PAILs/RAILs Hinge ----
  if (kind === 'hamPails') {
    mat(k, 0.08, 1.75, 0.88);
    const ky = 0.070, kz = -0.24;
    const aR = 2 * D;
    const pel = V(0, ky + T1 * Math.cos(aR), kz + T1 * Math.sin(aR));
    // Left heel pinned solidly on mat with toes actively pulled back toward shin & knee softly locked straight
    const rL = [-34, 0, 0];
    const heelL = V(0.13, MAT_T + 0.002, 0.522);
    const ballL = ballFromHeel(heelL, rL);
    return {
      stretch: 0, mobility: true, side: 0, joint: 'hip',
      pose: (p) => {
        // Pure anterior pelvic tilt + long neutral spine hinging cleanly over straight locked front leg
        const t = new Torso(pel, lerp(8, 56, p));
        return {
          root: t.root,
          spine: { f: lerp(-2, -4, p) },
          neck: { look: lerp(0, -14, p) },
          arms: { L: 'hip' },
          legs: {
            L: { p: ballL, r: rL, toe: -34, pole: V(0.05, 0.25, 1) },
            R: { u: V(-0.02, -Math.cos(aR), -Math.sin(aR)), f: V(0, 0.02, -1), pole: Z, ank: 66 },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('ankle', 0), dir: DOWN, ground: true }),
    };
  }

  // ---- 5H. Supine Banded Hamstring & Nerve Floss (knee extension + ankle pump) ----
  if (kind === 'bandHamFloss') {
    mat(k, 0.06, 1.95, 0.92);
    const t = new Torso(V(0, BACK + MAT_T, 0.06), -90);
    const band = new Flex(k, 0.0075, 'rope');
    const uR = V(-0.05, -0.025, 0.999).normalize();

    return {
      stretch: 0, mobility: true, side: 0, joint: 'knee',
      pose: (p) => {
        // Left thigh held steady near vertical (~80°); knee smoothly extends 54° -> 4° while ankle pumps PF -> DF
        const thAng = lerp(78, 84, p) * D;
        const bend = lerp(54, 4, p) * D;
        const uL = V(0.03, Math.sin(thAng), Math.cos(thAng)).normalize();
        const fL = V(0.03, Math.sin(thAng - bend), Math.cos(thAng - bend)).normalize();
        // Hands anchor band ends steadily above chest with upper arms grounded quietly on mat
        const hy = lerp(0.37, 0.42, p);
        const hz = lerp(-0.14, -0.10, p);
        return {
          root: t.root,
          spine: { f: 3 },
          neck: { f: 4 },
          arms: {
            L: { g: V(0.20, hy, hz), a: V(-0.96, 0.05, 0.25).normalize(), pole: V(0.55, -0.82, -0.15), rad: 0.014 },
            R: { g: V(-0.14, hy, hz), a: V(0.96, 0.05, 0.25).normalize(), pole: V(-0.55, -0.82, -0.15), rad: 0.014 },
          },
          legs: {
            L: { u: uL, f: fL, pole: V(0, 0.2, -1), ank: lerp(26, -22, p) },
            R: { u: uR, f: uR, pole: Y, ank: -8 },
          },
        };
      },
      sync: (rig) => {
        const g = grips(rig, 0.014);
        const ank = rig.joint('ankle', 0);
        const toes = rig.joint('toes', 0);
        const footMid = ank.clone().lerp(toes, 0.65);
        const out = footMid.clone().add(V(0.042, -0.01, 0.01));
        const inn = footMid.clone().add(V(-0.042, -0.01, 0.01));
        band.set([
          g[0].g.clone(),
          g[0].g.clone().lerp(out, 0.5),
          out,
          footMid.clone().add(V(0, -0.02, 0.02)),
          inn,
          g[1].g.clone().lerp(inn, 0.5),
          g[1].g.clone(),
        ]);
      },
      load: (rig) => {
        const foot = rig.joint('toes', 0);
        const mid = midGrip(rig);
        return { at: foot.clone(), dir: mid.clone().sub(foot).normalize() };
      },
    };
  }

  // ---- 5D. Supine Active Straight-Leg Raise / Lower ----
  mat(k, 0.06, 1.95, 0.90);
  const t = new Torso(V(0, BACK + MAT_T, 0.06), -90);
  const hand = { g: V(0.30, MAT_T, 0.08), flat: [V(-0.15, 0, 1).normalize(), DOWN], rad: 0, spread: 4, pole: V(1, 0.25, -0.1) };
  return {
    stretch: 0, mobility: true, side: 0, joint: 'hip',
    pose: (p) => {
      const ang = lerp(12, 86, p) * D;
      const uL = V(0.03, Math.sin(ang), Math.cos(ang)).normalize();
      const uR = V(-0.05, -0.035, 0.999).normalize();
      return {
        root: t.root,
        spine: { f: 4 },
        neck: { f: 4 },
        arms: { L: hand },
        legs: {
          L: { u: uL, f: uL, pole: Y, ank: -14 },
          R: { u: uR, f: uR, pole: Y, ank: -8 },
        },
      };
    },
    load: (rig) => ({ at: rig.joint('ankle', 0), dir: DOWN }),
  };
}

// =============================================================================
// 6. ANKLE, CALF & SHIN MOBILITY ('pailsRails' | 'soleusWall' | 'gastrocDrive' | 'shinKneel')
// =============================================================================

export function mobAnkleMob(k, { kind = 'pailsRails' } = {}) {
  // ---- 6A. Half-Kneeling Ankle Dorsiflexion PAILs/RAILs (heel firmly planted) ----
  if (kind === 'pailsRails') {
    mat(k, -0.26, 1.25, 0.84);
    const ky = 0.070, kz = -0.26;
    const fZ = 0.36; // front left foot ball z (heel glued flat at y = 0)
    return {
      stretch: 0, mobility: true, side: 0, joint: 'ankle',
      pose: (p) => {
        const aR = lerp(4, 38, p) * D;
        const hip = V(0, ky + T1 * Math.cos(aR), kz + T1 * Math.sin(aR));
        const t = new Torso(hip, lerp(16, 28, p));
        // Guide hands rest comfortably on distal front thigh/knee well within arm reach
        const knZ = lerp(0.16, 0.36, p);
        const knY = lerp(0.55, 0.45, p);
        return {
          root: t.root,
          spine: { f: -2 },
          neck: { look: lerp(-4, -12, p) },
          arms: {
            L: { g: V(0.14, knY + 0.03, knZ), flat: [V(-0.1, -0.35, 0.93).normalize(), DOWN], rad: 0, curl: 0.14, pole: V(0.75, -0.5, -0.4) },
            R: { g: V(0.06, knY + 0.04, knZ - 0.06), flat: [V(0.45, -0.3, 0.84).normalize(), DOWN], rad: 0, curl: 0.14, pole: V(-0.65, -0.5, -0.4) },
          },
          legs: {
            L: { p: V(0.13, 0, fZ), r: [0, 0, 0], pole: V(0.04, 0.2, 1) },
            R: { u: V(0.02, -Math.cos(aR), -Math.sin(aR)), f: V(0, 0.02, -1), pole: Z, ank: 66 },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('knee', 0), dir: DOWN, ground: true }),
    };
  }

  // ---- 6B. Split-Stance Bent-Knee Soleus Wall Drive ----
  if (kind === 'soleusWall') {
    const wallZ = 0.62;
    wall(k, 0, wallZ + 0.03, { w: 1.25, h: 2.12, d: 0.06 });
    return {
      stretch: 0, mobility: true, side: 0, joint: 'ankle',
      pose: (p) => {
        const hip = V(0, lerp(0.82, 0.64, p), lerp(-0.02, 0.10, p));
        const t = new Torso(hip, lerp(14, 24, p));
        return {
          root: t.root,
          spine: { f: -2 },
          neck: { f: -6 },
          arms: { L: { g: V(0.24, lerp(1.34, 1.22, p), wallZ), flat: [Y, Z], rad: 0, spread: 4, pole: V(0.65, -0.55, -0.4) } },
          legs: {
            L: { p: V(0.14, 0, -0.16), r: [0, 0, 0], pole: V(0.04, 0.15, 1) },
            R: { p: V(-0.14, 0, 0.30), r: [0, -2, 0], pole: V(-0.04, 0.25, 1) },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('ankle', 0), dir: V(0, -0.3, -0.95).normalize(), ground: true }),
    };
  }

  // ---- 6C. Split-Stance Straight-Rear-Knee Gastroc Active Heel Pulse ----
  if (kind === 'gastrocDrive') {
    const wallZ = 0.68;
    wall(k, 0, wallZ + 0.03, { w: 1.25, h: 2.12, d: 0.06 });
    const rearBall = V(0.14, 0, -0.40);
    const R = LEG - 0.008;
    return {
      stretch: 0, mobility: true, side: 0, joint: 'ankle',
      pose: (p) => {
        // Heel lowers smoothly from +16° active pulse to 0° flat while rear knee stays straight
        const pitch = lerp(16, 0, p);
        const ank = rolledAnkle(rearBall, pitch, 0);
        const hipZ = lerp(-0.04, 0.08, p);
        const dx = 0.0913 - ank.x;
        const hipY = ank.y + Math.sqrt(Math.max(0.25, R * R - dx * dx - (hipZ - ank.z) ** 2));
        const t = new Torso(V(0, hipY, hipZ), lerp(20, 30, p));
        return {
          root: t.root,
          spine: { f: -2 },
          neck: { f: -8 },
          arms: { L: { g: V(0.24, lerp(1.36, 1.26, p), wallZ), flat: [Y, Z], rad: 0, spread: 4, pole: V(0.65, -0.55, -0.4) } },
          legs: {
            L: rollFoot(rearBall, pitch, 0, { pole: V(0.04, 0.1, 1) }),
            R: { p: V(-0.14, 0, 0.30), r: [0, -2, 0], pole: V(-0.04, 0.25, 1) },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('ankle', 0), dir: V(0, -0.4, -0.92).normalize(), ground: true }),
    };
  }

  // ---- 6E. Seated Isolated 360° Ankle CARs (continuous smooth loop) ----
  if (kind === 'ankleCars') {
    const H = 0.46;
    mobBench(k, { x: 0, z: -0.06, H, w: 0.56, d: 0.44 });
    const t = new Torso(V(0, H + SEAT - SINK, -0.04), 16);
    const ankL = V(0.14, 0.30, 0.58); // elevated ankle held rock-steady in space
    const poseBase = { root: t.root, spine: { f: 8 }, neck: { look: -16 } };
    // Hands clasp smoothly around mid-distal left thigh to lock shin motionless (comfortably within arm reach)
    const thL = V(0.14, 0.54, 0.22);

    return {
      stretch: 0, mobility: true, oneWay: true, continuous: true, linear: true, dur: 4.8, side: 0, joint: 'ankle',
      pose: (p) => {
        const th = wrap01(p) * Math.PI * 2;
        // True 3D 360° circumduction: DF (-24°) -> Inversion -> PF (+44°) -> Eversion -> DF
        const pitch = 10 - 34 * Math.cos(th);
        const yaw = 18 * Math.sin(th);
        const roll = 24 * Math.sin(th);
        const rFoot = [pitch, yaw, roll];
        return {
          ...poseBase,
          arms: {
            L: { g: V(thL.x + 0.065, thL.y - 0.02, thL.z), flat: [V(-0.35, -0.55, 0.76).normalize(), V(-0.92, 0.36, 0.14).normalize()], rad: 0, curl: 0.24, pole: V(0.65, -0.5, -0.4) },
            R: { g: V(thL.x - 0.075, thL.y - 0.01, thL.z - 0.02), flat: [V(0.45, -0.45, 0.77).normalize(), V(0.90, 0.40, 0.16).normalize()], rad: 0, curl: 0.24, pole: V(-0.55, -0.5, -0.4) },
          },
          legs: {
            L: { p: ballFromAnkleE(ankL, rFoot), r: rFoot, toe: 0, pole: V(0.08, 0.85, 0.52) },
            R: { p: V(-0.17, 0, 0.38), r: [0, -6, 0], pole: V(-0.12, 0.65, 0.75) },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('toes', 0), dir: DOWN }),
    };
  }

  // ---- 6F. Elevated-Toe Gastroc-Hamstring Hinge (bilateral slant wedge step) ----
  if (kind === 'slantGastroc') {
    const slopeDeg = 24;
    const slopeRad = slopeDeg * D;
    const heelL = V(0.15, 0.002, 0.06);
    const rL = [-slopeDeg, 0, 0];
    const ballL = ballFromHeel(heelL, rL);
    const ankL = ankleFromBall(ballL, rL);
    // Grounded wide wooden/rubber bilateral slant wedge aligned flush beneath both elevated forefeet (y >= 0)
    const wedgeLen = 0.195;
    const midZ = heelL.z + 0.112 * Math.cos(slopeRad);
    const midY = 0.006 + 0.112 * Math.sin(slopeRad);
    const topThick = 0.014;
    const nUp = V(0, Math.cos(slopeRad), -Math.sin(slopeRad));
    k.add(rbox(0.58, topThick, wedgeLen, 0.004, 2), 'rubber', {
      p: [0, midY - nUp.y * (topThick / 2), midZ - nUp.z * (topThick / 2)],
      r: [-slopeDeg, 0, 0],
    });
    const backH = Math.max(0.02, 0.19 * Math.cos(slopeRad) * Math.tan(slopeRad) - 0.008);
    k.add(rbox(0.54, backH, 0.068, 0.005, 2), 'wood', { p: [0, backH / 2, heelL.z + 0.165] });
    k.add(rbox(0.54, backH * 0.48, 0.068, 0.005, 2), 'wood', { p: [0, backH * 0.24, heelL.z + 0.105] });

    const R = LEG - 0.004;
    return {
      stretch: 0, mobility: true, joint: 'ankle',
      pose: (p) => {
        // Both heels grounded, both knees softly locked straight while hips push cleanly back in a flat-back hinge
        const hipZ = lerp(0.04, -0.20, p);
        const dx = 0.0913 - ankL.x;
        const hipY = ankL.y + Math.sqrt(Math.max(0.25, R * R - dx * dx - (hipZ - ankL.z) ** 2));
        const t = new Torso(V(0, hipY, hipZ), lerp(5, 58, p));
        const pose = { root: t.root, spine: { f: -3 }, neck: { look: lerp(0, -14, p) } };
        const T = trunk(k, pose);
        const shL = T.at('thorax', 0.17, PEL + SHO, 0);
        const gL = mix(V(0.18, hipY - 0.06, hipZ + 0.12), V(0.18, 0.54, 0.06), p);
        const dL = gL.clone().sub(shL);
        if (dL.length() > 0.56) gL.copy(shL).addScaledVector(dL.normalize(), 0.56);
        return {
          ...pose,
          arms: {
            L: { g: gL, flat: [V(-0.1, -0.82, 0.56).normalize(), V(-0.92, -0.22, -0.32).normalize()], rad: 0, curl: 0.10, pole: V(0.75, -0.2, -0.6) },
          },
          legs: {
            L: { p: ballL, r: rL, toe: -slopeDeg, pole: V(0.04, 0.15, 1) },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('ankle', 0), dir: DOWN, ground: true }),
    };
  }

  // ---- 6G. Mulligan Banded Ankle Talar-Glide Mobilization ----
  if (kind === 'bandGlide') {
    mat(k, -0.18, 1.38, 0.86);
    const ky = 0.070, kz = -0.26, fZ = 0.36;
    // Low band anchor post behind front left ankle (offset on +X so band runs cleanly past kneeling right leg)
    const ancX = 0.14, ancZ = -0.66, ancY = 0.088;
    post(k, ancX, ancZ, 0.38);
    const anc = V(ancX, ancY, ancZ + 0.02);
    const band = new Flex(k, 0.0085, 'rope');

    return {
      stretch: 0, mobility: true, side: 0, joint: 'ankle',
      pose: (p) => {
        // Heel stays glued flat to floor while knee drives smoothly forward against posterior talar band glide
        const aR = lerp(4, 40, p) * D;
        const hip = V(0, ky + T1 * Math.cos(aR), kz + T1 * Math.sin(aR));
        const t = new Torso(hip, lerp(16, 28, p));
        const knZ = lerp(0.16, 0.38, p);
        const knY = lerp(0.55, 0.44, p);
        return {
          root: t.root,
          spine: { f: -2 },
          neck: { look: lerp(-4, -12, p) },
          arms: {
            L: { g: V(0.14, knY + 0.03, knZ), flat: [V(-0.1, -0.35, 0.93).normalize(), DOWN], rad: 0, curl: 0.14, pole: V(0.75, -0.5, -0.4) },
            R: { g: V(0.06, knY + 0.04, knZ - 0.06), flat: [V(0.45, -0.3, 0.84).normalize(), DOWN], rad: 0, curl: 0.14, pole: V(-0.65, -0.5, -0.4) },
          },
          legs: {
            L: { p: V(0.13, 0, fZ), r: [0, 0, 0], pole: V(0.04, 0.2, 1) },
            R: { u: V(0.02, -Math.cos(aR), -Math.sin(aR)), f: V(0, 0.02, -1), pole: Z, ank: 66 },
          },
        };
      },
      sync: (rig) => {
        // Horizontal 2-strand band hugging right across the anterior talocrural ankle crease
        const ank = rig.joint('ankle', 0);
        const front = ank.clone().add(V(0, 0.008, 0.045));
        const out = ank.clone().add(V(0.048, 0.005, 0.01));
        const inn = ank.clone().add(V(-0.046, 0.005, 0.01));
        band.set([
          anc.clone().add(V(0.018, 0, 0)),
          out.clone().lerp(anc, 0.5).add(V(0.012, 0, 0)),
          out,
          front,
          inn,
          inn.clone().lerp(anc, 0.5).add(V(-0.012, 0, 0)),
          anc.clone().add(V(-0.018, 0, 0)),
        ]);
      },
      load: (rig) => {
        const ank = rig.joint('ankle', 0);
        return { at: ank.clone().add(V(0, 0.01, 0.04)), dir: anc.clone().sub(ank).normalize() };
      },
    };
  }

  // ---- 6H. Big-Toe / First-MTP Plantar Extension Kneeling Rock ----
  if (kind === 'toeRock') {
    mat(k, -0.10, 1.55, 0.84);
    const ky = 0.072;
    const toeZ = -0.36;
    return {
      stretch: 0, mobility: true, joint: 'ankle',
      pose: (p) => {
        // Both toes stay tucked flat on mat while heels tilt tall (68° -> 82°) and hips rock smoothly back onto heels
        const pitch = lerp(68, 82, p);
        const toe = onToes(0.11, MAT_T, toeZ, pitch, { pole: Z });
        const dy = toe.ankle.y - ky;
        const kz = toe.ankle.z + Math.sqrt(Math.max(0.04, T2 * T2 - dy * dy));
        // Keep hip-to-ankle distance safely above rig.js's 0.20 m IK minimum so toes remain 100% locked flat on mat
        const a = lerp(8, 52, p) * D;
        const pel = V(0, ky + T1 * Math.cos(a), kz - T1 * Math.sin(a));
        const t = new Torso(pel, lerp(4, 14, p));
        return {
          root: t.root,
          spine: { f: lerp(-2, 2, p) },
          neck: { look: 0 },
          arms: { L: 'hip' },
          legs: { L: toe.leg },
        };
      },
      load: (rig) => ({ at: rig.joint('toes', 0), dir: DOWN, ground: true }),
    };
  }

  // ---- 6I. Downward-Dog Alternating Calf Pedal (continuous smooth loop) ----
  if (kind === 'downDogPedal') {
    mat(k, 0.0, 1.95, 0.90);
    const swVal = (p) => Math.sin(wrap01(p) * Math.PI * 2);

    return {
      stretch: 0, mobility: true, oneWay: true, continuous: true, linear: true, dur: 5.2, joint: 'ankle',
      pose: (p) => {
        const s = swVal(p); // +1: Left heel pressed flat (straight leg) + Right knee pedaling bent; -1: mirror
        const lHeel = lerp(36, 0, 0.5 + 0.5 * s);
        const rHeel = lerp(36, 0, 0.5 - 0.5 * s);
        const worldRoll = 4.5 * s;
        const qPel = new Quaternion().setFromAxisAngle(Z, worldRoll * D).multiply(euler([134, 0, 0]));
        const pel = V(0.018 * s, 0.870, -0.24);
        return {
          root: { p: pel, q: qPel },
          spine: { f: -4 },
          neck: { f: 4 },
          arms: {
            L: { g: V(0.22, MAT_T, 0.47), flat: [V(0.06, 0, 1).normalize(), DOWN], rad: 0, spread: 4, pole: V(0.55, 0.25, -0.8) },
            R: { g: V(-0.22, MAT_T, 0.47), flat: [V(-0.06, 0, 1).normalize(), DOWN], rad: 0, spread: 4, pole: V(-0.55, 0.25, -0.8) },
          },
          legs: {
            L: rollFoot(V(0.14, MAT_T, -0.50), lHeel, 2, { pole: V(0.05, 0.25, 1) }),
            R: rollFoot(V(-0.14, MAT_T, -0.50), rHeel, -2, { pole: V(-0.05, 0.25, 1) }),
          },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
      sideOf: (p) => {
        const s = swVal(p);
        return [0.55 + 0.45 * Math.max(0, s), 0.55 + 0.45 * Math.max(0, -s)];
      },
    };
  }

  // ---- 6D. Kneeling Seated Tibialis / Ankle Plantarflexion Lean-Back Rock ----
  mat(k, -0.14, 1.65, 0.84);
  const ankPos = V(0.11, 0.064, -0.22);
  return {
    stretch: 0, mobility: true, joint: 'ankle',
    pose: (p) => {
      const aS = lerp(1.5, 13.5, p) * D;
      const kn = V(0.11, ankPos.y + T2 * Math.sin(aS), ankPos.z + T2 * Math.cos(aS));
      const aT = lerp(16, 10, p) * D;
      const hip = V(0, kn.y + T1 * Math.sin(aT), kn.z - T1 * Math.cos(aT));
      const t = new Torso(hip, lerp(-48, -56, p));
      const u = V(0.02, -Math.sin(aT), Math.cos(aT)).normalize();
      const f = V(0, -Math.sin(aS), -Math.cos(aS)).normalize();
      return {
        root: t.root,
        spine: { f: lerp(4, -6, p) },
        neck: { f: lerp(24, 30, p) },
        arms: {
          L: { g: V(0.23, MAT_T, -0.66), flat: [V(0.55, 0, 0.84).normalize(), DOWN], rad: 0, spread: 4, pole: V(0.35, 0.3, -1) },
        },
        legs: { L: { u, f, pole: Z, ank: lerp(68, 76, p) } },
      };
    },
    load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
  };
}

// =============================================================================
// 7. HIP FLEXOR, GROIN & QUAD MOBILITY ('couch' | 'wgs' | 'frogRock' | 'quadReach')
// =============================================================================

export function mobHipFlexor(k, { kind = 'couch' } = {}) {
  // ---- 7A. Active Couch Stretch (rear foot elevated on bench + PPT) ----
  if (kind === 'couch') {
    const H = 0.42;
    mat(k, -0.05, 1.30, 0.84);
    mobBench(k, { x: 0, z: -0.74, H, w: 0.68, d: 0.42 });
    const ky = 0.070, kz = -0.22;
    return {
      stretch: 0, mobility: true, side: 0, joint: 'hip',
      pose: (p) => {
        const a = lerp(8, 28, p) * D;
        const hip = V(0, ky + T1 * Math.cos(a), kz + T1 * Math.sin(a));
        const t = new Torso(hip, lerp(18, -4, p));
        return {
          root: t.root,
          spine: { f: lerp(4, -6, p) },
          neck: { look: 2 },
          arms: {
            // Reach left arm overhead as hips open into posterior pelvic tilt
            L: {
              u: mixDir(V(0.22, -0.82, 0.52), V(0.10, 0.98, 0.14), p),
              f: mixDir(V(0.12, -0.60, 0.78), V(0.06, 0.99, 0.08), p),
              pole: V(0.5, 0, -1), pron: lerp(70, 55, p), curl: 0.10, gird: { up: 12 * p, el: 8 * p },
            },
            R: 'thigh',
          },
          legs: {
            // Left rear leg: knee grounded at (0.11, 0.070, -0.22), shin angles up onto bench pad
            L: { u: V(0.02, -Math.cos(a), -Math.sin(a)), f: V(0, 0.80, -0.60).normalize(), pole: Z, ank: 62 },
            R: { p: V(-0.16, 0, 0.46), r: [0, -2, 0], pole: V(-0.04, 0.25, 1) },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 7B. World's Greatest Stretch (deep lunge + elbow-to-instep + sky rotation) ----
  if (kind === 'wgs') {
    mat(k, -0.06, 1.95, 0.92);
    const rearToe = onToes(-0.14, MAT_T, -0.68, 76, { pole: V(-0.04, -0.35, 1) });
    return {
      stretch: 0, mobility: true, side: 0, joint: 'hip',
      pose: (p) => {
        const t = new Torso(V(0, lerp(0.41, 0.43, p), -0.04), lerp(72, 66, p));
        // Left arm transitions from elbow-to-instep (p=0) to tall thoracic sky reach (p=1)
        const uInstep = V(-0.10, -0.94, 0.32).normalize();
        const fInstep = V(-0.24, -0.28, 0.92).normalize();
        const uSky = V(0.52, 0.84, 0.12).normalize();
        const fSky = V(0.44, 0.89, 0.10).normalize();
        const uMid = V(0.45, -0.50, 0.74).normalize();
        const fMid = V(0.35, -0.20, 0.91).normalize();
        const uL = p < 0.45 ? mixDir(uInstep, uMid, smooth(0, 0.45, p)) : mixDir(uMid, uSky, smooth(0.45, 1, p));
        const fL = p < 0.45 ? mixDir(fInstep, fMid, smooth(0, 0.45, p)) : mixDir(fMid, fSky, smooth(0.45, 1, p));

        return {
          root: t.root,
          spine: { f: lerp(8, -6, p), r: lerp(-20, 58, p) },
          neck: { f: -8, r: lerp(-10, 36, p) },
          arms: {
            R: { g: V(-0.15, MAT_T, 0.44), flat: [V(-0.04, 0, 1).normalize(), DOWN], rad: 0, spread: 4, pole: V(-0.55, 0.2, -1) },
            L: { u: uL, f: fL, pole: V(0.3, -0.2, -1), pron: lerp(110, 40, p), curl: 0.08, thumb: 0.1, gird: { pro: lerp(12, -16, p) } },
          },
          legs: {
            L: { p: V(0.18, MAT_T, 0.44), r: [0, 4, 0], pole: V(0.12, 0.25, 1) },
            R: rearToe.leg,
          },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 7C. Quadruped Wide-Knee Frog Adductor Rocks ----
  if (kind === 'frogRock') {
    mat(k, -0.06, 1.65, 1.55);
    const kx = 0.38, ky = 0.070, kz = -0.22;
    const dx = kx - 0.0913;
    const rYZ = Math.sqrt(T1 * T1 - dx * dx);
    return {
      stretch: 0, mobility: true, joint: 'hip',
      pose: (p) => {
        const th = lerp(16, -40, p) * D;
        const hip = V(0, ky + rYZ * Math.cos(th), kz + rYZ * Math.sin(th));
        const t = new Torso(hip, lerp(78, 86, p));
        const u = V(dx, ky - hip.y, kz - hip.z).normalize();
        const f = V(0.08, 0.02, -0.996).normalize();
        return {
          root: t.root,
          spine: { f: lerp(2, -4, p) },
          neck: { f: -10 },
          arms: {
            L: { g: V(0.20, MAT_T, 0.34), flat: [V(0.06, 0, 1).normalize(), DOWN], rad: 0, spread: 4, pole: V(0.55, 0.2, -1) },
          },
          legs: { L: { u, f, pole: V(0.2, -0.6, 1), ank: -14 } },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 7E. Half-Kneeling Active Quad Heel Pull (hands-free active hamstring heel-to-glute curl) ----
  if (kind === 'quadPull') {
    mat(k, 0.02, 1.48, 0.88);
    const ky = 0.070, kz = -0.20;
    return {
      stretch: 0, mobility: true, side: 0, joint: 'hip',
      pose: (p) => {
        // Left rear knee grounded on mat; pelvis locked in posterior pelvic tilt while hamstring actively curls heel to glute
        const a = lerp(12, 24, p) * D;
        const hip = V(0, ky + T1 * Math.cos(a), kz + T1 * Math.sin(a));
        const t = new Torso(hip, lerp(4, -2, p));
        // Rear shin actively curls hands-free from resting near mat (6°) all the way up to 96° tight to glute
        const sAng = lerp(6, 96, p) * D;
        const fL = V(0, Math.sin(sAng), -Math.cos(sAng)).normalize();
        return {
          root: t.root,
          spine: { f: lerp(2, -3, p) },
          neck: { look: 2 },
          arms: {
            L: 'hip',
            R: 'thigh',
          },
          legs: {
            L: { u: V(0.02, -Math.cos(a), -Math.sin(a)), f: fL, pole: Z, ank: lerp(62, 34, p) },
            R: { p: V(-0.15, MAT_T, 0.44), r: [0, -2, 0], pole: V(-0.04, 0.25, 1) },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('ankle', 0), dir: DOWN }),
    };
  }

  // ---- 7F. Half-Kneeling Posterior-Pelvic-Tilt Psoas Overhead Side-Reach ----
  if (kind === 'psoasReach') {
    mat(k, 0.04, 1.48, 0.90);
    const ky = 0.070, kz = -0.22;
    return {
      stretch: 0, mobility: true, side: 0, joint: 'hip',
      pose: (p) => {
        // Left rear knee grounded; glute drives pelvis forward in PPT while same-side left arm reaches tall & side-bends right
        const a = lerp(4, 24, p) * D;
        const hip = V(0, ky + T1 * Math.cos(a), kz + T1 * Math.sin(a));
        const t = new Torso(hip, lerp(4, -3, p), lerp(0, -6, p), 0);
        const uL = mixDir(V(0.20, 0.42, 0.88), V(-0.44, 0.89, 0.10), p);
        const fL = mixDir(V(0.12, 0.56, 0.82), V(-0.52, 0.85, 0.08), p);
        return {
          root: t.root,
          spine: { f: -2, l: lerp(0, -22, p), r: lerp(0, -6, p) },
          neck: { l: lerp(0, -8, p), look: 2 },
          arms: {
            L: { u: uL, f: fL, pole: V(0.35, 0.1, -0.92), pron: lerp(85, 62, p), curl: 0.06, thumb: 0.1, gird: { up: lerp(12, 26, p), el: lerp(4, 12, p) } },
            R: 'hip',
          },
          legs: {
            L: { u: V(0.02, -Math.cos(a), -Math.sin(a)), f: V(0, 0.02, -1), pole: Z, ank: 66 },
            R: { p: V(-0.15, MAT_T, 0.44), r: [0, -2, 0], pole: V(-0.04, 0.25, 1) },
          },
        };
      },
      load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: DOWN, ground: true }),
    };
  }

  // ---- 7D. Tall-Kneeling Reverse-Nordic Active Quad Lean-Back ----
  mat(k, -0.10, 1.48, 0.84);
  const ky = 0.072, kz = 0.12;
  return {
    stretch: 0, mobility: true, joint: 'knee',
    pose: (p) => {
      const a = lerp(4, 48, p);
      const h = V(0, ky + T1 * Math.cos(a * D), kz - T1 * Math.sin(a * D));
      const t = new Torso(h, -a + 2);
      const u = mixDir(V(0.18, -0.86, 0.48), V(0.14, 0.16, 0.97), p);
      const f = mixDir(V(0.10, -0.78, 0.62), V(0.08, 0.20, 0.97), p);
      return {
        root: t.root,
        spine: { f: 2 },
        neck: { f: lerp(2, 20, p) },
        arms: { L: { u, f, pole: V(0.45, -0.7, -0.4), pron: 90, curl: 0.10, thumb: 0.1 } },
        legs: { L: { u: V(0.03, -Math.cos(a * D), Math.sin(a * D)), f: V(0, 0.01, -1), pole: Z, ank: 66 } },
      };
    },
    load: (rig) => ({ at: rig.joint('thoracic'), dir: DOWN, ground: true }),
  };
}

// =============================================================================
// 8. ARM, ELBOW & WRIST MOBILITY ('bicepsOpen' | 'tricepsOverhead' | 'wristFlex' | 'wristExt')
// =============================================================================

export function mobArmMob(k, { kind = 'bicepsOpen' } = {}) {
  // ---- 8A. Behind-Back Shoulder Extension Biceps & Anterior-Delt Opener ----
  if (kind === 'bicepsOpen') {
    const s = stand({ w: 0.16, knee: 8 });
    const stick = dowel(k, 1.12);
    const sh = s.t.at(0.17, PEL + SHO, 0);
    return {
      stretch: 0, mobility: true, joint: 'shoulder',
      pose: (p) => {
        // Straight arms sweep backward along a clean circular arc around shoulder (r = 0.565)
        const ang = lerp(16, 56, p) * D;
        const gx = lerp(0.24, 0.25, p);
        const gy = sh.y - 0.565 * Math.cos(ang);
        const gz = sh.z - 0.565 * Math.sin(ang);
        return {
          root: s.t.root,
          spine: { f: lerp(-2, -10, p) },
          neck: { look: lerp(0, 4, p) },
          arms: {
            L: { g: V(gx, gy, gz), a: V(1, 0, 0), pole: V(0.25, 0.2, -1), rad: 0.0145, gird: { pro: lerp(-4, -18, p), el: -4 } },
          },
          legs: s.legs,
        };
      },
      sync: (rig) => holdBar(stick, rig),
      load: handLoad,
    };
  }

  // ---- 8B. Overhead Triceps Long-Head Active Elbow Opener ----
  if (kind === 'tricepsOverhead') {
    const s = stand({ w: 0.16, knee: 8 });
    const shL = s.t.at(0.17, PEL + SHO, 0);
    const uL = V(0.06, 0.96, 0.24).normalize();
    const elL = shL.clone().addScaledVector(uL, 0.292);
    return {
      stretch: 0, mobility: true, side: 0, joint: 'elbow',
      pose: (p) => {
        const flex = lerp(42, 142, p);
        const fL = rot(uL, V(-1, 0, 0), -flex).normalize();
        const guideG = elL.clone().add(V(-0.04, 0.035, 0.02));
        return {
          root: s.t.root,
          spine: { f: -2 },
          neck: { look: 0 },
          arms: {
            L: { u: uL, f: fL, pole: V(0.15, 0.2, 1), pron: 90, curl: 0.08, thumb: 0.1, gird: { up: 22, el: 12 } },
            R: { g: guideG, flat: [V(0.92, 0.36, -0.14).normalize(), V(0.25, -0.95, 0.15).normalize()], rad: 0, curl: 0.14, pole: V(-0.85, 0.45, 0.2) },
          },
          legs: s.legs,
        };
      },
      load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: DOWN }),
    };
  }

  // ---- 8C. Quadruped Tabletop Palms-Down Wrist Flexor Rocks ----
  if (kind === 'wristFlex') {
    mat(k, -0.06, 1.55, 0.90);
    const ky = 0.070, kz = -0.32;
    const handZ = 0.24;
    return {
      stretch: 0, mobility: true, joint: 'wrist',
      pose: (p) => {
        // Rock smoothly from hips back (neutral wrist) forward over palms (deep wrist extension)
        const a = lerp(-18, 12, p) * D;
        const hip = V(0, ky + T1 * Math.cos(a), kz + T1 * Math.sin(a));
        const t = new Torso(hip, lerp(86, 89, p));
        return {
          root: t.root,
          spine: { f: 1 },
          neck: { f: -10 },
          arms: {
            L: { g: V(0.18, MAT_T, handZ), flat: [V(0.12, 0, 0.99).normalize(), DOWN], rad: 0, spread: 5, pole: V(0.4, 0.2, -1), gird: { pro: 6 } },
          },
          legs: { L: { u: V(-0.02, -Math.cos(a), -Math.sin(a)), f: V(0, 0.02, -1), pole: Z, ank: 66 } },
        };
      },
      load: (rig) => ({ at: midGrip(rig), dir: DOWN, ground: true }),
    };
  }

  // ---- 8E. Standing Isolated 360° Wrist CARs (continuous smooth loop) ----
  if (kind === 'wristCars') {
    const s = stand({ w: 0.16, knee: 6 });
    const shL = s.t.at(0.17, PEL + SHO, 0);
    // Left elbow tucked cleanly at 90°, forearm pointing forward (+Z) with palm UP (supinated)
    const elL = shL.clone().add(V(0.03, -0.292, 0.04));
    const wrL = elL.clone().add(V(-0.01, 0.01, 0.245));
    const bracePos = elL.clone().lerp(wrL, 0.56).add(V(-0.015, -0.032, 0));

    return {
      stretch: 0, mobility: true, oneWay: true, continuous: true, linear: true, dur: 4.4, side: 0, joint: 'wrist',
      pose: (p) => {
        const th = wrap01(p) * Math.PI * 2;
        // True 2-DOF wrist circumduction: Flexion (+46°) <-> Extension (-46°), Radial (+22°) <-> Ulnar (-22°)
        const fe = 46 * Math.cos(th);
        const ru = 22 * Math.sin(th);
        const qTilt = new Quaternion()
          .setFromAxisAngle(Y, ru * D)
          .multiply(new Quaternion().setFromAxisAngle(X, -fe * D));
        const hd = V(0, 0, 1).applyQuaternion(qTilt).normalize();
        const hn = V(0, 1, 0).applyQuaternion(qTilt).normalize();
        // Keep wrist joint stationary while palm/fingers sweep full 360° circle
        const gL = wrL.clone().addScaledVector(hd, 0.044).addScaledVector(hn, 0.0155);
        return {
          root: s.t.root,
          spine: { f: -2 },
          neck: { look: -12 },
          arms: {
            L: { g: gL, flat: [hd, hn], rad: 0, curl: 0.08, spread: 3, pole: V(0.18, -0.95, -0.24) },
            // Right hand gently braces beneath left mid-forearm to isolate wrist motion
            R: { g: bracePos, flat: [V(0.92, 0.34, 0.18).normalize(), V(-0.22, 0.94, -0.25).normalize()], rad: 0, curl: 0.26, pole: V(-0.6, -0.6, -0.5) },
          },
          legs: s.legs,
        };
      },
      load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: DOWN }),
    };
  }

  // ---- 8F. Dowel Forearm Pronation / Supination Lever Glide ----
  if (kind === 'dowelForearm') {
    const s = stand({ w: 0.16, knee: 6 });
    const stick = dowel(k, 0.72, 0.014);
    const uL = V(0.12, -0.98, 0.16).normalize();
    const fL = V(-0.02, 0.05, 0.998).normalize();
    return {
      stretch: 0, mobility: true, side: 0, joint: 'wrist',
      pose: (p) => ({
        root: s.t.root,
        spine: { f: -2 },
        neck: { look: -8 },
        arms: {
          // Pure forearm rotation: full supination (-10°) -> neutral (76°) -> full pronation (162°)
          L: { u: uL, f: fL, pole: V(0.16, -0.96, -0.22), pron: lerp(-10, 162, p), curl: 0.95, rad: 0.014 },
          R: 'hip',
        },
        legs: s.legs,
      }),
      sync: (rig) => {
        const g = grips(rig, 0.014)[0];
        // Offset dowel along thumb axis (+g.a) so the long lever visibly sweeps 172° like a rehab mace
        const center = g.g.clone().addScaledVector(g.a, 0.22);
        place(stick, center, g.a, g.d);
      },
      load: (rig) => {
        const g = grips(rig, 0.014)[0];
        return { at: g.g.clone().addScaledVector(g.a, 0.42), dir: DOWN };
      },
    };
  }

  // ---- 8G. Wall Behind-Hip Biceps & Brachialis Opener (wall at -Z, view(52, 9)) ----
  if (kind === 'wallBiceps') {
    const wallZ = -0.445;
    wall(k, 0, wallZ - 0.03, { w: 1.32, h: 2.12, d: 0.06 });
    return {
      stretch: 0, mobility: true, side: 0, joint: 'shoulder',
      pose: (p) => {
        // Left palm anchored flat behind hip on -Z wall while chest rotates smoothly away to the right
        const z = lerp(-0.15, -0.06, p);
        const yaw = lerp(-2, -20, p);
        const t = new Torso(V(0, 0.895, z), lerp(2, 5, p), 0, yaw);
        return {
          root: t.root,
          spine: { f: lerp(-2, -8, p), r: lerp(0, -14, p) },
          neck: { r: lerp(0, -10, p), look: 2 },
          arms: {
            L: {
              g: V(0.26, 0.99, wallZ + 0.016),
              flat: [V(0.48, -0.877, 0).normalize(), V(0, 0, -1)],
              rad: 0, spread: 4,
              pole: V(0.32, 0.25, -0.92),
              gird: { pro: lerp(-6, -18, p), el: -4 },
            },
            R: 'hip',
          },
          legs: {
            L: { p: V(0.16, 0, 0.14), r: [0, 4, 0] },
            R: { p: V(-0.16, 0, -0.14), r: [0, -12, 0] },
          },
        };
      },
      load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: V(0, 0, -1) }),
    };
  }

  // ---- 8H. Reverse Tabletop Shoulder & Biceps Bridge ----
  if (kind === 'revTable') {
    mat(k, 0.04, 1.85, 1.00);
    return {
      stretch: 0, mobility: true, joint: 'shoulder',
      pose: (p) => {
        // Seated hands-behind-hips rising cleanly into a flat Reverse Tabletop opening biceps & anterior shoulders
        const hip = V(0, lerp(0.16, 0.50, p), lerp(0.04, 0.10, p));
        const t = new Torso(hip, lerp(-42, -85, p));
        return {
          root: t.root,
          spine: { f: lerp(4, -8, p) },
          neck: { f: lerp(14, 16, p) },
          arms: {
            // Palms planted flat behind hips with fingers angled outward-forward to open chest & keep wrists comfortable
            L: {
              g: V(0.24, MAT_T, -0.45),
              flat: [V(0.84, 0, 0.54).normalize(), DOWN],
              rad: 0, spread: 4,
              pole: V(0.32, 0.22, -0.92),
              gird: { pro: lerp(-6, -15, p), el: -5 },
            },
          },
          legs: {
            L: { p: V(0.18, MAT_T, 0.56), r: [0, 6, 0], pole: V(0.16, 1, 0.25) },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 8D. Quadruped Dorsal-Hand Wrist Extensor Rocks ----
  mat(k, -0.06, 1.55, 0.90);
  const ky = 0.070, kz = -0.32;
  const handZ = 0.26;
  return {
    stretch: 0, mobility: true, joint: 'wrist',
    pose: (p) => {
      // Gentle lean back with backs of hands resting on mat, palms facing UP and fingers pointing inward
      const a = lerp(4, -14, p) * D;
      const hip = V(0, ky + T1 * Math.cos(a), kz + T1 * Math.sin(a));
      const t = new Torso(hip, lerp(88, 86, p));
      return {
        root: t.root,
        spine: { f: 2 },
        neck: { f: -10 },
        arms: {
          L: { g: V(0.20, MAT_T + 0.032, handZ), flat: [V(-0.92, 0, 0.38).normalize(), Y], rad: 0, curl: 0.16, spread: 2, pole: V(0.45, 0.2, -1), gird: { pro: 5 } },
        },
        legs: { L: { u: V(-0.02, -Math.cos(a), -Math.sin(a)), f: V(0, 0.02, -1), pole: Z, ank: 66 } },
      };
    },
    load: (rig) => ({ at: midGrip(rig), dir: DOWN, ground: true }),
  };
}

// =============================================================================
// 9. CERVICAL / NECK MOBILITY ('cars' | 'chinGlide')
// =============================================================================

export function mobNeckCar(k, { kind = 'cars' } = {}) {
  const s = stand({ w: 0.15, knee: 6 });

  // ---- 9A. Standing Smooth 360° Cervical CARs (continuous smooth loop) ----
  if (kind === 'cars') {
    return {
      stretch: 0, mobility: true, oneWay: true, continuous: true, linear: true, dur: 5.0, joint: 'neck',
      pose: (p) => {
        const th = wrap01(p) * Math.PI * 2;
        return {
          root: s.t.root,
          spine: { f: -2 },
          neck: {
            f: 2 + 28 * Math.cos(th),
            l: 26 * Math.sin(th),
            r: 32 * Math.sin(th),
          },
          arms: {
            L: { u: V(0.18, -0.98, 0.02).normalize(), f: V(0.14, -0.97, 0.16).normalize(), pole: V(0.3, 0, -1), pron: 55, curl: 0.25, gird: { el: -4 } },
          },
          legs: s.legs,
        };
      },
      load: (rig) => ({ at: rig.joint('head'), dir: DOWN }),
    };
  }

  // ---- 9C. Active Levator Scapulae & Upper-Trap Glide ----
  if (kind === 'levator') {
    return {
      stretch: 0, mobility: true, side: 0, joint: 'neck',
      pose: (p) => {
        const basePose = {
          root: s.t.root,
          spine: { f: -2 },
          // Flex forward + rotate right + side-bend right ("look toward right pocket") to open left levator scapulae
          neck: { f: lerp(2, 34, p), l: lerp(0, -22, p), r: lerp(0, -38, p) },
        };
        const T = trunk(k, basePose);
        // Right hand gently rests on back-upper crown of head, tracking skull smoothly with zero clip
        const crown = T.at('head', 0.025, 1.745, -0.068);
        const fd = T.dir('head', 0.55, -0.58, 0.60);
        const pn = T.dir('head', -0.25, -0.82, 0.52);
        return {
          ...basePose,
          arms: {
            // Left shoulder actively depressed behind back to anchor scapula down
            L: { u: V(0.12, -0.95, -0.28).normalize(), f: V(-0.34, -0.86, -0.38).normalize(), pole: V(0.4, 0, -1), pron: 135, curl: 0.18, gird: { el: lerp(-4, -15, p), pro: lerp(-4, -12, p) } },
            R: { g: crown, flat: [fd, pn], rad: 0, curl: 0.14, spread: 2, pole: V(-0.85, 0.35, 0.35) },
          },
          legs: s.legs,
        };
      },
      load: (rig) => ({ at: rig.joint('head'), dir: DOWN }),
    };
  }

  // ---- 9D. Seated Bench-Anchored Upper-Trap & Nerve Glide ----
  if (kind === 'trapAnchor') {
    const H = 0.46;
    mobBench(k, { x: 0, z: -0.06, H, w: 0.54, d: 0.42 });
    const t = new Torso(V(0, H + SEAT - SINK, -0.04), -1);
    return {
      stretch: 0, mobility: true, side: 1, joint: 'neck',
      pose: (p) => ({
        root: t.root,
        spine: { f: -2, l: lerp(0, 4, p) },
        // Gently tilt left ear toward left shoulder (+l) away from bench-anchored right shoulder
        neck: { l: lerp(0, 32, p), f: lerp(0, 8, p), r: lerp(0, -10, p) },
        arms: {
          L: 'thigh',
          // Right hand grips right bench edge firmly to depress & anchor right shoulder blade
          R: { g: V(-0.275, H - 0.015, -0.04), a: Z, pole: V(-0.45, 0.1, -0.88), rad: 0.02, curl: 0.72, gird: { el: lerp(-6, -18, p), pro: -6 } },
        },
        legs: { L: { p: V(0.18, 0, 0.38), r: [0, 5, 0] } },
      }),
      load: (rig) => ({ at: rig.joint('head'), dir: DOWN }),
    };
  }

  // ---- 9B. Standing Cervical Chin Glide & Upper-Trap Side-Tilt ----
  return {
    stretch: 0, mobility: true, side: 0, joint: 'neck',
    pose: (p) => ({
      root: s.t.root,
      spine: { f: -2 },
      neck: { f: lerp(0, 12, p), l: lerp(0, -30, p), r: lerp(0, 12, p) },
      arms: {
        // Left arm reaches gently downward to anchor upper trap while head glides right
        L: { u: V(0.16, -0.98, 0.02).normalize(), f: V(0.12, -0.98, 0.12).normalize(), pole: V(0.3, 0, -1), pron: 70, curl: 0.08, gird: { el: lerp(-2, -12, p) } },
        R: 'hip',
      },
      legs: s.legs,
    }),
    load: (rig) => ({ at: rig.joint('head'), dir: DOWN }),
  };
}

// =============================================================================
// 10. CORE & ANTERIOR-CHAIN MOBILITY ('crabReach' | 'cobraPress' | 'sideBendReach')
// =============================================================================

export function mobCoreMob(k, { kind = 'crabReach' } = {}) {
  // ---- 10A. Seated-to-Crab Bridge Thoracic Overhead Reach ----
  if (kind === 'crabReach') {
    mat(k, 0.08, 1.85, 1.05);
    return {
      stretch: 0, mobility: true, side: 0, joint: 'spine',
      pose: (p) => {
        const hip = V(lerp(0, 0.02, p), lerp(0.19, 0.46, p), lerp(0.04, 0.09, p));
        const t = new Torso(hip, lerp(-46, -66, p), lerp(0, -5, p), lerp(0, -10, p));
        const uL = mixDir(V(0.18, 0.48, 0.86), V(-0.34, 0.56, -0.75), p);
        const fL = mixDir(V(-0.22, 0.84, 0.50), V(-0.38, 0.40, -0.83), p);
        return {
          root: t.root,
          spine: { f: lerp(4, -14, p), r: lerp(0, -22, p) },
          neck: { f: lerp(14, -10, p), r: lerp(0, -16, p) },
          arms: {
            R: { g: V(-0.24, MAT_T, -0.46), flat: [V(-0.92, 0, 0.38).normalize(), DOWN], rad: 0, spread: 4, pole: V(-0.35, 0.2, -1), gird: { pro: -8 } },
            L: { u: uL, f: fL, pole: V(0.4, 0.6, 0.4), pron: lerp(45, 70, p), curl: 0.06, thumb: 0.1, gird: { up: 16 * p } },
          },
          legs: {
            L: { p: V(0.19, MAT_T, 0.54), r: [0, 8, 0], pole: V(0.18, 1, 0.25) },
            R: { p: V(-0.19, MAT_T, 0.54), r: [0, -8, 0], pole: V(-0.18, 1, 0.25) },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 10B. Prone Controlled Thoracic Extension / Cobra Press ----
  if (kind === 'cobraPress') {
    mat(k, 0, 1.95, 0.88);
    return {
      stretch: 0, mobility: true, joint: 'spine',
      pose: (p) => {
        const t = new Torso(V(0, 0.148, -0.06), lerp(90, 84, p));
        return {
          root: t.root,
          spine: {
            f: 0,
            w: [lerp(0, -9, p), lerp(0, -13, p), lerp(0, -17, p), lerp(0, -19, p)],
          },
          neck: { f: lerp(-8, -22, p) },
          arms: {
            L: { g: V(0.25, MAT_T, 0.42), flat: [V(0.08, 0, 1).normalize(), DOWN], rad: 0, spread: 4, pole: V(0.55, 0.3, -1), gird: { el: -8, pro: -8 } },
          },
          legs: { L: { u: V(0.06, -0.05, -0.997).normalize(), f: V(0.04, -0.03, -0.998).normalize(), pole: DOWN, ank: 56 } },
        };
      },
      load: (rig) => ({ at: rig.joint('thoracic'), dir: DOWN, ground: true }),
    };
  }

  // ---- 10D. Supine Alternating Iron-Cross Hip & Lumbar Opener (continuous smooth loop) ----
  if (kind === 'ironCross') {
    mat(k, 0.04, 1.95, 1.65);
    const qSupine = euler([-90, 0, 0]);
    const uRestL = V(0.05, -0.035, 0.998).normalize();
    const uRestR = V(-0.05, -0.035, 0.998).normalize();

    const cosPulse = (a, b, c, d, p) => (p <= a || p >= d ? 0 : p < b ? 0.5 - 0.5 * Math.cos(((p - a) / (b - a)) * Math.PI) : p <= c ? 1 : 0.5 + 0.5 * Math.cos(((p - c) / (d - c)) * Math.PI));

    return {
      stretch: 0, mobility: true, oneWay: true, continuous: true, linear: true, dur: 7.0, joint: 'spine',
      pose: (p) => {
        const ph = wrap01(p);
        // Slow, smooth cosine lift and staggered cross-over so straight leg clears resting leg cleanly
        const lLift = cosPulse(0.01, 0.16, 0.34, 0.49, ph);
        const lCross = cosPulse(0.11, 0.23, 0.27, 0.39, ph);
        const rLift = cosPulse(0.51, 0.66, 0.84, 0.99, ph);
        const rCross = cosPulse(0.61, 0.73, 0.77, 0.89, ph);

        // Pelvis rolls smoothly while counter-rotating spine keeps both shoulders anchored flat on the mat
        const rollDeg = 52 * (lCross - rCross);
        const qRoll = new Quaternion().setFromAxisAngle(Z, rollDeg * D).multiply(qSupine);
        const py = BACK + MAT_T + 0.038 * Math.sin(Math.abs(rollDeg) * D);

        const uLUp = V(0.04, 0.96, 0.26).normalize();
        const uLAcr = V(-0.96, 0.14, 0.24).normalize();
        const uRUp = V(-0.04, 0.96, 0.26).normalize();
        const uRAcr = V(0.96, 0.14, 0.24).normalize();

        const uL = mixDir(mixDir(uRestL, uLUp, lLift), uLAcr, lCross);
        const uR = mixDir(mixDir(uRestR, uRUp, rLift), uRAcr, rCross);
        // Keep pole strictly orthogonal to straight leg across +Z -> +Y -> across (zero collinearity flip)
        const poleL = mixDir(mixDir(Y, V(0, 0, -1), lLift), V(0, 0.25, -0.96), lCross);
        const poleR = mixDir(mixDir(Y, V(0, 0, -1), rLift), V(0, 0.25, -0.96), rCross);

        return {
          root: { p: V(0, py, 0.04), q: qRoll },
          spine: { f: 3, r: rollDeg * 0.88 },
          neck: { f: 4, r: -rollDeg * 0.35 },
          arms: {
            // Wide supine T-anchor resting gently along mat, palms open skyward (natural external rotation)
            L: { u: V(0.992, -0.10, 0.06).normalize(), f: V(0.996, -0.06, 0.04).normalize(), pole: V(0, -1, 0), pron: 22, curl: 0.06, thumb: 0.1 },
            R: { u: V(-0.992, -0.10, 0.06).normalize(), f: V(-0.996, -0.06, 0.04).normalize(), pole: V(0, -1, 0), pron: 22, curl: 0.06, thumb: 0.1 },
          },
          legs: {
            L: { u: uL, f: uL, pole: poleL, ank: lerp(-6, -14, lLift) },
            R: { u: uR, f: uR, pole: poleR, ank: lerp(-6, -14, rLift) },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
      sideOf: (p) => {
        const ph = wrap01(p);
        return [0.58 + 0.42 * pulse(0.06, 0.22, 0.30, 0.45, ph), 0.58 + 0.42 * pulse(0.56, 0.72, 0.80, 0.95, ph)];
      },
    };
  }

  // ---- 10C. Standing Overhead Lateral Side-Bend Oblique & Lat Reach ----
  const s = stand({ w: 0.20, knee: 8 });
  return {
    stretch: 0, mobility: true, side: 0, joint: 'spine',
    pose: (p) => {
      const hip = s.t.p.clone().add(V(0.055 * p, -0.012 * p, 0));
      const t = new Torso(hip, 0, -8 * p, 0);
      const uL = mixDir(V(0.10, 0.99, 0.06), V(-0.62, 0.78, 0.08), p);
      const fL = mixDir(V(0.04, 0.99, 0.06), V(-0.74, 0.66, 0.10), p);
      return {
        root: t.root,
        spine: { f: -2, l: lerp(0, -34, p) },
        neck: { l: lerp(0, -10, p), look: 0 },
        arms: {
          L: { u: uL, f: fL, pole: V(0.2, 0.2, -1), pron: 70, curl: 0.06, thumb: 0.1, gird: { up: 22, el: 10 } },
          R: 'hip',
        },
        legs: s.legs,
      };
    },
    load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: DOWN }),
  };
}
