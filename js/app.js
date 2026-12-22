/**
 * KINETIC ATLAS — Main Application Controller
 * Coordinates interactive Front/Back SVG silhouettes, Exercise-to-Body EMG Heatmap,
 * 60fps Articulated Exercise Animator, Search, Accent Themes, and Workout Builder.
 */

import { MUSCLES, MUSCLE_LIST, MUSCLE_IDS } from './muscles.js';
import { EXERCISES, EXERCISE_LIST, WORKOUT_TEMPLATES } from './exercises.js';
import { createBodySvg } from './bodySvg.js';
import { ExerciseAnimator } from './animator.js';

const STORAGE_KEY_WORKOUT = 'kinetic_atlas_workout_v1';
const STORAGE_KEY_ACCENT = 'kinetic_atlas_accent_v1';

// Application State
const state = {
  mode: 'explore', // 'explore' | 'workout'
  selectedMuscleId: 'upper-chest',
  selectedExerciseId: 'incline-db-press',
  previewExerciseId: null, // hover preview on top-3 tabs
  heatmapEnabled: true,
  bodyView: 'both', // 'both' | 'front' | 'back'
  hoveredMuscleId: null,
  workout: loadWorkout(), // [{ id: exerciseId, sets: number }]
  animPlaying: true,
  animSpeed: 1
};

let animator = null;
let toastTimer = null;

// DOM References
const dom = {
  frontHost: document.getElementById('front-svg-host'),
  backHost: document.getElementById('back-svg-host'),
  silhouetteStage: document.getElementById('silhouette-stage'),
  inspectorPanel: document.getElementById('inspector-panel'),
  stageStatusText: document.getElementById('stage-status-text'),
  heatmapToggleGroup: document.getElementById('heatmap-toggle-group'),
  legendTitle: document.getElementById('legend-title'),
  heatmapLegend: document.getElementById('heatmap-legend'),
  stageMeta: document.getElementById('stage-meta'),
  tooltip: document.getElementById('muscle-tooltip'),
  tooltipName: document.getElementById('tooltip-name'),
  tooltipPct: document.getElementById('tooltip-pct'),
  tooltipLatin: document.getElementById('tooltip-latin'),
  tooltipHint: document.getElementById('tooltip-hint'),
  workoutBadge: document.getElementById('workout-count-badge'),
  searchInput: document.getElementById('global-search'),
  searchResults: document.getElementById('search-results'),
  emgModal: document.getElementById('emg-modal'),
  toast: document.getElementById('toast')
};

function loadWorkout() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_WORKOUT);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && EXERCISES[item.id] && Number.isFinite(item.sets));
  } catch {
    return [];
  }
}

function saveWorkout() {
  try {
    localStorage.setItem(STORAGE_KEY_WORKOUT, JSON.stringify(state.workout));
  } catch {
    // ignore storage errors
  }
}

function showToast(msg) {
  dom.toast.textContent = msg;
  dom.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => dom.toast.classList.add('hidden'), 2400);
}

// ============================================================================
// Workout Volume & Coverage Math
// ============================================================================
function computeWorkoutCoverage() {
  const muscleSets = {};
  MUSCLE_IDS.forEach((id) => {
    muscleSets[id] = 0;
  });

  let totalSets = 0;
  const regionVolume = {
    'Upper Push': 0,
    'Upper Pull': 0,
    'Arms': 0,
    'Core': 0,
    'Lower Body': 0
  };

  for (const item of state.workout) {
    const ex = EXERCISES[item.id];
    if (!ex) continue;
    totalSets += item.sets;
    for (const [mId, pct] of Object.entries(ex.activations)) {
      if (!(mId in muscleSets)) continue;
      let weight = 0;
      if (pct >= 75) weight = 1.0;
      else if (pct >= 50) weight = 0.6;
      else if (pct >= 25) weight = 0.3;
      const eff = item.sets * weight;
      muscleSets[mId] += eff;

      const region = MUSCLES[mId]?.region;
      const mappedRegion = region === 'Posterior Chain' ? 'Lower Body' : region;
      if (mappedRegion && mappedRegion in regionVolume) {
        regionVolume[mappedRegion] += eff;
      }
    }
  }

  const covered = MUSCLE_IDS.filter((id) => muscleSets[id] >= 0.9);
  const gaps = MUSCLE_IDS.filter((id) => muscleSets[id] < 0.9);

  return {
    muscleSets,
    totalSets,
    estMinutes: Math.round(totalSets * 2.5),
    coveredCount: covered.length,
    gaps,
    regionVolume
  };
}

// ============================================================================
// Body Map Rendering & Heatmap Sync
// ============================================================================
function mountBodySvgs() {
  dom.frontHost.innerHTML = createBodySvg('front');
  dom.backHost.innerHTML = createBodySvg('back');
  dom.stageMeta.textContent = `${MUSCLE_LIST.length} Sub-Muscles • ${EXERCISE_LIST.length} Gym Exercises`;

  const regions = document.querySelectorAll('.muscle-region');
  regions.forEach((el) => {
    const muscleId = el.dataset.muscle;
    const muscle = MUSCLES[muscleId];
    if (muscle) {
      el.setAttribute('aria-label', `${muscle.name} (${muscle.latin})`);
    }

    el.addEventListener('click', () => {
      selectMuscle(muscleId);
    });

    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectMuscle(muscleId);
      }
    });

    el.addEventListener('mouseenter', (e) => {
      setHoveredMuscle(muscleId, e);
    });

    el.addEventListener('mousemove', (e) => {
      positionTooltip(e);
    });

    el.addEventListener('mouseleave', () => {
      clearHoveredMuscle();
    });
  });
}

function setHoveredMuscle(muscleId, event) {
  state.hoveredMuscleId = muscleId;
  document.querySelectorAll(`.muscle-region[data-muscle="${muscleId}"]`).forEach((el) => {
    el.classList.add('is-hovered');
  });

  const m = MUSCLES[muscleId];
  if (!m) return;

  dom.tooltipName.textContent = m.name;
  dom.tooltipLatin.textContent = m.latin;

  if (state.mode === 'workout') {
    const cov = computeWorkoutCoverage();
    const sets = cov.muscleSets[muscleId] || 0;
    dom.tooltipPct.textContent = sets > 0 ? `${sets.toFixed(1)} eff. sets` : 'Untrained';
    dom.tooltipPct.classList.remove('hidden');
    dom.tooltipHint.textContent = 'Click to view top 3 exercises';
  } else {
    const activeExId = state.previewExerciseId || state.selectedExerciseId;
    const ex = EXERCISES[activeExId];
    const pct = state.heatmapEnabled && ex ? ex.activations[muscleId] : null;
    if (pct) {
      dom.tooltipPct.textContent = `${pct}% MVIC`;
      dom.tooltipPct.classList.remove('hidden');
    } else {
      dom.tooltipPct.classList.add('hidden');
    }
    dom.tooltipHint.textContent = muscleId === state.selectedMuscleId
      ? 'Currently selected'
      : 'Click to inspect top 3 exercises';
  }

  dom.tooltip.classList.remove('hidden');
  positionTooltip(event);
}

function positionTooltip(event) {
  if (!event) return;
  const stageRect = dom.silhouetteStage.getBoundingClientRect();
  let x = event.clientX - stageRect.left;
  let y = event.clientY - stageRect.top;

  // Flip tooltip left if close to right edge of stage
  const tipWidth = 200;
  if (x + tipWidth + 20 > stageRect.width) {
    dom.tooltip.style.transform = 'translate(calc(-100% - 14px), -50%)';
  } else {
    dom.tooltip.style.transform = 'translate(14px, -50%)';
  }
  y = Math.max(42, Math.min(stageRect.height - 42, y));

  dom.tooltip.style.left = `${x}px`;
  dom.tooltip.style.top = `${y}px`;
}

function clearHoveredMuscle() {
  if (state.hoveredMuscleId) {
    document.querySelectorAll(`.muscle-region[data-muscle="${state.hoveredMuscleId}"]`).forEach((el) => {
      el.classList.remove('is-hovered');
    });
  }
  state.hoveredMuscleId = null;
  dom.tooltip.classList.add('hidden');
}

function updateBodyHeatmap() {
  const regions = document.querySelectorAll('.muscle-region');
  regions.forEach((el) => {
    el.classList.remove('heat-low', 'heat-mid', 'heat-high', 'is-selected', 'heat-dim');
  });

  if (state.mode === 'workout') {
    const cov = computeWorkoutCoverage();
    dom.heatmapToggleGroup.classList.add('hidden');
    dom.stageStatusText.textContent = state.workout.length
      ? `Workout Coverage • ${cov.coveredCount}/${MUSCLE_LIST.length} sub-muscles stimulated (${cov.totalSets} total sets)`
      : 'Workout Coverage • Add exercises or pick a starter template';

    dom.legendTitle.textContent = 'EFFECTIVE SETS';
    const chips = dom.heatmapLegend.querySelectorAll('.legend-chip');
    if (chips.length >= 4) {
      chips[0].innerHTML = '<i class="swatch swatch-0"></i>0 (Gap)';
      chips[1].innerHTML = '<i class="swatch swatch-low"></i>1–2.9';
      chips[2].innerHTML = '<i class="swatch swatch-mid"></i>3–5.9';
      chips[3].innerHTML = '<i class="swatch swatch-high"></i>6+ Sets';
    }

    regions.forEach((el) => {
      const eff = cov.muscleSets[el.dataset.muscle] || 0;
      if (eff >= 6) el.classList.add('heat-high');
      else if (eff >= 3) el.classList.add('heat-mid');
      else if (eff >= 0.9) el.classList.add('heat-low');
    });
    return;
  }

  // Explore Mode
  dom.heatmapToggleGroup.classList.remove('hidden');
  dom.legendTitle.textContent = 'ACTIVATION (% MVIC)';
  const chips = dom.heatmapLegend.querySelectorAll('.legend-chip');
  if (chips.length >= 4) {
    chips[0].innerHTML = '<i class="swatch swatch-0"></i>Inactive';
    chips[1].innerHTML = '<i class="swatch swatch-low"></i>25–49%';
    chips[2].innerHTML = '<i class="swatch swatch-mid"></i>50–74%';
    chips[3].innerHTML = '<i class="swatch swatch-high"></i>75–100%+';
  }

  const activeExId = state.previewExerciseId || state.selectedExerciseId;
  const ex = EXERCISES[activeExId];
  const muscle = MUSCLES[state.selectedMuscleId];

  if (state.heatmapEnabled && ex) {
    const hitCount = Object.keys(ex.activations).length;
    dom.stageStatusText.textContent = `${ex.name} • ${hitCount} muscle${hitCount === 1 ? '' : 's'} active`;

    regions.forEach((el) => {
      const mId = el.dataset.muscle;
      const pct = ex.activations[mId] || 0;
      if (pct >= 75) el.classList.add('heat-high');
      else if (pct >= 50) el.classList.add('heat-mid');
      else if (pct >= 25) el.classList.add('heat-low');
      else el.classList.add('heat-dim');

      if (mId === state.selectedMuscleId) {
        el.classList.add('is-selected');
      }
    });
  } else {
    dom.stageStatusText.textContent = muscle
      ? `Isolated: ${muscle.name} (${muscle.latin})`
      : 'Select any muscle on the body';

    regions.forEach((el) => {
      if (el.dataset.muscle === state.selectedMuscleId) {
        el.classList.add('heat-high', 'is-selected');
      } else {
        el.classList.add('heat-dim');
      }
    });
  }
}

// ============================================================================
// State Selection Actions
// ============================================================================
function selectMuscle(muscleId, preferredExerciseId = null) {
  const muscle = MUSCLES[muscleId];
  if (!muscle) return;

  state.mode = 'explore';
  state.selectedMuscleId = muscleId;
  state.previewExerciseId = null;

  if (preferredExerciseId && EXERCISES[preferredExerciseId]) {
    state.selectedExerciseId = preferredExerciseId;
  } else {
    state.selectedExerciseId = muscle.topExercises[0];
  }

  // If user is zoomed into single view that doesn't show this muscle, switch to show it
  if (state.bodyView !== 'both' && !muscle.views.includes(state.bodyView)) {
    setBodyView(muscle.views[0]);
  }

  syncModeTabs();
  renderInspector();
  updateBodyHeatmap();

  // On stacked mobile layouts, gently scroll the newly selected muscle inspector into view
  if (window.innerWidth <= 1100 && preferredExerciseId !== '__init__') {
    dom.inspectorPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function selectExercise(exerciseId) {
  if (!EXERCISES[exerciseId]) return;
  state.selectedExerciseId = exerciseId;
  state.previewExerciseId = null;
  renderInspector();
  updateBodyHeatmap();
}

function setMode(mode) {
  state.mode = mode;
  state.previewExerciseId = null;
  if (mode === 'workout' && animator) {
    animator.stop();
  }
  syncModeTabs();
  renderInspector();
  updateBodyHeatmap();

  // On stacked mobile layouts, gently scroll the newly selected muscle inspector into view
  if (window.innerWidth <= 1100 && preferredExerciseId !== '__init__') {
    dom.inspectorPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function setBodyView(view) {
  state.bodyView = view;
  dom.silhouetteStage.dataset.view = view;
  document.querySelectorAll('[data-view]').forEach((btn) => {
    if (btn.classList.contains('pill-btn')) {
      btn.classList.toggle('active', btn.dataset.view === view);
    }
  });
}

function syncModeTabs() {
  document.querySelectorAll('.mode-btn').forEach((btn) => {
    const active = btn.dataset.mode === state.mode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  syncWorkoutBadge();
}

function syncWorkoutBadge() {
  dom.workoutBadge.textContent = String(state.workout.length);
  dom.workoutBadge.classList.toggle('has-items', state.workout.length > 0);
}

function toggleExerciseInWorkout(exerciseId) {
  const idx = state.workout.findIndex((i) => i.id === exerciseId);
  const ex = EXERCISES[exerciseId];
  if (idx >= 0) {
    state.workout.splice(idx, 1);
    showToast(`Removed ${ex.name} from workout`);
  } else {
    state.workout.push({ id: exerciseId, sets: 3 });
    showToast(`Added ${ex.name} (3 sets) to workout`);
  }
  saveWorkout();
  syncWorkoutBadge();
  renderInspector();
  updateBodyHeatmap();
}

// ============================================================================
// Inspector Renderer (Explore Mode vs Workout Builder Mode)
// ============================================================================
function renderInspector() {
  if (state.mode === 'workout') {
    renderWorkoutBuilder();
    return;
  }
  renderExploreInspector();
}

function renderExploreInspector() {
  const muscle = MUSCLES[state.selectedMuscleId];
  const ex = EXERCISES[state.selectedExerciseId] || EXERCISES[muscle.topExercises[0]];
  const primaryEmg = ex.activations[muscle.id] ?? Math.max(...Object.values(ex.activations));
  const inWorkout = state.workout.some((i) => i.id === ex.id);

  // Build Top 3 Exercise Tabs
  const top3Html = muscle.topExercises.map((exId, idx) => {
    const item = EXERCISES[exId];
    const emg = item.activations[muscle.id] ?? Math.max(...Object.values(item.activations));
    const isActive = item.id === ex.id;
    return `
      <button class="ex-tab ${isActive ? 'active' : ''}" data-ex-id="${item.id}">
        <div class="ex-tab-top">
          <span class="ex-rank">#${idx + 1} BEST</span>
          <span class="ex-emg-badge">${emg}%</span>
        </div>
        <div class="ex-tab-name">${item.name}</div>
        <div class="ex-tab-equip">${item.equipment}</div>
      </button>
    `;
  }).join('');

  // Sorted Activation Breakdown Rows
  const activationEntries = Object.entries(ex.activations)
    .filter(([mId]) => MUSCLES[mId])
    .sort((a, b) => b[1] - a[1]);

  const activationRowsHtml = activationEntries.map(([mId, pct]) => {
    const m = MUSCLES[mId];
    const tier = pct >= 75 ? 'high' : pct >= 50 ? 'mid' : 'low';
    const isCurrent = mId === muscle.id;
    return `
      <div class="act-row ${isCurrent ? 'is-primary' : ''}" data-jump-muscle="${mId}" title="Click to inspect ${m.name}">
        <div class="act-name-wrap">
          <span class="act-role-dot ${tier}"></span>
          <span class="act-name">${m.name}</span>
        </div>
        <div class="act-bar-track">
          <div class="act-bar-fill ${tier}" style="width: ${Math.min(100, pct)}%"></div>
        </div>
        <span class="act-val">${pct}%</span>
      </div>
    `;
  }).join('');

  dom.inspectorPanel.innerHTML = `
    <!-- Muscle Header -->
    <div class="muscle-header">
      <div class="muscle-meta-row">
        <span class="region-pill">${muscle.region}</span>
        <span class="muscle-latin-tag">${muscle.latin}</span>
        <button class="mobile-back-map" id="btn-mobile-back-map">↑ Body Map</button>
      </div>
      <div class="muscle-title-row">
        <h1 class="muscle-title">${muscle.name}</h1>
      </div>
      <p class="muscle-desc">${muscle.summary}</p>
    </div>

    <!-- Top 3 Commercial Gym Exercises -->
    <div class="exercise-tabs" role="tablist" aria-label="Top 3 Exercises for ${muscle.name}">
      ${top3Html}
    </div>

    <!-- Animated Exercise Player -->
    <div class="animation-studio">
      <div class="anim-header">
        <div class="anim-title-wrap">
          <div class="anim-ex-title">${ex.name}</div>
          <div class="anim-ex-sub">
            <span>${ex.equipment}</span>
            <span>•</span>
            <span>${ex.category}</span>
          </div>
        </div>
        <button class="btn-workout-add ${inWorkout ? 'added' : ''}" id="btn-toggle-workout">
          ${inWorkout ? '✓ In Workout' : '+ Add to Workout'}
        </button>
      </div>

      <div class="anim-canvas-wrap">
        <div class="anim-overlay-top">
          <div class="phase-badge">
            <span class="phase-dot"></span>
            <span id="anim-phase-label">CONCENTRIC • DRIVE</span>
          </div>
          <div class="live-emg-meter">
            <span class="live-emg-label">LIVE EMG</span>
            <span class="live-emg-val" id="anim-live-emg">${primaryEmg}%</span>
          </div>
        </div>
        <canvas class="anim-canvas" id="anim-canvas" role="img" aria-label="Animated demonstration of ${ex.name}"></canvas>
        <span class="anim-view-badge" id="anim-view-label">SIDE VIEW</span>
      </div>

      <div class="anim-controls">
        <button class="ctrl-play" id="btn-anim-play" aria-label="Play or Pause Animation" title="Play / Pause">
          ${state.animPlaying ? pauseIcon() : playIcon()}
        </button>
        <input type="range" class="phase-scrubber" id="anim-scrubber" min="0" max="99" value="55" aria-label="Scrub exercise phase" />
        <div class="speed-group" role="group" aria-label="Animation Speed">
          <button class="speed-btn ${state.animSpeed === 0.5 ? 'active' : ''}" data-speed="0.5">0.5×</button>
          <button class="speed-btn ${state.animSpeed === 1 ? 'active' : ''}" data-speed="1">1×</button>
          <button class="speed-btn ${state.animSpeed === 1.5 ? 'active' : ''}" data-speed="1.5">1.5×</button>
        </div>
      </div>
    </div>

    <!-- EMG, Hypertrophy & Target Prescription Telemetry -->
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-top">
          <span class="metric-label">Peak EMG (${muscle.name.split(' ')[0]})</span>
          <button class="metric-info-btn" data-open-emg="1" title="What is EMG % MVIC?">?</button>
        </div>
        <div class="metric-value accent">${primaryEmg}%</div>
        <div class="metric-bar"><div class="metric-bar-fill" style="width:${Math.min(100, primaryEmg)}%"></div></div>
        <div class="metric-sub">% MVIC Benchmark</div>
      </div>

      <div class="metric-card">
        <div class="metric-top">
          <span class="metric-label">Hypertrophy Score</span>
          <button class="metric-info-btn" data-open-emg="1" title="EMG vs Hypertrophy Stimulus">?</button>
        </div>
        <div class="metric-value">${ex.hypertrophyScore}<span style="font-size:12px;color:var(--text-muted)">/100</span></div>
        <div class="metric-bar"><div class="metric-bar-fill" style="width:${ex.hypertrophyScore}%"></div></div>
        <div class="metric-sub">Stretch + Stability + Load</div>
      </div>

      <div class="metric-card">
        <div class="metric-top">
          <span class="metric-label">Target Rep Range</span>
        </div>
        <div class="metric-value small">${ex.prescription.sets} × ${ex.prescription.reps}</div>
        <div class="metric-sub">Tempo ${ex.prescription.tempo}</div>
        <div class="metric-sub">Rest ${ex.prescription.rest}</div>
      </div>
    </div>

    <!-- Biomechanics & Hypertrophy Science Note -->
    <div class="bio-note">
      <strong>Biomechanics &amp; Stimulus:</strong> ${ex.biomechanics}
    </div>

    <!-- Exercise-to-Body Activation Breakdown -->
    <div class="section-card">
      <div class="section-head">
        <span class="section-title">Muscle Activation Map (% MVIC)</span>
        <span class="section-hint">Click any muscle to switch focus</span>
      </div>
      <div class="activation-rows">
        ${activationRowsHtml}
      </div>
    </div>

    <!-- Form Cues & Common Mistakes -->
    <div class="coaching-grid">
      <div class="section-card">
        <div class="section-head">
          <span class="section-title">Key Form Cues</span>
        </div>
        <ul class="cue-list">
          ${ex.cues.map((c) => `<li><span class="cue-icon good">✓</span><span>${c}</span></li>`).join('')}
        </ul>
      </div>

      <div class="section-card">
        <div class="section-head">
          <span class="section-title">Common Mistakes</span>
        </div>
        <ul class="cue-list">
          ${ex.mistakes.map((m) => `<li><span class="cue-icon avoid">✕</span><span>${m}</span></li>`).join('')}
        </ul>
      </div>
    </div>
  `;

  // Wire Exercise Tabs (click + hover heatmap preview)
  dom.inspectorPanel.querySelectorAll('.ex-tab').forEach((tab) => {
    const id = tab.dataset.exId;
    tab.addEventListener('click', () => selectExercise(id));
    tab.addEventListener('mouseenter', () => {
      state.previewExerciseId = id;
      updateBodyHeatmap();
    });
    tab.addEventListener('mouseleave', () => {
      state.previewExerciseId = null;
      updateBodyHeatmap();
    });
  });

  // Wire Add/Remove Workout
  document.getElementById('btn-toggle-workout')?.addEventListener('click', () => {
    toggleExerciseInWorkout(ex.id);
  });

  // Wire EMG Modal Triggers
  dom.inspectorPanel.querySelectorAll('[data-open-emg]').forEach((btn) => {
    btn.addEventListener('click', openEmgModal);
  });

  // Wire Activation Breakdown Row Hover & Click
  dom.inspectorPanel.querySelectorAll('.act-row').forEach((row) => {
    const targetMuscle = row.dataset.jumpMuscle;
    row.addEventListener('mouseenter', () => {
      document.querySelectorAll(`.muscle-region[data-muscle="${targetMuscle}"]`).forEach((el) => {
        el.classList.add('is-hovered');
      });
    });
    row.addEventListener('mouseleave', () => {
      document.querySelectorAll(`.muscle-region[data-muscle="${targetMuscle}"]`).forEach((el) => {
        el.classList.remove('is-hovered');
      });
    });
    row.addEventListener('click', () => {
      selectMuscle(targetMuscle);
    });
  });

  // Wire Mobile Back-to-Map button
  document.getElementById('btn-mobile-back-map')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Start / Sync 60fps Retina Canvas Animator
  if (animator) animator.stop();
  animator = new ExerciseAnimator({
    canvasEl: document.getElementById('anim-canvas'),
    phaseEl: document.getElementById('anim-phase-label'),
    emgValEl: document.getElementById('anim-live-emg'),
    scrubberEl: document.getElementById('anim-scrubber'),
    viewLabelEl: document.getElementById('anim-view-label')
  });
  animator.setPlaying(state.animPlaying);
  animator.setSpeed(state.animSpeed);
  animator.setExercise(ex.anim, primaryEmg);
  animator.start();

  // Playback Controls
  const playBtn = document.getElementById('btn-anim-play');
  playBtn?.addEventListener('click', () => {
    state.animPlaying = !state.animPlaying;
    animator.setPlaying(state.animPlaying);
    playBtn.innerHTML = state.animPlaying ? pauseIcon() : playIcon();
  });

  const scrubber = document.getElementById('anim-scrubber');
  scrubber?.addEventListener('input', (e) => {
    state.animPlaying = false;
    animator.setPlaying(false);
    playBtn.innerHTML = playIcon();
    animator.scrubTo(Number(e.target.value) / 100);
  });

  dom.inspectorPanel.querySelectorAll('.speed-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.animSpeed = Number(btn.dataset.speed);
      animator.setSpeed(state.animSpeed);
      dom.inspectorPanel.querySelectorAll('.speed-btn').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.speed) === state.animSpeed);
      });
    });
  });
}

function renderWorkoutBuilder() {
  const cov = computeWorkoutCoverage();
  const maxRegion = Math.max(6, ...Object.values(cov.regionVolume));

  const regionBarsHtml = Object.entries(cov.regionVolume).map(([region, val]) => {
    const pct = Math.min(100, Math.round((val / maxRegion) * 100));
    const tier = val >= 6 ? 'high' : val >= 3 ? 'mid' : 'low';
    return `
      <div class="act-row" style="cursor:default">
        <div class="act-name-wrap">
          <span class="act-role-dot ${tier}"></span>
          <span class="act-name">${region}</span>
        </div>
        <div class="act-bar-track">
          <div class="act-bar-fill ${tier}" style="width:${pct}%"></div>
        </div>
        <span class="act-val">${val.toFixed(1)}</span>
      </div>
    `;
  }).join('');

  const itemsHtml = state.workout.length
    ? state.workout.map((item) => {
      const ex = EXERCISES[item.id];
      const topMuscleId = Object.entries(ex.activations).sort((a, b) => b[1] - a[1])[0]?.[0];
      const topMuscleName = MUSCLES[topMuscleId]?.name || ex.category;
      return `
        <div class="workout-item">
          <div class="wi-left" data-inspect-ex="${ex.id}" data-inspect-muscle="${topMuscleId}">
            <div class="wi-name">${ex.name}</div>
            <div class="wi-meta">${topMuscleName} • ${ex.equipment} • ${ex.prescription.reps} reps</div>
          </div>
          <div class="wi-controls">
            <div class="sets-stepper">
              <button class="step-btn" data-set-delta="-1" data-ex-id="${ex.id}" aria-label="Decrease sets">−</button>
              <span class="step-val">${item.sets} sets</span>
              <button class="step-btn" data-set-delta="1" data-ex-id="${ex.id}" aria-label="Increase sets">+</button>
            </div>
            <button class="remove-btn" data-remove-ex="${ex.id}" title="Remove exercise" aria-label="Remove ${ex.name}">✕</button>
          </div>
        </div>
      `;
    }).join('')
    : `
      <div class="empty-state">
        <h3>No exercises in your session yet</h3>
        <p>Click any muscle on the body map to add its top EMG exercises, or load a ready-made commercial gym template above to preview whole-body coverage.</p>
      </div>
    `;

  const gapsHtml = cov.gaps.length
    ? cov.gaps.map((mId) => `<button class="gap-chip" data-gap-muscle="${mId}">+ ${MUSCLES[mId].name}</button>`).join('')
    : `<span style="font-size:12px;color:var(--success);font-weight:600">Every single sub-muscle across Front &amp; Back is covered!</span>`;

  dom.inspectorPanel.innerHTML = `
    <div class="workout-header">
      <div>
        <span class="region-pill">WORKOUT COVERAGE ENGINE</span>
        <h1 class="muscle-title" style="margin-top:6px">Session Builder</h1>
      </div>
      <div class="workout-actions-row">
        <button class="btn-sm primary" id="btn-copy-workout">Copy Plan</button>
        <button class="btn-sm danger" id="btn-clear-workout">Clear</button>
      </div>
    </div>

    <div class="template-strip">
      <span class="template-label">Templates:</span>
      ${Object.entries(WORKOUT_TEMPLATES).map(([key, tpl]) =>
        `<button class="template-chip" data-template="${key}">${tpl.name}</button>`
      ).join('')}
    </div>

    <div class="workout-stats-grid">
      <div class="stat-mini">
        <span class="stat-mini-val">${state.workout.length}</span>
        <span class="stat-mini-label">Exercises</span>
      </div>
      <div class="stat-mini">
        <span class="stat-mini-val">${cov.totalSets}</span>
        <span class="stat-mini-label">Working Sets</span>
      </div>
      <div class="stat-mini">
        <span class="stat-mini-val">~${cov.estMinutes}m</span>
        <span class="stat-mini-label">Est. Duration</span>
      </div>
      <div class="stat-mini">
        <span class="stat-mini-val accent">${cov.coveredCount}/${MUSCLE_LIST.length}</span>
        <span class="stat-mini-label">Muscles Hit</span>
      </div>
    </div>

    <div class="section-card">
      <div class="section-head">
        <span class="section-title">Your Exercises (${state.workout.length})</span>
        <span class="section-hint">Click any name to view animation</span>
      </div>
      <div class="workout-items">
        ${itemsHtml}
      </div>
    </div>

    <div class="section-card">
      <div class="section-head">
        <span class="section-title">Regional Volume Balance (Effective Sets)</span>
      </div>
      <div class="activation-rows">
        ${regionBarsHtml}
      </div>
    </div>

    <div class="section-card">
      <div class="section-head">
        <span class="section-title">Untrained Coverage Gaps (${cov.gaps.length})</span>
        <span class="section-hint">Click a gap to plug it</span>
      </div>
      <div class="gap-chips">
        ${gapsHtml}
      </div>
    </div>
  `;

  // Wire Templates
  dom.inspectorPanel.querySelectorAll('[data-template]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tpl = WORKOUT_TEMPLATES[btn.dataset.template];
      if (!tpl) return;
      state.workout = tpl.items.map((i) => ({ ...i }));
      saveWorkout();
      syncWorkoutBadge();
      renderInspector();
      updateBodyHeatmap();
      showToast(`Loaded ${tpl.name} template (${tpl.items.length} exercises)`);
    });
  });

  // Wire Set Steppers
  dom.inspectorPanel.querySelectorAll('[data-set-delta]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.exId;
      const delta = Number(btn.dataset.setDelta);
      const item = state.workout.find((w) => w.id === id);
      if (!item) return;
      item.sets = Math.max(1, Math.min(10, item.sets + delta));
      saveWorkout();
      renderInspector();
      updateBodyHeatmap();
    });
  });

  // Wire Remove
  dom.inspectorPanel.querySelectorAll('[data-remove-ex]').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleExerciseInWorkout(btn.dataset.removeEx);
    });
  });

  // Wire Jump to Exercise Animation
  dom.inspectorPanel.querySelectorAll('[data-inspect-ex]').forEach((el) => {
    el.addEventListener('click', () => {
      selectMuscle(el.dataset.inspectMuscle, el.dataset.inspectEx);
    });
  });

  // Wire Gap Chips
  dom.inspectorPanel.querySelectorAll('[data-gap-muscle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectMuscle(btn.dataset.gapMuscle);
    });
  });

  // Wire Copy & Clear
  document.getElementById('btn-copy-workout')?.addEventListener('click', copyWorkoutPlan);
  document.getElementById('btn-clear-workout')?.addEventListener('click', () => {
    if (!state.workout.length) return;
    state.workout = [];
    saveWorkout();
    syncWorkoutBadge();
    renderInspector();
    updateBodyHeatmap();
    showToast('Cleared workout session');
  });
}

function copyWorkoutPlan() {
  if (!state.workout.length) {
    showToast('Add at least one exercise first');
    return;
  }
  const cov = computeWorkoutCoverage();
  const lines = [
    `KINETIC ATLAS — Gym Workout Plan (${cov.totalSets} Sets • ~${cov.estMinutes} min • ${cov.coveredCount}/${MUSCLE_LIST.length} muscles)`,
    '--------------------------------------------------',
    ...state.workout.map((item, idx) => {
      const ex = EXERCISES[item.id];
      return `${idx + 1}. ${ex.name} — ${item.sets} × ${ex.prescription.reps} (Tempo ${ex.prescription.tempo}, Rest ${ex.prescription.rest}) [${ex.equipment}]`;
    })
  ];
  navigator.clipboard?.writeText(lines.join('\n')).then(
    () => showToast('Workout plan copied to clipboard!'),
    () => showToast('Copy failed — browser blocked clipboard')
  );
}

// ============================================================================
// Global Search, Accent Switcher & EMG Modal
// ============================================================================
function initSearch() {
  dom.searchInput.addEventListener('input', () => {
    const q = dom.searchInput.value.trim().toLowerCase();
    if (!q) {
      dom.searchResults.classList.add('hidden');
      return;
    }

    const matchedMuscles = MUSCLE_LIST.filter(
      (m) => m.name.toLowerCase().includes(q) || m.latin.toLowerCase().includes(q) || m.region.toLowerCase().includes(q)
    ).slice(0, 5);

    const matchedExercises = EXERCISE_LIST.filter(
      (ex) => ex.name.toLowerCase().includes(q) || ex.equipment.toLowerCase().includes(q)
    ).slice(0, 6);

    if (!matchedMuscles.length && !matchedExercises.length) {
      dom.searchResults.innerHTML = `<div style="padding:10px;font-size:12px;color:var(--text-muted)">No muscles or exercises found for "${q}"</div>`;
      dom.searchResults.classList.remove('hidden');
      return;
    }

    dom.searchResults.innerHTML = [
      ...matchedMuscles.map((m) => `
        <button class="search-item" data-search-muscle="${m.id}">
          <div class="search-item-main">
            <span class="search-item-title">${m.name}</span>
            <span class="search-item-sub">${m.latin}</span>
          </div>
          <span class="search-tag muscle">Muscle</span>
        </button>
      `),
      ...matchedExercises.map((ex) => {
        const primaryM = Object.entries(ex.activations).sort((a, b) => b[1] - a[1])[0]?.[0] || 'upper-chest';
        return `
          <button class="search-item" data-search-ex="${ex.id}" data-search-primary="${primaryM}">
            <div class="search-item-main">
              <span class="search-item-title">${ex.name}</span>
              <span class="search-item-sub">${ex.equipment}</span>
            </div>
            <span class="search-tag">Exercise</span>
          </button>
        `;
      })
    ].join('');

    dom.searchResults.classList.remove('hidden');

    dom.searchResults.querySelectorAll('[data-search-muscle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectMuscle(btn.dataset.searchMuscle);
        dom.searchInput.value = '';
        dom.searchResults.classList.add('hidden');
      });
    });

    dom.searchResults.querySelectorAll('[data-search-ex]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectMuscle(btn.dataset.searchPrimary, btn.dataset.searchEx);
        dom.searchInput.value = '';
        dom.searchResults.classList.add('hidden');
      });
    });
  });

  document.addEventListener('click', (e) => {
    if (!dom.searchInput.contains(e.target) && !dom.searchResults.contains(e.target)) {
      dom.searchResults.classList.add('hidden');
    }
  });
}

function initAccentPicker() {
  const saved = localStorage.getItem(STORAGE_KEY_ACCENT) || 'cyan';
  applyAccent(saved);

  document.querySelectorAll('.accent-dot').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyAccent(btn.dataset.accent);
      try {
        localStorage.setItem(STORAGE_KEY_ACCENT, btn.dataset.accent);
      } catch {
        // ignore
      }
    });
  });
}

function applyAccent(accent) {
  const valid = ['cyan', 'emerald', 'violet', 'rose'].includes(accent) ? accent : 'cyan';
  document.documentElement.dataset.accent = valid;
  document.querySelectorAll('.accent-dot').forEach((dot) => {
    dot.classList.toggle('active', dot.dataset.accent === valid);
  });
  if (animator) animator.renderCurrent();
}

function openEmgModal() {
  dom.emgModal.classList.remove('hidden');
}

function closeEmgModal() {
  dom.emgModal.classList.add('hidden');
}

function playIcon() {
  return `<svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor"><path d="M6 4.5L16 10L6 15.5V4.5Z"/></svg>`;
}

function pauseIcon() {
  return `<svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor"><rect x="5" y="4.5" width="3.5" height="11" rx="1"/><rect x="11.5" y="4.5" width="3.5" height="11" rx="1"/></svg>`;
}

// ============================================================================
// Bootstrap
// ============================================================================
function init() {
  mountBodySvgs();
  initAccentPicker();
  initSearch();

  // Mode Toggle
  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode));
  });

  // Heatmap vs Isolate Toggle
  document.querySelectorAll('[data-heatmap]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.heatmapEnabled = btn.dataset.heatmap === 'on';
      document.querySelectorAll('[data-heatmap]').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      updateBodyHeatmap();
    });
  });

  // Body View Toggle (Both / Front / Back)
  document.querySelectorAll('.pill-btn[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => setBodyView(btn.dataset.view));
  });

  // EMG Guide Modal
  document.getElementById('btn-emg-guide')?.addEventListener('click', openEmgModal);
  document.getElementById('btn-close-emg')?.addEventListener('click', closeEmgModal);
  dom.emgModal.addEventListener('click', (e) => {
    if (e.target === dom.emgModal) closeEmgModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeEmgModal();
  });

  // Initial Render
  syncModeTabs();
  renderInspector();
  updateBodyHeatmap();

  // On stacked mobile layouts, gently scroll the newly selected muscle inspector into view
  if (window.innerWidth <= 1100 && preferredExerciseId !== '__init__') {
    dom.inspectorPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

init();
