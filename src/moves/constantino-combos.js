// Constantino — sequências (etapa 2 e combo fluido de cada direção). Cada combo fluido tem coreografia própria e, no último
// quadro (ou no pouso), deixa uma matéria no ar de graça (100) e uma tragada (+8). No fim, o cadastro em CHAR_DEFS.
'use strict';

// o fecho comum dos dez: a coreografia do roteiro e, no último quadro com o golpe final acertado, a palavra e a tragada
function trqFin(word, fn) {
  return function trqFinScript(M, F, O, f) {
    fn(M, F, O, f);
    const mv = moveOf(F);
    if (!mv || F.mv !== mv.id || f !== mv.total - 1) return;
    if (!(F.hitMask & (1 << (mv.hits.length - 1)))) return;
    if (F.trqFinAt === F.mvAt) trqTraga(M, F, TRQ_TRAGA_FIN, 'combo');
    trqSay(M, F, word, TRQ_FIN_WORD_T, true);
  };
}
// os combos que terminam no pouso (landEnds) não chegam ao último quadro: a palavra e a tragada saem no pouso
function trqFinLand(word) {
  return function trqFinLandFn(M, F) {
    const mv = charOf(F).moves[F.lastMv];
    if (!mv || !(F.hitMask & (1 << (mv.hits.length - 1)))) return;
    if (F.trqFinAt === F.mvAt) trqTraga(M, F, TRQ_TRAGA_FIN, 'combo');
    trqSay(M, F, word, TRQ_FIN_WORD_T, true);
  };
}
// encosta no rival nos primeiros quadros, se o primeiro golpe ainda não entrou
const trqChase = (F, O, f, gap, v = 520) => { if (f <= 2 && !F.connected) chaseTo(F, trqPast(O), gap, v); };

// o rival sentado (Sal na Ferida): reação genérica, só desenho
Object.assign(GENERIC_ANIMS, {
  trqSentado: {
    k: [[0, { p: 'hit', hip: [-6, -40], ln: 10, hd: 10, hF: [30, 20], hB: [-24, 30], fF: [40, -6], fB: [24, 0] }],
      [8, { p: 'hit', hip: [-6, -38], ln: 4, hd: 22, hF: [20, -26], hB: [8, -30], fF: [42, -4], fB: [26, 0] }, 'o'],
      [20, { p: 'hit', hip: [-6, -38], ln: 8, hd: 26, hF: [18, -28], hB: [6, -32], fF: [42, -4], fB: [26, 0] }, 'sine']],
    blend: 1,
  },
});

Object.assign(TRQ_DEF.poses, trqPoses({
  // ---------- etapas 2 ----------
  trqTapa2: { hip: [14, -78], ln: 16, hd: 8, hF: [54, -26], hB: [2, 46], fF: [46, 0], fB: [-26, 0], aux: 2, nk: 7, pl: 10, pa: -120 },
  trqJoelhoSoco: { hip: [8, -58], ln: 30, hd: 22, hF: [14, 0], hB: [60, 40], fF: [40, 0], fB: [-30, 0], aux: 2, nk: 1, pl: 10, pa: -30 },
  trqQueixo2: { hip: [0, -90], ln: -4, hd: -8, hF: [16, -26], hB: [44, -50], fF: [20, -36], fB: [-14, -20], aux: 2, nk: 6, pl: 10, pa: -70 },
  trqEnrola: { hip: [-12, -82], ln: -10, hd: 6, hF: [16, -22], hB: [6, -24], fF: [32, 0], fB: [-30, 0], aux: 2, nk: 1, pl: 10, pa: -70 },
  trqKick2: { hip: [-8, -82], ln: -10, hd: 16, hF: [16, -24], hB: [-20, 18], fF: [-10, 0], fB: [78, -50], aux: 2, nk: 0, pl: 10, pa: -70 },
  trqJoelho2: { hip: [10, -90], ln: 18, hd: 16, hF: [38, -6], hB: [32, 0], fF: [-6, 0], fB: [48, -66], aux: 1, nk: 1 },
  trqTornozelo: { hip: [-2, -46], ln: 22, hd: 16, hF: [30, 28], hB: [-8, 34], fF: [-24, 0], fB: [84, -8], aux: 2, nk: 6, pl: 10, pa: -20 },
  trqTampaAr: { hip: [0, -90], ln: -24, hd: 20, hF: [16, -24], hB: [-20, 6], fF: [50, -96], fB: [-12, -30], aux: 2, nk: 0, pl: 10, pa: -70 },
  trqMeiaVolta: { hip: [0, -84], ln: -14, hd: 14, hF: [18, -22], hB: [-8, 18], fF: [82, -56], fB: [-12, 0], aux: 2, nk: 0, pl: 10, pa: -70 },
  // ---------- combos ----------
  // Anel na Cara: traga fundo, sopra o anel e o soco atravessa
  trqTragaFundo: { hip: [-6, -84], ln: 4, hd: -14, hF: [14, -30], hB: [22, 6], fF: [22, 0], fB: [-22, 0], aux: 2, nk: 1, pl: 10, pa: -100 },
  trqSopra: { hip: [-2, -84], ln: 8, hd: 4, hF: [28, -12], hB: [22, 10], fF: [24, 0], fB: [-22, 0], aux: 2, nk: 1, pl: 10, pa: -30 },
  trqAtravessa: { hip: [16, -76], ln: 24, hd: 6, hF: [60, -28], hB: [-6, 20], fF: [42, 0], fB: [-30, 0], aux: 1, nk: 1, glow: 0.5 },
  // X no Peito: a brasa risca as duas pernas do X; um passo atrás e o estalo dos dedos
  trqRiscaX1: { hip: [6, -82], ln: 12, hd: 6, hF: [46, -34], hB: [4, 54], fF: [30, 0], fB: [-22, 0], aux: 2, nk: 7, pl: 16, pa: 50, glow: 0.8 },
  trqRiscaX2: { hip: [6, -82], ln: 12, hd: 6, hF: [46, -8], hB: [4, 54], fF: [30, 0], fB: [-22, 0], aux: 2, nk: 7, pl: 16, pa: -50, glow: 0.8 },
  trqPassoTras: { hip: [-18, -84], ln: -6, hd: 4, hF: [30, -26], hB: [4, 54], fF: [10, 0], fB: [-36, 0], aux: 6, nk: 7 },
  trqEstalo: { hip: [-14, -84], ln: -4, hd: -2, hF: [38, -36], hB: [4, 54], fF: [12, 0], fB: [-34, 0], aux: 6, nk: 7, glow: 1 },
  // Roda de Sal: agachado despejando o saquinho; levanta puxando a gravata
  trqDespeja: { hip: [0, -56], ln: 28, hd: 24, hF: [18, -14], hB: [40, 36], fF: [26, 0], fB: [-28, 0], aux: 2, nk: 4, pl: 10, pa: -40 },
  trqPuxaGravata: { hip: [-16, -80], ln: -14, hd: 0, hF: [18, -22], hB: [-12, -6], fF: [26, 0], fB: [-36, 0], aux: 2, nk: 1, pl: 10, pa: -70, glow: 0.4 },
  // Batismo no Ar: o frasco virado sobre a cabeça do rival; as duas mãos cravam
  trqFrascoCima: { hip: [0, -90], ln: 10, hd: 20, hF: [40, -30], hB: [12, -22], fF: [18, -40], fB: [-8, -30], aux: 5, nk: 6 },
  trqCravaDuas: { hip: [0, -88], ln: 34, hd: 20, hF: [44, 30], hB: [38, 34], fF: [14, -36], fB: [-14, -24], aux: 6, nk: 6, glow: 0.6 },
  // Mão Leve: passa agachado por baixo do braço; o brilho da carteira na mão; a sola do lado novo
  trqAgacha: { hip: [10, -46], ln: 44, hd: 24, hF: [30, 30], hB: [-16, 36], fF: [50, 0], fB: [-36, 0], aux: 2, nk: 6, pl: 10, pa: -20 },
  trqCarteira: { hip: [-4, -84], ln: 2, hd: 8, hF: [18, -22], hB: [30, -28], fF: [20, 0], fB: [-22, 0], aux: 2, nk: 8, pl: 10, pa: -70 },
  trqSola: { hip: [-10, -84], ln: -22, hd: 16, hF: [16, -24], hB: [-10, 6], fF: [92, -60], fB: [-22, 0], aux: 2, nk: 0, pl: 10, pa: -70, glow: 0.6 },
  // Pisão no Pé: o pisão; o bico no joelho; o isqueiro aceso no peito
  trqPisaoW: { hip: [4, -92], ln: 4, hd: 22, hF: [18, -22], hB: [-12, 20], fF: [40, -40], fB: [-20, 0], aux: 2, nk: 0, pl: 10, pa: -70 },
  trqPisao: { hip: [8, -80], ln: 16, hd: 26, hF: [18, -18], hB: [-12, 24], fF: [46, 0], fB: [-24, 0], aux: 2, nk: 0, pl: 10, pa: -50 },
  trqBico: { hip: [-6, -84], ln: -10, hd: 16, hF: [16, -22], hB: [-20, 18], fF: [72, -34], fB: [-20, 0], aux: 2, nk: 0, pl: 10, pa: -70 },
  trqIsqPeito: { hip: [14, -78], ln: 18, hd: 6, hF: [52, -34], hB: [32, -18], fF: [40, 0], fB: [-28, 0], aux: 3, nk: 6, glow: 1 },
  // Era Uísque: joga o frasco, acende, cheira, dá de ombros, quebra no chão
  trqJogaFrasco: { hip: [8, -82], ln: 12, hd: 6, hF: [56, -30], hB: [4, 40], fF: [30, 0], fB: [-24, 0], aux: 5, nk: 7 },
  trqAcendeLonge: { hip: [6, -82], ln: 14, hd: 6, hF: [54, -26], hB: [8, 30], fF: [30, 0], fB: [-24, 0], aux: 3, nk: 5, glow: 1 },
  trqCheira: { hip: [-4, -84], ln: 8, hd: 18, hF: [16, -24], hB: [16, -30], fF: [22, 0], fB: [-22, 0], aux: 0, nk: 5 },
  trqQuebra: { hip: [2, -62], ln: 30, hd: 24, hF: [20, -10], hB: [44, 40], fF: [28, 0], fB: [-28, 0], aux: 0, nk: 5 },
  // Sal na Ferida: as pitadas do alto, como quem salga um prato
  trqSalga: { hip: [0, -86], ln: 6, hd: 22, hF: [16, -22], hB: [44, -40], fF: [26, 0], fB: [-22, 0], aux: 2, nk: 4, pl: 10, pa: -70 },
  trqSalgaB: { hip: [0, -86], ln: 8, hd: 24, hF: [16, -22], hB: [48, -30], fF: [26, 0], fB: [-22, 0], aux: 2, nk: 6, pl: 10, pa: -70 },
  // Isqueiro no Ar: joga o isqueiro para cima; apanha e fecha a tampa na cara
  trqJogaIsq: { hip: [-4, -86], ln: -6, hd: -16, hF: [26, -56], hB: [4, 50], fF: [22, 0], fB: [-22, 0], aux: 6, nk: 7 },
  trqApanha: { hip: [0, -90], ln: 6, hd: -4, hF: [36, -46], hB: [-12, 10], fF: [20, -40], fB: [-12, -20], aux: 3, nk: 0 },
  trqFechaTampa: { hip: [0, -88], ln: 24, hd: 10, hF: [58, -6], hB: [-12, 12], fF: [16, -36], fB: [-14, -22], aux: 3, nk: 0, glow: 1 },
}));

Object.assign(MOVES.constantino, {
  // ================= leve → =================
  LF2: {
    name: 'Outro Tapa', s: 6, a: 3, r: 15,
    anim: [[0, 'trqTapa'], [3, 'trqTapaEnd', 'o'], [6, { p: 'trqTapa2', gh: 0.5 }, 'snap'], [9, 'trqTapa2'], [16, 'trqTapaEnd', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 400], [7, 120], [9, 0]],
    hits: [{ f: 6, n: 3, seg: TRQ_FIST_F, pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'trqSoco', sfx: 'trqTapa' }],
    ev: [[2, 'trqPassoFx']],
  },
  // X no Peito: três ombradas avançando; a brasa risca um X de giz no peito; um passo atrás, estala os dedos: o X estoura
  LCF: {
    name: 'X no Peito', s: 3, a: 30, r: 20, multi: true,
    anim: [
      [0, 'trqTapaEnd'], [1, 'trqOmbroW', 'o'], [3, { p: 'trqOmbro', gh: 0.4 }, 'snap'], [7, 'trqOmbroW', 'o'], [10, { p: 'trqOmbro', gh: 0.4 }, 'snap'], [14, 'trqOmbroW', 'o'], [17, { p: 'trqOmbro', gh: 0.5 }, 'snap'],
      [20, 'trqRiscaX1', 'o'], [23, 'trqRiscaX2', 'l'], [25, { p: 'trqRiscaX1', hF: [46, -8], pa: -60 }, 'l'], [27, 'trqPassoTras', 'o'], [31, { p: 'trqEstalo', gh: 0.8 }, 'snap'], [38, 'trqEstalo'], [53, 'ready', 'sine'],
    ],
    hits: [
      trqLink(3, 2, TRQ_BODY, 26, 16, 30, 'mid', 'trqSapato', 'trqOmbrada'),
      trqLink(10, 2, TRQ_BODY, 26, 16, 30, 'mid', 'trqSapato', 'trqOmbrada'),
      trqLink(17, 2, TRQ_BODY, 26, 18, 30, 'mid', 'trqSapato', 'trqOmbrada'),
      trqLink(24, 2, [30, -190, 150, 120], 0, 10, 34, 'mid', 'trqGiz', 'trqGiz', { bstun: 8 }),
      { f: 31, n: 4, box: [40, -200, 200, 170], dmg: 58, stun: 36, bstun: 16, kb: [860, -280], akb: [860, -300], wb: true, stop: 10, h: 'mid', fx: 'trqXEstoura', sfx: 'trqEstoura', big: 2 },
    ],
    noPush: [2, 30],
    ev: [[1, 'trqPassoFx'], [8, 'trqPassoFx'], [15, 'trqPassoFx'], [20, 'trqXRisca'], [27, 'trqPassoFx'], [31, 'trqEstaloFx']],
    script: trqFin('IGNIS', (M, F, O, f) => {
      trqChase(F, O, f, 80, 560);
      if (!trqCanHold(F)) return;
      trqPin(M, F, f, 3, 30, 'hitMid');
      if (f >= 3 && f <= 19) { if (F.trqHoldQ && F.trqHoldQ.at === M.frame) F.trqHoldQ.push = F.face * 3; trqClose(F, trqPast(O), 82, 0.35); }
      if (f >= 27 && f <= 29) F.vx = -F.face * 160;
      else if (f > 19) F.vx = 0;
    }),
    cancel: ['X'], cw: [32, 48],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Soco no Joelho', s: 6, a: 3, r: 15,
    anim: [[0, 'trqBaixo'], [3, { p: 'trqBaixoW', hip: [-6, -64] }, 'o'], [6, { p: 'trqJoelhoSoco', gh: 0.5 }, 'snap'], [9, 'trqJoelhoSoco'], [16, { p: 'trqBaixoW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: TRQ_FIST_B, pad: 18, dmg: 28, stun: 22, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'trqSoco', sfx: 'trqSoco' }],
  },
  // Roda de Sal: dois socos baixos; dá a volta nos pés do rival despejando o saquinho num círculo fechado, sai com um
  // passo e puxa a gravata: os pés não saem do sal e o rival cai de cara
  LCD: {
    name: 'Roda de Sal', s: 3, a: 28, r: 20, multi: true,
    anim: [
      [0, 'trqJoelhoSoco'], [1, 'trqBaixoW', 'o'], [3, { p: 'trqBaixo', gh: 0.4 }, 'snap'], [6, 'trqBaixoW', 'o'], [8, { p: 'trqBaixo', hB: [58, 26], gh: 0.4 }, 'snap'],
      [11, { p: 'trqDespeja', turn: 0.3 }, 'o'], [14, { p: 'trqDespeja', turn: 0 }, 'snap'], [18, { p: 'trqDespeja', hB: [46, 30] }, 'sine'], [21, { p: 'trqDespeja', turn: 0.3 }, 'o'], [24, { p: 'trqDespeja', turn: 0 }, 'snap'],
      [27, { p: 'trqGravata', gh: 0.3 }, 'o'], [31, { p: 'trqPuxaGravata', gh: 0.8 }, 'snap'], [38, 'trqPuxaGravata'], [51, 'ready', 'sine'],
    ],
    hits: [
      trqLink(3, 2, TRQ_FIST_B, 18, 18, 30, 'low', 'trqSoco', 'trqSoco'),
      trqLink(8, 2, TRQ_FIST_B, 18, 18, 30, 'low', 'trqSoco', 'trqSoco'),
      trqLink(20, 3, [-80, -60, 260, 64], 0, 16, 34, 'low', 'trqSal', 'trqSalGraos'),
      { f: 31, n: 4, box: [0, -200, 170, 200], dmg: 64, stun: 36, bstun: 16, kb: [-140, -360], akb: [-140, -380], gb: true, kd: true, stop: 10, h: 'mid', fx: 'trqSalRoda', sfx: 'trqTombo', big: 2 },
    ],
    noPush: [2, 31],
    ev: [[3, 'trqBolsoFx'], [11, 'trqRodaSal'], [31, 'trqPuxaFx']],
    script: trqFin('SAL', (M, F, O, f) => {
      trqChase(F, O, f, 90, 560);
      if (!trqCanHold(F)) return;
      trqPin(M, F, f, 3, 30, f >= 11 ? 'hitLow' : 'hitMid');
      if (f === 13 || f === 23) crossUp(M, F, trqPast(O), 74, 'trqCruza');
      else if (f >= 3 && f <= 27) trqClose(F, trqPast(O), f >= 11 ? 74 : 92, 0.3);
      if (f >= 28) F.vx = -F.face * 120;
    }),
    cancel: ['X'], cw: [32, 48],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Segundo Queixo', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'trqPalma'], [2, { p: 'trqPalmaW', gh: 0.2 }, 'o'], [4, { p: 'trqRise', gh: 0.5 }, 'o'], [7, { p: 'trqQueixo2', gh: 0.6 }, 'snap'], [14, { p: 'trqQueixo2', gh: 0.3 }], [22, 'trqFall', 'sine'], [30, 'trqFall']],
    script(M, F, O, f) { if (f === 3) leapAfter(F, trqPast(O), -860, 560); },
    hits: [{ f: 7, n: 4, seg: TRQ_FIST_B, pad: 24, dmg: 30, stun: 30, bstun: 11, kb: [40, -760], akb: [40, -760], stop: 5, h: 'high', fx: 'trqSoco', sfx: 'trqTapa', jp: 0 }],
    ev: [[3, 'trqSobeFx']],
  },
  // Batismo no Ar: a palma lança; ele pula atrás, destampa o frasco sobre a cabeça do rival (dois chiados, vapor subindo) e
  // o crava no chão com as duas mãos
  LCU: {
    name: 'Batismo no Ar', s: 3, a: 29, r: 22, multi: true, landEnds: true, landLag: 8,
    anim: [
      [0, 'trqQueixo2'], [1, { p: 'trqPalmaW', gh: 0.2 }, 'o'], [3, { p: 'trqPalma', gh: 0.6 }, 'snap'], [7, 'trqRise', 'o'], [11, { p: 'trqFrascoCima', gh: 0.3 }, 'o'], [14, { p: 'trqFrascoCima', hF: [44, -20] }, 'snap'],
      [19, { p: 'trqFrascoCima', hF: [46, -16] }, 'snap'], [24, { p: 'trqMergW', aux: 6, nk: 6 }, 'o'], [28, { p: 'trqCravaDuas', gh: 1 }, 'snap'], [33, 'trqCravaDuas'], [42, 'trqFall', 'sine'], [54, 'trqFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: TRQ_FIST_B, pad: 24, dmg: 22, stun: 34, bstun: 10, kb: [0, -320], akb: [0, -320], stop: 3, h: 'high', fx: 'trqSoco', sfx: 'trqTapa' },
      trqLink(14, 2, [20, -250, 140, 150], 0, 16, 34, 'high', 'trqBento', 'trqChiado', { akb: [0, -40], bstun: 10 }),
      trqLink(19, 2, [20, -250, 140, 150], 0, 16, 34, 'high', 'trqBento', 'trqChiado', { akb: [0, -40], bstun: 10 }),
      { f: 28, n: 4, seg: [TRQ_FIST_F, TRQ_FIST_B], pad: 30, dmg: 62, stun: 36, bstun: 16, kb: [200, -200], akb: [160, 900], gb: true, stop: 10, h: 'high', fx: 'trqBatismo', sfx: 'trqVidro', big: 2 },
    ],
    noPush: [2, 28],
    ev: [[3, 'trqSobeFx'], [11, 'trqFrascoTira'], [14, 'trqDerrama'], [19, 'trqDerrama'], [28, 'trqCravaFx']],
    onLand: trqFinLand('AQUA'),
    script: trqFin('AQUA', (M, F, O, f) => {
      trqChase(F, O, f, 70, 520);
      if (f === 6) { F.vy = -760; F.vx = clamp((trqPast(O).x - F.face * 70 - F.x) * 4, -420, 420); }
      if (f === 20) F.vy = Math.min(F.vy, -260);
      if (!trqCanHold(F)) return;
      if (f >= 4 && f <= 27) trqHoldAt(M, F, F.x + F.face * 72, Math.min(-60, F.y - 70), 0.35, 'airHit', f === 27);
    }),
    cancel: ['X'], cw: [30, 46],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Gravata Enrolada', s: 8, a: 4, r: 17,
    anim: [[0, 'trqGravataPuxa'], [4, { p: 'trqGravata', gh: 0.2 }, 'o'], [8, { p: 'trqGravata', hB: [56, -22], gh: 0.5 }, 'snap'], [12, 'trqEnrola', 'snap'], [18, 'trqGravataPuxa', 'snap'], [29, 'ready', 'sine']],
    vel: [[0, 0], [4, 220], [9, 0]],
    hits: [trqLink(8, 4, TRQ_FIST_B, 22, 30, 24, 'mid', 'trqSoco', 'trqPano', { pull: 140, bstun: 12, stop: 5 })],
    ev: [[12, 'trqPuxaFx']],
  },
  // Mão Leve: puxa pela gravata; passa por baixo do braço do rival e sai atrás com um brilho dourado na mão (bateu a
  // carteira); o rival apalpa o bolso, vira e leva a sola do lado novo
  LCB: {
    name: 'Mão Leve', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'trqGravataPuxa'], [1, { p: 'trqGravata', gh: 0.2 }, 'o'], [3, { p: 'trqGravataPuxa', gh: 0.5 }, 'snap'], [7, { p: 'trqAgacha', gh: 0.6 }, 'o'], [10, { p: 'trqAgacha', gh: 0.6 }],
      [12, { p: 'trqCarteira', gh: 0.2 }, 'o'], [15, { p: 'trqCarteira', hB: [26, -40] }, 'snap'], [22, 'trqCarteira'], [26, 'trqKickW', 'o'], [30, { p: 'trqSola', gh: 1 }, 'snap'], [35, 'trqSola'], [44, 'trqKickEnd', 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      trqLink(3, 3, TRQ_FIST_B, 24, 24, 32, 'mid', 'trqSoco', 'trqPano', { bstun: 10, stop: 4 }),
      trqLink(13, 3, [0, -170, 110, 120], 0, 20, 36, 'mid', 'trqCarteira', 'trqMoeda', { trqAnim: 'trqApalpa', bstun: 10, stop: 5 }),
      { f: 30, n: 4, seg: TRQ_LEG, pad: 26, dmg: 68, stun: 36, bstun: 16, kb: [880, -260], akb: [880, -280], wb: true, stop: 10, h: 'mid', fx: 'trqSolaHit', sfx: 'trqChuteForte', big: 2 },
    ],
    noPush: [2, 30],
    ev: [[3, 'trqPuxaFx'], [7, 'trqDeslizaFx'], [13, 'trqCarteiraFx'], [30, 'trqChuteFx']],
    script: trqFin('SAL', (M, F, O, f) => {
      trqChase(F, O, f, 70, 520);
      if (!trqCanHold(F)) return;
      trqPin(M, F, f, 3, 29, f >= 13 && f < 26 ? 'trqApalpa' : 'hitMid');
      if (f >= 4 && f <= 9) F.vx = F.face * 300;
      if (f === 10) { crossUp(M, F, trqPast(O), 58, 'trqCruza'); O.face = trqLado(F.x, trqPast(O).x, O.face); }
      if (f >= 11 && f <= 29) trqClose(F, trqPast(O), f >= 26 ? 96 : 62, 0.4);
    }),
    cancel: ['X'], cw: [30, 46],
  },

  // ================= chute parado =================
  K2: {
    name: 'Segundo Pontapé', s: 7, a: 4, r: 17,
    anim: [[0, 'trqKick'], [3, { p: 'trqKickW', fF: [10, 0], fB: [10, -40] }, 'o'], [7, { p: 'trqKick2', gh: 0.5 }, 'snap'], [11, 'trqKick2'], [18, 'trqKickEnd', 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [8, 0]],
    hits: [{ f: 7, n: 4, seg: TRQ_HEEL, pad: 20, dmg: 38, stun: 22, bstun: 12, kb: [200, 0], stop: 5, h: 'mid', fx: 'trqSapato', sfx: 'trqChute' }],
    ev: [[7, 'trqChuteFx']],
  },
  // Pisão no Pé: canela, canela e o pisão no pé (o rival pula num pé só); o bico no outro joelho e o isqueiro aceso no
  // peito, a chama em leque: a rajada
  KC: {
    name: 'Pisão no Pé', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, 'trqKick2'], [1, 'trqKickW', 'o'], [3, { p: 'trqKick', gh: 0.4 }, 'snap'], [6, { p: 'trqKickW', fF: [10, 0], fB: [10, -40] }, 'o'], [8, { p: 'trqKick2', gh: 0.4 }, 'snap'],
      [11, 'trqPisaoW', 'o'], [13, { p: 'trqPisao', gh: 0.5 }, 'snap'], [17, 'trqKickW', 'o'], [20, { p: 'trqBico', gh: 0.5 }, 'snap'], [24, 'trqKickEnd', 'o'],
      [27, { p: 'trqIgnisW', gh: 0.2 }, 'o'], [30, { p: 'trqIsqPeito', gh: 1 }, 'snap'], [37, 'trqIsqPeito'], [54, 'ready', 'sine'],
    ],
    hits: [
      trqLink(3, 2, TRQ_SHIN, 20, 16, 30, 'mid', 'trqSapato', 'trqChute'),
      trqLink(8, 2, TRQ_HEEL, 20, 16, 30, 'mid', 'trqSapato', 'trqChute'),
      trqLink(13, 3, TRQ_SHIN, 24, 18, 32, 'low', 'trqSapato', 'trqPisao', { trqAnim: 'trqUmPe', stop: 4 }),
      trqLink(20, 3, TRQ_SHIN, 22, 18, 32, 'mid', 'trqSapato', 'trqChute', { stop: 4 }),
      { f: 30, n: 4, box: [30, -190, 180, 140], dmg: 62, stun: 36, bstun: 16, kb: [820, -260], akb: [820, -280], stop: 10, h: 'mid', fx: 'trqLeque', sfx: 'trqRajada', big: 2 },
    ],
    noPush: [2, 30],
    ev: [[3, 'trqChuteFx'], [8, 'trqChuteFx'], [13, 'trqPisaoFx'], [20, 'trqChuteFx'], [27, 'trqTampaFx'], [30, 'trqLequeFx']],
    script: trqFin('IGNIS', (M, F, O, f) => {
      trqChase(F, O, f, 90, 520);
      if (!trqCanHold(F)) return;
      trqPin(M, F, f, 3, 29, f >= 13 && f < 20 ? 'trqUmPe' : 'hitMid');
      if (f >= 3 && f <= 29) trqClose(F, trqPast(O), f >= 26 ? 88 : 96, 0.3);
    }),
    cancel: ['X'], cw: [34, 50],
  },

  // ================= chute → =================
  KF2: {
    name: 'Joelho de Novo', s: 7, a: 5, r: 18,
    anim: [[0, 'trqJoelho'], [3, { p: 'trqJoelhoW', fF: [-6, 0], fB: [20, -30] }, 'o'], [7, { p: 'trqJoelho2', gh: 0.6 }, 'snap'], [12, 'trqJoelho2'], [19, 'trqKickEnd', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [2, 460], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 5, seg: ['hip', 'kB'], pad: 24, dmg: 40, stun: 22, bstun: 12, kb: [260, 0], stop: 5, h: 'mid', fx: 'trqSapato', sfx: 'trqJoelho' }],
    ev: [[2, 'trqPassoFx'], [7, 'trqChuteFx']],
  },
  // Era Uísque: dois chutes avançando; joga o frasco na cara do rival e acende com o isqueiro — era uísque (três lambidas de
  // fogo); cheira o frasco, dá de ombros, quebra no chão o que sobrou (aí sim, água benta: vapor) e chuta
  KCF: {
    name: 'Era Uísque', s: 3, a: 38, r: 18, multi: true,
    anim: [
      [0, 'trqJoelho2'], [1, 'trqKickW', 'o'], [3, { p: 'trqKick', gh: 0.5 }, 'snap'], [6, { p: 'trqKickW', fF: [-6, 0], fB: [20, -30] }, 'o'], [9, { p: 'trqKick2', gh: 0.5 }, 'snap'],
      [12, { p: 'trqJogaFrasco', hF: [20, -24] }, 'o'], [14, { p: 'trqJogaFrasco', gh: 0.3 }, 'snap'], [16, 'trqAcendeLonge', 'o'], [26, 'trqAcendeLonge'], [28, 'trqCheira', 'o'], [31, { p: 'trqDaOmbro', nk: 5, aux: 0 }, 'o'],
      [34, 'trqQuebra', 'snap'], [37, 'trqKickW', 'o'], [40, { p: 'trqKick', fF: [86, -48], gh: 1 }, 'snap'], [45, 'trqKick'], [59, 'ready', 'sine'],
    ],
    hits: [
      trqLink(3, 2, TRQ_SHIN, 22, 16, 32, 'mid', 'trqSapato', 'trqChute'),
      trqLink(9, 2, TRQ_HEEL, 22, 16, 32, 'mid', 'trqSapato', 'trqChute'),
      trqLink(17, 2, [40, -220, 150, 120], 0, 12, 34, 'high', 'trqChama', 'trqChama', { bstun: 8 }),
      trqLink(21, 2, [40, -220, 150, 120], 0, 12, 34, 'high', 'trqChama', 'trqChama', { bstun: 8 }),
      trqLink(25, 2, [40, -220, 150, 120], 0, 12, 40, 'high', 'trqChama', 'trqChama', { bstun: 8 }),
      { f: 40, n: 4, seg: TRQ_LEG, pad: 26, dmg: 64, stun: 36, bstun: 16, kb: [960, -260], akb: [960, -280], wb: true, stop: 10, h: 'mid', fx: 'trqSolaHit', sfx: 'trqChuteForte', big: 2 },
    ],
    noPush: [2, 40],
    ev: [[1, 'trqPassoFx'], [6, 'trqPassoFx'], [14, 'trqFrascoJoga'], [16, 'trqUisque'], [28, 'trqCheiraFx'], [34, 'trqFrascoQuebra'], [40, 'trqChuteFx']],
    script: trqFin('AQUA', (M, F, O, f) => {
      trqChase(F, O, f, 100, 560);
      if (!trqCanHold(F)) return;
      trqPin(M, F, f, 3, 39, f >= 14 && f < 34 ? 'trqCego' : 'hitMid');
      if (f >= 3 && f <= 10) { if (F.trqHoldQ && F.trqHoldQ.at === M.frame) F.trqHoldQ.push = F.face * 3; trqClose(F, trqPast(O), 96, 0.35); }
      if (f >= 11 && f <= 39) trqClose(F, trqPast(O), f >= 36 ? 100 : 116, 0.3);
    }),
    cancel: ['X'], cw: [42, 56],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Sapato no Tornozelo', s: 5, a: 4, r: 17,
    anim: [[0, 'trqSweep'], [2, { p: 'trqSweepW', fF: [-10, 0] }, 'o'], [5, { p: 'trqTornozelo', gh: 0.5 }, 'snap'], [9, 'trqTornozelo'], [16, 'trqSweepW', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 0]],
    // pega o rival ainda no ar, antes de ele cair da rasteira
    hits: [{ f: 5, n: 4, seg: TRQ_HEEL, pad: 24, dmg: 36, stun: 24, bstun: 12, kb: [120, -200], akb: [120, -260], stop: 5, h: 'low', fx: 'trqSapato', sfx: 'trqRasteira' }],
    ev: [[5, 'trqRasteiraFx']],
  },
  // Sal na Ferida: a rasteira senta o rival; três pitadas do alto (faíscas brancas) e o chute no rival sentado, que escorrega
  KCD: {
    name: 'Sal na Ferida', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, 'trqTornozelo'], [1, 'trqSweepW', 'o'], [3, { p: 'trqSweep', gh: 0.5 }, 'snap'], [7, 'trqSweepW', 'o'], [10, 'trqSalga', 'o'], [12, { p: 'trqSalgaB', gh: 0.2 }, 'snap'],
      [14, 'trqSalga', 'o'], [16, { p: 'trqSalgaB', gh: 0.2 }, 'snap'], [18, 'trqSalga', 'o'], [20, { p: 'trqSalgaB', gh: 0.2 }, 'snap'], [24, 'trqKickW', 'o'], [27, { p: 'trqKickW', fF: [30, -30] }, 'o'],
      [30, { p: 'trqTornozelo', fB: [92, -14], gh: 1 }, 'snap'], [36, 'trqTornozelo'], [54, 'ready', 'sine'],
    ],
    hits: [
      trqLink(3, 3, TRQ_SHIN, 22, 24, 34, 'low', 'trqSapato', 'trqRasteira', { akb: [0, -40], trqAnim: 'trqSentado', bstun: 10, stop: 4 }),
      trqLink(12, 2, [20, -170, 140, 120], 0, 12, 34, 'high', 'trqSal', 'trqSalPitada', { bstun: 8 }),
      trqLink(16, 2, [20, -170, 140, 120], 0, 12, 34, 'high', 'trqSal', 'trqSalPitada', { bstun: 8 }),
      trqLink(20, 2, [20, -170, 140, 120], 0, 12, 36, 'high', 'trqSal', 'trqSalPitada', { bstun: 8 }),
      { f: 30, n: 4, box: [20, -90, 170, 94], dmg: 68, stun: 36, bstun: 16, kb: [720, -160], akb: [720, -200], kd: true, stop: 10, h: 'low', fx: 'trqSalFerida', sfx: 'trqChuteForte', big: 2 },
    ],
    noPush: [2, 30],
    ev: [[3, 'trqRasteiraFx'], [12, 'trqPitadaFx'], [16, 'trqPitadaFx'], [20, 'trqPitadaFx'], [30, 'trqEscorregaFx']],
    script: trqFin('SAL', (M, F, O, f) => {
      trqChase(F, O, f, 100, 520);
      if (!trqCanHold(F)) return;
      trqPin(M, F, f, 3, 29, 'trqSentado');
      if (f >= 3 && f <= 29) trqClose(F, trqPast(O), 100, 0.25);
    }),
    cancel: ['X'], cw: [34, 50],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Tampa no Alto', s: 6, a: 4, r: 18, landEnds: true, landLag: 6,
    anim: [[0, 'trqTampaK'], [2, { p: 'trqCrouch', gh: 0.2 }, 'o'], [4, { p: 'trqRise', gh: 0.4 }, 'o'], [6, { p: 'trqTampaAr', gh: 0.6 }, 'snap'], [10, 'trqTampaAr'], [20, 'trqFall', 'sine'], [28, 'trqFall']],
    script(M, F, O, f) { if (f === 3) leapAfter(F, trqPast(O), -880, 560); },
    hits: [{ f: 6, n: 4, seg: TRQ_SHIN, pad: 22, dmg: 38, stun: 26, bstun: 12, kb: [40, -520], akb: [40, -560], stop: 5, h: 'high', fx: 'trqSapato', sfx: 'trqLata', jp: 0 }],
    ev: [[3, 'trqSobeFx'], [6, 'trqChuteFx']],
  },
  // Isqueiro no Ar: o chute lança; joga o isqueiro para cima, que abre e acende girando sobre o rival (chama em flor);
  // pula, apanha com a mão do chute e fecha a tampa com o estalo na cara dele. A assinatura
  KCU: {
    name: 'Isqueiro no Ar', s: 3, a: 31, r: 20, multi: true, landEnds: true, landLag: 8,
    anim: [
      [0, 'trqTampaAr'], [1, { p: 'trqCrouch', gh: 0.2 }, 'o'], [3, { p: 'trqTampaK', gh: 0.6 }, 'snap'], [7, 'trqKickEnd', 'o'], [10, { p: 'trqJogaIsq', gh: 0.2 }, 'snap'], [18, 'trqJogaIsq', 'sine'],
      [21, 'trqCrouch', 'o'], [24, { p: 'trqRise', aux: 6 }, 'o'], [28, { p: 'trqApanha', gh: 0.4 }, 'o'], [31, { p: 'trqFechaTampa', gh: 1 }, 'snap'], [36, 'trqFechaTampa'], [46, 'trqFall', 'sine'], [54, 'trqFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: TRQ_SHIN, pad: 22, dmg: 24, stun: 38, bstun: 10, kb: [0, -420], akb: [0, -420], stop: 3, h: 'high', fx: 'trqSapato', sfx: 'trqLata' },
      trqLink(14, 2, [0, -340, 180, 160], 0, 16, 38, 'high', 'trqChama', 'trqChama', { akb: [0, -30], bstun: 8 }),
      trqLink(18, 2, [0, -340, 180, 160], 0, 16, 38, 'high', 'trqChama', 'trqChama', { akb: [0, -30], bstun: 8 }),
      { f: 31, n: 4, seg: TRQ_FIST_F, pad: 30, dmg: 72, stun: 36, bstun: 16, kb: [720, -640], akb: [720, -660], stop: 10, h: 'high', fx: 'trqTampaHit', sfx: 'trqTampaForte', big: 2 },
    ],
    noPush: [2, 31],
    ev: [[3, 'trqChuteFx'], [10, 'trqIsqSobe'], [14, 'trqFlor'], [28, 'trqApanhaFx'], [31, 'trqTampaFx']],
    onLand: trqFinLand('IGNIS'),
    script: trqFin('IGNIS', (M, F, O, f) => {
      trqChase(F, O, f, 80, 520);
      if (f === 22) { F.vy = -820; F.vx = clamp((trqPast(O).x - F.face * 84 - F.x) * 4, -320, 320); }
      if (!trqCanHold(F)) return;
      if (f >= 4 && f <= 30) {
        const hx = f < 22 ? trqPast(O).x : F.x + F.face * 84, hy = f < 22 ? -150 : Math.min(-70, F.y - 70);
        trqHoldAt(M, F, hx, hy, f < 22 ? 0.12 : 0.3, 'airHit', f === 30);
      }
    }),
    cancel: ['X'], cw: [32, 48],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Meia-Volta de Sobretudo', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'trqCoice', turn: 1 }], [3, { p: 'trqCoiceW', turn: 1.5 }, 'o'], [6, { p: 'trqMeiaVolta', turn: 2, gh: 0.6 }, 'snap'], [10, { p: 'trqMeiaVolta', turn: 2 }], [17, { p: 'trqKickEnd', turn: 2 }, 'o'], [28, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 180], [7, 0]],
    hits: [{ f: 6, n: 4, seg: TRQ_LEG, pad: 22, dmg: 38, stun: 22, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'trqSapato', sfx: 'trqChute' }],
    ev: [[3, 'trqGiroFx'], [6, 'trqChuteFx']],
  },
  // Tropeço dos Mortos: coice de costas; os três fantasmas passam rente ao chão entre as pernas do rival, ele tropeça neles
  // e cai para a frente; Constantino o recebe com a sola e o devolve longe; os fantasmas viram fumaça
  KCB: {
    name: 'Tropeço dos Mortos', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, { p: 'trqMeiaVolta', turn: 0 }], [1, { p: 'trqCoiceW', turn: 0.5 }, 'o'], [3, { p: 'trqCoice', turn: 1, gh: 0.6 }, 'snap'], [7, { p: 'trqCoice', turn: 1 }], [10, { p: 'trqFantW', turn: 1.6 }, 'o'], [14, { p: 'trqFant', turn: 2 }, 'o'],
      [22, { p: 'trqFant', turn: 2, hF: [44, 0] }, 'sine'], [27, { p: 'trqKickW', turn: 2 }, 'o'], [31, { p: 'trqSola', turn: 2, gh: 1 }, 'snap'], [36, { p: 'trqSola', turn: 2 }], [44, { p: 'trqKickEnd', turn: 2 }, 'o'], [54, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      trqLink(3, 3, TRQ_HEEL_HIP, 22, 26, 34, 'mid', 'trqSapato', 'trqChute', { bstun: 10, stop: 4 }),
      trqLink(13, 3, [30, -60, 180, 62], 0, 18, 36, 'low', 'trqFantasma', 'trqFantasma', { trqAnim: 'trqTropeco' }),
      trqLink(19, 3, [30, -60, 180, 62], 0, 18, 36, 'low', 'trqFantasma', 'trqFantasma'),
      { f: 31, n: 4, seg: TRQ_LEG, pad: 26, dmg: 70, stun: 36, bstun: 16, kb: [920, -220], akb: [920, -240], wb: true, stop: 10, h: 'mid', fx: 'trqSolaHit', sfx: 'trqChuteForte', big: 2 },
    ],
    noPush: [2, 31],
    ev: [[3, 'trqChuteFx'], [10, 'trqMortosPassam'], [31, 'trqMortosFumaca']],
    script: trqFin('FUMUS', (M, F, O, f) => {
      trqChase(F, O, f, 80, 520);
      if (!trqCanHold(F)) return;
      trqPin(M, F, f, 3, 30, f >= 13 ? 'trqTropeco' : 'hitMid');
      // tropeçando, o rival cai para a frente, na direção dele; ele recua meio passo para receber com a sola
      if (f >= 14 && f <= 26 && F.trqHoldQ && F.trqHoldQ.at === M.frame && trqGap(F, trqPast(O)) > 96) F.trqHoldQ.push = -F.face * 3;
      if (f >= 3 && f <= 12) trqClose(F, trqPast(O), 104, 0.3);
      else F.vx = 0;
    }),
    cancel: ['X'], cw: [34, 50],
  },

  // ================= combo fluido neutro =================
  // Anel na Cara: dois jabs de bolso e o cotovelo; ele traga fundo e sopra um anel de fumaça perfeito, que pousa na cabeça
  // do rival como auréola torta; o soco atravessa o anel e ele estoura
  LC: {
    name: 'Anel na Cara', s: 3, a: 35, r: 20, multi: true,
    anim: [
      [0, 'trqElbEnd'], [1, 'trqJabW', 'o'], [3, { p: 'trqJab', gh: 0.4 }, 'snap'], [5, 'trqJabW', 'o'], [8, { p: 'trqJab', hB: [58, -26], gh: 0.4 }, 'snap'], [10, 'trqElbW', 'o'], [13, { p: 'trqElb', gh: 0.4 }, 'snap'],
      [17, 'trqTragaFundo', 'o'], [22, { p: 'trqTragaFundo', hd: -18 }, 'sine'], [25, { p: 'trqSopra', gh: 0.2 }, 'snap'], [29, 'trqSopra'], [32, { p: 'trqHayW', aux: 1 }, 'o'],
      [35, { p: 'trqAtravessa', gh: 1 }, 'snap'], [40, 'trqAtravessa'], [58, 'ready', 'sine'],
    ],
    hits: [
      trqLink(3, 2, TRQ_FIST_B, 18, 16, 30, 'high', 'trqSoco', 'trqSoco'),
      trqLink(8, 2, TRQ_FIST_B, 18, 16, 30, 'high', 'trqSoco', 'trqSoco'),
      trqLink(13, 2, TRQ_ELBOW, 22, 18, 32, 'high', 'trqSoco', 'trqCotovelo'),
      trqLink(28, 3, [30, -250, 150, 100], 0, 12, 36, 'high', 'trqFumo', 'trqAnel', { bstun: 8 }),
      { f: 35, n: 4, seg: TRQ_FIST_F, pad: 24, dmg: 58, stun: 36, bstun: 16, kb: [820, -300], akb: [820, -320], wb: true, stop: 10, h: 'high', fx: 'trqAnelEstoura', sfx: 'trqSocoForte', big: 2 },
    ],
    noPush: [2, 35],
    ev: [[1, 'trqBolsoFx'], [17, 'trqTragaFx'], [25, 'trqAnelCara'], [35, 'trqAnelEstouraFx']],
    script: trqFin('FUMUS', (M, F, O, f) => {
      trqChase(F, O, f, 70, 520);
      if (!trqCanHold(F)) return;
      trqPin(M, F, f, 3, 34, f >= 25 ? 'hitHigh' : 'hitMid');
      if (f >= 3 && f <= 34) trqClose(F, trqPast(O), 74, 0.3);
    }),
    cancel: ['X'], cw: [36, 52],
  },
});

// ---------- fecho ----------
// o kit inteiro está pronto (as 13 frases entram em constantino-extra.js, que carrega depois, antes do buildRoster)
CHAR_DEFS.constantino = TRQ_DEF;
