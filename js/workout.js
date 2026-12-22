/** The visitor's own plan: kept in this browser only. */
import { EXERCISES, TEMPLATES } from './data/exercises.js';

const KEY = 'kinetic_atlas_workout_v1';
let plan = read(); const subs = new Set();

function read() { try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a.filter((x) => x && EXERCISES[x.id]).map((x) => ({ id: x.id, sets: Math.min(12, Math.max(1, x.sets | 0 || 3)) })) : []; } catch { return []; } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(plan)); } catch { /* private mode: keep it in memory */ } subs.forEach((f) => f(plan)); }

export const Workout = {
  get items() { return plan; }, onChange(f) { subs.add(f); }, has: (id) => plan.some((x) => x.id === id),
  add(id, sets = 3) { if (!this.has(id)) { plan.push({ id, sets }); save(); } },
  remove(id) { plan = plan.filter((x) => x.id !== id); save(); },
  toggle(id) { if (this.has(id)) this.remove(id); else this.add(id); },
  sets(id, d) { const x = plan.find((i) => i.id === id); if (x) { x.sets = Math.min(12, Math.max(1, x.sets + d)); save(); } },
  move(id, d) { const i = plan.findIndex((x) => x.id === id), j = i + d; if (i < 0 || j < 0 || j >= plan.length) return; [plan[i], plan[j]] = [plan[j], plan[i]]; save(); },
  clear() { const old = plan; plan = []; save(); return () => { plan = old; save(); }; },
  template(k) { const old = plan; plan = TEMPLATES[k][1].split(' ').map((s) => { const [id, n] = s.split(':'); return { id, sets: +n }; }); save(); return () => { plan = old; save(); }; },
  /** Hard sets per muscle: a full set when the exercise loads it well, half a set when it helps. */
  volume() { const v = {}; for (const { id, sets } of plan) for (const [m, s] of EXERCISES[id].top) { const k = s >= 70 ? 1 : s >= 45 ? 0.5 : 0; if (k) v[m] = (v[m] || 0) + k * sets; } return v; },
  text() { return ['My workout', '', ...plan.map(({ id, sets }, i) => { const e = EXERCISES[id]; return `${i + 1}. ${e.name}: ${sets} × ${e.dose.split('×').pop().trim()}, rest ${e.rest}`; })].join('\n'); },
};
