// Mestre do Traço — especiais, o compêndio de ideogramas, golpes aéreos e o supremo.
// Especiais: Molhar o Pincel (recarrega a tinta, parado), Respingo (projétil que deixa rastro), Selo Vermelho (o carimbo: a tinta
// ganha vida), Traço Ascendente (anti-aéreo) e Passo na Folha (mergulha num traço e sai dele).
// Os oito ideogramas usam os traços que estão no palco e os gastam: quanto mais tinta na folha, maior o efeito.
// Supremo: Obra-Prima. A tela vira papel de arroz, o oponente vira esboço, e o mestre pinta um dragão que descola da folha.
'use strict';

const TRC_SOAK_AT = 6;      // quadro em que ele fica parado molhando
const TRC_SOAK_MAX = 90;    // no máximo, tempo segurando
const TRC_SF_COST = 9;
const TRC_SB_COST = 5;
const TRC_SB_MIN = 70;      // o traço precisa estar a esta distância para valer o mergulho
const TRC_X_LEN = 340, TRC_X_FINAL = 292, TRC_X_INK_K = 0.42;
const TRC_X_S1 = 22, TRC_X_S2 = 66, TRC_X_S3 = 100, TRC_X_S4 = 128;      // os quatro traços largos
const TRC_X_PASSES = [[192, 30], [210, 30], [228, 32], [244, 32], [260, 36]];
const TRC_X_STROKES = [[TRC_X_S1, 'spine'], [TRC_X_S2, 'belly'], [TRC_X_S3, 'head'], [TRC_X_S4, 'claws']];
const TRC_X_EYE = 170, TRC_X_ALIVE = 178, TRC_X_SEAL = 274;

Object.assign(CHAR_DEFS.ink.poses, trcPoses({
  // molhar: tira a pedra do cinto com a mão de trás e enfia as cerdas nela
  trcSoakW: { hip: [-4, -66], ln: 18, hd: 12, hF: [34, -12], hB: [28, 38], fF: [34, 0], fB: [-36, 0], sa: 86, sg: 154, nk: 3 },
  trcSoak: { hip: [-4, -60], ln: 24, hd: 18, hF: [34, 0], hB: [32, 42], fF: [36, 0], fB: [-36, 0], sa: 88, sg: 162, nk: 3 },
  trcSoakUp: { hip: [-2, -78], ln: 6, hd: 2, hF: [38, -34], hB: [-8, 36], fF: [30, 0], fB: [-30, 0], sa: -60, sg: 118 },
  // respingo: as cerdas voltam por cima do ombro e o pincel chicoteia, parando seco à frente
  trcFlickW: { hip: [-14, -78], ln: -12, hd: 2, hF: [-2, -44], hB: [-10, 24], fF: [32, 0], fB: [-46, 0], sa: -148, sg: 60 },
  trcFlick: { hip: [18, -72], ln: 22, hd: -6, hF: [56, -26], hB: [-20, 26], fF: [56, 0], fB: [-44, 0], sa: -8, sg: 60, glow: 0.8 },
  trcFlickEnd: { hip: [14, -74], ln: 14, hd: -2, hF: [50, -6], hB: [-16, 28], fF: [52, 0], fB: [-42, 0], sa: 18, sg: 60 },
  // selo vermelho: o carimbo sobe na mão de trás e desce sobre o chão com o corpo inteiro
  trcStampW: { hip: [-6, -86], ln: -6, hd: -2, hF: [26, 14], hB: [10, -64], fF: [30, 0], fB: [-36, 0], sa: -80, sg: 118, glow: 0.3 },
  trcStamp: { hip: [10, -46], ln: 50, hd: 10, hF: [18, 26], hB: [62, 52], fF: [46, 0], fB: [-44, 0], sa: -62, sg: 118, glow: 1 },
  trcStampEnd: { hip: [8, -52], ln: 42, hd: 2, hF: [18, 22], hB: [54, 44], fF: [44, 0], fB: [-44, 0], sa: -68, sg: 118 },
  // traço ascendente: pula com o pincel à frente, de ponta para cima, riscando o ar
  trcUpW: { hip: [-2, -56], ln: 24, hd: 6, hF: [38, 34], hB: [14, 26], fF: [36, 0], fB: [-36, 0], sa: -84, sg: 200, sb: 150, sbw: 1, nk: 2, glow: 0.5 },
  trcUp: { hip: [6, -90], ln: -6, hd: -18, hF: [40, -18], hB: [24, -4], fF: [30, -12], fB: [-26, 0], sa: -86, sg: 150, sb: 100, sbw: 1, nk: 2, glow: 1 },
  trcUpTop: { hip: [4, -92], ln: -12, hd: -22, hF: [30, -56], hB: [14, -42], fF: [24, -30], fB: [-20, -8], sa: -88, sg: 110, sb: 64, sbw: 1, nk: 2, glow: 0.6 },
  // passo na folha: afunda na tinta e sobe de outro traço, as mangas fechando por último
  trcDiveW: { hip: [2, -52], ln: 34, hd: 14, hF: [30, 30], hB: [-10, 30], fF: [28, 0], fB: [-30, 0], sa: 92, sg: 150, glow: 0.4, gh: 0.3 },
  trcDive: { hip: [2, -26], ln: 40, hd: 18, hF: [26, 26], hB: [-8, 26], fF: [26, 0], fB: [-26, 0], sa: 94, sg: 150, vis: 0.06 },
  trcEmerge: { hip: [-4, -62], ln: -8, hd: 2, hF: [36, -30], hB: [-24, -14], fF: [28, 0], fB: [-32, 0], sa: -72, sg: 118, glow: 0.8 },
  trcEmergeHit: { hip: [8, -78], ln: 8, hd: -4, hF: [50, -30], hB: [-34, -6], fF: [36, 0], fB: [-36, 0], sa: -34, sg: 90, glow: 1 },
  trcBackHop: { hip: [-22, -88], ln: -16, hd: 6, hF: [34, -6], hB: [-22, 20], fF: [18, -20], fB: [-34, -14], sa: -64, sg: 118, gh: 0.5 },
  // ---- no ar ----
  trcAirW: { hip: [0, -92], ln: -6, hd: 2, hF: [-4, -18], hB: [-12, 14], fF: [24, -32], fB: [-14, -14], sa: 4, sg: 86 },
  trcAir: { hip: [0, -88], ln: 18, hd: 6, hF: [58, -8], hB: [-14, 14], fF: [20, -36], fB: [-22, -16], sa: -2, sg: 86 },
  trcAirKnW: { hip: [0, -88], ln: 10, hd: 2, hF: [26, 0], hB: [-14, 20], fF: [26, -46], fB: [-6, -30], sa: -74, sg: 118 },
  trcAirKn: { hip: [0, -88], ln: -18, hd: 4, hF: [22, 2], hB: [-20, 18], fF: [84, -26], fB: [-8, -36], sa: -64, sg: 118 },
  trcAirDiagW: { hip: [0, -94], ln: -14, hd: -6, hF: [6, -60], hB: [-4, -46], fF: [22, -32], fB: [-16, -16], sa: -112, sg: 72, sb: 30, sbw: 1, nk: 2, glow: 0.4 },
  trcAirDiag: { hip: [0, -86], ln: 28, hd: 10, hF: [50, 30], hB: [34, 34], fF: [12, -36], fB: [-24, -20], sa: 40, sg: 72, sb: 30, sbw: 1, nk: 2, glow: 1 },
  trcAirLine: { hip: [0, -94], ln: 10, hd: 4, hF: [50, 26], hB: [-20, 8], fF: [24, -44], fB: [-22, -30], sa: 40, sg: 76, glow: 0.8 },
  trcAirLineW: { hip: [0, -90], ln: -8, hd: 2, hF: [-26, 18], hB: [-16, 12], fF: [20, -30], fB: [-16, -14], sa: 52, sg: 76, glow: 0.4 },
  trcAirStabW: { hip: [0, -92], ln: -8, hd: -4, hF: [24, -48], hB: [-10, 8], fF: [22, -32], fB: [-12, -18], sa: 84, sg: 118 },
  trcAirStab: { hip: [0, -88], ln: 16, hd: 12, hF: [40, 22], hB: [-12, 12], fF: [18, -38], fB: [-14, -22], sa: 72, sg: 118 },
  trcAirDropW: { hip: [0, -96], ln: -8, hd: -10, hF: [26, -60], hB: [8, -48], fF: [24, -34], fB: [-16, -28], sa: 84, sg: 150, sb: 106, sbw: 1, nk: 2, glow: 0.6 },
  trcAirDrop: { hip: [0, -92], ln: 10, hd: 14, hF: [30, 20], hB: [14, 8], fF: [14, -30], fB: [-12, -26], sa: 88, sg: 124, sb: 80, sbw: 1, nk: 2, glow: 1 },
  trcAirStomp: { hip: [0, -88], ln: -30, hd: 14, hF: [8, -30], hB: [-20, -8], fF: [60, 10], fB: [-20, -40], sa: -100, sg: 118 },
  trcAirFan: { hip: [0, -90], ln: 26, hd: 10, hF: [46, 22], hB: [-10, 24], fF: [20, -40], fB: [-16, -30], sa: 58, sg: 80, glow: 1 },
  // ---- supremo ----
  trcXGather: { hip: [-6, -84], ln: 0, hd: -6, hF: [20, -56], hB: [8, -30], fF: [30, 0], fB: [-34, 0], sa: -92, sg: 90, sb: 50, sbw: 1, nk: 2, glow: 0.8 },
  trcXGo: { hip: [20, -54], ln: 38, hd: 6, hF: [58, 18], hB: [38, 30], fF: [66, 0], fB: [-52, 0], sa: 8, sg: 66, sb: 26, sbw: 1, nk: 2, glow: 1 },
  trcXPre: { hip: [-4, -86], ln: 2, hd: 0, hF: [34, -6], hB: [-14, 20], fF: [30, 0], fB: [-30, 0], sa: -84, sg: 118 },
  trcXHigh: { hip: [2, -92], ln: -14, hd: -18, hF: [26, -70], hB: [-20, 10], fF: [24, 0], fB: [-34, 0], sa: -116, sg: 60, glow: 0.6 },
  trcXLow: { hip: [24, -50], ln: 38, hd: 8, hF: [56, 24], hB: [-22, 30], fF: [68, 0], fB: [-54, 0], sa: 22, sg: 60, glow: 1 },
  trcXBack: { hip: [-18, -66], ln: -18, hd: 2, hF: [-30, -8], hB: [8, 22], fF: [40, 0], fB: [-58, 0], sa: 194, sg: 60, glow: 0.6 },
  trcXFront: { hip: [22, -70], ln: 20, hd: -10, hF: [58, -36], hB: [-22, 20], fF: [70, 0], fB: [-46, 0], sa: -30, sg: 60, glow: 1 },
  trcXFlickA: { hip: [6, -84], ln: 8, hd: -8, hF: [50, -44], hB: [-18, 24], fF: [38, 0], fB: [-34, 0], sa: -58, sg: 90, glow: 0.8 },
  trcXFlickB: { hip: [10, -78], ln: 16, hd: -2, hF: [56, 2], hB: [-18, 24], fF: [42, 0], fB: [-34, 0], sa: 34, sg: 90, glow: 0.8 },
  trcXDotW: { hip: [0, -86], ln: 6, hd: -2, hF: [40, -40], hB: [-8, 30], fF: [30, 0], fB: [-30, 0], sa: -38, sg: 150, glow: 0.2 },
  trcXDot: { hip: [6, -82], ln: 14, hd: 2, hF: [50, -30], hB: [-8, 32], fF: [34, 0], fB: [-30, 0], sa: -30, sg: 150, glow: 1 },
  trcXWatch: { hip: [-6, -88], ln: -6, hd: -14, hF: [26, -4], hB: [-10, 28], fF: [26, 0], fB: [-28, 0], sa: -84, sg: 118 },
  trcXSealUp: { hip: [-2, -90], ln: -8, hd: -14, hF: [26, 2], hB: [28, -70], fF: [28, 0], fB: [-30, 0], sa: -82, sg: 118, glow: 0.8 },
  trcXSealDown: { hip: [6, -52], ln: 42, hd: 12, hF: [20, 22], hB: [58, 44], fF: [44, 0], fB: [-44, 0], sa: -66, sg: 118, glow: 1 },
}));

const TRC_AIR_IDLE = 'trcFall';

// ---------- o compêndio: cada ideograma usa os traços do palco ----------
const trcMids = list => list.map(St => trcMid(St).slice());
function trcGhostFrom(M, F, O, list) {
  const src = list.length ? list.slice(-2) : [null];
  src.forEach((St, i) => {
    const p = St ? trcMid(St) : [F.x + F.face * 90, F.y - 120];
    spawnProjectile(M, F, O, 'trcGhost', { x: p[0], y: Math.min(p[1], -70), delay: i * 14, glyph: true });
  });
}
const TRC_CAST = {
  // 火: uma coluna de fogo sobe de cada traço, no ponto dele mais perto do oponente
  fire(M, F, O, list) {
    const src = list.length ? list : [null];
    src.slice(-4).forEach((St, i) => {
      const p = St ? trcNearestPt(St, O.x) : [F.x + F.face * 150, -60];
      spawnProjectile(M, F, O, 'trcFlame', { x: p[0], top: Math.min(p[1], -60), delay: i * 4, glyph: true });
    });
  },
  // 山: a montanha nasce do traço mais perto do oponente, sem passar dele
  mount(M, F, O, list) {
    const St = list.length ? list.reduce((a, b) => (Math.abs(trcMid(a)[0] - O.x) < Math.abs(trcMid(b)[0] - O.x) ? a : b)) : null;
    const x = St ? trcNearestPt(St, O.x)[0] : F.x + F.face * 160;
    spawnProjectile(M, F, O, 'trcMount', { x, n: list.length, glyph: true });
  },
  // 水: o traço escorre e corre pelo chão até o oponente
  water(M, F, O, list) {
    const src = list.length ? list : [null];
    src.slice(-3).forEach((St, i) => {
      const p = St ? trcMid(St) : [F.x + F.face * 90, -60];
      spawnProjectile(M, F, O, 'trcFlood', { x: p[0], y: p[1], dir: sgn(O.x - p[0]) || F.face, delay: i * 8 + Math.round(Math.min(-p[1], 200) * 0.06), glyph: true });
    });
  },
  // 木: as raízes rastejam de um traço até o oponente (têm alcance)
  wood(M, F, O, list) {
    const St = list.length ? list.reduce((a, b) => (Math.abs(trcNearestPt(a, O.x)[0] - O.x) < Math.abs(trcNearestPt(b, O.x)[0] - O.x) ? a : b)) : null;
    const ox = St ? trcNearestPt(St, O.x)[0] : F.x;
    spawnProjectile(M, F, O, 'trcRoot', { from: ox, n: list.length, glyph: true });
  },
  // 雷: um raio sai de cada traço e procura o oponente
  thunder(M, F, O, list) {
    const src = list.length ? list : [null];
    src.slice(-3).forEach((St, i) => {
      const p = St ? trcMid(St) : [F.x + F.face * 60, F.y - 160];
      spawnProjectile(M, F, O, 'trcBolt', { fx: p[0], fy: p[1], delay: 12 + i * 8, glyph: true });
    });
  },
  // 月: a lâmina crescente vai e volta; cresce com a tinta do palco
  moon(M, F, O, list) { spawnProjectile(M, F, O, 'trcMoon', { n: list.length, glyph: true }); },
  // 門: a porta abre no traço mais perto do oponente e ele sai por ela, batendo. A porta fica como traço
  gate(M, F, O, list) {
    const St = list.length ? list.reduce((a, b) => (Math.abs(trcMid(a)[0] - O.x) < Math.abs(trcMid(b)[0] - O.x) ? a : b)) : null;
    const lim = trcLim() - 30;
    const x1 = clamp(St ? trcNearestPt(St, O.x)[0] : O.x - F.face * 90, -lim, lim), x0 = F.x;
    F.x = x1; F.y = 0; F.vy = 0; F.vx = 0; F.inv = Math.max(F.inv, 16);
    F.face = sgn(O.x - F.x) || F.face;
    emit(M, 'teleport', F, { x0, x1 });
    trcPiece(M, F, 'door', [[x1, -3], [x1, -60], [x1, -120], [x1, -180], [x1, -226]], { w: 26, life: TRC_LIFE + 120 });
    spawnProjectile(M, F, O, 'trcDoor', { x: x1, glyph: true });
  },
  // 鬼: o fantasma descola do traço e persegue; com mais tinta, dois
  ghost(M, F, O, list) { trcGhostFrom(M, F, O, list); },
};

// o carimbo: forma o ideograma da fila ou sai um borrão
function trcStampCast(M, F, O) {
  const g = trcFormed(F.trcQueue), S = sampleSkel(charOf(F), charOf(F).anims['mv.SD'], TRC_STAMP_F);
  const px = F.x + F.face * S.hB[0], py = Math.min(-4, F.y + S.hB[1]);
  if (!g || F.trcInk < TRC_FIZZLE_COST) {
    trcSpend(F, TRC_FIZZLE_COST);
    F.trcQueue = []; F.trcQueueT = 0;
    spawnProjectile(M, F, O, 'trcBlot', { x: px, y: py });
    emit(M, 'trcFizzle', F, { px, py });
    return;
  }
  const list = F.trcStrokes.filter(St => St.pts.length > 0 && St.shape !== 'door');
  trcSpend(F, TRC_CAST_COST);
  emit(M, 'trcCast', F, { key: g.key, n: list.length, px, py, strokes: list.map(St => ({ pts: St.pts.map(p => p.slice()), w: St.w, seed: St.seed, dry: St.dry, shape: St.shape, mid: trcMid(St).slice() })) });
  F.trcCastN = (F.trcCastN || 0) + 1;
  TRC_CAST[g.key](M, F, O, list);
  F.trcStrokes = F.trcStrokes.filter(St => !list.includes(St));
  if (F.trcCur && list.includes(F.trcCur)) F.trcCur = null;
  F.trcQueue = []; F.trcQueueT = 0;
}
const TRC_STAMP_F = 12;

// Passo na Folha: mergulha, some, sai do traço mais próximo (sem traço por perto, só recua)
function trcDiveScript(M, F, O, f) {
  if (f === 1) {
    const St = trcNearest(F, F.x, TRC_SB_MIN, F.x);
    F.trcDive = St ? { x: trcMid(St)[0], y: St.plat ? trcMid(St)[1] : 0 } : null;
    if (St) { trcSpend(F, TRC_SB_COST); emit(M, 'trcDiveIn', F, { px: F.x }); }
  }
  if (!F.trcDive) {
    if (f >= 3 && f <= 12) { F.vx = -F.face * 420 * (1 - (f - 3) / 11); }
    return;
  }
  if (f >= 2 && f <= 14) F.inv = Math.max(F.inv, 2);
  if (f === 12) {
    const lim = trcLim(), x0 = F.x, x = clamp(F.trcDive.x, -lim, lim);
    F.x = x; F.y = F.trcDive.y; F.vy = 0;
    F.face = sgn(O.x - F.x) || F.face;
    emit(M, 'teleport', F, { x0, x1: x, quiet: true });
    emit(M, 'trcDiveOut', F, { px: x, py: F.y });
  }
}

Object.assign(MOVES.ink, {
  // molhar o pincel: toque traz um pouco; segurando, parado e arriscado, enche a tinta. Apanhar aqui derrama
  SN: {
    name: 'Molhar o Pincel', s: 12, a: 2, r: 18, special: true, cd: 20,
    desc: 'Molha as cerdas na pedra e recupera tinta. Segure para encher mais: parado e arriscado. Apanhar nessa hora derrama a tinta.',
    anim: [[0, 'ready'], [4, { p: 'trcSoakW', gh: 0.1 }, 'o'], [TRC_SOAK_AT, 'trcSoak', 'o'], [8, 'trcSoak'], [12, { p: 'trcSoakUp', gh: 0.3 }, 'o'], [14, 'trcSoakUp'], [32, 'ready', 'sine']],
    ev: [[5, 'trcDunk'], [12, 'trcShake']],
    script(M, F, O, f) {
      if (f === 3) F.trcSoakN = 0;
      if (f === TRC_SOAK_AT + 1 && held(F, IN.SPECIAL) && F.trcSoakN < TRC_SOAK_MAX && F.trcInk < TRC_INK_MAX) {
        F.trcSoakN++;
        F.mf = TRC_SOAK_AT; F.af = F.mf;
        return;
      }
      if (f === TRC_SOAK_AT + 2) F.trcInk = Math.min(TRC_INK_MAX, F.trcInk + TRC_SOAK_TAP);
    },
    cancel: ['X'], cw: [12, 26], whiffCancel: true,
  },
  // respingo: projétil de tinta que deixa rastro no ar
  SF: {
    name: 'Respingo', s: 11, a: 3, r: 22, special: true,
    desc: 'Chicoteia o pincel: a tinta voa reta, deixa rastro molhado pelo caminho e mancha quem pega. Pincel seco: curto e fraco.',
    anim: [[0, 'ready'], [6, { p: 'trcFlickW', gh: 0.2 }, 'o'], [9, 'trcFlickW'], [11, { p: 'trcFlick', gh: 1 }, 'snap'], [15, 'trcFlick'], [24, 'trcFlickEnd', 'o'], [36, 'ready', 'sine']],
    proj: [[11, 'trcSpatter']],
    ev: [[6, 'trcWind'], [11, 'trcFlick']],
    cancel: ['X'], cw: [11, 26],
  },
  // selo vermelho: o carimbo
  SD: {
    name: 'Selo Vermelho', s: TRC_STAMP_F, a: 2, r: 22, special: true,
    desc: 'Os 3 últimos traços dão vida à tinta: 丶丿丶 火 fogo · 丨一丨 山 parede · 丨丿丶 水 enxurrada · 一丨丿 木 raízes · 一丶丶 雷 raio · 丿一一 月 lâmina · 丨丨一 門 porta · 丿丶丿 鬼 fantasma. Sem fórmula, só um borrão.',
    anim: [[0, 'ready'], [6, { p: 'trcStampW', gh: 0.2 }, 'o'], [10, { p: 'trcStampW', hip: [-6, -90] }], [TRC_STAMP_F, { p: 'trcStamp', gh: 1 }, 'snap'], [16, 'trcStamp'], [24, 'trcStampEnd', 'o'], [36, 'ready', 'sine']],
    ev: [[6, 'trcSealUp']],
    script(M, F, O, f) { if (f === TRC_STAMP_F) trcStampCast(M, F, O); },
    cancel: ['X'], cw: [TRC_STAMP_F, 26], whiffCancel: true,
  },
  // 丨 anti-aéreo: invulnerável na subida, risca o ar para cima
  SU: {
    name: 'Traço Ascendente', s: 7, a: 8, r: 26, special: true, landEnds: true, landLag: 9,
    desc: 'Anti-aéreo: pula com as cerdas à frente, invulnerável no começo, e deixa um 丨 no ar.',
    anim: [[0, 'ready'], [3, { p: 'trcUpW', gh: 0.2 }, 'o'], [7, { p: 'trcUp', gh: 0.9 }, 'snap'], [13, { p: 'trcUpTop', gh: 0.6 }, 'o'], [20, { p: 'trcUpTop', gh: 0 }], [30, { p: 'trcFall', gh: 0 }, 'o'], [41, 'trcFall']],
    impulse: [[6, -1020, 90]],
    inv: [1, 9],
    trcW: [4, 18],
    hits: [{ f: 7, n: 8, seg: TRC_TIP, pad: 24, dmg: 76, stun: 30, bstun: 14, kb: [90, -1060], akb: [90, -1000], stop: 8, h: 'mid', fx: 'trcWetBig', sfx: 'trcWetBig', big: 1, chip: 4, stain: 120 }],
    ev: [[3, 'trcWind'], [7, 'trcDrag']],
    jc: true, cancel: ['X'], cw: [7, 24],
  },
  // passo na folha
  SB: {
    name: 'Passo na Folha', s: 14, a: 4, r: 20, special: true, cd: 44,
    desc: 'Afunda na tinta e sai do traço próprio mais próximo (a pelo menos 70 de distância), batendo com o pincel. Sem traço, só um recuo.',
    anim: [[0, 'ready'], [4, { p: 'trcDiveW' }, 'o'], [8, { p: 'trcDive' }, 'o'], [12, { p: 'trcDive' }], [14, { p: 'trcEmerge', vis: 1, gh: 0.6 }, 'o'], [16, { p: 'trcEmergeHit', gh: 1 }, 'snap'], [22, 'trcEmergeHit'], [38, 'ready', 'sine']],
    script: trcDiveScript,
    hits: [{ f: 15, n: 3, seg: TRC_TIP, pad: 26, dmg: 50, stun: 24, bstun: 13, kb: [360, -200], akb: [360, -300], stop: 6, h: 'mid', fx: 'trcWet', sfx: 'trcWet', chip: 3, stain: 90 }],
    multi: true,
    cancel: ['X'], cw: [15, 26],
  },

  // ---------- no ar ----------
  // 一 risco curto: fica no ar, serve de plataforma depois de um segundo pulo
  JL: {
    name: 'Risco Aéreo', s: 5, a: 5, r: 11, air: true, landLag: 5,
    anim: [[0, TRC_AIR_IDLE], [3, 'trcAirW', 'o'], [5, { p: 'trcAir', gh: 0.4 }, 'snap'], [10, 'trcAir'], [21, TRC_AIR_IDLE, 'sine']],
    trcW: [3, 13],
    hits: [{ f: 5, n: 5, seg: TRC_TIP, pad: 18, dmg: 34, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'trcWet', sfx: 'trcWet', stain: 60 }],
    cancel: ['JK', 'JH', 'JS', 'JLD', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JK: {
    name: 'Joelho do Erudito', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, TRC_AIR_IDLE], [4, 'trcAirKnW', 'o'], [6, { p: 'trcAirKn', gh: 0.5 }, 'snap'], [12, 'trcAirKn'], [24, TRC_AIR_IDLE, 'sine']],
    hits: [{ f: 6, n: 6, seg: TRC_LEG_HIP, pad: 20, dmg: 48, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'trcKick', sfx: 'trcKick' }],
    cancel: ['JH', 'JS', 'JHD', 'JSD'], cw: [6, 18],
  },
  // 丿 o traço grosso do alto para baixo, em diagonal: crava
  JH: {
    name: 'Diagonal do Céu', s: 9, a: 8, r: 15, air: true, landLag: 9,
    anim: [[0, TRC_AIR_IDLE], [4, { p: 'trcAirDiagW', gh: 0.2 }, 'o'], [9, { p: 'trcAirDiag', gh: 1 }, 'snap'], [17, { p: 'trcAirDiag', gh: 0.3 }], [32, TRC_AIR_IDLE, 'sine']],
    trcW: [6, 18],
    hits: [{ f: 9, n: 8, seg: TRC_TIP, pad: 24, dmg: 64, stun: 22, kb: [240, -220], akb: [200, 900], gb: true, stop: 8, h: 'high', fx: 'trcWetBig', sfx: 'trcWetBig', big: 1, stain: 100 }],
    cancel: ['JS', 'JSD'], cw: [9, 24],
  },
  // 一 o traço no ar: um impulso pequeno, uma linha larga, e dá para pousar nela
  JS: {
    name: 'Linha no Vazio', s: 12, a: 8, r: 12, air: true, special: true, landLag: 8,
    desc: 'Risca um 一 no ar e ganha um impulso: pouse por cima e fique de pé. Só ele pisa ali; ↓ desce. A tinta mancha quem encostar.',
    anim: [[0, TRC_AIR_IDLE], [4, { p: 'trcAirLineW', gh: 0.2 }, 'o'], [10, 'trcAirLineW'], [14, { p: 'trcAirLine', gh: 0.8 }, 'o'], [20, { p: 'trcAirLine', hF: [64, 28], gh: 0.3 }], [32, TRC_AIR_IDLE, 'sine']],
    impulse: [[2, -1040, 300]],
    trcW: [10, 22],
    hits: [{ f: 12, n: 8, seg: TRC_TIP, pad: 20, dmg: 42, stun: 22, bstun: 12, kb: [240, -120], akb: [220, -300], stop: 5, h: 'high', fx: 'trcWet', sfx: 'trcWet', chip: 3, stain: 90 }],
    ev: [[12, 'trcDrag']],
  },
  // 丶 pingo: cai o cabo do pincel de ponta
  JLD: {
    name: 'Pingo Cadente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, TRC_AIR_IDLE], [3, 'trcAirStabW', 'o'], [5, { p: 'trcAirStab', gh: 0.5 }, 'snap'], [9, 'trcAirStab'], [20, TRC_AIR_IDLE, 'sine']],
    trcW: [4, 9],
    hits: [{ f: 5, n: 4, seg: TRC_REACH, pad: 20, dmg: 36, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'trcWet', sfx: 'trcWet', stain: 60 }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // 丿 mergulha em leque: o pouso espirra tinta para os lados
  JHD: {
    name: 'Leque de Queda', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, TRC_AIR_IDLE], [5, { p: 'trcAirDiagW', gh: 0.3 }, 'o'], [8, { p: 'trcAirFan', gh: 1 }, 'snap'], [22, { p: 'trcAirFan', gh: 0.5 }], [34, { p: TRC_AIR_IDLE, gh: 0 }, 'sine']],
    impulse: [[8, 1500, 240]],
    trcW: [7, 22],
    hits: [{ f: 8, n: 14, seg: TRC_TIP, pad: 24, dmg: 66, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'trcWetBig', sfx: 'trcWetBig', big: 1, stain: 100 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'trcSplash', { side: 1 }); spawnProjectile(M, F, O, 'trcSplash', { side: -1 }); emit(M, 'mvfx', F, { name: 'trcFloorSplash', o: {}, mv: 'JHD' }); },
  },
  // pisão do alto: sola de sandália, quica no alvo
  JKD: {
    name: 'Sandália do Alto', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, TRC_AIR_IDLE], [4, { p: 'trcTuck' }, 'o'], [6, { p: 'trcAirStomp', gh: 0.7 }, 'snap'], [22, { p: 'trcAirStomp', gh: 0.4 }], [32, TRC_AIR_IDLE, 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: TRC_LEG, pad: 22, dmg: 48, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'trcKick', sfx: 'trcKick' }],
  },
  // 丨 coluna de tinta: cai reto com o pincel para baixo, deixa o traço de cima a baixo, e o pouso abre uma poça
  JSD: {
    name: 'Coluna de Tinta', s: 8, a: 12, r: 12, air: true, special: true, landEnds: true, landLag: 12,
    desc: 'Mergulho reto com as cerdas para baixo: risca um 丨 do ar até o chão, e o pouso espirra tinta para os dois lados.',
    anim: [[0, TRC_AIR_IDLE], [3, { p: 'trcAirDropW', gh: 0.2 }, 'o'], [8, { p: 'trcAirDrop', gh: 1 }, 'snap'], [20, { p: 'trcAirDrop', gh: 0.6 }], [32, TRC_AIR_IDLE, 'sine']],
    impulse: [[8, 1600, 30]],
    trcW: [7, 24],
    hits: [{ f: 8, n: 12, seg: TRC_REACH, pad: 26, dmg: 60, stun: 24, bstun: 13, kb: [160, -240], akb: [120, 900], gb: true, stop: 7, h: 'high', fx: 'trcWetBig', sfx: 'trcWetBig', big: 1, chip: 3, stain: 120 }],
    ev: [[3, 'trcWind']],
    onLand(M, F, O) {
      spawnProjectile(M, F, O, 'trcSplash', { side: 1 }); spawnProjectile(M, F, O, 'trcSplash', { side: -1 });
      emit(M, 'mvfx', F, { name: 'trcFloorSplash', o: {}, mv: 'JSD' });
    },
  },

  // ---------- supremo ----------
  // ele junge as duas mãos no pincel, vem de cima e risca o chão à frente: quem for pego vira desenho
  X: {
    name: 'Obra-Prima', super: true, special: true, freeze: 42,
    desc: 'Risca o chão à frente: quem for pego vira esboço na folha de arroz. Em poucos traços largos ele pinta um dragão, põe o olho, e o dragão descola do papel. O carimbo vermelho fecha a obra. Toda a tinta que sobrou vira dano extra.',
    s: 44, a: 8, r: 30,
    anim: [[0, 'ready'], [10, { p: 'trcXGather' }, 'o'], [30, { p: 'trcXGather', hd: -10, hip: [-8, -90] }, 'sine'], [42, { p: 'trcChopTop', gh: 0.2 }, 'o'], [44, { p: 'trcXGo', gh: 1 }, 'snap'], [52, 'trcXGo'], [82, { p: 'ready', gh: 0 }, 'sine']],
    hits: [{ f: 44, n: 8, box: [-10, -230, 400, 230], dmg: 30, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'trcHuge', sfx: 'trcWetBig', chip: 30, g: 60, big: 2, cine: 'trcObra' }],
    ev: [[10, 'trcXGatherFx'], [44, 'trcXSlash']],
  },
});

// ---------- projéteis ----------
// respingo: voa, deixa rastro (uma peça que vira terreno) e mancha quem pega
PROJ.trcSpatter = {
  life: 66, hits: 1,
  hit: { dmg: 46, stun: 24, bstun: 12, kb: [320, -120], akb: [300, -300], stop: 6, h: 'mid', fx: 'trcWet', sfx: 'trcWet', chip: 3, g: 14, stain: 170 },
  init(M, P, F) {
    const dry = trcIsDry(F);
    P.o.dry = dry;
    trcSpend(F, TRC_SF_COST);
    P.x = F.x + F.face * 130; P.y = F.y - 118; P.face = F.face;
    P.vx = F.face * (dry ? 620 : 900); P.vy = dry ? 60 : -30;
    if (dry) { P.life = 34; P.hitOverride = Object.assign({}, projHit(P), { dmg: 26, stain: 60 }); }
    P.o.St = trcNewStroke(F, -1, { pts: [[P.x, P.y]], shape: 'trail', w: dry ? 12 : 18, dry, life: dry ? TRC_LIFE_DRY : 280, done: true });
  },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    P.vy += 90 * DT;
    if (P.t % 3 === 0 && P.y < -4) P.o.St.pts.push([P.x, P.y]);
    if (P.y >= -6) { emit(M, 'trcBlotFloor', M.fighters[P.owner], { px: P.x }); killProj(M, P, 'floor'); }
  },
  box(P) { return [P.x - 32, P.y - 26, 64, 52]; },
};
// borrão: o carimbo sem fórmula. Curto, fraco, mas mancha
PROJ.trcBlot = {
  life: 15, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 16, stun: 16, bstun: 8, kb: [160, 0], stop: 3, h: 'low', fx: 'trcWet', sfx: 'trcWet', chip: 1, g: 6, stain: 60 },
  init(M, P, F, O, o) { P.x = o.x; P.y = o.y; },
  step() {},
  box(P) { return [P.x - 54, -80, 108, 80]; },
};
// respingo rasteiro do pouso
PROJ.trcSplash = {
  life: 16, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 30, stun: 20, bstun: 10, kb: [320, -360], stop: 5, h: 'low', fx: 'trcWet', sfx: 'trcWet', chip: 3, g: 10, stain: 90 },
  init(M, P, F, O, o) { P.face = o.side || 1; P.x = F.x; P.y = 0; },
  step() {},
  box(P) { const r = 50 + P.t * 14; return P.face > 0 ? [P.x, -70, r, 70] : [P.x - r, -70, r, 70]; },
};
// 火 coluna de fogo sobe de um ponto do traço
PROJ.trcFlame = {
  life: 56, hits: 1, noClash: true, noReflect: true, rehit: 60,
  hit: { dmg: 52, stun: 30, bstun: 14, kb: [60, -880], akb: [60, -780], stop: 7, h: 'mid', fx: 'trcFireHit', sfx: 'trcFire', big: 1, chip: 6, g: 22, jp: 0, stain: 60 },
  init(M, P, F, O, o) { P.x = clamp(o.x, -trcLim(), trcLim()); P.y = 0; P.o.delay = o.delay || 0; emit(M, 'trcFlameNew', F, { id: P.id, px: P.x, top: o.top }); },
  step() {},
  active(P) { return P.t >= 8 + P.o.delay && P.t < 34 + P.o.delay; },
  box(P) { const k = clamp((P.t - P.o.delay) / 12, 0.1, 1), h = (Math.max(-P.o.top, 60) + 150) * k; return [P.x - 54, -h, 108, h]; },
};
// 山 parede sólida temporária: machuca só enquanto nasce
PROJ.trcMount = {
  life: 300, hits: 1, solid: true, wallHp: 4, noReflect: true, limit: 1,
  hit: { dmg: 62, stun: 28, bstun: 14, kb: [420, -700], akb: [420, -600], stop: 8, h: 'low', fx: 'trcWetBig', sfx: 'trcMount', big: 1, chip: 6, g: 26, stain: 80 },
  init(M, P, F, O, o) {
    const lim = ARENA.half - 70;
    P.x = clamp(o.x, -lim, lim); P.y = 0; P.face = F.face;
    P.hp = 3 + Math.min(3, o.n || 0);
    P.o.w = 50 + Math.min(4, o.n || 0) * 7;
    emit(M, 'trcMountNew', F, { id: P.id, px: P.x, w: P.o.w });
  },
  step(M, P) {
    if (P.t > 10 || P.hitDone) return;
    const D = M.fighters[1 - P.owner], A = M.fighters[P.owner];
    for (const hu of hurtboxes(D)) {
      const p = overlapBox(projBox(P), hu);
      if (p) { applyContact(M, A, D, projHit(P), p, P); P.hitDone = true; break; }
    }
  },
  box(P) { const g = Math.min(1, P.t / 8), w = P.o.w; return [P.x - w, -226 * g, w * 2, 226 * g]; },
  active(P) { return P.t <= 10; },
};
// 水 o traço escorre até o chão e a enxurrada corre até o oponente
PROJ.trcFlood = {
  life: 96, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 46, stun: 26, bstun: 14, kb: [420, -340], akb: [320, -300], kd: true, stop: 7, h: 'low', fx: 'trcWaterHit', sfx: 'trcWater', big: 1, chip: 5, g: 20, stain: 260 },
  init(M, P, F, O, o) { P.x = clamp(o.x, -trcLim(), trcLim()); P.y = 0; P.face = o.dir; P.o.delay = o.delay || 0; P.o.drop = o.y; emit(M, 'trcFloodNew', F, { id: P.id, px: P.x, py: o.y, dir: o.dir }); },
  step(M, P) { if (P.t > P.o.delay) { P.vx = P.face * 680; P.x += P.vx * DT; } },
  active(P) { return P.t > P.o.delay; },
  box(P) { return [P.x - 62, -66, 124, 66]; },
};
// 木 as raízes rastejam a partir do traço, até o alcance, e sobem sob o oponente. Prendem
const TRC_ROOT_REACH = 420, TRC_ROOT_TRACK = 12, TRC_ROOT_RISE = 16;
PROJ.trcRoot = {
  life: 42, hits: 1, noClash: true, noReflect: true, rehit: 60,
  hit: { dmg: 46, stun: 66, bstun: 14, kb: [0, 0], akb: [0, -300], stop: 8, h: 'low', fx: 'trcRootHit', sfx: 'trcRoots', big: 1, chip: 3, g: 14, stain: 120 },
  init(M, P, F, O, o) {
    P.o.from = o.from;
    P.x = clamp(O.x, o.from - TRC_ROOT_REACH, o.from + TRC_ROOT_REACH); P.y = 0;
    const n = Math.min(4, o.n || 0);
    P.hitOverride = Object.assign({}, projHit(P), { stun: 66 + n * 6 });
    emit(M, 'trcRootNew', F, { id: P.id, from: o.from, px: P.x });
  },
  step(M, P) {
    if (P.t > TRC_ROOT_TRACK) return;
    const O = M.fighters[1 - P.owner];
    P.x = lerp(P.x, clamp(O.x, P.o.from - TRC_ROOT_REACH, P.o.from + TRC_ROOT_REACH), 0.25);
  },
  active(P) { return P.t >= TRC_ROOT_RISE && P.t < TRC_ROOT_RISE + 12; },
  box(P) { return [P.x - 58, -128, 116, 128]; },
  onContact(M, P, r, A, D) {
    if (r !== 'hit') return;
    if (D.st === 'hitstun') playAnim(D, 'trcRooted');
    emit(M, 'trcRootGrip', A, { target: D.slot, t: (P.hitOverride || projHit(P)).stun, px: P.x });
  },
};
// 雷 o raio sai do traço: mira e cai logo depois (dá para sair de baixo se reagir)
PROJ.trcBolt = {
  life: 44, hits: 1, noClash: true, noReflect: true, rehit: 60,
  hit: { dmg: 44, stun: 26, bstun: 14, kb: [120, -420], akb: [120, -420], stop: 7, h: 'mid', fx: 'trcBoltHit', sfx: 'trcThunder', big: 1, chip: 5, g: 18, stain: 40 },
  init(M, P, F, O, o) { P.x = O.x; P.y = O.y; P.o.delay = o.delay; P.o.fx = o.fx; P.o.fy = o.fy; P.life = o.delay + 12; },
  step(M, P) {
    if (P.t < P.o.delay - 4) { const O = M.fighters[1 - P.owner]; P.x = O.x; P.y = O.y; }
    if (P.t === P.o.delay) emit(M, 'trcBoltFire', M.fighters[P.owner], { fx: P.o.fx, fy: P.o.fy, px: P.x, py: P.y });
  },
  active(P) { return P.t >= P.o.delay && P.t < P.o.delay + 5; },
  box(P) { return [P.x - 46, P.y - 210, 92, 216]; },
};
// 月 lâmina crescente: vai, freia, volta para a mão dele. Acerta na ida e na volta
PROJ.trcMoon = {
  life: 120, hits: 2, rehit: 16, noReflect: true,
  hit: { dmg: 54, stun: 26, bstun: 14, kb: [340, -180], akb: [320, -300], stop: 7, h: 'mid', fx: 'trcMoonHit', sfx: 'trcMoon', big: 1, chip: 5, g: 20, stain: 40 },
  init(M, P, F, O, o) {
    P.x = F.x + F.face * 90; P.y = F.y - 118; P.face = F.face; P.vx = F.face * 1260; P.vy = 0;
    P.o.r = 54 + Math.min(4, o.n || 0) * 11;
  },
  step(M, P) {
    const F = M.fighters[P.owner], dir = sgn(F.x - P.x) || -P.face;
    P.vx += dir * 2100 * DT;
    P.vy = clamp((F.y - 118 - P.y) * 3, -300, 300);
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.t > 24 && Math.abs(P.x - F.x) < 54 && Math.abs(P.y - (F.y - 110)) < 120) {
      F.trcInk = Math.min(TRC_INK_MAX, F.trcInk + 6);
      emit(M, 'trcMoonBack', F, { px: P.x, py: P.y });
      killProj(M, P, 'back');
    }
  },
  box(P) { const r = P.o.r; return [P.x - r * 0.7, P.y - r, r * 1.4, r * 2]; },
};
// 門 a porta bate: empurra quem está colado nela
PROJ.trcDoor = {
  life: 26, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 62, stun: 26, bstun: 14, kb: [560, -240], akb: [520, -300], stop: 8, h: 'mid', fx: 'trcWetBig', sfx: 'trcDoor', big: 1, chip: 5, g: 22, stain: 60 },
  init(M, P, F, O, o) { P.x = o.x; P.y = 0; P.face = F.face; },
  step() {},
  active(P) { return P.t >= 3 && P.t < 16; },
  box(P) { return [P.x - 126, -210, 252, 210]; },
};
// 鬼 o fantasma: descola do traço e persegue, cada vez mais depressa. Um golpe qualquer ou um choque de projétil o desfaz
PROJ.trcGhost = {
  life: 330, hits: 1, limit: 2, noReflect: true,
  hit: { dmg: 68, stun: 32, bstun: 15, kb: [420, -300], akb: [380, -340], stop: 9, h: 'mid', fx: 'trcGhostHit', sfx: 'trcGhostHit', big: 1, chip: 6, g: 24, stain: 240 },
  init(M, P, F, O, o) { P.x = o.x; P.y = o.y; P.vx = 0; P.vy = 0; P.face = sgn(O.x - o.x) || 1; P.o.delay = o.delay || 0; emit(M, 'trcGhostNew', F, { id: P.id, px: P.x, py: P.y }); },
  step(M, P) {
    if (P.t < 22 + P.o.delay) { P.vy = -40; P.y += P.vy * DT; return; }
    const O = M.fighters[1 - P.owner], tx = O.x, ty = O.y - 90;
    const dx = tx - P.x, dy = ty - P.y, d = Math.hypot(dx, dy) || 1;
    const sp = Math.min(560, 180 + (P.t - 22) * 1.9), k = 0.075;
    P.vx += (dx / d * sp - P.vx) * k; P.vy += (dy / d * sp - P.vy) * k;
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (Math.abs(P.vx) > 8) P.face = sgn(P.vx);
  },
  active(P) { return P.t >= 22 + P.o.delay; },
  box(P) { return [P.x - 40, P.y - 58, 80, 116]; },
};

// ---------- cinemática do supremo: Obra-Prima ----------
CHAR_DEFS.ink.anims['cine.trcObra'] = {
  k: [
    [0, { p: 'trcXGo' }], [12, { p: 'trcXPre' }, 'o'],
    // 1º traço, o corpo do dragão: de trás para a frente, com o corpo inteiro
    [TRC_X_S1, { p: 'trcXBack', gh: 0.2 }, 'o'], [TRC_X_S1 + 16, { p: 'trcXHigh', gh: 0.5 }, 'sine'], [TRC_X_S1 + 32, { p: 'trcXFront', gh: 0.7 }, 'sine'], [TRC_X_S1 + 40, { p: 'trcXLow', gh: 0.3 }, 'o'],
    // 2º traço, a barriga: a volta, de baixo
    [TRC_X_S2 + 4, { p: 'trcXLow', gh: 0.4 }], [TRC_X_S2 + 18, { p: 'trcXBack', gh: 0.7 }, 'sine'], [TRC_X_S2 + 28, { p: 'trcXPre', gh: 0 }, 'o'],
    // 3º, a cabeça: curto, no alto
    [TRC_X_S3 + 4, { p: 'trcXHigh', gh: 0.5 }, 'o'], [TRC_X_S3 + 14, { p: 'trcXFront', gh: 0.7 }, 'sine'], [TRC_X_S4 - 2, { p: 'trcXFlickA', gh: 0.3 }, 'o'],
    // 4º, garras e bigodes: petelecos
    [TRC_X_S4 + 2, { p: 'trcXFlickB', gh: 0.8 }, 'snap'], [TRC_X_S4 + 8, { p: 'trcXFlickA', gh: 0.8 }, 'snap'], [TRC_X_S4 + 14, { p: 'trcXFlickB', gh: 0.8 }, 'snap'], [TRC_X_S4 + 22, { p: 'trcXPre', gh: 0 }, 'o'],
    // o olho: ele se aproxima devagar e põe um ponto só
    [TRC_X_EYE - 8, { p: 'trcXDotW' }, 'sine'], [TRC_X_EYE, { p: 'trcXDot', gh: 0.2 }, 'snap'], [TRC_X_ALIVE, { p: 'trcXDotW' }, 'sine'],
    // o dragão descola: ele recua e olha
    [TRC_X_ALIVE + 10, { p: 'trcXWatch' }, 'o'], [TRC_X_SEAL - 6, { p: 'trcXWatch', hd: -20 }, 'sine'],
    // o carimbo imenso desce com a mão dele
    [TRC_X_SEAL + 2, { p: 'trcXSealUp' }, 'o'], [TRC_X_FINAL - 2, { p: 'trcXSealUp', hip: [-2, -94] }, 'sine'], [TRC_X_FINAL, { p: 'trcXSealDown', gh: 1 }, 'snap'], [TRC_X_FINAL + 20, { p: 'trcXSealDown', gh: 0 }],
    [TRC_X_LEN - 26, 'trcVicBlow', 'o'], [TRC_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.trcObra = {
  len: TRC_X_LEN, aAnim: 'cine.trcObra',
  vAnim: [[0, 'trcSketchPose'], ...TRC_X_PASSES.map(([f]) => [f - 1, 'trcSketchHit']), [TRC_X_FINAL - 1, 'airHit']],
  final: { f: TRC_X_FINAL, hit: { dmg: 112, stun: 44, kb: [260, -1000], akb: [260, -1000], gb: false, stop: 12, h: 'high', fx: 'trcHuge', sfx: 'trcStampBig', big: 2 }, impact: { ink: [14, 12, 13], paper: [236, 229, 210] } },
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 90;
    const ax = clamp(A.x, -lim + 280, lim - 300), vx = ax + f * 360;
    // a tinta que sobrou entra no desenho: dano extra e a pedra vazia
    const bonus = Math.round((A.trcInk || 0) * TRC_X_INK_K);
    if (bonus > 0) D.hp = Math.max(1, D.hp - bonus);
    D.comboDmg += bonus;
    emit(M, 'trcObraInk', A, { target: D.slot, n: bonus });
    A.trcInk = 12; D.trcStain = 0;
    A.trcStrokes = []; A.trcQueue = []; A.trcQueueT = 0; A.trcCur = null;
    return {
      a: [[0, A.x, 0], [10, ax, 0], [TRC_X_LEN, ax, 0]],
      v: [[0, D.x, D.y], [16, vx, -60, 'o'], [TRC_X_FINAL, vx, -60]],
    };
  },
  events: [
    [1, 'trcXPaper'],
    ...TRC_X_STROKES.map(([f, part]) => [f, 'trcXStroke', { part }]),
    [TRC_X_EYE - 22, 'trcXHush'], [TRC_X_EYE, 'trcXEye'], [TRC_X_ALIVE, 'trcXAlive'],
    ...TRC_X_PASSES.map(([f]) => [f - 2, 'trcXPass']),
    ...TRC_X_PASSES.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'trcDragonHit', sfx: 'trcDragonHit', big: 1 }]),
    [TRC_X_SEAL, 'trcXSealDrop'], [TRC_X_FINAL, 'trcXStamp'], [TRC_X_FINAL + 24, 'trcXFade'],
  ],
  cam: [[0, 'victim', 1.05], [14, 'mid', 0.66], [TRC_X_EYE - 26, 'mid', 0.66], [TRC_X_EYE - 4, 'attacker', 1.0], [TRC_X_ALIVE + 2, 'mid', 0.62], [TRC_X_PASSES[0][0], 'victim', 0.8], [TRC_X_SEAL - 8, 'victim', 0.86], [TRC_X_SEAL + 4, 'victim', 0.72], [TRC_X_FINAL, 'victim', 0.92], [TRC_X_FINAL + 34, 'mid', 0.72], [TRC_X_LEN, 'mid', 1]],
};
void trcMids;
