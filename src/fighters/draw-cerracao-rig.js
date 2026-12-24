// Monge Feiticeiro da Névoa — aparelho físico (só apresentação; nada aqui entra na simulação).
//  - CABELO prata: 7 mechas `PhysRope` de 10 nós (96 u) presas na nuca, como no Monge da Névoa; desfiam em névoa.
//  - MALA: `PhysRope` de 18 nós presa nos dois lados do pescoço, sobre a túnica. As contas acendem com a NÉVOA DO PALCO
//    (a densidade somada dos bancos dele, até 300).
//  - FAIXAS do antebraço: duas `PhysRope` de 5 nós que chicoteiam no golpe.
//  - OFUDAS: três talismãs de papel (`PhysRope` de 5 nós) presos na faixa atrás do quadril; tremulam e acendem.
//  - TURÍBULO: corrente de 10 elos com comprimento variável (`crrChain`), presa à mão da frente. Com a pose mandando
//    (`pl` > 0, o `sigil` do rig), a ponta vai até onde a pose manda (nos quadros ativos, exatamente: é ali que a hitbox
//    está); sem pose, o turíbulo pende e balança só na física. O rastro de fumaça guarda as últimas posições dele.
'use strict';

const CRR_HAIR_N = 7, CRR_HAIR_NODES = 10, CRR_HAIR_LEN = 96, CRR_MALA_N = 18, CRR_MALA_LEN = 132, CRR_BAND_N = 5, CRR_BAND_LEN = 30;
const CRR_TALI_N = 3, CRR_TALI_NODES = 5, CRR_TALI_LEN = 32, CRR_CHAIN_N = 10, CRR_CHAIN_HANG = 42, CRR_TRAIL_N = 16, CRR_CENSER_R = 11;
const CRR_INK = '#0d1013', CRR_ANIL = '#8fa2e6', CRR_ANIL_RGB = '143,162,230', CRR_FOG_RGB = '128,142,182', CRR_FOG_DEEP_RGB = '86,98,134';
const CRR_MIST_RGB = '186,198,232', CRR_EMBER = '#ffb46a', CRR_EMBER_RGB = '255,180,106', CRR_SILVER_RGB = '207,214,218', CRR_MARK_RGB = '169,184,242';
const CRR_FOG_FULL = 300;

// o oponente (na luta, o da partida; na vitrine, view.foe); nunca o de outra partida
function crrFoeOf(view, F) {
  if (view && view.foe) return view.foe;
  const M = typeof G !== 'undefined' && G ? G.M : null;
  if (!M || !M.fighters || !F || F.slot === undefined || M.fighters[F.slot] !== F) return null;
  return M.fighters[1 - F.slot] || null;
}
// estado da mecânica com padrão para o boneco da seleção (sem simulação: sem bancos)
const crrBanksOf = F => (F && Array.isArray(F.crrBanks) ? F.crrBanks : []);
const crrFogOf = F => crrBanksOf(F).reduce((s, b) => s + (Number.isFinite(b.d) ? b.d : 0), 0);
const crrLostOf = F => !!F && F.crrFoeLost > 0;
// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function crrFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
function crrHeadFrame(S) {
  const f = Math.sign(S.face) || 1;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { c: S.head, f, ux, uy, nx: -uy * f, ny: ux * f, r: S.R.hr };
}
const crrHeadAt = (H, a, b) => [H.c[0] + H.ux * a * H.r + H.nx * b * H.r, H.c[1] + H.uy * a * H.r + H.ny * b * H.r];
const crrTorsoAt = (S, fr, a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * fr.fa, S.hip[1] + fr.uy * a + fr.ny * b * fr.fa];

// ---------- a corrente do turíbulo: elos com folga, comprimento que estica na hora e recolhe aos poucos ----------
class CrrChain {
  constructor(n, hang) {
    this.n = n; this.hang = hang; this.len = hang;
    this.p = Array.from({ length: n }, () => [0, 0]); this.o = Array.from({ length: n }, () => [0, 0]);
    this.ready = false; this.speed = 0; this.ax = 0; this.ay = 0;
  }
  reset(x, y) {
    const seg = this.len / (this.n - 1);
    for (let i = 0; i < this.n; i++) { this.p[i][0] = this.o[i][0] = x; this.p[i][1] = this.o[i][1] = Math.min(-3, y + i * seg); }
    this.ax = x; this.ay = y; this.ready = true;
  }
  // a: a mão; tgt: aonde a pose manda o turíbulo (ou null); exact: nos quadros ativos a ponta fica exatamente no alvo
  step(a, tgt, exact, live) {
    if (!this.ready || !Number.isFinite(this.p[this.n - 1][0]) || Math.hypot(a[0] - this.ax, a[1] - this.ay) > 400) this.reset(a[0], a[1]);
    const P = this.p, O = this.o, n = this.n, last = n - 1, e0x = P[last][0], e0y = P[last][1];
    const want = tgt ? Math.max(this.hang, Math.hypot(tgt[0] - a[0], tgt[1] - a[1]) * 1.02) : this.hang;
    this.len = want > this.len ? want : approach(this.len, want, 9);
    const seg = this.len / last;
    if (live) {
      const g = 2400 * DT * DT;
      for (let i = 1; i < n; i++) {
        const vx = (P[i][0] - O[i][0]) * 0.97, vy = (P[i][1] - O[i][1]) * 0.97;
        O[i][0] = P[i][0]; O[i][1] = P[i][1];
        P[i][0] += vx; P[i][1] += vy + g;
      }
      if (tgt) {
        const k = exact ? 1 : 0.55, dx = (tgt[0] - P[last][0]) * k, dy = (tgt[1] - P[last][1]) * k;
        P[last][0] += dx; P[last][1] += dy; O[last][0] += dx * 0.7; O[last][1] += dy * 0.7;
      }
    }
    for (let it = 0; it < 7; it++) {
      P[0][0] = a[0]; P[0][1] = a[1];
      for (let i = 1; i < n; i++) {
        const j = i - 1, dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = Math.hypot(dx, dy);
        if (d <= seg || d < 1e-6) continue;
        const wa = j === 0 ? 0 : 1, wb = i === last ? (exact && tgt ? 0 : 0.35) : 1;
        if (wa + wb === 0) continue;
        const c = (d - seg) / d / (wa + wb);
        P[j][0] += dx * c * wa; P[j][1] += dy * c * wa; P[i][0] -= dx * c * wb; P[i][1] -= dy * c * wb;
      }
      if (exact && tgt) { P[last][0] = tgt[0]; P[last][1] = tgt[1]; }
      for (let i = 1; i < n; i++) if (P[i][1] > -3) { P[i][1] = -3; P[i][0] = lerp(P[i][0], O[i][0], 0.3); }
    }
    // a corrente nunca estica além de 1,1 vez o elo. Com a ponta presa no alvo, FABRIK de elos exatos entre a mão e o
    // alvo (o comprimento já é 1,02 vez a distância até o alvo, então a corrente sempre cabe)
    if (exact && tgt) crrFabrik(P, O, a, tgt, seg, 24);
    else crrTaut(P, O, seg, 1.1);
    this.ax = a[0]; this.ay = a[1];
    this.speed = Math.hypot(P[last][0] - e0x, P[last][1] - e0y) / DT;
  }
  kick(vx, vy) { const L = this.n - 1; for (let i = 1; i <= L; i++) { const w = i / L; this.o[i][0] -= vx * w * DT; this.o[i][1] -= vy * w * DT; } }
  end() { return this.p[this.n - 1]; }
}

// corda que não estica como elástico: depois da física, cada elo fica com no máximo k vezes o comprimento natural, da
// ponta presa para fora (a posição antiga anda junto: não injeta velocidade)
function crrTaut(P, O, seg, k = 1.12, from = 0) {
  const n = P.length, lim = seg * k;
  for (let i = from + 1; i < n; i++) {
    const a = P[i - 1], b = P[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
    if (!(d > lim)) continue;
    const ox = a[0] + dx / d * lim - b[0], oy = a[1] + dy / d * lim - b[1];
    b[0] += ox; b[1] += oy; if (O) { O[i][0] += ox; O[i][1] += oy; }
  }
}
// FABRIK de elos exatos: a ponta vai ao alvo, a raiz fica na mão, cada elo com o comprimento natural; a posição antiga
// anda quase junto (só um pouco do puxão vira velocidade, para o turíbulo seguir balançando depois)
function crrFabrik(P, O, a, t, seg, iters) {
  const last = P.length - 1;
  const put = (i, j) => {
    const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = Math.hypot(dx, dy);
    const nx = P[j][0] + (d > 1e-6 ? dx / d : 0) * seg, ny = P[j][1] + (d > 1e-6 ? dy / d : 1) * seg;
    O[i][0] += (nx - P[i][0]) * 0.85; O[i][1] += (ny - P[i][1]) * 0.85;
    P[i][0] = nx; P[i][1] = ny;
  };
  for (let it = 0; it < iters; it++) {
    P[last][0] = t[0]; P[last][1] = t[1];
    for (let i = last - 1; i > 0; i--) put(i, i + 1);
    P[0][0] = a[0]; P[0][1] = a[1];
    for (let i = 1; i < last; i++) put(i, i - 1);
  }
  P[last][0] = t[0]; P[last][1] = t[1];
}
// pano que não estica como elástico: depois da física do pano (o passo do motor), cada coluna desce da fixação com no
// máximo k vezes o elo; a posição antiga anda metade (o puxão vira só um pouco de velocidade)
function crrClothTaut(cl, k) {
  const C = cl.cols, X = cl.x, Y = cl.y, lim = cl.segH * (cl.k || 1) * k;
  for (let c = 0; c < C; c++) for (let r = 1; r < cl.rows; r++) {
    const a = (r - 1) * C + c, b = r * C + c, dx = X[b] - X[a], dy = Y[b] - Y[a], d = Math.hypot(dx, dy);
    if (!(d > lim)) continue;
    const ox = X[a] + dx / d * lim - X[b], oy = Y[a] + dy / d * lim - Y[b];
    X[b] += ox; Y[b] += oy; cl.px[b] += ox * 0.5; cl.py[b] += oy * 0.5;
  }
}
function crrClothHold(view) {
  for (const cl of view.cloths || []) {
    if (cl.crrHeld) continue;
    const base = cl.step;
    // na pausa de impacto o motor só prende a fileira de cima: a fixação anda (o golpe chega à pose) e o resto fica; as
    // colunas descem junto e a fixação guardada acompanha (sem chicotada falsa quando a pausa acaba)
    cl.step = function (S, F, live, t) {
      base.call(this, S, F, live, t);
      if (!this.ready) return;
      crrClothTaut(this, 1.1);
      if (!live) { this.ax = this.x[0]; this.ay = this.y[0]; }
    };
    cl.crrHeld = true;
  }
}
function crrAttach(view) {
  const ex = {
    F: null, S: null, t: 0, aux: 0, glow: 0, fog: 0, lost: 0, jolt: 0, pulse: 0, vanish: 0,
    hair: Array.from({ length: CRR_HAIR_N }, (_, i) => new PhysRope(CRR_HAIR_NODES, CRR_HAIR_LEN * (0.82 + 0.06 * (i % 4)), { grav: 900, damp: 0.86 + 0.02 * (i % 3), floor: 0 })),
    mala: new PhysRope(CRR_MALA_N, CRR_MALA_LEN, { grav: 1400, damp: 0.9, floor: 0 }),
    bandF: new PhysRope(CRR_BAND_N, CRR_BAND_LEN, { grav: 700, damp: 0.93, floor: 0 }),
    bandB: new PhysRope(CRR_BAND_N, CRR_BAND_LEN, { grav: 700, damp: 0.93, floor: 0 }),
    tali: Array.from({ length: CRR_TALI_N }, (_, i) => new PhysRope(CRR_TALI_NODES, CRR_TALI_LEN * (0.86 + 0.1 * i), { grav: 520, damp: 0.92, floor: 0 })),
    chain: new CrrChain(CRR_CHAIN_N, CRR_CHAIN_HANG),
    trail: [], hy: NaN, hx: NaN, fx: NaN, snapT: 0, hairFan: 0, beadLit: 0, beadT: 0, clothResets: 0, tgt: null,
  };
  crrClothHold(view);
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const s = S.R.s, fr = crrFrame(S), P = S.P;
    // teleporte (Desfazer na Cerração, Atrás da Cerração, Mil Mãos, o salto da cinemática): o corpo físico recomeça na pose
    // no lugar novo (sem deslizar até lá), e pano, cordas, corrente, rastros e fantasmas recomeçam junto, por dois quadros
    // (o do salto e o do corpo já assentado)
    const jumpSim = Number.isFinite(ex.fx) && Math.abs(F.x - ex.fx) > 50, jumpSkel = Number.isFinite(ex.hx) && Math.abs(S.hip[0] - ex.hx) > 60;
    if (jumpSim || jumpSkel) {
      if (jumpSim && view.body) view.body.ready = false;
      ex.snapT = 2;
    }
    if (ex.snapT > 0) {
      ex.snapT--;
      if (Array.isArray(view.hist)) view.hist.length = 0;
      ex.trail.length = 0; ex.chain.ready = false;
      for (const r of [...ex.hair, ex.mala, ex.bandF, ex.bandB, ...ex.tali]) r.ready = false;
      for (const cl of view.cloths || []) cl.ready = false;
    }
    ex.hx = S.hip[0]; ex.fx = F && Number.isFinite(F.x) ? F.x : ex.fx;
    if (live) {
      ex.t++; ex.jolt *= 0.9; ex.pulse *= 0.9;
      ex.aux += (clamp(P[PX.aux], 0, 1) - ex.aux) * 0.25;
      ex.glow += (clamp(P[PX.glow], 0, 1) - ex.glow) * 0.3;
      ex.fog += (clamp(crrFogOf(F) / CRR_FOG_FULL, 0, 1) - ex.fog) * 0.1;
      ex.lost += ((crrLostOf(F) ? 1 : 0) - ex.lost) * 0.2;
      ex.vanish += ((P[PX.vis] < 0.5 ? 1 : 0) - ex.vanish) * 0.3;
      if (ex.beadT > 0 && --ex.beadT === 0) ex.beadLit = 0;
    }
    crrStepHair(ex, S, s, fr, live);
    crrStepMala(ex, S, s, fr, live);
    crrStepBands(ex, S, live);
    crrStepTalismans(ex, S, s, fr, live);
    crrStepCenser(ex, F, T, S, live);
    // rede de segurança: pano que perdeu a forma (valor não finito ou longe do corpo) volta ao lugar
    for (const cl of view.cloths || []) if (cl.ready && !crrClothSane(cl)) { cl.ready = false; ex.clothResets++; }
  };
  // apanhou: cabelo, mala, faixas, talismãs e o turíbulo chicoteiam
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 6, d = e.dir || 1, S = ex.S;
    const c = S ? S.head : [0, -160];
    for (const h of ex.hair) h.kick(c[0], c[1], d * m, -m * 0.5, 220);
    if (S) {
      ex.mala.kick(S.neck[0], S.neck[1] + 40, d * m * 0.7, -m * 0.3, 140);
      for (const r of ex.tali) r.kick(S.hip[0], S.hip[1], d * m * 0.6, -m * 0.5, 90);
    }
    ex.chain.kick(d * m * 0.8, -m * 0.6);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.8, -m * 0.4);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
  };
  ex.recoil = () => { ex.pulse = 1; };
  ex.land = (v) => {
    const S = ex.S;
    if (!S) return;
    for (const h of ex.hair) h.kick(S.head[0], S.head[1], 0, v * 0.3, 220);
    for (const r of ex.tali) r.kick(S.hip[0], S.hip[1], 0, -v * 0.4, 90);
    ex.mala.kick(S.neck[0], S.neck[1] + 40, 0, v * 0.25, 120);
    ex.chain.kick(0, -v * 0.5);
  };
  ex.bead = () => { ex.beadLit = Math.min(CRR_MALA_N, ex.beadLit + 1); ex.beadT = 50; };
  return ex;
}

// cabelo: sete mechas presas na nuca; a raiz desce pelas costas (continua o S), a ponta solta e ondula
function crrStepHair(ex, S, s, fr, live) {
  const H = crrHeadFrame(S), seg = CRR_HAIR_LEN * s / (CRR_HAIR_NODES - 1);
  if (live) {
    const rise = Number.isFinite(ex.hy) ? ex.hy - S.head[1] : 0;
    ex.hairFan += (clamp(rise / 14, 0, 1) - ex.hairFan) * 0.25;
  }
  for (let k = 0; k < CRR_HAIR_N; k++) {
    const u = k / (CRR_HAIR_N - 1), root = crrHeadAt(H, 0.55 - u * 0.9, -0.55 - 0.35 * Math.sin(Math.PI * u));
    const rope = ex.hair[k];
    rope.step(root, null, live);
    if (live) {
      const P = rope.pts, dx = -fr.nx * 0.35 - H.ux * 0.2, dy = 1, sg = Math.min(seg, rope.seg);
      for (let i = 1; i < 4; i++) {
        const stiff = 0.3 * (1 - i / 4), tx = root[0] + dx * sg * i * 0.9 + Math.sin(ex.t * 0.05 + k) * 1.5, ty = root[1] + dy * sg * i;
        P[i][0] += (tx - P[i][0]) * stiff; P[i][1] += (Math.min(-2, ty) - P[i][1]) * stiff;
      }
      // a névoa no cabelo: ondula devagar na ponta, mais com a fumaça grossa
      for (let i = 5; i < CRR_HAIR_NODES; i++) P[i][0] += Math.sin(ex.t * 0.07 + k * 0.9 + i * 0.6) * (0.18 + ex.aux * 0.12) * (i - 4);
    }
    // por último: nenhum elo do cabelo estica além de 1,12 vez
    crrTaut(rope.pts, rope.old, rope.seg);
  }
  if (live) ex.hy = S.head[1];
}
// mala: presa dos dois lados do pescoço, em U até o umbigo, mantida numa faixa rasa na frente do tronco
const CRR_MALA_DEPTH = 12, CRR_MALA_PULL = 0.5;
function crrStepMala(ex, S, s, fr, live) {
  const a = crrTorsoAt(S, fr, fr.T * 0.96, 6 * s), b = crrTorsoAt(S, fr, fr.T * 0.94, -6 * s);
  ex.mala.step(a, b, live);
  const P = ex.mala.pts, O = ex.mala.old, min = (S.R.tw * 0.32) * fr.fa, max = min + CRR_MALA_DEPTH * s * fr.fa;
  const lo = fr.T * 0.22, hi = fr.T * 1.0, n = P.length;
  for (let i = 1; i < n - 1; i++) {
    const p = P[i], rx = p[0] - S.hip[0], ry = p[1] - S.hip[1], along = rx * fr.ux + ry * fr.uy, side = rx * fr.nx + ry * fr.ny;
    if (!Number.isFinite(along) || !Number.isFinite(side)) continue;
    const edge = Math.min(i, n - 1 - i), k = edge <= 3 ? 0.9 : CRR_MALA_PULL;
    const da = (clamp(along, lo, hi) - along) * k, ds = (clamp(side, min, max) - side) * k;
    if (!da && !ds) continue;
    const dx = fr.ux * da + fr.nx * ds, dy = fr.uy * da + fr.ny * ds;
    p[0] += dx; p[1] += dy; O[i][0] += dx; O[i][1] += dy;
  }
  // as duas pontas presas: o fio não estica (de cada lado para o meio)
  crrTaut(P, O, ex.mala.seg, 1.12);
  P[n - 1][0] = b[0]; P[n - 1][1] = b[1];
  crrTaut(P.slice().reverse(), O.slice().reverse(), ex.mala.seg, 1.12);
}
function crrStepBands(ex, S, live) {
  ex.bandF.step([lerp(S.eF[0], S.hF[0], 0.45), lerp(S.eF[1], S.hF[1], 0.45)], null, live);
  ex.bandB.step([lerp(S.eB[0], S.hB[0], 0.45), lerp(S.eB[1], S.hB[1], 0.45)], null, live);
  crrTaut(ex.bandF.pts, ex.bandF.old, ex.bandF.seg); crrTaut(ex.bandB.pts, ex.bandB.old, ex.bandB.seg);
}
// os talismãs: presos na faixa, do lado de trás; ficam atrás do quadril (não atravessam a coxa)
function crrStepTalismans(ex, S, s, fr, live) {
  for (let i = 0; i < CRR_TALI_N; i++) {
    const a = crrTorsoAt(S, fr, 6 * s - i * 2 * s, -S.R.tw * (0.62 + 0.12 * i));
    const r = ex.tali[i];
    r.step(a, null, live);
    if (!live) { crrTaut(r.pts, r.old, r.seg); continue; }
    const P = r.pts, O = r.old;
    for (let k = 1; k < P.length; k++) {
      const side = (P[k][0] - S.hip[0]) * fr.nx + (P[k][1] - S.hip[1]) * fr.ny;
      if (side > -14 * s) { const d = Math.min(4 * s, (side + 14 * s) * 0.5); P[k][0] -= fr.nx * d; P[k][1] -= fr.ny * d; O[k][0] -= fr.nx * d; O[k][1] -= fr.ny * d; }
      // tremulam na névoa
      P[k][0] += Math.sin(ex.t * 0.11 + i * 2 + k) * 0.25 * k * (0.5 + ex.aux);
    }
    crrTaut(P, O, r.seg);
  }
}
// o turíbulo: a ponta da corrente vai até a pose (o vetor mão → sigil da pose, somado à mão desenhada)
function crrCenserTarget(T, S) {
  const P = S.P;
  if (!P || !(P[PX.pl] > 0.5)) return null;
  if (T && T.sigil && T.hF) return [S.hF[0] + T.sigil[0] - T.hF[0], S.hF[1] + T.sigil[1] - T.hF[1]];
  if (S.sigil) return S.sigil;
  const f = Math.sign(S.face) || 1, a = P[PX.pa] * DEG, l = P[PX.pl] * S.R.s;
  return [S.hF[0] + Math.cos(a) * l * f, S.hF[1] + Math.sin(a) * l];
}
function crrStepCenser(ex, F, T, S, live) {
  const tgt = crrCenserTarget(T, S);
  let exact = false;
  if (tgt && F && F.st === 'attack' && F.mv && typeof CHARS !== 'undefined' && CHARS.cerracao) {
    const mv = CHARS.cerracao.moves[F.mv];
    exact = !!mv && mv.hits.some(h => F.mf >= h.f - 1 && F.mf < h.f + h.n);
  }
  ex.tgt = tgt;
  ex.chain.step(S.hF, tgt, exact, live);
  const e = ex.chain.end();
  if (live && Number.isFinite(e[0]) && Number.isFinite(e[1])) {
    ex.trail.unshift([e[0], e[1], ex.aux]);
    if (ex.trail.length > CRR_TRAIL_N) ex.trail.pop();
  }
}
function crrClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
