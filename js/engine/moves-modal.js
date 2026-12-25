/**
 * Modality-specific 3D movement patterns:
 * - plyoJump:   explosive lower-body jumps, box/depth jumps, hops, bounds, skaters (with GRF)
 * - plyoUpper:  explosive clap push-ups, med-ball throws/slams/rotations, plyo pulls, speed snaps
 * - stabMove:   bottoms-up KB press, half-kneeling landmine, shoulder taps, wall slide, bear tap, star reach, bridge march, chin tuck
 * - isoHold:    universal precision static isometric wrapper holding any pattern at its target joint angle
 */
import { SphereGeometry } from 'three';
import { V, D, X, Y, Z, DOWN, Torso, lerp, clamp, smooth, stand, sit, hipFrom, holdBar, holdBells, holdHandle, handLoad, midGrip, grips, place, trunk, legTo, onToes, bridge, PEL, SHO, BACK, SEAT, ANK, T1, T2 } from './moves.js';
import { rack, bench, SINK } from './gym.js';
import { landBar, landBase, rollFoot } from './moves-legs.js';
import { rbox, cyl } from './kit.js';

let REGISTRY = {};
export function setMoveRegistry(map) { REGISTRY = map; }

const sphere = (r, seg = 24) => { const g = new SphereGeometry(r, seg, Math.round(seg * 0.75)); g.deleteAttribute('uv'); return g; };
const mat = (k, z = 0, len = 1.95) => k.add(rbox(0.68, 0.014, len, 0.005, 1), 'mat', { p: [0, 0, z] });

/**
 * Explosive lower-body plyometrics with real airborne flight arc and GRF flag.
 * kind: cmj | box | depth | broad | tuck | split | skater | pogo | singleHop
 */
export function plyoJump(k, { kind = 'cmj', bound = false, dorsiflex = false } = {}) {
  const isBox = kind === 'box', isDepth = kind === 'depth', isBroad = kind === 'broad';
  const isTuck = kind === 'tuck', isSplit = kind === 'split', isSkater = kind === 'skater';
  const isPogo = kind === 'pogo', isOne = kind === 'singleHop';

  if (isBox) {
    k.add(rbox(0.64, 0.48, 0.54, 0.014, 3), 'wood', { p: [0, 0.24, 0.60] });
    k.add(rbox(0.62, 0.012, 0.52, 0.004, 1), 'rubber', { p: [0, 0.486, 0.60] });
  } else if (isDepth) {
    k.add(rbox(0.64, 0.40, 0.50, 0.014, 3), 'wood', { p: [0, 0.20, -0.52] });
    k.add(rbox(0.62, 0.012, 0.48, 0.004, 1), 'rubber', { p: [0, 0.406, -0.52] });
  }

  // Smooth jump envelope over p ∈ [0, 1]
  // 0..0.32: rapid eccentric load | 0.32..0.82: airborne arc | 0.82..1.0: crisp landing/reset
  const airOf = (p) => {
    if (isBox) return Math.sin(clamp((p - 0.24) / 0.60) * Math.PI);
    if (isDepth) return p < 0.34 ? 0 : Math.sin(clamp((p - 0.38) / 0.54) * Math.PI);
    if (isPogo || isOne) return Math.sin(clamp((p - 0.22) / 0.66) * Math.PI);
    return Math.sin(clamp((p - 0.28) / 0.56) * Math.PI);
  };

  if (isSkater) {
    return {
      stretch: 0, plyo: true, grf: true, swap: true,
      pose: (p) => {
        const s = lerp(-1, 1, p); // -1 = right side, +1 = left side
        const air = Math.sin(clamp((p - 0.16) / 0.68) * Math.PI);
        const dip = (1 - air) * 0.22;
        const x = s * 0.38;
        const hip = V(x, PEL - 0.06 - dip + air * 0.22, -0.02);
        const t = new Torso(hip, 24 * (1 - air * 0.45), -s * 11, -s * 14);
        const lAir = clamp(-s * 0.5 + 0.5 + air * 0.4);
        const rAir = clamp(s * 0.5 + 0.5 + air * 0.4);
        const lFoot = V(x + 0.14 - (1 - lAir) * 0.26 * (s < 0 ? 1 : 0), air * 0.16 + (s < 0 ? 0.12 : 0), s < 0 ? -0.22 : 0.12);
        const rFoot = V(x - 0.14 + (1 - rAir) * 0.26 * (s > 0 ? 1 : 0), air * 0.16 + (s > 0 ? 0.12 : 0), s > 0 ? -0.22 : 0.12);
        const armL = { u: V(0.35 - s * 0.35, -0.65, 0.55 - s * 0.4).normalize(), f: V(-0.2 - s * 0.3, 0.35, 0.85).normalize(), pole: V(0.5, -0.6, -0.7), pron: 90, curl: 0.3 };
        const armR = { u: V(-0.35 - s * 0.35, -0.65, 0.55 + s * 0.4).normalize(), f: V(0.2 - s * 0.3, 0.35, 0.85).normalize(), pole: V(-0.5, -0.6, -0.7), pron: 90, curl: 0.3 };
        return { root: t.root, spine: { f: 6, r: -s * 14 }, neck: { look: 0 }, arms: { L: armL, R: armR }, legs: { L: { p: lFoot, r: [air * 16, 4, 0] }, R: { p: rFoot, r: [air * 16, -4, 0] } } };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
      sideOf: (p) => [lerp(0.45, 1, p), lerp(0.45, 1, 1 - p)],
    };
  }

  if (isSplit) {
    return {
      stretch: 0, plyo: true, grf: true, swap: true,
      pose: (p) => {
        const air = Math.sin(clamp((p - 0.18) / 0.64) * Math.PI);
        const dip = (1 - air) * (bound ? 0.20 : 0.26);
        const s = lerp(-1, 1, p);
        const h = V(0, PEL - 0.05 - dip + air * (bound ? 0.36 : 0.30), 0);
        const t = new Torso(h, bound ? 14 : 8, 0, s * 6);
        const lZ = lerp(bound ? -0.44 : -0.32, bound ? 0.44 : 0.34, p);
        const rZ = lerp(bound ? 0.44 : 0.34, bound ? -0.44 : -0.32, p);
        const lY = air * (bound ? 0.36 : 0.26) + (p > 0.5 && bound ? air * 0.14 : 0);
        const rY = air * (bound ? 0.36 : 0.26) + (p < 0.5 && bound ? air * 0.14 : 0);
        const armL = { u: V(0.18, -0.55 + s * 0.45, -s * 0.72).normalize(), f: V(0.05, 0.45 + s * 0.3, 0.75 - s * 0.3).normalize(), pole: V(0.3, -0.7, -0.7), pron: 90, curl: 0.35 };
        const armR = { u: V(-0.18, -0.55 - s * 0.45, s * 0.72).normalize(), f: V(-0.05, 0.45 - s * 0.3, 0.75 + s * 0.3).normalize(), pole: V(-0.3, -0.7, -0.7), pron: 90, curl: 0.35 };
        return { root: t.root, spine: { f: 3 }, neck: { look: 0 }, arms: { L: armL, R: armR }, legs: { L: { p: V(0.14, lY, lZ), r: [lZ < h.z ? 24 : -4, 0, 0] }, R: { p: V(-0.14, rY, rZ), r: [rZ < h.z ? 24 : -4, 0, 0] } } };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
      sideOf: (p) => [lerp(0.55, 1, p), lerp(0.55, 1, 1 - p)],
    };
  }

  return {
    stretch: 0, plyo: true, oneWay: true, fastLoop: isPogo || isOne || isTuck, grf: true, side: isOne ? 0 : undefined,
    pose: (p) => {
      const air = airOf(p);
      const pre = isDepth ? smooth(0.24, 0.38, p) * (1 - smooth(0.38, 0.52, p)) : Math.sin(clamp(p / 0.30) * Math.PI);
      const land = isBox ? smooth(0.76, 1.0, p) : Math.sin(clamp((p - 0.78) / 0.22) * Math.PI);
      const crouch = isPogo || isOne ? (pre * 0.28 + land * 0.22) : Math.max(pre, land * 0.78);

      const baseY = isBox ? smooth(0.42, 0.82, p) * 0.48 : isDepth ? (1 - smooth(0.0, 0.32, p)) * 0.40 : 0;
      const baseZ = isBox ? smooth(0.24, 0.82, p) * 0.56 : isDepth ? lerp(-0.48, 0.08, smooth(0.0, 0.34, p)) : isBroad ? lerp(-0.24, 0.52, smooth(0.26, 0.84, p)) : 0;
      const jumpH = isPogo || isOne ? 0.22 : isBox ? 0.36 : isDepth ? 0.40 : isBroad ? 0.30 : 0.40;
      const airY = air * jumpH;

      const shank = isPogo || isOne ? lerp(4, 14, crouch) : lerp(4, 30, crouch);
      const thigh = isPogo || isOne ? lerp(6, 22, crouch) : lerp(5, 76, crouch);
      const h0 = hipFrom(shank, thigh, { out: 14, y: baseY + airY, z: baseZ });
      const pitch = isPogo || isOne ? lerp(4, 10, crouch) : lerp(4, isBroad ? 42 : 30, crouch) * (1 - air * 0.75);
      const t = new Torso(h0, pitch);

      // Feet leave the ground cleanly in air; tuck jump / box jump pull knees upward at apex
      const tuckLift = isTuck ? air * 0.36 : isBox ? air * 0.26 : 0;
      const footPitch = dorsiflex && air > 0.15 ? -24 * air : air > 0.08 ? 22 * air : pre * 10;
      const fY = baseY + airY + tuckLift;
      const fZ = baseZ + 0.107 + (isTuck ? air * 0.12 : 0);
      const footL = { p: V(isOne ? 0.08 : 0.14, fY, fZ), r: [footPitch, 3, 0] };
      const freeR = isOne ? { u: V(-0.08, -0.78, 0.62).normalize(), f: V(-0.04, -0.92, -0.38).normalize(), pole: Z, ank: 12 } : null;

      // Dynamic countermovement arm swing -> overhead vertical drive
      const swing = clamp(air * 1.4 - pre * 0.85, -1, 1);
      const uArm = swing >= 0
        ? V(0.18, lerp(-0.5, 0.96, swing), lerp(0.75, 0.26, swing)).normalize()
        : V(0.18, lerp(-0.5, -0.72, -swing), lerp(0.75, -0.68, -swing)).normalize();
      const fArm = swing >= 0
        ? V(0.12, lerp(0.45, 0.98, swing), lerp(0.85, 0.16, swing)).normalize()
        : V(0.15, lerp(-0.4, -0.52, -swing), lerp(0.2, -0.82, -swing)).normalize();
      const arm = { u: uArm, f: fArm, pole: V(0.35, -0.5, -0.8), pron: 90, curl: 0.22 };

      return {
        root: t.root,
        spine: { f: isTuck ? air * 16 : -3 },
        neck: { look: 0 },
        arms: { L: arm },
        legs: freeR ? { L: footL, R: freeR } : { L: footL },
      };
    },
    load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true }),
  };
}

/**
 * Explosive upper-body & trunk plyometrics (ballistic throws, clap push-ups, plyo pulls, speed snaps).
 */
export function plyoUpper(k, { kind = 'clapPush', triceps = false, hammer = false } = {}) {
  // 1. Explosive Clap / Incline Push-Up
  if (kind === 'clapPush' || kind === 'inclinePlyo') {
    const boxH = kind === 'inclinePlyo' ? 0.42 : 0;
    if (boxH) k.add(rbox(0.68, boxH, 0.44, 0.012, 3), 'wood', { p: [0, boxH / 2, 0.56] });
    else mat(k, 0.05);
    const toe = onToes(0.11, 0.006, -0.88);
    return {
      stretch: 0, plyo: true, oneWay: true, fastLoop: true, grf: true,
      pose: (p) => {
        const air = Math.sin(clamp((p - 0.34) / 0.42) * Math.PI);
        const drop = Math.sin(clamp(p / 0.34) * Math.PI);
        const ang = boxH ? lerp(28, 42, 1 - drop) + air * 14 : lerp(12, 24, 1 - drop) + air * 15;
        const L = PEL - ANK;
        const t = new Torso(V(0, toe.ankle.y + L * Math.sin(ang * D), toe.ankle.z + L * Math.cos(ang * D)), 90 - ang);
        const hx = kind === 'clapPush' ? lerp(0.30, 0.055, air) : 0.30;
        const hy = boxH + (air > 0.05 ? air * 0.22 : 0.012);
        const hz = boxH ? 0.44 : 0.52;
        const hand = { g: V(hx, hy, hz), a: V(-1, 0, 0), pole: V(0.8, 0.3, -1), rad: 0.012, gird: { pro: air * 12 } };
        return { root: t.root, spine: { f: 2 }, neck: { f: -14 }, arms: { L: hand }, legs: { L: toe.leg } };
      },
      load: (rig) => ({ at: rig.joint('thoracic'), dir: DOWN, ground: true }),
    };
  }

  // 2. Medicine Ball Throws (Chest Pass, Overhead Launch, Overhead Slam, Rotational Throw, Back-Ext Toss)
  if (/^med|backToss/.test(kind)) {
    const ball = k.part();
    k.add(sphere(0.115, 24), 'rubber', { to: ball });
    k.add(cyl(0.116, 0.014, 24), 'mark', { to: ball });

    if (kind === 'medSlam') {
      return {
        stretch: 0, plyo: true, oneWay: true, grf: true,
        pose: (p) => {
          const slam = smooth(0.34, 0.72, p), rec = smooth(0.76, 1.0, p);
          const down = slam * (1 - rec);
          const tall = Math.sin(clamp(p / 0.34) * Math.PI);
          const h = hipFrom(lerp(2, 26, down), lerp(3, 64, down), { out: 14, y: tall * 0.05 });
          const t = new Torso(h, lerp(-8 * tall, 44, down));
          const hand = V(0.11, lerp(1.98 + tall * 0.14, 0.52, down), lerp(0.06, 0.44, down));
          return {
            root: t.root, spine: { f: lerp(-6 * tall, 26, down) }, neck: { look: 0 },
            arms: { L: { g: hand, a: Z, pole: V(0.5, 0.2, 0.8), rad: 0.015 } },
            legs: { L: rollFoot(V(0.15, 0, 0.107), tall * 22, 4) },
          };
        },
        sync: (rig, p) => {
          const c = midGrip(rig, V()), rel = smooth(0.55, 0.78, p) * (1 - smooth(0.80, 0.96, p));
          ball.position.copy(c).lerp(V(0, 0.12, 0.42), rel);
        },
        load: (rig) => ({ at: midGrip(rig, V()), dir: DOWN }),
      };
    }

    if (kind === 'medRot') {
      return {
        stretch: 0, plyo: true, oneWay: true, side: 0, both: true,
        pose: (p) => {
          const whip = smooth(0.24, 0.72, p) * (1 - smooth(0.78, 1.0, p));
          const yaw = lerp(-54, 48, whip);
          const s = stand({ w: 0.24, knee: 18, pitch: 10, yaw: yaw * 0.55 });
          const ang = yaw * D;
          const handC = V(Math.sin(ang) * 0.52, 1.16, 0.08 + Math.cos(ang) * 0.52);
          return {
            root: s.t.root, spine: { f: 4, r: yaw * 0.65 }, neck: { r: -yaw * 0.25 },
            arms: {
              L: { g: handC.clone().add(V(0.09, 0.03, 0)), a: Y, pole: V(0.8, -0.6, -0.4), rad: 0.015 },
              R: { g: handC.clone().add(V(-0.09, -0.03, 0)), a: Y, pole: V(-0.8, -0.6, -0.4), rad: 0.015 },
            },
            legs: s.legs,
          };
        },
        sync: (rig, p) => {
          const c = midGrip(rig, V()), rel = smooth(0.56, 0.82, p) * (1 - smooth(0.84, 1.0, p));
          ball.position.copy(c).add(V(rel * 0.62, 0, rel * 0.34));
        },
        load: (rig) => ({ at: midGrip(rig, V()), dir: V(-0.85, -0.2, -0.5).normalize() }),
      };
    }

    if (kind === 'medOverhead' || kind === 'backToss') {
      const isBack = kind === 'backToss';
      return {
        stretch: 0, plyo: true, oneWay: true, grf: true,
        pose: (p) => {
          const dip = Math.sin(clamp(p / 0.34) * Math.PI);
          const launch = smooth(0.32, 0.72, p) * (1 - smooth(0.78, 1.0, p));
          const h = hipFrom(lerp(4, isBack ? 18 : 24, dip), lerp(4, isBack ? 58 : 48, dip), { out: 14, y: launch * 0.06 });
          const t = new Torso(h, isBack ? lerp(4, 56, dip) - launch * 10 : lerp(4, 16, dip) - launch * 6);
          const hand = triceps
            ? V(0.11, lerp(1.56, 2.02, launch) - dip * 0.12, lerp(-0.06, 0.26, launch))
            : isBack
              ? V(0.11, lerp(1.30, 2.06, launch) - dip * 0.72, lerp(0.24, 0.02, launch) + dip * 0.14)
              : V(0.11, lerp(1.42, 2.04, launch) - dip * 0.22, lerp(0.24, 0.16, launch));
          return {
            root: t.root, spine: { f: isBack ? lerp(0, 8, dip) - launch * 8 : -2 }, neck: { look: launch * 8 },
            arms: { L: { g: hand, a: Z, pole: triceps ? V(0.25, 0.3, 0.9) : V(0.55, -0.6, 0.2), rad: 0.015 } },
            legs: { L: rollFoot(V(0.16, 0, 0.107), launch * 24, 4) },
          };
        },
        sync: (rig, p) => {
          const c = midGrip(rig, V()), rel = smooth(0.56, 0.80, p) * (1 - smooth(0.82, 1.0, p));
          ball.position.copy(c).add(V(0, rel * 0.65, isBack ? -rel * 0.25 : rel * 0.20));
        },
        load: (rig) => ({ at: midGrip(rig, V()), dir: DOWN }),
      };
    }

    // Default medChest: Ballistic Med-Ball Chest Pass
    return {
      stretch: 0, plyo: true, oneWay: true,
      pose: (p) => {
        const push = smooth(0.26, 0.68, p) * (1 - smooth(0.74, 1.0, p));
        const s = stand({ w: 0.18, knee: 14, pitch: lerp(6, 12, push) });
        const hz = lerp(0.24, 0.62, push);
        return {
          root: s.t.root, spine: { f: 2 }, neck: { look: 0 },
          arms: { L: { g: V(0.11, 1.32, hz), a: Y, pole: V(0.85, -0.35, -0.4), rad: 0.015, gird: { pro: push * 14 } } },
          legs: s.legs,
        };
      },
      sync: (rig, p) => {
        const c = midGrip(rig, V()), rel = smooth(0.52, 0.80, p) * (1 - smooth(0.82, 1.0, p));
        ball.position.copy(c).add(V(0, 0.05 * rel, rel * 0.68));
      },
      load: (rig) => ({ at: midGrip(rig, V()), dir: V(0, -0.25, -1).normalize() }),
    };
  }

  // 3. Explosive Plyo Pull-Up
  if (kind === 'plyoPull') {
    const yb = 2.32;
    rack(k, { z: 0, h: yb + 0.03, x: 0.6, depth: 0.75 });
    return {
      stretch: 0, plyo: true, oneWay: true,
      pose: (p) => {
        const pop = Math.sin(clamp((p - 0.14) / 0.72) * Math.PI);
        const yPel = lerp(1.16, 1.72, pop);
        const t = new Torso(V(0, yPel, lerp(-0.02, -0.10, pop)), lerp(-4, -14, pop));
        const hover = smooth(0.75, 1.0, pop) * 0.06;
        return {
          root: t.root, spine: { f: lerp(-3, -10, pop) }, neck: { look: 6 },
          arms: { L: { g: V(0.32, yb + hover, 0), a: V(-1, 0, 0), pole: V(0.85, -0.8, 0.4), rad: 0.016, gird: { el: lerp(14, -6, pop) } } },
          legs: { L: { u: V(0.05, -0.96, 0.24).normalize(), f: V(0.02, -0.78, -0.62).normalize(), pole: Z, ank: 18 } },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN }),
    };
  }

  // 4. Explosive Hang High Pull
  if (kind === 'highPull') {
    const bar = k.barbell({ plates: [0.18] });
    return {
      stretch: 0, plyo: true, oneWay: true, grf: true,
      pose: (p) => {
        const dip = Math.sin(clamp(p / 0.34) * Math.PI);
        const pull = smooth(0.32, 0.74, p) * (1 - smooth(0.78, 1.0, p));
        const h = hipFrom(lerp(4, 14, dip), lerp(4, 42, dip), { out: 12, y: pull * 0.04 });
        const t = new Torso(h, lerp(2, 46, dip) - pull * 8);
        const by = lerp(0.80, 1.38, pull) - dip * 0.24;
        const bz = lerp(0.18, 0.24, pull);
        return {
          root: t.root, spine: { f: -4 }, neck: { look: 0 },
          arms: { L: { g: V(0.30, by, bz), a: V(-1, 0, 0), pole: V(0.95, lerp(-0.4, 0.95, pull), -0.35), rad: 0.015, gird: { el: pull * 16 } } },
          legs: { L: rollFoot(V(0.16, 0, 0.107), pull * 22, 4) },
        };
      },
      sync: (rig) => { holdBar(bar, rig); },
      load: handLoad,
    };
  }

  // 5. Speed Cable Row / Lateral Snap / Speed Curl / Band Pull-Apart / Cuff Catch / Wrist Snap / Neck React / Dip Pop / Y-Snap
  if (kind === 'speedRow') {
    const tw = k.tower({ p: [0, 0, 1.25], rot: 180, h: 1.15 }), h = k.dhandle(), e = V(); let rest = null;
    const s = stand({ w: 0.20, knee: 18, pitch: 12 });
    return {
      stretch: 0, plyo: true, oneWay: true,
      pose: (p) => {
        const pull = Math.sin(clamp((p - 0.15) / 0.70) * Math.PI);
        const gz = lerp(0.58, 0.18, pull);
        return { root: s.t.root, spine: { f: -4 }, neck: { look: 0 }, arms: { L: { g: V(lerp(0.10, 0.22, pull), 1.18, gz), a: Y, pole: V(0.8, -0.3, -0.8), rad: 0.016, gird: { pro: lerp(10, -14, pull) } } }, legs: s.legs };
      },
      sync: (rig) => { const c = midGrip(rig, V()); holdHandle(h, c, Y, tw.P, e); tw.set(e, rest ?? (rest = tw.P.distanceTo(e))); },
      load: (rig) => { const c = midGrip(rig, V()); return { at: c, dir: tw.P.clone().sub(c).normalize() }; },
    };
  }

  if (kind === 'bandSnap') {
    const band = k.cable(0.009);
    const s = stand({ w: 0.16, knee: 10 });
    return {
      stretch: 0, plyo: true, oneWay: true,
      pose: (p) => {
        const snap = Math.sin(clamp((p - 0.15) / 0.70) * Math.PI);
        const gx = lerp(0.24, 0.62, snap), gz = lerp(0.58, 0.16, snap);
        return { root: s.t.root, spine: { f: -3 }, neck: { look: 0 }, arms: { L: { g: V(gx, 1.38, gz), a: Y, pole: V(0.5, -0.6, -0.8), rad: 0.014, gird: { pro: lerp(6, -14, snap) } } }, legs: s.legs };
      },
      sync: (rig) => { const g = grips(rig); k.span(band, g[0].g, g[1].g); },
      load: (rig) => { const g = grips(rig); return { at: g[0].g.clone(), dir: g[1].g.clone().sub(g[0].g).normalize(), both: true }; },
    };
  }

  if (kind === 'latSnap') {
    const tw = k.tower({ p: [-1.05, 0, -0.08], rot: 90, h: 0.90 }), h = k.dhandle(), e = V(); let rest = null;
    const s = stand({ w: 0.16, knee: 10 });
    return {
      stretch: 0, plyo: true, oneWay: true, side: 0,
      pose: (p) => {
        const snap = Math.sin(clamp((p - 0.16) / 0.68) * Math.PI);
        const gx = lerp(0.16, 0.72, snap), gy = lerp(0.92, 1.44, snap), gz = lerp(0.14, 0.22, snap);
        return {
          root: s.t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: { g: V(gx, gy, gz), a: Z, pole: V(0.2, -0.6, -0.9), rad: 0.015 }, R: { u: V(-0.22, -1, 0.05).normalize(), f: V(-0.14, -1, 0.12).normalize(), pole: V(-0.3, 0, -1), pron: 50, curl: 0.2 } },
          legs: s.legs,
        };
      },
      sync: (rig) => { const g = grips(rig)[0]; holdHandle(h, g.g, g.a, tw.P, e); tw.set(e, rest ?? (rest = tw.P.distanceTo(e))); },
      load: (rig) => { const g = grips(rig)[0].g.clone(); return { at: g, dir: tw.P.clone().sub(g).normalize() }; },
    };
  }

  if (kind === 'cuffCatch') {
    const ball = k.part(); k.add(sphere(0.068, 20), 'rubber', { to: ball });
    const s = stand({ w: 0.16, knee: 10 });
    return {
      stretch: 0, plyo: true, oneWay: true, fastLoop: true, side: 0,
      pose: (p) => {
        const a = Math.sin(p * Math.PI * 2) * 26;
        const rad = (76 + a) * D;
        const sh = V(0.19, 1.45, 0), el = V(0.47, 1.45, 0.06);
        const hand = el.clone().add(V(0, Math.sin(rad) * 0.28, Math.cos(rad) * 0.28));
        return {
          root: s.t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: { g: hand, a: X, pole: V(0.3, -1, -0.4), rad: 0.014 }, R: { u: V(-0.22, -1, 0.05).normalize(), f: V(-0.14, -1, 0.12).normalize(), pole: V(-0.3, 0, -1), pron: 50, curl: 0.2 } },
          legs: s.legs,
        };
      },
      sync: (rig) => { const g = grips(rig)[0]; ball.position.copy(g.g).add(V(0, 0.04, 0.02)); },
      load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: DOWN }),
    };
  }

  if (kind === 'speedCurl') {
    const tw = k.tower({ p: [0, 0, 1.05], rot: 180, h: 0.24 }), bar = k.barbell({ plates: [], len: 0.56, short: true });
    const e = V(); let rest = null;
    const s = stand({ w: 0.16, knee: 12 });
    return {
      stretch: 0, plyo: true, oneWay: true,
      pose: (p) => {
        const snap = Math.sin(clamp((p - 0.16) / 0.68) * Math.PI);
        const gy = lerp(0.86, 1.38, snap), gz = lerp(0.18, 0.30, Math.sin(snap * Math.PI));
        return {
          root: s.t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: { g: V(0.22, gy, gz), a: hammer ? Y : V(-1, 0, 0), pole: V(0.25, -0.3, -1), rad: 0.015 } },
          legs: s.legs,
        };
      },
      sync: (rig) => { holdBar(bar, rig); e.copy(midGrip(rig, V())); tw.set(e, rest ?? (rest = tw.P.distanceTo(e))); },
      load: (rig) => { const c = midGrip(rig, V()); return { at: c, dir: tw.P.clone().sub(c).normalize() }; },
    };
  }

  if (kind === 'wristSnap') {
    const kb = k.kettlebell();
    const s = stand({ w: 0.16, knee: 10 });
    return {
      stretch: 0, plyo: true, oneWay: true, fastLoop: true, side: 0,
      pose: (p) => {
        const pop = Math.sin(p * Math.PI * 2);
        return {
          root: s.t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: { g: V(0.24, 1.12 + pop * 0.06, 0.34), a: Y, pole: V(0.25, -1, -0.4), ext: pop * 18, curl: pop > 0.2 ? 0.15 : 0.9, rad: 0.016 }, R: { u: V(-0.22, -1, 0.05).normalize(), f: V(-0.14, -1, 0.12).normalize(), pole: V(-0.3, 0, -1), pron: 50, curl: 0.2 } },
          legs: s.legs,
        };
      },
      sync: (rig, p) => { const g = grips(rig)[0], hop = Math.max(0, Math.sin(p * Math.PI * 2)) * 0.07; place(kb, g.g.clone().add(V(0, hop, 0)), X, Y); },
      load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: DOWN }),
    };
  }

  if (kind === 'wallRebound') {
    k.add(rbox(1.1, 1.9, 0.06, 0.01, 2), 'dark', { p: [0, 0.95, 0.66] });
    return {
      stretch: 0, plyo: true, oneWay: true, fastLoop: true, grf: true,
      pose: (p) => {
        const hop = Math.sin(clamp((p - 0.25) / 0.50) * Math.PI);
        const lean = lerp(24, 14, hop);
        const t = new Torso(V(0, PEL - 0.04, -0.18 - hop * 0.08), lean);
        return {
          root: t.root, spine: { f: 2 }, neck: { f: -6 },
          arms: { L: { g: V(0.24, 1.38, 0.62 - hop * 0.11), a: Y, pole: V(0.7, -0.6, -0.4), rad: 0.014, gird: { pro: lerp(-4, 14, hop) } } },
          legs: { L: rollFoot(V(0.14, 0, -0.26), 14, 2) },
        };
      },
      load: (rig) => ({ at: rig.joint('thoracic'), dir: V(0, -0.3, -1).normalize() }),
    };
  }

  if (kind === 'neckReact') {
    const tw = k.tower({ p: [-1.05, 0, 0.02], rot: 90, h: 1.66 }), band = k.cable(0.008);
    const s = stand({ w: 0.16, knee: 10 });
    return {
      stretch: 0, plyo: true, oneWay: true, fastLoop: true, side: 0,
      pose: (p) => {
        const j = Math.sin(p * Math.PI * 4) * 5;
        return { root: s.t.root, spine: { f: -1 }, neck: { l: j, f: 2 }, arms: { L: { u: V(0.24, -1, 0.04).normalize(), f: V(0.14, -1, 0.12).normalize(), pole: V(0.3, 0, -1), pron: 45, curl: 0.2 } }, legs: s.legs };
      },
      sync: (rig) => { k.span(band, tw.P, rig.joint('head').add(V(0, 0.04, 0))); },
      load: (rig) => { const h = rig.joint('head'); return { at: h, dir: tw.P.clone().sub(h).normalize() }; },
    };
  }

  if (kind === 'dipPop') {
    const mv = REGISTRY.dip?.(k, { lean: [8, 18], belt: false });
    if (mv) return { ...mv, plyo: true, grf: true };
  }

  // ySnap fallback: explosive prone incline Y-raise
  const mv = REGISTRY.proneRow?.(k, { th: 38, end: [0.34, 1.54, 0.14], wide: true });
  return mv ? { ...mv, plyo: true } : { stretch: 0, plyo: true, pose: () => stand().t.root, load: handLoad };
}

/**
 * Controlled stabilization animations (anti-rotation, bottoms-up, single-leg balance, scapular control).
 */
export function stabMove(k, { kind = 'shoulderTap' } = {}) {
  if (kind === 'bottomsUp') {
    const kb = k.kettlebell();
    const s = stand({ w: 0.18, knee: 12 });
    return {
      stretch: 0, stab: true, side: 0,
      pose: (p) => {
        const y = lerp(1.42, 1.98, p), x = lerp(0.24, 0.17, p), z = lerp(0.20, 0.04, p);
        return {
          root: s.t.root, spine: { f: -2, l: -2 * p }, neck: { look: 0 },
          arms: {
            L: { g: V(x, y, z), a: V(-1, 0, 0.25).normalize(), pole: V(0.4, -0.7, 0.5), rad: 0.0165, gird: { el: lerp(0, 10, p) } },
            R: { u: V(-0.45, -0.82, 0.25).normalize(), f: V(-0.35, -0.75, 0.45).normalize(), pole: V(-0.5, 0, -1), pron: 80, curl: 0.5 },
          },
          legs: s.legs,
        };
      },
      // Invert kettlebell upside-down above the fist!
      sync: (rig) => { const g = grips(rig)[0]; place(kb, g.g.clone(), g.a, DOWN); },
      load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: DOWN, stab: true }),
    };
  }

  if (kind === 'kneelLandmine') {
    const piv = V(0, 0.06, 1.72), LB = 1.86, swivel = k.part();
    landBar(k, swivel, LB); landBase(k, piv);
    mat(k, -0.10, 1.2);
    const hip = V(0, 0.54, -0.10), t = new Torso(hip, 4);
    return {
      stretch: 0, stab: true, side: 0,
      pose: (p) => {
        const g = V(0.18, lerp(1.04, 1.48, p), lerp(0.22, 0.46, p));
        return {
          root: t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: {
            L: { g, a: V(-1, 0, 0), pole: V(0.5, -0.8, -0.4), rad: 0.02, gird: { pro: lerp(0, 14, p), el: lerp(0, 10, p) } },
            R: { u: V(-0.30, -0.88, 0.30).normalize(), f: V(-0.10, -0.40, 0.90).normalize(), pole: V(-0.4, -0.5, -0.8), pron: 90, curl: 0.4 },
          },
          legs: {
            L: { u: V(0.05, -0.96, 0.14).normalize(), f: V(0, 0.04, -1).normalize(), pole: Z, ank: 68 },
            R: { p: V(-0.15, 0.008, 0.38), r: [0, -2, 0], pole: V(-0.08, 1, 0.3) },
          },
        };
      },
      sync: (rig) => { const g = grips(rig)[0].g; swivel.position.copy(piv); swivel.quaternion.setFromUnitVectors(V(0, 0, -1), g.clone().sub(piv).normalize()); },
      load: (rig) => ({ at: grips(rig)[0].g.clone(), dir: V(0, -0.82, -0.57).normalize(), stab: true }),
    };
  }

  if (kind === 'shoulderTap') {
    mat(k, 0.04);
    const toe = onToes(0.17, 0.006, -0.86), L = PEL - ANK, ang = 20;
    const t = new Torso(V(0, toe.ankle.y + L * Math.sin(ang * D), toe.ankle.z + L * Math.cos(ang * D)), 90 - ang);
    return {
      stretch: 0, stab: true, swap: true, joint: 'spine',
      pose: (p) => {
        const lTap = Math.sin(clamp(p / 0.45) * Math.PI);
        const rTap = Math.sin(clamp((p - 0.55) / 0.45) * Math.PI);
        const hL = V(lerp(0.22, -0.14, lTap), lerp(0.016, 0.50, lTap), lerp(0.50, 0.40, lTap));
        const hR = V(lerp(-0.22, 0.14, rTap), lerp(0.016, 0.50, rTap), lerp(0.50, 0.40, rTap));
        return {
          root: t.root, spine: { f: 3 }, neck: { f: -14 },
          arms: {
            L: { g: hL, a: V(-1, 0, 0), pole: V(0.7, 0.3, -1), rad: 0.014, gird: { pro: 8 } },
            R: { g: hR, a: V(1, 0, 0), pole: V(-0.7, 0.3, -1), rad: 0.014, gird: { pro: 8 } },
          },
          legs: { L: toe.leg },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, brace: true, stab: true }),
      sideOf: (p) => [lerp(1, 0.65, Math.sin(clamp(p / 0.45) * Math.PI)), lerp(1, 0.65, Math.sin(clamp((p - 0.55) / 0.45) * Math.PI))],
    };
  }

  if (kind === 'bearTap') {
    mat(k, 0.0);
    const t = new Torso(V(0, 0.50, -0.34), 86);
    return {
      stretch: 0, stab: true, swap: true, joint: 'spine',
      pose: (p) => {
        const lTap = Math.sin(clamp(p / 0.45) * Math.PI);
        const rTap = Math.sin(clamp((p - 0.55) / 0.45) * Math.PI);
        const hL = V(lerp(0.20, -0.13, lTap), lerp(0.016, 0.46, lTap), lerp(0.26, 0.18, lTap));
        const hR = V(lerp(-0.20, 0.13, rTap), lerp(0.016, 0.46, rTap), lerp(0.26, 0.18, rTap));
        const leg = { p: V(0.14, 0.008, -0.58), r: [78, 0, 0], pole: V(0.05, -0.2, 1) };
        return {
          root: t.root, spine: { f: 2 }, neck: { f: -14 },
          arms: {
            L: { g: hL, a: V(-1, 0, 0), pole: V(0.6, 0.2, -1), rad: 0.014, gird: { pro: 8 } },
            R: { g: hR, a: V(1, 0, 0), pole: V(-0.6, 0.2, -1), rad: 0.014, gird: { pro: 8 } },
          },
          legs: { L: leg },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, brace: true, stab: true }),
    };
  }

  if (kind === 'wallSlide') {
    k.add(rbox(1.15, 2.05, 0.05, 0.01, 2), 'dark', { p: [0, 1.02, 0.42] });
    const s = stand({ w: 0.16, knee: 10, z: -0.12 });
    return {
      stretch: 0, stab: true,
      pose: (p) => {
        const hy = lerp(1.46, 1.94, p);
        return {
          root: s.t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: { g: V(lerp(0.22, 0.28, p), hy, 0.36), a: Z, pole: V(0.25, -1, 0.45), rad: 0.014, gird: { pro: 10, el: lerp(0, 14, p), up: lerp(0, 10, p) } } },
          legs: s.legs,
        };
      },
      load: (rig) => ({ at: midGrip(rig, V()), dir: V(0, -0.7, -0.7).normalize(), stab: true }),
    };
  }

  if (kind === 'starReach') {
    return {
      stretch: 1, stab: true, side: 0,
      pose: (p) => {
        const h = hipFrom(lerp(5, 30, p), lerp(6, 56, p), { out: 8 });
        h.x = 0.08;
        const t = new Torso(h, lerp(4, 24, p));
        const reach = V(-0.18 - 0.14 * p, lerp(0.10, 0.03, p), lerp(0.08, 0.56, p));
        return {
          root: t.root, spine: { f: -2 }, neck: { look: 0 },
          arms: { L: { u: V(0.55, -0.55, 0.62).normalize(), f: V(0.40, -0.35, 0.85).normalize(), pole: V(0.5, -0.7, -0.5), pron: 90, curl: 0.1 } },
          legs: { L: { p: V(0.11, 0, 0.107), r: [0, 2, 0] }, R: { p: reach, r: [18 * p, -8, 0], pole: V(-0.1, 0.5, 1) } },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, ground: true, stab: true }),
    };
  }

  if (kind === 'bridgeMarch') {
    mat(k, 0.18);
    const b = bridge(k, () => ({ a: -72, f: -2, z: -0.05 }), 0.012)(0);
    return {
      stretch: 0, stab: true, swap: true, joint: 'hip',
      pose: (p) => {
        const lUp = Math.sin(clamp(p / 0.45) * Math.PI);
        const rUp = Math.sin(clamp((p - 0.55) / 0.45) * Math.PI);
        const leg = (s, up) => {
          const sx = s ? -0.15 : 0.15;
          if (up < 0.05) return { p: V(sx, 0.008, 0.72), r: [0, 0, 0], pole: V(0, 1, 0.2) };
          const a = lerp(42, 92, up) * D, bend = lerp(95, 92, up) * D;
          return { u: V(0, Math.sin(a), Math.cos(a)), f: V(0, Math.sin(a - bend), Math.cos(a - bend)), pole: Y, ank: 12 };
        };
        return {
          ...b,
          arms: { L: { g: V(0.28, 0.02, 0.28), flat: [Z, DOWN], rad: 0, pole: V(1, 0.2, -0.2), curl: 0 } },
          legs: { L: leg(0, lUp), R: leg(1, rUp) },
        };
      },
      load: (rig) => ({ at: rig.joint('pelvis'), dir: DOWN, stab: true }),
      sideOf: (p) => [lerp(0.65, 1, Math.sin(clamp((p - 0.55) / 0.45) * Math.PI)), lerp(0.65, 1, Math.sin(clamp(p / 0.45) * Math.PI))],
    };
  }

  // chinTuck: supine deep cervical flexor control
  mat(k, 0.10);
  const t = new Torso(V(0, BACK + 0.012, 0.26), -90);
  return {
    stretch: 0, stab: true, joint: 'neck',
    pose: (p) => ({
      root: t.root, spine: { f: 0 }, neck: { f: lerp(2, 18, p) },
      arms: { L: { g: V(0.26, 0.02, 0.34), flat: [Z, DOWN], rad: 0, pole: V(1, 0.2, -0.2), curl: 0 } },
      legs: { L: { p: V(0.14, 0.008, 0.74), r: [0, -6, 0], pole: V(0.05, 1, 0.3) } },
    }),
    load: (rig) => ({ at: rig.joint('head'), dir: DOWN, stab: true }),
  };
}

/**
 * Universal precision Isometric Hold wrapper: freezes any movement pattern at its exact
 * target joint angle `at` (0..1) with ultra-subtle isometric micro-tension respiration.
 */
export function isoHold(k, { base = 'wallSit', baseArgs = {}, at = 0.5 } = {}) {
  const fn = REGISTRY[base];
  if (!fn) throw new Error(`isoHold: unknown base move "${base}"`);
  const inner = fn(k, baseArgs);
  const holdP = (p) => clamp(at + Math.sin(p * Math.PI * 2) * 0.007, 0, 1);
  return {
    ...inner,
    still: true,
    iso: true,
    pose: (p) => inner.pose(holdP(p)),
    sync: inner.sync ? (rig, p) => inner.sync(rig, holdP(p)) : undefined,
    load: (rig, p) => inner.load(rig, holdP(p)),
  };
}
