/**
 * Mobility 3D movement patterns — slow, calm, biomechanically grounded active
 * ROM & end-range control drills across all major joint complexes:
 *   1. mobHip9090     ('switch' | 'lift' | 'pigeon')
 *   2. mobThoracic    ('openBook' | 'threadNeedle' | 'catCamel' | 'scorpion')
 *   3. mobShoulderCar ('cars' | 'scapCars' | 'wallSlide' | 'sleeper' | 'pecWall' | 'latBench' | 'reverseFlyOpen')
 *   4. mobSquatPry    ('pry' | 'cossack' | 'deepReach')
 *   5. mobHingeMob    ('jefferson' | 'pancake' | 'goodMorning' | 'activeLegLower')
 *   6. mobAnkleMob    ('pailsRails' | 'soleusWall' | 'gastrocDrive' | 'shinKneel')
 *   7. mobHipFlexor   ('couch' | 'wgs' | 'frogRock' | 'quadReach')
 *   8. mobArmMob      ('bicepsOpen' | 'tricepsOverhead' | 'wristFlex' | 'wristExt')
 *   9. mobNeckCar     ('cars' | 'chinGlide')
 *  10. mobCoreMob     ('crabReach' | 'cobraPress' | 'sideBendReach')
 *
 * World conventions: metres, Y up, figure faces +Z, left side is +X.
 * All continuous/oneWay loops strictly satisfy pose(0) === pose(1).
 */
import { Quaternion } from 'three';
import {
  V, D, X, Y, Z, DOWN, Torso, lerp, mix, rot, clamp, smooth, solve1,
  stand, sit, hipFrom, holdBar, handLoad, midGrip, grips, place, trunk,
  legTo, onToes, clearLegs, PEL, SHO, BACK, SEAT, T1, T2, ANK,
} from './moves.js';
import { euler } from './rig.js';
import { ballFromHeel, rollFoot, rolledAnkle } from './moves-legs.js';
import { rbox, cyl, Flex } from './kit.js';
import { SINK } from './gym.js';

const LEG = T1 + T2;
const MAT_T = 0.014; // floor mat thickness; rests on y = 0 so top surface is y = 0.014

/** Grounded studio floor mat: bottom at y = 0.000, top surface at y = 0.014. */
const mat = (k, z = 0, len = 1.95, w = 0.82) =>
  k.add(rbox(w, MAT_T, len, 0.005, 1), 'mat', { p: [0, MAT_T / 2, z] });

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
    // Reference directions for Left leg at ER (+1), center V-sit (0), and IR (-1)
    const uER = V(0.18, -0.02, 0.98).normalize();
    const fER = V(-0.96, -0.04, 0.24).normalize();
    const uMid = V(0.42, 0.62, 0.66).normalize();
    const fMid = V(0.24, -0.78, 0.58).normalize();
    const uIR = V(0.95, -0.02, 0.16).normalize();
    const fIR = V(0.18, -0.04, -0.96).normalize();

    const legAt = (s, isRight) => {
      // s = +1 -> this leg is ER front; s = 0 -> center V-sit; s = -1 -> IR trail
      const sx = isRight ? -1 : 1;
      const u = s >= 0 ? mixDir(uMid, uER, s) : mixDir(uMid, uIR, -s);
      const f = s >= 0 ? mixDir(fMid, fER, s) : mixDir(fMid, fIR, -s);
      if (isRight) { u.x = -u.x; f.x = -f.x; }
      return { u, f, pole: V(sx * 0.35, 1, 0.2), ank: lerp(-6, 10, Math.abs(s)) };
    };

    const swVal = (p) => Math.cos(wrap01(p) * Math.PI * 2);

    return {
      stretch: 0, mobility: true, oneWay: true, continuous: true, linear: true, dur: 5.8, joint: 'hip',
      pose: (p) => {
        const s = swVal(p); // +1 = Left-lead 90/90, 0 = center V-sit, -1 = Right-lead 90/90
        const mid = 1 - Math.abs(s);
        const pel = V(0, 0.124 + 0.008 * mid, -0.10);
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
        // Left arm sweeps at smooth angular speed from threaded under (-X) forward-out (+Z/+X) to high sky (+Y)
        const sw = lerp(-158, 62, p) * D;
        const fwd = 0.25 + 0.42 * Math.sin(p * Math.PI);
        const uL = V(Math.cos(sw), Math.sin(sw) * (p < 0.4 ? 0.35 : 0.96), fwd).normalize();
        const fL = V(Math.cos(sw + 0.16), Math.sin(sw + 0.16) * (p < 0.4 ? 0.18 : 0.98), fwd * 0.85).normalize();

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
