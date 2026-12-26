/** The visitor's own plan: kept in this browser only. */
import { EXERCISES, TEMPLATES } from './data/exercises.js';
import { MODALITIES } from './data/modalities.js';
import { facts, loadSummary, minutes, warmUp } from './plan.js';

const KEY = 'kinetic_atlas_workout_v1';
let plan = read(); const subs = new Set();
/** Seconds as people say them. */
export const pause = (s) => (s < 120 ? `${s} s` : `${+(s / 60).toFixed(1)} min`);
/** Format prescription cleanly for any modality (reps, contacts, seconds, distance). */
const doseLabel = (id) => {
  const e = EXERCISES[id], raw = facts(id).reps;
  const [n, side] = raw.split(' / ');
  const unit = /\d$/.test(n) ? (e?.mod === 'plyo' ? ' contacts' : ' reps') : '';
  return `${n}${unit}${side ? ` / ${side}` : ''}`;
};

function read() { try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a.filter((x) => x && Object.hasOwn(EXERCISES, x.id)).map((x) => ({ id: x.id, sets: Math.min(12, Math.max(1, x.sets | 0 || 3)), ...(typeof x.part === 'string' && x.part && { part: x.part.slice(0, 80) }), ...(x.rest >= 30 && x.rest <= 600 && { rest: Math.round(x.rest) }) })) : []; } catch { return []; } }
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
  /** A finished plan takes the place of the list: [{id, sets, rest, part}]. */
  load(list) { const old = plan; plan = list.map((x) => ({ ...x })); save(); return () => { plan = old; save(); }; },
  /** Whole minutes, warm-ups included. */
  minutes() { return plan.length ? warmUp(60) + 2 * new Set(plan.map((x) => x.part).filter(Boolean)).size - (plan.some((x) => x.part) ? 2 : 0) + plan.reduce((s, x) => s + minutes(x.id, x.sets, x.rest), 0) : 0; },
  /** Hard sets per muscle: a full set when the exercise loads it well, half a set when it helps. */
  volume() { const v = {}; for (const { id, sets } of plan) for (const [m, s] of EXERCISES[id].top) { const k = s >= 70 ? 1 : s >= 45 ? 0.5 : 0; if (k) v[m] = (v[m] || 0) + k * sets; } return v; },
  /** Full session load metrics (target/avg muscle load %, total load AU, muscles hit). */
  stats() { return loadSummary(plan); },
  text() {
    const out = [`My workout, about ${this.minutes()} min`];
    const mods = new Set(plan.map((x) => EXERCISES[x.id]?.mod || 'strength'));
    const showMod = mods.size > 1;
    let part;
    plan.forEach((x, i) => {
      const e = EXERCISES[x.id];
      if (x.part !== part || !i) out.push('', ...(x.part ? [x.part] : []));
      part = x.part;
      const tag = showMod ? ` [${MODALITIES[e.mod]?.short || e.mod}]` : '';
      out.push(`${i + 1}. ${e.name}${tag}: ${x.sets} × ${doseLabel(x.id)}, rest ${x.rest ? pause(x.rest) : e.rest}`);
    });
    return out.join('\n');
  },
};
