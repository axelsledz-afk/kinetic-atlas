/**
 * Player: puts an exercise on the stage and plays it.
 *
 * It owns the equipment, the rhythm of the repetition, the live tension that
 * makes the muscles glow, the close-up camera and the force drawing.
 */
import { Box3, Vector3 } from 'three';
import { Kit, MAT } from './kit.js';
import { clamp, lerp } from './moves.js';
import { analyse, at as curve, leverArm, sides } from './tension.js';
import * as press from './moves-press.js';
import * as pull from './moves-pull.js';
import * as arms from './moves-arms.js';
import * as legs from './moves-legs.js';
import * as core from './moves-core.js';
import * as more from './moves-more.js';
import * as modalMoves from './moves-modal.js';
import * as mobilityMoves from './moves-mobility.js';
import { MODALITIES, PLYO_PHASES } from '../data/modalities.js';

const MOVES = { ...press, ...pull, ...arms, ...legs, ...core, ...more, ...modalMoves, ...mobilityMoves };
modalMoves.setMoveRegistry(MOVES);
const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), D = Math.PI / 180;
const ease = (u) => u * u * (3 - 2 * u), inv = (y) => 0.5 - Math.sin(Math.asin(clamp(1 - 2 * y, -1, 1)) / 3);
const PHASE_LABELS = PLYO_PHASES || ['Load', 'Take-off', 'Flight', 'Land'];

/** Defensive normalization for any legacy modal exercise args calling core patterns. */
function normArgs(kind, raw = {}) {
  const a = { ...raw };
  if (kind === 'ohp' && a.push > 0.3) a.push = 0.09;
  if (kind === 'calfRaise' && a.kind === 'one') a.kind = 'single';
  if (kind === 'arc' && a.side !== undefined && a.one === undefined) { a.one = true; delete a.side; }
  if (kind === 'curl' && a.hammer && a.roll === undefined) { a.roll = 90; a.u = a.u || [[0.21, -1, 0], [0.10, -1, 0.08]]; }
  return a;
}

/** Muscles that lie under others, and what has to turn see-through to show them. */
export const COVERED = {
  'rotator-cuff': ['rear-delts', 'side-delts', 'mid-traps', 'lower-traps', 'upper-traps'], brachialis: ['biceps-long', 'biceps-short'], 'calves-soleus': ['calves-gastroc'],
  'hip-flexors': ['upper-abs', 'lower-abs', 'obliques'], 'glute-med': ['glute-max'], 'lower-back': ['lats', 'mid-traps', 'lower-traps'], serratus: ['lats', 'mid-lower-chest'], neck: ['upper-traps'],
};
/** Curled up on the knees the abs are hidden behind arms and thighs: look at them from the side, through the obliques. */
const CURLED = /^(cableCrunch|reverseCrunch)$/;
export const ghostFor = (id, kind = '') => { const c = COVERED[id] || (CURLED.test(kind) && /-abs$/.test(id) ? ['obliques'] : null); return c ? (app, name) => c.includes(app) || (id === 'lower-back' && /fascia|serratus posterior/i.test(name)) : null; };

export class Player {
  constructor(stage, body, overlay) {
    this.stage = stage; this.body = body; this.o = overlay; this.ex = null; this.speed = 1; this.playing = false; this.show = { forces: true, cues: false, zoom: false }; this.active = 0; this.p = 0; this.seg = 0; this.u = 0; this.wait = 0; this.live = {}; this.off = []; this.goalOff = null; this.spotKey = '';
    this.liveMode = 'rep'; this.phases = null; this.viewCache = new Map(); this.fadeTarget = 0; this.fadeVal = 0; this.mobSweep = null;
    this.lines = [0, 1].map(() => Array.from({ length: 24 }, () => V())); this.lv = { J: V(), F: V(), len: 0 }; stage.tickers.add((dt) => this.#tick(dt));
  }
  load(ex, { snap = true } = {}) {
    this.unload(); this.goalOff = null; this.spotKey = ''; if (this.o) this.o.last = {};
    const kit = this.kit = new Kit(); kit.rig = this.body.rig;
    const kind = ex.move[0], args = normArgs(kind, ex.move[1] || {});
    let mv = MOVES[kind](kit, args);
    const mod = ex.mod || 'strength';
    // Guarantee every isometric exercise is rock-solid static with gentle ribcage breathing only
    if (mod === 'iso' && !mv.iso) mv = modalMoves.wrapStaticIso(mv, mv.still ? 0.5 : 0.96);
    // If a ping-pong mobility stretch is flagged liveMode:'static' (sustained PAILs/RAILs end-range hold),
    // keep it seamlessly at end-range with gentle breath oscillation so continuous looping never snaps.
    if (mod === 'mobility' && ex.liveMode === 'static' && !mv.still && !mv.oneWay && !mv.continuous) {
      const inner = mv;
      const endP = (p) => lerp(0.86, 1.0, 0.5 - 0.5 * Math.cos((p >= 1 ? 0 : p) * Math.PI * 2));
      mv = {
        ...inner,
        still: true,
        continuous: true,
        pose: (p) => inner.pose(endP(p)),
        sync: inner.sync ? (rig, p) => inner.sync(rig, endP(p)) : undefined,
        load: (rig, p) => inner.load(rig, endP(p)),
      };
    }
    this.mv = mv; kit.bake(); this.stage.scene.add(kit.root); this.ex = ex;

    this.body.rig.solve(mv.pose(0)); this.body.setTension({});
    this.a = analyse(ex, mv, this.body.rig, this.body); this.main = this.a.main; this.muscle = this.main;

    const alt = mv.swap || (kind === 'twist' && !mv.cam);
    this.liveMode = ex.liveMode || (mod === 'iso' ? 'static' : mod === 'plyo' ? 'phase' : (mod === 'stab' || mod === 'mobility') ? (mv.still ? 'static' : 'control') : 'rep');
    this.isStill = this.liveMode === 'static' || !!mv.still || (mod === 'strength' && mv.joint === 'spine' && /^plank$/.test(kind));
    this.isWalk = !!mv.walk; this.alt = !!alt; this.stretch = mv.stretch ? 1 : 0;
    this.mod = MODALITIES[mod] || MODALITIES.strength;
    this.oneWay = !!mv.oneWay || this.liveMode === 'static';
    this.continuous = !!mv.continuous || this.liveMode === 'static';
    this.linear = !!mv.linear;
    this.twoStride = !!mv.twoStride;
    this.body.shared.uIsoPulse.value = mod === 'iso' ? 1 : 0;
    this.body.shared.uMobStretch.value = mod === 'mobility' ? 1 : 0;

    // 4-phase timeline metadata for Plyometrics (Load -> Take-off -> Flight -> Land)
    if (this.liveMode === 'phase') {
      const pts = mv.phases || [0.0, 0.24, 0.42, 0.72];
      const scale = this.twoStride ? 0.5 : 1.0;
      this.phases = PHASE_LABELS.map((label, i) => {
        const start = pts[i] * scale;
        const end = (i < 3 ? pts[i + 1] : 1.0) * scale;
        const mid = i === 0 ? lerp(start, end, 0.55) : i === 2 ? lerp(start, end, 0.50) : lerp(start, end, 0.45);
        return { index: i, label, start, end, mid };
      });
    } else {
      this.phases = null;
    }

    // Modality-calibrated tempo & seamless looping
    if (this.liveMode === 'static') {
      this.gap = 0;
      this.dur = [4.4, 4.4];
    } else if (this.oneWay) {
      const d = mv.dur || (mod === 'mobility' ? 4.8 : mv.fastLoop ? 1.15 : 1.85);
      this.gap = this.continuous ? 0 : (mv.gap ?? (mod === 'mobility' ? 0.35 : 0.14));
      this.dur = [d, d];
    } else if (this.isWalk) {
      this.gap = 0;
      this.dur = [0.6, 0.6];
    } else if (mod === 'mobility') {
      this.gap = mv.gap ?? 0.45;
      this.dur = mv.dur ? (Array.isArray(mv.dur) ? mv.dur : [mv.dur, mv.dur]) : [3.0, 2.8];
    } else if (mod === 'plyo') {
      const d = mv.dur || (alt ? 1.35 : 0.96);
      this.gap = mv.gap ?? (alt ? 0.08 : 0.20);
      this.dur = alt ? [d, d] : this.stretch ? [0.80, 0.96] : [0.96, 0.80];
    } else if (mod === 'stab') {
      this.gap = alt ? 0.18 : 0.35;
      this.dur = alt ? [2.15, 2.15] : this.stretch ? [2.45, 2.0] : [2.0, 2.45];
    } else {
      // Strength (Claude's exact original timing)
      this.gap = this.isStill ? 0.05 : alt ? 0.12 : 0.3;
      this.dur = this.isStill ? [2.8, 2.8] : alt ? [1.2, 1.2] : this.stretch ? [2.0, 1.15] : [1.15, 2.0];
    }

    this.seg = 0; this.u = 0; this.wait = this.continuous ? 0 : mod === 'plyo' ? 0.12 : mod === 'mobility' ? 0.35 : 0.30; this.p = 0; this.tween = null; this.dirty = true;
    kit.root.updateMatrixWorld(true); this.kitBox = new Box3().setFromObject(kit.root); this.#side();
    this.mobSweep = mod === 'mobility' ? this.#sampleSweep() : null;
    this.stage.fitShadow?.(this.a.box); this.stage.markShadow?.();
    this.frame({ snap }); this.#tick(0); return this;
  }
  unload() { if (!this.ex) return; this.setZoom(false, { quiet: true }); this.fadeTarget = 0; this.fadeVal = 0; setFadeAlpha(0); this.body.shared.uIsoPulse.value = 0; this.body.shared.uMobStretch.value = 0; this.mobSweep = null; this.stage.scene.remove(this.kit.root); this.kit.dispose(); this.ex = this.kit = this.mv = this.a = this.phases = null; this.playing = false; this.stage.active = false; this.o?.begin(); this.o.hits = []; }

  // ---- time & plyo phase ----
  play() { if (!this.ex) return; this.playing = true; this.tween = null; this.stage.active = true; this.onState?.(); }
  pause() { this.playing = false; this.stage.active = !!this.tween; this.onState?.(); }
  toggle() { if (this.playing) this.pause(); else this.play(); }
  /** 0 = stretched, 1 = shortened. */
  get x() { return this.stretch ? 1 - this.p : this.p; }
  toP(x) { return this.stretch ? 1 - x : x; }
  /** Active plyometric phase descriptor { index: 0..3, label, p, progress } or null. */
  get phase() {
    if (this.liveMode !== 'phase' || !this.phases) return null;
    const c = this.twoStride ? (this.p >= 0.5 ? this.p - 0.5 : this.p) : (this.alt && !this.oneWay && this.seg === 1) ? 1 - this.p : this.p;
    let idx = 0;
    for (let i = 3; i >= 0; i--) { if (c >= this.phases[i].start - 1e-4) { idx = i; break; } }
    const ph = this.phases[idx];
    const span = Math.max(1e-4, ph.end - ph.start);
    return { index: idx, label: ph.label, p: clamp(c), progress: clamp((c - ph.start) / span) };
  }
  seek(p) {
    this.pause(); this.tween = null;
    if (this.liveMode === 'phase' && this.alt && !this.oneWay) this.seg = 0;
    this.p = clamp(p); this.#sync(); this.dirty = true; this.stage.invalidate(2);
  }
  /** Glide to a phase and stop there. */
  glide(p) {
    this.playing = false;
    if (this.liveMode === 'phase' && this.alt && !this.oneWay) this.seg = 0;
    this.tween = { a: this.p, b: clamp(p), t: 0, d: 0.22 + 0.45 * Math.abs(this.p - p) }; this.stage.active = true; this.onState?.();
  }
  #sync() {
    this.u = (this.oneWay || this.linear) ? (this.seg && !this.oneWay ? 1 - this.p : this.p) : inv(this.seg ? 1 - this.p : this.p);
    this.wait = 0;
  }
  #tick(dt) {
    if (!this.ex) return;
    if (this.tween) {
      const w = this.tween; w.t = Math.min(1, w.t + dt / w.d); this.p = lerp(w.a, w.b, ease(w.t)); this.dirty = true;
      if (w.t >= 1) { this.tween = null; this.#sync(); this.stage.active = false; this.stage.invalidate(3); }
    } else if (this.playing) {
      const k = dt * this.speed;
      if (this.wait > 0) {
        this.wait -= k;
        if (this.wait <= 0 && this.oneWay && this.p >= 0.99) { this.p = 0; this.u = 0; }
      } else if (this.oneWay) {
        this.u += k / this.dur[0];
        if (this.continuous) {
          this.u %= 1;
          this.p = this.u;
        } else if (this.u >= 1) {
          this.u = 0; this.p = 1; this.wait = this.gap;
        } else {
          this.p = this.u;
        }
      } else {
        this.u += k / this.dur[this.seg];
        if (this.u >= 1) {
          this.u = 0; this.seg ^= 1; this.wait = this.gap; this.p = this.seg;
        } else {
          const e = this.linear ? this.u : ease(this.u);
          this.p = this.seg ? 1 - e : e;
        }
      }
      this.dirty = true;
    }
    const s = this.body.shared;
    if (this.show.zoom || this.ex.mod === 'iso') { s.uTime.value += dt * (this.playing ? this.speed : 0.35); this.stage.invalidate(1); }
    if (Math.abs(this.fadeTarget - this.fadeVal) > 0.002) {
      this.fadeVal += (this.fadeTarget - this.fadeVal) * (dt > 0 ? Math.min(1, dt * 11) : 1);
      if (Math.abs(this.fadeTarget - this.fadeVal) < 0.008) this.fadeVal = this.fadeTarget;
      setFadeAlpha(this.fadeVal);
      this.stage.invalidate(2);
    }
    if (this.dirty) { this.dirty = false; this.#pose(); }
  }
  #pose() {
    const { ex, mv, p, body } = this, rig = body.rig; rig.solve(mv.pose(p)); mv.sync?.(rig, p); const map = {};
    const isStab = ex.mod === 'stab', isMob = ex.mod === 'mobility', isStatic = this.liveMode === 'static';
    for (const m in this.a.m) {
      let v;
      if (isStatic) {
        v = ex.load[m] ? ex.load[m] / 100 : curve(this.a.m[m].T, 0.5);
      } else if (isMob) {
        // Calm, jitter-free glow scaled cleanly from ex.load with smooth ROM progression
        const score = ex.load[m] ? ex.load[m] / 100 : curve(this.a.m[m].T, p);
        const romMod = this.oneWay ? (0.86 + 0.14 * (0.5 - 0.5 * Math.cos((p >= 1 ? 0 : p) * Math.PI * 2))) : lerp(0.78, 1.0, p);
        v = score * romMod;
      } else {
        v = curve(this.a.m[m].T, p);
      }
      // Gently co-illuminate assisting stabilizers & active-control synergists on the 3D body
      if (isStab && m !== this.main && v > 0.22) v = Math.min(1, v * 1.10);
      else if (isMob && m !== this.main && v > 0.18) v = Math.min(1, v * 1.12);
      this.live[m] = v;
      const s = sides(v, m, mv, p, ex);
      map[m] = Array.isArray(s) ? s.map(glow) : glow(s);
    }
    body.setTension(map); body.update(); this.stage.markShadow?.(); if (this.show.zoom) this.#follow(); this.stage.invalidate(2); this.onFrame?.(this);
  }
  /** Current length of the followed muscle: 0 = its longest point in this repetition, 1 = its shortest. */
  get stretchNow() { const l = this.a.m[this.muscle]?.len; if (!l) return { rel: 0.5, pct: 100 }; let lo = 9, hi = 0; for (const v of l) { if (v < lo) lo = v; if (v > hi) hi = v; } const v = curve(l, this.p); return { rel: hi - lo < 0.01 ? 0.5 : (hi - v) / (hi - lo), pct: Math.round(v * 100), lo: Math.round(lo * 100), hi: Math.round(hi * 100) }; }

  // ---- camera ----
  #side() { const y = this.ex.view[0]; this.near = this.mv.side ?? (y >= 0 && y < 180 ? 0 : 1); }
  /** Fit figure and equipment in view from the exercise's own angle (or another one). */
  frame({ yaw = this.ex.view[0], pitch = this.ex.view[1], snap = false, keepHome = false } = {}) {
    const y = yaw * D, q = pitch * D, r = V(Math.cos(y), 0, -Math.sin(y)), f = V(Math.sin(y) * Math.cos(q), Math.sin(q), Math.cos(y) * Math.cos(q)), u = V().crossVectors(f, r), st = this.stage;
    const pts = this.a.box.concat(this.a.path), e = st.edges(pts, r, u, f, 0.07), b = this.kitBox; if (!b.isEmpty()) { const c = []; for (let i = 0; i < 8; i++) c.push(V(i & 1 ? b.min.x : b.max.x, i & 2 ? b.min.y : b.max.y, i & 4 ? b.min.z : b.max.z)); const k = st.edges(c, r, u, f, 0), w = st.mobile ? 0.1 : 0.28; for (let i = 0; i < 4; i++) e[i] += Math.max(0, k[i] - e[i]) * w; }
    let near = -9, far = 9; for (const v of this.a.box) { const k = v.dot(f); near = Math.max(near, k); far = Math.min(far, k); } const { depth, t } = st.settle(e, r, u), mid = (near + far) / 2;
    const mod = this.mod || MODALITIES.strength;
    let dist = (depth - mid) * mod.camMult;
    t.addScaledVector(f, mid);
    // Gentle focus mode for Isometrics: subtly bias toward target muscle without EVER cropping head, hands, or feet
    if (this.ex?.mod === 'iso' && this.main) {
      const fitDist = Math.max(dist, depth - mid);
      const loc = this.body.locate(this.main, this.near);
      if (loc) {
        const shift = loc.c.clone().sub(t);
        t.addScaledVector(shift, 0.08);
        dist = Math.max(fitDist * 1.12, fitDist + shift.length() * 0.25);
      } else {
        dist = fitDist * 1.10;
      }
    }
    const target = { yaw, pitch, dist: Math.min(8.8, dist), t };
    this.view = [yaw, pitch];
    if (!keepHome || !this.home) this.home = target;
    if (!this.show.zoom) this.stage.go(target, { snap, speed: 4.2 });
    this.#side(); if (yaw !== this.ex.view[0] && this.mv.side === undefined) this.near = ((yaw % 360) + 360) % 360 < 180 ? 0 : 1; this.dirty = true;
  }
  /** Smoothly reset camera to exercise home view or snap to front/side/rear preset. */
  snapView(mode = 'home', { snap = false } = {}) {
    if (!this.ex || !this.home) return;
    if (this.show.zoom) this.setZoom(false, { quiet: true });
    if (mode === 'front') { this.frame({ yaw: 0, pitch: 8, snap, keepHome: true }); return; }
    if (mode === 'side') { this.frame({ yaw: 90, pitch: 7, snap, keepHome: true }); return; }
    if (mode === 'rear') { this.frame({ yaw: 180, pitch: 9, snap, keepHome: true }); return; }
    this.view = [this.home.yaw, this.home.pitch];
    this.#side();
    this.stage.go(this.home, { snap, speed: 4.5 });
    this.dirty = true;
    this.stage.invalidate(4);
  }
  /** Close-up of one muscle; the camera travels along with it. */
  setZoom(on, { muscle = this.muscle, quiet = false } = {}) {
    const s = this.body.shared; this.muscle = on ? muscle : this.main; this.show.zoom = !!on; s.uZoom.value = on ? 1 : 0; s.uMute.value = on ? 0.15 : this.ex ? 0.5 : s.uMute.value;
    this.fadeTarget = on ? 1 : 0;
    if (quiet) { this.fadeVal = this.fadeTarget; setFadeAlpha(this.fadeVal); }
    if (!this.ex) return;
    this.body.setGhost(on ? ghostFor(this.muscle, this.ex.move[0]) : null);
    if (on) {
      const best = this.#bestView(this.muscle); this.zs = this.near = best.side; this.zc = best.t.clone(); this.zoomView = best;
      this.stage.go({ yaw: best.yaw, pitch: best.pitch, dist: best.dist, t: best.t }, { speed: 4 });
    } else if (!quiet) { this.#side(); this.stage.go(this.home, { speed: 4.2 }); }
    this.dirty = true; this.stage.invalidate(4);
  }
  /** Try many angles in small test renders and keep the one that shows most of the muscle, at both ends of the movement. */
  #bestView(id) {
    const key = `${this.ex.id}:${id}`, cached = this.viewCache.get(key);
    if (cached) {
      const loc = this.body.locate(id, cached.side);
      return { ...cached, t: loc ? loc.c.clone() : V() };
    }
    const { mv, body, stage: st, a } = this, rig = body.rig, keep = this.p, one = mv.side !== undefined && !mv.both, s = one ? mv.side : 0, y0 = this.view[0], pk = a.m[id]?.peak ?? 0.5, ph = [pk, pk > 0.5 ? 0 : 1], list = [], pts = [];
    const pose = (p) => { rig.solve(mv.pose(p)); mv.sync?.(rig, p); body.measure([id]); body.boneTex.needsUpdate = true; body.partTex.needsUpdate = true; }, parts = body.muscles[id].parts, l = { c: V(), n: V() }, sum = [], got = [[], []];
    for (const q of [-4, 16, 40]) for (let y = 0; y < 360; y += 30) list.push({ yaw: y, pitch: q, dist: 1, t: l.c });
    for (const p of [0, 0.5, 1]) { pose(p); body.locate(id, s, l.c, l.n); body.extent(id, s, (v) => pts.push(v.sub(l.c))); } let R = 0; for (const v of pts) R = Math.max(R, v.length()); for (const c of list) c.dist = (R + 0.03) / Math.tan(13 * D) + 0.1;
    ph.forEach((p, k) => { pose(p); body.locate(id, s, l.c, l.n); st.survey(body, parts, s, list).forEach((r, i) => { got[k][i] = r.seen - 0.35 * Math.min(r.open, 120); }); });
    for (let i = 0; i < list.length; i++) sum[i] = 0.65 * Math.min(got[0][i], got[1][i]) + 0.35 * (got[0][i] * 0.6 + got[1][i] * 0.4);
    const n = 12, sm = sum.map((v, i) => { const r = Math.floor(i / n) * n, c = i - r; return v * 0.6 + (sum[r + (c + 1) % n] + sum[r + (c + n - 1) % n]) * 0.2; }), top = Math.max(...sm, 1); let best = null;
    for (let i = 0; i < sm.length; i++) for (const m of one ? [1] : [1, -1]) { const yaw = list[i].yaw * m, d = Math.abs(((yaw - y0) % 360 + 540) % 360 - 180) / 180, sc = sm[i] / top - 0.22 * d - [0.1, 0, 0.05][Math.floor(i / n)]; if (!best || sc > best.sc) best = { sc, yaw, pitch: list[i].pitch, side: m < 0 ? 1 : s }; }
    pose(keep); body.locate(id, best.side, l.c, l.n); const y = best.yaw * D, q = best.pitch * D, r = V(Math.cos(y), 0, -Math.sin(y)), f = V(Math.sin(y) * Math.cos(q), Math.sin(q), Math.cos(y) * Math.cos(q)), u = V().crossVectors(f, r); if (best.side !== s) for (const v of pts) v.x *= -1;
    const e = st.edges(pts, r, u, f, 0.035), dist = clamp(Math.max(...e), 0.62, 2.5);
    const res = { ...best, dist, t: l.c.clone() };
    this.viewCache.set(key, { sc: res.sc, yaw: res.yaw, pitch: res.pitch, side: res.side, dist: res.dist });
    return res;
  }
  #follow() { const l = this.body.locate(this.muscle, this.zs), d = l.c.clone().sub(this.zc); this.zc.copy(l.c); this.stage.goal.t.add(d); this.stage.view.t.add(d); }

  /** Primary biomechanical joint triplet (pivot J, proximal A, distal B) for ROM/Hold arc overlays. */
  #jointTriplet(rig, joint, sd) {
    switch (joint) {
      case 'knee': return { J: rig.joint('knee', sd).clone(), A: rig.joint('hip', sd).clone(), B: rig.joint('ankle', sd).clone() };
      case 'hip': return { J: rig.joint('hip', sd).clone(), A: rig.joint('thoracic').clone(), B: rig.joint('knee', sd).clone() };
      case 'ankle': return { J: rig.joint('ankle', sd).clone(), A: rig.joint('knee', sd).clone(), B: rig.joint('toes', sd).clone() };
      case 'elbow': return { J: rig.joint('elbow', sd).clone(), A: rig.joint('shoulder', sd).clone(), B: rig.joint('wrist', sd).clone() };
      case 'wrist': return { J: rig.joint('wrist', sd).clone(), A: rig.joint('elbow', sd).clone(), B: rig.grip(sd).g.clone() };
      case 'neck': return { J: rig.joint('neck').clone(), A: rig.joint('thoracic').clone(), B: rig.joint('head').clone() };
      case 'spine': return { J: rig.joint('pelvis').clone(), A: rig.joint('knee', sd).clone(), B: rig.joint('thoracic').clone() };
      case 'shoulder':
      case 'scap':
      default: return { J: rig.joint('shoulder', sd).clone(), A: rig.joint('pelvis').clone(), B: rig.joint('elbow', sd).clone() };
    }
  }
  /** Sample swept distal bone directions over p ∈ [0, 1] for Mobility ROM fan overlay. */
  #sampleSweep() {
    const joint = this.a.m[this.main]?.joint || 'hip', sd = this.near, rig = this.body.rig, dirs = [];
    for (let i = 0; i <= 12; i++) {
      rig.solve(this.mv.pose(i / 12));
      const { J, B } = this.#jointTriplet(rig, joint, sd);
      const d = B.sub(J);
      if (d.lengthSq() > 1e-6) dirs.push(d.normalize());
    }
    rig.solve(this.mv.pose(0));
    return { joint, sd, dirs };
  }
  /** Build live Mobility violet ROM arc or Isometric amber Hold Angle arc. */
  #jointArc(rig, sd, isMob, isIso) {
    if (!isMob && !isIso) return null;
    const joint = this.a.m[this.main]?.joint || 'hip';
    const { J, A, B } = this.#jointTriplet(rig, joint, sd);
    const u = A.clone().sub(J), v = B.clone().sub(J);
    if (u.lengthSq() < 1e-6 || v.lengthSq() < 1e-6) return null;
    const deg = Math.round(Math.acos(clamp(u.normalize().dot(v.normalize()), -1, 1)) * 180 / Math.PI);
    if (deg < 10 || deg > 174) return null;
    if (isMob) {
      const sweepPts = this.mobSweep && this.mobSweep.sd === sd && this.mobSweep.dirs.length > 2
        ? this.mobSweep.dirs.map((d) => J.clone().addScaledVector(d, 0.36))
        : null;
      return { J, A, B, sweepPts, text: `ROM ${deg}°`, color: this.mod.hex };
    }
    return { J, A, B, text: `Hold ${deg}°`, color: this.mod.hex };
  }

  // ---- drawing on top ----
  draw() {
    const o = this.o; o.begin(); if (!this.ex) return; const { mv, ex, p, body } = this, rig = body.rig;
    if (this.show.forces) {
      const L = mv.load(rig, p), sd = this.near, far = L.both && sd === 1, m = this.muscle, dir = L.dir.clone().normalize(), arrows = [], len = this.show.zoom ? 0.2 : 0.34;
      if (L.ground) { const c = rig.joint('pelvis').lerp(rig.joint('thoracic'), 0.55); arrows.push([c, c.clone().add(V(0, -len, 0))]); }
      else { const a = far ? V(-L.at.x, L.at.y, L.at.z) : L.at.clone(), d = far ? V(-dir.x, dir.y, dir.z) : dir; arrows.push([a, a.clone().addScaledVector(d, len)]); if (L.both) { const e = V(-a.x, a.y, a.z), g = V(-d.x, d.y, d.z); arrows.push([e, e.clone().addScaledVector(g, len)]); } }
      const LL = far ? { ...L, at: V(-L.at.x, L.at.y, L.at.z), dir: V(-dir.x, dir.y, dir.z) } : { ...L, dir }; leverArm(ex, mv, rig, LL, m, sd, this.lv); const q = this.lv.F.clone().sub(LL.at), off = q.addScaledVector(LL.dir, -q.dot(LL.dir)).length();
      const n = body.line(m, sd, this.lines[0]), v = this.live[m] ?? 0;

      // Contact-gated Ground/Wall/Impulse Reaction Force vector for Plyometrics (NEVER floats in mid-air!)
      const grf = [];
      let grfLabel = 'GRF';
      if (ex.mod === 'plyo' && !this.show.zoom) {
        let g = typeof mv.grfAt === 'function' ? mv.grfAt(p) : null;
        if (!g) {
          const knd = ex.move[0];
          const w = Math.sin(clamp(p) * Math.PI);
          if (knd === 'swing' && p >= 0.10 && p <= 0.65) g = { strength: Math.sin(clamp((p - 0.10) / 0.55) * Math.PI) * 0.92, side: 'both', y: 0, dir: [0, 0.92, 0.39] };
          else if (knd === 'ohp' && p >= 0.05 && p <= 0.50) g = { strength: Math.sin(clamp((p - 0.05) / 0.45) * Math.PI) * 0.92, side: 'both', y: 0, dir: [0, 1, 0] };
          else if (knd === 'climber') g = { strength: 0.45 + 0.50 * w, side: p < 0.5 ? 0 : 1, y: 0, dir: [0, 0.45, 0.89], label: 'Drive' };
          else if (knd === 'vup' && p >= 0.12 && p <= 0.78) g = { strength: Math.sin(clamp((p - 0.12) / 0.66) * Math.PI) * 0.85, at: rig.joint('pelvis').clone(), dir: [0, 1, 0], label: 'Drive' };
        }
        if (g && g.strength > 0.08) {
          const impLen = 0.22 + 0.32 * g.strength;
          const surfaceY = g.y ?? 0;
          const gDir = g.dir ? V(g.dir[0], g.dir[1], g.dir[2]).normalize() : V(0, 1, 0);
          if (g.label) grfLabel = g.label;
          if (g.at) {
            const origin = Array.isArray(g.at) ? V(g.at[0], g.at[1], g.at[2]) : g.at.clone();
            grf.push([origin, origin.clone().addScaledVector(gDir, impLen * 0.85)]);
          } else if (g.feet === 'hands') {
            const sideIdx = g.side === 0 || g.side === 1 ? g.side : sd;
            const h = rig.grip(sideIdx).g.clone();
            const origin = V(g.x ?? h.x, g.y ?? h.y, g.z ?? h.z);
            grf.push([origin, origin.clone().addScaledVector(gDir, impLen * 0.85)]);
          } else if (g.feet === 'head') {
            const h = rig.joint('head').clone();
            grf.push([h, h.clone().addScaledVector(gDir, impLen * 0.72)]);
          } else {
            const sideIdx = g.side === 0 || g.side === 1 ? g.side : sd;
            const ank = rig.joint('ankle', sideIdx).clone();
            const toe = rig.joint('toes', sideIdx).clone();
            // Place cleanly at the ground contact under the near foot, nudged slightly outward so it never collides with shin/center labels
            const origin = V(lerp(ank.x, toe.x, 0.45) + (sideIdx === 0 ? 0.055 : -0.055), surfaceY, lerp(ank.z, toe.z, 0.45));
            grf.push([origin, origin.clone().addScaledVector(gDir, impLen)]);
          }
        }
      }

      const isIso = ex.mod === 'iso' || this.mod?.hidePath;
      const isStab = ex.mod === 'stab';
      const isMob = ex.mod === 'mobility';
      const isUnloadedMob = isMob && !/band|dumbbell|kettlebell|barbell|plate|cable|stick|dowel/i.test(ex.gear || '');
      const jointArc = !this.show.zoom ? this.#jointArc(rig, sd, isMob, ex.mod === 'iso') : null;
      const pullLabel = isIso ? 'Muscle & tendon hold' : isStab ? 'Stabilizing pull' : isMob ? 'Active ROM & stretch' : ex.mod === 'plyo' ? 'Elastic drive' : 'Muscle pull';
      const loadLabel = isIso ? 'Static resistance' : loadName(ex, L);
      o.forces({ at: LL.at, arrows: this.show.zoom && ex.move[0] !== 'wristCurl' ? arrows.slice(0, 1) : arrows, grf, grfLabel, jointArc, hideLoad: isUnloadedMob, stabAt: isStab ? rig.joint('pelvis').clone() : null, near: off < 0.06, name: loadLabel, path: this.show.zoom || this.isStill || this.isWalk || isIso ? null : this.a.path, J: this.lv.J, F: this.lv.F, len: L.brace ? 0 : this.lv.len, lines: n > 1 ? [this.lines[0].slice(0, n)] : [], tension: v, muscle: pullLabel, close: this.show.zoom }, !this.show.cues);
    }
    if (this.show.cues && !this.show.zoom) { this.#spots(); o.cues(ex.cues.map((c, i) => ({ n: i + 1, at: this.anchor(c.at), off: this.off[i] })), this.active); } else { o.hits = []; this.spotKey = ''; }
  }
  /** Keep every number at a free spot beside the body: chosen again only when the view changes, so they hold still during a repetition. */
  #spots() {
    const st = this.stage, v = st.view, now = performance.now(), key = [v.yaw / 5, v.pitch / 5, v.dist * 6, st.size.x, st.size.y].map(Math.round).join(); if (key === this.spotKey && this.goalOff) { this.#ease(); return; }
    if (this.spotKey && now - (this.spotT || 0) < 120) { this.#ease(); st.invalidate(1); return; } const { mv, body, ex } = this, rig = body.rig, first = !this.spotKey, J = (n, s) => rig.joint(n, s);
    const frames = [0, 0.5, 1].map((p) => { rig.solve(mv.pose(p)); mv.sync?.(rig, p); body.measure(['mid-lower-chest', 'upper-abs', 'mid-traps', 'lower-back']); const S = [[J('pelvis'), J('thoracic'), 0.15], [J('thoracic'), J('neck'), 0.16], [J('neck'), J('head').add(V(0, 0.03, 0)), 0.1]];
      for (const s of [0, 1]) S.push([J('shoulder', s), J('elbow', s), 0.055], [J('elbow', s), J('wrist', s), 0.045], [J('wrist', s), rig.grip(s).g.clone(), 0.045], [J('hip', s), J('knee', s), 0.085], [J('knee', s), J('ankle', s), 0.055], [J('ankle', s), J('toes', s), 0.04]); return { segs: S, pts: ex.cues.map((c) => this.anchor(c.at)) }; });
    rig.solve(mv.pose(this.p)); mv.sync?.(rig, this.p); body.measure(['mid-lower-chest', 'upper-abs', 'mid-traps', 'lower-back']); this.goalOff = this.o.spots(frames); if (first || this.off?.length !== this.goalOff.length) this.off = this.goalOff.map((q) => [...q]); this.spotKey = key; this.spotT = now; this.#ease();
  }
  #ease() { let d = 0; this.goalOff.forEach((g, i) => { const o = this.off[i]; for (const k of [0, 1]) { o[k] += (g[k] - o[k]) * 0.2; d = Math.max(d, Math.abs(g[k] - o[k])); } }); if (d > 0.4) this.stage.invalidate(1); }
  /** Where a posture cue points. */
  anchor(k) {
    const r = this.body.rig, s = this.mv.side !== undefined && !this.mv.both ? this.mv.side : this.stage.camera.position.x >= 0 ? 0 : 1, mid = (id) => this.body.locate(id, 0).c.clone().add(this.body.locate(id, 1).c).multiplyScalar(0.5);
    switch (k) {
      case 'hands': return r.grip(s).g.clone(); case 'feet': return r.joint('ankle', s).lerp(r.joint('toes', s), 0.6); case 'head': return r.joint('head');
      case 'chest': return mid('mid-lower-chest'); case 'core': return mid('upper-abs'); case 'upperback': return mid('mid-traps'); case 'lowerback': return mid('lower-back');
      default: return r.joint(k.replace(/s$/, ''), s);
    }
  }
}
/** What the white arrow stands for. */
function loadName(ex, L) {
  if (L.ground) return 'Body weight'; if (/cable/i.test(ex.gear)) return 'Cable'; if (/^(legRaise|lyingRaise|reverseCrunch|vup|lsit|deadBug|sideLying|climber|birdDog|sideAdd|wipers)$/.test(ex.move[0])) return 'Leg weight'; if (/band/i.test(ex.gear)) return 'Band'; if (ex.move[0] === 'shinRaise' && ex.move[1].kind !== 'kb') return 'Foot weight';
  if (/^(slider|sled)$/.test(ex.move[0])) return 'Drag'; return /weighted/.test(ex.id) || /barbell|dumbbell|kettlebell|plate|ez-bar|t-bar|trap bar|landmine|smith|tib bar|harness|roller/i.test(ex.gear) ? 'Weight' : /machine/i.test(ex.gear) ? 'Load' : 'Body weight';
}
/** Tension to glow: spread the middle of the range so a rise is easy to see. */
export const glow = (v) => Math.pow(clamp(v), 1.25);
/** Equipment smoothly turns to glass during a close-up so it never hides the muscle. */
let lastFade = -1;
function setFadeAlpha(t) {
  const v = clamp(t);
  if (Math.abs(v - lastFade) < 1e-4) return;
  lastFade = v;
  const on = v > 0.002;
  for (const [key, m] of Object.entries(MAT)) {
    const minOp = (key === 'cable' || key === 'rope') ? 0.22 : 0.10;
    const prevTrans = m.transparent;
    m.transparent = on;
    m.opacity = on ? lerp(1, minOp, v) : 1;
    m.depthWrite = !on;
    if (prevTrans !== on) m.needsUpdate = true;
  }
}
