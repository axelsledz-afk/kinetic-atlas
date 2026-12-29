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
import { SphereGeometry, TorusGeometry } from 'three';
import { V, D, X, Y, Z, DOWN, Torso, lerp, mix, rot, clamp, smooth, solve1, stand, hipFrom, holdBar, holdBells, holdHandle, handLoad, midGrip, grips, place, straight, trunk, onToes, bridge, clearLegs, PEL, SHO, BACK, SEAT, ANK, T1, T2 } from './moves.js';
import { rack, bench } from './gym.js';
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

  // ---- 1G. Continuous Lateral Mini-Hurdle Hops ('hurdle', reactive L <-> R hop clearing 0.34m hurdle) ----
  if (kind === 'hurdle') {
    const H_BAR = 0.34;
    // Sleek mini-hurdle running along Z at x = 0 so bilateral hops clear it cleanly with zero bar clips
    k.tube([[0, H_BAR, -0.32], [0, H_BAR, 0.32]], { r: 0.015, bend: 0, mat: 'mark' });
    for (const z of [-0.32, 0.32]) {
      k.tube([[0, 0.014, z], [0, H_BAR, z]], { r: 0.012, bend: 0, mat: 'dark' });
      k.tube([[-0.11, 0.012, z], [0.11, 0.012, z]], { r: 0.012, bend: 0, mat: 'dark' });
    }
    const xA = -0.32, xB = 0.32, w = 0.11;
    return {
      stretch: 0, plyo: true, grf: true, swap: true, linear: true, dur: 1.24, gap: 0.05,
      phases: [0.0, 0.16, 0.24, 0.76],
      pose: (p) => {
        const dipL = bump(0.0, 0.24, p), dipR = bump(0.76, 1.0, p);
        const dip = dipL + dipR;
        const air = arc01(0.24, 0.76, p);
        const uAir = clamp((p - 0.24) / 0.52);
        const grounded = 1 - pulse(0.22, 0.26, 0.74, 0.78, p);
        const cx = lerp(xA, xB, seg(0.22, 0.78, p));
        const heelP = p < 0.24 ? 24 * seg(0.12, 0.24, p) : p > 0.76 ? 24 * (1 - seg(0.76, 0.88, p)) : lerp(24, 16, Math.sin(uAir * Math.PI)) - 22 * air;
        const sh = p < 0.24 ? lerp(5, 22, dipL) : p > 0.76 ? lerp(5, 22, dipR) : 5;
        const th = p < 0.24 ? lerp(7, 50, dipL) : p > 0.76 ? lerp(7, 50, dipR) : 7;
        const hipY_base = hipOverFoot(sh, th, V(w, 0, 0.107), p < 0.24 || p > 0.76 ? heelP : 24, 12).y;
        const hip = V(cx, hipY_base + air * 0.42, 0);
        const leanZ = -Math.sin(uAir * Math.PI) * 5;
        const t = new Torso(hip, lerp(6, 22, dip) + 4 * air, 0, leanZ);
        // High knee-tuck clearance: feet soar to y = 0.58m (+24 cm over the 0.34m crossbar!)
        const fY = air * 0.42 + 0.18 * bump(0.24, 0.76, p);
        const swing = -0.48 * dip + 0.64 * bump(0.14, 0.86, p);
        return {
          root: t.root, spine: { f: 8 * air }, neck: { look: 0 },
          arms: { L: jumpArm(swing, 1), R: jumpArm(swing, -1) },
          legs: {
            L: jumpFoot(V(cx + w, fY, 0.107), heelP, 2, grounded, V(0.08, 0.2 * air, 1)),
            R: jumpFoot(V(cx - w, fY, 0.107), heelP, -2, grounded, V(-0.08, 0.2 * air, 1)),
          },
        };
      },
      grfAt: (p) => {
        if (p < 0.24) return { strength: pulse(0.0, 0.10, 0.18, 0.24, p), side: 'both', y: 0 };
        if (p > 0.76) return { strength: pulse(0.76, 0.82, 0.90, 1.0, p) * 0.92, side: 'both', y: 0 };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.30 + 0.70 * Math.max(bump(0.0, 0.26, p), bump(0.74, 1.0, p) * 0.90),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 1H. Explosive Lateral Box Push-Off ('latBox', unilateral continuous push-off from side plyo box) ----
  if (kind === 'latBox') {
    const BOX_H = 0.36, BOX_X = 0.36;
    const pad = 0.012;
    k.add(rbox(0.48, BOX_H - pad, 0.52, 0.014, 3), 'wood', { p: [BOX_X, (BOX_H - pad) / 2, 0.06] });
    k.add(rbox(0.46, pad, 0.50, 0.004, 1), 'rubber', { p: [BOX_X, BOX_H - pad / 2, 0.06] });
    return {
      stretch: 0, plyo: true, oneWay: true, continuous: true, grf: true, side: 0, dur: 1.56, gap: 0,
      phases: [0.0, 0.22, 0.34, 0.68],
      pose: (p) => {
        const dip = bump(0.0, 0.34, p), landDip = bump(0.68, 1.0, p);
        const loadAmt = dip + landDip * 0.85;
        const air = arc01(0.34, 0.68, p);
        const uAir = clamp((p - 0.34) / 0.34);
        const groundedL = 1 - pulse(0.32, 0.36, 0.66, 0.70, p);
        const groundedR = 1 - pulse(0.18, 0.24, 0.74, 0.82, p);
        const lPitch = p < 0.34 ? 26 * seg(0.20, 0.34, p) : p <= 0.68 ? lerp(26, 14, uAir) : 14 * (1 - seg(0.68, 0.80, p));

        // Pelvis shifts over Left box leg during load, launches tall into air, lands softly back onto box
        const hipX = lerp(0.08, 0.16, bump(0.08, 0.36, p)) - 0.05 * air;
        const hipY = lerp(0.86, 0.74, loadAmt) + 0.12 * seg(0.20, 0.34, p) * (1 - smooth(0.68, 0.84, p)) + air * 0.34;
        const t = new Torso(V(hipX, hipY, 0.02), lerp(8, 22, loadAmt) * (1 - air) + 4 * air, 0, lerp(4, -5, air));

        const lY = BOX_H + air * 0.32;
        const rY = lerp(0, 0.10, seg(0.16, 0.34, p)) * (1 - smooth(0.68, 0.84, p)) + air * 0.36;
        const rZ = 0.107 + 0.12 * air;
        const swing = -0.58 * dip + 0.80 * bump(0.18, 0.78, p);
        return {
          root: t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: jumpArm(swing, 1), R: jumpArm(swing * 0.9, -1) },
          legs: {
            L: jumpFoot(V(0.24, lY, 0.107), lPitch, 3, groundedL, V(0.08, 0.15, 1)),
            R: jumpFoot(V(-0.15, rY, rZ), lerp(0, -10, air), -4, groundedR, V(-0.10, 0.25 * air, 1)),
          },
        };
      },
      grfAt: (p) => {
        if (p >= 0.06 && p < 0.34) return { strength: pulse(0.06, 0.18, 0.28, 0.34, p), side: 0, y: BOX_H };
        if (p > 0.68 && p <= 0.92) return { strength: pulse(0.68, 0.74, 0.82, 0.92, p) * 0.88, side: 0, y: BOX_H };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.30 + 0.70 * Math.max(bump(0.08, 0.36, p), bump(0.66, 0.92, p) * 0.85),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 1I. Single-Leg Broad Jump ('slBroad', unilateral horizontal leap + stick + grounded 2-step walk-back) ----
  if (kind === 'slBroad') {
    const z0 = -0.34, z1 = 0.34, sx = 0.095;
    for (const zm of [z0, z1]) k.add(rbox(0.46, 0.004, 0.032, 0.001, 1), 'mark', { p: [0, 0.002, zm + 0.107] });
    const readyH = hipOverFoot(5, 8, V(sx, 0, z0 + 0.107), 0, 10); readyH.x = 0.055;
    const landH = hipOverFoot(5, 8, V(sx, 0, z1 + 0.107), 0, 10); landH.x = 0.055;
    const rRestPos = (bz) => V(-0.11, 0.24, bz - 0.14);
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, side: 0, dur: 2.58, gap: 0.12,
      phases: [0.0, 0.20, 0.30, 0.58],
      pose: (p) => {
        if (p <= 0.72) {
          const dip = bump(0.02, 0.30, p);
          const air = arc01(0.30, 0.58, p);
          const landDip = bump(0.58, 0.72, p);
          const uAir = clamp((p - 0.30) / 0.28);
          const grounded = 1 - pulse(0.28, 0.32, 0.56, 0.60, p);
          const baseZ = p < 0.30 ? lerp(z0, z0 + 0.07, seg(0.20, 0.30, p)) : p <= 0.58 ? lerp(z0 + 0.07, z1, uAir) : z1;
          const heelP = p < 0.30 ? 26 * seg(0.20, 0.30, p) : p <= 0.58 ? lerp(26, 12, uAir) - 16 * air : 12 * (1 - seg(0.58, 0.68, p));
          const sh = p < 0.30 ? lerp(5, 24, dip) : p > 0.58 ? lerp(5, 22, landDip) : 5;
          const th = p < 0.30 ? lerp(8, 56, dip) : p > 0.58 ? lerp(8, 52, landDip) : 8;
          const h0 = hipOverFoot(sh, th, V(sx, air * 0.26, baseZ + 0.107), heelP, 10);
          h0.x = 0.055;
          const pitch = p < 0.30 ? lerp(5, 32, dip) + 10 * seg(0.18, 0.30, p) : p <= 0.58 ? lerp(15, 5, uAir) + 10 * air : lerp(5, 24, landDip);
          const t = new Torso(h0, pitch);
          const fZ = baseZ + 0.107 + (p >= 0.30 && p <= 0.58 ? lerp(-0.08, 0.06, uAir) * air : 0);
          const fY = air * 0.26 + (p >= 0.30 && p <= 0.58 ? 0.09 * air : 0);
          const swing = -0.60 * bump(0.02, 0.30, p) + 0.68 * bump(0.14, 0.72, p);
          const rDrive = bump(0.22, 0.58, p);
          // Continuous IK free leg hovering safely above floor (zero IK/FK switch, zero floor dip!)
          const rPos = V(-0.11, 0.24 + air * 0.28 + 0.06 * rDrive - 0.04 * (dip + landDip), baseZ - 0.14 + 0.24 * rDrive);
          return {
            root: t.root, spine: { f: -2 }, neck: { look: 0 },
            arms: { L: jumpArm(swing, 1), R: jumpArm(swing, -1) },
            legs: {
              L: jumpFoot(V(sx, fY, fZ), heelP, 2, grounded),
              R: jumpFoot(rPos, lerp(16, -8, rDrive), -4, 0, V(-0.08, 0.25, 1)),
            },
          };
        }
        // 0.72..1.00: Smooth grounded walk-back returning cleanly to exact single-leg stance
        const s1 = smooth(0.72, 0.82, p), s2 = smooth(0.82, 0.92, p), s3 = smooth(0.92, 1.00, p);
        const zMid = 0.0;
        const hZOff = readyH.z - z0;
        let hipZ, hipX = 0.055, lZ, lY = 0, lG = 1, legR;
        if (p <= 0.82) {
          hipZ = lerp(landH.z, 0.18 + hZOff, s1); hipX = lerp(0.055, -0.02, s1);
          lZ = z1;
          const rPos = mix(rRestPos(z1), V(-0.11, 0, zMid + 0.107), s1);
          rPos.y += 0.04 * Math.sin(s1 * Math.PI);
          legR = jumpFoot(rPos, lerp(16, 0, s1), lerp(-4, -2, s1), smooth(0.82, 1.0, s1), V(-0.08, 0.2, 1));
        } else if (p <= 0.92) {
          hipZ = lerp(0.18 + hZOff, -0.16 + hZOff, s2); hipX = lerp(-0.02, 0.04, s2);
          lZ = lerp(z1, z0, s2); lY = 0.06 * Math.sin(s2 * Math.PI); lG = s2 < 0.05 || s2 > 0.95 ? 1 : 0;
          legR = jumpFoot(V(-0.11, 0, zMid + 0.107), 0, -2, 1, V(-0.08, 0.2, 1));
        } else {
          hipZ = lerp(-0.16 + hZOff, readyH.z, s3); hipX = lerp(0.04, 0.055, s3);
          lZ = z0;
          const rPos = mix(V(-0.11, 0, zMid + 0.107), rRestPos(z0), s3);
          rPos.y += 0.04 * Math.sin(s3 * Math.PI);
          legR = jumpFoot(rPos, lerp(0, 16, s3), lerp(-2, -4, s3), 1 - smooth(0, 0.20, s3), V(-0.08, 0.25, 1));
        }
        const walkDrop = 0.045 * Math.sin(clamp((p - 0.72) / 0.28) * Math.PI);
        const hip = V(hipX, lerp(landH.y, readyH.y, smooth(0.72, 1.0, p)) - walkDrop, hipZ);
        const t = new Torso(hip, 5);
        return {
          root: t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: jumpArm(0, 1), R: jumpArm(0, -1) },
          legs: { L: jumpFoot(V(sx, lY, lZ + 0.107), 0, 2, lG), R: legR },
        };
      },
      grfAt: (p) => {
        if (p >= 0.10 && p < 0.30) return { strength: pulse(0.10, 0.20, 0.26, 0.30, p), side: 0, y: 0 };
        if (p > 0.58 && p <= 0.71) return { strength: pulse(0.58, 0.62, 0.66, 0.71, p) * 0.90, side: 0, y: 0 };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.28 + 0.72 * Math.max(bump(0.10, 0.32, p), bump(0.56, 0.72, p) * 0.88),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 1J. Lateral Zig-Zag Cut Hops ('zigzag', tight reactive slalom cuts across center agility line) ----
  if (kind === 'zigzag') {
    k.add(rbox(0.036, 0.004, 1.15, 0.001, 1), 'mark', { p: [0, 0.002, 0.04] });
    const w = 0.11;
    return {
      stretch: 0, plyo: true, grf: true, swap: true, linear: true, dur: 1.14, gap: 0.04,
      phases: [0.0, 0.16, 0.26, 0.74],
      pose: (p) => {
        const dipL = bump(0.0, 0.26, p), dipR = bump(0.74, 1.0, p);
        const dip = dipL + dipR;
        const air = arc01(0.26, 0.74, p);
        const uT = seg(0.22, 0.78, p);
        const s = lerp(-1, 1, uT);
        const grounded = 1 - pulse(0.24, 0.28, 0.72, 0.76, p);
        const cx = lerp(-0.26, 0.26, uT), cz = lerp(-0.10, 0.10, uT);
        const heelP = p < 0.26 ? lerp(12, 26, seg(0.12, 0.26, p)) : p > 0.74 ? lerp(26, 12, seg(0.74, 0.88, p)) : lerp(26, -12, air);
        const sh = p < 0.26 ? lerp(8, 22, dipL) : p > 0.74 ? lerp(8, 22, dipR) : 8;
        const th = p < 0.26 ? lerp(12, 46, dipL) : p > 0.74 ? lerp(12, 46, dipR) : 12;
        const hBase = hipOverFoot(sh, th, V(w, 0, cz + 0.107), p < 0.26 || p > 0.74 ? heelP : 24, 12);
        const hip = V(cx, hBase.y + air * 0.26, hBase.z);
        const t = new Torso(hip, lerp(10, 22, dip) * (1 - air) + 8 * air, -s * 12 * (1 - air), -s * 7 * (1 - air));
        const fY = air * 0.26 + 0.09 * bump(0.26, 0.74, p);
        const pump = Math.sin(clamp((p - 0.12) / 0.76) * Math.PI) * (p >= 0.12 && p <= 0.88 ? 0.85 : -0.3 * dip);
        return {
          root: t.root, spine: { f: 2, r: -s * 8 }, neck: { look: 0 },
          arms: { L: compactHopArm(pump, 1), R: compactHopArm(pump, -1) },
          legs: {
            L: jumpFoot(V(cx + w, fY, cz + 0.107), heelP, 3, grounded, V(0.08, 0.12 * air, 1)),
            R: jumpFoot(V(cx - w, fY, cz + 0.107), heelP, -3, grounded, V(-0.08, 0.12 * air, 1)),
          },
        };
      },
      grfAt: (p) => {
        if (p < 0.26) return { strength: pulse(0.0, 0.10, 0.20, 0.26, p), side: 'both', y: 0 };
        if (p > 0.74) return { strength: pulse(0.74, 0.80, 0.90, 1.0, p) * 0.92, side: 'both', y: 0 };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.30 + 0.70 * Math.max(bump(0.0, 0.28, p), bump(0.72, 1.0, p) * 0.90),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 1K. Explosive Kneeling Jump-Up ('kneelJump', tall kneel -> hip snap flight -> squat land -> kneel reset) ----
  if (kind === 'kneelJump') {
    mat(k, -0.05, 1.55);
    const w = 0.14, ky = 0.068, kz = 0.04;
    const kneelHip0 = V(0, ky + 0.014 + T1 * Math.cos(4 * D), kz - T1 * Math.sin(4 * D));
    const squatLandH = hipOverFoot(22, 58, V(w, 0.008, 0.14), 0, 14);
    const kneelFootPos = (sx) => V(sx, 0.015, kz - T2 - 0.03);
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, dur: 2.68, gap: 0.14,
      phases: [0.0, 0.22, 0.36, 0.60],
      pose: (p) => {
        // 0..0.36: Tall kneel -> sit back countermovement (hip arcs cleanly on T1 circle around pinned knee!) -> explosive snap
        if (p <= 0.36) {
          const sitBack = bump(0.02, 0.30, p);
          const launch = seg(0.22, 0.36, p);
          const thAng = lerp(4, 46, sitBack) * D;
          const hipY = (ky + 0.014 + T1 * Math.cos(thAng)) * (1 - launch) + (kneelHip0.y + 0.32) * launch;
          const hipZ = (kz - T1 * Math.sin(thAng)) * (1 - launch) + (kneelHip0.z + 0.08) * launch;
          const pitch = lerp(2, 32, sitBack) * (1 - launch) + 12 * launch;
          const t = new Torso(V(0, hipY, hipZ), pitch);
          const fY = 0.015 + 0.10 * launch;
          const fZ = lerp(kz - T2 - 0.03, kz - T2 + 0.08, launch);
          const swing = -0.58 * sitBack + 0.68 * smooth(0.16, 0.36, p);
          return {
            root: t.root, spine: { f: -2 }, neck: { look: 0 },
            arms: { L: jumpArm(swing, 1) },
            legs: { L: jumpFoot(V(w, fY, fZ), lerp(72, 46, launch), 0, 1 - launch, V(0.06, -0.2, 1)) },
          };
        }
        // 0.36..0.60: Flight — hips apex while feet snap forward cleanly underneath hips!
        if (p <= 0.60) {
          const u = clamp((p - 0.36) / 0.24);
          const air = arc01(0.36, 0.60, p);
          const hStart = V(0, kneelHip0.y + 0.32, kneelHip0.z + 0.08);
          const hip = mix(hStart, squatLandH, u);
          hip.y += air * 0.24;
          const t = new Torso(hip, lerp(12, 22, u));
          const fZ = lerp(kz - T2 + 0.08, 0.14, smooth(0, 1, u));
          const fY = lerp(0.115, 0.008, u) + 0.28 * air;
          const fPitch = lerp(46, 0, u);
          const swing = lerp(0.68, 0.22, u);
          return {
            root: t.root, spine: { f: 8 * air }, neck: { look: 0 },
            arms: { L: jumpArm(swing, 1) },
            legs: { L: jumpFoot(V(w, fY, fZ), fPitch, 2, smooth(0.85, 1.0, u), V(0.08, 0.3 * air, 1)) },
          };
        }
        // 0.60..0.76: Soft absorbed half-squat stick landing
        if (p <= 0.76) {
          const absorb = bump(0.60, 0.76, p);
          const sh = lerp(22, 28, absorb), th = lerp(58, 70, absorb);
          const h = hipOverFoot(sh, th, V(w, 0.008, 0.14), 0, 14);
          const t = new Torso(h, lerp(22, 28, absorb));
          const swing = lerp(0.22, 0.0, seg(0.60, 0.76, p));
          return {
            root: t.root, spine: { f: -2 }, neck: { look: 0 },
            arms: { L: jumpArm(swing, 1) },
            legs: { L: jumpFoot(V(w, 0.008, 0.14), 0, 2, 1) },
          };
        }
        // 0.76..1.00: Controlled kneel-down reset back to exact tall kneeling pose(0)
        const u = smooth(0.76, 1.00, p);
        const hip = mix(squatLandH, kneelHip0, u);
        hip.y += 0.11 * Math.sin(u * Math.PI);
        const t = new Torso(hip, lerp(22, 2, u));
        const fPos = mix(V(w, 0.008, 0.14), kneelFootPos(w), u);
        fPos.y += 0.06 * Math.sin(u * Math.PI);
        return {
          root: t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: jumpArm(0, 1) },
          legs: { L: jumpFoot(fPos, lerp(0, 72, u), lerp(2, 0, u), u < 0.08 || u > 0.92 ? 1 : 0, V(0.06, lerp(0.15, -0.2, u), 1)) },
        };
      },
      grfAt: (p) => {
        if (p >= 0.16 && p < 0.36) return { strength: pulse(0.16, 0.24, 0.32, 0.36, p), side: 'both', y: 0.008 };
        if (p >= 0.60 && p <= 0.74) return { strength: pulse(0.60, 0.64, 0.68, 0.74, p) * 0.90, side: 'both', y: 0.008 };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.28 + 0.72 * Math.max(bump(0.16, 0.38, p), bump(0.58, 0.75, p) * 0.85),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 1K2. Dumbbell Jump Squat ('dbJump', loaded vertical CMJ with dumbbells held at outer thighs) ----
  if (kind === 'dbJump') {
    const bells = [k.dumbbell(0.072, 0.088), k.dumbbell(0.072, 0.088)];
    const tOff = 0.34, tLand = 0.66;
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, dur: 1.98, gap: 0.14,
      phases: [0.0, 0.22, 0.34, 0.66],
      pose: (p) => {
        const dip = bump(0.02, tOff, p);
        const air = arc01(tOff, tLand, p);
        const uAir = clamp((p - tOff) / (tLand - tOff));
        const landDip = bump(tLand, 0.96, p);
        const grounded = 1 - pulse(tOff - 0.02, tOff + 0.02, tLand - 0.02, tLand + 0.02, p);
        const heelP = p < tOff
          ? 24 * seg(tOff - 0.12, tOff, p)
          : p <= tLand ? lerp(24, 14, uAir) - 6 * air : 14 * (1 - seg(tLand, tLand + 0.10, p));
        const sh = p < tOff ? lerp(4, 26, dip) : p > tLand ? lerp(4, 24, landDip) : 4;
        const th = p < tOff ? lerp(6, 68, dip) : p > tLand ? lerp(6, 62, landDip) : 6;
        const airY = air * 0.33;
        const h0 = hipOverFoot(sh, th, V(0.16, airY, 0.107), p >= tOff && p <= tLand ? lerp(24, 14, uAir) : heelP, 14);
        const pitch = p < tOff ? lerp(4, 24, dip) : p > tLand ? lerp(4, 22, landDip) : 4;
        const t = new Torso(h0, pitch);
        const shrug = bump(tOff - 0.10, tOff + 0.14, p);
        return {
          root: t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: { u: V(0.24, -0.96, -0.04 + 0.06 * dip).normalize(), f: V(0.16, -0.98, 0.10).normalize(), pole: V(0.25, 0, -1), a: Z, rad: 0.0155, gird: { el: 8 * shrug } } },
          legs: { L: jumpFoot(V(0.16, airY, 0.107), heelP, 4, grounded) },
        };
      },
      sync: (rig) => holdBells(bells, rig),
      grfAt: (p) => {
        if (p >= 0.08 && p < tOff) return { strength: pulse(0.08, 0.22, 0.30, tOff, p), side: 'both', y: 0 };
        if (p > tLand && p <= 0.88) return { strength: pulse(tLand, tLand + 0.05, tLand + 0.11, 0.88, p) * 0.92, side: 'both', y: 0 };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.28 + 0.72 * Math.max(bump(0.08, tOff + 0.02, p), bump(tLand - 0.02, 0.90, p) * 0.86),
      load: (rig) => ({ at: grips(rig, 0.0155)[0].g.clone(), dir: DOWN, both: true }),
    };
  }

  // ---- 1K3. Trap-Bar Vertical Jump ('trapJump', hexagonal trap bar held at neutral handles through jump cycle) ----
  if (kind === 'trapJump') {
    const bar = k.trapbar({ plates: [0.18] });
    const tOff = 0.34, tLand = 0.66;
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, dur: 2.04, gap: 0.14,
      phases: [0.0, 0.22, 0.34, 0.66],
      pose: (p) => {
        const dip = bump(0.02, tOff, p);
        const air = arc01(tOff, tLand, p);
        const uAir = clamp((p - tOff) / (tLand - tOff));
        const landDip = bump(tLand, 0.96, p);
        const grounded = 1 - pulse(tOff - 0.02, tOff + 0.02, tLand - 0.02, tLand + 0.02, p);
        const heelP = p < tOff
          ? 22 * seg(tOff - 0.12, tOff, p)
          : p <= tLand ? lerp(22, 14, uAir) - 6 * air : 14 * (1 - seg(tLand, tLand + 0.10, p));
        const sh = p < tOff ? lerp(4, 24, dip) : p > tLand ? lerp(4, 22, landDip) : 4;
        const th = p < tOff ? lerp(6, 62, dip) : p > tLand ? lerp(6, 56, landDip) : 6;
        const airY = air * 0.29;
        const h0 = hipOverFoot(sh, th, V(0.15, airY, 0.107), p >= tOff && p <= tLand ? lerp(22, 14, uAir) : heelP, 14);
        const pitch = p < tOff ? lerp(4, 26, dip) : p > tLand ? lerp(4, 24, landDip) : 4;
        const t = new Torso(h0, pitch);
        const shPos = t.at(0.17, PEL + SHO, 0);
        const shrug = bump(tOff - 0.10, tOff + 0.14, p);
        const barY = Math.max(0.32, shPos.y - 0.565 + 0.03 * shrug);
        const barZ = shPos.z + 0.02;
        return {
          root: t.root, spine: { f: -3 }, neck: { look: 0 },
          arms: { L: { g: V(0.32, barY, barZ), a: Z, pole: V(0.45, -0.3, -1), rad: 0.0172, gird: { el: 9 * shrug } } },
          legs: { L: jumpFoot(V(0.15, airY, 0.107), heelP, 3, grounded) },
        };
      },
      sync: (rig) => holdBar(bar, rig),
      grfAt: (p) => {
        if (p >= 0.08 && p < tOff) return { strength: pulse(0.08, 0.22, 0.30, tOff, p), side: 'both', y: 0 };
        if (p > tLand && p <= 0.88) return { strength: pulse(tLand, tLand + 0.05, tLand + 0.11, 0.88, p) * 0.92, side: 'both', y: 0 };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.28 + 0.72 * Math.max(bump(0.08, tOff + 0.02, p), bump(tLand - 0.02, 0.90, p) * 0.86),
      load: handLoad,
    };
  }

  // ---- 1K4. Single-Leg Altitude Drop & Stick ('slDrop', step off box -> ballistic drop -> silent 1-leg freeze -> step up) ----
  if (kind === 'slDrop') {
    const BOX_H = 0.36, BOX_Z = -0.50;
    boxProp(k, 0.64, BOX_H, 0.48, BOX_Z);
    const zBox = -0.56, zFloor = 0.10, w = 0.14;
    const boxStandH = hipOverFoot(4, 6, V(w, BOX_H, zBox + 0.107), 0, 14);
    const stepOffH = V(0.02, BOX_H + 0.82, -0.14);
    const touchH = hipOverFoot(10, 18, V(0.06, 0, zFloor + 0.107), 14, 10);
    touchH.x = 0.04;
    const stickH = hipOverFoot(24, 58, V(0.06, 0, zFloor + 0.107), 0, 10);
    stickH.x = 0.04;
    const tallH = hipOverFoot(6, 12, V(0.06, 0, zFloor + 0.107), 0, 10);
    tallH.x = 0.03;

    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, side: 0, dur: 2.85, gap: 0.14,
      phases: [0.0, 0.18, 0.22, 0.34],
      pose: (p) => {
        // 0..0.18: Step Left foot forward off front edge of box while Right holds box
        if (p <= 0.18) {
          const s = seg(0.02, 0.18, p);
          const hip = mix(boxStandH, stepOffH, s);
          const t = new Torso(hip, lerp(4, 12, s));
          const lY = lerp(BOX_H, 0.38, smooth(0.45, 1, s)) + 0.035 * Math.sin(s * Math.PI);
          const lPos = V(lerp(w, 0.06, s), lY, lerp(zBox + 0.107, zFloor + 0.04, s));
          const rPos = V(-w, BOX_H, lerp(zBox + 0.107, zBox + 0.16, s));
          return {
            root: t.root, spine: { f: -2 }, neck: { look: 0 },
            arms: { L: jumpArm(lerp(0, 0.16, s), 1), R: jumpArm(lerp(0, 0.16, s), -1) },
            legs: {
              L: jumpFoot(lPos, lerp(0, -6, s), 2, s < 0.08 ? 1 : 0, V(0.08, 0.1, 1)),
              R: jumpFoot(rPos, lerp(0, 12, smooth(0.55, 1, s)), -2, 1 - smooth(0.85, 1, s)),
            },
          };
        }
        // 0.18..0.34: Ballistic gravity drop onto Left leg only (Right leg tucks behind)
        if (p <= 0.34) {
          const u = clamp((p - 0.18) / 0.16);
          const fall = u * u;
          const hip = V(lerp(stepOffH.x, touchH.x, u), lerp(stepOffH.y, touchH.y, fall), lerp(stepOffH.z, touchH.z, u));
          const t = new Torso(hip, lerp(12, 14, u));
          const lPos = V(0.06, lerp(0.38, 0, fall), lerp(zFloor + 0.04, zFloor + 0.107, u));
          const rPos = V(-w, lerp(BOX_H, 0.26, u), lerp(zBox + 0.16, zFloor - 0.18, u));
          return {
            root: t.root, spine: { f: -2 }, neck: { look: 0 },
            arms: { L: jumpArm(lerp(0.16, 0.28, u), 1), R: jumpArm(lerp(0.16, 0.28, u), -1) },
            legs: {
              L: jumpFoot(lPos, lerp(-6, 14, u), 2, smooth(0.84, 1, u), V(0.08, 0.1, 1)),
              R: jumpFoot(rPos, lerp(12, 24, u), -2, 0, V(-0.08, 0.1, 1)),
            },
          };
        }
        // 0.34..0.74: Crisp eccentric single-leg deceleration -> rock-solid 1-leg freeze -> rise
        if (p <= 0.74) {
          const abs = p < 0.46 ? seg(0.34, 0.46, p) : p <= 0.66 ? 1 : 1 - seg(0.66, 0.74, p);
          const heelP = p < 0.42 ? lerp(14, 0, seg(0.34, 0.42, p)) : 0;
          const sh = lerp(p < 0.50 ? 10 : 6, 24, abs);
          const th = lerp(p < 0.50 ? 18 : 12, 58, abs);
          const h = hipOverFoot(sh, th, V(0.06, 0, zFloor + 0.107), heelP, 10);
          h.x = lerp(0.03, 0.04, abs);
          const t = new Torso(h, lerp(12, 22, abs));
          const rPos = V(-0.14, lerp(0.26, 0.22, abs), lerp(zFloor - 0.18, zFloor - 0.14, abs));
          const sw = lerp(0.10, 0.30, abs);
          return {
            root: t.root, spine: { f: -2 }, neck: { look: 0 },
            arms: { L: jumpArm(sw, 1), R: jumpArm(sw, -1) },
            legs: {
              L: jumpFoot(V(0.06, 0, zFloor + 0.107), heelP, 2, 1, V(0.08, 0.1, 1)),
              R: jumpFoot(rPos, 24, -2, 0, V(-0.08, 0.1, 1)),
            },
          };
        }
        // 0.74..1.00: Controlled step back up onto box (Right foot first -> Left joins exact pose(0))
        const s1 = smooth(0.74, 0.87, p);
        const s2 = smooth(0.87, 1.00, p);
        const hMid = V(-0.03, 0.90, -0.16);
        let hip, pitch, lPos, rPos, lG = 1, rG = 1;
        if (p <= 0.87) {
          hip = mix(tallH, hMid, s1);
          pitch = lerp(12, 14, Math.sin(s1 * Math.PI));
          lPos = V(0.06, 0, zFloor + 0.107);
          const rY = lerp(0.22, BOX_H, s1) + 0.09 * Math.sin(s1 * Math.PI);
          rPos = V(-w, rY, lerp(zFloor - 0.14, zBox + 0.107, s1));
          rG = s1 > 0.92 ? 1 : 0;
        } else {
          hip = mix(hMid, boxStandH, s2);
          pitch = lerp(12, 4, s2);
          const lY = lerp(0, BOX_H, smooth(0.12, 0.88, s2)) + 0.10 * Math.sin(s2 * Math.PI);
          lPos = V(lerp(0.06, w, s2), lY, lerp(zFloor + 0.107, zBox + 0.107, s2));
          rPos = V(-w, BOX_H, zBox + 0.107);
          lG = s2 < 0.06 || s2 > 0.94 ? 1 : 0;
        }
        const t = new Torso(hip, pitch);
        return {
          root: t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: jumpArm(lerp(0.10, 0, clamp((p - 0.74) / 0.26)), 1), R: jumpArm(lerp(0.10, 0, clamp((p - 0.74) / 0.26)), -1) },
          legs: { L: jumpFoot(lPos, 0, 2, lG, V(0.08, 0.1, 1)), R: jumpFoot(rPos, 0, -2, rG) },
        };
      },
      grfAt: (p) => (p >= 0.34 && p <= 0.58 ? { strength: pulse(0.34, 0.38, 0.45, 0.58, p), side: 0, y: 0 } : { strength: 0 }),
      impulseAt: (p) => 0.26 + 0.74 * bump(0.32, 0.62, p),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 1K5. Single-Leg Box Jump ('slBox', Left-leg takeoff -> parabolic jump onto box -> 1-leg land -> step-down) ----
  if (kind === 'slBox') {
    const BOX_H = 0.42, BOX_Z = 0.44;
    boxProp(k, 0.64, BOX_H, 0.50, BOX_Z);
    const zStart = -0.34, zBox = 0.40, w = 0.14;
    const readyH = hipOverFoot(6, 10, V(0.06, 0, zStart + 0.107), 0, 10);
    readyH.x = 0.04;
    const boxStandH = hipOverFoot(6, 10, V(0.06, BOX_H, zBox + 0.107), 0, 10);
    boxStandH.x = 0.04;

    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, side: 0, dur: 2.75, gap: 0.14,
      phases: [0.0, 0.16, 0.26, 0.52],
      pose: (p) => {
        // 0..0.68: Single-leg countermovement -> Left takeoff -> parabolic jump onto box -> single-leg stick
        if (p <= 0.68) {
          const dip = bump(0.02, 0.24, p);
          const air = arc01(0.26, 0.52, p);
          const landDip = bump(0.52, 0.67, p);
          const uAir = clamp((p - 0.26) / 0.26);
          const grounded = 1 - pulse(0.24, 0.28, 0.50, 0.54, p);

          const baseZ = p < 0.26 ? lerp(zStart, zStart + 0.07, seg(0.16, 0.26, p)) : p <= 0.52 ? lerp(zStart + 0.07, zBox, uAir) : zBox;
          const baseY = p < 0.26 ? 0 : p <= 0.52 ? lerp(0, BOX_H, uAir) : BOX_H;
          const heelP = p < 0.26 ? 24 * seg(0.16, 0.26, p) : p <= 0.52 ? lerp(24, 14, uAir) : 14 * (1 - seg(0.52, 0.60, p));
          const sh = p < 0.26 ? lerp(6, 26, dip) : p > 0.52 ? lerp(6, 24, landDip) : 6;
          const th = p < 0.26 ? lerp(10, 62, dip) : p > 0.52 ? lerp(10, 56, landDip) : 10;
          const h0 = hipOverFoot(sh, th, V(0.06, baseY + air * 0.24, baseZ + 0.107), heelP, 10);
          h0.x = 0.04;
          const pitch = p < 0.26 ? lerp(6, 26, dip) : p <= 0.52 ? lerp(10, 6, uAir) + 10 * air : lerp(6, 22, landDip);
          const t = new Torso(h0, pitch);

          const lY = p < 0.26 ? 0 : p > 0.52 ? BOX_H : baseY + 0.30 * air + 0.14 * bump(0.26, 0.52, p);
          const rY = p < 0.26 ? lerp(0.18, 0.24, dip) : p <= 0.52 ? lerp(0.24, BOX_H + 0.22, uAir) + 0.28 * air : BOX_H + 0.18 + 0.04 * landDip;
          const rZ = p < 0.26 ? zStart - 0.14 - 0.05 * dip : p <= 0.52 ? lerp(zStart - 0.14, zBox + 0.14, uAir) + 0.12 * air : zBox - 0.08;
          const swing = -0.68 * bump(0.02, 0.24, p) + 0.78 * bump(0.12, 0.64, p);
          return {
            root: t.root, spine: { f: p >= 0.26 && p <= 0.52 ? 5 * air : -2 }, neck: { look: 0 },
            arms: { L: jumpArm(swing, 1) },
            legs: {
              L: jumpFoot(V(0.06, lY, baseZ + 0.107), heelP, 2, grounded, V(0.08, 0.1, 1)),
              R: jumpFoot(V(-w, rY, rZ), lerp(24, -8, air), -2, 0, V(-0.08, 0.2, 1)),
            },
          };
        }

        // 0.68..1.00: Controlled step-down reset (Right steps down to floor -> Left steps to zStart -> Right lifts to ready hover)
        const s1 = smooth(0.68, 0.80, p);
        const s2 = smooth(0.80, 0.92, p);
        const s3 = smooth(0.92, 1.00, p);
        const hMid1 = V(0.02, 0.85, 0.12);
        const hMid2 = V(0.02, 0.90, -0.14);
        let hip, pitch, lPos, rPos, lG = 1, rG = 1, rPitch = 0;
        if (p <= 0.80) {
          hip = mix(boxStandH, hMid1, s1);
          pitch = lerp(6, 14, Math.sin(s1 * Math.PI));
          lPos = V(0.06, BOX_H, zBox + 0.107);
          const rY = lerp(BOX_H + 0.18, 0, smooth(0.30, 1.0, s1));
          rPos = V(-w, rY, lerp(zBox - 0.08, 0.04, s1));
          rG = s1 > 0.94 ? 1 : 0;
          rPitch = lerp(24, 0, s1);
        } else if (p <= 0.92) {
          hip = mix(hMid1, hMid2, s2);
          pitch = lerp(6, 10, Math.sin(s2 * Math.PI));
          const lY = BOX_H * (1 - clamp((s2 - 0.45) / 0.55)) + 0.06 * Math.sin(s2 * Math.PI);
          lPos = V(0.06, lY, lerp(zBox + 0.107, zStart + 0.107, s2));
          rPos = V(-w, 0, 0.04);
          lG = s2 < 0.05 || s2 > 0.95 ? 1 : 0;
        } else {
          hip = mix(hMid2, readyH, s3);
          pitch = 6;
          lPos = V(0.06, 0, zStart + 0.107);
          rPos = V(-w, lerp(0, 0.18, s3) + 0.04 * Math.sin(s3 * Math.PI), lerp(0.04, zStart - 0.14, s3));
          rG = s3 < 0.08 ? 1 : 0;
          rPitch = lerp(0, 24, s3);
        }
        const t = new Torso(hip, pitch);
        return {
          root: t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: jumpArm(0.14 * Math.sin(clamp((p - 0.68) / 0.32) * Math.PI), 1) },
          legs: { L: jumpFoot(lPos, 0, 2, lG, V(0.08, 0.1, 1)), R: jumpFoot(rPos, rPitch, -2, rG, V(-0.08, 0.2, 1)) },
        };
      },
      grfAt: (p) => {
        if (p >= 0.08 && p < 0.26) return { strength: pulse(0.08, 0.16, 0.22, 0.26, p), side: 0, y: 0 };
        if (p > 0.52 && p <= 0.65) return { strength: pulse(0.52, 0.55, 0.59, 0.65, p) * 0.88, side: 0, y: BOX_H };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.28 + 0.72 * Math.max(bump(0.06, 0.28, p), bump(0.50, 0.66, p) * 0.78),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 1K6. Explosive Single-Leg Glute Bridge Hop ('slBridgeHop', supine heel-driven hip pop + reactive catch) ----
  if (kind === 'slBridgeHop') {
    mat(k, 0.08, 2.0);
    const br = bridge(k, (q) => ({ a: lerp(-96, -118, q), f: lerp(0, 4, q), z: -0.36 }), 0.012);
    const zs = trunk(k, br(0)).at('thorax', 0, PEL + SHO, 0).z;
    const zFoot = 0.64;
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, side: 0, dur: 1.72, gap: 0.10, joint: 'hip',
      phases: [0.0, 0.22, 0.38, 0.60],
      pose: (p) => {
        const dip = bump(0.02, 0.26, p);
        const drive = pulse(0.20, 0.40, 0.58, 0.84, p);
        const catchDip = bump(0.60, 0.90, p);
        const q = clamp(0.24 - 0.16 * dip + 0.76 * drive - 0.12 * catchDip);
        const hop = arc01(0.38, 0.60, p);
        const b = br(q);
        const lGrounded = 1 - pulse(0.36, 0.40, 0.58, 0.62, p);
        const lFoot = jumpFoot(V(0.13, 0.014 + 0.055 * hop, zFoot), lerp(-18, -6, hop), 2, lGrounded, V(0.05, 1, 0.3));
        const rLeg = { u: V(-0.04, 0.82, 0.56).normalize(), f: V(-0.02, -0.18, 0.98).normalize(), pole: V(-0.05, 1, 0.2), ank: -10 };
        return {
          ...b,
          arms: { L: { g: V(0.27, 0.008, zs + 0.52), flat: [Z, DOWN], rad: 0, pole: V(1, 0.35, -0.2), spread: 4 } },
          legs: { L: lFoot, R: rLeg },
        };
      },
      grfAt: (p) => {
        if (p >= 0.16 && p < 0.38) return { strength: pulse(0.16, 0.24, 0.33, 0.38, p), side: 0, y: 0.012, dir: [0, 0.92, -0.38] };
        if (p > 0.60 && p <= 0.82) return { strength: pulse(0.60, 0.64, 0.70, 0.82, p) * 0.86, side: 0, y: 0.012, dir: [0, 0.92, -0.38] };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.28 + 0.72 * Math.max(bump(0.16, 0.42, p), bump(0.58, 0.82, p) * 0.85),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 1K7. Rhythmic A-Skip Drive ('aSkip', 2-stride single-leg ankle-stiff skip with crisp knee punch) ----
  if (kind === 'aSkip') {
    const stride = (q, flip) => {
      const sx = flip ? -1 : 1;
      const air = arc01(0.28, 0.72, q);
      const uF = seg(0.18, 0.82, q);
      const s = lerp(-1, 1, uF);
      const dip = 0.055 * (1 - air);
      const hip = V(0, PEL - 0.03 - dip + air * 0.17, 0);
      const t = new Torso(hip, 6, 0, -sx * s * 6);

      // Push/stance leg: planted forefoot bounce [0..0.28], extends tall in skip, then swings cleanly into high-knee punch by q=1
      const pGround = 1 - smooth(0.22, 0.28, q);
      const pPitch = q < 0.28 ? lerp(12, 28, seg(0.04, 0.28, q)) : lerp(28, -14, seg(0.28, 0.90, q));
      const pZ = q < 0.28 ? lerp(0.08, -0.06, seg(0.0, 0.28, q)) : lerp(-0.06, 0.22, seg(0.32, 0.92, q));
      const pY = q < 0.28 ? 0 : lerp(0, 0.44, seg(0.32, 0.92, q)) + 0.14 * air;

      // Drive/landing leg: starts punched high at q=0 (y=0.44, z=0.22), snaps briskly down underneath COM to strike at q=0.72!
      const dGround = smooth(0.70, 0.76, q);
      const dPitch = q > 0.72 ? lerp(14, 12, seg(0.72, 1.0, q)) : lerp(-14, 14, seg(0.18, 0.72, q));
      const dZ = q > 0.72 ? lerp(0.10, 0.08, seg(0.72, 1.0, q)) : lerp(0.22, 0.10, seg(0.20, 0.72, q));
      const dY = q > 0.72 ? 0 : lerp(0.44, 0, seg(0.16, 0.72, q)) + 0.10 * air;

      const legP = jumpFoot(V(-sx * 0.12, pY, pZ), pPitch, -sx * 2, pGround, V(-sx * 0.08, 0.2, 1));
      const legD = jumpFoot(V(sx * 0.12, dY, dZ), dPitch, sx * 2, dGround, V(sx * 0.08, 0.2, 1));
      const armD = {
        u: V(sx * 0.18, -0.72, -s * 0.62).normalize(),
        f: V(sx * 0.06, 0.22 - s * 0.32, 0.88 - s * 0.22).normalize(),
        pole: V(sx * 0.30, -0.65, -0.7), pron: 90, curl: 0.30,
      };
      const armP = {
        u: V(-sx * 0.18, -0.72, s * 0.62).normalize(),
        f: V(-sx * 0.06, 0.22 + s * 0.32, 0.88 + s * 0.22).normalize(),
        pole: V(-sx * 0.30, -0.65, -0.7), pron: 90, curl: 0.30,
      };
      return {
        root: t.root, spine: { f: -1, r: -sx * s * 8 }, neck: { look: 0 },
        arms: flip ? { L: armP, R: armD } : { L: armD, R: armP },
        legs: flip ? { L: legP, R: legD } : { L: legD, R: legP },
      };
    };
    return {
      stretch: 0, plyo: true, oneWay: true, continuous: true, twoStride: true, grf: true, dur: 1.85, gap: 0,
      phases: [0.0, 0.14, 0.28, 0.72],
      pose: (p) => { const flip = p >= 0.5; return stride(flip ? (p - 0.5) * 2 : p * 2, flip); },
      grfAt: (p) => {
        const flip = p >= 0.5, q = flip ? (p - 0.5) * 2 : p * 2;
        if (q < 0.28) return { strength: pulse(0.0, 0.10, 0.22, 0.28, q), side: flip ? 0 : 1, y: 0 };
        if (q > 0.72) return { strength: pulse(0.72, 0.78, 0.88, 1.0, q), side: flip ? 1 : 0, y: 0 };
        return { strength: 0 };
      },
      impulseAt: (p) => { const q = (p * 2) % 1; return 0.30 + 0.70 * Math.max(bump(0.0, 0.30, q), bump(0.70, 1.0, q) * 0.90); },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
      sideOf: (p) => { const flip = p >= 0.5, q = flip ? (p - 0.5) * 2 : p * 2, a = lerp(0.55, 1, seg(0.25, 0.75, q)), b = lerp(1, 0.55, seg(0.25, 0.75, q)); return flip ? [b, a] : [a, b]; },
    };
  }

  // ---- 1K8. Low-Box Stiff-Ankle Drop Rebound ('ankleDrop', 20cm box drop -> fast-SSC Achilles bounce -> step-up) ----
  if (kind === 'ankleDrop') {
    const BOX_H = 0.20, BOX_Z = -0.46;
    boxProp(k, 0.62, BOX_H, 0.44, BOX_Z);
    const zBox = -0.52, zFloor = 0.10, w = 0.14;
    const boxStandH = hipOverFoot(4, 6, V(w, BOX_H, zBox + 0.107), 0, 12);
    const stepOffH = V(0, BOX_H + 0.84, -0.14);
    const touchH = hipOverFoot(6, 10, V(w, 0, zFloor + 0.107), 16, 12);
    const floorStandH = hipOverFoot(4, 6, V(w, 0, zFloor + 0.107), 0, 12);
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, dur: 2.38, gap: 0.12, joint: 'ankle',
      phases: [0.0, 0.28, 0.36, 0.64],
      pose: (p) => {
        if (p <= 0.16) {
          const s = seg(0.02, 0.16, p);
          const t = new Torso(mix(boxStandH, stepOffH, s), lerp(4, 8, s));
          const lPos = V(w, lerp(BOX_H, 0.24, smooth(0.45, 1, s)) + 0.03 * Math.sin(s * Math.PI), lerp(zBox + 0.107, zFloor + 0.06, s));
          const rPos = V(-w, BOX_H, lerp(zBox + 0.107, zBox + 0.16, s));
          return {
            root: t.root, spine: { f: -2 }, neck: { look: 0 },
            arms: { L: compactHopArm(0, 1) },
            legs: { L: jumpFoot(lPos, lerp(0, -4, s), 2, s < 0.08 ? 1 : 0), R: jumpFoot(rPos, lerp(0, 12, smooth(0.55, 1, s)), -2, 1 - smooth(0.85, 1, s)) },
          };
        }
        if (p <= 0.28) {
          const u = clamp((p - 0.16) / 0.12), fall = u * u;
          const t = new Torso(V(0, lerp(stepOffH.y, touchH.y, fall), lerp(stepOffH.z, touchH.z, u)), lerp(8, 5, u));
          return {
            root: t.root, spine: { f: -2 }, neck: { look: 0 },
            arms: { L: compactHopArm(-0.25 * u, 1) },
            legs: {
              L: jumpFoot(V(w, lerp(0.24, 0, fall), lerp(zFloor + 0.06, zFloor + 0.107, u)), lerp(-4, 16, u), 2, smooth(0.84, 1, u)),
              R: jumpFoot(V(-w, lerp(BOX_H, 0, fall), lerp(zBox + 0.16, zFloor + 0.107, smooth(0, 0.86, u))), lerp(12, 16, u), -2, smooth(0.84, 1, u)),
            },
          };
        }
        if (p <= 0.76) {
          const stiffDip = bump(0.28, 0.36, p);
          const air = arc01(0.36, 0.64, p);
          const uAir = clamp((p - 0.36) / 0.28);
          const landDip = bump(0.64, 0.75, p);
          const grounded = 1 - pulse(0.34, 0.38, 0.62, 0.66, p);
          const heelP = p < 0.36 ? lerp(16, 28, seg(0.31, 0.36, p)) : p <= 0.64 ? lerp(28, 16, uAir) - 18 * air : lerp(16, 0, seg(0.64, 0.74, p));
          const sh = p < 0.36 ? lerp(6, 13, stiffDip) : p > 0.64 ? lerp(4, 14, landDip) : 7;
          const th = p < 0.36 ? lerp(10, 26, stiffDip) : p > 0.64 ? lerp(6, 28, landDip) : 12;
          const fY = air * 0.36;
          const h0 = hipOverFoot(sh, th, V(w, fY, zFloor + 0.107), heelP, 12);
          const t = new Torso(h0, lerp(5, 8, stiffDip + landDip * 0.8));
          const pump = -0.30 * stiffDip + 0.85 * air;
          return {
            root: t.root, spine: { f: -2 }, neck: { look: 0 },
            arms: { L: compactHopArm(pump, 1) },
            legs: { L: jumpFoot(V(w, fY, zFloor + 0.107), heelP, 2, grounded) },
          };
        }
        const s1 = smooth(0.76, 0.88, p), s2 = smooth(0.88, 1.0, p);
        const hMid = V(-0.02, 0.90, -0.14);
        let hip, lPos, rPos, lG = 1, rG = 1;
        if (p <= 0.88) {
          hip = mix(floorStandH, hMid, s1);
          lPos = V(w, 0, zFloor + 0.107);
          rPos = V(-w, lerp(0, BOX_H, smooth(0.15, 0.88, s1)) + 0.06 * Math.sin(s1 * Math.PI), lerp(zFloor + 0.107, zBox + 0.107, s1));
          rG = s1 < 0.06 || s1 > 0.94 ? 1 : 0;
        } else {
          hip = mix(hMid, boxStandH, s2);
          lPos = V(w, lerp(0, BOX_H, smooth(0.15, 0.88, s2)) + 0.06 * Math.sin(s2 * Math.PI), lerp(zFloor + 0.107, zBox + 0.107, s2));
          rPos = V(-w, BOX_H, zBox + 0.107);
          lG = s2 < 0.06 || s2 > 0.94 ? 1 : 0;
        }
        return {
          root: new Torso(hip, 4).root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: compactHopArm(0, 1) },
          legs: { L: jumpFoot(lPos, 0, 2, lG), R: jumpFoot(rPos, 0, -2, rG) },
        };
      },
      grfAt: (p) => {
        if (p >= 0.27 && p < 0.36) return { strength: pulse(0.27, 0.30, 0.34, 0.36, p), side: 'both', y: 0 };
        if (p > 0.64 && p <= 0.74) return { strength: pulse(0.64, 0.66, 0.70, 0.74, p) * 0.85, side: 'both', y: 0 };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.30 + 0.70 * Math.max(bump(0.26, 0.38, p), bump(0.62, 0.76, p) * 0.82),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 1K9. Explosive Box Step-Up Vertical Drive ('boxStepJump', Left foot on box launching vertically + knee drive) ----
  if (kind === 'boxStepJump') {
    const BOX_H = 0.34, BOX_Z = 0.24;
    boxProp(k, 0.64, BOX_H, 0.42, BOX_Z);
    const zBox = 0.22, zRear = -0.18, w = 0.14;
    const readyH = V(0.02, 0.85, -0.02);
    const launchH = hipOverFoot(8, 14, V(w, BOX_H, zBox + 0.107), 24, 10);
    launchH.x = 0.04;
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, side: 0, dur: 2.10, gap: 0.12,
      phases: [0.0, 0.22, 0.38, 0.70],
      pose: (p) => {
        const load = bump(0.02, 0.28, p);
        const drive = seg(0.18, 0.38, p);
        const air = arc01(0.38, 0.70, p);
        const land = seg(0.70, 0.96, p);
        const grounded = 1 - pulse(0.36, 0.40, 0.68, 0.72, p);

        let hip, pitch, lPos, lPitch, rPos, rPitch, rG = 0, swing;
        if (p < 0.38) {
          hip = mix(readyH, launchH, drive);
          hip.y -= 0.04 * load;
          pitch = lerp(22, 6, drive) + 6 * load;
          lPos = V(w, BOX_H, zBox + 0.107);
          lPitch = 24 * seg(0.24, 0.38, p);
          rPos = V(-w, lerp(0, BOX_H + 0.20, seg(0.18, 0.38, p)), lerp(zRear, zBox + 0.08, seg(0.18, 0.38, p)));
          rPitch = lerp(22, -10, seg(0.18, 0.38, p));
          rG = 1 - smooth(0.16, 0.24, p);
          swing = -0.58 * load + 0.78 * seg(0.14, 0.38, p);
        } else if (p <= 0.70) {
          const uAir = clamp((p - 0.38) / 0.32);
          hip = launchH.clone().add(V(0, air * 0.28, 0));
          pitch = 6;
          lPos = V(w, BOX_H + air * 0.30, zBox + 0.107);
          lPitch = lerp(24, 14, uAir);
          rPos = V(-w, BOX_H + 0.20 + air * 0.34, zBox + 0.08 + 0.06 * air);
          rPitch = -10;
          swing = lerp(0.78, 0.28, uAir);
        } else {
          const absorb = bump(0.70, 0.92, p);
          hip = mix(launchH, readyH, land);
          hip.y -= 0.03 * absorb;
          pitch = lerp(6, 22, land) + 4 * absorb;
          lPos = V(w, BOX_H, zBox + 0.107);
          lPitch = 14 * (1 - seg(0.70, 0.80, p));
          rPos = V(-w, lerp(BOX_H + 0.20, 0, smooth(0.18, 0.92, land)), lerp(zBox + 0.08, zRear, smooth(0.08, 0.95, land)));
          rPitch = lerp(-10, 22, land);
          rG = smooth(0.86, 0.96, land);
          swing = lerp(0.28, 0, land);
        }
        const t = new Torso(hip, pitch);
        return {
          root: t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: jumpArm(swing, 1), R: jumpArm(swing, -1) },
          legs: {
            L: jumpFoot(lPos, lPitch, 2, grounded, V(0.08, 0.1, 1)),
            R: jumpFoot(rPos, rPitch, -2, rG, V(-0.08, 0.2, 1)),
          },
        };
      },
      grfAt: (p) => {
        if (p >= 0.10 && p < 0.38) return { strength: pulse(0.10, 0.22, 0.32, 0.38, p), side: 0, y: BOX_H };
        if (p > 0.70 && p <= 0.88) return { strength: pulse(0.70, 0.74, 0.80, 0.88, p) * 0.85, side: 0, y: BOX_H };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.28 + 0.72 * Math.max(bump(0.10, 0.40, p), bump(0.68, 0.88, p) * 0.80),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 1K10. Staggered Track-Start Broad Jump ('swimStart', split swim-start crouch exploding horizontally + walk-back) ----
  if (kind === 'swimStart') {
    const zFront = -0.26, zBack = -0.56, zLand = 0.44, w = 0.14;
    const readyH = hipOverFoot(20, 62, V(w, 0, zFront + 0.107), 0, 12);
    readyH.z -= 0.06;
    const landH = hipOverFoot(4, 6, V(w, 0, zLand + 0.107), 0, 12);
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, dur: 2.55, gap: 0.14,
      phases: [0.0, 0.20, 0.34, 0.62],
      pose: (p) => {
        if (p <= 0.76) {
          const coil = bump(0.02, 0.28, p);
          const launch = seg(0.18, 0.34, p);
          const air = arc01(0.34, 0.62, p);
          const uAir = clamp((p - 0.34) / 0.28);
          const landDip = bump(0.62, 0.75, p);
          const grounded = 1 - pulse(0.32, 0.36, 0.60, 0.64, p);

          const baseZ = p < 0.34 ? lerp(zFront, zFront + 0.12, launch) : p <= 0.62 ? lerp(zFront + 0.12, zLand, uAir) : zLand;
          const lPitch = p < 0.34 ? 26 * launch : p <= 0.62 ? lerp(26, -6, uAir) : lerp(-6, 0, seg(0.62, 0.70, p));
          const rPitch = p < 0.34 ? lerp(34, 42, launch) : p <= 0.62 ? lerp(34, -6, uAir) : lerp(-6, 0, seg(0.62, 0.70, p));

          let hip, pitch, lPos, rPos;
          if (p < 0.34) {
            hip = readyH.clone().add(V(0, -0.05 * coil + 0.16 * launch, 0.18 * launch));
            pitch = lerp(38, 24, launch) + 8 * coil;
            lPos = V(w, 0, zFront + 0.107);
            rPos = V(-w, 0, zBack + 0.107);
          } else if (p <= 0.62) {
            const hStart = readyH.clone().add(V(0, 0.16, 0.18));
            const hEnd = hipOverFoot(14, 34, V(w, 0, zLand + 0.107), -6, 12);
            hip = mix(hStart, hEnd, uAir); hip.y += air * 0.28;
            pitch = lerp(24, 18, uAir);
            lPos = V(w, 0.28 * air, lerp(zFront + 0.107, zLand + 0.107, uAir));
            rPos = V(-w, 0.28 * air, lerp(zBack + 0.107, zLand + 0.107, smooth(0, 0.85, uAir)));
          } else {
            const sh = lerp(4, 24, landDip), th = lerp(6, 58, landDip);
            hip = hipOverFoot(sh, th, V(w, 0, zLand + 0.107), lPitch, 12);
            pitch = lerp(4, 24, landDip);
            lPos = V(w, 0, zLand + 0.107);
            rPos = V(-w, 0, zLand + 0.107);
          }
          const t = new Torso(hip, pitch);
          const swing = -0.68 * coil + 0.90 * bump(0.16, 0.68, p);
          return {
            root: t.root, spine: { f: -2 }, neck: { look: 0 },
            arms: { L: jumpArm(swing, 1) },
            legs: { L: jumpFoot(lPos, lPitch, 3, grounded), R: jumpFoot(rPos, rPitch, -3, grounded) },
          };
        }
        // 0.76..1.00: Smooth 2-step reset back into exact track-start ready stance
        const u = clamp((p - 0.76) / 0.24);
        const s1 = smooth(0.0, 0.48, u), s2 = smooth(0.30, 0.85, u), s3 = smooth(0.66, 1.0, u);
        const hMid = V(0.02, 0.76, -0.02);
        const hip = u <= 0.5 ? mix(landH, hMid, smooth(0, 0.5, u)) : mix(hMid, readyH, smooth(0.5, 1.0, u));
        const pitch = lerp(4, 38, smooth(0.45, 1.0, u));
        // Step Right to mid (-0.12) first, Left to zFront (-0.26), then Right finishes cleanly to zBack (-0.56)
        const rZ = u <= 0.55 ? lerp(zLand + 0.107, -0.08, s1) : lerp(-0.08, zBack + 0.107, s3);
        const rY = u <= 0.55 ? 0.06 * Math.sin(s1 * Math.PI) : 0.05 * Math.sin(s3 * Math.PI);
        const rPos = V(-w, rY, rZ);
        const lPos = V(w, 0.06 * Math.sin(s2 * Math.PI), lerp(zLand + 0.107, zFront + 0.107, s2));
        const t = new Torso(hip, pitch);
        return {
          root: t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: jumpArm(0, 1) },
          legs: {
            L: jumpFoot(lPos, 0, 3, s2 < 0.06 || s2 > 0.94 ? 1 : 0),
            R: jumpFoot(rPos, lerp(0, 34, s3), -3, (s1 < 0.06 || s1 > 0.94) && (s3 < 0.06 || s3 > 0.94) ? 1 : 0),
          },
        };
      },
      grfAt: (p) => {
        if (p >= 0.08 && p < 0.34) return { strength: pulse(0.08, 0.18, 0.28, 0.34, p), side: 'both', y: 0, dir: [0, 0.72, 0.69] };
        if (p > 0.62 && p <= 0.75) return { strength: pulse(0.62, 0.65, 0.70, 0.75, p) * 0.90, side: 'both', y: 0, dir: [0, 0.90, -0.44] };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.28 + 0.72 * Math.max(bump(0.08, 0.36, p), bump(0.60, 0.76, p) * 0.85),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 1K11. Streamline Vertical Jump ('streamlineJump', locked overhead swim streamline hands, zero arm swing) ----
  if (kind === 'streamlineJump') {
    const tOff = 0.34, tLand = 0.66;
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, dur: 1.92, gap: 0.14,
      phases: [0.0, 0.22, 0.34, 0.66],
      pose: (p) => {
        const dip = bump(0.02, tOff, p);
        const air = arc01(tOff, tLand, p);
        const uAir = clamp((p - tOff) / (tLand - tOff));
        const landDip = bump(tLand, 0.96, p);
        const grounded = 1 - pulse(tOff - 0.02, tOff + 0.02, tLand - 0.02, tLand + 0.02, p);
        const heelP = p < tOff ? 26 * seg(tOff - 0.12, tOff, p) : p <= tLand ? lerp(26, 16, uAir) - 6 * air : 16 * (1 - seg(tLand, tLand + 0.10, p));
        const sh = p < tOff ? lerp(4, 28, dip) : p > tLand ? lerp(4, 25, landDip) : 4;
        const th = p < tOff ? lerp(6, 70, dip) : p > tLand ? lerp(6, 62, landDip) : 6;
        const airY = air * 0.39;
        const h0 = hipOverFoot(sh, th, V(0.14, airY, 0.107), p >= tOff && p <= tLand ? lerp(26, 16, uAir) : heelP, 14);
        const pitch = p < tOff ? lerp(3, 22, dip) : p > tLand ? lerp(3, 18, landDip) : 3;
        const t = new Torso(h0, pitch);
        const up = t.dir(0, 1, 0);
        const arm = { u: t.dir(-0.12, 0.99, 0.04).normalize(), f: t.dir(-0.14, 0.99, 0.04).normalize(), pole: t.dir(0.6, 0, -0.8), pron: 0, curl: 0.05, gird: { up: 14, el: 10 } };
        return {
          root: t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: arm },
          legs: { L: jumpFoot(V(0.14, airY, 0.107), heelP, 3, grounded) },
        };
      },
      grfAt: (p) => {
        if (p >= 0.08 && p < tOff) return { strength: pulse(0.08, 0.22, 0.30, tOff, p), side: 'both', y: 0 };
        if (p > tLand && p <= 0.88) return { strength: pulse(tLand, tLand + 0.05, tLand + 0.10, 0.88, p) * 0.90, side: 'both', y: 0 };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.28 + 0.72 * Math.max(bump(0.08, tOff + 0.02, p), bump(tLand - 0.02, 0.90, p) * 0.85),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 1L. Countermovement Vertical Jump ('cmj') & Reactive Tuck Jump ('tuck') ----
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
  if (kind === 'medSlam' || kind === 'medRot' || kind === 'medOverhead' || kind === 'backToss' || kind === 'medChest') {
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
        grfAt: (p) => (p >= 0.20 && p <= 0.48 ? { strength: bump(0.20, 0.48, p) * 0.95, feet: 'hands', dir: [0.82, 0.15, 0.55], label: 'Impulse' } : { strength: 0 }),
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
      grfAt: (p) => (p >= 0.18 && p <= 0.46 ? { strength: bump(0.18, 0.46, p) * 0.95, feet: 'hands', x: 0, dir: [0, 0.10, 1], label: 'Impulse' } : { strength: 0 }),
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
      grfAt: (p) => (p >= 0.12 && p <= 0.46 ? { strength: bump(0.12, 0.46, p) * 0.95, feet: 'hands', dir: [0, 1, 0], label: 'Drive' } : { strength: 0 }),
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
      grfAt: (p) => (p >= 0.10 && p <= 0.40 ? { strength: bump(0.10, 0.40, p) * 0.92, feet: 'hands', dir: [0, 0.12, -1], label: 'Impulse' } : { strength: 0 }),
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
      grfAt: (p) => (p >= 0.10 && p <= 0.40 ? { strength: bump(0.10, 0.40, p) * 0.90, feet: 'hands', side: 0, dir: [0.92, 0, -0.38], label: 'Snap' } : { strength: 0 }),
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
      grfAt: (p) => (p >= 0.10 && p <= 0.40 ? { strength: bump(0.10, 0.40, p) * 0.92, feet: 'hands', side: 0, dir: [0.70, 0.71, 0], label: 'Impulse' } : { strength: 0 }),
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
      grfAt: (p) => (p >= 0.34 && p <= 0.72 ? { strength: bump(0.34, 0.72, p) * 0.88, feet: 'hands', side: 0, dir: [0, 0.94, -0.34], label: 'Catch' } : { strength: 0 }),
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
      grfAt: (p) => (p >= 0.10 && p <= 0.40 ? { strength: bump(0.10, 0.40, p) * 0.92, feet: 'hands', dir: [0, 0.94, -0.34], label: 'Impulse' } : { strength: 0 }),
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
      grfAt: (p) => {
        if (p >= 0.10 && p <= 0.36) return { strength: bump(0.10, 0.36, p) * 0.88, feet: 'hands', side: 0, dir: [0, 1, 0], label: 'Pop' };
        if (p >= 0.56 && p <= 0.82) return { strength: bump(0.56, 0.82, p) * 0.82, feet: 'hands', side: 0, dir: [0, 1, 0], label: 'Catch' };
        return { strength: 0 };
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
      grfAt: (p) => (p >= 0.20 && p <= 0.58 ? { strength: bump(0.20, 0.58, p) * 0.86, feet: 'head', dir: [1, 0.1, 0], label: 'Resist' } : { strength: 0 }),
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

  // ---- 2N. Ballistic Single-Arm KB Snatch ('kbSnatch', hip hinge backswing -> triple-ext pull -> overhead punch-through) ----
  if (kind === 'kbSnatch') {
    const kb = k.kettlebell();
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, side: 0, dur: 2.08, gap: 0.14,
      phases: [0.0, 0.24, 0.44, 0.68],
      pose: (p) => {
        const dip = bump(0.02, 0.34, p);
        const drive = pulse(0.26, 0.46, 0.64, 0.90, p);
        const heelP = 18 * bump(0.26, 0.46, p);
        const sh = lerp(5, 16, dip), th = lerp(8, 46, dip);
        const h0 = hipOverFoot(sh, th, V(0.22, 0, 0.107), heelP, 18);
        const pitch = lerp(6, 48, dip) - 5 * drive;
        const t = new Torso(h0, pitch);
        const s = t.at(0.17, PEL + SHO, 0);
        // Smooth KB trajectory: rack/hang -> hike backswing -> close high pull -> tall overhead lockout -> controlled return
        let gx, gy, gz, gAx, gPole;
        if (p < 0.26) {
          const u = seg(0.02, 0.26, p);
          gx = lerp(0.16, 0.06, u); gy = lerp(0.92, 0.64, u); gz = lerp(0.20, 0.04, u);
          gAx = mix(V(-0.92, 0, 0.38), V(-1, 0, 0), u).normalize();
          gPole = V(0.55, -0.8, -0.3);
        } else if (p < 0.52) {
          const u = smooth(0.26, 0.52, p);
          const mid = Math.sin(u * Math.PI);
          gx = lerp(0.06, 0.17, u) + 0.04 * mid;
          gy = lerp(0.64, s.y + 0.57, u);
          gz = lerp(0.04, s.z + 0.02, u) + 0.14 * mid;
          gAx = mix(V(-1, 0, 0), V(-0.95, 0, -0.30), u).normalize();
          gPole = mix(V(0.65, -0.45, -0.55), V(0.55, -0.8, 0.28), u);
        } else if (p < 0.68) {
          gx = 0.17; gy = s.y + 0.57; gz = s.z + 0.02;
          gAx = V(-0.95, 0, -0.30).normalize();
          gPole = V(0.6, -0.8, 0.3);
        } else {
          const u = seg(0.68, 0.98, p);
          const mid = Math.sin(u * Math.PI);
          gx = lerp(0.17, 0.16, u);
          gy = lerp(s.y + 0.57, 0.92, u);
          gz = lerp(s.z + 0.02, 0.20, u) + 0.12 * mid;
          gAx = mix(V(-0.95, 0, -0.30), V(-0.92, 0, 0.38), u).normalize();
          gPole = mix(V(0.6, -0.8, 0.3), V(0.55, -0.8, -0.3), u);
        }
        const gPos = V(gx, gy, gz);
        const off = gPos.clone().sub(s);
        if (off.length() > 0.575) gPos.copy(s).add(off.setLength(0.575));
        const rArm = {
          u: V(-0.42 - 0.18 * drive, -0.82, -0.10 + 0.22 * dip).normalize(),
          f: V(-0.28, -0.78, 0.45).normalize(),
          pole: V(-0.4, -0.2, -1), pron: 70, curl: 0.28,
        };
        return {
          root: t.root, spine: { f: -3, r: lerp(4, -4, drive) }, neck: { look: 4 * drive },
          arms: { L: { g: gPos, a: gAx, pole: gPole, rad: 0.0165, gird: { el: 8 * drive, up: 4 * drive } }, R: rArm },
          legs: { L: jumpFoot(V(0.22, 0, 0.107), heelP, 6, 1) },
        };
      },
      sync: (rig, p) => {
        const g = grips(rig, 0.0165)[0];
        const over = pulse(0.42, 0.50, 0.66, 0.78, p);
        const up = mix(Y, g.n.clone().multiplyScalar(0.92).addScaledVector(g.d, 0.35).normalize(), over).normalize();
        place(kb, g.g, g.a, up);
      },
      grfAt: (p) => (p >= 0.20 && p <= 0.44 ? { strength: bump(0.20, 0.44, p) * 0.95, side: 'both', y: 0 } : { strength: 0 }),
      impulseAt: (p) => 0.28 + 0.72 * bump(0.18, 0.50, p),
      load: (rig) => ({ at: grips(rig, 0.0165)[0].g.clone(), dir: DOWN }),
    };
  }

  // ---- 2O. Explosive Med-Ball Underhand Scoop Toss ('medScoop') & Rotational Rainbow Slam ('medSideSlam') ----
  if (kind === 'medScoop' || kind === 'medSideSlam') {
    const ballR = 0.115;
    const ball = k.part();
    k.add(sphere(ballR, 24), 'rubber', { to: ball });
    k.add(cyl(ballR + 0.001, 0.014, 24), 'mark', { to: ball });
    const cupAuto = (T, pos, side = 1, pole = V(0.55 * side, -0.5, -0.2), yaw = 0) => {
      const sh = T.at('thorax', side * 0.17, PEL + SHO, 0);
      const d = pos.clone().sub(sh);
      const palmN = rot(V(-side, 0, 0), Y, yaw);
      d.addScaledVector(palmN, -d.dot(palmN));
      if (d.lengthSq() < 1e-4) d.set(0, 0, 1);
      d.normalize();
      return { g: pos, flat: [d, palmN], rad: 0, curl: 0.18, spread: 4, pole };
    };

    if (kind === 'medScoop') {
      return {
        stretch: 0, plyo: true, oneWay: true, grf: true, dur: 2.05, gap: 0.14,
        phases: [0.0, 0.26, 0.46, 0.74],
        pose: (p) => {
          const dip = bump(0.02, 0.36, p);
          const launch = pulse(0.28, 0.46, 0.70, 0.92, p);
          const catchDip = bump(0.74, 0.96, p);
          const heelP = 22 * bump(0.32, 0.50, p);
          const sh = lerp(5, 24, dip) + 12 * catchDip;
          const th = lerp(7, 62, dip) + 26 * catchDip;
          const h0 = hipOverFoot(sh, th, V(0.22, 0, 0.107), heelP, 20);
          const pitch = lerp(6, 44, dip) - 6 * launch + 12 * catchDip;
          const t = new Torso(h0, pitch);
          const base = { root: t.root, spine: { f: lerp(0, 6, dip) - 6 * launch }, neck: { look: 12 * launch } };
          const T = trunk(k, base);
          const bY = lerp(1.06, 0.62, dip) * (1 - launch) + 1.88 * launch - 0.12 * catchDip;
          const bZ = lerp(0.28, 0.22, dip) * (1 - launch) + 0.34 * launch;
          const open = bump(0.46, 0.74, p) * 0.045;
          return {
            ...base,
            arms: { L: cupAuto(T, V(ballR + open, bY, bZ), 1, V(0.55, -0.6, -0.25)) },
            legs: { L: jumpFoot(V(0.22, 0, 0.107), heelP, 8, 1) },
          };
        },
        sync: (rig, p) => {
          const c = midGrip(rig, V());
          if (p <= 0.46 || p >= 0.74) ball.position.copy(c);
          else {
            const arc = arc01(0.46, 0.74, p);
            ball.position.copy(c).add(V(0, arc * 0.76, arc * 0.14));
          }
        },
        grfAt: (p) => {
          if (p >= 0.20 && p <= 0.46) return { strength: bump(0.20, 0.46, p) * 0.95, side: 'both', y: 0 };
          if (p >= 0.74 && p <= 0.92) return { strength: bump(0.74, 0.92, p) * 0.68, side: 'both', y: 0 };
          return { strength: 0 };
        },
        impulseAt: (p) => 0.28 + 0.72 * bump(0.22, 0.50, p),
        load: (rig) => ({ at: midGrip(rig, V()), dir: DOWN }),
      };
    }

    // Rotational Med-Ball Rainbow Slam ('medSideSlam')
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, side: 0, both: true, dur: 2.15, gap: 0.14,
      phases: [0.0, 0.28, 0.50, 0.74],
      pose: (p) => {
        const up = bump(0.04, 0.44, p);
        const slam = pulse(0.34, 0.52, 0.68, 0.92, p);
        const yaw = lerp(0, -30, bump(0.02, 0.32, p)) + lerp(0, 38, slam);
        const sh = lerp(6, 22, slam), th = lerp(10, 52, slam);
        const heelP = 18 * bump(0.14, 0.38, p);
        const h0 = hipOverFoot(sh, th, V(0.22, 0, 0.107), heelP, 16);
        const pitch = lerp(6, -2, up) * (1 - slam) + lerp(6, 34, slam);
        const t = new Torso(h0, pitch, 0, yaw * 0.45);
        const base = { root: t.root, spine: { f: lerp(-4 * up, 14, slam), r: yaw * 0.55 }, neck: { look: lerp(6 * up, -10, slam) } };
        const T = trunk(k, base);
        // Rainbow arc: center-ready -> right-high overhead -> diagonal slam outside left foot -> catch -> ready
        let cx, cy, cz;
        if (p < 0.28) {
          const u = seg(0.04, 0.28, p);
          cx = lerp(0.0, -0.14, Math.sin(u * Math.PI)); cy = lerp(1.18, 1.88, u); cz = lerp(0.32, 0.22, u);
        } else if (p < 0.54) {
          const u = smooth(0.28, 0.52, p);
          cx = lerp(0.0, 0.24, u); cy = lerp(1.88, 0.82, u); cz = lerp(0.22, 0.38, u);
        } else if (p < 0.74) {
          const u = seg(0.56, 0.72, p);
          cx = lerp(0.24, 0.22, u); cy = lerp(0.82, 1.04, u); cz = lerp(0.38, 0.36, u);
        } else {
          const u = seg(0.74, 0.96, p);
          cx = lerp(0.22, 0.0, u); cy = lerp(1.04, 1.18, u); cz = lerp(0.36, 0.32, u);
        }
        const sideV = rot(X, Y, yaw * 0.75);
        const open = bump(0.50, 0.72, p) * 0.045;
        const cPos = V(cx, cy, cz);
        const gL = cPos.clone().addScaledVector(sideV, ballR + open);
        const gR = cPos.clone().addScaledVector(sideV, -(ballR + open));
        return {
          ...base,
          arms: {
            L: cupAuto(T, gL, 1, rot(V(0.55, -0.55, -0.2), Y, yaw * 0.75), yaw * 0.75),
            R: cupAuto(T, gR, -1, rot(V(-0.55, -0.55, -0.2), Y, yaw * 0.75), yaw * 0.75),
          },
          legs: {
            L: jumpFoot(V(0.22, 0, 0.107), heelP * 0.5, 6, 1),
            R: jumpFoot(V(-0.22, 0, 0.107), heelP + 16 * slam, -6 + 14 * slam, 1),
          },
        };
      },
      sync: (rig, p) => {
        const c = midGrip(rig, V());
        if (p <= 0.50 || p >= 0.72) ball.position.copy(c);
        else if (p < 0.61) {
          const u = clamp((p - 0.50) / 0.11);
          ball.position.set(lerp(c.x, 0.34, u), lerp(c.y, ballR, u * u), lerp(c.z, 0.42, u));
        } else {
          const u = clamp((p - 0.61) / 0.11);
          const rise = 1 - (1 - u) * (1 - u);
          ball.position.set(lerp(0.34, c.x, u), lerp(ballR, c.y, rise), lerp(0.42, c.z, u));
        }
      },
      grfAt: (p) => {
        if (p >= 0.24 && p <= 0.50) return { strength: bump(0.24, 0.50, p) * 0.92, side: 'both', y: 0 };
        if (p >= 0.58 && p <= 0.76) return { strength: bump(0.58, 0.76, p) * 0.72, side: 0, y: 0 };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.30 + 0.70 * bump(0.28, 0.56, p),
      load: (rig) => ({ at: midGrip(rig, V()), dir: DOWN }),
    };
  }

  // ---- 2P. Explosive Inverted Row Pop ('invRowPop', Claude invertedRow + crisp chest-to-bar release pop) ----
  if (kind === 'invRowPop') {
    const mv = REGISTRY.invertedRow?.(k, { h: 0.98, w: 0.30 });
    if (mv) {
      const rowAt = (p) => (p < 0.44 ? seg(0.08, 0.42, p) : p < 0.58 ? 1.0 : 1 - seg(0.58, 0.94, p));
      return {
        ...mv, stretch: 0, plyo: true, oneWay: true, grf: true, dur: 1.85, gap: 0.14,
        phases: [0.0, 0.16, 0.42, 0.60],
        pose: (p) => {
          const rp = rowAt(p);
          const pose = mv.pose(rp);
          const pop = bump(0.42, 0.58, p);
          if (pop > 0.001 && pose.arms?.L?.g) {
            pose.root = { ...pose.root, p: pose.root.p.clone().add(V(0, 0.025 * pop, 0)) };
            pose.arms.L = { ...pose.arms.L, g: pose.arms.L.g.clone().add(V(0, -0.028 * pop, 0.015 * pop)), curl: lerp(1, 0.25, pop) };
          }
          return pose;
        },
        grfAt: (p) => {
          if (p >= 0.14 && p < 0.42) return { strength: pulse(0.14, 0.24, 0.36, 0.42, p) * 0.95, feet: 'hands', y: 0.98 };
          if (p > 0.58 && p <= 0.80) return { strength: pulse(0.58, 0.64, 0.70, 0.80, p) * 0.75, feet: 'hands', y: 0.98 };
          return { strength: 0 };
        },
        impulseAt: (p) => 0.30 + 0.70 * bump(0.14, 0.56, p),
      };
    }
  }

  // ---- 2Q. 90/90 Overhead Med-Ball Wall Dribbles ('cuffWallDrib', rear-3/4 unobstructed facing +Z wall) ----
  if (kind === 'cuffWallDrib') {
    const wallZ = 0.56, ballR = 0.074;
    k.add(rbox(1.15, 2.08, 0.06, 0.01, 2), 'dark', { p: [0, 1.04, wallZ + 0.03] });
    const ball = k.part(); k.add(sphere(ballR, 20), 'rubber', { to: ball });
    const s = stand({ w: 0.18, knee: 10, z: 0.08 });
    return {
      stretch: 0, plyo: true, oneWay: true, continuous: true, grf: true, side: 0, dur: 0.96, gap: 0,
      phases: [0.0, 0.20, 0.42, 0.72],
      pose: (p) => {
        // Rapid reactive 90/90 micro-dribble against wall (ball stays flush at wallZ - ballR on tap)
        const tap = bump(0.0, 0.40, p) + bump(0.70, 1.0, p) * 0.5;
        const push = Math.sin(p * Math.PI * 2) * 0.5 + 0.5;
        const gz = wallZ - ballR * 2 - 0.015 + 0.038 * push;
        return {
          root: s.t.root, spine: { f: -2 }, neck: { look: 6 },
          arms: {
            L: { g: V(0.36, 1.66 + 0.018 * push, gz), flat: [Y, Z], rad: 0, curl: 0.14, spread: 4, pole: V(0.85, -0.35, -0.3), gird: { el: 6, up: 4, pro: 4 * push } },
            R: 'hip',
          },
          legs: s.legs,
        };
      },
      sync: (rig, p) => {
        const push = Math.sin(p * Math.PI * 2) * 0.5 + 0.5;
        const g = grips(rig, 0)[0].g;
        const bz = lerp(g.z + ballR + 0.01, wallZ - ballR, push);
        ball.position.set(g.x, g.y + 0.01, Math.min(wallZ - ballR, bz));
      },
      grfAt: (p) => {
        const push = Math.sin(p * Math.PI * 2) * 0.5 + 0.5;
        return push > 0.55 ? { strength: (push - 0.55) / 0.45, feet: 'hands', y: 1.67, z: wallZ, dir: [0, 0, -1] } : { strength: 0 };
      },
      impulseAt: (p) => 0.40 + 0.60 * (0.5 + 0.5 * Math.sin(p * Math.PI * 2)),
      load: (rig) => ({ at: grips(rig, 0)[0].g.clone(), dir: V(0, -0.2, -1).normalize() }),
    };
  }

  // ---- 2R. Explosive Rotational Landmine Punch ('landminePunch', rear-foot pivot + spherical bar launch) ----
  if (kind === 'landminePunch') {
    const L = 1.86, R = L - 0.045, piv = V(0.12, 0.06, 1.56);
    const swivel = k.part();
    landBar(k, swivel, L, [0.14]); landBase(k, piv); swivel.position.copy(piv);
    const barAt = (q) => {
      const a = lerp(47, 63, q) * D;
      const az = lerp(-4, 1.5, q) * D;
      return V(R * Math.cos(a) * Math.sin(-az), R * Math.sin(a), -R * Math.cos(a)).add(piv);
    };
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, side: 0, dur: 1.95, gap: 0.14,
      phases: [0.0, 0.24, 0.44, 0.64],
      pose: (p) => {
        const coil = bump(0.02, 0.30, p);
        const punch = pulse(0.22, 0.46, 0.58, 0.92, p);
        const yaw = -16 * coil + 18 * punch;
        const hip = V(0.02 * punch, lerp(0.875, 0.905, punch) - 0.03 * coil, lerp(-0.02, 0.08, punch));
        const t = new Torso(hip, lerp(4, 12, punch), 0, yaw * 0.5);
        const gPos = barAt(punch);
        const pop = bump(0.44, 0.60, p);
        return {
          root: t.root, spine: { f: -2, r: yaw * 0.65 }, neck: { look: 4, r: -yaw * 0.3 },
          arms: {
            L: { g: gPos, a: gPos.clone().sub(piv).normalize(), pole: V(0.6, -1, -0.2), rad: 0.0245, curl: lerp(0.95, 0.35, pop), gird: { pro: lerp(-6, 16, punch), up: 6 * punch } },
            R: { u: V(-0.36, -0.78, -0.22 - 0.35 * punch).normalize(), f: V(-0.20, -0.35, 0.72 - 0.4 * punch).normalize(), pole: V(-0.4, -0.4, -1), pron: 90, curl: 0.35 },
          },
          legs: {
            L: jumpFoot(V(0.16, 0, -0.18), lerp(16, 36, punch), 4 - 16 * punch, 1),
            R: jumpFoot(V(-0.16, 0, 0.30), 0, -4, 1),
          },
        };
      },
      sync: (rig, p) => {
        const punch = pulse(0.22, 0.46, 0.58, 0.92, p);
        const c = barAt(punch);
        swivel.quaternion.setFromUnitVectors(V(0, 0, -1), c.clone().sub(piv).normalize());
      },
      grfAt: (p) => (p >= 0.16 && p <= 0.46 ? { strength: bump(0.16, 0.46, p) * 0.90, side: 0, y: 0 } : { strength: 0 }),
      impulseAt: (p) => 0.30 + 0.70 * bump(0.18, 0.52, p),
      load: (rig) => ({ at: grips(rig, 0.0245)[0].g.clone(), dir: V(0, -0.75, -0.66).normalize() }),
    };
  }

  // ---- 2S. Reactive Plate Pinch Catch ('plateFlip', vertical rim pinch -> micro-pop -> crush-pinch catch) ----
  if (kind === 'plateFlip') {
    const pl = k.part(); k.plate(0.13, 0.032, 0, pl);
    const s = stand({ w: 0.16, knee: 10 });
    return {
      stretch: 0, plyo: true, oneWay: true, continuous: true, side: 0, dur: 1.32, gap: 0,
      phases: [0.0, 0.16, 0.30, 0.62],
      pose: (p) => {
        const pop = bump(0.10, 0.34, p);
        const catchDip = bump(0.58, 0.84, p);
        const open = bump(0.26, 0.60, p);
        const dy = 0.05 * pop - 0.03 * catchDip;
        return {
          root: s.t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: {
            L: { g: V(0.25, 1.06 + dy, 0.24), flat: [V(0, -0.75, 0.66).normalize(), V(-1, 0, 0)], plate: 0.032, curl: lerp(0.12, -0.05, open), spread: 2 + 5 * open, pole: V(0.35, -0.9, -0.45) },
            R: 'hip',
          },
          legs: s.legs,
        };
      },
      sync: (rig, p) => {
        const g = grips(rig, 0)[0].g;
        const hop = arc01(0.24, 0.62, p) * 0.085;
        place(pl, g.clone().add(V(0, -0.105 + hop, 0.02)), V(0, 0, 1), V(0, 1, 0));
      },
      grfAt: (p) => {
        if (p >= 0.10 && p <= 0.36) return { strength: bump(0.10, 0.36, p) * 0.88, feet: 'hands', side: 0, dir: [0, 1, 0], label: 'Pop' };
        if (p >= 0.56 && p <= 0.84) return { strength: bump(0.56, 0.84, p) * 0.85, feet: 'hands', side: 0, dir: [0, 1, 0], label: 'Catch' };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.34 + 0.66 * Math.max(bump(0.10, 0.36, p), bump(0.56, 0.84, p)),
      load: (rig) => ({ at: grips(rig, 0)[0].g.clone(), dir: DOWN }),
    };
  }

  // ---- 2S2. Overhead Backwards Med-Ball Throw ('medBackThrow', deep scoop hinge -> explosive triple-ext heave) ----
  if (kind === 'medBackThrow') {
    const ballR = 0.115;
    const ball = k.part();
    k.add(sphere(ballR, 24), 'rubber', { to: ball });
    k.add(cyl(ballR + 0.001, 0.014, 24), 'mark', { to: ball });
    const cupAuto = (t, pos, pole = V(0.55, -0.45, -0.25)) => {
      const sh = t.at(0.17, PEL + SHO, 0);
      const d = pos.clone().sub(sh); d.x = 0;
      if (d.lengthSq() < 1e-4) d.set(0, 0, 1);
      d.normalize();
      return { g: pos, flat: [d, V(-1, 0, 0)], rad: 0, curl: 0.18, spread: 4, pole };
    };
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, dur: 2.08, gap: 0.14,
      phases: [0.0, 0.26, 0.46, 0.76],
      pose: (p) => {
        const dip = bump(0.02, 0.36, p);
        const launch = pulse(0.28, 0.46, 0.70, 0.92, p);
        const catchDip = bump(0.74, 0.96, p);
        const heelP = 22 * bump(0.32, 0.52, p);
        const sh = lerp(4, 20, dip) + lerp(0, 12, catchDip);
        const th = lerp(6, 60, dip) + lerp(0, 24, catchDip);
        const h0 = hipOverFoot(sh, th, V(0.17, 0, 0.107), heelP, 14);
        const pitch = lerp(4, 56, dip) - 10 * launch + 12 * catchDip;
        const t = new Torso(h0, pitch);
        const open = bump(0.46, 0.74, p) * 0.04;
        const bY = lerp(1.18, 2.00, launch) - 0.64 * dip - 0.12 * catchDip;
        const bZ = lerp(0.28, -0.06, launch) - 0.08 * dip + 0.06 * catchDip;
        return {
          root: t.root,
          spine: { f: lerp(-2, 4, dip) - 8 * launch },
          neck: { look: 14 * launch - 8 * dip },
          arms: { L: cupAuto(t, V(ballR + open, bY, bZ), V(0.55, -0.45, -0.15)) },
          legs: { L: jumpFoot(V(0.17, 0, 0.107), heelP, 5, 1) },
        };
      },
      sync: (rig, p) => {
        const c = midGrip(rig, V());
        if (p <= 0.46 || p >= 0.74) {
          ball.position.copy(c);
        } else {
          const arc = arc01(0.46, 0.74, p);
          ball.position.copy(c).add(V(0, arc * 0.78, -0.32 * arc));
        }
      },
      grfAt: (p) => {
        if (p >= 0.20 && p <= 0.48) return { strength: bump(0.20, 0.48, p) * 0.96, side: 'both', y: 0, dir: [0, 0.94, -0.34] };
        if (p >= 0.74 && p <= 0.92) return { strength: bump(0.74, 0.92, p) * 0.62, side: 'both', y: 0 };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.28 + 0.72 * bump(0.22, 0.50, p),
      load: (rig) => ({ at: midGrip(rig, V()), dir: DOWN }),
    };
  }

  // ---- 2S3. Supine Med-Ball Chest Throw ('medSupineThrow', floor chest-pass vertical launch + soft catch) ----
  if (kind === 'medSupineThrow') {
    mat(k, 0.14, 2.0);
    const ballR = 0.115;
    const ball = k.part();
    k.add(sphere(ballR, 24), 'rubber', { to: ball });
    k.add(cyl(ballR + 0.001, 0.014, 24), 'mark', { to: ball });
    const t = new Torso(V(0, BACK + 0.012, 0.16), -90);
    const sh = t.at(0.17, PEL + SHO, 0);
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, dur: 1.85, gap: 0.14,
      phases: [0.0, 0.22, 0.42, 0.74],
      pose: (p) => {
        const cock = bump(0.02, 0.30, p);
        const launch = pulse(0.22, 0.42, 0.70, 0.94, p);
        const catchDip = bump(0.72, 0.94, p);
        const by = lerp(0.54, 0.74, launch) - 0.16 * cock - 0.13 * catchDip;
        const open = bump(0.42, 0.72, p) * 0.035;
        return {
          root: t.root, spine: { f: 1 }, neck: { f: 4 },
          arms: {
            L: {
              g: V(ballR + open, by, sh.z + 0.08),
              flat: [V(0, 0.95, 0.30).normalize(), V(-1, 0, 0)],
              rad: 0, curl: 0.18, spread: 4,
              pole: V(0.82, -0.25, 0.52),
              gird: { pro: lerp(-4, 14, launch) - 4 * cock },
            },
          },
          legs: { L: { p: V(0.15, 0.008, 0.72), r: [0, -4, 0], pole: V(0.06, 1, 0.3) } },
        };
      },
      sync: (rig, p) => {
        const c = midGrip(rig, V());
        if (p <= 0.42 || p >= 0.72) {
          ball.position.copy(c);
        } else {
          const arc = arc01(0.42, 0.72, p);
          ball.position.copy(c).add(V(0, arc * 0.74, 0));
        }
      },
      grfAt: (p) => {
        if (p >= 0.18 && p <= 0.44) return { strength: bump(0.18, 0.44, p) * 0.95, feet: 'hands', x: 0, dir: [0, 1, 0], label: 'Impulse' };
        if (p >= 0.72 && p <= 0.90) return { strength: bump(0.72, 0.90, p) * 0.72, feet: 'hands', x: 0, dir: [0, 1, 0], label: 'Catch' };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.30 + 0.70 * Math.max(bump(0.18, 0.46, p), bump(0.70, 0.92, p) * 0.75),
      load: (rig) => ({ at: midGrip(rig, V()), dir: DOWN }),
    };
  }

  // ---- 2S4. Seated Med-Ball Explosive V-Toss ('medSitToss', hollow V-sit stretch -> explosive forward trunk snap toss) ----
  if (kind === 'medSitToss') {
    mat(k, 0.12, 2.0);
    const ballR = 0.115;
    const ball = k.part();
    k.add(sphere(ballR, 24), 'rubber', { to: ball });
    k.add(cyl(ballR + 0.001, 0.014, 24), 'mark', { to: ball });
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, dur: 1.92, gap: 0.14, joint: 'spine',
      phases: [0.0, 0.24, 0.44, 0.74],
      pose: (p) => {
        const leanBack = bump(0.02, 0.32, p);
        const snap = pulse(0.24, 0.44, 0.70, 0.94, p);
        const catchDip = bump(0.72, 0.94, p);
        const pitch = lerp(-28, -46, leanBack) * (1 - snap) + lerp(-28, -10, snap) - 8 * catchDip;
        const hipY = SEAT * 0.68 + 0.012;
        const t = new Torso(V(0, hipY, -0.02), pitch);
        const sh = t.at(0.17, PEL + SHO, 0);
        const open = bump(0.44, 0.72, p) * 0.035;
        const bPos = V(ballR + open, lerp(sh.y + 0.10, sh.y + 0.24, snap) + 0.04 * leanBack, lerp(sh.z + 0.30, sh.z + 0.46, snap) - 0.06 * leanBack);
        const d = bPos.clone().sub(sh); d.x = 0; if (d.lengthSq() < 1e-4) d.set(0, 0, 1); d.normalize();
        return {
          root: t.root,
          spine: { f: lerp(4, 0, leanBack) + 14 * snap },
          neck: { f: lerp(8, 10, leanBack) - 4 * snap },
          arms: { L: { g: bPos, flat: [d, V(-1, 0, 0)], rad: 0, curl: 0.18, spread: 4, pole: V(0.68, 0.15, -0.35), gird: { pro: 10 * snap } } },
          legs: { L: { p: V(0.14, 0.008, 0.64), r: [0, -4, 0], pole: V(0.06, 1, 0.3) } },
        };
      },
      sync: (rig, p) => {
        const c = midGrip(rig, V());
        if (p <= 0.44 || p >= 0.72) {
          ball.position.copy(c);
        } else {
          const arc = arc01(0.44, 0.72, p);
          ball.position.copy(c).add(V(0, arc * 0.72, arc * 0.20));
        }
      },
      grfAt: (p) => {
        if (p >= 0.18 && p <= 0.46) return { strength: bump(0.18, 0.46, p) * 0.94, feet: 'hands', x: 0, dir: [0, 0.86, 0.51], label: 'Impulse' };
        if (p >= 0.72 && p <= 0.90) return { strength: bump(0.72, 0.90, p) * 0.70, feet: 'hands', x: 0, dir: [0, 0.75, 0.66], label: 'Catch' };
        return { strength: 0 };
      },
      impulseAt: (p) => 0.30 + 0.70 * Math.max(bump(0.18, 0.48, p), bump(0.70, 0.92, p) * 0.72),
      load: (rig) => ({ at: midGrip(rig, V()), dir: DOWN }),
    };
  }

  // ---- 2S5. Explosive Band Swim-Catch Pull ('swimCatch', hinged swimmer torso + front post twin Flex bands) ----
  if (kind === 'swimCatch') {
    const zPost = 1.28, yAnc = 1.06;
    k.tube([[0, 0.02, zPost], [0, 1.85, zPost]], { w: 0.07, h: 0.07, bend: 0 });
    k.tube([[-0.32, 0.035, zPost], [0.32, 0.035, zPost]], { w: 0.07, h: 0.05, bend: 0 });
    for (const s of [-1, 1]) k.foot(s * 0.26, zPost);
    const bands = [new Flex(k, 0.0065, 'rope', 24, 8), new Flex(k, 0.0065, 'rope', 24, 8)];
    const h = hipOverFoot(14, 34, V(0.16, 0, 0.107), 0, 10);
    const t = new Torso(h, 48);
    const sh = t.at(0.17, PEL + SHO, 0);
    const anc = (sx) => V(sx * 0.04, yAnc, zPost - 0.04);
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, dur: 1.72, gap: 0.12,
      phases: [0.0, 0.14, 0.38, 0.56],
      pose: (p) => {
        const pull = p < 0.42 ? seg(0.10, 0.42, p) : 1 - seg(0.52, 0.94, p);
        // High-elbow catch arc: front reach -> deep pull under chest -> explosive finish beside hips
        const th = lerp(10, -108, pull) * D;
        const R = lerp(0.56, 0.52, Math.sin(pull * Math.PI));
        const g = V(lerp(0.20, 0.28, pull), sh.y + R * Math.sin(th), sh.z + R * Math.cos(th));
        return {
          root: t.root, spine: { f: -4 }, neck: { f: -10 },
          arms: { L: { g, a: V(-1, 0, 0), pole: V(0.85, 0.35, -0.40), rad: 0.015, gird: { pro: lerp(12, -10, pull) } } },
          legs: { L: { p: V(0.16, 0, 0.107), r: [0, 4, 0] } },
        };
      },
      sync: (rig) => {
        const g = grips(rig, 0.015);
        bands.forEach((b, i) => {
          const a = anc(i ? -1 : 1), q = g[i].g;
          b.set([a, a.clone().lerp(q, 0.5), q.clone()]);
        });
      },
      grfAt: (p) => (p >= 0.12 && p <= 0.44 ? { strength: bump(0.12, 0.44, p) * 0.94, feet: 'hands', dir: [0, 0.16, -0.99], label: 'Drive' } : { strength: 0 }),
      impulseAt: (p) => 0.30 + 0.70 * bump(0.10, 0.48, p),
      load: (rig) => { const g = grips(rig, 0.015)[0].g.clone(); return { at: g, dir: anc(1).sub(g).normalize(), both: true }; },
    };
  }

  // ---- 2S6. Explosive Straight-Arm Cable Lat Snap ('cableLatSnap', high front cable straight-arm ballistic sweep) ----
  if (kind === 'cableLatSnap') {
    const tw = k.tower({ p: [0, 0, 1.24], rot: 180, h: 2.02 }), bar = k.straightbar(0.62), top = V(); let rest = null;
    const s = stand({ w: 0.17, knee: 12, pitch: 14 });
    const sh = s.t.at(0.17, PEL + SHO, 0);
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, dur: 1.65, gap: 0.12,
      phases: [0.0, 0.14, 0.38, 0.54],
      pose: (p) => {
        const snap = p < 0.40 ? seg(0.10, 0.40, p) : 1 - seg(0.50, 0.92, p);
        const ang = lerp(34, -68, snap) * D;
        const g = V(0.24, sh.y + 0.565 * Math.sin(ang), sh.z + 0.565 * Math.cos(ang));
        return {
          root: s.t.root, spine: { f: -3 }, neck: { look: 0 },
          arms: { L: { g, a: V(-1, 0, 0), pole: V(0.55, -0.45, -0.70), rad: 0.0155, gird: { pro: lerp(6, -10, snap), el: lerp(8, -4, snap) } } },
          legs: s.legs,
        };
      },
      sync: (rig) => {
        const c = midGrip(rig, V());
        place(bar, c, X, tw.P.clone().sub(c));
        top.set(0, bar.userData.top, 0).applyQuaternion(bar.quaternion).add(bar.position);
        tw.set(top, rest ?? (rest = tw.P.distanceTo(top)));
      },
      grfAt: (p) => (p >= 0.10 && p <= 0.42 ? { strength: bump(0.10, 0.42, p) * 0.94, feet: 'hands', x: 0, dir: [0, -0.78, -0.62], label: 'Snap' } : { strength: 0 }),
      impulseAt: (p) => 0.30 + 0.70 * bump(0.08, 0.46, p),
      load: (rig) => { const c = midGrip(rig, V()); return { at: c, dir: tw.P.clone().sub(c).normalize() }; },
    };
  }

  // ---- 2S7. Half-Kneeling Rotational Med-Ball Pass ('kneelRotPass', -X rebound wall, unobstructed at view(26,9)) ----
  if (kind === 'kneelRotPass') {
    mat(k, 0.0, 1.35);
    const ballR = 0.115;
    const ball = k.part();
    k.add(sphere(ballR, 24), 'rubber', { to: ball });
    k.add(cyl(ballR + 0.001, 0.014, 24), 'mark', { to: ball });
    const wallPos = V(-0.92, 0.90, 0.46);
    k.add(rbox(0.06, 1.85, 1.05, 0.01, 2), 'dark', { p: [-1.04, 0.92, 0.50], r: [0, 26, 0] });
    const ky = 0.068, kz = -0.02;
    const hip = V(0, ky + T1 * 0.985, kz - 0.02);
    const kneeFootL = jumpFoot(V(0.14, 0.016, kz - T2 - 0.03), 72, 0, 1, V(0.06, -0.2, 1));
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true, side: 0, both: true, dur: 1.92, gap: 0.14, joint: 'spine',
      phases: [0.0, 0.24, 0.46, 0.74],
      pose: (p) => {
        const coil = bump(0.02, 0.34, p);
        const whip = pulse(0.24, 0.46, 0.68, 0.94, p);
        const yaw = lerp(0, 38, coil) * (1 - whip) + lerp(10, -40, whip);
        const t = new Torso(hip, 4, 0, yaw * 0.35);
        const ang = yaw * D;
        const reach = lerp(0.40, 0.50, whip);
        const handC = V(Math.sin(ang) * reach, 0.92, 0.04 + Math.cos(ang) * reach);
        const fwd = V(Math.sin(ang), 0, Math.cos(ang));
        const sideV = V(Math.cos(ang), 0, -Math.sin(ang));
        const open = bump(0.46, 0.72, p) * 0.04;
        return {
          root: t.root, spine: { f: 2, r: yaw * 0.65 }, neck: { r: -yaw * 0.30 },
          arms: {
            L: { g: handC.clone().addScaledVector(sideV, ballR + open), flat: [fwd, sideV.clone().negate()], rad: 0, curl: 0.18, pole: V(0.75, -0.65, -0.35) },
            R: { g: handC.clone().addScaledVector(sideV, -(ballR + open)), flat: [fwd, sideV], rad: 0, curl: 0.18, pole: V(-0.75, -0.65, -0.35) },
          },
          legs: {
            L: kneeFootL,
            R: jumpFoot(V(-0.16, 0.008, 0.44), 0, -4, 1, V(-0.08, 0.1, 1)),
          },
        };
      },
      sync: (rig, p) => {
        const c = midGrip(rig, V());
        if (p <= 0.46 || p >= 0.72) ball.position.copy(c);
        else if (p < 0.59) ball.position.lerpVectors(c, wallPos, clamp((p - 0.46) / 0.13));
        else ball.position.lerpVectors(wallPos, c, clamp((p - 0.59) / 0.13));
      },
      grfAt: (p) => (p >= 0.20 && p <= 0.48 ? { strength: bump(0.20, 0.48, p) * 0.94, feet: 'hands', dir: [-0.88, 0.10, 0.46], label: 'Impulse' } : { strength: 0 }),
      impulseAt: (p) => 0.30 + 0.70 * bump(0.20, 0.52, p),
      load: (rig) => ({ at: midGrip(rig, V()), dir: V(0.85, -0.18, -0.49).normalize() }),
    };
  }

  // ---- 2T. Explosive Prone Y-W Snap (real Claude prone incline Y-raise via arc + ballistic snap envelope) ----
  const yArc = REGISTRY.arc?.(k, {
    body: 'prone', th: 40, s: [0.05, -0.62, 0.78], e: [0.5, 0.86, 0.18],
    axis: [[0, 0.78, 0.62], [-0.8, 0.5, 0]], flex: [4, 6], knob: 0.045, w0: 0.055, gird1: { pro: -6 },
  });
  if (yArc) {
    const yAt = (p) => (p < 0.40 ? seg(0.08, 0.38, p) : 1 - seg(0.48, 0.92, p));
    return {
      ...yArc, stretch: 0, plyo: true, oneWay: true, grf: true, dur: 1.60, gap: 0.12,
      phases: [0.0, 0.12, 0.36, 0.50],
      pose: (p) => yArc.pose(yAt(p)),
      sync: yArc.sync ? (rig, p) => yArc.sync(rig, yAt(p)) : undefined,
      load: (rig, p) => yArc.load(rig, yAt(p)),
      grfAt: (p) => (p >= 0.08 && p <= 0.42 ? { strength: bump(0.08, 0.42, p) * 0.90, feet: 'hands', dir: [0.35, 0.92, 0.20], label: 'Snap' } : { strength: 0 }),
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

  // ---- 3H. Kettlebell Half Turkish Get-Up ('halfTgu', supine -> elbow/palm post -> hip bridge, KB vertical skyward) ----
  if (kind === 'halfTgu') {
    mat(k, 0.02, 2.05);
    const kb = k.kettlebell();
    return {
      stretch: 0, stab: true, side: 0,
      pose: (p) => {
        const rise = smooth(0, 0.62, p);
        const bridgeUp = smooth(0.50, 1.0, p);
        const hip = V(lerp(0, -0.06, rise), BACK + 0.012 + 0.135 * bridgeUp, lerp(0.14, 0.04, rise));
        const pitch = lerp(-90, -28, rise) - 8 * bridgeUp;
        const yaw = lerp(0, -24, rise);
        const roll = lerp(0, -14, rise);
        const t = new Torso(hip, pitch, yaw, roll);
        const base = { root: t.root, spine: { f: lerp(0, 8, rise) * (1 - 0.6 * bridgeUp), r: -10 * rise }, neck: { f: lerp(8, 2, rise), r: 16 * rise } };
        const T = trunk(k, base);
        const shL = T.at('thorax', 0.17, PEL + SHO, 0);
        // Left arm stays strictly vertical (+Y) pressing KB straight toward ceiling at every degree of the get-up!
        const gL = shL.clone().add(V(0.0, 0.565, 0.0));
        // Right hand posts solidly on mat directly beneath right shoulder (0 cm miss even at bridge peak!)
        const shR = T.at('thorax', -0.17, PEL + SHO, 0);
        const gR = V(lerp(-0.34, shR.x - 0.04, rise), 0.008, lerp(-0.16, shR.z, rise));
        return {
          ...base,
          arms: {
            L: { g: gL, a: V(-0.85, 0, -0.52).normalize(), pole: V(0.5, -0.2, -0.8), rad: 0.0165, gird: { up: 8, el: 6 } },
            R: { g: gR, flat: [V(-0.76, 0, 0.65).normalize(), DOWN], rad: 0, spread: 4, pole: V(-0.6, 0.4, -0.7) },
          },
          legs: {
            L: jumpFoot(V(0.19, 0.008, 0.62), 0, 8, 1, V(0.14, 1, 0.3)),
            R: { p: V(-0.24, 0.065, 0.88), r: [-56, -12, 0], toe: -12, pole: V(-0.15, 0.9, 0.2) },
          },
        };
      },
      sync: (rig) => { const g = grips(rig, 0.0165)[0]; place(kb, g.g, g.a, g.n.clone().multiplyScalar(0.92).addScaledVector(g.d, 0.35).normalize()); },
      load: (rig) => ({ at: grips(rig, 0.0165)[0].g.clone(), dir: DOWN, stab: true }),
    };
  }

  // ---- 3I. Kettlebell Overhead Windmill ('kbWindmill', lateral hip shift + hinge while KB stays strictly vertical) ----
  if (kind === 'kbWindmill') {
    const kb = k.kettlebell();
    return {
      stretch: 1, stab: true, side: 0,
      pose: (p) => {
        const hip = V(lerp(0.0, 0.16, p), lerp(0.895, 0.835, p), lerp(0.0, -0.14, p));
        const t = new Torso(hip, lerp(2, 42, p), lerp(0, 14, p), lerp(0, -28, p));
        const base = { root: t.root, spine: { f: -2, l: -8 * p, r: 16 * p }, neck: { look: lerp(6, 22, p), r: 18 * p } };
        const T = trunk(k, base);
        const shL = T.at('thorax', 0.17, PEL + SHO, 0);
        const shR = T.at('thorax', -0.17, PEL + SHO, 0);
        const gL = shL.clone().add(V(0.0, 0.565, 0.0));
        const gR = V(-0.24, lerp(shR.y - 0.54, 0.28, p), lerp(shR.z + 0.08, 0.16, p));
        const rOff = gR.clone().sub(shR);
        if (rOff.length() > 0.575) gR.copy(shR).add(rOff.setLength(0.575));
        return {
          ...base,
          arms: {
            L: { g: gL, a: V(-0.9, 0, -0.4).normalize(), pole: V(0.5, -0.2, -0.85), rad: 0.0165, gird: { el: 6, up: 6 } },
            R: { g: gR, flat: [DOWN, V(1, 0, 0)], rad: 0, curl: 0.08, pole: V(-0.6, 0.2, -0.8) },
          },
          legs: {
            L: jumpFoot(V(0.24, 0, 0.107), 0, -16, 1, V(0.1, 0.1, 1)),
            R: jumpFoot(V(-0.26, 0, 0.107), 0, -24, 1, V(-0.15, 0.1, 1)),
          },
        };
      },
      sync: (rig) => { const g = grips(rig, 0.0165)[0]; place(kb, g.g, g.a, g.n.clone().multiplyScalar(0.92).addScaledVector(g.d, 0.35).normalize()); },
      load: (rig) => ({ at: grips(rig, 0.0165)[0].g.clone(), dir: DOWN, stab: true }),
    };
  }

  // ---- 3J. Overhead Anti-Extension Pallof Press ('pallofOver', straight arms glide chest -> overhead vs side cable) ----
  if (kind === 'pallofOver') {
    const P = V(-1.14, 1.24, 0.24);
    const tw = k.tower({ p: [P.x - 0.115, 0, P.z], rot: 90, h: P.y }), h = k.dhandle(), e = V(); let rest = null;
    const s = stand({ w: 0.20, knee: 14 });
    return {
      stretch: 0, stab: true, side: 1, both: true, joint: 'spine',
      pose: (p) => {
        const ang = lerp(0, 68, p) * D;
        const sh = s.t.at(0, PEL + SHO, 0);
        const R = 0.54;
        const c = V(0, sh.y - 0.16 + R * Math.sin(ang), sh.z + R * Math.cos(ang));
        const ax = V(0, Math.cos(ang), -Math.sin(ang)).normalize();
        return {
          root: s.t.root, spine: { f: -1 }, neck: { look: 0 },
          arms: {
            L: { g: c.clone().addScaledVector(ax, 0.034), a: ax, pole: V(0.75, -0.8, -0.4), rad: 0.0155, gird: { pro: lerp(8, 2, p), up: 10 * p, el: 8 * p } },
            R: { g: c.clone().addScaledVector(ax, -0.042), a: ax, pole: V(-0.75, -0.8, -0.4), rad: 0.0155, gird: { pro: lerp(8, 2, p), up: 10 * p, el: 8 * p } },
          },
          legs: s.legs,
        };
      },
      sync: (rig, p) => {
        const ang = lerp(0, 68, p) * D;
        const ax = V(0, Math.cos(ang), -Math.sin(ang)).normalize();
        const c = midGrip(rig, V());
        holdHandle(h, c, ax, tw.P, e); tw.set(e, rest ?? (rest = tw.P.distanceTo(e)));
      },
      load: (rig) => { const c = midGrip(rig, V()); return { at: c, dir: tw.P.clone().sub(c).normalize(), stab: true }; },
    };
  }

  // ---- 3K. Stability Ball Stir-the-Pot ('stirPot', continuous 360 deg forearm circles rolling Swiss ball) ----
  if (kind === 'stirPot') {
    mat(k, -0.58, 1.05);
    const R_BALL = 0.275, zBall0 = 0.28;
    const ball = k.part();
    k.add(sphere(R_BALL, 28), 'pad', { to: ball });
    k.add(cyl(R_BALL + 0.001, 0.016, 28), 'mark', { to: ball });
    const toe = onToes(0.19, 0.006, -0.92), L = PEL - ANK;
    const sg = Math.asin((0.80 - toe.ankle.y) / (L + SHO)) / D;
    const t0 = new Torso(V(0, toe.ankle.y + L * Math.sin(sg * D), toe.ankle.z + L * Math.cos(sg * D)), 90 - sg);
    const sh0 = t0.at(0, PEL + SHO, 0);
    return {
      stretch: 0, stab: true, oneWay: true, continuous: true, dur: 4.2, gap: 0, joint: 'spine',
      pose: (p) => {
        const th = p * Math.PI * 2;
        const dx = 0.048 * Math.sin(th), dz = 0.048 * Math.cos(th);
        const arm = (sx) => ({
          g: V(sx * 0.14 + dx, R_BALL * 2 + 0.02, sh0.z + 0.14 + dz),
          flat: [V(-sx * 0.15, 0, 1).normalize(), DOWN],
          rad: 0, curl: 0.35, pole: V(sx * 0.35, -0.95, -0.65),
          gird: { pro: 10 + 4 * Math.cos(th) },
        });
        return {
          root: t0.root, spine: { f: 2 }, neck: { f: -14 },
          arms: { L: arm(1), R: arm(-1) },
          legs: { L: { ...toe.leg }, R: { ...toe.leg, p: toe.leg.p.clone().setX(-0.19) } },
        };
      },
      sync: (rig, p) => {
        const th = p * Math.PI * 2;
        const dx = 0.048 * Math.sin(th), dz = 0.048 * Math.cos(th);
        ball.position.set(dx, R_BALL, sh0.z + 0.04 + dz);
        ball.rotation.set(dz / R_BALL, 0, -dx / R_BALL);
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, brace: true, stab: true }),
    };
  }

  // ---- 3L. Contralateral KB Rack Split Squat ('offsetSplit', KB racked on Right shoulder, Left leg working) ----
  if (kind === 'offsetSplit') {
    const kb = k.kettlebell();
    return {
      stretch: 1, stab: true, side: 0,
      pose: (p) => {
        const hip = V(0, lerp(0.80, 0.535, p), lerp(0.02, -0.02, p));
        const t = new Torso(hip, lerp(5, 8, p));
        const base = { root: t.root, spine: { f: -2 }, neck: { look: 2 } };
        const T = trunk(k, base);
        const rackR = T.at('thorax', -0.205, 1.475, 0.105);
        return {
          ...base,
          arms: {
            L: { u: V(0.46, -0.84, 0.22).normalize(), f: V(0.32, -0.78, 0.52).normalize(), pole: V(0.4, -0.2, -1), pron: 75, curl: 0.28 },
            R: { g: rackR, a: T.dir('thorax', 0.35, 0.10, -1).normalize(), pole: V(-0.32, -1, 0.25), rad: 0.0165 },
          },
          legs: {
            L: { p: V(0.13, 0, 0.30), r: [0, -6, 0] },
            R: { p: V(-0.13, 0, -0.46), r: [lerp(48, 62, p), 0, 0], pole: V(-0.06, -0.6, 1) },
          },
        };
      },
      sync: (rig) => { const g = grips(rig, 0.0165)[1]; place(kb, g.g, g.a, g.n.clone().multiplyScalar(0.92).addScaledVector(g.d, 0.25).normalize()); },
      load: (rig) => ({ at: grips(rig, 0.0165)[1].g.clone(), dir: DOWN, stab: true }),
    };
  }

  // ---- 3M. Suspension Push-Up Stability ('suspPushup', overhead rack straps + controlled unstable push-up) ----
  if (kind === 'suspPushup') {
    const zTop = 0.42, yTop = 2.22;
    rack(k, { z: zTop, h: yTop + 0.04, x: 0.6, depth: 0.6 });
    const H = [0, 1].map(() => ({ o: k.dhandle(), c: k.cable(0.0065) })), e = V();
    const toe = onToes(0.14, 0.006, -0.92), L = PEL - ANK, hy = 0.36;
    const plank = (a) => new Torso(V(0, toe.ankle.y + L * Math.sin(a * D), toe.ankle.z + L * Math.cos(a * D)), 90 - a);
    const up = Math.asin(clamp((hy + 0.56 - toe.ankle.y) / (L + SHO), -0.95, 0.95)) / D;
    const down = Math.asin(clamp((hy + 0.20 - toe.ankle.y) / (L + SHO), -0.95, 0.95)) / D;
    const zh = plank(up).at(0, PEL + SHO, 0).z;
    return {
      stretch: 1, stab: true,
      pose: (p) => {
        const t = plank(lerp(up, down, p));
        const wx = lerp(0.25, 0.34, p);
        return {
          root: t.root, spine: { f: -1 }, neck: { f: -14 },
          arms: { L: { g: V(wx, hy, zh), a: V(-0.92, 0, -0.38).normalize(), pole: V(0.75, 0.2, -1), rad: 0.0155, gird: { pro: lerp(10, -10, p) } } },
          legs: { L: toe.leg },
        };
      },
      sync: (rig) => {
        const g = grips(rig, 0.0155);
        H.forEach(({ o, c }, i) => {
          const anc = V(i ? -0.26 : 0.26, yTop, zTop);
          k.span(c, anc, holdHandle(o, g[i].g, g[i].a, anc, e));
        });
      },
      load: (rig) => ({ at: midGrip(rig), dir: Y, ground: true, stab: true }),
    };
  }

  // ---- 3N. Suspension Ring Dip Support Turnout ('suspDip', rock-solid static gymnastic ring turnout support hold) ----
  if (kind === 'suspDip') {
    const H = 1.32, w = 0.28, yTop = 2.26;
    rack(k, { z: 0, h: yTop + 0.04, x: 0.6, depth: 0.6 });
    const rings = [-1, 1].map((s) => {
      const rg = k.part();
      k.add(new TorusGeometry(0.105, 0.015, 14, 30), 'wood', { to: rg });
      const strap = k.cable(0.0075);
      return { rg, strap, s };
    });
    const t = new Torso(V(0, H + 0.585 - SHO, 0.01), 4);
    return {
      stretch: 0, stab: true, still: true, iso: true, continuous: true,
      pose: (p) => {
        const breath = Math.sin(p * Math.PI * 2) * 0.45;
        return {
          root: t.root, spine: { f: 3 + breath }, neck: { look: 2 },
          // Rings turned out cleanly (~28 deg external rotation), straight locked arms, depressed scapulae
          arms: { L: { g: V(w, H, 0), a: V(0.46, 0, 0.89).normalize(), pole: V(0.28, 0.2, -1), rad: 0.016, gird: { el: -7, pro: 2 } } },
          legs: { L: { u: V(0.03, -1, 0.08).normalize(), f: V(0.02, -0.82, -0.56).normalize(), pole: Z, ank: 32 } },
        };
      },
      sync: (rig) => {
        const g = grips(rig, 0.016);
        rings.forEach(({ rg, strap, s }, i) => {
          const gi = g[i === 0 ? 1 : 0];
          const c = gi.g.clone().add(V(0, 0.105, 0));
          place(rg, c, gi.a, Y);
          k.span(strap, V(s * w, yTop, 0), c.clone().add(V(0, 0.105, 0)));
        });
      },
      load: (rig) => ({ at: midGrip(rig), dir: Y, ground: true, stab: true }),
    };
  }

  // ---- 3O. Heavy Single-Leg Farmer's March ('farmersMarch', continuous L -> R slow 90-deg knee march with heavy DBs) ----
  if (kind === 'farmersMarch') {
    const bells = [k.dumbbell(0.085, 0.13), k.dumbbell(0.085, 0.13)];
    const s = stand({ w: 0.13, knee: 4 });
    return {
      stretch: 0, stab: true, oneWay: true, continuous: true, dur: 4.4, gap: 0, joint: 'hip',
      pose: (p) => {
        const lUp = pulse(0.06, 0.22, 0.30, 0.46, p);
        const rUp = pulse(0.54, 0.70, 0.78, 0.94, p);
        const sh = s.t.at(0.17, PEL + SHO, 0);
        const leg = (sx, up) => {
          const pos = V(sx * 0.13, lerp(0, 0.44, up), lerp(0.107, 0.26, up));
          return jumpFoot(pos, lerp(0, -10, up), sx * 2, 1 - smooth(0.02, 0.12, up), V(sx * 0.06, 0.2, 1));
        };
        return {
          root: { p: s.t.p.clone().add(V((rUp - lUp) * 0.035, 0, 0)), r: [2, 0, 0] },
          spine: { f: -2 }, neck: { look: 0 },
          arms: {
            L: { u: V(0.20, -1, -0.02).normalize(), f: V(0.12, -1, 0.08).normalize(), pole: V(0, 0, -1), a: Z, gird: { el: 2 } },
            R: { u: V(-0.20, -1, -0.02).normalize(), f: V(-0.12, -1, 0.08).normalize(), pole: V(0, 0, -1), a: Z, gird: { el: 2 } },
          },
          legs: { L: leg(1, lUp), R: leg(-1, rUp) },
        };
      },
      sync: (rig) => holdBells(bells, rig),
      load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: DOWN, both: true, stab: true }),
      sideOf: (p) => [lerp(0.65, 1, pulse(0.54, 0.70, 0.78, 0.94, p)), lerp(0.65, 1, pulse(0.06, 0.22, 0.30, 0.46, p))],
    };
  }

  // ---- 3P. Controlled Glute-Bridge Hamstring Walkout ('hamWalkout', alternating heel steps lengthening lever arm) ----
  if (kind === 'hamWalkout') {
    mat(k, 0.16, 2.10);
    const b = bridge(k, () => ({ a: -112, f: 4, z: -0.36 }), 0.012)(0);
    const zs = trunk(k, b).at('thorax', 0, PEL + SHO, 0).z;
    const z0 = 0.58, z1 = 0.76, z2 = 0.90;
    return {
      stretch: 1, stab: true, joint: 'knee',
      pose: (p) => {
        // 4 clean alternating micro-steps: L(0..0.25), R(0.25..0.50), L(0.50..0.75), R(0.75..1.0)
        const l1 = seg(0.02, 0.23, p), r1 = seg(0.27, 0.48, p);
        const l2 = seg(0.52, 0.73, p), r2 = seg(0.77, 0.98, p);
        const lZ = lerp(z0, z1, l1) + lerp(0, z2 - z1, l2);
        const rZ = lerp(z0, z1, r1) + lerp(0, z2 - z1, r2);
        const lY = 0.042 + 0.035 * (Math.sin(l1 * Math.PI) + Math.sin(l2 * Math.PI));
        const rY = 0.042 + 0.035 * (Math.sin(r1 * Math.PI) + Math.sin(r2 * Math.PI));
        return {
          ...b,
          arms: { L: { g: V(0.27, 0.007, zs + 0.545), flat: [Z, DOWN], rad: 0, pole: V(1, 0.35, -0.2), spread: 4 } },
          legs: {
            L: { p: V(0.14, lY, lZ), r: [-16, 0, 0], toe: -16, pole: V(0.05, 1, 0.25) },
            R: { p: V(-0.14, rY, rZ), r: [-16, 0, 0], toe: -16, pole: V(-0.05, 1, 0.25) },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, stab: true }),
    };
  }

  // ---- 3Q. Single-Leg Tip-Toe Balance Reach ('tiptoeReach', elevated forefoot balance + slow overhead arm reach) ----
  if (kind === 'tiptoeReach') {
    const h = hipOverFoot(5, 8, V(0.10, 0, 0.107), 24, 8); h.x = 0.05;
    const t = new Torso(h, 3);
    return {
      stretch: 0, stab: true, side: 0,
      pose: (p) => {
        const swing = lerp(-0.15, 0.92, smooth(0, 1, p));
        return {
          root: t.root, spine: { f: -2 }, neck: { look: 4 * p },
          arms: { L: jumpArm(swing, 1), R: jumpArm(swing, -1) },
          legs: {
            L: jumpFoot(V(0.10, 0, 0.107), 24, 2, 1),
            R: { u: V(-0.04, -0.84, 0.52).normalize(), f: V(-0.02, -0.88, -0.46).normalize(), pole: Z, ank: -6 },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true, stab: true }),
    };
  }

  // ---- 3R. Half-Kneeling Single-Arm Cable Curl ('kneelCurl', low front tower + upright anti-extension brace) ----
  if (kind === 'kneelCurl') {
    const yk = 0.04 + 0.057, P = V(0, yk + T1 * 0.998, -0.06);
    const t = new Torso(P, 2);
    k.add(rbox(0.46, 0.05, 0.50, 0.02, 3), 'mat', { p: [0.08, 0.0155, -0.14] });
    const tw = k.tower({ p: [0.22, 0, 1.32], rot: 180, h: 0.34 }), h = k.dhandle(), e = V(); let rest = null;
    const sh = t.at(0.17, PEL + SHO, 0);
    return {
      stretch: 0, stab: true, side: 0,
      pose: (p) => {
        const ang = lerp(-76, 44, p) * D;
        const elbow = V(0.20, sh.y - 0.30, sh.z + 0.02);
        const g = elbow.clone().add(V(0.02, 0.28 * Math.sin(ang), 0.28 * Math.cos(ang)));
        return {
          root: t.root, spine: { f: -2 }, neck: { look: 2 },
          arms: {
            L: { g, a: X, pole: V(0.25, -0.4, -1), rad: 0.0155, gird: { pro: -4 } },
            R: 'thigh',
          },
          legs: {
            L: { u: V(-0.02, -1, 0), f: V(0, 0.02, -1), pole: Z, ank: 66 },
            R: { p: V(-0.14, 0, 0.46), r: [0, -2, 0], pole: V(-0.06, 0.6, 1) },
          },
        };
      },
      sync: (rig) => { const g = grips(rig, 0.0155)[0]; holdHandle(h, g.g, g.a, tw.P, e); tw.set(e, rest ?? (rest = tw.P.distanceTo(e))); },
      load: (rig) => { const g = grips(rig, 0.0155)[0].g.clone(); return { at: g, dir: tw.P.clone().sub(g).normalize(), stab: true }; },
    };
  }

  // ---- 3S. Adductor-Squeeze Glute Bridge March ('adductorBridge', squeezing ball between knees + alternating knee extensions) ----
  if (kind === 'adductorBridge') {
    mat(k, 0.12, 2.0);
    const ball = k.part(); k.add(sphere(0.078, 20), 'mark', { to: ball });
    const b = bridge(k, () => ({ a: -110, f: 4, z: -0.36 }), 0.012)(0);
    const zs = trunk(k, b).at('thorax', 0, PEL + SHO, 0).z;
    const zFoot = 0.62;
    return {
      stretch: 0, stab: true, oneWay: true, continuous: true, dur: 4.4, gap: 0, joint: 'hip',
      pose: (p) => {
        const lExt = pulse(0.05, 0.23, 0.29, 0.47, p);
        const rExt = pulse(0.53, 0.71, 0.77, 0.95, p);
        const leg = (side, ext) => {
          const sx = side ? -0.115 : 0.115;
          // Knee stays parallel squeezing ball while lower leg extends straight along thigh line!
          const pos = V(sx, lerp(0.008, 0.56, ext), lerp(zFoot, 0.88, ext));
          return jumpFoot(pos, lerp(0, -16, ext), 0, 1 - smooth(0.02, 0.12, ext), V(side ? -0.04 : 0.04, 1, 0.3));
        };
        return {
          ...b,
          arms: { L: { g: V(0.27, 0.007, zs + 0.545), flat: [Z, DOWN], rad: 0, pole: V(1, 0.35, -0.2), spread: 4 } },
          legs: { L: leg(0, lExt), R: leg(1, rExt) },
        };
      },
      sync: (rig) => {
        const m = rig.joint('knee', 0).add(rig.joint('knee', 1)).multiplyScalar(0.5);
        ball.position.copy(m);
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, stab: true }),
      sideOf: (p) => [lerp(1, 0.65, pulse(0.05, 0.23, 0.29, 0.47, p)), lerp(1, 0.65, pulse(0.53, 0.71, 0.77, 0.95, p))],
    };
  }

  // ---- 3S2. McGill Curl-Up ('mcgillCurl', rock-solid static spine-sparing hold, 1 knee bent, hands under lumbar) ----
  if (kind === 'mcgillCurl') {
    mat(k, 0.14, 2.0);
    const t = new Torso(V(0, BACK + 0.012, 0.12), -90);
    return {
      stretch: 0, stab: true, still: true, iso: true, continuous: true, joint: 'spine',
      pose: (p) => {
        const breath = Math.sin(p * Math.PI * 2) * 0.45;
        return {
          root: t.root,
          spine: { f: 11 + breath, w: [0.0, 0.1, 0.4, 0.5] },
          neck: { f: 3 },
          arms: { L: { g: V(0.12, 0.022, 0.04), flat: [V(-0.92, 0, -0.38).normalize(), DOWN], rad: 0, spread: 4, pole: V(0.95, 0.20, -0.25) } },
          legs: {
            L: { p: V(0.14, 0.008, 0.70), r: [0, -4, 0], pole: V(0.05, 1, 0.3) },
            R: { u: V(-0.02, -0.05, 0.998).normalize(), f: V(0, 0.02, 1).normalize(), pole: V(-0.02, 1, 0), ank: 6 },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('thoracic'), dir: DOWN, brace: true, stab: true }),
    };
  }

  // ---- 3S3. Standing Single-Arm Cable Press ('cablePress1', split-stance anti-rotation left-arm cable press) ----
  if (kind === 'cablePress1') {
    const tw = k.tower({ p: [0.30, 0, -0.96], rot: 0, h: 1.24 }), h = k.dhandle(), e = V(); let rest = null;
    const t = new Torso(V(0, 0.885, 0.02), 8);
    const sh = t.at(0.17, PEL + SHO, 0);
    const A = V(0.30, 1.24, 0.14), B = V(0.12, 1.24, sh.z + 0.56);
    return {
      stretch: 0, stab: true, side: 0,
      pose: (p) => ({
        root: t.root, spine: { f: -2 }, neck: { look: 0 },
        arms: {
          L: { g: mix(A, B, p), a: mix(V(-0.92, 0.36, 0.10), V(-1, 0.08, 0), p).normalize(), pole: mix(V(1, -0.35, -0.6), V(1, -0.7, 0), p), rad: 0.0155, gird: { pro: lerp(-8, 12, p) } },
          R: 'hip',
        },
        legs: {
          L: { p: V(0.14, 0, -0.18), r: [18, 0, 0] },
          R: { p: V(-0.14, 0, 0.36), r: [0, 0, 0] },
        },
      }),
      sync: (rig) => { const g = grips(rig, 0.0155)[0]; holdHandle(h, g.g, g.a, tw.P, e); tw.set(e, rest ?? (rest = tw.P.distanceTo(e))); },
      load: (rig) => { const g = grips(rig, 0.0155)[0].g.clone(); return { at: g, dir: tw.P.clone().sub(g).normalize(), stab: true }; },
    };
  }

  // ---- 3S4. Suspension Y-Fly ('suspYFly', lean-back facing overhead straps -> pull tall into wide overhead Y) ----
  if (kind === 'suspYFly') {
    const zTop = 0.82, yTop = 2.24;
    rack(k, { z: zTop, h: yTop + 0.04, x: 0.65, depth: 0.55 });
    const H = [0, 1].map(() => ({ o: k.dhandle(), c: k.cable(0.0065) })), e = V();
    const zFoot = 0.22, piv = V(0, ANK, zFoot - 0.08), L = PEL - ANK;
    const bodyAt = (aDeg) => {
      const a = aDeg * D;
      return new Torso(V(0, piv.y + L * Math.cos(a), piv.z - L * Math.sin(a)), -aDeg);
    };
    return {
      stretch: 0, stab: true,
      pose: (p) => {
        const lean = lerp(26, 7, p);
        const t = bodyAt(lean);
        const sh = t.at(0.17, PEL + SHO, 0);
        // Smooth straight-arm Y-arc from straight ahead (p=0) up-and-out to wide 40° overhead Y (p=1)
        const dir = mix(V(-0.04, 0.14, 0.99), V(0.46, 0.82, 0.34), p).normalize();
        const g = sh.clone().addScaledVector(dir, 0.575);
        return {
          root: t.root, spine: { f: lerp(2, -4, p) }, neck: { look: lerp(6, 0, p) },
          arms: { L: { g, a: mix(V(-1, 0, 0), V(-0.62, 0.45, -0.64), p).normalize(), pole: V(0.75, -0.55, -0.45), rad: 0.0155, gird: { pro: lerp(12, -12, p), up: 12 * p, el: 6 * p } } },
          legs: { L: { p: V(0.14, 0.008, zFoot), r: [lerp(-18, -4, p), 4, 0], pole: V(0.06, 0.1, 1) } },
        };
      },
      sync: (rig) => {
        const g = grips(rig, 0.0155);
        H.forEach(({ o, c }, i) => {
          const anc = V(i ? -0.22 : 0.22, yTop, zTop);
          k.span(c, anc, holdHandle(o, g[i].g, g[i].a, anc, e));
        });
      },
      load: (rig) => ({ at: midGrip(rig), dir: V(0, 0.72, 0.69).normalize(), ground: true, stab: true }),
    };
  }

  // ---- 3S5. Suspension Ab Fallout ('suspFallout', straight-body pendulum fallout gliding overhead on straps) ----
  if (kind === 'suspFallout') {
    const zTop = 0.56, yTop = 2.24, R_STRAP = 1.18;
    rack(k, { z: zTop, h: yTop + 0.04, x: 0.65, depth: 0.55 });
    const H = [0, 1].map(() => ({ o: k.dhandle(), c: k.cable(0.0065) })), e = V();
    const toe = onToes(0.14, 0.006, -0.66), L = PEL - ANK;
    const plank = (a) => new Torso(V(0, toe.ankle.y + L * Math.sin(a * D), toe.ankle.z + L * Math.cos(a * D)), 90 - a);
    const handAt = (p) => {
      const ang = lerp(-18, 12, p) * D;
      return V(0.22, yTop - R_STRAP * Math.cos(ang), zTop + R_STRAP * Math.sin(ang));
    };
    const tiltAt = (p) => {
      const h = handAt(p);
      return solve1((a) => plank(a).at(0.17, PEL + SHO, 0).distanceTo(h) - 0.555, 16, 72);
    };
    return {
      stretch: 0, stab: true, joint: 'spine',
      pose: (p) => {
        const t = plank(tiltAt(p));
        const g = handAt(p);
        return {
          root: t.root, spine: { f: -1 }, neck: { f: -8 },
          arms: { L: { g, a: V(-1, 0, 0), pole: V(0.45, -0.6, -0.65), rad: 0.0155, gird: { pro: lerp(10, 4, p), up: 14 * p, el: 8 * p } } },
          legs: { L: toe.leg },
        };
      },
      sync: (rig) => {
        const g = grips(rig, 0.0155);
        H.forEach(({ o, c }, i) => {
          const anc = V(i ? -0.22 : 0.22, yTop, zTop);
          k.span(c, anc, holdHandle(o, g[i].g, g[i].a, anc, e));
        });
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, brace: true, stab: true }),
    };
  }

  // ---- 3S6. Stability Ball Hamstring Curl ('ballHamCurl', supine hip bridge curling Swiss ball smoothly in) ----
  if (kind === 'ballHamCurl') {
    mat(k, -0.10, 1.95);
    const R_BALL = 0.275;
    const ball = k.part();
    k.add(sphere(R_BALL, 28), 'pad', { to: ball });
    k.add(cyl(R_BALL + 0.001, 0.016, 28), 'mark', { to: ball });
    const br = bridge(k, (p) => ({ a: lerp(-103, -114, p), f: lerp(2, 4, p), z: -0.44 }), 0.012);
    const zs = trunk(k, br(0)).at('thorax', 0, PEL + SHO, 0).z;
    const zStart = 0.78, zEnd = 0.44;
    return {
      stretch: 0, stab: true, joint: 'knee',
      pose: (p) => {
        const b = br(p);
        const fZ = lerp(zStart, zEnd, p);
        const fY = R_BALL * 2 + 0.012;
        return {
          ...b,
          arms: { L: { g: V(0.28, 0.008, zs + 0.50), flat: [Z, DOWN], rad: 0, pole: V(1, 0.35, -0.2), spread: 4 } },
          legs: { L: { p: V(0.11, fY, fZ), r: [lerp(18, -8, p), 0, 0], pole: V(0.04, 1, 0.3) } },
        };
      },
      sync: (rig, p) => {
        const z = lerp(zStart, zEnd, p) + 0.04;
        ball.position.set(0, R_BALL, z);
        ball.rotation.set(-(z - zStart) / R_BALL, 0, 0);
      },
      load: (rig) => ({ at: rig.joint('ankle', 0), dir: V(0, -0.45, 0.89).normalize(), both: true, stab: true }),
    };
  }

  // ---- 3S7. Tall-Kneeling Kettlebell Halo ('kbHalo', continuous 360° smooth orbit around head, rigid trunk) ----
  if (kind === 'kbHalo') {
    mat(k, 0.0, 1.35);
    const kb = k.kettlebell();
    const ky = 0.068, kz = 0.04, w = 0.14;
    const hip = V(0, ky + T1 * 0.99, kz - 0.02);
    const t = new Torso(hip, 2);
    const shL = t.at(0.17, PEL + SHO, 0), shR = t.at(-0.17, PEL + SHO, 0);
    const kneeFoot = (sx) => jumpFoot(V(sx * w, 0.016, kz - T2 - 0.03), 72, 0, 1, V(sx * 0.06, -0.2, 1));
    const headC = V(0, 1.18, 0.01);
    const R_HALO = 0.215;
    return {
      stretch: 0, stab: true, oneWay: true, continuous: true, dur: 4.5, gap: 0,
      pose: (p) => {
        const th = p * Math.PI * 2;
        const cx = R_HALO * Math.sin(th);
        const cz = headC.z + R_HALO * Math.cos(th);
        const cy = headC.y - 0.065 * Math.cos(th) + 0.09 * Math.sin(th) ** 2;
        const c = V(cx, cy, cz);
        const tx = Math.cos(th), tz = -Math.sin(th);
        const hW = 0.068;
        const gL = V(c.x + tx * hW, c.y, c.z + tz * hW);
        const gR = V(c.x - tx * hW, c.y, c.z - tz * hW);
        // Keep grip axis perpendicular to both arm line and elbow pole plane -> minimal wrist bend all 360°
        const mkArm = (sh, g, sx) => {
          const back = (1 - Math.cos(th)) * 0.5;
          const pole = V(sx * 0.85, lerp(-0.65, 0.25, back), lerp(0.15, -0.25, back)).normalize();
          const d = g.clone().sub(sh).normalize();
          const a = V().crossVectors(d, pole);
          if (a.y < 0) a.negate();
          if (a.lengthSq() < 0.05) a.set(0, 1, 0);
          return { g, a: a.normalize(), pole, rad: 0.0165, gird: { el: 5 * back } };
        };
        return {
          root: t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: mkArm(shL, gL, 1), R: mkArm(shR, gR, -1) },
          legs: { L: kneeFoot(1), R: kneeFoot(-1) },
        };
      },
      sync: (rig) => {
        const c = midGrip(rig, V());
        const g = grips(rig, 0.0165);
        const tan = g[0].g.clone().sub(g[1].g).normalize();
        place(kb, c.clone().add(V(0, -0.02, 0)), tan, DOWN);
      },
      load: (rig) => ({ at: midGrip(rig, V()), dir: DOWN, stab: true }),
    };
  }

  // ---- 3S8. Single-Leg Contralateral Cable Row ('slCableRow', Right stance foot, Left arm rowing, level pelvis) ----
  if (kind === 'slCableRow') {
    const tw = k.tower({ p: [0.16, 0, 1.32], rot: 180, h: 0.96 }), h = k.dhandle(), e = V(); let rest = null;
    const stH = hipOverFoot(14, 24, V(-0.08, 0, 0.107), 0, 8);
    stH.x = -0.05;
    const t = new Torso(stH, 16);
    const A = V(0.16, 1.02, 0.56), B = V(0.24, 0.98, 0.08);
    return {
      stretch: 0, stab: true, side: 0,
      pose: (p) => ({
        root: t.root, spine: { f: -3 }, neck: { look: 0 },
        arms: {
          L: { g: mix(A, B, p), a: V(0, 1, 0), pole: V(0.32, -0.45, -1), rad: 0.0155, gird: { pro: lerp(12, -14, p) } },
          R: { u: V(-0.34, -0.82, 0.44).normalize(), f: V(-0.22, -0.42, 0.88).normalize(), pole: V(-0.4, -0.4, -1), pron: 90, curl: 0.25 },
        },
        legs: {
          L: { u: V(0.04, -0.86, -0.50).normalize(), f: V(0.02, -0.94, -0.34).normalize(), pole: V(0.06, 0.2, 1), ank: 12 },
          R: jumpFoot(V(-0.08, 0, 0.107), 0, -2, 1, V(-0.08, 0.1, 1)),
        },
      }),
      sync: (rig) => { const g = grips(rig, 0.0155)[0]; holdHandle(h, g.g, g.a, tw.P, e); tw.set(e, rest ?? (rest = tw.P.distanceTo(e))); },
      load: (rig) => { const g = grips(rig, 0.0155)[0].g.clone(); return { at: g, dir: tw.P.clone().sub(g).normalize(), stab: true }; },
    };
  }

  // ---- 3S9. Runner Step-Edge Hip Hike ('hipHike', Left leg standing on 16cm step edge, pelvis drop -> glute-med hike) ----
  if (kind === 'hipHike') {
    const H_STEP = 0.16;
    k.add(rbox(0.42, H_STEP, 0.38, 0.014, 3), 'wood', { p: [0.22, H_STEP / 2, 0.04] });
    k.add(rbox(0.40, 0.010, 0.36, 0.004, 1), 'rubber', { p: [0.22, H_STEP - 0.004, 0.04] });
    const lFoot = V(0.11, H_STEP + 0.002, 0.107);
    const hipBase = hipOverFoot(4, 6, lFoot, 0, 4);
    return {
      stretch: 0, stab: true, side: 0, joint: 'hip',
      pose: (p) => {
        const roll = lerp(11, -9, p); // +roll drops free Right hip (-X), -roll hikes Right hip above level!
        const hip = V(lerp(0.06, 0.09, p), hipBase.y + lerp(-0.014, -0.018, p), hipBase.z);
        const t = new Torso(hip, 2, roll, 0);
        return {
          root: t.root, spine: { f: -2, l: -roll * 0.75 }, neck: { look: 0, l: -roll * 0.2 },
          arms: { L: 'hip', R: 'hip' },
          legs: {
            L: jumpFoot(lFoot, 0, 2, 1, V(0.06, 0.1, 1)),
            R: { u: V(-0.03, -0.999, 0.02).normalize(), f: V(-0.02, -0.999, 0.02).normalize(), pole: V(-0.06, 0.1, 1), ank: -6 },
          },
        };
      },
      load: (rig) => ({ at: rig.joint('hip', 1), dir: DOWN, stab: true }),
    };
  }

  // ---- 3S10. Banded Runner High-Knee March ('runnerMarch', Right stance leg, mini-band around forefeet, Left knee to 90°) ----
  if (kind === 'runnerMarch') {
    const bandL = new Flex(k, 0.006, 'rope', 20, 8), bandR = new Flex(k, 0.006, 'rope', 20, 8);
    const h = hipOverFoot(6, 10, V(-0.10, 0, 0.107), 0, 6);
    h.x = -0.06;
    const t = new Torso(h, 4);
    return {
      stretch: 0, stab: true, side: 0, joint: 'hip',
      pose: (p) => {
        const lPos = V(0.11, lerp(0.05, 0.44, p), lerp(0.10, 0.24, p));
        const sw = lerp(-0.22, 0.48, p);
        return {
          root: t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: compactHopArm(-sw, 1), R: compactHopArm(sw, -1) },
          legs: {
            L: jumpFoot(lPos, lerp(-4, -14, p), 2, 0, V(0.06, 0.2, 1)),
            R: jumpFoot(V(-0.10, 0, 0.107), 0, -2, 1, V(-0.06, 0.1, 1)),
          },
        };
      },
      sync: (rig) => {
        const aL = rig.joint('toes', 0), aR = rig.joint('toes', 1);
        const mid = aL.clone().lerp(aR, 0.5);
        bandL.set([aL.clone().add(V(0.04, 0, 0)), mid.clone().add(V(0, 0, 0.03)), aR.clone().add(V(-0.04, 0, 0))]);
        bandR.set([aL.clone().add(V(0.04, 0, 0)), mid.clone().add(V(0, 0, -0.03)), aR.clone().add(V(-0.04, 0, 0))]);
      },
      load: (rig) => ({ at: rig.joint('toes', 0), dir: DOWN, stab: true }),
    };
  }

  // ---- 3S11. Supine Streamline Flutter Plank ('streamlineKick', hollow body overhead streamline + continuous flutter kicks) ----
  if (kind === 'streamlineKick') {
    mat(k, 0.05, 2.15);
    const t = new Torso(V(0, BACK + 0.012, 0.05), -90);
    return {
      stretch: 0, stab: true, oneWay: true, continuous: true, dur: 2.2, gap: 0, joint: 'spine',
      pose: (p) => {
        const th = p * Math.PI * 2;
        const kL = Math.sin(th), kR = -kL;
        const leg = (sx, q) => ({
          u: V(sx * 0.03, 0.28 + 0.14 * q, 0.95).normalize(),
          f: V(sx * 0.02, 0.24 + 0.14 * q, 0.96).normalize(),
          pole: V(sx * 0.04, 1, 0), ank: 38,
        });
        const arm = (sx) => ({
          u: V(-sx * 0.10, 0.22, -0.97).normalize(),
          f: V(-sx * 0.14, 0.22, -0.96).normalize(),
          pole: V(sx * 0.6, 0.6, 0), pron: 0, curl: 0.06, gird: { up: 12, el: 8 },
        });
        return {
          root: t.root, spine: { f: 14 }, neck: { f: 8 },
          arms: { L: arm(1), R: arm(-1) },
          legs: { L: leg(1, kL), R: leg(-1, kR) },
        };
      },
      load: (rig) => ({ at: rig.joint('ankle', 0), dir: DOWN, stab: true }),
      sideOf: (p) => [0.75 + 0.25 * Math.sin(p * Math.PI * 2), 0.75 - 0.25 * Math.sin(p * Math.PI * 2)],
    };
  }

  // ---- 3S12. Prone Stability-Ball Swim Stroke ('ballSwimPull', chest on Swiss ball, continuous alternating freestyle pull) ----
  if (kind === 'ballSwimPull') {
    mat(k, -0.68, 1.15);
    const R_BALL = 0.275, zBall = 0.12;
    const ball = k.part();
    k.add(sphere(R_BALL, 28), 'pad', { to: ball });
    k.add(cyl(R_BALL + 0.001, 0.016, 28), 'mark', { to: ball });
    ball.position.set(0, R_BALL, zBall);
    const toe = onToes(0.18, 0.006, -1.04), L = PEL - ANK;
    const sg = Math.asin(clamp((R_BALL * 2 + 0.06 - toe.ankle.y) / (L + SHO * 0.5), -0.95, 0.95)) / D;
    const t = new Torso(V(0, toe.ankle.y + L * Math.sin(sg * D), toe.ankle.z + L * Math.cos(sg * D)), 90 - sg);
    const shL = t.at(0.17, PEL + SHO, 0), shR = t.at(-0.17, PEL + SHO, 0);
    const strokeArm = (sh, sx, q) => {
      const ph = q * Math.PI * 2;
      const reach = Math.cos(ph), lift = Math.sin(ph);
      const u = V(sx * (0.28 + 0.36 * Math.max(0, -lift)), 0.16 + 0.28 * lift, 0.86 * reach + 0.12).normalize();
      const f = V(sx * (0.14 + 0.18 * Math.max(0, -lift)), 0.10 + 0.18 * lift - 0.26 * Math.max(0, lift), 0.92 * reach + 0.18).normalize();
      return { u, f, pole: V(sx * 0.85, 0.55, -0.30), pron: 110, curl: 0.08 };
    };
    return {
      stretch: 0, stab: true, oneWay: true, continuous: true, dur: 4.2, gap: 0,
      pose: (p) => ({
        root: t.root, spine: { f: -5 }, neck: { f: -14 },
        arms: { L: strokeArm(shL, 1, p), R: strokeArm(shR, -1, (p + 0.5) % 1) },
        legs: { L: { ...toe.leg }, R: { ...toe.leg, p: toe.leg.p.clone().setX(-0.18) } },
      }),
      load: (rig) => ({ at: grips(rig, 0.015)[0].g.clone(), dir: DOWN, stab: true }),
      sideOf: (p) => [0.65 + 0.35 * (0.5 + 0.5 * Math.sin(p * Math.PI * 2)), 0.65 + 0.35 * (0.5 - 0.5 * Math.sin(p * Math.PI * 2))],
    };
  }

  // ---- 3S13. Stability-Ball Plank Saw ('ballSaw', forearms on Swiss ball gliding smoothly forward/back in rigid plank) ----
  if (kind === 'ballSaw') {
    mat(k, -0.58, 1.05);
    const R_BALL = 0.275;
    const ball = k.part();
    k.add(sphere(R_BALL, 28), 'pad', { to: ball });
    k.add(cyl(R_BALL + 0.001, 0.016, 28), 'mark', { to: ball });
    const toe = onToes(0.18, 0.006, -0.94), L = PEL - ANK;
    const sg = Math.asin((0.80 - toe.ankle.y) / (L + SHO)) / D;
    const t0 = new Torso(V(0, toe.ankle.y + L * Math.sin(sg * D), toe.ankle.z + L * Math.cos(sg * D)), 90 - sg);
    const sh0 = t0.at(0, PEL + SHO, 0);
    return {
      stretch: 0, stab: true, joint: 'spine',
      pose: (p) => {
        const dz = lerp(-0.04, 0.12, p);
        const a = lerp(sg, sg - 3.5, p);
        const t = new Torso(V(0, toe.ankle.y + L * Math.sin(a * D), toe.ankle.z + L * Math.cos(a * D)), 90 - a);
        const arm = (sx) => ({
          g: V(sx * 0.14, R_BALL * 2 + 0.02, sh0.z + 0.14 + dz),
          flat: [V(-sx * 0.15, 0, 1).normalize(), DOWN],
          rad: 0, curl: 0.35, pole: V(sx * 0.35, -0.95, -0.65),
          gird: { pro: lerp(8, 14, p), up: 6 * p },
        });
        return {
          root: t.root, spine: { f: 2 }, neck: { f: -14 },
          arms: { L: arm(1), R: arm(-1) },
          legs: { L: { ...toe.leg }, R: { ...toe.leg, p: toe.leg.p.clone().setX(-0.18) } },
        };
      },
      sync: (rig, p) => {
        const dz = lerp(-0.04, 0.12, p);
        ball.position.set(0, R_BALL, sh0.z + 0.04 + dz);
        ball.rotation.set(dz / R_BALL, 0, 0);
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, brace: true, stab: true }),
    };
  }

  // ---- 3S14. Single-Arm KB Front-Rack March ('rackMarch', offset Left KB front-rack + slow alternating high-knee march) ----
  if (kind === 'rackMarch') {
    const kb = k.kettlebell();
    const s = stand({ w: 0.13, knee: 4 });
    return {
      stretch: 0, stab: true, oneWay: true, continuous: true, side: 0, dur: 4.2, gap: 0, joint: 'spine',
      pose: (p) => {
        const lUp = pulse(0.06, 0.22, 0.30, 0.46, p);
        const rUp = pulse(0.54, 0.70, 0.78, 0.94, p);
        const base = { root: { p: s.t.p.clone().add(V((rUp - lUp) * 0.032, 0, 0)), r: [2, 0, 0] }, spine: { f: -2 }, neck: { look: 0 } };
        const T = trunk(k, base);
        const rackL = T.at('thorax', 0.15, 1.40, 0.185);
        const leg = (sx, up) => jumpFoot(V(sx * 0.13, lerp(0, 0.44, up), lerp(0.107, 0.26, up)), lerp(0, -10, up), sx * 2, 1 - smooth(0.02, 0.12, up), V(sx * 0.06, 0.2, 1));
        return {
          ...base,
          arms: {
            L: { g: rackL, a: T.dir('thorax', -0.44, 0.22, -0.87).normalize(), pole: T.dir('thorax', 0.26, -1, 0.58), rad: 0.0165, gird: { pro: 6 } },
            R: 'hip',
          },
          legs: { L: leg(1, lUp), R: leg(-1, rUp) },
        };
      },
      sync: (rig) => { const g = grips(rig, 0.0165)[0]; place(kb, g.g, g.a, g.n.clone().multiplyScalar(0.68).addScaledVector(Y, 0.73).normalize()); },
      load: (rig) => ({ at: grips(rig, 0.0165)[0].g.clone(), dir: DOWN, stab: true }),
    };
  }

  // ---- 3S15. Banded Serratus Wall Walk ('bandWallWalk', +Z wall, mini-band around wrists, forearms gliding up/down) ----
  if (kind === 'bandWallWalk') {
    const wallZ = 0.56;
    k.add(rbox(1.20, 2.08, 0.06, 0.01, 2), 'dark', { p: [0, 1.04, wallZ + 0.03] });
    const band = new Flex(k, 0.006, 'rope', 20, 8);
    const s = stand({ w: 0.16, knee: 10, pitch: 8 });
    return {
      stretch: 0, stab: true,
      pose: (p) => {
        const yH = lerp(1.34, 1.66, p);
        const zH = wallZ - 0.01;
        return {
          root: s.t.root, spine: { f: 1 }, neck: { look: 0 },
          arms: { L: { g: V(0.21, yH, zH), flat: [Y, Z], rad: 0, spread: 4, pole: V(0.32, -0.85, -0.45), gird: { pro: 16, up: lerp(4, 16, p), el: lerp(2, 8, p) } } },
          legs: s.legs,
        };
      },
      sync: (rig) => {
        const wL = rig.joint('wrist', 0), wR = rig.joint('wrist', 1);
        const m = wL.clone().lerp(wR, 0.5);
        band.set([wL.clone(), m.clone().add(V(0, 0, -0.025)), wR.clone()]);
      },
      load: (rig) => ({ at: rig.joint('wrist', 0), dir: V(-1, 0, 0), both: true, stab: true }),
    };
  }

  // ---- 3S16. Quadruped Deep Neck Flexor Nod ('quadNeckNod', all-fours neutral spine, slow clinical chin-tuck nod) ----
  if (kind === 'quadNeckNod') {
    mat(k, 0.0, 1.85);
    const ky = 0.068, kz = -0.34, w = 0.14;
    const hip = V(0, ky + T1 * 0.99, kz - 0.02);
    const t = new Torso(hip, 86);
    const sh = t.at(0.17, PEL + SHO, 0);
    const kneeFoot = (sx) => jumpFoot(V(sx * w, 0.016, kz - T2 - 0.02), 74, 0, 1, V(sx * 0.04, -0.2, 1));
    return {
      stretch: 0, stab: true, joint: 'neck',
      pose: (p) => ({
        root: t.root, spine: { f: -1 }, neck: { f: lerp(-12, 16, p) },
        arms: { L: { g: V(0.18, 0.008, sh.z + 0.02), flat: [Z, DOWN], rad: 0, spread: 5, pole: V(0.55, 0.2, -0.8), gird: { pro: 6 } } },
        legs: { L: kneeFoot(1), R: kneeFoot(-1) },
      }),
      load: (rig) => ({ at: rig.joint('head'), dir: DOWN, stab: true }),
    };
  }

  // ---- 3T. Deep Cervical Flexor Control (chin tuck, subtle clinical nod + flat hands on mat) ----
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

// =============================================================================
// 5. DEDICATED STATIC ISOMETRIC MODALITIES (isoModal — ROCK-SOLID + BREATHING)
// =============================================================================

export function isoModal(k, { kind = 'wallCalf' } = {}) {
  const breath = (p) => Math.sin(p * Math.PI * 2) * 0.45;

  // ---- 5A. Overcoming Achilles Wall Push ('wallCalf', rear-3/4 unobstructed facing +Z wall) ----
  if (kind === 'wallCalf') {
    const wallZ = 0.58;
    k.add(rbox(1.20, 2.08, 0.06, 0.01, 2), 'dark', { p: [0, 1.04, wallZ + 0.03] });
    const t = new Torso(V(0, 0.855, -0.04), 24);
    return {
      stretch: 0, still: true, iso: true, continuous: true, side: 0, joint: 'ankle',
      pose: (p) => ({
        root: t.root, spine: { f: -2 + breath(p) }, neck: { f: -10 },
        arms: { L: { g: V(0.24, 1.36, wallZ), flat: [Y, Z], rad: 0, spread: 5, pole: V(0.7, -0.55, -0.4), gird: { pro: 6 } } },
        legs: {
          L: jumpFoot(V(0.14, 0, -0.40), 28, 2, 1, V(0.08, 0.1, 1)),
          R: jumpFoot(V(-0.14, 0, 0.18), 0, -2, 1, V(-0.08, 0.2, 1)),
        },
      }),
      load: (rig) => ({ at: rig.joint('ankle', 0), dir: V(0, 0.65, -0.76).normalize() }),
    };
  }

  // ---- 5B. Single-Leg Bent-Knee Soleus Hold ('slBentCalf', bent knee on calf step + balance rail + DB) ----
  if (kind === 'slBentCalf') {
    const yb = 0.115, zb = 0.08;
    k.add(rbox(0.56, yb, 0.26, 0.014, 3), 'dark', { p: [0, yb / 2, zb + 0.10] });
    k.add(rbox(0.54, 0.008, 0.22, 0.003, 1), 'rubber', { p: [0, yb + 0.001, zb + 0.10] });
    k.tube([[0.0, 0.02, 0.50], [0.0, 1.18, 0.50], [-0.34, 1.18, 0.50]], { r: 0.02, bend: 0.05 });
    k.add(cyl(0.16, 0.022, 32), 'dark', { p: [0, 0.011, 0.50] });
    const bell = k.dumbbell(0.075, 0.09);
    const h = hipOverFoot(20, 32, V(0.11, yb + 0.006, zb), 18, 10);
    h.x = 0.05;
    const t = new Torso(h, 8);
    return {
      stretch: 0, still: true, iso: true, continuous: true, side: 0, joint: 'ankle',
      pose: (p) => ({
        root: t.root, spine: { f: -2 + breath(p) }, neck: { look: 0 },
        arms: {
          L: { u: V(0.20, -1, 0).normalize(), f: V(0.10, -1, 0.12).normalize(), pole: V(0, 0, -1), a: Z, rad: 0.0155 },
          R: { g: V(-0.20, 1.18, 0.50), a: V(1, 0, 0), pole: V(-0.4, -1, -0.2), rad: 0.02 },
        },
        legs: {
          L: jumpFoot(V(0.11, yb + 0.006, zb), 18, 2, 1, V(0.08, 0.2, 1)),
          R: { u: V(-0.03, -0.95, 0.16).normalize(), f: V(0, -0.35, -0.94).normalize(), pole: Z, ank: 28 },
        },
      }),
      sync: (rig) => { const g = grips(rig, 0.0155)[0]; place(bell, g.g, g.a, Y); },
      load: (rig) => ({ at: rig.joint('knee', 0), dir: DOWN }),
    };
  }

  // ---- 5C. Overcoming Mid-Range Pin Bench Press ('pinBench', barbell driven into rack safety pins at 90 deg elbows) ----
  if (kind === 'pinBench') {
    const H = 0.43;
    const t = new Torso(V(0, H + BACK, 0.32), -90);
    bench(k, t, { flat: true, high: 1.86 });
    const sh = t.at(0.17, PEL + SHO, 0);
    const yPin = sh.y + 0.36;
    const zBar = sh.z + 0.10;
    rack(k, { z: zBar - 0.18, x: 0.6, h: 2.0, hook: yPin + 0.28, safe: yPin, depth: 0.65, bar: false });
    const bar = k.barbell({ plates: [0.20] });
    return {
      stretch: 0, still: true, iso: true, continuous: true,
      pose: (p) => ({
        root: t.root, spine: { f: -7 + breath(p), w: [3.5, 0, 0, -3.5] }, neck: { f: 13 },
        arms: { L: { g: V(0.39, yPin - 0.030, zBar), a: V(-1, 0, 0), pole: V(0.62, -1, 0.3).addScaledVector(t.t, -0.3), ext: 8, gird: { pro: -7, tilt: 4 } } },
        legs: { L: { p: V(0.25, 0, t.p.z + 0.42), r: [0, 6, 0], pole: V(0.35, 0.4, 1) } },
      }),
      sync: (rig) => holdBar(bar, rig),
      load: handLoad,
    };
  }

  // ---- 5D. Overcoming Overhead Pin Press ('pinOhp', standing inside rack pressing barbell into overhead safety pins) ----
  if (kind === 'pinOhp') {
    const s = stand({ w: 0.16, knee: 8 });
    const yPin = 1.79, zBar = 0.08;
    rack(k, { z: zBar - 0.22, x: 0.6, h: 2.28, hook: 1.38, safe: yPin, depth: 0.62, bar: false });
    const bar = k.barbell({ plates: [0.18] });
    return {
      stretch: 0, still: true, iso: true, continuous: true,
      pose: (p) => ({
        root: new Torso(s.t.p, -3).root, spine: { f: -3 + breath(p) }, neck: { look: 4 },
        arms: { L: { g: V(0.29, yPin - 0.030, zBar), a: V(-1, 0, 0), pole: V(0.55, -1, 0.42), ext: 10, gird: { el: 5 } } },
        legs: s.legs,
      }),
      sync: (rig) => holdBar(bar, rig),
      load: handLoad,
    };
  }

  // ---- 5E. Overcoming Wall Lateral-Delt Push ('wallLatPush', wall at -X, Right arm pressing outward, 100% unobstructed at view(22, 9)) ----
  if (kind === 'wallLatPush') {
    const wallX = -0.44;
    k.add(rbox(0.06, 2.08, 1.15, 0.01, 2), 'dark', { p: [wallX - 0.03, 1.04, 0.02] });
    const s = stand({ w: 0.16, knee: 8 });
    return {
      stretch: 0, still: true, iso: true, continuous: true, side: 1,
      pose: (p) => ({
        root: s.t.root, spine: { f: -2 + breath(p) }, neck: { look: 0 },
        // Right elbow bent ~90 deg at ~25 deg abduction pressing lateral wrist/forearm firmly outward (-X) into the wall!
        arms: {
          L: 'hip',
          R: { g: V(wallX + 0.015, 1.16, 0.26), flat: [Z, V(1, 0, 0)], rad: 0, curl: 0.85, pole: V(-0.78, -0.75, -0.35), gird: { el: 2 } },
        },
        legs: s.legs,
      }),
      load: (rig) => ({ at: rig.joint('wrist', 1), dir: V(1, 0, 0) }),
    };
  }

  // ---- 5E2. Overcoming Pin Back Squat 110° ('pinSquat', barbell driven up into rack safety pins at 110° knee angle) ----
  if (kind === 'pinSquat') {
    const h = hipOverFoot(20, 50, V(0.19, 0, 0.107), 0, 16);
    const t = new Torso(h, 24);
    const base = { root: t.root, spine: { f: -5 }, neck: { look: 2 } };
    const B = trunk(k, base).at('thorax', 0, 1.496, -0.106);
    const yPin = B.y + 0.028;
    rack(k, { z: B.z - 0.16, x: 0.62, h: 2.12, hook: 1.54, safe: yPin, depth: 0.68, bar: false });
    const bar = k.barbell({ plates: [0.225, 0.225] });
    return {
      stretch: 0, still: true, iso: true, continuous: true, joint: 'knee',
      pose: (p) => ({
        root: t.root, spine: { f: -5 + breath(p) }, neck: { look: 2 },
        arms: { L: { g: V(0.38, B.y - 0.002, B.z), a: V(-1, 0, 0), pole: t.dir(0.1, -1, -0.35), ext: 16, gird: { pro: -12 } } },
        legs: { L: { p: V(0.19, 0, 0.107), r: [0, 6, 0] } },
      }),
      sync: (rig) => holdBar(bar, rig),
      load: handLoad,
    };
  }

  // ---- 5E3. Overcoming Pin Barbell Row ('pinRow', 45° hip hinge pulling bar upward into rack safety pins) ----
  if (kind === 'pinRow') {
    const h = hipOverFoot(14, 38, V(0.16, 0, 0.107), 0, 10);
    const t = new Torso(h, 46);
    const yBar = 0.80, zBar = 0.22;
    const yPin = yBar + 0.028;
    rack(k, { z: zBar - 0.24, x: 0.62, h: 2.02, hook: 1.48, safe: yPin, depth: 0.68, bar: false });
    const bar = k.barbell({ plates: [0.20] });
    return {
      stretch: 0, still: true, iso: true, continuous: true,
      pose: (p) => ({
        root: t.root, spine: { f: -5 + breath(p) }, neck: { f: -10 },
        arms: { L: { g: V(0.32, yBar, zBar), a: V(-1, 0, 0), pole: V(0.55, 0.65, -0.75), rad: 0.015, gird: { pro: -14 } } },
        legs: { L: { p: V(0.16, 0, 0.107), r: [0, 4, 0] } },
      }),
      sync: (rig) => holdBar(bar, rig),
      load: handLoad,
    };
  }

  // ---- 5E4. Overcoming 90° Pin Biceps Curl ('pinCurl', supinated barbell driven up into pins at exact 90° elbows) ----
  if (kind === 'pinCurl') {
    const s = stand({ w: 0.16, knee: 8 });
    const sh = s.t.at(0.17, PEL + SHO, 0);
    const yBar = sh.y - 0.285, zBar = sh.z + 0.295;
    const yPin = yBar + 0.028;
    rack(k, { z: zBar - 0.26, x: 0.60, h: 2.02, hook: 1.56, safe: yPin, depth: 0.66, bar: false });
    const bar = k.barbell({ plates: [0.16] });
    return {
      stretch: 0, still: true, iso: true, continuous: true, joint: 'elbow',
      pose: (p) => ({
        root: s.t.root, spine: { f: -2 + breath(p) }, neck: { look: 0 },
        arms: { L: { g: V(0.24, yBar, zBar), a: X, pole: V(0.18, -0.35, -1), rad: 0.015 } },
        legs: s.legs,
      }),
      sync: (rig) => holdBar(bar, rig),
      load: handLoad,
    };
  }

  // ---- 5E5. Prone Incline Rear-Delt T-Hold ('proneT', chest-supported wide 90° T-hold w/ light dumbbells) ----
  if (kind === 'proneT') {
    const tArc = REGISTRY.arc?.(k, {
      body: 'prone', th: 36, s: [0.06, -0.95, 0.22], e: [0.98, 0.16, -0.04],
      axis: [[0, 0.14, 0.99]], flex: [6, 8], knob: 0.050, w0: 0.055, gird1: { pro: -14 },
    });
    if (tArc) return wrapStaticIso(tArc, 1.0);
  }

  // ---- 5E6. Overcoming Wall Serratus Push ('wallSerratus', straight arms at 90° into +Z wall, max protraction, rear-3/4 view(124,9)) ----
  if (kind === 'wallSerratus') {
    const wallZ = 0.68;
    k.add(rbox(1.20, 2.08, 0.06, 0.01, 2), 'dark', { p: [0, 1.04, wallZ + 0.03] });
    const s = stand({ w: 0.16, knee: 8, pitch: 8 });
    const sh = s.t.at(0.17, PEL + SHO, 0);
    return {
      stretch: 0, still: true, iso: true, continuous: true,
      pose: (p) => ({
        root: s.t.root, spine: { f: 3 + breath(p) }, neck: { look: 0 },
        arms: { L: { g: V(0.22, sh.y - 0.01, wallZ), flat: [Y, Z], rad: 0, spread: 5, pole: V(0.55, -0.75, -0.35), gird: { pro: 20, up: 8 } } },
        legs: s.legs,
      }),
      load: (rig) => ({ at: midGrip(rig), dir: V(0, 0, -1) }),
    };
  }

  // ---- 5E7. 90° Hook-Lying Heel-Dig Hamstring Iso ('heelDig', neutral flat pelvis on floor, dorsiflexed heels digging back) ----
  if (kind === 'heelDig') {
    mat(k, 0.14, 2.0);
    const t = new Torso(V(0, BACK + 0.012, 0.16), -90);
    return {
      stretch: 0, still: true, iso: true, continuous: true, joint: 'knee',
      pose: (p) => ({
        root: t.root, spine: { f: 1 + breath(p) }, neck: { f: 4 },
        arms: { L: { g: V(0.26, 0.008, 0.14), flat: [Z, DOWN], rad: 0, pole: V(1, 0.25, -0.2), spread: 4 } },
        legs: { L: { p: V(0.14, 0.014, 0.89), r: [-22, -2, 0], pole: V(0.04, 1, 0.3) } },
      }),
      load: (rig) => ({ at: rig.joint('ankle', 0), dir: V(0, 0.35, 0.94).normalize(), both: true }),
    };
  }

  // ---- 5E8. Single-Leg 90° Wall Sit ('slWallSit', -Z wall, Left knee locked 90°, Right leg extended hovering forward) ----
  if (kind === 'slWallSit') {
    const wallZ = -0.34;
    k.add(rbox(1.20, 2.08, 0.06, 0.01, 2), 'dark', { p: [0, 1.04, wallZ - 0.03] });
    const fL = V(0.13, 0, 0.33);
    const h = hipOverFoot(2, 88, fL, 0, 4);
    h.x = 0.03; h.z = wallZ + 0.14;
    const t = new Torso(h, 0);
    return {
      stretch: 0, still: true, iso: true, continuous: true, side: 0, joint: 'knee',
      pose: (p) => ({
        root: t.root, spine: { f: -1 + breath(p) }, neck: { look: 0 },
        arms: { L: { u: V(0.18, -0.96, 0.12).normalize(), f: V(0.08, -0.88, 0.44).normalize(), pole: V(0.3, 0, -1), pron: 45, curl: 0.15 } },
        legs: {
          L: jumpFoot(fL, 0, 2, 1, V(0.06, 0.1, 1)),
          R: { u: V(-0.04, 0.04, 0.998).normalize(), f: V(-0.02, -0.06, 0.998).normalize(), pole: V(-0.04, 1, 0), ank: -10 },
        },
      }),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 5E9. Overcoming Hip-Flexor Strap Pull ('hipFlexIso', standing tall, floor-anchored Flex loop over 90° Left knee) ----
  if (kind === 'hipFlexIso') {
    const xPost = -0.44, zPost = 0.18;
    k.tube([[xPost, 0.02, zPost], [xPost, 1.24, zPost]], { r: 0.02, bend: 0 });
    k.add(cyl(0.16, 0.022, 28), 'dark', { p: [xPost, 0.011, zPost] });
    k.add(rbox(0.28, 0.024, 0.28, 0.008, 2), 'dark', { p: [0.12, 0.012, 0.36] });
    const bandL = new Flex(k, 0.008, 'rope', 24, 8), bandR = new Flex(k, 0.008, 'rope', 24, 8);
    const h = hipOverFoot(4, 6, V(-0.12, 0, 0.107), 0, 6);
    h.x = -0.05;
    const t = new Torso(h, 2);
    return {
      stretch: 0, still: true, iso: true, continuous: true, side: 0, joint: 'hip',
      pose: (p) => ({
        root: t.root, spine: { f: -2 + breath(p) }, neck: { look: 0 },
        arms: {
          L: 'hip',
          R: { g: V(xPost, 1.16, zPost), a: Y, pole: V(-0.5, -0.8, -0.4), rad: 0.02 },
        },
        legs: {
          L: { u: V(0.03, 0.04, 0.998).normalize(), f: V(0.02, -0.99, 0.08).normalize(), pole: V(0.04, 0.3, 1), ank: -12 },
          R: jumpFoot(V(-0.12, 0, 0.107), 0, -2, 1, V(-0.06, 0.1, 1)),
        },
      }),
      sync: (rig) => {
        const kn = rig.joint('knee', 0), hp = rig.joint('hip', 0);
        const top = hp.clone().lerp(kn, 0.78).add(V(0, 0.072, 0));
        const base = V(top.x, 0.024, top.z);
        bandL.set([base.clone().add(V(0.05, 0, 0)), top.clone().add(V(0.055, -0.02, 0)), top.clone(), top.clone().add(V(-0.055, -0.02, 0)), base.clone().add(V(-0.05, 0, 0))]);
        bandR.set([base.clone().add(V(0.05, 0, 0.015)), top.clone().add(V(0.055, -0.02, 0.015)), top.clone().add(V(0, 0, 0.015)), top.clone().add(V(-0.055, -0.02, 0.015)), base.clone().add(V(-0.05, 0, 0.015))]);
      },
      load: (rig) => ({ at: rig.joint('knee', 0), dir: DOWN }),
    };
  }

  // ---- 5E10. Prone Swimmer Streamline Arch Hold ('streamlineHold', prone tight overhead streamline, chest & thighs lifted) ----
  if (kind === 'streamlineHold') {
    mat(k, 0.0, 2.15);
    const t = new Torso(V(0, BACK + 0.018, 0.0), 84);
    const arm = (sx) => ({
      u: V(-sx * 0.10, 0.28, 0.95).normalize(),
      f: V(-sx * 0.14, 0.28, 0.95).normalize(),
      pole: V(sx * 0.65, -0.45, 0), pron: 150, curl: 0.06, gird: { up: 12, el: 8 },
    });
    return {
      stretch: 0, still: true, iso: true, continuous: true, joint: 'spine',
      pose: (p) => ({
        root: t.root, spine: { f: -14 + breath(p) }, neck: { f: -6 },
        arms: { L: arm(1), R: arm(-1) },
        legs: { L: { u: V(0.04, 0.16, -0.985).normalize(), f: V(0.02, 0.22, -0.975).normalize(), pole: V(0.04, -1, 0), ank: 42 } },
      }),
      load: (rig) => ({ at: rig.joint('thoracic'), dir: DOWN }),
    };
  }

  // ---- 5E11. Straight-Arm Swim-Catch Lat Hold ('catchLatHold', high cable held steady at 45° straight-arm catch angle) ----
  if (kind === 'catchLatHold') {
    const tw = k.tower({ p: [0, 0, 1.24], rot: 180, h: 2.02 }), bar = k.straightbar(0.62), top = V(); let rest = null;
    const s = stand({ w: 0.17, knee: 12, pitch: 22 });
    const sh = s.t.at(0.17, PEL + SHO, 0);
    const ang = -22 * D;
    const g = V(0.24, sh.y + 0.565 * Math.sin(ang), sh.z + 0.565 * Math.cos(ang));
    return {
      stretch: 0, still: true, iso: true, continuous: true,
      pose: (p) => ({
        root: s.t.root, spine: { f: -3 + breath(p) }, neck: { look: 0 },
        arms: { L: { g, a: V(-1, 0, 0), pole: V(0.55, -0.45, -0.70), rad: 0.0155, gird: { pro: -6, el: -4 } } },
        legs: s.legs,
      }),
      sync: (rig) => {
        const c = midGrip(rig, V());
        place(bar, c, X, tw.P.clone().sub(c));
        top.set(0, bar.userData.top, 0).applyQuaternion(bar.quaternion).add(bar.position);
        tw.set(top, rest ?? (rest = tw.P.distanceTo(top)));
      },
      load: (rig) => { const c = midGrip(rig, V()); return { at: c, dir: tw.P.clone().sub(c).normalize() }; },
    };
  }

  // ---- 5E12. Split-Squat Soleus Heel-Hover Hold ('heelHoverSplit', 90/90 split squat with front heel hovering 3.5cm) ----
  if (kind === 'heelHoverSplit') {
    const fL = V(0.14, 0, 0.34);
    const h = hipOverFoot(10, 80, fL, 18, 6);
    h.x = 0.02;
    const t = new Torso(h, 6);
    return {
      stretch: 0, still: true, iso: true, continuous: true, side: 0, joint: 'knee',
      pose: (p) => ({
        root: t.root, spine: { f: -2 + breath(p) }, neck: { look: 0 },
        arms: { L: 'hip', R: 'hip' },
        legs: {
          L: jumpFoot(fL, 18, 2, 1, V(0.06, 0.1, 1)),
          R: jumpFoot(V(-0.14, 0, -0.44), 60, 0, 1, V(-0.06, -0.6, 1)),
        },
      }),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
    };
  }

  // ---- 5E13. Cyclist Aero Long-Lever Plank ('aeroPlank', narrow elbows-forward TT aero-bar forearm plank) ----
  if (kind === 'aeroPlank') {
    mat(k, -0.10, 2.05);
    const toe = onToes(0.14, 0.006, -0.94), L = PEL - ANK;
    const a = Math.asin(clamp((0.36 - toe.ankle.y) / (L + SHO), -0.95, 0.95)) / D;
    const t = new Torso(V(0, toe.ankle.y + L * Math.sin(a * D), toe.ankle.z + L * Math.cos(a * D)), 90 - a);
    const sh = t.at(0, PEL + SHO, 0);
    return {
      stretch: 0, still: true, iso: true, continuous: true, joint: 'spine',
      pose: (p) => ({
        root: t.root, spine: { f: 2 + breath(p) }, neck: { f: -14 },
        arms: { L: { g: V(0.11, 0.052, sh.z + 0.36), a: V(0, 1, 0), pole: V(0.16, -0.70, -0.70), rad: 0.015, curl: 0.85, gird: { pro: 12, up: 8 } } },
        legs: { L: toe.leg },
      }),
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, brace: true }),
    };
  }

  // ---- 5E14. Wide Sumo-Squat Adductor Hold ('sumoHold', wide 90° sumo squat holding vertical KB between knees) ----
  if (kind === 'sumoHold') {
    const kb = k.kettlebell();
    const h = hipOverFoot(14, 76, V(0.32, 0, 0.107), 0, 28);
    const t = new Torso(h, 14);
    const sh = t.at(0.17, PEL + SHO, 0);
    return {
      stretch: 0, still: true, iso: true, continuous: true, joint: 'knee',
      pose: (p) => ({
        root: t.root, spine: { f: -3 + breath(p) }, neck: { look: 0 },
        arms: { L: { g: V(0.052, Math.max(0.36, sh.y - 0.56), sh.z + 0.06), a: V(-1, 0, 0), pole: V(0.45, -0.2, -1), rad: 0.0165 } },
        legs: { L: { p: V(0.32, 0, 0.107), r: [0, 28, 0] } },
      }),
      sync: (rig) => { const c = midGrip(rig, V()); place(kb, c, X, Y); },
      load: handLoad,
    };
  }

  // ---- 5E15. Lateral Neck Wall Push ('neckWallSide', -X wall + soft pad, right temple pressing into pad, unobstructed view(28,8)) ----
  if (kind === 'neckWallSide') {
    const wallX = -0.24;
    k.add(rbox(0.06, 2.08, 1.15, 0.01, 2), 'dark', { p: [wallX - 0.03, 1.04, 0.02] });
    k.add(rbox(0.06, 0.24, 0.24, 0.018, 2), 'pad', { p: [wallX + 0.03, 1.66, 0.02] });
    const s = stand({ w: 0.16, knee: 6 });
    return {
      stretch: 0, still: true, iso: true, continuous: true, side: 1, joint: 'neck',
      pose: (p) => ({
        root: s.t.root, spine: { f: -1 + breath(p) }, neck: { l: -6, f: 2 },
        arms: { L: { u: V(0.20, -1, 0.02).normalize(), f: V(0.10, -1, 0.12).normalize(), pole: V(0.2, 0, -1), pron: 45, curl: 0.18 } },
        legs: s.legs,
      }),
      load: (rig) => ({ at: rig.joint('head'), dir: V(1, 0, 0) }),
    };
  }

  // ---- 5F. Hook-Lying 45° Adductor Ball Squeeze ('ballSqueeze', supine clamping squeeze ball between knees) ----
  mat(k, 0.14, 2.0);
  const ball = k.part(); k.add(sphere(0.088, 22), 'mark', { to: ball });
  const t = new Torso(V(0, BACK + 0.012, 0.18), -90);
  return {
    stretch: 0, still: true, iso: true, continuous: true, joint: 'hip',
    pose: (p) => ({
      root: t.root, spine: { f: 1 + breath(p) }, neck: { f: 4 },
      arms: { L: { g: V(0.28, 0.008, 0.22), flat: [Z, DOWN], rad: 0, pole: V(1, 0.25, -0.2), spread: 4 } },
      legs: { L: { p: V(0.115, 0.008, 0.76), r: [0, -2, 0], pole: V(0.02, 1, 0.3) } },
    }),
    sync: (rig) => {
      const m = rig.joint('knee', 0).add(rig.joint('knee', 1)).multiplyScalar(0.5);
      ball.position.copy(m);
    },
    load: (rig) => ({ at: rig.joint('knee', 0), dir: V(1, 0, 0), both: true }),
  };
}
