/**
 * Several muscles at once.
 *
 * A choice is a list of [muscle, weight]; in the address it reads
 * “lats+biceps-long:2”. The score of an exercise for a choice is the weighted
 * average of its tension scores: a muscle with weight 2 counts double.
 */
import { ranked } from './data/exercises.js';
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

const memo = new Map();
/** {list: the ten best exercises that train every chosen muscle in the active modality, split: a few exercises that cover them better together}. */
export function comboOf(sel, mod = 'strength') {
  const key = keyOf(sel), mkey = `${mod}|${key}`; if (memo.has(mkey)) return memo.get(mkey);
  const all = ranked(mod).map((e) => ({ id: e.id, load: e.load, score: weigh(sel, (m) => e.load[m]) })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score), list = all.filter((x) => sel.every(([m]) => x.load[m] >= WORKS)).slice(0, 10);
  const r = { sel: sel.map((x) => [...x]), key, mod, list: list.map((x) => ({ id: x.id, score: Math.round(x.score) })), split: sel.length > 1 ? cover(sel, all) : null };
  if (r.split && list.length && r.split.score < r.list[0].score + 5) r.split = null; if (memo.size > 80) memo.clear(); memo.set(mkey, r); return r;
}
/** The best pair, and a third or fourth exercise only when that adds a lot. */
function cover(sel, all) {
  const W = total(sel), n = sel.length, rows = all.map((x) => sel.map(([m, w]) => (w * (x.load[m] || 0)) / W)), have = new Array(n).fill(0), ids = []; let best = [-1, 0, 0];
  for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) { let s = 0; for (let k = 0; k < n; k++) s += Math.max(rows[i][k], rows[j][k]); if (s > best[0] + 1e-6) best = [s, i, j]; }
  if (best[0] < 0) return null; let score = best[0]; const take = (i) => { ids.push(all[i].id); rows[i].forEach((v, k) => { have[k] = Math.max(have[k], v); }); }; take(best[1]); take(best[2]);
  while (ids.length < 4) { let g = 5, at = -1; rows.forEach((r, i) => { const s = r.reduce((q, v, k) => q + Math.max(v, have[k]), 0) - score; if (s > g) { g = s; at = i; } }); if (at < 0) break; take(at); score += g; }
  return { ids, score: Math.round(score) };
}

/** One tap to see how it works. */
export const EXAMPLES = { 'Quads + glutes': 'quads-outer+glute-max', 'Back + biceps': 'lats+biceps-long', 'Chest + triceps': 'mid-lower-chest+triceps-lateral', Shoulders: 'front-delts+side-delts', 'Glutes + hamstrings': 'glute-max+hamstrings-outer', 'Abs + obliques': 'lower-abs+obliques' };
