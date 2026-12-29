/** The visitor's own plan and set progress: kept in this browser only. */
import { EXERCISES, TEMPLATES, similar } from './data/exercises.js';
import { gearOf } from './data/gear.js';
import { MODALITIES } from './data/modalities.js';
import { facts, loadSummary, minutes, warmUp } from './plan.js';

const KEY = 'kinetic_atlas_workout_v1';
const DONE_KEY = 'kinetic_atlas_done_v1';

let plan = read();
let done = readDone(plan);
const subs = new Set();
const swapSeen = new Map();

/** Seconds as people say them. */
export const pause = (s) => (s < 120 ? `${s} s` : `${+(s / 60).toFixed(1)} min`);
/** Compact duration label for timer pills: 45s, 60s, 90s, 2m, 2m30, 3m. */
export const shortDur = (s) => {
  const sec = Math.max(0, Math.round(s));
  if (sec < 120) return `${sec}s`;
  const m = Math.floor(sec / 60), r = sec % 60;
  return r ? `${m}m${String(r).padStart(2, '0')}` : `${m}m`;
};

/** Format prescription cleanly for any modality (reps, contacts, seconds, distance). */
const doseLabel = (id) => {
  const e = EXERCISES[id], raw = facts(id).reps;
  const [n, side] = raw.split(' / ');
  const unit = /\d$/.test(n) ? (e?.mod === 'plyo' ? ' contacts' : ' reps') : '';
  return `${n}${unit}${side ? ` / ${side}` : ''}`;
};

const clonePlan = (list) => list.map((x) => ({ ...x }));
const cloneDone = (map) => Object.fromEntries(Object.entries(map).map(([k, v]) => [k, [...v]]));

function read() {
  try {
    const a = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(a)
      ? a
        .filter((x) => x && Object.hasOwn(EXERCISES, x.id))
        .map((x) => ({
          id: x.id,
          sets: Math.min(12, Math.max(1, x.sets | 0 || 3)),
          ...(typeof x.part === 'string' && x.part && { part: x.part.slice(0, 80) }),
          ...(x.rest >= 30 && x.rest <= 600 && { rest: Math.round(x.rest) }),
        }))
      : [];
  } catch {
    return [];
  }
}

function sanitizeDone(raw, list) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const item of list) {
    const arr = raw[item.id];
    if (!Array.isArray(arr) || !arr.length) continue;
    const clean = [...new Set(arr.filter((i) => Number.isInteger(i) && i >= 0 && i < item.sets))].sort((a, b) => a - b);
    if (clean.length) out[item.id] = clean;
  }
  return out;
}

function readDone(list) {
  try {
    return sanitizeDone(JSON.parse(localStorage.getItem(DONE_KEY)), list);
  } catch {
    return {};
  }
}

function save() {
  done = sanitizeDone(done, plan);
  try {
    localStorage.setItem(KEY, JSON.stringify(plan));
    localStorage.setItem(DONE_KEY, JSON.stringify(done));
  } catch { /* private mode: keep it in memory */ }
  subs.forEach((f) => f(plan));
}

export const Workout = {
  get items() { return plan; },
  onChange(f) { subs.add(f); },
  has: (id) => plan.some((x) => x.id === id),

  add(id, sets = 3) {
    if (!this.has(id) && Object.hasOwn(EXERCISES, id)) {
      plan.push({ id, sets: Math.min(12, Math.max(1, sets | 0 || 3)) });
      save();
    }
  },
  remove(id) {
    plan = plan.filter((x) => x.id !== id);
    delete done[id];
    save();
  },
  toggle(id) { if (this.has(id)) this.remove(id); else this.add(id); },
  sets(id, d) {
    const x = plan.find((i) => i.id === id);
    if (!x) return;
    x.sets = Math.min(12, Math.max(1, x.sets + d));
    if (done[id]) {
      const pruned = done[id].filter((idx) => idx < x.sets);
      if (pruned.length) done[id] = pruned;
      else delete done[id];
    }
    save();
  },
  move(id, d) {
    const i = plan.findIndex((x) => x.id === id), j = i + d;
    if (i < 0 || j < 0 || j >= plan.length) return;
    const partI = plan[i].part, partJ = plan[j].part;
    [plan[i], plan[j]] = [plan[j], plan[i]];
    if (partI !== partJ) {
      if (partI) plan[i].part = partI; else delete plan[i].part;
      if (partJ) plan[j].part = partJ; else delete plan[j].part;
    }
    save();
  },
  /** Swap exercise `id` in place for the strongest same-muscle, same-modality substitute not already in the workout. */
  swap(id) {
    const idx = plan.findIndex((x) => x.id === id);
    if (idx < 0) return null;
    const cur = plan[idx], oldEx = EXERCISES[id];
    if (!oldEx) return null;
    const used = new Set(plan.map((x) => x.id));
    const oldMod = oldEx.mod || 'strength';
    const oldGear = gearOf(oldEx);
    const prim = oldEx.top[0]?.[0];
    const focus = oldEx.top.slice(0, 4);
    const kin = new Set(similar(id));
    const hist = swapSeen.get(id) || [id];

    const scoreCandidate = (e, penalizeSeen) => {
      let s = 0;
      for (const [m, v] of focus) {
        const ev = e.load[m] || 0;
        if (ev > 0) s += Math.min(ev, v) * (v / 100);
      }
      if (prim && e.top[0]?.[0] === prim) s += 26;
      if (kin.has(e.id)) s += 34;
      if (gearOf(e) !== oldGear) s += 5;
      if (penalizeSeen && hist.includes(e.id)) s -= 90;
      return s;
    };

    const sameMod = Object.values(EXERCISES).filter((e) => !used.has(e.id) && (e.mod || 'strength') === oldMod);
    const pool = sameMod.length ? sameMod : Object.values(EXERCISES).filter((e) => !used.has(e.id));
    if (!pool.length) return null;

    let ranked = pool.map((e) => [scoreCandidate(e, true), e]).sort((a, b) => b[0] - a[0]);
    if (ranked[0][0] <= 10) {
      ranked = pool.map((e) => [scoreCandidate(e, false), e]).sort((a, b) => b[0] - a[0]);
    }
    const best = ranked[0]?.[1];
    if (!best) return null;

    const oldPlan = clonePlan(plan), oldDone = cloneDone(done);
    const nextItem = { id: best.id, sets: cur.sets };
    if (cur.part) nextItem.part = cur.part;
    plan[idx] = nextItem;
    delete done[id];

    const nextHist = [...new Set([...hist, best.id])].slice(-8);
    swapSeen.set(best.id, nextHist);
    save();
    return {
      from: id,
      to: best.id,
      undo: () => { plan = oldPlan; done = oldDone; save(); },
    };
  },
  clear() {
    const oldPlan = clonePlan(plan), oldDone = cloneDone(done);
    plan = [];
    done = {};
    save();
    return () => { plan = oldPlan; done = oldDone; save(); };
  },
  template(k) {
    const oldPlan = clonePlan(plan), oldDone = cloneDone(done);
    plan = TEMPLATES[k][1].split(' ').map((s) => { const [id, n] = s.split(':'); return { id, sets: +n }; });
    done = {};
    save();
    return () => { plan = oldPlan; done = oldDone; save(); };
  },
  /** A finished plan takes the place of the list: [{id, sets, rest, part}]. */
  load(list) {
    const oldPlan = clonePlan(plan), oldDone = cloneDone(done);
    plan = list.map((x) => ({ ...x }));
    done = {};
    save();
    return () => { plan = oldPlan; done = oldDone; save(); };
  },

  // ---------------------------------------------------------------- set completion tracking
  /** Sorted 0-based completed set indices for exercise `id`. */
  doneSets(id) {
    return done[id] ? [...done[id]] : [];
  },
  isSetDone(id, idx) {
    return Array.isArray(done[id]) && done[id].includes(idx);
  },
  /** Toggle set `idx` for exercise `id`. Returns { done, completed, total }. */
  toggleSet(id, idx) {
    const item = plan.find((x) => x.id === id);
    if (!item || !Number.isInteger(idx) || idx < 0 || idx >= item.sets) {
      return { done: false, completed: this.doneSets(id).length, total: item ? item.sets : 0 };
    }
    const cur = done[id] ? [...done[id]] : [];
    const at = cur.indexOf(idx);
    let nowDone;
    if (at >= 0) {
      cur.splice(at, 1);
      nowDone = false;
    } else {
      cur.push(idx);
      cur.sort((a, b) => a - b);
      nowDone = true;
    }
    if (cur.length) done[id] = cur;
    else delete done[id];
    save();
    return { done: nowDone, completed: cur.length, total: item.sets };
  },
  /** Mark the first unchecked set index (< item.sets) as done. Returns marked idx or -1. */
  markNextSet(id) {
    const item = plan.find((x) => x.id === id);
    if (!item) return -1;
    const cur = done[id] ? [...done[id]] : [];
    for (let i = 0; i < item.sets; i++) {
      if (!cur.includes(i)) {
        cur.push(i);
        cur.sort((a, b) => a - b);
        done[id] = cur;
        save();
        return i;
      }
    }
    return -1;
  },
  /** True when at least one item in the current plan has >= 1 completed set. */
  hasProgress() {
    return plan.some((item) => (done[item.id]?.length || 0) > 0);
  },
  /** Aggregate set completion across the entire workout. */
  progress() {
    let completed = 0, total = 0;
    for (const item of plan) {
      total += item.sets;
      completed += done[item.id]?.length || 0;
    }
    return { completed, total, complete: total > 0 && completed >= total };
  },
  /** Clear all checked sets across the workout. Returns an undo function. */
  resetProgress() {
    const oldDone = cloneDone(done);
    done = {};
    save();
    return () => { done = oldDone; save(); };
  },

  /** Context-aware timer specification (rest vs hold) for exercise `id`. */
  timerSpec(id, customRest) {
    const e = EXERCISES[id];
    if (!e) return null;
    const f = facts(id);
    const cleanReps = f.reps.replace(/\s*\([^)]*\)/g, '').trim();
    const hasSecReps = /^\d+(?:[–-]\d+)?\s*s\b/.test(cleanReps);
    const mod = e.mod || 'strength';
    const mode = (mod === 'iso' || mod === 'mobility' || (mod === 'stab' && (e.liveMode === 'static' || hasSecReps))) ? 'hold' : 'rest';

    const hasCustom = Number.isFinite(customRest) && customRest >= 15 && customRest <= 600;
    let restSeconds = 90;
    if (hasCustom) {
      restSeconds = Math.round(customRest);
    } else if (Array.isArray(f.rest) && f.rest.length === 2 && Number.isFinite(f.rest[0])) {
      const mid = (f.rest[0] + f.rest[1]) / 2;
      restSeconds = Math.min(600, Math.max(15, Math.round(mid / 5) * 5));
    } else if (typeof e.rest === 'string') {
      const nums = e.rest.match(/\d+(?:\.\d+)?/g);
      if (nums?.length) {
        const mult = /min/i.test(e.rest) ? 60 : 1;
        const lo = Number(nums[0]) * mult, hi = (nums.length > 1 ? Number(nums[1]) : Number(nums[0])) * mult;
        restSeconds = Math.min(600, Math.max(15, Math.round(((lo + hi) / 2) / 5) * 5));
      }
    }

    let holdSeconds = mod === 'mobility' ? 30 : 40;
    if (hasSecReps) {
      const nums = cleanReps.match(/\d+(?:\.\d+)?/g);
      if (nums?.length) {
        const lo = Number(nums[0]), hi = nums.length > 1 ? Number(nums[1]) : lo;
        holdSeconds = Math.min(180, Math.max(10, Math.round(((lo + hi) / 2) / 5) * 5));
      }
    }

    const seconds = mode === 'hold' ? holdSeconds : restSeconds;
    return {
      id: e.id,
      name: e.name,
      mod,
      mode,
      seconds,
      restSeconds,
      holdSeconds,
      restLabel: shortDur(restSeconds),
      holdLabel: shortDur(holdSeconds),
      prepDefault: mode === 'hold',
    };
  },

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
