// Samra: aparelho físico (só apresentação; a simulação nunca lê nada daqui).
//  - VÉU: duas faixas presas atrás do turbante, cada uma uma cadeia Verlet de elos de comprimento exato, sopradas para trás
//    por um vento com rajada que caminha pelo pano. O corpo carrega os nós, então pulo e impulso não esticam nada.
//  - MANTO (do lado de trás, da nuca até a panturrilha) e as duas ABAS da túnica: painéis de colunas em que cada segmento é
//    só um ângulo em relação ao "para baixo" do corpo, preso num cone; colunas vizinhas não passam de poucos graus da
//    abertura natural. O comprimento nunca muda, as fileiras nunca cruzam e o pano não vira prancha.
//  - ODRE: um pêndulo curto nas costas, com o nível de areia lido de F.smrS.sk (240 = cheio): incha, murcha e balança.
//  - AREIA NO CORPO: um punhado de grãos que cai da mão (canal aux da pose), da barra do manto e da boca do odre.
//  - ROSTO: a expressão segue o que ela está fazendo (calma, esforço, grito, dor, escuta, apagada).
//  - Rede de segurança: valor não finito ou elo absurdo recoloca o aparelho na pose (`resets`); teleporte da vista só
//    reassenta (`seats`).
'use strict';

const SMR_DEG = Math.PI / 180, SMR_KO_ST = new Set(['ko', 'koDown']);
const smrFin = v => Number.isFinite(v) && Math.abs(v) < 1e5;
const smrMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function smrFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const smrBackView = S => { const t = ((S.P[PX.turn] % 2) + 2) % 2; return t > 0.5 && t < 1.5; };
// ponto no tronco: k ao longo dele (0 quadril, 1 pescoço), n unidades para a frente
const smrAt = (S, fr, k, n) => [S.hip[0] + fr.ux * fr.T * k + fr.nx * n, S.hip[1] + fr.uy * fr.T * k + fr.ny * n];
// a nuca do turbante, de onde saem as faixas do véu
function smrVeilPin(S, fr) {
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1, r = S.R.hr * S.R.s; ux /= d; uy /= d;
  const nx = -uy * fr.f, ny = ux * fr.f;
  return [S.head[0] + ux * r * 0.42 - nx * r * 0.98 * fr.fa, S.head[1] + uy * r * 0.42 - ny * r * 0.98 * fr.fa];
}

// ---------- uma faixa do véu ----------
class SmrVeil {
  constructor(n, seg, phase, lift) {
    this.n = n; this.seg = seg; this.phase = phase; this.lift = lift; this.ready = false;
    this.x = new Float64Array(n); this.y = new Float64Array(n); this.ox = new Float64Array(n); this.oy = new Float64Array(n);
  }
  reset(a, f) {
    for (let i = 0; i < this.n; i++) { this.x[i] = this.ox[i] = a[0] - f * i * this.seg * 0.78; this.y[i] = this.oy[i] = a[1] + i * this.seg * 0.62; }
    this.ready = true;
  }
  kick(vx, vy) { for (let i = 1; i < this.n; i++) { const k = i / this.n; this.ox[i] -= vx * k * DT; this.oy[i] -= vy * k * DT; } }
  step(a, live, o) {
    const X = this.x, Y = this.y, OX = this.ox, OY = this.oy, n = this.n;
    const dx = a[0] - X[0], dy = a[1] - Y[0];
    for (let i = 0; i < n; i++) { const k = 0.92 - 0.3 * i / n; X[i] += dx * k; Y[i] += dy * k; OX[i] += dx * k; OY[i] += dy * k; }
    if (live) {
      const dt2 = DT * DT;
      for (let i = 1; i < n; i++) {
        const k = i / (n - 1), wave = Math.sin(o.t * 0.115 - i * 0.62 + this.phase), vx = (X[i] - OX[i]) * 0.9, vy = (Y[i] - OY[i]) * 0.9;
        OX[i] = X[i]; OY[i] = Y[i];
        X[i] += vx + (-o.f * (1500 + 700 * o.gust) - o.vx * 1.6) * dt2;
        Y[i] += vy + (1050 - this.lift + wave * (900 + 900 * k) - o.vy * 0.7) * dt2;
      }
    }
    X[0] = a[0]; Y[0] = a[1];
    // do turbante para a ponta: cada elo no comprimento exato, e a dobra entre dois elos não passa de 50 graus
    let pa = Math.atan2(Y[1] - Y[0], X[1] - X[0]);
    for (let i = 1; i < n; i++) {
      let an = Math.atan2(Y[i] - Y[i - 1], X[i] - X[i - 1]);
      if (i > 1) { const d = Math.atan2(Math.sin(an - pa), Math.cos(an - pa)); an = pa + clamp(d, -0.87, 0.87); }
      X[i] = X[i - 1] + Math.cos(an) * this.seg; Y[i] = Y[i - 1] + Math.sin(an) * this.seg;
      if (Y[i] > o.floor) {
        const h = clamp((o.floor - Y[i - 1]) / this.seg, -1, 1), s = Math.cos(an) < 0 ? -1 : 1;
        Y[i] = Y[i - 1] + h * this.seg; X[i] = X[i - 1] + s * Math.sqrt(1 - h * h) * this.seg; an = Math.atan2(Y[i] - Y[i - 1], X[i] - X[i - 1]);
      }
      pa = an;
    }
  }
  stretch() { let m = 0; for (let i = 1; i < this.n; i++) m = Math.max(m, Math.hypot(this.x[i] - this.x[i - 1], this.y[i] - this.y[i - 1]) / this.seg); return m; }
  sane() { for (let i = 0; i < this.n; i++) if (!smrFin(this.x[i]) || !smrFin(this.y[i]) || !smrFin(this.ox[i]) || !smrFin(this.oy[i])) return false; return this.stretch() < 1.6; }
}

// ---------- um painel de pano ----------
// o: { cols, rows, seg, cone, neigh, flare: [por coluna], side, thigh, wind, pin(S, fr, c) }
class SmrPanel {
  constructor(o) {
    Object.assign(this, o);
    const n = o.cols * o.rows, m = o.cols * (o.rows - 1);
    this.x = new Float64Array(n); this.y = new Float64Array(n); this.rel = new Float64Array(m); this.om = new Float64Array(m);
    this.push = new Float64Array(o.cols); this.ready = false; this.f = 0; this.du = [0, 1]; this.pp = [0, 0]; this.pv = [0, 0]; this.acc = [0, 0];
    this.kx = 0; this.ky = 0; this.fl = 0;
  }
  idx(c, r) { return r * this.cols + c; }
  sg(c, r) { return (r - 1) * this.cols + c; }
  pt(c, r) { const i = this.idx(c, r); return [this.x[i], this.y[i]]; }
  reset() { for (let r = 1; r < this.rows; r++) for (let c = 0; c < this.cols; c++) { this.rel[this.sg(c, r)] = this.flare[c]; this.om[this.sg(c, r)] = 0; } this.pv.fill(0); this.acc.fill(0); this.ready = true; }
  kick(vx, vy) { if (this.ready) { this.kx += vx; this.ky += vy; } }
  puff(k) { if (this.ready) this.fl += k; }
  step(S, fr, live, o) {
    const ox = fr.nx * this.side, oy = fr.ny * this.side, dx = -fr.ux, dy = -fr.uy, b = this.pin(S, fr, 0);
    let seated = false;
    if (!this.ready || Math.hypot(b[0] - this.pp[0], b[1] - this.pp[1]) > 140) { this.reset(); seated = true; }
    else if (live) {
      const turn = this.f === fr.f ? Math.atan2(this.du[0] * ox + this.du[1] * oy, this.du[0] * dx + this.du[1] * dy) : 0;
      const vx = b[0] - this.pp[0], vy = b[1] - this.pp[1];
      this.acc[0] = lerp(this.acc[0], vx - this.pv[0], 0.5); this.acc[1] = lerp(this.acc[1], vy - this.pv[1], 0.5);
      this.pv[0] = vx; this.pv[1] = vy;
      this.dyn(S, fr, turn, ox, oy, dx, dy, o);
    }
    this.f = fr.f; this.du[0] = dx; this.du[1] = dy; this.pp[0] = b[0]; this.pp[1] = b[1];
    this.place(S, fr, ox, oy, dx, dy);
    return seated;
  }
  dyn(S, fr, turn, ox, oy, dx, dy, o) {
    const wx = -fr.f * this.wind * (0.7 + 0.6 * o.gust) - this.pv[0] / DT * 1.1;
    const gx = wx - this.acc[0] / (DT * DT), gy = 1500 - this.acc[1] / (DT * DT) - clamp(this.pv[1] / DT, -900, 1400) * 0.8;
    const gEq = Math.atan2(gx * ox + gy * oy, gx * dx + gy * dy), kG = Math.min(4000, Math.hypot(gx, gy)) / 40 * DT * DT;
    const kick = (this.kx * ox + this.ky * oy) * DT / 90, fl = this.fl;
    this.kx = this.ky = this.fl = 0;
    this.push.fill(-this.cone);
    if (this.thigh) this.thighs(S, fr, ox, oy, dx, dy);
    for (let r = 1; r < this.rows; r++) for (let c = 0; c < this.cols; c++) {
      const i = this.sg(c, r), rest = this.flare[c];
      let a = this.rel[i] + turn, w = this.om[i];
      w += kG * Math.sin(gEq - a) + (rest - a) * 0.025 + (kick + fl) * (0.4 + 0.25 * r) + Math.sin(o.t * 0.09 - r * 0.8 - c * 0.5) * 0.0011 * r * (this.wind ? 1 : 0.4);
      if (r > 1) w += (this.rel[this.sg(c, r - 1)] - a) * 0.2;
      w *= 0.85; a += w;
      let lo = -this.cone, hi = this.cone;
      if (c > 0) { const nb = this.rel[this.sg(c - 1, r)] + rest - this.flare[c - 1]; lo = Math.max(lo, nb - this.neigh); hi = Math.min(hi, nb + this.neigh); }
      lo = Math.min(Math.max(lo, Math.min(this.push[c], hi)), hi);
      if (a < lo) { a = lo; if (w < 0) w *= -0.2; } else if (a > hi) { a = hi; if (w > 0) w *= -0.2; }
      this.rel[i] = a; this.om[i] = w;
    }
  }
  // a coxa do lado do painel gira o pano para fora
  thighs(S, fr, ox, oy, dx, dy) {
    const L = this.seg * 2.2;
    for (const K of [S.kF, S.kB]) {
      const tx = K[0] - S.hip[0], ty = K[1] - S.hip[1], al = Math.atan2(tx * ox + ty * oy, tx * dx + ty * dy);
      if (!(al > 0)) continue;
      for (let c = 0; c < this.cols; c++) {
        const p = this.pin(S, fr, c), off = (p[0] - S.hip[0]) * ox + (p[1] - S.hip[1]) * oy;
        this.push[c] = Math.max(this.push[c], al + Math.asin(clamp((12 * S.R.s - off) * Math.cos(al) / L, -0.6, 0.6)));
      }
    }
  }
  // os nós, fileira a fileira, sem passar do chão: a fileira gira junto; se não couber, encurta junto (nunca cruza)
  place(S, fr, ox, oy, dx, dy) {
    const N = this.cols, SEG = this.seg, up = oy > 0 ? -this.cone : this.cone, X = this.cx || (this.cx = new Float64Array(N)), Y = this.cy || (this.cy = new Float64Array(N)), FL = this.cf || (this.cf = new Float64Array(N));
    for (let c = 0; c < N; c++) { const p = this.pin(S, fr, c), i = this.idx(c, 0); X[c] = this.x[i] = p[0]; Y[c] = this.y[i] = p[1]; FL[c] = Math.max(-1, Y[c]); }
    const sy = a => (dy * Math.cos(a) + oy * Math.sin(a)) * SEG;
    for (let r = 1; r < this.rows; r++) {
      let k = 0;
      for (; k < 4; k++) { let fits = true; for (let c = 0; c < N && fits; c++) fits = Y[c] + sy(lerp(this.rel[this.sg(c, r)], up, k / 4)) <= FL[c]; if (fits) break; }
      if (k) for (let c = 0; c < N; c++) { const j = this.sg(c, r); this.rel[j] = lerp(this.rel[j], up, k / 4); this.om[j] = 0; }
      let t = 1;
      for (let c = 0; c < N; c++) { const v = sy(this.rel[this.sg(c, r)]); if (v > 0 && Y[c] + v > FL[c]) t = Math.min(t, Math.max(0.2, (FL[c] - Y[c]) / v)); }
      for (let c = 0; c < N; c++) {
        const j = this.sg(c, r), i = this.idx(c, r), px = X[c], py = Y[c], put = a => { X[c] = px + (dx * Math.cos(a) + ox * Math.sin(a)) * SEG * t; Y[c] = py + sy(a) * t; };
        put(this.rel[j]);
        // cruzaria a coluna vizinha? corre paralela a ela (trechos paralelos e iguais nunca se cruzam)
        if (c > 0 && smrCrossXY(this.x[i - 1 - N], this.y[i - 1 - N], X[c - 1], Y[c - 1], px, py, X[c], Y[c])) { this.rel[j] = this.rel[j - 1]; this.om[j] = 0; put(this.rel[j]); }
        this.x[i] = X[c]; this.y[i] = Y[c];
      }
    }
  }
  // o contorno: desce pela primeira coluna, corre a barra e sobe pela última
  outline() { const o = []; for (let r = 0; r < this.rows; r++) o.push(this.pt(0, r)); for (let c = 1; c < this.cols - 1; c++) o.push(this.pt(c, this.rows - 1)); for (let r = this.rows - 1; r >= 0; r--) o.push(this.pt(this.cols - 1, r)); return o; }
  stretch() { let m = 0; for (let c = 0; c < this.cols; c++) for (let r = 1; r < this.rows; r++) { const a = this.pt(c, r - 1), b = this.pt(c, r); m = Math.max(m, Math.hypot(b[0] - a[0], b[1] - a[1]) / this.seg); } return m; }
  crossed() { let n = 0; for (let r = 1; r < this.rows; r++) for (let c = 0; c < this.cols - 1; c++) if (smrCross(this.pt(c, r - 1), this.pt(c, r), this.pt(c + 1, r - 1), this.pt(c + 1, r))) n++; return n; }
  sane() { for (const v of this.x) if (!smrFin(v)) return false; for (const v of this.y) if (!smrFin(v)) return false; for (const v of this.rel) if (!smrFin(v)) return false; return this.stretch() < 1.6; }
}
function smrCrossXY(ax, ay, bx, by, cx, cy, dx, dy) {
  const o = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px);
  return o(cx, cy, dx, dy, ax, ay) * o(cx, cy, dx, dy, bx, by) < 0 && o(ax, ay, bx, by, cx, cy) * o(ax, ay, bx, by, dx, dy) < 0;
}
const smrCross = (a, b, c, d) => smrCrossXY(a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1]);

// ---------- os grãos que escorrem do corpo ----------
const SMR_BG = 56;
class SmrBodySand {
  constructor() { this.x = new Float32Array(SMR_BG); this.y = new Float32Array(SMR_BG); this.vx = new Float32Array(SMR_BG); this.vy = new Float32Array(SMR_BG); this.l = new Float32Array(SMR_BG); this.k = 0; this.r = 7; }
  rnd() { this.r = (this.r * 1103515245 + 12345) & 0x7fffffff; return this.r / 0x7fffffff; }
  add(x, y, vx, vy, spread) {
    const i = this.k; this.k = (i + 1) % SMR_BG;
    this.x[i] = x + (this.rnd() - 0.5) * spread; this.y[i] = y + (this.rnd() - 0.5) * spread * 0.5; this.vx[i] = vx + (this.rnd() - 0.5) * 40; this.vy[i] = vy + this.rnd() * 30; this.l[i] = 0.5 + this.rnd() * 0.35;
  }
  step(f) {
    for (let i = 0; i < SMR_BG; i++) {
      if (this.l[i] <= 0) continue;
      this.l[i] -= DT; this.vy[i] += 1250 * DT; this.vx[i] -= f * 130 * DT; this.x[i] += this.vx[i] * DT; this.y[i] += this.vy[i] * DT;
      if (this.y[i] > -1) { this.y[i] = -1; this.vy[i] *= -0.12; this.vx[i] *= 0.6; this.l[i] = Math.min(this.l[i], 0.14); }
    }
  }
}

// ---------- o rosto ----------
function smrMood(F) {
  const st = F.st || '';
  if (st === 'ko' || st === 'koDown') return 'out';
  if (st === 'cine') return 'listen';
  if (['hitstun', 'juggle', 'gbreak', 'cineVictim', 'grabbed', 'down', 'parried'].includes(st)) return 'pain';
  if (st === 'attack') { const mv = F.mv ? moveOf(F) : null; return mv && F.mf >= mv.s - 2 && F.mf <= mv.s + mv.a + 3 ? 'shout' : 'strain'; }
  if (st === 'block' || st === 'blockstun') return 'strain';
  if (F.smrS && F.smrS.sing > 0) return 'listen';
  return 'calm';
}

// ---------- o aparelho inteiro ----------
function smrPanels() {
  return {
    // a gola do manto vai da frente do pescoço ao ombro de trás; o pano desce pelas costas
    mantle: new SmrPanel({
      cols: 5, rows: 7, seg: 17, cone: 58 * SMR_DEG, neigh: 7 * SMR_DEG, flare: [0.04, 0.16, 0.28, 0.4, 0.52], side: -1, thigh: false, wind: 330,
      pin: (S, fr, c) => { const u = c / 4, s = S.R.s; return smrAt(S, fr, lerp(1.0, 0.8, u * u), lerp(3, -20, u) * s * fr.fa); },
    }),
    tunicF: new SmrPanel({
      cols: 3, rows: 4, seg: 12, cone: 40 * SMR_DEG, neigh: 4 * SMR_DEG, flare: [0.02, 0.12, 0.24], side: 1, thigh: true, wind: 60,
      pin: (S, fr, c) => { const p = lerp(-0.35, 1.02, c / 2) * 14.5 * S.R.s * fr.fa; return [S.hip[0] + fr.ux * 7 * S.R.s + fr.nx * p, S.hip[1] + fr.uy * 7 * S.R.s + fr.ny * p]; },
    }),
    tunicB: new SmrPanel({
      cols: 3, rows: 4, seg: 12, cone: 40 * SMR_DEG, neigh: 4 * SMR_DEG, flare: [0.02, 0.12, 0.24], side: -1, thigh: true, wind: 160,
      pin: (S, fr, c) => { const p = -lerp(-0.35, 1.02, c / 2) * 14.5 * S.R.s * fr.fa; return [S.hip[0] + fr.ux * 7 * S.R.s + fr.nx * p, S.hip[1] + fr.uy * 7 * S.R.s + fr.ny * p]; },
    }),
  };
}
function smrLookAttach(view) {
  const ex = {
    F: null, t: 0, glow: 0, ko: 0, fill: 1, resets: 0, seats: 0, prev: null, mood: 'calm', blink: 90, open: 0,
    veils: [new SmrVeil(12, 12.5, 0, 260), new SmrVeil(9, 12.5, 1.9, -120)], ...smrPanels(),
    od: { a: 0, w: 0, px: 0, vx: 0, jig: 0 }, sand: new SmrBodySand(),
  };
  ex.panels = [ex.mantle, ex.tunicF, ex.tunicB];
  ex.step = (F, T, S, live) => {
    ex.F = F;
    if (live) ex.t++;
    const P = S.P, fr = smrFrame(S), o = { f: fr.f, t: ex.t, gust: 0.5 + 0.5 * Math.sin(ex.t * 0.021 + Math.sin(ex.t * 0.0083) * 2), vx: clamp(F.vx || 0, -900, 900), vy: clamp(F.vy || 0, -900, 900), floor: -2 };
    ex.glow += (clamp(P[PX.glow], 0, 1) - ex.glow) * 0.25;
    ex.open += (clamp(P[PX.aux] * 1.4, 0, 1) - ex.open) * 0.3;
    const M = typeof G !== 'undefined' && G ? G.M : null, dead = SMR_KO_ST.has(F.st) && F.hp <= 0 && (!M || M.phase !== 'fight');
    ex.ko += ((dead ? 1 : 0) - ex.ko) * (live ? 0.05 : 0);
    ex.mood = smrMood(F);
    if (live && --ex.blink < -6) ex.blink = 110 + (ex.t * 37) % 130;
    const pin = smrVeilPin(S, fr), jump = ex.prev && Math.hypot(pin[0] - ex.prev[0], pin[1] - ex.prev[1]) > 140;
    ex.prev = pin;
    for (const v of ex.veils) {
      if (!v.ready || jump) { v.reset(pin, fr.f); ex.seats++; }
      v.step(pin, live, o);
      if (!v.sane()) { v.reset(pin, fr.f); ex.resets++; }
    }
    for (const p of ex.panels) { if (p.step(S, fr, live, o)) ex.seats++; if (!p.sane()) { p.ready = false; ex.resets++; } }
    smrOdreStep(ex, F, S, fr, live, jump);
    if (live) smrBodyPour(ex, S, fr);
  };
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, m = 220 + Math.min(dmg, 140) * 5;
    for (const v of ex.veils) v.kick(d * m, -m * 0.5);
    for (const p of ex.panels) p.kick(d * m * 0.6, -m * 0.3);
    ex.od.w += d * Math.min(0.2, dmg / 500);
    // o tranco solta areia das dobras
    const h = ex.prev; if (h) for (let i = 0; i < 7; i++) ex.sand.add(h[0], h[1] + 40, d * 120, -120, 40);
  };
  ex.recoil = () => { ex.od.w += 0.05; };
  ex.land = v => { for (const p of ex.panels) p.puff(Math.min(0.12, v / 8000)); ex.od.jig = Math.min(1, v / 1500); };
  ex.stretch = () => Math.max(...ex.veils.map(v => (v.ready ? v.stretch() : 0)), ...ex.panels.map(p => (p.ready ? p.stretch() : 0)));
  ex.crossed = () => ex.panels.reduce((n, p) => n + (p.ready ? p.crossed() : 0), 0);
  ex.sane = () => ex.veils.every(v => !v.ready || v.sane()) && ex.panels.every(p => !p.ready || p.sane());
  return ex;
}
// o odre: pêndulo amortecido que sente a aceleração do corpo; mais cheio, mais lento
function smrOdreStep(ex, F, S, fr, live, jump) {
  const od = ex.od, want = F.smrS ? clamp(F.smrS.sk / SMR_TOTAL, 0, 1) : 1, b = smrAt(S, fr, 0.5, -16);
  ex.fill += (want - ex.fill) * (live ? 0.14 : 1);
  od.at = b;
  if (jump || !smrFin(od.a) || !smrFin(od.w)) { od.a = od.w = od.vx = 0; od.px = b[0]; return; }
  if (!live) return;
  const vx = b[0] - od.px, ax = vx - od.vx; od.px = b[0]; od.vx = vx;
  od.w += -od.a * lerp(0.1, 0.055, ex.fill) + clamp(ax, -6, 6) * 0.022; od.w *= 0.88; od.a = clamp(od.a + od.w, -0.6, 0.6);
  od.jig *= 0.86;
}
function smrBodyPour(ex, S, fr) {
  const aux = clamp(S.P[PX.aux], 0, 1), G2 = ex.sand, h = S.fistF || S.hF;
  if (aux > 0.15) for (let i = 0; i < (aux > 0.7 ? 3 : 1); i++) G2.add(h[0], h[1] + 3, fr.f * 14, 40, 9);
  // a barra do manto solta um grão de vez em quando, sempre: a areia mora nela
  if (ex.mantle.ready && ex.t % 5 === 0) { const p = ex.mantle.pt((ex.t / 5) % ex.mantle.cols, ex.mantle.rows - 1); G2.add(p[0], p[1], -fr.f * 30, 10, 8); }
  G2.step(fr.f);
}
