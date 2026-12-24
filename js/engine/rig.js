/**
 * Rig: a 78-bone skeleton driven by goals ("hands here, feet there, spine this
 * bent") instead of raw joint angles. Two-bone IK solves arms and legs, the
 * shoulder blade follows the arm, and helper bones at each joint keep the
 * muscles from collapsing when a joint bends.
 *
 * Units are metres, Y is up, the figure faces +Z and its left side is +X.
 * Everything for the right side is solved in mirrored space.
 */
import { Vector3, Quaternion } from 'three';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const D2R = Math.PI / 180;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const AX = V(1, 0, 0), AY = V(0, 1, 0), AZ = V(0, 0, 1), ASC = V(-0.5, 0, 0.866);   // last one: normal of the left shoulder blade

const mirrorV = (v) => { v.x = -v.x; return v; };
const mirrorQ = (q) => { q.y = -q.y; q.z = -q.z; return q; };

/** Quaternion that maps the orthonormal frame (a1,b1) onto (a2,b2). */
const _m = { x1: V(), y1: V(), z1: V(), x2: V(), y2: V(), z2: V() };
function basisQuat(a1, b1, a2, b2, out) {
  const m = _m;
  m.x1.copy(a1).normalize(); m.z1.crossVectors(m.x1, b1).normalize(); m.y1.crossVectors(m.z1, m.x1);
  m.x2.copy(a2).normalize(); m.z2.crossVectors(m.x2, b2).normalize(); m.y2.crossVectors(m.z2, m.x2);
  // R = B2 * B1^T
  const r = (i, j) => m.x2.getComponent(i) * m.x1.getComponent(j) + m.y2.getComponent(i) * m.y1.getComponent(j) + m.z2.getComponent(i) * m.z1.getComponent(j);
  const m00 = r(0, 0), m01 = r(0, 1), m02 = r(0, 2), m10 = r(1, 0), m11 = r(1, 1), m12 = r(1, 2), m20 = r(2, 0), m21 = r(2, 1), m22 = r(2, 2);
  const t = m00 + m11 + m22;
  if (t > 0) { const s = 0.5 / Math.sqrt(t + 1); out.set((m21 - m12) * s, (m02 - m20) * s, (m10 - m01) * s, 0.25 / s); }
  else if (m00 > m11 && m00 > m22) { const s = 2 * Math.sqrt(1 + m00 - m11 - m22); out.set(0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s); }
  else if (m11 > m22) { const s = 2 * Math.sqrt(1 + m11 - m00 - m22); out.set((m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s); }
  else { const s = 2 * Math.sqrt(1 + m22 - m00 - m11); out.set((m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s); }
  return out.normalize();
}

const FINGERS = ['i', 'm', 'r', 'l'];
/** Places on the body where a free hand can rest. Left hand, standing figure: [bone, point on the skin, finger direction, palm normal, elbow direction]. */
const RESTS = {
  hip: ['pelvis', [0.149, 1.035, 0.03], [-0.34, -0.55, 0.76], [-0.93, 0.05, -0.38], [1, 0.2, -0.6], { curl: 0.06, spread: 4 }],
  waist: ['pelvis', [0.150, 1.074, 0.02], [-0.40, -0.10, 0.91], [-0.93, 0.05, -0.38], [1, 0.2, -0.6], { curl: 0.06, spread: 4 }],   // hands on the hips while the thigh is raised
  thigh: ['femur_L', [0.108, 0.665, 0.084], [-0.06, -1, 0.04], [0.05, 0, -1], [1, 0.1, -0.5], { curl: 0.08, spread: 4 }],
  knee: ['femur_L', [0.085, 0.545, 0.064], [-0.1, -1, 0.02], [0.05, 0, -1], [1, 0.1, -0.5], { curl: 0.2, spread: 4 }],
  head: ['head', [0.086, 1.688, -0.022], [-0.24, 0.42, -0.88], [-1, 0.05, 0.22], [1, 0.25, -0.05], { curl: 0.12 }],
  hug: ['thorax', [-0.02, 1.392, 0.199], [-0.82, 0.57, 0.02], [0, 0, -1], [1, -0.9, 0.35], { curl: 0.05 }],
  hug2: ['thorax', [-0.02, 1.283, 0.199], [-0.92, 0.38, 0.02], [0, 0, -1], [1, -0.9, 0.35], { curl: 0.05 }],
  chest: ['thorax', [-0.10, 1.398, 0.137], [-0.80, 0.60, -0.06], [-0.10, 0.08, -1], [1, -1, 0.1], { curl: 0.05 }],
  chest2: ['thorax', [-0.10, 1.392, 0.150], [-0.80, 0.56, -0.22], [-0.24, 0.04, -1], [1, -1, 1.1], { curl: 0.05 }],
};
/** Where a bar lies in the hand: this far beyond the knuckles (negative = towards the wrist). */
const HOLD = -0.007;
/** Half thickness of the finger bones on the palm side, per phalanx, and of the thumb. */
const FLESH = [0.0078, 0.0052, 0.0036], THUMB = 0.0066;
/** Where the middle of a disc sits in the hand when it is held by its rim. */
const RIM = 0.018;
/** Helper bones that sit on a muscle's insertion but keep mostly the orientation of its origin: [origin, end, share of the end's rotation]. */
const SPANS = { vpc: ['clav', 'hum', 0.3], vps: ['thorax', 'hum', 0.3], vla: ['thorax', 'hum', 0.34], vtm: ['scap', 'hum', 0.45], vgm: ['pelvis', 'femur', 0.4], vad: ['pelvis', 'femur', 0.5], vha: ['pelvis', 'femur', 0.5], vtl: ['thorax', 'scap', 0.4], vtr: ['thorax', 'scap', 0.4] };

export class Rig {
  constructor(head) {
    this.nt = head.nt; this.ns = head.ns;
    this.names = head.bones.map((b) => b[0]);
    this.idx = Object.fromEntries(this.names.map((n, i) => [n, i]));
    this.parent = head.bones.map((b) => b[1]);
    this.j = head.bones.map((b) => V(b[2], b[3], b[4]));
    this.q = this.names.map(() => new Quaternion());
    this.p = this.names.map((_, i) => this.j[i].clone());
    this.matrices = new Float32Array(this.names.length * 12);
    this.issues = []; this.gap = [0, 0];

    const J = Object.fromEntries(Object.entries(head.J).map(([k, v]) => [k, V(...v)]));
    this.J = J;
    // --- arm constants (left side) ---
    const aH = J.elbow.clone().sub(J.shoulder), aF = J.wrist.clone().sub(J.elbow);
    this.L1 = aH.length(); this.L2 = aF.length(); aH.normalize(); aF.normalize();
    this.aH = aH;
    this.hE = V(-1, 0, 0).addScaledVector(aH, aH.x).normalize();          // elbow hinge
    const aFp = aF.clone().addScaledVector(this.hE, -aF.dot(this.hE)).normalize();
    this.b0E = Math.atan2(aH.clone().cross(aFp).dot(this.hE), aH.dot(aFp));
    this.axPron = J.ulnhead.clone().sub(J.radhead).normalize();
    // hand frame: distal, thumb side, palm normal
    const kn = J.index1.clone().sub(J.little1).normalize();
    const hd = J.middle1.clone().sub(J.wrist); hd.addScaledVector(kn, -hd.dot(kn)).normalize();
    this.hd = hd; this.hk = kn; this.hn = hd.clone().cross(kn).normalize();
    this.knuck = J.index1.clone().add(J.middle1).add(J.ring1).add(J.little1).multiplyScalar(0.25);
    this.#hand();
    // --- leg constants ---
    const aFe = J.knee.clone().sub(J.hip), aTi = J.ankle.clone().sub(J.knee);
    this.T1 = aFe.length(); this.T2 = aTi.length(); aFe.normalize(); aTi.normalize();
    this.aFe = aFe; this.aTi = aTi;
    this.hK = V(1, 0, 0).addScaledVector(aFe, -aFe.x).normalize();
    const aTp = aTi.clone().addScaledVector(this.hK, -aTi.dot(this.hK)).normalize();
    this.b0K = Math.atan2(aFe.clone().cross(aTp).dot(this.hK), aFe.dot(aTp));
    this.ball = V(J.toes.x, 0, J.toes.z);
    this.footDir = V(J.toes.x - J.ankle.x, 0, J.toes.z - J.ankle.z).normalize();
  }

  /** World position of a point given in rest pose, rigidly attached to a bone. */
  at(bone, rest, out = V()) {
    const i = typeof bone === 'number' ? bone : this.idx[bone];
    return out.copy(rest).sub(this.j[i]).applyQuaternion(this.q[i]).add(this.p[i]);
  }
  /** Blend of up to four bones: used for the muscle centre lines. */
  blend(x, y, z, b, w, off, out) {
    out.set(0, 0, 0);
    for (let k = 0; k < 4; k++) {
      if (!w[k]) continue;
      let i = b[k]; if (off && i >= this.nt) i += this.ns;
      const j = this.j[i];
      _t.set((off ? -x : x) - j.x, y - j.y, z - j.z).applyQuaternion(this.q[i]).add(this.p[i]);
      out.addScaledVector(_t, w[k]);
    }
    return out;
  }

  /** Centre of the closed hand, its handle axis (towards the thumb), palm normal and finger direction. */
  grip(side, out = { g: V(), a: V(), n: V(), d: V() }, rad = 0.014) {
    const i = this.idx.hand_L + (side ? this.ns : 0), q = this.q[i], sx = side ? -1 : 1;
    _t.copy(this.knuck).addScaledVector(this.hn, rad + 0.013).addScaledVector(this.hd, HOLD); _t.x *= sx;
    out.g.copy(_t).sub(this.j[i]).applyQuaternion(q).add(this.p[i]);
    for (const [k, v] of [['a', this.hk], ['n', this.hn], ['d', this.hd]]) { out[k].copy(v); out[k].x *= sx; out[k].applyQuaternion(q); }
    return out;
  }
  /** World position of a named joint: shoulder, elbow, wrist, hip, knee, ankle, toes, spine, neck. */
  joint(name, side = 0, out = V()) {
    const b = { shoulder: 'hum', elbow: 'ulna', wrist: 'hand', hip: 'femur', knee: 'tibia', ankle: 'foot', toes: 'toes', lumbar: 'sp1', thoracic: 'thorax', neck: 'neck1', head: 'head', pelvis: 'pelvis', scap: 'scap', clav: 'clav' }[name];
    let i = this.idx[b]; if (i === undefined) i = this.idx[b + '_L'] + (side ? this.ns : 0); return out.copy(this.p[i]);
  }

  #child(i, local) {
    const pa = this.parent[i];
    this.p[i].copy(this.j[i]).sub(this.j[pa]).applyQuaternion(this.q[pa]).add(this.p[pa]);
    this.q[i].copy(this.q[pa]);
    if (local) this.q[i].multiply(local);
  }

  /**
   * pose = { root:{p,r}, spine:{f,l,r}, neck:{f,l,r,look}, arms:{L,R}, legs:{L,R} }
   * A missing R limb mirrors L.
   */
  solve(pose) {
    this.issues.length = 0; this.trunk(pose);
    const { q, p, idx } = this, arms = pose.arms || {}, legs = pose.legs || {}, L = arms.L || REST_ARM, R = arms.R || L, goal = (a, s) => (typeof a === 'string' ? this.#rest(a, s) : a);
    this.#leg(0, legs.L || REST_LEG); this.#leg(1, legs.R || legs.L || REST_LEG, !legs.R);
    this.#arm(0, goal(L, 0)); this.#arm(1, goal(R, 1), !arms.R || typeof R === 'string');
    for (const k in SPANS) for (let s = 0; s < 2; s++) {
      const [from, to, mix] = SPANS[k], S = s ? '_R' : '_L', i = idx[k + S], e = idx[to + S], a = idx[from] ?? idx[from + S]; if (i === undefined) continue;
      this.at(e, this.j[i], p[i]); slerpShort(q[a], q[e], mix, q[i]);
    }
    this.#pack();
    return this;
  }

  /** Goal for a hand that rests on the body, in left-hand space. */
  #rest(name, side) {
    const [bone, g, fd, n, pole, more] = RESTS[name], b = this.idx[bone], i = b + (side && b >= this.nt ? this.ns : 0), q = this.q[i].clone(), p = this.p[i].clone(); if (side) { mirrorQ(q); mirrorV(p); }
    const dir = (v) => V(...v).normalize().applyQuaternion(q);
    return { g: V(...g).sub(this.j[b]).applyQuaternion(q).add(p), flat: [dir(fd), dir(n)], pole: dir(pole), rad: 0, ...more };
  }

  /** Pelvis, spine, neck and head only. */
  trunk(pose) {
    const { q, p, idx } = this;
    const root = pose.root || {};
    const pe = idx.pelvis;
    p[pe].copy(root.p || this.j[pe]);
    if (root.q) q[pe].copy(root.q); else euler(root.r || [0, 0, 0], q[pe]);
    const s = pose.spine || {};
    const SF = [0.24, 0.26, 0.27, 0.23], SR = [0.1, 0.15, 0.3, 0.45], SL = [0.25, 0.28, 0.27, 0.2];
    ['sp1', 'sp2', 'sp3', 'thorax'].forEach((n, k) => this.#child(idx[n], euler([(s.f || 0) * SF[k] + (s.w ? s.w[k] : 0), (s.r || 0) * SR[k], (s.l || 0) * SL[k]], _qs)));
    // neck: relative to the chest, or "look" = pitch of the gaze in world space
    const n = pose.neck || {}; let nf = n.f || 0;
    if (n.look !== undefined) {
      _a.copy(AZ).applyQuaternion(q[idx.thorax]); const th = -Math.asin(clamp(_a.y, -1, 1)) / D2R;
      nf = clamp(-n.look - th, -48, 42);
    }
    const NF = [0.36, 0.3, 0.34];
    ['neck1', 'neck2', 'head'].forEach((nm, k) => this.#child(idx[nm], euler([nf * NF[k], (n.r || 0) * NF[k], (n.l || 0) * NF[k]], _qs)));

    return this;
  }

  /** Solve one arm in left-hand space. `mir`: the goal was written for the left. */
  #arm(side, a, mir) {
    const { J, idx, j } = this; const o = side ? this.ns : 0; const B = (n) => idx[n + '_L'];
    const flip = side === 1;
    const qT = _qT.copy(this.q[idx.thorax]), pT = _pT.copy(this.p[idx.thorax]);
    if (flip) { mirrorQ(qT); mirrorV(pT); }
    const inn = (v, out) => { out.copy(v); if (flip && !mir) mirrorV(out); return out; };   // goals of the right arm
    const pole = inn(a.pole || DEF_POLE, _pole).normalize();
    const g = a.gird || ZERO;
    let uu = _u.copy(a.u ? inn(a.u, _tmp) : a.g ? _tmp.copy(inn(a.g, _tmp2)).sub(_tmp3.copy(J.shoulder).sub(j[idx.thorax]).applyQuaternion(qT).add(pT)).normalize().addScaledVector(pole, 0.75) : V(0.17, -0.98, 0)).normalize();
    const S = _S, E = _E, W = _W;
    const out = this._arm || (this._arm = { clav: new Quaternion(), pClav: V(), scap: new Quaternion(), pScap: V(), hum: new Quaternion(), ulna: new Quaternion(), rad: new Quaternion(), pRad: V(), hand: new Quaternion(), W: V() });
    const hinge = _hin, f = _f; out.psi = undefined;
    const palmOff = (a.rad === undefined ? 0.014 : a.rad) + (a.plate ? 0.0135 : a.flat ? 0.0155 : 0.013);
    const gRest = _gr.copy(this.knuck).addScaledVector(this.hn, palmOff).addScaledVector(this.hd, a.plate ? RIM : a.flat ? -0.035 : HOLD);
    const iters = 4;
    for (let it = 0; it < iters; it++) {
      // 1. shoulder girdle follows the arm
      _a.copy(uu).applyQuaternion(_qi.copy(qT).invert());
      const A = Math.acos(clamp(-_a.y, -1, 1)) / D2R, el = Math.sin(A * D2R);
      const az = Math.atan2(_a.z, Math.max(_a.x, -0.35) + 1e-4) / D2R;
      const up = clamp((A - 28) * 0.36, 0, 58) + (g.up || 0);
      const pro = clamp((az - 28) / 60, -1.25, 1.25) * 13 * Math.min(1, el * 1.15) + (g.pro || 0);
      const cel = clamp(up * 0.36, 0, 22) + (g.el || 0);
      const tilt = clamp((A - 60) * 0.17, 0, 20) - (g.tilt || 0);
      out.clav.copy(qT).multiply(_qa.setFromAxisAngle(AY, -(pro * 0.75) * D2R)).multiply(_qb.setFromAxisAngle(AZ, cel * D2R));
      out.pClav.copy(J.sc).sub(j[idx.thorax]).applyQuaternion(qT).add(pT);
      out.pScap.copy(J.ac).sub(J.sc).applyQuaternion(out.clav).add(out.pClav);
      out.scap.copy(qT).multiply(_qa.setFromAxisAngle(AY, -pro * D2R)).multiply(_qb.setFromAxisAngle(ASC, (up + (g.el || 0) * 0.25) * D2R)).multiply(_qc.setFromAxisAngle(AX, -tilt * D2R));
      S.copy(J.shoulder).sub(J.ac).applyQuaternion(out.scap).add(out.pScap);

      if (a.u) {                                                   // --- direct directions
        uu.copy(inn(a.u, _tmp)).normalize(); f.copy(inn(a.f || a.u, _tmp)).normalize();
        E.copy(S).addScaledVector(uu, this.L1);
        hinge.crossVectors(uu, f); const st = hinge.length();
        if (st < 0.22) hinge.multiplyScalar(st / 0.22).addScaledVector(_c.crossVectors(pole, uu).normalize(), 1 - st / 0.22);
        hinge.addScaledVector(uu, -hinge.dot(uu)).normalize();
        const be = Math.atan2(_c.crossVectors(uu, f).dot(hinge), uu.dot(f));
        this.#humUlna(out, uu, hinge, be, E);
        if (a.a || a.palm) {
          const ax = _ax; if (a.a) ax.copy(inn(a.a, _tmp)).normalize(); else { _c.copy(inn(a.palm, _tmp)).normalize(); ax.crossVectors(_c, f).normalize(); }
          this.#handFrom(f, ax, a.ext || 0, out.hand);
          this.#pronate(out);
        } else { this.#pronate(out, a.pron === undefined ? 60 : a.pron); out.hand.copy(out.rad).multiply(_qa.setFromAxisAngle(this.hk, (a.ext || 0) * D2R)); }
        out.W.copy(J.wrist).sub(J.radhead).applyQuaternion(out.rad).add(out.pRad);
      } else {                                                     // --- reach for a grip
        const G = inn(a.g, _g);
        if (it === 0) f.copy(G).sub(_tmp.copy(S).addScaledVector(uu, this.L1)).normalize();
        const Wt = _wt.set(0, 0, 0);
        for (let k = 0; k < 5; k++) {
          if (a.flat) { basisQuat(this.hd, this.hn, inn(a.flat[0], _b), inn(a.flat[1], _c), out.hand); }
          else this.#handFrom(f, inn(a.a, _ax).normalize(), a.ext || 0, out.hand, a.roll);
          W.copy(J.wrist).sub(gRest).applyQuaternion(out.hand).add(G);
          _tmp.copy(W).add(Wt);                                     // corrected goal
          _d.copy(_tmp).sub(S); let d = _d.length(); const mx = (this.L1 + this.L2) * 0.9995;
          if (!k) this.gap[side] = d - (this.L1 + this.L2) * 0.988; d = clamp(d, 0.12, mx); _d.normalize();
          const ca = clamp((this.L1 * this.L1 + d * d - this.L2 * this.L2) / (2 * this.L1 * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
          _c.copy(pole).addScaledVector(_d, -pole.dot(_d)); if (_c.lengthSq() < 1e-6) _c.copy(AZ).negate(); _c.normalize();
          uu.copy(_d).multiplyScalar(ca).addScaledVector(_c, sa).normalize();
          E.copy(S).addScaledVector(uu, this.L1);
          hinge.crossVectors(_c, _d).normalize();
          f.copy(S).addScaledVector(_d, d).sub(E).normalize();
          const be = Math.atan2(_b.crossVectors(uu, f).dot(hinge), uu.dot(f));
          this.#humUlna(out, uu, hinge, be, E);
          this.#pronate(out);
          out.W.copy(J.wrist).sub(J.radhead).applyQuaternion(out.rad).add(out.pRad);
          Wt.add(_b.copy(W).sub(out.W).multiplyScalar(0.9)); if (Wt.length() > 0.08) Wt.setLength(0.08);
          f.copy(W).sub(E).normalize();
        }
        if (it === iters - 1) { const e = out.W.distanceTo(W); if (e > 0.012) this.issues.push(`${flip ? 'R' : 'L'} hand misses grip by ${(e * 100).toFixed(1)} cm`); }
      }
    }
    // publish
    const put = (n, qq, pp) => { const i = B(n) + o; this.q[i].copy(qq); this.p[i].copy(pp); if (flip) { mirrorQ(this.q[i]); mirrorV(this.p[i]); } };
    put('clav', out.clav, out.pClav); put('scap', out.scap, out.pScap);
    slerpShort(out.scap, out.hum, 1 / 3, _qa); put('sh1', _qa, S); slerpShort(out.scap, out.hum, 2 / 3, _qa); put('sh2', _qa, S); put('hum', out.hum, S);
    slerpShort(out.hum, out.ulna, 1 / 3, _qa); put('el1', _qa, E); slerpShort(out.hum, out.ulna, 2 / 3, _qa); put('el2', _qa, E); put('ulna', out.ulna, E);
    slerpShort(out.ulna, out.rad, 1 / 3, _qa); put('tw1', _qa, out.pRad); slerpShort(out.ulna, out.rad, 2 / 3, _qa); put('tw2', _qa, out.pRad); put('radius', out.rad, out.pRad);
    put('hand', out.hand, out.W);
    this.#fingers(o, flip, a);
    const wa = _a.copy(this.hd).applyQuaternion(out.hand).angleTo(_b.copy(f)) / D2R; if (wa > (a.flat ? 100 : 62)) this.issues.push(`${flip ? 'R' : 'L'} wrist bent ${wa.toFixed(0)}°`);
    if (out.psi !== undefined && (out.psi > 196 || out.psi < -32)) this.issues.push(`${flip ? 'R' : 'L'} forearm twist ${out.psi.toFixed(0)}°`);
  }
  #humUlna(o, u, hinge, be, E) {
    basisQuat(this.aH, this.hE, u, hinge, o.hum);
    o.ulna.copy(o.hum).multiply(_qa.setFromAxisAngle(this.hE, be - this.b0E));
    o.pRad.copy(this.J.radhead).sub(this.J.elbow).applyQuaternion(o.ulna).add(E);
  }
  #handFrom(f, a, ext, out, roll) {
    const h = _h.copy(f).addScaledVector(a, -f.dot(a)); if (h.lengthSq() < 1e-6) h.copy(AY); h.normalize();
    const n = _n.crossVectors(h, a), e = (ext + (roll || 0)) * D2R; _h2.copy(h).multiplyScalar(Math.cos(e)).addScaledVector(n, -Math.sin(e));
    basisQuat(this.hd, this.hk, _h2, a, out);
  }
  #pronate(o, fixed) {
    let psi = fixed;
    if (psi === undefined) {
      _qa.copy(o.ulna).invert().multiply(o.hand); const v = _qa.x * this.axPron.x + _qa.y * this.axPron.y + _qa.z * this.axPron.z;
      psi = 2 * Math.atan2(v, _qa.w) / D2R; while (psi > 200) psi -= 360; while (psi < -100) psi += 360;
      o.psi = psi; psi = clamp(psi, -26, 180);
    }
    o.rad.copy(o.ulna).multiply(_qa.setFromAxisAngle(this.axPron, psi * D2R));
  }
  /** Finger chains in the hand's own plane: [distal, palm normal] per phalanx, and how far each finger fans out. */
  #hand() {
    const { j, idx, hd, hn, hk, knuck } = this, at = (n) => { const p = _a.copy(j[idx[n + '_L']]).sub(knuck); return [p.dot(hd), p.dot(hn), p.dot(hk)]; };
    this.chain = FINGERS.map((f, k) => {
      const c = [1, 2, 3].map((s) => at(f + s)), tip = 0.017, fan = Math.atan2(c[1][2] - c[0][2], c[1][0] - c[0][0]), seg = [[c[0], c[1]], [c[1], c[2]]].map(([p, q]) => { const u = Math.hypot(q[0] - p[0], q[2] - p[2]), v = q[1] - p[1]; return [Math.hypot(u, v), Math.atan2(v, u)]; });
      return { at: c[0], seg: [...seg, [tip, seg[1][1] + 0.09]], fan: fan - [0.07, 0.02, -0.03, -0.09][k] };
    });
    this.thumbAt = [1, 2, 3].map((s) => at('t' + s)); this.grasps = new Map();
    this.open = { flex: this.chain.map((f) => { let sum = 0; return f.seg.map(([, a], s) => { const t = [0.17, 0.11, 0.05][s] - a - sum; sum += t; return t; }); }), thumb: this.#thumb([[0.02, 0.74], [0, 0.53], [0, 0.4]].map(([v, k]) => [Math.atan2(v, Math.sqrt(1 - k * k)), k])) };
  }
  /** Thumb rotations that point its three bones at [angle from the palm plane, share towards the thumb side]. */
  #thumb(goals) {
    const [c, m, i] = this.thumbAt, R = new Quaternion(), out = [], vec = (a, k, o) => o.set(0, 0, 0).addScaledVector(this.hd, Math.cos(a) * Math.sqrt(1 - k * k)).addScaledVector(this.hn, Math.sin(a) * Math.sqrt(1 - k * k)).addScaledVector(this.hk, k), rest = (p, q) => V().addScaledVector(this.hd, q[0] - p[0]).addScaledVector(this.hn, q[1] - p[1]).addScaledVector(this.hk, q[2] - p[2]).normalize();
    [rest(c, m), rest(m, i), rest(m, i).applyQuaternion(_qb.setFromAxisAngle(this.hn, 0.06))].forEach((from, s) => { const turn = new Quaternion().setFromUnitVectors(from.applyQuaternion(R), vec(...goals[s], _c)); out.push(R.clone().invert().multiply(turn).multiply(R)); R.premultiply(turn); });
    return out;
  }
  /** Close the hand around a bar of radius r until every phalanx touches it; the thumb comes round from the other side. */
  #grasp(r) {
    const key = Math.round(r * 1e4), hit = this.grasps.get(key); if (hit) return hit;
    const bx = HOLD, by = r + 0.013, PI2 = 2 * Math.PI, lim = [[-0.1, 1.5], [0, 1.85], [0, 1.2]];
    const flex = this.chain.map((f) => { let x = f.at[0], y = f.at[1], sum = 0; return f.seg.map(([len, a], s) => {
      const vx = bx - x, vy = by - y, d = Math.hypot(vx, vy), D = r + FLESH[s]; let dir = Math.atan2(vy, vx) - Math.asin(Math.min(1, D / d)); while (dir < a + sum - 0.4) dir += PI2; while (dir > a + sum + Math.PI) dir -= PI2;
      const t = clamp(dir - a - sum, ...lim[s]); sum += t; x += len * Math.cos(a + sum); y += len * Math.sin(a + sum); return t; }); });
    // thumb: metacarpal, then two phalanges tangent to the bar, beside the index finger
    const [c, m, i] = this.thumbAt, len = [[c, m], [m, i]].map(([p, q]) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])), D = r + THUMB, side = this.chain[0].at[2] + 0.0125, k1 = side - c[2] - 0.002, u1 = Math.sqrt(len[0] ** 2 - k1 ** 2), k2 = 0.004, u2 = Math.sqrt(len[1] ** 2 - k2 ** 2), over = (x, y) => { const vx = bx - x, vy = by - y, d = Math.hypot(vx, vy); return Math.atan2(vy, vx) + Math.asin(Math.min(1, D / d)); };
    let lo = 0.1, hi = 1.5; for (let n = 0; n < 24; n++) { const a = (lo + hi) / 2, f = a - over(c[0] + u1 * Math.cos(a), c[1] + u1 * Math.sin(a)); if (f < 0.16) lo = a; else hi = a; }
    const a1 = (lo + hi) / 2, x1 = c[0] + u1 * Math.cos(a1), y1 = c[1] + u1 * Math.sin(a1), a2 = over(x1, y1), x2 = x1 + u2 * Math.cos(a2), y2 = y1 + u2 * Math.sin(a2), a3 = Math.min(over(x2, y2), a2 - 0.35);
    const thumb = this.#thumb([[a1, k1 / len[0]], [a2, k2 / len[1]], [a3, -0.12]]);
    const g = { flex, thumb }; this.grasps.set(key, g); return g;
  }
  /** Hold a disc of thickness t by its rim: fingers along one face, thumb along the other. */
  #rim(t) {
    const key = -Math.round(t * 1e4), hit = this.grasps.get(key); if (hit) return hit;
    const x1 = RIM + t / 2 + FLESH[1] + 0.001, flex = this.chain.map((f) => { let sum = 0; return f.seg.map(([len, a], s) => { const goal = [Math.acos(clamp((x1 - f.at[0]) / len, 0, 0.98)), 1.52, 1.6][s], r = goal - a - sum; sum += r; return r; }); });
    const g = { flex, thumb: this.#thumb([[0.42, 0.34], [0.72, 0.12], [1.5, 0]]) }; this.grasps.set(key, g); return g;
  }
  #fingers(o, flip, a) {
    const c = a.curl ?? (a.flat ? 0 : 1), B = (n) => this.idx[n + '_L'], fl = _fl.copy(this.hk).negate();
    const spread = a.spread || 0, fist = c >= 0.6 && !a.flat, open = !!a.flat, G = a.plate ? (a.wrap ? { flex: this.#rim(a.plate).flex, thumb: this.open.thumb } : this.#rim(a.plate)) : open ? this.open : fist ? this.#grasp(a.empty ? 0.004 : a.rad || 0.0142) : null, c1 = Math.min(1, c);
    const base = (i, pi, rot) => {                                  // FK in left space, then mirror
      this.p[i + o].copy(this.j[i]).sub(this.j[pi]).applyQuaternion(rot.pq).add(rot.pp); rot.q.copy(rot.pq);
    };
    const hi = B('hand'); const qH = _qh.copy(this.q[hi + o]), pH = _ph.copy(this.p[hi + o]); if (flip) { mirrorQ(qH); mirrorV(pH); }
    const r = { pq: _q1, pp: _p1, q: _q2 };
    FINGERS.forEach((fn, k) => {
      r.pq.copy(qH); r.pp.copy(pH); let pi = hi;
      const ang = [46 + k * 5, 76, 42], fan = this.chain[k].fan * (open ? 0.45 : 1), ax = _h.copy(fl); if (G) ax.applyAxisAngle(this.hn, fan);
      for (let s = 1; s <= 3; s++) {
        const i = B(fn + s); base(i, pi, r);
        if (G) { r.q.multiply(_qa.setFromAxisAngle(s === 1 ? fl : ax, open ? G.flex[k][s - 1] + Math.max(0, c) * ang[s - 1] * D2R : G.flex[k][s - 1] * c1)); if (s === 1) r.q.multiply(_qa.setFromAxisAngle(this.hn, -fan)); }
        else r.q.multiply(_qa.setFromAxisAngle(fl, (c >= 0 ? c * ang[s - 1] : c * 22 * (s === 1 ? 1 : 0.8)) * D2R));
        if (s === 1 && spread) r.q.multiply(_qa.setFromAxisAngle(this.hn, (k - 1.4) * -spread * D2R));
        this.q[i + o].copy(r.q); r.pq.copy(r.q); r.pp.copy(this.p[i + o]); pi = i;
        if (flip) { mirrorQ(this.q[i + o]); mirrorV(this.p[i + o]); }
      }
    });
    r.pq.copy(qH); r.pp.copy(pH); let pi = hi; const tc = a.thumb === undefined ? Math.max(0, c) : a.thumb;
    for (let s = 1; s <= 3; s++) {
      const i = B('t' + s); base(i, pi, r);
      if (open || (fist && a.thumb === undefined)) r.q.multiply(_qa.identity().slerp(G.thumb[s - 1], open ? 1 : c1));
      else if (s === 1) r.q.multiply(_qa.setFromAxisAngle(this.hd, 34 * tc * D2R)).multiply(_qb.setFromAxisAngle(fl, 18 * tc * D2R)).multiply(_qc.setFromAxisAngle(this.hn, 16 * tc * D2R));
      else r.q.multiply(_qa.setFromAxisAngle(_c.copy(this.hn).multiplyScalar(0.75).addScaledVector(this.hd, 0.65).normalize(), (s === 2 ? 34 : 38) * tc * D2R));
      this.q[i + o].copy(r.q); r.pq.copy(r.q); r.pp.copy(this.p[i + o]); pi = i;
      if (flip) { mirrorQ(this.q[i + o]); mirrorV(this.p[i + o]); }
    }
  }

  #leg(side, l, mir) {
    const { J, idx, j } = this; const o = side ? this.ns : 0; const B = (n) => idx[n + '_L']; const flip = side === 1;
    const qP = _qT.copy(this.q[idx.pelvis]), pP = _pT.copy(this.p[idx.pelvis]); if (flip) { mirrorQ(qP); mirrorV(pP); }
    const inn = (v, out) => { out.copy(v); if (flip && !mir) mirrorV(out); return out; };
    const H = _S.copy(J.hip).sub(j[idx.pelvis]).applyQuaternion(qP).add(pP);
    const qF = _q3, u = _u, f = _f, hinge = _hin, K = _E, A = _W;
    const yaw = (l.yaw || 0), qFoot = _q4, pitch = l.r ? l.r[0] : 0, tip = !l.u && (l.tip || (l.toe === undefined && pitch > 4 && pitch < 100));   // tip: the foot rolls over its toes
    if (l.u) {
      u.copy(inn(l.u, _tmp)).normalize(); f.copy(inn(l.f || l.u, _tmp)).normalize();
      const pole = inn(l.pole || AZ, _pole); hinge.crossVectors(u, f); const st = hinge.length(); _c.crossVectors(pole, u).normalize();
      if (st < 0.25) hinge.multiplyScalar(st / 0.25).addScaledVector(_c, 1 - st / 0.25);
      hinge.addScaledVector(u, -hinge.dot(u)).normalize();
    } else {
      const r = l.r || [0, 0, 0];                                   // foot [pitch,yaw,roll]; + pitch = heel up
      if (l.q) { qFoot.copy(l.q); if (flip && !mir) mirrorQ(qFoot); } else if (flip && !mir) euler([r[0], -r[1], r[2] ? -r[2] : 0], qFoot); else euler(r, qFoot);
      A.copy(J.ankle).sub(tip ? J.toes : this.ball).applyQuaternion(qFoot).add(inn(l.p, _tmp)); if (tip) A.y += J.toes.y;
      const pole = l.pole ? inn(l.pole, _pole) : _pole.copy(this.footDir).applyQuaternion(qFoot);
      _d.copy(A).sub(H); let d = _d.length(); const mx = (this.T1 + this.T2) * 0.9998, miss = d - mx; d = clamp(d, 0.2, mx); _d.normalize();
      const ca = clamp((this.T1 * this.T1 + d * d - this.T2 * this.T2) / (2 * this.T1 * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
      _c.copy(pole).addScaledVector(_d, -pole.dot(_d)); if (_c.lengthSq() < 1e-6) _c.set(0, 0, 1); _c.normalize();
      u.copy(_d).multiplyScalar(ca).addScaledVector(_c, sa).normalize(); hinge.crossVectors(_c, _d).normalize();
      f.copy(H).addScaledVector(_d, d).sub(_tmp.copy(H).addScaledVector(u, this.T1)).normalize();
      if (miss > 0.012) this.issues.push(`${flip ? 'R' : 'L'} foot misses by ${(miss * 100).toFixed(1)} cm`);
    }
    K.copy(H).addScaledVector(u, this.T1);
    const be = Math.atan2(_c.crossVectors(u, f).dot(hinge), u.dot(f));
    basisQuat(this.aFe, this.hK, u, hinge, qF);
    const qTi = _q5.copy(qF).multiply(_qa.setFromAxisAngle(this.hK, be - this.b0K));
    A.copy(J.ankle).sub(J.knee).applyQuaternion(qTi).add(K);
    if (l.u) qFoot.copy(qTi).multiply(euler([(l.ank || 0), yaw, 0], _qa));
    const put = (n, qq, pp) => { const i = B(n) + o; this.q[i].copy(qq); this.p[i].copy(pp); if (flip) { mirrorQ(this.q[i]); mirrorV(this.p[i]); } };
    slerpShort(qP, qF, 1 / 3, _qa); put('hp1', _qa, H); slerpShort(qP, qF, 2 / 3, _qa); put('hp2', _qa, H); put('femur', qF, H);
    slerpShort(qF, qTi, 1 / 3, _qa); put('kn1', _qa, K); slerpShort(qF, qTi, 2 / 3, _qa); put('kn2', _qa, K); put('tibia', qTi, K); put('foot', qFoot, A);
    _tmp.copy(J.toes).sub(J.ankle).applyQuaternion(qFoot).add(A); put('toes', _qb.copy(qFoot).multiply(euler([-(l.toe ?? (tip ? clamp(pitch, -30, 72) : 0)), 0, 0], _qa)), _tmp);
  }

  #pack() {
    const m = this.matrices;
    for (let i = 0; i < this.q.length; i++) {
      const q = this.q[i], p = this.p[i], j = this.j[i];
      const x2 = q.x + q.x, y2 = q.y + q.y, z2 = q.z + q.z, xx = q.x * x2, xy = q.x * y2, xz = q.x * z2, yy = q.y * y2, yz = q.y * z2, zz = q.z * z2, wx = q.w * x2, wy = q.w * y2, wz = q.w * z2;
      const a = 1 - (yy + zz), b = xy - wz, c = xz + wy, d = xy + wz, e = 1 - (xx + zz), f = yz - wx, g = xz - wy, h = yz + wx, k = 1 - (xx + yy), o = i * 12;
      m[o] = a; m[o + 1] = b; m[o + 2] = c; m[o + 3] = p.x - (a * j.x + b * j.y + c * j.z);
      m[o + 4] = d; m[o + 5] = e; m[o + 6] = f; m[o + 7] = p.y - (d * j.x + e * j.y + f * j.z);
      m[o + 8] = g; m[o + 9] = h; m[o + 10] = k; m[o + 11] = p.z - (g * j.x + h * j.y + k * j.z);
    }
  }
}

/** Euler in degrees [pitch about X, yaw about Y, lean to the left]. */
export function euler(r, out = new Quaternion()) {
  out.setFromAxisAngle(AY, (r[1] || 0) * D2R);
  if (r[0]) out.multiply(_e.setFromAxisAngle(AX, r[0] * D2R));
  if (r[2]) out.multiply(_e.setFromAxisAngle(AZ, -r[2] * D2R));
  return out;
}
function slerpShort(a, b, t, out) { return out.copy(a).slerp(b, t); }

const ZERO = {}, DEF_POLE = V(0.25, -0.15, -1);
export const REST_ARM = { u: V(0.13, -0.99, -0.02), f: V(0.1, -0.97, 0.22), pole: V(0, 0, -1), pron: 62, curl: 0.28, thumb: 0.15 };
export const REST_LEG = { p: V(0.1177, 0, 0.107), r: [0, 0, 0] };
const _t = V(), _a = V(), _b = V(), _c = V(), _d = V(), _f = V(), _g = V(), _gr = V(), _h = V(), _h2 = V(), _n = V(), _u = V(), _S = V(), _E = V(), _W = V(), _wt = V(), _hin = V(), _pole = V(), _ax = V(), _tmp = V(), _tmp2 = V(), _tmp3 = V(), _pT = V(), _ph = V(), _p1 = V(), _fl = V();
const _qs = new Quaternion(), _qT = new Quaternion(), _qa = new Quaternion(), _qb = new Quaternion(), _qc = new Quaternion(), _qi = new Quaternion(), _qh = new Quaternion(), _q1 = new Quaternion(), _q2 = new Quaternion(), _q3 = new Quaternion(), _q4 = new Quaternion(), _q5 = new Quaternion(), _e = new Quaternion();
