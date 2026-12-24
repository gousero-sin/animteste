// Sigma: aparelho físico da vista (só apresentação).
//  - SOBRETUDO DE HORIZONTE (SgmMantleFlap): duas abas assimétricas longas (frente e trás) presas à cintura, 3 colunas ×
//    4 fileiras com segmentos angulares presos num cone de ±36° em volta do "para baixo" do corpo. Como cada segmento é
//    um ângulo rígido de comprimento fixo, a aba NUNCA estica (> 1,01×), nunca cruza fileiras nem aponta para cima.
//  - FITAS DE FÓTONS: duas PhysRope de 7 nós (52 u e 44 u) presas atrás da gola alta; travadas a ≤ 1,08× por segmento,
//    ondulando com o movimento e abrindo em rajada nos teleportes de Buraco Branco.
//  - GIROSCÓPIO DE EINSTEIN: estado dos dois anéis contra-rotativos inclinados atrás dos ombros + 4 prismas satélites +
//    pulso de Buraco Branco (wbFlash) e estado de Dilatação Temporal (dilK).
//  - ANÉIS DE MANOPLA: fase orbital dos aros de platina em volta dos antebraços.
//  - Singularidade não sangra: view.wounds é esvaziado a cada quadro.
'use strict';

const SGM_INK = '#090614';
const SGM_CYAN_RGB = '92,225,255';
const SGM_VIOLET_RGB = '155,109,255';
const SGM_GOLD_RGB = '255,244,196';
const SGM_PLAT_RGB = '216,236,255';
const SGM_RIB_N = 7, SGM_RIB_LEN0 = 52, SGM_RIB_LEN1 = 44;
const SGM_KO_ST = new Set(['ko', 'koDown']);

// referencial do tronco: u (quadril → pescoço), n (para a frente do rosto)
function sgmDFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const sgmDMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const sgmDBack = S => { const t = ((S.P[PX.turn] % 2) + 2) % 2; return t > 0.5 && t < 1.5; };

// ---------- abas do Sobretudo de Horizonte (física angular travada) ----------
const SGM_FL_COLS = 3, SGM_FL_ROWS = 4, SGM_FL_SEG = 16, SGM_FL_GRAV = 1400;
const SGM_FL_CONE = 36 * Math.PI / 180, SGM_FL_NEIGH = 1.4 * Math.PI / 180;
const SGM_FL_REST = 0.08, SGM_FL_TIE = 0.025, SGM_FL_BEND = 0.24, SGM_FL_DAMP = 0.85;

class SgmMantleFlap {
  // side: 1 = aba dianteira (abre para o rosto), -1 = aba traseira (mais comprida e majestosa)
  constructor(side) {
    this.side = side; this.segLen = side < 0 ? SGM_FL_SEG * 1.15 : SGM_FL_SEG * 0.94;
    this.n = SGM_FL_COLS * SGM_FL_ROWS;
    this.x = new Float32Array(this.n); this.y = new Float32Array(this.n);
    const m = SGM_FL_COLS * (SGM_FL_ROWS - 1);
    this.rel = new Float32Array(m); this.om = new Float32Array(m); this.push = new Float32Array(SGM_FL_COLS);
    this.ready = false; this.f = 0; this.du = [0, 1]; this.pp = [0, 0]; this.pv = [0, 0]; this.acc = [0, 0];
    this.kx = 0; this.ky = 0; this.fl = 0;
    this.cx = new Float32Array(SGM_FL_COLS); this.cy = new Float32Array(SGM_FL_COLS); this.cf = new Float32Array(SGM_FL_COLS);
  }
  idx(c, r) { return r * SGM_FL_COLS + c; }
  seg(c, r) { return (r - 1) * SGM_FL_COLS + c; }
  at(c, r, out) { const i = this.idx(c, r); out[0] = this.x[i]; out[1] = this.y[i]; return out; }
  pinOff(S, fr, c) { return lerp(0.06, 1.04, c / (SGM_FL_COLS - 1)) * S.R.tw * 1.05 * fr.fa; }
  reset() { this.rel.fill(SGM_FL_REST); this.om.fill(0); this.pv[0] = this.pv[1] = this.acc[0] = this.acc[1] = 0; this.ready = true; }
  kick(vx, vy) { if (this.ready) { this.kx += vx; this.ky += vy; } }
  flare(k) { if (this.ready) this.fl += k; }
  step(S, fr, live, windK) {
    const s = S.R.s, ox = fr.nx * this.side, oy = fr.ny * this.side, dx = -fr.ux, dy = -fr.uy;
    const bx = S.hip[0] - fr.ux * 2 * s, by = S.hip[1] - fr.uy * 2 * s;
    if (!this.ready || Math.hypot(bx - this.pp[0], by - this.pp[1]) > 140) this.reset();
    else if (live) {
      const turn = this.f === fr.f ? Math.atan2(this.du[0] * ox + this.du[1] * oy, this.du[0] * dx + this.du[1] * dy) : 0;
      const vx = bx - this.pp[0], vy = by - this.pp[1];
      this.acc[0] = lerp(this.acc[0], vx - this.pv[0], 0.5); this.acc[1] = lerp(this.acc[1], vy - this.pv[1], 0.5);
      this.pv[0] = vx; this.pv[1] = vy;
      this.dyn(S, fr, turn, ox, oy, dx, dy, windK);
    }
    this.f = fr.f; this.du[0] = dx; this.du[1] = dy; this.pp[0] = bx; this.pp[1] = by;
    this.place(S, fr, bx, by, ox, oy, dx, dy);
  }
  dyn(S, fr, turn, ox, oy, dx, dy, windK) {
    const gx = -this.acc[0] / (DT * DT), gy = SGM_FL_GRAV - this.acc[1] / (DT * DT);
    const gEq = Math.atan2(gx * ox + gy * oy, gx * dx + gy * dy), kG = Math.min(3600, Math.hypot(gx, gy)) / 42 * DT * DT;
    const kick = (this.kx * ox + this.ky * oy) * DT / 95, fl = this.fl + windK * 0.04;
    this.kx = this.ky = this.fl = 0;
    this.thighPush(S, fr, ox, oy, dx, dy);
    for (let r = 1; r < SGM_FL_ROWS; r++) for (let c = 0; c < SGM_FL_COLS; c++) {
      const i = this.seg(c, r);
      let a = this.rel[i] + turn, w = this.om[i];
      w += kG * Math.sin(gEq - a) + (SGM_FL_REST - a) * SGM_FL_TIE + (kick + fl) * (0.4 + 0.3 * r);
      if (r > 1) w += (this.rel[this.seg(c, r - 1)] - a) * SGM_FL_BEND;
      w *= SGM_FL_DAMP; a += w;
      let lo = -SGM_FL_CONE, hi = SGM_FL_CONE;
      if (c > 0) { const nb = this.rel[this.seg(c - 1, r)]; lo = Math.max(lo, nb - SGM_FL_NEIGH); hi = Math.min(hi, nb + SGM_FL_NEIGH); }
      lo = Math.max(lo, Math.min(this.push[c], hi));
      if (a < lo) { a = lo; if (w < 0) w *= -0.2; } else if (a > hi) { a = hi; if (w > 0) w *= -0.2; }
      this.rel[i] = a; this.om[i] = w;
    }
  }
  thighPush(S, fr, ox, oy, dx, dy) {
    const P = this.push, rad = 9.5 * S.R.s, L = this.segLen * 2.1;
    P.fill(-SGM_FL_CONE);
    for (const K of [S.kF, S.kB]) {
      const tx = K[0] - S.hip[0], ty = K[1] - S.hip[1], al = Math.atan2(tx * ox + ty * oy, tx * dx + ty * dy);
      if (!(al > 0)) continue;
      for (let c = 0; c < SGM_FL_COLS; c++) {
        const need = al + Math.asin(clamp((rad - this.pinOff(S, fr, c)) * Math.cos(al) / L, -0.58, 0.58));
        if (need > P[c]) P[c] = need;
      }
    }
  }
  place(S, fr, bx, by, ox, oy, dx, dy) {
    const X = this.cx, Y = this.cy, FL = this.cf, SEG = this.segLen, up = oy > 0 ? -SGM_FL_CONE : SGM_FL_CONE;
    for (let c = 0; c < SGM_FL_COLS; c++) {
      const b = this.pinOff(S, fr, c), i = this.idx(c, 0);
      X[c] = this.x[i] = bx + ox * b; Y[c] = this.y[i] = by + oy * b; FL[c] = Math.max(-1, Y[c]);
    }
    const syAt = a => (dy * Math.cos(a) + oy * Math.sin(a)) * SEG;
    for (let r = 1; r < SGM_FL_ROWS; r++) {
      let k = 0;
      for (; k < 4; k++) {
        let fits = true;
        for (let c = 0; c < SGM_FL_COLS && fits; c++) fits = Y[c] + syAt(lerp(this.rel[this.seg(c, r)], up, k / 4)) <= FL[c];
        if (fits) break;
      }
      if (k) for (let c = 0; c < SGM_FL_COLS; c++) { const j = this.seg(c, r); this.rel[j] = lerp(this.rel[j], up, k / 4); this.om[j] = 0; }
      let t = 1;
      for (let c = 0; c < SGM_FL_COLS; c++) { const sy = syAt(this.rel[this.seg(c, r)]); if (sy > 0 && Y[c] + sy > FL[c]) t = Math.min(t, Math.max(0.2, (FL[c] - Y[c]) / sy)); }
      for (let c = 0; c < SGM_FL_COLS; c++) {
        const a = this.rel[this.seg(c, r)], i = this.idx(c, r);
        X[c] += (dx * Math.cos(a) + ox * Math.sin(a)) * SEG * t; Y[c] += syAt(a) * t;
        this.x[i] = X[c]; this.y[i] = Y[c];
      }
    }
  }
  stretch() {
    let m = 0;
    for (let c = 0; c < SGM_FL_COLS; c++) for (let r = 1; r < SGM_FL_ROWS; r++) {
      const a = this.idx(c, r - 1), b = this.idx(c, r);
      m = Math.max(m, Math.hypot(this.x[b] - this.x[a], this.y[b] - this.y[a]) / this.segLen);
    }
    return m;
  }
  sane() {
    for (let i = 0; i < this.n; i++) if (!Number.isFinite(this.x[i]) || !Number.isFinite(this.y[i])) return false;
    for (let i = 0; i < this.rel.length; i++) if (!Number.isFinite(this.rel[i]) || !Number.isFinite(this.om[i])) return false;
    return this.stretch() < 1.5;
  }
}

// ---------- fitas de fótons da gola (PhysRope com trava rígida de comprimento) ----------
function sgmStepRibbon(R, pin, len, face, t, phase, live) {
  const n = R.pts.length, seg = len / (n - 1);
  if (!R.ready || Math.hypot(R.pts[0][0] - pin[0], R.pts[0][1] - pin[1]) > 140) R.ready = false;
  R.step(pin, null, live);
  const P = R.pts;
  if (live) {
    for (let i = 1; i < n; i++) {
      const k = i / (n - 1);
      P[i][0] += -face * (0.45 + 0.35 * k) + Math.sin(t * 0.14 + i * 0.7 + phase) * 0.32;
      P[i][1] += -0.18 * k + Math.cos(t * 0.11 + i * 0.5 + phase) * 0.2;
      if (P[i][1] > -2) P[i][1] = -2;
    }
  }
  for (let i = 1; i < n; i++) {
    const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dy);
    if (d > seg * 1.08) { P[i][0] = P[i - 1][0] + dx / d * seg * 1.08; P[i][1] = P[i - 1][1] + dy / d * seg * 1.08; }
  }
}
function sgmRopeSane(R, pin, len) {
  for (const p of R.pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.hypot(p[0] - pin[0], p[1] - pin[1]) > len * 1.55) return false;
  return true;
}

// ---------- anexo da vista ----------
function sgmLookAttach(view) {
  const ex = {
    F: null, S: null, t: 0, glow: 0, energy: 0.7, ko: 0,
    gyroA: 0, gyroB: 0, tilt: 0, ringSpin: 0,
    wbFlash: 0, dilK: 0, pulse: 0,
    pin0: [0, 0], pin1: [0, 0],
    rib0: new PhysRope(SGM_RIB_N, SGM_RIB_LEN0, { grav: 620, damp: 0.93, floor: -2 }),
    rib1: new PhysRope(SGM_RIB_N, SGM_RIB_LEN1, { grav: 680, damp: 0.92, floor: -2 }),
    ribResets: 0,
    mantle: [new SgmMantleFlap(1), new SgmMantleFlap(-1)],
    mantleResets: 0,
    shdA: [0, 0], shdV: [0, 0],
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    // singularidade não sangra
    if (view.wounds) view.wounds.length = 0;
    const M = typeof G !== 'undefined' && G ? G.M : null;
    const dead = SGM_KO_ST.has(F.st) && F.hp <= 0 && (!M || M.phase !== 'fight');
    ex.ko += ((dead ? 1 : 0) - ex.ko) * (live ? 0.025 : 0);
    ex.glow += (clamp(S.P[PX.glow], 0, 1) - ex.glow) * 0.24;
    const domeOn = !!(F.sgmDomeT && F.sgmDomeT > 0);
    ex.dilK += ((domeOn ? 1 : 0) - ex.dilK) * (live ? 0.16 : 0);
    if (live) {
      ex.t++;
      ex.wbFlash *= 0.86;
      ex.pulse *= 0.9;
      // giroscópio desacelera levemente durante dilatação temporal e acelera no Buraco Branco
      const rate = (1 - 0.55 * ex.dilK + 1.8 * ex.wbFlash + 0.6 * ex.glow) * (1 - 0.85 * ex.ko);
      ex.gyroA += 0.032 * rate;
      ex.gyroB -= 0.024 * rate;
      ex.ringSpin += 0.09 * (1 + ex.glow * 0.7);
      const wantTilt = clamp((F.vx || 0) / 900, -0.45, 0.45);
      ex.tilt += (wantTilt - ex.tilt) * 0.14;
      // ombreiras flutuantes acompanham o balanço da locomoção
      const sw = (F.st === 'walk' || F.st === 'run') ? Math.sin(ex.t * (F.st === 'run' ? 0.46 : 0.26)) * 0.45 : 0;
      for (let i = 0; i < 2; i++) {
        const w = sw * (i ? -1 : 1);
        ex.shdV[i] += (w - ex.shdA[i]) * 0.18 - ex.shdV[i] * 0.22;
        ex.shdA[i] = clamp(ex.shdA[i] + ex.shdV[i] * 0.12, -0.5, 0.5);
      }
    }
    const breath = 0.09 * Math.sin(ex.t * 0.055);
    ex.energy = clamp((0.62 + breath + ex.glow * 0.38 + ex.wbFlash * 0.35) * (1 - ex.ko), 0, 1);

    const fr = sgmDFrame(S), s = S.R.s;
    const windK = ex.wbFlash * 1.4 + ex.pulse * 0.8 + (F.st === 'dash' ? 0.6 : 0);
    for (const fl of ex.mantle) {
      fl.step(S, fr, live, windK);
      if (!fl.sane()) { fl.ready = false; ex.mantleResets++; }
    }
    // pinos das duas fitas atrás da gola alta
    ex.pin0 = [S.neck[0] - fr.nx * 9 * s - fr.ux * 2 * s, S.neck[1] - fr.ny * 9 * s - fr.uy * 2 * s];
    ex.pin1 = [S.neck[0] - fr.nx * 5 * s - fr.ux * 7 * s, S.neck[1] - fr.ny * 5 * s - fr.uy * 7 * s];
    sgmStepRibbon(ex.rib0, ex.pin0, SGM_RIB_LEN0 * s, fr.f, ex.t, 0, live);
    sgmStepRibbon(ex.rib1, ex.pin1, SGM_RIB_LEN1 * s, fr.f, ex.t, 1.9, live);
    if (ex.rib0.ready && !sgmRopeSane(ex.rib0, ex.pin0, SGM_RIB_LEN0 * s)) { ex.rib0.ready = false; ex.ribResets++; }
    if (ex.rib1.ready && !sgmRopeSane(ex.rib1, ex.pin1, SGM_RIB_LEN1 * s)) { ex.rib1.ready = false; ex.ribResets++; }
  };
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, m = 220 + Math.min(dmg, 140) * 5;
    ex.pulse = Math.min(1.5, ex.pulse + 0.45 + dmg / 90);
    for (let i = 0; i < 2; i++) ex.shdV[i] += d * (1.8 + dmg / 35);
    ex.rib0.kick(ex.pin0[0], ex.pin0[1], d * m, -m * 0.4, 120);
    ex.rib1.kick(ex.pin1[0], ex.pin1[1], d * m * 0.85, -m * 0.3, 120);
    for (const fl of ex.mantle) fl.kick(d * m * 0.55, -m * 0.25);
  };
  ex.recoil = () => { ex.pulse = Math.min(1.5, ex.pulse + 0.25); };
  ex.land = v => {
    ex.pulse = Math.min(1.5, ex.pulse + v / 2400);
    for (const fl of ex.mantle) fl.flare(Math.min(0.14, v / 7500));
  };
  return ex;
}
