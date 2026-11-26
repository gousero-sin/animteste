// Ipupiara, o Afogador da Costa — golpes por direção, Caldo (↓ pesado), Mão na Nuca (← pesado), aéreos de ↓ e o
// combo neutro.
//   → leve   Passo Molhado     o passo bamboleado inteiro e a palma no fim
//   ↑ leve   Mão que Sobe      a mão enorme sobe de baixo, de concha: lança
//   ↓ leve   Palma no Chão     abaixa e bate a palma na canela
//   ← leve   Cotovelo de Volta o cotovelo bate e ele já recua meio passo
//   ↓ pesado Caldo             a mão enorme vem de cima e afunda a cabeça do rival: alto, 70, quica e deixa a bolha
//   ← pesado Mão na Nuca       agarrão de perto pela nuca: gira o rival em volta de si e o solta do outro lado
//   → chute  Pé Chato          o pé de nadadeira bate de chapa, empurrando
//   ↑ chute  Joelhada Funda    o joelho sobe com a barriga junto: lança
//   ← chute  Coice Liso        vira de costas e dá o coice com os dois pés
//   no ar ↓  Dedo que Afunda · Barrigada (cai de barriga, a onda quica) · Pisão Molhado (pisão em diagonal que quica)
//   LC       Três Caldos       segura a cabeça do rival e a afunda três vezes numa água que só existe ali
'use strict';

Object.assign(CHAR_DEFS.ipu.poses, ipuPoses({
  // passo molhado: o peso passa inteiro para a frente e a palma vem no fim
  ipuStepW: { hip: [-8, -64], ln: 12, hd: -6, hF: [2, 30], hB: [-10, 50], fF: [26, 0], fB: [-44, 0] },
  ipuStep: { hip: [30, -62], ln: 30, hd: -14, hF: [60, 2], hB: [-30, 40], fF: [70, 0], fB: [-36, -6] },
  ipuStepEnd: { hip: [24, -62], ln: 26, hd: -10, hF: [46, 22], hB: [-26, 44], fF: [66, 0], fB: [-36, 0] },
  // mão que sobe: de concha, de baixo para cima
  ipuScoopW: { hip: [-4, -54], ln: 30, hd: -8, hF: [24, 56], hB: [-24, 48], fF: [34, 0], fB: [-38, 0] },
  ipuScoop: { hip: [8, -76], ln: 6, hd: -18, hF: [52, -26], hB: [-28, 30], fF: [40, 0], fB: [-32, -6] },
  ipuScoopTop: { hip: [6, -82], ln: -8, hd: -26, hF: [28, -58], hB: [-30, 20], fF: [38, 0], fB: [-28, -10] },
  // palma no chão
  ipuFloorW: { hip: [-6, -52], ln: 30, hd: -10, hF: [10, 20], hB: [-20, 46], fF: [34, 0], fB: [-42, 0] },
  ipuFloor: { hip: [14, -40], ln: 56, hd: -18, hF: [50, 56], hB: [-24, 40], fF: [60, 0], fB: [-46, 0] },
  // cotovelo de volta
  ipuElbowW: { hip: [-4, -66], ln: 6, hd: -4, hF: [24, 30], hB: [-16, -10], fF: [32, 0], fB: [-36, 0] },
  ipuElbow: { hip: [16, -64], ln: 30, hd: -14, hF: [10, 34], hB: [46, -16], fF: [52, 0], fB: [-34, -2] },
  ipuElbowBack: { hip: [-16, -66], ln: 4, hd: 2, hF: [30, 30], hB: [-24, 40], fF: [22, 0], fB: [-48, 0] },
  // caldo: a mão enorme sobe por cima e afunda de chapa
  ipuDunkW: { hip: [-10, -70], ln: -10, hd: 4, hF: [20, -60], hB: [-20, 30], fF: [30, 0], fB: [-38, 0] },
  ipuDunkUp: { hip: [6, -76], ln: 10, hd: -12, hF: [52, -36], hB: [-20, 34], fF: [44, 0], fB: [-34, 0] },
  ipuDunk: { hip: [16, -58], ln: 44, hd: -10, hF: [60, 14], hB: [-14, 44], fF: [56, 0], fB: [-36, 0], pl: 26, pa: 80, glow: 0.4 },
  // mão na nuca: a mão sobe por fora e prende a nuca
  ipuNapeW: { hip: [-4, -66], ln: 10, hd: -6, hF: [34, -40], hB: [-20, 40], fF: [32, 0], fB: [-36, 0] },
  ipuNape: { hip: [10, -66], ln: 22, hd: -12, hF: [56, -24], hB: [10, 30], fF: [46, 0], fB: [-34, 0] },
  ipuSwing: { hip: [-4, -74], ln: -12, hd: -20, hF: [30, -50], hB: [-30, 24], fF: [30, 0], fB: [-34, -6], glow: 0.4 },
  // pé chato: a nadadeira bate de chapa
  ipuFlatW: { hip: [-6, -68], ln: -2, hd: -2, hF: [36, 30], hB: [-26, 36], fF: [20, -40], fB: [-34, 0] },
  ipuFlat: { hip: [4, -70], ln: -20, hd: 2, hF: [26, 26], hB: [-34, 30], fF: [86, -30], fB: [-30, 0] },
  ipuFlatEnd: { hip: [10, -68], ln: -4, hd: -4, hF: [32, 34], hB: [-28, 38], fF: [64, -10], fB: [-30, 0] },
  // joelhada funda
  ipuDeepKneeW: { hip: [-4, -54], ln: 24, hd: -8, hF: [34, 40], hB: [-26, 40], fF: [34, 0], fB: [-38, 0] },
  ipuDeepKnee: { hip: [8, -92], ln: -6, hd: -20, hF: [40, -30], hB: [-30, -10], fF: [34, -58], fB: [-12, -6], glow: 0.4 },
  ipuDeepKneeTop: { hip: [4, -94], ln: -14, hd: -24, hF: [30, -46], hB: [-30, -20], fF: [26, -60], fB: [-16, -24] },
  // coice liso (de costas sob turn 1: os dois pés vão para o rival)
  ipuMuleW: { hip: [-4, -62], ln: 30, hd: -4, hF: [30, 40], hB: [-20, 44], fF: [30, 0], fB: [-30, -20] },
  ipuMule: { hip: [0, -72], ln: 58, hd: 16, hF: [30, 50], hB: [10, 56], fF: [-20, -10], fB: [-96, -58], glow: 0.3 },
  // no ar ↓
  ipuAirPokeW: { hip: [0, -86], ln: -6, hd: -2, hF: [26, -36], hB: [-28, 4], fF: [22, -36], fB: [-12, -20] },
  ipuAirPoke: { hip: [0, -84], ln: 30, hd: -14, hF: [44, 40], hB: [-30, 6], fF: [24, -32], fB: [-14, -14] },
  ipuFlopW: { hip: [0, -88], ln: -20, hd: 14, hF: [30, -52], hB: [-30, -48], fF: [18, -40], fB: [-14, -30] },
  ipuFlop: { hip: [0, -80], ln: 86, hd: -30, hF: [52, 26], hB: [-44, 26], fF: [-54, -30], fB: [-66, -20], glow: 0.5 },
  ipuStompW: { hip: [0, -88], ln: 6, hd: -6, hF: [34, -24], hB: [-26, -6], fF: [20, -52], fB: [-12, -34] },
  ipuStomp: { hip: [0, -86], ln: -10, hd: 4, hF: [30, -20], hB: [-30, -6], fF: [56, -4], fB: [-14, -38] },
  // três caldos: segura a cabeça com a mão da frente
  ipuHeadHold: { hip: [10, -66], ln: 24, hd: -12, hF: [56, -24], hB: [-16, 40], fF: [44, 0], fB: [-34, 0] },
}));

Object.assign(MOVES.ipu, {
  LF: {
    name: 'Passo Molhado', s: 7, a: 3, r: 14,
    anim: [[0, 'ready'], [3, 'ipuStepW', 'o'], [7, { p: 'ipuStep', gh: 0.4 }, 'snap'], [10, { p: 'ipuStep', gh: 0.2 }], [16, { p: 'ipuStepEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 520], [8, 200], [11, 0]],
    hits: [{ f: 7, n: 3, seg: IPU_HAND, pad: 22, dmg: 39, stun: 19, bstun: 11, kb: [220, 0], stop: 5, h: 'mid', fx: 'ipuSlap', sfx: 'ipuSlap' }],
    ev: [[3, 'ipuWaddle'], [7, 'ipuSlapFx']],
  },
  LU: {
    name: 'Mão que Sobe', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'ipuScoopW', 'o'], [6, { p: 'ipuScoop', gh: 0.5 }, 'snap'], [9, { p: 'ipuScoopTop', gh: 0.4 }], [14, { p: 'ipuScoopTop', gh: 0 }], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 4, seg: IPU_HAND, pad: 24, dmg: 39, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 5, h: 'mid', fx: 'ipuWater', sfx: 'ipuSlap' }],
    ev: [[6, 'ipuScoopFx']],
  },
  LD: {
    name: 'Palma no Chão', s: 6, a: 3, r: 14,
    anim: [[0, 'ready'], [3, 'ipuFloorW', 'o'], [6, { p: 'ipuFloor', gh: 0.5 }, 'snap'], [9, 'ipuFloor'], [15, 'ipuFloorW', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: IPU_HAND, pad: 24, dmg: 37, stun: 18, bstun: 11, kb: [170, 0], stop: 5, h: 'low', fx: 'ipuSlap', sfx: 'ipuSlap' }],
    ev: [[6, 'ipuHandFloor']],
  },
  LB: {
    name: 'Cotovelo de Volta', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'ipuElbowW', 'o'], [6, { p: 'ipuElbow', gh: 0.5 }, 'snap'], [10, { p: 'ipuElbow', gh: 0.2 }], [15, { p: 'ipuElbowBack', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [6, 100], [7, -60], [10, -360], [15, -100], [18, 0]],
    hits: [{ f: 6, n: 4, seg: IPU_BACKHAND, pad: 24, dmg: 37, stun: 18, bstun: 12, kb: [260, 0], stop: 5, h: 'high', fx: 'ipuHeavy', sfx: 'ipuHeavy' }],
    ev: [[6, 'ipuDripFx']],
  },
  // caldo: a mão enorme vem de cima e afunda a cabeça; quica e deixa a bolha
  HD: {
    name: 'Caldo', s: 15, a: 5, r: 22,
    desc: 'A mão enorme sobe por cima e desce de chapa na cabeça do rival, afundando-o: golpe alto que quica no chão e deixa a bolha.',
    anim: [[0, 'ready'], [6, { p: 'ipuDunkW', gh: 0.1 }, 'o'], [12, { p: 'ipuDunkUp', gh: 0.4 }, 'sine'], [15, { p: 'ipuDunk', gh: 1, sq: 0.94 }, 'snap'], [20, { p: 'ipuDunk', sq: 1 }], [29, 'ipuSlapEnd', 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [10, 120], [15, 40], [17, 0]],
    hits: [{ f: 15, n: 5, seg: [IPU_HAND, ['hF', 'sigil']], pad: 30, dmg: 70, stun: 28, bstun: 16, kb: [120, -380], akb: [100, 900], gb: true, stop: 10, h: 'high', fx: 'ipuWater', sfx: 'ipuDunk', big: 1, chip: 4, bub: IPU_BUB_HIT }],
    ev: [[6, 'ipuArmBack'], [15, 'ipuDunkFx']],
  },
  // mão na nuca: agarrão de perto que troca de lado
  HB: {
    name: 'Mão na Nuca', s: 10, a: 4, r: 24,
    anim: [[0, 'ready'], [5, { p: 'ipuNapeW', gh: 0.1 }, 'o'], [10, { p: 'ipuNape', gh: 0.6 }, 'snap'], [14, 'ipuNape'], [24, { p: 'ipuReady', gh: 0 }, 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [5, 120], [10, 0]],
    hits: [{ f: 10, n: 4, seg: IPU_HAND, pad: 30, grab: true, unblock: true, dmg: 9, stun: 40, kb: [0, 0], stop: 6, h: 'high', fx: 'ipuGrab', sfx: 'ipuGrab', cine: 'ipuNape' }],
    ev: [[5, 'ipuArmsOpen']],
  },
  KF: {
    name: 'Pé Chato', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [3, 'ipuFlatW', 'o'], [8, { p: 'ipuFlat', gh: 0.5 }, 'snap'], [13, { p: 'ipuFlat', gh: 0.2 }], [20, { p: 'ipuFlatEnd', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [6, 520], [12, 160], [15, 0]],
    hits: [{ f: 8, n: 5, seg: IPU_LEG, pad: 24, dmg: 62, stun: 24, bstun: 14, kb: [520, 0], stop: 6, h: 'mid', fx: 'ipuSlap', sfx: 'ipuSlap', big: 1 }],
    ev: [[3, 'ipuWaddle'], [8, 'ipuSplashFoot']],
  },
  KU: {
    name: 'Joelhada Funda', s: 9, a: 5, r: 22, landEnds: true, landLag: 9,
    anim: [[0, 'ready'], [4, 'ipuDeepKneeW', 'o'], [9, { p: 'ipuDeepKnee', gh: 0.5 }, 'snap'], [13, { p: 'ipuDeepKneeTop', gh: 0.3 }], [21, { p: 'ipuFall', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [9, 60]],
    impulse: [[9, -620, 60]],
    hits: [{ f: 9, n: 5, seg: [IPU_KNEE, IPU_CHEST], pad: 26, dmg: 62, stun: 30, kb: [70, -1100], akb: [70, -1040], stop: 6, h: 'mid', fx: 'ipuHeavy', sfx: 'ipuHeavy', big: 1 }],
    ev: [[4, 'ipuHandFloor'], [9, 'ipuLiftFx']],
    jc: true, cw: [9, 27],
  },
  KB: {
    name: 'Coice Liso', s: 10, a: 5, r: 20,
    anim: [[0, 'ready'], [5, { p: 'ipuMuleW', turn: 0.5 }, 'i2'], [10, { p: 'ipuMule', turn: 1, gh: 0.5 }, 'snap'], [15, { p: 'ipuMule', turn: 1.1, gh: 0.2 }], [22, { p: 'ready', turn: 2, gh: 0 }, 'o'], [35, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 160], [10, 40], [12, 0]],
    hits: [{ f: 10, n: 5, seg: IPU_HEEL, pad: 26, dmg: 67, stun: 24, bstun: 15, kb: [560, 0], stop: 7, h: 'mid', fx: 'ipuHeavy', sfx: 'ipuHeavy', big: 1 }],
    ev: [[10, 'ipuSplashFoot']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Dedo que Afunda', s: 5, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'ipuFall'], [3, 'ipuAirPokeW', 'o'], [5, { p: 'ipuAirPoke', gh: 0.4 }, 'snap'], [9, 'ipuAirPoke'], [21, 'ipuFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: IPU_HAND, pad: 24, dmg: 39, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'ipuSlap', sfx: 'ipuSlap' }],
    ev: [[5, 'ipuSlapFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // barrigada: cai de barriga; a onda do baque quica quem está embaixo
  JHD: {
    name: 'Barrigada', s: 9, a: 14, r: 12, air: true, landEnds: true, landLag: 14,
    anim: [[0, 'ipuFall'], [5, { p: 'ipuFlopW', gh: 0.2 }, 'o'], [9, { p: 'ipuFlop', gh: 0.9 }, 'snap'], [23, { p: 'ipuFlop', gh: 0.4 }], [35, { p: 'ipuFall', gh: 0 }, 'sine']],
    impulse: [[9, 1400, 160]],
    hits: [{ f: 9, n: 14, seg: [IPU_BODY, IPU_CHEST], pad: 32, dmg: 74, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1000], gb: true, stop: 8, h: 'high', fx: 'ipuBelly', sfx: 'ipuBelly', big: 1 }],
    ev: [[5, 'ipuArmBack'], [9, 'ipuDiveFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'ipuSeatFx', o: {}, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão Molhado', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'ipuFall'], [4, { p: 'ipuStompW' }, 'o'], [6, { p: 'ipuStomp', gh: 0.6 }, 'snap'], [22, { p: 'ipuStomp', gh: 0.3 }], [32, 'ipuFall', 'sine']],
    impulse: [[6, 1100, 700]],
    hitBounce: [220, 720],
    hits: [{ f: 6, n: 16, seg: IPU_LEG, pad: 24, dmg: 53, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'ipuHeavy', sfx: 'ipuHeavy' }],
    ev: [[6, 'ipuSplashFoot']],
  },
  // ---------- combo fluido neutro: Três Caldos ----------
  // segura a cabeça do rival e afunda três vezes numa água que só existe ali; no terceiro fica a bolha
  LC: {
    name: 'Três Caldos', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'ipuBack'], [1, { p: 'ipuNapeW', gh: 0.2 }, 'o'], [3, { p: 'ipuHeadHold', gh: 0.5 }, 'snap'], [7, { p: 'ipuDunkUp', gh: 0.2 }, 'o'],
      [11, { p: 'ipuDunk', gh: 0.8, sq: 0.95 }, 'snap'], [14, { p: 'ipuHeadHold', sq: 1 }, 'o'], [17, { p: 'ipuDunkUp', gh: 0.2 }, 'o'],
      [19, { p: 'ipuDunk', gh: 0.8, sq: 0.95 }, 'snap'], [22, { p: 'ipuHeadHold', sq: 1 }, 'o'], [27, { p: 'ipuDunkW', gh: 0.3, hip: [-6, -72] }, 'o'],
      [30, { p: 'ipuDunk', gh: 1, sq: 0.9, glow: 1 }, 'snap'], [36, { p: 'ipuDunk', sq: 1 }], [44, { p: 'ipuSlapEnd', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: IPU_HAND, pad: 24, dmg: 21, stun: 26, bstun: 9, kb: [30, 0], stop: 3, h: 'high', fx: 'ipuGrab', sfx: 'ipuGrab' },
      { f: 11, n: 2, box: [20, -190, 140, 190], dmg: 21, stun: 26, bstun: 9, kb: [0, 0], stop: 4, h: 'high', fx: 'ipuWater', sfx: 'ipuDunk' },
      { f: 19, n: 2, box: [20, -190, 140, 190], dmg: 23, stun: 26, bstun: 9, kb: [0, 0], stop: 4, h: 'high', fx: 'ipuWater', sfx: 'ipuDunk' },
      { f: 30, n: 4, box: [10, -190, 160, 190], dmg: 69, stun: 36, bstun: 16, kb: [300, -420], akb: [300, -420], stop: 10, h: 'high', fx: 'ipuWater', sfx: 'ipuDunk', big: 2, bub: IPU_BUB_HIT },
    ],
    noPush: [4, 29],
    ev: [[3, 'ipuGrabFx'], [11, 'ipuCauldron'], [19, 'ipuCauldron'], [30, 'ipuCauldronBig']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 86, 520);
      if (!ipuCanHold(F, O) || f > 29) return;
      const dunk = (f >= 11 && f <= 14) || (f >= 19 && f <= 22) || f >= 27;
      ipuPin(O, dunk ? 'ipuDunked' : 'hitHigh', F.x + F.face * 84);
      F.vx = 0;
    },
    cancel: ['X'], cw: [34, 50],
  },
});

// ---------- Mão na Nuca: o agarrão que troca de lado ----------
CHAR_DEFS.ipu.anims['cine.ipuNape'] = {
  k: [[0, 'ipuNape'], [8, { p: 'ipuSwing', turn: 0.3 }, 'o'], [20, { p: 'ipuSwing', turn: 0.8 }, 'sine'], [30, { p: 'ipuSwing', turn: 1 }, 'sine'],
    [36, { p: 'ipuDunk', turn: 1, glow: 1 }, 'snap'], [48, { p: 'ipuReady', turn: 1 }, 'o'], [64, { p: 'ready', turn: 1 }, 'sine']],
  blend: 2,
};
// gira o rival por cima, em volta de si, e o bate no chão do outro lado. É agarrão: deixa a bolha de 240 (a ficha põe
// a bolha em todo agarrão), no mesmo quadro do baque
CINE.ipuNape = {
  len: 64, aAnim: 'cine.ipuNape',
  vAnim: [[0, 'ipuHeld'], [30, 'cineFall']],
  setup(M, A, D) {
    const f = A.face, x = A.x;
    return {
      a: [[0, x, 0], [64, x, 0]],
      v: [[0, D.x, D.y], [8, x + f * 60, -70, 'o'], [20, x + f * 10, -190, 'sine'], [30, x - f * 70, -90, 'sine'], [36, x - f * 76, -20, 'i2']],
    };
  },
  events: [[8, 'ipuNapeSwing'], [36, 'ipuNapeSlam']],
  step(M, A, D, f) { if (f === 36) ipuBubble(M, A, D, IPU_BUB_GRAB, 'grab'); },
  final: { f: 36, hit: { dmg: 64, stun: 30, kb: [0, -420], akb: [0, -420], stop: 9, h: 'high', fx: 'ipuWater', sfx: 'ipuDunk', big: 1 } },
  cam: [[0, 'mid', 1.2], [20, 'mid', 1.15], [36, 'victim', 1.25], [50, 'mid', 1.0]],
};
