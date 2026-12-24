// Sibila, o Oráculo dos Hábitos: aparelho físico (só apresentação; a simulação nunca lê nada daqui).
//  - O CASACO: duas abas presas no cinto. A de trás é comprida, até o tornozelo; a da frente é curta. Cada aba tem 4 colunas
//    de segmentos e cada segmento é um ângulo em volta do "para baixo" do corpo: o comprimento nunca muda, então o pano não
//    estica. Molas: gravidade efetiva (o pano atrasa quando ela arranca e balança quando freia), amarração no cinto, dobra
//    entre fileiras, vizinhas a no máximo 4° e a coxa que empurra a aba. O canal bl da pose abre as abas: é aí que o forro
//    de páginas anotadas, desenhado entre as duas, aparece inteiro.
//  - AS OITO CARTAS: cada uma tem mola própria (rigidez, amortecimento e atraso diferentes) e um giro próprio. Três
//    arranjos: órbita em volta da mão de trás (o repouso), régua alinhada no antebraço da frente (canal aux) e a escada
//    aberta em leque. Uma passa por baixo da outra pela profundidade da órbita.
//  - AS LENTES: três lentes de latão num tambor que gira devagar e trava apontando para o rival; o foco abre e fecha.
//  - A CORRENTE DO MONÓCULO (PhysRope), a FITA do caderno no quadril e a GOLA (mola de ângulo).
//  - A CARTA PREVISTA (efeito persistente sblOver, em fx/sibila-extra.js) nasce aqui quando há partida.
'use strict';

const SBL_INK = '#0b1417';
const SBL_V_JUMP = 160;            // salto de âncora maior que isso é teleporte (round, cinemática): re-assenta
const SBL_V_SLACK = 1.1;
const SBL_CARDS = 8;
const SBL_CARD_W = 17, SBL_CARD_H = 24;

function sblVFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const sblVMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const sblVBack = S => { const t = ((S.P[PX.turn] % 2) + 2) % 2; return t > 0.5 && t < 1.5; };
const sblVFin = p => !!p && Number.isFinite(p[0]) && Number.isFinite(p[1]);
function sblVHeadFrame(S) {
  const c = S.head, f = Math.sign(S.face) || 1;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { c, f, ux, uy, nx: -uy * f, ny: ux * f, hr: S.R.hr * 1.04 };
}
const sblVAt = (H, a, b) => [H.c[0] + H.ux * a * H.hr + H.nx * b * H.hr, H.c[1] + H.uy * a * H.hr + H.ny * b * H.hr];
// a partida em que este lutador está (o boneco da seleção não tem)
function sblVPartida(F) {
  const M = typeof G !== 'undefined' && G && G.M ? G.M : null;
  return M && M.fighters && F && M.fighters[F.slot] === F ? M : null;
}

// ---------- cordas ----------
// parte do passo da âncora leva os nós junto (senão o amortecimento vira arrasto quando ela corre)
function sblVRope(R, a, live, rigid) {
  if (!R.ready || !R.prevA || Math.hypot(a[0] - R.prevA[0], a[1] - R.prevA[1]) > SBL_V_JUMP) R.ready = false;
  else if (live) {
    const dx = a[0] - R.prevA[0], dy = a[1] - R.prevA[1], k = (1 - rigid) * (1 - R.damp);
    for (let i = 1; i < R.n; i++) { const p = R.pts[i], o = R.old[i]; p[0] += dx * (rigid + k); p[1] += dy * (rigid + k); o[0] += dx * rigid; o[1] += dy * rigid; }
  }
  R.step(a, null, live);
  const max = R.seg * SBL_V_SLACK;
  for (let i = 1; i < R.n; i++) {
    const p = R.pts[i], q = R.pts[i - 1], dx = p[0] - q[0], dy = p[1] - q[1], d = Math.hypot(dx, dy);
    if (!(d > max)) continue;
    const k = max / d, sx = q[0] + dx * k - p[0], sy = q[1] + dy * k - p[1];
    p[0] += sx; p[1] += sy; R.old[i][0] += sx; R.old[i][1] += sy;
  }
  R.prevA = [a[0], a[1]];
}
const sblVRopeOk = R => R.pts.every(sblVFin) && R.old.every(sblVFin);
function sblVSpring(p, want, live, k = 0.16, d = 0.2, lim = 0.7) {
  if (!live) return;
  p.v += (want - p.a) * k - p.v * d;
  p.a = clamp(p.a + p.v * 0.14, -lim, lim);
}

// ---------- o casaco ----------
const SBL_COAT_COLS = 4, SBL_COAT_NEIGH = 4 * DEG, SBL_COAT_GRAV = 1300, SBL_COAT_OPEN = 96 * DEG;
const SBL_COAT_BEND = 0.2, SBL_COAT_TIE = 0.03, SBL_COAT_DAMP = 0.87;
class SBLCoat {
  // o: side (+1 frente, −1 costas), rows, seg (u por fileira), in/out (pinos em meias-larguras do tronco), rest, open (quanto
  // o canal bl abre), cone
  constructor(o) {
    Object.assign(this, o);
    const C = SBL_COAT_COLS, n = C * this.rows;
    this.x = new Float32Array(n); this.y = new Float32Array(n);
    this.rel = new Float32Array(C * (this.rows - 1)); this.om = new Float32Array(C * (this.rows - 1)); this.push = new Float32Array(C);
    this.ready = false; this.f = 0; this.du = [0, 1]; this.pp = [0, 0]; this.pv = [0, 0]; this.acc = [0, 0];
    this.kx = 0; this.ky = 0; this.fl = 0; this.bl = 0;
    this.cx = new Float32Array(C); this.cy = new Float32Array(C); this.cf = new Float32Array(C);
  }
  idx(c, r) { return r * SBL_COAT_COLS + c; }
  sg(c, r) { return (r - 1) * SBL_COAT_COLS + c; }
  at(c, r) { const i = this.idx(c, r); return [this.x[i], this.y[i]]; }
  pin(S, fr, c) { return lerp(this.inn, this.out, c / (SBL_COAT_COLS - 1)) * S.R.tw * fr.fa; }
  // o ângulo de descanso de uma fileira: o pano cai com um leve A e abre com o canal bl (mais nas fileiras de baixo)
  restAt(r) { return this.rest + this.bl * this.open * (0.55 + 0.45 * r / (this.rows - 1)); }
  reset() { for (let r = 1; r < this.rows; r++) for (let c = 0; c < SBL_COAT_COLS; c++) this.rel[this.sg(c, r)] = this.restAt(r); this.om.fill(0); this.pv[0] = this.pv[1] = this.acc[0] = this.acc[1] = 0; this.ready = true; }
  kick(vx, vy) { if (this.ready) { this.kx += vx; this.ky += vy; } }
  flare(k) { if (this.ready) this.fl += k; }
  step(S, fr, live, bl) {
    const s = S.R.s, ox = fr.nx * this.side, oy = fr.ny * this.side, dx = -fr.ux, dy = -fr.uy;
    const bx = S.hip[0] + fr.ux * 8 * s, by = S.hip[1] + fr.uy * 8 * s;
    this.bl += (clamp(bl, 0, 1) - this.bl) * (live ? 0.3 : 0);
    if (!this.ready || Math.hypot(bx - this.pp[0], by - this.pp[1]) > SBL_V_JUMP) this.reset();
    else if (live) {
      const turn = this.f === fr.f ? Math.atan2(this.du[0] * ox + this.du[1] * oy, this.du[0] * dx + this.du[1] * dy) : 0;
      const vx = bx - this.pp[0], vy = by - this.pp[1];
      this.acc[0] = lerp(this.acc[0], vx - this.pv[0], 0.5); this.acc[1] = lerp(this.acc[1], vy - this.pv[1], 0.5);
      this.pv[0] = vx; this.pv[1] = vy;
      this.dyn(S, fr, turn, ox, oy, dx, dy);
    }
    this.f = fr.f; this.du[0] = dx; this.du[1] = dy; this.pp[0] = bx; this.pp[1] = by;
    this.place(S, fr, bx, by, ox, oy, dx, dy);
  }
  dyn(S, fr, turn, ox, oy, dx, dy) {
    // o ar: andando rápido o pano sopra para trás
    const gx = -this.acc[0] / (DT * DT) - this.pv[0] * 95, gy = SBL_COAT_GRAV - this.acc[1] / (DT * DT) - this.pv[1] * 60;
    const gEq = Math.atan2(gx * ox + gy * oy, gx * dx + gy * dy), kG = Math.min(3600, Math.hypot(gx, gy)) / 46 * DT * DT;
    const kick = (this.kx * ox + this.ky * oy) * DT / 90, fl = this.fl;
    this.kx = this.ky = this.fl = 0;
    this.thigh(S, fr, ox, oy, dx, dy);
    for (let r = 1; r < this.rows; r++) for (let c = 0; c < SBL_COAT_COLS; c++) {
      const i = this.sg(c, r), rest = this.restAt(r);
      let a = this.rel[i] + turn, w = this.om[i];
      w += kG * Math.sin(gEq - a) * (1 + r * 0.1) + (rest - a) * (SBL_COAT_TIE + this.bl * 0.16) + (kick + fl) * (0.3 + 0.22 * r);
      if (r > 1) w += (this.rel[this.sg(c, r - 1)] - a) * SBL_COAT_BEND;
      w *= SBL_COAT_DAMP; a += w;
      let lo = -this.cone * 0.6, hi = Math.min(SBL_COAT_OPEN, Math.max(this.cone, this.push[c], rest + 0.2));
      if (c > 0) { const nb = this.rel[this.sg(c - 1, r)], g = SBL_COAT_NEIGH * (1 + this.bl * 2.4); lo = Math.max(lo, nb - SBL_COAT_NEIGH); hi = Math.min(hi, nb + g); }
      lo = Math.max(lo, Math.min(this.push[c], hi));
      if (a < lo) { a = lo; if (w < 0) w *= -0.2; } else if (a > hi) { a = hi; if (w > 0) w *= -0.2; }
      this.rel[i] = a; this.om[i] = w;
    }
  }
  thigh(S, fr, ox, oy, dx, dy) {
    const P = this.push, rad = 11 * S.R.s, L = this.seg * 2.4;
    P.fill(-this.cone);
    if (this.free) return;
    for (const K of [S.kF, S.kB]) {
      const tx = K[0] - S.hip[0], ty = K[1] - S.hip[1], al = Math.atan2(tx * ox + ty * oy, tx * dx + ty * dy);
      if (!(al > 0)) continue;
      for (let c = 0; c < SBL_COAT_COLS; c++) P[c] = Math.max(P[c], al + Math.asin(clamp((rad - this.pin(S, fr, c)) * Math.cos(al) / L, -0.6, 0.6)));
    }
  }
  // no chão a fileira gira para fora até caber; se nem assim, encurta (encaixa)
  place(S, fr, bx, by, ox, oy, dx, dy) {
    const C = SBL_COAT_COLS, X = this.cx, Y = this.cy, FL = this.cf, SEG = this.seg * S.R.s, up = oy > 0 ? -this.cone : this.cone;
    for (let c = 0; c < C; c++) { const b = this.pin(S, fr, c), i = this.idx(c, 0); X[c] = this.x[i] = bx + ox * b; Y[c] = this.y[i] = by + oy * b; FL[c] = Math.max(-2, Y[c]); }
    const sy = a => (dy * Math.cos(a) + oy * Math.sin(a)) * SEG;
    for (let r = 1; r < this.rows; r++) {
      let k = 0;
      for (; k < 5; k++) {
        let fits = true;
        for (let c = 0; c < C && fits; c++) fits = Y[c] + sy(lerp(this.rel[this.sg(c, r)], up, k / 5)) <= FL[c];
        if (fits) break;
      }
      if (k) for (let c = 0; c < C; c++) { const j = this.sg(c, r); this.rel[j] = lerp(this.rel[j], up, k / 5); this.om[j] = 0; }
      let t = 1;
      for (let c = 0; c < C; c++) { const q = sy(this.rel[this.sg(c, r)]); if (q > 0 && Y[c] + q > FL[c]) t = Math.min(t, Math.max(0.15, (FL[c] - Y[c]) / q)); }
      for (let c = 0; c < C; c++) {
        const a = this.rel[this.sg(c, r)], i = this.idx(c, r);
        X[c] += (dx * Math.cos(a) + ox * Math.sin(a)) * SEG * t; Y[c] += sy(a) * t;
        this.x[i] = X[c]; this.y[i] = Y[c];
      }
    }
  }
  stretch(s) {
    let m = 0;
    for (let c = 0; c < SBL_COAT_COLS; c++) for (let r = 1; r < this.rows; r++) {
      const a = this.idx(c, r - 1), b = this.idx(c, r);
      m = Math.max(m, Math.hypot(this.x[b] - this.x[a], this.y[b] - this.y[a]) / (this.seg * s));
    }
    return m;
  }
  sane(s) {
    for (let i = 0; i < this.x.length; i++) if (!Number.isFinite(this.x[i]) || !Number.isFinite(this.y[i])) return false;
    for (let i = 0; i < this.rel.length; i++) if (!Number.isFinite(this.rel[i]) || !Number.isFinite(this.om[i])) return false;
    return this.stretch(s) < 1.6;
  }
}

// ---------- as oito cartas ----------
// cada carta: posição, velocidade, giro no plano (r), virada (fl: cos dá a largura) e profundidade (z > 0 na frente)
function sblVCards() {
  return Array.from({ length: SBL_CARDS }, (_, i) => ({
    sym: i, x: 0, y: 0, vx: 0, vy: 0, r: 0, fl: 0, flV: 0, z: 0, ready: false,
    k: 0.15 + ((i * 5) % 8) * 0.012, d: 0.66 + ((i * 3) % 8) * 0.012, off: ((i * 7) % 8) * 0.4,
  }));
}
// o lugar de cada carta em cada arranjo: devolve { x, y, r, z }
function sblVCardOrbit(ex, S, i, s) {
  const a = ex.orb + i * TAU / SBL_CARDS, R = 33 * s, c = Math.cos(a), sn = Math.sin(a), f = Math.sign(S.face) || 1;
  // a órbita é inclinada: sobe do lado de fora do corpo, desce por dentro
  const o = [S.hB[0] - f * 7 * s, S.hB[1] - 5 * s];
  return { x: o[0] + (c * R * 0.86 - sn * R * 0.18) * f, y: o[1] + sn * R * 0.72 + c * R * 0.34, r: f * (c * 0.5 + 0.12), z: sn };
}
function sblVCardRuler(S, i, s) {
  let ux = S.hF[0] - S.eF[0], uy = S.hF[1] - S.eF[1];
  let d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  // a régua nunca volta por cima do rosto: com o antebraço dobrado ela abre para a frente
  const f = Math.sign(S.face) || 1;
  if (ux * f < 0.72) { ux = f * 0.72; d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d; }
  const L = (12 + i * 12.2) * s;
  return { x: S.hF[0] + ux * L, y: S.hF[1] + uy * L, r: Math.atan2(uy, ux) + Math.PI / 2, z: 2 + i * 0.01 };
}
function sblVStepCards(ex, F, S, s, live) {
  const aux = clamp(S.P[PX.aux], 0, 1), run = Math.abs(F.vx || 0);
  if (live) ex.orb += 0.018 + Math.min(0.05, run * 0.00006) + ex.orbV;
  ex.orbV *= 0.92;
  ex.cards.forEach((C, i) => {
    const a = sblVCardOrbit(ex, S, i, s), b = aux > 0.01 ? sblVCardRuler(S, i, s) : a;
    // as cartas entram na régua uma depois da outra
    const u = clamp(aux * 1.6 - i * 0.07, 0, 1), tx = lerp(a.x, b.x, u), ty = lerp(a.y, b.y, u);
    if (!C.ready || Math.hypot(tx - C.x, ty - C.y) > SBL_V_JUMP * 1.4) { C.x = tx; C.y = ty; C.vx = C.vy = 0; C.ready = true; }
    else if (live) {
      const k = lerp(C.k, 0.62, u), d = lerp(C.d, 0.34, u);
      C.vx = (C.vx + (tx - C.x) * k) * d; C.vy = (C.vy + (ty - C.y) * k) * d;
      // leva parte do passo do corpo para a mola não virar arrasto
      C.x += C.vx + lerp(ex.dx * 0.62, ex.hx, u); C.y += C.vy + lerp(ex.dy * 0.62, ex.hy, u);
    }
    // alinhada de todo, a régua é rígida: nenhuma carta fica para trás, nem no quadro em que o acerto congela
    const snap = clamp((u - 0.6) / 0.35, 0, 1);
    if (snap > 0) { C.x += (tx - C.x) * snap; C.y += (ty - C.y) * snap; }
    let dr = lerp(a.r, b.r, u) + clamp(C.vx * 0.03, -0.5, 0.5) - C.r;
    while (dr > Math.PI) dr -= TAU; while (dr < -Math.PI) dr += TAU;
    C.r += dr * snap;
    if (live) { C.r += dr * (1 - snap) * 0.3; C.flV *= 0.93; C.fl += C.flV + (Math.round(C.fl / Math.PI) * Math.PI - C.fl) * 0.08; }
    C.z = lerp(a.z, b.z, u);
  });
}

// ---------- o aparelho ----------
function sblLookAttach(view) {
  const ex = {
    F: null, S: null, t: 0, slot: 0, resets: 0, aliveT: 0, over: null, glow: 0, dx: 0, dy: 0, prevSh: null, hx: 0, hy: 0, prevH: null,
    front: new SBLCoat({ side: 1, rows: 4, seg: 15.5, inn: 0.1, out: 1.06, rest: 0.05, open: 0.75, cone: 40 * DEG }),
    back: new SBLCoat({ side: -1, rows: 6, seg: 16, inn: -0.5, out: 1.12, rest: 0.13, open: 0.95, cone: 46 * DEG, free: true }),
    chain: Object.assign(new PhysRope(6, 27, { grav: 1200, damp: 0.93, floor: -1 }), { prevA: null }),
    ribbon: [0, 1].map(i => Object.assign(new PhysRope(5, 30 - i * 7, { grav: 700, damp: 0.92, floor: -1 }), { prevA: null })),
    collar: { a: 0, v: 0 }, headA: null, coatStretch: 1,
    cards: sblVCards(), orb: 0, orbV: 0,
    lensA: 0, lensV: 0, lens: 0, focus: 1, look: [1, 0], shock: 0, sealed: 0,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S; ex.slot = F.slot || 0;
    const s = S.R.s, fr = sblVFrame(S), M = sblVPartida(F);
    if (live) ex.t++;
    if (typeof Effects !== 'undefined') {
      ex.aliveT = Effects.time;
      if (M && typeof FXD !== 'undefined' && FXD.sblOver && (!ex.over || !Effects.list.includes(ex.over))) ex.over = Effects.spawn('sblOver', { ex, slot: ex.slot, life: 1e9, layer: 'front' });
    }
    const p = ex.prevSh, j = p ? Math.hypot(S.sh[0] - p[0], S.sh[1] - p[1]) : 0;
    ex.dx = p && j < SBL_V_JUMP ? S.sh[0] - p[0] : 0; ex.dy = p && j < SBL_V_JUMP ? S.sh[1] - p[1] : 0;
    ex.prevSh = [S.sh[0], S.sh[1]];
    // o passo da mão da frente (a régua é rígida: vai com ela)
    const h = ex.prevH, m = h ? Math.hypot(S.hF[0] - h[0], S.hF[1] - h[1]) : 0;
    ex.hx = h && m < SBL_V_JUMP ? S.hF[0] - h[0] : 0; ex.hy = h && m < SBL_V_JUMP ? S.hF[1] - h[1] : 0; ex.prevH = [S.hF[0], S.hF[1]];
    const bl = S.P[PX.bl];
    ex.front.step(S, fr, live, bl); ex.back.step(S, fr, live, bl);
    ex.coatStretch = Math.max(ex.front.stretch(s), ex.back.stretch(s));
    sblVStepCards(ex, F, S, s, live);
    sblVStepLens(ex, F, S, M, live);
    const H = sblVHeadFrame(S);
    sblVRope(ex.chain, sblVAt(H, 0.02, -0.34), live, 0.72);
    const b = [S.hip[0] + fr.ux * 10 * s - fr.nx * S.R.tw * 0.55 * fr.fa, S.hip[1] + fr.uy * 10 * s - fr.ny * S.R.tw * 0.55 * fr.fa];
    ex.knot = b;
    ex.ribbon.forEach((R, i) => { sblVRope(R, b, live, 0.55); if (live) for (let k = 1; k < R.n; k++) R.pts[k][0] -= fr.nx * 0.3 + Math.sin(ex.t * 0.1 + i * 1.7 + k) * 0.12; });
    const ang = Math.atan2(H.uy, H.ux), dA = ex.headA === null ? 0 : ang - ex.headA; ex.headA = ang;
    if (live && Number.isFinite(dA) && Math.abs(dA) < 1) ex.collar.v -= dA * 1.4;
    sblVSpring(ex.collar, (F.vx || 0) * -0.0005 * fr.f, live, 0.14, 0.2, 0.4);
    // rede de segurança: valor não finito volta ao lugar (contado: nunca deve disparar)
    for (const R of [ex.chain, ...ex.ribbon]) if (R.ready && !sblVRopeOk(R)) { R.ready = false; ex.resets++; }
    for (const c of [ex.front, ex.back]) if (c.ready && !c.sane(s)) { c.ready = false; ex.resets++; }
    for (const C of ex.cards) if (!Number.isFinite(C.x + C.y + C.r + C.fl)) { C.ready = false; C.r = C.fl = C.flV = 0; ex.resets++; }
  };
  // vira todas as cartas, uma atrás da outra
  ex.flip = v => ex.cards.forEach((C, i) => { C.flV += (v || 0.35) * (0.8 + i * 0.05); });
  ex.hop = dir => { ex.back.kick(-(dir || 0) * 260, 380); ex.front.kick(-(dir || 0) * 160, 260); ex.orbV += 0.06; };
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 5, d = e.dir || 1;
    ex.back.kick(d * m * 0.7, -m * 0.35); ex.front.kick(d * m * 0.6, -m * 0.3);
    for (const R of [ex.chain, ...ex.ribbon]) if (R.ready) R.kick(R.pts[0][0], R.pts[0][1], d * m * 0.5, -m * 0.3, 60);
    // as cartas espalham e voltam
    ex.cards.forEach((C, i) => { const a = i * TAU / SBL_CARDS, q = 3 + dmg * 0.06; C.vx += d * q * 0.8 + Math.cos(a) * q; C.vy += Math.sin(a) * q - 2; C.flV += 0.2 + (i % 3) * 0.1; });
    ex.shock = Math.min(1, ex.shock + 0.4 + dmg / 90); ex.lensV += d * (0.2 + dmg / 200);
  };
  ex.recoil = () => { ex.orbV += 0.03; };
  ex.land = v => { ex.back.flare(Math.min(0.16, v / 6500)); ex.front.flare(Math.min(0.1, v / 9000)); };
  return ex;
}
// as lentes: o tambor gira devagar e trava numa das três posições; o foco segue a distância do rival
function sblVStepLens(ex, F, S, M, live) {
  const O = M ? M.fighters[1 - F.slot] : null, H = S.head;
  let lx = Math.sign(S.face) || 1, ly = 0;
  if (O && Number.isFinite(O.x)) { const dx = O.x - H[0], dy = O.y - 120 - H[1], d = Math.hypot(dx, dy) || 1; lx = dx / d; ly = dy / d; ex.dist = d; }
  ex.look[0] = lerp(ex.look[0], lx, 0.2); ex.look[1] = lerp(ex.look[1], ly, 0.2);
  ex.sealed = F.sblSealT > 0 ? 1 : 0;
  ex.lens += (clamp(S.P[PX.cl], 0, 1) - ex.lens) * 0.3;
  ex.glow += (Math.max(clamp(S.P[PX.glow], 0, 1), ex.sealed * 0.45) - ex.glow) * 0.25;
  ex.shock *= live ? 0.93 : 1;
  if (!live) return;
  // o degrau do tambor muda a cada anotação (sblGear) e fica tremendo de leve
  const want = Math.sin(ex.t * 0.021) * 0.12 + (ex.gear || 0) * TAU;
  ex.lensV = (ex.lensV + (want - ex.lensA) * 0.09) * 0.78; ex.lensA += ex.lensV;
  const near = O ? clamp((ex.dist - 90) / 500, 0, 1) : 0.5;
  ex.focus += (0.74 + near * 0.26 + Math.sin(ex.t * 0.05) * 0.03 - ex.focus) * 0.08;
}
