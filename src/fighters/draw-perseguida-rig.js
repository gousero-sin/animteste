// Perseguida: aparelho físico (só apresentação; a simulação nunca lê nada daqui).
//  - VÉU (o 披帛 das damas da corte): uma corda Verlet de seda presa nos dois pulsos e apoiada na nuca, com as duas pontas
//    soltas pendendo dos pulsos. Cada vão (pulso → nuca) tem 84 u, mais que o alcance do braço (70 u do pescoço ao
//    pulso), então o véu sempre sobra em curva e nunca estica. No Fio de Seda (canal aux da pose) a ponta da frente se
//    estende reta, para a frente, sem mudar de comprimento.
//  - VESTIDO: duas abas (frente e trás) de 3 colunas × 5 segmentos de 13 u (até o meio da canela) presos na faixa da cintura. Cada segmento é só um
//    ângulo em relação ao "para baixo" do corpo, preso num cone de ±38° (o comprimento nunca muda: a aba não estica, não
//    vira prancha e não aponta para cima). Colunas vizinhas ficam a no máximo 3° da abertura natural uma da outra (o
//    vestido abre em A, as fileiras nunca cruzam). A coxa só gira a aba para fora; quando a perna passa do cone ela sai
//    pela fenda (o desenho põe a perna por cima da aba).
//  - PINGENTES: três fios de três contas presos na faixa (frente, lado e trás), cada um uma corda Verlet curta.
//  - Rede de segurança: valor não finito ou elo absurdo recoloca o aparelho na pose (conta em `resets`); a vista que
//    teleporta o corpo (troca de round, vitrine) só reassenta (conta em `seats`).
'use strict';

const PSG_DEG = Math.PI / 180;
const PSG_VEIL_SEG = 12, PSG_VEIL_SPAN = 7, PSG_VEIL_TAIL = 5, PSG_VEIL_ITERS = 14;
const PSG_VEIL_N = PSG_VEIL_TAIL * 2 + PSG_VEIL_SPAN * 2 + 1;
const PSG_VI_F = PSG_VEIL_TAIL, PSG_VI_N = PSG_VEIL_TAIL + PSG_VEIL_SPAN, PSG_VI_B = PSG_VEIL_TAIL + PSG_VEIL_SPAN * 2;
const PSG_BEAD_N = 4, PSG_BEAD_SEG = 7;
const PSG_SK_COLS = 3, PSG_SK_ROWS = 6, PSG_SK_SEG = 13, PSG_SK_GRAV = 1500, PSG_SK_HALF = 13.5;
const PSG_SK_CONE = 38 * PSG_DEG, PSG_SK_NEIGH = 3 * PSG_DEG;
const PSG_SK_FLARE = [0.02, 0.15, 0.27];
const PSG_SK_TIE = 0.025, PSG_SK_BEND = 0.2, PSG_SK_DAMP = 0.85;
const PSG_KO_ST = new Set(['ko', 'koDown']);

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function psgFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const psgMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
// vista de costas (o giro no eixo vertical passa de meia-volta)
const psgBackView = S => { const t = ((S.P[PX.turn] % 2) + 2) % 2; return t > 0.5 && t < 1.5; };
const psgFin = v => Number.isFinite(v) && Math.abs(v) < 1e5;

// ---------- o véu ----------
class PsgVeil {
  constructor() {
    this.x = new Float64Array(PSG_VEIL_N); this.y = new Float64Array(PSG_VEIL_N);
    this.ox = new Float64Array(PSG_VEIL_N); this.oy = new Float64Array(PSG_VEIL_N);
    this.ready = false; this.nape = null;
  }
  pinOf(i) { return i === PSG_VI_F || i === PSG_VI_N || i === PSG_VI_B; }
  // assenta na pose: as pontas pendem dos pulsos e cada vão vai reto do pulso à nuca (a gravidade faz a curva)
  reset(F, N, B) {
    const put = (i, x, y) => { this.x[i] = this.ox[i] = x; this.y[i] = this.oy[i] = y; };
    for (let i = 0; i <= PSG_VEIL_TAIL; i++) put(PSG_VI_F - i, F[0], F[1] + i * PSG_VEIL_SEG);
    for (let i = 0; i <= PSG_VEIL_TAIL; i++) put(PSG_VI_B + i, B[0], B[1] + i * PSG_VEIL_SEG);
    for (let i = 1; i < PSG_VEIL_SPAN; i++) {
      const k = i / PSG_VEIL_SPAN, sag = Math.sin(Math.PI * k) * 26;
      put(PSG_VI_F + i, lerp(F[0], N[0], k), lerp(F[1], N[1], k) + sag);
      put(PSG_VI_N + i, lerp(N[0], B[0], k), lerp(N[1], B[1], k) + sag);
    }
    put(PSG_VI_N, N[0], N[1]);
    this.nape = [N[0], N[1]];
    this.ready = true;
  }
  kick(px, py, vx, vy, r = 140) {
    if (!this.ready) return;
    for (let i = 0; i < PSG_VEIL_N; i++) {
      if (this.pinOf(i)) continue;
      const w = clamp(1 - Math.hypot(this.x[i] - px, this.y[i] - py) / r, 0, 1);
      this.ox[i] -= vx * w * DT; this.oy[i] -= vy * w * DT;
    }
  }
  step(F, N, B, live, o) {
    const X = this.x, Y = this.y, OX = this.ox, OY = this.oy, seg = PSG_VEIL_SEG;
    // o véu vai junto com o corpo: o deslocamento da nuca carrega os nós (posição e posição anterior, sem somar
    // velocidade), então um pulo de 20 u por quadro não deixa o tecido para trás esticado
    if (this.nape) {
      const dx = N[0] - this.nape[0], dy = N[1] - this.nape[1];
      for (let i = 0; i < PSG_VEIL_N; i++) {
        if (this.pinOf(i)) continue;
        const k = i < PSG_VI_F || i > PSG_VI_B ? 0.6 : 0.9;
        X[i] += dx * k; Y[i] += dy * k; OX[i] += dx * k; OY[i] += dy * k;
      }
    }
    this.nape = [N[0], N[1]];
    if (live) {
      const g = 1250 * DT * DT, damp = 0.955;
      for (let i = 0; i < PSG_VEIL_N; i++) {
        if (this.pinOf(i)) continue;
        const vx = (X[i] - OX[i]) * damp, vy = (Y[i] - OY[i]) * damp;
        OX[i] = X[i]; OY[i] = Y[i];
        // o ar do movimento: as pontas voam um pouco para trás e ondulam
        const tail = i < PSG_VI_F || i > PSG_VI_B ? 1 : 0.35;
        X[i] += vx - o.f * o.drift * tail + Math.sin(o.t * 0.11 + i * 0.7) * 0.12 * tail;
        Y[i] += vy + g;
      }
    }
    // o Fio de Seda: a ponta da frente se estende reta para a frente (cada nó vai ao lugar dele na linha)
    if (o.aux > 0.05) {
      const k = clamp(o.aux, 0, 1) * 0.55, dx = o.f * 0.995, dy = -0.1;
      for (let i = 0; i < PSG_VI_F; i++) {
        const d = (PSG_VI_F - i) * seg, tx = F[0] + dx * d, ty = F[1] + dy * d;
        X[i] += (tx - X[i]) * k; Y[i] += (ty - Y[i]) * k; OX[i] += (tx - OX[i]) * k * 0.8; OY[i] += (ty - OY[i]) * k * 0.8;
      }
    }
    // as restrições: varreduras alternadas (ida e volta) convergem por igual dos dois lados de cada pino; se ainda sobrar
    // elo comprido (arranque muito forte), mais algumas varreduras até fechar
    for (let it = 0; it < PSG_VEIL_ITERS * 3; it++) {
      if (it >= PSG_VEIL_ITERS && this.stretch() < 1.03) break;
      X[PSG_VI_F] = F[0]; Y[PSG_VI_F] = F[1]; X[PSG_VI_N] = N[0]; Y[PSG_VI_N] = N[1]; X[PSG_VI_B] = B[0]; Y[PSG_VI_B] = B[1];
      const fwd = it % 2 === 0;
      for (let q = 0; q < PSG_VEIL_N - 1; q++) this.link(fwd ? q : PSG_VEIL_N - 2 - q, seg);
      for (let i = 0; i < PSG_VEIL_N; i++) if (Y[i] > o.floor) Y[i] = o.floor;
    }
    // os vãos entre pinos que ainda sobraram compridos fecham por FABRIK (ida e volta entre os dois pinos, cada elo no
    // comprimento exato): o alcance do braço (70 u) é menor que o vão (84 u), então sempre converge
    this.fabrik(PSG_VI_F, PSG_VI_N, F, N);
    this.fabrik(PSG_VI_N, PSG_VI_B, N, B);
    // as pontas soltas nunca passam do comprimento (do pulso para fora)
    for (let i = PSG_VI_F - 1; i >= 0; i--) this.clampLink(i + 1, i, seg * 1.04);
    for (let i = PSG_VI_B + 1; i < PSG_VEIL_N; i++) this.clampLink(i - 1, i, seg * 1.04);
  }
  fabrik(a, b, pa, pb) {
    const X = this.x, Y = this.y, seg = PSG_VEIL_SEG;
    let m = 0;
    for (let i = a; i < b; i++) m = Math.max(m, Math.hypot(X[i + 1] - X[i], Y[i + 1] - Y[i]));
    if (m <= seg * 1.02) return;
    for (let it = 0; it < 40; it++) {
      X[b] = pb[0]; Y[b] = pb[1];
      for (let i = b - 1; i >= a; i--) this.place(i, i + 1, seg);
      X[a] = pa[0]; Y[a] = pa[1];
      for (let i = a + 1; i <= b; i++) this.place(i, i - 1, seg);
      if (Math.hypot(X[b] - pb[0], Y[b] - pb[1]) < 0.3) break;
    }
    // o que sobrar (dobra fechada em que o FABRIK anda devagar) se reparte ao longo do vão: cada elo muda uma fração
    const rx = pb[0] - X[b], ry = pb[1] - Y[b], n = b - a;
    for (let i = a + 1; i <= b; i++) { X[i] += rx * (i - a) / n; Y[i] += ry * (i - a) / n; }
  }
  // põe o nó i a exatamente L do nó j, na direção em que ele já estava
  place(i, j, L) {
    const dx = this.x[i] - this.x[j], dy = this.y[i] - this.y[j], d = Math.hypot(dx, dy) || 1e-6;
    this.x[i] = this.x[j] + dx / d * L; this.y[i] = this.y[j] + dy / d * L;
  }
  link(i, seg) {
    const X = this.x, Y = this.y, j = i + 1, dx = X[j] - X[i], dy = Y[j] - Y[i], d = Math.hypot(dx, dy) || 1e-6;
    const pi = this.pinOf(i), pj = this.pinOf(j);
    if (pi && pj) return;
    const k = (d - seg) / d, wi = pi ? 0 : pj ? 1 : 0.5, wj = pj ? 0 : pi ? 1 : 0.5;
    X[i] += dx * k * wi; Y[i] += dy * k * wi; X[j] -= dx * k * wj; Y[j] -= dy * k * wj;
  }
  clampLink(a, b, L) {
    const dx = this.x[b] - this.x[a], dy = this.y[b] - this.y[a], d = Math.hypot(dx, dy);
    if (d > L) { this.x[b] = this.x[a] + dx / d * L; this.y[b] = this.y[a] + dy / d * L; }
  }
  // maior razão entre um elo e o comprimento natural
  stretch() {
    let m = 0;
    for (let i = 0; i < PSG_VEIL_N - 1; i++) m = Math.max(m, Math.hypot(this.x[i + 1] - this.x[i], this.y[i + 1] - this.y[i]) / PSG_VEIL_SEG);
    return m;
  }
  sane() {
    for (let i = 0; i < PSG_VEIL_N; i++) if (!psgFin(this.x[i]) || !psgFin(this.y[i]) || !psgFin(this.ox[i]) || !psgFin(this.oy[i])) return false;
    return this.stretch() < 1.6;
  }
  pts(a, b) { const out = []; for (let i = a; i <= b; i++) out.push([this.x[i], this.y[i]]); return out; }
}

// ---------- um fio de contas ----------
class PsgStrand {
  constructor() { this.x = new Float64Array(PSG_BEAD_N); this.y = new Float64Array(PSG_BEAD_N); this.ox = new Float64Array(PSG_BEAD_N); this.oy = new Float64Array(PSG_BEAD_N); this.ready = false; }
  reset(a) { for (let i = 0; i < PSG_BEAD_N; i++) { this.x[i] = this.ox[i] = a[0]; this.y[i] = this.oy[i] = a[1] + i * PSG_BEAD_SEG; } this.ready = true; }
  kick(vx, vy) { if (this.ready) for (let i = 1; i < PSG_BEAD_N; i++) { this.ox[i] -= vx * DT * (i / PSG_BEAD_N); this.oy[i] -= vy * DT * (i / PSG_BEAD_N); } }
  step(a, live, floor) {
    if (!this.ready || Math.hypot(a[0] - this.x[0], a[1] - this.y[0]) > 140) this.reset(a);
    const X = this.x, Y = this.y;
    if (live) {
      const g = 1500 * DT * DT;
      for (let i = 1; i < PSG_BEAD_N; i++) {
        const vx = (X[i] - this.ox[i]) * 0.94, vy = (Y[i] - this.oy[i]) * 0.94;
        this.ox[i] = X[i]; this.oy[i] = Y[i]; X[i] += vx; Y[i] += vy + g;
      }
    }
    for (let it = 0; it < 8; it++) {
      X[0] = a[0]; Y[0] = a[1];
      for (let i = 1; i < PSG_BEAD_N; i++) {
        const dx = X[i] - X[i - 1], dy = Y[i] - Y[i - 1], d = Math.hypot(dx, dy) || 1e-6, k = (d - PSG_BEAD_SEG) / d, w = i === 1 ? 1 : 0.5;
        X[i] -= dx * k * w; Y[i] -= dy * k * w;
        if (i > 1) { X[i - 1] += dx * k * 0.5; Y[i - 1] += dy * k * 0.5; }
      }
      for (let i = 1; i < PSG_BEAD_N; i++) if (Y[i] > floor) Y[i] = floor;
    }
    for (let i = 1; i < PSG_BEAD_N; i++) {
      const dx = X[i] - X[i - 1], dy = Y[i] - Y[i - 1], d = Math.hypot(dx, dy), L = PSG_BEAD_SEG * 1.04;
      if (d > L) { X[i] = X[i - 1] + dx / d * L; Y[i] = Y[i - 1] + dy / d * L; }
    }
  }
  stretch() { let m = 0; for (let i = 1; i < PSG_BEAD_N; i++) m = Math.max(m, Math.hypot(this.x[i] - this.x[i - 1], this.y[i] - this.y[i - 1]) / PSG_BEAD_SEG); return m; }
  sane() { for (let i = 0; i < PSG_BEAD_N; i++) if (!psgFin(this.x[i]) || !psgFin(this.y[i])) return false; return this.stretch() < 1.6; }
}

// ---------- uma aba do vestido ----------
// side: 1 = a aba da frente (abre para o rosto), -1 = a de trás. Os nós: coluna c, fileira r (r = 0 é o pino na faixa).
class PsgSkirt {
  constructor(side) {
    this.side = side; this.n = PSG_SK_COLS * PSG_SK_ROWS;
    this.x = new Float64Array(this.n); this.y = new Float64Array(this.n);
    const m = PSG_SK_COLS * (PSG_SK_ROWS - 1);
    this.rel = new Float64Array(m); this.om = new Float64Array(m); this.push = new Float64Array(PSG_SK_COLS);
    this.ready = false; this.f = 0; this.du = [0, 1]; this.pp = [0, 0]; this.pv = [0, 0]; this.acc = [0, 0];
    this.kx = 0; this.ky = 0; this.fl = 0;
    this.cx = new Float64Array(PSG_SK_COLS); this.cy = new Float64Array(PSG_SK_COLS); this.cf = new Float64Array(PSG_SK_COLS);
  }
  idx(c, r) { return r * PSG_SK_COLS + c; }
  seg(c, r) { return (r - 1) * PSG_SK_COLS + c; }
  at(c, r, out) { const i = this.idx(c, r); out[0] = this.x[i]; out[1] = this.y[i]; return out; }
  rest(c) { return PSG_SK_FLARE[c]; }
  // o pino da coluna na faixa: de 30% para dentro da outra aba (as duas se sobrepõem no meio, sem vão) até a borda do quadril
  pinOff(S, fr, c) { return lerp(-0.3, 1.05, c / (PSG_SK_COLS - 1)) * PSG_SK_HALF * S.R.s * fr.fa; }
  reset() {
    for (let r = 1; r < PSG_SK_ROWS; r++) for (let c = 0; c < PSG_SK_COLS; c++) { const i = this.seg(c, r); this.rel[i] = this.rest(c); this.om[i] = 0; }
    this.pv[0] = this.pv[1] = this.acc[0] = this.acc[1] = 0; this.ready = true;
  }
  kick(vx, vy) { if (this.ready) { this.kx += vx; this.ky += vy; } }
  flare(k) { if (this.ready) this.fl += k; }
  step(S, fr, live) {
    const s = S.R.s, ox = fr.nx * this.side, oy = fr.ny * this.side, dx = -fr.ux, dy = -fr.uy;
    // a faixa da cintura fica um pouco acima do quadril
    const bx = S.hip[0] + fr.ux * 6 * s, by = S.hip[1] + fr.uy * 6 * s;
    let seated = false;
    if (!this.ready || Math.hypot(bx - this.pp[0], by - this.pp[1]) > 140) { this.reset(); seated = true; }
    else if (live) {
      // inércia: o segmento fica parado no mundo enquanto o corpo gira; na virada a aba espelha junto
      const turn = this.f === fr.f ? Math.atan2(this.du[0] * ox + this.du[1] * oy, this.du[0] * dx + this.du[1] * dy) : 0;
      const vx = bx - this.pp[0], vy = by - this.pp[1];
      this.acc[0] = lerp(this.acc[0], vx - this.pv[0], 0.5); this.acc[1] = lerp(this.acc[1], vy - this.pv[1], 0.5);
      this.pv[0] = vx; this.pv[1] = vy;
      this.dyn(S, fr, turn, ox, oy, dx, dy);
    }
    this.f = fr.f; this.du[0] = dx; this.du[1] = dy; this.pp[0] = bx; this.pp[1] = by;
    this.place(S, fr, bx, by, ox, oy, dx, dy);
    return seated;
  }
  dyn(S, fr, turn, ox, oy, dx, dy) {
    // a gravidade efetiva (a gravidade menos a aceleração da cintura): a aba atrasa quando o corpo arranca
    const gx = -this.acc[0] / (DT * DT), gy = PSG_SK_GRAV - this.acc[1] / (DT * DT);
    const gEq = Math.atan2(gx * ox + gy * oy, gx * dx + gy * dy), kG = Math.min(4000, Math.hypot(gx, gy)) / 40 * DT * DT;
    const kick = (this.kx * ox + this.ky * oy) * DT / 90, fl = this.fl;
    this.kx = this.ky = this.fl = 0;
    this.thighPush(S, fr, ox, oy, dx, dy);
    for (let r = 1; r < PSG_SK_ROWS; r++) for (let c = 0; c < PSG_SK_COLS; c++) {
      const i = this.seg(c, r), rest = this.rest(c);
      let a = this.rel[i] + turn, w = this.om[i];
      w += kG * Math.sin(gEq - a) + (rest - a) * PSG_SK_TIE + (kick + fl) * (0.4 + 0.25 * r);
      if (r > 1) w += (this.rel[this.seg(c, r - 1)] - a) * PSG_SK_BEND;
      w *= PSG_SK_DAMP; a += w;
      // os limites: o cone, a vizinha (que já andou neste passo, na abertura natural) e a coxa
      let lo = -PSG_SK_CONE, hi = PSG_SK_CONE;
      if (c > 0) {
        const nb = this.rel[this.seg(c - 1, r)] + rest - this.rest(c - 1);
        lo = Math.max(lo, nb - PSG_SK_NEIGH); hi = Math.min(hi, nb + PSG_SK_NEIGH);
      }
      lo = Math.min(Math.max(lo, Math.min(this.push[c], hi)), hi);
      if (a < lo) { a = lo; if (w < 0) w *= -0.2; } else if (a > hi) { a = hi; if (w > 0) w *= -0.2; }
      this.rel[i] = a; this.om[i] = w;
    }
  }
  // o ângulo mínimo de cada coluna para a aba passar por fora das coxas do lado dela (a coxa só gira a aba)
  thighPush(S, fr, ox, oy, dx, dy) {
    const P = this.push, rad = 10 * S.R.s, L = PSG_SK_SEG * 2.2;
    P.fill(-PSG_SK_CONE);
    for (const K of [S.kF, S.kB]) {
      const tx = K[0] - S.hip[0], ty = K[1] - S.hip[1], al = Math.atan2(tx * ox + ty * oy, tx * dx + ty * dy);
      if (!(al > 0)) continue;
      for (let c = 0; c < PSG_SK_COLS; c++) {
        const need = al + Math.asin(clamp((rad - this.pinOff(S, fr, c)) * Math.cos(al) / L, -0.6, 0.6));
        if (need > P[c]) P[c] = need;
      }
    }
  }
  // os nós, fileira a fileira, sem passar do chão: no chão a fileira gira junto até a borda do cone que sobe mais; se nem
  // assim couber, os segmentos da fileira encurtam juntos (nunca dobram para fora do cone nem cruzam)
  place(S, fr, bx, by, ox, oy, dx, dy) {
    const X = this.cx, Y = this.cy, FL = this.cf, SEG = PSG_SK_SEG, up = oy > 0 ? -PSG_SK_CONE : PSG_SK_CONE;
    for (let c = 0; c < PSG_SK_COLS; c++) {
      const b = this.pinOff(S, fr, c), i = this.idx(c, 0);
      X[c] = this.x[i] = bx + ox * b; Y[c] = this.y[i] = by + oy * b; FL[c] = Math.max(-1, Y[c]);
    }
    const syAt = a => (dy * Math.cos(a) + oy * Math.sin(a)) * SEG;
    for (let r = 1; r < PSG_SK_ROWS; r++) {
      let k = 0;
      for (; k < 4; k++) {
        let fits = true;
        for (let c = 0; c < PSG_SK_COLS && fits; c++) fits = Y[c] + syAt(lerp(this.rel[this.seg(c, r)], up, k / 4)) <= FL[c];
        if (fits) break;
      }
      if (k) for (let c = 0; c < PSG_SK_COLS; c++) { const j = this.seg(c, r); this.rel[j] = lerp(this.rel[j], up, k / 4); this.om[j] = 0; }
      let t = 1;
      for (let c = 0; c < PSG_SK_COLS; c++) { const sy = syAt(this.rel[this.seg(c, r)]); if (sy > 0 && Y[c] + sy > FL[c]) t = Math.min(t, Math.max(0.2, (FL[c] - Y[c]) / sy)); }
      for (let c = 0; c < PSG_SK_COLS; c++) {
        const a = this.rel[this.seg(c, r)], i = this.idx(c, r);
        X[c] += (dx * Math.cos(a) + ox * Math.sin(a)) * SEG * t; Y[c] += syAt(a) * t;
        this.x[i] = X[c]; this.y[i] = Y[c];
      }
    }
  }
  stretch() {
    let m = 0;
    for (let c = 0; c < PSG_SK_COLS; c++) for (let r = 1; r < PSG_SK_ROWS; r++) {
      const a = this.idx(c, r - 1), b = this.idx(c, r);
      m = Math.max(m, Math.hypot(this.x[b] - this.x[a], this.y[b] - this.y[a]) / PSG_SK_SEG);
    }
    return m;
  }
  // fileiras cruzadas: dois elos verticais vizinhos que se cortam
  crossed() {
    let n = 0;
    for (let r = 1; r < PSG_SK_ROWS; r++) for (let c = 0; c < PSG_SK_COLS - 1; c++) {
      const a = this.idx(c, r - 1), b = this.idx(c, r), p = this.idx(c + 1, r - 1), q = this.idx(c + 1, r);
      if (psgSegCross(this.x[a], this.y[a], this.x[b], this.y[b], this.x[p], this.y[p], this.x[q], this.y[q])) n++;
    }
    return n;
  }
  // o maior ângulo de um segmento fora do "para baixo" do corpo (a aba nunca passa do cone)
  maxAngle() { let m = 0; for (let i = 0; i < this.rel.length; i++) m = Math.max(m, Math.abs(this.rel[i])); return m; }
  sane() {
    for (let i = 0; i < this.n; i++) if (!psgFin(this.x[i]) || !psgFin(this.y[i])) return false;
    for (let i = 0; i < this.rel.length; i++) if (!psgFin(this.rel[i]) || !psgFin(this.om[i])) return false;
    return this.stretch() < 1.6;
  }
}
function psgSegCross(ax, ay, bx, by, cx, cy, dx, dy) {
  const o = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px);
  const d1 = o(cx, cy, dx, dy, ax, ay), d2 = o(cx, cy, dx, dy, bx, by), d3 = o(ax, ay, bx, by, cx, cy), d4 = o(ax, ay, bx, by, dx, dy);
  return d1 * d2 < -1e-6 && d3 * d4 < -1e-6;
}

// ---------- o aparelho inteiro ----------
// os pontos de apoio no esqueleto: os pulsos, a nuca (um pouco atrás do pescoço) e os três pingentes na faixa
function psgNape(S, fr) { const s = S.R.s; return [S.neck[0] - fr.nx * 5 * s + fr.ux * 3 * s, S.neck[1] - fr.ny * 5 * s + fr.uy * 3 * s]; }
function psgBeadAnchors(S, fr) {
  const s = S.R.s, w = 12 * s * fr.fa, bx = S.hip[0] + fr.ux * 8 * s, by = S.hip[1] + fr.uy * 8 * s;
  return [0.95, 0.35, -0.7].map(k => [bx + fr.nx * w * k, by + fr.ny * w * k]);
}

function psgLookAttach(view) {
  const ex = {
    F: null, S: null, t: 0, glow: 0, ko: 0, sway: 0, resets: 0, seats: 0,
    veil: new PsgVeil(), beads: [new PsgStrand(), new PsgStrand(), new PsgStrand()],
    skirt: [new PsgSkirt(1), new PsgSkirt(-1)], slitF: 0, slitB: 0, nape: [0, 0], prevNape: null,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    if (live) ex.t++;
    ex.glow += (clamp(S.P[PX.glow], 0, 1) - ex.glow) * 0.25;
    const M = typeof G !== 'undefined' && G ? G.M : null;
    const dead = PSG_KO_ST.has(F.st) && F.hp <= 0 && (!M || M.phase !== 'fight');
    ex.ko += ((dead ? 1 : 0) - ex.ko) * (live ? 0.03 : 0);
    const fr = psgFrame(S), nape = psgNape(S, fr);
    ex.nape = nape;
    // teleporte da vista (troca de round, cena): reassenta sem contar como falha
    if (!ex.veil.ready || (ex.prevNape && Math.hypot(nape[0] - ex.prevNape[0], nape[1] - ex.prevNape[1]) > 140)) { ex.veil.reset(S.hF, nape, S.hB); ex.seats++; }
    ex.prevNape = nape;
    const drift = clamp(Math.abs(F.vx) / 900, 0, 0.6) * (F.vx * fr.f > 0 ? 1 : 0.4);
    ex.veil.step(S.hF, nape, S.hB, live, { f: fr.f, drift, t: ex.t, aux: S.P[PX.aux], floor: -1 });
    if (!ex.veil.sane()) { ex.veil.reset(S.hF, nape, S.hB); ex.resets++; }
    const an = psgBeadAnchors(S, fr);
    for (let i = 0; i < 3; i++) { const b = ex.beads[i]; b.step(an[i], live, -1); if (!b.sane()) { b.reset(an[i]); ex.resets++; } }
    for (const sk of ex.skirt) { if (sk.step(S, fr, live)) ex.seats++; if (!sk.sane()) { sk.ready = false; ex.resets++; } }
    // a fenda: a perna que passa do cone sai por cima da aba (com folga, para não piscar)
    ex.slitF = psgSlitK(S, fr, S.kF, ex.slitF);
    ex.slitB = psgSlitK(S, fr, S.kB, ex.slitB);
  };
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, m = 220 + Math.min(dmg, 140) * 5;
    ex.veil.kick(e.px || 0, e.py || -100, d * m, -m * 0.4, 160);
    for (const b of ex.beads) b.kick(d * m * 0.7, -m * 0.5);
    for (const sk of ex.skirt) sk.kick(d * m * 0.6, -m * 0.3);
  };
  ex.recoil = () => { for (const b of ex.beads) b.kick(0, -160); };
  ex.land = v => { for (const sk of ex.skirt) sk.flare(Math.min(0.12, v / 8000)); for (const b of ex.beads) b.kick(0, -Math.min(600, v * 0.3)); };
  ex.stretch = () => Math.max(ex.veil.stretch(), ...ex.beads.map(b => b.stretch()), ...ex.skirt.map(sk => (sk.ready ? sk.stretch() : 0)));
  ex.crossed = () => ex.skirt.reduce((n, sk) => n + (sk.ready ? sk.crossed() : 0), 0);
  ex.sane = () => ex.veil.sane() && ex.beads.every(b => b.sane()) && ex.skirt.every(sk => !sk.ready || sk.sane());
  return ex;
}
// quanto a perna saiu pela fenda (0 a 1): o ângulo da coxa para fora da aba, com histerese
function psgSlitK(S, fr, knee, prev) {
  const tx = knee[0] - S.hip[0], ty = knee[1] - S.hip[1];
  const out = Math.abs(Math.atan2(tx * fr.nx + ty * fr.ny, -(tx * fr.ux + ty * fr.uy)));
  const want = out > PSG_SK_CONE + 10 * PSG_DEG ? 1 : out < PSG_SK_CONE - 2 * PSG_DEG ? 0 : prev > 0.5 ? 1 : 0;
  return want;
}
