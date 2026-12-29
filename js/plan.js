/**
 * The workout builder: minutes and muscles in, a complete workout out.
 *
 * 1. Every exercise gets a price in minutes: walking over and setting up, the
 *    sets themselves and the rest in between.
 * 2. Every set gives its muscles a stimulus that follows the tension score.
 *    More sets for one muscle add less and less.
 * 3. The search looks for the exercises and sets that give the chosen muscles
 *    the most stimulus within the time, and stops where extra sets add little.
 *
 * The rules lean on research: exercises for several muscles save time and a
 * short warm-up will do (Iversen 2021), resting longer than about 90 seconds
 * hardly adds growth (Singer 2024), and beyond some 11 sets per muscle in one
 * session little is gained (Remmert 2025).
 */
import { EXERCISES, ranked, similar } from './data/exercises.js';
import { MUSCLES } from './data/muscles.js';
import { gearOf } from './data/gear.js';
import { MODALITIES, MODALITY_IDS, modsTitle, normMods } from './data/modalities.js';

export const PLAN_MODS = {
  strength: 'Strength',
  plyo: 'Plyometrics',
  stab: 'Stabilization',
  iso: 'Isometrics',
  mobility: 'Mobility',
};

/** Sport & goal presets: one tap fills modalities and target muscles (freely tweakable). */
export const SPORT_PRESETS = [
  { id: 'swimmer', label: 'Swimmer', hint: 'Catch power, shoulder & core', mods: ['mobility', 'stab', 'strength'], keys: ['back', 'rotator-cuff', 'serratus', 'triceps', 'abs'] },
  { id: 'running', label: 'Runner', hint: 'Stride stiffness & tendon load', mods: ['iso', 'stab', 'strength'], keys: ['glutes', 'hamstrings', 'calves', 'quads', 'tibialis'] },
  { id: 'cyclist', label: 'Cyclist', hint: 'Pedal drive, hips & posture', mods: ['mobility', 'strength', 'stab'], keys: ['quads', 'glutes', 'hamstrings', 'hip-flexors', 'lower-back'] },
  { id: 'triathlete', label: 'Triathlete', hint: 'Swim, bike & run resilience', mods: ['mobility', 'iso', 'stab', 'strength'], keys: ['glutes', 'quads', 'calves', 'back', 'rotator-cuff', 'abs'] },
  { id: 'field-court', label: 'Field & Court', hint: 'Football, padel, basketball', mods: ['plyo', 'stab', 'strength'], keys: ['quads', 'hamstrings', 'glutes', 'calves', 'abs'] },
  { id: 'tendon-joint', label: 'Tendon & Joint Health', hint: 'Stiffness & joint control', mods: ['iso', 'stab'], keys: ['quads', 'calves', 'shoulders', 'rotator-cuff', 'glutes'] },
  { id: 'desk-reset', label: 'Desk / Posture Reset', hint: 'Hips, thoracic & posture', mods: ['mobility', 'stab'], keys: ['back', 'shoulders', 'hip-flexors', 'abs', 'chest'] },
  { id: 'hypertrophy', label: 'Classic Hypertrophy', hint: 'Strength & muscle growth', mods: ['strength'], keys: null },
];
export { normMods };
export function focusTitle(mods) {
  const m = normMods(mods);
  if (m.length === 1) return PLAN_MODS[m[0]];
  if (m.length === MODALITY_IDS.length) return 'Full athletic mix';
  return modsTitle(m, { short: true });
}

/** What people train together: [name, share of each muscle]. */
export const TRAIN = {
  chest: ['Chest', { 'mid-lower-chest': 55, 'upper-chest': 45 }], back: ['Back', { lats: 45, 'mid-traps': 40, 'lower-traps': 15 }], shoulders: ['Shoulders', { 'side-delts': 42, 'rear-delts': 33, 'front-delts': 25 }],
  biceps: ['Biceps', { 'biceps-long': 40, 'biceps-short': 35, brachialis: 25 }], triceps: ['Triceps', { 'triceps-long': 50, 'triceps-lateral': 50 }], forearms: ['Forearms', { forearms: 60, 'forearm-extensors': 40 }], abs: ['Abs', { 'upper-abs': 40, 'lower-abs': 35, obliques: 25 }],
  glutes: ['Glutes', { 'glute-max': 82, 'glute-med': 18 }], quads: ['Quads', { 'quads-outer': 38, 'quads-inner': 34, 'quads-center': 28 }], hamstrings: ['Hamstrings', { 'hamstrings-outer': 50, 'hamstrings-inner': 50 }], calves: ['Calves', { 'calves-gastroc': 55, 'calves-soleus': 45 }],
  traps: ['Upper Traps', { 'upper-traps': 1 }], 'lower-back': ['Lower Back', { 'lower-back': 1 }], adductors: ['Inner Thighs', { adductors: 1 }], 'hip-flexors': ['Hip Flexors', { 'hip-flexors': 1 }], 'rotator-cuff': ['Rotator Cuff', { 'rotator-cuff': 1 }], serratus: ['Serratus', { serratus: 1 }], tibialis: ['Shins', { tibialis: 1 }], neck: ['Neck', { neck: 1 }],
};
export const MAIN = Object.keys(TRAIN).slice(0, 11), REST = Object.keys(TRAIN).slice(11);
export const groupOf = (m) => Object.keys(TRAIN).find((g) => m in TRAIN[g][1]);
/** A target is one of the groups above, or a single muscle. */
export const target = (k) => (Object.hasOwn(TRAIN, k) ? TRAIN[k] : Object.hasOwn(MUSCLES, k) ? [MUSCLES[k].short, { [k]: 1 }] : null);
export const names = (keys) => keys.map((k) => target(k)[0]).join(', ');

export const TIMES = [20, 30, 45, 60, 75, 90];
/** Equipment to choose from. */
export const KIT = {
  all: ['Everything', () => true],
  machines: ['Machines and cables', (e) => /Machines|Cables/.test(gearOf(e))],
  free: ['Free weights', (e) => /Barbell|Dumbbells|Kettlebell/.test(gearOf(e)) || /Medicine ball|Stability ball|Band|Plyo box|Tib bar|Sliders|Dowel|Plate|Wall/i.test(e.gear) || (e.mod === 'mobility' && gearOf(e) === 'Bodyweight')],
  dumbbells: ['Dumbbells only', (e) => gearOf(e) === 'Dumbbells' || /^(Bodyweight|Bench|Step|Band|Plyo box|Stability ball|Dowel|Plate|Wall|Mat|Floor)$/i.test(e.gear) || (e.mod === 'mobility' && /Band|Dowel|Plate|Wall|Bench|Plyo box/i.test(e.gear))],
  body: ['Bodyweight', (e) => (gearOf(e) === 'Bodyweight' && !/^(Ab wheel|Parallettes|Captain)/.test(e.gear)) || /^(Plyo box|Stability ball|Sliders|Wall|Dowel|Mat|Floor)$/i.test(e.gear) || (e.mod === 'mobility' && /Band|Dowel|Wall|Bench|Plyo box/i.test(e.gear))],
};

/** What most people know and every gym has: the first choice. */
const STAPLE = new Set(('barbell-bench-press flat-db-bench-press machine-chest-press incline-barbell-press incline-db-press smith-incline-press machine-incline-press pec-deck seated-cable-fly cable-crossover low-to-high-cable-fly weighted-chest-dip push-up decline-push-up '
  + 'pull-up chin-up assisted-pull-up neutral-lat-pulldown wide-lat-pulldown reverse-grip-pulldown single-arm-cable-pulldown straight-arm-pulldown seated-cable-row seated-cable-row-wide machine-row machine-high-row barbell-row chest-supported-row incline-db-row db-row t-bar-row cable-face-pull inverted-row '
  + 'seated-db-ohp standing-db-press machine-shoulder-press smith-shoulder-press standing-barbell-ohp arnold-press cable-lateral-raise db-lateral-raise machine-lateral-raise reverse-pec-deck cable-rear-delt-fly bent-over-reverse-fly barbell-shrug dumbbell-shrug '
  + 'barbell-curl ez-bar-curl db-curl cable-curl incline-db-curl bayesian-cable-curl preacher-curl machine-preacher-curl concentration-curl db-hammer-curl cable-hammer-curl reverse-ez-curl cable-reverse-curl barbell-wrist-curl db-wrist-curl cable-wrist-curl reverse-wrist-curl farmers-walk '
  + 'close-grip-bench weighted-triceps-dip dip-machine cable-triceps-pushdown rope-pushdown overhead-cable-ext seated-db-overhead-ext skull-crusher machine-triceps-ext diamond-push-up bench-dip '
  + 'kneeling-cable-crunch machine-crunch weighted-decline-crunch ab-wheel-rollout hanging-leg-raise captains-chair-raise incline-reverse-crunch cable-reverse-crunch reverse-crunch bicycle-crunch crunch plank side-plank cable-woodchopper torso-rotation-machine side-bend russian-twist '
  + 'high-bar-back-squat barbell-front-squat smith-squat hack-squat leg-press goblet-squat db-squat leg-extension bulgarian-split-squat db-lunge walking-lunge step-up bodyweight-squat bodyweight-lunge barbell-rdl stiff-leg-deadlift single-leg-rdl conventional-deadlift trap-bar-deadlift seated-leg-curl lying-leg-curl '
  + 'barbell-hip-thrust single-leg-hip-thrust glute-machine cable-glute-kickback machine-hip-abduction cable-hip-abduction side-lying-hip-abduction glute-bridge back-extension-45 machine-hip-adduction cable-hip-adduction standing-calf-raise seated-calf-raise leg-press-calf-raise smith-calf-raise single-leg-calf-raise bodyweight-calf-raise '
  + 'standing-tib-raise cable-dorsiflexion band-dorsiflexion tib-bar-raise cable-external-rotation side-lying-external-rotation push-up-plus cable-knee-drive neck-curl neck-extension band-neck-extension '
  + 'incline-cable-fly katana-cable-ext cable-y-raise cable-pullover zottman-curl cable-reverse-wrist-curl standing-db-calf-raise half-kneeling-cable-chop garhammer-raise '
  + 'barbell-floor-press single-arm-incline-db-press half-kneeling-db-ohp band-external-rotation weighted-chin-up machine-pullover single-arm-cable-rear-delt seated-db-tibialis-raise double-kb-front-squat standing-barbell-calf-raise single-leg-seated-calf-raise half-kneeling-cable-lift band-lateral-neck '
  + 'cross-cable-lateral-raise band-internal-rotation prone-w-raise single-arm-straight-arm-pulldown seated-cable-leg-extension seated-band-hip-abduction eccentric-step-down single-leg-leg-press-calf bent-knee-standing-calf-raise single-leg-lying-leg-curl weighted-hanging-knee-raise cable-neck-extension band-neck-flexion weighted-plank barbell-rollout').split(' '));
/** The classics of every group: these come first. */
const CORE = new Set(('barbell-bench-press flat-db-bench-press incline-barbell-press incline-db-press machine-chest-press pec-deck seated-cable-fly pull-up chin-up neutral-lat-pulldown wide-lat-pulldown seated-cable-row seated-cable-row-wide barbell-row chest-supported-row machine-row cable-face-pull '
  + 'seated-db-ohp machine-shoulder-press standing-barbell-ohp cable-lateral-raise db-lateral-raise machine-lateral-raise reverse-pec-deck cable-rear-delt-fly ez-bar-curl barbell-curl db-curl incline-db-curl preacher-curl db-hammer-curl close-grip-bench cable-triceps-pushdown rope-pushdown overhead-cable-ext seated-db-overhead-ext '
  + 'high-bar-back-squat hack-squat leg-press leg-extension bulgarian-split-squat barbell-rdl seated-leg-curl lying-leg-curl barbell-hip-thrust machine-hip-abduction standing-calf-raise seated-calf-raise kneeling-cable-crunch hanging-leg-raise incline-reverse-crunch cable-woodchopper barbell-wrist-curl reverse-wrist-curl '
  + 'barbell-shrug dumbbell-shrug back-extension-45 machine-hip-adduction').split(' '));
/** Hard to learn, or on a machine few gyms have: only when little else is left. */
const ODD = new Set(('handstand-push-up pike-push-up dragon-flag nordic-curl reverse-nordic glute-ham-raise pistol-squat l-sit renegade-row snatch-grip-deadlift zercher-squat windshield-wipers copenhagen-plank push-press thruster kettlebell-swing cossack-squat curtsy-lunge bodyweight-skull-crusher '
  + 'landmine-rotation landmine-squat landmine-press seal-row meadows-row wrist-roller overhead-carry v-up hanging-oblique-raise pendulum-squat belt-squat reverse-hyper donkey-calf-raise sled-push neck-harness sissy-squat-machine reverse-grip-bench drag-curl behind-back-wrist-curl '
  + 'rack-pull pendlay-row leaning-lateral-raise behind-back-lateral-raise cross-cable-extension cable-triceps-kickback high-cable-curl slider-leg-curl standing-cable-crunch cable-rotation side-bend-45 chest-supported-t-bar b-stance-rdl barbell-good-morning kneeling-single-arm-pulldown wide-incline-db-row heel-elevated-squat dead-hang '
  + 'z-press standing-ab-wheel-rollout copenhagen-adduction-raise spanish-squat poliquin-step-up atg-split-squat seated-good-morning kb-psoas-march body-saw-plank kelso-shrug cuban-rotation '
  + 'jm-press ring-dip scapular-dip powell-raise prone-trap-3-raise hang-power-clean overhead-barbell-shrug towel-pull-up reverse-sled-drag banded-tke barbell-overhead-squat skater-squat ghd-sit-up suitcase-deadlift plate-pinch-carry '
  + 'ring-chest-fly pjr-pullover cable-swim-pull snatch-grip-high-pull db-radial-deviation landmine-single-leg-rdl weighted-heel-walk hanging-windshield-wiper').split(' '));

// ---------------------------------------------------------------- time
const range = (s) => { const [a, b = a] = s.match(/\d+(?:\.\d+)?/g).map(Number); return [a, b]; };
const info = new Map();
/** Sets, repetitions and seconds of an exercise, read from its own advice. */
export function facts(id) {
  if (info.has(id)) return info.get(id);
  const e = EXERCISES[id], [sets, rest = '8'] = e.dose.split(e.dose.includes('×') ? '×' : /\s+x\s+/i).map((x) => x.trim());
  const cleanRest = rest.replace(/\s*\([^)]*\)/g, '').trim();
  const mult = / \/ dir/.test(cleanRest) ? (e.mod === 'mobility' ? 2.2 : 3.2) : / \/ side/.test(cleanRest) ? 2 : 1;
  const [lo, hi] = range(cleanRest), mid = (lo + hi) / 2;
  const perRep = e.mod === 'plyo' ? 2.4 : e.mod === 'mobility' ? 6.0 : e.mod === 'stab' ? 4.6 : 3.4;
  const once = /times/.test(cleanRest) ? 45 : /breaths?/i.test(cleanRest) ? mid * 7 : /^\d+(?:[–-]\d+)?\s*s\b/.test(cleanRest) ? mid : /^\d+(?:[–-]\d+)?\s*m\b/.test(cleanRest) ? mid * 1.1 : /steps/.test(cleanRest) ? mid * 1.4 : mid * perRep;
  const k = /min/.test(e.rest) ? 60 : 1, [r0, r1] = range(e.rest).map((x) => x * k);
  const heavy = /^(Barbell|Smith machine|Trap bar|T-bar|Landmine)$/.test(e.gear) || /leg-press|hack-squat|belt-squat|pendulum/.test(id);
  const big = heavy && r1 >= 150;
  const mobFloor = e.mod === 'mobility' && (gearOf(e) === 'Bodyweight' || /Wall|Dowel|Band|Mat|Floor/i.test(e.gear));
  const setup = big ? 180 : heavy ? 140 : mobFloor ? 50 : e.mod === 'mobility' ? 70 : gearOf(e) === 'Bodyweight' ? 70 : 100;
  const f = { sets: range(sets), reps: rest, work: (mult > 1 ? once * mult + 6 : once) + 10, rest: [r0, r1], setup, least: big ? 3 : 2 };
  info.set(id, f);
  return f;
}
/** Rest that fits the pace: at most `cap` seconds, never under a minute (or 45 s for mobility), or two minutes for the heaviest exercises. */
const restOf = (id, cap) => {
  const e = EXERCISES[id], [a, b] = facts(id).rest;
  const floor = e?.mod === 'mobility' ? Math.max(30, Math.min(45, a)) : 60;
  const chosen = Math.round((cap >= 150 ? b : (a + b) / 2) / 15) * 15;
  return Math.max(floor, Math.min(a, 120), Math.min(cap, chosen));
};
/** Whole minutes for an exercise, everything included. */
export const minutes = (id, sets, rest = restOf(id, 120)) => { const f = facts(id); return Math.max(2, Math.round((f.setup + sets * f.work + (sets - 1) * rest) / 60)); };
export const warmUp = (min, part = 0) => (part ? 2 : min < 40 ? 3 : 4);

// ---------------------------------------------------------------- search
/** Stimulus of one set, from the tension score. */
const stim = (v = 0) => (v <= 30 ? 0 : Math.min(1, ((v - 30) / 65) ** 1.3));
/** Set count as studies count it: a full set, or half when a muscle only helps. */
const hard = (v = 0) => (v >= 70 ? 1 : v >= 45 ? 0.5 : 0);
/** Known exercises first; with weights around, floor work without them comes second. */
const known = (e, gear) => (e.mod !== 'strength' ? 0.94 : (CORE.has(e.id) ? 1 : STAPLE.has(e.id) ? 0.9 : ODD.has(e.id) ? 0.5 : 0.74) * (gear !== 'body' && LIGHT.test(e.id) ? 0.82 : 1));
const LIGHT = /push-up|^bodyweight-|bench-dip|^crunch$|^plank$|side-lying|glute-bridge|inverted-row|standing-tib-raise/;
/** Large muscles need more of the time than small ones. */
const SIZE = { chest: 1, back: 1.1, shoulders: 1, quads: 1.1, hamstrings: 0.95, glutes: 1, biceps: 0.62, triceps: 0.68, calves: 0.55, abs: 0.62, forearms: 0.45 };
/** Large muscles want one exercise that moves several joints with real weight, small ones an exercise of their own. */
const BIG = /^(chest|back|shoulders|quads|hamstrings|glutes)$/, compound = (e) => !ODD.has(e.id) && facts(e.id).rest[1] >= 120 && e.top.filter(([, v]) => v >= 45).length >= 3;
/** The same kind of movement twice brings less than two different ones: a row and a pulldown beat two rows. */
const KINDS = [/calf/, /squat|leg-press|thruster|wall-sit|sled/, /lunge|step-up/, /hip-thrust|glute-bridge|frog/, /deadlift|rdl|good-morning|back-extension|swing|pull-through|rack-pull|reverse-hyper/, /leg-curl|nordic-curl|ham-raise/, /pull-up|chin-up|pulldown/, /(^|-)row($|-)|t-bar/, /ohp|shoulder-press|standing-db-press|arnold|push-press|kettlebell-press|handstand|pike-push/, /fly$|crossover|pec-deck/, /bench|-press$|push-up|dip/, /lateral-raise|upright-row/, /pushdown|crusher|overhead-ext|overhead-cable-ext|triceps-ext|kickback/, /(^|-)curl$/];
const kindOf = (id) => { const i = /wrist/.test(id) ? -1 : KINDS.findIndex((k) => k.test(id)); return i < 0 ? id : i; };
const ENOUGH = 11, FADE = 3.8, luck = (seed, id) => { if (!seed) return 1; let h = 2166136261 ^ (seed * 7919); for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1274126177); return 0.86 + 0.28 * (((h ^ (h >>> 16)) >>> 0) / 4294967296); };

/**
 * One part of the workout: the best exercises and sets for `keys` within
 * `budget` minutes. `done` is what an earlier part already did per muscle.
 */
function solve(keys, budget, { gear, mods = ['strength'], seed, cap, taken, done, worn }) {
  const activeMods = normMods(mods), multi = activeMods.length > 1, modSet = new Set(activeMods), onlyStrength = !multi && activeMods[0] === 'strength';
  const K = keys.length, size = keys.map((k) => SIZE[k] || 0.5), all = size.reduce((a, b) => a + b, 0), T = [], G = [];
  keys.forEach((k, i) => { const s = Object.entries(target(k)[1]), t = s.reduce((a, [, v]) => a + v, 0); for (const [m, v] of s) { T.push([m, (v / t) * (size[i] / all)]); G.push(i); } }); const n = T.length, spine = T.some(([m]) => m === 'lower-back');

  // the candidates: filtered strictly to the chosen modalities (1 or more)
  const mine = (e, i) => T.reduce((s, [m], j) => (G[j] === i ? Math.max(s, e.load[m] || 0) : s), 0);
  const srcPool = ranked('all').filter((e) => modSet.has(e.mod));
  let fits = srcPool.filter((e) => KIT[gear][1](e) && !taken.has(e.id));
  if (fits.length < 4 && !onlyStrength) fits = srcPool.filter((e) => !taken.has(e.id));
  const picked = new Map();
  const make = (e) => {
    const k = luck(seed, e.id) * known(e, gear) * (1 - 0.32 * (worn[e.id] || 0)), g = T.map(([m]) => stim(e.load[m]) * k), f = facts(e.id), rest = restOf(e.id, cap), own = keys.map((_, i) => mine(e, i)), sum = e.top.reduce((s, [, v]) => s + v, 0), maxSets = e.mod === 'mobility' ? Math.max(3, f.sets[1]) : Math.max(4, f.sets[1]), sets = [2, 3, 4].filter((s) => s >= f.least && s <= maxSets);
    return { id: e.id, mod: e.mod, kind: kindOf(e.id), kin: new Set(similar(e.id)), g, h: T.map(([m]) => hard(e.load[m])), rest, sets: sets.length ? sets : [3], own, t: [0, 1, 2, 3, 4].map((s) => (s ? minutes(e.id, s, rest) : 0)), worth: g.reduce((s, v, j) => s + v * T[j][1], 0), grp: own.indexOf(Math.max(...own)), first: keys.map((q) => e.top[0][0] in target(q)[1]),
      // what is left of a muscle's gain after 1–4 sets, for 0–4 exercises like it before
      left: [0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((s) => g.map((v) => Math.exp((-s * v * 0.82 ** r) / FADE)))),
      lift: keys.map((q, i) => own[i] >= 80 && (BIG.test(q) ? e.top[0][0] in target(q)[1] && (!onlyStrength || compound(e)) : e.top.reduce((s, [m, v]) => (m in target(q)[1] ? s + v : s), 0) > 0.6 * sum)), tax: 0.0015 * e.top.reduce((s, [m, v]) => (v >= 75 && !T.some(([x]) => x === m) ? s + (v - 65) / 30 : s), 0), back: spine ? 0 : Math.max(0, (e.load['lower-back'] || 0) - 45) / 55 };
  };
  keys.forEach((_, i) => {
    const value = (x) => (T.reduce((s, [, w], j) => (G[j] === i ? s + w * x.g[j] : s), 0) + 0.3 * x.worth) / x.t[3] ** 0.5;
    if (multi) {
      // Ensure every selected modality contributes its strongest candidates for each muscle group
      const perMod = activeMods.length === 2 ? 9 : 6;
      for (const mKey of activeMods) {
        let sub = fits.filter((e) => e.mod === mKey && mine(e, i) >= 52);
        if (!sub.length) sub = srcPool.filter((e) => e.mod === mKey && !taken.has(e.id) && mine(e, i) >= 50);
        sub.map((e) => picked.get(e.id) || make(e)).sort((a, b) => value(b) - value(a)).slice(0, perMod).forEach((x) => picked.set(x.id, x));
      }
      return;
    }
    let L = fits.filter((e) => mine(e, i) >= 70 && T.some(([m]) => e.load[m] >= e.top[0][1] - (compound(e) ? 9 : 16)));
    if (L.length < 4) L = fits.filter((e) => mine(e, i) >= 50);
    if (L.length < 2 && !onlyStrength) L = srcPool.filter((e) => !taken.has(e.id) && mine(e, i) >= 50);
    L.map((e) => picked.get(e.id) || make(e)).sort((a, b) => value(b) - value(a)).slice(0, 18).forEach((x) => picked.set(x.id, x));
  });
  const pool = [...picked.values()], lifts = keys.map((_, i) => pool.some((x) => x.lift[i])), firsts = keys.map((_, i) => pool.some((x) => x.first[i])), poor = size.map((s) => 0.05 + 0.35 * (s / all)), plain = size.map((s) => 0.02 + 0.16 * (s / all));

  // a state is a list of [exercise, sets] with its sums; gain() is the worth after adding one more
  const start = () => ({ L: [], t: 0, cost: 0, back: 0, e: T.map(([m]) => Math.exp((-0.6 * (done.stim[m] || 0)) / FADE)), h: T.map(([m]) => 0.5 * (done.hard[m] || 0)), o: new Array(n).fill(false), per: new Array(K).fill(0), big: lifts.map((v) => !v), mods: new Set(), modCount: {} });
  const like = (S, x) => { let r = 0; for (const [y] of S.L) r += x.kin.has(y.id) ? 3 : x.kind === y.kind ? 1 : 0; return Math.min(4, r); }, price = (x, s, r) => (s < 3 ? 0.012 : 0.006) + s * x.tax + (r > 2 ? 0.006 : 0);
  const push = (S, [x, s]) => { const r = like(S, x), left = x.left[r][s]; for (let j = 0; j < n; j++) { S.e[j] *= left[j]; S.h[j] += s * x.h[j]; if (x.h[j] === 1) S.o[j] = true; } for (let i = 0; i < K; i++) { if (firsts[i] ? x.first[i] : x.own[i] >= 50) S.per[i] += s; if (x.lift[i]) S.big[i] = true; } S.t += x.t[s]; S.back += s * x.back; S.cost += price(x, s, r); S.mods.add(x.mod); S.modCount[x.mod] = (S.modCount[x.mod] || 0) + 1; S.L.push([x, s]); return S; };
  const gain = (S, x, s) => {
    const r = x ? like(S, x) : 0, left = x && x.left[r][s]; let u = -S.cost - (x ? price(x, s, r) : 0) - 0.012 * Math.max(0, S.back + (x ? s * x.back : 0) - 4);
    for (let j = 0; j < n; j++) { if (x) { const h = S.h[j] + s * x.h[j]; if (h > ENOUGH + 0.5 && (S.o[j] || x.h[j] === 1)) return -9; } u += T[j][1] * (1 - S.e[j] * (x ? left[j] : 1)); }
    for (let i = 0; i < K; i++) { if (S.per[i] + (x && (firsts[i] ? x.first[i] : x.own[i] >= 50) ? s : 0) < 2) u -= poor[i]; if (!S.big[i] && !(x && x.lift[i])) u -= plain[i]; }
    // When multiple modalities are selected, reward including every chosen modality and keeping a balanced mix
    if (multi) {
      const mCount = S.mods.size + (x && !S.mods.has(x.mod) ? 1 : 0);
      u += Math.min(activeMods.length, mCount) * 0.145;
      const totalItems = S.L.length + (x ? 1 : 0);
      const softCap = Math.max(1, Math.ceil(totalItems / activeMods.length));
      for (const mk of activeMods) {
        const cnt = (S.modCount[mk] || 0) + (x && x.mod === mk ? 1 : 0);
        if (cnt > softCap) u -= (cnt - softCap) * 0.032;
      }
    }
    return u;
  };
  const build = (L) => L.reduce(push, start()); let S = start(), v = gain(S);
  for (let round = 0; round < 60; round++) {
    const L = S.L, used = new Set(L.map(([x]) => x)), swap = (i, y) => L.map((q, j) => (j === i ? y : q)).filter(Boolean); let best = null;
    const add = (B, x, s, at) => { const t = B.t + x.t[s]; if (t > budget) return; const u = gain(B, x, s), d = u - v, dt = t - S.t; if (d < 0.0015 || d < 0.0022 * dt) return; const r = dt > 0 ? d / dt ** 0.7 : d; if (!best || r > best.r) best = { r, u, L: [...B.L.slice(0, at), [x, s], ...B.L.slice(at)] }; };
    for (const x of pool) if (!used.has(x)) for (const s of x.sets) add(S, x, s, L.length); const without = L.map((_, i) => build(swap(i, null))); L.forEach(([x, s], i) => { if (x.sets.includes(s + 1)) add(without[i], x, s + 1, i); });
    if (!best) {   // nothing more fits: look for better trades
      const trade = (B, x, s) => { const t = B.t + (x ? x.t[s] : 0); if (t > budget) return; const u = gain(B, x, s); if (u > v + 0.0015 && u - v > 0.0022 * (t - S.t) && (!best || u > best.u)) best = { u, L: x ? [...B.L, [x, s]] : B.L }; }, news = (B, only) => { for (const y of pool) if (!used.has(y)) for (const s of only ? y.sets.slice(0, 1) : y.sets) trade(B, y, s); };
      L.forEach(([x, s], i) => { trade(without[i]); news(without[i]); if (!x.sets.includes(s - 1)) return; news(build(swap(i, [x, s - 1])), true); L.forEach(([z, q], j) => { if (i === j) return; const B = build(L.map((y, a) => (a === i ? [x, s - 1] : y)).filter((_, a) => a !== j)); if (z.sets.includes(q + 1)) trade(B, z, q + 1); news(B); }); });
    }
    if (!best) break; S = build(best.L); v = gain(S);
  }
  return { items: order(S.L, keys, multi), used: S.t };
}
/** Dynamic mobility prep (CARs, switches, glides, walks) goes first before Plyo/Strength; static end-range holds finish. */
const SMALL = /^(abs|calves|forearms|neck|tibialis|rotator-cuff|serratus|hip-flexors)$/;
const STATIC_MOB_HOLD = /pails|liftoff|opener|arm-bar|distraction|pullover|butchers-block|couch-stretch/i;
const isPrepMobility = (id) => {
  const e = EXERCISES[id];
  if (!e || e.mod !== 'mobility') return false;
  const f = facts(id);
  const secHold = /^\d+(?:[–-]\d+)?\s*s\b/.test(f.reps.replace(/\s*\([^)]*\)/g, '').trim());
  return !secHold && !STATIC_MOB_HOLD.test(id);
};
const MOD_RANK = { plyo: 0, strength: 1, stab: 2, iso: 3, mobility: 4 };
function order(L, keys, multi = false) {
  const modTier = (x) => (x.mod === 'mobility' && isPrepMobility(x.id) ? -10 : (MOD_RANK[x.mod] ?? 1) * 10);
  const tier = (x) => (multi ? modTier(x) : 0) + (SMALL.test(keys[x.grp]) ? 5 : 0) + (facts(x.id).rest[1] >= 150 ? 0 : facts(x.id).rest[1] >= 105 ? 1 : facts(x.id).rest[1] >= 85 ? 2 : 3), left = L.map(([x, k]) => ({ x, k, t: tier(x) })).sort((a, b) => a.t - b.t || b.k - a.k || b.x.worth - a.x.worth), out = [];
  while (left.length) { const t = left[0].t, last = out.at(-1)?.x.grp; let i = left.findIndex((q) => q.t === t && q.x.grp !== last); if (i < 0) i = 0; out.push(left.splice(i, 1)[0]); }
  return out.map(({ x, k }) => ({ id: x.id, sets: k, rest: x.rest, min: x.t[k], group: keys[x.grp] }));
}

/** cfg: {min, parts: [[keys], [keys]], gear, mods, v, swaps}. Returns the finished workout. Every next version avoids what the versions before it used. */
export function makePlan({ v = 0, swaps = {}, ...cfg }) {
  const worn = {}, from = v - (v % 12); let p; for (let i = from; i <= v; i++) { p = compose(cfg, i && from, worn); for (const k in worn) worn[k] *= 0.8; for (const q of p.parts) for (const { id } of q.items) worn[id] = 1; }
  for (const k in swaps) { const [a, i] = k.split('.'); if (p.parts[a]?.items[i]) place(p, +a, +i, swaps[k]); } return finish(p);
}
function compose({ min, parts, gear = 'all', mods = ['strength'] }, seed, worn) {
  const activeMods = normMods(mods), full = parts.filter((k) => k.length), taken = new Set(), done = { stim: {}, hard: {} }, out = full.map((keys, i) => {
    const total = min / full.length, warm = warmUp(min, i), each = total / keys.length, caps = [90, 120, 150, 180]; let at = each < 13 ? 0 : each < 21 ? 1 : 2, r;
    for (;;) { r = solve(keys, Math.floor(total - warm), { gear, mods: activeMods, seed, cap: caps[at], taken, done, worn }); if (at === 3 || r.used > (total - warm) * 0.88) break; at++; }
    for (const { id, sets } of r.items) { taken.add(id); for (const m in EXERCISES[id].load) { const x = EXERCISES[id].load[m]; done.stim[m] = (done.stim[m] || 0) + sets * stim(x); done.hard[m] = (done.hard[m] || 0) + sets * hard(x); } } return { keys, warm, items: r.items, budget: total };
  });
  return { min, gear, mods: activeMods, parts: out };
}
/** Totals, sets per muscle, total muscle load (0–100% & session AU), modality mix, and what did not fit. */
export function loadSummary(items, targetKeys = null) {
  const stimSum = {}, muscleLoad = {}, volume = {}, byMod = {};
  let totalAU = 0, primarySet = new Set(), assistSet = new Set();
  for (const { id, sets } of items) {
    const e = EXERCISES[id]; if (!e) continue;
    const mk = e.mod || 'strength';
    const auWeight = mk === 'mobility' ? 0.35 : 1;
    if (!byMod[mk]) byMod[mk] = { count: 0, sets: 0 };
    byMod[mk].count += 1;
    byMod[mk].sets += sets;
    for (const [m, v] of e.top) {
      const k = hard(v);
      if (k) {
        volume[m] = (volume[m] || 0) + k * sets;
        totalAU += sets * k * v * auWeight;
        if (k === 1) primarySet.add(m); else assistSet.add(m);
      }
      const st = stim(v);
      if (st > 0) stimSum[m] = (stimSum[m] || 0) + sets * st;
    }
  }
  for (const m in stimSum) muscleLoad[m] = Math.min(99, Math.round(100 * (1 - Math.exp(-stimSum[m] / FADE))));
  for (const m of primarySet) assistSet.delete(m);
  let targetPct = 0;
  if (targetKeys?.length) {
    let wSum = 0, vSum = 0;
    for (const k of targetKeys) {
      const t = target(k); if (!t) continue;
      const entries = Object.entries(t[1]), tot = entries.reduce((a, [, w]) => a + w, 0) || 1;
      for (const [m, w] of entries) { const nw = w / tot; wSum += nw; vSum += nw * (muscleLoad[m] || 0); }
    }
    targetPct = wSum ? Math.round(vSum / wSum) : 0;
  } else {
    const vals = [...primarySet].map((m) => muscleLoad[m] || 0);
    targetPct = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
  }
  const au = Math.round(totalAU);
  const tier = au >= 9000 ? 'Peak load' : au >= 6000 ? 'High load' : au >= 3000 ? 'Moderate load' : 'Light load';
  return {
    volume,
    muscleLoad,
    byMod,
    targetPct,
    au,
    auPct: Math.min(100, Math.round((au / 10000) * 100)),
    tier,
    primary: primarySet.size,
    assist: assistSet.size,
    hit: primarySet.size + assistSet.size,
  };
}
function finish(p) {
  p.total = p.count = p.sets = 0;
  const allItems = [];
  const allKeys = [];
  for (const q of p.parts) {
    q.used = q.warm + q.items.reduce((s, x) => s + x.min, 0); q.enough = q.used < q.budget - 5; q.missed = q.keys.filter((k) => !q.items.some((x) => EXERCISES[x.id].top.some(([m, v]) => v >= 55 && m in target(k)[1]))); p.total += q.used; p.count += q.items.length;
    allKeys.push(...q.keys);
    for (const x of q.items) { p.sets += x.sets; allItems.push(x); }
  }
  p.stats = loadSummary(allItems, allKeys);
  p.volume = p.stats.volume;
  return p;
}
/** Put another exercise in a place, with as many sets as the time allows. */
function place(p, part, i, id, seen = []) {
  const q = p.parts[part], old = q.items[i], f = facts(id), room = q.budget - q.warm - q.items.reduce((s, x) => s + x.min, 0) + old.min, rest = restOf(id, Math.max(90, old.rest)); let sets = Math.min(4, Math.max(f.least, old.sets), f.sets[1]); while (sets > f.least && minutes(id, sets, rest) > room + 1) sets--;
  q.items[i] = { id, sets, rest, min: minutes(id, sets, rest), group: old.group, seen };
}
/** Another exercise in the same place: the best one for the same muscles that was not shown there before. */
export function swapItem(p, part, i) {
  const q = p.parts[part], old = q.items[i], used = new Set(p.parts.flatMap((x) => x.items.map((y) => y.id))), seen = old.seen?.length ? old.seen : [old.id], want = q.keys.flatMap((k) => { const s = Object.entries(target(k)[1]), t = s.reduce((a, [, v]) => a + v, 0); return s.map(([m, v]) => [m, v / t]); }), was = EXERCISES[seen[0]].load, near = new Set(similar(old.id)), room = q.budget - q.used + old.min;
  const allowed = new Set(normMods(p.mods)), oldMod = EXERCISES[old.id].mod;
  const fit = (e) => { let s = 0; for (const [m, w] of want) s += w * Math.min(stim(e.load[m]), stim(was[m]) + 0.25); return (s + (near.has(e.id) ? 0.05 : 0) + (e.mod === oldMod ? 0.04 : 0)) * known(e, p.gear) * (minutes(e.id, facts(e.id).least, restOf(e.id, Math.max(90, old.rest))) > room ? 0.6 : 1); }, best = Object.values(EXERCISES).filter((e) => !used.has(e.id) && !seen.includes(e.id) && allowed.has(e.mod) && KIT[p.gear][1](e)).map((e) => [fit(e), e.id]).sort((a, b) => b[0] - a[0])[0];
  let id = best?.[0] > 0.12 && seen.length < 12 ? best[1] : null, list = seen; if (!id) { id = seen.find((x) => x !== old.id && !used.has(x)); list = [seen[0]]; if (!id) return null; }
  place(p, part, i, id, [...list, id]); finish(p); return id;
}

// ---------------------------------------------------------------- address
/** “60/chest+triceps/back+biceps?gear=machines&v=2&x=0.1.pull-up”: minutes, one or two parts, equipment, version, swaps. “-” is a part without muscles. */
export function readPlan(text = '') {
  const [path, query = ''] = text.split('?'), [min, ...rest] = path.split('/'), q = Object.fromEntries(query.split('&').map((x) => x.split('='))), used = new Set(), swaps = {};
  const parts = rest.slice(0, 2).map((p) => { let t = p; try { t = decodeURIComponent(p); } catch { /* keep it as it is */ } return t.split('+').filter((k) => target(k) && !used.has(k) && used.add(k)); }), m = Math.round(+min / 5) * 5;
  for (const x of (q.x || '').split('_')) { const [a, i, id] = x.split('.'); if (Object.hasOwn(EXERCISES, id) && /^\d+$/.test(a + i) && !Object.values(swaps).includes(id)) swaps[`${+a}.${+i}`] = id; }
  return { min: m >= 10 && m <= 180 ? m : 45, parts: parts.length ? parts : [[]], gear: Object.hasOwn(KIT, q.gear) ? q.gear : 'all', mods: normMods(q.mod), v: Math.min(999, Math.max(0, q.v | 0)), swaps };
}
export function writePlan({ min, parts, gear = 'all', mods = ['strength'], v = 0, swaps = {} }) {
  const m = normMods(mods), mStr = m.length === 1 && m[0] === 'strength' ? '' : m.join('+');
  const x = Object.entries(swaps).map(([k, id]) => `${k}.${id}`).join('_'), q = [mStr && `mod=${mStr}`, gear !== 'all' && `gear=${gear}`, v && `v=${v}`, x && `x=${x}`].filter(Boolean).join('&'); return `${min}/${parts.map((p) => p.join('+') || '-').join('/')}${q ? `?${q}` : ''}`;
}

/** One tap to see how it works: for one part, and for two halves. */
export const EXAMPLES = [
  { Push: ['chest+shoulders+triceps'], Pull: ['back+biceps'], Legs: ['quads+hamstrings+glutes+calves'], 'Upper body': ['chest+back+shoulders+biceps+triceps'], 'Full body': ['chest+back+shoulders+quads+hamstrings'] },
  { 'Chest + triceps, back + biceps': ['chest+triceps', 'back+biceps'], 'Upper, lower': ['chest+back', 'quads+hamstrings'], 'Glutes + hamstrings, abs': ['glutes+hamstrings', 'abs'] },
];
