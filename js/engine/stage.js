/**
 * Stage: renderer, studio light, camera, glow and picking.
 * The scene is drawn in HDR; anything brighter than white blooms, so a muscle
 * glows exactly as strongly as the tension that is fed into it.
 */
import {
  WebGLRenderer, WebGLRenderTarget, Scene, PerspectiveCamera, OrthographicCamera, Mesh, PlaneGeometry, ShaderMaterial, MeshBasicMaterial, MeshStandardMaterial, CircleGeometry, BoxGeometry,
  Vector2, Vector3, Color, HalfFloatType, UnsignedByteType, LinearFilter, NearestFilter, NoToneMapping, LinearSRGBColorSpace, PCFSoftShadowMap, DirectionalLight, HemisphereLight, Group, PMREMGenerator, BackSide, NoBlending, AdditiveBlending, MathUtils,
} from 'three';

const FS_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const clamp = MathUtils.clamp;

export class Stage {
  constructor(canvas, { mobile = false } = {}) {
    this.canvas = canvas; this.mobile = mobile;
    const r = this.renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, alpha: false });
    r.toneMapping = NoToneMapping; r.outputColorSpace = LinearSRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.setClearColor(0, 0); r.info.autoReset = true;
    this.hdr = r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float');
    this.maxDpr = mobile ? 1.5 : 2; this.dpr = Math.min(window.devicePixelRatio || 1, this.maxDpr);
    this.scene = new Scene(); this.camera = new PerspectiveCamera(26, 1, 0.05, 40);
    this.shadowDirty = true; this._shadowYaw = 999;
    this.#light(); this.#floor(); this.#post(); this.#controls();
    this.size = new Vector2(1, 1); this.pad = { l: 0, r: 0, t: 0, b: 0 }; this.tickers = new Set(); this.dirty = 30; this.active = false; this.slow = 0; this.fast = 0;
    this.pickRT = new WebGLRenderTarget(9, 9, { type: UnsignedByteType, minFilter: NearestFilter, magFilter: NearestFilter });
    this.resize(); new ResizeObserver(() => this.resize()).observe(canvas.parentElement);
    // phones may take the graphics memory back while the page is in the background: draw everything again afterwards
    canvas.addEventListener('webglcontextlost', () => { this.paused = true; }); canvas.addEventListener('webglcontextrestored', () => { this.paused = false; r.setClearColor(0, 0); this.#studio(); this.shadowDirty = true; this.invalidate(30); });
    let last = performance.now();
    const loop = (t) => {
      requestAnimationFrame(loop); if (document.hidden || this.paused) { last = t; return; }
      const dt = Math.min(0.05, (t - last) / 1000), raw = t - last; last = t; const camMoving = this.#moveCamera(dt), themeMoving = this.#lerpTheme(dt), moving = camMoving || themeMoving;
      for (const f of this.tickers) f(dt, t / 1000);
      if (this.active || moving || this.dirty > 0) { this.dirty--; this.render(); this.#adapt(raw); }
    };
    requestAnimationFrame(loop);
  }
  invalidate(n = 3) { this.dirty = Math.max(this.dirty, n); }
  markShadow() { this.shadowDirty = true; }
  /** Tighten key-light shadow frustum around the exercise's actual bounding points (~2x crisper contact shadows). */
  fitShadow(pts) {
    const c = this.key.shadow.camera;
    if (!pts || !pts.length) { c.left = c.bottom = -1.75; c.right = c.top = 1.75; c.updateProjectionMatrix(); this.shadowDirty = true; return; }
    let r = 0; const cen = _v.set(0, 0, 0);
    for (const v of pts) cen.add(v);
    cen.divideScalar(pts.length);
    for (const v of pts) r = Math.max(r, v.distanceTo(cen));
    const span = clamp(r * 1.18 + 0.18, 1.05, 2.25);
    c.left = c.bottom = -span; c.right = c.top = span; c.updateProjectionMatrix();
    this.lightT.set(clamp(cen.x, -0.6, 0.6), clamp(cen.y, 0.55, 1.35), clamp(cen.z, -0.6, 0.6));
    this.shadowDirty = true;
  }

  #light() {
    const s = this.scene, rig = this.lightRig = new Group(); s.add(rig);
    s.add(this.hemi = new HemisphereLight(0xdfe7ff, 0x2a2224, 0.55));
    const key = this.key = new DirectionalLight(0xfff3ea, 2.35); key.position.set(1.7, 3.3, 2.9); key.castShadow = true;
    const sz = this.mobile ? 1024 : 2048; key.shadow.mapSize.set(sz, sz); const c = key.shadow.camera; c.left = c.bottom = -1.75; c.right = c.top = 1.75; c.near = .5; c.far = 9; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.012; key.shadow.radius = 5;
    rig.add(key, key.target);
    const fill = new DirectionalLight(0xc9d6ff, .55); fill.position.set(-3, 1.4, 2.4); rig.add(fill, fill.target);
    const rimL = this.rimL = new DirectionalLight(0xffffff, 1.9); rimL.position.set(-2.6, 2.6, -3); rig.add(rimL, rimL.target);
    const rimR = this.rimR = new DirectionalLight(0xdfe8ff, 1.5); rimR.position.set(3.2, 1.2, -2.6); rig.add(rimR, rimR.target);
    this.lights = [key, fill, rimL, rimR]; this.lightT = new Vector3(0, .95, 0);
    this.themeGoal = null; this.themeBody = null;
    this.#studio();
  }
  /** Soft-box studio for reflections on steel, vinyl and moist muscle. */
  #studio() {
    const es = new Scene(); const room = new Mesh(new BoxGeometry(10, 6, 10), new MeshBasicMaterial({ color: new Color(.035, .037, .042), side: BackSide })); es.add(room);
    const box = (w, h, x, y, z, i, col = 0xffffff) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(col).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
    box(3.2, 1.8, 0, 2.9, .4, 7); box(1.2, 3.4, 4.2, .6, 2.2, 4.4); box(1.2, 3.4, -4.2, .6, 1.6, 3); box(.5, 3.2, -2.4, .4, -4.4, 7, 0xe8efff); box(.5, 3.2, 2.8, .4, -4.2, 5, 0xe8efff); box(6, .5, 0, -2.4, 4, .5);
    const pm = new PMREMGenerator(this.renderer); this.scene.environment = pm.fromScene(es, 0.03).texture; this.scene.environmentIntensity = .62; pm.dispose(); es.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  }
  #floor() {
    const m = new MeshStandardMaterial({ color: 0x101114, roughness: .82, metalness: 0, transparent: true, envMapIntensity: .5 });
    m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vF;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = position.xy;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vF;').replace('#include <dithering_fragment>', `#include <dithering_fragment>
        float d = length(vF); float w = fwidth(d); float ring = (1. - smoothstep(w, 2.2 * w, abs(d - 1.32))) * .10 + (1. - smoothstep(w, 2.2 * w, abs(d - 1.36))) * .05; gl_FragColor.rgb += ring; float a = 1. - smoothstep(.55, 2.35, d); gl_FragColor *= a;`); };
    m.premultipliedAlpha = true; const f = this.floor = new Mesh(new CircleGeometry(2.8, 72), m); f.rotation.x = -Math.PI / 2; f.position.y = -.002; f.receiveShadow = true; f.renderOrder = -1; this.scene.add(f);
  }

  #post() {
    this.fsCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1); const q = this.fsQuad = new Mesh(new PlaneGeometry(2, 2)); q.frustumCulled = false; this.fsScene = new Scene(); this.fsScene.add(q);
    const type = this.hdr ? HalfFloatType : UnsignedByteType; const mk = (s) => new WebGLRenderTarget(4, 4, { type, samples: s, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: s > 0, generateMipmaps: false });
    this.rt = mk(this.mobile ? 2 : 4); this.levels = (this.mobile ? [0, 1, 2] : [0, 1, 2, 3, 4]).map(() => mk(0));
    const sm = (frag, u, extra = {}) => new ShaderMaterial({ vertexShader: FS_VERT, fragmentShader: 'varying vec2 vUv;\n' + frag, uniforms: u, depthTest: false, depthWrite: false, blending: NoBlending, ...extra });
    this.mDown = sm(`uniform sampler2D t; uniform vec2 px; uniform float first; uniform vec3 uAccent;
      vec3 s(vec2 o){ vec4 c = texture2D(t, vUv + o * px); if (first > .5) { c.rgb = min(c.rgb, vec3(12.)); float m = max(c.r, max(c.g, c.b)); float mn = min(c.r, min(c.g, c.b)); float sat = (m - mn) / max(m, 1e-4); float align = dot(c.rgb / max(length(c.rgb), 1e-4), normalize(uAccent)); float k = max(0., m - .86) * smoothstep(.28, .62, sat) * smoothstep(.55, .86, align); c.rgb *= k / max(m, 1e-4); } return c.rgb; }
      void main(){ vec3 c = s(vec2(0.)) * 4.; c += s(vec2(-1.,-1.)) + s(vec2(1.,-1.)) + s(vec2(-1.,1.)) + s(vec2(1.,1.)); gl_FragColor = vec4(c / 8., 1.); }`, { t: { value: null }, px: { value: new Vector2() }, first: { value: 0 }, uAccent: { value: new Color(1.0, 0.12, 0.24) } });
    this.mUp = sm(`uniform sampler2D t; uniform vec2 px; uniform float k; vec3 s(vec2 o){ return texture2D(t, vUv + o * px).rgb; }
      void main(){ vec3 c = s(vec2(-2.,0.)) + s(vec2(2.,0.)) + s(vec2(0.,-2.)) + s(vec2(0.,2.)) + 2. * (s(vec2(-1.,1.)) + s(vec2(1.,1.)) + s(vec2(-1.,-1.)) + s(vec2(1.,-1.))); gl_FragColor = vec4(c / 12. * k, 1.); }`, { t: { value: null }, px: { value: new Vector2() }, k: { value: 1 } }, { blending: AdditiveBlending });
    this.mOut = sm(`uniform sampler2D t, b; uniform float bloom; uniform vec2 asp; uniform vec3 c0, c1; uniform vec2 cen;
      vec3 neutral(vec3 c){ float x = min(c.r, min(c.g, c.b)); float o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float p = max(c.r, max(c.g, c.b)); const float s = .76; if (p < s) return c; const float d = 1. - s; float n = 1. - d * d / (p + d - s); c *= n / p; float g = 1. - 1. / (.022 * (p - n) + 1.); return mix(c, n * vec3(1.), g); }
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec4 s = texture2D(t, vUv); vec3 bl = texture2D(b, vUv).rgb; float d = length((vUv - cen) * asp); vec3 bg = mix(c0, c1, smoothstep(.0, .95, d));
        vec3 c = s.rgb + bg * (1. - clamp(s.a, 0., 1.)) + bl * bloom; c = neutral(c * 1.04); c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, step(.0031308, c)); c += (h(gl_FragCoord.xy) - .5) / 255. * 1.6; gl_FragColor = vec4(c, 1.); }`,
      { t: { value: null }, b: { value: null }, bloom: { value: .85 }, asp: { value: new Vector2(1, 1) }, cen: { value: new Vector2(.5, .52) }, c0: { value: new Color(.0400, .0403, .0415) }, c1: { value: new Color(.0232, .0234, .0242) } });
  }
  #pass(mat, target) { this.fsQuad.material = mat; const r = this.renderer; r.setRenderTarget(target); r.render(this.fsScene, this.fsCam); }

  render() {
    const r = this.renderer;
    if (this.shadowDirty) { r.shadowMap.needsUpdate = true; this.shadowDirty = false; }
    r.autoClear = true; r.setRenderTarget(this.rt); r.render(this.scene, this.camera);
    r.autoClear = false; let src = this.rt; const L = this.levels, d = this.mDown.uniforms, u = this.mUp.uniforms;
    L.forEach((l, i) => { d.t.value = src.texture; d.px.value.set(.5 / l.width, .5 / l.height); d.first.value = i ? 0 : 1; this.#pass(this.mDown, l); src = l; });
    const wts = [0, .95, .9, .85, .8];
    for (let i = L.length - 1; i > 0; i--) { u.t.value = L[i].texture; u.px.value.set(.5 / L[i].width, .5 / L[i].height); u.k.value = wts[i] || .85; this.#pass(this.mUp, L[i - 1]); }
    const o = this.mOut.uniforms; o.t.value = this.rt.texture; o.b.value = L[0].texture; this.#pass(this.mOut, null); r.autoClear = true; this.onRender?.();
  }
  resize() {
    const p = this.canvas.parentElement, w = Math.max(2, p.clientWidth), h = Math.max(2, p.clientHeight); if (!w || !h) return; this.size.set(w, h); const r = this.renderer; r.setPixelRatio(this.dpr); r.setSize(w, h, false);
    const W = Math.round(w * this.dpr), H = Math.round(h * this.dpr); this.rt.setSize(W, H); this.levels.forEach((l, i) => l.setSize(Math.max(2, W >> (i + 1)), Math.max(2, H >> (i + 1)))); this.mOut.uniforms.asp.value.set(w / Math.max(w, h) * 1.5, h / Math.max(w, h) * 1.5);
    this.camera.aspect = w / h; this.#offset(); this.dirty = Math.max(this.dirty, 3); this.onResize?.(w, h); if (this.hasView) { this.place(); this.render(); }
  }
  /** Keep the subject centred in the part of the canvas that panels leave free. */
  setPad(p) { Object.assign(this.pad, p); this.#offset(); this.invalidate(); }
  #offset() { const { x: w, y: h } = this.size, p = this.pad; const dx = (p.r - p.l) / 2, dy = (p.b - p.t) / 2; if (dx || dy) this.camera.setViewOffset(w, h, dx, dy, w, h); else this.camera.clearViewOffset(); this.camera.updateProjectionMatrix(); }
  #adapt(ms) {
    if (ms > 250) return; if (ms > 27) { this.slow++; this.fast = 0; } else { this.fast++; if (this.fast > 40) this.slow = 0; }
    if (this.slow > 45 && this.dpr > 1) { this.dpr = Math.max(1, this.dpr * .82); this.slow = 0; this.resize(); }
    else if (this.slow > 60 && this.key.shadow.mapSize.x > 1024) { this.key.shadow.mapSize.set(1024, 1024); this.key.shadow.map?.dispose(); this.key.shadow.map = null; this.slow = 0; }
  }

  // ---- camera ----
  #controls() {
    this.view = { yaw: 0, pitch: 4, dist: 5, t: new Vector3(0, .93, 0) }; this.goal = { yaw: 0, pitch: 4, dist: 5, t: new Vector3(0, .93, 0) }; this.limits = { min: .35, max: 9 }; this.speed = 5.5;
    const c = this.canvas, ps = new Map(); let moved = 0, t0 = 0, pinch = 0, mid = null, start = null; c.style.touchAction = 'none';
    c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); ps.set(e.pointerId, [e.clientX, e.clientY]); if (ps.size === 1) { moved = 0; t0 = performance.now(); start = [e.clientX, e.clientY]; } else { pinch = 0; moved = 99; } });
    c.addEventListener('pointermove', (e) => {
      const p = ps.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse') this.onHover?.(...this.#local(e)); return; }
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy); const g = this.goal, k = 1 / Math.max(260, Math.min(this.size.x, this.size.y));
      if (ps.size === 1) { if (e.buttons === 2 || e.shiftKey) this.#pan(dx, dy); else if (moved > 5) { g.yaw -= dx * k * 190; g.pitch = clamp(g.pitch + dy * k * 130, -22, 82); this.speed = 14; this.onDrag?.(); } }
      else if (ps.size === 2) { const [a, b] = [...ps.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (pinch) { g.dist = clamp(g.dist * pinch / d, this.limits.min, this.limits.max); this.#pan(m[0] - mid[0], m[1] - mid[1]); this.speed = 16; this.onDrag?.(); } pinch = d; mid = m; }
    });
    const up = (e) => { if (!ps.has(e.pointerId)) return; ps.delete(e.pointerId); pinch = 0; if (e.type === 'pointerup' && ps.size === 0 && moved < 7 && performance.now() - t0 < 500 && start) this.onTap?.(...this.#local(e), e.pointerType); };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('pointerleave', () => this.onHover?.(-1, -1)); c.addEventListener('contextmenu', (e) => e.preventDefault());
    c.addEventListener('wheel', (e) => { e.preventDefault(); const g = this.goal; g.dist = clamp(g.dist * Math.exp(clamp(e.deltaY, -80, 80) * (e.ctrlKey ? .01 : .0016)), this.limits.min, this.limits.max); this.speed = 14; this.onDrag?.(); }, { passive: false });
  }
  #local(e) { const b = this.canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
  #pan(dx, dy) { const k = this.goal.dist * Math.tan(this.camera.fov * Math.PI / 360) * 2 / this.size.y; const r = _v.set(1, 0, 0).applyQuaternion(this.camera.quaternion), u = _w.set(0, 1, 0).applyQuaternion(this.camera.quaternion); this.goal.t.addScaledVector(r, -dx * k).addScaledVector(u, dy * k); this.goal.t.y = clamp(this.goal.t.y, .05, 2.4); this.goal.t.x = clamp(this.goal.t.x, -1.2, 1.2); this.goal.t.z = clamp(this.goal.t.z, -1.2, 1.2); }
  /** Smoothly go to a view. Angles in degrees; yaw 0 = in front of the figure. */
  go({ yaw, pitch, dist, t }, { snap = false, speed = 4.2 } = {}) {
    const g = this.goal, v = this.view; if (yaw !== undefined) { let d = (yaw - v.yaw) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; g.yaw = v.yaw + d; } if (pitch !== undefined) g.pitch = pitch; if (dist !== undefined) g.dist = dist; if (t) g.t.copy(t); this.speed = speed;
    if (snap) { v.yaw = g.yaw; v.pitch = g.pitch; v.dist = g.dist; v.t.copy(g.t); this.place(); } this.hasView = true; this.invalidate();
  }
  /** Distance at which a box of w × h metres fits the free part of the canvas. */
  fit(w, h, m = 1.08) { const f = Math.tan(this.camera.fov * Math.PI / 360), { x, y } = this.size, p = this.pad; const fh = Math.max(.25, (y - p.t - p.b) / y), fw = Math.max(.25, (x - p.l - p.r) / x); return Math.max(h * m / 2 / f / fh, w * m / 2 / f / (x / y) / fw); }
  /**
   * Exact framing in perspective. Returns the four edges a set of points needs when seen from direction f
   * (r = right, u = up); settle() turns them into the closest distance and the centre that show everything.
   */
  edges(points, r, u, f, m = 0.05) {
    const k = Math.tan(this.camera.fov * Math.PI / 360), { x, y } = this.size, p = this.pad, tx = k * x / y * Math.max(.25, (x - p.l - p.r) / x), ty = k * Math.max(.25, (y - p.t - p.b) / y), e = [-99, -99, -99, -99];
    for (const v of points) { const a = v.dot(r), b = v.dot(u), z = v.dot(f); e[0] = Math.max(e[0], z + (a + m) / tx); e[1] = Math.max(e[1], z - (a - m) / tx); e[2] = Math.max(e[2], z + (b + m) / ty); e[3] = Math.max(e[3], z - (b - m) / ty); } e.tx = tx; e.ty = ty; return e;
  }
  settle(e, r, u) { const s = e.tx * (e[0] - e[1]) / 2, q = e.ty * (e[2] - e[3]) / 2; return { depth: Math.max((e[0] + e[1]) / 2, (e[2] + e[3]) / 2), t: new Vector3().addScaledVector(r, s).addScaledVector(u, q) }; }
  /** Smoothly transition 3D muscle glow, tendon sheen, HDR bloom hue and rim light (~300ms). */
  setTheme(mod, body, { snap = false } = {}) {
    this.themeBody = body || this.themeBody;
    const goal = {
      hot: new Color(...mod.hot3d),
      lo: new Color(...mod.fleshLo),
      hi: new Color(...mod.fleshHi),
      bloom: new Color(...mod.bloomHue),
      rimL: new Color(0xffffff).lerp(new Color(mod.rimHex), 0.34),
      rimR: new Color(0xdfe8ff).lerp(new Color(mod.rimHex), 0.42),
      tendon: mod.tendonGlow,
    };
    this.themeGoal = goal;
    if (snap) this.#applyTheme(1);
    this.invalidate(4);
  }
  #applyTheme(k) {
    const g = this.themeGoal; if (!g) return false;
    const s = this.themeBody?.shared;
    this.mDown.uniforms.uAccent.value.lerp(g.bloom, k);
    this.rimL.color.lerp(g.rimL, k);
    this.rimR.color.lerp(g.rimR, k);
    let diff = Math.abs(this.rimR.color.r - g.rimR.r) + Math.abs(this.rimR.color.g - g.rimR.g) + Math.abs(this.rimR.color.b - g.rimR.b);
    if (s) {
      s.uHot.value.lerp(g.hot, k);
      s.uHotLo.value.lerp(g.lo, k);
      s.uHotHi.value.lerp(g.hi, k);
      s.uTendonGlow.value += (g.tendon - s.uTendonGlow.value) * k;
      diff += Math.abs(s.uHot.value.r - g.hot.r) + Math.abs(s.uHot.value.g - g.hot.g) + Math.abs(s.uHot.value.b - g.hot.b) + Math.abs(s.uTendonGlow.value - g.tendon);
    }
    if (diff <= 0.004) {
      this.mDown.uniforms.uAccent.value.copy(g.bloom);
      this.rimL.color.copy(g.rimL);
      this.rimR.color.copy(g.rimR);
      if (s) { s.uHot.value.copy(g.hot); s.uHotLo.value.copy(g.lo); s.uHotHi.value.copy(g.hi); s.uTendonGlow.value = g.tendon; }
      this.themeGoal = null;
      return false;
    }
    return true;
  }
  #lerpTheme(dt) {
    if (!this.themeGoal) return false;
    const k = 1 - Math.exp(-10 * dt);
    return this.#applyTheme(k);
  }
  #moveCamera(dt) {
    const v = this.view, g = this.goal, k = 1 - Math.exp(-this.speed * dt); const e = Math.abs(g.yaw - v.yaw) + Math.abs(g.pitch - v.pitch) + Math.abs(g.dist - v.dist) * 30 + v.t.distanceTo(g.t) * 60;
    v.yaw += (g.yaw - v.yaw) * k; v.pitch += (g.pitch - v.pitch) * k; v.dist += (g.dist - v.dist) * k; v.t.lerp(g.t, k); this.place(); return e > .02;
  }
  place() {
    const v = this.view, y = v.yaw * Math.PI / 180, p = v.pitch * Math.PI / 180, c = this.camera; c.position.set(v.t.x + v.dist * Math.sin(y) * Math.cos(p), Math.max(.06, v.t.y + v.dist * Math.sin(p)), v.t.z + v.dist * Math.cos(y) * Math.cos(p)); c.lookAt(v.t); c.updateMatrixWorld();
    this.lightRig.rotation.y = y; this.lights.forEach((l) => l.target.position.copy(this.lightT));
    if (Math.abs(y - this._shadowYaw) > 0.008) { this._shadowYaw = y; this.shadowDirty = true; }
  }
  /** Structure index under a canvas point: {part, side} or null. */
  pick(body, x, y) {
    if (x < 0) return null; const c = this.camera, r = this.renderer, { x: w, y: h } = this.size, p = this.pad; const n = 9; c.setViewOffset(w, h, (p.r - p.l) / 2 + x - n / 2, (p.b - p.t) / 2 + y - n / 2, n, n); c.updateProjectionMatrix();
    if (!this.pickScene) { this.pickScene = new Scene(); this.pickMeshes = [0, 2].map((k, i) => { const m = new Mesh(body.meshes[k].geometry, body.pickMats[i]); m.frustumCulled = false; this.pickScene.add(m); return m; }); }
    r.setRenderTarget(this.pickRT); r.setClearColor(0, 0); r.clear(); r.render(this.pickScene, c); const b = this._pb || (this._pb = new Uint8Array(n * n * 4)); r.readRenderTargetPixels(this.pickRT, 0, 0, n, n, b); r.setRenderTarget(null); this.#offset();
    let best = null, bd = 1e9; for (let i = 0; i < n * n; i++) { const id = b[i * 4] + b[i * 4 + 1] * 256; if (!id) continue; const d = Math.hypot(i % n - (n - 1) / 2, Math.floor(i / n) - (n - 1) / 2); if (d < bd) { bd = d; best = { part: id - 1, side: b[i * 4 + 2] > 127 ? 1 : 0 }; } } return best;
  }
  /**
   * How well a group of structures can be seen from a list of directions: tiny test renders, counted.
   * cams: [{yaw, pitch, dist, t}]. Returns per camera {seen: pixels of the group, open: pixels that look inside the body}.
   */
  survey(body, parts, side, cams) {
    const S = 40, C = 9, R = Math.ceil(cams.length / C), r = this.renderer, want = new Set(parts);
    if (!this.surveyRT) { this.surveyRT = new WebGLRenderTarget(S * C, S * 4, { type: UnsignedByteType, minFilter: NearestFilter, magFilter: NearestFilter }); this.surveyCam = new PerspectiveCamera(26, 1, .05, 12); this.surveyScene = new Scene(); [0, 2].forEach((k, i) => { const m = new Mesh(body.meshes[k].geometry, body.surveyMats[i]); m.frustumCulled = false; this.surveyScene.add(m); }); }
    const rt = this.surveyRT, cam = this.surveyCam, auto = r.autoClear; if (rt.height < S * R) rt.setSize(S * C, S * R); r.autoClear = false; rt.scissorTest = false; rt.viewport.set(0, 0, rt.width, rt.height); r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear();
    cams.forEach((v, i) => { const y = v.yaw * Math.PI / 180, p = v.pitch * Math.PI / 180, X = (i % C) * S, Y = Math.floor(i / C) * S; rt.viewport.set(X, Y, S, S); rt.scissor.set(X, Y, S, S); rt.scissorTest = true; cam.position.set(v.t.x + v.dist * Math.sin(y) * Math.cos(p), v.t.y + v.dist * Math.sin(p), v.t.z + v.dist * Math.cos(y) * Math.cos(p)); cam.lookAt(v.t); cam.updateMatrixWorld(); r.setRenderTarget(rt); r.render(this.surveyScene, cam); });
    const W = S * C, b = new Uint8Array(W * S * R * 4); r.readRenderTargetPixels(rt, 0, 0, W, S * R, b); r.setRenderTarget(null); r.autoClear = auto; const flag = side ? 255 : 0;
    return cams.map((_, i) => { let seen = 0, open = 0; const X = (i % C) * S, Y = Math.floor(i / C) * S; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const o = ((Y + y) * W + X + x) * 4, id = b[o] + b[o + 1] * 256; if (b[o + 2] === 128) open++; else if (id && Math.abs(b[o + 2] - flag) < 9 && want.has(id - 1)) seen++; } return { seen, open }; });
  }
  /** Project a world point to canvas pixels; z > 1 means behind the camera. */
  project(v, out) { out.copy(v).project(this.camera); out.x = (out.x * .5 + .5) * this.size.x; out.y = (-out.y * .5 + .5) * this.size.y; return out; }
}
const _v = new Vector3(), _w = new Vector3();
