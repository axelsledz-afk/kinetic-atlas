/**
 * KINETIC ATLAS — Retina HiDPI 60fps Canvas Biomechanics & Inverse-Kinematics Animator
 * Zero DOM thrashing, analytical 2-bone IK, grounded floor-anchored feet,
 * bioluminescent pulsing muscles synced to live accent theme, and smooth motion trails.
 */

import { ANIM_SPECS } from './animSpecs.js';

const DEG = Math.PI / 180;
const VW = 420;
const VH = 232;
const FLOOR_Y = 208;

// Anatomical segment lengths (proportional athletic silhouette)
const L_TORSO = 50;
const L_UARM = 31;
const L_FARM = 29;
const L_THIGH = 42;
const L_SHIN = 40;
const L_FOOT = 15;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function pt(p, deg, len) {
  const rad = deg * DEG;
  return { x: p.x + Math.cos(rad) * len, y: p.y + Math.sin(rad) * len };
}

function easeInOutCubic(x) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Exact 2-bone analytical Inverse Kinematics solver.
 * Guarantees joints never flip, never break bone lengths, and track straight bar/cable paths.
 */
function solve2BoneIK(a, b, L1, L2, bendDir = 1) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  let d = Math.hypot(dx, dy);
  const minD = Math.abs(L1 - L2) + 1;
  const maxD = L1 + L2 - 0.5;
  if (d < 0.001) d = minD;
  const clamped = Math.max(minD, Math.min(maxD, d));
  const cosA = Math.max(-1, Math.min(1, (L1 * L1 + clamped * clamped - L2 * L2) / (2 * L1 * clamped)));
  const base = Math.atan2(dy, dx);
  const ang = base + bendDir * Math.acos(cosA);
  return {
    x: a.x + Math.cos(ang) * L1,
    y: a.y + Math.sin(ang) * L1
  };
}

/**
 * Smooth physiological rep cycle:
 * 0.00–0.40 Eccentric (lowering to stretch)
 * 0.40–0.52 Loaded Stretch Pause
 * 0.52–0.85 Concentric (smooth athletic drive)
 * 0.85–1.00 Peak Contraction Squeeze
 */
export function evaluateRepCycle(u) {
  const t = ((u % 1) + 1) % 1;
  if (t < 0.40) {
    const k = easeInOutCubic(t / 0.40);
    return { p: 1 - k, phase: 'ECCENTRIC • STRETCH', glow: 0.40 + (1 - k) * 0.55 };
  }
  if (t < 0.52) {
    return { p: 0, phase: 'LOADED STRETCH', glow: 0.44 };
  }
  if (t < 0.85) {
    const k = easeInOutCubic((t - 0.52) / 0.33);
    return { p: k, phase: 'CONCENTRIC • DRIVE', glow: 0.44 + k * 0.56 };
  }
  return { p: 1, phase: 'PEAK CONTRACTION', glow: 1.0 };
}

function getThemeColors() {
  const s = getComputedStyle(document.documentElement);
  return {
    accent: s.getPropertyValue('--accent').trim() || '#06b6d4',
    bright: s.getPropertyValue('--accent-bright').trim() || '#22d3ee',
    deep: s.getPropertyValue('--accent-deep').trim() || '#0284c7',
    highStart: s.getPropertyValue('--heat-high-start').trim() || '#00f0ff',
    highEnd: s.getPropertyValue('--heat-high-end').trim() || '#0284c7'
  };
}

// ============================================================================
// Canvas Drawing Primitives (Sculpted Pearl-White Silhouette + Studio Steel)
// ============================================================================

function drawStageBackdrop(ctx, theme, u) {
  ctx.clearRect(0, 0, VW, VH);

  // Subtle ambient studio spotlight centered behind athlete
  const spot = ctx.createRadialGradient(VW / 2, VH * 0.52, 8, VW / 2, VH * 0.52, 165);
  spot.addColorStop(0, `${theme.accent}22`);
  spot.addColorStop(0.65, `${theme.deep}0a`);
  spot.addColorStop(1, 'rgba(9, 13, 22, 0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, VW, VH);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.045)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 24; x < VW; x += 24) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, VH);
  }
  for (let y = 24; y < VH; y += 24) {
    ctx.moveTo(0, y);
    ctx.lineTo(VW, y);
  }
  ctx.stroke();

  // Floor horizon line with subtle studio reflection
  const floorGrad = ctx.createLinearGradient(36, 0, VW - 36, 0);
  floorGrad.addColorStop(0, 'rgba(51, 65, 85, 0)');
  floorGrad.addColorStop(0.18, 'rgba(71, 85, 105, 0.65)');
  floorGrad.addColorStop(0.82, 'rgba(71, 85, 105, 0.65)');
  floorGrad.addColorStop(1, 'rgba(51, 65, 85, 0)');
  ctx.strokeStyle = floorGrad;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(32, FLOOR_Y);
  ctx.lineTo(VW - 32, FLOOR_Y);
  ctx.stroke();

  // Sleek hairline rep-phase progress bar along bottom edge
  ctx.fillStyle = 'rgba(148, 163, 184, 0.1)';
  ctx.fillRect(0, VH - 2.5, VW, 2.5);
  const progGrad = ctx.createLinearGradient(0, 0, VW * u, 0);
  progGrad.addColorStop(0, theme.deep);
  progGrad.addColorStop(1, theme.bright);
  ctx.fillStyle = progGrad;
  ctx.fillRect(0, VH - 2.5, VW * u, 2.5);
}

function drawGroundShadow(ctx, x, rx = 28) {
  const g = ctx.createRadialGradient(x, FLOOR_Y + 1, 2, x, FLOOR_Y + 1, rx);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, FLOOR_Y + 1.5, rx, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draws a perfectly smooth, convex tapered anatomical capsule between p1 and p2
 */
function drawCapsule(ctx, p1, p2, r1, r2, fill = '#f4f7fc', stroke = 'rgba(148, 163, 184, 0.45)') {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy);
  if (len < 0.5) {
    ctx.beginPath();
    ctx.arc(p1.x, p1.y, Math.max(r1, r2), 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    return;
  }
  const ang = Math.atan2(dy, dx);
  const perp = ang + Math.PI / 2;

  ctx.beginPath();
  ctx.arc(p1.x, p1.y, r1, perp, perp + Math.PI, false);
  ctx.arc(p2.x, p2.y, r2, perp + Math.PI, perp, false);
  ctx.closePath();

  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 0.85;
    ctx.stroke();
  }
}

/**
 * Draws a smooth curved torso spine between hip -> mid -> shoulder
 */
function drawCurvedTorso(ctx, hip, mid, shoulder, rHip = 10.5, rSh = 12.5) {
  drawCapsule(ctx, hip, mid, rHip, (rHip + rSh) * 0.48, '#f5f8fd', 'rgba(148, 163, 184, 0.38)');
  drawCapsule(ctx, mid, shoulder, (rHip + rSh) * 0.48, rSh, '#f7fafe', 'rgba(148, 163, 184, 0.38)');
}

function drawHead(ctx, p, r = 10.5) {
  const g = ctx.createRadialGradient(p.x - 3, p.y - 3, 2, p.x, p.y, r);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(1, '#e2e8f0');
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
}

/**
 * Draws a pulsing bioluminescent anatomical muscle belly directly aligned on a limb segment
 */
function drawMuscleGlow(ctx, p1, p2, frac, perpOffset, rx, ry, glow, theme) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  const ang = Math.atan2(dy, dx);
  const nx = -dy / len;
  const ny = dx / len;
  const cx = p1.x + dx * frac + nx * perpOffset;
  const cy = p1.y + dy * frac + ny * perpOffset;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);

  // Soft outer bioluminescent aura
  ctx.shadowColor = theme.bright;
  ctx.shadowBlur = 4 + glow * 11;

  const grad = ctx.createLinearGradient(-rx, -ry, rx, ry);
  grad.addColorStop(0, theme.highStart);
  grad.addColorStop(1, theme.highEnd);

  ctx.globalAlpha = 0.42 + glow * 0.56;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp inner highlight core at peak contraction
  if (glow > 0.65) {
    ctx.shadowBlur = 0;
    ctx.globalAlpha = (glow - 0.65) * 0.95;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.42, ry * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMuscleDot(ctx, x, y, r, glow, theme) {
  ctx.save();
  ctx.shadowColor = theme.bright;
  ctx.shadowBlur = 5 + glow * 11;
  const grad = ctx.createRadialGradient(x - 1, y - 1, 1, x, y, r);
  grad.addColorStop(0, theme.highStart);
  grad.addColorStop(1, theme.highEnd);
  ctx.globalAlpha = 0.45 + glow * 0.55;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMotionTrail(ctx, p1, p2, theme) {
  ctx.save();
  ctx.strokeStyle = theme.bright;
  ctx.globalAlpha = 0.24;
  ctx.lineWidth = 1.6;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = theme.bright;
  ctx.beginPath();
  ctx.arc(p1.x, p1.y, 2.2, 0, Math.PI * 2);
  ctx.arc(p2.x, p2.y, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ============================================================================
// Commercial Gym Equipment Renderers (Brushed Dark Steel + Accent Trim)
// ============================================================================

function drawRoundRect(ctx, x, y, w, h, r, fill, stroke = null, lw = 1.3) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function drawSteelLine(ctx, x1, y1, x2, y2, width = 8, color = '#263449', highlight = null) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  if (highlight) {
    ctx.strokeStyle = highlight;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
}

function drawBarbellPlate(ctx, x, y, r = 12, theme) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#172030';
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.beginPath();
  ctx.arc(x, y, r * 0.58, 0, Math.PI * 2);
  ctx.strokeStyle = theme.bright;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 1.3;
  ctx.stroke();

  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#cbd5e1';
  ctx.fill();
  ctx.restore();
}

function drawDumbbell(ctx, x, y, theme) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 5;
  drawRoundRect(ctx, x - 10, y - 5.5, 20, 11, 3.5, '#172030', '#64748b', 1.5);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = theme.bright;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 4.5, y - 4.5);
  ctx.lineTo(x - 4.5, y + 4.5);
  ctx.moveTo(x + 4.5, y - 4.5);
  ctx.lineTo(x + 4.5, y + 4.5);
  ctx.stroke();
  ctx.restore();
}

function drawCableColumn(ctx, ax, ay, tx, ty, theme) {
  const colX = ax > VW / 2 ? ax + 11 : ax - 11;
  drawRoundRect(ctx, colX - 5, 22, 10, FLOOR_Y - 22, 3, '#141d2c', '#334155', 1.2);
  drawRoundRect(ctx, colX - 8, ay - 7, 16, 14, 3, '#1f2c40', '#475569', 1.2);

  // Taut dynamic cable
  ctx.save();
  ctx.strokeStyle = theme.bright;
  ctx.lineWidth = 1.75;
  ctx.globalAlpha = 0.88;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(tx, ty);
  ctx.stroke();

  // Pulley wheel
  ctx.fillStyle = '#0c1320';
  ctx.strokeStyle = theme.bright;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(ax, ay, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Handle node
  ctx.fillStyle = theme.bright;
  ctx.beginPath();
  ctx.arc(tx, ty, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSideEquipmentBack(ctx, eq, pts, theme) {
  if (!eq) return;
  switch (eq.type) {
    case 'flat-bench':
      drawGroundShadow(ctx, 192, 66);
      drawRoundRect(ctx, 134, 158, 114, 12, 4, '#1b2638', '#475569', 1.3);
      drawRoundRect(ctx, 148, 170, 9, FLOOR_Y - 170, 2, '#141d2c');
      drawRoundRect(ctx, 224, 170, 9, FLOOR_Y - 170, 2, '#141d2c');
      break;
    case 'incline-bench':
      drawGroundShadow(ctx, 196, 58);
      drawSteelLine(ctx, 156, 122, 222, 166, 12, '#1f2c40', '#475569');
      drawRoundRect(ctx, 212, 164, 38, 10, 3, '#1b2638', '#475569', 1.2);
      drawRoundRect(ctx, 172, 138, 8, FLOOR_Y - 138, 2, '#141d2c');
      drawRoundRect(ctx, 232, 172, 8, FLOOR_Y - 172, 2, '#141d2c');
      break;
    case 'upright-bench':
      drawGroundShadow(ctx, 198, 42);
      drawRoundRect(ctx, 175, 104, 11, 66, 4, '#1b2638', '#475569', 1.3);
      drawRoundRect(ctx, 178, 166, 46, 10, 4, '#1b2638', '#475569', 1.3);
      drawRoundRect(ctx, 184, 176, 8, FLOOR_Y - 176, 2, '#141d2c');
      drawRoundRect(ctx, 212, 176, 8, FLOOR_Y - 176, 2, '#141d2c');
      break;
    case 'flat-seat-only':
      drawGroundShadow(ctx, 178, 40);
      drawRoundRect(ctx, 150, 168, 56, 10, 4, '#1b2638', '#475569', 1.3);
      drawRoundRect(ctx, 160, 178, 8, FLOOR_Y - 178, 2, '#141d2c');
      drawRoundRect(ctx, 192, 178, 8, FLOOR_Y - 178, 2, '#141d2c');
      break;
    case 'wrist-bench':
      drawGroundShadow(ctx, 182, 56);
      drawRoundRect(ctx, 136, 168, 44, 10, 4, '#1b2638', '#475569', 1.3);
      drawRoundRect(ctx, 148, 178, 8, FLOOR_Y - 178, 2, '#141d2c');
      drawRoundRect(ctx, 186, 146, 38, 10, 4, '#24334a', '#64748b', 1.3);
      drawRoundRect(ctx, 200, 156, 8, FLOOR_Y - 156, 2, '#141d2c');
      break;
    case 'prone-incline-bench':
      drawGroundShadow(ctx, 186, 48);
      drawSteelLine(ctx, 162, 164, 214, 114, 12, '#1f2c40', '#475569');
      drawRoundRect(ctx, 200, 130, 8, FLOOR_Y - 130, 2, '#141d2c');
      drawRoundRect(ctx, 164, 164, 8, FLOOR_Y - 164, 2, '#141d2c');
      break;
    case 'preacher-bench':
      drawGroundShadow(ctx, 184, 48);
      drawRoundRect(ctx, 142, 168, 40, 10, 4, '#1b2638', '#475569', 1.3);
      drawSteelLine(ctx, 192, 126, 220, 158, 13, '#24334a', '#64748b');
      drawRoundRect(ctx, 158, 178, 8, FLOOR_Y - 178, 2, '#141d2c');
      drawRoundRect(ctx, 206, 148, 8, FLOOR_Y - 148, 2, '#141d2c');
      break;
    case 'chest-row-machine':
      drawGroundShadow(ctx, 224, 78);
      drawRoundRect(ctx, 146, 160, 38, 10, 4, '#1b2638', '#475569', 1.3);
      drawSteelLine(ctx, 184, 154, 206, 110, 11, '#24334a', '#64748b');
      drawRoundRect(ctx, 202, 118, 8, FLOOR_Y - 118, 2, '#141d2c');
      drawRoundRect(ctx, 160, 170, 8, FLOOR_Y - 170, 2, '#141d2c');
      drawRoundRect(ctx, 286, 82, 12, FLOOR_Y - 82, 3, '#141d2c', '#334155', 1.2);
      drawSteelLine(ctx, 292, 92, pts.hand.x, pts.hand.y, 3.2, '#64748b');
      break;
    case 'seated-row-cable':
      drawGroundShadow(ctx, 196, 72);
      drawRoundRect(ctx, 132, 172, 106, 11, 4, '#1b2638', '#475569', 1.3);
      drawRoundRect(ctx, 144, 183, 8, FLOOR_Y - 183, 2, '#141d2c');
      drawRoundRect(ctx, 224, 183, 8, FLOOR_Y - 183, 2, '#141d2c');
      drawSteelLine(ctx, 238, 174, 258, 150, 6, '#475569');
      drawCableColumn(ctx, eq.ax, eq.ay, pts.hand.x, pts.hand.y, theme);
      break;
    case 'lat-pulldown':
      drawGroundShadow(ctx, 210, 54);
      drawRoundRect(ctx, 174, 168, 44, 10, 4, '#1b2638', '#475569', 1.3);
      drawRoundRect(ctx, 192, 178, 8, FLOOR_Y - 178, 2, '#141d2c');
      drawRoundRect(ctx, 212, 148, 22, 9, 4, '#24334a', '#64748b', 1.2);
      drawSteelLine(ctx, eq.ax, eq.ay, 322, eq.ay, 6, '#263449');
      drawRoundRect(ctx, 314, eq.ay, 12, FLOOR_Y - eq.ay, 3, '#141d2c', '#334155', 1.2);
      drawCableColumn(ctx, eq.ax, eq.ay, pts.hand.x, pts.hand.y, theme);
      break;
    case 'cable':
      drawCableColumn(ctx, eq.ax, eq.ay, pts.hand.x, pts.hand.y, theme);
      break;
    case 'cable-foot':
      drawCableColumn(ctx, eq.ax, eq.ay, pts.activeAnkle.x, pts.activeAnkle.y, theme);
      break;
    case 'cable-foot-seated':
      drawGroundShadow(ctx, 184, 54);
      drawRoundRect(ctx, 138, 160, 96, 10, 4, '#1b2638', '#475569', 1.3);
      drawRoundRect(ctx, 150, 170, 8, FLOOR_Y - 170, 2, '#141d2c');
      drawRoundRect(ctx, 218, 170, 8, FLOOR_Y - 170, 2, '#141d2c');
      drawCableColumn(ctx, eq.ax, eq.ay, pts.toe.x, pts.toe.y, theme);
      break;
    case 'tib-bar-bench':
      drawGroundShadow(ctx, 184, 54);
      drawRoundRect(ctx, 138, 160, 96, 10, 4, '#1b2638', '#475569', 1.3);
      drawRoundRect(ctx, 150, 170, 8, FLOOR_Y - 170, 2, '#141d2c');
      drawRoundRect(ctx, 218, 170, 8, FLOOR_Y - 170, 2, '#141d2c');
      break;
    case 'split-squat-bench':
      drawGroundShadow(ctx, 134, 34);
      drawRoundRect(ctx, 112, 162, 44, 12, 4, '#1b2638', '#475569', 1.3);
      drawRoundRect(ctx, 128, 174, 9, FLOOR_Y - 174, 2, '#141d2c');
      break;
    case 'sissy-pad':
      drawRoundRect(ctx, 184, FLOOR_Y - 16, 46, 16, 4, '#1b2638', '#475569', 1.3);
      ctx.beginPath();
      ctx.arc(214, FLOOR_Y - 26, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#24334a';
      ctx.fill();
      ctx.strokeStyle = theme.bright;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      break;
    default:
      break;
  }
}

function drawSideEquipmentFront(ctx, eq, pts, theme) {
  if (!eq) return;
  const load = eq.load || eq.type;
  if (load === 'barbell') drawBarbellPlate(ctx, pts.handEnd.x, pts.handEnd.y, 12, theme);
  else if (load === 'dumbbell') drawDumbbell(ctx, pts.handEnd.x, pts.handEnd.y, theme);
  else if (load === 'barbell-back') drawBarbellPlate(ctx, pts.shoulder.x - 4, pts.shoulder.y - 4, 13, theme);
  else if (load === 'barbell-front') drawBarbellPlate(ctx, pts.shoulder.x + 10, pts.shoulder.y - 4, 13, theme);
  else if (load === 'kettlebell-foot') drawBarbellPlate(ctx, pts.toe.x + 2, pts.toe.y + 8, 8, theme);
  else if (eq.type === 'tib-bar-bench') drawBarbellPlate(ctx, pts.toe.x + 7, pts.toe.y + 4, 10, theme);
  else if (eq.type === 'lat-pulldown') {
    drawSteelLine(ctx, pts.hand.x - 10, pts.hand.y, pts.hand.x + 10, pts.hand.y, 3.6, '#cbd5e1');
  }
}

function drawSideFigure(ctx, pts, activeSet, glow, theme) {
  const { hip, midTorso, shoulder, head, elbow, hand, handEnd, knee, ankle, toe, farLeg } = pts;

  // Far leg (depth shading)
  ctx.save();
  ctx.globalAlpha = 0.44;
  if (farLeg) {
    drawCapsule(ctx, farLeg.hip, farLeg.knee, 9.2, 6.8, '#cbd5e1', null);
    drawCapsule(ctx, farLeg.knee, farLeg.ankle, 6.6, 4.5, '#cbd5e1', null);
    drawCapsule(ctx, farLeg.ankle, farLeg.toe, 4.4, 3.4, '#cbd5e1', null);
  } else {
    const off = { x: -4, y: 2 };
    const shift = (q) => ({ x: q.x + off.x, y: q.y + off.y });
    drawCapsule(ctx, shift(hip), shift(knee), 9.2, 6.8, '#cbd5e1', null);
    drawCapsule(ctx, shift(knee), shift(ankle), 6.6, 4.5, '#cbd5e1', null);
    drawCapsule(ctx, shift(ankle), shift(toe), 4.4, 3.4, '#cbd5e1', null);
  }
  ctx.restore();

  // Near leg
  drawCapsule(ctx, hip, knee, 10.2, 7.4, '#edf2f9');
  drawCapsule(ctx, knee, ankle, 7.0, 4.7, '#edf2f9');
  drawCapsule(ctx, ankle, toe, 4.6, 3.5, '#edf2f9');

  // Torso & head
  if (midTorso) {
    drawCurvedTorso(ctx, hip, midTorso, shoulder, 10.6, 12.2);
  } else {
    drawCapsule(ctx, hip, shoulder, 10.6, 12.4, '#f5f8fd');
  }
  drawHead(ctx, head, 10.4);

  // Body & Leg active muscle overlays
  if (activeSet.has('chest')) drawMuscleGlow(ctx, hip, shoulder, 0.72, 6.5, 11, 5.2, glow, theme);
  if (activeSet.has('upper-back')) drawMuscleGlow(ctx, hip, shoulder, 0.72, -6.5, 12, 5.2, glow, theme);
  if (activeSet.has('lats')) drawMuscleGlow(ctx, hip, shoulder, 0.56, -6.5, 14, 5.4, glow, theme);
  if (activeSet.has('traps')) drawMuscleGlow(ctx, shoulder, head, 0.36, -4, 8.5, 4.6, glow, theme);
  if (activeSet.has('lower-back')) drawMuscleGlow(ctx, hip, shoulder, 0.26, -6.5, 10, 4.8, glow, theme);
  if (activeSet.has('abs') || activeSet.has('obliques')) drawMuscleGlow(ctx, hip, shoulder, 0.42, 6.5, 14, 5.2, glow, theme);
  if (activeSet.has('glutes')) drawMuscleGlow(ctx, hip, knee, 0.14, -7.2, 10.5, 7.0, glow, theme);
  if (activeSet.has('hip-flexors')) drawMuscleGlow(ctx, hip, knee, 0.22, 6.2, 8.5, 4.5, glow, theme);
  if (activeSet.has('quads')) drawMuscleGlow(ctx, hip, knee, 0.52, 5.8, 14, 5.4, glow, theme);
  if (activeSet.has('hamstrings')) drawMuscleGlow(ctx, hip, knee, 0.52, -5.8, 14, 5.0, glow, theme);
  if (activeSet.has('calves')) drawMuscleGlow(ctx, knee, ankle, 0.42, -5.2, 11.5, 4.4, glow, theme);
  if (activeSet.has('tibialis')) drawMuscleGlow(ctx, knee, ankle, 0.48, 4.5, 11, 3.6, glow, theme);

  // Near arm (drawn over torso)
  drawCapsule(ctx, shoulder, elbow, 7.0, 5.4, '#f8fafd');
  drawCapsule(ctx, elbow, handEnd, 5.2, 3.8, '#f8fafd');

  // Arm & Shoulder active muscle overlays
  if (activeSet.has('biceps')) drawMuscleGlow(ctx, shoulder, elbow, 0.52, -3.5, 9.5, 3.8, glow, theme);
  if (activeSet.has('triceps')) drawMuscleGlow(ctx, shoulder, elbow, 0.50, 3.8, 10, 3.8, glow, theme);
  if (activeSet.has('forearms')) drawMuscleGlow(ctx, elbow, hand, 0.45, -1.6, 9.5, 3.4, glow, theme);
  if (activeSet.has('delts')) drawMuscleDot(ctx, shoulder.x, shoulder.y, 7.0, glow, theme);
}

// ============================================================================
// BIOMECHANICAL SOLVERS
// ============================================================================

function renderGroundedSide(ctx, spec, p, glow, theme) {
  const s = spec.start;
  const e = spec.end;
  const ankle = { x: spec.footX, y: FLOOR_Y - 4 };
  const toe = { x: ankle.x + L_FOOT, y: FLOOR_Y - 3.5 };

  const shinA = lerp(s.shin, e.shin, p);
  const thighA = lerp(s.thigh, e.thigh, p);
  const torsoA = lerp(s.torso, e.torso, p);
  const lift = lerp(s.shoulderLift || 0, e.shoulderLift || 0, p);

  const knee = pt(ankle, shinA, L_SHIN);
  const hip = pt(knee, thighA, L_THIGH);
  const shRaw = pt(hip, torsoA, L_TORSO);
  const shoulder = { x: shRaw.x, y: shRaw.y + lift };
  const head = pt(shoulder, torsoA, 19);

  let elbow, hand, handEnd;
  let trail = null;
  if (spec.armIK) {
    const hStart = { x: spec.armIK.start[0], y: spec.armIK.start[1] };
    const hEnd = { x: spec.armIK.end[0], y: spec.armIK.end[1] };
    hand = { x: lerp(hStart.x, hEnd.x, p), y: lerp(hStart.y, hEnd.y, p) };
    elbow = solve2BoneIK(shoulder, hand, L_UARM, L_FARM, spec.armIK.bend ?? 1);
    handEnd = hand;
    trail = [hStart, hEnd];
  } else {
    const uA = lerp(s.uArm, e.uArm, p);
    const fA = lerp(s.fArm, e.fArm, p);
    elbow = pt(shoulder, uA, L_UARM);
    hand = pt(elbow, fA, L_FARM);
    handEnd = hand;
  }

  // Far / Staggered / Split-Squat rear leg or free kicking leg
  let farLeg = null;
  let activeAnkle = ankle;
  let nearKnee = knee, nearAnkle = ankle, nearToe = toe;

  if (spec.rearBenchFoot) {
    const rAnkle = { x: spec.rearBenchFoot[0], y: spec.rearBenchFoot[1] };
    const rKnee = solve2BoneIK(hip, rAnkle, L_THIGH, L_SHIN, -1);
    farLeg = { hip, knee: rKnee, ankle: rAnkle, toe: { x: rAnkle.x - 10, y: rAnkle.y + 4 } };
  } else if (spec.staggerRearFootX) {
    const rAnkle = { x: spec.staggerRearFootX, y: FLOOR_Y - 4 };
    const rKnee = solve2BoneIK(hip, rAnkle, L_THIGH, L_SHIN, -1);
    farLeg = { hip, knee: rKnee, ankle: rAnkle, toe: { x: rAnkle.x + L_FOOT, y: FLOOR_Y - 3.5 } };
  } else if (s.freeLeg) {
    // Stance leg becomes far leg, sweeping cable leg becomes near foreground leg!
    farLeg = { hip, knee, ankle, toe };
    const ft = lerp(s.freeLeg.thigh, e.freeLeg.thigh, p);
    const fs = lerp(s.freeLeg.shin, e.freeLeg.shin, p);
    nearKnee = pt(hip, ft, L_THIGH);
    nearAnkle = pt(nearKnee, fs, L_SHIN);
    nearToe = pt(nearAnkle, fs - 80, L_FOOT);
    activeAnkle = nearAnkle;
  }

  drawGroundShadow(ctx, spec.footX + 6, 34);
  if (trail) drawMotionTrail(ctx, trail[0], trail[1], theme);
  const pts = { hip, shoulder, head, elbow, hand, handEnd, knee: nearKnee, ankle: nearAnkle, toe: nearToe, farLeg, activeAnkle };
  drawSideEquipmentBack(ctx, spec.equip, pts, theme);
  drawSideFigure(ctx, pts, new Set(spec.muscles), glow, theme);
  drawSideEquipmentFront(ctx, spec.equip, pts, theme);
}

function renderBenchSide(ctx, spec, p, glow, theme) {
  const hip = { x: spec.hip[0], y: spec.hip[1] };
  const shoulder = pt(hip, spec.torso, L_TORSO);
  const head = pt(shoulder, spec.torso, 18);

  // Feet solidly planted on floor
  const ankle = { x: hip.x + 38, y: FLOOR_Y - 4 };
  const knee = solve2BoneIK(hip, ankle, L_THIGH, L_SHIN, -1);
  const toe = { x: ankle.x + L_FOOT, y: FLOOR_Y - 3.5 };

  let elbow, hand, handEnd;
  let trail = null;
  if (spec.armIK) {
    const hStart = { x: spec.armIK.start[0], y: spec.armIK.start[1] };
    const hEnd = { x: spec.armIK.end[0], y: spec.armIK.end[1] };
    hand = { x: lerp(hStart.x, hEnd.x, p), y: lerp(hStart.y, hEnd.y, p) };
    elbow = solve2BoneIK(shoulder, hand, L_UARM, L_FARM, spec.armIK.bend ?? 1);
    handEnd = hand;
    trail = [hStart, hEnd];
  } else {
    const uA = lerp(spec.armAngles.uStart, spec.armAngles.uEnd, p);
    const fA = lerp(spec.armAngles.fStart, spec.armAngles.fEnd, p);
    elbow = pt(shoulder, uA, L_UARM);
    hand = pt(elbow, fA, L_FARM);
    handEnd = hand;
  }

  const pts = { hip, shoulder, head, elbow, hand, handEnd, knee, ankle, toe };
  drawSideEquipmentBack(ctx, spec.equip, pts, theme);
  if (trail) drawMotionTrail(ctx, trail[0], trail[1], theme);
  drawSideFigure(ctx, pts, new Set(spec.muscles), glow, theme);
  drawSideEquipmentFront(ctx, spec.equip, pts, theme);
}

function renderDipSide(ctx, spec, p, glow, theme) {
  const hand = { x: spec.hand[0], y: spec.hand[1] };
  const shoulder = {
    x: lerp(spec.shoulderStart[0], spec.shoulderEnd[0], p),
    y: lerp(spec.shoulderStart[1], spec.shoulderEnd[1], p)
  };
  const elbow = solve2BoneIK(shoulder, hand, L_UARM, L_FARM, 1);
  const hip = pt(shoulder, spec.torso + 180, L_TORSO);
  const head = pt(shoulder, spec.torso, 18);
  const knee = pt(hip, 84, L_THIGH * 0.92);
  const ankle = pt(knee, 146, L_SHIN * 0.85);
  const toe = pt(ankle, 120, 12);

  // Dip station bars & uprights
  drawGroundShadow(ctx, 208, 46);
  drawRoundRect(ctx, 180, 136, 8, FLOOR_Y - 136, 2, '#141d2c');
  drawRoundRect(ctx, 234, 136, 8, FLOOR_Y - 136, 2, '#141d2c');
  drawSteelLine(ctx, 174, 136, 246, 136, 5.5, '#475569', '#94a3b8');
  drawMotionTrail(ctx, { x: spec.shoulderStart[0], y: spec.shoulderStart[1] }, { x: spec.shoulderEnd[0], y: spec.shoulderEnd[1] }, theme);

  const pts = { hip, shoulder, head, elbow, hand, handEnd: hand, knee, ankle, toe };
  drawSideFigure(ctx, pts, new Set(spec.muscles), glow, theme);
  // Hand grip over bar
  ctx.fillStyle = theme.bright;
  ctx.beginPath();
  ctx.arc(hand.x, hand.y, 4, 0, Math.PI * 2);
  ctx.fill();
}

function renderSeatedSide(ctx, spec, p, glow, theme) {
  const hip = { x: spec.hip[0], y: spec.hip[1] };
  const torsoA = spec.torsoStart !== undefined ? lerp(spec.torsoStart, spec.torsoEnd, p) : spec.torso;
  const shoulder = pt(hip, torsoA, L_TORSO);
  const head = pt(shoulder, torsoA, 18);

  const thA = spec.thighStart !== undefined ? lerp(spec.thighStart, spec.thighEnd, p) : spec.thigh;
  const shA = spec.shinStart !== undefined ? lerp(spec.shinStart, spec.shinEnd, p) : spec.shin;
  const knee = pt(hip, thA, L_THIGH);
  const ankle = pt(knee, shA, L_SHIN);
  const ftA = spec.footStart !== undefined ? lerp(spec.footStart, spec.footEnd, p) : (shA > 140 ? 120 : 0);
  const toe = pt(ankle, ftA, L_FOOT);

  let farLeg = null;
  if (spec.stanceLeg) {
    const fk = pt(hip, spec.stanceLeg.thigh, L_THIGH);
    const fa = pt(fk, spec.stanceLeg.shin, L_SHIN);
    farLeg = { hip, knee: fk, ankle: fa, toe: pt(fa, 0, L_FOOT) };
  }

  let elbow, hand, handEnd;
  let trail = null;
  if (spec.armIK) {
    const hStart = { x: spec.armIK.start[0], y: spec.armIK.start[1] };
    const hEnd = { x: spec.armIK.end[0], y: spec.armIK.end[1] };
    hand = { x: lerp(hStart.x, hEnd.x, p), y: lerp(hStart.y, hEnd.y, p) };
    elbow = solve2BoneIK(shoulder, hand, L_UARM, L_FARM, spec.armIK.bend ?? 1);
    handEnd = hand;
    trail = [hStart, hEnd];
  } else {
    const a = spec.armAngles;
    const uA = lerp(a.uStart, a.uEnd, p);
    const fA = lerp(a.fStart, a.fEnd, p);
    elbow = pt(shoulder, uA, L_UARM);
    hand = pt(elbow, fA, L_FARM);
    handEnd = a.handStart !== undefined ? pt(hand, lerp(a.handStart, a.handEnd, p), 11) : hand;
  }

  const pts = { hip, shoulder, head, elbow, hand, handEnd, knee, ankle, toe, farLeg };
  drawSideEquipmentBack(ctx, spec.equip, pts, theme);
  if (trail) drawMotionTrail(ctx, trail[0], trail[1], theme);
  drawSideFigure(ctx, pts, new Set(spec.muscles), glow, theme);
  drawSideEquipmentFront(ctx, spec.equip, pts, theme);
}

function renderMachineLeg(ctx, spec, p, glow, theme) {
  const active = new Set(spec.muscles);

  if (spec.subtype === 'hip-thrust') {
    // Upper back anchored on bench edge; feet 100% locked on floor; hips drive up to full horizontal bridge
    const sh = { x: 162, y: 152 };
    const ankle = { x: 266, y: FLOOR_Y - 4 };
    const toe = { x: ankle.x + L_FOOT, y: FLOOR_Y - 3.5 };
    const torsoA = lerp(38, 0, p); // hip is right/down from shoulder -> horizontal!
    const hip = pt(sh, torsoA, L_TORSO);
    const knee = solve2BoneIK(hip, ankle, L_THIGH, L_SHIN, -1);
    const head = pt(sh, torsoA + 180 - lerp(12, 0, p), 17);
    const elbow = pt(sh, torsoA + 25, L_UARM * 0.85);
    const hand = { x: hip.x - 4, y: hip.y - 6 };

    drawGroundShadow(ctx, 138, 36);
    drawGroundShadow(ctx, 270, 22);
    drawRoundRect(ctx, 114, 152, 54, FLOOR_Y - 152, 6, '#1b2638', '#475569', 1.3);
    drawMotionTrail(ctx, pt(sh, 38, L_TORSO), pt(sh, 0, L_TORSO), theme);
    drawSideFigure(ctx, { hip, shoulder: sh, head, elbow, hand, handEnd: hand, knee, ankle, toe }, active, glow, theme);
    drawBarbellPlate(ctx, hip.x + 2, hip.y - 8, 13, theme);
    return;
  }

  if (spec.subtype === 'hack-squat') {
    // Feet locked on 45° footplate; sled slides smoothly along 45° track; 2-Bone Leg IK solves exact knee!
    const ankle = { x: 238, y: FLOOR_Y - 12 };
    const toe = pt(ankle, 42, 13);
    const hipStart = { x: 174, y: 162 };
    const hipEnd = { x: 204, y: 132 };
    const hip = { x: lerp(hipStart.x, hipEnd.x, p), y: lerp(hipStart.y, hipEnd.y, p) };
    const shoulder = pt(hip, -135, L_TORSO);
    const head = pt(shoulder, -135, 17);
    const knee = solve2BoneIK(hip, ankle, L_THIGH, L_SHIN, -1);
    const elbow = pt(shoulder, -110, 24);
    const hand = pt(elbow, -62, 20);

    drawGroundShadow(ctx, 210, 68);
    // 45° rails + footplate
    drawSteelLine(ctx, 116, 70, 232, FLOOR_Y - 4, 6, '#24334a', '#475569');
    drawSteelLine(ctx, 222, FLOOR_Y - 2, 266, 172, 8, '#334155', '#64748b');
    // Moving back sled
    drawSteelLine(ctx, hip.x - 10, hip.y + 8, shoulder.x - 10, shoulder.y + 8, 12, '#1f2c40', '#64748b');
    drawMotionTrail(ctx, hipStart, hipEnd, theme);
    drawSideFigure(ctx, { hip, shoulder, head, elbow, hand, handEnd: hand, knee, ankle, toe }, active, glow, theme);
    drawBarbellPlate(ctx, shoulder.x - 14, shoulder.y + 12, 11, theme);
    return;
  }

  if (spec.subtype === 'leg-press' || spec.subtype === 'calf-leg-press' || spec.subtype === 'calf-bent-knee') {
    const hip = { x: 152, y: 172 };
    const shoulder = pt(hip, -136, L_TORSO);
    const head = pt(shoulder, -136, 17);
    const elbow = pt(shoulder, 102, 26);
    const hand = pt(elbow, 34, 24);

    let ankle, knee, toe;
    if (spec.subtype === 'leg-press') {
      const aStart = { x: 200, y: 142 };
      const aEnd = { x: 234, y: 112 };
      ankle = { x: lerp(aStart.x, aEnd.x, p), y: lerp(aStart.y, aEnd.y, p) };
      knee = solve2BoneIK(hip, ankle, L_THIGH, L_SHIN, -1);
      toe = pt(ankle, -45, 14);
      drawMotionTrail(ctx, aStart, aEnd, theme);
    } else if (spec.subtype === 'calf-leg-press') {
      const aBase = { x: 226, y: 118 };
      const push = lerp(-6, 7, p);
      ankle = { x: aBase.x + push, y: aBase.y - push };
      knee = solve2BoneIK(hip, ankle, L_THIGH, L_SHIN, -1);
      toe = pt(ankle, lerp(-76, -24, p), 15);
    } else {
      // bent-knee soleus leg press
      const aBase = { x: 206, y: 136 };
      const push = lerp(-5, 6, p);
      ankle = { x: aBase.x + push, y: aBase.y - push };
      knee = solve2BoneIK(hip, ankle, L_THIGH, L_SHIN, -1);
      toe = pt(ankle, lerp(-72, -20, p), 15);
    }

    drawGroundShadow(ctx, 174, 64);
    drawSteelLine(ctx, 108, 134, 152, 180, 12, '#1f2c40', '#475569');
    drawRoundRect(ctx, 148, 178, 38, 10, 4, '#1b2638', '#475569', 1.2);
    drawSteelLine(ctx, 174, 182, 294, 66, 5, '#24334a');
    // Sled plate glued right to foot
    drawSteelLine(ctx, toe.x + 6, toe.y - 22, toe.x + 30, toe.y + 20, 8, '#475569', '#94a3b8');
    drawSideFigure(ctx, { hip, shoulder, head, elbow, hand, handEnd: hand, knee, ankle, toe }, active, glow, theme);
    drawBarbellPlate(ctx, toe.x + 28, toe.y - 4, 12, theme);
    return;
  }

  if (spec.subtype === 'leg-extension') {
    const hip = { x: 176, y: 154 };
    const shoulder = pt(hip, -108, L_TORSO);
    const head = pt(shoulder, -108, 17);
    const knee = pt(hip, 4, L_THIGH);
    const shinA = lerp(104, 2, p);
    const ankle = pt(knee, shinA, L_SHIN);
    const toe = pt(ankle, shinA - 86, L_FOOT);
    const elbow = pt(shoulder, 88, 28);
    const hand = pt(elbow, 28, 22);

    drawGroundShadow(ctx, 184, 50);
    drawSteelLine(ctx, 154, 104, 172, 158, 12, '#1f2c40', '#475569');
    drawRoundRect(ctx, 160, 158, 60, 10, 4, '#1b2638', '#475569', 1.3);
    drawRoundRect(ctx, 176, 168, 10, FLOOR_Y - 168, 2, '#141d2c');
    drawSteelLine(ctx, knee.x, knee.y, ankle.x, ankle.y, 4, '#475569');
    drawSideFigure(ctx, { hip, shoulder, head, elbow, hand, handEnd: hand, knee, ankle, toe }, active, glow, theme);
    ctx.beginPath();
    ctx.arc(ankle.x + 5, ankle.y - 2, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#24334a';
    ctx.fill();
    ctx.strokeStyle = theme.bright;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    return;
  }

  if (spec.subtype === 'seated-leg-curl') {
    const hip = { x: 176, y: 152 };
    const shoulder = pt(hip, -94, L_TORSO);
    const head = pt(shoulder, -94, 17);
    const knee = pt(hip, 4, L_THIGH);
    const shinA = lerp(6, 114, p);
    const ankle = pt(knee, shinA, L_SHIN);
    const toe = pt(ankle, shinA - 86, L_FOOT);
    const elbow = pt(shoulder, 86, 28);
    const hand = pt(elbow, 24, 22);

    drawGroundShadow(ctx, 184, 50);
    drawRoundRect(ctx, 154, 100, 12, 56, 4, '#1b2638', '#475569', 1.3);
    drawRoundRect(ctx, 162, 156, 58, 10, 4, '#1b2638', '#475569', 1.3);
    drawRoundRect(ctx, 178, 166, 10, FLOOR_Y - 166, 2, '#141d2c');
    drawSteelLine(ctx, knee.x, knee.y, ankle.x, ankle.y, 4, '#475569');
    drawSideFigure(ctx, { hip, shoulder, head, elbow, hand, handEnd: hand, knee, ankle, toe }, active, glow, theme);
    // Thigh hold-down pad & moving ankle roller
    drawRoundRect(ctx, 188, 136, 24, 9, 4, '#24334a', '#64748b', 1.3);
    ctx.beginPath();
    ctx.arc(ankle.x - 4, ankle.y + 4, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#24334a';
    ctx.fill();
    ctx.strokeStyle = theme.bright;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    return;
  }

  if (spec.subtype === 'lying-leg-curl') {
    const hip = { x: 204, y: 162 };
    const shoulder = pt(hip, -172, L_TORSO);
    const head = pt(shoulder, -172, 17);
    const knee = pt(hip, 6, L_THIGH);
    const shinA = lerp(8, -110, p);
    const ankle = pt(knee, shinA, L_SHIN);
    const toe = pt(ankle, shinA - 84, L_FOOT);
    const elbow = pt(shoulder, 134, 24);
    const hand = pt(elbow, 162, 22);

    drawGroundShadow(ctx, 192, 68);
    drawRoundRect(ctx, 132, 168, 118, 11, 4, '#1b2638', '#475569', 1.3);
    drawRoundRect(ctx, 148, 179, 9, FLOOR_Y - 179, 2, '#141d2c');
    drawRoundRect(ctx, 228, 179, 9, FLOOR_Y - 179, 2, '#141d2c');
    drawSteelLine(ctx, knee.x, knee.y, ankle.x, ankle.y, 4, '#475569');
    drawSideFigure(ctx, { hip, shoulder, head, elbow, hand, handEnd: hand, knee, ankle, toe }, active, glow, theme);
    ctx.beginPath();
    ctx.arc(ankle.x - 2, ankle.y - 5, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#24334a';
    ctx.fill();
    ctx.strokeStyle = theme.bright;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    return;
  }

  if (spec.subtype === 'calf-standing' || spec.subtype === 'calf-smith') {
    // Forefoot pinned firmly on raised calf block; heel drops deep below block and drives high!
    const toe = { x: 218, y: FLOOR_Y - 16 };
    const heelY = lerp(FLOOR_Y - 6, FLOOR_Y - 29, p);
    const ankle = { x: 204, y: heelY };
    const knee = { x: 204, y: heelY - L_SHIN };
    const hip = { x: 204, y: knee.y - L_THIGH };
    const shoulder = { x: 204, y: hip.y - L_TORSO };
    const head = { x: 204, y: shoulder.y - 18 };
    const elbow = pt(shoulder, spec.subtype === 'calf-smith' ? 68 : -112, 24);
    const hand = pt(elbow, spec.subtype === 'calf-smith' ? -110 : -68, 22);

    drawGroundShadow(ctx, 212, 34);
    drawRoundRect(ctx, 208, FLOOR_Y - 14, 30, 14, 3, '#24334a', '#64748b', 1.3);
    if (spec.subtype === 'calf-standing') {
      drawRoundRect(ctx, 150, 38, 10, FLOOR_Y - 38, 3, '#141d2c', '#334155', 1.2);
      drawSteelLine(ctx, 158, shoulder.y - 6, shoulder.x + 8, shoulder.y - 6, 8, '#475569');
    } else {
      ctx.save();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(204, 20);
      ctx.lineTo(204, FLOOR_Y);
      ctx.stroke();
      ctx.restore();
    }
    drawSideFigure(ctx, { hip, shoulder, head, elbow, hand, handEnd: hand, knee, ankle, toe }, active, glow, theme);
    if (spec.subtype === 'calf-smith') drawBarbellPlate(ctx, shoulder.x - 3, shoulder.y - 3, 12, theme);
    return;
  }

  if (spec.subtype === 'calf-seated') {
    const hip = { x: 174, y: 158 };
    const shoulder = pt(hip, -90, L_TORSO);
    const head = pt(shoulder, -90, 17);
    const toe = { x: 226, y: FLOOR_Y - 16 };
    const heelY = lerp(FLOOR_Y - 6, FLOOR_Y - 28, p);
    const ankle = { x: 214, y: heelY };
    const knee = { x: 214, y: heelY - L_SHIN };
    const elbow = pt(shoulder, 70, 26);
    const hand = pt(elbow, 18, 24);

    drawGroundShadow(ctx, 204, 58);
    drawRoundRect(ctx, 152, 164, 42, 10, 4, '#1b2638', '#475569', 1.3);
    drawRoundRect(ctx, 166, 174, 8, FLOOR_Y - 174, 2, '#141d2c');
    drawRoundRect(ctx, 218, FLOOR_Y - 14, 28, 14, 3, '#24334a', '#64748b', 1.3);
    drawRoundRect(ctx, 256, 152, 12, FLOOR_Y - 152, 3, '#141d2c');
    drawSteelLine(ctx, 262, 156, knee.x, knee.y - 10, 5, '#475569');
    drawSideFigure(ctx, { hip, shoulder, head, elbow, hand, handEnd: hand, knee, ankle, toe }, active, glow, theme);
    drawRoundRect(ctx, knee.x - 14, knee.y - 15, 24, 10, 4, '#24334a', '#64748b', 1.3);
    drawBarbellPlate(ctx, knee.x + 26, knee.y - 10, 10, theme);
    return;
  }

  if (spec.subtype === 'standing-tib') {
    // Heels planted firmly on floor; back leaning against wall; toes pull strongly up toward shins!
    const ankle = { x: 214, y: FLOOR_Y - 4 };
    const knee = pt(ankle, -106, L_SHIN);
    const hip = pt(knee, -106, L_THIGH);
    const shoulder = pt(hip, -94, L_TORSO);
    const head = pt(shoulder, -94, 17);
    const toe = pt(ankle, lerp(4, -38, p), L_FOOT + 2);
    const elbow = pt(shoulder, 88, 28);
    const hand = pt(elbow, 84, 26);

    drawGroundShadow(ctx, 214, 26);
    drawRoundRect(ctx, 164, 26, 12, FLOOR_Y - 26, 2, '#141d2c', '#334155', 1.3);
    drawSideFigure(ctx, { hip, shoulder, head, elbow, hand, handEnd: hand, knee, ankle, toe }, active, glow, theme);
  }
}

function renderCoreSide(ctx, spec, p, glow, theme) {
  const active = new Set(spec.muscles);

  if (spec.subtype === 'cable-crunch') {
    // Knees anchored on floor; hips frozen above knees; segmented spine flexes cleanly forward!
    const knee = { x: 184, y: FLOOR_Y - 5 };
    const ankle = { x: 144, y: FLOOR_Y - 5 };
    const toe = { x: 138, y: FLOOR_Y - 14 };
    const hip = { x: 184, y: knee.y - L_THIGH };
    const lowerSpineA = lerp(-76, -24, p);
    const upperSpineA = lerp(-72, 16, p);
    const midTorso = pt(hip, lowerSpineA, L_TORSO * 0.5);
    const shoulder = pt(midTorso, upperSpineA, L_TORSO * 0.52);
    const head = pt(shoulder, upperSpineA + 8, 17);
    const elbow = pt(shoulder, upperSpineA + 58, 24);
    const hand = { x: head.x + 6, y: head.y + 4 };

    drawGroundShadow(ctx, 174, 42);
    drawCableColumn(ctx, 336, 34, hand.x, hand.y, theme);
    drawSideFigure(ctx, { hip, midTorso, shoulder, head, elbow, hand, handEnd: hand, knee, ankle, toe }, active, glow, theme);
    return;
  }

  if (spec.subtype === 'decline-crunch') {
    const hip = { x: 204, y: 162 };
    const knee = pt(hip, -16, L_THIGH);
    const ankle = pt(knee, 62, L_SHIN);
    const toe = pt(ankle, -24, 13);
    const lowerA = lerp(-158, -110, p);
    const upperA = lerp(-162, -74, p);
    const midTorso = pt(hip, lowerA, L_TORSO * 0.5);
    const shoulder = pt(midTorso, upperA, L_TORSO * 0.52);
    const head = pt(shoulder, upperA + 10, 17);
    const elbow = pt(shoulder, upperA + 125, 22);
    const hand = pt(midTorso, upperA + 86, 12);

    drawGroundShadow(ctx, 194, 62);
    drawSteelLine(ctx, 130, 184, 226, 156, 11, '#1f2c40', '#475569');
    drawSteelLine(ctx, 224, 158, 254, 146, 7, '#1b2638');
    drawRoundRect(ctx, 148, 182, 8, FLOOR_Y - 182, 2, '#141d2c');
    drawRoundRect(ctx, 228, 162, 8, FLOOR_Y - 162, 2, '#141d2c');
    drawSideFigure(ctx, { hip, midTorso, shoulder, head, elbow, hand, handEnd: hand, knee, ankle, toe }, active, glow, theme);
    drawBarbellPlate(ctx, hand.x + 2, hand.y - 2, 10, theme);
    return;
  }

  if (spec.subtype === 'ab-rollout') {
    // Knees locked on floor; ab wheel rolls along floor (y = FLOOR_Y - 10); arms stay straight!
    const knee = { x: 146, y: FLOOR_Y - 5 };
    const ankle = { x: 108, y: FLOOR_Y - 5 };
    const toe = { x: 102, y: FLOOR_Y - 14 };
    const thighA = lerp(-76, -24, p);
    const hip = pt(knee, thighA, L_THIGH);
    const torsoA = lerp(-36, -6, p);
    const shoulder = pt(hip, torsoA, L_TORSO);
    const head = pt(shoulder, torsoA, 17);
    // Wheel rolls forward along floor strictly matching arm reach!
    const wheelY = FLOOR_Y - 10;
    const armReach = L_UARM + L_FARM - 4;
    const dy = Math.min(armReach - 2, wheelY - shoulder.y);
    const dx = Math.sqrt(Math.max(16, armReach * armReach - dy * dy));
    const hand = { x: shoulder.x + dx, y: wheelY };
    const elbow = { x: (shoulder.x + hand.x) / 2, y: (shoulder.y + hand.y) / 2 + 2 };

    drawGroundShadow(ctx, 160, 56);
    drawMotionTrail(ctx, { x: 204, y: wheelY }, { x: 288, y: wheelY }, theme);
    drawSideFigure(ctx, { hip, shoulder, head, elbow, hand, handEnd: hand, knee, ankle, toe }, active, glow, theme);
    drawBarbellPlate(ctx, hand.x, wheelY, 10, theme);
    return;
  }

  if (spec.subtype === 'hanging-leg-raise') {
    // Hands locked onto overhead pull-up bar; legs & pelvis curl smoothly upward!
    const hand = { x: 204, y: 24 };
    const elbow = { x: 204, y: 52 };
    const shoulder = { x: 204, y: 80 };
    const torsoA = lerp(90, 74, p);
    const hip = pt(shoulder, torsoA, L_TORSO);
    const head = { x: 212, y: 74 };
    const thighA = lerp(90, -24, p);
    const shinA = lerp(92, -16, p);
    const knee = pt(hip, thighA, L_THIGH);
    const ankle = pt(knee, shinA, L_SHIN);
    const toe = pt(ankle, shinA - 68, 13);

    drawSteelLine(ctx, 152, 24, 258, 24, 5, '#64748b', '#94a3b8');
    drawRoundRect(ctx, 156, 24, 7, FLOOR_Y - 24, 2, '#141d2c');
    drawRoundRect(ctx, 250, 24, 7, FLOOR_Y - 24, 2, '#141d2c');
    drawSideFigure(ctx, { hip, shoulder, head, elbow, hand, handEnd: hand, knee, ankle, toe }, active, glow, theme);
    ctx.fillStyle = theme.bright;
    ctx.beginPath();
    ctx.arc(hand.x, hand.y, 4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (spec.subtype === 'reverse-crunch-incline') {
    const sh = { x: 174, y: 128 };
    const head = pt(sh, -146, 17);
    const hip = { x: lerp(218, 206, p), y: lerp(158, 144, p) };
    const elbow = pt(sh, -144, 24);
    const hand = pt(elbow, -138, 20);
    const thighA = lerp(24, -104, p);
    const shinA = lerp(74, -22, p);
    const knee = pt(hip, thighA, L_THIGH * 0.92);
    const ankle = pt(knee, shinA, L_SHIN * 0.9);
    const toe = pt(ankle, shinA - 70, 12);

    drawGroundShadow(ctx, 196, 56);
    drawSteelLine(ctx, 154, 118, 224, 166, 12, '#1f2c40', '#475569');
    drawRoundRect(ctx, 172, 136, 8, FLOOR_Y - 136, 2, '#141d2c');
    drawRoundRect(ctx, 218, 166, 8, FLOOR_Y - 166, 2, '#141d2c');
    drawSideFigure(ctx, { hip, shoulder: sh, head, elbow, hand, handEnd: hand, knee, ankle, toe }, active, glow, theme);
    return;
  }

  if (spec.subtype === 'reverse-crunch-cable') {
    const sh = { x: 162, y: FLOOR_Y - 11 };
    const head = { x: 144, y: FLOOR_Y - 11 };
    const hip = { x: lerp(212, 200, p), y: lerp(FLOOR_Y - 11, FLOOR_Y - 26, p) };
    const elbow = { x: 140, y: FLOOR_Y - 15 };
    const hand = { x: 118, y: FLOOR_Y - 14 };
    const thighA = lerp(-14, -124, p);
    const shinA = lerp(24, -44, p);
    const knee = pt(hip, thighA, L_THIGH * 0.95);
    const ankle = pt(knee, shinA, L_SHIN * 0.92);
    const toe = pt(ankle, shinA - 74, 12);

    drawRoundRect(ctx, 108, FLOOR_Y - 4, 160, 5, 2, '#1f2c40');
    drawCableColumn(ctx, 360, FLOOR_Y - 12, ankle.x, ankle.y, theme);
    drawSideFigure(ctx, { hip, shoulder: sh, head, elbow, hand, handEnd: hand, knee, ankle, toe }, active, glow, theme);
    return;
  }

  if (spec.subtype === 'back-ext-45') {
    // Ankles locked under rear pad; thighs resting on 45° Roman chair; torso hinges cleanly!
    const hip = { x: 214, y: 128 };
    const knee = pt(hip, 135, L_THIGH);
    const ankle = pt(knee, 135, L_SHIN);
    const toe = pt(ankle, 45, 13);
    const torsoA = lerp(46, -45, p);
    const shoulder = pt(hip, torsoA, L_TORSO);
    const head = pt(shoulder, torsoA, 17);
    const elbow = pt(shoulder, torsoA + 62, 24);
    const hand = pt(shoulder, torsoA + 120, 12);

    drawGroundShadow(ctx, 186, 56);
    drawSteelLine(ctx, 146, FLOOR_Y - 2, 224, 134, 9, '#1f2c40', '#475569');
    drawRoundRect(ctx, 206, 128, 24, 11, 5, '#24334a', '#64748b', 1.3);
    drawRoundRect(ctx, 208, 144, 8, FLOOR_Y - 144, 2, '#141d2c');
    drawSideFigure(ctx, { hip, shoulder, head, elbow, hand, handEnd: hand, knee, ankle, toe }, active, glow, theme);
    drawBarbellPlate(ctx, hand.x + 2, hand.y + 4, 9, theme);
  }
}

// ============================================================================
// FRONTAL / CORONAL PLANE RENDERER (Grounded & Symmetric)
// ============================================================================

function renderFront(ctx, spec, p, glow, theme) {
  const s = spec.start;
  const e = spec.end;

  const cx = lerp(s.cx, e.cx, p);
  const cy = lerp(s.cy, e.cy, p);
  const lean = lerp(s.lean || 0, e.lean || 0, p);
  const shrug = lerp(s.shrug || 0, e.shrug || 0, p);
  const torsoA = -90 + lean;

  const pelvis = { x: cx, y: cy };
  const chest = pt(pelvis, torsoA, 42);
  const neck = pt(chest, torsoA, 10);
  const head = pt(neck, torsoA, 12.5);

  const perpRad = (torsoA + 90) * DEG;
  const shHalf = 19;
  const hipHalf = 10.5;
  const lSh = { x: chest.x - Math.cos(perpRad) * shHalf, y: chest.y - Math.sin(perpRad) * shHalf + shrug };
  const rSh = { x: chest.x + Math.cos(perpRad) * shHalf, y: chest.y + Math.sin(perpRad) * shHalf + shrug };
  const lHip = { x: pelvis.x - Math.cos(perpRad) * hipHalf, y: pelvis.y - Math.sin(perpRad) * hipHalf };
  const rHip = { x: pelvis.x + Math.cos(perpRad) * hipHalf, y: pelvis.y + Math.sin(perpRad) * hipHalf };

  // Arms: IK, Hanging, or Explicit Angles
  let lEl, lHd, rEl, rHd;
  if (spec.hanging) {
    lHd = { x: lSh.x - 6, y: 22 };
    rHd = { x: rSh.x + 6, y: 22 };
    lEl = { x: (lSh.x + lHd.x) / 2, y: (lSh.y + lHd.y) / 2 };
    rEl = { x: (rSh.x + rHd.x) / 2, y: (rSh.y + rHd.y) / 2 };
  } else if (spec.armIK) {
    lHd = { x: lerp(spec.armIK.lStart[0], spec.armIK.lEnd[0], p), y: lerp(spec.armIK.lStart[1], spec.armIK.lEnd[1], p) };
    rHd = { x: lerp(spec.armIK.rStart[0], spec.armIK.rEnd[0], p), y: lerp(spec.armIK.rStart[1], spec.armIK.rEnd[1], p) };
    lEl = solve2BoneIK(lSh, lHd, 30, 28, spec.armIK.lBend ?? -1);
    rEl = solve2BoneIK(rSh, rHd, 30, 28, spec.armIK.rBend ?? 1);
  } else {
    lEl = pt(lSh, lerp(s.lUArm, e.lUArm, p), 30);
    lHd = pt(lEl, lerp(s.lFArm, e.lFArm, p), 28);
    rEl = pt(rSh, lerp(s.rUArm, e.rUArm, p), 30);
    rHd = pt(rEl, lerp(s.rFArm, e.rFArm, p), 28);
  }

  // Legs: Grounded Sumo Squat IK, Seated, or Standing
  let lKn, lAn, rKn, rAn;
  if (spec.groundedFeet) {
    lAn = { x: spec.groundedFeet.lFootX, y: FLOOR_Y - 4 };
    rAn = { x: spec.groundedFeet.rFootX, y: FLOOR_Y - 4 };
    lKn = solve2BoneIK(lHip, lAn, 40, 38, 1);
    rKn = solve2BoneIK(rHip, rAn, 40, 38, -1);
  } else if (spec.seated) {
    const ltA = lerp(s.lThigh ?? 100, e.lThigh ?? 100, p);
    const lsA = lerp(s.lShin ?? 90, e.lShin ?? 90, p);
    const rtA = lerp(s.rThigh ?? 80, e.rThigh ?? 80, p);
    const rsA = lerp(s.rShin ?? 90, e.rShin ?? 90, p);
    lKn = pt(lHip, ltA, 25);
    lAn = pt(lKn, lsA, 26);
    rKn = pt(rHip, rtA, 25);
    rAn = pt(rKn, rsA, 26);
  } else {
    const ltA = lerp(s.lThigh ?? 96, e.lThigh ?? 96, p);
    const lsA = lerp(s.lShin ?? 92, e.lShin ?? 92, p);
    const rtA = lerp(s.rThigh ?? 84, e.rThigh ?? 84, p);
    const rsA = lerp(s.rShin ?? 88, e.rShin ?? 88, p);
    lKn = pt(lHip, ltA, 38);
    lAn = pt(lKn, lsA, 36);
    rKn = pt(rHip, rtA, 38);
    rAn = pt(rKn, rsA, 36);
  }

  // Ground shadow + Back equipment
  if (!spec.hanging) drawGroundShadow(ctx, cx, 38);
  if (spec.seated) {
    drawRoundRect(ctx, cx - 26, 160, 52, 10, 4, '#1b2638', '#475569', 1.3);
    drawRoundRect(ctx, cx - 6, 170, 12, FLOOR_Y - 170, 2, '#141d2c');
  }

  const eq = spec.equip || {};
  switch (eq.type) {
    case 'front-low-cable-bar':
      ctx.beginPath();
      ctx.arc(210, FLOOR_Y - 6, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#0c1320';
      ctx.fill();
      ctx.strokeStyle = theme.bright;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      break;
    case 'front-single-high-cable':
      drawCableColumn(ctx, 336, 32, rHd.x, rHd.y, theme);
      break;
    case 'front-side-cable':
      drawCableColumn(ctx, 98, 134, rHd.x, rHd.y, theme);
      break;
    case 'front-lean-post-db':
      drawRoundRect(ctx, 134, 24, 9, FLOOR_Y - 24, 2, '#1b2638', '#475569', 1.3);
      break;
    case 'front-lat-machine':
      drawSteelLine(ctx, lEl.x, lEl.y, lEl.x - 16, lEl.y - 24, 4, '#475569');
      drawSteelLine(ctx, rEl.x, rEl.y, rEl.x + 16, rEl.y - 24, 4, '#475569');
      break;
    case 'front-pec-deck':
      drawRoundRect(ctx, 196, 70, 28, 86, 8, '#141d2c', '#334155', 1.3);
      drawSteelLine(ctx, 174, 62, lHd.x, lHd.y, 3.5, '#475569');
      drawSteelLine(ctx, 246, 62, rHd.x, rHd.y, 3.5, '#475569');
      break;
    case 'front-dual-cross-cable':
      drawCableColumn(ctx, 76, 84, rHd.x, rHd.y, theme);
      drawCableColumn(ctx, 344, 84, lHd.x, lHd.y, theme);
      break;
    case 'front-dual-low-cable':
      drawCableColumn(ctx, 76, 196, lHd.x, lHd.y, theme);
      drawCableColumn(ctx, 344, 196, rHd.x, rHd.y, theme);
      break;
    case 'front-dual-mid-cable':
      drawCableColumn(ctx, 76, 122, lHd.x, lHd.y, theme);
      drawCableColumn(ctx, 344, 122, rHd.x, rHd.y, theme);
      break;
    case 'front-woodchop-cable':
      drawCableColumn(ctx, 78, 42, rHd.x, rHd.y, theme);
      drawMotionTrail(ctx, { x: 166, y: 58 }, { x: 248, y: 150 }, theme);
      break;
    case 'front-pallof-cable':
      drawCableColumn(ctx, 78, 108, (lHd.x + rHd.x) / 2, (lHd.y + rHd.y) / 2, theme);
      break;
    case 'front-pullup-bar':
      drawSteelLine(ctx, 146, 22, 274, 22, 5, '#64748b', '#94a3b8');
      drawRoundRect(ctx, 152, 22, 7, FLOOR_Y - 22, 2, '#141d2c');
      drawRoundRect(ctx, 262, 22, 7, FLOOR_Y - 22, 2, '#141d2c');
      break;
    case 'front-ankle-cable-abduct':
      drawRoundRect(ctx, 140, 24, 8, FLOOR_Y - 24, 2, '#1b2638', '#475569', 1.2);
      drawCableColumn(ctx, 114, 194, rAn.x, rAn.y, theme);
      break;
    case 'front-ankle-cable-adduct':
      drawRoundRect(ctx, 140, 24, 8, FLOOR_Y - 24, 2, '#1b2638', '#475569', 1.2);
      drawCableColumn(ctx, 336, 194, rAn.x, rAn.y, theme);
      break;
    default:
      break;
  }

  // Sculpted Frontal Human Silhouette
  drawCapsule(ctx, lHip, lKn, 8.6, 6.4, '#edf2f9');
  drawCapsule(ctx, lKn, lAn, 6.2, 4.2, '#edf2f9');
  drawCapsule(ctx, rHip, rKn, 8.6, 6.4, '#edf2f9');
  drawCapsule(ctx, rKn, rAn, 6.2, 4.2, '#edf2f9');
  drawCapsule(ctx, chest, head, 6.2, 4.8, '#eef3fa', null);

  // Rounded athletic torso polygon
  ctx.beginPath();
  ctx.moveTo(lSh.x - 1, lSh.y + 1);
  ctx.lineTo(rSh.x + 1, rSh.y + 1);
  ctx.quadraticCurveTo(rSh.x + 4, (rSh.y + rHip.y) / 2, rHip.x + 2, rHip.y + 3);
  ctx.lineTo(lHip.x - 2, lHip.y + 3);
  ctx.quadraticCurveTo(lSh.x - 4, (lSh.y + lHip.y) / 2, lSh.x - 1, lSh.y + 1);
  ctx.closePath();
  ctx.fillStyle = '#f5f8fd';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  drawHead(ctx, head, 10.6);
  drawCapsule(ctx, lSh, lEl, 6.2, 4.8, '#f8fafd');
  drawCapsule(ctx, lEl, lHd, 4.6, 3.5, '#f8fafd');
  drawCapsule(ctx, rSh, rEl, 6.2, 4.8, '#f8fafd');
  drawCapsule(ctx, rEl, rHd, 4.6, 3.5, '#f8fafd');

  // Frontal Bioluminescent Muscle Overlays
  const active = new Set(spec.muscles);
  if (active.has('traps')) {
    drawMuscleGlow(ctx, lSh, neck, 0.48, -2.5, 8.5, 3.6, glow, theme);
    drawMuscleGlow(ctx, rSh, neck, 0.48, 2.5, 8.5, 3.6, glow, theme);
  }
  if (active.has('delts')) {
    drawMuscleDot(ctx, lSh.x, lSh.y, 6.8, glow, theme);
    drawMuscleDot(ctx, rSh.x, rSh.y, 6.8, glow, theme);
  }
  if (active.has('chest')) {
    drawMuscleGlow(ctx, { x: chest.x - 16, y: chest.y + 8 }, { x: chest.x - 2, y: chest.y + 8 }, 0.5, 0, 8, 6.2, glow, theme);
    drawMuscleGlow(ctx, { x: chest.x + 2, y: chest.y + 8 }, { x: chest.x + 16, y: chest.y + 8 }, 0.5, 0, 8, 6.2, glow, theme);
  }
  if (active.has('lats') || active.has('upper-back')) {
    drawMuscleGlow(ctx, lSh, lHip, 0.48, 2, 13, 4.8, glow, theme);
    drawMuscleGlow(ctx, rSh, rHip, 0.48, -2, 13, 4.8, glow, theme);
  }
  if (active.has('obliques')) {
    drawMuscleGlow(ctx, lSh, lHip, 0.72, 2, 10, 4.2, glow, theme);
    drawMuscleGlow(ctx, rSh, rHip, 0.72, -2, 10, 4.2, glow, theme);
  }
  if (active.has('abs')) {
    drawMuscleGlow(ctx, pelvis, chest, 0.42, 0, 11, 5.8, glow, theme);
  }
  if (active.has('biceps')) {
    drawMuscleGlow(ctx, rSh, rEl, 0.5, 0, 9.5, 4.0, glow, theme);
  }
  if (active.has('triceps')) {
    drawMuscleGlow(ctx, lSh, lEl, 0.5, 0, 9, 3.8, glow, theme);
    drawMuscleGlow(ctx, rSh, rEl, 0.5, 0, 9, 3.8, glow, theme);
  }
  if (active.has('forearms')) {
    drawMuscleGlow(ctx, rEl, rHd, 0.45, 0, 9, 3.5, glow, theme);
  }
  if (active.has('glute-med') || active.has('glutes')) {
    drawMuscleDot(ctx, lHip.x - 5, lHip.y + 2, 6.2, glow, theme);
    drawMuscleDot(ctx, rHip.x + 5, rHip.y + 2, 6.2, glow, theme);
  }
  if (active.has('adductors')) {
    drawMuscleGlow(ctx, lHip, lKn, 0.45, -3.5, 11, 4.2, glow, theme);
    drawMuscleGlow(ctx, rHip, rKn, 0.45, 3.5, 11, 4.2, glow, theme);
  }
  if (active.has('quads')) {
    drawMuscleGlow(ctx, lHip, lKn, 0.52, 0, 12.5, 4.8, glow, theme);
    drawMuscleGlow(ctx, rHip, rKn, 0.52, 0, 12.5, 4.8, glow, theme);
  }

  // Front Equipment Overlays
  switch (eq.type) {
    case 'front-barbell':
      drawSteelLine(ctx, lHd.x - 24, lHd.y, rHd.x + 24, rHd.y, 3.5, '#94a3b8');
      drawRoundRect(ctx, lHd.x - 22, lHd.y - 12, 7, 24, 2, '#172030', theme.bright, 1.3);
      drawRoundRect(ctx, rHd.x + 15, rHd.y - 12, 7, 24, 2, '#172030', theme.bright, 1.3);
      break;
    case 'front-low-cable-bar': {
      const mx = (lHd.x + rHd.x) / 2;
      const my = (lHd.y + rHd.y) / 2;
      ctx.save();
      ctx.strokeStyle = theme.bright;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(210, FLOOR_Y - 6);
      ctx.lineTo(mx, my);
      ctx.stroke();
      ctx.restore();
      drawSteelLine(ctx, lHd.x - 8, lHd.y, rHd.x + 8, rHd.y, 3.5, '#cbd5e1');
      break;
    }
    case 'front-seated-db':
    case 'front-standing-db':
      drawDumbbell(ctx, lHd.x, lHd.y, theme);
      drawDumbbell(ctx, rHd.x, rHd.y, theme);
      break;
    case 'front-lean-post-db':
      drawDumbbell(ctx, rHd.x, rHd.y, theme);
      break;
    case 'front-lat-machine':
      ctx.fillStyle = '#24334a';
      ctx.strokeStyle = theme.bright;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(lEl.x, lEl.y, 5, 0, Math.PI * 2);
      ctx.arc(rEl.x, rEl.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    case 'front-pec-deck':
      ctx.fillStyle = theme.bright;
      ctx.beginPath();
      ctx.arc(lHd.x, lHd.y, 4.2, 0, Math.PI * 2);
      ctx.arc(rHd.x, rHd.y, 4.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'front-hip-machine':
      ctx.fillStyle = '#24334a';
      ctx.strokeStyle = theme.bright;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(lKn.x, lKn.y, 6, 0, Math.PI * 2);
      ctx.arc(rKn.x, rKn.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    case 'front-sumo-db':
      drawDumbbell(ctx, (lHd.x + rHd.x) / 2, (lHd.y + rHd.y) / 2 + 5, theme);
      break;
    case 'front-pallof-cable': {
      const mx = (lHd.x + rHd.x) / 2;
      const my = (lHd.y + rHd.y) / 2;
      const r = 4.2 + lerp(0, 4.5, p);
      ctx.save();
      ctx.shadowColor = theme.bright;
      ctx.shadowBlur = 8 * p;
      ctx.fillStyle = '#f8fafd';
      ctx.strokeStyle = theme.bright;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      break;
    }
    default:
      break;
  }
}

// ============================================================================
// Animator Controller (HiDPI Retina Canvas + 60fps requestAnimationFrame)
// ============================================================================

export class ExerciseAnimator {
  constructor({ canvasEl, phaseEl, emgValEl, scrubberEl, viewLabelEl }) {
    this.canvasEl = canvasEl;
    this.ctx = canvasEl ? canvasEl.getContext('2d') : null;
    this.phaseEl = phaseEl;
    this.emgValEl = emgValEl;
    this.scrubberEl = scrubberEl;
    this.viewLabelEl = viewLabelEl;

    this.playing = true;
    this.speed = 1;
    this.u = 0.56;
    this.peakEmg = 93;
    this.spec = ANIM_SPECS['press-incline-db'];
    this.lastTs = null;
    this.rafId = null;
    this.lastLabel = '';
    this.lastEmgStr = '';

    this.setupHiDPI();
    this.resizeObs = new ResizeObserver(() => {
      this.setupHiDPI();
      this.renderCurrent();
    });
    if (this.canvasEl?.parentElement) {
      this.resizeObs.observe(this.canvasEl.parentElement);
    }
  }

  setupHiDPI() {
    if (!this.canvasEl || !this.ctx) return;
    const rect = this.canvasEl.getBoundingClientRect();
    const cssW = Math.max(280, rect.width || 420);
    const cssH = Math.max(180, rect.height || 232);
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.canvasEl.width = Math.round(cssW * dpr);
    this.canvasEl.height = Math.round(cssH * dpr);

    // Uniform scale preserving aspect ratio centered inside canvas
    const scale = Math.min(cssW / VW, cssH / VH);
    const ox = (cssW - VW * scale) / 2;
    const oy = (cssH - VH * scale) / 2;
    this.ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
  }

  setExercise(animKey, peakEmg) {
    this.spec = ANIM_SPECS[animKey] || ANIM_SPECS['press-incline-db'];
    this.peakEmg = peakEmg || 90;
    this.u = 0.54;
    if (this.viewLabelEl && this.spec.label) {
      this.viewLabelEl.textContent = this.spec.label;
    }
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

  renderCurrent() {
    if (!this.ctx || !this.spec) return;
    const ctx = this.ctx;
    const theme = getThemeColors();
    const { p, phase, glow } = evaluateRepCycle(this.u);

    drawStageBackdrop(ctx, theme, this.u);

    switch (this.spec.mode) {
      case 'grounded-side':
        renderGroundedSide(ctx, this.spec, p, glow, theme);
        break;
      case 'bench-side':
        renderBenchSide(ctx, this.spec, p, glow, theme);
        break;
      case 'dip-side':
        renderDipSide(ctx, this.spec, p, glow, theme);
        break;
      case 'seated-side':
        renderSeatedSide(ctx, this.spec, p, glow, theme);
        break;
      case 'machine-leg':
        renderMachineLeg(ctx, this.spec, p, glow, theme);
        break;
      case 'core-side':
        renderCoreSide(ctx, this.spec, p, glow, theme);
        break;
      case 'front':
        renderFront(ctx, this.spec, p, glow, theme);
        break;
      default:
        break;
    }

    // Only mutate text DOM when values actually change (zero DOM thrashing!)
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
    if (this.scrubberEl && document.activeElement !== this.scrubberEl) {
      const val = String(Math.round(this.u * 100));
      if (this.scrubberEl.value !== val) this.scrubberEl.value = val;
    }
  }

  start() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    const loop = (ts) => {
      if (this.lastTs !== null && this.playing) {
        const dt = Math.min((ts - this.lastTs) / 1000, 0.05);
        this.u = (this.u + (dt * this.speed) / 3.4) % 1;
        this.renderCurrent();
      }
      this.lastTs = ts;
      this.rafId = requestAnimationFrame(loop);
    };
    this.renderCurrent();
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.resizeObs) {
      this.resizeObs.disconnect();
      this.resizeObs = null;
    }
  }
}
