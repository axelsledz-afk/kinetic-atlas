/** Tension over one repetition, doubling as the scrubber: left = stretched, right = shortened. */
import { N, at } from '../engine/tension.js';

const NS = 'http://www.w3.org/2000/svg', el = (t, a = {}) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };

export class Curve {
  constructor(box, { onScrub, onJump }) {
    this.box = box; this.on = { onScrub, onJump }; const s = this.svg = el('svg', { 'aria-hidden': 'true' }); box.append(s);
    s.innerHTML = '<defs><linearGradient id="cg" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#f43f5e" stop-opacity=".42"/><stop offset="1" stop-color="#f43f5e" stop-opacity=".04"/></linearGradient></defs>';
    this.stops = [...s.querySelectorAll('#cg stop')];
    this.area = el('path', { fill: 'url(#cg)' }); this.line = el('path', { fill: 'none', stroke: '#f43f5e', 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }); this.base = el('line', { stroke: 'rgba(255,255,255,.2)' });
    this.peak = el('g', { class: 'pk' }); this.peakT = el('text', { 'text-anchor': 'middle' }); this.peakD = el('circle', { r: 3, fill: '#0b0c0e', stroke: '#f43f5e', 'stroke-width': 2 }); this.peak.append(this.peakD, this.peakT);
    this.l = el('text', { x: 0 }); this.r = el('text', { 'text-anchor': 'end' }); this.head = el('g'); this.stem = el('line', { stroke: '#fff', 'stroke-width': 1.6 }); this.knob = el('circle', { r: 7, fill: '#fff' }); this.head.append(this.stem, this.knob); s.append(this.base, this.area, this.line, this.l, this.r, this.peak, this.head);
    let down = null; const x = (e) => { const b = box.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - b.left - this.m) / (b.width - 2 * this.m))); };
    box.addEventListener('pointerdown', (e) => { box.setPointerCapture(e.pointerId); down = e.clientX; const b = box.getBoundingClientRect(), y = e.clientY - b.top, v = x(e); if (y > b.height - 15 && (v < 0.24 || v > 0.76)) { this.on.onJump(v < 0.5 ? 0 : 1); down = null; } else if (this.pk !== null && y < 16 && Math.abs(v - this.pk) < 0.12) { this.on.onJump(this.pk); down = null; } else this.on.onScrub(v); });
    box.addEventListener('pointermove', (e) => { if (down !== null) this.on.onScrub(x(e)); }); const up = () => { down = null; }; box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up); this.m = 8; new ResizeObserver(() => this.draw()).observe(box);
  }
  setColor(hex) {
    for (const st of this.stops) st.setAttribute('stop-color', hex);
    this.line.setAttribute('stroke', hex);
    this.peakD.setAttribute('stroke', hex);
  }
  /** T: curve over phase p; flip: p runs from short to long. */
  set({ T, flip, peak, left, right, flat }) { this.d = { T, flip, left, right }; this.pk = flat ? null : flip ? 1 - peak : peak; this.draw(); }
  val(x) { return at(this.d.T, this.d.flip ? 1 - x : x); }
  draw() {
    if (!this.d) return; const w = this.box.clientWidth, h = this.box.clientHeight, m = this.m; if (!w || !h) return; this.w = w; const y0 = h - 17, y1 = 15, X = (x) => m + x * (w - 2 * m), Y = this.Y = (v) => y0 - v * (y0 - y1); let p = ''; for (let i = 0; i <= N; i++) p += `${i ? 'L' : 'M'}${X(i / N).toFixed(1)} ${Y(this.val(i / N)).toFixed(1)}`;
    this.line.setAttribute('d', p); this.area.setAttribute('d', `${p}L${X(1)} ${y0}L${X(0)} ${y0}Z`); for (const [k, v] of [['x1', X(0)], ['x2', X(1)], ['y1', y0], ['y2', y0]]) this.base.setAttribute(k, v); this.stem.setAttribute('y2', y0); this.l.textContent = this.d.left; this.r.textContent = this.d.right; this.l.setAttribute('x', m - 6); this.l.setAttribute('y', h - 3); this.r.setAttribute('x', w - m + 6); this.r.setAttribute('y', h - 3);
    this.peak.style.display = this.pk === null ? 'none' : ''; if (this.pk !== null) { const x = X(this.pk), y = Y(this.val(this.pk)); this.peakD.setAttribute('cx', x); this.peakD.setAttribute('cy', y); this.peakT.textContent = 'Peak'; this.peakT.setAttribute('x', Math.max(14, Math.min(w - 14, x))); this.peakT.setAttribute('y', Math.max(9, y - 7)); } this.move(this.x || 0);
  }
  move(x) { this.x = x; if (!this.d || !this.w) return; const v = this.val(x); this.head.setAttribute('transform', `translate(${(this.m + x * (this.w - 2 * this.m)).toFixed(2)} 0)`); const y = this.Y(v).toFixed(2); this.knob.setAttribute('cy', y); this.stem.setAttribute('y1', y); const n = Math.round(x * 100); if (n !== this.n) { this.n = n; this.box.setAttribute('aria-valuenow', n); this.box.setAttribute('aria-valuetext', `${n}% shortened, tension ${Math.round(v * 100)}`); } }
}
