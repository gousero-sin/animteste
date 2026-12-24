// Ann: aparelho físico (só apresentação): TRANÇA (10 elos de 8 u, por cima do ombro) e MANGAS-FAIXA (5 de 9 u) em
// AnvChain, cada elo um ângulo de comprimento fixo; VESTIDO de duas abas de 4 × 5 (AnvGownFlap); cristais orbitais e a
// COROA DE ESPINHOS aos pés. Gelo não sangra: as feridas da vista são esvaziadas a cada quadro.
'use strict';

const ANV_INK = '#080d16', ANV_CYAN_RGB = '127,227,255', ANV_FACET_RGB = '59,180,232', ANV_EDGE_RGB = '223,248,255';
const ANV_BRAID_N = 10, ANV_BRAID_SEG = 8, ANV_SLV_N = 5, ANV_SLV_SEG = 9;
const ANV_KO_ST = new Set(['ko', 'koDown']);
const ANV_GROUND_ST = new Set(['idle', 'walk', 'run', 'block', 'brake', 'land', 'attack', 'dash', 'backdash', 'hitstun', 'cine']);
const anvAng = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function anvDFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const anvDMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const anvDBack = S => { const t = ((S.P[PX.turn] % 2) + 2) % 2; return t > 0.5 && t < 1.5; };

// ---------- cadeia de ângulos (trança e faixas) ----------
class AnvChain {
  // o: { grav, tie, bend, damp, cone, joint, floor }
  constructor(n, seg, o) {
    this.n = n; this.seg = seg; this.o = o;
    this.a = new Float32Array(n); this.w = new Float32Array(n);
    this.x = new Float32Array(n + 1); this.y = new Float32Array(n + 1);
    this.ready = false; this.pp = [0, 0]; this.pv = [0, 0]; this.acc = [0, 0]; this.kv = 0;
  }
  // repouso: um número (todos os elos) ou uma função do índice do elo
  restAt(rest, i) { return typeof rest === 'function' ? rest(i) : rest; }
  reset(rest) { for (let i = 0; i < this.n; i++) this.a[i] = this.restAt(rest, i); this.w.fill(0); this.pv[0] = this.pv[1] = this.acc[0] = this.acc[1] = 0; this.ready = true; }
  // golpe recebido: um empurrão no mundo (u/s), vira giro de cada elo pela componente perpendicular
  kick(vx, vy) {
    if (!this.ready) return;
    for (let i = 0; i < this.n; i++) {
      const s = Math.sin(this.a[i]), c = Math.cos(this.a[i]);
      this.w[i] += (-s * vx + c * vy) * DT / this.seg * 0.12 * (0.5 + i / this.n);
    }
  }
  step(px, py, rest, live) {
    py = Math.min(py, this.o.floor);
    if (!this.ready || Math.hypot(px - this.pp[0], py - this.pp[1]) > 160 || !Number.isFinite(this.restAt(rest, 0))) this.reset(rest);
    else if (live) {
      const vx = px - this.pp[0], vy = py - this.pp[1];
      this.acc[0] = lerp(this.acc[0], vx - this.pv[0], 0.5); this.acc[1] = lerp(this.acc[1], vy - this.pv[1], 0.5);
      this.pv[0] = vx; this.pv[1] = vy;
      this.dyn(rest);
    }
    this.pp[0] = px; this.pp[1] = py;
    this.place(px, py);
  }
  dyn(rest) {
    const o = this.o, gx = -this.acc[0] / (DT * DT), gy = o.grav - this.acc[1] / (DT * DT);
    const gEq = Math.atan2(gy, gx), kG = Math.min(5000, Math.hypot(gx, gy)) / 40 * DT * DT;
    for (let i = 0; i < this.n; i++) {
      let a = this.a[i], w = this.w[i];
      const ri = this.restAt(rest, i), rp = i ? this.restAt(rest, i - 1) : ri;
      // o elo de cima, somado à curva de repouso entre os dois (a dobra puxa para a curva, não para a reta)
      const prev = i ? this.a[i - 1] + anvAng(ri, rp) : ri;
      w += kG * Math.sin(gEq - a) + anvAng(ri, a) * o.tie;
      w *= o.damp; a += w;
      // a dobra puxa o ÂNGULO para o elo de cima, não a velocidade: mola em cascata ressoava e a ponta açoitava parada
      a += anvAng(prev, a) * o.bend;
      // o cone em volta do repouso e a dobra máxima em relação ao elo de cima
      const dr = anvAng(a, ri);
      if (dr > o.cone) { a = ri + o.cone; if (w > 0) w *= -0.2; } else if (dr < -o.cone) { a = ri - o.cone; if (w < 0) w *= -0.2; }
      const dp = anvAng(a, prev);
      if (dp > o.joint) { a = prev + o.joint; w *= 0.5; } else if (dp < -o.joint) { a = prev - o.joint; w *= 0.5; }
      this.a[i] = a; this.w[i] = w;
    }
  }
  // os nós a partir da âncora; o elo que passaria do chão gira até caber (o comprimento é sempre `seg`)
  place(px, py) {
    const fl = this.o.floor, S = this.seg;
    this.x[0] = px; this.y[0] = py;
    for (let i = 0; i < this.n; i++) {
      let a = this.a[i];
      const y0 = this.y[i];
      if (y0 + Math.sin(a) * S > fl) {
        const room = clamp((fl - y0) / S, -1, 1), side = Math.cos(a) >= 0 ? 1 : -1;
        const as = Math.asin(room);
        a = side > 0 ? as : Math.PI - as;
        this.a[i] = a; this.w[i] *= 0.3;
      }
      this.x[i + 1] = this.x[i] + Math.cos(a) * S; this.y[i + 1] = y0 + Math.sin(a) * S;
    }
  }
  pts() { const out = []; for (let i = 0; i <= this.n; i++) out.push([this.x[i], this.y[i]]); return out; }
  stretch() {
    let m = 0;
    for (let i = 0; i < this.n; i++) m = Math.max(m, Math.hypot(this.x[i + 1] - this.x[i], this.y[i + 1] - this.y[i]) / this.seg);
    return m;
  }
  sane() {
    for (let i = 0; i <= this.n; i++) if (!Number.isFinite(this.x[i]) || !Number.isFinite(this.y[i])) return false;
    return this.stretch() < 1.08;
  }
}

// ---------- o vestido ----------
// Cada aba: 4 colunas × 5 segmentos, cada um um ângulo a partir do "para baixo" do corpo; repouso em leque, cone de ±38°
// e a vizinha a até 4° da forma de repouso.
const ANV_SK_COLS = 4, ANV_SK_ROWS = 6, ANV_SK_SEG = 17, ANV_SK_GRAV = 1500, ANV_SK_FLOOR = -1.5;
const ANV_SK_CONE = 38 * Math.PI / 180, ANV_SK_NEIGH = 4 * Math.PI / 180;
const ANV_SK_TIE = 0.05, ANV_SK_BEND = 0.22, ANV_SK_DAMP = 0.85;
// o caimento da coluna de fora, do quadril à barra (radianos)
const ANV_SK_PROF = [0.55, 0.28, 0.12, 0.18, 0.36];
// meia largura da cintura onde a saia prende (em R.s; o tronco tem ~9 ali)
const ANV_SK_WAIST = 10.5;
class AnvGownFlap {
  constructor(side) {
    this.side = side; this.n = ANV_SK_COLS * ANV_SK_ROWS;
    this.x = new Float32Array(this.n); this.y = new Float32Array(this.n);
    const m = ANV_SK_COLS * (ANV_SK_ROWS - 1);
    this.rel = new Float32Array(m); this.om = new Float32Array(m); this.push = new Float32Array(ANV_SK_COLS);
    this.rest = new Float32Array(m);
    for (let r = 1; r < ANV_SK_ROWS; r++) for (let c = 0; c < ANV_SK_COLS; c++) this.rest[this.seg(c, r)] = ANV_SK_PROF[r - 1] * c / (ANV_SK_COLS - 1);
    this.ready = false; this.f = 0; this.du = [0, 1]; this.pp = [0, 0]; this.pv = [0, 0]; this.acc = [0, 0];
    this.kx = 0; this.ky = 0; this.fl = 0; this.pooled = 0; this.al = 0;
    this.cx = new Float32Array(ANV_SK_COLS); this.cy = new Float32Array(ANV_SK_COLS);
    this.qx = new Float32Array(ANV_SK_COLS); this.qy = new Float32Array(ANV_SK_COLS); this.lay = new Int8Array(ANV_SK_ROWS + 1);
  }
  idx(c, r) { return r * ANV_SK_COLS + c; }
  seg(c, r) { return (r - 1) * ANV_SK_COLS + c; }
  pinOff(S, fr, c) { return c / (ANV_SK_COLS - 1) * ANV_SK_WAIST * S.R.s * fr.fa; }
  reset() { this.rel.set(this.rest); this.om.fill(0); this.lay.fill(0); this.pv[0] = this.pv[1] = this.acc[0] = this.acc[1] = 0; this.ready = true; }
  kick(vx, vy) { if (this.ready) { this.kx += vx; this.ky += vy; } }
  flare(k) { if (this.ready) this.fl += k; }
  step(S, fr, live) {
    const s = S.R.s, ox = fr.nx * this.side, oy = fr.ny * this.side, dx = -fr.ux, dy = -fr.uy;
    const bx = S.hip[0] - fr.ux * 2 * s, by = S.hip[1] - fr.uy * 2 * s;
    if (!this.ready || Math.hypot(bx - this.pp[0], by - this.pp[1]) > 140) this.reset();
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
    const gx = -this.acc[0] / (DT * DT), gy = ANV_SK_GRAV - this.acc[1] / (DT * DT);
    const gEq = Math.atan2(gx * ox + gy * oy, gx * dx + gy * dy), kG = Math.min(4000, Math.hypot(gx, gy)) / 40 * DT * DT;
    const kick = (this.kx * ox + this.ky * oy) * DT / 90, fl = this.fl;
    this.kx = this.ky = this.fl = 0;
    this.thighPush(S, fr, ox, oy, dx, dy);
    const R = this.rest;
    for (let r = 1; r < ANV_SK_ROWS; r++) for (let c = 0; c < ANV_SK_COLS; c++) {
      const i = this.seg(c, r);
      let a = this.rel[i] + turn, w = this.om[i];
      w += kG * Math.sin(gEq - a) + (R[i] - a) * ANV_SK_TIE + (kick + fl) * (0.4 + 0.25 * r);
      if (r > 1) { const j = this.seg(c, r - 1); w += ((this.rel[j] - R[j]) - (a - R[i])) * ANV_SK_BEND; }
      w *= ANV_SK_DAMP; a += w;
      let lo = -ANV_SK_CONE, hi = ANV_SK_CONE;
      if (c > 0) { const j = this.seg(c - 1, r), nb = this.rel[j] - R[j] + R[i]; lo = Math.max(lo, nb - ANV_SK_NEIGH); hi = Math.min(hi, nb + ANV_SK_NEIGH); }
      // o cone manda sobre a vizinha
      lo = Math.min(lo, ANV_SK_CONE); hi = Math.max(hi, -ANV_SK_CONE);
      lo = Math.max(lo, Math.min(this.push[c], hi));
      if (a < lo) { a = lo; if (w < 0) w *= -0.2; } else if (a > hi) { a = hi; if (w > 0) w *= -0.2; }
      this.rel[i] = a; this.om[i] = w;
    }
  }
  thighPush(S, fr, ox, oy, dx, dy) {
    const P = this.push, rad = 9 * S.R.s, L = ANV_SK_SEG * 2.2;
    P.fill(-ANV_SK_CONE); this.al = 0;
    for (const K of [S.kF, S.kB]) {
      const tx = K[0] - S.hip[0], ty = K[1] - S.hip[1], al = Math.atan2(tx * ox + ty * oy, tx * dx + ty * dy);
      if (!(al > 0)) continue;
      if (al > this.al) { this.al = al; this.kn = K; }
      for (let c = 0; c < ANV_SK_COLS; c++) {
        const need = al + Math.asin(clamp((rad - this.pinOff(S, fr, c)) * Math.cos(al) / L, -0.6, 0.6));
        if (need > P[c]) P[c] = need;
      }
    }
  }
  // os nós, da cintura para a barra: o segmento que passaria do chão gira até caber (mesma corda) e a barra assenta. O
  // lado em que a fileira deitou fica guardado (lay, 8 quadros de folga ao erguer): pano no chão não atravessa o pé.
  place(S, fr, bx, by, ox, oy, dx, dy) {
    const X = this.cx, Y = this.cy, QX = this.qx, QY = this.qy, SEG = ANV_SK_SEG, FL = ANV_SK_FLOOR, LY = this.lay;
    this.pooled = 0;
    for (let c = 0; c < ANV_SK_COLS; c++) {
      const b = this.pinOff(S, fr, c), i = this.idx(c, 0);
      X[c] = this.x[i] = bx + ox * b; Y[c] = this.y[i] = Math.min(FL, by + oy * b);
    }
    for (let r = 1; r < ANV_SK_ROWS; r++) {
      const m = LY[r];
      let side = 0;
      for (let c = 0; c < ANV_SK_COLS; c++) {
        const a = this.rel[this.seg(c, r)];
        let sx = (dx * Math.cos(a) + ox * Math.sin(a)) * SEG, sy = (dy * Math.cos(a) + oy * Math.sin(a)) * SEG, lay = 0;
        QX[c] = X[c]; QY[c] = Y[c];
        if (Y[c] + sy > FL) lay = side || (side = Math.sign(m) || Math.sign(LY[r + 1]) || Math.sign(sx) || Math.sign(ox) || 1);
        else if (m && Math.sign(sx) !== Math.sign(m)) {
          // ergueu do outro lado: gira do espelho até o natural nos 8 quadros, sem saltar por baixo do pé
          const f = Math.atan2(sx, sy) * (1 - Math.abs(m) / 4);
          sx = Math.sin(f) * SEG; sy = Math.cos(f) * SEG;
          if (Y[c] + sy > FL) lay = Math.sign(m);
        }
        if (lay) [sx, sy] = this.pool(Y[c], lay);
        X[c] += sx; Y[c] += sy;
      }
      LY[r] = side ? side * 8 : m - Math.sign(m);
      // entrou na vizinha: gira no nó de cima até a linha dela (corda SEG)
      for (let c = 1; c < ANV_SK_COLS; c++) {
        if (!((X[c] - X[c - 1]) * ox + (Y[c] - Y[c - 1]) * oy < 0)) continue;
        const u = clamp(((X[c - 1] - QX[c]) * ox + (Y[c - 1] - QY[c]) * oy) / SEG, -1, 1), tx = -oy, ty = ox;
        const v = Math.sqrt(1 - u * u) * (Math.sign((X[c] - QX[c]) * tx + (Y[c] - QY[c]) * ty) || 1);
        X[c] = QX[c] + (u * ox + v * tx) * SEG; Y[c] = QY[c] + (u * oy + v * ty) * SEG;
        // no chão deita do lado da fileira; se ainda cruzar, do outro
        if (Y[c] > FL) for (let t = 0, sd = Math.sign(LY[r]) || 1; t < 2; t++, sd = -sd) {
          const [px, py] = this.pool(QY[c], sd);
          X[c] = QX[c] + px; Y[c] = QY[c] + py;
          if ((X[c] - X[c - 1]) * ox + (Y[c] - Y[c - 1]) * oy > -1.5) break;
        }
      }
      for (let c = 0; c < ANV_SK_COLS; c++) { const i = this.idx(c, r); this.x[i] = X[c]; this.y[i] = Y[c]; }
    }
  }
  // o segmento deitado a partir de um nó na altura y: desce o que cabe até o chão e o resto vai de lado (corda SEG)
  pool(y, side) {
    const room = clamp((ANV_SK_FLOOR - y) / ANV_SK_SEG, 0, 1);
    this.pooled++;
    return [side * Math.sqrt(1 - room * room) * ANV_SK_SEG, room * ANV_SK_SEG];
  }
  at(c, r) { const i = this.idx(c, r); return [this.x[i], this.y[i]]; }
  // a medida real do pano: a maior e a menor distância entre nós vizinhos da mesma coluna, sobre o segmento natural
  stretch() {
    let m = 0;
    for (let c = 0; c < ANV_SK_COLS; c++) for (let r = 1; r < ANV_SK_ROWS; r++) {
      const a = this.idx(c, r - 1), b = this.idx(c, r);
      m = Math.max(m, Math.hypot(this.x[b] - this.x[a], this.y[b] - this.y[a]) / ANV_SK_SEG);
    }
    return m;
  }
  shrink() {
    let m = 9;
    for (let c = 0; c < ANV_SK_COLS; c++) for (let r = 1; r < ANV_SK_ROWS; r++) {
      const a = this.idx(c, r - 1), b = this.idx(c, r);
      m = Math.min(m, Math.hypot(this.x[b] - this.x[a], this.y[b] - this.y[a]) / ANV_SK_SEG);
    }
    return m;
  }
  // maior ângulo de segmento (graus), para medir o cone
  maxAngle() { let m = 0; for (let i = 0; i < this.rel.length; i++) m = Math.max(m, Math.abs(this.rel[i])); return m * 180 / Math.PI; }
  // fileiras cruzadas: a coluna c+1 fica sempre do lado de fora da coluna c (projeção na normal da aba)
  crossed(S) {
    const fr = anvDFrame(S), ox = fr.nx * this.side, oy = fr.ny * this.side;
    for (let r = 1; r < ANV_SK_ROWS; r++) for (let c = 1; c < ANV_SK_COLS; c++) {
      const a = this.idx(c - 1, r), b = this.idx(c, r);
      if ((this.x[b] - this.x[a]) * ox + (this.y[b] - this.y[a]) * oy < -2) return true;
    }
    return false;
  }
  sane() {
    for (let i = 0; i < this.n; i++) if (!Number.isFinite(this.x[i]) || !Number.isFinite(this.y[i])) return false;
    for (let i = 0; i < this.rel.length; i++) if (!Number.isFinite(this.rel[i]) || !Number.isFinite(this.om[i])) return false;
    return this.stretch() < 1.6;
  }
}

// ---------- o aparelho ----------
function anvLookAttach(view) {
  const braidO = { grav: 1300, tie: 0.05, bend: 0.3, damp: 0.86, cone: 0.9, joint: 0.55, floor: -2 };
  const slvO = { grav: 1200, tie: 0.02, bend: 0.25, damp: 0.84, cone: 1.35, joint: 0.5, floor: -2 };
  const ex = {
    F: null, S: null, t: 0, glow: 0, light: 0.6, ko: 0, shake: 0,
    braid: new AnvChain(ANV_BRAID_N, ANV_BRAID_SEG, braidO),
    sleeve: [new AnvChain(ANV_SLV_N, ANV_SLV_SEG, slvO), new AnvChain(ANV_SLV_N, ANV_SLV_SEG, slvO)],
    gown: [new AnvGownFlap(1), new AnvGownFlap(-1)], resets: 0,
    orb: 0, orbV: 0.03, spikes: [], spikeT: 0, lastFoot: [0, 0], nape: [0, 0],
    // o véu de contas: o balanço (atraso do pano em relação à cabeça) e o piscar
    veil: 0, veilV: 0, headX: null, blink: 0,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    if (view.wounds) view.wounds.length = 0;
    if (live) { ex.t++; ex.shake *= 0.85; }
    ex.glow += (clamp(S.P[PX.glow], 0, 1) - ex.glow) * 0.25;
    const M = typeof G !== 'undefined' && G ? G.M : null;
    const dead = ANV_KO_ST.has(F.st) && F.hp <= 0 && (!M || M.phase !== 'fight');
    ex.ko += ((dead ? 1 : 0) - ex.ko) * (live ? 0.02 : 0);
    ex.light = clamp((0.55 + 0.1 * Math.sin(ex.t * 0.045) + ex.glow * 0.45) * (1 - ex.ko * 0.85), 0, 1);
    const fr = anvDFrame(S);
    anvStepVeil(ex, S, live);
    anvStepBraid(ex, S, fr, live);
    anvStepSleeves(ex, S, fr, live);
    for (const g of ex.gown) { g.step(S, fr, live); if (!g.sane()) { g.ready = false; ex.resets++; } }
    // os cristais orbitais: mais rápidos com Fragmentos no palco
    const frags = F.anvFs ? F.anvFs.reduce((n, v) => n + (v ? 1 : 0), 0) : 0;
    ex.orbV += ((frags ? 0.07 + frags * 0.02 : 0.025) - ex.orbV) * 0.05;
    if (live) ex.orb += ex.orbV;
    if (live) anvStepSpikes(ex, F, S);
  };
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, m = 220 + Math.min(dmg, 140) * 5;
    ex.shake = Math.min(1.5, ex.shake + 0.4 + dmg / 90);
    ex.braid.kick(d * m, -m * 0.5);
    for (const s of ex.sleeve) s.kick(d * m * 0.8, -m * 0.6);
    for (const g of ex.gown) g.kick(d * m * 0.6, -m * 0.3);
  };
  ex.recoil = () => { ex.shake = Math.min(1.5, ex.shake + 0.2); };
  ex.land = v => { for (const g of ex.gown) g.flare(Math.min(0.1, v / 9000)); ex.braid.kick(0, -v * 0.3); anvSpikeBurst(ex, ex.S, 4); };
  // a medição dos panos (o teste do pano que não estica)
  ex.stretch = () => Math.max(ex.braid.stretch(), ex.sleeve[0].stretch(), ex.sleeve[1].stretch(), ex.gown[0].stretch(), ex.gown[1].stretch());
  return ex;
}

// a raiz da trança: atrás do queixo, no lado de cá da nuca (no referencial da cabeça: um pouco para trás e para baixo)
function anvNapeOf(S, fr) {
  const hr = S.R.hr, h = S.head, ux = h[0] - S.neck[0], uy = h[1] - S.neck[1], d = Math.hypot(ux, uy) || 1;
  return [h[0] - ux / d * hr * 0.62 - fr.nx * hr * 0.34, h[1] - uy / d * hr * 0.62 - fr.ny * hr * 0.34];
}
// o repouso de cada elo, em radianos a partir do "para baixo" do tronco, para a frente do rosto: os dois primeiros passam
// por cima do ombro, os outros descem rentes ao peito
const ANV_BRAID_REST = [1.0, 0.72, 0.3, 0.16, 0.1, 0.06, 0.04, 0.04, 0.06, 0.08];
function anvStepBraid(ex, S, fr, live) {
  const p = anvNapeOf(S, fr);
  ex.nape = p;
  const down = Math.atan2(-fr.uy, -fr.ux), f = fr.f;
  ex.braidRest = ex.braidRest || (i => ex.braidDown - ex.braidF * ANV_BRAID_REST[i]);
  ex.braidDown = down; ex.braidF = f;
  ex.braid.step(p[0], p[1], ex.braidRest, live);
  if (!ex.braid.sane()) { ex.braid.ready = false; ex.resets++; }
}
// o véu balança contra o movimento da cabeça (mola amortecida) e os olhos piscam de vez em quando
function anvStepVeil(ex, S, live) {
  const hx = S.head[0];
  if (ex.headX === null || !live) { ex.headX = hx; return; }
  const v = hx - ex.headX; ex.headX = hx;
  ex.veilV += (-v * 0.012 - ex.veil) * 0.18; ex.veilV *= 0.8; ex.veil = clamp(ex.veil + ex.veilV, -0.35, 0.35);
  ex.blink = (ex.t % 211) < 6 ? 1 : 0;
}
// as faixas: presas a 55% do antebraço; repouso para baixo (gravidade do mundo), um pouco para trás
function anvStepSleeves(ex, S, fr, live) {
  const pairs = [[S.eF, S.hF], [S.eB, S.hB]];
  for (let i = 0; i < 2; i++) {
    const [e, h] = pairs[i], p = anvDMix(e, h, 0.55), ch = ex.sleeve[i];
    ch.step(p[0], p[1], Math.PI / 2 - fr.f * 0.18, live);
    if (!ch.sane()) { ch.ready = false; ex.resets++; }
  }
}

// ---------- a coroa de espinhos em volta dos pés ----------
// cada espinho: x no mundo, inclinação, altura máxima, idade e vida. Cresce depressa, fica e no fim estilhaça (os cacos
// são desenhados do próprio estado). No deslizar novos espinhos brotam à frente do pé que avança.
const ANV_SPIKE_MAX = 22;
function anvSpikeAdd(ex, x, h, lean, life) {
  if (ex.spikes.length >= ANV_SPIKE_MAX) ex.spikes.shift();
  const seed = (ex.t * 7919 + Math.round(x * 13)) >>> 0;
  ex.spikes.push({ x, h, lean, age: 0, life, seed, w: 5 + (seed % 5) });
}
function anvSpikeBurst(ex, S, n) {
  if (!S) return;
  const rr = rng(ex.t * 31 + 7);
  for (let i = 0; i < n; i++) {
    const foot = i % 2 ? S.fF : S.fB;
    anvSpikeAdd(ex, foot[0] + (rr() - 0.5) * 50, 14 + rr() * 16, (rr() - 0.5) * 0.9, 40 + rr() * 30);
  }
}
function anvStepSpikes(ex, F, S) {
  for (const s of ex.spikes) s.age++;
  ex.spikes = ex.spikes.filter(s => s.age < s.life + 14);
  const grounded = F.y > -6 && ANV_GROUND_ST.has(F.st) && !ANV_KO_ST.has(F.st);
  if (!grounded) return;
  const moving = F.st === 'walk' || F.st === 'run' || F.st === 'dash' || F.st === 'backdash' || Math.abs(F.vx) > 80;
  ex.spikeT++;
  const every = F.st === 'run' || F.st === 'dash' ? 3 : moving ? 6 : 26;
  if (ex.spikeT < every) return;
  ex.spikeT = 0;
  const rr = rng(ex.t * 131 + 3), dir = F.vx > 20 ? 1 : F.vx < -20 ? -1 : 0;
  // à frente do pé que avança (no deslizar) ou em volta dos dois (parada)
  const lead = dir ? (Math.sign(S.fF[0] - S.fB[0]) === dir ? S.fF : S.fB) : (rr() < 0.5 ? S.fF : S.fB);
  const x = lead[0] + dir * (10 + rr() * 24) + (dir ? 0 : (rr() - 0.5) * 46);
  const h = moving ? 12 + rr() * 12 : 9 + rr() * 14;
  anvSpikeAdd(ex, x, h, (rr() - 0.5) * 0.8 - dir * 0.25, moving ? 22 + rr() * 12 : 60 + rr() * 50);
}
