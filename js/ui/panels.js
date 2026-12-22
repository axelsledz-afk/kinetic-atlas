/** Everything in the side panel, as plain HTML strings. */
import { EXERCISES, RANK, TEMPLATES, similar } from '../data/exercises.js';
import { MUSCLES, MUSCLE_IDS, GROUPS } from '../data/muscles.js';
import { SOURCES } from '../data/sources.js';
import { Workout } from '../workout.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const icon = (n) => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const fold = (title, body, open = false) => `<details class="fold"${open ? ' open' : ''}><summary>${title}${icon('down')}</summary><div>${body}</div></details>`;
const ask = (id, label) => `<button type="button" class="q" data-ask="${id}" aria-expanded="false" aria-controls="why-${id}" aria-label="${label}">?</button>`;
const why = (id, html) => `<div class="why" id="why-${id}" hidden>${html}</div>`;
const heat = (v) => `style="--v:${v}"`;
const byGroup = (g) => MUSCLE_IDS.filter((m) => MUSCLES[m].group === g);

const SCORE_INFO = `<p>How well an exercise loads this muscle, from 0 to 100. It is our judgement, not a measurement: studies on muscle growth count most, then muscle activity (EMG), then mechanics.</p><p>Scores a few points apart are practically equal. Pick the one that feels best.</p>`;

/** One row of a ranking. */
const rank = (id, m, i) => { const e = EXERCISES[id], v = e.load[m]; return `<li><a class="rank" href="#/exercise/${id}" data-ex="${id}" ${heat(v)}><span class="pos">${i + 1}</span><span class="nm"><b>${esc(e.name)}</b><small>${esc(e.gear)}</small></span><span class="sc">${v}</span><i class="bar"><u></u></i></a></li>`; };

export function start() {
  return `<h1 tabindex="-1">Pick a muscle</h1><p class="lead">Tap it on the body, or choose it here.</p>
    ${GROUPS.map((g) => `<section class="grp"><h2>${esc(g)}</h2><div class="chips">${byGroup(g).map((m) => `<a class="chip" href="#/muscle/${m}" data-m="${m}">${esc(MUSCLES[m].name)}</a>`).join('')}</div></section>`).join('')}`;
}

export function muscle(id, wide) {
  const m = MUSCLES[id], list = RANK[id], more = list.length > 3, sib = byGroup(m.group).filter((x) => x !== id);
  return `<a class="crumb" href="#/">${icon('back')}All muscles</a>
    <h1 tabindex="-1">${esc(m.name)}</h1><p class="latin" lang="la">${esc(m.latin)}</p><p class="lead">${esc(m.role)}</p>
    <div class="sec"><h2>Best exercises</h2>${ask('score', 'What does the score mean?')}</div>${why('score', SCORE_INFO)}
    <ol class="ranks" id="ranks">${list.slice(0, 3).map((x, i) => rank(x, id, i)).join('')}</ol>
    ${more ? `<ol class="ranks more" id="more" start="4"${wide ? '' : ' hidden'}>${list.slice(3).map((x, i) => rank(x, id, i + 3)).join('')}</ol><button type="button" class="btn ghost wide" data-act="more" aria-expanded="${wide}" aria-controls="more">${wide ? 'Show top 3' : `Show top ${list.length}`}</button>` : ''}
    <div class="folds">${fold('What matters', `<p>${esc(m.tip)}</p>`)}${m.src.length ? fold('Research', `<ul class="src">${m.src.map((s) => { const [a, t, u] = SOURCES[s]; return `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a><small>${esc(a)}</small></li>`; }).join('')}</ul>`) : ''}</div>
    ${sib.length ? `<section class="grp"><h2>More in ${esc(m.group)}</h2><div class="chips">${sib.map((x) => `<a class="chip" href="#/muscle/${x}" data-m="${x}">${esc(MUSCLES[x].name)}</a>`).join('')}</div></section>` : ''}`;
}

export const addLabel = (id) => (Workout.has(id) ? `${icon('ok')}In your workout` : `${icon('plus')}Add to workout`);
export function exercise(id, from) {
  const e = EXERCISES[id], list = RANK[from] || [], i = list.indexOf(id), main = e.top.filter(([, v]) => v >= 40), rest = e.top.filter(([, v]) => v < 40), row = ([m, v]) => `<li><button type="button" class="mus" data-mus="${m}" ${heat(v)}><span>${esc(MUSCLES[m].name)}</span><b data-live="${m}">${v}</b><i class="bar"><u></u></i></button></li>`;
  const at = i >= 0 ? `<span class="pager"><a ${i ? `href="#/exercise/${list[i - 1]}"` : 'aria-disabled="true"'} aria-label="Previous exercise">${icon('back')}</a><span>${i + 1} of ${list.length}</span><a ${i < list.length - 1 ? `href="#/exercise/${list[i + 1]}"` : 'aria-disabled="true"'} aria-label="Next exercise">${icon('next')}</a></span>` : '';
  const [short, long] = [main.slice(0, 4), [...main.slice(4), ...rest]], kin = similar(id);
  return `<div class="nav"><a class="crumb" href="#/muscle/${from}">${icon('back')}${esc(MUSCLES[from].name)}</a>${at}</div>
    <h1 tabindex="-1">${esc(e.name)}</h1><div class="sub"><p class="meta">${esc(e.gear)}</p><button type="button" class="btn" data-act="add" aria-pressed="${Workout.has(id)}">${addLabel(id)}</button></div>
    <div class="sec"><h2>Tension per muscle</h2>${ask('live', 'What do these bars show?')}</div>${why('live', `<p>The bars move with the exercise. The thin mark is the highest point of each muscle. Tap a muscle to see it up close.</p>${SCORE_INFO}`)}
    <ul class="muss" id="muss">${short.map(row).join('')}</ul>${long.length ? `<ul class="muss" id="muss2" hidden>${long.map(row).join('')}</ul><button type="button" class="link" data-act="muss" aria-expanded="false" aria-controls="muss2">Show all ${e.top.length} muscles</button>` : ''}
    <div class="sec"><h2>Posture</h2></div>
    <ol class="cues">${e.cues.map((c, n) => `<li><button type="button" data-cue="${n + 1}"><b>${n + 1}</b><span>${esc(c.text)}</span></button></li>`).join('')}</ol>
    <div class="folds">${fold('Common mistakes', `<ul class="bad">${e.mistakes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`)}${fold('Sets and rest', `<dl><div><dt>Sets × reps</dt><dd>${esc(e.dose)}</dd></div><div><dt>Rest</dt><dd>${esc(e.rest)}</dd></div></dl>`)}${fold('Why it works', `<p>${esc(e.why)}</p>`)}${kin.length ? fold('Similar exercises', `<div class="chips">${kin.map((x) => `<a class="chip" href="#/exercise/${x}" data-ex="${x}">${esc(EXERCISES[x].name)}</a>`).join('')}</div>`) : ''}</div>`;
}

export const GEAR = { All: null, Machines: /machine|sissy|roman/i, Cables: /cable/i, Barbell: /^barbell|ez-bar|landmine|t-bar|trap bar/i, Dumbbells: /dumbbell|kettlebell|plate|tib bar/i, Bodyweight: /./ };
export const gearOf = (e) => Object.keys(GEAR).find((k) => GEAR[k]?.test(e.gear));
const fit = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]+/g, ' ');
/** Other names people search for. */
const AKA = {
  'pec-deck': 'butterfly chest fly machine', 'reverse-pec-deck': 'reverse butterfly rear delt machine', 'standing-barbell-ohp': 'military overhead press ohp', 'seated-db-ohp': 'overhead press ohp', 'standing-db-press': 'overhead press ohp', 'machine-shoulder-press': 'overhead press', 'smith-shoulder-press': 'overhead press',
  'db-lateral-raise': 'side raise', 'cable-lateral-raise': 'side raise', 'machine-lateral-raise': 'side raise', 'bent-over-reverse-fly': 'rear delt raise', 'wide-lat-pulldown': 'lat pull down', 'seated-cable-row': 'low row', 'inverted-row': 'australian pullup trx bodyweight row', 'bayesian-cable-curl': 'bayesian',
  'skull-crusher': 'french press lying triceps extension', 'incline-skull-crusher': 'french press', 'cable-triceps-pushdown': 'pressdown', 'rope-pushdown': 'pressdown', 'farmers-walk': 'farmer carry', 'back-extension-45': 'hyperextension', 'superman': 'superman', 'conventional-deadlift': 'conventional', 'trap-bar-deadlift': 'hex bar',
  'db-lunge': 'lunge static', 'reverse-lunge': 'walking lunge', 'bulgarian-split-squat': 'lunge rear foot elevated', 'smith-split-squat': 'lunge', 'bodyweight-squat': 'air squat', 'pistol-squat': 'single leg squat', 'leg-extension': 'quad extension', 'seated-leg-curl': 'hamstring curl', 'lying-leg-curl': 'hamstring curl', 'nordic-curl': 'nordic hamstring curl',
  'machine-hip-abduction': 'abductor outer thigh', 'machine-hip-adduction': 'adductor inner thigh', 'hanging-leg-raise': 'toes to bar', 'ab-wheel-rollout': 'ab roller', 'machine-crunch': 'abdominal machine', 'standing-tib-raise': 'tibialis raise', 'tib-bar-raise': 'tibialis raise', 'machine-preacher-curl': 'biceps curl machine', 'cable-woodchopper': 'wood chopper',
};
const words = (e) => fit(`${e.name} ${e.gear} ${e.cat} ${e.top.slice(0, 3).map(([m]) => `${MUSCLES[m].name} ${MUSCLES[m].group}`).join(' ')} ${AKA[e.id] || ''} ${/pull-up|chin-up/.test(e.id) ? 'pullup chinup' : ''} ${/push-up/.test(e.id) ? 'pushup press-up' : ''} ${/sit-up/.test(e.id) ? 'situp' : ''} ${/rdl/.test(e.id) ? 'rdl' : ''}`);
/** Every word typed has to match the start of a word in name, equipment, muscle or other names. */
export function find(q, gear) {
  const w = fit(q).split(' ').filter(Boolean);
  return Object.values(EXERCISES).filter((e) => (!gear || gear === 'All' || gearOf(e) === gear) && w.every((x) => ` ${words(e)}`.includes(` ${x}`)));
}
export function library(q = '', gear = 'All') {
  return `<h1 tabindex="-1">All exercises</h1><label class="find">${icon('find')}<input type="search" id="q" placeholder="Name, muscle or equipment" value="${esc(q)}" autocomplete="off" enterkeyhint="search" aria-label="Search exercises" /></label>
    <div class="chips scrollx" role="group" aria-label="Equipment">${Object.keys(GEAR).map((g) => `<button type="button" class="chip" data-gear="${g}" aria-pressed="${g === gear}">${g}</button>`).join('')}</div><div id="hits">${hits(q, gear)}</div>`;
}
export function hits(q, gear) {
  const list = find(q, gear); if (!list.length) return `<p class="none">Nothing found for “${esc(q)}”. Try a muscle, such as “chest”, or equipment, such as “cable”.</p>`;
  const by = new Map(GROUPS.map((g) => [g, []])); for (const e of list) by.get(MUSCLES[e.top[0][0]].group).push(e);
  return `<p class="n">${list.length} exercise${list.length > 1 ? 's' : ''}</p>` + [...by].filter(([, l]) => l.length).map(([g, l]) => `<section class="grp"><h2>${esc(g)}</h2><ul class="lib">${l.sort((a, b) => b.top[0][1] - a.top[0][1]).map((e) => `<li><a href="#/exercise/${e.id}" data-ex="${e.id}"><b>${esc(e.name)}</b><small>${esc(MUSCLES[e.top[0][0]].name)} · ${esc(e.gear)}</small></a></li>`).join('')}</ul></section>`).join('');
}

/** “8–12 reps”, “12–20 reps / side”, “20–60 s”. */
export const reps = (e) => { const [n, side] = e.dose.split('×').pop().trim().split(' / '); return `${n}${/\d$/.test(n) ? ' reps' : ''}${side ? ` / ${side}` : ''}`; };
export function workout() {
  const p = Workout.items; const tpl = `<div class="chips">${Object.keys(TEMPLATES).map((k) => `<button type="button" class="chip" data-tpl="${k}">${TEMPLATES[k][0]}</button>`).join('')}</div>`;
  if (!p.length) return `<h1 tabindex="-1">Your workout</h1><p class="lead">Add exercises as you browse, or start from a plan.</p>${tpl}`;
  const vol = Object.entries(Workout.volume()).sort((a, b) => b[1] - a[1]), n = p.reduce((s, x) => s + x.sets, 0), fmt = (x) => (x % 1 ? x.toFixed(1) : x);
  return `<h1 tabindex="-1">Your workout</h1><p class="lead">${p.length} exercise${p.length > 1 ? 's' : ''}, ${n} sets. The body shows what you train.</p>
    <ul class="plan">${p.map(({ id, sets }, i) => { const e = EXERCISES[id]; return `<li data-id="${id}"><a href="#/exercise/${id}" data-ex="${id}"><b>${esc(e.name)}</b><small>${esc(reps(e))} · rest ${esc(e.rest)}</small></a><span class="step"><button type="button" data-sets="-1" aria-label="One set less of ${esc(e.name)}"${sets < 2 ? ' disabled' : ''}>${icon('min')}</button><b>${sets}<small>set${sets > 1 ? 's' : ''}</small></b><button type="button" data-sets="1" aria-label="One set more of ${esc(e.name)}"${sets > 11 ? ' disabled' : ''}>${icon('plus')}</button></span><button type="button" class="rm" data-act="rm" aria-label="Remove ${esc(e.name)}">${icon('x')}</button></li>`; }).join('')}</ul>
    <div class="row"><button type="button" class="btn" data-act="copy">Copy as text</button><button type="button" class="btn ghost" data-act="clear">Clear</button></div>
    <div class="folds">${fold('Sets per muscle', `<ul class="vol">${vol.map(([m, v]) => `<li ${heat(Math.min(100, v * 10))}><span>${esc(MUSCLES[m].name)}</span><b>${fmt(v)}</b><i class="bar"><u></u></i></li>`).join('')}</ul><p class="fine">An exercise that only helps a muscle counts as half a set. Around 10 sets per muscle per week is a good aim.</p>`)}${fold('Start from a plan', `<p>This replaces the list above.</p>${tpl}`)}</div>`;
}

export const HELP = `<form method="dialog"><h2 id="help-h" tabindex="-1" autofocus>How to read this</h2><button class="x" aria-label="Close">${icon('x')}</button></form>
  <ul class="key"><li><i class="k red"></i><p><b>Red glow</b>The brighter a muscle, the more tension it carries at that moment.</p></li><li><i class="k num">95</i><p><b>Score</b>How well an exercise loads a muscle, from 0 to 100. Growth studies count most, then EMG, then mechanics. It is a judgement, not a measurement.</p></li>
  <li><i class="k k-load"></i><p><b>White arrow</b>Where the weight pulls.</p></li><li><i class="k k-lever"></i><p><b>Grey line</b>The lever arm: the distance from the joint to that pull. Longer means heavier for the muscle.</p></li><li><i class="k k-pull"></i><p><b>Red line</b>The direction in which the muscle pulls.</p></li><li><i class="k k-close"></i><p><b>Close-up</b>Shows one muscle while it stretches, shortens and tightens. A length of 100% is the muscle at rest. The equipment turns to glass.</p></li></ul>
  <p>The tension curve is calculated from the movement: score × lever arm. Your own build and technique shift it a little.</p>
  <details class="fold"><summary>Limits of the research${icon('down')}</summary><div><p>EMG shows how active a muscle is, not how much it will grow. That is why trials that measured growth weigh more here.</p><ul class="src">${['vigotsky', 'wolf'].filter((s) => SOURCES[s]).map((s) => { const [a, t, u] = SOURCES[s]; return `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a><small>${esc(a)}</small></li>`; }).join('')}</ul></div></details>
  <details class="fold"><summary>Credits${icon('down')}</summary><div><p>Anatomy: <a href="https://github.com/Charleeh/ecorche" target="_blank" rel="noopener">Écorché</a>, CC BY-SA 4.0. Based on BodyParts3D, © The Database Center for Life Science, CC BY 4.0, and Z-Anatomy by Gauthier Kervyn, CC BY-SA 4.0. Adapted for this site.</p><p>General information, not medical advice.</p></div></details>`;
