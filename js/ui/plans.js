/** The workout builder in the panel: choosing time and muscles, and the finished plan. */
import { EXERCISES } from '../data/exercises.js';
import { SOURCES } from '../data/sources.js';
import { EXAMPLES, KIT, MAIN, PLAN_MODS, REST, SPORT_PRESETS, TIMES, TRAIN, facts, focusTitle, names, normMods, target, writePlan } from '../plan.js';
import { pause } from '../workout.js';
import { esc, fold, icon, loadCards, modDot, volume } from './panels.js';

const PARTS = [['First', 'Second'], ['First half', 'Second half']];
export const partName = (cfg, i) => (cfg.parts.filter((k) => k.length).length > 1 ? `${PARTS[1][i]}: ` : '') + names(cfg.parts.filter((k) => k.length)[i]);
const plenty = (keys) => { const n = keys.map((k) => target(k)[0].toLowerCase()); return n.length > 1 ? `${n.slice(0, -1).join(', ')} and ${n.at(-1)}` : n[0]; };
/** “4 × 6–10 reps”, “3 × 20–60 s / side”. */
const dose = (id, sets) => { const [n, side] = facts(id).reps.split(' / '); return `${sets} × ${n}${/\d$/.test(n) ? ' reps' : ''}${side ? ` / ${side}` : ''}`; };

const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
const presetActive = (p, cfg, mods) => sameSet(mods, p.mods) && (!p.keys || (cfg.parts.length === 1 && sameSet(cfg.parts[0], p.keys)));

/** `half`: the part that taps go to. */
export function build(cfg, half, opts = {}) {
  const two = cfg.parts.length > 1, each = cfg.min / cfg.parts.length, chip = (k) => { const at = cfg.parts.findIndex((p) => p.includes(k)); return `<button type="button" class="chip${at >= 0 && at !== half ? ' other' : ''}" data-grp="${k}" aria-pressed="${at === half}"${at >= 0 && at !== half ? ` aria-label="${esc(target(k)[0])}, in the ${PARTS[1][at].toLowerCase()}"` : ''}>${esc(target(k)[0])}${at >= 0 && at !== half ? `<sup>${at + 1}</sup>` : ''}</button>`; };
  const extra = cfg.parts.flat().filter((k) => !TRAIN[k]), more = [...REST, ...extra], open = more.some((k) => cfg.parts.flat().includes(k)), times = TIMES.includes(cfg.min) ? TIMES : [...TIMES, cfg.min].sort((a, b) => a - b);
  const mods = normMods(cfg.mods);
  const presetsOpen = !!opts.presetsOpen;
  const equipOpen = !!opts.equipOpen;
  const guided = !!opts.guideMuscles && !cfg.parts.flat().length;
  const activePreset = SPORT_PRESETS.find((p) => presetActive(p, cfg, mods) && (p.keys || opts.pickedPreset === p.id));
  return `<h1 tabindex="-1">Build a workout</h1>
    <section class="preset-box${presetsOpen ? ' is-open' : ''}">
      <button type="button" class="preset-toggle" data-act="presets-toggle" aria-expanded="${presetsOpen}" aria-controls="b-presets">
        <span class="preset-lbl">Sport &amp; goal presets</span>
        <span class="preset-r">${activePreset ? `<span class="preset-cur">${esc(activePreset.label)}</span>` : ''}${icon('down')}</span>
      </button>
      <div class="preset-tray" id="b-presets" role="group" aria-label="Sport and goal presets"${presetsOpen ? '' : ' hidden'}>
        <div class="chips">${SPORT_PRESETS.map((p) => `<button type="button" class="chip" data-preset="${p.id}" title="${esc(p.hint)}" aria-pressed="${presetActive(p, cfg, mods)}">${esc(p.label)}</button>`).join('')}</div>
      </div>
    </section>
    <section class="grp"><div class="head"><h2 id="b-focus">Training focus</h2><span class="fine">Select one or more</span></div><div class="chips" role="group" aria-labelledby="b-focus">${Object.entries(PLAN_MODS).map(([k, n]) => `<button type="button" class="chip focus-chip" data-planmod="${k}" data-tm="${k}" aria-pressed="${mods.includes(k)}"><i class="mdot"></i>${esc(n)}</button>`).join('')}</div></section>
    <section class="grp"><div class="head"><h2 id="b-time">Minutes</h2><button type="button" class="chip equip-pill${cfg.gear !== 'all' ? ' is-filtered' : ''}" data-act="equip-toggle" aria-expanded="${equipOpen}" aria-controls="b-equip"><span class="eq-k">Equipment:</span><b>${esc(KIT[cfg.gear][0])}</b>${icon('down')}</button></div><div class="times" role="group" aria-labelledby="b-time">${times.map((m) => `<button type="button" data-min="${m}" aria-pressed="${m === cfg.min}" aria-label="${m} minutes">${m}</button>`).join('')}</div><div class="equip-tray" id="b-equip" role="group" aria-label="Equipment"${equipOpen ? '' : ' hidden'}><div class="chips">${Object.entries(KIT).map(([k, [n]]) => `<button type="button" class="chip" data-kit="${k}" aria-pressed="${k === cfg.gear}">${n}</button>`).join('')}</div></div></section>
    <section class="grp${guided ? ' is-guided' : ''}" id="b-muscles"><div class="head"><h2>Muscles</h2><div class="seg" role="group" aria-label="One workout or two halves"><button type="button" data-halves="1" aria-pressed="${!two}">All together</button><button type="button" data-halves="2" aria-pressed="${two}">Two halves</button></div></div>
    ${guided ? '<p class="guide-hint">Choose muscles below for your strength session, or pick a split in the bar.</p>' : ''}
    ${two ? `<div class="halves" role="group" aria-label="Which half to fill">${cfg.parts.map((p, i) => `<button type="button" data-half="${i}" aria-pressed="${i === half}"><small>${PARTS[0][i]} ${+each.toFixed(1)} min</small><b${p.length ? '' : ' class="empty"'}>${p.length ? esc(names(p)) : 'Choose muscles'}</b></button>`).join('')}</div>` : ''}
    <div class="chips">${MAIN.map(chip).join('')}</div></section>
    <div class="folds">${fold('Smaller muscles', `<div class="chips">${more.map(chip).join('')}</div>`, open)}</div>`;
}
/** The bar under the choices. */
export function buildDock(cfg, half, opts = {}) {
  const two = cfg.parts.length > 1, gap = cfg.parts.findIndex((p) => !p.length);
  if (!cfg.parts.flat().length) {
    const guided = !!opts.guideMuscles;
    return `<span class="try${guided ? ' is-guided' : ''}">${guided ? 'Pick muscles or try' : 'Try'}</span><div class="chips scrollx">${Object.keys(EXAMPLES[two ? 1 : 0]).map((n) => `<button type="button" class="chip" data-example="${esc(n)}">${esc(n)}</button>`).join('')}</div>`;
  }
  return `<p>${gap < 0 ? `<b>${cfg.min} min</b><small>${cfg.parts.map((p) => esc(names(p))).join(' / ')}</small>` : `<b>${PARTS[1][gap]}</b><small>Choose its muscles</small>`}</p><button type="button" class="rm" data-act="none" aria-label="Clear the choice">${icon('x')}</button>${gap >= 0 && gap !== half ? `<button type="button" class="btn" data-half="${gap}">Next half</button>` : `<a class="btn" ${gap < 0 ? `href="#/plan/${writePlan(cfg)}"` : 'aria-disabled="true"'}>Make workout</a>`}`;
}

const HOW = `<p>Every exercise costs minutes: setting up, the sets and the rest. The builder looks for the mix that gives your muscles the most stimulus in the time you have.</p>
  <ul class="bad"><li>Explosive drills come first while fresh, then heavy compounds, then stability, isometric and mobility work.</li><li>You rest at least a minute, and longer for heavy or ballistic work.</li><li>It stops at about 11 hard sets per muscle. More adds little in one session.</li><li>Different movements beat repeating the same one, so a row goes with a pulldown.</li></ul>
  <ul class="src">${['iversen', 'singer', 'remmert', 'nunes'].map((s) => { const [a, t, u] = SOURCES[s]; return `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a><small>${esc(a)}</small></li>`; }).join('')}</ul>`;

/** The finished workout. */
export function plan(p, cfg, opts = {}) {
  const back = `#/build/${writePlan({ ...cfg, v: 0, swaps: {} })}`, two = p.parts.length > 1, spare = p.parts.some((q) => q.enough), missed = p.parts.flatMap((q) => q.missed); let n = 0;
  const mods = normMods(cfg.mods), multi = mods.length > 1;
  const row = (x, a, i) => {
    const e = EXERCISES[x.id]; n++;
    return `<li><a href="#/exercise/${x.id}" data-ex="${x.id}"><span class="pos">${n}</span><span><b>${esc(e.name)}</b><small>${esc(dose(x.id, x.sets))} · rest ${pause(x.rest)}${multi ? ` · ${modDot(e.mod)}` : ''}</small></span></a><b class="mn">${x.min}<small>min</small></b><button type="button" class="rm" data-swap="${a}.${i}" aria-label="Swap ${esc(e.name)} for another exercise">${icon('swap')}</button></li>`;
  };
  const focusLbl = focusTitle(mods);
  return `<a class="crumb" href="${back}">${icon('back')}Change</a><h1 tabindex="-1">${cfg.min} min ${esc(focusLbl.toLowerCase())}</h1>
    <p class="lead">${two ? '' : `${esc(names(p.parts[0].keys))}. `}${p.count} exercise${p.count > 1 ? 's' : ''}, ${p.sets} sets.</p>
    ${loadCards(p.stats, true)}
    ${missed.length ? `<p class="note">No time left for ${esc(plenty(missed))}. Take more minutes or fewer muscles.</p>` : spare ? `<p class="note">${p.total} minutes ${two ? 'are' : 'is'} enough here. More sets for the same muscles add little, so add a muscle if you want to use all ${cfg.min}.</p>` : ''}
    ${p.parts.map((q, a) => `<section class="part">${two ? `<h2><span>${PARTS[1][a]}<b>${esc(names(q.keys))}</b></span><small>${q.used} min</small></h2>` : ''}<ul class="plan made"><li class="warm"><p><span class="pos"></span><span><b>${a ? 'Warm-up for this half' : 'Warm-up'}</b><small>${a ? 'A light set of the next exercise' : 'Easy cardio, then a light set of exercise\u00a01'}</small></span></p><b class="mn">${q.warm}<small>min</small></b></li>${q.items.map((x, i) => row(x, a, i)).join('')}</ul></section>`).join('')}
    <div class="folds">${fold('<span>Total load per muscle<small class="fold-hint">Tap a muscle to spotlight</small></span>', volume(p.volume, p.stats.muscleLoad, opts.heatFocus))}${fold('How this is made', HOW)}</div>`;
}
export const planDock = () => `<button type="button" class="btn ghost" data-act="again">${icon('turn')}Another version</button><button type="button" class="btn" data-act="save">Save workout</button>`;
