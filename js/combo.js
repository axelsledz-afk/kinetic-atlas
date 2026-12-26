/**
 * Several muscles at once.
 *
 * A choice is a list of [muscle, weight]; in the address it reads
 * “lats+biceps-long:2”. The score of an exercise for a choice is the weighted
 * average of its modality scores: a muscle with weight 2 counts double.
 */
import { ranked } from './data/exercises.js';
import { normMods } from './data/modalities.js';
import { MUSCLES } from './data/muscles.js';

/** From this score on a muscle really takes part in an exercise. */
const WORKS = 25;

export function readSel(text) {
  let t = text || ''; try { t = decodeURIComponent(t); } catch { /* keep it as it is */ }
  const seen = new Set(), sel = []; for (const x of t.split('+')) { const [m, w] = x.split(':'); if (Object.hasOwn(MUSCLES, m) && !seen.has(m)) { seen.add(m); sel.push([m, Math.min(3, Math.max(1, w | 0))]); } } return sel;
}
export const keyOf = (sel) => sel.map(([m, w]) => (w > 1 ? `${m}:${w}` : m)).join('+');

const total = (sel) => sel.reduce((s, [, w]) => s + w, 0);
/** Weighted average; `get` gives the value of one muscle. */
export const weigh = (sel, get) => sel.reduce((s, [m, w]) => s + w * (get(m) || 0), 0) / (total(sel) || 1);

/** Interleave top multi-muscle exercises across selected modalities so Top 3 & Top 10 stay balanced. */
function balanceList(qual, active) {
  if (active.length <= 1) return qual.slice(0, 10);
  const buckets = active.map((k) => qual.filter((x) => x.mod === k));
  const out = [];
  const seen = new Set();
  // Tier 0: best exercise from each selected modality that covers the combo
  const firsts = buckets.map((b) => b[0]).filter(Boolean).sort((a, b) => b.score - a.score);
  for (const x of firsts) { if (out.length < 10) { seen.add(x.id); out.push(x); } }
  // Pass 2: high-scoring matches (>= 70) interleaved across modalities
  const strong = buckets.map((b) => b.slice(1).filter((x) => x.score >= 70));
  const maxS = Math.max(0, ...strong.map((b) => b.length));
  for (let t = 0; t < maxS && out.length < 10; t++) {
    const batch = strong.map((b) => b[t]).filter((x) => x && !seen.has(x.id)).sort((a, b) => b.score - a.score);
    for (const x of batch) { if (out.length < 10) { seen.add(x.id); out.push(x); } }
  }
  // Pass 3: remaining matches interleaved up to 10
  const rest = buckets.map((b) => b.slice(1).filter((x) => !seen.has(x.id)));
  const maxR = Math.max(0, ...rest.map((b) => b.length));
  for (let t = 0; t < maxR && out.length < 10; t++) {
    const batch = rest.map((b) => b[t]).filter((x) => x && !seen.has(x.id)).sort((a, b) => b.score - a.score);
    for (const x of batch) { if (out.length < 10) { seen.add(x.id); out.push(x); } }
  }
  return out;
}

const memo = new Map();
/** {list: up to 10 best exercises training every chosen muscle in the selected modalities, split: a few exercises that cover them better together}. */
export function comboOf(sel, mods = 'strength') {
  const active = normMods(mods);
  const key = keyOf(sel), mkey = `${active.slice().sort().join('+')}|${key}`;
  if (memo.has(mkey)) return memo.get(mkey);
  const all = ranked(active).map((e) => ({ id: e.id, mod: e.mod, load: e.load, score: weigh(sel, (m) => e.load[m]) })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
  const qual = all.filter((x) => sel.every(([m]) => (x.load[m] || 0) >= WORKS));
  const list = balanceList(qual, active);
  const r = { sel: sel.map((x) => [...x]), key, mod: active[0], mods: active, list: list.map((x) => ({ id: x.id, score: Math.round(x.score) })), split: sel.length > 1 ? cover(sel, all, active) : null };
  if (r.split && list.length && r.split.score < r.list[0].score + 5) r.split = null;
  if (memo.size > 120) memo.clear();
  memo.set(mkey, r);
  return r;
}
/** The best pair, and a third or fourth exercise only when that adds a lot. */
function cover(sel, all, active) {
  const W = total(sel), n = sel.length, multi = active.length > 1;
  const rows = all.map((x) => sel.map(([m, w]) => (w * (x.load[m] || 0)) / W)), have = new Array(n).fill(0), ids = [], usedMods = new Set();
  let best = [-1, 0, 0, -1];
  for (let i = 0; i < rows.length; i++) {
    for (let j = i + 1; j < rows.length; j++) {
      let s = 0;
      for (let k = 0; k < n; k++) s += Math.max(rows[i][k], rows[j][k]);
      const bonus = multi && all[i].mod !== all[j].mod ? 2.0 : 0;
      if (s + bonus > best[0] + 1e-6) best = [s + bonus, i, j, s];
    }
  }
  if (best[0] < 0) return null;
  let score = best[3];
  const take = (i) => { ids.push(all[i].id); usedMods.add(all[i].mod); rows[i].forEach((v, k) => { have[k] = Math.max(have[k], v); }); };
  take(best[1]); take(best[2]);
  while (ids.length < 4) {
    let g = 5, at = -1;
    rows.forEach((r, i) => {
      const raw = r.reduce((q, v, k) => q + Math.max(v, have[k]), 0) - score;
      const eff = raw + (multi && !usedMods.has(all[i].mod) && raw >= 3.5 ? 1.5 : 0);
      if (eff > g) { g = eff; at = i; }
    });
    if (at < 0) break;
    const rawGain = rows[at].reduce((q, v, k) => q + Math.max(v, have[k]), 0) - score;
    take(at);
    score += rawGain;
  }
  return { ids, score: Math.round(score) };
}

/** One tap to see how it works. */
export const EXAMPLES = { 'Quads + glutes': 'quads-outer+glute-max', 'Back + biceps': 'lats+biceps-long', 'Chest + triceps': 'mid-lower-chest+triceps-lateral', Shoulders: 'front-delts+side-delts', 'Glutes + hamstrings': 'glute-max+hamstrings-outer', 'Abs + obliques': 'lower-abs+obliques' };
