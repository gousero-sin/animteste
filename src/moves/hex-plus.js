// Feiticeira do Caos — golpes por direção, aéreos de ↓ e o combo neutro. Mão rápida (as cartas estalam), corpo
// elegante que vem atrás; o salto agulha é a outra arma.
//   → leve   Passo de Crupiê     avança como quem dá a carta na mesa: a carta corta rente
//   ↑ leve   Corte para Cima     a carta sobe do quadril ao alto: lança curto
//   ↓ leve   Ficha no Tornozelo  agachada, o peteleco da ficha na canela (baixo)
//   ← leve   Cartada de Costas   corta e já desliza para trás
//   → chute  Coice de Salto      o salto agulha entra de lado, avançando
//   ↑ chute  Joelho de Valete    salta com o joelho: lança
//   ← chute  Giro de Saia        a saia gira de lado (sem disco) e o salto passa por fora
//   no ar ↓  Naipe Cadente · Martelo de Copas (o maço desce e quica) · Pisão de Agulha (pisão em diagonal que quica)
//   LC       Mão Cheia           dá cinco cartas no peito dele, estala os dedos e as cinco estouram em fila
'use strict';

Object.assign(FCX_DEF.poses, fcxPoses({
  // passo de crupiê: o passo cruzado de passarela e a carta que corre rente, como na mesa
  fcxDealStepW: { hip: [-8, -82], ln: 2, hd: -4, hF: [10, -10], hB: [-16, 36], fF: [20, 0], fB: [-22, 0], aux: 1, pa: -40 },
  fcxDealStep: { hip: [28, -74], ln: 16, hd: -8, hF: [60, 8], hB: [-30, 26], fF: [64, 0], fB: [-14, 0], aux: 1, pa: 10 },
  fcxDealStepEnd: { hip: [24, -78], ln: 10, hd: -6, hF: [46, 14], hB: [-24, 30], fF: [60, 0], fB: [-14, 0], aux: 0.7, pa: 40 },
  // corte para cima
  fcxUpCutW: { hip: [-4, -70], ln: 14, hd: -6, hF: [30, 36], hB: [-26, 20], fF: [30, 0], fB: [-26, 0], aux: 1, pa: 60 },
  fcxUpCut: { hip: [10, -88], ln: -6, hd: -14, hF: [46, -44], hB: [-28, 20], fF: [34, 0], fB: [-22, -6], aux: 1, pa: -70 },
  fcxUpCutTop: { hip: [6, -90], ln: -12, hd: -18, hF: [24, -56], hB: [-28, 14], fF: [32, 0], fB: [-20, -8], aux: 0.8, pa: -100 },
  // ficha no tornozelo: agachada, o braço solto rente ao chão
  fcxAnkleW: { hip: [-6, -56], ln: 24, hd: -8, hF: [-6, 30], hB: [24, 14], fF: [30, 0], fB: [-36, 0], aux: 0 },
  fcxAnkle: { hip: [14, -46], ln: 40, hd: -16, hF: [56, 46], hB: [-26, 10], fF: [56, 0], fB: [-40, 0], aux: 0.4, pa: 20 },
  // cartada de costas
  fcxBackCutW: { hip: [-6, -82], ln: 2, hd: -6, hF: [-6, -20], hB: [-12, 36], fF: [24, 0], fB: [-20, 0], aux: 1, pa: -150 },
  fcxBackCut: { hip: [12, -80], ln: 10, hd: -8, hF: [56, -20], hB: [-30, 22], fF: [38, 0], fB: [-24, 0], aux: 1, pa: -10 },
  fcxBackSlide: { hip: [-18, -80], ln: -6, hd: 2, hF: [30, -6], hB: [-30, 20], fF: [16, 0], fB: [-40, 0], aux: 0.6, pa: -60 },
  // coice de salto: o corpo deita para trás e o salto entra de lado
  fcxSideW: { hip: [-8, -86], ln: 12, hd: -4, hF: [24, -10], hB: [-22, 26], fF: [16, -40], fB: [-18, 0], aux: 0.5, pa: -60 },
  fcxSide: { hip: [6, -84], ln: -30, hd: 10, hF: [8, 6], hB: [-40, 0], fF: [94, -46], fB: [-22, 0], aux: 0.5, pa: -60 },
  fcxSideEnd: { hip: [12, -82], ln: -10, hd: 0, hF: [22, 4], hB: [-32, 10], fF: [58, -14], fB: [-22, 0], aux: 0.5, pa: -60 },
  // joelho de valete
  fcxKneeUpW: { hip: [-4, -60], ln: 20, hd: -8, hF: [30, 10], hB: [-30, 16], fF: [32, 0], fB: [-34, 0], aux: 0.4, pa: -60 },
  fcxKneeUp: { hip: [10, -98], ln: -6, hd: -18, hF: [36, -36], hB: [-30, -6], fF: [36, -60], fB: [-10, -4], aux: 0.4, pa: -80 },
  fcxKneeTop: { hip: [4, -98], ln: -14, hd: -22, hF: [24, -50], hB: [-30, -14], fF: [26, -62], fB: [-14, -24], aux: 0.3, pa: -90 },
  // giro de saia: de costas sob turn 1 (o pé de trás varre por fora)
  fcxSpinW: { hip: [-4, -84], ln: 10, hd: 2, hF: [30, -10], hB: [-30, 6], fF: [26, 0], fB: [-20, -24], aux: 0.5, pa: -60 },
  fcxSpin: { hip: [4, -82], ln: 30, hd: 12, hF: [24, 24], hB: [-4, 26], fF: [24, 0], fB: [-96, -58], aux: 0.5, pa: 40, glow: 0.4 },
  // no ar ↓
  fcxDropCutW: { hip: [0, -90], ln: -10, hd: -4, hF: [16, -46], hB: [-26, 0], fF: [20, -40], fB: [-10, -22], aux: 1, pa: -120 },
  fcxDropCut: { hip: [0, -86], ln: 30, hd: -14, hF: [44, 40], hB: [-30, 0], fF: [22, -36], fB: [-12, -16], aux: 1, pa: 80 },
  fcxCupsW: { hip: [0, -94], ln: -24, hd: 12, hF: [16, -60], hB: [6, -58], fF: [16, -40], fB: [-14, -30], aux: 0 },
  fcxCups: { hip: [0, -80], ln: 50, hd: -16, hF: [56, 30], hB: [50, 36], fF: [-40, -40], fB: [-54, -30], glow: 0.7, aux: 0 },
  fcxNeedleW: { hip: [0, -92], ln: 6, hd: -6, hF: [28, -26], hB: [-26, -8], fF: [20, -54], fB: [-12, -36], aux: 0.4, pa: -70 },
  fcxNeedle: { hip: [0, -90], ln: -14, hd: 4, hF: [22, -24], hB: [-30, -8], fF: [54, -2], fB: [-14, -40], aux: 0.4, pa: -70 },
  // mão cheia: dá as cartas uma por uma (o braço estala), depois estala os dedos
  fcxDealA: { hip: [12, -82], ln: 10, hd: -8, hF: [58, -18], hB: [-22, 30], fF: [36, 0], fB: [-20, 0], aux: 1, pa: -6 },
  fcxDealB: { hip: [14, -80], ln: 14, hd: -8, hF: [58, -2], hB: [-22, 30], fF: [38, 0], fB: [-20, 0], aux: 1, pa: 10 },
  fcxDealW: { hip: [4, -84], ln: 4, hd: -6, hF: [26, -20], hB: [-18, 32], fF: [32, 0], fB: [-20, 0], aux: 0.5, pa: -60 },
  fcxSnapUp: { hip: [0, -88], ln: -6, hd: -12, hF: [30, -46], hB: [-16, 36], fF: [30, 0], fB: [-20, 0], aux: 0, glow: 0.8 },
}));

Object.assign(MOVES.hex, {
  LF: {
    name: 'Passo de Crupiê', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'fcxDealStepW', 'o'], [6, { p: 'fcxDealStep', gh: 0.6 }, 'snap'], [9, { p: 'fcxDealStep', gh: 0.3 }], [15, { p: 'fcxDealStepEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 3, seg: FCX_CARD, pad: 18, dmg: 34, stun: 19, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'fcxCut', sfx: 'fcxFlick' }],
    ev: [[3, 'fcxHeelFx'], [6, 'fcxCardArc']],
  },
  LU: {
    name: 'Corte para Cima', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'fcxUpCutW', 'o'], [6, { p: 'fcxUpCut', gh: 0.6 }, 'snap'], [9, { p: 'fcxUpCutTop', gh: 0.5 }], [14, { p: 'fcxUpCutTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 4, seg: FCX_CARD, pad: 20, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'fcxCut', sfx: 'fcxFlick' }],
    ev: [[6, 'fcxFlipArc']],
  },
  LD: {
    name: 'Ficha no Tornozelo', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'fcxAnkleW', 'o'], [6, { p: 'fcxAnkle', gh: 0.6 }, 'snap'], [9, 'fcxAnkle'], [15, 'fcxAnkleW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [7, 0]],
    hits: [{ f: 6, n: 3, seg: FCX_CARD, pad: 20, dmg: 32, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'fcxChip', sfx: 'fcxChip' }],
    ev: [[6, 'fcxAnkleChip']],
  },
  LB: {
    name: 'Cartada de Costas', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'fcxBackCutW', 'o'], [5, { p: 'fcxBackCut', gh: 0.7 }, 'snap'], [9, { p: 'fcxBackCut', gh: 0.3 }], [14, { p: 'fcxBackSlide', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [5, 100], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: FCX_CARD, pad: 18, dmg: 32, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'fcxCut', sfx: 'fcxFlick' }],
    ev: [[5, 'fcxCardArc'], [9, 'fcxHeelFx']],
  },
  KF: {
    name: 'Coice de Salto', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'fcxSideW', 'o'], [7, { p: 'fcxSide', gh: 0.7 }, 'snap'], [13, { p: 'fcxSide', gh: 0.3 }], [21, { p: 'fcxSideEnd', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 120], [6, 600], [12, 200], [16, 0]],
    hits: [{ f: 7, n: 6, seg: FCX_LEG_HIP, pad: 20, dmg: 56, stun: 24, bstun: 14, kb: [540, 0], stop: 6, h: 'mid', fx: 'fcxHeel', sfx: 'fcxHeel', big: 1 }],
    ev: [[7, 'fcxHeelArc']],
  },
  KU: {
    name: 'Joelho de Valete', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'fcxKneeUpW', 'o'], [8, { p: 'fcxKneeUp', gh: 0.7 }, 'snap'], [12, { p: 'fcxKneeTop', gh: 0.4 }], [20, { p: 'fcxFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 250], [8, 60]],
    impulse: [[8, -760, 60]],
    hits: [{ f: 8, n: 5, seg: FCX_LEG_HIP, pad: 22, dmg: 54, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'fcxHeel', sfx: 'fcxHeel', big: 1 }],
    ev: [[4, 'fcxHeelFx'], [8, 'fcxFlipArc']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Giro de Saia', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'fcxSpinW', turn: 0.5 }, 'i2'], [9, { p: 'fcxSpin', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'fcxSpin', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 150], [9, 40], [11, 0]],
    hits: [{ f: 9, n: 5, seg: [FCX_HEEL, ['hip', 'kB', 'fB']], pad: 22, dmg: 58, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'fcxHeel', sfx: 'fcxWheel', big: 1 }],
    ev: [[5, 'fcxSkirtSweep'], [9, 'fcxHeelArc']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Naipe Cadente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'fcxFall'], [3, 'fcxDropCutW', 'o'], [5, { p: 'fcxDropCut', gh: 0.5 }, 'snap'], [9, 'fcxDropCut'], [20, 'fcxFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: FCX_CARD, pad: 20, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'fcxCut', sfx: 'fcxFlick' }],
    ev: [[5, 'fcxCardArc']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // o maço desce com as duas mãos e quica quem está embaixo
  JHD: {
    name: 'Martelo de Copas', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'fcxFall'], [5, { p: 'fcxCupsW', gh: 0.3 }, 'o'], [8, { p: 'fcxCups', gh: 1 }, 'snap'], [22, { p: 'fcxCups', gh: 0.5 }], [34, { p: 'fcxFall', gh: 0 }, 'sine']],
    impulse: [[8, 1500, 120]],
    hits: [{ f: 8, n: 14, box: [-40, -110, 160, 120], dmg: 62, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'fcxDeckHit', sfx: 'fcxDeck', big: 1 }],
    ev: [[5, 'fcxRiffleFx'], [8, 'fcxDiveFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'fcxHeartsFx', o: { r: 90 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão de Agulha', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'fcxFall'], [4, { p: 'fcxNeedleW' }, 'o'], [6, { p: 'fcxNeedle', gh: 0.7 }, 'snap'], [22, { p: 'fcxNeedle', gh: 0.4 }], [32, 'fcxFall', 'sine']],
    impulse: [[6, 1150, 820]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: FCX_LEG, pad: 20, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'fcxHeel', sfx: 'fcxHeel' }],
    ev: [[6, 'fcxHeelArc']],
  },
  // ---------- combo fluido neutro: Mão Cheia ----------
  // dá cinco cartas no peito dele, uma por acerto (as cartas viram no ar e ficam presas nele); estala os dedos e as
  // cinco estouram em fila
  LC: {
    name: 'Mão Cheia', s: 3, a: 26, r: 22, multi: true,
    anim: [
      [0, 'fcxBack'], [1, { p: 'fcxDealW', gh: 0.2 }, 'o'], [3, { p: 'fcxDealA', gh: 0.6 }, 'snap'], [5, 'fcxDealW', 'o'], [7, { p: 'fcxDealB', gh: 0.6 }, 'snap'],
      [9, 'fcxDealW', 'o'], [11, { p: 'fcxDealA', gh: 0.6 }, 'snap'], [13, 'fcxDealW', 'o'], [15, { p: 'fcxDealB', gh: 0.6 }, 'snap'],
      [19, { p: 'fcxSnapUp', gh: 0.2 }, 'o'], [22, { p: 'fcxSnapUp', hF: [36, -50], glow: 1 }, 'snap'], [24, { p: 'fcxSnap', gh: 0.8, glow: 1 }, 'snap'], [32, { p: 'fcxSnap', gh: 0.3 }], [48, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: FCX_CARD, pad: 22, dmg: 14, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'fcxDealt', sfx: 'fcxFlick' },
      { f: 7, n: 2, box: [20, -170, 140, 120], dmg: 14, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'fcxDealt', sfx: 'fcxFlick' },
      { f: 11, n: 2, box: [20, -170, 140, 120], dmg: 14, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'fcxDealt', sfx: 'fcxFlick' },
      { f: 15, n: 2, box: [20, -170, 140, 120], dmg: 14, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'fcxDealt', sfx: 'fcxFlick' },
      { f: 24, n: 4, box: [0, -190, 190, 190], dmg: 64, stun: 36, bstun: 16, kb: [900, -300], akb: [900, -320], stop: 10, h: 'mid', fx: 'fcxBurst', sfx: 'fcxXBlast', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'fcxDealFx'], [7, 'fcxDealFx'], [11, 'fcxDealFx'], [15, 'fcxDealFx'], [22, 'fcxSnapFx'], [24, 'fcxFiveBurst']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 86, 560);
      if (!fcxCanHold(F, O)) return;
      fcxPin(M, F, O, f, 4, 23, 'hitMid');
      if (f >= 4 && f <= 20) chaseTo(F, O, 92, 260);
    },
    cancel: ['X'], cw: [27, 44],
  },
});
