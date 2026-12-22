/**
 * Kinetic Atlas: page logic.
 * The address (#/muscle/…, #/exercise/…, #/exercises, #/workout) decides what
 * is shown; the panel works on its own, also while the 3D view is loading or
 * when a browser cannot show it.
 */
import { EXERCISES, RANK } from './data/exercises.js';
import { MUSCLES } from './data/muscles.js';
import { Workout } from './workout.js';
import { Curve } from './ui/curve.js';
import * as ui from './ui/panels.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), stageEl = $('#stage'), page = $('#page'), scroll = $('#scroll'), tip = $('#tip'), closeEl = $('#close');
const small = matchMedia('(max-width: 899px)'), slim = matchMedia('(max-width: 1180px)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const S = { mode: '', id: '', from: '', q: '', gear: 'All', wide: new Set(), pos: {}, forces: store('ka_forces') !== '0', speed: 1, view: 0, hover: null };
let stage, body, player, curve, V3, stand, glow, ghostFor, ready = false;

function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* private mode */ } return null; }
const press = (b, on) => b.setAttribute('aria-pressed', on);

// ---------------------------------------------------------------- address
function parse() {
  const [a, b] = location.hash.replace(/^#\/?/, '').split('/');
  if (a === 'muscle' && MUSCLES[b]) return { mode: 'muscle', id: b }; if (a === 'exercise' && EXERCISES[b]) return { mode: 'exercise', id: b };
  return { mode: a === 'exercises' ? 'library' : a === 'workout' ? 'workout' : 'atlas', id: '' };
}
function route(first) {
  const r = parse(), was = { mode: S.mode, id: S.id }; if (!first) S.pos[`${was.mode}/${was.id}`] = scroll.scrollTop; Object.assign(S, r);
  if (r.mode === 'muscle') S.from = r.id; if (r.mode === 'exercise' && !(RANK[S.from] || []).includes(r.id)) { const e = EXERCISES[r.id]; S.from = e.top.map(([m]) => m).find((m) => RANK[m].includes(r.id)) || e.top[0][0]; }
  app.dataset.mode = r.mode; if (r.mode === 'library' || r.mode === 'workout') setFull(false); render(); const back = (was.mode === 'exercise' && r.mode !== 'exercise' && !(was.mode === r.mode)); scroll.scrollTop = back ? S.pos[`${r.mode}/${r.id}`] || 0 : 0;
  $$('[data-tab]').forEach((a) => { const on = a.dataset.tab === (r.mode === 'library' || r.mode === 'workout' ? r.mode : 'atlas'); a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const name = r.mode === 'muscle' ? MUSCLES[r.id].name : r.mode === 'exercise' ? EXERCISES[r.id].name : { library: 'All exercises', workout: 'Your workout' }[r.mode]; document.title = name ? `${name} · Kinetic Atlas` : 'Kinetic Atlas';
  if (!first) $('h1', page)?.focus({ preventScroll: true }); if (ready) show(was);
}
function render() {
  page.innerHTML = S.mode === 'atlas' ? ui.start() : S.mode === 'muscle' ? ui.muscle(S.id, S.wide.has(S.id)) : S.mode === 'exercise' ? ui.exercise(S.id, S.from) : S.mode === 'library' ? ui.library(S.q, S.gear) : ui.workout();
  page.style.animation = 'none'; void page.offsetWidth; page.style.animation = ''; const b = $('#back-stage'), ex = S.mode === 'exercise'; b.hidden = !ex && S.mode !== 'muscle'; b.href = ex ? `#/muscle/${S.from}` : '#/'; $('span', b).textContent = ex ? MUSCLES[S.from].name : 'All muscles';
}
function count() { const n = Workout.items.length, c = $('#count'); c.hidden = !n; c.textContent = n; }

// ---------------------------------------------------------------- 3D view
const pads = () => { const s = small.matches, z = player?.show.zoom, c = player?.show.cues; return S.mode === 'exercise' ? { t: s ? (z ? 70 : 30) : 34, b: s ? (c ? 134 : 92) : c ? 168 : 112, l: 0, r: slim.matches ? 52 : 0 } : { t: s ? 44 : 40, b: s ? 58 : 76, l: 0, r: 0 }; };
let swapping = 0;
function swap(fn) { const n = ++swapping; stageEl.classList.add('swap'); setTimeout(() => { if (n !== swapping) return; fn(); stage.render(); stageEl.classList.remove('swap'); }, calm.matches ? 0 : 160); }
function show(was = {}) {
  hideTip(); for (const id of ['tools', 'play']) $(`#${id}`).hidden = S.mode !== 'exercise'; $('#cap').hidden = true; $('#turn').hidden = S.mode === 'exercise';
  if (S.mode === 'exercise') { const id = S.id; if (was.mode) swap(() => { if (S.id === id) openExercise(id); }); else openExercise(id); return; }
  closeEl.hidden = true; const go = () => { if (player.ex || !stand.on) toStand(); paint(); frameBody(was.mode === 'exercise' || !was.mode); }; if (was.mode === 'exercise') swap(go); else go();
}
/** Back to the standing body. */
function toStand() { player.unload(); body.rig.solve(stand.pose); stand.on = true; body.setGhost(null); body.shared.uZoom.value = 0; body.update(); }
/** What glows on the standing body: a muscle, a preview of an exercise, or the whole workout. */
function paint(ex) {
  if (S.mode === 'exercise' || !ready) return; const map = {}, u = body.shared.uMute; let ghost = null;
  if (ex) { for (const [m, v] of ex.top) map[m] = glow(v / 100); u.value = 0.6; }
  else if (S.mode === 'muscle') { map[S.id] = 0.9; u.value = 0.72; ghost = ghostFor(S.id); }
  else if (S.mode === 'workout') { const vol = Workout.volume(); for (const m in vol) map[m] = glow(0.25 + 0.75 * Math.min(1, vol[m] / 10)); u.value = 0.6; } else u.value = 0;
  body.setGhost(ghost); body.setTension(map); body.update(); stage.invalidate(4);
}
function frameBody(snap) {
  stage.setPad(pads()); const m = S.mode === 'muscle' ? S.id : null; let to;
  if (m) { const l = body.locate(m, 0), y = Math.atan2(l.n.x, l.n.z) * 57.3, wide = l.r * 2.7 + 0.42; to = { yaw: Math.abs(y) > 150 ? 180 - Math.sign(y) * -14 : y, pitch: Math.max(-4, Math.min(24, Math.asin(l.n.y) * 40 + 4)), dist: Math.min(stage.fit(1.0, 1.86, 1.02), stage.fit(wide, wide * 1.05)), t: new V3(l.c.x * 0.55, l.c.y, l.c.z * 0.5) }; }
  else to = { yaw: S.mode === 'workout' ? 18 : 0, pitch: 3, dist: stage.fit(0.98, 1.86, 1.02), t: new V3(0, 0.915, 0) };
  stage.go(to, { snap: !!snap, speed: 3.6 }); turnState(to.yaw);
}
const turnState = (y) => { const a = ((y % 360) + 360) % 360, k = a < 45 || a > 315 ? '0' : a > 135 && a < 225 ? '180' : '90'; $$('#turn button').forEach((b) => press(b, b.dataset.yaw === k)); };

// ---------------------------------------------------------------- exercise
const VIEWS = [['Best view'], ['Front', 0, 5], ['Side', 90, 4], ['Back', 180, 6]];
function openExercise(id) {
  const ex = EXERCISES[id]; stand.on = false; stage.setPad(pads()); body.shared.uMute.value = 0.5; S.view = 0; player.active = 0; player.show.forces = S.forces; player.show.cues = false; player.load(ex); player.speed = S.speed; tools(); setCurve(); $('#full').hidden = false;
  if (calm.matches) player.seek(player.a.m[player.main].peak); else player.play();
}
function setCurve() {
  const a = player.a.m[player.muscle], lo = Math.min(...a.T), hi = Math.max(...a.T), flat = hi - lo < 0.04 || player.isStill || player.isWalk; const [left, right] = player.isStill ? ['Hold', ''] : player.isWalk ? ['Left step', 'Right step'] : player.alt ? ['One side', 'Other side'] : ['Stretched', 'Shortened'];
  curve.set({ T: a.T, flip: player.stretch, peak: a.peak, left, right, flat }); $('#close h2').textContent = MUSCLES[player.muscle].name; $$('.mus', page).forEach((b) => b.classList.toggle('on', player.show.zoom && b.dataset.mus === player.muscle)); closeEl.hidden = !player.show.zoom; closeEl.classList.toggle('same', player.muscle === S.from); frame();
}
function tools() {
  const t = (k) => $(`[data-tool="${k}"]`); press(t('forces'), player.show.forces); press(t('cues'), player.show.cues); press(t('zoom'), player.show.zoom); $('span', t('view')).textContent = VIEWS[S.view][0]; $('#spd').textContent = { 1: '1×', 0.5: '½×', 0.25: '¼×' }[S.speed];
  $$('[data-cue]', page).forEach((b) => b.classList.toggle('on', player.show.cues && +b.dataset.cue === player.active)); const c = $('#cap'), n = player.show.cues ? player.active : 0; c.hidden = !n; if (n) { $('b', c).textContent = n; $('span', c).textContent = player.ex.cues[n - 1].text; } const pp = $('#pp'); $('use', pp).setAttribute('href', player.playing ? '#i-pause' : '#i-play'); pp.setAttribute('aria-label', player.playing ? 'Pause' : 'Play');
}
let tick = 0;
/** Every drawn frame: numbers and bars follow the movement. */
function frame() {
  if (!player.ex) return; const v = Math.round((player.live[player.muscle] || 0) * 100); curve.move(player.x); if (tick++ % 3 && player.playing) return; $('#now').textContent = v;
  for (const b of $$('.mus', page)) { const n = (player.live[b.dataset.mus] || 0) * 100; b.style.setProperty('--n', n.toFixed(1)); $('b', b).textContent = Math.round(n); }
  if (player.show.zoom) { const s = player.stretchNow; $('[data-t]').textContent = v; $('.m.t u').style.transform = `scaleX(${v / 100})`; $('[data-l]').textContent = `${s.pct}%`; $('.m.l u').style.transform = `translateX(${(s.rel * 100).toFixed(1)}%)`; }
}
function zoom(on, muscle) { player.show.zoom = on; if (on) { player.show.cues = false; player.active = 0; } stage.setPad(pads()); player.setZoom(on, { muscle: muscle || player.muscle }); setCurve(); tools(); }
/** Posture: numbers beside the body and one line of advice at a time; 0 = off. */
function cue(n) { const was = player.show.cues; if (player.show.zoom) zoom(false); player.show.cues = n > 0; player.active = n; stage.setPad(pads()); if (was !== player.show.cues) player.frame({ yaw: stage.goal.yaw, pitch: stage.goal.pitch }); tools(); stage.invalidate(3); }
const nextCue = () => cue(player.active % player.ex.cues.length + 1);
function setFull(on) { app.classList.toggle('large', on); press($('#full'), on); $('#full').setAttribute('aria-label', on ? 'Smaller 3D view' : 'Larger 3D view'); }

// ---------------------------------------------------------------- pointing at the body
const muscleAt = (x, y) => { const h = stage.pick(body, x, y); if (!h) return null; const id = body.app[body.parts[h.part].a]; return MUSCLES[id] ? id : null; };
let tipT = 0;
function showTip(text, x, y, ms) { tip.textContent = text; tip.hidden = false; const w = tip.offsetWidth, W = stage.size.x; tip.style.transform = `translate(${Math.max(6, Math.min(W - w - 6, x - w / 2))}px, ${Math.max(6, y - 44)}px)`; clearTimeout(tipT); if (ms) tipT = setTimeout(hideTip, ms); }
function hideTip() { tip.hidden = true; }
let hoverT = 0, hoverXY = null;
function hover(x, y) {
  hoverXY = x < 0 ? null : [x, y]; if (hoverT) return; hoverT = setTimeout(() => {
    hoverT = 0; const id = hoverXY ? muscleAt(...hoverXY) : null; if (id !== S.hover) { S.hover = id; body.setFx(id ? { [id]: 0.9 } : {}); body.partTex.needsUpdate = true; stage.invalidate(2); $('#gl').style.cursor = id ? 'pointer' : ''; $$('.chip[data-m]', page).forEach((c) => c.classList.toggle('hot', c.dataset.m === id)); }
    if (id) { const v = S.mode === 'exercise' ? player.live[id] : null; showTip(v ? `${MUSCLES[id].name} ${Math.round(v * 100)}` : MUSCLES[id].name, hoverXY[0], hoverXY[1]); } else hideTip();
  }, 45);
}
function tap(x, y, type) {
  if (S.mode === 'exercise') {
    const n = player.o.hit(x, y); if (n) return cue(n); const id = muscleAt(x, y); if (!id) { if (player.show.zoom) zoom(false); return; }
    if (id in player.a.m) { if (player.show.zoom && player.muscle === id) zoom(false); else { zoom(true, id); if (type !== 'mouse') hideTip(); } } else showTip(`${MUSCLES[id].name}: not working here`, x, y, 1600); return;
  }
  const id = muscleAt(x, y); if (id) { if (type !== 'mouse') showTip(MUSCLES[id].name, x, y, 900); location.hash = `#/muscle/${id}`; } else if (S.mode === 'muscle') location.hash = '#/';
}

// ---------------------------------------------------------------- panel events
let toastT = 0;
function toast(text, undo) { const t = $('#toast'); t.textContent = text; if (undo) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Undo'; b.onclick = () => { undo(); t.classList.remove('on'); }; t.append(b); } t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), undo ? 6000 : 2200); }
page.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.ask) { const w = $(`#why-${d.ask}`), on = w.hidden; w.hidden = !on; b.setAttribute('aria-expanded', on); }
  else if (d.act === 'more') { const m = $('#more'), on = m.hidden; m.hidden = !on; b.setAttribute('aria-expanded', on); b.textContent = on ? 'Show top 3' : `Show top ${RANK[S.id].length}`; S.wide[on ? 'add' : 'delete'](S.id); }
  else if (d.act === 'muss') { const m = $('#muss2'), on = m.hidden; m.hidden = !on; b.setAttribute('aria-expanded', on); b.textContent = on ? 'Show fewer' : `Show all ${EXERCISES[S.id].top.length} muscles`; }
  else if (d.act === 'add') { Workout.toggle(S.id); const on = Workout.has(S.id); press(b, on); b.innerHTML = ui.addLabel(S.id); toast(on ? 'Added to your workout' : 'Removed from your workout'); }
  else if (d.act === 'rm') Workout.remove(b.closest('li').dataset.id); else if (d.sets) { const id = b.closest('li').dataset.id; Workout.sets(id, +d.sets); $(`[data-id="${id}"] [data-sets="${d.sets}"]`)?.focus({ preventScroll: true }); }
  else if (d.act === 'clear') toast('Workout cleared', Workout.clear()); else if (d.tpl) { const had = Workout.items.length, undo = Workout.template(d.tpl); toast('Plan loaded', had ? undo : null); }
  else if (d.act === 'copy') { try { await navigator.clipboard.writeText(Workout.text()); toast('Copied'); } catch { toast('Copying is blocked in this browser'); } }
  else if (d.gear) { S.gear = d.gear; $$('[data-gear]').forEach((x) => press(x, x === b)); $('#hits').innerHTML = ui.hits(S.q, S.gear); }
  else if (d.mus && ready && player.ex) { const on = !(player.show.zoom && player.muscle === d.mus); zoom(on, d.mus); } else if (d.cue && ready && player.ex) cue(player.show.cues && player.active === +d.cue ? 0 : +d.cue);
});
page.addEventListener('input', (e) => { if (e.target.id === 'q') { S.q = e.target.value; $('#hits').innerHTML = ui.hits(S.q, S.gear); } });
page.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse' || !ready || S.mode === 'exercise') return; const a = e.target.closest('[data-ex]'), c = e.target.closest('.chip[data-m]'); if (a) paint(EXERCISES[a.dataset.ex]); else if (c) { body.setFx({ [c.dataset.m]: 0.9 }); body.partTex.needsUpdate = true; stage.invalidate(2); } });
page.addEventListener('pointerout', (e) => { if (e.pointerType !== 'mouse' || !ready || S.mode === 'exercise') return; const t = e.relatedTarget?.closest?.('[data-ex],.chip[data-m]'); if (t) return; body.setFx({}); body.partTex.needsUpdate = true; paint(); });
Workout.onChange(() => { count(); if (S.mode === 'workout') { const y = scroll.scrollTop, open = $$('details', page).map((d) => d.open); page.innerHTML = ui.workout(); $$('details', page).forEach((d, i) => { d.open = !!open[i]; }); scroll.scrollTop = y; if (ready) paint(); } });

// ---------------------------------------------------------------- stage buttons and keys
$('#tools').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b || !player.ex) return; const k = b.dataset.tool;
  if (k === 'forces') { S.forces = player.show.forces = !player.show.forces; store('ka_forces', S.forces ? '1' : '0'); } else if (k === 'cues') return cue(player.show.cues ? 0 : 1);
  else if (k === 'zoom') return zoom(!player.show.zoom); else { S.view = (S.view + 1) % VIEWS.length; const [, yaw, pitch] = VIEWS[S.view]; if (player.show.zoom) zoom(false); player.frame({ yaw, pitch }); } tools(); stage.invalidate(3);
});
$('#turn').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || !ready) return; const y = +b.dataset.yaw; if (S.mode === 'muscle') stage.go({ yaw: y, pitch: 4 }, { speed: 4 }); else { frameBody(); stage.go({ yaw: y, pitch: 3 }, { speed: 4 }); } turnState(y); });
$('#cap button').addEventListener('click', nextCue); $('#pp').addEventListener('click', () => player?.toggle()); $('#spd').addEventListener('click', () => { S.speed = S.speed === 1 ? 0.5 : S.speed === 0.5 ? 0.25 : 1; if (player) { player.speed = S.speed; tools(); } });
$('#full').addEventListener('click', () => setFull(!app.classList.contains('large')));
$('#ask').addEventListener('click', () => { const h = $('#help'); if (!h.innerHTML) h.innerHTML = ui.HELP; h.showModal(); }); $('#help').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || $('#help').open || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; const k = e.key, slider = e.target.id === 'curve';
  if (k === '/') { e.preventDefault(); location.hash = '#/exercises'; setTimeout(() => $('#q')?.focus(), 60); return; } if (k === 'Escape') { if (app.classList.contains('large')) setFull(false); else if (player?.show.zoom) zoom(false); return; } if (S.mode !== 'exercise' || !player?.ex) return;
  if (k === ' ' && !e.target.closest('button, a, summary')) { e.preventDefault(); player.toggle(); } else if ((k === 'ArrowLeft' || k === 'ArrowRight') && (slider || e.target === document.body || e.target.tagName === 'H1')) { e.preventDefault(); player.seek(player.toP(Math.min(1, Math.max(0, player.x + (k === 'ArrowRight' ? 0.05 : -0.05))))); } else if (k === 'f') $('[data-tool="forces"]').click(); else if (k === 'z') $('[data-tool="zoom"]').click(); else if (k === 'p') $('[data-tool="cues"]').click();
});

// ---------------------------------------------------------------- start
addEventListener('hashchange', () => route()); count(); route(true);
(async () => {
  const load = $('#load'), bar = $('u', load); const fail = (t) => { load.innerHTML = `<p>${t}</p>`; $('#turn').hidden = true; $('#full').hidden = true; };
  const probe = document.createElement('canvas').getContext('webgl2'); if (!probe) return fail('This browser cannot show the 3D view. The exercise lists still work.'); probe.getExtension('WEBGL_lose_context')?.loseContext();
  try {
    const [{ Stage }, { loadBody }, P, { Overlay }, three] = await Promise.all([import('./engine/stage.js'), import('./engine/body.js'), import('./engine/player.js'), import('./engine/overlay.js'), import('three')]);
    const phone = small.matches || matchMedia('(pointer: coarse)').matches; bar.style.transform = 'scaleX(.12)'; body = await loadBody(`assets/body-${phone ? 'lo' : 'hi'}.bin`, (p) => { bar.style.transform = `scaleX(${0.12 + p * 0.85})`; });
    V3 = three.Vector3; glow = P.glow; ghostFor = P.ghostFor; stage = new Stage($('#gl'), { mobile: phone }); stage.scene.add(body.group); const ov = new Overlay($('#ov'), stage); ov.keep = () => ['#full', '#tools', '#close', '#back-stage'].map((s) => $(s)).filter((f) => f.offsetParent).map((f) => [f.offsetLeft, f.offsetTop, f.offsetWidth, f.offsetHeight]); ov.font = "Archivo, system-ui, sans-serif"; player = new P.Player(stage, body, ov);
    stand = { on: false, pose: { arms: { L: { u: new V3(0.34, -1, 0.0), f: new V3(0.27, -1, 0.14), pole: new V3(0.3, 0, -1), pron: 38, curl: 0.22 } } } };
    curve = new Curve($('#curve'), { onScrub: (x) => player.seek(player.toP(x)), onJump: (x) => player.glide(player.toP(x)) }); player.onFrame = frame; player.onState = tools; stage.onRender = () => player.draw(); stage.onTap = tap; stage.onHover = hover; stage.onDrag = hideTip;
    stage.onResize = () => { if (!ready || !stage.hasView) return; stage.setPad(pads()); if (S.mode === 'exercise') { if (player.ex && !player.show.zoom) player.frame({ yaw: VIEWS[S.view][1], pitch: VIEWS[S.view][2], snap: true }); } else frameBody(true); };
    ready = true; stage.resize(); show(); load.remove(); window.__atlas = { stage, body, player, S };
  } catch (e) { console.error(e); fail('The 3D view could not start. Reload the page to try again. The exercise lists still work.'); }
})();
