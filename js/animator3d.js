/**
 * KINETIC ATLAS 3D — Cinematic 3D X-Ray Exercise Video Player
 * Renders a 3D X-Ray male athlete with internal skeleton & glowing muscle-fiber tension shaders,
 * real 3D commercial-gym equipment, 3D Strength-Path trajectory tubes, and 3D Load/Drive Force Vectors
 * across all 81 commercial-gym exercises with live 360° OrbitControls.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ANIM_SPECS } from './animSpecs.js';
import { createAthleticMaleRig } from './humanRig3d.js';
import { loadRealMuscularAthlete3D } from './realAthlete3d.js';

const DEG = Math.PI / 180;
const FLOOR_2D = 208;
const S = 0.0102; // Exact meter scale matching RIG_LEN (L_THIGH 42 -> 0.43m, L_TORSO 50 -> 0.51m)
const L_TORSO = 50;
const L_UARM = 31;
const L_FARM = 29;
const L_THIGH = 42;
const L_SHIN = 40;
const L_FOOT = 15;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function pt2(p, deg, len) {
  const rad = deg * DEG;
  return { x: p.x + Math.cos(rad) * len, y: p.y + Math.sin(rad) * len };
}

function easeInOutCubic(x) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function solve2BoneIK2D(a, b, L1, L2, bendDir = 1) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  let d = Math.hypot(dx, dy);
  const minD = Math.abs(L1 - L2) + 1;
  const maxD = L1 + L2 - 0.5;
  if (d < 0.001) d = minD;
  const clamped = Math.max(minD, Math.min(maxD, d));
  const cosA = Math.max(-1, Math.min(1, (L1 * L1 + clamped * clamped - L2 * L2) / (2 * L1 * clamped)));
  const ang = Math.atan2(dy, dx) + bendDir * Math.acos(cosA);
  return { x: a.x + Math.cos(ang) * L1, y: a.y + Math.sin(ang) * L1 };
}

export function evaluateRepCycle(u) {
  const t = ((u % 1) + 1) % 1;
  if (t < 0.40) {
    const k = easeInOutCubic(t / 0.40);
    return { p: 1 - k, phase: 'ECCENTRIC • STRETCH', glow: 0.40 + (1 - k) * 0.55, dir: -1 };
  }
  if (t < 0.52) {
    return { p: 0, phase: 'LOADED STRETCH', glow: 0.44, dir: 0 };
  }
  if (t < 0.85) {
    const k = easeInOutCubic((t - 0.52) / 0.33);
    return { p: k, phase: 'CONCENTRIC • DRIVE', glow: 0.44 + k * 0.56, dir: 1 };
  }
  return { p: 1, phase: 'PEAK CONTRACTION', glow: 1.0, dir: 1 };
}

function readTheme3D() {
  const s = getComputedStyle(document.documentElement);
  return {
    accent: s.getPropertyValue('--accent').trim() || '#06b6d4',
    bright: s.getPropertyValue('--accent-bright').trim() || '#22d3ee',
    deep: s.getPropertyValue('--accent-deep').trim() || '#0284c7',
    low: s.getPropertyValue('--heat-low-end').trim() || '#38bdf8',
    mid: s.getPropertyValue('--heat-mid-start').trim() || '#22d3ee',
    high: s.getPropertyValue('--heat-high-start').trim() || '#00f0ff'
  };
}

// Convert side-view 2D (x, y) + bilateral Z offset into 3D world Vector3 (Y=0 on floor)
function sideTo3D(p2, z = 0) {
  return new THREE.Vector3((p2.x - 204) * S, Math.max(0.02, (FLOOR_2D - p2.y) * S), z);
}

// Convert front-view 2D (x, y) + depth Z offset into 3D world Vector3 (facing +Z)
function frontTo3D(p2, z = 0) {
  return new THREE.Vector3((210 - p2.x) * S, Math.max(0.02, (FLOOR_2D - p2.y) * S), z);
}

// ============================================================================
// 2D Grounded IK -> Full 3D Biomechanical Pose Bridge (All 81 Exercises!)
// ============================================================================

function computeSide2D(spec, p) {
  let hip, shoulder, head, elbow, hand, handEnd, knee, ankle, toe, farLeg = null;
  let cableAnchor = null;
  let loadTarget = 'hand'; // 'hand' | 'shoulder' | 'hip' | 'ankle' | 'toe'

  if (spec.mode === 'grounded-side') {
    const s = spec.start;
    const e = spec.end;
    ankle = { x: spec.footX, y: FLOOR_2D - 4 };
    toe = { x: ankle.x + L_FOOT, y: FLOOR_2D - 3.5 };
    const shinA = lerp(s.shin, e.shin, p);
    const thighA = lerp(s.thigh, e.thigh, p);
    const torsoA = lerp(s.torso, e.torso, p);
    const lift = lerp(s.shoulderLift || 0, e.shoulderLift || 0, p);
    knee = pt2(ankle, shinA, L_SHIN);
    hip = pt2(knee, thighA, L_THIGH);
    const shRaw = pt2(hip, torsoA, L_TORSO);
    shoulder = { x: shRaw.x, y: shRaw.y + lift };
    head = pt2(shoulder, torsoA, 19);

    if (spec.armIK) {
      hand = { x: lerp(spec.armIK.start[0], spec.armIK.end[0], p), y: lerp(spec.armIK.start[1], spec.armIK.end[1], p) };
      elbow = solve2BoneIK2D(shoulder, hand, L_UARM, L_FARM, spec.armIK.bend ?? 1);
    } else {
      elbow = pt2(shoulder, lerp(s.uArm, e.uArm, p), L_UARM);
      hand = pt2(elbow, lerp(s.fArm, e.fArm, p), L_FARM);
    }
    handEnd = hand;

    if (spec.rearBenchFoot) {
      const rA = { x: spec.rearBenchFoot[0], y: spec.rearBenchFoot[1] };
      const rK = solve2BoneIK2D(hip, rA, L_THIGH, L_SHIN, -1);
      farLeg = { hip, knee: rK, ankle: rA, toe: { x: rA.x - 10, y: rA.y + 4 } };
    } else if (spec.staggerRearFootX) {
      const rA = { x: spec.staggerRearFootX, y: FLOOR_2D - 4 };
      const rK = solve2BoneIK2D(hip, rA, L_THIGH, L_SHIN, -1);
      farLeg = { hip, knee: rK, ankle: rA, toe: { x: rA.x + L_FOOT, y: FLOOR_2D - 3.5 } };
    } else if (s.freeLeg) {
      farLeg = { hip, knee, ankle, toe };
      const ft = lerp(s.freeLeg.thigh, e.freeLeg.thigh, p);
      const fs = lerp(s.freeLeg.shin, e.freeLeg.shin, p);
      knee = pt2(hip, ft, L_THIGH);
      ankle = pt2(knee, fs, L_SHIN);
      toe = pt2(ankle, fs - 80, L_FOOT);
      loadTarget = 'ankle';
    }
    if (spec.equip?.type === 'barbell-back' || spec.equip?.type === 'barbell-front') loadTarget = 'shoulder';
    if (spec.equip?.ax !== undefined) cableAnchor = { x: spec.equip.ax, y: spec.equip.ay };
  } else if (spec.mode === 'bench-side') {
    hip = { x: spec.hip[0], y: spec.hip[1] };
    shoulder = pt2(hip, spec.torso, L_TORSO);
    head = pt2(shoulder, spec.torso, 18);
    ankle = { x: hip.x + 38, y: FLOOR_2D - 4 };
    knee = solve2BoneIK2D(hip, ankle, L_THIGH, L_SHIN, -1);
    toe = { x: ankle.x + L_FOOT, y: FLOOR_2D - 3.5 };
    if (spec.armIK) {
      hand = { x: lerp(spec.armIK.start[0], spec.armIK.end[0], p), y: lerp(spec.armIK.start[1], spec.armIK.end[1], p) };
      elbow = solve2BoneIK2D(shoulder, hand, L_UARM, L_FARM, spec.armIK.bend ?? 1);
    } else {
      elbow = pt2(shoulder, lerp(spec.armAngles.uStart, spec.armAngles.uEnd, p), L_UARM);
      hand = pt2(elbow, lerp(spec.armAngles.fStart, spec.armAngles.fEnd, p), L_FARM);
    }
    handEnd = hand;
  } else if (spec.mode === 'dip-side') {
    hand = { x: spec.hand[0], y: spec.hand[1] };
    shoulder = { x: lerp(spec.shoulderStart[0], spec.shoulderEnd[0], p), y: lerp(spec.shoulderStart[1], spec.shoulderEnd[1], p) };
    elbow = solve2BoneIK2D(shoulder, hand, L_UARM, L_FARM, 1);
    hip = pt2(shoulder, spec.torso + 180, L_TORSO);
    head = pt2(shoulder, spec.torso, 18);
    knee = pt2(hip, 84, L_THIGH * 0.92);
    ankle = pt2(knee, 146, L_SHIN * 0.85);
    toe = pt2(ankle, 120, 12);
    handEnd = hand;
    loadTarget = 'shoulder';
  } else if (spec.mode === 'seated-side') {
    hip = { x: spec.hip[0], y: spec.hip[1] };
    const torsoA = spec.torsoStart !== undefined ? lerp(spec.torsoStart, spec.torsoEnd, p) : spec.torso;
    shoulder = pt2(hip, torsoA, L_TORSO);
    head = pt2(shoulder, torsoA, 18);
    const thA = spec.thighStart !== undefined ? lerp(spec.thighStart, spec.thighEnd, p) : spec.thigh;
    const shA = spec.shinStart !== undefined ? lerp(spec.shinStart, spec.shinEnd, p) : spec.shin;
    knee = pt2(hip, thA, L_THIGH);
    ankle = pt2(knee, shA, L_SHIN);
    const ftA = spec.footStart !== undefined ? lerp(spec.footStart, spec.footEnd, p) : (shA > 140 ? 120 : 0);
    toe = pt2(ankle, ftA, L_FOOT);

    if (spec.stanceLeg) {
      const fk = pt2(hip, spec.stanceLeg.thigh, L_THIGH);
      const fa = pt2(fk, spec.stanceLeg.shin, L_SHIN);
      farLeg = { hip, knee: fk, ankle: fa, toe: pt2(fa, 0, L_FOOT) };
      loadTarget = 'toe';
    }
    if (spec.footStart !== undefined) loadTarget = 'toe';

    if (spec.armIK) {
      hand = { x: lerp(spec.armIK.start[0], spec.armIK.end[0], p), y: lerp(spec.armIK.start[1], spec.armIK.end[1], p) };
      elbow = solve2BoneIK2D(shoulder, hand, L_UARM, L_FARM, spec.armIK.bend ?? 1);
      handEnd = hand;
    } else {
      const a = spec.armAngles;
      elbow = pt2(shoulder, lerp(a.uStart, a.uEnd, p), L_UARM);
      hand = pt2(elbow, lerp(a.fStart, a.fEnd, p), L_FARM);
      handEnd = a.handStart !== undefined ? pt2(hand, lerp(a.handStart, a.handEnd, p), 11) : hand;
    }
    if (spec.equip?.ax !== undefined) cableAnchor = { x: spec.equip.ax, y: spec.equip.ay };
  } else if (spec.mode === 'machine-leg') {
    if (spec.subtype === 'hip-thrust') {
      shoulder = { x: 162, y: 152 };
      ankle = { x: 266, y: FLOOR_2D - 4 };
      toe = { x: ankle.x + L_FOOT, y: FLOOR_2D - 3.5 };
      const torsoA = lerp(38, 0, p);
      hip = pt2(shoulder, torsoA, L_TORSO);
      knee = solve2BoneIK2D(hip, ankle, L_THIGH, L_SHIN, -1);
      head = pt2(shoulder, torsoA + 180 - lerp(12, 0, p), 17);
      elbow = pt2(shoulder, torsoA + 25, L_UARM * 0.85);
      hand = { x: hip.x - 4, y: hip.y - 6 };
      loadTarget = 'hip';
    } else if (spec.subtype === 'hack-squat') {
      ankle = { x: 238, y: FLOOR_2D - 12 };
      toe = pt2(ankle, 42, 13);
      hip = { x: lerp(174, 204, p), y: lerp(162, 132, p) };
      shoulder = pt2(hip, -135, L_TORSO);
      head = pt2(shoulder, -135, 17);
      knee = solve2BoneIK2D(hip, ankle, L_THIGH, L_SHIN, -1);
      elbow = pt2(shoulder, -110, 24);
      hand = pt2(elbow, -62, 20);
      loadTarget = 'shoulder';
    } else if (spec.subtype === 'leg-press' || spec.subtype === 'calf-leg-press' || spec.subtype === 'calf-bent-knee') {
      hip = { x: 152, y: 172 };
      shoulder = pt2(hip, -136, L_TORSO);
      head = pt2(shoulder, -136, 17);
      elbow = pt2(shoulder, 102, 26);
      hand = pt2(elbow, 34, 24);
      if (spec.subtype === 'leg-press') {
        ankle = { x: lerp(200, 234, p), y: lerp(142, 112, p) };
        toe = pt2(ankle, -45, 14);
      } else {
        const base = spec.subtype === 'calf-leg-press' ? { x: 226, y: 118 } : { x: 206, y: 136 };
        const push = lerp(-6, 7, p);
        ankle = { x: base.x + push, y: base.y - push };
        toe = pt2(ankle, lerp(-76, -24, p), 15);
      }
      knee = solve2BoneIK2D(hip, ankle, L_THIGH, L_SHIN, -1);
      loadTarget = 'ankle';
    } else if (spec.subtype === 'leg-extension') {
      hip = { x: 176, y: 154 };
      shoulder = pt2(hip, -108, L_TORSO);
      head = pt2(shoulder, -108, 17);
      knee = pt2(hip, 4, L_THIGH);
      const shinA = lerp(104, 2, p);
      ankle = pt2(knee, shinA, L_SHIN);
      toe = pt2(ankle, shinA - 86, L_FOOT);
      elbow = pt2(shoulder, 88, 28);
      hand = pt2(elbow, 28, 22);
      loadTarget = 'ankle';
    } else if (spec.subtype === 'seated-leg-curl') {
      hip = { x: 176, y: 152 };
      shoulder = pt2(hip, -94, L_TORSO);
      head = pt2(shoulder, -94, 17);
      knee = pt2(hip, 4, L_THIGH);
      const shinA = lerp(6, 114, p);
      ankle = pt2(knee, shinA, L_SHIN);
      toe = pt2(ankle, shinA - 86, L_FOOT);
      elbow = pt2(shoulder, 86, 28);
      hand = pt2(elbow, 24, 22);
      loadTarget = 'ankle';
    } else if (spec.subtype === 'lying-leg-curl') {
      hip = { x: 204, y: 162 };
      shoulder = pt2(hip, -172, L_TORSO);
      head = pt2(shoulder, -172, 17);
      knee = pt2(hip, 6, L_THIGH);
      const shinA = lerp(8, -110, p);
      ankle = pt2(knee, shinA, L_SHIN);
      toe = pt2(ankle, shinA - 84, L_FOOT);
      elbow = pt2(shoulder, 134, 24);
      hand = pt2(elbow, 162, 22);
      loadTarget = 'ankle';
    } else if (spec.subtype === 'calf-standing' || spec.subtype === 'calf-smith') {
      toe = { x: 218, y: FLOOR_2D - 16 };
      const heelY = lerp(FLOOR_2D - 6, FLOOR_2D - 29, p);
      ankle = { x: 204, y: heelY };
      knee = { x: 204, y: heelY - L_SHIN };
      hip = { x: 204, y: knee.y - L_THIGH };
      shoulder = { x: 204, y: hip.y - L_TORSO };
      head = { x: 204, y: shoulder.y - 18 };
      elbow = pt2(shoulder, spec.subtype === 'calf-smith' ? 68 : -112, 24);
      hand = pt2(elbow, spec.subtype === 'calf-smith' ? -110 : -68, 22);
      loadTarget = 'shoulder';
    } else if (spec.subtype === 'calf-seated') {
      hip = { x: 174, y: 158 };
      shoulder = pt2(hip, -90, L_TORSO);
      head = pt2(shoulder, -90, 17);
      toe = { x: 226, y: FLOOR_2D - 16 };
      const heelY = lerp(FLOOR_2D - 6, FLOOR_2D - 28, p);
      ankle = { x: 214, y: heelY };
      knee = { x: 214, y: heelY - L_SHIN };
      elbow = pt2(shoulder, 70, 26);
      hand = pt2(elbow, 18, 24);
      loadTarget = 'ankle';
    } else {
      // standing-tib
      ankle = { x: 214, y: FLOOR_2D - 4 };
      knee = pt2(ankle, -106, L_SHIN);
      hip = pt2(knee, -106, L_THIGH);
      shoulder = pt2(hip, -94, L_TORSO);
      head = pt2(shoulder, -94, 17);
      toe = pt2(ankle, lerp(4, -38, p), L_FOOT + 2);
      elbow = pt2(shoulder, 88, 28);
      hand = pt2(elbow, 84, 26);
      loadTarget = 'toe';
    }
    handEnd = hand;
  } else if (spec.mode === 'core-side') {
    if (spec.subtype === 'cable-crunch') {
      knee = { x: 184, y: FLOOR_2D - 5 };
      ankle = { x: 144, y: FLOOR_2D - 5 };
      toe = { x: 138, y: FLOOR_2D - 14 };
      hip = { x: 184, y: knee.y - L_THIGH };
      const lowerA = lerp(-76, -24, p);
      const upperA = lerp(-72, 16, p);
      const mid = pt2(hip, lowerA, L_TORSO * 0.5);
      shoulder = pt2(mid, upperA, L_TORSO * 0.52);
      head = pt2(shoulder, upperA + 8, 17);
      elbow = pt2(shoulder, upperA + 58, 24);
      hand = { x: head.x + 6, y: head.y + 4 };
      cableAnchor = { x: 336, y: 34 };
    } else if (spec.subtype === 'decline-crunch') {
      hip = { x: 204, y: 162 };
      knee = pt2(hip, -16, L_THIGH);
      ankle = pt2(knee, 62, L_SHIN);
      toe = pt2(ankle, -24, 13);
      const lowerA = lerp(-158, -110, p);
      const upperA = lerp(-162, -74, p);
      const mid = pt2(hip, lowerA, L_TORSO * 0.5);
      shoulder = pt2(mid, upperA, L_TORSO * 0.52);
      head = pt2(shoulder, upperA + 10, 17);
      elbow = pt2(shoulder, upperA + 125, 22);
      hand = pt2(mid, upperA + 86, 12);
      loadTarget = 'shoulder';
    } else if (spec.subtype === 'ab-rollout') {
      knee = { x: 146, y: FLOOR_2D - 5 };
      ankle = { x: 108, y: FLOOR_2D - 5 };
      toe = { x: 102, y: FLOOR_2D - 14 };
      hip = pt2(knee, lerp(-76, -24, p), L_THIGH);
      const torsoA = lerp(-36, -6, p);
      shoulder = pt2(hip, torsoA, L_TORSO);
      head = pt2(shoulder, torsoA, 17);
      const wheelY = FLOOR_2D - 10;
      const reach = L_UARM + L_FARM - 4;
      const dy = Math.min(reach - 2, wheelY - shoulder.y);
      const dx = Math.sqrt(Math.max(16, reach * reach - dy * dy));
      hand = { x: shoulder.x + dx, y: wheelY };
      elbow = { x: (shoulder.x + hand.x) / 2, y: (shoulder.y + hand.y) / 2 + 2 };
    } else if (spec.subtype === 'hanging-leg-raise') {
      hand = { x: 204, y: 24 };
      elbow = { x: 204, y: 52 };
      shoulder = { x: 204, y: 80 };
      hip = pt2(shoulder, lerp(90, 74, p), L_TORSO);
      head = { x: 212, y: 74 };
      knee = pt2(hip, lerp(90, -24, p), L_THIGH);
      const shA = lerp(92, -16, p);
      ankle = pt2(knee, shA, L_SHIN);
      toe = pt2(ankle, shA - 68, 13);
      loadTarget = 'ankle';
    } else if (spec.subtype === 'reverse-crunch-incline') {
      shoulder = { x: 174, y: 128 };
      head = pt2(shoulder, -146, 17);
      hip = { x: lerp(218, 206, p), y: lerp(158, 144, p) };
      elbow = pt2(shoulder, -144, 24);
      hand = pt2(elbow, -138, 20);
      knee = pt2(hip, lerp(24, -104, p), L_THIGH * 0.92);
      const shA = lerp(74, -22, p);
      ankle = pt2(knee, shA, L_SHIN * 0.9);
      toe = pt2(ankle, shA - 70, 12);
      loadTarget = 'ankle';
    } else if (spec.subtype === 'reverse-crunch-cable') {
      shoulder = { x: 162, y: FLOOR_2D - 11 };
      head = { x: 144, y: FLOOR_2D - 11 };
      hip = { x: lerp(212, 200, p), y: lerp(FLOOR_2D - 11, FLOOR_2D - 26, p) };
      elbow = { x: 140, y: FLOOR_2D - 15 };
      hand = { x: 118, y: FLOOR_2D - 14 };
      knee = pt2(hip, lerp(-14, -124, p), L_THIGH * 0.95);
      const shA = lerp(24, -44, p);
      ankle = pt2(knee, shA, L_SHIN * 0.92);
      toe = pt2(ankle, shA - 74, 12);
      cableAnchor = { x: 360, y: FLOOR_2D - 12 };
      loadTarget = 'ankle';
    } else {
      // back-ext-45
      hip = { x: 214, y: 128 };
      knee = pt2(hip, 135, L_THIGH);
      ankle = pt2(knee, 135, L_SHIN);
      toe = pt2(ankle, 45, 13);
      const torsoA = lerp(46, -45, p);
      shoulder = pt2(hip, torsoA, L_TORSO);
      head = pt2(shoulder, torsoA, 17);
      elbow = pt2(shoulder, torsoA + 62, 24);
      hand = pt2(shoulder, torsoA + 120, 12);
      loadTarget = 'shoulder';
    }
    handEnd = hand;
  }

  return { hip, shoulder, head, elbow, hand, handEnd, knee, ankle, toe, farLeg, cableAnchor, loadTarget };
}

/**
 * Evaluates full 3D World Pose + Strength-Path Load Point + External Resistance Vector!
 */
function evaluatePose3D(spec, p) {
  if (spec.mode === 'front') {
    const s = spec.start;
    const e = spec.end;
    const cx = lerp(s.cx, e.cx, p);
    const cy = lerp(s.cy, e.cy, p);
    const lean = lerp(s.lean || 0, e.lean || 0, p);
    const shrug = lerp(s.shrug || 0, e.shrug || 0, p);
    const torsoA = -90 + lean;

    const pel2 = { x: cx, y: cy };
    const ch2 = pt2(pel2, torsoA, 42);
    const nk2 = pt2(ch2, torsoA, 10);
    const hd2 = pt2(nk2, torsoA, 14);
    const perpRad = (torsoA + 90) * DEG;
    const shHalf = 21;
    const hipHalf = 10.5;
    const lSh2 = { x: ch2.x - Math.cos(perpRad) * shHalf, y: ch2.y - Math.sin(perpRad) * shHalf + shrug };
    const rSh2 = { x: ch2.x + Math.cos(perpRad) * shHalf, y: ch2.y + Math.sin(perpRad) * shHalf + shrug };
    const lHip2 = { x: pel2.x - Math.cos(perpRad) * hipHalf, y: pel2.y - Math.sin(perpRad) * hipHalf };
    const rHip2 = { x: pel2.x + Math.cos(perpRad) * hipHalf, y: pel2.y + Math.sin(perpRad) * hipHalf };

    let lEl2, lHd2, rEl2, rHd2;
    if (spec.hanging) {
      lHd2 = { x: lSh2.x - 6, y: 22 };
      rHd2 = { x: rSh2.x + 6, y: 22 };
      lEl2 = { x: (lSh2.x + lHd2.x) / 2, y: (lSh2.y + lHd2.y) / 2 };
      rEl2 = { x: (rSh2.x + rHd2.x) / 2, y: (rSh2.y + rHd2.y) / 2 };
    } else if (spec.armIK) {
      lHd2 = { x: lerp(spec.armIK.lStart[0], spec.armIK.lEnd[0], p), y: lerp(spec.armIK.lStart[1], spec.armIK.lEnd[1], p) };
      rHd2 = { x: lerp(spec.armIK.rStart[0], spec.armIK.rEnd[0], p), y: lerp(spec.armIK.rStart[1], spec.armIK.rEnd[1], p) };
      lEl2 = solve2BoneIK2D(lSh2, lHd2, 30, 28, spec.armIK.lBend ?? -1);
      rEl2 = solve2BoneIK2D(rSh2, rHd2, 30, 28, spec.armIK.rBend ?? 1);
    } else {
      lEl2 = pt2(lSh2, lerp(s.lUArm, e.lUArm, p), 30);
      lHd2 = pt2(lEl2, lerp(s.lFArm, e.lFArm, p), 28);
      rEl2 = pt2(rSh2, lerp(s.rUArm, e.rUArm, p), 30);
      rHd2 = pt2(rEl2, lerp(s.rFArm, e.rFArm, p), 28);
    }

    let lKn2, lAn2, rKn2, rAn2;
    const isSeated = !!spec.seated;
    if (spec.groundedFeet) {
      lAn2 = { x: spec.groundedFeet.lFootX, y: FLOOR_2D - 4 };
      rAn2 = { x: spec.groundedFeet.rFootX, y: FLOOR_2D - 4 };
      lKn2 = solve2BoneIK2D(lHip2, lAn2, 40, 38, 1);
      rKn2 = solve2BoneIK2D(rHip2, rAn2, 40, 38, -1);
    } else if (isSeated) {
      lKn2 = pt2(lHip2, lerp(s.lThigh ?? 100, e.lThigh ?? 100, p), 25);
      lAn2 = pt2(lKn2, lerp(s.lShin ?? 90, e.lShin ?? 90, p), 26);
      rKn2 = pt2(rHip2, lerp(s.rThigh ?? 80, e.rThigh ?? 80, p), 25);
      rAn2 = pt2(rKn2, lerp(s.rShin ?? 90, e.rShin ?? 90, p), 26);
    } else {
      lKn2 = pt2(lHip2, lerp(s.lThigh ?? 96, e.lThigh ?? 96, p), 38);
      lAn2 = pt2(lKn2, lerp(s.lShin ?? 92, e.lShin ?? 92, p), 36);
      rKn2 = pt2(rHip2, lerp(s.rThigh ?? 84, e.rThigh ?? 84, p), 38);
      rAn2 = pt2(rKn2, lerp(s.rShin ?? 88, e.rShin ?? 88, p), 36);
    }

    // Authentic 3D Z-depth for frontal exercises!
    const eqType = spec.equip?.type || '';
    const isPallof = eqType === 'front-pallof-cable';
    const isFly = eqType === 'front-dual-mid-cable' || eqType === 'front-dual-low-cable';
    const isRearFly = eqType === 'front-pec-deck' || eqType === 'front-dual-cross-cable';
    const isWoodchop = eqType === 'front-woodchop-cable';
    const isBehindBackLat = eqType === 'front-side-cable';

    const armZ = isPallof ? lerp(0.14, 0.44, p)
      : isFly ? lerp(0.06, 0.34, p)
      : isRearFly ? lerp(0.32, -0.06, p)
      : isWoodchop ? 0.24
      : 0.08;
    const elbowZ = isPallof ? lerp(0.06, 0.22, p) : armZ * 0.6;
    const rHandZ = isBehindBackLat ? lerp(-0.14, -0.08, p) : armZ;
    const rElbowZ = isBehindBackLat ? lerp(-0.08, -0.05, p) : elbowZ;
    const seatKneeZ = isSeated ? 0.32 : 0.02;
    const seatAnkleZ = isSeated ? 0.32 : 0.0;

    // Remember: in 3D facing +Z, character LEFT is +X (screen right), character RIGHT is -X (screen left)
    const pelvis = frontTo3D(pel2, 0);
    const shoulderCenter = frontTo3D(ch2, 0);
    const neckBase = frontTo3D(nk2, 0);
    const headTop = frontTo3D(hd2, 0);
    // Check: lSh2.x < 210 -> (210 - lSh2.x)*S > 0 (+X = character LEFT!). rSh2.x > 210 -> -X (character RIGHT!)
    const posLSh = frontTo3D(lSh2, 0);
    const posRSh = frontTo3D(rSh2, 0);
    const posLEl = frontTo3D(lEl2, isBehindBackLat ? 0.02 : elbowZ);
    const posREl = frontTo3D(rEl2, rElbowZ);
    const posLHd = frontTo3D(lHd2, isBehindBackLat ? 0.04 : armZ);
    const posRHd = frontTo3D(rHd2, rHandZ);

    const posLHip = frontTo3D(lHip2, 0);
    const posRHip = frontTo3D(rHip2, 0);
    const posLKn = frontTo3D(lKn2, seatKneeZ);
    const posRKn = frontTo3D(rKn2, seatKneeZ);
    const posLAn = frontTo3D(lAn2, seatAnkleZ);
    const posRAn = frontTo3D(rAn2, seatAnkleZ);
    const posLToe = posLAn.clone().add(new THREE.Vector3(0.02, -0.01, 0.15));
    const posRToe = posRAn.clone().add(new THREE.Vector3(-0.02, -0.01, 0.15));

    // Primary load point & physical resistance vector for 3D Strength Vectors
    let loadPoint = posRHd.clone();
    let resDir = new THREE.Vector3(0, -1, 0);
    let cablePts = [];

    if (eqType === 'front-barbell' || eqType === 'front-low-cable-bar' || eqType === 'front-sumo-db') {
      loadPoint = posLHd.clone().add(posRHd).multiplyScalar(0.5);
      resDir = new THREE.Vector3(0, -1, 0);
    } else if (eqType === 'front-side-cable') {
      // Behind-the-Back Cable Lateral Raise: wrist-height pulley positioned cleanly behind the athlete!
      const anc = frontTo3D({ x: 96, y: 146 }, -0.24);
      loadPoint = posRHd.clone();
      resDir = anc.clone().sub(posRHd).normalize();
      cablePts.push([anc, posRHd]);
    } else if (eqType === 'front-single-high-cable') {
      const anc = frontTo3D({ x: 336, y: 32 }, 0.06);
      loadPoint = posRHd.clone();
      resDir = anc.clone().sub(posRHd).normalize();
      cablePts.push([anc, posRHd]);
    } else if (eqType === 'front-dual-mid-cable' || eqType === 'front-dual-low-cable') {
      const ay = eqType === 'front-dual-low-cable' ? 196 : 122;
      const ancL = frontTo3D({ x: 76, y: ay }, -0.15);
      const ancR = frontTo3D({ x: 344, y: ay }, -0.15);
      loadPoint = posRHd.clone();
      resDir = ancR.clone().sub(posRHd).normalize();
      cablePts.push([ancL, posLHd], [ancR, posRHd]);
    } else if (eqType === 'front-dual-cross-cable') {
      const ancL = frontTo3D({ x: 76, y: 84 }, 0.36);
      const ancR = frontTo3D({ x: 344, y: 84 }, 0.36);
      loadPoint = posRHd.clone();
      resDir = ancL.clone().sub(posRHd).normalize();
      cablePts.push([ancL, posRHd], [ancR, posLHd]);
    } else if (eqType === 'front-woodchop-cable') {
      const anc = frontTo3D({ x: 78, y: 42 }, 0.14);
      loadPoint = posRHd.clone();
      resDir = anc.clone().sub(posRHd).normalize();
      cablePts.push([anc, posRHd]);
    } else if (eqType === 'front-pallof-cable') {
      const midH = posLHd.clone().add(posRHd).multiplyScalar(0.5);
      const anc = frontTo3D({ x: 78, y: 108 }, midH.z);
      loadPoint = midH;
      resDir = anc.clone().sub(midH).normalize();
      cablePts.push([anc, midH]);
    } else if (eqType === 'front-ankle-cable-abduct' || eqType === 'front-ankle-cable-adduct') {
      const ax = eqType === 'front-ankle-cable-abduct' ? 114 : 336;
      const anc = frontTo3D({ x: ax, y: 194 }, 0.04);
      loadPoint = posRAn.clone();
      resDir = anc.clone().sub(posRAn).normalize();
      cablePts.push([anc, posRAn]);
    } else if (eqType === 'front-hip-machine') {
      loadPoint = posRKn.clone();
      resDir = new THREE.Vector3(spec.start.rThigh > spec.end.rThigh ? 1 : -1, 0, 0);
    } else if (spec.hanging) {
      loadPoint = posLKn.clone().add(posRKn).multiplyScalar(0.5);
      resDir = new THREE.Vector3(0, -1, 0);
    }

    return {
      pose: {
        pelvis, shoulderCenter, neckBase, headTop,
        lShoulder: posLSh, rShoulder: posRSh,
        lElbow: posLEl, rElbow: posREl,
        lHand: posLHd, rHand: posRHd,
        lHip: posLHip, rHip: posRHip,
        lKnee: posLKn, rKnee: posRKn,
        lAnkle: posLAn, rAnkle: posRAn,
        lToe: posLToe, rToe: posRToe,
        frontDir: new THREE.Vector3(0, 0, 1)
      },
      loadPoint,
      resDir,
      cablePts,
      eqData: { view: 'front', eqType, seated: isSeated, hanging: !!spec.hanging, cx }
    };
  }

  // ===== SIDE-PLANE EXERCISES IN FULL 3D (Athlete facing +X, Left=-Z, Right=+Z) =====
  const d = computeSide2D(spec, p);
  const shZ = 0.21;
  const hipZ = 0.105;

  // Authentic bilateral 3D elbow & grip widths
  const eqType = spec.equip?.type || spec.subtype || '';
  const loadType = spec.equip?.load || eqType;
  const isWidePress = eqType === 'flat-bench' || eqType === 'incline-bench' || eqType === 'chest-row-machine';
  const isCloseGrip = spec.label?.includes('CLOSE-GRIP') || spec.label?.includes('ROPE') || spec.label?.includes('EZ-BAR');
  const isSingleArm = eqType === 'cable' && spec.label?.includes('BEHIND-BODY');

  const handZ = isWidePress ? 0.30 : isCloseGrip ? 0.14 : (loadType === 'barbell' || loadType === 'barbell-back' || loadType === 'barbell-front') ? 0.32 : 0.23;
  const elbowZ = isWidePress ? 0.33 : 0.25;

  const pelvis = sideTo3D(d.hip, 0);
  const shoulderCenter = sideTo3D(d.shoulder, 0);
  const torsoDir = shoulderCenter.clone().sub(pelvis).normalize();
  const neckBase = shoulderCenter.clone().addScaledVector(torsoDir, 0.02);
  const headTop = sideTo3D(d.head, 0).addScaledVector(torsoDir, 0.09);

  // True anterior front vector (+X rotated with torso!)
  // Side plane: torsoDir = (dx, dy, 0). Facing +X when upright (0,1,0) -> frontDir = (dy, -dx, 0)!!
  // Verify: upright torsoDir=(0,1,0) -> frontDir=(+1,0,0) (+X!).
  // Flat bench supine torsoDir=(-1,0,0) (hip right, shoulder left) -> frontDir=(0,+1,0) (+Y UP!).
  // Lying leg curl prone (hip right, shoulder left, facing DOWN) -> frontDir=(0,-1,0) (-Y DOWN!).
  const isProne = spec.subtype === 'lying-leg-curl' || eqType === 'prone-incline-bench' || spec.subtype === 'back-ext-45';
  const frontDir = isProne
    ? new THREE.Vector3(-torsoDir.y, torsoDir.x, 0).normalize()
    : new THREE.Vector3(torsoDir.y, -torsoDir.x, 0).normalize();

  const lShoulder = sideTo3D(d.shoulder, -shZ);
  const rShoulder = sideTo3D(d.shoulder, shZ);
  const lElbow = isSingleArm ? lShoulder.clone().add(new THREE.Vector3(0, -0.30, -0.02)) : sideTo3D(d.elbow, -elbowZ);
  const rElbow = sideTo3D(d.elbow, elbowZ);
  const lHand = isSingleArm ? lElbow.clone().add(new THREE.Vector3(0.02, -0.26, 0)) : sideTo3D(d.handEnd, -handZ);
  const rHand = sideTo3D(d.handEnd, handZ);

  const lHip = sideTo3D(d.hip, -hipZ);
  const rHip = sideTo3D(d.hip, hipZ);
  let lKnee, rKnee, lAnkle, rAnkle, lToe, rToe;

  if (d.farLeg) {
    lKnee = sideTo3D(d.farLeg.knee, -hipZ);
    lAnkle = sideTo3D(d.farLeg.ankle, -hipZ);
    lToe = sideTo3D(d.farLeg.toe, -hipZ);
    rKnee = sideTo3D(d.knee, hipZ);
    rAnkle = sideTo3D(d.ankle, hipZ);
    rToe = sideTo3D(d.toe, hipZ);
  } else {
    lKnee = sideTo3D(d.knee, -hipZ - 0.015);
    rKnee = sideTo3D(d.knee, hipZ + 0.015);
    lAnkle = sideTo3D(d.ankle, -hipZ - 0.015);
    rAnkle = sideTo3D(d.ankle, hipZ + 0.015);
    lToe = sideTo3D(d.toe, -hipZ - 0.015);
    rToe = sideTo3D(d.toe, hipZ + 0.015);
  }

  // Compute primary 3D Load Point & External Resistance Force Vector
  let loadPoint;
  if (d.loadTarget === 'shoulder') loadPoint = shoulderCenter.clone();
  else if (d.loadTarget === 'hip') loadPoint = pelvis.clone();
  else if (d.loadTarget === 'ankle') loadPoint = d.farLeg ? rAnkle.clone() : lAnkle.clone().add(rAnkle).multiplyScalar(0.5);
  else if (d.loadTarget === 'toe') loadPoint = d.farLeg ? rToe.clone() : lToe.clone().add(rToe).multiplyScalar(0.5);
  else loadPoint = isSingleArm ? rHand.clone() : lHand.clone().add(rHand).multiplyScalar(0.5);

  let resDir = new THREE.Vector3(0, -1, 0);
  const cablePts = [];
  if (d.cableAnchor) {
    const ancZ = isSingleArm || d.farLeg ? hipZ : 0;
    const anc3D = sideTo3D(d.cableAnchor, ancZ);
    const target3D = d.loadTarget === 'ankle' ? (d.farLeg ? rAnkle : lAnkle.clone().add(rAnkle).multiplyScalar(0.5))
      : d.loadTarget === 'toe' ? lToe.clone().add(rToe).multiplyScalar(0.5)
      : (isSingleArm ? rHand : lHand.clone().add(rHand).multiplyScalar(0.5));
    resDir = anc3D.clone().sub(target3D).normalize();
    cablePts.push([anc3D, target3D]);
  } else if (spec.subtype === 'hack-squat' || spec.subtype === 'leg-press' || spec.subtype === 'calf-leg-press' || spec.subtype === 'calf-bent-knee') {
    resDir = new THREE.Vector3(-0.707, -0.707, 0);
  } else if (spec.subtype === 'leg-extension') {
    resDir = new THREE.Vector3(-0.4, -0.9, 0).normalize();
  } else if (spec.subtype === 'seated-leg-curl') {
    resDir = new THREE.Vector3(0.75, 0.65, 0).normalize();
  } else if (spec.subtype === 'lying-leg-curl') {
    resDir = new THREE.Vector3(0.5, -0.86, 0).normalize();
  }

  return {
    pose: {
      pelvis, shoulderCenter, neckBase, headTop,
      lShoulder, rShoulder, lElbow, rElbow, lHand, rHand,
      lHip, rHip, lKnee, rKnee, lAnkle, rAnkle, lToe, rToe,
      frontDir
    },
    loadPoint,
    resDir,
    cablePts,
    eqData: { view: 'side', eqType, loadType, subtype: spec.subtype, cableAnchor: d.cableAnchor, isSingleArm }
  };
}

// ============================================================================
// 3D Force Vector Arrow Helper (Sleek Cylindrical Shaft + Luminous Cone Head)
// ============================================================================
function createForceArrow3D(colorHex, opacity = 0.92) {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 12), mat);
  shaft.position.y = 0.5;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.085, 14), mat);
  cone.position.y = 1.04;
  group.add(shaft, cone);

  const up = new THREE.Vector3(0, 1, 0);
  return {
    group,
    material: mat,
    update(origin, dir, length) {
      if (length < 0.04 || dir.lengthSq() < 1e-5) {
        group.visible = false;
        return;
      }
      group.visible = true;
      group.position.copy(origin);
      const nDir = dir.clone().normalize();
      group.quaternion.setFromUnitVectors(up, nDir);
      const shaftLen = Math.max(0.04, length - 0.08);
      shaft.scale.set(1, shaftLen, 1);
      shaft.position.y = shaftLen / 2;
      cone.position.y = shaftLen + 0.04;
    }
  };
}

// ============================================================================
// 3D Commercial Gym Equipment Manager (Dynamic Updates per Frame!)
// ============================================================================
function createEquipmentStudio() {
  const root = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35, metalness: 0.72 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.22, metalness: 0.88 });
  const padMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.78, metalness: 0.08 });
  const plateMat = new THREE.MeshStandardMaterial({ color: '#161f2e', roughness: 0.42, metalness: 0.6 });
  const collarMat = new THREE.MeshBasicMaterial({ color: '#22d3ee' });
  const cableMat = new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.92 });

  const staticGroup = new THREE.Group();
  const dynamicGroup = new THREE.Group();
  root.add(staticGroup, dynamicGroup);

  function box(w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0, parent = staticGroup) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function cyl(rt, rb, h, mat, x, y, z, rx = 0, ry = 0, rz = 0, parent = staticGroup) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 18), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function buildBarbell3D(barLen = 1.45, plateR = 0.16) {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, barLen, 14), chromeMat);
    shaft.rotation.x = Math.PI / 2;
    shaft.castShadow = true;
    g.add(shaft);
    for (const s of [1, -1]) {
      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(plateR, plateR, 0.042, 24), plateMat);
      p1.rotation.x = Math.PI / 2;
      p1.position.z = s * (barLen * 0.40);
      p1.castShadow = true;
      g.add(p1);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(plateR * 0.65, 0.008, 8, 24), collarMat);
      ring.position.z = s * (barLen * 0.40 + s * 0.022);
      g.add(ring);
    }
    return g;
  }

  function buildDumbbell3D() {
    const g = new THREE.Group();
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.18, 12), chromeMat);
    grip.rotation.x = Math.PI / 2;
    g.add(grip);
    for (const s of [1, -1]) {
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.055, 8), plateMat);
      head.rotation.x = Math.PI / 2;
      head.position.z = s * 0.09;
      head.castShadow = true;
      g.add(head);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.006, 6, 16), collarMat);
      ring.position.z = s * 0.118;
      g.add(ring);
    }
    return g;
  }

  // Reusable dynamic props
  const barbellObj = buildBarbell3D(1.42, 0.165);
  const barbellFrontObj = buildBarbell3D(1.42, 0.165);
  barbellFrontObj.rotation.y = Math.PI / 2; // oriented along X for front-view barbell shrugs!
  const dbL = buildDumbbell3D();
  const dbR = buildDumbbell3D();
  const cableMeshes = [0, 1].map(() => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 8), cableMat);
    dynamicGroup.add(m);
    return m;
  });
  const rollerPad = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.56, 16), padMat);
  rollerPad.rotation.x = Math.PI / 2;
  const sledPlate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.54, 0.64), steelMat);
  const wheelObj = buildBarbell3D(0.46, 0.105);

  dynamicGroup.add(barbellObj, barbellFrontObj, dbL, dbR, rollerPad, sledPlate, wheelObj);

  function hideDynamic() {
    barbellObj.visible = false;
    barbellFrontObj.visible = false;
    dbL.visible = false;
    dbR.visible = false;
    rollerPad.visible = false;
    sledPlate.visible = false;
    wheelObj.visible = false;
    cableMeshes.forEach((c) => { c.visible = false; });
  }

  function rebuildStatic(spec) {
    while (staticGroup.children.length) {
      const ch = staticGroup.children.pop();
      ch.geometry?.dispose();
    }
    const eqType = spec.equip?.type || spec.subtype || '';
    const isFront = spec.mode === 'front';

    if (isFront) {
      if (spec.seated) {
        box(0.46, 0.07, 0.42, padMat, 0, 0.46, 0.04);
        box(0.08, 0.45, 0.08, steelMat, 0, 0.22, 0.04);
        box(0.42, 0.52, 0.07, padMat, 0, 0.78, -0.17);
      }
      if (eqType === 'front-pullup-bar') {
        cyl(0.022, 0.022, 1.32, chromeMat, 0, 1.90, 0, 0, 0, Math.PI / 2);
        box(0.06, 1.92, 0.06, steelMat, -0.64, 0.96, 0);
        box(0.06, 1.92, 0.06, steelMat, 0.64, 0.96, 0);
      }
      if (eqType.includes('cable')) {
        const dual = eqType.includes('dual');
        const xs = dual ? [-1.36, 1.36] : [eqType.includes('single') || eqType.includes('adduct') ? -1.28 : 1.15];
        const cz = eqType === 'front-side-cable' ? -0.24 : 0;
        for (const cx of xs) {
          box(0.11, 2.05, 0.14, steelMat, cx, 1.02, cz);
          box(0.28, 0.06, 0.36, steelMat, cx, 0.03, cz);
        }
      }
      if (eqType === 'front-lean-post-db' || eqType === 'front-ankle-cable-abduct' || eqType === 'front-ankle-cable-adduct') {
        box(0.07, 2.0, 0.07, steelMat, 0.72, 1.0, 0);
      }
      return;
    }

    // Side-plane 3D Gym Equipment!
    switch (eqType) {
      case 'flat-bench':
      case 'lying-leg-curl':
        box(1.22, 0.09, 0.34, padMat, -0.12, 0.45, 0);
        box(0.08, 0.44, 0.28, steelMat, -0.56, 0.22, 0);
        box(0.08, 0.44, 0.28, steelMat, 0.32, 0.22, 0);
        break;
      case 'incline-bench':
      case 'reverse-crunch-incline':
        box(0.84, 0.08, 0.34, padMat, -0.22, 0.64, 0, 0, 0, -0.58);
        box(0.36, 0.08, 0.34, padMat, 0.22, 0.42, 0);
        box(0.08, 0.62, 0.26, steelMat, -0.34, 0.31, 0);
        box(0.08, 0.40, 0.26, steelMat, 0.26, 0.20, 0);
        break;
      case 'decline-bench':
        box(1.06, 0.08, 0.34, padMat, -0.14, 0.38, 0, 0, 0, 0.28);
        box(0.08, 0.30, 0.24, steelMat, -0.52, 0.15, 0);
        box(0.08, 0.50, 0.24, steelMat, 0.28, 0.25, 0);
        break;
      case 'upright-bench':
        box(0.08, 0.68, 0.32, padMat, -0.24, 0.72, 0);
        box(0.46, 0.08, 0.34, padMat, -0.02, 0.40, 0);
        box(0.08, 0.39, 0.26, steelMat, -0.18, 0.19, 0);
        box(0.08, 0.39, 0.26, steelMat, 0.12, 0.19, 0);
        break;
      case 'flat-seat-only':
      case 'tib-bar-bench':
      case 'cable-foot-seated':
        box(0.92, 0.08, 0.34, padMat, -0.18, 0.46, 0);
        box(0.08, 0.45, 0.26, steelMat, -0.50, 0.22, 0);
        box(0.08, 0.45, 0.26, steelMat, 0.14, 0.22, 0);
        break;
      case 'wrist-bench':
        box(0.44, 0.08, 0.34, padMat, -0.46, 0.40, 0);
        box(0.42, 0.09, 0.38, padMat, 0.04, 0.62, 0);
        box(0.08, 0.60, 0.26, steelMat, 0.04, 0.30, 0);
        break;
      case 'prone-incline-bench':
        box(0.76, 0.08, 0.32, padMat, -0.14, 0.68, 0, 0, 0, 0.72);
        box(0.08, 0.74, 0.24, steelMat, -0.02, 0.37, 0);
        box(0.08, 0.44, 0.24, steelMat, -0.40, 0.22, 0);
        break;
      case 'preacher-bench':
        box(0.40, 0.08, 0.32, padMat, -0.42, 0.40, 0);
        box(0.46, 0.09, 0.46, padMat, 0.02, 0.68, 0, 0, 0, -0.82);
        box(0.08, 0.66, 0.26, steelMat, 0.02, 0.33, 0);
        break;
      case 'chest-row-machine':
        box(0.38, 0.08, 0.32, padMat, -0.42, 0.46, 0);
        box(0.09, 0.50, 0.28, padMat, -0.08, 0.78, 0, 0, 0, -0.42);
        box(0.14, 1.32, 0.36, steelMat, 0.88, 0.66, 0);
        break;
      case 'seated-row-cable':
        box(1.12, 0.09, 0.34, padMat, -0.20, 0.34, 0);
        box(0.08, 0.34, 0.38, steelMat, 0.46, 0.44, 0, 0, 0, -0.6);
        break;
      case 'lat-pulldown':
        box(0.44, 0.08, 0.34, padMat, -0.08, 0.40, 0);
        box(0.08, 0.38, 0.26, steelMat, -0.08, 0.19, 0);
        box(0.14, 2.02, 0.24, steelMat, 1.18, 1.01, 0);
        box(1.14, 0.08, 0.14, steelMat, 0.65, 1.94, 0);
        break;
      case 'hip-thrust':
        box(0.56, 0.54, 0.52, padMat, -0.66, 0.27, 0);
        break;
      case 'split-squat-bench':
        box(0.46, 0.10, 0.44, padMat, -0.72, 0.44, 0);
        box(0.09, 0.42, 0.32, steelMat, -0.72, 0.21, 0);
        break;
      case 'hack-squat':
        for (const z of [-0.26, 0.26]) {
          box(1.66, 0.05, 0.05, steelMat, -0.32, 0.68, z, 0, 0, -0.78);
        }
        box(0.56, 0.08, 0.58, steelMat, 0.42, 0.18, 0, 0, 0, 0.78);
        break;
      case 'leg-press':
      case 'calf-leg-press':
      case 'calf-bent-knee':
        box(0.68, 0.09, 0.42, padMat, -0.74, 0.50, 0, 0, 0, -0.78);
        box(0.40, 0.09, 0.42, padMat, -0.38, 0.28, 0);
        for (const z of [-0.26, 0.26]) {
          box(1.70, 0.05, 0.05, steelMat, 0.32, 0.86, z, 0, 0, 0.78);
        }
        break;
      case 'leg-extension':
      case 'seated-leg-curl':
        box(0.09, 0.60, 0.38, padMat, -0.44, 0.76, 0, 0, 0, 0.18);
        box(0.58, 0.09, 0.40, padMat, -0.14, 0.48, 0);
        box(0.10, 0.46, 0.32, steelMat, -0.18, 0.23, 0);
        break;
      case 'calf-standing':
      case 'calf-smith':
        box(0.32, 0.14, 0.56, steelMat, 0.16, 0.07, 0);
        if (eqType === 'calf-smith') {
          for (const z of [-0.52, 0.52]) cyl(0.018, 0.018, 2.02, chromeMat, 0.0, 1.01, z);
        }
        break;
      case 'calf-seated':
        box(0.42, 0.09, 0.36, padMat, -0.32, 0.42, 0);
        box(0.28, 0.14, 0.52, steelMat, 0.26, 0.07, 0);
        break;
      case 'back-ext-45':
        box(1.12, 0.07, 0.28, steelMat, -0.20, 0.42, 0, 0, 0, 0.78);
        box(0.26, 0.10, 0.46, padMat, 0.12, 0.78, 0);
        box(0.09, 0.72, 0.32, steelMat, 0.06, 0.36, 0);
        break;
      case 'hanging-leg-raise':
        cyl(0.022, 0.022, 1.18, chromeMat, 0, 1.88, 0, Math.PI / 2, 0, 0);
        for (const z of [-0.58, 0.58]) box(0.06, 1.90, 0.06, steelMat, 0, 0.95, z);
        break;
      case 'standing-tib':
        box(0.10, 1.95, 0.90, steelMat, -0.44, 0.98, 0);
        break;
      default:
        break;
    }

    if (spec.mode === 'dip-side') {
      for (const z of [-0.26, 0.26]) {
        cyl(0.022, 0.022, 0.78, chromeMat, 0.06, 0.74, z, 0, 0, Math.PI / 2);
        box(0.06, 0.74, 0.06, steelMat, -0.24, 0.37, z);
        box(0.06, 0.74, 0.06, steelMat, 0.36, 0.37, z);
      }
    }

    if (spec.equip?.ax !== undefined || spec.subtype === 'cable-crunch' || spec.subtype === 'reverse-crunch-cable') {
      const ax = spec.equip?.ax ?? (spec.subtype === 'cable-crunch' ? 336 : 360);
      const cx = (ax - 204) * S + (ax > 204 ? 0.12 : -0.12);
      box(0.14, 2.04, 0.24, steelMat, cx, 1.02, 0);
      box(0.36, 0.06, 0.42, steelMat, cx, 0.03, 0);
    }
  }

  function updateDynamic(frame3D, theme) {
    hideDynamic();
    collarMat.color.set(theme.bright);
    cableMat.color.set(theme.bright);

    const { pose, cablePts, eqData } = frame3D;
    const midHand = pose.lHand.clone().add(pose.rHand).multiplyScalar(0.5);

    // Dynamic taut 3D cables
    const up = new THREE.Vector3(0, 1, 0);
    cablePts.forEach(([a, b], idx) => {
      const cm = cableMeshes[idx];
      if (!cm) return;
      const diff = b.clone().sub(a);
      const len = diff.length();
      if (len < 0.02) return;
      cm.visible = true;
      cm.position.copy(a).add(b).multiplyScalar(0.5);
      cm.scale.set(1, len, 1);
      cm.quaternion.setFromUnitVectors(up, diff.normalize());
    });

    if (eqData.view === 'front') {
      if (eqData.eqType === 'front-barbell') {
        barbellFrontObj.visible = true;
        barbellFrontObj.position.copy(midHand);
      } else if (eqData.eqType === 'front-seated-db' || eqData.eqType === 'front-standing-db') {
        dbL.visible = true;
        dbR.visible = true;
        dbL.position.copy(pose.lHand);
        dbR.position.copy(pose.rHand);
      } else if (eqData.eqType === 'front-lean-post-db') {
        dbR.visible = true;
        dbR.position.copy(pose.rHand);
      } else if (eqData.eqType === 'front-sumo-db') {
        dbR.visible = true;
        dbR.position.copy(midHand).add(new THREE.Vector3(0, -0.05, 0.04));
      }
      return;
    }

    // Side-view dynamic loads
    const lt = eqData.loadType;
    if (lt === 'barbell') {
      barbellObj.visible = true;
      barbellObj.position.copy(midHand);
    } else if (lt === 'barbell-back' || eqData.subtype === 'calf-smith') {
      barbellObj.visible = true;
      barbellObj.position.copy(pose.shoulderCenter).add(new THREE.Vector3(-0.04, 0.04, 0));
    } else if (lt === 'barbell-front') {
      barbellObj.visible = true;
      barbellObj.position.copy(pose.shoulderCenter).add(new THREE.Vector3(0.09, 0.03, 0));
    } else if (lt === 'dumbbell') {
      dbL.visible = true;
      dbR.visible = true;
      dbL.position.copy(pose.lHand);
      dbR.position.copy(pose.rHand);
    } else if (eqData.subtype === 'hip-thrust') {
      barbellObj.visible = true;
      barbellObj.position.copy(pose.pelvis).add(new THREE.Vector3(0.02, 0.08, 0));
    } else if (eqData.subtype === 'ab-rollout') {
      wheelObj.visible = true;
      wheelObj.position.copy(midHand);
    } else if (eqData.subtype === 'leg-extension' || eqData.subtype === 'seated-leg-curl' || eqData.subtype === 'lying-leg-curl') {
      rollerPad.visible = true;
      rollerPad.position.copy(pose.lAnkle.clone().add(pose.rAnkle).multiplyScalar(0.5)).add(new THREE.Vector3(0.04, 0, 0));
    } else if (eqData.subtype === 'leg-press' || eqData.subtype === 'calf-leg-press' || eqData.subtype === 'calf-bent-knee') {
      sledPlate.visible = true;
      const midToe = pose.lToe.clone().add(pose.rToe).multiplyScalar(0.5);
      sledPlate.position.copy(midToe).add(new THREE.Vector3(0.11, 0.04, 0));
      sledPlate.rotation.set(0, 0, 0.78);
    }
  }

  return { root, rebuildStatic, updateDynamic };
}

// ============================================================================
// Cinematic 3D Exercise Video Player Controller
// ============================================================================
export class ExerciseAnimator3D {
  constructor({ canvasEl, phaseEl, emgValEl, tensionValEl, scrubberEl, viewLabelEl }) {
    this.canvasEl = canvasEl;
    this.phaseEl = phaseEl;
    this.emgValEl = emgValEl;
    this.tensionValEl = tensionValEl;
    this.scrubberEl = scrubberEl;
    this.viewLabelEl = viewLabelEl;

    this.playing = true;
    this.speed = 1;
    this.u = 0.56;
    this.peakEmg = 93;
    this.activations = {};
    this.spec = ANIM_SPECS['press-incline-db'];
    this.xrayMode = false; // Sculpted muscular athlete skin by default; X-Ray Boost toggles deeper glowing contrast!
    this.showVectors = true;
    this.camPreset = 'threequarter';
    this.autoOrbit = false;
    this.camLerp = null;
    this.rafId = null;
    this.lastTs = null;
    this.elapsed = 0;
    this.lastLabel = '';
    this.lastEmgStr = '';
    this.realRig = null;
    this.targetDistance = 3.15;

    this.initScene();
    this.loadRealAthlete();
    this.start();
  }

  async loadRealAthlete() {
    try {
      const real = await loadRealMuscularAthlete3D();
      this.realRig = real;
      this.realRig.setXRayMode(this.xrayMode);
      this.scene.add(real.root);
      // Seamlessly hide placeholder rig once the real HD rigged muscular 3D man is ready!
      this.rig.root.visible = false;
      this.renderCurrent();
    } catch (err) {
      console.warn('Real 3D athlete load failed; keeping fallback rig:', err);
    }
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#070b13', 0.085);

    const w = Math.max(300, this.canvasEl.clientWidth || 460);
    const h = Math.max(220, this.canvasEl.clientHeight || 295);

    this.camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 30);
    this.camera.position.set(1.75, 1.56, 2.75);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvasEl,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setClearColor('#070b13', 1);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;

    this.controls = new OrbitControls(this.camera, this.canvasEl);
    this.controls.target.set(0, 0.94, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.enableZoom = false; // Custom silky inertial zoom below!
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.update();

    this.canvasEl.addEventListener('pointerdown', () => {
      this.camLerp = null;
    });

    this.canvasEl.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.camLerp = null;
      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 28;
      else if (e.deltaMode === 2) delta *= 240;
      const clamped = Math.max(-90, Math.min(90, delta));
      this.targetDistance = THREE.MathUtils.clamp(
        this.targetDistance * Math.exp(clamped * 0.0022),
        1.15,
        4.6
      );
    }, { passive: false });

    // Sculptural Cinema Studio Lighting (dramatically reveals real muscle definition!)
    this.scene.add(new THREE.HemisphereLight('#d7e6fc', '#080c16', 0.78));

    const key = new THREE.DirectionalLight('#ffffff', 2.35);
    key.position.set(2.6, 4.0, 2.8);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -2.2;
    key.shadow.camera.right = 2.2;
    key.shadow.camera.top = 2.6;
    key.shadow.camera.bottom = -0.8;
    key.shadow.bias = -0.0005;
    this.scene.add(key);

    this.accentRim = new THREE.DirectionalLight('#22d3ee', 1.75);
    this.accentRim.position.set(-2.5, 2.2, -2.5);
    this.scene.add(this.accentRim);

    const rakeFill = new THREE.DirectionalLight('#bae6fd', 0.95);
    rakeFill.position.set(-2.4, 1.8, 2.0);
    this.scene.add(rakeFill);

    // Matte Dark Studio Gym Floor + Subtle Architectural Grid
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(7, 48),
      new THREE.MeshStandardMaterial({ color: '#0c1220', roughness: 0.72, metalness: 0.22 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const grid = new THREE.GridHelper(6.5, 22, '#1e2c45', '#131d30');
    grid.position.y = 0.003;
    this.scene.add(grid);

    // Sculpted 3D X-Ray Male Athlete
    this.rig = createAthleticMaleRig({ castShadow: true, xrayDefault: this.xrayMode });
    this.scene.add(this.rig.root);

    // 3D Commercial Gym Equipment Studio
    this.equipStudio = createEquipmentStudio();
    this.scene.add(this.equipStudio.root);

    // 3D Strength-Path Ribbon & Force Vector Group
    this.vectorGroup = new THREE.Group();
    this.scene.add(this.vectorGroup);

    this.pathMesh = null;
    this.pathMat = new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.42 });
    this.pathOrbMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    this.pathOrb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 12), this.pathOrbMat);
    this.vectorGroup.add(this.pathOrb);

    this.driveArrow = createForceArrow3D('#00f0ff', 0.95);
    this.loadArrow = createForceArrow3D('#f43f5e', 0.85);
    this.vectorGroup.add(this.driveArrow.group, this.loadArrow.group);

    this.resizeObs = new ResizeObserver(() => this.handleResize());
    if (this.canvasEl.parentElement) this.resizeObs.observe(this.canvasEl.parentElement);
  }

  handleResize() {
    if (!this.canvasEl || !this.renderer) return;
    const rect = this.canvasEl.getBoundingClientRect();
    if (rect.width < 60 || rect.height < 60) return;
    this.camera.aspect = rect.width / rect.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(rect.width, rect.height, false);
  }

  rebindHUD({ phaseEl, emgValEl, tensionValEl, scrubberEl, viewLabelEl }) {
    this.phaseEl = phaseEl;
    this.emgValEl = emgValEl;
    this.tensionValEl = tensionValEl;
    this.scrubberEl = scrubberEl;
    this.viewLabelEl = viewLabelEl;
    this.lastLabel = '';
    this.lastEmgStr = '';
  }

  rebuildStrengthPathRibbon() {
    if (this.pathMesh) {
      this.vectorGroup.remove(this.pathMesh);
      this.pathMesh.geometry.dispose();
      this.pathMesh = null;
    }
    const pts = [];
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const f = evaluatePose3D(this.spec, i / steps);
      pts.push(f.loadPoint.clone());
    }
    // Only create tube if load actually moves > 4cm
    const span = pts[0].distanceTo(pts[steps]);
    if (span > 0.04) {
      const curve = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.TubeGeometry(curve, 32, 0.011, 8, false);
      this.pathMesh = new THREE.Mesh(geo, this.pathMat);
      this.vectorGroup.add(this.pathMesh);
    }
    this.pathStart = pts[0];
    this.pathEnd = pts[steps];
  }

  setExercise(animKey, peakEmg, activations = {}) {
    this.spec = ANIM_SPECS[animKey] || ANIM_SPECS['press-incline-db'];
    this.peakEmg = peakEmg || 90;
    this.activations = {};
    for (const [mId, pct] of Object.entries(activations)) {
      this.activations[mId] = Math.min(1, pct / 100);
    }
    this.u = 0.54;
    this.equipStudio.rebuildStatic(this.spec);
    this.rebuildStrengthPathRibbon();
    if (this.viewLabelEl && this.spec.label) {
      this.viewLabelEl.textContent = `3D STUDIO • ${this.spec.label.replace(/^(SIDE|FRONT|REAR) VIEW • /, '')}`;
    }
    this.setCameraPreset(this.camPreset, true);
    this.renderCurrent();
  }

  setCameraPreset(preset, smooth = true) {
    this.camPreset = preset;
    this.autoOrbit = preset === 'orbit';
    const isFront = this.spec?.mode === 'front';
    const center = new THREE.Vector3(0, 0.94, 0);

    let pos;
    if (preset === 'side') {
      pos = isFront ? new THREE.Vector3(3.05, 1.28, 0.5) : new THREE.Vector3(0.05, 1.26, 3.15);
    } else if (preset === 'front') {
      pos = isFront ? new THREE.Vector3(0.05, 1.26, 3.25) : new THREE.Vector3(2.95, 1.28, 0.4);
    } else {
      // 'threequarter' or 'orbit' cinema angle with generous headroom for overhead vectors!
      pos = isFront ? new THREE.Vector3(1.38, 1.46, 2.98) : new THREE.Vector3(1.75, 1.54, 2.80);
    }

    if (smooth) {
      this.camLerp = { start: this.camera.position.clone(), end: pos, t: 0 };
    } else {
      this.camera.position.copy(pos);
      this.controls.target.copy(center);
      this.controls.update();
    }
  }

  setXRayMode(flag) {
    this.xrayMode = flag;
    this.rig.setXRayMode(flag);
    this.realRig?.setXRayMode(flag);
    this.renderCurrent();
  }

  setShowVectors(flag) {
    this.showVectors = flag;
    this.vectorGroup.visible = flag;
    this.renderCurrent();
  }

  setPlaying(flag) {
    this.playing = flag;
    this.lastTs = null;
  }

  setSpeed(mult) {
    this.speed = mult;
  }

  scrubTo(u) {
    this.u = Math.max(0, Math.min(0.999, u));
    this.renderCurrent();
  }

  syncTheme() {
    this.renderCurrent();
  }

  renderCurrent() {
    if (!this.renderer || !this.spec) return;
    const theme = readTheme3D();
    const { p, phase, glow, dir } = evaluateRepCycle(this.u);

    // Sync accent lighting & 3D vector colors (ZERO orange!)
    this.accentRim.color.set(theme.bright);
    this.pathMat.color.set(theme.bright);
    this.driveArrow.material.color.set(theme.high);

    // 1. Evaluate 3D pose & apply to REAL rigged muscular 3D athlete (or fallback during initial load)
    const frame3D = evaluatePose3D(this.spec, p);
    const eqTypeNow = this.spec.equip?.type || '';
    const isRightUnilateral =
      eqTypeNow === 'front-side-cable' ||
      eqTypeNow === 'front-lean-post-db' ||
      eqTypeNow === 'front-single-high-cable' ||
      eqTypeNow === 'front-ankle-cable-abduct' ||
      eqTypeNow === 'front-ankle-cable-adduct' ||
      eqTypeNow === 'front-woodchop-cable' ||
      this.spec.label?.includes('BEHIND-BODY');

    if (this.realRig) {
      this.realRig.applyPose(frame3D.pose);
      this.realRig.updateMuscleHighlights({
        levels: this.activations,
        tensionWave: glow,
        elapsed: this.elapsed,
        themeColors: theme,
        xrayBoost: this.xrayMode ? 1.0 : 0.0,
        sideMask: isRightUnilateral ? -1 : 0
      });
    } else {
      this.rig.applyPose(frame3D.pose);
      this.rig.updateMuscleHighlights({
        levels: this.activations,
        tensionWave: glow,
        elapsed: this.elapsed,
        themeColors: theme
      });
    }

    // 3. Update 3D Gym Equipment
    this.equipStudio.updateDynamic(frame3D, theme);

    // 4. Update 3D Strength-Path Orb & Load/Drive Force Vectors
    this.vectorGroup.visible = this.showVectors;
    if (this.showVectors) {
      this.pathOrb.position.copy(frame3D.loadPoint);
      const orbScale = 0.85 + glow * 0.45;
      this.pathOrb.scale.setScalar(orbScale);

      // External Resistance Load Vector (gravity / cable / sled rail)
      this.loadArrow.update(frame3D.loadPoint, frame3D.resDir, 0.34);

      // Active Muscular Drive Vector along the tangent of the strength path!
      const pNext = evaluatePose3D(this.spec, Math.min(1, p + 0.05)).loadPoint;
      const pPrev = evaluatePose3D(this.spec, Math.max(0, p - 0.05)).loadPoint;
      const tangent = pNext.clone().sub(pPrev);
      if (tangent.lengthSq() > 1e-5) {
        tangent.normalize();
        const driveDir = dir < 0 ? tangent.clone() : tangent.clone();
        // During Concentric & Peak, drive vector blazes strongly along lift direction; during Eccentric it resists smoothly!
        const driveLen = 0.24 + glow * 0.24;
        this.driveArrow.update(frame3D.loadPoint, driveDir, driveLen);
      } else {
        this.driveArrow.update(frame3D.loadPoint, frame3D.resDir.clone().negate(), 0.28 + glow * 0.16);
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    // Efficient HUD Telemetry Updates
    if (this.phaseEl && phase !== this.lastLabel) {
      this.phaseEl.textContent = phase;
      this.lastLabel = phase;
    }
    if (this.emgValEl) {
      const liveStr = `${Math.round(this.peakEmg * (0.48 + glow * 0.52))}%`;
      if (liveStr !== this.lastEmgStr) {
        this.emgValEl.textContent = liveStr;
        this.lastEmgStr = liveStr;
      }
    }
    if (this.tensionValEl) {
      this.tensionValEl.style.width = `${Math.round(glow * 100)}%`;
    }
    if (this.scrubberEl && document.activeElement !== this.scrubberEl) {
      const val = String(Math.round(this.u * 100));
      if (this.scrubberEl.value !== val) this.scrubberEl.value = val;
    }
  }

  start() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    const loop = (ts) => {
      this.rafId = requestAnimationFrame(loop);
      const dt = this.lastTs !== null ? Math.min((ts - this.lastTs) / 1000, 0.05) : 0.016;
      this.lastTs = ts;
      this.elapsed += dt;

      if (this.playing) {
        this.u = (this.u + (dt * this.speed) / 3.4) % 1;
      }

      if (this.camLerp) {
        this.camLerp.t = Math.min(1, this.camLerp.t + dt * 2.6);
        const k = 1 - Math.pow(1 - this.camLerp.t, 3);
        this.camera.position.lerpVectors(this.camLerp.start, this.camLerp.end, k);
        this.targetDistance = this.camera.position.distanceTo(this.controls.target);
        if (this.camLerp.t >= 1) this.camLerp = null;
      } else {
        if (this.autoOrbit) {
          const offset = this.camera.position.clone().sub(this.controls.target);
          offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.45);
          this.camera.position.copy(offset).add(this.controls.target);
        }
        // Silky critically-damped exponential zoom in the 3D exercise cinema too!
        const offset = this.camera.position.clone().sub(this.controls.target);
        const curDist = offset.length();
        const nextDist = THREE.MathUtils.lerp(curDist, this.targetDistance, 1 - Math.exp(-9.5 * dt));
        if (Math.abs(nextDist - curDist) > 0.0004) {
          offset.setLength(nextDist);
          this.camera.position.copy(this.controls.target).add(offset);
        }
      }

      this.renderCurrent();
    };
    this.rafId = requestAnimationFrame(loop);
  }

  setPausedLoop(paused) {
    if (paused && this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    } else if (!paused && !this.rafId) {
      this.lastTs = null;
      this.start();
    }
  }
}
