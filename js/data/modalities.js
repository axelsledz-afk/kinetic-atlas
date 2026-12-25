/**
 * Training modalities: Strength, Plyometrics, Stabilization, Isometrics.
 * Single source of truth for semantic studio colors, 3D shader uniforms,
 * camera focus behavior, and dynamic KPI card labels.
 */

export const MODALITY_IDS = ['strength', 'plyo', 'stab', 'iso'];

export const MODALITIES = {
  strength: {
    id: 'strength',
    label: 'Strength',
    short: 'Strength',
    tagline: 'Mechanical tension & progressive overload',
    hex: '#f43f5e',
    soft: '#fda4af',
    deep: '#7c182c',
    pullCore: '#ffe4e9',
    pullEdge: '#e11d48',
    labelText: '#fda4af',
    // Linear-space 3D shader & bloom colors
    hot3d: [1.0, 0.04, 0.14],
    fleshLo: [0.46, 0.025, 0.055],
    fleshHi: [0.88, 0.045, 0.155],
    bloomHue: [1.0, 0.12, 0.24],
    rimHex: 0xffb3c1,
    tendonGlow: 0.0,
    camMult: 1.0,
    atlasMult: 1.0,
    hidePath: false,
    scoreLabel: 'Tension score',
    liveLabel: 'tension',
    kpiLabels: ['Peak EMG', 'Hypertrophy', 'Sets × Reps'],
    scoreInfo: '<p>How well an exercise loads this muscle for strength and hypertrophy (0–100), weighing growth studies, EMG, and loaded stretch mechanics.</p>',
  },
  plyo: {
    id: 'plyo',
    label: 'Plyometrics',
    short: 'Plyo',
    tagline: 'Explosive RFD, elastic recoil & full kinetic chain',
    hex: '#00e5ff',
    soft: '#7df4ff',
    deep: '#0a4c5e',
    pullCore: '#e0fcff',
    pullEdge: '#00bcd4',
    labelText: '#7df4ff',
    hot3d: [0.02, 0.88, 1.0],
    fleshLo: [0.04, 0.25, 0.34],
    fleshHi: [0.02, 0.78, 0.94],
    bloomHue: [0.08, 0.88, 1.0],
    rimHex: 0x99f6ff,
    tendonGlow: 0.68,
    camMult: 1.24,
    atlasMult: 1.18,
    hidePath: false,
    scoreLabel: 'Explosive RFD',
    liveLabel: 'impulse',
    kpiLabels: ['Explosive RFD', 'Contact & SSC', 'Contacts'],
    scoreInfo: '<p>Rate of Force Development (RFD) &amp; elastic Stretch-Shortening Cycle (SSC) score (0–100), emphasizing rapid ground-contact impulse, tendon spring return, and full-chain power.</p>',
  },
  stab: {
    id: 'stab',
    label: 'Stabilization',
    short: 'Stabilize',
    tagline: 'Joint control, co-contraction & anti-rotation',
    hex: '#10b981',
    soft: '#6ee7b7',
    deep: '#0b4f3a',
    pullCore: '#dffef1',
    pullEdge: '#059669',
    labelText: '#6ee7b7',
    hot3d: [0.04, 0.90, 0.56],
    fleshLo: [0.04, 0.27, 0.18],
    fleshHi: [0.05, 0.76, 0.48],
    bloomHue: [0.10, 0.92, 0.60],
    rimHex: 0xa7f3d0,
    tendonGlow: 0.26,
    camMult: 1.06,
    atlasMult: 1.06,
    hidePath: false,
    scoreLabel: 'Control score',
    liveLabel: 'stability',
    kpiLabels: ['Co-Active', 'Stability', 'Control'],
    scoreInfo: '<p>Joint stability &amp; neuromuscular co-contraction score (0–100), measuring how strongly this muscle and its synergists control alignment against imbalance or rotation.</p>',
  },
  iso: {
    id: 'iso',
    label: 'Isometrics',
    short: 'Isometric',
    tagline: 'Static time-under-tension & tendon loading',
    hex: '#f59e0b',
    soft: '#fcd34d',
    deep: '#6b3a07',
    pullCore: '#fff3cc',
    pullEdge: '#d97706',
    labelText: '#fcd34d',
    hot3d: [1.0, 0.54, 0.02],
    fleshLo: [0.42, 0.19, 0.02],
    fleshHi: [0.90, 0.50, 0.03],
    bloomHue: [1.0, 0.60, 0.08],
    rimHex: 0xfde68a,
    tendonGlow: 0.88,
    camMult: 0.76,
    atlasMult: 0.76,
    hidePath: true,
    scoreLabel: 'Tendon & TUT',
    liveLabel: 'hold tension',
    kpiLabels: ['Tendon TUT', 'Joint Angle', 'Hold Time'],
    scoreInfo: '<p>Static mechanical tension &amp; tendon-loading stimulus (0–100) at the target joint angle. Ideal for tendon stiffness, analgesia, and high-threshold motor-unit recruitment without joint shear.</p>',
  },
};

export const isModality = (m) => Object.hasOwn(MODALITIES, m);

/** Default KPI telemetry derived cleanly for existing strength exercises. */
export function kpiOf(ex) {
  if (ex.kpi) return ex.kpi;
  const topScore = ex.top?.[0]?.[1] || 85;
  const emg = Math.min(99, Math.max(52, Math.round(topScore * 0.98 + (ex.cat === 'Push' || ex.cat === 'Legs' ? 1 : 0))));
  const hyp = Math.min(99, Math.max(55, topScore));
  return {
    v1: `${emg}%`,
    p1: emg,
    sub1: '% MVIC estimate',
    v2: `${hyp}`,
    p2: hyp,
    sub2: 'Stimulus / 100',
    v3: ex.dose,
    sub3: `Rest ${ex.rest}`,
  };
}
