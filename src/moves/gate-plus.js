// Mestre dos Portais — golpes por direção, Gancho no Tornozelo (↓ pesado), Batente (← pesado), aéreos de ↓ e o combo
// neutro. Tudo com a Chave-Mestra e a postura de porteiro: o tronco firme, a chave e as caudas do fraque é que se mexem.
//   → leve   Passo de Soleira      um passo largo pela soleira e o anel de ponta
//   ↑ leve   Pala Erguida          a chave sobe rente ao rosto como quem ergue a pala: lança curto
//   ↓ leve   Chave no Trinco       a ponta baixa na canela, como quem acha o trinco
//   ← leve   Meia-Volta da Chave   o anel bate de revés e ele recua meio passo
//   ↓ pesado Gancho no Tornozelo   rasteira com o palhetão: o rival sobe de cabeça para baixo (e cai no alçapão)
//   ← pesado Batente               giro de costas com o anel; o contra-giro traz o rival para 90
//   → chute  Pontapé de Libré      chute frontal que manda para a parede
//   ↑ chute  Joelho de Escada      sobe de joelho como quem sobe um degrau: lança
//   ← chute  Coice de Batente      de costas, o calcanhar como quem fecha a porta com o pé
//   no ar ↓  Chave Pendurada · Martelo da Fechadura (quica no chão) · Pisão de Soleira (quica de volta)
//   LC       Molho de Chaves       anel, haste, palhetão; a quarta enfia a chave no peito como numa fechadura e gira
'use strict';

Object.assign(PRT_DEF.poses, prtPoses({
  // passo de soleira: o passo largo e o anel de ponta
  prtStepW: { hip: [-8, -84], ln: 0, hd: -2, hF: [6, 6], hB: [-14, 44], fF: [24, -14], fB: [-26, 0], sa: 176, sg: 50 },
  prtStep: { hip: [30, -70], ln: 18, hd: -8, hF: [56, -6], hB: [-26, 30], fF: [80, 0], fB: [-36, -4], sa: 178, sg: 30, aux: 0.5 },
  // pala erguida: a chave sobe rente ao rosto
  prtVisorW: { hip: [-4, -70], ln: 16, hd: 2, hF: [22, 22], hB: [-18, 36], fF: [32, 0], fB: [-34, 0], sa: 120, sg: 40 },
  prtVisor: { hip: [10, -88], ln: -8, hd: -16, hF: [46, -22], hB: [-26, 26], fF: [36, 0], fB: [-28, -8], sa: -38, sg: 30, aux: 0.4 },
  // chave no trinco: agacha e a ponta vai na canela
  prtLatchW: { hip: [-6, -64], ln: 18, hd: -4, hF: [10, 14], hB: [-16, 40], fF: [32, 0], fB: [-38, 0], sa: 10, sg: 60 },
  prtLatch: { hip: [18, -52], ln: 30, hd: -12, hF: [56, 30], hB: [-26, 34], fF: [60, 0], fB: [-44, 0], sa: 22, sg: 28 },
  // meia-volta: o anel de revés e o recuo
  prtHalfW: { hip: [-4, -84], ln: 2, hd: -2, hF: [-16, -10], hB: [18, 30], fF: [30, 0], fB: [-30, 0], sa: -170, sg: 40 },
  prtHalf: { hip: [14, -82], ln: 12, hd: -6, hF: [56, -14], hB: [-24, 28], fF: [48, 0], fB: [-32, -2], sa: 168, sg: 30, aux: 0.5 },
  prtHalfBack: { hip: [-18, -84], ln: -8, hd: 4, hF: [30, 4], hB: [-30, 20], fF: [22, 0], fB: [-50, -8], sa: -118, sg: 26 },
  // gancho no tornozelo: deita a chave e engancha com o palhetão, puxando para cima
  prtHookW: { hip: [-10, -58], ln: 30, hd: -6, hF: [20, 30], hB: [-10, 40], fF: [34, 0], fB: [-44, 0], sa: 20, sg: 54 },
  prtHook: { hip: [14, -46], ln: 36, hd: -14, hF: [52, 38], hB: [-24, 40], fF: [62, 0], fB: [-46, 0], sa: 6, sg: 30, glow: 0.6 },
  prtHookUp: { hip: [10, -76], ln: -6, hd: -16, hF: [44, -24], hB: [-26, 26], fF: [52, 0], fB: [-40, -6], sa: -56, sg: 30, glow: 0.4, aux: 0.6 },
  // batente: giro de costas com o anel (meia volta: x invertido sob turn 1)
  prtJambW: { hip: [-6, -84], ln: 6, hd: -2, hF: [26, -10], hB: [-18, 14], fF: [32, 0], fB: [-36, 0], sa: 10, sg: 60 },
  prtJamb: { hip: [4, -82], ln: -14, hd: -4, hF: [-44, -16], hB: [-40, 6], fF: [36, 0], fB: [-40, 0], sa: 182, sg: 24, glow: 0.7, aux: 1 },
  prtJambEnd: { hip: [6, -82], ln: 8, hd: -6, hF: [34, -4], hB: [-24, 14], fF: [38, 0], fB: [-38, 0], sa: -118, sg: 26 },
  // pontapé de libré: chute frontal alto, o fraque abre atrás
  prtLiveryW: { hip: [-8, -86], ln: 8, hd: -2, hF: [18, 14], hB: [-14, 40], fF: [22, -40], fB: [-26, 0], aux: 0.3 },
  prtLivery: { hip: [-6, -86], ln: -26, hd: 8, hF: [10, 20], hB: [-30, 26], fF: [96, -70], fB: [-26, 0], aux: 1 },
  // joelho de escada
  prtStairW: { hip: [-4, -62], ln: 20, hd: -6, hF: [26, 20], hB: [-24, 30], fF: [32, 0], fB: [-36, 0] },
  prtStair: { hip: [10, -98], ln: -4, hd: -18, hF: [34, -26], hB: [-26, 8], fF: [34, -60], fB: [-8, -4], aux: 0.8 },
  prtStairTop: { hip: [4, -98], ln: -12, hd: -20, hF: [22, -40], hB: [-26, -6], fF: [24, -60], fB: [-14, -24], aux: 0.5 },
  // coice de batente (de costas sob turn 1: o pé de trás aponta para o rival)
  prtMuleW: { hip: [-4, -84], ln: 18, hd: 4, hF: [22, 14], hB: [-26, 20], fF: [28, 0], fB: [-20, -30] },
  prtMule: { hip: [6, -84], ln: 40, hd: 12, hF: [22, 32], hB: [-2, 34], fF: [26, 0], fB: [-100, -62], aux: 1 },
  // no ar ↓
  prtHangW: { hip: [0, -92], ln: -6, hd: -2, hF: [14, -36], hB: [-28, 4], fF: [22, -40], fB: [-12, -22], sa: -90, sg: 30 },
  prtHang: { hip: [0, -90], ln: 22, hd: -10, hF: [44, 22], hB: [-28, 6], fF: [24, -36], fB: [-14, -14], sa: 58, sg: 30 },
  prtLockHammerW: { hip: [0, -94], ln: -26, hd: 14, hF: [10, -54], hB: [4, -50], fF: [16, -40], fB: [-16, -30], sa: -100, sg: 24, sb: 8, sbw: 1 },
  prtLockHammer: { hip: [0, -84], ln: 48, hd: -10, hF: [46, 28], hB: [38, 32], fF: [-30, -44], fB: [-44, -32], sa: 70, sg: 24, sb: 8, sbw: 1, glow: 0.8, aux: 1 },
  prtSillW: { hip: [0, -92], ln: 6, hd: -6, hF: [26, -20], hB: [-26, -6], fF: [20, -54], fB: [-12, -36], aux: 0.3 },
  prtSill: { hip: [0, -90], ln: -10, hd: 4, hF: [24, -18], hB: [-30, -4], fF: [58, -4], fB: [-14, -40], aux: 0.8 },
  // molho de chaves: anel, haste (a chave de lado), palhetão; a chave no peito e o giro
  prtShaftW: { hip: [-2, -84], ln: 4, hd: -2, hF: [26, -36], hB: [-14, 36], fF: [36, 0], fB: [-30, 0], sa: -80, sg: 52 },
  prtShaft: { hip: [16, -80], ln: 14, hd: -6, hF: [52, -4], hB: [-24, 30], fF: [50, 0], fB: [-32, -2], sa: 96, sg: 56, aux: 0.6 },
  prtKeyIn: { hip: [18, -80], ln: 10, hd: -6, hF: [56, -16], hB: [44, -12], fF: [48, 0], fB: [-32, 0], sa: 0, sg: 14, sb: 4, sbw: 1, glow: 0.6 },
  prtKeyTurn: { hip: [16, -80], ln: 8, hd: -2, hF: [54, -24], hB: [48, -4], fF: [48, 0], fB: [-32, 0], sa: 0, sg: 14, sb: 4, sbw: 1, glow: 1, aux: 1 },
  prtKeyPull: { hip: [-4, -82], ln: -8, hd: 2, hF: [30, -6], hB: [20, 4], fF: [40, 0], fB: [-40, 0], sa: 4, sg: 40, sb: 10, sbw: 1, aux: 0.4 },
}));

Object.assign(MOVES.gate, {
  LF: {
    name: 'Passo de Soleira', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'prtStepW', 'o'], [6, { p: 'prtStep', gh: 0.6 }, 'snap'], [9, { p: 'prtStep', gh: 0.3 }], [15, { p: 'prtRingEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 3, seg: PRT_RING, pad: 21, dmg: 34, stun: 19, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'prtTap', sfx: 'prtTap' }],
    ev: [[3, 'prtStepFx'], [6, 'prtRingFx']],
  },
  LU: {
    name: 'Pala Erguida', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'prtVisorW', 'o'], [6, { p: 'prtVisor', gh: 0.6 }, 'snap'], [10, { p: 'prtVisor', gh: 0.3 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 4, seg: PRT_TEETH, pad: 22, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'prtTap', sfx: 'prtTap' }],
    ev: [[6, 'prtTeethFx']],
  },
  LD: {
    name: 'Chave no Trinco', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'prtLatchW', 'o'], [6, { p: 'prtLatch', gh: 0.6 }, 'snap'], [9, 'prtLatch'], [15, 'prtLatchW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [7, 0]],
    hits: [{ f: 6, n: 3, seg: PRT_TEETH, pad: 20, dmg: 32, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'prtTap', sfx: 'prtPick' }],
    ev: [[6, 'prtLatchFx']],
  },
  LB: {
    name: 'Meia-Volta da Chave', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'prtHalfW', 'o'], [5, { p: 'prtHalf', gh: 0.7 }, 'snap'], [9, { p: 'prtHalf', gh: 0.3 }], [14, { p: 'prtHalfBack', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [5, 120], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: PRT_RING, pad: 20, dmg: 32, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'prtTap', sfx: 'prtTap' }],
    ev: [[5, 'prtRingFx'], [9, 'prtJingleFx']],
  },
  HD: {
    name: 'Gancho no Tornozelo', s: 12, a: 5, r: 22,
    desc: 'Rasteira com o palhetão que engancha o tornozelo: o rival sobe de cabeça para baixo e, se houver alçapão embaixo, cai nele.',
    anim: [[0, 'ready'], [5, { p: 'prtHookW', gh: 0.2 }, 'o'], [10, { p: 'prtHookW', hip: [-12, -56] }], [12, { p: 'prtHook', gh: 1 }, 'snap'], [15, 'prtHook'], [19, { p: 'prtHookUp', gh: 0.6 }, 'o'], [28, { p: 'prtHookUp', gh: 0 }], [39, 'ready', 'sine']],
    vel: [[0, 0], [6, 180], [11, 300], [13, 60], [15, 0]],
    hits: [{ f: 12, n: 5, seg: PRT_TEETH, pad: 24, dmg: 54, stun: 32, bstun: 15, kb: [40, -760], akb: [40, -780], stop: 8, h: 'low', fx: 'prtHookHit', sfx: 'prtCreak', big: 1, chip: 3 }],
    ev: [[5, 'prtJingleFx'], [12, 'prtHookFx']],
    jc: true, cancel: ['S', 'X'], cw: [12, 28],
  },
  HB: {
    name: 'Batente', s: 15, a: 5, r: 18,
    anim: [
      [0, 'ready'], [6, { p: 'prtJambW', turn: 0, gh: 0.2 }, 'o'], [11, { p: 'prtJamb', turn: 0.7, gh: 0.5 }, 'i2'], [15, { p: 'prtJamb', turn: 1, gh: 1 }, 'snap'],
      [20, { p: 'prtJamb', turn: 1.2, gh: 0.4 }], [27, { p: 'prtJambEnd', turn: 2 }, 'o'], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 140], [16, 60], [20, 0]],
    hits: [{ f: 15, n: 5, box: [10, -200, 230, 170], dmg: 62, stun: 28, bstun: 16, kb: [0, 0], pullTo: 90, stop: 9, h: 'mid', fx: 'prtSlamHit', sfx: 'prtSlam', big: 1, chip: 3 }],
    ev: [[11, 'prtSwingFx']],
  },
  KF: {
    name: 'Pontapé de Libré', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'prtLiveryW', 'o'], [7, { p: 'prtLivery', gh: 0.7 }, 'snap'], [13, { p: 'prtLivery', gh: 0.3 }], [21, { p: 'prtLiveryW', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 120], [6, 560], [12, 200], [16, 0]],
    hits: [{ f: 7, n: 6, seg: PRT_LEG_HIP, pad: 22, dmg: 56, stun: 24, bstun: 14, kb: [560, 0], wb: true, stop: 6, h: 'mid', fx: 'prtSoleHit', sfx: 'prtSole', big: 1 }],
    ev: [[3, 'prtStepFx'], [7, 'prtSoleFx']],
  },
  KU: {
    name: 'Joelho de Escada', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'prtStairW', 'o'], [8, { p: 'prtStair', gh: 0.7 }, 'snap'], [12, { p: 'prtStairTop', gh: 0.4 }], [20, { p: 'prtFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -760, 60]],
    hits: [{ f: 8, n: 5, seg: PRT_LEG_HIP, pad: 24, dmg: 54, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'prtSoleHit', sfx: 'prtSole', big: 1 }],
    ev: [[8, 'prtSoleFx']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice de Batente', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'prtMuleW', turn: 0.5 }, 'i2'], [9, { p: 'prtMule', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'prtMule', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 160], [9, 40], [11, 0]],
    hits: [{ f: 9, n: 5, seg: PRT_HEEL_HIP, pad: 22, dmg: 58, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'prtSlamHit', sfx: 'prtSlam', big: 1 }],
    ev: [[9, 'prtSoleFx']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Chave Pendurada', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'prtFall'], [3, 'prtHangW', 'o'], [5, { p: 'prtHang', gh: 0.5 }, 'snap'], [9, 'prtHang'], [20, 'prtFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: PRT_TEETH, pad: 22, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'prtTap', sfx: 'prtTap' }],
    ev: [[5, 'prtTeethFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // martelo da fechadura: as duas mãos, a chave inteira cai de cima — quica quem está embaixo
  JHD: {
    name: 'Martelo da Fechadura', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'prtFall'], [5, { p: 'prtLockHammerW', gh: 0.3 }, 'o'], [8, { p: 'prtLockHammer', gh: 1 }, 'snap'], [22, { p: 'prtLockHammer', gh: 0.5 }], [34, { p: 'prtFall', gh: 0 }, 'sine']],
    impulse: [[8, 1500, 120]],
    hits: [{ f: 8, n: 14, seg: [PRT_TEETH, PRT_SHAFT], pad: 30, dmg: 62, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'prtSlamHit', sfx: 'prtSlam', big: 1 }],
    ev: [[5, 'prtJingleFx'], [8, 'prtStompFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'prtStompLand', o: {}, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão de Soleira', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'prtFall'], [4, { p: 'prtSillW' }, 'o'], [6, { p: 'prtSill', gh: 0.7 }, 'snap'], [22, { p: 'prtSill', gh: 0.4 }], [32, 'prtFall', 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: PRT_LEG, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'prtSoleHit', sfx: 'prtSole' }],
    ev: [[6, 'prtSoleFx']],
  },
  // ---------- combo fluido neutro: Molho de Chaves ----------
  // anel, haste e palhetão com o molho chicoteando; a quarta enfia a chave no peito dele como numa fechadura e gira: ele
  // roda no lugar e cai
  LC: {
    name: 'Molho de Chaves', s: 3, a: 23, r: 24, multi: true,
    anim: [
      [0, 'prtTeeth'], [1, { p: 'prtRingW', gh: 0.2 }, 'o'], [3, { p: 'prtRing', gh: 0.7 }, 'snap'], [6, 'prtRing'],
      [7, { p: 'prtShaftW', gh: 0.3 }, 'o'], [8, { p: 'prtShaft', gh: 0.8 }, 'snap'], [11, 'prtShaft'],
      [12, { p: 'prtTeethW', gh: 0.3 }, 'o'], [13, { p: 'prtTeeth', gh: 0.8 }, 'snap'], [15, 'prtTeeth'],
      [16, { p: 'prtKeyIn', gh: 0.5 }, 'o'], [17, { p: 'prtKeyIn', gh: 1 }, 'snap'], [20, { p: 'prtKeyTurn', gh: 1 }, 'sine'], [23, { p: 'prtKeyIn', gh: 0.6, aux: 0 }, 'snap'],
      [26, { p: 'prtKeyPull', gh: 1, glow: 1 }, 'snap'], [34, { p: 'prtKeyPull', gh: 0.3 }], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: PRT_RING, pad: 24, dmg: 22, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'prtTap', sfx: 'prtTap' },
      { f: 8, n: 3, seg: PRT_SHAFT, pad: 24, dmg: 20, stun: 26, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'prtTap', sfx: 'prtTap' },
      { f: 13, n: 3, seg: PRT_TEETH, pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'prtTap', sfx: 'prtTap' },
      { f: 17, n: 3, box: [20, -170, 160, 150], dmg: 16, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'prtKeyHit', sfx: 'prtUnlock' },
      { f: 26, n: 4, box: [0, -190, 190, 190], dmg: 44, stun: 36, bstun: 16, kb: [220, -520], akb: [220, -540], kd: true, stop: 10, h: 'mid', fx: 'prtUnlockHit', sfx: 'prtXTurn', big: 2, prtBat: true },
    ],
    ev: [[3, 'prtRingFx'], [8, 'prtJingleFx'], [13, 'prtTeethFx'], [17, 'prtKeyInFx'], [20, 'prtTurnFx'], [26, 'prtUnlockFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 560);
      if (!prtCanHold(F, O)) return;
      prtPin(M, F, O, f, 4, 16, 'hitMid');
      if (f >= 4 && f <= 15) chaseTo(F, O, 76, 260);
      // a chave entra no peito e gira: o rival roda no lugar, preso na chave
      if (f >= 17 && f <= 25) { prtHoldAt(O, F.x + F.face * 78, -4, 0.6, 'prtSpun'); F.vx = 0; }
      if (f === 26) prtRelease(O);
    },
    cancel: ['X'], cw: [29, 46],
  },
});
