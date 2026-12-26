/** Everything in the side panel, as plain HTML strings. */
import { EXERCISES, rankFor, TEMPLATES, similar } from '../data/exercises.js';
import { MODALITIES, kpiOf } from '../data/modalities.js';
import { MUSCLES, MUSCLE_IDS, GROUPS } from '../data/muscles.js';
import { SOURCES } from '../data/sources.js';
import { Workout, pause } from '../workout.js';
import { EXAMPLES, comboOf, keyOf, weigh } from '../combo.js';
import { GEAR, gearOf } from '../data/gear.js';
import { facts, groupOf } from '../plan.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const icon = (n) => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
export const fold = (title, body, open = false) => `<details class="fold"${open ? ' open' : ''}><summary>${title}${icon('down')}</summary><div>${body}</div></details>`;
const ask = (id, label) => `<button type="button" class="q" data-ask="${id}" aria-expanded="false" aria-controls="why-${id}" aria-label="${label}">?</button>`;
const why = (id, html) => `<div class="why" id="why-${id}" hidden>${html}</div>`;
const heat = (v) => `style="--v:${v}"`;
const byGroup = (g) => MUSCLE_IDS.filter((m) => MUSCLES[m].group === g);

const SCORE_INFO = `<p>How well an exercise loads this muscle, from 0 to 100. It is our judgement, not a measurement: studies on muscle growth count most, then muscle activity (EMG), then mechanics.</p><p>Scores a few points apart are practically equal. Pick the one that feels best.</p>`;

const SUM_INFO = `<p>The average of the active-modality scores for the muscles you chose. A muscle set to ×2 or ×3 counts double or triple.</p><p>The colored bar has one segment per muscle, in the order above. Only exercises in the active modality that train every chosen muscle are listed.</p>`;

/** The weighted score as one line: a part per muscle, as wide as its weight and filled to its own score. */
const parts = (sel, get, cls = '') => `<i class="parts${cls}">${sel.map(([m, w]) => `<u data-m="${m}" style="flex:${w};--v:${get(m) || 0}"></u>`).join('')}</i>`;
const spell = (sel, get) => sel.map(([m]) => `${esc(MUSCLES[m].short)} <b>${get(m) || 0}</b>`).join('<span> · </span>');
const muscles = (sel) => (sel.length > 1 ? `${sel.length} muscles` : MUSCLES[sel[0][0]].name);
/** One row of a ranking. */
const rank = (id, m, i) => { const e = EXERCISES[id], v = e.load[m]; return `<li><a class="rank" href="#/exercise/${id}" data-ex="${id}" ${heat(v)}><span class="pos">${i + 1}</span><span class="nm"><b>${esc(e.name)}</b><small>${esc(e.gear)}</small></span><span class="sc">${v}</span><i class="bar"><u></u></i></a></li>`; };

/** One muscle, or several at once. */
const how = (many) => `<div class="seg" role="group" aria-label="How many muscles"><a href="#/"${many ? '' : ' aria-current="true"'}>One</a><a href="#/pick"${many ? ' aria-current="true"' : ''}>Several</a></div>`;
export function start(mod = 'strength') {
  const md = MODALITIES[mod] || MODALITIES.strength;
  return `<div class="head"><h1 tabindex="-1">Pick a muscle</h1>${how(false)}</div><p class="lead">${esc(md.tagline)}. Tap a muscle on the 3D body, or choose below.</p>
    ${GROUPS.map((g) => `<section class="grp"><h2>${esc(g)}</h2><div class="chips">${byGroup(g).map((m) => `<a class="chip" href="#/muscle/${m}" data-m="${m}">${esc(MUSCLES[m].name)}</a>`).join('')}</div></section>`).join('')}`;
}

/** Choosing several muscles. */
export function pick(sel, mod = 'strength') {
  const on = new Set(sel.map(([m]) => m)), md = MODALITIES[mod] || MODALITIES.strength;
  return `<div class="head"><h1 tabindex="-1">Pick muscles</h1>${how(true)}</div><p class="lead">Tap all the muscles you want to combine for <b>${esc(md.label)}</b>.</p>
    ${GROUPS.map((g) => `<section class="grp"><h2>${esc(g)}${byGroup(g).length > 1 ? `<button type="button" class="all" data-all="${esc(g)}" aria-label="Choose all: ${esc(g)}">All</button>` : ''}</h2><div class="chips">${byGroup(g).map((m) => `<button type="button" class="chip" data-m="${m}" data-pick="${m}" aria-pressed="${on.has(m)}">${esc(MUSCLES[m].name)}</button>`).join('')}</div></section>`).join('')}`;
}
/** The bar under the list while choosing. */
export function dock(sel) {
  if (!sel.length) return `<span class="try">Try</span><div class="chips scrollx">${Object.entries(EXAMPLES).map(([n, k]) => `<button type="button" class="chip" data-example="${k}">${esc(n)}</button>`).join('')}</div>`;
  return `<p><b>${sel.length} muscle${sel.length > 1 ? 's' : ''}</b><small>${sel.map(([m]) => esc(MUSCLES[m].short)).join(', ')}</small></p><button type="button" class="rm" data-act="none" aria-label="Clear the choice">${icon('x')}</button><a class="btn" href="#/combo/${keyOf(sel)}">Best exercises</a>`;
}
/** The best exercises for several muscles together, with one weighted score in the active modality. */
export function combo(sel, wide, mod = 'strength') {
  const md = MODALITIES[mod] || MODALITIES.strength;
  const { list, split, key } = comboOf(sel, mod), more = list.length > 3, get = (id) => (m) => EXERCISES[id].load[m], row = ({ id, score }, i, full) => { const e = EXERCISES[id]; return `<li><a class="rank" href="#/exercise/${id}" data-ex="${id}"><span class="pos">${i + 1}</span><span class="nm"><b>${esc(e.name)}</b><small>${esc(e.gear)}</small></span><span class="sc">${score}</span>${parts(sel, get(id))}<small class="by${full ? '' : ' sr'}">${spell(sel, get(id))}</small></a></li>`; };
  const both = split ? `<ol class="ranks more pair">${split.ids.map((id) => { const e = EXERCISES[id]; return `<li><a class="rank" href="#/exercise/${id}" data-ex="${id}"><span class="nm"><b>${esc(e.name)}</b><small>${esc(e.gear)}</small></span>${parts(sel, get(id))}<small class="by">${spell(sel.filter(([m]) => e.load[m] >= 25), get(id))}</small></a></li>`; }).join('')}</ol><button type="button" class="btn ghost wide" data-act="addall" data-ids="${split.ids.join(' ')}">${icon('plus')}Add ${split.ids.length > 2 ? `all ${split.ids.length}` : 'both'} to workout</button>` : '', count = split ? ['two', 'three', 'four'][split.ids.length - 2] : '';
  return `<a class="crumb" href="#/pick/${key}">${icon('back')}Change muscles</a>
    <h1 tabindex="-1">${sel.length > 1 ? `${sel.length} muscles together` : esc(MUSCLES[sel[0][0]].name)}</h1>
    <div class="chips picks" role="group" aria-label="Priority per muscle">${sel.map(([m, w]) => `<button type="button" class="chip" data-weight="${m}" data-m="${m}" aria-label="${esc(MUSCLES[m].name)}, counts ${['once', 'double', 'triple'][w - 1]}. Change priority">${esc(MUSCLES[m].short)}<b>×${w}</b></button>`).join('')}<a class="chip add" href="#/pick/${key}" aria-label="Add or remove muscles">${icon('plus')}</a></div>
    <p class="fine">Tap a muscle to weight it ×2 or ×3 · Filtered for <b>${esc(md.label)}</b>.</p>
    ${list.length ? `<div class="sec"><h2>Best ${esc(md.label.toLowerCase())}</h2>${ask('score', 'What does the weighted score mean?')}<small>Weighted score</small></div>${why('score', SUM_INFO)}
    <ol class="ranks" id="ranks">${list.slice(0, 3).map((x, i) => row(x, i, true)).join('')}</ol>
    ${more ? `<ol class="ranks more" id="more" start="4"${wide ? '' : ' hidden'}>${list.slice(3).map((x, i) => row(x, i + 3, false)).join('')}</ol><button type="button" class="btn ghost wide" data-act="more" aria-expanded="${wide}" aria-controls="more">${wide ? 'Show top 3' : `Show top ${list.length}`}</button>` : ''}
    ${split ? `<div class="folds">${fold(`Split over ${count} exercises <b class="to">${split.score}</b>`, both)}</div>` : ''}`
    : `<p class="lead">No single ${esc(md.label.toLowerCase())} exercise trains ${sel.length > 2 ? 'all of these' : 'both of these'}. ${count ? `These ${count} cover them together.` : ''}</p>${split ? `<div class="sec"><h2>Best combination</h2>${ask('score', 'What does the weighted score mean?')}<small>Weighted score <b>${split.score}</b></small></div>${why('score', SUM_INFO.replace(/<p>The colored bar.*$/, '<p>Per muscle, the exercise that trains it best counts.</p>'))}${both}` : ''}`}
    <a class="btn ghost wide" href="#/build/45/${[...new Set(sel.map(([m]) => groupOf(m)))].join('+')}${mod !== 'strength' ? `?mod=${mod}` : ''}">Build ${esc(md.label.toLowerCase())} workout</a>`;
}

export function muscle(id, wide, mod = 'strength') {
  const m = MUSCLES[id], md = MODALITIES[mod] || MODALITIES.strength, list = rankFor(id, mod), more = list.length > 3, sib = byGroup(m.group).filter((x) => x !== id);
  const topEx = list[0] ? EXERCISES[list[0]] : null;
  const chainNote = mod !== 'strength' && topEx?.roleNote ? `<p class="role-note"><b>${esc(md.label)} focus:</b>${esc(topEx.roleNote)}</p>` : '';
  return `<a class="crumb" href="#/">${icon('back')}All muscles</a>
    <div class="head"><h1 tabindex="-1">${esc(m.name)}</h1><a class="chip" href="#/pick/${id}" aria-label="Combine with other muscles">${icon('plus')}Combine</a></div><p class="latin" lang="la">${esc(m.latin)}</p><p class="lead">${esc(m.role)}</p>
    ${chainNote}
    <div class="sec"><h2>Top ${esc(md.label.toLowerCase())}</h2>${ask('score', 'What does the score mean?')}<small>${esc(md.scoreLabel)}</small></div>${why('score', md.scoreInfo)}
    <ol class="ranks" id="ranks">${list.slice(0, 3).map((x, i) => rank(x, id, i)).join('')}</ol>
    ${more ? `<ol class="ranks more" id="more" start="4"${wide ? '' : ' hidden'}>${list.slice(3).map((x, i) => rank(x, id, i + 3)).join('')}</ol><button type="button" class="btn ghost wide" data-act="more" aria-expanded="${wide}" aria-controls="more">${wide ? 'Show top 3' : `Show top ${list.length}`}</button>` : ''}
    <div class="folds">${fold('What matters', `<p>${esc(m.tip)}</p>`)}${m.src.length ? fold('Research', `<ul class="src">${m.src.map((s) => { const [a, t, u] = SOURCES[s]; return `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a><small>${esc(a)}</small></li>`; }).join('')}</ul>`) : ''}</div>
    ${sib.length ? `<section class="grp"><h2>More in ${esc(m.group)}</h2><div class="chips">${sib.map((x) => `<a class="chip" href="#/muscle/${x}" data-m="${x}">${esc(MUSCLES[x].name)}</a>`).join('')}</div></section>` : ''}`;
}

export const addLabel = (id) => (Workout.has(id) ? `${icon('ok')}In your workout` : `${icon('plus')}Add to workout`);
/** `trail`: the list the visitor came from, {href, name, list, sel}; sel only with several muscles. */
export function exercise(id, { href, name, list, sel }) {
  const e = EXERCISES[id], md = MODALITIES[e.mod || 'strength'], kpi = kpiOf(e);
  const i = list.indexOf(id), mine = (m) => (sel?.some(([x]) => x === m) ? 1 : 0), top = sel ? [...e.top].sort((a, b) => mine(b[0]) - mine(a[0])) : e.top, main = top.filter(([m, v]) => v >= 40 || mine(m)), rest = top.filter(([m, v]) => v < 40 && !mine(m)), row = ([m, v]) => `<li><button type="button" class="mus" data-mus="${m}" ${heat(v)}><span>${esc(MUSCLES[m].name)}</span><b data-live="${m}">${v}</b><i class="bar"><u></u></i></button></li>`;
  const at = i >= 0 ? `<span class="pager"><a ${i ? `href="#/exercise/${list[i - 1]}"` : 'aria-disabled="true"'} aria-label="Previous exercise">${icon('back')}</a><span>${i + 1} of ${list.length}</span><a ${i < list.length - 1 ? `href="#/exercise/${list[i + 1]}"` : 'aria-disabled="true"'} aria-label="Next exercise">${icon('next')}</a></span>` : '';
  const cut = Math.max(4, sel ? top.filter(([m]) => mine(m)).length : 0), [short, long] = [main.slice(0, cut), [...main.slice(cut), ...rest]], kin = similar(id), get = (m) => e.load[m];
  const kpiCards = `<div class="kpis" aria-label="${esc(md.label)} telemetry">
    <div class="kpi"><span class="kpi-lbl">${esc(md.kpiLabels[0])}</span><b class="kpi-val">${esc(kpi.v1)}</b><span class="kpi-sub">${esc(kpi.sub1)}</span>${kpi.p1 ? `<i class="kpi-bar"><u style="width:${kpi.p1}%"></u></i>` : ''}</div>
    <div class="kpi"><span class="kpi-lbl">${esc(md.kpiLabels[1])}</span><b class="kpi-val">${esc(kpi.v2)}</b><span class="kpi-sub">${esc(kpi.sub2)}</span>${kpi.p2 ? `<i class="kpi-bar"><u style="width:${kpi.p2}%"></u></i>` : ''}</div>
    <div class="kpi"><span class="kpi-lbl">${esc(md.kpiLabels[2])}</span><b class="kpi-val">${esc(kpi.v3)}</b><span class="kpi-sub">${esc(kpi.sub3)}</span></div>
  </div>`;
  const roleHtml = e.roleNote ? `<p class="role-note"><b>${esc(md.label)} role:</b>${esc(e.roleNote)}</p>` : '';
  return `<div class="nav"><a class="crumb" href="${href}">${icon('back')}${esc(name)}</a>${at}</div>
    <h1 tabindex="-1">${esc(e.name)}</h1><div class="sub"><p class="meta">${esc(e.gear)} · ${esc(md.label)}</p><button type="button" class="btn" data-act="add" aria-pressed="${Workout.has(id)}">${addLabel(id)}</button></div>
    ${kpiCards}${roleHtml}
    <div class="sec"><h2>${e.mod === 'iso' ? 'Hold tension per muscle' : e.mod === 'plyo' ? 'Kinetic chain activation' : e.mod === 'stab' ? 'Co-contraction per muscle' : 'Tension per muscle'}</h2>${ask('live', 'What do these bars show?')}</div>${why('live', `<p>The bars move with the exercise. The thin mark is the highest point of each muscle. Tap a muscle to inspect it up close.</p>${sel?.length > 1 ? '<p>“Together” is the weighted average of the muscles you chose.</p>' : ''}${md.scoreInfo}`)}
    ${sel?.length > 1 ? `<div class="sum" id="sum"><span>${muscles(sel)} together</span><b>${Math.round(weigh(sel, get))}</b>${parts(sel, get, ' live')}</div>` : ''}<ul class="muss" id="muss">${short.map(row).join('')}</ul>${long.length ? `<ul class="muss" id="muss2" hidden>${long.map(row).join('')}</ul><button type="button" class="link" data-act="muss" aria-expanded="false" aria-controls="muss2">Show all ${e.top.length} muscles</button>` : ''}
    <div class="sec"><h2>Posture</h2></div>
    <ol class="cues">${e.cues.map((c, n) => `<li><button type="button" data-cue="${n + 1}"><b>${n + 1}</b><span>${esc(c.text)}</span></button></li>`).join('')}</ol>
    <div class="folds">${fold('Common mistakes', `<ul class="bad">${e.mistakes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`)}${fold('Sets and rest', `<dl><div><dt>${e.mod === 'iso' ? 'Sets × hold' : e.mod === 'plyo' ? 'Sets × contacts' : 'Sets × reps'}</dt><dd>${esc(e.dose)}</dd></div><div><dt>Rest</dt><dd>${esc(e.rest)}</dd></div></dl>`)}${fold('Why it works', `<p>${esc(e.why)}</p>`)}${kin.length ? fold('Similar exercises', `<div class="chips">${kin.map((x) => `<a class="chip" href="#/exercise/${x}" data-ex="${x}">${esc(EXERCISES[x].name)}</a>`).join('')}</div>`) : ''}</div>`;
}

const fit = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]+/g, ' ');
/** Other names people search for. */
const AKA = {
  'pec-deck': 'butterfly chest fly machine', 'reverse-pec-deck': 'reverse butterfly rear delt machine', 'standing-barbell-ohp': 'military overhead press ohp', 'seated-db-ohp': 'overhead press ohp', 'standing-db-press': 'overhead press ohp', 'machine-shoulder-press': 'overhead press', 'smith-shoulder-press': 'overhead press',
  'db-lateral-raise': 'side raise', 'cable-lateral-raise': 'side raise', 'machine-lateral-raise': 'side raise', 'bent-over-reverse-fly': 'rear delt raise', 'wide-lat-pulldown': 'lat pull down', 'seated-cable-row': 'low row', 'inverted-row': 'australian pullup trx bodyweight row', 'bayesian-cable-curl': 'bayesian',
  'skull-crusher': 'french press lying triceps extension', 'incline-skull-crusher': 'french press', 'cable-triceps-pushdown': 'pressdown', 'rope-pushdown': 'pressdown', 'farmers-walk': 'farmer carry', 'back-extension-45': 'hyperextension', 'superman': 'superman', 'conventional-deadlift': 'conventional', 'trap-bar-deadlift': 'hex bar',
  'db-lunge': 'lunge static', 'bulgarian-split-squat': 'lunge rear foot elevated', 'smith-split-squat': 'lunge', 'bodyweight-squat': 'air squat', 'pistol-squat': 'single leg squat', 'leg-extension': 'quad extension', 'seated-leg-curl': 'hamstring curl', 'lying-leg-curl': 'hamstring curl', 'nordic-curl': 'nordic hamstring curl',
  'machine-hip-abduction': 'abductor outer thigh', 'machine-hip-adduction': 'adductor inner thigh', 'ab-wheel-rollout': 'ab roller', 'machine-crunch': 'abdominal machine', 'standing-tib-raise': 'tibialis raise', 'tib-bar-raise': 'tibialis raise', 'machine-preacher-curl': 'biceps curl machine', 'cable-woodchopper': 'wood chopper',
  'reverse-grip-bench': 'underhand supinated bench', 'neutral-db-press': 'hammer press', 'standing-cable-press': 'chest press', 'single-arm-cable-fly': 'one arm', 'pike-push-up': 'shoulder', 'seated-barbell-ohp': 'military overhead press ohp', 'kettlebell-press': 'overhead press ohp one arm', 'seated-lateral-raise': 'side raise', 'behind-back-lateral-raise': 'lateral raise side raise',
  'single-arm-pushdown': 'pressdown one arm', 'reverse-grip-pushdown': 'pressdown underhand', 'cross-cable-extension': 'pushdown pressdown cross body', 'cable-triceps-kickback': 'triceps kickback', 'db-skull-crusher': 'french press lying triceps extension', 'ez-overhead-extension': 'french press triceps', 'single-arm-overhead-extension': 'french press triceps one arm', 'bodyweight-skull-crusher': 'triceps extension',
  'mag-pulldown': 'mag grip lat pull down', 'kneeling-single-arm-pulldown': 'lat pull down one arm', 'neutral-lat-pulldown': 'lat pull down', 'reverse-grip-pulldown': 'lat pull down underhand', 'single-arm-cable-pulldown': 'lat pull down one arm', 'seal-row': 'lying bench row', 'suspension-row': 'trx', 'trap-bar-shrug': 'hex bar', 'high-cable-curl': 'double biceps overhead', 'incline-reverse-fly': 'rear delt raise',
  'heel-elevated-squat': 'cyclist squat', thruster: 'squat to press', 'deficit-split-squat': 'lunge ffe', 'lateral-lunge': 'side lunge', 'cossack-squat': 'side squat', 'b-stance-rdl': 'kickstand staggered', 'b-stance-hip-thrust': 'kickstand staggered', 'high-foot-leg-press': 'glutes', 'glute-ham-raise': 'ghr ghd', 'glute-back-extension': 'hyperextension', 'reverse-hyper': 'reverse hyper',
  'banded-side-walk': 'monster lateral band walk', 'sled-push': 'prowler', 'standing-cable-leg-curl': 'hamstring curl', 'single-leg-seated-curl': 'hamstring curl', 'kettlebell-shin-raise': 'tibialis raise', 'seated-shin-raise': 'tibialis raise', 'landmine-rotation': 'landmine twist rainbow', 'cable-rotation': 'twist', 'heel-taps': 'heel touches', 'side-bend-45': 'oblique hyperextension', 'side-plank-dips': 'hip dips',
};
const words = (e) => fit(`${e.name} ${e.gear} ${e.cat} ${e.top.slice(0, 3).map(([m]) => `${MUSCLES[m].name} ${MUSCLES[m].group}`).join(' ')} ${AKA[e.id] || ''} ${/pull-up|chin-up/.test(e.id) ? 'pullup chinup' : ''} ${/push-up/.test(e.id) ? 'pushup press-up' : ''} ${/sit-up/.test(e.id) ? 'situp' : ''} ${/rdl/.test(e.id) ? 'rdl' : ''}`);
/** Every word typed has to match the start of a word in name, equipment, muscle or other names. */
export function find(q, gear, mod = 'strength') {
  const w = fit(q).split(' ').filter(Boolean);
  return Object.values(EXERCISES).filter((e) => (!mod || e.mod === mod) && (!gear || gear === 'All' || gearOf(e) === gear) && w.every((x) => ` ${words(e)}`.includes(` ${x}`)));
}
export function library(q = '', gear = 'All', mod = 'strength') {
  const md = MODALITIES[mod] || MODALITIES.strength;
  return `<h1 tabindex="-1">${esc(md.label)} exercises</h1><label class="find">${icon('find')}<input type="search" id="q" placeholder="Name, muscle or equipment" value="${esc(q)}" autocomplete="off" enterkeyhint="search" aria-label="Search exercises" /></label>
    <div class="chips scrollx" role="group" aria-label="Equipment">${Object.keys(GEAR).map((g) => `<button type="button" class="chip" data-gear="${g}" aria-pressed="${g === gear}">${g}</button>`).join('')}</div><div id="hits">${hits(q, gear, mod)}</div>`;
}
export function hits(q, gear, mod = 'strength') {
  const list = find(q, gear, mod), md = MODALITIES[mod] || MODALITIES.strength;
  if (!list.length) return `<p class="none">No ${esc(md.label.toLowerCase())} exercises found for “${esc(q)}”. Try another muscle or switch modality above.</p>`;
  const by = new Map(GROUPS.map((g) => [g, []])); for (const e of list) by.get(MUSCLES[e.top[0][0]].group).push(e);
  return `<p class="n">${list.length} ${esc(md.label.toLowerCase())} exercise${list.length > 1 ? 's' : ''}</p>` + [...by].filter(([, l]) => l.length).map(([g, l]) => `<section class="grp"><h2>${esc(g)}</h2><ul class="lib">${l.sort((a, b) => b.top[0][1] - a.top[0][1]).map((e) => `<li><a href="#/exercise/${e.id}" data-ex="${e.id}"><b>${esc(e.name)}</b><small>${esc(MUSCLES[e.top[0][0]].name)} · ${esc(e.gear)}</small></a></li>`).join('')}</ul></section>`).join('');
}

/** “8–12 reps”, “12–20 reps / side”, “20–60 s”. */
export const reps = (id) => { const [n, side] = facts(id).reps.split(' / '); return `${n}${/\d$/.test(n) ? ' reps' : ''}${side ? ` / ${side}` : ''}`; };
/** Session-level Total Muscle Load KPI strip (used in both generated plans and Your Workout). */
export const loadCards = (s, targeted = false) => `<div class="kpis" aria-label="Total workout load">
  <div class="kpi"><span class="kpi-lbl">${targeted ? 'Target load' : 'Muscle load'}</span><b class="kpi-val">${s.targetPct}%</b><span class="kpi-sub">${targeted ? 'Chosen muscles' : 'Primary average'}</span><i class="kpi-bar"><u style="width:${s.targetPct}%"></u></i></div>
  <div class="kpi"><span class="kpi-lbl">Total load</span><b class="kpi-val">${s.au.toLocaleString('en-US')}</b><span class="kpi-sub">${esc(s.tier)}</span><i class="kpi-bar"><u style="width:${s.auPct}%"></u></i></div>
  <div class="kpi"><span class="kpi-lbl">Muscles hit</span><b class="kpi-val">${s.hit}</b><span class="kpi-sub">${s.primary} primary · ${s.assist} assist</span></div>
</div>`;
export const volume = (v, loadMap = null) => `<ul class="vol">${Object.entries(v).sort((a, b) => b[1] - a[1]).map(([m, n]) => {
  const pct = loadMap?.[m] ?? Math.min(100, Math.round(n * 10));
  const setsTxt = n % 1 ? n.toFixed(1) : n;
  return `<li ${heat(pct)}><span>${esc(MUSCLES[m].name)}</span><b>${setsTxt} sets · ${pct}%</b><i class="bar"><u></u></i></li>`;
}).join('')}</ul><p class="fine">Shows effective hard sets and total muscle load (%) for this session. Assisting muscles count as half a set.</p>`;
export function workout() {
  const p = Workout.items; const tpl = `<div class="chips">${Object.keys(TEMPLATES).map((k) => `<button type="button" class="chip" data-tpl="${k}">${TEMPLATES[k][0]}</button>`).join('')}</div>`;
  if (!p.length) return `<h1 tabindex="-1">Your workout</h1><p class="lead">Choose your time and muscles, and get a complete workout.</p><a class="btn wide" href="#/build">Build a workout</a><section class="grp"><h2>Or start from a plan</h2>${tpl}</section>`;
  const n = p.reduce((s, x) => s + x.sets, 0), stats = Workout.stats(), parted = p.some((x) => x.part), row = ({ id, sets, rest }) => { const e = EXERCISES[id]; return `<li data-id="${id}"><a href="#/exercise/${id}" data-ex="${id}"><b>${esc(e.name)}</b><small>${esc(reps(id))} · rest ${rest ? pause(rest) : esc(e.rest)}</small></a><span class="step"><button type="button" data-sets="-1" aria-label="One set less of ${esc(e.name)}"${sets < 2 ? ' disabled' : ''}>${icon('min')}</button><b>${sets}<small>set${sets > 1 ? 's' : ''}</small></b><button type="button" data-sets="1" aria-label="One set more of ${esc(e.name)}"${sets > 11 ? ' disabled' : ''}>${icon('plus')}</button></span><button type="button" class="rm" data-act="rm" aria-label="Remove ${esc(e.name)}">${icon('x')}</button></li>`; };
  const blocks = []; for (const x of p) { if (!blocks.length || (x.part || '') !== blocks.at(-1).part) blocks.push({ part: x.part || '', list: [] }); blocks.at(-1).list.push(x); }
  return `<div class="head"><h1 tabindex="-1">Your workout</h1><a class="chip" href="#/build">${icon('plus')}Build new</a></div><p class="lead">${p.length} exercise${p.length > 1 ? 's' : ''}, ${n} sets, about ${Workout.minutes()} min.</p>
    ${loadCards(stats, false)}
    ${blocks.map(({ part, list }) => `<section class="part">${parted ? `<h2>${esc(part || 'Added')}</h2>` : ''}<ul class="plan">${list.map(row).join('')}</ul></section>`).join('')}
    <div class="row"><button type="button" class="btn" data-act="copy">Copy as text</button><button type="button" class="btn ghost" data-act="clear">Clear</button></div>
    <div class="folds">${fold('Total load per muscle', volume(stats.volume, stats.muscleLoad))}${fold('Start from a plan', `<p>This replaces the list above.</p>${tpl}`)}</div>`;
}

export const HELP = `<form method="dialog"><h2 id="help-h" tabindex="-1" autofocus>How to read this</h2><button class="x" aria-label="Close">${icon('x')}</button></form>
  <ul class="key">
    <li><i class="k m-str"></i><p><b>Strength (Crimson Red)</b>Mechanical tension, hypertrophy &amp; full 3D load path.</p></li>
    <li><i class="k m-plyo"></i><p><b>Plyometrics (Electric Cyan)</b>Explosive RFD, elastic tendon recoil, zoomed-out kinetic chain &amp; GRF vectors.</p></li>
    <li><i class="k m-stab"></i><p><b>Stabilization (Bio Emerald)</b>Joint control, co-contraction of synergists &amp; anti-rotation stability.</p></li>
    <li><i class="k m-iso"></i><p><b>Isometrics (Amber Orange)</b>Static time-under-tension, zoomed-in muscle &amp; tendon insertion focus.</p></li>
    <li><i class="k k-load"></i><p><b>White arrow</b>Where the external load pulls.</p></li>
    <li><i class="k k-lever"></i><p><b>Grey line</b>Lever arm from the joint to the line of pull.</p></li>
    <li><i class="k k-pull"></i><p><b>Colored line</b>Line of muscular &amp; tendon pull in the active modality color.</p></li>
    <li><i class="k k-close"></i><p><b>Close-up</b>Inspects one muscle and its tendon while it stretches, shortens, or holds tension.</p></li>
  </ul>
  <p>The tension curve is calculated from the movement: score × lever arm. Your own build and technique shift it a little.</p>
  <details class="fold"><summary>Limits of the research${icon('down')}</summary><div><p>EMG shows how active a muscle is, not how much it will grow. That is why trials that measured growth weigh more here.</p><ul class="src">${['vigotsky', 'wolf'].filter((s) => SOURCES[s]).map((s) => { const [a, t, u] = SOURCES[s]; return `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a><small>${esc(a)}</small></li>`; }).join('')}</ul></div></details>
  <details class="fold"><summary>Credits${icon('down')}</summary><div><p>Anatomy: <a href="https://github.com/Charleeh/ecorche" target="_blank" rel="noopener">Écorché</a>, CC BY-SA 4.0. Based on BodyParts3D, © The Database Center for Life Science, CC BY 4.0, and Z-Anatomy by Gauthier Kervyn, CC BY-SA 4.0. Adapted for this site.</p><p>General information, not medical advice.</p></div></details>`;
