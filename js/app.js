/**
 * Kinetic Atlas: page logic.
 * The address (#/muscle/…, #/pick/…, #/combo/…, #/exercise/…, #/exercises,
 * #/workout, #/import/…, #/build/…, #/plan/…) decides what is shown; the panel works on its own, also while the 3D view is loading or
 * when a browser cannot show it.
 */
import { EXERCISES, rankFor, rankAllFor } from './data/exercises.js';
import { MODALITIES, MODALITY_IDS, isModality, normMods } from './data/modalities.js';
import { MUSCLES } from './data/muscles.js';
import { Workout } from './workout.js';
import { Cloud } from './cloud.js';
import { comboOf, keyOf, readSel, weigh } from './combo.js';
import { EXAMPLES, SPORT_PRESETS, groupOf, makePlan, readPlan, swapItem, target, writePlan } from './plan.js';
import { Curve } from './ui/curve.js';
import { WorkoutTimer } from './ui/timer.js';
import * as ui from './ui/panels.js';
import * as pl from './ui/plans.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), stageEl = $('#stage'), page = $('#page'), scroll = $('#scroll'), tip = $('#tip'), closeEl = $('#close');
const playEl = $('#play'), nowBox = $('#now-box'), curveEl = $('#curve'), phasesEl = $('#phases'), phaseRail = $('#phase-rail'), calmEl = $('#calm-play'), calmRail = $('#calm-rail');
const small = matchMedia('(max-width: 899px)'), slim = matchMedia('(max-width: 1180px)'), calm = matchMedia('(prefers-reduced-motion: reduce)');

function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* private mode */ } return null; }
const press = (b, on) => b.setAttribute('aria-pressed', on);
const orderMods = (mods) => { const set = new Set(normMods(mods)); return MODALITY_IDS.filter((k) => set.has(k)); };
const initMods = orderMods(store('ka_mods') || store('ka_mod') || 'strength');

const S = { mode: '', mods: initMods, id: '', from: '', sel: [], combo: '', cfg: readPlan(), half: 0, plan: null, list: null, q: '', gear: 'All', wide: new Set(), tiers: new Map(), pos: {}, forces: store('ka_forces') !== '0', speed: 1, view: 0, hover: null, heatFocus: null, heatHover: null, hide3d: false, presetsOpen: false, pickedPreset: '', equipOpen: false, guideMuscles: false };
const authState = { emailSent: '', freshToken: '', error: '', busy: false, email: '' };
const cloudUI = { saveOpen: false, saveTitle: '', saveError: '', saving: false };
let stage, body, player, curve, V3, stand, glow, ghostFor, ready = false;
const timer = new WorkoutTimer({ onUpdate: updateTimerDock, onComplete: handleTimerComplete });

const DEFAULT_PHASES = [
  { index: 0, label: 'Load', start: 0, end: 0.24, mid: 0.12 },
  { index: 1, label: 'Take-off', start: 0.24, end: 0.42, mid: 0.33 },
  { index: 2, label: 'Flight', start: 0.42, end: 0.72, mid: 0.57 },
  { index: 3, label: 'Land', start: 0.72, end: 1.0, mid: 0.86 },
];

function saveMods(mods) {
  const clean = orderMods(mods);
  S.mods = clean;
  store('ka_mods', clean.join('+'));
  store('ka_mod', clean[0]);
}

function viewMods() {
  if (S.mode === 'exercise') return [EXERCISES[S.id]?.mod || 'strength'];
  if (S.mode === 'plan' || S.mode === 'build') return orderMods(S.cfg.mods);
  if (S.mode === 'workout' && Workout.items.length) return orderMods(Workout.items.map((x) => EXERCISES[x.id]?.mod || 'strength'));
  return S.mods;
}

function liveModeOf(ex) {
  if (!ex) return 'rep';
  if (player?.ex === ex && player.liveMode) return player.liveMode;
  if (ex.liveMode) return ex.liveMode;
  if (ex.mod === 'iso') return 'static';
  if (ex.mod === 'plyo') return 'phase';
  if (ex.mod === 'stab' || ex.mod === 'mobility') return player?.isStill ? 'static' : 'control';
  return 'rep';
}

function syncModalityUI(snap = false) {
  const mods = viewMods();
  const multi = mods.length > 1;
  const md = MODALITIES[mods[0]] || MODALITIES.strength;
  app.dataset.modality = md.id;
  app.dataset.multi = multi ? 'true' : 'false';
  $$('#mod-bar button').forEach((b) => press(b, S.mods.includes(b.dataset.mod)));
  if (curve) curve.setColor(md.hex);
  if (player?.o) player.o.setTheme(md);
  if (ready && stage) stage.setTheme(md, body, { snap });
}

function toggleModality(mod) {
  if (!isModality(mod)) return;
  const has = S.mods.includes(mod);
  if (has && S.mods.length === 1) {
    toast('Keep at least one modality active');
    return;
  }
  const next = has ? S.mods.filter((k) => k !== mod) : [...S.mods, mod];
  saveMods(next);
  S.cfg.mods = [...S.mods];
  syncModalityUI(false);
  if (S.mode === 'build') { built(); return; }
  render();
  if (ready) {
    paint();
    if (S.mode === 'muscle' || S.mode === 'combo' || S.mode === 'atlas') frameBody(false);
    stage.invalidate(4);
  }
}

// ---------------------------------------------------------------- address
function parseImport(raw) {
  const qIdx = raw.indexOf('?');
  const itemsStr = (qIdx >= 0 ? raw.slice(0, qIdx) : raw).replace(/\/+$/, '').trim();
  const queryStr = qIdx >= 0 ? raw.slice(qIdx + 1) : '';
  let title = '';
  if (queryStr) {
    try {
      title = (new URLSearchParams(queryStr).get('title') || '').trim().slice(0, 80);
    } catch {
      title = '';
    }
  }
  const items = [];
  if (!itemsStr) return { items, title };
  for (const entry of itemsStr.split(',')) {
    if (items.length >= 40) break;
    const trimmed = entry.trim();
    if (!trimmed) continue;
    const [rawId, rawSets, rawRest, ...restParts] = trimmed.split(':');
    let id = rawId.trim();
    try { id = decodeURIComponent(id).trim(); } catch { /* keep raw */ }
    if (!Object.hasOwn(EXERCISES, id)) continue;
    const parsedSets = rawSets !== undefined && rawSets !== '' ? Number(rawSets) : NaN;
    const sets = Number.isFinite(parsedSets) ? Math.min(12, Math.max(1, Math.round(parsedSets))) : 3;
    const item = { id, sets };
    if (rawRest !== undefined && rawRest !== '') {
      const parsedRest = Number(rawRest);
      if (Number.isFinite(parsedRest) && parsedRest >= 30 && parsedRest <= 600) {
        item.rest = Math.round(parsedRest);
      }
    }
    const rawPart = restParts.join(':');
    if (rawPart) {
      try {
        const part = decodeURIComponent(rawPart).trim().slice(0, 80);
        if (part) item.part = part;
      } catch { /* ignore malformed part */ }
    }
    items.push(item);
  }
  return { items, title };
}
function parse() {
  const hash = location.hash.replace(/^#\/?/, ''), [a, b] = hash.split('/');
  if (a === 'import' || a.startsWith('import?')) {
    const raw = a === 'import' ? hash.slice(a.length + 1) : hash.slice('import'.length);
    return { mode: 'import', id: '', ...parseImport(raw) };
  }
  if (a === 'pick' || a === 'combo') { const sel = readSel(b); return a === 'combo' && sel.length ? { mode: 'combo', id: keyOf(sel), sel } : { mode: 'pick', id: '', sel }; }
  if (a === 'muscle' && Object.hasOwn(MUSCLES, b)) return { mode: 'muscle', id: b }; if (a === 'exercise' && Object.hasOwn(EXERCISES, b)) return { mode: 'exercise', id: b };
  if (a === 'build' || a === 'plan') { const cfg = b ? readPlan(hash.slice(a.length + 1)) : S.cfg; return a === 'plan' && cfg.parts.some((p) => p.length) ? { mode: 'plan', id: writePlan(cfg), cfg } : { mode: 'build', id: '', cfg }; }
  return { mode: a === 'exercises' ? 'library' : a === 'workout' ? 'workout' : 'atlas', id: '' };
}
/** The address follows a choice without a step in the history. */
const here = (path) => history.replaceState(null, '', `#/${path}`);
const TAB = { library: 'library', workout: 'workout', build: 'workout', plan: 'workout' };
function route(first) {
  let r = parse();
  const was = { mode: S.mode, id: S.id };
  let importNotice = null;
  if (r.mode === 'import') {
    const { items, title } = r;
    if (items.length > 0) {
      const had = Workout.items.length > 0;
      const undo = Workout.load(items);
      const label = `${items.length} ${items.length === 1 ? 'exercise' : 'exercises'}`;
      importNotice = [title ? `Loaded “${title}” (${label})` : `Loaded ${label}`, had ? undo : null];
    } else {
      importNotice = ['Could not load workout link', null];
    }
    here('workout');
    r = { mode: 'workout', id: '' };
  }
  if (!first) S.pos[`${was.mode}/${was.id}`] = scroll.scrollTop; Object.assign(S, r);
  S.heatFocus = null; S.heatHover = null;
  if (r.mode !== 'build') S.guideMuscles = false;
  if (r.mode !== 'workout') { cloudUI.saveOpen = false; cloudUI.saveError = ''; }
  if (r.mode === 'combo') S.combo = r.id; else if (r.mode !== 'exercise') S.combo = '';
  if (r.mode === 'plan') {
    if (S.plan?.key !== r.id) S.plan = { key: r.id, ...makePlan(r.cfg) };
    S.list = { href: `#/plan/${r.id}`, name: `${r.cfg.min} min workout`, list: S.plan.parts.flatMap((q) => q.items.map((x) => x.id)) };
  } else if (r.mode === 'workout') S.list = { href: '#/workout', name: 'Your workout' };
  else if (r.mode === 'library') S.list = { href: '#/exercises', name: 'All exercises', tab: 'library', list: [] };
  else if (r.mode !== 'exercise') S.list = null;
  if (r.mode === 'build' && was.mode !== 'build') {
    if (location.hash.includes('mod=')) saveMods(r.cfg.mods);
    else S.cfg.mods = [...S.mods];
    S.half = Math.max(0, S.cfg.parts.findIndex((p) => !p.length));
    S.presetsOpen = false;
    S.pickedPreset = '';
  }
  if (r.mode === 'muscle') S.from = r.id;
  if (r.mode === 'exercise') {
    const e = EXERCISES[r.id];
    if (!S.from) S.from = e.top.map(([m]) => m).find((m) => rankFor(m, S.mods).includes(r.id) || rankAllFor(m, S.mods).includes(r.id)) || e.top[0][0];
  }
  app.dataset.mode = r.mode; app.classList.toggle('hide-3d', r.mode === 'workout' && S.hide3d && Workout.items.length > 0); syncModalityUI(first); if (TAB[r.mode] && r.mode !== 'build') setFull(false); render(); const back = (was.mode === 'exercise' && r.mode !== 'exercise' && !(was.mode === r.mode)); scroll.scrollTop = back ? S.pos[`${r.mode}/${r.id}`] || 0 : 0;
  $$('[data-tab]').forEach((a) => { const on = a.dataset.tab === (TAB[r.mode] || (S.list ? S.list.tab || 'workout' : 'atlas')); a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const name = r.mode === 'muscle' ? MUSCLES[r.id].name : r.mode === 'combo' ? r.sel.map(([m]) => MUSCLES[m].short).join(' + ') : r.mode === 'exercise' ? EXERCISES[r.id].name : { library: 'All exercises', workout: 'Your workout', pick: 'Pick muscles', build: 'Build a workout', plan: `${S.cfg.min} min workout` }[r.mode]; document.title = name ? `${name} · Kinetic Atlas` : 'Kinetic Atlas';
  if (!first) $('h1', page)?.focus({ preventScroll: true }); if (ready) show(was);
  if (importNotice) toast(...importNotice);
}
/** The way back from an exercise is the list it was opened from: a workout, all exercises, several muscles together, or one. Paging only works inside that list. */
function trail() {
  const within = (list) => (list.includes(S.id) ? list : []); if (S.list) return { ...S.list, list: within(S.list.list || Workout.items.map((x) => x.id)) };
  const c = S.combo ? comboOf(readSel(S.combo), S.mods) : null; if (c) return { href: `#/combo/${c.key}`, name: c.sel.length > 1 ? `${c.sel.length} muscles` : MUSCLES[c.sel[0][0]].name, list: within(c.list.map((x) => x.id)), sel: c.sel };
  const tier = S.tiers.get(S.from) || 0, base = rankFor(S.from, S.mods);
  let list = base;
  if (tier >= 2 || !base.includes(S.id)) {
    const seen = new Set(base), full = [...base, ...rankAllFor(S.from, S.mods).filter((x) => !seen.has(x))];
    if (tier >= 2 || full.includes(S.id)) list = full;
  }
  return { href: `#/muscle/${S.from}`, name: MUSCLES[S.from].name, list: within(list) };
}
const buildOpts = () => ({ presetsOpen: S.presetsOpen, pickedPreset: S.pickedPreset, equipOpen: S.equipOpen, guideMuscles: S.guideMuscles });
const workoutOpts = () => ({ ...cloudUI, hide3d: S.hide3d, heatFocus: S.heatFocus });
function render() {
  S.trail = S.mode === 'exercise' ? trail() : null; dock();
  page.innerHTML = S.mode === 'atlas' ? ui.start(S.mods) : S.mode === 'pick' ? ui.pick(S.sel, S.mods) : S.mode === 'combo' ? ui.combo(S.sel, S.wide.has('combo'), S.mods) : S.mode === 'muscle' ? ui.muscle(S.id, S.tiers.get(S.id) || 0, S.mods) : S.mode === 'exercise' ? ui.exercise(S.id, S.trail) : S.mode === 'library' ? ui.library(S.q, S.gear, S.mods) : S.mode === 'build' ? pl.build(S.cfg, S.half, buildOpts()) : S.mode === 'plan' ? pl.plan(S.plan, S.cfg, { heatFocus: S.heatFocus }) : ui.workout(workoutOpts());
  page.style.animation = 'none'; void page.offsetWidth; page.style.animation = ''; const b = $('#back-stage'), t = S.trail || { muscle: { href: '#/', name: 'All muscles' }, combo: { href: `#/pick/${S.id}`, name: 'Change muscles' }, build: { href: '#/workout', name: 'Your workout' }, plan: { href: change(), name: 'Change' } }[S.mode]; b.hidden = !t; app.classList.toggle('back', !!t); if (t) { b.href = t.href; $('span', b).textContent = t.name; }
}
const DOCK = { pick: () => ui.dock(S.sel), build: () => pl.buildDock(S.cfg, S.half, buildOpts()), plan: () => pl.planDock(), workout: () => (timer.state.active ? timer.renderHtml() : '') }, change = () => `#/build/${writePlan({ ...S.cfg, v: 0, swaps: {} })}`;
function dock() {
  const d = $('#dock');
  const html = DOCK[S.mode] ? DOCK[S.mode]() : '';
  d.hidden = !html;
  d.classList.toggle('is-timer', S.mode === 'workout' && !!html);
  d.innerHTML = html;
}
function updateTimerDock() {
  if (S.mode !== 'workout') return;
  const d = $('#dock'), a = document.activeElement;
  const focusTact = d.contains(a) ? a.dataset.tact : null;
  dock();
  if (focusTact && !d.hidden) $(`[data-tact="${focusTact}"]`, d)?.focus({ preventScroll: true });
}
function handleTimerComplete(st) {
  if (st.mode === 'hold' && st.id && Workout.has(st.id)) {
    const idx = Workout.markNextSet(st.id);
    if (idx >= 0) {
      const dot = $(`[data-set-dot="${st.id}:${idx}"]`, page);
      if (dot) {
        dot.classList.add('just-done');
        setTimeout(() => dot.classList.remove('just-done'), 750);
      }
      const prog = Workout.progress();
      if (prog.complete) toast(`Workout complete · ${prog.completed}/${prog.total} sets`);
    }
  }
  updateTimerDock();
}
function syncHeatUI() {
  $$('.vol-btn[data-vol-m]', page).forEach((b) => press(b, b.dataset.volM === S.heatFocus));
}
/** Draw the page again without losing the place, the open parts or the focus. */
function redraw(html) {
  const y = scroll.scrollTop, a = document.activeElement, key = page.contains(a) ? Object.entries(a.dataset)[0] : null, why = $$('.why', page).filter((w) => !w.hidden).map((w) => w.id), open = $$('details', page).map((d) => d.open);
  page.innerHTML = html; $$('details', page).forEach((d, i) => { if (open.length > i) d.open = open[i]; }); for (const id of why) { const w = $(`#${id}`, page); if (w) { w.hidden = false; $(`[aria-controls="${id}"]`, page)?.setAttribute('aria-expanded', true); } }
  if (key) { const attr = key[0].replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`); $$(`[data-${attr}]`, page).find((b) => b.dataset[key[0]] === key[1])?.focus({ preventScroll: true }); } scroll.scrollTop = y;
}
function count() { const n = Workout.items.length, c = $('#count'); c.hidden = !n; c.textContent = n; }
function syncInboxDot() {
  const dot = $('#inbox-dot'), tab = $('[data-tab="workout"]');
  const n = Cloud.signedIn ? Cloud.inbox.length : 0;
  if (dot) dot.hidden = !n;
  if (tab) {
    if (n) tab.setAttribute('aria-label', `Workout (${n} in AI Inbox)`);
    else tab.removeAttribute('aria-label');
  }
}

function renderAuthDlg() {
  const dlg = $('#auth-dlg');
  if (!dlg) return;
  const prev = $('#magic-email', dlg)?.value;
  if (prev !== undefined) authState.email = prev;
  dlg.innerHTML = ui.authDialog(authState);
  const inp = $('#magic-email', dlg);
  if (inp && authState.email && !authState.emailSent) inp.value = authState.email;
}

function openAuthDlg() {
  authState.error = '';
  authState.emailSent = '';
  authState.freshToken = '';
  authState.busy = false;
  const dlg = $('#auth-dlg');
  if (!dlg) return;
  renderAuthDlg();
  if (!dlg.open) dlg.showModal();
  if (Cloud.signedIn) Cloud.refreshTokens();
}

function redrawWorkout() {
  const titleEl = $('#cloud-save-form input[name="title"]', page);
  if (titleEl) cloudUI.saveTitle = titleEl.value;
  app.classList.toggle('hide-3d', S.mode === 'workout' && S.hide3d && Workout.items.length > 0);
  redraw(ui.workout(workoutOpts()));
  syncHeatUI();
}

// ---------------------------------------------------------------- several muscles
const chosen = (id) => S.sel.some(([m]) => m === id);
/** Add or remove muscles. The page stays where it is and the address follows, without a step in the history. */
function choose(ids, on = !chosen(ids[0]), turn) { if (on && turn) face(ids); S.sel = on ? [...S.sel, ...ids.filter((m) => !chosen(m)).map((m) => [m, 1])] : S.sel.filter(([m]) => !ids.includes(m)); changed(); }
function changed() {
  const k = keyOf(S.sel); if (S.mode === 'combo' && !k) { location.replace('#/pick'); return; } here(S.mode + (k ? `/${k}` : ''));
  if (S.mode === 'combo') { S.id = S.combo = k; redraw(ui.combo(S.sel, S.wide.has('combo'), S.mods)); $('#back-stage').href = `#/pick/${k}`; } else { marks(); dock(); }
  if (ready) { paint(); if (S.mode === 'combo') frameBody(); }
}
/** Which chips are on; “All” turns into “None” when its whole group is chosen. */
function marks() { $$('[data-pick]', page).forEach((b) => press(b, chosen(b.dataset.pick))); $$('[data-all]', page).forEach((b) => { const all = group(b).every(chosen); b.textContent = all ? 'None' : 'All'; b.setAttribute('aria-label', `${all ? 'Clear' : 'Choose all'}: ${b.dataset.all}`); }); }
const group = (b) => $$('[data-pick]', b.closest('.grp')).map((x) => x.dataset.pick);

// ---------------------------------------------------------------- workout builder
/** Any change of time, muscles, halves or equipment. */
function built() { here(`build/${writePlan(S.cfg)}`); redraw(pl.build(S.cfg, S.half, buildOpts())); dock(); syncModalityUI(false); if (ready) paint(); }
/** Put a group in the half that is being filled, or take it out. */
function toggle(k) { const p = S.cfg.parts, was = p[S.half].includes(k); p.forEach((q, i) => { p[i] = q.filter((x) => x !== k); }); if (!was) { p[S.half].push(k); S.guideMuscles = false; } built(); }
function halves(n) { const p = S.cfg.parts; S.cfg.parts = n > 1 ? [p[0], p[1] || []] : [p.flat()]; S.half = n > 1 && p[0].length ? 1 : 0; built(); }
/** A swap or another version: the address keeps it, so it can be shared and survives a reload. */
function planned(cfg, p) { S.cfg = cfg; S.id = writePlan(cfg); S.plan = { ...(p || makePlan(cfg)), key: S.id }; S.list = { ...S.list, href: `#/plan/${S.id}`, list: S.plan.parts.flatMap((q) => q.items.map((x) => x.id)) }; if (S.heatFocus && !S.plan.stats.muscleLoad[S.heatFocus]) S.heatFocus = null; here(`plan/${S.id}`); if (p) redraw(pl.plan(S.plan, cfg, { heatFocus: S.heatFocus })); else { render(); scroll.scrollTop = 0; } syncHeatUI(); if (ready) paint(); }

/** What a swap or another version replaced is one tap away. */
const replaced = (text, was) => toast(text, () => { if (S.mode === 'plan') planned(was, makePlan(was)); else location.hash = `#/plan/${writePlan(was)}`; });

// ---------------------------------------------------------------- 3D view
const pads = () => { const s = small.matches, z = player?.show.zoom, c = player?.show.cues; return S.mode === 'exercise' ? { t: s ? (z ? 70 : 30) : 34, b: s ? (c ? 134 : 92) : c ? 168 : 112, l: 0, r: slim.matches ? 52 : 0 } : { t: s ? 44 : 40, b: s ? 58 : 76, l: 0, r: 0 }; };
let swapping = 0;
function swap(fn) { const n = ++swapping; stageEl.classList.add('swap'); setTimeout(() => { if (n !== swapping) return; fn(); stage.render(); stageEl.classList.remove('swap'); }, calm.matches ? 0 : 160); }
function show(was = {}) {
  hideTip(); for (const id of ['tools', 'play']) $(`#${id}`).hidden = S.mode !== 'exercise'; $('#cap').hidden = true; $('#turn').hidden = S.mode === 'exercise';
  if (S.mode === 'exercise') { const id = S.id; if (was.mode) swap(() => { if (S.id === id) openExercise(id); }); else openExercise(id); return; }
  closeEl.hidden = true; const calmly = /^(pick|build)$/.test(S.mode) && /^(atlas|pick|build)$/.test(was.mode), go = () => { if (player.ex || !stand.on) toStand(); paint(); if (!calmly) frameBody(was.mode === 'exercise' || !was.mode); }; if (was.mode === 'exercise') swap(go); else go();
}
/** Back to the standing body. */
function toStand() { player.unload(); body.rig.solve(stand.pose); stand.on = true; body.setGhost(null); body.shared.uZoom.value = 0; body.update(); }
/** What glows on the standing body: a muscle, a preview of an exercise, or the whole workout. */
function paint(ex) {
  if (S.mode === 'exercise' || !ready) return; const map = {}, u = body.shared.uMute; let ghost = null, fx = {};
  if (ex) {
    for (const [m, v] of ex.top) map[m] = glow(v / 100);
    u.value = 0.6;
    stage.setTheme(MODALITIES[ex.mod || 'strength'] || MODALITIES.strength, body, { snap: false });
  } else if (S.mode === 'muscle') {
    map[S.id] = 0.94; u.value = 0.72; ghost = ghostFor(S.id);
    if (S.mods.length === 1 && (S.mods[0] === 'stab' || S.mods[0] === 'plyo' || S.mods[0] === 'mobility')) {
      const topId = rankFor(S.id, S.mods)[0], topEx = topId && EXERCISES[topId];
      if (topEx) for (const [m, v] of topEx.top) if (m !== S.id && v >= 72) map[m] = glow((v / 100) * (S.mods[0] === 'plyo' ? 0.48 : 0.56));
    }
  }
  else if (S.mode === 'pick' || S.mode === 'combo') { for (const [m] of S.sel) map[m] = 0.9; u.value = !S.sel.length ? 0 : S.mode === 'combo' ? 0.72 : 0.5; if (S.mode === 'combo') { const g = S.sel.map(([m]) => ghostFor(m)).filter(Boolean); if (g.length) ghost = (appId, name) => !chosen(appId) && g.some((f) => f(appId, name)); } }
  else if (S.mode === 'build') { S.cfg.parts.forEach((p, i) => { for (const k of p) for (const m in target(k)[1]) map[m] = i === S.half ? 0.9 : 0.42; }); u.value = Object.keys(map).length ? 0.5 : 0; }
  else if (S.mode === 'workout' || S.mode === 'plan') {
    const loadMap = S.mode === 'plan' ? S.plan.stats.muscleLoad : Workout.stats().muscleLoad;
    const hm = S.heatHover || S.heatFocus;
    for (const m in loadMap) { const pct = loadMap[m] || 0; if (pct > 0) map[m] = glow(0.10 + 0.92 * (pct / 100)); }
    if (hm && MUSCLES[hm]) {
      for (const m in map) map[m] = m === hm ? 1.0 : map[m] * 0.35;
      map[hm] = 1.0;
      fx = { [hm]: 1.0 };
      ghost = ghostFor(hm);
      u.value = 0.72;
    } else {
      u.value = Object.keys(map).length ? 0.68 : 0;
    }
  } else u.value = 0;
  body.setFx(fx); body.setGhost(ghost); body.setTension(map); body.update(); stage.invalidate(4);
}
function frameBody(snap) {
  stage.setPad(pads());
  const m = S.mode === 'muscle' ? S.id : null;
  const singleMod = S.mods.length === 1 ? S.mods[0] : null;
  const md = singleMod ? MODALITIES[singleMod] : MODALITIES.strength;
  const atlasMult = singleMod ? md.atlasMult : 1.0;
  const isPlyo = singleMod === 'plyo';
  let to;
  if (m) {
    const l = body.locate(m, 0), y = Math.atan2(l.n.x, l.n.z) * 57.3, wide = (l.r * 2.7 + 0.42) * atlasMult;
    const fullDist = stage.fit(1.0, 1.86, 1.02);
    const d = isPlyo ? fullDist * 1.06 : Math.min(fullDist, stage.fit(wide, wide * 1.05));
    to = { yaw: Math.abs(y) > 150 ? 180 - Math.sign(y) * -14 : y, pitch: Math.max(-4, Math.min(24, Math.asin(l.n.y) * 40 + 4)), dist: d, t: isPlyo ? new V3(0, 0.92, 0) : new V3(l.c.x * 0.55, l.c.y, l.c.z * 0.5) };
  } else if (S.mode === 'combo') {
    const L = S.sel.map(([id]) => body.locate(id, 0)), lo = Math.min(...L.map((l) => l.c.y - l.r)), hi = Math.max(...L.map((l) => l.c.y + l.r)), cos = (d) => Math.cos(d / 57.3), ys = L.map((l) => Math.atan2(l.n.x, l.n.z) * 57.3); let best = [-9, 0];
    for (let y = 0; y <= 180; y += 10) { const s = ys.map((q) => Math.max(cos(y - q), cos(y + q))), v = Math.min(...s) + 0.4 * s.reduce((a, b) => a + b, 0) / s.length - (y % 180 ? 0 : 0.02); if (v > best[0] + 1e-3) best = [v, y]; }
    to = { yaw: best[1], pitch: 4, dist: Math.min(stage.fit(1.0, 1.86, 1.02) * (isPlyo ? 1.08 : 1), stage.fit(Math.max(0.86, (hi - lo) * 0.7), Math.max(0.9, hi - lo + 0.44)) * atlasMult), t: new V3(0, Math.min(1.35, Math.max(0.5, (lo + hi) / 2)), 0) };
  } else to = { yaw: S.mode === 'workout' || S.mode === 'plan' ? trained() : 0, pitch: 3, dist: stage.fit(0.98, 1.86, 1.02) * (isPlyo ? 1.06 : 1), t: new V3(0, 0.915, 0) };
  stage.go(to, { snap: !!snap, speed: 3.6 }); turnState(to.yaw);
}
/** Anatomical viewing yaw overrides for flat/deep muscles whose Écorché mesh normals face inward. */
const HEAT_YAW = { 'upper-abs': 10, 'lower-abs': 12, 'lower-back': 166, 'calves-soleus': 155 };
const muscleYaw = (m) => {
  if (Object.hasOwn(HEAT_YAW, m)) return HEAT_YAW[m];
  const l = body.locate(m, 0);
  return l ? Math.atan2(l.n.x, l.n.z) * 57.3 : 0;
};
/** How well weighted muscles show from an angle: 1 is straight on, below 0 is the far side. */
const sees = (L, y) => L.reduce((s, [m, w]) => { const q = muscleYaw(m); return s + w * Math.max(Math.cos((y - q) / 57.3), Math.cos((y + q) / 57.3)); }, 0) / (L.reduce((s, [, w]) => s + w, 0) || 1);
/** Turn the body when what was chosen in the list is on the side we do not see. */
function face(ids) {
  if (!ready) return; const see = (y) => sees(ids.map((m) => [m, 1]), y);
  if (see(stage.goal.yaw) < 0.2) { const y = see(180) > see(0) ? 180 : 0; stage.go({ yaw: y, pitch: 3 }, { speed: 4 }); turnState(y); }
}
/** Smoothly turn the 3D body toward a focused heatmap muscle's anatomical side when needed. */
function turnToMuscle(m) {
  if (!ready || !MUSCLES[m]) return;
  let targetYaw;
  if (Object.hasOwn(HEAT_YAW, m)) {
    targetYaw = HEAT_YAW[m];
  } else {
    const l = body.locate(m, 0); if (!l) return;
    const y = Math.atan2(l.n.x, l.n.z) * 57.3;
    targetYaw = Math.abs(y) > 150 ? 180 - Math.sign(y || 1) * -14 : y;
  }
  if (sees([[m, 1]], stage.goal.yaw) < 0.35) {
    stage.go({ yaw: targetYaw, pitch: 4 }, { speed: 4 });
    turnState(targetYaw);
  }
}
/** The side of the body where the workout does most. */
function trained() { const v = Object.entries(S.mode === 'plan' ? S.plan.volume : Workout.volume()).map(([m, n]) => [m, Math.min(10, n) ** 1.5]); return sees(v, 162) > sees(v, 18) + 0.12 ? 162 : 18; }
const turnState = (y) => { const a = ((y % 360) + 360) % 360, k = a < 45 || a > 315 ? '0' : a > 135 && a < 225 ? '180' : '90'; $$('#turn button').forEach((b) => press(b, b.dataset.yaw === k)); };

// ---------------------------------------------------------------- exercise
const VIEWS = [['Best view'], ['Front', 0, 5], ['Side', 90, 4], ['Back', 180, 6]];

function openExercise(id) {
  const ex = EXERCISES[id]; stand.on = false; stage.setPad(pads()); body.shared.uMute.value = 0.5; S.view = 0; player.active = 0; player.show.forces = S.forces; player.show.cues = false; player.load(ex); player.speed = S.speed; tools(); setupPlay(ex); $('#full').hidden = false;
  if (calm.matches) player.seek(player.a.m[player.main].peak); else player.play();
}

function setupPlay(ex) {
  const lm = liveModeOf(ex), md = MODALITIES[ex.mod || 'strength'] || MODALITIES.strength;
  playEl.dataset.live = lm;
  nowBox.hidden = lm !== 'rep';
  curveEl.hidden = lm !== 'rep';
  phasesEl.hidden = lm !== 'phase';
  calmEl.hidden = lm !== 'static' && lm !== 'control';
  calmRail.hidden = lm !== 'control';
  closeEl.classList.toggle('is-static', lm === 'static');
  closeEl.classList.toggle('no-now', lm !== 'rep');
  lastPhaseIdx = -1;
  const tl = $('[data-t-lbl]', closeEl);
  if (tl) tl.textContent = ex.mod === 'mobility' ? 'ROM & control' : lm === 'static' ? (ex.mod === 'iso' ? 'Static load' : 'Stability') : lm === 'control' ? 'Stability' : lm === 'phase' ? 'Impulse' : 'Tension';

  if (lm === 'rep') {
    $('#now-lbl').textContent = 'tension';
    curve.setColor(md.hex);
  } else if (lm === 'phase') {
    const phs = player.phases || DEFAULT_PHASES;
    $$('button[data-phase]', phasesEl).forEach((b, i) => { if (phs[i]) b.textContent = phs[i].label; });
  } else if (lm === 'static') {
    const title = ex.mod === 'iso' ? (ex.meta?.angle || 'Isometric hold') : ex.mod === 'mobility' ? (ex.meta?.joint || 'Active mobility') : (ex.meta?.plane || 'Static hold');
    const sub = ex.mod === 'iso' ? (ex.meta?.hold || `${ex.dose} · Rest ${ex.rest}`) : ex.mod === 'mobility' ? (ex.meta?.breath || `${ex.dose} · Rest ${ex.rest}`) : (ex.meta?.tempo || `${ex.dose} · Rest ${ex.rest}`);
    $('#calm-title').textContent = title;
    $('#calm-sub').textContent = sub;
  } else if (lm === 'control') {
    $('#calm-title').textContent = ex.mod === 'mobility' ? (ex.meta?.joint || 'Active mobility') : (ex.meta?.plane || 'Controlled movement');
    $('#calm-sub').textContent = ex.mod === 'mobility' ? (ex.meta?.breath || `${ex.dose} · Rest ${ex.rest}`) : (ex.meta?.tempo || `${ex.dose} · Rest ${ex.rest}`);
  }
  setCurve();
}

function setCurve() {
  const ex = player.ex; if (!ex) return;
  const lm = liveModeOf(ex);
  if (lm === 'rep') {
    const a = player.a.m[player.muscle], lo = Math.min(...a.T), hi = Math.max(...a.T), flat = hi - lo < 0.04 || player.isStill || player.isWalk;
    const [left, right] = player.isStill
      ? ['Hold', '']
      : player.oneWay
        ? (ex.mod === 'plyo' ? ['Load', 'Land'] : /curl/i.test(ex.id) ? ['Curl', 'Lower'] : ['Up', 'Down'])
        : player.isWalk
          ? ['Left step', 'Right step']
          : player.alt
            ? ['One side', 'Other side']
            : ['Stretched', 'Shortened'];
    curve.set({ T: a.T, flip: player.stretch, peak: a.peak, left, right, flat });
  }
  $('#close h2').textContent = MUSCLES[player.muscle].name;
  $$('.mus', page).forEach((b) => b.classList.toggle('on', player.show.zoom && b.dataset.mus === player.muscle));
  closeEl.hidden = !player.show.zoom;
  closeEl.classList.toggle('same', S.trail?.name === MUSCLES[player.muscle].name);
  frame(true);
}

function tools() {
  const t = (k) => $(`[data-tool="${k}"]`); press(t('forces'), player.show.forces); press(t('cues'), player.show.cues); press(t('zoom'), player.show.zoom); $('span', t('view')).textContent = VIEWS[S.view][0]; $('#spd').textContent = { 1: '1×', 0.5: '½×', 0.25: '¼×' }[S.speed];
  $$('[data-cue]', page).forEach((b) => b.classList.toggle('on', player.show.cues && +b.dataset.cue === player.active)); const c = $('#cap'), n = player.show.cues ? player.active : 0; c.hidden = !n; if (n) { $('b', c).textContent = n; $('span', c).textContent = player.ex.cues[n - 1].text; } const pp = $('#pp'); $('use', pp).setAttribute('href', player.playing ? '#i-pause' : '#i-play'); pp.setAttribute('aria-label', player.playing ? 'Pause' : 'Play');
}

function phaseNow() {
  if (player.phase) return player.phase;
  const phs = player.phases || DEFAULT_PHASES, p = Math.min(1, Math.max(0, player.p));
  let idx = phs.length - 1;
  for (let i = 0; i < phs.length; i++) if (p < phs[i].end) { idx = i; break; }
  return { index: idx, label: phs[idx].label, p };
}

let tick = 0, lastPhaseIdx = -1;
/** Every drawn frame: Strength updates live bars/curve; Plyo updates 4-phase timeline; Control updates calm rail; Static holds steady. */
function frame(force = false) {
  if (!player.ex) return;
  const ex = player.ex, lm = liveModeOf(ex);

  if (lm === 'rep') {
    curve.move(player.x);
    if (!force && tick++ % 3 && player.playing) return;
    const v = Math.round((player.live[player.muscle] || 0) * 100);
    $('#now').textContent = v;
    for (const b of $$('.mus:not(.static)', page)) {
      const n = (player.live[b.dataset.mus] || 0) * 100;
      b.style.setProperty('--n', n.toFixed(1));
      $('b', b).textContent = Math.round(n);
    }
    const sum = S.trail?.sel && $('#sum', page);
    if (sum) {
      const get = (m) => (player.live[m] || 0) * 100;
      $('b', sum).textContent = Math.round(weigh(S.trail.sel, get));
      for (const u of $$('u', sum)) u.style.setProperty('--n', get(u.dataset.m).toFixed(1));
    }
    if (player.show.zoom) {
      const s = player.stretchNow;
      $('[data-t]').textContent = v; $('.m.t u').style.transform = `scaleX(${v / 100})`;
      $('[data-l]').textContent = `${s.pct}%`; $('.m.l u').style.transform = `translateX(${(s.rel * 100).toFixed(1)}%)`;
    }
    return;
  }

  if (lm === 'phase') {
    const ph = phaseNow();
    phaseRail.style.setProperty('--p', ph.p.toFixed(4));
    phaseRail.setAttribute('aria-valuenow', Math.round(ph.p * 100));
    phaseRail.setAttribute('aria-valuetext', ph.label);
    if (force || ph.index !== lastPhaseIdx) {
      lastPhaseIdx = ph.index;
      $$('button[data-phase]', phasesEl).forEach((b, i) => {
        const on = i === ph.index;
        b.classList.toggle('on', on);
        if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
    }
  } else if (lm === 'control') {
    const x = Math.min(1, Math.max(0, player.x));
    calmRail.style.setProperty('--p', x.toFixed(4));
    calmRail.setAttribute('aria-valuenow', Math.round(x * 100));
  }

  // Close-up gauge on non-rep modes (steady static value on 'static'; clean length on dynamic)
  if (player.show.zoom && (force || !(tick++ % 3) || !player.playing)) {
    const v = lm === 'static' ? (ex.load[player.muscle] ?? Math.round((player.live[player.muscle] || 0) * 100)) : Math.round((player.live[player.muscle] || 0) * 100);
    $('[data-t]').textContent = v;
    $('.m.t u').style.transform = `scaleX(${v / 100})`;
    if (lm !== 'static') {
      const s = player.stretchNow;
      $('[data-l]').textContent = `${s.pct}%`;
      $('.m.l u').style.transform = `translateX(${(s.rel * 100).toFixed(1)}%)`;
    }
  }
}

function zoom(on, muscle) { player.show.zoom = on; if (on) { player.show.cues = false; player.active = 0; } stage.setPad(pads()); player.setZoom(on, { muscle: muscle || player.muscle }); setCurve(); tools(); }
/** Posture: numbers beside the body and one line of advice at a time; 0 = off. */
function cue(n) { const was = player.show.cues; if (player.show.zoom) zoom(false); player.show.cues = n > 0; player.active = n; stage.setPad(pads()); if (was !== player.show.cues) player.frame({ yaw: stage.goal.yaw, pitch: stage.goal.pitch }); tools(); stage.invalidate(3); }
const nextCue = () => cue(player.active % player.ex.cues.length + 1);
function setFull(on) { app.classList.toggle('large', on); press($('#full'), on); $('#full').setAttribute('aria-label', on ? 'Smaller 3D view' : 'Larger 3D view'); }

// Interactive scrub helper for `#phase-rail` and `#calm-rail`
function bindRail(el, onScrub) {
  let down = false;
  const xOf = (e) => { const b = el.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - b.left) / (b.width || 1))); };
  el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); down = true; onScrub(xOf(e)); });
  el.addEventListener('pointermove', (e) => { if (down) onScrub(xOf(e)); });
  const up = () => { down = false; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}
bindRail(phaseRail, (x) => { if (player?.ex) player.seek(x); });
bindRail(calmRail, (x) => { if (player?.ex) player.seek(player.toP(x)); });
phasesEl.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-phase]'); if (!b || !player?.ex) return;
  const phs = player.phases || DEFAULT_PHASES, ph = phs[+b.dataset.phase];
  if (ph) player.glide(ph.mid);
});

// ---------------------------------------------------------------- pointing at the body
const muscleAt = (x, y) => { const h = stage.pick(body, x, y); if (!h) return null; const id = body.app[body.parts[h.part].a]; return MUSCLES[id] ? id : null; };
let tipT = 0;
function showTip(text, x, y, ms) { tip.textContent = text; tip.hidden = false; const w = tip.offsetWidth, W = stage.size.x; tip.style.transform = `translate(${Math.max(6, Math.min(W - w - 6, x - w / 2))}px, ${Math.max(6, y - 44)}px)`; clearTimeout(tipT); if (ms) tipT = setTimeout(hideTip, ms); }
function hideTip() { tip.hidden = true; }
let hoverT = 0, hoverXY = null;
/** While building a workout the body answers per group: a tap on the lats means the back. */
const called = (id) => (S.mode === 'build' ? target(groupOf(id))[0] : MUSCLES[id].name), lit = (id) => (S.mode === 'build' ? Object.fromEntries(Object.keys(target(groupOf(id))[1]).map((m) => [m, 0.9])) : { [id]: 0.9 });
function hover(x, y) {
  hoverXY = x < 0 ? null : [x, y]; if (hoverT) return; hoverT = setTimeout(() => {
    hoverT = 0; const id = hoverXY ? muscleAt(...hoverXY) : null; if (id !== S.hover) { S.hover = id; const keep = !id && (S.mode === 'plan' || S.mode === 'workout') && (S.heatHover || S.heatFocus) ? { [S.heatHover || S.heatFocus]: 1.0 } : {}; body.setFx(id ? lit(id) : keep); body.partTex.needsUpdate = true; stage.invalidate(2); $('#gl').style.cursor = id ? 'pointer' : ''; $$('.chip[data-m]', page).forEach((c) => c.classList.toggle('hot', c.dataset.m === id)); }
    if (id) {
      let lbl = called(id);
      if (S.mode === 'exercise' && player?.ex) {
        const lm = liveModeOf(player.ex);
        const v = lm === 'rep' ? Math.round((player.live[id] || 0) * 100) : (player.ex.load[id] || 0);
        if (v) lbl = `${lbl} ${v}`;
      }
      showTip(lbl, hoverXY[0], hoverXY[1]);
    } else hideTip();
  }, 45);
}
let lastTap = { t: 0, x: 0, y: 0 }, lastTapZoomAt = 0, lastResetAt = 0;
function resetExerciseView() {
  if (!ready || S.mode !== 'exercise' || !player?.ex) return;
  const now = performance.now();
  if (now - lastResetAt < 350) return;
  lastResetAt = now;
  if (player.show.zoom && now - lastTapZoomAt < 420) zoom(false);
  S.view = 0;
  if (typeof player.snapView === 'function') player.snapView('home');
  else player.frame();
  tools();
  stage.invalidate(4);
}
function tap(x, y, type) {
  if (S.mode === 'exercise') {
    const n = player.o.hit(x, y); if (n) { lastTap.t = 0; return cue(n); }
    const now = performance.now();
    if (now - lastTap.t < 340 && Math.hypot(x - lastTap.x, y - lastTap.y) < 38) {
      lastTap.t = 0;
      resetExerciseView();
      return;
    }
    lastTap = { t: now, x, y };
    const id = muscleAt(x, y); if (!id) { if (player.show.zoom) zoom(false); return; }
    if (id in player.a.m) { if (player.show.zoom && player.muscle === id) zoom(false); else { lastTapZoomAt = now; zoom(true, id); if (type !== 'mouse') hideTip(); } } else showTip(`${MUSCLES[id].name}: not working here`, x, y, 1600); return;
  }
  const id = muscleAt(x, y); if (S.mode === 'build') { if (id) { if (type !== 'mouse') showTip(called(id), x, y, 900); toggle(groupOf(id)); } return; } if (S.mode === 'pick' || S.mode === 'combo') { if (id) { if (type !== 'mouse') showTip(MUSCLES[id].name, x, y, 900); choose([id]); } return; }
  if (!id && (S.mode === 'plan' || S.mode === 'workout') && S.heatFocus) { S.heatFocus = null; S.heatHover = null; syncHeatUI(); paint(); return; }
  if (id) { if (type !== 'mouse') showTip(MUSCLES[id].name, x, y, 900); location.hash = `#/muscle/${id}`; } else if (S.mode === 'muscle') location.hash = '#/';
}

// ---------------------------------------------------------------- panel events
let toastT = 0;
function toast(text, undo) { const t = $('#toast'); t.textContent = text; if (undo) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Undo'; b.onclick = () => { undo(); t.classList.remove('on'); }; t.append(b); } t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), undo ? 6000 : 2200); }
/** Clicks on the builder page and its bar. */
function buildClick(d) {
  const c = S.cfg;
  if (d.preset) {
    const preset = SPORT_PRESETS.find((p) => p.id === d.preset);
    if (!preset) return true;
    S.pickedPreset = preset.id;
    c.mods = orderMods([...preset.mods]);
    saveMods(c.mods);
    if (preset.keys) {
      c.parts = [[...preset.keys]];
      S.half = 0;
      S.guideMuscles = false;
      const first = preset.keys[0] && target(preset.keys[0]);
      if (first) face(Object.keys(first[1]));
    } else if (!c.parts.flat().length) {
      S.guideMuscles = true;
    }
    built();
    if (preset.keys) { const sm = $('details', page); if (sm && $('[aria-pressed="true"]', sm)) sm.open = true; }
    else if (S.guideMuscles) $('#b-muscles', page)?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'nearest' });
  }
  else if (d.act === 'presets-toggle') { S.presetsOpen = !S.presetsOpen; redraw(pl.build(S.cfg, S.half, buildOpts())); }
  else if (d.grp) { S.pickedPreset = ''; if (!c.parts[S.half].includes(d.grp)) face(Object.keys(target(d.grp)[1])); toggle(d.grp); }
  else if (d.planmod) {
    const cur = orderMods(c.mods);
    if (cur.includes(d.planmod)) {
      if (cur.length === 1) { toast('Keep at least one training focus'); return true; }
      c.mods = cur.filter((k) => k !== d.planmod);
    } else {
      c.mods = orderMods([...cur, d.planmod]);
    }
    S.pickedPreset = '';
    saveMods(c.mods);
    built();
  }
  else if (d.min) { c.min = +d.min; built(); }
  else if (d.halves) { S.pickedPreset = ''; halves(+d.halves); }
  else if (d.half) { S.half = +d.half; built(); }
  else if (d.kit) { c.gear = d.kit; built(); }
  else if (d.act === 'equip-toggle') { S.equipOpen = !S.equipOpen; redraw(pl.build(S.cfg, S.half, buildOpts())); }
  else if (d.act === 'none') { c.parts = c.parts.map(() => []); S.half = 0; S.guideMuscles = false; S.pickedPreset = ''; built(); }
  else if (d.example) { c.parts = Object.assign({}, ...EXAMPLES)[d.example].map((k) => k.split('+')); S.half = 0; S.guideMuscles = false; S.pickedPreset = ''; built(); $('.btn', $('#dock'))?.focus({ preventScroll: true }); }
  else return false;
  return true;
}
$('#mod-bar').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-mod]');
  if (b) toggleModality(b.dataset.mod);
});
$('#panel').addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (S.mode === 'build' && buildClick(d)) return;
  if (d.swap) { const [a, i] = d.swap.split('.').map(Number), was = S.cfg, id = swapItem(S.plan, a, i); if (!id) toast('No other exercise fits here'); else { planned({ ...was, swaps: { ...was.swaps, [d.swap]: id } }, S.plan); replaced('Exercise swapped', was); } }
  else if (d.act === 'again') { const was = S.cfg; planned({ ...was, v: was.v + 1, swaps: {} }); replaced('New version', was); }
  else if (d.act === 'save') { const two = S.plan.parts.length > 1, undo = Workout.load(S.plan.parts.flatMap((q, a) => q.items.map((x) => ({ id: x.id, sets: x.sets, rest: x.rest, ...(two && { part: pl.partName(S.cfg, a) }) })))), n = S.id; location.hash = '#/workout'; toast('Saved as your workout', () => { undo(); location.hash = `#/plan/${n}`; }); }
  else if (d.pick) choose([d.pick], undefined, true); else if (d.all) { const g = group(b); choose(g, !g.every(chosen), true); } else if (d.example) { S.sel = readSel(d.example); changed(); $('.btn', $('#dock'))?.focus({ preventScroll: true }); } else if (d.act === 'none') { S.sel = []; changed(); }
  else if (d.weight) { const x = S.sel.find(([m]) => m === d.weight); x[1] = x[1] % 3 + 1; changed(); }
  else if (d.act === 'addall') { const ids = d.ids.split(' ').filter((x) => !Workout.has(x)); ids.forEach((x) => Workout.add(x)); toast(ids.length ? 'Added to your workout' : 'Already in your workout', ids.length ? () => ids.forEach((x) => Workout.remove(x)) : null); }
  else if (d.ask) { const w = $(`#why-${d.ask}`), on = w.hidden; w.hidden = !on; b.setAttribute('aria-expanded', on); }
  else if (d.act === 'tier') {
    const next = +d.to;
    S.tiers.set(S.id, next);
    redraw(ui.muscle(S.id, next, S.mods));
    if (next === 0) {
      const sec = $('.sec', page);
      if (sec && scroll.scrollTop > sec.offsetTop) scroll.scrollTop = Math.max(0, sec.offsetTop - 16);
    }
  }
  else if (d.act === 'more') { const m = $('#more'), on = m.hidden; m.hidden = !on; b.setAttribute('aria-expanded', on); b.textContent = on ? 'Show top 3' : `Show top ${m.children.length + 3}`; S.wide[on ? 'add' : 'delete'](S.mode === 'combo' ? 'combo' : S.id); }
  else if (d.act === 'muss') { const m = $('#muss2'), on = m.hidden; m.hidden = !on; b.setAttribute('aria-expanded', on); b.textContent = on ? 'Show fewer' : `Show all ${EXERCISES[S.id].top.length} muscles`; }
  else if (d.act === 'add') { Workout.toggle(S.id); const on = Workout.has(S.id); press(b, on); b.innerHTML = ui.addLabel(S.id); toast(on ? 'Added to your workout' : 'Removed from your workout'); }
  else if (d.act === 'rm') Workout.remove(b.closest('li').dataset.id); else if (d.sets) { const id = b.closest('li').dataset.id; Workout.sets(id, +d.sets); $(`[data-id="${id}"] [data-sets="${d.sets}"]`)?.focus({ preventScroll: true }); }
  else if (d.wswap) {
    const res = Workout.swap(d.wswap);
    if (!res) toast('No alternative exercise available');
    else toast(`Swapped to ${EXERCISES[res.to].name}`, res.undo);
  }
  else if (d.wmove) {
    const [id, dir] = d.wmove.split(':');
    Workout.move(id, +dir);
  }
  else if (d.act === 'toggle-3d') {
    S.hide3d = !S.hide3d;
    app.classList.toggle('hide-3d', S.mode === 'workout' && S.hide3d && Workout.items.length > 0);
    redrawWorkout();
    if (!S.hide3d && ready) requestAnimationFrame(() => { stage.resize(); frameBody(true); paint(); });
  }
  else if (d.act === 'clear') toast('Workout cleared', Workout.clear()); else if (d.tpl) { const had = Workout.items.length, undo = Workout.template(d.tpl); toast('Plan loaded', had ? undo : null); }
  else if (d.act === 'reset-prog') toast('Progress reset', Workout.resetProgress());
  else if (d.setDot) {
    const [id, idxStr] = d.setDot.split(':'), idx = +idxStr;
    const res = Workout.toggleSet(id, idx);
    if (res.done) {
      const prog = Workout.progress();
      if (prog.complete) {
        if (timer.state.active) timer.stop();
        toast(`Workout complete · ${prog.completed}/${prog.total} sets`);
      } else {
        const item = Workout.items.find((x) => x.id === id);
        const spec = Workout.timerSpec(id, item?.rest);
        timer.start(spec, { mode: 'rest' });
      }
    }
  }
  else if (d.startRest) {
    const id = d.startRest, item = Workout.items.find((x) => x.id === id);
    const spec = Workout.timerSpec(id, item?.rest);
    timer.start(spec, { mode: 'rest' });
  }
  else if (d.startHold) {
    const id = d.startHold, item = Workout.items.find((x) => x.id === id);
    const spec = Workout.timerSpec(id, item?.rest);
    timer.start(spec, { mode: 'hold', prep: spec.prepDefault });
  }
  else if (d.tact) {
    const act = d.tact;
    if (act === 'sub') timer.adjust(-15);
    else if (act === 'add') timer.adjust(15);
    else if (act === 'pause') timer.togglePause();
    else if (act === 'prep') timer.togglePrep();
    else if (act === 'sound') timer.toggleSound();
    else if (act === 'handoff-rest') timer.switchMode('rest');
    else if (act === 'stop') timer.stop();
    else if (act === 'mode') timer.switchMode(d.nextMode || (timer.state.mode === 'hold' ? 'rest' : 'hold'));
  }
  else if (d.volM) {
    const m = d.volM;
    S.heatFocus = S.heatFocus === m ? null : m;
    S.heatHover = null;
    syncHeatUI();
    if (ready) { paint(); if (S.heatFocus) turnToMuscle(S.heatFocus); }
  }
  else if (d.act === 'copy') { try { await navigator.clipboard.writeText(Workout.text()); toast('Copied'); } catch { toast('Copying is blocked in this browser'); } }
  else if (d.act === 'auth') openAuthDlg();
  else if (d.act === 'cloud-save-open') {
    cloudUI.saveOpen = !cloudUI.saveOpen;
    cloudUI.saveError = '';
    if (cloudUI.saveOpen) cloudUI.saveTitle = `${Workout.minutes()} min workout`;
    redrawWorkout();
    if (cloudUI.saveOpen) { const inp = $('#cloud-save-form input[name="title"]', page); inp?.focus(); inp?.select(); }
  }
  else if (d.act === 'cloud-save-cancel') { cloudUI.saveOpen = false; cloudUI.saveError = ''; redrawWorkout(); }
  else if (d.cloudLoad) {
    const w = [...Cloud.inbox, ...Cloud.saved].find((x) => x.id === d.cloudLoad);
    const valid = (Array.isArray(w?.items) ? w.items : [])
      .filter((x) => x && Object.hasOwn(EXERCISES, x.id))
      .slice(0, 40)
      .map((x) => ({
        id: x.id,
        sets: Math.min(12, Math.max(1, Number(x.sets) | 0 || 3)),
        ...(Number(x.rest) >= 30 && Number(x.rest) <= 600 ? { rest: Math.round(Number(x.rest)) } : {}),
        ...(typeof x.part === 'string' && x.part.trim() ? { part: x.part.trim().slice(0, 80) } : {}),
      }));
    if (!valid.length) { toast('No valid exercises in this workout'); return; }
    const had = Workout.items.length > 0, undo = Workout.load(valid);
    toast(w?.title ? `Loaded “${w.title}”` : 'Workout loaded', had ? undo : null);
  }
  else if (d.cloudKeep) {
    const res = await Cloud.promoteInbox(d.cloudKeep);
    toast(res.ok ? 'Moved to Saved workouts' : (res.error || 'Could not save workout'));
  }
  else if (d.cloudDel) {
    const res = await Cloud.deleteWorkout(d.cloudDel);
    toast(res.ok ? 'Removed' : (res.error || 'Could not remove workout'));
  }
  else if (d.rescueMods) {
    const add = normMods(d.rescueMods);
    saveMods([...S.mods, ...add]);
    S.cfg.mods = [...S.mods];
    syncModalityUI(false);
    render();
    if (ready) { paint(); stage.invalidate(4); }
  }
  else if (d.gear) { S.gear = d.gear; $$('[data-gear]').forEach((x) => press(x, x === b)); $('#hits').innerHTML = ui.hits(S.q, S.gear, S.mods); }
  else if (d.mus && ready && player.ex) { const on = !(player.show.zoom && player.muscle === d.mus); zoom(on, d.mus); } else if (d.cue && ready && player.ex) cue(player.show.cues && player.active === +d.cue ? 0 : +d.cue);
});
page.addEventListener('submit', async (e) => {
  if (e.target.id !== 'cloud-save-form') return;
  e.preventDefault();
  if (!Cloud.signedIn || !Workout.items.length || cloudUI.saving) return;
  const title = (e.target.elements.title?.value || '').trim() || `${Workout.minutes()} min workout`;
  cloudUI.saveTitle = title;
  cloudUI.saving = true;
  cloudUI.saveError = '';
  redrawWorkout();
  const res = await Cloud.saveWorkout(title, Workout.items);
  cloudUI.saving = false;
  if (res.ok) {
    cloudUI.saveOpen = false;
    cloudUI.saveTitle = '';
    redrawWorkout();
    toast('Saved to your account');
  } else {
    cloudUI.saveError = res.error || 'Could not save workout.';
    redrawWorkout();
  }
});
page.addEventListener('input', (e) => { if (e.target.id === 'q') { S.q = e.target.value; $('#hits').innerHTML = ui.hits(S.q, S.gear, S.mods); } });
page.addEventListener('pointerover', (e) => {
  if (e.pointerType !== 'mouse' || !ready || S.mode === 'exercise') return;
  const vm = e.target.closest('[data-vol-m]');
  if (vm && (S.mode === 'plan' || S.mode === 'workout')) {
    const m = vm.dataset.volM;
    if (S.heatHover !== m) { S.heatHover = m; paint(); turnToMuscle(m); }
    return;
  }
  const a = e.target.closest('[data-ex]'), c = e.target.closest('.chip[data-m], .chip[data-grp]');
  if (a) { S.heatHover = null; paint(EXERCISES[a.dataset.ex]); }
  else if (c) { body.setFx(lit(c.dataset.m || Object.keys(target(c.dataset.grp)[1])[0])); body.partTex.needsUpdate = true; stage.invalidate(2); }
});
page.addEventListener('pointerout', (e) => {
  if (e.pointerType !== 'mouse' || !ready || S.mode === 'exercise') return;
  const t = e.relatedTarget?.closest?.('[data-ex],.chip[data-m],.chip[data-grp],[data-vol-m]');
  if (t) return;
  S.heatHover = null;
  stage.setTheme(MODALITIES[viewMods()[0]] || MODALITIES.strength, body, { snap: false });
  paint();
});
page.addEventListener('focusin', (e) => {
  if (!ready || (S.mode !== 'plan' && S.mode !== 'workout')) return;
  const vm = e.target.closest?.('.vol-btn[data-vol-m]');
  if (vm && vm.matches(':focus-visible')) { S.heatHover = vm.dataset.volM; paint(); turnToMuscle(S.heatHover); }
});
page.addEventListener('focusout', (e) => {
  if (!S.heatHover) return;
  if (e.target.closest?.('.vol-btn[data-vol-m]')) { S.heatHover = null; paint(); }
});
Workout.onChange(() => {
  count();
  if (!Workout.items.length) { cloudUI.saveOpen = false; cloudUI.saveError = ''; }
  if (timer.state.active && timer.state.id && !Workout.has(timer.state.id)) timer.stop();
  if (S.heatFocus && !Workout.stats().muscleLoad[S.heatFocus]) S.heatFocus = null;
  if (S.mode === 'workout') { syncModalityUI(false); redrawWorkout(); updateTimerDock(); if (ready) paint(); }
});
Cloud.onChange(() => {
  if (!Cloud.signedIn) { cloudUI.saveOpen = false; cloudUI.saveError = ''; cloudUI.saving = false; }
  syncInboxDot();
  if (S.mode === 'workout') redrawWorkout();
  if ($('#auth-dlg')?.open) renderAuthDlg();
});

// ---------------------------------------------------------------- stage buttons and keys
$('#tools').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b || !player.ex) return; const k = b.dataset.tool;
  if (k === 'forces') { S.forces = player.show.forces = !player.show.forces; store('ka_forces', S.forces ? '1' : '0'); } else if (k === 'cues') return cue(player.show.cues ? 0 : 1);
  else if (k === 'zoom') return zoom(!player.show.zoom); else { S.view = (S.view + 1) % VIEWS.length; const [, yaw, pitch] = VIEWS[S.view]; if (player.show.zoom) zoom(false); player.frame({ yaw, pitch }); } tools(); stage.invalidate(3);
});
$('#turn').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || !ready) return; const y = +b.dataset.yaw; if (S.mode === 'muscle' || S.mode === 'combo') stage.go({ yaw: y, pitch: 4 }, { speed: 4 }); else { frameBody(); stage.go({ yaw: y, pitch: 3 }, { speed: 4 }); } turnState(y); });
$('#cap button').addEventListener('click', nextCue); $('#pp').addEventListener('click', () => player?.toggle()); $('#spd').addEventListener('click', () => { S.speed = S.speed === 1 ? 0.5 : S.speed === 0.5 ? 0.25 : 1; if (player) { player.speed = S.speed; tools(); } });
$('#full').addEventListener('click', () => setFull(!app.classList.contains('large')));
$('#ask').addEventListener('click', () => { const h = $('#help'); if (!h.innerHTML) h.innerHTML = ui.HELP; h.showModal(); }); $('#help').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });
$('#auth-dlg').addEventListener('close', () => { authState.freshToken = ''; authState.busy = false; });
$('#auth-dlg').addEventListener('click', async (e) => {
  if (e.target === e.currentTarget) { e.currentTarget.close(); return; }
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.auth === 'google') {
    authState.busy = true; authState.error = ''; renderAuthDlg();
    const res = await Cloud.signInWithGoogle();
    if (res && !res.ok) { authState.busy = false; authState.error = res.error || 'Could not start Google sign-in.'; renderAuthDlg(); }
  } else if (d.auth === 'signout') {
    authState.busy = true; authState.error = ''; renderAuthDlg();
    await Cloud.signOut();
    authState.busy = false; authState.freshToken = ''; authState.emailSent = '';
    e.currentTarget.close();
    toast('Signed out');
  } else if (d.auth === 'gen-token') {
    authState.busy = true; authState.error = ''; authState.freshToken = ''; renderAuthDlg();
    const res = await Cloud.createSyncToken('Antigravity MCP');
    authState.busy = false;
    if (res.ok) authState.freshToken = res.token;
    else authState.error = res.error || 'Could not create sync key.';
    renderAuthDlg();
  } else if (d.auth === 'copy-token') {
    if (!authState.freshToken) return;
    try { await navigator.clipboard.writeText(authState.freshToken); toast('Sync key copied'); }
    catch { toast('Copying is blocked in this browser'); }
  } else if (d.auth === 'copy-json') {
    if (!authState.freshToken) return;
    try { await navigator.clipboard.writeText(JSON.stringify({ token: authState.freshToken }, null, 2)); toast('Config JSON copied'); }
    catch { toast('Copying is blocked in this browser'); }
  } else if (d.authRevoke) {
    const res = await Cloud.revokeSyncToken(d.authRevoke);
    if (res.ok) toast('Key revoked');
    else { authState.error = res.error || 'Could not revoke key.'; renderAuthDlg(); }
  }
});
$('#auth-dlg').addEventListener('submit', async (e) => {
  if (e.target.id !== 'magic-form') return;
  e.preventDefault();
  const inp = $('#magic-email', e.target);
  const email = (inp?.value || '').trim();
  if (!email || !inp?.checkValidity() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    authState.error = 'Enter a valid email address.';
    authState.emailSent = '';
    renderAuthDlg();
    $('#magic-email', $('#auth-dlg'))?.focus();
    return;
  }
  authState.busy = true; authState.error = ''; authState.emailSent = ''; authState.email = email;
  renderAuthDlg();
  const res = await Cloud.signInWithMagicLink(email);
  authState.busy = false;
  if (res.ok) { authState.emailSent = email; authState.email = ''; }
  else authState.error = res.error || 'Could not send magic link.';
  renderAuthDlg();
});
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || $('#help').open || $('#auth-dlg')?.open || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  const k = e.key, slider = /^(curve|phase-rail|calm-rail)$/.test(e.target.id);
  if (k === '/') { e.preventDefault(); location.hash = '#/exercises'; setTimeout(() => $('#q')?.focus(), 60); return; }
  if (k === 'Escape') { if (app.classList.contains('large')) setFull(false); else if (player?.show.zoom) zoom(false); return; }
  if (S.mode !== 'exercise' || !player?.ex) return;
  const lm = liveModeOf(player.ex);
  if (k === ' ' && !e.target.closest('button, a, summary')) { e.preventDefault(); player.toggle(); }
  else if (lm !== 'static' && (k === 'ArrowLeft' || k === 'ArrowRight') && (slider || e.target === document.body || e.target.tagName === 'H1')) {
    e.preventDefault();
    const d = k === 'ArrowRight' ? 0.05 : -0.05;
    if (lm === 'phase') player.seek(Math.min(1, Math.max(0, player.p + d)));
    else player.seek(player.toP(Math.min(1, Math.max(0, player.x + d))));
  }
  else if (k === 'f') $('[data-tool="forces"]').click();
  else if (k === 'z') $('[data-tool="zoom"]').click();
  else if (k === 'p') $('[data-tool="cues"]').click();
});

// ---------------------------------------------------------------- start
$('#gl').addEventListener('dblclick', () => { if (S.mode === 'exercise') resetExerciseView(); });
const cloudInit = Cloud.init();
addEventListener('hashchange', () => route()); count(); syncInboxDot(); route(true);
cloudInit.then((res) => { if (res?.notice) toast(res.notice); });
(async () => {
  const load = $('#load'), bar = $('u', load); const fail = (t) => { load.innerHTML = `<p>${t}</p>`; $('#turn').hidden = true; $('#full').hidden = true; };
  const probe = document.createElement('canvas').getContext('webgl2'); if (!probe) return fail('This browser cannot show the 3D view. The exercise lists still work.'); probe.getExtension('WEBGL_lose_context')?.loseContext();
  try {
    const [{ Stage }, { loadBody }, P, { Overlay }, three] = await Promise.all([import('./engine/stage.js'), import('./engine/body.js'), import('./engine/player.js'), import('./engine/overlay.js'), import('three')]);
    const phone = small.matches || matchMedia('(pointer: coarse)').matches; bar.style.transform = 'scaleX(.12)'; body = await loadBody(`assets/body-${phone ? 'lo' : 'hi'}.bin`, (p) => { bar.style.transform = `scaleX(${0.12 + p * 0.85})`; });
    V3 = three.Vector3; glow = P.glow; ghostFor = P.ghostFor; stage = new Stage($('#gl'), { mobile: phone }); stage.scene.add(body.group); const ov = new Overlay($('#ov'), stage); ov.keep = () => ['#full', '#tools', '#close', '#back-stage'].map((s) => $(s)).filter((f) => f.offsetParent).map((f) => [f.offsetLeft, f.offsetTop, f.offsetWidth, f.offsetHeight]); ov.font = "Archivo, system-ui, sans-serif"; player = new P.Player(stage, body, ov);
    stand = { on: false, pose: { arms: { L: { u: new V3(0.34, -1, 0.0), f: new V3(0.27, -1, 0.14), pole: new V3(0.3, 0, -1), pron: 38, curl: 0.22 } } } };
    curve = new Curve($('#curve'), { onScrub: (x) => player.seek(player.toP(x)), onJump: (x) => player.glide(player.toP(x)) }); player.onFrame = () => frame(false); player.onState = tools; stage.onRender = () => player.draw(); stage.onTap = tap; stage.onHover = hover; stage.onDrag = hideTip;
    stage.onResize = () => { if (!ready || !stage.hasView) return; stage.setPad(pads()); if (S.mode === 'exercise') { if (player.ex && !player.show.zoom) player.frame({ yaw: VIEWS[S.view][1], pitch: VIEWS[S.view][2], snap: true }); } else frameBody(true); };
    ready = true; syncModalityUI(true); stage.resize(); show(); load.remove(); window.__atlas = { stage, body, player, S, Cloud };
  } catch (e) { console.error(e); fail('The 3D view could not start. Reload the page to try again. The exercise lists still work.'); }
})();
