// Yǒng: aparelho físico (só apresentação).
//  - FITA DO COQUE: PhysRope de 7 nós e 52 u presa no coque (lado direito da cabeça); vai junto com a cabeça quando ela
//    voa. Cada nó fica a no máximo seg × 1,1 do anterior (nunca estica).
//  - CORDÕES DE SEDA: do encaixe vazio até o começo da peça solta. Voando, o cordão desenrola (folga que diminui com a
//    distância); voltando pelo Chamado, ele estica reto e vibra.
//  - OMBREIRAS DE PLACAS: uma mola de ângulo por ombro (balançam no andar, batem no golpe recebido).
//  - BRASA: a luz de dentro (encaixes vazios, rachaduras do nível 3, pescoço sem cabeça). Acende com o `glow` da pose,
//    pulsa devagar e apaga no nocaute final.
//  - Barro não sangra: as feridas genéricas da vista são esvaziadas a cada quadro (no lugar delas, as rachaduras).
//  - SAIA DE PLACAS: duas abas de lamelas (frente e trás), 3 colunas × 3 segmentos presos na faixa da cintura, cada
//    segmento um ângulo preso num cone de ±35° em volta do "para baixo" do corpo (a explicação está na classe). Na
//    Muralha de Placas (canal aux da pose) a aba da frente sobe como escudo até as mãos.
'use strict';

const YNG_INK = '#1a0f0a', YNG_EMBER_RGB = '255,179,71', YNG_EMBER_EDGE_RGB = '255,106,42';
const YNG_RIB_N = 7, YNG_RIB_LEN = 52;
const YNG_KO_ST = new Set(['ko', 'koDown']);

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function yngDFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const yngDMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const yngDBack = S => { const t = ((S.P[PX.turn] % 2) + 2) % 2; return t > 0.5 && t < 1.5; };

// as rachaduras de cada peça (desenhadas na peça, em coordenadas locais u ao longo do osso, v para o lado): três níveis,
// cada nível acrescenta uma fissura que ramifica; geradas uma vez com semente fixa
const YNG_CRACKS = (() => {
  const rr = rng(4711), out = [];
  for (let pc = 0; pc < 4; pc++) {
    const lv = [];
    for (let k = 0; k < 3; k++) {
      const pts = [], n = 5 + k;
      let u = 0.15 + rr() * 0.3, v = (rr() - 0.5) * 0.9;
      for (let i = 0; i < n; i++) { pts.push([u, v]); u += 0.08 + rr() * 0.1; v += (rr() - 0.5) * 0.7; v = clamp(v, -0.95, 0.95); }
      const br = [pts[2], [pts[2][0] + 0.1 + rr() * 0.1, pts[2][1] + (rr() - 0.5) * 0.9]];
      lv.push({ pts, br });
    }
    out.push(lv);
  }
  return out;
})();

function yngLookAttach(view) {
  const ex = {
    F: null, S: null, t: 0, ember: 0.6, glow: 0, rattle: 0, ko: 0,
    rib: new PhysRope(YNG_RIB_N, YNG_RIB_LEN, { grav: 1100, damp: 0.94, floor: -1 }),
    pld: [{ a: 0, v: 0 }, { a: 0, v: 0 }],
    cord: [{ k: 0 }, { k: 0 }, { k: 0 }], knot: [0, 0], ribResets: 0,
    skirt: [new YngSkirtFlap(1), new YngSkirtFlap(-1)], skirtResets: 0,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    // barro não sangra: no lugar das feridas, as rachaduras
    if (view.wounds) view.wounds.length = 0;
    if (live) { ex.t++; ex.rattle *= 0.88; }
    ex.glow += (clamp(S.P[PX.glow], 0, 1) - ex.glow) * 0.25;
    const M = typeof G !== 'undefined' && G ? G.M : null;
    const dead = YNG_KO_ST.has(F.st) && F.hp <= 0 && (!M || M.phase !== 'fight');
    ex.ko += ((dead ? 1 : 0) - ex.ko) * (live ? 0.02 : 0);
    const breath = 0.08 * Math.sin(ex.t * 0.05);
    ex.ember = clamp((0.55 + breath + ex.glow * 0.45) * (1 - ex.ko), 0, 1);
    yngStepPauldrons(ex, F, live);
    yngStepRibbon(ex, view, S, live);
    const fr = yngDFrame(S), aux = clamp(S.P[PX.aux], 0, 1);
    for (const sk of ex.skirt) { sk.step(S, fr, live, aux); if (!sk.sane()) { sk.ready = false; ex.skirtResets++; } }
    for (let pc = 0; pc < 3; pc++) {
      const s = F.yngS ? F.yngS[pc] : 0, taut = s === YNG_CALL || s === YNG_HOME ? 1 : 0;
      ex.cord[pc].k += (taut - ex.cord[pc].k) * 0.3;
    }
    if (ex.rib.ready && !yngRopeSane(ex.rib, ex.knot, YNG_RIB_LEN)) { ex.rib.ready = false; ex.ribResets++; }
  };
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, m = 200 + Math.min(dmg, 140) * 5;
    ex.rattle = Math.min(1.5, ex.rattle + 0.4 + dmg / 90);
    for (const p of ex.pld) p.v += d * (2 + dmg / 30);
    ex.rib.kick(ex.knot[0], ex.knot[1], d * m, -m * 0.5, 120);
    for (const sk of ex.skirt) sk.kick(d * m * 0.6, -m * 0.3);
  };
  ex.recoil = () => { ex.rattle = Math.min(1.5, ex.rattle + 0.2); };
  ex.land = v => { for (const p of ex.pld) p.v += v / 900; ex.rattle = Math.min(1.5, ex.rattle + v / 2400); for (const sk of ex.skirt) sk.flare(Math.min(0.12, v / 8000)); };
  return ex;
}

// as ombreiras: mola de ângulo; o andar e a corrida as fazem bater
function yngStepPauldrons(ex, F, live) {
  if (!live) return;
  const sway = (F.st === 'walk' || F.st === 'run') ? Math.sin(ex.t * (F.st === 'run' ? 0.5 : 0.28)) * 0.6 : 0;
  for (let i = 0; i < 2; i++) {
    const p = ex.pld[i], want = sway * (i ? -1 : 1);
    p.v += (want - p.a) * 0.18 - p.v * 0.22;
    p.a = clamp(p.a + p.v * 0.12, -0.6, 0.6);
  }
}
// o coque: do lado de trás da cabeça, um pouco acima (segue a cabeça presa ou a peça solta)
function yngKnotOf(view, S) {
  const V = view.yngV, P = V && V.pc[YNG_PC_H];
  const f = Math.sign(S.face) || 1;
  let c, ux, uy;
  if (P) { c = P.head; ux = P.up[0]; uy = P.up[1]; } else { c = S.head; ux = S.head[0] - S.neck[0]; uy = S.head[1] - S.neck[1]; const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d; }
  const hr = 21 * S.R.s / 1.0;
  // de lado: o coque no alto, do lado de trás (o lado direito do soldado fica para trás quando ele olha para a frente)
  return [c[0] + ux * hr * 0.55 - uy * f * -hr * 0.62, c[1] + uy * hr * 0.55 + ux * f * -hr * 0.62];
}
function yngStepRibbon(ex, view, S, live) {
  ex.knot = yngKnotOf(view, S);
  const R = ex.rib;
  R.step(ex.knot, null, live);
  const P = R.pts, seg = YNG_RIB_LEN / (YNG_RIB_N - 1);
  // a fita voa um pouco para trás (o vento do movimento) e nunca estica
  if (live) for (let i = 1; i < YNG_RIB_N; i++) P[i][0] += -(Math.sign(S.face) || 1) * 0.35 * (i / YNG_RIB_N) + Math.sin(ex.t * 0.2 + i) * 0.25;
  for (let i = 1; i < YNG_RIB_N; i++) {
    const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dy);
    if (d > seg * 1.1) { P[i][0] = P[i - 1][0] + dx / d * seg * 1.1; P[i][1] = P[i - 1][1] + dy / d * seg * 1.1; }
  }
}
// rede de segurança: corda com valor não finito ou longe da âncora volta ao lugar
function yngRopeSane(R, a, len) {
  for (const p of R.pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.hypot(p[0] - a[0], p[1] - a[1]) > len * 1.6) return false;
  return true;
}

// ---------- a saia de placas ----------
// Cada aba tem 3 colunas de lamelas com 3 segmentos (4 fileiras de nós) presas na faixa da cintura. Cada segmento é só
// um ângulo em relação ao "para baixo" do corpo (positivo para fora da aba: a da frente para o rosto, a de trás para as
// costas), então o comprimento nunca muda e a aba não estica nem amassa. O ângulo fica preso num cone de ±35° em volta
// do "para baixo" do corpo (a aba nunca vira prancha, leque nem sobe). As molas: a gravidade efetiva (a gravidade menos
// a aceleração da cintura: a aba atrasa quando o corpo arranca e balança quando ele freia), a amarração no cinto (volta
// a pender junto do corpo), a dobra entre fileiras (a de baixo atrasa e acompanha) e a vizinha (colunas vizinhas a no
// máximo 2° uma da outra, como lamelas amarradas: as fileiras nunca cruzam nem abrem em leque). A coxa empurra a aba só girando-a para fora, nunca ao
// longo da coxa. Na Muralha de Placas (canal aux da pose) a aba da frente sobe como escudo: o cone se abre só ali.
const YNG_SK_COLS = 3, YNG_SK_ROWS = 4, YNG_SK_SEG = 15, YNG_SK_GRAV = 1500;
const YNG_SK_CONE = 35 * Math.PI / 180, YNG_SK_NEIGH = 2 * Math.PI / 180, YNG_SK_SHIELD = 150 * Math.PI / 180;
const YNG_SK_REST = 0.05, YNG_SK_TIE = 0.02, YNG_SK_BEND = 0.22, YNG_SK_DAMP = 0.86;
class YngSkirtFlap {
  // side: 1 = a aba da frente (abre para o rosto), -1 = a de trás
  constructor(side) {
    this.side = side; this.n = YNG_SK_COLS * YNG_SK_ROWS;
    this.x = new Float32Array(this.n); this.y = new Float32Array(this.n);
    const m = YNG_SK_COLS * (YNG_SK_ROWS - 1);
    this.rel = new Float32Array(m); this.om = new Float32Array(m); this.push = new Float32Array(YNG_SK_COLS);
    this.ready = false; this.f = 0; this.du = [0, 1]; this.pp = [0, 0]; this.pv = [0, 0]; this.acc = [0, 0];
    this.kx = 0; this.ky = 0; this.fl = 0; this.shieldK = 0;
    this.cx = new Float32Array(YNG_SK_COLS); this.cy = new Float32Array(YNG_SK_COLS); this.cf = new Float32Array(YNG_SK_COLS);
  }
  idx(c, r) { return r * YNG_SK_COLS + c; }
  seg(c, r) { return (r - 1) * YNG_SK_COLS + c; }
  at(c, r, out) { const i = this.idx(c, r); out[0] = this.x[i]; out[1] = this.y[i]; return out; }
  // o pino da coluna na faixa da cintura: de 4% a 102% da meia-largura do tronco para o lado da aba
  pinOff(S, fr, c) { return lerp(0.04, 1.02, c / (YNG_SK_COLS - 1)) * S.R.tw * 1.12 * fr.fa; }
  reset() { this.rel.fill(YNG_SK_REST); this.om.fill(0); this.pv[0] = this.pv[1] = this.acc[0] = this.acc[1] = 0; this.ready = true; }
  // golpe recebido: um empurrão no mundo (u/s), girado para a aba no próximo passo
  kick(vx, vy) { if (this.ready) { this.kx += vx; this.ky += vy; } }
  // pouso: as abas abrem um pouco para fora e voltam
  flare(k) { if (this.ready) this.fl += k; }
  step(S, fr, live, aux) {
    this.shieldK = this.side > 0 && aux > 0.05 ? aux : 0;
    const s = S.R.s, ox = fr.nx * this.side, oy = fr.ny * this.side, dx = -fr.ux, dy = -fr.uy;
    const bx = S.hip[0] - fr.ux * 4 * s, by = S.hip[1] - fr.uy * 4 * s;
    if (!this.ready || Math.hypot(bx - this.pp[0], by - this.pp[1]) > 140) this.reset();
    else if (live) {
      // inércia: o segmento fica parado no mundo enquanto o corpo gira (o "para baixo" de antes medido no de agora);
      // na virada (o rosto troca de lado) a aba espelha junto
      const turn = this.f === fr.f ? Math.atan2(this.du[0] * ox + this.du[1] * oy, this.du[0] * dx + this.du[1] * dy) : 0;
      const vx = bx - this.pp[0], vy = by - this.pp[1];
      this.acc[0] = lerp(this.acc[0], vx - this.pv[0], 0.5); this.acc[1] = lerp(this.acc[1], vy - this.pv[1], 0.5);
      this.pv[0] = vx; this.pv[1] = vy;
      this.dyn(S, fr, aux, turn, ox, oy, dx, dy);
    }
    this.f = fr.f; this.du[0] = dx; this.du[1] = dy; this.pp[0] = bx; this.pp[1] = by;
    this.place(S, fr, bx, by, ox, oy, dx, dy);
  }
  dyn(S, fr, aux, turn, ox, oy, dx, dy) {
    // a gravidade efetiva (u/s²) e o ângulo em que ela deixaria a aba pender
    const gx = -this.acc[0] / (DT * DT), gy = YNG_SK_GRAV - this.acc[1] / (DT * DT);
    const gEq = Math.atan2(gx * ox + gy * oy, gx * dx + gy * dy), kG = Math.min(4000, Math.hypot(gx, gy)) / 40 * DT * DT;
    const shield = this.shieldK, hi0 = lerp(YNG_SK_CONE, YNG_SK_SHIELD, shield);
    const kick = (this.kx * ox + this.ky * oy) * DT / 90, fl = this.fl;
    this.kx = this.ky = this.fl = 0;
    this.thighPush(S, fr, ox, oy, dx, dy);
    for (let r = 1; r < YNG_SK_ROWS; r++) for (let c = 0; c < YNG_SK_COLS; c++) {
      const i = this.seg(c, r);
      let a = this.rel[i] + turn, w = this.om[i];
      w += kG * Math.sin(gEq - a) + (YNG_SK_REST - a) * YNG_SK_TIE + (kick + fl) * (0.4 + 0.3 * r);
      if (r > 1) w += (this.rel[this.seg(c, r - 1)] - a) * YNG_SK_BEND;
      if (shield) w += (YNG_SK_SHIELD * shield - a) * 0.3 * shield;
      w *= YNG_SK_DAMP; a += w;
      // os limites: o cone, a vizinha (já andou neste passo) e a coxa
      let lo = -YNG_SK_CONE, hi = hi0;
      if (c > 0) { const nb = this.rel[this.seg(c - 1, r)]; lo = Math.max(lo, nb - YNG_SK_NEIGH); hi = Math.min(hi, nb + YNG_SK_NEIGH); }
      lo = Math.max(lo, Math.min(this.push[c], hi));
      if (a < lo) { a = lo; if (w < 0) w *= -0.2; } else if (a > hi) { a = hi; if (w > 0) w *= -0.2; }
      this.rel[i] = a; this.om[i] = w;
    }
  }
  // o ângulo mínimo de cada coluna para passar por fora das coxas que estão do lado da aba (a coxa só gira a aba)
  thighPush(S, fr, ox, oy, dx, dy) {
    const P = this.push, rad = 11 * S.R.s, L = YNG_SK_SEG * 2.2;
    P.fill(-YNG_SK_CONE);
    for (const K of [S.kF, S.kB]) {
      const tx = K[0] - S.hip[0], ty = K[1] - S.hip[1], al = Math.atan2(tx * ox + ty * oy, tx * dx + ty * dy);
      if (!(al > 0)) continue;
      for (let c = 0; c < YNG_SK_COLS; c++) {
        const need = al + Math.asin(clamp((rad - this.pinOff(S, fr, c)) * Math.cos(al) / L, -0.6, 0.6));
        if (need > P[c]) P[c] = need;
      }
    }
  }
  // os nós: do pino, fileira a fileira, sem passar do chão. No chão a fileira inteira gira junto até a borda do cone que
  // sobe mais (deitado, a aba fica rente ao chão); se nem assim couber, as lamelas da fileira encaixam nas de cima (os
  // segmentos encurtam juntos, na mesma direção: nunca dobram para fora do cone nem cruzam). Com o corpo deitado, o chão
  // da coluna é o próprio pino.
  place(S, fr, bx, by, ox, oy, dx, dy) {
    const X = this.cx, Y = this.cy, FL = this.cf, SEG = YNG_SK_SEG, up = oy > 0 ? -YNG_SK_CONE : YNG_SK_CONE;
    for (let c = 0; c < YNG_SK_COLS; c++) {
      const b = this.pinOff(S, fr, c), i = this.idx(c, 0);
      X[c] = this.x[i] = bx + ox * b; Y[c] = this.y[i] = by + oy * b; FL[c] = Math.max(-1, Y[c]);
    }
    const syAt = a => (dy * Math.cos(a) + oy * Math.sin(a)) * SEG;
    for (let r = 1; r < YNG_SK_ROWS; r++) {
      let k = 0;
      for (; k < 4; k++) {
        let fits = true;
        for (let c = 0; c < YNG_SK_COLS && fits; c++) fits = Y[c] + syAt(lerp(this.rel[this.seg(c, r)], up, k / 4)) <= FL[c];
        if (fits) break;
      }
      if (k) for (let c = 0; c < YNG_SK_COLS; c++) { const j = this.seg(c, r); this.rel[j] = lerp(this.rel[j], up, k / 4); this.om[j] = 0; }
      let t = 1;
      for (let c = 0; c < YNG_SK_COLS; c++) { const sy = syAt(this.rel[this.seg(c, r)]); if (sy > 0 && Y[c] + sy > FL[c]) t = Math.min(t, Math.max(0.2, (FL[c] - Y[c]) / sy)); }
      for (let c = 0; c < YNG_SK_COLS; c++) {
        const a = this.rel[this.seg(c, r)], i = this.idx(c, r);
        X[c] += (dx * Math.cos(a) + ox * Math.sin(a)) * SEG * t; Y[c] += syAt(a) * t;
        this.x[i] = X[c]; this.y[i] = Y[c];
      }
    }
  }
  // maior razão entre um elo vertical e o comprimento natural (o teste do pano que não estica)
  stretch() {
    let m = 0;
    for (let c = 0; c < YNG_SK_COLS; c++) for (let r = 1; r < YNG_SK_ROWS; r++) {
      const a = this.idx(c, r - 1), b = this.idx(c, r);
      m = Math.max(m, Math.hypot(this.x[b] - this.x[a], this.y[b] - this.y[a]) / YNG_SK_SEG);
    }
    return m;
  }
  sane() {
    for (let i = 0; i < this.n; i++) if (!Number.isFinite(this.x[i]) || !Number.isFinite(this.y[i])) return false;
    for (let i = 0; i < this.rel.length; i++) if (!Number.isFinite(this.rel[i]) || !Number.isFinite(this.om[i])) return false;
    return this.stretch() < 1.6;
  }
}
