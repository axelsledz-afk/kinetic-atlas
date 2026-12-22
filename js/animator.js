/**
 * KINETIC ATLAS — 60fps Stylized Articulated Biomechanics Exercise Animator
 * Renders crisp pearl-white anatomical vector figures + dark-steel commercial gym
 * equipment + pulsing accent-colored active muscles synced to the contraction curve.
 */

import { ANIM_SPECS } from './animSpecs.js';

const DEG = Math.PI / 180;
const L_TORSO = 52;
const L_UARM = 32;
const L_FARM = 29;
const L_THIGH = 42;
const L_SHIN = 40;
const L_FOOT = 15;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function pt(x, y, deg, len) {
  const rad = deg * DEG;
  return { x: x + Math.cos(rad) * len, y: y + Math.sin(rad) * len };
}

function easeInOutSine(x) {
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

/**
 * Converts cyclic phase u in [0, 1) to contraction progress p in [0, 1] + phase label
 */
export function evaluateRepCycle(u) {
  const t = ((u % 1) + 1) % 1;
  if (t < 0.42) {
    // Eccentric (controlled lowering / stretch)
    const k = easeInOutSine(t / 0.42);
    return { p: 1 - k, phase: 'ECCENTRIC • STRETCH', glow: 0.42 + (1 - k) * 0.52 };
  }
  if (t < 0.52) {
    // Stretch pause
    return { p: 0, phase: 'LOADED STRETCH', glow: 0.44 };
  }
  if (t < 0.86) {
    // Concentric (drive to peak)
    const k = easeInOutSine((t - 0.52) / 0.34);
    return { p: k, phase: 'CONCENTRIC • DRIVE', glow: 0.44 + k * 0.56 };
  }
  // Peak contraction squeeze
  return { p: 1, phase: 'PEAK CONTRACTION', glow: 1.0 };
}

/**
 * Draws a tapered stylized anatomical capsule segment between p1 and p2
 */
function limbPath(p1, p2, r1, r2) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const ax = p1.x + nx * r1, ay = p1.y + ny * r1;
  const bx = p2.x + nx * r2, by = p2.y + ny * r2;
  const cx = p2.x - nx * r2, cy = p2.y - ny * r2;
  const dxp = p1.x - nx * r1, dyp = p1.y - ny * r1;
  return `M ${ax.toFixed(1)} ${ay.toFixed(1)} L ${bx.toFixed(1)} ${by.toFixed(1)} A ${r2} ${r2} 0 0 0 ${cx.toFixed(1)} ${cy.toFixed(1)} L ${dxp.toFixed(1)} ${dyp.toFixed(1)} A ${r1} ${r1} 0 0 0 ${ax.toFixed(1)} ${ay.toFixed(1)} Z`;
}

/**
 * Draws an oriented pulsing anatomical muscle ellipse along a limb segment
 */
function musclePatch(p1, p2, fracAlong, offsetPerp, rx, ry, glow) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  const ang = Math.atan2(dy, dx) * (180 / Math.PI);
  const nx = -dy / len;
  const ny = dx / len;
  const cx = p1.x + dx * fracAlong + nx * offsetPerp;
  const cy = p1.y + dy * fracAlong + ny * offsetPerp;
  const opacity = (0.42 + glow * 0.58).toFixed(2);
  const filter = glow > 0.72 ? 'url(#muscle-glow)' : '';
  return `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx}" ry="${ry}" transform="rotate(${ang.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="url(#grad-heat-high)" opacity="${opacity}" ${filter ? `filter="${filter}"` : ''} />`;
}

function drawBarbell(x, y, radius = 12) {
  return `
    <g class="eq-load">
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radius}" fill="#1e293b" stroke="#64748b" stroke-width="2" />
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(radius * 0.56).toFixed(1)}" fill="none" stroke="var(--accent-bright)" stroke-width="1.3" opacity="0.7" />
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="#cbd5e1" />
    </g>
  `;
}

function drawDumbbell(x, y) {
  return `
    <g class="eq-load">
      <rect x="${(x - 10).toFixed(1)}" y="${(y - 5.5).toFixed(1)}" width="20" height="11" rx="3.5" fill="#1e293b" stroke="#64748b" stroke-width="1.6" />
      <line x1="${(x - 4).toFixed(1)}" y1="${(y - 5).toFixed(1)}" x2="${(x - 4).toFixed(1)}" y2="${(y + 5).toFixed(1)}" stroke="var(--accent-bright)" stroke-width="1.4" opacity="0.8" />
      <line x1="${(x + 4).toFixed(1)}" y1="${(y - 5).toFixed(1)}" x2="${(x + 4).toFixed(1)}" y2="${(y + 5).toFixed(1)}" stroke="var(--accent-bright)" stroke-width="1.4" opacity="0.8" />
    </g>
  `;
}

function drawCableColumn(ax, ay, targetX, targetY, floor = 212) {
  const colX = ax > 210 ? ax + 12 : ax - 12;
  return `
    <g class="eq-cable">
      <rect x="${(colX - 5).toFixed(1)}" y="24" width="10" height="${floor - 24}" rx="3" fill="#182234" stroke="#334155" stroke-width="1.2" />
      <rect x="${(colX - 8).toFixed(1)}" y="${(ay - 7).toFixed(1)}" width="16" height="14" rx="3" fill="#263449" stroke="#475569" stroke-width="1.2" />
      <circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="4.5" fill="#0f172a" stroke="var(--accent-bright)" stroke-width="1.5" />
      <line x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${targetX.toFixed(1)}" y2="${targetY.toFixed(1)}" stroke="var(--accent-bright)" stroke-width="1.8" stroke-dasharray="4 2" opacity="0.9" />
      <circle cx="${targetX.toFixed(1)}" cy="${targetY.toFixed(1)}" r="3.5" fill="var(--accent-bright)" />
    </g>
  `;
}

// ============================================================================
// SIDE VIEW RENDERER
// ============================================================================
function renderSideFrame(spec, p, glow) {
  const s = spec.start;
  const e = spec.end;
  const floor = spec.equip?.floor ?? 212;

  const hx = lerp(s.hx, e.hx, p);
  const hy = lerp(s.hy, e.hy, p);
  const torsoA = lerp(s.torso, e.torso, p);
  const lift = lerp(s.shoulderLift || 0, e.shoulderLift || 0, p);

  const hip = { x: hx, y: hy };
  const shoulderRaw = pt(hip.x, hip.y, torsoA, L_TORSO);
  const shoulder = { x: shoulderRaw.x, y: shoulderRaw.y + lift };
  const neck = pt(shoulder.x, shoulder.y, torsoA, 9);
  const head = pt(neck.x, neck.y, torsoA, 11);

  const uArmA = lerp(s.uArm, e.uArm, p);
  const fArmA = lerp(s.fArm, e.fArm, p);
  const elbow = pt(shoulder.x, shoulder.y, uArmA, L_UARM);
  const hand = pt(elbow.x, elbow.y, fArmA, L_FARM);
  const handEnd = s.handAng !== undefined
    ? pt(hand.x, hand.y, lerp(s.handAng, e.handAng, p), 11)
    : hand;

  const thighA = lerp(s.thigh, e.thigh, p);
  const shinA = lerp(s.shin, e.shin, p);
  const footA = lerp(s.foot ?? 0, e.foot ?? 0, p);
  const knee = pt(hip.x, hip.y, thighA, L_THIGH);
  const ankle = pt(knee.x, knee.y, shinA, L_SHIN);
  const toe = pt(ankle.x, ankle.y, footA, L_FOOT);

  // Far leg (for split squats, lunges, standing kickbacks)
  let farLegMarkup = '';
  if (s.thigh2 !== undefined) {
    const t2 = lerp(s.thigh2, e.thigh2, p);
    const sh2 = lerp(s.shin2, e.shin2, p);
    const ft2 = lerp(s.foot2 ?? 0, e.foot2 ?? 0, p);
    const k2 = pt(hip.x - 2, hip.y + 1, t2, L_THIGH);
    const a2 = pt(k2.x, k2.y, sh2, L_SHIN);
    const to2 = pt(a2.x, a2.y, ft2, L_FOOT);
    farLegMarkup = `
      <g opacity="0.52">
        <path d="${limbPath(hip, k2, 9.5, 7)}" fill="#cbd5e1" />
        <path d="${limbPath(k2, a2, 6.8, 4.6)}" fill="#cbd5e1" />
        <path d="${limbPath(a2, to2, 4.5, 3.6)}" fill="#cbd5e1" />
      </g>
    `;
  } else {
    // Subtle offset shadow leg for depth
    const hipB = { x: hip.x - 4, y: hip.y + 2 };
    const kB = { x: knee.x - 4, y: knee.y + 2 };
    const aB = { x: ankle.x - 4, y: ankle.y + 2 };
    const tB = { x: toe.x - 4, y: toe.y + 2 };
    farLegMarkup = `
      <g opacity="0.38">
        <path d="${limbPath(hipB, kB, 9, 6.8)}" fill="#cbd5e1" />
        <path d="${limbPath(kB, aB, 6.4, 4.4)}" fill="#cbd5e1" />
        <path d="${limbPath(aB, tB, 4.2, 3.4)}" fill="#cbd5e1" />
      </g>
    `;
  }

  // Equipment Layer (Back & Front)
  let eqBack = `<line x1="32" y1="${floor}" x2="388" y2="${floor}" stroke="#243247" stroke-width="2" />`;
  let eqFront = '';
  const eq = spec.equip || {};

  switch (eq.type) {
    case 'flat-bench':
      eqBack += `
        <rect x="136" y="160" width="112" height="12" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.4" />
        <rect x="150" y="172" width="10" height="${floor - 172}" rx="2" fill="#182234" />
        <rect x="224" y="172" width="10" height="${floor - 172}" rx="2" fill="#182234" />
      `;
      break;
    case 'incline-bench':
      eqBack += `
        <line x1="158" y1="120" x2="220" y2="164" stroke="#334155" stroke-width="12" stroke-linecap="round" />
        <line x1="158" y1="120" x2="220" y2="164" stroke="#64748b" stroke-width="1.4" />
        <rect x="210" y="164" width="38" height="10" rx="3" fill="#1e293b" stroke="#475569" stroke-width="1.2" />
        <line x1="176" y1="138" x2="176" y2="${floor}" stroke="#1e293b" stroke-width="8" />
        <line x1="232" y1="172" x2="232" y2="${floor}" stroke="#1e293b" stroke-width="8" />
      `;
      break;
    case 'decline-bench':
      eqBack += `
        <line x1="134" y1="184" x2="228" y2="156" stroke="#334155" stroke-width="11" stroke-linecap="round" />
        <line x1="226" y1="158" x2="254" y2="146" stroke="#1e293b" stroke-width="7" stroke-linecap="round" />
        <circle cx="256" cy="144" r="6" fill="#263449" stroke="#64748b" stroke-width="1.4" />
        <line x1="152" y1="182" x2="152" y2="${floor}" stroke="#1e293b" stroke-width="7" />
        <line x1="232" y1="162" x2="232" y2="${floor}" stroke="#1e293b" stroke-width="7" />
      `;
      break;
    case 'upright-bench':
      eqBack += `
        <rect x="176" y="102" width="11" height="66" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.4" />
        <rect x="178" y="164" width="46" height="10" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.4" />
        <rect x="184" y="174" width="8" height="${floor - 174}" fill="#182234" />
        <rect x="212" y="174" width="8" height="${floor - 174}" fill="#182234" />
      `;
      break;
    case 'flat-seat-only':
      eqBack += `
        <rect x="150" y="166" width="56" height="10" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.4" />
        <rect x="160" y="176" width="8" height="${floor - 176}" fill="#182234" />
        <rect x="192" y="176" width="8" height="${floor - 176}" fill="#182234" />
      `;
      break;
    case 'wrist-bench':
      eqBack += `
        <rect x="136" y="166" width="44" height="10" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.4" />
        <rect x="148" y="176" width="8" height="${floor - 176}" fill="#182234" />
        <rect x="186" y="144" width="38" height="10" rx="4" fill="#263449" stroke="#64748b" stroke-width="1.4" />
        <rect x="200" y="154" width="8" height="${floor - 154}" fill="#182234" />
      `;
      break;
    case 'prone-incline-bench':
      eqBack += `
        <line x1="164" y1="162" x2="218" y2="112" stroke="#334155" stroke-width="12" stroke-linecap="round" />
        <line x1="204" y1="128" x2="204" y2="${floor}" stroke="#1e293b" stroke-width="8" />
        <line x1="166" y1="162" x2="166" y2="${floor}" stroke="#1e293b" stroke-width="8" />
      `;
      break;
    case 'preacher-bench':
      eqBack += `
        <rect x="142" y="168" width="40" height="10" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.4" />
        <line x1="194" y1="124" x2="222" y2="158" stroke="#334155" stroke-width="13" stroke-linecap="round" />
        <line x1="158" y1="178" x2="158" y2="${floor}" stroke="#1e293b" stroke-width="8" />
        <line x1="208" y1="146" x2="208" y2="${floor}" stroke="#1e293b" stroke-width="8" />
      `;
      break;
    case 'chest-row-machine':
      eqBack += `
        <rect x="154" y="158" width="40" height="10" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.4" />
        <line x1="194" y1="152" x2="214" y2="112" stroke="#334155" stroke-width="11" stroke-linecap="round" />
        <line x1="210" y1="118" x2="210" y2="${floor}" stroke="#1e293b" stroke-width="8" />
        <line x1="168" y1="168" x2="168" y2="${floor}" stroke="#1e293b" stroke-width="8" />
        <line x1="294" y1="90" x2="${hand.x.toFixed(1)}" y2="${hand.y.toFixed(1)}" stroke="#64748b" stroke-width="3.2" stroke-linecap="round" />
        <rect x="288" y="84" width="12" height="${floor - 84}" rx="3" fill="#182234" stroke="#334155" />
      `;
      break;
    case 'cable':
      eqBack += drawCableColumn(eq.ax, eq.ay, hand.x, hand.y, floor);
      break;
    case 'seated-row-cable':
      eqBack += `
        <rect x="130" y="172" width="110" height="11" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.4" />
        <rect x="142" y="183" width="8" height="${floor - 183}" fill="#182234" />
        <rect x="228" y="183" width="8" height="${floor - 183}" fill="#182234" />
        <line x1="240" y1="176" x2="262" y2="152" stroke="#475569" stroke-width="6" stroke-linecap="round" />
        ${drawCableColumn(eq.ax, eq.ay, hand.x, hand.y, floor)}
      `;
      break;
    case 'lat-pulldown':
      eqBack += `
        <rect x="176" y="168" width="44" height="10" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.4" />
        <rect x="194" y="178" width="8" height="${floor - 178}" fill="#182234" />
        <rect x="214" y="148" width="22" height="9" rx="4" fill="#263449" stroke="#64748b" stroke-width="1.2" />
        <line x1="224" y1="22" x2="322" y2="22" stroke="#334155" stroke-width="6" stroke-linecap="round" />
        <rect x="314" y="22" width="12" height="${floor - 22}" rx="3" fill="#182234" stroke="#334155" />
        <circle cx="${eq.ax}" cy="${eq.ay}" r="5" fill="#0f172a" stroke="var(--accent-bright)" stroke-width="1.5" />
        <line x1="${eq.ax}" y1="${eq.ay}" x2="${hand.x.toFixed(1)}" y2="${hand.y.toFixed(1)}" stroke="var(--accent-bright)" stroke-width="1.8" stroke-dasharray="4 2" />
        <line x1="${(hand.x - 10).toFixed(1)}" y1="${hand.y.toFixed(1)}" x2="${(hand.x + 10).toFixed(1)}" y2="${hand.y.toFixed(1)}" stroke="#cbd5e1" stroke-width="3.4" stroke-linecap="round" />
      `;
      break;
    case 'dip-bars':
      eqBack += `
        <line x1="178" y1="138" x2="246" y2="138" stroke="#475569" stroke-width="5.5" stroke-linecap="round" />
        <line x1="186" y1="138" x2="186" y2="${floor}" stroke="#1e293b" stroke-width="8" />
        <line x1="238" y1="138" x2="238" y2="${floor}" stroke="#1e293b" stroke-width="8" />
      `;
      break;
    case 'pullup-bar':
      eqBack += `
        <line x1="158" y1="24" x2="258" y2="24" stroke="#64748b" stroke-width="5" stroke-linecap="round" />
        <line x1="164" y1="24" x2="164" y2="${floor}" stroke="#1e293b" stroke-width="7" />
        <line x1="252" y1="24" x2="252" y2="${floor}" stroke="#1e293b" stroke-width="7" />
      `;
      break;
    case 'back-ext-bench':
      eqBack += `
        <line x1="146" y1="${floor}" x2="226" y2="136" stroke="#334155" stroke-width="9" stroke-linecap="round" />
        <rect x="208" y="130" width="24" height="11" rx="5" fill="#263449" stroke="#64748b" stroke-width="1.3" />
        <circle cx="158" cy="194" r="6" fill="#263449" stroke="#64748b" stroke-width="1.3" />
        <line x1="210" y1="146" x2="210" y2="${floor}" stroke="#1e293b" stroke-width="8" />
      `;
      break;
    case 'ab-wheel':
      eqFront += drawBarbell(hand.x, floor - 11, 10);
      break;
    case 'cable-foot':
      eqBack += drawCableColumn(eq.ax, eq.ay, ankle.x, ankle.y, floor);
      break;
    case 'cable-foot-seated':
      eqBack += `
        <rect x="138" y="160" width="96" height="10" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.4" />
        <rect x="150" y="170" width="8" height="${floor - 170}" fill="#182234" />
        <rect x="218" y="170" width="8" height="${floor - 170}" fill="#182234" />
        ${drawCableColumn(eq.ax, eq.ay, toe.x, toe.y, floor)}
      `;
      break;
    case 'hip-thrust-bench':
      eqBack += `
        <rect x="116" y="156" width="54" height="${floor - 156}" rx="6" fill="#1e293b" stroke="#475569" stroke-width="1.4" />
      `;
      break;
    case 'split-squat-bench':
      eqBack += `
        <rect x="112" y="164" width="44" height="12" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.4" />
        <rect x="128" y="176" width="9" height="${floor - 176}" fill="#182234" />
      `;
      break;
    case 'hack-sled':
      eqBack += `
        <line x1="126" y1="74" x2="238" y2="${floor}" stroke="#334155" stroke-width="6" stroke-linecap="round" />
        <line x1="218" y1="${floor}" x2="262" y2="178" stroke="#475569" stroke-width="8" stroke-linecap="round" />
        <line x1="${(hip.x - 10).toFixed(1)}" y1="${(hip.y + 6).toFixed(1)}" x2="${(shoulder.x - 10).toFixed(1)}" y2="${(shoulder.y + 6).toFixed(1)}" stroke="#263449" stroke-width="12" stroke-linecap="round" />
      `;
      eqFront += drawBarbell(shoulder.x - 14, shoulder.y + 12, 11);
      break;
    case 'leg-press-sled':
      eqBack += `
        <line x1="108" y1="138" x2="154" y2="184" stroke="#334155" stroke-width="12" stroke-linecap="round" />
        <rect x="148" y="182" width="38" height="10" rx="4" fill="#1e293b" stroke="#475569" />
        <line x1="176" y1="186" x2="296" y2="68" stroke="#263449" stroke-width="5" />
        <line x1="${(toe.x + 8).toFixed(1)}" y1="${(toe.y - 24).toFixed(1)}" x2="${(toe.x + 34).toFixed(1)}" y2="${(toe.y + 22).toFixed(1)}" stroke="#64748b" stroke-width="8" stroke-linecap="round" />
      `;
      eqFront += drawBarbell(toe.x + 30, toe.y - 4, 12);
      break;
    case 'leg-ext-machine':
      eqBack += `
        <rect x="148" y="102" width="12" height="58" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.3" transform="rotate(-14 154 156)" />
        <rect x="158" y="158" width="60" height="10" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.3" />
        <rect x="176" y="168" width="10" height="${floor - 168}" fill="#182234" />
        <line x1="${knee.x.toFixed(1)}" y1="${knee.y.toFixed(1)}" x2="${ankle.x.toFixed(1)}" y2="${ankle.y.toFixed(1)}" stroke="#475569" stroke-width="3.5" />
      `;
      eqFront += `<circle cx="${(ankle.x + 4).toFixed(1)}" cy="${(ankle.y - 2).toFixed(1)}" r="6" fill="#263449" stroke="var(--accent-bright)" stroke-width="1.6" />`;
      break;
    case 'leg-curl-seated':
      eqBack += `
        <rect x="156" y="102" width="12" height="56" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.3" />
        <rect x="164" y="156" width="58" height="10" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.3" />
        <rect x="180" y="166" width="10" height="${floor - 166}" fill="#182234" />
        <line x1="${knee.x.toFixed(1)}" y1="${knee.y.toFixed(1)}" x2="${ankle.x.toFixed(1)}" y2="${ankle.y.toFixed(1)}" stroke="#475569" stroke-width="3.5" />
      `;
      eqFront += `
        <rect x="192" y="138" width="24" height="9" rx="4" fill="#263449" stroke="#64748b" stroke-width="1.3" />
        <circle cx="${(ankle.x - 4).toFixed(1)}" cy="${(ankle.y + 4).toFixed(1)}" r="6" fill="#263449" stroke="var(--accent-bright)" stroke-width="1.6" />
      `;
      break;
    case 'leg-curl-lying':
      eqBack += `
        <rect x="130" y="168" width="118" height="11" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.4" />
        <rect x="148" y="179" width="9" height="${floor - 179}" fill="#182234" />
        <rect x="228" y="179" width="9" height="${floor - 179}" fill="#182234" />
        <line x1="${knee.x.toFixed(1)}" y1="${knee.y.toFixed(1)}" x2="${ankle.x.toFixed(1)}" y2="${ankle.y.toFixed(1)}" stroke="#475569" stroke-width="3.5" />
      `;
      eqFront += `<circle cx="${(ankle.x - 2).toFixed(1)}" cy="${(ankle.y - 5).toFixed(1)}" r="6" fill="#263449" stroke="var(--accent-bright)" stroke-width="1.6" />`;
      break;
    case 'sissy-pad':
      eqBack += `
        <rect x="184" y="196" width="44" height="16" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.3" />
        <circle cx="212" cy="184" r="6" fill="#263449" stroke="var(--accent-bright)" stroke-width="1.4" />
      `;
      break;
    case 'calf-standing':
      eqBack += `
        <rect x="200" y="${floor - 14}" width="32" height="14" rx="3" fill="#263449" stroke="#64748b" stroke-width="1.3" />
        <rect x="150" y="42" width="10" height="${floor - 42}" rx="3" fill="#182234" stroke="#334155" />
        <line x1="158" y1="${(shoulder.y - 6).toFixed(1)}" x2="${(shoulder.x + 8).toFixed(1)}" y2="${(shoulder.y - 6).toFixed(1)}" stroke="#475569" stroke-width="8" stroke-linecap="round" />
      `;
      break;
    case 'calf-smith':
      eqBack += `
        <rect x="200" y="${floor - 14}" width="32" height="14" rx="3" fill="#263449" stroke="#64748b" stroke-width="1.3" />
        <line x1="204" y1="24" x2="204" y2="${floor}" stroke="#334155" stroke-width="3" stroke-dasharray="6 4" />
      `;
      eqFront += drawBarbell(shoulder.x - 4, shoulder.y - 4, 12);
      break;
    case 'calf-seated':
      eqBack += `
        <rect x="154" y="162" width="42" height="10" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.4" />
        <rect x="168" y="172" width="8" height="${floor - 172}" fill="#182234" />
        <rect x="210" y="${floor - 14}" width="30" height="14" rx="3" fill="#263449" stroke="#64748b" stroke-width="1.3" />
        <line x1="264" y1="158" x2="${knee.x.toFixed(1)}" y2="${(knee.y - 10).toFixed(1)}" stroke="#475569" stroke-width="5" stroke-linecap="round" />
        <rect x="256" y="156" width="12" height="${floor - 156}" rx="3" fill="#182234" />
      `;
      eqFront += `
        <rect x="${(knee.x - 14).toFixed(1)}" y="${(knee.y - 15).toFixed(1)}" width="24" height="10" rx="4" fill="#263449" stroke="#64748b" stroke-width="1.3" />
        ${drawBarbell(knee.x + 28, knee.y - 10, 10)}
      `;
      break;
    case 'tib-bar-bench':
      eqBack += `
        <rect x="138" y="160" width="96" height="10" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.4" />
        <rect x="150" y="170" width="8" height="${floor - 170}" fill="#182234" />
        <rect x="218" y="170" width="8" height="${floor - 170}" fill="#182234" />
      `;
      eqFront += drawBarbell(toe.x + 8, toe.y + 4, 10);
      break;
    case 'wall-tib':
      eqBack += `<rect x="154" y="28" width="12" height="${floor - 28}" rx="2" fill="#182234" stroke="#334155" stroke-width="1.4" />`;
      break;
    case 'barbell':
      eqFront += drawBarbell(hand.x, hand.y, 12);
      break;
    case 'barbell-back':
      eqFront += drawBarbell(shoulder.x - 4, shoulder.y - 3, 13);
      break;
    case 'barbell-front':
      eqFront += drawBarbell(shoulder.x + 10, shoulder.y - 3, 13);
      break;
    case 'dumbbell':
      eqFront += drawDumbbell(hand.x, hand.y);
      break;
    default:
      break;
  }

  // Secondary load attached on bench/machine exercises
  if (eq.load === 'barbell') eqFront += drawBarbell(handEnd.x, handEnd.y, 11);
  if (eq.load === 'dumbbell') eqFront += drawDumbbell(handEnd.x, handEnd.y);
  if (eq.load === 'barbell-hip') eqFront += drawBarbell(hip.x + 2, hip.y - 8, 13);
  if (eq.load === 'plate-chest') eqFront += drawBarbell(shoulder.x + 12, shoulder.y + 8, 10);
  if (eq.load === 'kettlebell-foot') eqFront += drawBarbell(toe.x + 2, toe.y + 9, 8);

  // Pulsing Active Muscle Overlays directly on the articulated figure!
  const active = new Set(spec.muscles || []);
  let muscleMarkup = '';
  if (active.has('chest')) muscleMarkup += musclePatch(hip, shoulder, 0.72, 6, 11, 5.5, glow);
  if (active.has('upper-back')) muscleMarkup += musclePatch(hip, shoulder, 0.72, -6, 12, 5.5, glow);
  if (active.has('lats')) muscleMarkup += musclePatch(hip, shoulder, 0.56, -6, 14, 5.5, glow);
  if (active.has('traps')) muscleMarkup += musclePatch(shoulder, neck, 0.5, -4, 9, 5, glow);
  if (active.has('lower-back')) muscleMarkup += musclePatch(hip, shoulder, 0.25, -6, 10, 5, glow);
  if (active.has('abs') || active.has('obliques')) muscleMarkup += musclePatch(hip, shoulder, 0.4, 6, 14, 5.2, glow);
  if (active.has('delts')) muscleMarkup += `<circle cx="${shoulder.x.toFixed(1)}" cy="${shoulder.y.toFixed(1)}" r="7.5" fill="url(#grad-heat-high)" opacity="${(0.42 + glow * 0.58).toFixed(2)}" ${glow > 0.72 ? 'filter="url(#muscle-glow)"' : ''} />`;
  if (active.has('biceps')) muscleMarkup += musclePatch(shoulder, elbow, 0.52, -4, 10, 4.2, glow);
  if (active.has('triceps')) muscleMarkup += musclePatch(shoulder, elbow, 0.5, 4.2, 10.5, 4.2, glow);
  if (active.has('forearms')) muscleMarkup += musclePatch(elbow, hand, 0.44, -2, 9.5, 3.6, glow);
  if (active.has('glutes')) muscleMarkup += musclePatch(hip, knee, 0.14, -7, 10, 7.2, glow);
  if (active.has('hip-flexors')) muscleMarkup += musclePatch(hip, knee, 0.2, 6, 8, 4.5, glow);
  if (active.has('quads')) muscleMarkup += musclePatch(hip, knee, 0.52, 5.5, 14, 5.4, glow);
  if (active.has('hamstrings')) muscleMarkup += musclePatch(hip, knee, 0.52, -5.5, 14, 5, glow);
  if (active.has('calves')) muscleMarkup += musclePatch(knee, ankle, 0.42, -5, 11.5, 4.4, glow);
  if (active.has('tibialis')) muscleMarkup += musclePatch(knee, ankle, 0.48, 4.5, 11, 3.6, glow);

  return `
    ${eqBack}
    ${farLegMarkup}
    <!-- Main Sculpted Stylized Athlete -->
    <g class="athlete-figure">
      <path d="${limbPath(hip, knee, 10.5, 7.6)}" fill="#eef3fa" stroke="#cbd5e1" stroke-width="0.9" />
      <path d="${limbPath(knee, ankle, 7.2, 4.8)}" fill="#eef3fa" stroke="#cbd5e1" stroke-width="0.9" />
      <path d="${limbPath(ankle, toe, 4.8, 3.8)}" fill="#eef3fa" stroke="#cbd5e1" stroke-width="0.9" />
      <path d="${limbPath(hip, shoulder, 11, 13)}" fill="#f6f9fd" stroke="#cbd5e1" stroke-width="0.9" />
      <circle cx="${head.x.toFixed(1)}" cy="${head.y.toFixed(1)}" r="11" fill="#f6f9fd" stroke="#cbd5e1" stroke-width="0.9" />
      ${muscleMarkup}
      <path d="${limbPath(shoulder, elbow, 7.2, 5.6)}" fill="#f8fafd" stroke="#cbd5e1" stroke-width="0.9" />
      <path d="${limbPath(elbow, handEnd, 5.4, 4)}" fill="#f8fafd" stroke="#cbd5e1" stroke-width="0.9" />
      ${active.has('biceps') ? musclePatch(shoulder, elbow, 0.52, -3.5, 9.5, 3.8, glow) : ''}
      ${active.has('triceps') ? musclePatch(shoulder, elbow, 0.5, 3.8, 10, 3.8, glow) : ''}
      ${active.has('forearms') ? musclePatch(elbow, handEnd, 0.44, -1.5, 9.5, 3.4, glow) : ''}
      ${active.has('delts') ? `<circle cx="${shoulder.x.toFixed(1)}" cy="${shoulder.y.toFixed(1)}" r="6.8" fill="url(#grad-heat-high)" opacity="${(0.42 + glow * 0.58).toFixed(2)}" ${glow > 0.72 ? 'filter="url(#muscle-glow)"' : ''} />` : ''}
    </g>
    ${eqFront}
  `;
}

// ============================================================================
// FRONT VIEW RENDERER
// ============================================================================
function renderFrontFrame(spec, p, glow) {
  const s = spec.start;
  const e = spec.end;
  const floor = 212;

  const cx = lerp(s.cx, e.cx, p);
  const cy = lerp(s.cy, e.cy, p);
  const lean = lerp(s.lean || 0, e.lean || 0, p);
  const shrug = lerp(s.shrug || 0, e.shrug || 0, p);

  const torsoAng = -90 + lean;
  const pelvis = { x: cx, y: cy };
  const chestCenter = pt(pelvis.x, pelvis.y, torsoAng, 44);
  const neck = pt(chestCenter.x, chestCenter.y, torsoAng, 10);
  const head = pt(neck.x, neck.y, torsoAng, 13);

  const perpRad = (torsoAng + 90) * DEG;
  const shHalf = 19;
  const hipHalf = 11;

  const lSh = { x: chestCenter.x - Math.cos(perpRad) * shHalf, y: chestCenter.y - Math.sin(perpRad) * shHalf + shrug };
  const rSh = { x: chestCenter.x + Math.cos(perpRad) * shHalf, y: chestCenter.y + Math.sin(perpRad) * shHalf + shrug };
  const lHip = { x: pelvis.x - Math.cos(perpRad) * hipHalf, y: pelvis.y - Math.sin(perpRad) * hipHalf };
  const rHip = { x: pelvis.x + Math.cos(perpRad) * hipHalf, y: pelvis.y + Math.sin(perpRad) * hipHalf };

  const lEl = pt(lSh.x, lSh.y, lerp(s.lUArm, e.lUArm, p), 31);
  const lHd = pt(lEl.x, lEl.y, lerp(s.lFArm, e.lFArm, p), 28);
  const rEl = pt(rSh.x, rSh.y, lerp(s.rUArm, e.rUArm, p), 31);
  const rHd = pt(rEl.x, rEl.y, lerp(s.rFArm, e.rFArm, p), 28);

  const legLen = s.seated ? 28 : 40;
  const shinLen = s.seated ? 28 : 38;
  const lKn = pt(lHip.x, lHip.y, lerp(s.lThigh, e.lThigh, p), legLen);
  const lAn = pt(lKn.x, lKn.y, lerp(s.lShin, e.lShin, p), shinLen);
  const rKn = pt(rHip.x, rHip.y, lerp(s.rThigh, e.rThigh, p), legLen);
  const rAn = pt(rKn.x, rKn.y, lerp(s.rShin, e.rShin, p), shinLen);

  let eqBack = `<line x1="32" y1="${floor}" x2="388" y2="${floor}" stroke="#243247" stroke-width="2" />`;
  let eqFront = '';
  const eq = spec.equip || {};

  if (s.seated) {
    eqBack += `
      <rect x="${(cx - 26).toFixed(1)}" y="160" width="52" height="10" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.4" />
      <rect x="${(cx - 6).toFixed(1)}" y="170" width="12" height="${floor - 170}" fill="#182234" />
    `;
  }

  switch (eq.type) {
    case 'front-barbell':
      eqFront += `
        <line x1="${(lHd.x - 26).toFixed(1)}" y1="${lHd.y.toFixed(1)}" x2="${(rHd.x + 26).toFixed(1)}" y2="${rHd.y.toFixed(1)}" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round" />
        <rect x="${(lHd.x - 24).toFixed(1)}" y="${(lHd.y - 12).toFixed(1)}" width="7" height="24" rx="2" fill="#1e293b" stroke="var(--accent-bright)" stroke-width="1.3" />
        <rect x="${(rHd.x + 17).toFixed(1)}" y="${(rHd.y - 12).toFixed(1)}" width="7" height="24" rx="2" fill="#1e293b" stroke="var(--accent-bright)" stroke-width="1.3" />
      `;
      break;
    case 'front-low-cable-bar':
      eqBack += `<circle cx="210" cy="${floor - 6}" r="5" fill="#0f172a" stroke="var(--accent-bright)" stroke-width="1.5" />`;
      eqFront += `
        <line x1="210" y1="${floor - 6}" x2="${((lHd.x + rHd.x) / 2).toFixed(1)}" y2="${((lHd.y + rHd.y) / 2).toFixed(1)}" stroke="var(--accent-bright)" stroke-width="1.8" stroke-dasharray="4 2" />
        <line x1="${(lHd.x - 8).toFixed(1)}" y1="${lHd.y.toFixed(1)}" x2="${(rHd.x + 8).toFixed(1)}" y2="${rHd.y.toFixed(1)}" stroke="#cbd5e1" stroke-width="3.4" stroke-linecap="round" />
      `;
      break;
    case 'front-single-high-cable':
      eqBack += drawCableColumn(334, 34, rHd.x, rHd.y, floor);
      break;
    case 'front-side-cable':
      eqBack += drawCableColumn(98, 134, rHd.x, rHd.y, floor);
      break;
    case 'front-lean-post-db':
      eqBack += `<rect x="134" y="28" width="9" height="${floor - 28}" rx="2" fill="#1e293b" stroke="#475569" stroke-width="1.3" />`;
      eqFront += drawDumbbell(rHd.x, rHd.y);
      break;
    case 'front-lat-machine':
      eqBack += `
        <line x1="${lEl.x.toFixed(1)}" y1="${lEl.y.toFixed(1)}" x2="${(lEl.x - 16).toFixed(1)}" y2="${(lEl.y - 24).toFixed(1)}" stroke="#475569" stroke-width="4" />
        <line x1="${rEl.x.toFixed(1)}" y1="${rEl.y.toFixed(1)}" x2="${(rEl.x + 16).toFixed(1)}" y2="${(rEl.y - 24).toFixed(1)}" stroke="#475569" stroke-width="4" />
      `;
      eqFront += `
        <circle cx="${lEl.x.toFixed(1)}" cy="${lEl.y.toFixed(1)}" r="5" fill="#263449" stroke="var(--accent-bright)" stroke-width="1.5" />
        <circle cx="${rEl.x.toFixed(1)}" cy="${rEl.y.toFixed(1)}" r="5" fill="#263449" stroke="var(--accent-bright)" stroke-width="1.5" />
      `;
      break;
    case 'front-pec-deck':
      eqBack += `
        <rect x="196" y="72" width="28" height="84" rx="8" fill="#182234" stroke="#334155" stroke-width="1.4" />
        <line x1="176" y1="64" x2="${lHd.x.toFixed(1)}" y2="${lHd.y.toFixed(1)}" stroke="#475569" stroke-width="3.5" />
        <line x1="244" y1="64" x2="${rHd.x.toFixed(1)}" y2="${rHd.y.toFixed(1)}" stroke="#475569" stroke-width="3.5" />
      `;
      eqFront += `
        <circle cx="${lHd.x.toFixed(1)}" cy="${lHd.y.toFixed(1)}" r="4.5" fill="var(--accent-bright)" />
        <circle cx="${rHd.x.toFixed(1)}" cy="${rHd.y.toFixed(1)}" r="4.5" fill="var(--accent-bright)" />
      `;
      break;
    case 'front-dual-cross-cable':
      eqBack += drawCableColumn(76, 86, rHd.x, rHd.y, floor);
      eqBack += drawCableColumn(344, 86, lHd.x, lHd.y, floor);
      break;
    case 'front-dual-low-cable':
      eqBack += drawCableColumn(76, 196, lHd.x, lHd.y, floor);
      eqBack += drawCableColumn(344, 196, rHd.x, rHd.y, floor);
      break;
    case 'front-dual-mid-cable':
      eqBack += drawCableColumn(76, 122, lHd.x, lHd.y, floor);
      eqBack += drawCableColumn(344, 122, rHd.x, rHd.y, floor);
      break;
    case 'front-seated-db':
    case 'front-standing-db':
      eqFront += drawDumbbell(lHd.x, lHd.y) + drawDumbbell(rHd.x, rHd.y);
      break;
    case 'front-woodchop-cable':
      eqBack += drawCableColumn(78, 44, rHd.x, rHd.y, floor);
      break;
    case 'front-pallof-cable':
      eqBack += drawCableColumn(78, 108, (lHd.x + rHd.x) / 2, (lHd.y + rHd.y) / 2, floor);
      break;
    case 'front-pullup-bar':
      eqBack += `
        <line x1="146" y1="22" x2="274" y2="22" stroke="#64748b" stroke-width="5" stroke-linecap="round" />
        <line x1="154" y1="22" x2="154" y2="${floor}" stroke="#1e293b" stroke-width="6" />
        <line x1="266" y1="22" x2="266" y2="${floor}" stroke="#1e293b" stroke-width="6" />
      `;
      break;
    case 'front-ankle-cable-abduct':
      eqBack += drawCableColumn(116, 196, rAn.x, rAn.y, floor);
      break;
    case 'front-ankle-cable-adduct':
      eqBack += drawCableColumn(332, 196, rAn.x, rAn.y, floor);
      break;
    case 'front-hip-machine':
      eqFront += `
        <circle cx="${lKn.x.toFixed(1)}" cy="${lKn.y.toFixed(1)}" r="6" fill="#263449" stroke="var(--accent-bright)" stroke-width="1.6" />
        <circle cx="${rKn.x.toFixed(1)}" cy="${rKn.y.toFixed(1)}" r="6" fill="#263449" stroke="var(--accent-bright)" stroke-width="1.6" />
      `;
      break;
    case 'front-sumo-db':
      eqFront += drawDumbbell((lHd.x + rHd.x) / 2, (lHd.y + rHd.y) / 2 + 4);
      break;
    default:
      break;
  }

  // Frontal active muscle overlays
  const active = new Set(spec.muscles || []);
  const op = (0.42 + glow * 0.58).toFixed(2);
  const flt = glow > 0.72 ? 'filter="url(#muscle-glow)"' : '';
  let muscleMarkup = '';

  if (active.has('traps')) {
    const ltX = (lSh.x + 10).toFixed(1), ltY = (lSh.y - 1).toFixed(1);
    const rtX = (rSh.x - 10).toFixed(1), rtY = (rSh.y - 1).toFixed(1);
    muscleMarkup += `
      <ellipse cx="${ltX}" cy="${ltY}" rx="8.5" ry="3.8" transform="rotate(-18 ${ltX} ${ltY})" fill="url(#grad-heat-high)" opacity="${op}" ${flt} />
      <ellipse cx="${rtX}" cy="${rtY}" rx="8.5" ry="3.8" transform="rotate(18 ${rtX} ${rtY})" fill="url(#grad-heat-high)" opacity="${op}" ${flt} />
    `;
  }
  if (active.has('delts')) {
    muscleMarkup += `
      <circle cx="${lSh.x.toFixed(1)}" cy="${lSh.y.toFixed(1)}" r="7" fill="url(#grad-heat-high)" opacity="${op}" ${flt} />
      <circle cx="${rSh.x.toFixed(1)}" cy="${rSh.y.toFixed(1)}" r="7" fill="url(#grad-heat-high)" opacity="${op}" ${flt} />
    `;
  }
  if (active.has('chest')) {
    muscleMarkup += `
      <ellipse cx="${(chestCenter.x - 9).toFixed(1)}" cy="${(chestCenter.y + 7).toFixed(1)}" rx="8.5" ry="6.5" fill="url(#grad-heat-high)" opacity="${op}" ${flt} />
      <ellipse cx="${(chestCenter.x + 9).toFixed(1)}" cy="${(chestCenter.y + 7).toFixed(1)}" rx="8.5" ry="6.5" fill="url(#grad-heat-high)" opacity="${op}" ${flt} />
    `;
  }
  if (active.has('lats') || active.has('upper-back')) {
    muscleMarkup += `
      <ellipse cx="${(chestCenter.x - 13).toFixed(1)}" cy="${(chestCenter.y + 18).toFixed(1)}" rx="5.5" ry="13" fill="url(#grad-heat-high)" opacity="${op}" ${flt} />
      <ellipse cx="${(chestCenter.x + 13).toFixed(1)}" cy="${(chestCenter.y + 18).toFixed(1)}" rx="5.5" ry="13" fill="url(#grad-heat-high)" opacity="${op}" ${flt} />
    `;
  }
  if (active.has('obliques')) {
    muscleMarkup += `
      <ellipse cx="${(pelvis.x - 11).toFixed(1)}" cy="${(pelvis.y - 14).toFixed(1)}" rx="4.5" ry="11" fill="url(#grad-heat-high)" opacity="${op}" ${flt} />
      <ellipse cx="${(pelvis.x + 11).toFixed(1)}" cy="${(pelvis.y - 14).toFixed(1)}" rx="4.5" ry="11" fill="url(#grad-heat-high)" opacity="${op}" ${flt} />
    `;
  }
  if (active.has('abs')) {
    muscleMarkup += `<rect x="${(pelvis.x - 6.5).toFixed(1)}" y="${(pelvis.y - 26).toFixed(1)}" width="13" height="22" rx="5" fill="url(#grad-heat-high)" opacity="${op}" ${flt} />`;
  }
  if (active.has('biceps')) {
    muscleMarkup += musclePatch(rSh, rEl, 0.5, 0, 9.5, 4.2, glow);
  }
  if (active.has('triceps')) {
    muscleMarkup += musclePatch(lSh, lEl, 0.5, 0, 9, 4, glow) + musclePatch(rSh, rEl, 0.5, 0, 9, 4, glow);
  }
  if (active.has('forearms')) {
    muscleMarkup += musclePatch(rEl, rHd, 0.45, 0, 9, 3.6, glow);
  }
  if (active.has('glute-med') || active.has('glutes')) {
    muscleMarkup += `
      <ellipse cx="${(lHip.x - 5).toFixed(1)}" cy="${(lHip.y + 2).toFixed(1)}" rx="5.5" ry="8" fill="url(#grad-heat-high)" opacity="${op}" ${flt} />
      <ellipse cx="${(rHip.x + 5).toFixed(1)}" cy="${(rHip.y + 2).toFixed(1)}" rx="5.5" ry="8" fill="url(#grad-heat-high)" opacity="${op}" ${flt} />
    `;
  }
  if (active.has('adductors')) {
    muscleMarkup += musclePatch(lHip, lKn, 0.44, -4, 12, 4.4, glow) + musclePatch(rHip, rKn, 0.44, 4, 12, 4.4, glow);
  }
  if (active.has('quads')) {
    muscleMarkup += musclePatch(lHip, lKn, 0.52, 0, 13, 5, glow) + musclePatch(rHip, rKn, 0.52, 0, 13, 5, glow);
  }

  // Sculpted trapezoidal frontal torso
  const torsoPoly = `
    M ${(lSh.x - 2).toFixed(1)} ${(lSh.y + 2).toFixed(1)}
    L ${(rSh.x + 2).toFixed(1)} ${(rSh.y + 2).toFixed(1)}
    L ${(rHip.x + 3).toFixed(1)} ${(rHip.y + 3).toFixed(1)}
    L ${(lHip.x - 3).toFixed(1)} ${(lHip.y + 3).toFixed(1)} Z
  `;

  return `
    ${eqBack}
    <g class="athlete-figure">
      <path d="${limbPath(lHip, lKn, 8.6, 6.6)}" fill="#eef3fa" stroke="#cbd5e1" stroke-width="0.9" />
      <path d="${limbPath(lKn, lAn, 6.2, 4.3)}" fill="#eef3fa" stroke="#cbd5e1" stroke-width="0.9" />
      <path d="${limbPath(rHip, rKn, 8.6, 6.6)}" fill="#eef3fa" stroke="#cbd5e1" stroke-width="0.9" />
      <path d="${limbPath(rKn, rAn, 6.2, 4.3)}" fill="#eef3fa" stroke="#cbd5e1" stroke-width="0.9" />
      <path d="${limbPath(chestCenter, head, 6.5, 5.2)}" fill="#f1f5fb" />
      <path d="${torsoPoly}" fill="#f6f9fd" stroke="#cbd5e1" stroke-width="0.9" stroke-linejoin="round" />
      <circle cx="${head.x.toFixed(1)}" cy="${head.y.toFixed(1)}" r="10.8" fill="#f6f9fd" stroke="#cbd5e1" stroke-width="0.9" />
      <path d="${limbPath(lSh, lEl, 6.2, 4.8)}" fill="#f8fafd" stroke="#cbd5e1" stroke-width="0.9" />
      <path d="${limbPath(lEl, lHd, 4.6, 3.5)}" fill="#f8fafd" stroke="#cbd5e1" stroke-width="0.9" />
      <path d="${limbPath(rSh, rEl, 6.2, 4.8)}" fill="#f8fafd" stroke="#cbd5e1" stroke-width="0.9" />
      <path d="${limbPath(rEl, rHd, 4.6, 3.5)}" fill="#f8fafd" stroke="#cbd5e1" stroke-width="0.9" />
      ${muscleMarkup}
    </g>
    ${eqFront}
  `;
}

/**
 * Controller class managing smooth 60fps animation playback, scrubbing, speed, and telemetry
 */
export class ExerciseAnimator {
  constructor({ svgEl, phaseEl, emgValEl, scrubberEl }) {
    this.svgEl = svgEl;
    this.phaseEl = phaseEl;
    this.emgValEl = emgValEl;
    this.scrubberEl = scrubberEl;
    this.playing = true;
    this.speed = 1;
    this.u = 0.65;
    this.peakEmg = 92;
    this.spec = ANIM_SPECS['press-incline-db'];
    this.lastTs = null;
    this.rafId = null;
  }

  setExercise(animKey, peakEmg) {
    this.spec = ANIM_SPECS[animKey] || ANIM_SPECS['press-incline-db'];
    this.peakEmg = peakEmg || 90;
    this.u = 0.54;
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
    if (!this.svgEl || !this.spec) return;
    const { p, phase, glow } = evaluateRepCycle(this.u);
    const markup = this.spec.view === 'front'
      ? renderFrontFrame(this.spec, p, glow)
      : renderSideFrame(this.spec, p, glow);

    this.svgEl.innerHTML = markup;
    if (this.phaseEl) this.phaseEl.textContent = phase;
    if (this.emgValEl) {
      const live = Math.round(this.peakEmg * (0.48 + glow * 0.52));
      this.emgValEl.textContent = `${live}%`;
    }
    if (this.scrubberEl && document.activeElement !== this.scrubberEl) {
      this.scrubberEl.value = String(Math.round(this.u * 100));
    }
  }

  start() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    const loop = (ts) => {
      if (this.lastTs !== null && this.playing) {
        const dt = Math.min((ts - this.lastTs) / 1000, 0.08);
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
  }
}
