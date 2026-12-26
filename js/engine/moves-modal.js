/**
 * Modality-specific 3D movement patterns — built to the same biomechanical and
 * grounding standards as the core Strength library:
 * - plyoJump:   continuous, full-cycle lower-body plyometrics (pose(0) === pose(1),
 *               real parabolic flight, grounded foot rolls, contact-gated GRF & phases)
 * - plyoUpper:  continuous upper-body & trunk ballistics (flat palms on floor/box/wall,
 *               real rebound surfaces, true overhead/floor ball arcs, zero snapping)
 * - stabMove:   grounded, slow-tempo stabilization drills (exact knee/hand/foot contact,
 *               zero branch teleports, clean spine alignment)
 * - isoHold:    rock-solid static isometric holds at exact target joint angles with
 *               ultra-subtle organic ribcage breathing (~0.45°) and zero bobbing
 */
import { SphereGeometry } from 'three';
import { V, D, X, Y, Z, DOWN, Torso, lerp, mix, rot, clamp, smooth, solve1, stand, hipFrom, holdBar, holdBells, holdHandle, handLoad, midGrip, grips, place, straight, trunk, onToes, bridge, clearLegs, PEL, SHO, BACK, ANK, T1, T2 } from './moves.js';
import { rack } from './gym.js';
import { landBar, landBase } from './moves-legs.js';
import { rbox, cyl, Flex, Rope } from './kit.js';

let REGISTRY = {};
export function setMoveRegistry(map) { REGISTRY = map; }

const sphere = (r, seg = 24) => { const g = new SphereGeometry(r, seg, Math.round(seg * 0.75)); g.deleteAttribute('uv'); return g; };
const mat = (k, z = 0, len = 1.95) => k.add(rbox(0.68, 0.014, len, 0.005, 1), 'mat', { p: [0, 0, z] });
const boxProp = (k, w, h, d, z) => {
  const pad = 0.012;
  k.add(rbox(w, h - pad, d, 0.014, 3), 'wood', { p: [0, (h - pad) / 2, z] });
  k.add(rbox(w - 0.02, pad, d - 0.02, 0.004, 1), 'rubber', { p: [0, h - pad / 2, z] });
};

/** C2-continuous smootherstep (zero velocity and acceleration at both ends). */
const quint = (t) => { const u = clamp(t); return u * u * u * (u * (6 * u - 15) + 10); };
/** Smooth C1 ramp from a to b. */
const seg = (a, b, p) => quint((p - a) / (b - a));
/** Smooth bell 0 -> 1 -> 0 over [a, b] with zero slope at ends and peak. */
const bump = (a, b, p) => { const u = clamp((p - a) / (b - a)); return 0.5 - 0.5 * Math.cos(u * 2 * Math.PI); };
/** Smooth plateau pulse: ramp up [a,b], hold 1 [b,c], ramp down [c,d]. */
const pulse = (a, b, c, d, p) => (p <= a || p >= d ? 0 : p < b ? seg(a, b, p) : p <= c ? 1 : 1 - seg(c, d, p));
/** True gravity parabola 0 -> 1 -> 0 over [a, b]. */
const arc01 = (a, b, p) => { const u = clamp((p - a) / (b - a)); return 4 * u * (1 - u); };

/**
 * Foot goal that stays C1-continuous across ground roll and airborne flight.
 * grounded: 1 = planted on floor/box (toes stay flat while heel lifts), 0 = airborne (toes straight).
 */
function jumpFoot(pos, pitch, yaw = 0, grounded = 1, pole = null) {
  const g = clamp(grounded);
  const tip = pitch > 0;
  const toe = tip ? clamp(pitch, 0, 68) * g : pitch * g;
  return { p: pos, r: [pitch, yaw, 0], tip, toe, ...(pole ? { pole } : {}) };
}

/** Athletic arm swing pose driven by signed swing in [-1 (back), +1 (overhead)].
 * Uses clean spherical sagittal angle so elbow NEVER flips or snaps past collinearity. */
function jumpArm(swing, side = 1) {
  const s = clamp(swing, -1, 1);
  const t = (s + 1) * 0.5;
  // ang: -38 deg (backswing behind hips) -> 0 (down) -> +146 deg (tall overhead drive)
  const ang = lerp(-38, 146, t) * D;
  const bend = lerp(24, 20, t) + 26 * Math.sin(t * Math.PI);
  const fa = ang + bend * D;
  const u = V(side * 0.16, -Math.cos(ang), Math.sin(ang)).normalize();
  const f = V(side * 0.08, -Math.cos(fa), Math.sin(fa)).normalize();
  const pole = V(side * 0.32, -Math.sin(ang), -Math.cos(ang));
  return { u, f, pole, pron: 90, curl: 0.24 };
}

/** Compact athletic bent-elbow arm pose for fast ankle hops (never flails overhead). */
function compactHopArm(pump, side = 1) {
  const u = V(side * 0.22, -0.95, -0.14 + pump * 0.14).normalize();
  const f = V(side * 0.06, -0.10 + pump * 0.26, 0.98).normalize();
  return { u, f, pole: V(side * 0.25, -0.2, -1), pron: 90, curl: 0.32 };
}

const FOOT_JA = V(0.0762, 0.0693, 0.0043);
const FOOT_BALL = V(0.1177, 0, 0.1071);
const FOOT_TOES = V(0.1177, 0.0206, 0.1071);

/** Exact ankle position matching rig.js #leg() for jumpFoot (C0-continuous across pitch = 0). */
function footAnkle(pos, pitch, yaw = 0) {
  const tip = pitch > 0;
  const v = FOOT_JA.clone().sub(tip ? FOOT_TOES : FOOT_BALL);
  if (pitch) v.applyAxisAngle(X, pitch * D);
  if (yaw) v.applyAxisAngle(Y, yaw * D);
  v.add(pos);
  if (tip) v.y += FOOT_TOES.y;
  return v;
}

/** Smoothly compute hip directly over a foot target (identical math grounded & airborne = zero height pop). */
function hipOverFoot(shank, thigh, footPos, footPitch, out = 14) {
  const a = footAnkle(footPos, footPitch, 0);
  return hipFrom(shank, thigh, { out, y: a.y - ANK, z: a.z });
}

// =============================================================================
// 1. PLYOMETRIC LOWER-BODY JUMPS, HOPS & BOUNDS
// =============================================================================

export function plyoJump(k, { kind = 'cmj', bound = false, dorsiflex = false } = {}) {
  const isBox = kind === 'box', isDepth = kind === 'depth', isBroad = kind === 'broad';
  const isTuck = kind === 'tuck', isSplit = kind === 'split', isSkater = kind === 'skater';
  const isPogo = kind === 'pogo', isOne = kind === 'singleHop';

  // ---- 1A. Lateral Skater Bound (symmetric L <-> R, zero step discontinuities) ----
  if (isSkater) {
    return {
      stretch: 0, plyo: true, grf: true, swap: true, linear: true, dur: 1.38, gap: 0.08,
      phases: [0.0, 0.16, 0.26, 0.74],
      pose: (p) => {
        const pushR = bump(0.06, 0.30, p);
        const catchL = bump(0.70, 0.96, p);
        const air = arc01(0.26, 0.74, p);
        const uFlight = clamp((p - 0.26) / 0.48);
        const uTravel = seg(0.18, 0.82, p);
        const s = lerp(-1, 1, uTravel); // -1 = right side, +1 = left side

        // Low grounded skate catch at both ends, tall parabolic glide in air
        const hipX = lerp(-0.28, 0.28, uTravel);
        const dip = 0.21 * (1 - air) * (1 - 0.35 * (pushR + catchL));
        const hipY = PEL - 0.04 - dip + air * 0.21;
        const hipZ = lerp(-0.04, 0.01, air);
        const pitch = lerp(24, 14, air);
        const t = new Torso(V(hipX, hipY, hipZ), pitch, -s * lerp(8, 3, air), -s * 12);

        // Right foot: planted flat at (-0.34, 0, 0.10) during p <= 0.26, then smoothly trails behind left leg
        const rGround = 1 - smooth(0.20, 0.28, p);
        const rLift = seg(0.24, 0.92, p);
        const rFootP = V(
          lerp(-0.34, 0.42, rLift),
          0.16 * Math.sin(rLift * Math.PI) + 0.14 * air + 0.10 * smooth(0.55, 0.94, p),
          lerp(0.10, -0.26, rLift)
        );
        const rPitch = lerp(0, 26, bump(0.12, 0.30, p)) * rGround + 16 * (1 - rGround);

        // Left foot: exact mirror — smoothly swings from trailing behind right leg to planted flat at (+0.34, 0, 0.10)
        const lGround = smooth(0.72, 0.80, p);
        const lSwing = seg(0.08, 0.76, p);
        const lFootP = V(
          lerp(-0.42, 0.34, lSwing),
          0.16 * Math.sin(lSwing * Math.PI) + 0.14 * air + 0.10 * (1 - smooth(0.06, 0.45, p)),
          lerp(-0.26, 0.10, lSwing)
        );
        const lPitch = lerp(0, 26, bump(0.70, 0.88, p)) * lGround + 16 * (1 - lGround);

        // Speed-skater opposition arm swing (left arm across front on right catch, vice versa)
        const armS = lerp(-1, 1, seg(0.12, 0.88, p));
        const armL = {
          u: V(0.22 - armS * 0.36, -0.68, 0.25 - armS * 0.56).normalize(),
          f: V(-0.28 - armS * 0.26, 0.12 - armS * 0.24, 0.88 - armS * 0.18).normalize(),
          pole: V(0.55, -0.65, -0.7), pron: 90, curl: 0.28,
        };
        const armR = {
          u: V(-0.22 - armS * 0.36, -0.68, 0.25 + armS * 0.56).normalize(),
          f: V(0.28 - armS * 0.26, 0.12 + armS * 0.24, 0.88 + armS * 0.18).normalize(),
          pole: V(-0.55, -0.65, -0.7), pron: 90, curl: 0.28,
        };

        return {
          root: t.root,
          spine: { f: 5, r: -armS * 12 },
          neck: { look: 2 },
          arms: { L: armL, R: armR },
          legs: {
            L: jumpFoot(lFootP, lPitch, 4, lGround, V(0.14, 0.1, 1)),
            R: jumpFoot(rFootP, rPitch, -4, rGround, V(-0.14, 0.1, 1)),
          },
        };
      },
      grfAt: (p) => {
        if (p < 0.26) return { strength: pulse(0.0, 0.14, 0.20, 0.26, p), side: 1, y: 0 };
        if (p > 0.74) return { strength: pulse(0.74, 0.80, 0.86, 1.0, p), side: 0, y: 0 };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.32 + 0.68 * Math.max(bump(0.04, 0.30, p), bump(0.70, 0.96, p) * 0.88),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
      sideOf: (p) => [lerp(0.45, 1, seg(0.2, 0.8, p)), lerp(1, 0.45, seg(0.2, 0.8, p))],
    };
  }

  // ---- 1B. Alternating Split Squat Jump & Alternating Power Bound ----
  if (isSplit) {
    if (bound) {
      // Track-and-field Alternating Power Bound (full 2-stride forward cycle: R push -> L catch -> L push -> R catch)
      const stride = (q, flip) => {
        const sx = flip ? -1 : 1;
        const air = arc01(0.26, 0.74, q);
        const uF = seg(0.18, 0.82, q);
        const s = lerp(-1, 1, uF);

        // Pelvis stays centered horizontally while bounding tall on parabolic arc
        const dip = 0.14 * (1 - air);
        const hip = V(0, PEL - 0.06 - dip + air * 0.26, 0);
        const t = new Torso(hip, lerp(16, 11, air), 0, -sx * s * 8);

        // Push-off leg: starts planted under COM at q=0 (z=+0.08), pushes off backward (0..0.26), recovers behind to (y=0.26, z=-0.26) at q=1
        const pGround = 1 - smooth(0.22, 0.27, q);
        const pZ = q < 0.26
          ? lerp(0.08, -0.26, seg(0.0, 0.26, q))
          : -0.26 - 0.04 * Math.sin(clamp((q - 0.26) / 0.74) * Math.PI);
        const pY = q < 0.26 ? 0 : lerp(0, 0.26, seg(0.26, 0.72, q)) + 0.26 * air;
        const pPitch = q < 0.26 ? lerp(0, 34, seg(0.04, 0.26, q)) : lerp(34, 22, seg(0.26, 0.92, q));

        // Drive leg: exact mirror — starts behind at q=0 (y=0.26, z=-0.26), drives knee high forward in flight, paws down onto (+0.08, 0) by q=1
        const dGround = smooth(0.73, 0.78, q);
        const dDrive = bump(0.18, 0.74, q);
        const dZ = q > 0.74
          ? lerp(0.12, 0.08, seg(0.74, 1.0, q))
          : lerp(-0.26, 0.12, seg(0.02, 0.74, q)) + 0.18 * dDrive;
        const dY = q > 0.74 ? 0 : lerp(0.26, 0.0, seg(0.54, 0.74, q)) + 0.24 * air + 0.12 * dDrive;
        const dPitch = q > 0.74 ? lerp(16, 0, seg(0.74, 0.94, q)) : lerp(22, 16, seg(0.0, 0.74, q)) - 24 * dDrive;

        const legPush = jumpFoot(V(-sx * 0.13, pY, pZ), pPitch, -sx * 2, pGround, V(-sx * 0.08, 0.2, 1));
        const legDrive = jumpFoot(V(sx * 0.13, dY, dZ), dPitch, sx * 2, dGround, V(sx * 0.08, 0.2, 1));

        // Sprinter opposition arms (drive-leg side arm starts forward at q=0, sweeps back as drive leg swings forward)
        const armD = {
          u: V(sx * 0.18, -0.58 - s * 0.20, -s * 0.72).normalize(),
          f: V(sx * 0.06, 0.36 - s * 0.36, 0.82 - s * 0.26).normalize(),
          pole: V(sx * 0.32, -0.65, -0.7), pron: 90, curl: 0.32,
        };
        const armP = {
          u: V(-sx * 0.18, -0.58 + s * 0.20, s * 0.72).normalize(),
          f: V(-sx * 0.06, 0.36 + s * 0.36, 0.82 + s * 0.26).normalize(),
          pole: V(-sx * 0.32, -0.65, -0.7), pron: 90, curl: 0.32,
        };

        return {
          root: t.root,
          spine: { f: 2, r: -sx * s * 10 },
          neck: { look: 0 },
          arms: flip ? { L: armP, R: armD } : { L: armD, R: armP },
          legs: flip ? { L: legPush, R: legDrive } : { L: legDrive, R: legPush },
        };
      };
      return {
        stretch: 0, plyo: true, oneWay: true, continuous: true, twoStride: true, grf: true, dur: 2.36, gap: 0,
        phases: [0.0, 0.14, 0.26, 0.74],
        pose: (p) => {
          const flip = p >= 0.5;
          const q = flip ? (p - 0.5) * 2 : p * 2;
          return stride(q, flip);
        },
        grfAt: (p) => {
          const flip = p >= 0.5;
          const q = flip ? (p - 0.5) * 2 : p * 2;
          if (q < 0.26) return { strength: pulse(0.0, 0.10, 0.20, 0.26, q), side: flip ? 0 : 1, y: 0 };
          if (q > 0.74) return { strength: pulse(0.74, 0.80, 0.88, 1.0, q), side: flip ? 1 : 0, y: 0 };
          return { strength: 0 };
        },
        impulseAt: (p) => {
          const q = (p * 2) % 1;
          return 0.30 + 0.70 * Math.max(bump(0.0, 0.28, q), bump(0.72, 1.0, q) * 0.90);
        },
        load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
        sideOf: (p) => {
          const flip = p >= 0.5;
          const q = flip ? (p - 0.5) * 2 : p * 2;
          const a = lerp(0.50, 1, seg(0.25, 0.75, q)), b = lerp(1, 0.50, seg(0.25, 0.75, q));
          return flip ? [b, a] : [a, b];
        },
      };
    }

    // Alternating Split Squat Jump (grounded split lunge <-> vertical flight scissor <-> mirror split lunge)
    return {
      stretch: 0, plyo: true, grf: true, swap: true, linear: true, dur: 1.42, gap: 0.10,
      phases: [0.0, 0.16, 0.28, 0.72],
      pose: (p) => {
        const air = arc01(0.28, 0.72, p);
        const uSw = seg(0.28, 0.72, p); // legs switch cleanly ONLY while airborne!
        const s = lerp(-1, 1, uSw);

        // Stance drop at p=0 and p=1, explosive rise 0..0.28, parabolic flight 0.28..0.72, soft drop 0.72..1
        const ext = pulse(0.16, 0.28, 0.72, 0.84, p);
        const hipY = lerp(0.585, 0.815, ext) + air * 0.30;
        const hipZ = lerp(-0.03, 0.0, ext);
        const t = new Torso(V(0, hipY, hipZ), lerp(9, 4, ext), 0, -s * 5);

        const grounded = 1 - pulse(0.25, 0.29, 0.71, 0.75, p);
        // Tight athletic split stance (-0.31 rear, +0.26 front) so legs stay 100% inside reach at takeoff
        const lZ = lerp(-0.31, 0.26, uSw);
        const rZ = lerp(0.26, -0.31, uSw);
        const lY = air * 0.32 + 0.05 * Math.sin(uSw * Math.PI);
        const rY = air * 0.32 + 0.05 * Math.sin(uSw * Math.PI);

        // Smooth foot pitch: rear foot ~54° on toes, front foot 0° flat (rolls to 20° on push-off), 14° in flight
        const pushL = bump(0.16, 0.30, p);
        const pushR = bump(0.70, 0.84, p);
        const lPitch = lerp(lerp(54, 18, pushL), lerp(0, 20, pushR), uSw) * grounded + 14 * (1 - grounded);
        const rPitch = lerp(lerp(0, 20, pushL), lerp(54, 18, pushR), uSw) * grounded + 14 * (1 - grounded);

        // Smooth spherical sagittal arm swing (zero elbow flip or wrist snap)
        const armUp = air * 0.82 + bump(0.14, 0.36, p) * 0.32 + bump(0.64, 0.86, p) * 0.20;
        const armL = jumpArm(lerp(-s * 0.35, 0.78, armUp), 1);
        const armR = jumpArm(lerp(s * 0.35, 0.78, armUp), -1);

        return {
          root: t.root,
          spine: { f: 2 },
          neck: { look: 0 },
          arms: { L: armL, R: armR },
          legs: {
            L: jumpFoot(V(0.13, lY, lZ), lPitch, 0, grounded, V(0.06, lerp(-0.45, 0.1, uSw), 1)),
            R: jumpFoot(V(-0.13, rY, rZ), rPitch, 0, grounded, V(-0.06, lerp(0.1, -0.45, uSw), 1)),
          },
        };
      },
      grfAt: (p) => {
        if (p < 0.28) return { strength: pulse(0.04, 0.16, 0.23, 0.28, p), side: 1, y: 0 };
        if (p > 0.72) return { strength: pulse(0.72, 0.78, 0.86, 0.98, p), side: 0, y: 0 };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.32 + 0.68 * Math.max(bump(0.08, 0.30, p), bump(0.70, 0.94, p) * 0.90),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
      sideOf: (p) => [lerp(0.55, 1, seg(0.28, 0.72, p)), lerp(1, 0.55, seg(0.28, 0.72, p))],
    };
  }

  // ---- 1C. Reactive Ankle Pogo Hops & Single-Leg Ankle Hop (seamless continuous spring) ----
  if (isPogo || isOne) {
    return {
      stretch: 0, plyo: true, oneWay: true, continuous: true, grf: true,
      dur: isOne ? 1.12 : 1.04, gap: 0,
      side: isOne ? 0 : undefined,
      phases: [0.0, 0.12, 0.26, 0.74],
      pose: (p) => {
        const air = arc01(0.26, 0.74, p);
        const grounded = 1 - pulse(0.24, 0.28, 0.72, 0.76, p);
        // Smooth periodic contact spring compression peaking right at p=0 / p=1
        const comp = 0.5 + 0.5 * Math.cos(clamp(p <= 0.26 ? p / 0.26 : p >= 0.74 ? (1 - p) / 0.26 : 1) * Math.PI);
        const jumpH = isOne ? 0.22 : 0.24;
        const airY = air * jumpH;

        const shank = lerp(3.5, 13, comp);
        const thigh = lerp(4.5, 20, comp);
        // Grounded forefoot spring (heels stay 2-3 cm up on balls of feet) -> active mid-air dorsiflexion
        const dfPeak = dorsiflex ? -28 : -16;
        const groundPitch = lerp(28, 15, comp);
        const footPitch = (p > 0.26 && p < 0.74) ? lerp(28, dfPeak, Math.sin(clamp((p - 0.26) / 0.48) * Math.PI)) : groundPitch;

        const fZ = 0;
        const h0 = hipOverFoot(shank, thigh, V(isOne ? 0.085 : 0.13, 0, fZ + 0.107), groundPitch, 10);
        h0.y += airY;
        if (isOne) h0.x = 0.055;
        const t = new Torso(h0, lerp(3, 8, comp));

        // Slight natural knee-tuck clearance (+9.5 cm) as toes pull up into dorsiflexion in mid-air
        const footLift = airY + (p > 0.26 && p < 0.74 ? 0.095 * Math.sin(clamp((p - 0.26) / 0.48) * Math.PI) : 0);
        const footL = jumpFoot(V(isOne ? 0.085 : 0.13, footLift, fZ + 0.107), footPitch, 2, grounded);
        // Athletic single-leg A-stance free leg with subtle bounce-coupled inertia
        const freeBob = 0.04 * comp;
        const freeR = isOne ? {
          u: V(-0.04, -0.82 + freeBob, 0.56).normalize(),
          f: V(-0.02, -0.86, -0.50).normalize(),
          pole: Z, ank: -8,
        } : null;

        // Compact athletic bent-elbow spring arms (never flailing overhead!)
        const pump = Math.sin(clamp((p - 0.12) / 0.62) * Math.PI) * (p >= 0.12 && p <= 0.74 ? 1 : -0.35 * comp);
        return {
          root: t.root,
          spine: { f: -1 },
          neck: { look: 0 },
          arms: isOne
            ? { L: compactHopArm(pump, 1), R: compactHopArm(pump * 0.9, -1) }
            : { L: compactHopArm(pump, 1) },
          legs: freeR ? { L: footL, R: freeR } : { L: footL },
        };
      },
      grfAt: (p) => {
        if (p < 0.26) return { strength: clamp(1 - p / 0.26) * 0.95, side: isOne ? 0 : 'both', y: 0 };
        if (p > 0.74) return { strength: clamp((p - 0.74) / 0.26) * 0.95, side: isOne ? 0 : 'both', y: 0 };
        return { strength: 0 };
      },
      impulseAt: (p) => (p < 0.28 || p > 0.72) ? 0.95 : 0.35 + 0.15 * (1 - arc01(0.26, 0.74, p)),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 1D. Explosive Box Jump (jump onto box + controlled one-foot-at-a-time step-down) ----
  if (isBox) {
    const BOX_H = 0.48, BOX_Z = 0.54;
    boxProp(k, 0.64, BOX_H, 0.54, BOX_Z);
    const zStart = -0.26, zBox = 0.44, w = 0.15;
    const readyH = hipOverFoot(4, 6, V(w, 0, zStart + 0.107), 0, 14);
    const boxStandH = hipOverFoot(4, 6, V(w, BOX_H, zBox + 0.107), 0, 14);

    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, dur: 2.95, gap: 0.12,
      phases: [0.0, 0.16, 0.26, 0.50],
      pose: (p) => {
        // Phase A (0..0.68): Ready -> Dip -> Take-off -> Flight onto box -> Soft absorb -> Stand on box
        if (p <= 0.68) {
          const dip = bump(0.02, 0.24, p);
          const air = arc01(0.26, 0.50, p);
          const landDip = bump(0.50, 0.67, p);
          const uAir = clamp((p - 0.26) / 0.24);
          const grounded = 1 - pulse(0.24, 0.28, 0.48, 0.52, p);

          const baseZ = p < 0.26 ? lerp(zStart, zStart + 0.08, seg(0.16, 0.26, p)) : p <= 0.50 ? lerp(zStart + 0.08, zBox, uAir) : zBox;
          const baseY = p < 0.26 ? 0 : p <= 0.50 ? lerp(0, BOX_H, uAir) : BOX_H;
          const heelP = p < 0.26 ? 26 * seg(0.16, 0.26, p) : p <= 0.50 ? lerp(26, 14, uAir) : 14 * (1 - seg(0.50, 0.60, p));

          const sh = p < 0.26 ? lerp(4, 26, dip) : p > 0.50 ? lerp(4, 24, landDip) : 4;
          const th = p < 0.26 ? lerp(6, 68, dip) : p > 0.50 ? lerp(6, 60, landDip) : 6;
          const h0 = hipOverFoot(sh, th, V(w, baseY + air * 0.24, baseZ + 0.107), heelP, 14);

          const pitch = p < 0.26 ? lerp(4, 30, dip) + 4 * seg(0.16, 0.26, p) : p <= 0.50 ? lerp(8, 4, uAir) + 12 * air : lerp(4, 24, landDip);
          const t = new Torso(h0, pitch);

          // Feet clear front box edge cleanly AND never lag below hip reach!
          const fY = p < 0.26 ? 0 : p > 0.50 ? BOX_H : baseY + 0.32 * air + 0.14 * bump(0.26, 0.50, p);
          const fZ = baseZ + 0.107;
          const swing = -0.72 * bump(0.02, 0.24, p) + 0.78 * bump(0.12, 0.64, p);

          return {
            root: t.root,
            spine: { f: p >= 0.26 && p <= 0.50 ? 6 * air : -2 },
            neck: { look: 0 },
            arms: { L: jumpArm(swing, 1) },
            legs: { L: jumpFoot(V(w, fY, fZ), heelP, 3, grounded) },
          };
        }

        // Phase B (0.68..1.00): Controlled, unhurried step-down (Right foot -> Left foot -> square stance)
        const s1 = smooth(0.68, 0.80, p); // Right steps down to floor (z=0.06) while Left holds box
        const s2 = smooth(0.80, 0.92, p); // Left steps down to floor (zStart) while Right holds floor
        const s3 = smooth(0.92, 1.00, p); // Right joins at zStart

        const hMid1 = V(0.04, 0.85, 0.14);
        const hMid2 = V(-0.02, 0.90, -0.14);
        let hip, pitch, lPos, rPos, lG = 1, rG = 1;

        if (p <= 0.80) {
          hip = mix(boxStandH, hMid1, s1);
          pitch = lerp(4, 14, Math.sin(s1 * Math.PI));
          lPos = V(w, BOX_H, zBox + 0.107);
          const rY = BOX_H * (1 - clamp((s1 - 0.56) / 0.44)) + 0.06 * Math.sin(s1 * Math.PI);
          rPos = V(-w, rY, lerp(zBox + 0.107, 0.06, s1));
          rG = s1 < 0.05 || s1 > 0.95 ? 1 : 0;
        } else if (p <= 0.92) {
          hip = mix(hMid1, hMid2, s2);
          pitch = lerp(4, 10, Math.sin(s2 * Math.PI));
          const lY = BOX_H * (1 - clamp((s2 - 0.48) / 0.52)) + 0.06 * Math.sin(s2 * Math.PI);
          lPos = V(w, lY, lerp(zBox + 0.107, zStart + 0.107, s2));
          rPos = V(-w, 0, 0.06);
          lG = s2 < 0.05 || s2 > 0.95 ? 1 : 0;
        } else {
          hip = mix(hMid2, readyH, s3);
          pitch = 4;
          lPos = V(w, 0, zStart + 0.107);
          rPos = V(-w, 0.045 * Math.sin(s3 * Math.PI), lerp(0.06, zStart + 0.107, s3));
          rG = s3 < 0.05 || s3 > 0.95 ? 1 : 0;
        }

        const t = new Torso(hip, pitch);
        const bal = 0.16 * Math.sin(clamp((p - 0.68) / 0.32) * Math.PI);
        return {
          root: t.root,
          spine: { f: -2 },
          neck: { look: 0 },
          arms: { L: jumpArm(bal, 1) },
          legs: {
            L: jumpFoot(lPos, 0, 3, lG),
            R: jumpFoot(rPos, 0, -3, rG),
          },
        };
      },
      grfAt: (p) => {
        if (p >= 0.08 && p < 0.26) return { strength: pulse(0.08, 0.16, 0.22, 0.26, p), side: 'both', y: 0 };
        if (p > 0.50 && p <= 0.65) return { strength: pulse(0.50, 0.54, 0.58, 0.65, p) * 0.85, side: 'both', y: BOX_H };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.28 + 0.72 * Math.max(bump(0.06, 0.28, p), bump(0.48, 0.65, p) * 0.75),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 1E. Depth Drop Jump (step off box -> fast-SSC rebound -> vertical jump -> controlled step back up) ----
  if (isDepth) {
    const BOX_H = 0.38, BOX_Z = -0.50;
    boxProp(k, 0.64, BOX_H, 0.48, BOX_Z);
    const zBox = -0.56, zFloor = 0.10, w = 0.14;
    const boxStandH = hipOverFoot(4, 6, V(w, BOX_H, zBox + 0.107), 0, 14);
    const stepOffH = V(0, BOX_H + 0.82, -0.14);
    const dropTouchH = hipOverFoot(4, 6, V(w, 0, zFloor + 0.107), 12, 14);
    const floorStandH = hipOverFoot(4, 6, V(w, 0, zFloor + 0.107), 0, 14);

    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, dur: 2.75, gap: 0.12,
      phases: [0.0, 0.28, 0.38, 0.66],
      pose: (p) => {
        // 0..0.16: Step off box cleanly (Left steps out over front edge at ledge height, then drops)
        if (p <= 0.16) {
          const s = seg(0.02, 0.16, p);
          const hip = mix(boxStandH, stepOffH, s);
          const t = new Torso(hip, lerp(4, 12, s));
          const lY = lerp(BOX_H, 0.40, smooth(0.45, 1.0, s)) + 0.04 * Math.sin(s * Math.PI);
          const lPos = V(w, lY, lerp(zBox + 0.107, zFloor + 0.04, s));
          const rPos = V(-w, BOX_H, lerp(zBox + 0.107, zBox + 0.18, s));
          return {
            root: t.root, spine: { f: -2 }, neck: { look: 0 },
            arms: { L: jumpArm(-0.62 * bump(0.14, 0.36, p), 1) },
            legs: {
              L: jumpFoot(lPos, lerp(0, -8, s), 2, s < 0.08 ? 1 : 0),
              R: jumpFoot(rPos, lerp(0, 14, smooth(0.55, 1, s)), -2, 1 - smooth(0.85, 1.0, s)),
            },
          };
        }

        // 0.16..0.28: Ballistic drop to floor (gravity acceleration)
        if (p <= 0.28) {
          const u = clamp((p - 0.16) / 0.12);
          const fall = u * u;
          const hip = V(0, lerp(stepOffH.y, dropTouchH.y, fall), lerp(stepOffH.z, dropTouchH.z, u));
          const t = new Torso(hip, lerp(12, 6, u));
          const lPos = V(w, lerp(0.40, 0.0, fall), lerp(zFloor + 0.04, zFloor + 0.107, u));
          const rPos = V(-w, lerp(BOX_H, 0.0, fall), lerp(zBox + 0.18, zFloor + 0.107, smooth(0, 0.85, u)));
          const swing = -0.62 * bump(0.14, 0.36, p) + 0.82 * bump(0.26, 0.74, p);
          return {
            root: t.root, spine: { f: -2 }, neck: { look: 0 },
            arms: { L: jumpArm(swing, 1) },
            legs: {
              L: jumpFoot(lPos, lerp(-8, 12, u), 2, smooth(0.85, 1.0, u)),
              R: jumpFoot(rPos, lerp(14, 12, u), -2, smooth(0.85, 1.0, u)),
            },
          };
        }

        // 0.28..0.76: Crisp fast-SSC ground contact (0.28..0.38) -> vertical rebound flight (0.38..0.66) -> soft landing (0.66..0.76)
        if (p <= 0.76) {
          const reboundDip = bump(0.28, 0.38, p);
          const air = arc01(0.38, 0.66, p);
          const uAir = clamp((p - 0.38) / 0.28);
          const landDip = bump(0.66, 0.76, p);
          const grounded = 1 - pulse(0.36, 0.40, 0.64, 0.68, p);
          const heelP = p < 0.38 ? lerp(12, 26, seg(0.32, 0.38, p)) : p <= 0.66 ? lerp(26, 14, uAir) : lerp(14, 0, seg(0.66, 0.74, p));

          const sh = p < 0.38 ? lerp(4, 22, reboundDip) : p > 0.66 ? lerp(4, 22, landDip) : 4;
          const th = p < 0.38 ? lerp(6, 52, reboundDip) : p > 0.66 ? lerp(6, 54, landDip) : 6;
          const fY = air * 0.44;
          const h0 = hipOverFoot(sh, th, V(w, fY, zFloor + 0.107), heelP, 14);
          const pitch = p < 0.38 ? lerp(6, 20, reboundDip) - 3 * seg(0.32, 0.38, p) : p <= 0.66 ? lerp(3, 4, uAir) : lerp(4, 20, landDip);
          const t = new Torso(h0, pitch);

          const swing = -0.62 * bump(0.14, 0.36, p) + 0.82 * bump(0.26, 0.74, p);
          return {
            root: t.root, spine: { f: -2 }, neck: { look: 0 },
            arms: { L: jumpArm(swing, 1) },
            legs: { L: jumpFoot(V(w, fY, zFloor + 0.107), heelP, 2, grounded) },
          };
        }

        // 0.76..1.00: Controlled, smooth step back up onto the box (Right foot first -> Left foot)
        const s1 = smooth(0.76, 0.88, p);
        const s2 = smooth(0.88, 1.00, p);
        const hMid = V(-0.03, 0.88, -0.14);
        let hip, pitch, lPos, rPos, lG = 1, rG = 1;
        if (p <= 0.88) {
          hip = mix(floorStandH, hMid, s1);
          pitch = lerp(4, 14, Math.sin(s1 * Math.PI));
          lPos = V(w, 0, zFloor + 0.107);
          const rY = BOX_H * clamp(s1 / 0.72) + 0.08 * Math.sin(s1 * Math.PI);
          rPos = V(-w, rY, lerp(zFloor + 0.107, zBox + 0.107, s1));
          rG = s1 < 0.05 || s1 > 0.95 ? 1 : 0;
        } else {
          hip = mix(hMid, boxStandH, s2);
          pitch = lerp(4, 12, Math.sin(s2 * Math.PI));
          const lY = BOX_H * clamp(s2 / 0.78) + 0.09 * Math.sin(s2 * Math.PI);
          lPos = V(w, lY, lerp(zFloor + 0.107, zBox + 0.107, s2));
          rPos = V(-w, BOX_H, zBox + 0.107);
          lG = s2 < 0.05 || s2 > 0.95 ? 1 : 0;
        }
        const t = new Torso(hip, pitch);
        return {
          root: t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: jumpArm(0.16 * Math.sin(clamp((p - 0.76) / 0.24) * Math.PI), 1) },
          legs: { L: jumpFoot(lPos, 0, 2, lG), R: jumpFoot(rPos, 0, -2, rG) },
        };
      },
      grfAt: (p) => {
        if (p >= 0.27 && p <= 0.39) return { strength: bump(0.27, 0.39, p), side: 'both', y: 0 };
        if (p >= 0.65 && p <= 0.76) return { strength: bump(0.65, 0.76, p) * 0.82, side: 'both', y: 0 };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.26 + 0.74 * Math.max(bump(0.25, 0.40, p), bump(0.64, 0.77, p) * 0.78),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 1F. Standing Broad Jump (horizontal flight + soft stick + 2-step grounded walk-back) ----
  if (isBroad) {
    const z0 = -0.34, z1 = 0.38, w = 0.15;
    const readyH = hipOverFoot(4, 6, V(w, 0, z0 + 0.107), 0, 14);
    const landH = hipOverFoot(4, 6, V(w, 0, z1 + 0.107), 0, 14);

    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, dur: 2.55, gap: 0.12,
      phases: [0.0, 0.20, 0.30, 0.58],
      pose: (p) => {
        if (p <= 0.72) {
          const dip = bump(0.02, 0.30, p);
          const air = arc01(0.30, 0.58, p);
          const landDip = bump(0.58, 0.72, p);
          const uAir = clamp((p - 0.30) / 0.28);
          const grounded = 1 - pulse(0.28, 0.32, 0.56, 0.60, p);

          const baseZ = p < 0.30 ? lerp(z0, z0 + 0.08, seg(0.20, 0.30, p)) : p <= 0.58 ? lerp(z0 + 0.08, z1, uAir) : z1;
          const heelP = p < 0.30 ? 28 * seg(0.20, 0.30, p) : p <= 0.58 ? lerp(28, 14, uAir) - 20 * air : 14 * (1 - seg(0.58, 0.68, p));

          const sh = p < 0.30 ? lerp(4, 26, dip) : p > 0.58 ? lerp(4, 24, landDip) : 4;
          const th = p < 0.30 ? lerp(6, 68, dip) : p > 0.58 ? lerp(6, 60, landDip) : 6;
          const h0 = hipOverFoot(sh, th, V(w, air * 0.30, baseZ + 0.107), heelP, 14);
          const pitch = p < 0.30 ? lerp(4, 38, dip) + 14 * seg(0.18, 0.30, p) : p <= 0.58 ? lerp(18, 4, uAir) + 12 * air : lerp(4, 28, landDip);
          const t = new Torso(h0, pitch);

          // Feet trail slightly at takeoff then sweep forward ahead of hips before landing
          const fZ = baseZ + 0.107 + (p >= 0.30 && p <= 0.58 ? lerp(-0.10, 0.06, uAir) * air : 0);
          const fY = air * 0.30 + (p >= 0.30 && p <= 0.58 ? 0.10 * air : 0);
          const swing = -0.72 * bump(0.02, 0.30, p) + 0.74 * bump(0.14, 0.72, p);

          return {
            root: t.root, spine: { f: -2 }, neck: { look: 0 },
            arms: { L: jumpArm(swing, 1) },
            legs: { L: jumpFoot(V(w, fY, fZ), heelP, 3, grounded) },
          };
        }

        // 0.72..1.00: Smooth grounded 2-step athletic walk-back from landH to readyH (0.00 cm seam!)
        const s1 = seg(0.72, 0.81, p);
        const s2 = seg(0.81, 0.91, p);
        const s3 = seg(0.91, 1.00, p);
        const zMid = 0.02;
        const hZOff = readyH.z - z0;
        let hipZ, lZ, rZ, lY = 0, rY = 0, lG = 1, rG = 1;
        if (p <= 0.81) {
          hipZ = lerp(landH.z, 0.20 + hZOff, s1);
          lZ = z1; rZ = lerp(z1, zMid, s1); rY = 0.055 * Math.sin(s1 * Math.PI); rG = s1 < 0.06 || s1 > 0.94 ? 1 : 0;
        } else if (p <= 0.91) {
          hipZ = lerp(0.20 + hZOff, -0.16 + hZOff, s2);
          lZ = lerp(z1, z0, s2); lY = 0.06 * Math.sin(s2 * Math.PI); rZ = zMid; lG = s2 < 0.06 || s2 > 0.94 ? 1 : 0;
        } else {
          hipZ = lerp(-0.16 + hZOff, readyH.z, s3);
          lZ = z0; rZ = lerp(zMid, z0, s3); rY = 0.055 * Math.sin(s3 * Math.PI); rG = s3 < 0.06 || s3 > 0.94 ? 1 : 0;
        }
        const walkDrop = 0.048 * Math.sin(clamp((p - 0.72) / 0.28) * Math.PI);
        const hip = V(0, lerp(landH.y, readyH.y, seg(0.72, 1.0, p)) - walkDrop, hipZ);
        const t = new Torso(hip, 4);
        return {
          root: t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: jumpArm(0, 1) },
          legs: {
            L: jumpFoot(V(w, lY, lZ + 0.107), 0, 3, lG),
            R: jumpFoot(V(-w, rY, rZ + 0.107), 0, -3, rG),
          },
        };
      },
      grfAt: (p) => {
        if (p >= 0.10 && p < 0.30) return { strength: pulse(0.10, 0.20, 0.26, 0.30, p), side: 'both', y: 0 };
        if (p > 0.58 && p <= 0.71) return { strength: pulse(0.58, 0.62, 0.66, 0.71, p) * 0.90, side: 'both', y: 0 };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.28 + 0.72 * Math.max(bump(0.10, 0.32, p), bump(0.56, 0.72, p) * 0.85),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 1G. Countermovement Vertical Jump ('cmj') & Reactive Tuck Jump ('tuck') ----
  return {
    stretch: 0, plyo: true, oneWay: true, grf: true,
    dur: isTuck ? 1.68 : 1.92, gap: isTuck ? 0.08 : 0.14,
    phases: isTuck ? [0.0, 0.20, 0.30, 0.66] : [0.0, 0.24, 0.36, 0.68],
    pose: (p) => {
      const tOff = isTuck ? 0.30 : 0.36;
      const tLand = isTuck ? 0.66 : 0.68;
      const dip = bump(0.02, tOff, p);
      const air = arc01(tOff, tLand, p);
      const uAir = clamp((p - tOff) / (tLand - tOff));
      const landDip = bump(tLand, 0.96, p);
      const tuck = isTuck ? bump(tOff + 0.03, tLand - 0.03, p) : 0;
      const grounded = 1 - pulse(tOff - 0.02, tOff + 0.02, tLand - 0.02, tLand + 0.02, p);
      const heelP = p < tOff
        ? 26 * seg(tOff - 0.12, tOff, p)
        : p <= tLand
          ? lerp(26, 16, uAir) - (isTuck ? 32 * tuck : 8 * air)
          : 16 * (1 - seg(tLand, tLand + 0.10, p));

      const maxSh = isTuck ? 22 : 28, maxTh = isTuck ? 54 : 72;
      const sh = p < tOff ? lerp(4, maxSh, dip) : p > tLand ? lerp(4, maxSh - 3, landDip) : 4;
      const th = p < tOff ? lerp(6, maxTh, dip) : p > tLand ? lerp(6, maxTh - 8, landDip) : 6;
      const jumpH = isTuck ? 0.44 : 0.42;
      const airY = air * jumpH;

      const h0 = hipOverFoot(sh, th, V(0.15, airY, 0.107), p >= tOff && p <= tLand ? lerp(26, 16, uAir) : heelP, 14);
      const pitch = p < tOff ? lerp(4, isTuck ? 18 : 28, dip) : p > tLand ? lerp(4, isTuck ? 16 : 24, landDip) : 4;
      const t = new Torso(h0, pitch);

      // Tuck jump: knees snap cleanly upward at apex while torso stays upright
      const fY = airY + tuck * 0.38;
      const fZ = 0.107 + tuck * 0.05;
      const footL = jumpFoot(V(0.15, fY, fZ), heelP, 3, grounded, V(0.08, 0.25 * tuck, 1));

      const swing = isTuck
        ? -0.50 * bump(0.02, tOff, p) + 0.66 * bump(tOff - 0.16, tLand + 0.24, p)
        : -0.70 * bump(0.02, tOff, p) + 0.78 * bump(tOff - 0.18, tLand + 0.24, p);
      const arm = jumpArm(swing, 1);

      return {
        root: t.root,
        spine: { f: isTuck ? 10 * tuck : -2 },
        neck: { look: 0 },
        arms: { L: arm },
        legs: { L: footL },
      };
    },
    grfAt: (p) => {
      const tOff = isTuck ? 0.30 : 0.36;
      const tLand = isTuck ? 0.66 : 0.68;
      if (p >= 0.08 && p < tOff) return { strength: pulse(0.08, tOff - 0.12, tOff - 0.04, tOff, p), side: 'both', y: 0 };
      if (p > tLand && p <= 0.88) return { strength: pulse(tLand, tLand + 0.05, tLand + 0.10, 0.88, p) * 0.90, side: 'both', y: 0 };
      return { strength: 0 };
    },
    impulseAt: (p) => {
      const tOff = isTuck ? 0.30 : 0.36;
      const tLand = isTuck ? 0.66 : 0.68;
      return 0.28 + 0.72 * Math.max(bump(0.08, tOff + 0.02, p), bump(tLand - 0.02, 0.90, p) * 0.85);
    },
    load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
  };
}

// =============================================================================
// 2. PLYOMETRIC UPPER-BODY & TRUNK BALLISTICS
// =============================================================================

export function plyoUpper(k, { kind = 'clapPush', triceps = false, hammer = false } = {}) {
  // ---- 2A. Explosive Clap Push-Up & Incline Box Push-Up (flat palms, exact ankle-pivot geometry) ----
  if (kind === 'clapPush' || kind === 'inclinePlyo') {
    const isClap = kind === 'clapPush';
    const boxH = isClap ? 0 : 0.42;
    const toe = onToes(0.11, isClap ? 0.006 : 0, -0.90);
    const piv = toe.ankle.clone().setX(0), L = PEL - ANK;
    const plank = (a) => new Torso(V(0, piv.y + L * Math.sin(a * D), piv.z + L * Math.cos(a * D)), 90 - a);
    const tilt = (hs) => Math.asin(clamp((hs - piv.y) / (L + SHO), -0.95, 0.95)) / D;

    let up, down, apex, zh, hy;
    if (isClap) {
      mat(k, -0.18);
      hy = 0.006;
      up = tilt(0.565);
      down = tilt(0.195);
      apex = tilt(0.735);
      zh = plank(up).at(0, PEL + SHO, 0).z - 0.015;
    } else {
      down = solve1((a) => plank(a).at(0, 1.30, 0.135).y - boxH - 0.035, 0, 70);
      zh = plank(down).at(0, 1.33, 0).z + 0.02;
      up = solve1((a) => plank(a).at(0.17, PEL + SHO, 0).distanceTo(V(0.30, boxH, zh)) - 0.582, down, 80);
      apex = up + 7.5;
      hy = boxH;
      boxProp(k, 0.68, boxH, 0.44, zh + 0.08);
    }

    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, dur: 1.75, gap: 0.14,
      phases: [0.0, 0.24, 0.38, 0.68],
      pose: (p) => {
        const drop = bump(0.02, 0.34, p);
        const air = arc01(0.38, 0.68, p);
        const landDip = bump(0.68, 0.96, p);
        const ang = p < 0.38
          ? lerp(up, down, drop)
          : p <= 0.68
            ? lerp(up, apex, air)
            : lerp(up, lerp(up, down, 0.52), landDip);
        const t = plank(ang);
        const sh = t.at(0.17, PEL + SHO, 0);

        const clapAmt = isClap ? bump(0.41, 0.65, p) : 0;
        const liftAmt = air;
        const hx = isClap ? lerp(0.30, 0.055, clapAmt) : 0.30;
        // Hands lift in exact sync with torso flight parabola & stay comfortably within shoulder reach
        const rawAirY = isClap ? Math.min(sh.y - 0.34, hy + 0.30 * liftAmt) : hy + 0.20 * liftAmt;
        let handY = p >= 0.38 && p <= 0.68 ? lerp(hy, rawAirY, Math.sqrt(Math.max(0, liftAmt))) : hy;
        const handZ = zh - 0.04 * clapAmt;
        const hPos = V(hx, handY, handZ);
        if (p >= 0.38 && p <= 0.68) {
          const off = hPos.clone().sub(sh);
          if (off.length() > 0.565) hPos.copy(sh).add(off.setLength(0.565));
        }

        // Flat palms on floor/box, smoothly turning inward during clap!
        const palmN = mix(DOWN, V(-1, 0, 0), clapAmt).normalize();
        const fingerD = mix(V(0.08, 0, 1), V(0, -0.20, 1), clapAmt).normalize();
        const hand = {
          g: hPos,
          flat: [fingerD, palmN],
          rad: 0, spread: lerp(5, 2, clapAmt), curl: 0.04 * liftAmt,
          pole: V(0.75, 0.25, -1),
          gird: { pro: lerp(6, -10, drop) + 12 * liftAmt },
        };
        return { root: t.root, spine: { f: -1 }, neck: { f: -14 }, arms: { L: hand }, legs: { L: toe.leg } };
      },
      grfAt: (p) => {
        if (p >= 0.16 && p < 0.38) return { strength: pulse(0.16, 0.26, 0.34, 0.38, p), feet: 'hands', y: hy };
        if (p > 0.68 && p <= 0.88) return { strength: pulse(0.68, 0.72, 0.78, 0.88, p) * 0.88, feet: 'hands', y: hy };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.30 + 0.70 * Math.max(bump(0.16, 0.40, p), bump(0.66, 0.88, p) * 0.85),
      load: (rig) => ({ at: rig.joint('thoracic'), dir: DOWN, ground: true }),
    };
  }

  // ---- 2B. Medicine Ball Throws (real rebound wall / floor bounce / gravity arc, palms cupping ball) ----
  if (/^med|backToss/.test(kind)) {
    const ballR = 0.115;
    const ball = k.part();
    k.add(sphere(ballR, 24), 'rubber', { to: ball });
    k.add(cyl(ballR + 0.001, 0.014, 24), 'mark', { to: ball });
    const cupBall = (pos, side = 1, fDir = Z, pole = V(0.75 * side, -0.5, -0.3)) => ({
      g: pos, flat: [fDir, V(-side, 0, 0)], rad: 0, curl: 0.18, spread: 4, pole,
    });
    // Helper that aligns finger direction roughly with shoulder->hand vector so wrist stays natural (< 40 deg)
    const cupBallAuto = (t, pos, side = 1, pole = V(0.55 * side, -0.45, -0.3)) => {
      const sh = t.at(side * 0.17, PEL + SHO, 0);
      const d = pos.clone().sub(sh);
      d.x = 0;
      if (d.lengthSq() < 1e-4) d.set(0, 0, 1);
      d.normalize();
      return { g: pos, flat: [d, V(-side, 0, 0)], rad: 0, curl: 0.18, spread: 4, pole };
    };

    // Overhead Med-Ball Slam (reach onto balls of feet -> slam into floor -> realistic floor bounce -> catch)
    if (kind === 'medSlam') {
      return {
        stretch: 0, plyo: true, oneWay: true, grf: true, dur: 2.10, gap: 0.14,
        phases: [0.0, 0.28, 0.50, 0.74],
        pose: (p) => {
          const reach = bump(0.04, 0.44, p);
          const slam = pulse(0.36, 0.52, 0.64, 0.88, p);
          const heelP = 20 * bump(0.14, 0.40, p);
          const sh = lerp(4, 26, slam);
          const th = lerp(6, 62, slam);
          const h0 = hipOverFoot(sh, th, V(0.15, 0, 0.107), heelP, 14);
          const pitch = lerp(4, -6, reach) * (1 - slam) + lerp(4, 38, slam);
          const t = new Torso(h0, pitch);

          // Ball path in hands: chest ready (1.20) -> tall overhead (1.92) -> release low (0.76) -> catch bounce (0.98) -> ready
          const bY = p < 0.28
            ? lerp(1.20, 1.92, seg(0.04, 0.26, p))
            : p < 0.54
              ? lerp(1.92, 0.76, smooth(0.28, 0.52, p))
              : p < 0.74
                ? lerp(0.76, 0.98, seg(0.56, 0.72, p))
                : lerp(0.98, 1.20, seg(0.74, 0.96, p));
          const bZ = p < 0.28
            ? lerp(0.32, 0.16, seg(0.04, 0.26, p))
            : p < 0.54
              ? lerp(0.16, 0.42, smooth(0.28, 0.52, p))
              : lerp(0.42, 0.32, seg(0.74, 0.96, p));

          const open = bump(0.50, 0.72, p);
          const gx = ballR + 0.05 * open;
          return {
            root: t.root,
            spine: { f: lerp(-6 * reach, 20, slam) },
            neck: { look: lerp(8 * reach, -12, slam) },
            arms: { L: cupBallAuto(t, V(gx, bY, bZ), 1, V(0.55, -0.55, -0.15)) },
            legs: { L: jumpFoot(V(0.15, 0, 0.107), heelP, 4, 1) },
          };
        },
        sync: (rig, p) => {
          const c = midGrip(rig, V());
          if (p <= 0.50 || p >= 0.72) {
            ball.position.copy(c);
          } else if (p < 0.60) {
            // Fast downward slam to exact floor contact y = ballR
            const u = clamp((p - 0.50) / 0.10);
            ball.position.set(0, lerp(c.y, ballR, u * u), lerp(c.z, 0.42, u));
          } else {
            // Crisp floor rebound arc right back into catching hands!
            const u = clamp((p - 0.60) / 0.12);
            const rise = 1 - (1 - u) * (1 - u);
            ball.position.set(0, lerp(ballR, c.y, rise), lerp(0.42, c.z, u));
          }
        },
        grfAt: (p) => {
          if (p >= 0.16 && p <= 0.46) return { strength: bump(0.16, 0.46, p) * 0.95, side: 'both', y: 0 };
          if (p >= 0.56 && p <= 0.74) return { strength: bump(0.56, 0.74, p) * 0.70, side: 'both', y: 0 };
          return { strength: 0 };
        },
        impulseAt: (p) => 0.30 + 0.70 * bump(0.28, 0.56, p),
        load: (rig) => ({ at: midGrip(rig, V()), dir: DOWN }),
      };
    }

    // Rotational Med-Ball Wall Throw (real angled rebound wall -> hip-to-trunk whip -> wall bounce -> catch)
    if (kind === 'medRot') {
      const wallPos = V(0.92, 1.10, 0.68);
      k.add(rbox(0.06, 2.05, 1.15, 0.01, 2), 'dark', { p: [1.04, 1.02, 0.76], r: [0, -34, 0] });
      return {
        stretch: 0, plyo: true, oneWay: true, side: 0, both: true, dur: 1.95, gap: 0.14,
        phases: [0.0, 0.24, 0.46, 0.74],
        pose: (p) => {
          const coil = bump(0.02, 0.36, p);
          const whip = pulse(0.26, 0.46, 0.68, 0.94, p);
          const yaw = lerp(0, -52, coil) * (1 - whip) + lerp(-12, 46, whip);
          const hipYaw = yaw * 0.52;
          const s = stand({ w: 0.24, knee: 18, pitch: 10, yaw: hipYaw });
          const ang = yaw * D;
          const reach = lerp(0.42, 0.54, whip);
          const handC = V(Math.sin(ang) * reach, 1.18, 0.06 + Math.cos(ang) * reach);
          const fwd = V(Math.sin(ang), 0, Math.cos(ang));
          const sideV = V(Math.cos(ang), 0, -Math.sin(ang));
          const open = bump(0.46, 0.72, p) * 0.045;
          const rPivot = clamp((yaw + 15) / 60) * 24;

          return {
            root: s.t.root,
            spine: { f: 4, r: yaw * 0.62 },
            neck: { r: -yaw * 0.30 },
            arms: {
              L: { g: handC.clone().addScaledVector(sideV, ballR + open), flat: [fwd, sideV.clone().negate()], rad: 0, curl: 0.18, pole: V(0.75, -0.65, -0.35) },
              R: { g: handC.clone().addScaledVector(sideV, -(ballR + open)), flat: [fwd, sideV], rad: 0, curl: 0.18, pole: V(-0.75, -0.65, -0.35) },
            },
            legs: {
              L: jumpFoot(V(0.24, 0, 0.107), 0, 6, 1),
              R: jumpFoot(V(-0.24, 0, 0.107), rPivot, -6 + rPivot * 0.6, 1),
            },
          };
        },
        sync: (rig, p) => {
          const c = midGrip(rig, V());
          if (p <= 0.46 || p >= 0.72) {
            ball.position.copy(c);
          } else if (p < 0.59) {
            const u = clamp((p - 0.46) / 0.13);
            ball.position.lerpVectors(c, wallPos, u);
          } else {
            const u = clamp((p - 0.59) / 0.13);
            ball.position.lerpVectors(wallPos, c, u);
          }
        },
        impulseAt: (p) => 0.30 + 0.70 * bump(0.22, 0.52, p),
        load: (rig) => ({ at: midGrip(rig, V()), dir: V(-0.82, -0.18, -0.54).normalize() }),
      };
    }

    // Overhead Med-Ball Launch / Triceps Throw / Back-Ext Toss (true vertical parabolic launch + catch)
    if (kind === 'medOverhead' || kind === 'backToss') {
      const isBack = kind === 'backToss';
      return {
        stretch: 0, plyo: true, oneWay: true, grf: true, dur: 1.95, gap: 0.14,
        phases: [0.0, 0.24, 0.44, 0.74],
        pose: (p) => {
          const dip = bump(0.02, 0.36, p);
          const launch = pulse(0.28, 0.44, 0.68, 0.90, p);
          const catchDip = bump(0.72, 0.94, p);
          const heelP = 20 * bump(0.32, 0.50, p);

          const sh = lerp(4, isBack ? 18 : 24, dip) + lerp(0, 14, catchDip);
          const th = lerp(6, isBack ? 56 : 52, dip) + lerp(0, 26, catchDip);
          const h0 = hipOverFoot(sh, th, V(0.16, 0, 0.107), heelP, 14);
          const pitch = isBack
            ? lerp(4, 54, dip) - 6 * launch + 12 * catchDip
            : lerp(4, triceps ? 6 : 16, dip) - 5 * launch + 6 * catchDip;
          const t = new Torso(h0, pitch);

          const open = bump(0.44, 0.72, p) * 0.04;
          const handY = triceps
            ? lerp(1.52, 1.98, launch) - 0.10 * dip - 0.08 * catchDip
            : isBack
              ? lerp(1.24, 1.98, launch) - 0.54 * dip - 0.10 * catchDip
              : lerp(1.36, 1.98, launch) - 0.22 * dip - 0.10 * catchDip;
          const handZ = triceps
            ? lerp(0.28, 0.20, launch) + 0.04 * dip
            : isBack
              ? lerp(0.28, 0.10, launch) + 0.14 * dip
              : lerp(0.28, 0.16, launch);
          const handPos = V(ballR + open, handY, handZ);

          return {
            root: t.root,
            spine: { f: isBack ? lerp(0, 8, dip) - 7 * launch : -2 },
            neck: { look: 10 * launch },
            arms: { L: cupBallAuto(t, handPos, 1, triceps ? V(0.35, -0.35, 0.85) : V(0.55, -0.55, 0.15)) },
            legs: { L: jumpFoot(V(0.16, 0, 0.107), heelP, 4, 1) },
          };
        },
        sync: (rig, p) => {
          const c = midGrip(rig, V());
          if (p <= 0.44 || p >= 0.74) {
            ball.position.copy(c);
          } else {
            const arc = arc01(0.44, 0.74, p);
            ball.position.copy(c).add(V(0, arc * 0.72, (isBack ? -0.14 : 0.12) * arc));
          }
        },
        grfAt: (p) => {
          if (p >= 0.20 && p <= 0.46) return { strength: bump(0.20, 0.46, p) * 0.95, side: 'both', y: 0 };
          if (p >= 0.72 && p <= 0.90) return { strength: bump(0.72, 0.90, p) * 0.65, side: 'both', y: 0 };
          return { strength: 0 };
        },
        impulseAt: (p) => 0.28 + 0.72 * bump(0.22, 0.48, p),
        load: (rig) => ({ at: midGrip(rig, V()), dir: DOWN }),
      };
    }

    // Default medChest: Ballistic Med-Ball Chest Pass against a real rebound wall!
    const wallZ = 1.38;
    k.add(rbox(1.15, 2.05, 0.06, 0.01, 2), 'dark', { p: [0, 1.02, wallZ + 0.03] });
    return {
      stretch: 0, plyo: true, oneWay: true, dur: 1.85, gap: 0.14,
      phases: [0.0, 0.22, 0.44, 0.72],
      pose: (p) => {
        const cock = bump(0.02, 0.30, p);
        const push = pulse(0.22, 0.44, 0.68, 0.94, p);
        const s = stand({ w: 0.19, knee: 14, pitch: lerp(5, 11, push) - 3 * cock });
        const hz = lerp(0.26, 0.62, push) - 0.06 * cock;
        const open = bump(0.44, 0.72, p) * 0.04;
        return {
          root: s.t.root, spine: { f: 1 }, neck: { look: 0 },
          arms: { L: { ...cupBall(V(ballR + open, 1.32, hz), 1, Z, V(0.85, -0.35, -0.4)), gird: { pro: push * 14 - 6 * cock } } },
          legs: s.legs,
        };
      },
      sync: (rig, p) => {
        const c = midGrip(rig, V());
        if (p <= 0.44 || p >= 0.72) {
          ball.position.copy(c);
        } else if (p < 0.58) {
          const u = clamp((p - 0.44) / 0.14);
          ball.position.set(0, lerp(c.y, 1.36, u), lerp(c.z, wallZ - ballR, u));
        } else {
          const u = clamp((p - 0.58) / 0.14);
          ball.position.set(0, lerp(1.36, c.y, u), lerp(wallZ - ballR, c.z, u));
        }
      },
      impulseAt: (p) => 0.30 + 0.70 * bump(0.18, 0.48, p),
      load: (rig) => ({ at: midGrip(rig, V()), dir: V(0, -0.20, -1).normalize() }),
    };
  }

  // ---- 2C. Explosive Plyo Pull-Up (Claude exact straight() hang + crisp chest-to-bar pop, zero bar clipping) ----
  if (kind === 'plyoPull') {
    const yb = 2.30, w = 0.34;
    rack(k, { z: 0, h: yb + 0.03, x: 0.6, depth: 0.75 });
    let hang = 0.62;
    const make = (pop, dy = lerp(-hang, -0.09, pop)) => {
      const a0 = lerp(2, -15, pop), sz = lerp(-0.02, -0.14, pop);
      const t = new Torso(V(0, 0, 0), a0), off = t.at(0, PEL + SHO, 0);
      t.p.set(0, yb + dy - off.y, sz - off.z);
      const unweight = smooth(0.82, 1.0, pop);
      // Slight finger-release pop in front/above bar without clipping the steel bar!
      const gy = yb + 0.028 * unweight;
      const gz = -0.028 * unweight;
      return {
        root: t.root,
        spine: { f: lerp(2, -10, pop) },
        neck: { look: lerp(12, 4, pop) },
        arms: { L: { g: V(w, gy, gz), a: V(-1, 0, 0), pole: V(0.95, -1, 0.18), rad: 0.016, curl: lerp(1, 0.30, unweight), gird: { el: lerp(16, -8, pop), pro: lerp(4, -10, pop) } } },
        legs: { L: { u: t.dir(0.03, -1, 0.10), f: t.dir(0, -1, -0.44), pole: t.dir(0, 0, 1), ank: 32 } },
      };
    };
    hang = -straight(k, (v) => make(0, v), -0.86, -0.45);
    return {
      stretch: 0, plyo: true, oneWay: true, dur: 1.95, gap: 0.14,
      phases: [0.0, 0.14, 0.42, 0.60],
      pose: (p) => {
        const pop = p < 0.46 ? seg(0.10, 0.46, p) : 1 - seg(0.56, 0.94, p);
        return make(pop);
      },
      impulseAt: (p) => 0.30 + 0.70 * bump(0.10, 0.56, p),
      load: (rig) => ({ at: midGrip(rig), dir: Y, ground: true }),
    };
  }

  // ---- 2D. Explosive Hang High Pull (RDL countermovement -> triple-ext shrug + rollFoot -> float -> catch) ----
  if (kind === 'highPull') {
    const bar = k.barbell({ plates: [0.18] });
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, dur: 1.95, gap: 0.14,
      phases: [0.0, 0.26, 0.42, 0.62],
      pose: (p) => {
        const dip = bump(0.02, 0.36, p);
        const pull = pulse(0.28, 0.46, 0.58, 0.90, p);
        const heelP = 22 * bump(0.32, 0.54, p);
        const sh = lerp(3, 14, dip);
        const th = lerp(4, 44, dip);
        const h0 = hipOverFoot(sh, th, V(0.16, 0, 0.107), heelP, 12);
        const pitch = lerp(2, 44, dip) - 6 * pull;
        const t = new Torso(h0, pitch);

        const shY = t.at(0, PEL + SHO, 0).y;
        const by = Math.max(shY - 0.55, lerp(0.90, 1.38, pull) - 0.20 * dip);
        const bz = Math.max(clearLegs(h0, by, 0.024), lerp(0.17, 0.22, pull));
        return {
          root: t.root,
          spine: { f: -4 },
          neck: { look: 0 },
          arms: { L: { g: V(0.31, by, bz), a: V(-1, 0, 0), pole: V(0.95, lerp(-0.3, 0.92, pull), -0.35), rad: 0.015, gird: { el: 18 * pull } } },
          legs: { L: jumpFoot(V(0.16, 0, 0.107), heelP, 4, 1) },
        };
      },
      sync: (rig) => { holdBar(bar, rig); },
      grfAt: (p) => (p >= 0.20 && p <= 0.48 ? { strength: bump(0.20, 0.48, p) * 0.95, side: 'both', y: 0 } : { strength: 0 }),
      impulseAt: (p) => 0.28 + 0.72 * bump(0.22, 0.52, p),
      load: handLoad,
    };
  }

  // ---- 2E. Explosive Speed Cable Row (real straight bar so both hands grip solidly!) ----
  if (kind === 'speedRow') {
    const tw = k.tower({ p: [0, 0, 1.32], rot: 180, h: 1.15 }), bar = k.straightbar(0.62), top = V(); let rest = null;
    const s = stand({ w: 0.20, knee: 18, pitch: 10 });
    return {
      stretch: 0, plyo: true, oneWay: true, dur: 1.65, gap: 0.12,
      phases: [0.0, 0.14, 0.36, 0.50],
      pose: (p) => {
        const pull = p < 0.38 ? seg(0.10, 0.38, p) : 1 - seg(0.48, 0.92, p);
        const gz = lerp(0.58, 0.20, pull);
        return {
          root: s.t.root, spine: { f: lerp(2, -5, pull) }, neck: { look: 0 },
          arms: { L: { g: V(0.21, 1.18, gz), a: V(-1, 0, 0), pole: V(0.85, -0.15, -0.8), rad: 0.0155, gird: { pro: lerp(12, -15, pull) } } },
          legs: s.legs,
        };
      },
      sync: (rig) => {
        const c = midGrip(rig, V());
        place(bar, c, X, tw.P.clone().sub(c));
        top.set(0, bar.userData.top, 0).applyQuaternion(bar.quaternion).add(bar.position);
        tw.set(top, rest ?? (rest = tw.P.distanceTo(top)));
      },
      impulseAt: (p) => 0.30 + 0.70 * bump(0.08, 0.48, p),
      load: (rig) => { const c = midGrip(rig, V()); return { at: c, dir: tw.P.clone().sub(c).normalize() }; },
    };
  }

  // ---- 2F. Reactive Band Pull-Apart Snap (real Flex band curving cleanly around chest) ----
  if (kind === 'bandSnap') {
    const band = new Flex(k, 0.0055);
    const s = stand({ w: 0.16, knee: 10 });
    return {
      stretch: 0, plyo: true, oneWay: true, dur: 1.50, gap: 0.10,
      phases: [0.0, 0.14, 0.36, 0.50],
      pose: (p) => {
        const snap = p < 0.38 ? seg(0.10, 0.38, p) : 1 - seg(0.48, 0.92, p);
        const gx = lerp(0.24, 0.62, snap), gz = lerp(0.58, 0.18, snap);
        return {
          root: s.t.root, spine: { f: -3 }, neck: { look: 0 },
          arms: { L: { g: V(gx, 1.38, gz), a: Y, pole: V(0.5, -0.6, -0.8), rad: 0.014, gird: { pro: lerp(8, -14, snap) } } },
          legs: s.legs,
        };
      },
      sync: (rig) => {
        const g = grips(rig);
        const chestZ = s.t.at(0, 1.44, 0.132).z;
        const y = (g[0].g.y + g[1].g.y) / 2;
        const half = ({ g: q, a }, sx) => [
          q.clone().addScaledVector(a, -0.055), q.clone(), q.clone().addScaledVector(a, 0.05),
          V(sx * Math.max(0.10, Math.abs(q.x) * 0.45), y, Math.max(chestZ, lerp(chestZ, q.z, 0.35))),
        ];
        band.set([...half(g[0], 1), ...half(g[1], -1).reverse()]);
      },
      impulseAt: (p) => 0.32 + 0.68 * bump(0.08, 0.48, p),
      load: (rig) => { const g = grips(rig); return { at: g[0].g.clone(), dir: V(0, g[0].g.y, Math.max(g[0].g.z, 0.14)).sub(g[0].g).normalize(), both: true }; },
    };
  }

  // ---- 2G. Explosive Cable Lateral Snap (Claude cable-lateral-raise tower line, zero cable clipping) ----
  if (kind === 'latSnap') {
    const tw = k.tower({ p: [-1.015, 0, 0.34], rot: 90, h: 0.42 }), h = k.dhandle(), e = V(); let rest = null;
    const s = stand({ w: 0.16, knee: 10 });
    return {
      stretch: 0, plyo: true, oneWay: true, side: 0, dur: 1.55, gap: 0.12,
      phases: [0.0, 0.14, 0.38, 0.52],
      pose: (p) => {
        const snap = p < 0.38 ? seg(0.10, 0.38, p) : 1 - seg(0.50, 0.92, p);
        // True circular lateral-raise arc of radius 0.57m around left shoulder (0.17, 1.45) -> natural elbow & < 15 deg wrist!
        const ang = lerp(-82, 0, snap) * D;
        const gx = 0.17 + 0.57 * Math.cos(ang), gy = 1.45 + 0.57 * Math.sin(ang), gz = lerp(0.14, 0.16, snap);
        return {
          root: s.t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: {
            L: { g: V(gx, gy, gz), a: Z, pole: V(0.25, -0.75, -0.6), rad: 0.0155, gird: { el: 4 * snap } },
            R: 'hip',
          },
          legs: s.legs,
        };
      },
      sync: (rig) => { const g = grips(rig, 0.0155)[0]; holdHandle(h, g.g, g.a, tw.P, e); tw.set(e, rest ?? (rest = tw.P.distanceTo(e))); },
      impulseAt: (p) => 0.30 + 0.70 * bump(0.08, 0.50, p),
      load: (rig) => { const g = grips(rig, 0.0155)[0].g.clone(); return { at: g, dir: tw.P.clone().sub(g).normalize() }; },
    };
  }

  // ---- 2H. Reactive 90/90 Cuff Ball Drops (pinned 90° abduction upper arm, genuine drop + catch rebound) ----
  if (kind === 'cuffCatch') {
    const ball = k.part(); k.add(sphere(0.068, 20), 'rubber', { to: ball });
    const s = stand({ w: 0.16, knee: 10 });
    return {
      stretch: 0, plyo: true, oneWay: true, continuous: true, side: 0, dur: 1.25, gap: 0,
      phases: [0.0, 0.18, 0.42, 0.78],
      pose: (p) => {
        // 0..0.16 top hold -> 0.16..0.44 fast drop-catch -> 0.44..0.82 explosive ER snap back up -> 0.82..1.0 hold
        const drop = p < 0.46 ? seg(0.14, 0.44, p) : 1 - seg(0.46, 0.84, p);
        const ang = lerp(84, 24, drop) * D;
        const release = bump(0.10, 0.34, p);
        return {
          root: s.t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: {
            L: { u: V(1, 0.02, 0.16), f: V(-0.04, Math.sin(ang), Math.cos(ang)), pole: V(0, -0.3, -1), a: V(-1, 0, 0), curl: lerp(0.92, 0.18, release), rad: 0.015, gird: { el: 2, pro: lerp(-4, 4, drop) } },
            R: 'hip',
          },
          legs: s.legs,
        };
      },
      sync: (rig, p) => {
        const g = grips(rig)[0];
        const free = arc01(0.12, 0.36, p);
        ball.position.copy(g.g).add(V(0, 0.045 - 0.03 * free, 0.05 * free));
      },
      impulseAt: (p) => 0.34 + 0.66 * bump(0.30, 0.68, p),
      load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: DOWN }),
    };
  }

  // ---- 2I. Explosive Cable Speed Curl (supinated straight bar) & Hammer Grip Snap (real Rope!) ----
  if (kind === 'speedCurl') {
    const tw = k.tower({ p: [0, 0, 1.05], rot: 180, h: 0.24 });
    const rope = hammer ? new Rope(k, { from: -1 }) : null;
    const bar = hammer ? null : k.straightbar(0.56);
    const top = V(); let rest = null;
    const s = stand({ w: 0.16, knee: 12 });
    return {
      stretch: 0, plyo: true, oneWay: true, dur: 1.55, gap: 0.12,
      phases: [0.0, 0.14, 0.36, 0.50],
      pose: (p) => {
        const snap = p < 0.38 ? seg(0.10, 0.38, p) : 1 - seg(0.48, 0.92, p);
        const gy = lerp(0.91, 1.38, snap), gz = lerp(0.19, 0.28, Math.sin(snap * Math.PI));
        return {
          root: s.t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: { g: V(hammer ? 0.19 : 0.22, gy, gz), a: hammer ? V(0, 0.85, 0.52).normalize() : X, pole: V(0.20, -0.3, -1), rad: hammer ? 0.0135 : 0.0155 } },
          legs: s.legs,
        };
      },
      sync: (rig) => {
        if (rope) {
          const g = grips(rig, 0.0135);
          const mid = g[0].g.clone().add(g[1].g).multiplyScalar(0.5);
          top.copy(mid).add(tw.P.clone().sub(mid).setLength(0.24));
          rope.set(top, g);
          tw.set(top, rest ?? (rest = tw.P.distanceTo(top)));
        } else {
          const c = midGrip(rig, V());
          place(bar, c, X, tw.P.clone().sub(c));
          top.set(0, bar.userData.top, 0).applyQuaternion(bar.quaternion).add(bar.position);
          tw.set(top, rest ?? (rest = tw.P.distanceTo(top)));
        }
      },
      impulseAt: (p) => 0.30 + 0.70 * bump(0.08, 0.46, p),
      load: (rig) => { const c = midGrip(rig, V()); return { at: c, dir: tw.P.clone().sub(c).normalize() }; },
    };
  }

  // ---- 2J. Reactive Forearm Drop & Snatch (quiet upper arm, crisp micro-pop + finger open + crush catch) ----
  if (kind === 'wristSnap') {
    const kb = k.kettlebell();
    const s = stand({ w: 0.16, knee: 10 });
    return {
      stretch: 0, plyo: true, oneWay: true, continuous: true, side: 0, dur: 1.30, gap: 0,
      phases: [0.0, 0.16, 0.30, 0.62],
      pose: (p) => {
        const pop = bump(0.10, 0.34, p);
        const catchDip = bump(0.58, 0.82, p);
        const open = bump(0.26, 0.60, p);
        const dy = 0.042 * pop - 0.022 * catchDip;
        const ext = 12 * pop - 8 * catchDip;
        return {
          root: s.t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: {
            L: { g: V(0.22, 1.12 + dy, 0.30), a: V(-1, 0, 0), pole: V(0.20, -1, -0.35), ext, curl: lerp(0.95, 0.16, open), rad: 0.0165 },
            R: 'hip',
          },
          legs: s.legs,
        };
      },
      sync: (rig, p) => {
        const g = grips(rig, 0.0165)[0];
        const hop = arc01(0.24, 0.62, p) * 0.075;
        place(kb, g.g.clone().add(V(0, hop, 0)), X, Y);
      },
      impulseAt: (p) => 0.34 + 0.66 * Math.max(bump(0.10, 0.36, p), bump(0.56, 0.82, p)),
      load: (rig) => ({ at: grips(rig, 0.0165)[0].g.clone(), dir: DOWN }),
    };
  }

  // ---- 2K. Reactive Wall Push-Up Plus Hops (flat palms against wall, grounded ankle-pivot lean) ----
  if (kind === 'wallRebound') {
    const wallZ = 0.58;
    k.add(rbox(1.15, 2.0, 0.06, 0.01, 2), 'dark', { p: [0, 1.0, wallZ + 0.03] });
    const fZ = -0.34;
    const piv = V(0, ANK, fZ + 0.004);
    const L = PEL - ANK;
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, dur: 1.48, gap: 0.08,
      phases: [0.0, 0.22, 0.40, 0.68],
      pose: (p) => {
        const dip = bump(0.02, 0.34, p);
        const hop = arc01(0.40, 0.68, p);
        const landDip = bump(0.68, 0.94, p);
        const lean = 20 + 4.5 * dip - 7.5 * hop + 3 * landDip;
        const a = lean * D;
        const hip = V(0, piv.y + L * Math.cos(a), piv.z + L * Math.sin(a));
        const t = new Torso(hip, lean);
        const hz = wallZ - 0.11 * hop;
        return {
          root: t.root, spine: { f: lerp(-2, 4, hop) }, neck: { f: -8 },
          arms: { L: { g: V(0.24, 1.38, hz), flat: [Y, Z], rad: 0, spread: 5, pole: V(0.7, -0.55, -0.4), gird: { pro: lerp(-8, 18, hop) - 6 * dip } } },
          legs: { L: jumpFoot(V(0.14, 0, fZ + 0.107), lean * 0.55, 2, 1) },
        };
      },
      grfAt: (p) => {
        if (p >= 0.14 && p < 0.40) return { strength: pulse(0.14, 0.24, 0.34, 0.40, p), feet: 'hands', y: 1.38, z: wallZ, dir: [0, 0, -1] };
        if (p > 0.68 && p <= 0.88) return { strength: pulse(0.68, 0.72, 0.78, 0.88, p) * 0.85, feet: 'hands', y: 1.38, z: wallZ, dir: [0, 0, -1] };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.32 + 0.68 * Math.max(bump(0.16, 0.42, p), bump(0.66, 0.88, p) * 0.82),
      load: (rig) => ({ at: rig.joint('thoracic'), dir: V(0, -0.25, -1).normalize() }),
    };
  }

  // ---- 2L. Reactive Band Neck Deceleration (calm athletic posture + single crisp perturbation catch) ----
  if (kind === 'neckReact') {
    const tw = k.tower({ p: [-1.05, 0, 0.02], rot: 90, h: 1.68 }), band = k.cable(0.007);
    const s = stand({ w: 0.16, knee: 10 });
    return {
      stretch: 0, plyo: true, oneWay: true, side: 0, dur: 1.65, gap: 0.12,
      phases: [0.0, 0.18, 0.38, 0.56],
      pose: (p) => {
        // Single crisp lateral tug perturbation (0.16..0.38), reflexive catch snap back to neutral (0.38..0.60), calm hold
        const tug = bump(0.16, 0.46, p) * 6.5 - bump(0.44, 0.66, p) * 1.2;
        return {
          root: s.t.root, spine: { f: -1 }, neck: { l: -tug, f: 2 },
          arms: { L: { u: V(0.22, -1, 0.04).normalize(), f: V(0.12, -1, 0.14).normalize(), pole: V(0.3, 0, -1), pron: 50, curl: 0.22 } },
          legs: s.legs,
        };
      },
      sync: (rig) => { k.span(band, tw.P, rig.at('head', V(-0.088, 1.69, 0.01))); },
      impulseAt: (p) => 0.38 + 0.62 * bump(0.18, 0.58, p),
      load: (rig) => { const h = rig.at('head', V(-0.088, 1.69, 0.01)); return { at: h, dir: tw.P.clone().sub(h).normalize() }; },
    };
  }

  // ---- 2M. Explosive Dip Bar Pop (full continuous plyo drop -> explosive lockout pop -> soft catch) ----
  if (kind === 'dipPop') {
    const mv = REGISTRY.dip?.(k, { lean: [6, 16], belt: false });
    if (mv) {
      const dipAt = (p) => {
        if (p < 0.34) return 0.86 * seg(0.04, 0.30, p);
        if (p < 0.58) return 0.86 * (1 - seg(0.34, 0.54, p));
        return 0.16 * bump(0.58, 0.90, p);
      };
      return {
        ...mv, stretch: 0, plyo: true, oneWay: true, grf: true, dur: 1.75, gap: 0.14,
        phases: [0.0, 0.30, 0.48, 0.62],
        pose: (p) => {
          const dp = dipAt(p);
          const pose = mv.pose(dp);
          // Subtle upward ballistic pop at lockout apex (hands stay safely above/on rails!)
          const pop = bump(0.46, 0.62, p);
          if (pop > 0.001 && pose.root?.p) {
            pose.root = { ...pose.root, p: pose.root.p.clone().add(V(0, 0.032 * pop, 0)) };
            if (pose.arms?.L?.g) pose.arms.L = { ...pose.arms.L, g: pose.arms.L.g.clone().add(V(0, 0.022 * pop, 0)), curl: lerp(1, 0.4, pop) };
          }
          return pose;
        },
        sync: mv.sync ? (rig, p) => mv.sync(rig, dipAt(p)) : undefined,
        grfAt: (p) => {
          if (p >= 0.24 && p <= 0.48) return { strength: bump(0.24, 0.48, p) * 0.95, feet: 'hands', y: 1.34 };
          if (p >= 0.60 && p <= 0.82) return { strength: bump(0.60, 0.82, p) * 0.72, feet: 'hands', y: 1.34 };
          return { strength: 0 };
        },
        impulseAt: (p) => 0.30 + 0.70 * bump(0.22, 0.56, p),
      };
    }
  }

  // ---- 2N. Explosive Prone Y-W Snap (real Claude prone incline Y-raise via arc + ballistic snap envelope) ----
  const yArc = REGISTRY.arc?.(k, {
    body: 'prone', th: 40, s: [0.05, -0.62, 0.78], e: [0.5, 0.86, 0.18],
    axis: [[0, 0.78, 0.62], [-0.8, 0.5, 0]], flex: [4, 6], knob: 0.045, w0: 0.055, gird1: { pro: -6 },
  });
  if (yArc) {
    const yAt = (p) => (p < 0.40 ? seg(0.08, 0.38, p) : 1 - seg(0.48, 0.92, p));
    return {
      ...yArc, stretch: 0, plyo: true, oneWay: true, dur: 1.60, gap: 0.12,
      phases: [0.0, 0.12, 0.36, 0.50],
      pose: (p) => yArc.pose(yAt(p)),
      sync: yArc.sync ? (rig, p) => yArc.sync(rig, yAt(p)) : undefined,
      load: (rig, p) => yArc.load(rig, yAt(p)),
      impulseAt: (p) => 0.30 + 0.70 * bump(0.08, 0.48, p),
    };
  }
  return { stretch: 0, plyo: true, pose: () => ({ root: stand().t.root }), load: handLoad };
}

// =============================================================================
// 3. STABILIZATION PATTERNS (GROUNDED, CONTROLLED, ZERO JITTER OR CLIPPING)
// =============================================================================

export function stabMove(k, { kind = 'shoulderTap' } = {}) {
  // ---- 3A. Bottoms-Up Kettlebell Press (vertical forearm directly under inverted bell) ----
  if (kind === 'bottomsUp') {
    const kb = k.kettlebell();
    const s = stand({ w: 0.18, knee: 10 });
    return {
      stretch: 0, stab: true, side: 0,
      pose: (p) => {
        const y = lerp(1.44, 2.02, p), x = lerp(0.22, 0.17, p), z = lerp(0.13, 0.03, p);
        return {
          root: { p: s.t.p, r: [-1, 0, -1.5 * p] },
          spine: { f: -2, l: -2 * p },
          neck: { look: 0 },
          arms: {
            L: { g: V(x, y, z), a: V(-0.96, 0, 0.28).normalize(), pole: V(0.32, -0.85, 0.42), rad: 0.0165, ext: 0, gird: { el: lerp(0, 10, p), up: lerp(0, 6, p) } },
            R: { u: V(-0.34, -0.92, 0.12).normalize(), f: V(-0.22, -0.82, 0.52).normalize(), pole: V(-0.4, -0.2, -1), pron: 85, curl: 0.85 },
          },
          legs: s.legs,
        };
      },
      // Kettlebell balanced upside-down strictly above fist
      sync: (rig) => { const g = grips(rig, 0.0165)[0]; place(kb, g.g.clone(), g.a, DOWN); },
      load: (rig) => ({ at: grips(rig, 0.0165)[0].g.clone(), dir: DOWN, stab: true }),
    };
  }

  // ---- 3B. Half-Kneeling Landmine Press (Claude kneeling pad + exact spherical-arc bar end) ----
  if (kind === 'kneelLandmine') {
    const yk = 0.04 + 0.057;
    const P = V(0, yk + T1 * 0.998, -0.06);
    const t = new Torso(P, 3);
    k.add(rbox(0.46, 0.05, 0.50, 0.02, 3), 'mat', { p: [0.08, 0.0155, -0.14] });
    const L = 1.86, R = L - 0.045;
    // Place landmine floor pivot so bar end arcs smoothly from front of left shoulder to tall overhead reach
    const piv = V(0.12, 0.06, 1.80);
    const swivel = k.part();
    landBar(k, swivel, L, [0.14]); landBase(k, piv); swivel.position.copy(piv);

    const at = (p) => {
      const a = lerp(31, 45.5, p) * D;
      const az = lerp(-3, 1.5, p) * D;
      return V(R * Math.cos(a) * Math.sin(-az), R * Math.sin(a), -R * Math.cos(a)).add(piv);
    };
    return {
      stretch: 0, stab: true, side: 0,
      pose: (p) => {
        const g = at(p);
        return {
          root: t.root,
          spine: { f: -2, r: lerp(4, -5, p) },
          neck: { look: 2 },
          arms: {
            L: { g, a: g.clone().sub(piv).normalize(), pole: V(0.55, -1, -0.25), rad: 0.0245, gird: { pro: lerp(-4, 14, p), up: lerp(0, 8, p) } },
            R: 'thigh',
          },
          legs: {
            L: { u: V(-0.02, -1, 0), f: V(0, 0.02, -1), pole: Z, ank: 66 },
            R: { p: V(-0.14, 0, 0.46), r: [0, -2, 0], pole: V(-0.06, 0.6, 1) },
          },
        };
      },
      sync: (rig) => { const c = grips(rig, 0.0245)[0].g; swivel.quaternion.setFromUnitVectors(V(0, 0, -1), c.clone().sub(piv).normalize()); },
      load: (rig) => ({ at: grips(rig, 0.0245)[0].g.clone(), dir: V(0, -0.82, -0.57).normalize(), stab: true }),
    };
  }

  // ---- 3C. Plank Anti-Rotation Shoulder Taps (flat palms on mat, real opposite-shoulder tap, rock-solid hips) ----
  if (kind === 'shoulderTap') {
    mat(k, -0.18);
    const toe = onToes(0.19, 0.006, -0.88), L = PEL - ANK;
    const sg = Math.asin((0.568 - toe.ankle.y) / (L + SHO)) / D;
    const t = new Torso(V(0, toe.ankle.y + L * Math.sin(sg * D), toe.ankle.z + L * Math.cos(sg * D)), 90 - sg);
    const basePose = { root: t.root, spine: { f: 1 }, neck: { f: -14 } };
    const T = trunk(k, basePose);
    const sL = T.at('thorax', 0.17, PEL + SHO, 0);
    const tapTargetL = T.at('thorax', -0.15, 1.44, 0.10); // left hand taps right front shoulder
    const tapTargetR = T.at('thorax', 0.15, 1.44, 0.10);  // right hand taps left front shoulder
    const floorL = V(0.21, 0.006, sL.z);
    const floorR = V(-0.21, 0.006, sL.z);

    return {
      stretch: 0, stab: true, oneWay: true, continuous: true, dur: 4.2, gap: 0, joint: 'spine',
      pose: (p) => {
        // Left taps smoothly on p in [0.04, 0.46], Right taps smoothly on p in [0.54, 0.96]
        const lTap = pulse(0.04, 0.22, 0.28, 0.46, p);
        const rTap = pulse(0.54, 0.72, 0.78, 0.96, p);
        const hL = mix(floorL, tapTargetL, lTap);
        const hR = mix(floorR, tapTargetR, rTap);
        const legL = { ...toe.leg };
        const legR = { ...toe.leg, p: toe.leg.p.clone().setX(-0.19) };
        return {
          ...basePose,
          arms: {
            L: { g: hL, flat: [mix(V(0.06, 0, 1), V(-0.78, 0.42, 0.45), lTap).normalize(), mix(DOWN, V(-0.35, -0.45, -0.82), lTap).normalize()], rad: 0, spread: lerp(5, 1, lTap), pole: V(0.7, 0.25, -1), gird: { pro: 8 - 4 * lTap } },
            R: { g: hR, flat: [mix(V(-0.06, 0, 1), V(0.78, 0.42, 0.45), rTap).normalize(), mix(DOWN, V(0.35, -0.45, -0.82), rTap).normalize()], rad: 0, spread: lerp(5, 1, rTap), pole: V(-0.7, 0.25, -1), gird: { pro: 8 - 4 * rTap } },
          },
          legs: { L: legL, R: legR },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, brace: true, stab: true }),
      sideOf: (p) => [lerp(1, 0.72, pulse(0.06, 0.20, 0.30, 0.44, p)), lerp(1, 0.72, pulse(0.56, 0.70, 0.80, 0.94, p))],
    };
  }

  // ---- 3D. Quadruped Bear Hover Shoulder Tap (Claude exact bear geometry: knees 4cm off mat + flat palms) ----
  if (kind === 'bearTap') {
    mat(k, -0.12);
    const kz = -0.24, ky = 0.105, o = onToes(0.12, 0.006, 0);
    const h = V(0, ky + T1 * 0.997, kz + 0.02);
    const az = kz - Math.sqrt(Math.max(0.01, T2 * T2 - (o.ankle.y - ky) ** 2));
    const t = new Torso(h, 88);
    const basePose = { root: t.root, spine: { f: 3 }, neck: { f: -10 } };
    const T = trunk(k, basePose);
    const sL = T.at('thorax', 0.17, PEL + SHO, 0);
    const tapTargetL = T.at('thorax', -0.15, 1.44, 0.10);
    const tapTargetR = T.at('thorax', 0.15, 1.44, 0.10);
    const floorL = V(0.19, 0.006, sL.z + 0.005);
    const floorR = V(-0.19, 0.006, sL.z + 0.005);
    const legL = onToes(0.12, 0.006, az - o.ankle.z, 80, { pole: V(0, -1, 0.3) }).leg;

    return {
      stretch: 0, stab: true, oneWay: true, continuous: true, dur: 4.2, gap: 0, joint: 'spine',
      pose: (p) => {
        const lTap = pulse(0.04, 0.22, 0.28, 0.46, p);
        const rTap = pulse(0.54, 0.72, 0.78, 0.96, p);
        return {
          ...basePose,
          arms: {
            L: { g: mix(floorL, tapTargetL, lTap), flat: [mix(V(0.05, 0, 1), V(-0.78, 0.42, 0.45), lTap).normalize(), mix(DOWN, V(-0.35, -0.45, -0.82), lTap).normalize()], rad: 0, spread: lerp(4, 1, lTap), pole: V(0.6, 0.2, -1), gird: { pro: 9 - 4 * lTap } },
            R: { g: mix(floorR, tapTargetR, rTap), flat: [mix(V(-0.05, 0, 1), V(0.78, 0.42, 0.45), rTap).normalize(), mix(DOWN, V(0.35, -0.45, -0.82), rTap).normalize()], rad: 0, spread: lerp(4, 1, rTap), pole: V(-0.6, 0.2, -1), gird: { pro: 9 - 4 * rTap } },
          },
          legs: { L: legL },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, brace: true, stab: true }),
      sideOf: (p) => [lerp(1, 0.72, pulse(0.06, 0.20, 0.30, 0.44, p)), lerp(1, 0.72, pulse(0.56, 0.70, 0.80, 0.94, p))],
    };
  }

  // ---- 3E. Serratus Forearm Wall Slide (forearms & ulnar hand edge gliding cleanly flush along wall) ----
  if (kind === 'wallSlide') {
    const wallZ = 0.28;
    k.add(rbox(1.15, 2.08, 0.05, 0.01, 2), 'dark', { p: [0, 1.04, wallZ + 0.025] });
    const s = stand({ w: 0.16, knee: 10, z: -0.07 });
    return {
      stretch: 0, stab: true,
      pose: (p) => {
        // Upper arm sweeps smoothly forward-upward so elbow glides vertically along the wall while forearm stays strictly vertical against the wall!
        const elAng = lerp(-12, 48, p) * D;
        const u = V(0.07, Math.sin(elAng), Math.cos(elAng)).normalize();
        const f = V(0.0, 0.996, 0.08).normalize();
        return {
          root: s.t.root,
          spine: { f: -2 },
          neck: { look: 0 },
          arms: { L: { u, f, pole: V(0.18, -1, 0.35), pron: 92, curl: 0.05, gird: { pro: 10, up: lerp(2, 16, p), el: lerp(0, 12, p) } } },
          legs: s.legs,
        };
      },
      load: (rig) => ({ at: midGrip(rig, V()), dir: V(0, -0.7, -0.7).normalize(), stab: true }),
    };
  }

  // ---- 3F. Single-Leg Y-Balance Star Reach (centered COM, reach strictly within leg length, flat stance foot) ----
  if (kind === 'starReach') {
    return {
      stretch: 1, stab: true, side: 0,
      pose: (p) => {
        const h = hipFrom(lerp(5, 28, p), lerp(6, 52, p), { out: 8 });
        h.x = 0.055; // shift pelvis cleanly over stance foot for authentic single-leg balance
        const t = new Torso(h, lerp(4, 22, p));
        // Reach forward-outward strictly within 0.80m of right hip, hovering 2.5 cm off floor at peak
        const reach = V(lerp(-0.14, -0.22, p), lerp(0.08, 0.025, p), lerp(0.04, 0.44, p));
        return {
          root: t.root,
          spine: { f: -2 },
          neck: { look: 0 },
          arms: { L: 'waist' },
          legs: {
            L: { p: V(0.10, 0, 0.107), r: [0, 2, 0] },
            R: jumpFoot(reach, lerp(6, 16, p), -6, 0, V(-0.08, 0.4, 1)),
          },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true, stab: true }),
    };
  }

  // ---- 3G. Single-Leg Glute Bridge March (100% continuous IK — vertical stance shin + crisp 90/90 march) ----
  if (kind === 'bridgeMarch') {
    mat(k, 0.08);
    const b = bridge(k, () => ({ a: -110, f: 4, z: -0.36 }), 0.012)(0);
    const zs = trunk(k, b).at('thorax', 0, PEL + SHO, 0).z;
    const zFoot = 0.64;
    return {
      stretch: 0, stab: true, oneWay: true, continuous: true, dur: 4.4, gap: 0, joint: 'hip',
      pose: (p) => {
        const lUp = pulse(0.04, 0.24, 0.28, 0.48, p);
        const rUp = pulse(0.52, 0.72, 0.76, 0.96, p);
        const leg = (side, up) => {
          const sx = side ? -0.15 : 0.15;
          // Stance foot grounded under knee (z=0.64) -> marches knee cleanly up toward 90/90 hip flexion (ankle stays ~0.48m from hip, ZERO knee fold clamp!)
          const pos = V(sx, lerp(0.008, 0.48, up), lerp(zFoot, 0.52, up));
          return jumpFoot(pos, lerp(0, 12, up), 0, 1 - smooth(0.02, 0.12, up), V(side ? -0.06 : 0.06, 1, 0.35));
        };
        return {
          ...b,
          arms: { L: { g: V(0.27, 0.007, zs + 0.545), flat: [Z, DOWN], rad: 0, pole: V(1, 0.35, -0.2), spread: 4 } },
          legs: { L: leg(0, lUp), R: leg(1, rUp) },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, stab: true }),
      sideOf: (p) => [lerp(1, 0.60, pulse(0.04, 0.24, 0.28, 0.48, p)), lerp(1, 0.60, pulse(0.52, 0.72, 0.76, 0.96, p))],
    };
  }

  // ---- 3H. Deep Cervical Flexor Control (chin tuck, subtle clinical nod + flat hands on mat) ----
  mat(k, 0.10);
  const t = new Torso(V(0, BACK + 0.012, 0.26), -90);
  return {
    stretch: 0, stab: true, joint: 'neck',
    pose: (p) => ({
      root: t.root,
      spine: { f: 0 },
      neck: { f: lerp(0, 14, p) },
      arms: { L: { g: V(0.25, 0.008, 0.24), flat: [Z, DOWN], rad: 0, pole: V(1, 0.25, -0.2), spread: 4 } },
      legs: { L: { p: V(0.14, 0.008, 0.73), r: [0, -6, 0], pole: V(0.05, 1, 0.3) } },
    }),
    load: (rig) => ({ at: rig.joint('head'), dir: DOWN, stab: true }),
  };
}

// =============================================================================
// 4. PRECISION STATIC ISOMETRIC HOLDS (ROCK-SOLID JOINTS + MICRO-BREATHING)
// =============================================================================

/** Defensively normalize legacy baseArgs in case any mismatched arg slips through. */
function normalizeIsoBase(base, baseArgs = {}) {
  const a = { ...baseArgs };
  if (base === 'calfRaise' && a.kind === 'one') a.kind = 'single';
  if (base === 'curl' && a.hammer && a.roll === undefined) { a.roll = 90; a.u = a.u || [[0.21, -1, 0], [0.10, -1, 0.08]]; }
  if (base === 'curl' && a.incline) {
    return ['curl', { body: 'upright', th: 52, u: [[0.26, -1, -0.02], [0.24, -1, 0.04]], flex: [8, 128], roll: 0, inward: -12 }];
  }
  if (base === 'arc' && a.side !== undefined && a.one === undefined) { a.one = true; delete a.side; }
  if (base === 'arc' && a.load === 'cable' && !a.one && Array.isArray(a.pulley) && Math.abs(a.pulley[0]) < 0.05) {
    a.load = 'rope';
  }
  if (base === 'hipThrust' && a.floor && a.one && !a.load) a.load = 'none';
  return [base, a];
}

/**
 * Wrap any movement pattern as a rock-solid isometric hold locked at exact phase `at`.
 * Limbs, bars, handles, cables, and grounded contacts stay 100% locked; only the ribcage
 * exhibits ultra-subtle organic breathing (~0.45°).
 */
export function wrapStaticIso(inner, at = 0.5) {
  const fixedP = clamp(at, 0, 1);
  return {
    ...inner,
    still: true,
    iso: true,
    continuous: true,
    pose: (p) => {
      const basePose = inner.pose(fixedP);
      const breath = Math.sin(p * Math.PI * 2) * 0.45;
      const sp = basePose.spine ? { ...basePose.spine } : {};
      sp.f = (sp.f || 0) + breath;
      return { ...basePose, spine: sp };
    },
    sync: inner.sync ? (rig) => inner.sync(rig, fixedP) : undefined,
    load: (rig) => inner.load(rig, fixedP),
  };
}

export function isoHold(k, { base = 'wallSit', baseArgs = {}, at = 0.5 } = {}) {
  const [normBase, normArgs] = normalizeIsoBase(base, baseArgs);
  const fn = REGISTRY[normBase];
  if (!fn) throw new Error(`isoHold: unknown base move "${normBase}"`);
  const inner = fn(k, normArgs);
  return wrapStaticIso(inner, at);
}
