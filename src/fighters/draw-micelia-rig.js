// Micélia: aparelho físico (só apresentação; a simulação nunca lê nada daqui).
//  - PANO POR ÂNGULOS (MclFold): o véu e as abas do vestido são colunas de segmentos, e cada segmento é só um ângulo em
//    relação ao "para baixo" (o do mundo no véu, o do corpo no vestido), preso num cone. O comprimento nunca muda (o pano não
//    estica) e colunas vizinhas ficam a poucos graus da abertura natural uma da outra (as fileiras não cruzam).
//  - VÉU: 7 colunas × 6 fileiras presas na aba do chapéu, da ponta de trás até acima do rosto; cai até o quadril.
//  - VESTIDO: aba da frente (até o joelho) e aba de trás (até a canela), com as prateleiras de orelha-de-pau por fora. A coxa
//    só gira a aba para fora; a perna que passa do cone sai por cima dela.
//  - CHAPÉU: mola de inclinação (atrasa quando a cabeça arranca, pula no pouso), lamelas (0 fechadas, 1 abertas) com mola
//    própria e o caminho da cabeça para a mão no Chapéu Aberto.
//  - TEXTURA VIVA: um Gray-Scott 2D de 64×64 por vista, dois passos por quadro. F e k andam de "pontos" para "labirinto"
//    conforme a colônia cresce; o desenho a usa no chapéu e no vestido.
//  - Teleporte da vista (troca de round, cena) reassenta e conta em `seats`; valor não finito reassenta e conta em `resets`.
'use strict';

const MCL_DEG = Math.PI / 180, MCL_TELEPORT = 150;
const MCL_INK = '#1B0F14';

const mclMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const mclFin = v => Number.isFinite(v) && Math.abs(v) < 1e5;
// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto); fa achata de perfil no giro
function mclFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const mclAt = (S, fr, a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * fr.fa, S.hip[1] + fr.uy * a + fr.ny * b * fr.fa];
function mclHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.5, Math.abs(S.face));
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
const mclTurned = S => { const t = ((S.P[PX.turn] % 2) + 2) % 2; return t > 0.5 && t < 1.5; };

// ---------- o chapéu ----------
const MCL_HAT_W = 50, MCL_HAT_H = 30;
// referencial do chapéu: c (centro da aba), a (ao longo da aba, para a frente), b (para o alto da copa)
function mclHatGeo(S, ex, off = clamp(ex.hatOff, 0, 1)) {
  const H = mclHeadFrame(S), hr = S.R.hr, s = S.R.s;
  // na cabeça: a aba assenta na testa, um pouco para trás, inclinada para a frente
  const tilt = (0.13 + ex.tilt) * H.f, c0 = [S.head[0] + H.ux * hr * 0.5 - H.nx * hr * 0.12 * H.fa, S.head[1] + H.uy * hr * 0.5 - H.ny * hr * 0.12 * H.fa];
  const ca = Math.cos(tilt), sa = Math.sin(tilt), bx = H.ux * ca - H.uy * sa, by = H.ux * sa + H.uy * ca;
  let c = c0, b = [bx, by], fa = Math.max(0.7, H.fa);
  if (off > 0.01) {
    // na mão: a copa para cima, a aba quase deitada, um pouco além dos dedos
    const h1 = [S.hF[0] + H.f * 12 * s, S.hF[1] - 4 * s], ang = Math.sin(ex.spin) * 0.35;
    c = mclMix(c0, h1, off);
    b = [lerp(bx, Math.sin(ang), off), lerp(by, -Math.cos(ang), off)];
    const L = Math.hypot(b[0], b[1]) || 1; b = [b[0] / L, b[1] / L];
  }
  return { c, b, a: [-b[1] * H.f, b[0] * H.f], w: MCL_HAT_W * s * fa, h: MCL_HAT_H * s, f: H.f, off };
}
// ponto do chapéu: x de -1 (aba de trás) a 1 (aba da frente), y em alturas de copa (positivo para cima)
const mclHatPt = (K, x, y) => [K.c[0] + K.a[0] * x * K.w + K.b[0] * y * K.h, K.c[1] + K.a[1] * x * K.w + K.b[1] * y * K.h];

// ---------- o pano por ângulos ----------
class MclFold {
  // o: { cols, rows, seg, cone, neigh, rest: [por coluna], grav, damp, tie, bend, world }
  constructor(o) {
    this.o = o; this.nc = o.cols; this.nr = o.rows;
    const n = o.cols * (o.rows + 1), m = o.cols * o.rows;
    this.x = new Float64Array(n); this.y = new Float64Array(n);
    this.rel = new Float64Array(m); this.om = new Float64Array(m); this.push = new Float64Array(o.cols).fill(-9);
    this.ready = false; this.pp = [0, 0]; this.pv = [0, 0]; this.acc = [0, 0]; this.f = 0; this.ang = 0; this.kx = 0; this.ky = 0;
  }
  at(c, r) { const i = r * this.nc + c; return [this.x[i], this.y[i]]; }
  col(c) { const out = []; for (let r = 0; r <= this.nr; r++) out.push(this.at(c, r)); return out; }
  row(r) { const out = []; for (let c = 0; c < this.nc; c++) out.push(this.at(c, r)); return out; }
  kick(vx, vy) { if (this.ready) { this.kx += vx; this.ky += vy; } }
  reset() {
    for (let r = 0; r < this.nr; r++) for (let c = 0; c < this.nc; c++) { this.rel[r * this.nc + c] = this.o.rest[c]; this.om[r * this.nc + c] = 0; }
    this.pv[0] = this.pv[1] = this.acc[0] = this.acc[1] = 0; this.ready = true;
  }
  // pins: os pontos presos; side ±1: para que lado do mundo o ângulo positivo abre; down: ângulo do "para baixo" (0 = mundo)
  step(pins, side, down, live, wind = 0) {
    const m = pins[this.nc >> 1];
    let seated = false;
    if (!this.ready || Math.hypot(m[0] - this.pp[0], m[1] - this.pp[1]) > MCL_TELEPORT) { this.reset(); seated = true; }
    else if (live) {
      if (this.f && this.f !== side) for (let i = 0; i < this.rel.length; i++) this.om[i] *= 0.3;
      const vx = m[0] - this.pp[0], vy = m[1] - this.pp[1];
      this.acc[0] = lerp(this.acc[0], vx - this.pv[0], 0.5); this.acc[1] = lerp(this.acc[1], vy - this.pv[1], 0.5);
      this.pv[0] = vx; this.pv[1] = vy;
      const turn = this.f === side ? (this.ang - down) * side : 0;
      this.dyn(side, down, turn, wind);
    }
    this.f = side; this.ang = down; this.pp[0] = m[0]; this.pp[1] = m[1];
    this.place(pins, side, down);
    return seated;
  }
  dyn(side, down, turn, wind) {
    const o = this.o, nc = this.nc, dt2 = DT * DT;
    // a gravidade efetiva no referencial do pano: menos a aceleração do apoio e um arrasto do ar pela velocidade
    const gx = -this.acc[0] / dt2 - this.pv[0] / DT * o.air + wind, gy = Math.max(300, o.grav - this.acc[1] / dt2 - this.pv[1] / DT * o.air);
    const ca = Math.cos(down), sa = Math.sin(down), lx = (gx * ca + gy * sa) * side, ly = -gx * sa + gy * ca;
    const eq = Math.atan2(lx, ly), kG = Math.min(4200, Math.hypot(gx, gy)) / 42 * dt2, kick = this.kx * side * DT / 90;
    this.kx = this.ky = 0;
    for (let r = 0; r < this.nr; r++) for (let c = 0; c < nc; c++) {
      const i = r * nc + c, rest = o.rest[c];
      let a = this.rel[i] + turn * o.lag, w = this.om[i];
      w += kG * Math.sin(eq - a) + (rest - a) * o.tie + kick * (0.4 + 0.22 * r);
      if (r > 0) w += (this.rel[i - nc] - a) * o.bend;
      w *= o.damp; a += w;
      let lo = -o.cone, hi = o.cone;
      if (c > 0) { const nb = this.rel[i - 1] + rest - o.rest[c - 1]; lo = Math.max(lo, nb - o.neigh); hi = Math.min(hi, nb + o.neigh); }
      if (hi < lo) hi = lo;
      lo = Math.min(Math.max(lo, this.push[c]), hi);
      if (a < lo) { a = lo; if (w < 0) w *= -0.2; } else if (a > hi) { a = hi; if (w > 0) w *= -0.2; }
      this.rel[i] = a; this.om[i] = w;
    }
  }
  place(pins, side, down) {
    const nc = this.nc, L = this.o.seg, ca = Math.cos(down), sa = Math.sin(down);
    for (let c = 0; c < nc; c++) { this.x[c] = pins[c][0]; this.y[c] = Math.min(pins[c][1], -1); }
    for (let r = 0; r < this.nr; r++) for (let c = 0; c < nc; c++) {
      const k = r * nc + c, i = k + nc, x = this.x[k], y = this.y[k], a = this.rel[k], lx = Math.sin(a) * side, ly = Math.cos(a);
      this.lay(i, x, y, (lx * ca - ly * sa) * L, (lx * sa + ly * ca) * L, side);
      if (!c || !this.cuts(i)) continue;
      // o chapéu em pé ou a cintura deitada empilham os pinos: a coluna que cortaria a vizinha corre paralela a ela
      this.lay(i, x, y, this.x[i - 1] - this.x[k - 1], this.y[i - 1] - this.y[k - 1], side);
      this.rel[k] = lerp(this.rel[k], this.rel[k - 1], 0.5); this.om[k] *= 0.5;
      if (!this.cuts(i)) continue;
      // amontoado no chão: o elo encurta e para um pouco antes da ponta da vizinha
      const ex = this.x[i - 1] - x, ey = this.y[i - 1] - y, k1 = Math.min(0.97, L / (Math.hypot(ex, ey) || 1));
      this.x[i] = x + ex * k1; this.y[i] = y + ey * k1;
    }
  }
  // assenta o elo i a partir de (x, y), com o comprimento certo; no chão ele deita para o lado em que já ia
  lay(i, x, y, dx, dy, side) {
    const L = this.o.seg, d = Math.hypot(dx, dy) || 1;
    dx *= L / d; dy *= L / d;
    if (y + dy > -1) { dy = -1 - y; dx = -side * Math.sqrt(Math.max(0, L * L - dy * dy)); }
    this.x[i] = x + dx; this.y[i] = y + dy;
  }
  cuts(i) {
    const { x, y, nc } = this, k = i - nc;
    return mclSegCross([x[k - 1], y[k - 1]], [x[i - 1], y[i - 1]], [x[k], y[k]], [x[i], y[i]]);
  }
  stretch() {
    let m = 0;
    for (let i = this.nc; i < this.x.length; i++) m = Math.max(m, Math.hypot(this.x[i] - this.x[i - this.nc], this.y[i] - this.y[i - this.nc]) / this.o.seg);
    return m;
  }
  // elos verticais vizinhos que se cortam
  crossed() {
    let n = 0;
    for (let r = 1; r <= this.nr; r++) for (let c = 0; c < this.nc - 1; c++) if (mclSegCross(this.at(c, r - 1), this.at(c, r), this.at(c + 1, r - 1), this.at(c + 1, r))) n++;
    return n;
  }
  sane() { for (let i = 0; i < this.x.length; i++) if (!mclFin(this.x[i]) || !mclFin(this.y[i])) return false; return true; }
}
function mclSegCross(a, b, c, d) {
  const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return o(c, d, a) * o(c, d, b) < -1e-4 && o(a, b, c) * o(a, b, d) < -1e-4;
}

// ---------- véu e vestido ----------
const MCL_VEIL_X = [-0.97, -0.78, -0.58, -0.37, -0.14, 0.1, 0.34];
const MCL_VEIL = { cols: 7, rows: 6, seg: 16.5, cone: 74 * MCL_DEG, neigh: 5 * MCL_DEG, rest: [-0.13, -0.09, -0.05, -0.01, 0.02, 0.05, 0.08], grav: 900, damp: 0.86, tie: 0.012, bend: 0.12, air: 1.1, lag: 0 };
const MCL_SKIRT_B = { cols: 4, rows: 5, seg: 12.6, cone: 46 * MCL_DEG, neigh: 5 * MCL_DEG, rest: [0.02, 0.12, 0.23, 0.34], grav: 1500, damp: 0.84, tie: 0.03, bend: 0.2, air: 0.5, lag: 1 };
const MCL_SKIRT_F = { cols: 3, rows: 4, seg: 12, cone: 42 * MCL_DEG, neigh: 5 * MCL_DEG, rest: [0, 0.1, 0.2], grav: 1500, damp: 0.84, tie: 0.03, bend: 0.2, air: 0.5, lag: 1 };
// os pinos na cintura: de um pouco dentro da outra aba até a borda do quadril (side: 1 frente, -1 trás)
function mclSkirtPins(S, fr, side, cols) {
  const s = S.R.s, out = [];
  for (let c = 0; c < cols; c++) out.push(mclAt(S, fr, 6 * s, side * lerp(-5, 14.5, c / (cols - 1)) * s));
  return out;
}
// o ângulo mínimo de cada coluna para a aba passar por fora das coxas do lado dela (no referencial da própria aba)
function mclThighPush(P, S, side, down, cone) {
  const ca = Math.cos(down), sa = Math.sin(down);
  P.fill(-9);
  for (const K of [S.kF, S.kB]) {
    const tx = K[0] - S.hip[0], ty = K[1] - S.hip[1], al = Math.atan2((tx * ca + ty * sa) * side, -tx * sa + ty * ca);
    if (!(al > 0)) continue;
    for (let c = 0; c < P.length; c++) P[c] = Math.max(P[c], Math.min(cone, al * (0.55 + 0.4 * c / (P.length - 1)) + 0.05));
  }
}
// quanto a perna saiu por cima da aba: o ângulo da coxa além do cone, com histerese
function mclSlit(S, fr, knee, prev) {
  const tx = knee[0] - S.hip[0], ty = knee[1] - S.hip[1], out = Math.abs(Math.atan2(tx * fr.nx + ty * fr.ny, -(tx * fr.ux + ty * fr.uy)));
  return out > 54 * MCL_DEG ? 1 : out < 42 * MCL_DEG ? 0 : prev;
}

// ---------- a textura viva: Gray-Scott 2D ----------
const MCL_TEX_N = 64, MCL_TEX_STEPS = 2;
const MCL_TEX_DOTS = [0.030, 0.0620], MCL_TEX_MAZE = [0.039, 0.0605];
class MclTexture {
  constructor(seed) {
    const n = MCL_TEX_N * MCL_TEX_N;
    this.u = new Float32Array(n).fill(1); this.v = new Float32Array(n); this.u2 = new Float32Array(n); this.v2 = new Float32Array(n);
    this.k = 0; this.t = 0; this.drawn = -99; this.cv = null; this.img = null;
    // pontos espalhados (sequência fixa, sem acaso), um pouco diferentes em cada lado
    for (let i = 0; i < 26; i++) {
      const x = Math.floor(((i * 0.618034 + seed * 0.31) % 1) * MCL_TEX_N), y = Math.floor(((i * 0.754878 + seed * 0.17) % 1) * MCL_TEX_N);
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const j = ((y + a + 64) & 63) * 64 + ((x + b + 64) & 63); this.u[j] = 0.5; this.v[j] = 0.32; }
    }
  }
  // um passo com vizinhança de 5 pontos, toroidal
  step(grow) {
    const N = MCL_TEX_N, F = lerp(MCL_TEX_DOTS[0], MCL_TEX_MAZE[0], grow), K = lerp(MCL_TEX_DOTS[1], MCL_TEX_MAZE[1], grow);
    const { u, v, u2, v2 } = this;
    for (let y = 0; y < N; y++) {
      const yu = ((y + N - 1) & 63) * N, yd = ((y + 1) & 63) * N, y0 = y * N;
      for (let x = 0; x < N; x++) {
        const i = y0 + x, l = y0 + ((x + 63) & 63), r = y0 + ((x + 1) & 63), a = u[i], b = v[i], w = a * b * b;
        u2[i] = a + 0.2 * (u[l] + u[r] + u[yu + x] + u[yd + x] - 4 * a) - w + F * (1 - a);
        v2[i] = b + 0.1 * (v[l] + v[r] + v[yu + x] + v[yd + x] - 4 * b) + w - (F + K) * b;
      }
    }
    this.u = u2; this.u2 = u; this.v = v2; this.v2 = v;
    this.t++;
  }
  // a tela só é refeita a cada 6 passos; sem DOM (testes) devolve null
  canvas() {
    if (typeof document === 'undefined' || !document.createElement) return null;
    if (!this.cv) { this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = MCL_TEX_N; const c = this.cv.getContext('2d'); if (!c || !c.createImageData) { this.cv = null; return null; } this.img = c.createImageData(MCL_TEX_N, MCL_TEX_N); }
    if (this.t - this.drawn >= 6) {
      this.drawn = this.t;
      const d = this.img.data, v = this.v;
      for (let i = 0, j = 0; i < v.length; i++, j += 4) {
        const a = clamp((v[i] - 0.17) * 13, 0, 1);
        d[j] = 246; d[j + 1] = 228 - 30 * (1 - a); d[j + 2] = 200 - 50 * (1 - a); d[j + 3] = a * 255;
      }
      this.cv.getContext('2d').putImageData(this.img, 0, 0);
    }
    return this.cv;
  }
}
// aquecida uma vez por lado (o padrão já nasce formado) e copiada para cada vista
const MCL_WARM = [null, null];
function mclTextureNew(slot) {
  const k = slot ? 1 : 0;
  if (!MCL_WARM[k]) { const w = new MclTexture(k); for (let i = 0; i < 700; i++) w.step(0); MCL_WARM[k] = w; }
  const t = new MclTexture(k);
  t.u.set(MCL_WARM[k].u); t.v.set(MCL_WARM[k].v);
  return t;
}

// ---------- o aparelho inteiro ----------
// quando o golpe fica ativo, o motor encaixa o corpo na pose das hitboxes mas guarda a velocidade que ele vinha trazendo:
// numa pose agachada ela joga o tronco no chão logo depois. No quadro encaixado, o que sobra dela sai quase todo
const MCL_SETTLE = 0.12;
function mclSettle(view) {
  const b = view && view.body, rig = b && b.rig;
  if (!rig || !rig.ready || b.mode !== 'active') return;
  const W = rig.W;
  for (let i = 0; i < W.nb; i++) for (const c of [MG_B_VX, MG_B_VY, MG_B_W]) W.bset(i, c, W.st[W.bo(i) + c] * MCL_SETTLE);
}
function mclLookAttach(view) {
  const ex = {
    F: null, S: null, t: 0, tilt: 0, tiltV: 0, gill: 0.25, gillV: 0, hatOff: 0, spin: 0, shelf: 0, glow: 0, grow: 0, jolt: 0, joltV: 0,
    lastHead: null, lastV: [0, 0], resets: 0, seats: 0, slitF: 0, slitB: 0, hat: null, rim: 0, rimV: 0,
    veil: new MclFold(MCL_VEIL), back: new MclFold(MCL_SKIRT_B), front: new MclFold(MCL_SKIRT_F), tex: null,
  };
  const cloths = [ex.veil, ex.back, ex.front];
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    if (!ex.tex) ex.tex = mclTextureNew(F.slot);
    const fr = mclFrame(S), P = S.P;
    if (live) { ex.t++; mclSettle(view); }
    const hd = S.head, vx = ex.lastHead ? hd[0] - ex.lastHead[0] : 0, vy = ex.lastHead ? hd[1] - ex.lastHead[1] : 0;
    const jump = Math.hypot(vx, vy) > MCL_TELEPORT, ax = jump ? 0 : clamp(vx - ex.lastV[0], -30, 30), ay = jump ? 0 : clamp(vy - ex.lastV[1], -30, 30);
    if (live) {
      // a copa atrasa contra a aceleração da cabeça; a pose pede a inclinação (pl)
      const want = clamp(P[PX.pl], -1.2, 1.2) * 0.3;
      ex.tiltV = (ex.tiltV + (want - ex.tilt) * 0.2 - ax * fr.f * 0.006 + ay * 0.003) * 0.76;
      ex.tilt = clamp(ex.tilt + ex.tiltV, -0.6, 0.6);
      ex.gillV = (ex.gillV + (clamp(P[PX.aux], 0, 1) - ex.gill) * 0.22) * 0.72;
      ex.gill = clamp(ex.gill + ex.gillV, -0.05, 1.12);
      // a aba é mole: as pontas atrasam para cima e para baixo
      ex.rimV = (ex.rimV - ex.rim * 0.2 - ay * 0.016) * 0.8;
      ex.rim = clamp(ex.rim + ex.rimV, -0.5, 0.5);
      ex.hatOff += (clamp(P[PX.nk], 0, 1) - ex.hatOff) * 0.45;
      if (ex.hatOff > 0.2) ex.spin += 0.55; else ex.spin = 0;
      ex.shelf += (clamp(-P[PX.nk], 0, 1) - ex.shelf) * 0.4;
      ex.glow += ((F.mclFeed > 0 ? 1 : clamp(P[PX.glow], 0, 1)) - ex.glow) * 0.15;
      ex.grow += (clamp((F.mclN || 0) / 24, 0, 1) - ex.grow) * 0.02;
      for (let i = 0; i < MCL_TEX_STEPS; i++) ex.tex.step(ex.grow);
    }
    ex.lastHead = [hd[0], hd[1]]; ex.lastV = [vx, vy];
    ex.hat = mclHatGeo(S, ex);
    // o véu cai do chapéu pelo mundo; quando o chapéu vai para a mão, ele fica preso na cabeça
    const K = ex.hatOff > 0.01 ? mclHatGeo(S, ex, 0) : ex.hat;
    const pins = MCL_VEIL_X.map(x => mclHatPt(K, x, -0.04 - Math.abs(x) * x * x * ex.rim * 0.4));
    const wind = Math.sin(ex.t * 0.045) * 60 + Math.sin(ex.t * 0.021 + 1) * 40;
    if (ex.veil.step(pins, fr.f, 0, live, wind)) ex.seats++;
    // o vestido: o "para baixo" é o do corpo, meio caminho até o do mundo quando ela se inclina
    const down = Math.atan2(fr.ux, -fr.uy) * 0.55;
    mclThighPush(ex.back.push, S, -fr.f, down, MCL_SKIRT_B.cone); mclThighPush(ex.front.push, S, fr.f, down, MCL_SKIRT_F.cone);
    if (ex.back.step(mclSkirtPins(S, fr, -1, 4), -fr.f, down, live)) ex.seats++;
    ex.front.step(mclSkirtPins(S, fr, 1, 3), fr.f, down, live);
    ex.slitF = mclSlit(S, fr, S.kF, ex.slitF); ex.slitB = mclSlit(S, fr, S.kB, ex.slitB);
    for (const c of cloths) if (!c.sane()) { c.reset(); c.ready = false; ex.resets++; }
  };
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, m = 200 + Math.min(dmg, 140) * 5, f = Math.sign(ex.S ? ex.S.face : 1) || 1;
    ex.tiltV += d * f * (0.05 + dmg / 1400); ex.rimV += 0.05; ex.gillV -= 0.12;
    for (const c of cloths) c.kick(d * m, -m * 0.4);
  };
  ex.recoil = () => { ex.rimV += 0.03; ex.gillV += 0.05; };
  ex.land = v => { const k = Math.min(1, v / 1500); ex.rimV -= 0.12 * k; ex.tiltV += 0.03 * k; for (let i = 0; i < ex.back.om.length; i++) ex.back.om[i] += 0.04 * k; for (let i = 0; i < ex.front.om.length; i++) ex.front.om[i] += 0.04 * k; };
  ex.stretch = () => Math.max(...cloths.map(c => (c.ready ? c.stretch() : 0)));
  ex.crossed = () => cloths.reduce((n, c) => n + (c.ready ? c.crossed() : 0), 0);
  return ex;
}
