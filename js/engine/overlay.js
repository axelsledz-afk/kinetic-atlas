/**
 * Overlay: forces and posture markers, drawn as crisp lines on a flat canvas
 * above the 3D view so nothing in the scene can hide them.
 *
 *   white   where the weight pulls
 *   grey    lever arm: distance from the joint to the line of that pull
 *   red     the direction in which the muscle pulls
 */
import { Vector3 } from 'three';
import { MODALITIES } from '../data/modalities.js';

const V = () => new Vector3(), WHITE = '#fff', GREY = '#aeb4bf';

export class Overlay {
  constructor(canvas, stage) { this.c = canvas; this.x = canvas.getContext('2d'); this.stage = stage; this.a = V(); this.b = V(); this.pts = Array.from({ length: 24 }, V); this.hits = []; this.last = {}; this.theme = MODALITIES.strength; }
  setTheme(mod) { this.theme = mod || MODALITIES.strength; }
  begin() {
    const { x: w, y: h } = this.stage.size, r = Math.min(3, window.devicePixelRatio || 1), W = Math.round(w * r), H = Math.round(h * r);
    if (this.c.width !== W || this.c.height !== H) { this.c.width = W; this.c.height = H; } this.x.setTransform(r, 0, 0, r, 0, 0); this.x.clearRect(0, 0, w, h); this.x.lineCap = 'round'; this.x.lineJoin = 'round'; this.k = Math.min(1.15, Math.max(0.82, Math.min(w, h) / 620)); this.boxes = this.keep?.() || [];
  }
  p(v, o = V()) { return this.stage.project(v, o); }
  /** Line with a soft dark edge so it reads on muscle, steel and background. */
  line(pts, color, w, dash) {
    const x = this.x, go = () => { x.beginPath(); pts.forEach((q, i) => (i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y))); x.stroke(); };
    x.setLineDash(dash || []); x.strokeStyle = 'rgba(6,7,9,.62)'; x.lineWidth = w + 2.4; go(); x.strokeStyle = color; x.lineWidth = w; go(); x.setLineDash([]);
  }
  head(q, dx, dy, s, color) {
    const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, x = this.x; x.beginPath(); x.moveTo(q.x + ux * s * 0.62, q.y + uy * s * 0.62); x.lineTo(q.x - ux * s * 0.62 - uy * s * 0.52, q.y - uy * s * 0.62 + ux * s * 0.52); x.lineTo(q.x - ux * s * 0.32, q.y - uy * s * 0.32); x.lineTo(q.x - ux * s * 0.62 + uy * s * 0.52, q.y - uy * s * 0.62 - ux * s * 0.52); x.closePath();
    x.lineWidth = 2.4; x.strokeStyle = 'rgba(6,7,9,.62)'; x.stroke(); x.fillStyle = color; x.fill();
  }
  /** Muscle pull: pale core in active modality casing, readable on glowing muscle as well as on the dark. */
  pull(pts, w, s) {
    const x = this.x, th = this.theme, go = (c, l) => { x.strokeStyle = c; x.lineWidth = l; x.beginPath(); pts.forEach((q, i) => (i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y))); x.stroke(); }, tri = (q, r, c, l) => { const dx = r.x - q.x, dy = r.y - q.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d; x.beginPath(); x.moveTo(q.x + ux * s, q.y + uy * s); x.lineTo(q.x - uy * s * 0.55, q.y + ux * s * 0.55); x.lineTo(q.x + uy * s * 0.55, q.y - ux * s * 0.55); x.closePath(); x.lineWidth = l; x.strokeStyle = c; x.stroke(); x.fillStyle = c; x.fill(); };
    const n = pts.length, ends = [[pts[0], pts[1]], [pts[n - 1], pts[n - 2]]]; go('rgba(8,10,14,.78)', w + 6); ends.forEach(([q, r]) => tri(q, r, 'rgba(8,10,14,.78)', 7)); go(th.pullEdge, w + 3); ends.forEach(([q, r]) => tri(q, r, th.pullEdge, 4)); go(th.pullCore, Math.max(1.4, w * 0.62)); ends.forEach(([q, r]) => tri(q, r, th.pullCore, 0.6));
  }
  arrow(a, b, color, w = 4) { const l = Math.hypot(b.x - a.x, b.y - a.y); if (l < 5) return; const s = Math.min(l * 0.7, (8 + w * 2) * this.k), k = 1 - s * 0.45 / l, e = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; this.line([a, e], color, w * this.k); this.head(b, b.x - a.x, b.y - a.y, s, color); }
  dot(q, r, color, ring) { const x = this.x; x.beginPath(); x.arc(q.x, q.y, r, 0, 7); x.fillStyle = 'rgba(6,7,9,.7)'; x.fill(); if (ring) { x.lineWidth = 2; x.strokeStyle = color; x.stroke(); } else { x.beginPath(); x.arc(q.x, q.y, r - 1.4, 0, 7); x.fillStyle = color; x.fill(); } }
  /** Lines that labels should not cover. */
  block(pts, r = 4) { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 14)); for (let k = 0; k <= n; k++) this.boxes.push([a.x + (b.x - a.x) * k / n - r, a.y + (b.y - a.y) * k / n - r, r * 2, r * 2]); } }
  /** Write a label at the spot [x, y, align] that covers least. It sticks to its last spot, so it does not jump about. */
  label(key, text, spots, color) {
    const x = this.x, fs = Math.round(12.5 * Math.max(0.94, this.k)); x.font = `600 ${fs}px ${this.font || 'system-ui, sans-serif'}`; const w = x.measureText(text).width + 14, h = fs + 9, { x: W, y: H } = this.stage.size, pad = this.stage.pad;
    const c = spots.map(([x0, y0, al]) => { const ax = al === 'right' ? x0 - w : al === 'center' ? x0 - w / 2 : x0, ay = y0 - h / 2, bx = Math.max(6 + pad.l, Math.min(W - w - 6 - pad.r, ax)), by = Math.max(6 + pad.t * 0.5, Math.min(H - h - 6 - pad.b, ay)); let v = 6 * Math.hypot(bx - ax, by - ay); for (const b of this.boxes) v += Math.max(0, Math.min(bx + w + 5, b[0] + b[2]) - Math.max(bx - 5, b[0])) * Math.max(0, Math.min(by + h + 5, b[1] + b[3]) - Math.max(by - 5, b[1])); return [bx, by, v]; });
    let i = Math.min(this.last[key] || 0, c.length - 1); c.forEach((q, n) => { if (q[2] < c[i][2] - 120) i = n; }); this.last[key] = i; const [bx, by] = c[i];
    this.boxes.push([bx - 4, by - 4, w + 8, h + 8]); x.fillStyle = 'rgba(10,11,13,.80)'; x.beginPath(); if (x.roundRect) x.roundRect(bx, by, w, h, h / 2); else x.rect(bx, by, w, h); x.fill(); x.fillStyle = color; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(text, bx + 7, by + h / 2 + 0.5);
  }

  /** Minimalist modality-native joint angle / ROM arc drawn around projected joint J. */
  jointArc(arc, labels = true) {
    const P = (v) => this.p(v), k = this.k, x = this.x;
    const { x: W, y: H } = this.stage.size, { b: low } = this.stage.pad;
    const seen = (q) => q.x > 6 && q.x < W - 6 && q.y > 6 && q.y < H - low * 0.8;
    const J = P(arc.J), A = P(arc.A), B = P(arc.B);
    if (!seen(J)) return;
    const dA = { x: A.x - J.x, y: A.y - J.y }, lA = Math.hypot(dA.x, dA.y);
    const dB = { x: B.x - J.x, y: B.y - J.y }, lB = Math.hypot(dB.x, dB.y);
    if (lA < 10 || lB < 10) return;
    const uA = { x: dA.x / lA, y: dA.y / lA }, uB = { x: dB.x / lB, y: dB.y / lB };
    const rad = Math.min(34 * k, Math.max(18 * k, Math.min(lA, lB) * 0.42));
    const a0 = Math.atan2(uA.y, uA.x), a1 = Math.atan2(uB.y, uB.x);
    let diff = a1 - a0;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const ccw = diff < 0;
    const col = arc.color || this.theme.hex;
    // Translucent swept wedge + optional Mobility ROM fan
    x.save();
    if (arc.sweepPts && arc.sweepPts.length > 2) {
      const sp = arc.sweepPts.map(P);
      x.beginPath(); x.moveTo(J.x, J.y);
      for (const q of sp) {
        const dx = q.x - J.x, dy = q.y - J.y, l = Math.hypot(dx, dy) || 1;
        x.lineTo(J.x + dx / l * rad * 1.15, J.y + dy / l * rad * 1.15);
      }
      x.closePath(); x.globalAlpha = 0.14; x.fillStyle = col; x.fill();
      x.globalAlpha = 0.45; x.strokeStyle = col; x.lineWidth = 1.4 * k; x.setLineDash([3, 3]);
      x.beginPath();
      sp.forEach((q, i) => {
        const dx = q.x - J.x, dy = q.y - J.y, l = Math.hypot(dx, dy) || 1;
        const px = J.x + dx / l * rad * 1.15, py = J.y + dy / l * rad * 1.15;
        if (i) x.lineTo(px, py); else x.moveTo(px, py);
      });
      x.stroke(); x.setLineDash([]);
    }
    x.beginPath(); x.moveTo(J.x, J.y); x.arc(J.x, J.y, rad, a0, a0 + diff, ccw); x.closePath();
    x.globalAlpha = 0.22; x.fillStyle = col; x.fill();
    // Subtle ray ticks along both bones
    x.globalAlpha = 0.65; x.strokeStyle = col; x.lineWidth = 1.4 * k; x.setLineDash([3, 3]);
    x.beginPath();
    x.moveTo(J.x, J.y); x.lineTo(J.x + uA.x * (rad + 7 * k), J.y + uA.y * (rad + 7 * k));
    x.moveTo(J.x, J.y); x.lineTo(J.x + uB.x * (rad + 7 * k), J.y + uB.y * (rad + 7 * k));
    x.stroke(); x.setLineDash([]);
    // Crisp arc edge with dark halo
    x.globalAlpha = 1;
    x.beginPath(); x.arc(J.x, J.y, rad, a0, a0 + diff, ccw);
    x.strokeStyle = 'rgba(6,7,9,.68)'; x.lineWidth = 4.4 * k; x.stroke();
    x.strokeStyle = col; x.lineWidth = 2.2 * k; x.stroke();
    x.restore();
    this.dot(J, 4.6 * k, col, true);
    if (labels && arc.text) {
      const midA = a0 + diff * 0.5;
      const mx = J.x + Math.cos(midA) * (rad + 18 * k), my = J.y + Math.sin(midA) * (rad + 18 * k);
      const al = Math.cos(midA) > 0.28 ? 'left' : Math.cos(midA) < -0.28 ? 'right' : 'center';
      this.label('angle', arc.text, [
        [mx, my, al],
        [J.x + Math.cos(midA) * (rad + 26 * k), J.y + Math.sin(midA) * (rad + 26 * k), al],
        [J.x + 22 * k, J.y - 22 * k, 'left'],
        [J.x - 22 * k, J.y - 22 * k, 'right'],
      ], this.theme.labelText);
    }
  }

  /** f: {at, dir, both, name, path, J, F, len, lines:[polyline], tension, close} in world space. */
  forces(f, labels = true) {
    const P = (v) => this.p(v), k = this.k; if (f.path?.length > 1) { const x = this.x; x.fillStyle = 'rgba(255,255,255,.34)'; for (const v of f.path) { const q = P(v); x.beginPath(); x.arc(q.x, q.y, 1.5 * k, 0, 7); x.fill(); } }
    const showLever = !f.hideLoad && f.len > 0.022;
    const J = showLever ? P(f.J) : null, F = J && P(f.F), red = [];
    // line of the load, from the load to where the lever meets it
    if (J) { const a = P(f.at); if (Math.hypot(a.x - F.x, a.y - F.y) > 8 && f.near) this.line([a, F], 'rgba(255,255,255,.55)', 1.2, [2, 5]); }
    for (const l of f.lines) { const n = l.map(P), t = f.tension; let L = 0; for (let i = 1; i < n.length; i++) L += Math.hypot(n[i].x - n[i - 1].x, n[i].y - n[i - 1].y); const z = Math.min(1, Math.max(0.42, L / 105)); this.pull(n, (1.6 + 2.6 * t) * k * z, (10 + 7 * t) * k * z); red.push(n); }
    if (J) { this.line([J, F], GREY, 2.6 * k); this.dot(J, 6 * k, GREY, true); this.dot(F, 3.6 * k, GREY); }
    const { x: W, y: H } = this.stage.size, { r, b: low } = this.stage.pad, seen = (q) => q.x > 4 && q.x < W - 4 && q.y > 4 && q.y < H - low * 0.8;
    // up close the load can lie outside the picture or under the buttons: then leave it out
    const arrows = f.hideLoad ? [] : f.arrows.map(([a, b]) => [P(a), P(b)]).filter(([, b]) => !f.close || (seen(b) && b.x < W - r - 8)); arrows.forEach(([a, b]) => this.arrow(a, b, WHITE, 4.6));
    // Plyometric Ground/Wall/Impulse Reaction Force contact-gated vector
    const grfArrows = (f.grf || []).map(([a, b]) => [P(a), P(b)]).filter(([, b]) => seen(b));
    grfArrows.forEach(([a, b]) => { this.dot(a, 4.4 * k, this.theme.hex, true); this.arrow(a, b, this.theme.hex, 3.8); });
    // Stabilization subtle anti-rotation / pelvic balance ring
    if (f.stabAt && !f.close) {
      const sc = P(f.stabAt);
      if (seen(sc)) {
        const x = this.x, rr = 15 * k;
        x.save(); x.globalAlpha = 0.68; x.strokeStyle = this.theme.hex; x.lineWidth = 1.8 * k; x.setLineDash([4, 4]);
        x.beginPath(); x.arc(sc.x, sc.y, rr, 0, Math.PI * 2); x.stroke(); x.restore();
      }
    }
    if (!labels) { if (f.jointArc && !f.close) this.jointArc(f.jointArc, false); return; }
    red.forEach((l) => this.block(l)); arrows.forEach((l) => this.block(l, 6)); grfArrows.forEach((l) => this.block(l, 6)); if (J) this.block([J, F]);
    if (f.jointArc && !f.close) this.jointArc(f.jointArc, true);
    if (arrows.length && seen(arrows[0][1])) { const [a, b] = arrows[0], s = b.y < a.y - 4 || Math.abs(b.y - a.y) < 14 ? -1 : 1; this.label('load', f.name, [[b.x, b.y + 21 * k * s, 'center'], [b.x + 16, b.y, 'left'], [b.x - 16, b.y, 'right'], [b.x, b.y - 21 * k * s, 'center']], WHITE); }
    if (grfArrows.length) { const [a, b] = grfArrows[0]; this.label('grf', f.grfLabel || 'GRF', [[a.x + 16, a.y + 4, 'left'], [a.x - 16, a.y + 4, 'right'], [b.x + 16, b.y, 'left'], [b.x - 16, b.y, 'right'], [b.x, b.y - 18 * k, 'center']], this.theme.labelText); }
    if (J) { const m = { x: (J.x + F.x) / 2, y: (J.y + F.y) / 2 }; if (Math.hypot(J.x - F.x, J.y - F.y) > 16 && seen(m)) this.label('lever', `Lever ${Math.round(f.len * 100)} cm`, [[m.x, m.y - 17 * k, 'center'], [m.x, m.y + 17 * k, 'center'], [Math.max(J.x, F.x) + 12, m.y, 'left'], [Math.min(J.x, F.x) - 12, m.y, 'right']], '#d9dde4'); }
    if (red.length && Math.min(W, H) > 480) { const l = red[0], spots = []; for (const i of [0.5, 0.25, 0.75]) { const q = l[Math.round((l.length - 1) * i)]; spots.push([q.x + 13, q.y, 'left'], [q.x - 13, q.y, 'right']); } this.label('pull', f.muscle, spots, this.theme.labelText); }
  }

  /** Numbered posture markers. list: [{n, at:Vector3, off:[dx, dy]}] */
  cues(list, active) {
    this.hits = []; const x = this.x, R = this.R, { x: W, y: H } = this.stage.size, pad = this.stage.pad; const q = list.map((c) => { const p = this.p(c.at); return { n: c.n, ax: p.x, ay: p.y, x: Math.max(R + 6, Math.min(W - R - 6 - pad.r, p.x + c.off[0])), y: Math.max(R + 6, Math.min(H - R - 6 - pad.b, p.y + c.off[1])) }; }).sort((a, b) => (a.n === active) - (b.n === active));
    for (const c of q) { const on = c.n === active; this.line([{ x: c.ax, y: c.ay }, c], on ? WHITE : 'rgba(255,255,255,.72)', on ? 2.2 : 1.4); this.dot({ x: c.ax, y: c.ay }, on ? 5.2 : 4, WHITE); }
    for (const c of q) {
      const on = c.n === active; x.beginPath(); x.arc(c.x, c.y, R + (on ? 2.5 : 0), 0, 7); x.fillStyle = on ? '#fff' : 'rgba(12,13,15,.92)'; x.fill(); x.lineWidth = 1.7; x.strokeStyle = '#fff'; x.stroke();
      x.fillStyle = on ? '#0b0c0e' : '#fff'; x.font = `700 ${Math.round(R * 1.08)}px ${this.font || 'system-ui, sans-serif'}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(c.n, c.x, c.y + 0.5); this.hits.push([c.x, c.y, c.n]);
    }
  }
  get R() { return 12 * Math.max(0.95, this.k || 1); }
  /**
   * A free spot beside the body for every number. frames: a few moments of the repetition, each
   * {segs: [[from, to, radius]…], pts: [anchor…]} in world space. Returns an offset in pixels per anchor.
   */
  spots(frames) {
    const st = this.stage, { x: W, y: H } = st.size, pad = st.pad, R = this.R, k = this.k, px = H / (2 * st.view.dist * Math.tan(st.camera.fov * Math.PI / 360)), keep = this.keep?.() || [], clear = R + 5;
    const F = frames.map((f) => ({ s: f.segs.map(([a, b, r]) => { const p = this.p(a), q = this.p(b), dx = q.x - p.x, dy = q.y - p.y; return [p.x, p.y, dx, dy, dx * dx + dy * dy || 1, r * px + clear]; }), q: f.pts.map((v) => this.p(v)) }));
    const n = F[0].q.length, dirs = []; for (const d of [34, 48, 64, 84]) for (let i = 0; i < 16; i++) dirs.push([Math.cos(i * Math.PI / 8) * d * k, Math.sin(i * Math.PI / 8) * d * k, d]); const at = Array.from({ length: n }, () => null);
    const cost = (i, o) => { let c = o[2] * 0.3; for (const f of F) { const x = f.q[i].x + o[0], y = f.q[i].y + o[1]; for (const [ax, ay, dx, dy, l, r] of f.s) { const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)), e = r - Math.hypot(x - ax - dx * t, y - ay - dy * t); if (e > 0) c += Math.min(e, 26); }
      c += 5 * (Math.max(0, R + 6 - x) + Math.max(0, x - (W - R - 6 - pad.r)) + Math.max(0, R + 6 - y) + Math.max(0, y - (H - R - 6 - pad.b))); for (const b of keep) if (x > b[0] - R && x < b[0] + b[2] + R && y > b[1] - R && y < b[1] + b[3] + R) c += 60;
      for (let j = 0; j < n; j++) if (j !== i) { const q = f.q[j]; c += 1.5 * Math.max(0, R + 7 - Math.hypot(x - q.x, y - q.y)); if (at[j]) c += 4 * Math.max(0, R * 2 + 9 - Math.hypot(x - q.x - at[j][0], y - q.y - at[j][1])); } } return c; };
    for (let t = 0; t < 3; t++) for (let i = 0; i < n; i++) { let b = null, bc = 1e9; for (const o of dirs) { const c = cost(i, o); if (c < bc) { bc = c; b = o; } } at[i] = b; } return at.map((o) => [o[0], o[1]]);
  }
  /** Marker under a point, or 0. */
  hit(x, y) { let b = 0, d = 24; for (const [hx, hy, n] of this.hits) { const e = Math.hypot(x - hx, y - hy); if (e < d) { d = e; b = n; } } return b; }
}
