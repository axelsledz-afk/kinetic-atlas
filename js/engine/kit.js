/**
 * Kit: procedural gym equipment. Rounded steel tube, stitched upholstery,
 * weight stacks, pulleys, cables, bars and plates — generic, unbranded and
 * built from code, so there is nothing to download.
 */
import { BufferGeometry, BufferAttribute, BoxGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, Mesh, Group, MeshStandardMaterial, Vector2, Vector3, Quaternion, Matrix4, Euler, Color } from 'three';

export const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const v3 = (p) => (p.isVector3 ? p.clone() : V(...p));
const D = Math.PI / 180;

const std = (color, roughness, metalness, extra = {}) => new MeshStandardMaterial({ color: new Color(color), roughness, metalness, ...extra });
export const MAT = {
  frame: std('#5d6269', 0.44, 0.5), dark: std('#33363b', 0.45, 0.5), pad: std('#24262a', 0.56, 0), seam: std('#4a4d54', 0.6, 0), chrome: std('#dfe2e6', 0.17, 1), steel: std('#a9adb4', 0.32, 0.9),
  rubber: std('#17181b', 0.82, 0), iron: std('#2b2e33', 0.5, 0.35), stack: std('#484c54', 0.4, 0.6), pin: std('#d9dce1', 0.35, 0.2), cable: std('#878c94', 0.45, 0.3), rope: std('#8d8a80', 0.95, 0), mat: std('#26282d', 0.9, 0), mark: std('#c9cdd3', 0.5, 0.1), wood: std('#7a5f45', 0.7, 0),
};

/** Join geometries that share a material into one draw call. */
function merge(list) {
  let nv = 0, ni = 0; for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), I = new Uint32Array(ni); let v = 0, i = 0;
  for (const g of list) { P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); const n = g.attributes.position.count; if (g.index) for (let k = 0; k < g.index.count; k++) I[i++] = g.index.array[k] + v; else for (let k = 0; k < n; k++) I[i++] = k + v; v += n; }
  const o = new BufferGeometry(); o.setAttribute('position', new BufferAttribute(P, 3)); o.setAttribute('normal', new BufferAttribute(N, 3)); o.setIndex(new BufferAttribute(I, 1)); return o;
}

/** Sweep a round or rounded-rectangular section along a path with filleted corners. */
export function sweep(path, { r = 0.025, w, h, bend = 0.06, closed = false, up, seg = 14, cap = true } = {}) {
  const pts = path.map(v3), out = []; const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    if ((!closed && (i === 0 || i === n - 1)) || bend <= 0) { out.push(p); continue; }
    const da = a.clone().sub(p), db = b.clone().sub(p), la = da.length(), lb = db.length(); da.normalize(); db.normalize(); const ang = Math.acos(Math.max(-1, Math.min(1, da.dot(db)))); if (ang > 3.09) { out.push(p); continue; }
    const t = Math.min(bend / Math.tan(ang / 2), la * 0.49, lb * 0.49), A = p.clone().addScaledVector(da, t), B = p.clone().addScaledVector(db, t), m = Math.max(3, Math.ceil((Math.PI - ang) / 0.26));
    for (let k = 0; k <= m; k++) { const s = k / m; out.push(A.clone().multiplyScalar((1 - s) ** 2).addScaledVector(p, 2 * s * (1 - s)).addScaledVector(B, s * s)); }
  }
  const prof = []; // [x, y, nx, ny]
  if (w) { const cr = Math.min(w, h) * 0.24, hx = w / 2 - cr, hy = h / 2 - cr; for (const [cx, cy, a0] of [[hx, hy, 0], [-hx, hy, 90], [-hx, -hy, 180], [hx, -hy, 270]]) for (let k = 0; k <= 4; k++) { const a = (a0 + k * 22.5) * D; prof.push([cx + cr * Math.cos(a), cy + cr * Math.sin(a), Math.cos(a), Math.sin(a)]); } } else for (let k = 0; k < seg; k++) { const a = k / seg * 2 * Math.PI; prof.push([r * Math.cos(a), r * Math.sin(a), Math.cos(a), Math.sin(a)]); }
  const m = out.length, q = prof.length, P = [], N = [], I = []; const tan = out.map((_, i) => { const a = out[closed ? (i - 1 + m) % m : Math.max(0, i - 1)], b = out[closed ? (i + 1) % m : Math.min(m - 1, i + 1)]; return b.clone().sub(a).normalize(); });
  let y = up ? v3(up) : Math.abs(tan[0].y) > 0.9 ? V(0, 0, 1) : V(0, 1, 0); const X = V();
  for (let i = 0; i < m; i++) { y = y.clone().addScaledVector(tan[i], -y.dot(tan[i])).normalize(); X.crossVectors(y, tan[i]).normalize(); for (const [a, b, c, d] of prof) { P.push(out[i].x + X.x * a + y.x * b, out[i].y + X.y * a + y.y * b, out[i].z + X.z * a + y.z * b); N.push(X.x * c + y.x * d, X.y * c + y.y * d, X.z * c + y.z * d); } }
  for (let i = 0; i < (closed ? m : m - 1); i++) for (let k = 0; k < q; k++) { const a = i * q + k, b = i * q + (k + 1) % q, c = ((i + 1) % m) * q + k, d = ((i + 1) % m) * q + (k + 1) % q; I.push(a, b, c, b, d, c); }
  if (!closed && cap) for (const e of [0, m - 1]) { const c = P.length / 3, t = tan[e], s = e ? 1 : -1; P.push(out[e].x, out[e].y, out[e].z); N.push(t.x * s, t.y * s, t.z * s); for (let k = 0; k < q; k++) { P.push(P[(e * q + k) * 3], P[(e * q + k) * 3 + 1], P[(e * q + k) * 3 + 2]); N.push(t.x * s, t.y * s, t.z * s); } for (let k = 0; k < q; k++) { const a = c + 1 + k, b = c + 1 + (k + 1) % q; if (e) I.push(c, a, b); else I.push(c, b, a); } }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); g.setIndex(I); return g;
}
/** Box with rounded edges; `crown` puffs the top like upholstery. */
export function rbox(w, h, d, r = 0.02, s = 4, crown = 0) {
  r = Math.min(r, w / 2, h / 2, d / 2) * 0.999; const g = new BoxGeometry(1, 1, 1, s * 2 + 1, s * 2 + 1, s * 2 + 1), P = g.attributes.position, N = g.attributes.normal; const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r, q = V(), c = V(); const k = s * 2 + 1;
  const map = (t, half) => { const i = Math.round((t + 0.5) * k); if (i <= s) return [-half, -(1 - i / s)]; return [half, (i - s - 1) / s]; };
  for (let i = 0; i < P.count; i++) { const [ax, bx] = map(P.getX(i), hx), [ay, by] = map(P.getY(i), hy), [az, bz] = map(P.getZ(i), hz); c.set(ax, ay, az); q.set(Math.tan(bx * Math.PI / 4), Math.tan(by * Math.PI / 4), Math.tan(bz * Math.PI / 4)); const nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i); if (nx) q.x = nx; if (ny) q.y = ny; if (nz) q.z = nz; q.normalize(); let y = c.y + q.y * r; if (crown && q.y > 0.5) y += crown * (1 - (2 * c.x / w) ** 2) * (1 - (2 * c.z / d) ** 2); P.setXYZ(i, c.x + q.x * r, y, c.z + q.z * r); N.setXYZ(i, q.x, q.y, q.z); }
  g.deleteAttribute('uv'); return g;
}
export const cyl = (r, h, seg = 24, r2) => { const g = new CylinderGeometry(r2 === undefined ? r : r2, r, h, seg); g.deleteAttribute('uv'); return g; };
const lathe = (pts, seg = 40) => { const g = new LatheGeometry(pts.map((p) => new Vector2(p[0], p[1])), seg); g.deleteAttribute('uv'); return g; };

const UP = V(0, 1, 0), _a = V();

export class Kit {
  constructor() { this.root = new Group(); this.pend = new Map(); this.cables = []; this.bake = this.bake.bind(this); }
  /** New moving part: everything added to it moves together. */
  part(parent = this.root) { const g = new Group(); parent.add(g); return g; }
  add(geo, mat = 'frame', { p, r, q, s, to = this.root } = {}) {
    const m = new Matrix4(), e = r ? new Quaternion().setFromEuler(new Euler(r[0] * D, r[1] * D, r[2] * D, 'YXZ')) : q || new Quaternion(); m.compose(p ? v3(p) : V(), e, s ? v3(s) : V(1, 1, 1)); geo.applyMatrix4(m);
    let l = this.pend.get(to); if (!l) this.pend.set(to, l = {}); (l[mat] || (l[mat] = [])).push(geo); return this;
  }
  /** Turn everything added so far into merged meshes. */
  bake() { for (const [g, by] of this.pend) for (const mat in by) { const m = new Mesh(merge(by[mat]), MAT[mat]); m.castShadow = mat !== 'cable'; m.receiveShadow = true; g.add(m); } this.pend.clear(); return this; }
  dispose() { this.root.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); }

  // --- structure ---
  tube(path, o = {}) { return this.add(sweep(path, o), o.mat || 'frame', { to: o.to }); }
  beam(a, b, o = {}) { return this.tube([a, b], { w: 0.06, h: 0.06, bend: 0, ...o }); }
  foot(x, z, o = {}) { return this.add(rbox(0.09, 0.022, 0.09, 0.008, 2), 'rubber', { p: [x, 0.011, z], ...o }); }
  bolt(p, r = [90, 0, 0], o = {}) { return this.add(cyl(0.012, 0.012, 12), 'chrome', { p, r, ...o }); }
  /** Upholstered pad: cushion, piping, backing board. Its face is +Y before rotation. */
  pad(w, d, { h = 0.06, p = [0, 0, 0], r = [0, 0, 0], to = this.root, round = 0.028, back = true } = {}) {
    const Q = new Quaternion().setFromEuler(new Euler(r[0] * D, r[1] * D, r[2] * D, 'YXZ')), at = (y) => v3(p).add(V(0, y, 0).applyQuaternion(Q));
    this.add(rbox(w, h, d, round, 5, 0.006), 'pad', { p: at(-h / 2), q: Q, to });
    const c = 0.03, e = 0.0015, x = w / 2 - round * 0.28 + e, z = d / 2 - round * 0.28 + e, loop = [[-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z]].map((q) => v3(q).applyQuaternion(Q).add(at(-round * 0.28))); this.add(sweep(loop, { r: 0.0028, bend: c, closed: true, seg: 6, up: V(0, 1, 0).applyQuaternion(Q) }), 'seam', { to });
    if (back) this.add(rbox(w * 0.93, 0.014, d * 0.95, 0.006, 2), 'rubber', { p: at(-h - 0.005), q: Q, to }); return this;
  }
  /** Foam roller along X. */
  roller(len, rad, { p = [0, 0, 0], r = [0, 0, 0], to } = {}) { const c = 0.012, y = len / 2; const g = lathe([[0.001, -y], [rad - c, -y], [rad - c * 0.3, -y + c * 0.3], [rad, -y + c], [rad, y - c], [rad - c * 0.3, y - c * 0.3], [rad - c, y], [0.001, y]], 28); g.rotateZ(Math.PI / 2); this.add(g, 'pad', { p, r, to }); const q = lathe([[0.001, -y - 0.006], [rad * 0.45, -y - 0.006], [rad * 0.45, y + 0.006], [0.001, y + 0.006]], 20); q.rotateZ(Math.PI / 2); return this.add(q, 'chrome', { p, r, to }); }
  /** Knurled hand grip with end collars, along X. */
  grip(len, { rad = 0.0165, p = [0, 0, 0], r = [0, 0, 0], q, to } = {}) { const y = len / 2, k = rad + 0.004; const g = lathe([[0.001, -y], [k, -y], [k, -y + 0.012], [rad, -y + 0.014], [rad, y - 0.014], [k, y - 0.012], [k, y], [0.001, y]], 20); g.rotateZ(Math.PI / 2); return this.add(g, 'rubber', { p, r: q ? undefined : r, q, to }); }

  // --- iron ---
  /** Weight plate, axis along X, centred at x. */
  plate(rad, t, x, to, mat = 'iron') { const y = t / 2, h = Math.min(0.055, rad * 0.35); const g = lathe([[0.026, -y], [h, -y], [h + 0.004, -y * 0.55], [rad * 0.80, -y * 0.55], [rad * 0.84, -y], [rad - 0.006, -y], [rad, -y + 0.006], [rad, y - 0.006], [rad - 0.006, y], [rad * 0.84, y], [rad * 0.80, y * 0.55], [h + 0.004, y * 0.55], [h, y], [0.026, y]], 56); g.rotateZ(Math.PI / 2); this.add(g, mat, { p: [x, 0, 0], to }); for (const s of [-1, 1]) { const m = lathe([[rad * 0.70, 0], [rad * 0.715, 0.0006], [rad * 0.73, 0]], 56); m.rotateZ(-s * Math.PI / 2); this.add(m, 'mark', { p: [x + s * (y * 0.55 + 0.0004), 0, 0], to }); } return this; }
  /** Straight barbell along X. plates: radii per side from the inside out. */
  barbell({ plates = [0.225, 0.225], len = 2.06, ez = false, short = false, rad = 0.0142 } = {}) {
    const g = this.part(); const L = short ? len : len, sl = short ? 0.16 : ez ? 0.18 : 0.36, inner = L / 2 - sl;
    if (ez) { const z = [[-inner, 0, 0], [-0.31, 0, 0], [-0.245, 0, 0], [-0.165, 0.052, 0], [-0.085, 0.052, 0], [0, 0, 0], [0.085, 0.052, 0], [0.165, 0.052, 0], [0.245, 0, 0], [0.31, 0, 0], [inner, 0, 0]].map((p) => [p[0], p[1] - 0.030, p[2]]); z[0][1] = z[1][1] = z[9][1] = z[10][1] = -0.03; this.add(sweep(z, { r: rad, bend: 0.03, seg: 16 }), 'chrome', { to: g }); }
    else { this.add(cyl(rad, inner * 2, 20), 'chrome', { r: [0, 0, 90], to: g }); for (const s of [-1, 1]) this.add(cyl(rad + 0.0006, inner * 0.62, 20), 'steel', { p: [s * inner * 0.6, 0, 0], r: [0, 0, 90], to: g }); }
    const y0 = ez ? -0.03 : 0;
    for (const s of [-1, 1]) { const h = this.part(g); h.position.y = y0; this.add(cyl(0.025, sl, 24), 'chrome', { p: [s * (inner + sl / 2), 0, 0], r: [0, 0, 90], to: h }); this.add(cyl(0.037, 0.022, 24), 'chrome', { p: [s * (inner + 0.004), 0, 0], r: [0, 0, 90], to: h }); let x = inner + 0.018; for (const r of plates) { const t = r > 0.2 ? 0.046 : r > 0.15 ? 0.034 : 0.026; this.plate(r, t, s * (x + t / 2), h); x += t + 0.002; } if (plates.length) this.add(cyl(0.036, 0.022, 20), 'rubber', { p: [s * (x + 0.013), 0, 0], r: [0, 0, 90], to: h }); }
    return g;
  }
  /** Trap bar: a hexagonal frame around the lifter. Origin midway between the raised handles. */
  trapbar({ plates = [0.225, 0.225] } = {}) {
    const g = this.part(), y = -0.09, X = 0.46, h = 0.32, o = { r: 0.0165, mat: 'chrome', to: g };
    for (const q of [-1, 1]) this.tube([[-X, y, 0], [-0.27, y, q * 0.34], [0.27, y, q * 0.34], [X, y, 0]], { ...o, bend: 0.05 });
    for (const s of [-1, 1]) {
      this.tube([[s * h, y, -0.25], [s * h, y, 0.25]], { ...o, bend: 0 }); this.tube([[s * h, y, 0.25], [s * h, 0, 0.17], [s * h, 0, -0.17], [s * h, y, -0.25]], { ...o, r: 0.0145, bend: 0.045 }); this.grip(0.2, { p: [s * h, 0, 0], r: [0, 90, 0], rad: 0.0172, to: g });
      const q = this.part(g); q.position.y = y; this.add(cyl(0.025, 0.3, 24), 'chrome', { p: [s * (X + 0.14), 0, 0], r: [0, 0, 90], to: q }); this.add(cyl(0.037, 0.022, 24), 'chrome', { p: [s * (X + 0.012), 0, 0], r: [0, 0, 90], to: q }); let x = X + 0.026; for (const r of plates) { this.plate(r, 0.046, s * (x + 0.023), q); x += 0.048; } this.add(cyl(0.036, 0.022, 20), 'rubber', { p: [s * (x + 0.013), 0, 0], r: [0, 0, 90], to: q });
    }
    return g;
  }
  /** Urethane dumbbell, handle along X. */
  dumbbell(rad = 0.062, w = 0.072) { const g = this.part(); this.add(cyl(0.0155, 0.13, 20), 'chrome', { r: [0, 0, 90], to: g }); for (const s of [-1, 1]) { const y = w / 2, b = 0.009; const h = lathe([[0.001, -y], [rad - b, -y], [rad - b * 0.3, -y + b * 0.3], [rad, -y + b], [rad, y - b], [rad - b * 0.3, y - b * 0.3], [rad - b, y], [rad * 0.6, y], [rad * 0.57, y - 0.004], [0.001, y - 0.004]], 40); h.rotateZ(-s * Math.PI / 2); this.add(h, 'iron', { p: [s * (0.065 + y), 0, 0], to: g }); const m = lathe([[rad * 0.60, 0], [rad * 0.63, 0.0008], [rad * 0.66, 0]], 40); m.rotateZ(-s * Math.PI / 2); this.add(m, 'mark', { p: [s * (0.065 + w), 0, 0], to: g }); } return g; }
  kettlebell() { const g = this.part(); const R = 0.099, ball = Array.from({ length: 22 }, (_, i) => { const a = (49 + i / 21 * 131) * Math.PI / 180; return [Math.max(0.001, R * Math.sin(a)), -0.161 - R * Math.cos(a)]; }); this.add(lathe([[0.001, -0.226], [0.069, -0.226], ...ball], 48), 'iron', { to: g }); this.add(sweep([[-0.055, -0.085, 0], [-0.068, -0.035, 0], [-0.045, 0, 0], [0.045, 0, 0], [0.068, -0.035, 0], [0.055, -0.085, 0]], { r: 0.0165, bend: 0.035, seg: 14 }), 'iron', { to: g }); return g; }

  // --- cables ---
  cable(r = 0.0032) { const m = new Mesh(cyl(1, 1, 8), MAT.cable); m.castShadow = false; m.userData.r = r; this.root.add(m); return m; }
  /** Stretch a cable mesh between two world points. */
  span(m, a, b) { _a.copy(b).sub(a); const l = _a.length(); m.position.copy(a).addScaledVector(_a, 0.5); m.quaternion.setFromUnitVectors(UP, _a.divideScalar(l || 1)); m.scale.set(m.userData.r, l, m.userData.r); }
  pulley(p, { rad = 0.05, axis = 'x', to } = {}) { const g = lathe([[0.008, -0.012], [rad, -0.012], [rad, -0.008], [rad * 0.84, 0], [rad, 0.008], [rad, 0.012], [0.008, 0.012]], 32); if (axis === 'x') g.rotateZ(Math.PI / 2); if (axis === 'z') g.rotateX(Math.PI / 2); return this.add(g, 'rubber', { p, to }); }
  /** Selectorised weight stack. Static parts merge directly into root to cut draw calls. Returns {lift(m)}. */
  stack({ p = [0, 0, 0], rot = 0, n = 15, k = 7, h = 1.62, shroud = true, w = 0.29 } = {}) {
    const g = this.part(); const gp = v3(p), gq = new Quaternion().setFromAxisAngle(UP, rot * D);
    g.position.copy(gp); g.rotation.y = rot * D; const t = 0.0255, base = 0.115, mv = this.part(g);
    const addS = (geo, mat, { p: lp, r: lr } = {}) => {
      const m = new Matrix4(), e = lr ? new Quaternion().setFromEuler(new Euler(lr[0] * D, lr[1] * D, lr[2] * D, 'YXZ')) : new Quaternion();
      m.compose(lp ? v3(lp) : V(), e, V(1, 1, 1)); geo.applyMatrix4(m);
      return this.add(geo, mat, { p: gp, q: gq });
    };
    for (const s of [-1, 1]) { addS(cyl(0.0115, h - 0.12, 16), 'chrome', { p: [s * w * 0.33, h / 2, 0] }); addS(sweep([[s * (w / 2 + 0.055), 0, 0], [s * (w / 2 + 0.055), h, 0]], { w: 0.05, h: 0.09, bend: 0 }), 'frame'); }
    addS(sweep([[-w / 2 - 0.08, h, 0], [w / 2 + 0.08, h, 0]], { w: 0.05, h: 0.09, bend: 0, up: [0, 1, 0] }), 'frame'); addS(sweep([[-w / 2 - 0.08, 0.035, 0], [w / 2 + 0.08, 0.035, 0]], { w: 0.09, h: 0.07, bend: 0 }), 'frame');
    for (let i = 0; i < n; i++) {
      const top = i >= n - k, y = base + i * (t + 0.0012) + t / 2;
      if (top) { this.add(rbox(w, t, 0.105, 0.004, 1), 'stack', { p: [0, y, 0], to: mv }); this.add(rbox(0.022, 0.011, 0.001, 0.0004, 1), 'mark', { p: [w * 0.33, y, 0.0532], to: mv }); this.add(cyl(0.005, 0.002, 10), 'rubber', { p: [0, y, 0.053], r: [90, 0, 0], to: mv }); }
      else { addS(rbox(w, t, 0.105, 0.004, 1), 'stack', { p: [0, y, 0] }); addS(rbox(0.022, 0.011, 0.001, 0.0004, 1), 'mark', { p: [w * 0.33, y, 0.0532] }); addS(cyl(0.005, 0.002, 10), 'rubber', { p: [0, y, 0.053], r: [90, 0, 0] }); }
    }
    const top = base + n * (t + 0.0012); this.add(cyl(0.012, 0.1, 14), 'chrome', { p: [0, top + 0.05, 0], to: mv }); this.add(cyl(0.0045, 0.05, 10), 'chrome', { p: [0, base + (n - k) * (t + 0.0012) + t / 2, 0.075], r: [90, 0, 0], to: mv }); this.add(new SphereGeometry(0.013, 14, 10), 'pin', { p: [0, base + (n - k) * (t + 0.0012) + t / 2, 0.104], to: mv });
    if (shroud) addS(rbox(w + 0.06, h * 0.93, 0.006, 0.002, 1), 'dark', { p: [0, h * 0.5, -0.062] });
    const cab = this.cable(0.003), A = V(), B = V(); const o = { g, mv, top: h - 0.03, lift: (d) => { mv.position.y = Math.max(0, d); g.updateWorldMatrix(true, false); A.set(0, top + 0.1 + mv.position.y, 0).applyMatrix4(g.matrixWorld); B.set(0, h - 0.02, 0).applyMatrix4(g.matrixWorld); this.span(cab, A, B); } }; o.lift(0); return o;
  }
  /** Adjustable cable tower. `h` = pulley height; faces `rot` degrees about Y. Static parts merge directly into root. */
  tower({ p = [0, 0, 0], rot = 0, h = 1.0, H = 2.12 } = {}) {
    const gp = v3(p), gq = new Quaternion().setFromAxisAngle(UP, rot * D);
    const st = this.stack({ p: gp.clone().add(V(0, 0, -0.17).applyAxisAngle(UP, rot * D)), rot, n: 16, k: 6, h: H - 0.06, w: 0.24 });
    const addT = (geo, mat, { p: lp, r: lr } = {}) => {
      const m = new Matrix4(), e = lr ? new Quaternion().setFromEuler(new Euler(lr[0] * D, lr[1] * D, lr[2] * D, 'YXZ')) : new Quaternion();
      m.compose(lp ? v3(lp) : V(), e, V(1, 1, 1)); geo.applyMatrix4(m);
      return this.add(geo, mat, { p: gp, q: gq });
    };
    for (const x of [-0.055, 0.055]) addT(cyl(0.0165, H - 0.12, 20), 'chrome', { p: [x, H / 2, 0] });
    addT(sweep([[-0.2, 0.03, 0.02], [0.2, 0.03, 0.02]], { w: 0.12, h: 0.06, bend: 0 }), 'frame'); addT(sweep([[-0.2, H - 0.03, -0.05], [0.2, H - 0.03, -0.05]], { w: 0.2, h: 0.06, bend: 0 }), 'frame');
    for (const x of [-0.2, 0.2]) addT(rbox(0.09, 0.022, 0.09, 0.008, 2), 'rubber', { p: [x, 0.011, 0.03] });
    for (let y = 0.24; y < H - 0.2; y += 0.1) addT(rbox(0.012, 0.012, 0.004, 0.001, 1), 'mark', { p: [0.055, y, 0.0165] });
    addT(rbox(0.16, 0.12, 0.055, 0.012, 3), 'dark', { p: [0, h, 0] }); addT(new SphereGeometry(0.018, 16, 12), 'pin', { p: [0.1, h, 0.012] }); addT(sweep([[0, h, 0.02], [0, h, 0.075]], { w: 0.03, h: 0.05, bend: 0 }), 'dark');
    const pg = lathe([[0.008, -0.012], [0.042, -0.012], [0.042, -0.008], [0.042 * 0.84, 0], [0.042, 0.008], [0.042, 0.012], [0.008, 0.012]], 32); pg.rotateZ(Math.PI / 2); addT(pg, 'rubber', { p: [0, h, 0.085] });
    const cab = this.cable(), P = V(0, h, 0.115).applyAxisAngle(UP, rot * D).add(gp); let L0 = 0;
    return { g: st.g, P, st, set: (hand, rest) => { this.span(cab, P, hand); const l = P.distanceTo(hand); if (rest !== undefined) L0 = rest; st.lift((l - L0) * 0.5); }, len: (h2) => P.distanceTo(h2) };
  }
  // --- attachments: origin = grip centre, cable leaves towards +Y ---
  dhandle() { const g = this.part(); this.grip(0.125, { to: g }); this.add(sweep([[-0.062, 0, 0], [-0.062, 0.03, 0], [-0.012, 0.125, 0], [0.012, 0.125, 0], [0.062, 0.03, 0], [0.062, 0, 0]], { r: 0.0045, bend: 0.02, seg: 8 }), 'chrome', { to: g }); this.add(new SphereGeometry(0.011, 12, 8), 'rubber', { p: [0, 0.135, 0], to: g }); g.userData.top = 0.14; return g; }
  straightbar(len = 0.5) { const g = this.part(); this.add(cyl(0.0135, len, 18), 'chrome', { r: [0, 0, 90], to: g }); for (const s of [-1, 1]) this.grip(len * 0.3, { p: [s * len * 0.34, 0, 0], rad: 0.0155, to: g }); this.add(sweep([[0, 0, 0], [0, 0.05, 0]], { r: 0.009, bend: 0 }), 'chrome', { to: g }); g.userData.top = 0.055; return g; }
  latbar(len = 1.2) { const g = this.part(), a = len / 2; this.add(sweep([[-a, -0.07, 0], [-a + 0.2, 0, 0], [a - 0.2, 0, 0], [a, -0.07, 0]], { r: 0.0135, bend: 0.06, seg: 16 }), 'chrome', { to: g }); for (const s of [-1, 1]) this.grip(0.2, { p: [s * (a - 0.105), -0.036, 0], r: [0, 0, s * -19.3], rad: 0.0158, to: g }); this.add(sweep([[0, 0, 0], [0, 0.055, 0]], { r: 0.009, bend: 0 }), 'chrome', { to: g }); g.userData.top = 0.06; return g; }
  /** Bar with two parallel (palms-facing) grips, `w` apart. */
  neutralbar(w = 0.2) { const g = this.part(), a = w / 2, h = 0.088; for (const s of [-1, 1]) { this.add(sweep([[s * a, 0, 0.066], [s * a, h * 0.45, 0.07], [s * a * 0.94, h, 0.03], [s * a * 0.94, h, -0.03], [s * a, h * 0.45, -0.07], [s * a, 0, -0.066]], { r: 0.0065, bend: 0.03, seg: 10 }), 'chrome', { to: g }); this.grip(0.128, { p: [s * a, 0, 0], r: [0, 90, 0], to: g }); } this.add(sweep([[-a * 0.94 - 0.004, h, 0], [a * 0.94 + 0.004, h, 0]], { r: 0.0115, bend: 0, seg: 12 }), 'chrome', { to: g }); this.add(new SphereGeometry(0.013, 12, 8), 'chrome', { p: [0, h + 0.012, 0], to: g }); g.userData.top = h + 0.02; return g; }
}
/** A tube that is bent again every frame: ropes, bands and chains. Its centre line runs through `pts`. */
export class Flex {
  constructor(kit, r = 0.0135, mat = 'rope', n = 26, m = 10) {
    this.r = r; this.n = n; this.m = m; const g = this.geo = new BufferGeometry(), I = []; g.setAttribute('position', new BufferAttribute(new Float32Array(n * m * 3), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(n * m * 3), 3));
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < m; k++) { const a = i * m + k, b = i * m + (k + 1) % m; I.push(a, b, a + m, b, b + m, a + m); } g.setIndex(I);
    this.mesh = new Mesh(g, MAT[mat]); this.mesh.castShadow = true; this.mesh.frustumCulled = false; kit.root.add(this.mesh); (kit.flex || (kit.flex = [])).push(this); this.line = Array.from({ length: n }, () => V());
  }
  /** Smooth curve through the points (Catmull-Rom). */
  set(pts) {
    const { n, m, r, line } = this, P = this.geo.attributes.position, N = this.geo.attributes.normal, c = pts.length - 1;
    for (let i = 0; i < n; i++) { const t = i / (n - 1) * c, k = Math.min(c - 1, Math.floor(t)), u = t - k, a = pts[Math.max(0, k - 1)], b = pts[k], d = pts[k + 1], e = pts[Math.min(c, k + 2)]; for (const x of ['x', 'y', 'z']) line[i][x] = 0.5 * (2 * b[x] + (d[x] - a[x]) * u + (2 * a[x] - 5 * b[x] + 4 * d[x] - e[x]) * u * u + (3 * b[x] - a[x] - 3 * d[x] + e[x]) * u * u * u); }
    _y.set(0.31, 0.21, 0.93); for (let i = 0; i < n; i++) { _t.copy(line[Math.min(n - 1, i + 1)]).sub(line[Math.max(0, i - 1)]).normalize(); _y.addScaledVector(_t, -_y.dot(_t)).normalize(); _x.crossVectors(_y, _t); for (let k = 0; k < m; k++) { const a = k / m * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a), o = i * m + k, nx = _x.x * ca + _y.x * sa, ny = _x.y * ca + _y.y * sa, nz = _x.z * ca + _y.z * sa; N.setXYZ(o, nx, ny, nz); P.setXYZ(o, line[i].x + nx * r, line[i].y + ny * r, line[i].z + nz * r); } }
    P.needsUpdate = N.needsUpdate = true; return this;
  }
}
const _t = V(), _x = V(), _y = V();
/** Triceps rope: two ends that run through the fists and bend towards the cable. `from`: 1 = the rope enters the fist on the thumb side, -1 = on the little-finger side. */
export class Rope {
  constructor(kit, { from = 1 } = {}) {
    this.from = from; this.seg = [0, 1].map(() => new Flex(kit)); this.end = [0, 1].map(() => { const g = kit.part(); kit.add(lathe([[0.001, -0.022], [0.018, -0.022], [0.021, -0.012], [0.021, 0.014], [0.015, 0.022], [0.001, 0.022]], 20), 'rubber', { to: g }); return g; }); this.knot = kit.part(); kit.add(new SphereGeometry(0.02, 14, 10), 'chrome', { to: this.knot });
  }
  /** top = cable end, hands = grips with centre g and axis a. `bow`: how far both arms of the rope swing out, to pass beside the head. */
  set(top, hands, bow = 0) {
    this.knot.position.copy(top); const mid = hands[0].g.clone().add(hands[1].g).multiplyScalar(0.5);
    hands.forEach(({ g, a }, i) => { const d = this.from, at = (s) => g.clone().addScaledVector(a, s * d), l = top.distanceTo(g), out = at(0.05), bend = at(0.05 + Math.min(0.055, l * 0.24)).lerp(top, 0.2), t = at(-0.066); const s = g.clone().sub(mid).normalize(), far = (q, b) => bend.clone().lerp(top, q).addScaledVector(s, bow * b); this.seg[i].set(bow ? [at(-0.05), g.clone(), out, far(0, 0.35), far(0.42, 1), far(0.78, 0.7), top.clone()] : [at(-0.05), g.clone(), out, bend, far(0.55, 0), top.clone()]); this.end[i].position.copy(t); this.end[i].quaternion.setFromUnitVectors(UP, _a.copy(a).multiplyScalar(d)); });
  }
}
