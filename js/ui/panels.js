/** Everything in the side panel, as plain HTML strings. */
import { EXERCISES, rankFor, TEMPLATES, similar } from '../data/exercises.js';
import { progressionOf } from '../data/progressions.js';
import { MODALITIES, MODALITY_IDS, metaItems, modsTitle, muscleRoles, normMods } from '../data/modalities.js';
import { MUSCLES, MUSCLE_IDS, GROUPS } from '../data/muscles.js';
import { SOURCES } from '../data/sources.js';
import { Workout, pause } from '../workout.js';
import { EXAMPLES, comboOf, keyOf, weigh } from '../combo.js';
import { GEAR, gearOf } from '../data/gear.js';
import { facts, groupOf } from '../plan.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const icon = (n) => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
export const fold = (title, body, open = false) => `<details class="fold"${open ? ' open' : ''}><summary>${title}${icon('down')}</summary><div>${body}</div></details>`;
export const modDot = (mod) => {
  const md = MODALITIES[mod] || MODALITIES.strength;
  return `<span class="mod-dot-lbl" data-tm="${md.id}"><i class="mdot"></i>${esc(md.short)}</span>`;
};
const ask = (id, label) => `<button type="button" class="q" data-ask="${id}" aria-expanded="false" aria-controls="why-${id}" aria-label="${label}">?</button>`;
const why = (id, html) => `<div class="why" id="why-${id}" hidden>${html}</div>`;
const heat = (v) => `style="--v:${v}"`;
const byGroup = (g) => MUSCLE_IDS.filter((m) => MUSCLES[m].group === g);

const SCORE_INFO_STR = `<p>How well an exercise loads this muscle, from 0 to 100. It is our judgement, not a measurement: studies on muscle growth count most, then muscle activity (EMG), then mechanics.</p><p>Scores a few points apart are practically equal. Pick the one that feels best.</p>`;

const sumInfo = (mods) => {
  const list = normMods(mods), multi = list.length > 1;
  return `<p>The average of the scores for the muscles you chose${multi ? `, balanced across ${esc(modsTitle(list))}` : ''}. A muscle set to ×2 or ×3 counts double or triple.</p><p>The colored bar has one segment per muscle, in the order above. Only exercises that train every chosen muscle are listed.</p>`;
};

/** The weighted score as one line: a part per muscle, as wide as its weight and filled to its own score. */
const parts = (sel, get, cls = '') => `<i class="parts${cls}">${sel.map(([m, w]) => `<u data-m="${m}" style="flex:${w};--v:${get(m) || 0}"></u>`).join('')}</i>`;
const spell = (sel, get) => sel.map(([m]) => `${esc(MUSCLES[m].short)} <b>${get(m) || 0}</b>`).join('<span> · </span>');
const muscles = (sel) => (sel.length > 1 ? `${sel.length} muscles` : MUSCLES[sel[0][0]].name);

/** One row of a muscle ranking. */
const rank = (id, m, i, showMod = false) => {
  const e = EXERCISES[id], v = e.load[m];
  return `<li><a class="rank" href="#/exercise/${id}" data-ex="${id}" data-tm="${e.mod || 'strength'}" ${heat(v)}><span class="pos">${i + 1}</span><span class="nm"><b>${esc(e.name)}</b><small>${esc(e.gear)}${showMod ? ` · ${modDot(e.mod)}` : ''}</small></span><span class="sc">${v}</span><i class="bar"><u></u></i></a></li>`;
};

/** One muscle, or several at once. */
const how = (many) => `<div class="seg" role="group" aria-label="How many muscles"><a href="#/"${many ? '' : ' aria-current="true"'}>One</a><a href="#/pick"${many ? ' aria-current="true"' : ''}>Several</a></div>`;

export function start(mods = ['strength']) {
  const list = normMods(mods), multi = list.length > 1, md = MODALITIES[list[0]];
  const lead = multi ? `${esc(modsTitle(list))}. Tap a muscle on the body, or choose below.` : `${esc(md.tagline)}. Tap a muscle on the body, or choose below.`;
  return `<div class="head"><h1 tabindex="-1">Pick a muscle</h1>${how(false)}</div><p class="lead">${lead}</p>
    ${GROUPS.map((g) => `<section class="grp"><h2>${esc(g)}</h2><div class="chips">${byGroup(g).map((m) => `<a class="chip" href="#/muscle/${m}" data-m="${m}">${esc(MUSCLES[m].name)}</a>`).join('')}</div></section>`).join('')}`;
}

/** Choosing several muscles. */
export function pick(sel, mods = ['strength']) {
  const on = new Set(sel.map(([m]) => m)), list = normMods(mods);
  return `<div class="head"><h1 tabindex="-1">Pick muscles</h1>${how(true)}</div><p class="lead">Tap all the muscles you want to combine for <b>${esc(modsTitle(list))}</b>.</p>
    ${GROUPS.map((g) => `<section class="grp"><h2>${esc(g)}${byGroup(g).length > 1 ? `<button type="button" class="all" data-all="${esc(g)}" aria-label="Choose all: ${esc(g)}">All</button>` : ''}</h2><div class="chips">${byGroup(g).map((m) => `<button type="button" class="chip" data-m="${m}" data-pick="${m}" aria-pressed="${on.has(m)}">${esc(MUSCLES[m].name)}</button>`).join('')}</div></section>`).join('')}`;
}

/** The bar under the list while choosing. */
export function dock(sel) {
  if (!sel.length) return `<span class="try">Try</span><div class="chips scrollx">${Object.entries(EXAMPLES).map(([n, k]) => `<button type="button" class="chip" data-example="${k}">${esc(n)}</button>`).join('')}</div>`;
  return `<p><b>${sel.length} muscle${sel.length > 1 ? 's' : ''}</b><small>${sel.map(([m]) => esc(MUSCLES[m].short)).join(', ')}</small></p><button type="button" class="rm" data-act="none" aria-label="Clear the choice">${icon('x')}</button><a class="btn" href="#/combo/${keyOf(sel)}">Best exercises</a>`;
}

/** The best exercises for several muscles together, across 1–4 selected modalities. */
export function combo(sel, wide, mods = ['strength']) {
  const active = normMods(mods), multi = active.length > 1, md = MODALITIES[active[0]];
  const { list, split, key } = comboOf(sel, active), more = list.length > 3, get = (id) => (m) => EXERCISES[id].load[m];
  const row = ({ id, score }, i, full) => {
    const e = EXERCISES[id];
    return `<li><a class="rank" href="#/exercise/${id}" data-ex="${id}" data-tm="${e.mod || 'strength'}"><span class="pos">${i + 1}</span><span class="nm"><b>${esc(e.name)}</b><small>${esc(e.gear)}${multi ? ` · ${modDot(e.mod)}` : ''}</small></span><span class="sc">${score}</span>${parts(sel, get(id))}<small class="by${full ? '' : ' sr'}">${spell(sel, get(id))}</small></a></li>`;
  };
  const both = split ? `<ol class="ranks more pair">${split.ids.map((id) => {
    const e = EXERCISES[id];
    return `<li><a class="rank" href="#/exercise/${id}" data-ex="${id}" data-tm="${e.mod || 'strength'}"><span class="nm"><b>${esc(e.name)}</b><small>${esc(e.gear)}${multi ? ` · ${modDot(e.mod)}` : ''}</small></span>${parts(sel, get(id))}<small class="by">${spell(sel.filter(([m]) => e.load[m] >= 25), get(id))}</small></a></li>`;
  }).join('')}</ol><button type="button" class="btn ghost wide" data-act="addall" data-ids="${split.ids.join(' ')}">${icon('plus')}Add ${split.ids.length > 2 ? `all ${split.ids.length}` : 'both'} to workout</button>` : '';
  const count = split ? ['two', 'three', 'four'][split.ids.length - 2] : '';
  const modQuery = active.length === 1 && active[0] === 'strength' ? '' : `?mod=${active.join('+')}`;
  const title = multi ? 'Best exercises' : active[0] === 'strength' ? 'Best exercises' : `Best ${md.label.toLowerCase()}`;
  return `<a class="crumb" href="#/pick/${key}">${icon('back')}Change muscles</a>
    <h1 tabindex="-1">${sel.length > 1 ? `${sel.length} muscles together` : esc(MUSCLES[sel[0][0]].name)}</h1>
    <div class="chips picks" role="group" aria-label="Priority per muscle">${sel.map(([m, w]) => `<button type="button" class="chip" data-weight="${m}" data-m="${m}" aria-label="${esc(MUSCLES[m].name)}, counts ${['once', 'double', 'triple'][w - 1]}. Change priority">${esc(MUSCLES[m].short)}<b>×${w}</b></button>`).join('')}<a class="chip add" href="#/pick/${key}" aria-label="Add or remove muscles">${icon('plus')}</a></div>
    <p class="fine">Tap a muscle to make it count more.</p>
    ${list.length ? `<div class="sec"><h2>${esc(title)}</h2>${ask('score', 'What does the weighted score mean?')}<small>Weighted score</small></div>${why('score', sumInfo(active))}
    <ol class="ranks" id="ranks">${list.slice(0, 3).map((x, i) => row(x, i, true)).join('')}</ol>
    ${more ? `<ol class="ranks more" id="more" start="4"${wide ? '' : ' hidden'}>${list.slice(3).map((x, i) => row(x, i + 3, false)).join('')}</ol><button type="button" class="btn ghost wide" data-act="more" aria-expanded="${wide}" aria-controls="more">${wide ? 'Show top 3' : `Show top ${list.length}`}</button>` : ''}
    ${split ? `<div class="folds">${fold(`Split over ${count} exercises <b class="to">${split.score}</b>`, both)}</div>` : ''}`
    : `<p class="lead">No single exercise in ${esc(modsTitle(active))} trains ${sel.length > 2 ? 'all of these' : 'both of these'}. ${count ? `These ${count} cover them together.` : ''}</p>${split ? `<div class="sec"><h2>Best combination</h2>${ask('score', 'What does the weighted score mean?')}<small>Weighted score <b>${split.score}</b></small></div>${why('score', '<p>Per muscle, the exercise that trains it best counts.</p>')}${both}` : ''}`}
    <a class="btn ghost wide" href="#/build/45/${[...new Set(sel.map(([m]) => groupOf(m)))].join('+')}${modQuery}">Build a workout with ${sel.length > 1 ? 'these' : 'this muscle'}</a>`;
}

export function muscle(id, wide, mods = ['strength']) {
  const m = MUSCLES[id], active = normMods(mods), multi = active.length > 1, md = MODALITIES[active[0]];
  const list = rankFor(id, active), more = list.length > 3, sib = byGroup(m.group).filter((x) => x !== id);
  const heading = multi ? 'Best exercises' : active[0] === 'strength' ? 'Best exercises' : `Best ${md.label.toLowerCase()}`;
  const rightLbl = multi ? `<small>${esc(modsTitle(active, { short: true }))}</small>` : active[0] === 'strength' ? '' : `<small>${esc(md.scoreLabel)}</small>`;
  const infoHtml = multi
    ? `<p>Top exercises balanced across <b>${esc(modsTitle(active))}</b>, rated 0–100 within each modality.</p><p>The colored dot and bar show each exercise’s training modality.</p>`
    : active[0] === 'strength' ? SCORE_INFO_STR : md.scoreInfo;
  return `<a class="crumb" href="#/">${icon('back')}All muscles</a>
    <div class="head"><h1 tabindex="-1">${esc(m.name)}</h1><a class="chip" href="#/pick/${id}" aria-label="Combine with other muscles">${icon('plus')}Combine</a></div><p class="latin" lang="la">${esc(m.latin)}</p><p class="lead">${esc(m.role)}</p>
    <div class="sec"><h2>${esc(heading)}</h2>${ask('score', 'What does the score mean?')}${rightLbl}</div>${why('score', infoHtml)}
    <ol class="ranks" id="ranks">${list.slice(0, 3).map((x, i) => rank(x, id, i, multi)).join('')}</ol>
    ${more ? `<ol class="ranks more" id="more" start="4"${wide ? '' : ' hidden'}>${list.slice(3).map((x, i) => rank(x, id, i + 3, multi)).join('')}</ol><button type="button" class="btn ghost wide" data-act="more" aria-expanded="${wide}" aria-controls="more">${wide ? 'Show top 3' : `Show top ${list.length}`}</button>` : ''}
    <div class="folds">${fold('What matters', `<p>${esc(m.tip)}</p>`)}${m.src.length ? fold('Research', `<ul class="src">${m.src.map((s) => { const [a, t, u] = SOURCES[s]; return `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a><small>${esc(a)}</small></li>`; }).join('')}</ul>`) : ''}</div>
    ${sib.length ? `<section class="grp"><h2>More in ${esc(m.group)}</h2><div class="chips">${sib.map((x) => `<a class="chip" href="#/muscle/${x}" data-m="${x}">${esc(MUSCLES[x].name)}</a>`).join('')}</div></section>` : ''}`;
}

export const addLabel = (id) => (Workout.has(id) ? `${icon('ok')}In your workout` : `${icon('plus')}Add to workout`);

/** Render the static, role-grouped muscle list for Stabilization, Isometrics, Plyometrics, and Mobility. */
function staticMusclesHtml(e, sel) {
  const mod = e.mod || 'strength';
  const mine = (m) => (sel?.some(([x]) => x === m) ? 1 : 0);
  const { primary, synergists } = muscleRoles(e);
  const primLbl = mod === 'mobility' ? 'Primary stretch / ROM' : mod === 'stab' ? 'Primary stabilizers' : mod === 'plyo' ? 'Primary drivers' : 'Primary load';
  const synLbl = mod === 'mobility' ? 'Active control' : mod === 'stab' ? 'Synergists' : mod === 'plyo' ? 'Supporting chain' : 'Supporting';
  const srow = ([m, v]) => `<li><button type="button" class="mus static" data-mus="${m}" ${heat(v)}><span>${esc(MUSCLES[m].name)}</span><b>${v}</b><i class="bar"><u></u></i></button></li>`;

  // Keep selected combo muscles visible up front; cap initial visible count cleanly so Posture stays in view
  const synSorted = sel ? [...synergists].sort((a, b) => mine(b[0]) - mine(a[0])) : synergists;
  const maxSyn = Math.max(2, 5 - primary.length, sel ? synSorted.filter(([m]) => mine(m)).length : 0);
  const synShow = synSorted.slice(0, maxSyn);
  const synRest = synSorted.slice(maxSyn);

  let html = '';
  if (primary.length) html += `<p class="muss-lbl">${primLbl}</p><ul class="muss">${primary.map(srow).join('')}</ul>`;
  if (synShow.length) html += `<p class="muss-lbl">${synLbl}</p><ul class="muss">${synShow.map(srow).join('')}</ul>`;
  if (synRest.length) html += `<ul class="muss" id="muss2" hidden>${synRest.map(srow).join('')}</ul><button type="button" class="link" data-act="muss" aria-expanded="false" aria-controls="muss2">Show all ${e.top.length} muscles</button>`;
  return html;
}

/** `trail`: the list the visitor came from, {href, name, list, sel}; sel only with several muscles. */
export function exercise(id, { href, name, list, sel }) {
  const e = EXERCISES[id], mod = e.mod || 'strength', md = MODALITIES[mod] || MODALITIES.strength;
  const lm = e.liveMode || (mod === 'iso' ? 'static' : mod === 'plyo' ? 'phase' : mod === 'stab' || mod === 'mobility' ? 'control' : 'rep');
  const isLive = lm === 'rep';
  const i = list.indexOf(id), kin = similar(id), get = (m) => e.load[m];
  const prog = progressionOf(id);
  const easier = prog?.easier && EXERCISES[prog.easier] ? prog.easier : null;
  const harder = prog?.harder && EXERCISES[prog.harder] ? prog.harder : null;
  const hasProg = !!(easier || harder);
  const at = i >= 0 ? `<span class="pager"><a ${i ? `href="#/exercise/${list[i - 1]}"` : 'aria-disabled="true"'} aria-label="Previous exercise">${icon('back')}</a><span>${i + 1} of ${list.length}</span><a ${i < list.length - 1 ? `href="#/exercise/${list[i + 1]}"` : 'aria-disabled="true"'} aria-label="Next exercise">${icon('next')}</a></span>` : '';

  // Clean 3-row modality overview for Stabilization, Isometrics, Plyometrics & Mobility (omitted on Strength)
  const specRows = metaItems(e);
  const specHtml = specRows.length
    ? `<dl class="spec" aria-label="${esc(md.label)} overview">${specRows.map((r) => `<div><dt>${esc(r.label)}</dt><dd>${esc(r.value)}</dd></div>`).join('')}</dl>`
    : '';

  // Muscle load section: live gliding bars ONLY for Strength ('rep'); calm static bars for Stab / Iso / Plyo / Mobility
  let muscleSec = '';
  if (isLive) {
    const mine = (m) => (sel?.some(([x]) => x === m) ? 1 : 0);
    const top = sel ? [...e.top].sort((a, b) => mine(b[0]) - mine(a[0])) : e.top;
    const main = top.filter(([m, v]) => v >= 40 || mine(m)), rest = top.filter(([m, v]) => v < 40 && !mine(m));
    const cut = Math.max(4, sel ? top.filter(([m]) => mine(m)).length : 0);
    const [short, long] = [main.slice(0, cut), [...main.slice(cut), ...rest]];
    const row = ([m, v]) => `<li><button type="button" class="mus" data-mus="${m}" ${heat(v)}><span>${esc(MUSCLES[m].name)}</span><b data-live="${m}">${v}</b><i class="bar"><u></u></i></button></li>`;
    muscleSec = `<div class="sec"><h2>Tension per muscle</h2>${ask('live', 'What do these bars show?')}</div>
      ${why('live', `<p>The bars move with the exercise. The thin mark is the highest point of each muscle. Tap a muscle to see it up close.</p>${sel?.length > 1 ? '<p>“Together” is the weighted average of the muscles you chose.</p>' : ''}${SCORE_INFO_STR}`)}
      ${sel?.length > 1 ? `<div class="sum" id="sum"><span>${muscles(sel)} together</span><b>${Math.round(weigh(sel, get))}</b>${parts(sel, get, ' live')}</div>` : ''}
      <ul class="muss" id="muss">${short.map(row).join('')}</ul>
      ${long.length ? `<ul class="muss" id="muss2" hidden>${long.map(row).join('')}</ul><button type="button" class="link" data-act="muss" aria-expanded="false" aria-controls="muss2">Show all ${e.top.length} muscles</button>` : ''}`;
  } else {
    const heading = mod === 'mobility' ? 'ROM &amp; active control' : mod === 'stab' ? 'Stabilizer roles' : mod === 'iso' ? 'Muscle &amp; tendon load' : 'Kinetic chain';
    const subTag = mod === 'plyo' && e.meta?.tendon ? `<small>${esc(e.meta.tendon)}</small>` : '';
    const helpTxt = mod === 'mobility'
      ? '<p>Static stretch and active end-range control demand (0–100), grouped into primary tissues opened and muscles controlling the joint. Tap any muscle to inspect it up close.</p>'
      : mod === 'stab'
        ? '<p>Static stability demand (0–100), grouped into primary stabilizers and assisting synergists. Tap any muscle to inspect it up close.</p>'
        : mod === 'iso'
          ? '<p>Steady load distribution (0–100) at the target joint angle. Tap any muscle to inspect it and its tendon up close.</p>'
          : '<p>Explosive contribution across the kinetic chain (0–100). Tap any muscle to inspect it up close.</p>';
    muscleSec = `<div class="sec"><h2>${heading}</h2>${ask('live', 'What do these bars show?')}${subTag}</div>
      ${why('live', `${helpTxt}${md.scoreInfo}`)}
      ${sel?.length > 1 ? `<div class="sum"><span>${muscles(sel)} together</span><b>${Math.round(weigh(sel, get))}</b>${parts(sel, get)}</div>` : ''}
      ${staticMusclesHtml(e, sel)}`;
  }

  const doseLabel = mod === 'iso' ? 'Sets × hold' : mod === 'plyo' ? 'Sets × contacts' : mod === 'mobility' ? 'Sets × hold / reps' : mod === 'stab' ? 'Sets × work' : 'Sets × reps';
  const progHtml = hasProg
    ? `<div class="prog-row${easier && harder ? ' both' : ''}">${easier ? `<a class="prog-link is-easier" href="#/exercise/${easier}" data-ex="${easier}"><span class="prog-lbl">← Easier</span><b class="prog-name">${esc(EXERCISES[easier].name)}</b></a>` : ''}${harder ? `<a class="prog-link is-harder" href="#/exercise/${harder}" data-ex="${harder}"><span class="prog-lbl">Harder →</span><b class="prog-name">${esc(EXERCISES[harder].name)}</b></a>` : ''}</div>`
    : '';
  const simHtml = kin.length ? `<div class="chips">${kin.map((x) => `<a class="chip" href="#/exercise/${x}" data-ex="${x}">${esc(EXERCISES[x].name)}</a>`).join('')}</div>` : '';
  const simTitle = hasProg && kin.length ? 'Similar &amp; progression' : hasProg ? 'Progression' : 'Similar exercises';
  return `<div class="nav"><a class="crumb" href="${href}">${icon('back')}${esc(name)}</a>${at}</div>
    <h1 tabindex="-1">${esc(e.name)}</h1><div class="sub"><p class="meta">${esc(e.gear)} · ${modDot(mod)}</p><button type="button" class="btn" data-act="add" aria-pressed="${Workout.has(id)}">${addLabel(id)}</button></div>
    ${specHtml}
    ${muscleSec}
    <div class="sec"><h2>Posture</h2></div>
    <ol class="cues">${e.cues.map((c, n) => `<li><button type="button" data-cue="${n + 1}"><b>${n + 1}</b><span>${esc(c.text)}</span></button></li>`).join('')}</ol>
    <div class="folds">${fold('Common mistakes', `<ul class="bad">${e.mistakes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`)}${fold('Sets and rest', `<dl><div><dt>${doseLabel}</dt><dd>${esc(e.dose)}</dd></div><div><dt>Rest</dt><dd>${esc(e.rest)}</dd></div></dl>`)}${fold('Why it works', `<p>${esc(e.why)}</p>`)}${hasProg || kin.length ? fold(simTitle, `${progHtml}${simHtml}`) : ''}</div>`;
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
const words = (e) => fit(`${e.name} ${e.gear} ${e.cat} ${MODALITIES[e.mod || 'strength']?.label || ''} ${e.top.slice(0, 3).map(([m]) => `${MUSCLES[m].name} ${MUSCLES[m].group}`).join(' ')} ${AKA[e.id] || ''} ${/pull-up|chin-up/.test(e.id) ? 'pullup chinup' : ''} ${/push-up/.test(e.id) ? 'pushup press-up' : ''} ${/sit-up/.test(e.id) ? 'situp' : ''} ${/rdl/.test(e.id) ? 'rdl' : ''}`);

/** Every word typed has to match the start of a word in name, equipment, muscle or other names. */
export function find(q, gear, mods = ['strength']) {
  const active = normMods(mods), w = fit(q).split(' ').filter(Boolean);
  return Object.values(EXERCISES).filter((e) => active.includes(e.mod || 'strength') && (!gear || gear === 'All' || gearOf(e) === gear) && w.every((x) => ` ${words(e)}`.includes(` ${x}`)));
}

export function library(q = '', gear = 'All', mods = ['strength']) {
  const active = normMods(mods), multi = active.length > 1, all = active.length === MODALITY_IDS.length;
  const title = all ? 'All exercises' : multi ? 'Exercises' : `${MODALITIES[active[0]].label} exercises`;
  return `<h1 tabindex="-1">${esc(title)}</h1><label class="find">${icon('find')}<input type="search" id="q" placeholder="Name, muscle or equipment" value="${esc(q)}" autocomplete="off" enterkeyhint="search" aria-label="Search exercises" /></label>
    <div class="chips scrollx" role="group" aria-label="Equipment">${Object.keys(GEAR).map((g) => `<button type="button" class="chip" data-gear="${g}" aria-pressed="${g === gear}">${g}</button>`).join('')}</div><div id="hits">${hits(q, gear, active)}</div>`;
}

export function hits(q, gear, mods = ['strength']) {
  const active = normMods(mods), multi = active.length > 1, list = find(q, gear, active);
  if (!list.length) return `<p class="none">No exercises found${q ? ` for “${esc(q)}”` : ''}. Try another search or adjust the modality filters above.</p>`;
  const by = new Map(GROUPS.map((g) => [g, []])); for (const e of list) by.get(MUSCLES[e.top[0][0]].group).push(e);
  const countLbl = multi ? `${list.length} exercise${list.length > 1 ? 's' : ''} · ${esc(modsTitle(active, { short: true }))}` : `${list.length} ${esc(MODALITIES[active[0]].label.toLowerCase())} exercise${list.length > 1 ? 's' : ''}`;
  return `<p class="n">${countLbl}</p>` + [...by].filter(([, l]) => l.length).map(([g, l]) => `<section class="grp"><h2>${esc(g)}</h2><ul class="lib">${l.sort((a, b) => b.top[0][1] - a.top[0][1]).map((e) => `<li><a href="#/exercise/${e.id}" data-ex="${e.id}"><b>${esc(e.name)}</b><small>${esc(MUSCLES[e.top[0][0]].name)} · ${esc(e.gear)}${multi ? ` · ${modDot(e.mod)}` : ''}</small></a></li>`).join('')}</ul></section>`).join('');
}

/** “8–12 reps”, “12–20 reps / side”, “20–60 s”. */
export const reps = (id) => { const [n, side] = facts(id).reps.split(' / '); return `${n}${/\d$/.test(n) ? ' reps' : ''}${side ? ` / ${side}` : ''}`; };

/** Clean session-level Total Workout Load strip (used in both generated plans and Your Workout). */
export const loadCards = (s, targeted = false) => `<div class="wload" aria-label="Total workout load">
  <div class="wl"><span>${targeted ? 'Target load' : 'Muscle load'}</span><b>${s.targetPct}%</b><small>${targeted ? 'Chosen muscles' : 'Primary avg'}</small><i class="wl-bar"><u style="width:${s.targetPct}%"></u></i></div>
  <div class="wl"><span>Total load</span><b>${s.au.toLocaleString('en-US')}</b><small>${esc(s.tier)}</small><i class="wl-bar"><u style="width:${s.auPct}%"></u></i></div>
  <div class="wl"><span>Muscles hit</span><b>${s.hit}</b><small>${s.primary} primary · ${s.assist} assist</small></div>
</div>`;

export const volume = (v, loadMap = null, focus = null) => `<ul class="vol">${Object.entries(v).sort((a, b) => b[1] - a[1]).map(([m, n]) => {
  const pct = loadMap?.[m] ?? Math.min(100, Math.round(n * 10));
  const setsTxt = n % 1 ? n.toFixed(1) : n;
  return `<li><button type="button" class="vol-btn" data-vol-m="${m}" aria-pressed="${focus === m}" ${heat(pct)}><span>${esc(MUSCLES[m].name)}</span><b>${setsTxt} sets · ${pct}%</b><i class="bar"><u></u></i></button></li>`;
}).join('')}</ul><p class="fine">Tap or hover a muscle to highlight it on the 3D body. Assisting muscles count as half a set.</p>`;

export function workout() {
  const p = Workout.items; const tpl = `<div class="chips">${Object.keys(TEMPLATES).map((k) => `<button type="button" class="chip" data-tpl="${k}">${TEMPLATES[k][0]}</button>`).join('')}</div>`;
  if (!p.length) return `<h1 tabindex="-1">Your workout</h1><p class="lead">Choose your time and muscles, and get a complete workout.</p><a class="btn wide" href="#/build">Build a workout</a><section class="grp"><h2>Or start from a plan</h2>${tpl}</section>`;
  const n = p.reduce((s, x) => s + x.sets, 0), stats = Workout.stats(), parted = p.some((x) => x.part);
  const mixed = new Set(p.map((x) => EXERCISES[x.id]?.mod || 'strength')).size > 1;
  const row = ({ id, sets, rest }) => {
    const e = EXERCISES[id], mod = e.mod || 'strength';
    const spec = Workout.timerSpec(id, rest);
    const doneCount = Workout.doneSets(id).length, allDone = doneCount >= sets;
    const dots = Array.from({ length: sets }, (_, i) => `<button type="button" class="set-dot" data-set-dot="${id}:${i}" data-tm="${mod}" aria-pressed="${Workout.isSetDone(id, i)}" aria-label="Set ${i + 1} of ${sets} for ${esc(e.name)}">${i + 1}</button>`).join('');
    const holdBtn = spec.mode === 'hold'
      ? `<button type="button" class="hold-btn" data-start-hold="${id}" data-tm="${mod}" aria-label="Start ${spec.holdSeconds}s hold timer for ${esc(e.name)}">${icon('timer')}<span>${spec.holdSeconds}s</span></button>`
      : '';
    return `<li data-id="${id}"${allDone ? ' class="is-done"' : ''}><a href="#/exercise/${id}" data-ex="${id}"><b>${esc(e.name)}</b><small>${esc(reps(id))} · rest ${rest ? pause(rest) : esc(e.rest)}${mixed ? ` · ${modDot(e.mod)}` : ''}</small></a><span class="step"><button type="button" data-sets="-1" aria-label="One set less of ${esc(e.name)}"${sets < 2 ? ' disabled' : ''}>${icon('min')}</button><b>${sets}<small>set${sets > 1 ? 's' : ''}</small></b><button type="button" data-sets="1" aria-label="One set more of ${esc(e.name)}"${sets > 11 ? ' disabled' : ''}>${icon('plus')}</button></span><button type="button" class="rm" data-act="rm" aria-label="Remove ${esc(e.name)}">${icon('x')}</button><div class="set-track"><div class="set-dots" role="group" aria-label="Completed sets for ${esc(e.name)}">${dots}</div>${holdBtn}</div></li>`;
  };
  const blocks = []; for (const x of p) { if (!blocks.length || (x.part || '') !== blocks.at(-1).part) blocks.push({ part: x.part || '', list: [] }); blocks.at(-1).list.push(x); }
  return `<div class="head"><h1 tabindex="-1">Your workout</h1><a class="chip" href="#/build">${icon('plus')}Build new</a></div><p class="lead">${p.length} exercise${p.length > 1 ? 's' : ''}, ${n} sets, about ${Workout.minutes()} min.</p>
    ${loadCards(stats, false)}
    ${blocks.map(({ part, list }) => `<section class="part">${parted ? `<h2>${esc(part || 'Added')}</h2>` : ''}<ul class="plan">${list.map(row).join('')}</ul></section>`).join('')}
    <div class="row"><button type="button" class="btn" data-act="copy">Copy as text</button><button type="button" class="btn ghost" data-act="clear">Clear</button>${Workout.hasProgress() ? '<button type="button" class="link reset-prog" data-act="reset-prog">Reset progress</button>' : ''}</div>
    <div class="folds">${fold('Total load per muscle', volume(stats.volume, stats.muscleLoad))}${fold('Start from a plan', `<p>This replaces the list above.</p>${tpl}`)}</div>`;
}

export const HELP = `<form method="dialog"><h2 id="help-h" tabindex="-1" autofocus>How to read this</h2><button class="x" aria-label="Close">${icon('x')}</button></form>
  <ul class="key">
    <li><i class="k m-str"></i><p><b>Strength (Crimson)</b>Mechanical tension, hypertrophy &amp; live rep curve.</p></li>
    <li><i class="k m-plyo"></i><p><b>Plyometrics (Cyan)</b>Explosive impulse, elastic recoil &amp; 4-phase cycle.</p></li>
    <li><i class="k m-stab"></i><p><b>Stabilization (Emerald)</b>Joint control, anti-rotation &amp; stabilizer roles.</p></li>
    <li><i class="k m-iso"></i><p><b>Isometrics (Amber)</b>Static joint-angle tension &amp; tendon stiffness.</p></li>
    <li><i class="k m-mob"></i><p><b>Mobility (Violet)</b>Active flexibility, joint ROM &amp; end-range control.</p></li>
    <li><i class="k k-load"></i><p><b>White arrow</b>Where the external load pulls.</p></li>
    <li><i class="k k-lever"></i><p><b>Grey line</b>Lever arm from the joint to the line of pull.</p></li>
    <li><i class="k k-pull"></i><p><b>Colored line</b>Line of muscular &amp; tendon pull in the active modality color.</p></li>
    <li><i class="k k-close"></i><p><b>Close-up</b>Inspects one muscle and its tendon up close.</p></li>
  </ul>
  <p>Select one modality for a focused view, or combine multiple modalities in the top strip to compare the best exercises across them.</p>
  <details class="fold"><summary>Limits of the research${icon('down')}</summary><div><p>EMG shows how active a muscle is, not how much it will grow. That is why trials that measured growth weigh more here.</p><ul class="src">${['vigotsky', 'wolf'].filter((s) => SOURCES[s]).map((s) => { const [a, t, u] = SOURCES[s]; return `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a><small>${esc(a)}</small></li>`; }).join('')}</ul></div></details>
  <details class="fold"><summary>Credits${icon('down')}</summary><div><p>Anatomy: <a href="https://github.com/Charleeh/ecorche" target="_blank" rel="noopener">Écorché</a>, CC BY-SA 4.0. Based on BodyParts3D, © The Database Center for Life Science, CC BY 4.0, and Z-Anatomy by Gauthier Kervyn, CC BY-SA 4.0. Adapted for this site.</p><p>General information, not medical advice.</p></div></details>`;
