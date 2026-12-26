/**
 * Training modalities: Strength, Plyometrics, Stabilization, Isometrics, Mobility.
 * Single source of truth for semantic studio colors, 3D shader uniforms,
 * camera focus behavior, multi-select helpers, and modality-tailored metadata.
 */

export const MODALITY_IDS = ['strength', 'plyo', 'stab', 'iso', 'mobility'];

export const PLYO_PHASES = ['Load', 'Take-off', 'Flight', 'Land'];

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
    scoreInfo: '<p>How well an exercise loads this muscle for strength and hypertrophy (0–100), weighing muscle-growth studies first, then EMG and loaded-stretch mechanics.</p>',
  },
  plyo: {
    id: 'plyo',
    label: 'Plyometrics',
    short: 'Plyo',
    tagline: 'Explosive impulse, elastic recoil & landing mechanics',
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
    scoreLabel: 'Explosive impulse',
    liveLabel: 'impulse',
    kpiLabels: ['SSC & contact', 'Force & landing', 'Contacts & rest'],
    scoreInfo: '<p>Rate of Force Development (RFD) and Stretch-Shortening Cycle (SSC) demand (0–100), emphasizing rapid impulse, elastic tendon return, and athletic landing control.</p>',
  },
  stab: {
    id: 'stab',
    label: 'Stabilization',
    short: 'Stabilize',
    tagline: 'Joint alignment, anti-rotation & neuromuscular control',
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
    kpiLabels: ['Control plane', 'Balance demand', 'Tempo & breath'],
    scoreInfo: '<p>Joint stability and neuromuscular control demand (0–100), measuring how strongly this muscle and its synergists hold alignment against imbalance or unwanted rotation.</p>',
  },
  iso: {
    id: 'iso',
    label: 'Isometrics',
    short: 'Isometric',
    tagline: 'Static joint-angle tension & tendon stiffness',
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
    scoreLabel: 'Static load',
    liveLabel: 'hold tension',
    kpiLabels: ['Joint angle', 'Hold & effort', 'Tissue target'],
    scoreInfo: '<p>Static mechanical tension and tendon-loading stimulus (0–100) at the target joint angle. Effective for tendon stiffness, analgesia, and motor-unit recruitment without joint shear.</p>',
  },
  mobility: {
    id: 'mobility',
    label: 'Mobility',
    short: 'Mobility',
    tagline: 'Active flexibility, joint ROM & end-range control',
    hex: '#a855f7',
    soft: '#d8b4fe',
    deep: '#581c87',
    pullCore: '#f3e8ff',
    pullEdge: '#9333ea',
    labelText: '#d8b4fe',
    hot3d: [0.64, 0.22, 1.0],
    fleshLo: [0.22, 0.08, 0.36],
    fleshHi: [0.58, 0.20, 0.94],
    bloomHue: [0.68, 0.28, 1.0],
    rimHex: 0xd8b4fe,
    tendonGlow: 0.32,
    camMult: 1.04,
    atlasMult: 1.04,
    hidePath: false,
    scoreLabel: 'ROM & control',
    liveLabel: 'mobility',
    kpiLabels: ['Target joint & ROM', 'End-range focus', 'Breathing & hold'],
    scoreInfo: '<p>Active joint range-of-motion and end-range neuromuscular control demand (0–100), weighing loaded stretch, articular capsule space (CARs / PAILs-RAILs), and active muscle strength at end range.</p>',
  },
};

export const isModality = (m) => Object.hasOwn(MODALITIES, m);

/** Normalize a single modality, delimiter string, 'all'/'mix', or array into 1–5 valid modality IDs. */
export function normMods(v) {
  if (!v) return ['strength'];
  if (v === 'all' || v === 'mix') return [...MODALITY_IDS];
  const raw = Array.isArray(v) ? v : String(v).split(/[+,]/);
  const out = [];
  for (const k of raw) {
    const id = String(k).trim();
    if (isModality(id) && !out.includes(id)) out.push(id);
  }
  return out.length ? out : ['strength'];
}

/** Human-readable title for 1–5 selected modalities. */
export function modsTitle(mods, { short = false } = {}) {
  const m = normMods(mods);
  if (m.length === 1) return short ? MODALITIES[m[0]].short : MODALITIES[m[0]].label;
  if (m.length === MODALITY_IDS.length) return short ? 'All' : 'All modalities';
  return m.map((k) => (short ? MODALITIES[k].short : MODALITIES[k].label)).join(' + ');
}

/** Modality-tailored 3-row minimal summary for Stabilization, Isometrics, Plyometrics, and Mobility (empty for Strength). */
export function metaItems(ex) {
  if (!ex || ex.mod === 'strength' || !ex.meta) return [];
  if (ex.mod === 'stab') {
    return [
      { label: 'Control plane', value: ex.meta.plane },
      { label: 'Balance demand', value: ex.meta.demand },
      { label: 'Tempo & breath', value: ex.meta.tempo },
    ];
  }
  if (ex.mod === 'iso') {
    return [
      { label: 'Joint angle', value: ex.meta.angle },
      { label: 'Hold & effort', value: ex.meta.hold },
      { label: 'Tissue target', value: ex.meta.tissue },
    ];
  }
  if (ex.mod === 'plyo') {
    return [
      { label: 'SSC & contact', value: ex.meta.ssc },
      { label: 'Force & landing', value: ex.meta.focus },
      { label: 'Contacts & rest', value: ex.meta.dose },
    ];
  }
  if (ex.mod === 'mobility') {
    return [
      { label: 'Target joint & ROM', value: ex.meta.joint },
      { label: 'End-range focus', value: ex.meta.focus },
      { label: 'Breathing & hold', value: ex.meta.breath },
    ];
  }
  return [];
}

/** Partition an exercise's active muscles into primary drivers/stabilizers/stretch targets vs synergists/active controllers. */
export function muscleRoles(ex) {
  const top = ex?.top || [];
  if (!top.length) return { primary: [], synergists: [] };
  if (ex.mod === 'mobility') {
    const activeList = Array.isArray(ex.meta?.active) ? ex.meta.active : null;
    if (activeList && activeList.length) {
      const activeSet = new Set(activeList);
      const stretchPool = top.filter(([m]) => !activeSet.has(m));
      const activePool = top.filter(([m]) => activeSet.has(m));
      if (stretchPool.length && activePool.length) {
        const stretchCut = Math.max(70, stretchPool[0][1] - 16);
        const primary = [];
        const overflow = [];
        for (const entry of stretchPool) {
          if (primary.length < 3 && (primary.length === 0 || entry[1] >= stretchCut)) primary.push(entry);
          else overflow.push(entry);
        }
        return { primary, synergists: [...activePool, ...overflow] };
      }
    }
    const peak = top[0][1];
    const cutoff = Math.max(78, peak - 12);
    const primary = [];
    const synergists = [];
    for (const entry of top) {
      if (primary.length < 3 && (primary.length === 0 || entry[1] >= cutoff)) primary.push(entry);
      else synergists.push(entry);
    }
    if (!synergists.length && primary.length > 1) synergists.push(primary.pop());
    return { primary, synergists };
  }
  const peak = top[0][1];
  const cutoff = ex.mod === 'stab' ? Math.max(82, peak - 8) : Math.max(80, peak - 10);
  const primary = [];
  const synergists = [];
  for (const entry of top) {
    if (primary.length < 3 && (primary.length === 0 || entry[1] >= cutoff)) primary.push(entry);
    else synergists.push(entry);
  }
  return { primary, synergists };
}

/** Backwards-compatible KPI summary derived cleanly from exercise metadata. */
export function kpiOf(ex) {
  const rows = metaItems(ex);
  if (rows.length === 3) {
    const topScore = ex.top?.[0]?.[1] || 85;
    return {
      v1: rows[0].value,
      p1: topScore,
      sub1: rows[0].label,
      v2: rows[1].value,
      p2: Math.max(60, topScore - 4),
      sub2: rows[1].label,
      v3: rows[2].value,
      sub3: rows[2].label,
    };
  }
  const topScore = ex.top?.[0]?.[1] || 85;
  const emg = Math.min(96, Math.max(52, Math.round(topScore * 0.96 + (ex.cat === 'Push' || ex.cat === 'Legs' ? 1 : 0))));
  return {
    v1: `${emg}%`,
    p1: emg,
    sub1: '% MVIC estimate',
    v2: `${topScore}`,
    p2: topScore,
    sub2: 'Tension / 100',
    v3: ex.dose,
    sub3: `Rest ${ex.rest}`,
  };
}
