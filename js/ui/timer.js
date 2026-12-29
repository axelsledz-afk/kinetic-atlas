/**
 * Minimal, drift-free workout timer supporting exercise-matched Rest and Hold countdowns.
 * Muted by default, with an opt-in gentle chime/haptic cue and 1-tap Hold -> Rest handoff.
 */
import { shortDur } from '../workout.js';

const PREP_SEC = 3;
const MIN_SEC = 5;
const MAX_SEC = 600;
const SOUND_KEY = 'ka_timer_sound';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clampSec = (v, fallback) => {
  const n = Number.isFinite(v) ? Math.round(v) : fallback;
  return Math.min(MAX_SEC, Math.max(MIN_SEC, n));
};
const fmtClock = (sec) => {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
};
const readSound = () => {
  try { return localStorage.getItem(SOUND_KEY) === '1'; }
  catch { return false; }
};
const writeSound = (on) => {
  try { localStorage.setItem(SOUND_KEY, on ? '1' : '0'); }
  catch { /* private mode */ }
};

export class WorkoutTimer {
  #onUpdate;
  #onComplete;
  #tickId = null;

  #active = false;
  #id = '';
  #name = '';
  #mod = 'strength';
  #mode = 'rest';
  #phase = 'idle';
  #remaining = 0;
  #total = 0;
  #prepRemaining = 0;
  #paused = false;
  #prepEnabled = true;
  #soundEnabled = readSound();
  #audioCtx = null;
  #restSeconds = 90;
  #holdSeconds = 30;

  #prepEndAt = 0;
  #runEndAt = 0;
  #pausedPrepMs = 0;
  #pausedRunMs = 0;
  #completedFired = false;

  constructor({ onUpdate = null, onComplete = null } = {}) {
    this.#onUpdate = typeof onUpdate === 'function' ? onUpdate : null;
    this.#onComplete = typeof onComplete === 'function' ? onComplete : null;
  }

  get state() {
    return {
      active: this.#active,
      id: this.#id,
      name: this.#name,
      mod: this.#mod,
      mode: this.#mode,
      phase: this.#phase,
      remaining: this.#remaining,
      total: this.#total,
      prepRemaining: this.#prepRemaining,
      paused: this.#paused,
      prepEnabled: this.#prepEnabled,
      soundEnabled: this.#soundEnabled,
      restSeconds: this.#restSeconds,
      holdSeconds: this.#holdSeconds,
    };
  }

  start(spec, { mode, prep } = {}) {
    if (!spec) return;
    this.#clearTick();

    const specMode = spec.mode === 'hold' ? 'hold' : 'rest';
    const nextMode = mode === 'rest' || mode === 'hold' ? mode : specMode;

    this.#id = spec.id || '';
    this.#name = spec.name || '';
    this.#mod = spec.mod || 'strength';
    this.#restSeconds = clampSec(spec.restSeconds ?? (specMode === 'rest' ? spec.seconds : 90), 90);
    this.#holdSeconds = clampSec(spec.holdSeconds ?? (specMode === 'hold' ? spec.seconds : 30), 30);

    if (typeof prep === 'boolean') this.#prepEnabled = prep;

    this.#mode = nextMode;
    const dur = nextMode === 'hold' ? this.#holdSeconds : this.#restSeconds;
    this.#active = true;
    this.#paused = false;
    this.#completedFired = false;
    this.#total = dur;
    this.#remaining = dur;

    const now = Date.now();
    if (nextMode === 'hold' && this.#prepEnabled) {
      this.#phase = 'prep';
      this.#prepRemaining = PREP_SEC;
      this.#prepEndAt = now + PREP_SEC * 1000;
      this.#runEndAt = this.#prepEndAt + dur * 1000;
    } else {
      this.#phase = 'run';
      this.#prepRemaining = 0;
      this.#prepEndAt = now;
      this.#runEndAt = now + dur * 1000;
    }
    this.#pausedPrepMs = 0;
    this.#pausedRunMs = 0;

    if (this.#soundEnabled) this.#unlockAudio();
    this.#startTick();
    this.#emitUpdate();
  }

  adjust(deltaSec) {
    if (!this.#active || !Number.isFinite(deltaSec) || !deltaSec) return;
    const now = Date.now();

    if (this.#phase === 'done') {
      if (deltaSec <= 0) return;
      const nextSec = clampSec(deltaSec, MIN_SEC);
      this.#phase = 'run';
      this.#prepRemaining = 0;
      this.#paused = false;
      this.#completedFired = false;
      this.#remaining = nextSec;
      this.#total = Math.max(this.#total, nextSec);
      this.#prepEndAt = now;
      this.#runEndAt = now + nextSec * 1000;
      this.#startTick();
      this.#emitUpdate();
      return;
    }

    if (this.#phase === 'prep') {
      const curRunMs = this.#paused ? this.#pausedRunMs : Math.max(0, this.#runEndAt - this.#prepEndAt);
      const nextMs = Math.min(MAX_SEC * 1000, Math.max(MIN_SEC * 1000, curRunMs + deltaSec * 1000));
      const nextSec = Math.ceil(nextMs / 1000);
      this.#remaining = nextSec;
      this.#total = nextSec;
      if (this.#paused) this.#pausedRunMs = nextMs;
      else this.#runEndAt = this.#prepEndAt + nextMs;
      this.#emitUpdate();
      return;
    }

    // phase === 'run'
    const curMs = this.#paused ? this.#pausedRunMs : Math.max(0, this.#runEndAt - now);
    const nextMs = Math.min(MAX_SEC * 1000, Math.max(MIN_SEC * 1000, curMs + deltaSec * 1000));
    const nextSec = Math.ceil(nextMs / 1000);
    this.#remaining = nextSec;
    if (nextSec > this.#total) this.#total = nextSec;
    if (this.#paused) this.#pausedRunMs = nextMs;
    else this.#runEndAt = now + nextMs;
    this.#emitUpdate();
  }

  togglePause() {
    if (!this.#active) return;

    // Clicking "Again" when finished restarts cleanly with current settings.
    if (this.#phase === 'done') {
      this.start({
        id: this.#id,
        name: this.#name,
        mod: this.#mod,
        mode: this.#mode,
        restSeconds: this.#restSeconds,
        holdSeconds: this.#holdSeconds,
      }, { mode: this.#mode, prep: this.#prepEnabled });
      return;
    }

    const now = Date.now();
    if (!this.#paused) {
      this.#pausedPrepMs = this.#phase === 'prep' ? Math.max(0, this.#prepEndAt - now) : 0;
      this.#pausedRunMs = Math.max(0, this.#runEndAt - Math.max(now, this.#prepEndAt));
      this.#paused = true;
      this.#clearTick();
    } else {
      this.#prepEndAt = now + this.#pausedPrepMs;
      this.#runEndAt = this.#prepEndAt + this.#pausedRunMs;
      this.#paused = false;
      this.#startTick();
    }
    this.#emitUpdate();
  }

  stop() {
    const wasActive = this.#active;
    this.#clearTick();
    this.#active = false;
    this.#paused = false;
    this.#phase = 'idle';
    this.#remaining = 0;
    this.#prepRemaining = 0;
    this.#completedFired = false;
    if (wasActive) this.#emitUpdate();
  }

  togglePrep() {
    this.#prepEnabled = !this.#prepEnabled;
    if (!this.#active) return;

    // Turning prep off while currently in the 3s prep immediately enters the hold countdown.
    if (!this.#prepEnabled && this.#phase === 'prep') {
      const now = Date.now();
      const runMs = this.#paused ? this.#pausedRunMs : Math.max(MIN_SEC * 1000, this.#runEndAt - this.#prepEndAt);
      this.#phase = 'run';
      this.#prepRemaining = 0;
      this.#remaining = Math.ceil(runMs / 1000);
      if (this.#paused) {
        this.#pausedPrepMs = 0;
        this.#pausedRunMs = runMs;
      } else {
        this.#prepEndAt = now;
        this.#runEndAt = now + runMs;
      }
    }
    this.#emitUpdate();
  }

  toggleSound() {
    this.#soundEnabled = !this.#soundEnabled;
    writeSound(this.#soundEnabled);
    if (this.#soundEnabled) this.#unlockAudio();
    this.#emitUpdate();
    return this.#soundEnabled;
  }

  switchMode(mode) {
    if (!this.#active) return;
    const target = mode === 'rest' || mode === 'hold' ? mode : (this.#mode === 'hold' ? 'rest' : 'hold');
    if (target === this.#mode) return;
    this.start({
      id: this.#id,
      name: this.#name,
      mod: this.#mod,
      mode: target,
      restSeconds: this.#restSeconds,
      holdSeconds: this.#holdSeconds,
    }, { mode: target, prep: this.#prepEnabled });
  }

  destroy() {
    this.#clearTick();
    this.#active = false;
    this.#paused = false;
    this.#phase = 'idle';
    this.#onUpdate = null;
    this.#onComplete = null;
  }

  renderHtml() {
    if (!this.#active) return '';
    const mode = this.#mode;
    const phase = this.#phase;
    const otherMode = mode === 'hold' ? 'rest' : 'hold';
    const phaseLbl = phase === 'prep' ? 'Get ready' : phase === 'done' ? 'Done' : mode === 'hold' ? 'Hold' : 'Rest';
    const clock = phase === 'prep' ? fmtClock(this.#prepRemaining) : phase === 'done' ? '00:00' : fmtClock(this.#remaining);
    const pct = phase === 'done'
      ? 1
      : phase === 'prep'
        ? Math.min(1, Math.max(0, (PREP_SEC - this.#prepRemaining) / PREP_SEC))
        : this.#total > 0
          ? Math.min(1, Math.max(0, 1 - this.#remaining / this.#total))
          : 0;
    const pauseLbl = phase === 'done' ? 'Again' : this.#paused ? 'Resume' : 'Pause';
    const pauseAria = phase === 'done'
      ? `Restart ${mode} timer`
      : this.#paused
        ? `Resume ${mode} timer`
        : `Pause ${mode} timer`;
    const restLbl = shortDur(this.#restSeconds);
    const showHandoff = mode === 'hold' && phase === 'done';
    const soundBtn = `<button type="button" class="timer-btn timer-snd" data-tact="sound" aria-pressed="${this.#soundEnabled}" aria-label="${this.#soundEnabled ? 'Mute timer chime' : 'Enable timer chime and vibration'}" title="${this.#soundEnabled ? 'Chime on' : 'Chime off'}"><svg class="i" aria-hidden="true"><use href="#i-${this.#soundEnabled ? 'sound' : 'sound-off'}"/></svg></button>`;

    return `<div class="timer" data-timer-mode="${mode}" data-timer-phase="${phase}" data-tm="${esc(this.#mod)}" role="region" aria-label="${esc(mode === 'hold' ? 'Hold timer' : 'Rest timer')}">
      <div class="timer-top">
        <div class="timer-meta">
          <button type="button" class="timer-pill" data-tact="mode" data-next-mode="${otherMode}" aria-label="Switch to ${otherMode} timer" title="Switch to ${otherMode} timer"><i class="mdot"></i><span>${phaseLbl}</span></button>
          <b class="timer-name">${esc(this.#name)}</b>
        </div>
        <output class="timer-clock" aria-live="off">${clock}</output>
      </div>
      <i class="timer-bar" aria-hidden="true" style="--p:${pct.toFixed(4)}"><u style="transform:scaleX(${pct.toFixed(4)})"></u></i>
      <div class="timer-acts">
        ${phase === 'done' ? '' : '<button type="button" class="timer-btn" data-tact="sub" aria-label="Subtract 15 seconds">−15s</button>'}
        <button type="button" class="timer-btn" data-tact="add" aria-label="Add 15 seconds">+15s</button>
        ${mode === 'hold' && phase !== 'done' ? `<button type="button" class="timer-btn timer-prep" data-tact="prep" aria-pressed="${this.#prepEnabled}" aria-label="3 second preparation countdown">3s prep</button>` : ''}
        ${soundBtn}
        <button type="button" class="timer-btn ${showHandoff ? 'timer-again' : 'timer-main'}" data-tact="pause" aria-label="${pauseAria}">${pauseLbl}</button>
        ${showHandoff ? `<button type="button" class="timer-btn timer-main timer-handoff" data-tact="handoff-rest" aria-label="Start ${esc(restLbl)} rest timer">Rest ${esc(restLbl)}</button>` : ''}
        <button type="button" class="timer-x" data-tact="stop" aria-label="Close timer"><svg class="i" aria-hidden="true"><use href="#i-x"/></svg></button>
      </div>
    </div>`;
  }

  #unlockAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!this.#audioCtx) this.#audioCtx = new AC();
      if (this.#audioCtx.state === 'suspended') this.#audioCtx.resume().catch(() => {});
    } catch { /* ignore unavailable Web Audio */ }
  }

  #chime() {
    if (!this.#soundEnabled) return;
    try { navigator.vibrate?.(80); } catch { /* ignore unsupported vibrate */ }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!this.#audioCtx) this.#audioCtx = new AC();
      const ctx = this.#audioCtx;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.46);
    } catch { /* ignore audio errors */ }
  }

  #startTick() {
    this.#clearTick();
    this.#tickId = setInterval(() => this.#tick(), 100);
  }

  #clearTick() {
    if (this.#tickId !== null) {
      clearInterval(this.#tickId);
      this.#tickId = null;
    }
  }

  #tick() {
    if (!this.#active || this.#paused || this.#phase === 'done') return;
    const now = Date.now();
    const prevPhase = this.#phase;
    const prevRem = this.#remaining;
    const prevPrep = this.#prepRemaining;

    if (now < this.#prepEndAt) {
      this.#phase = 'prep';
      this.#prepRemaining = Math.max(1, Math.ceil((this.#prepEndAt - now) / 1000));
    } else if (now < this.#runEndAt) {
      this.#phase = 'run';
      this.#prepRemaining = 0;
      this.#remaining = Math.max(1, Math.ceil((this.#runEndAt - now) / 1000));
    } else {
      this.#phase = 'done';
      this.#prepRemaining = 0;
      this.#remaining = 0;
      this.#clearTick();
    }

    const changed = this.#phase !== prevPhase || this.#remaining !== prevRem || this.#prepRemaining !== prevPrep;
    if (changed) this.#emitUpdate();

    if (this.#phase === 'done' && !this.#completedFired) {
      this.#completedFired = true;
      this.#chime();
      this.#onComplete?.(this.state);
    }
  }

  #emitUpdate() {
    this.#onUpdate?.(this.state);
  }
}
