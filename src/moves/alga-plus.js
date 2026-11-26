// Sargaça, a Floresta que Anda — golpes por direção, Raiz no Calcanhar (↓ pesado), Abraço de Folhas (← pesado), aéreos de
// ↓ e o combo neutro.
//   → leve   Passo de Correnteza  desliza para a frente como levada pela corrente, a fita estala na cintura dele
//   ↑ leve   Folha que Sobe       a mão sobe em arco com a fita: pega o pulso e lança
//   ↓ leve   Toque no Tornozelo   a fita corre rente ao chão e pega o tornozelo
//   ← leve   Volta de Fita        a fita dá uma volta no pulso dele e ela recua um passo
//   ↓ pesado Raiz no Calcanhar    rasteira pesada de raiz: se acertar, DUAS voltas nas pernas
//   ← pesado Abraço de Folhas     o manto abre e fecha num contra-giro de perto, trazendo o rival para 90
//   → chute  Pé de Raiz           pisão em diagonal na canela, os dedos de raiz abertos
//   ↑ chute  Joelho Flutuante     as bolsas de ar a levantam no joelho: lança
//   ← chute  Coice de Folhagem    vira de costas e o calcanhar sai pelo meio do manto
//   no ar ↓  Fita que Desce · Queda de Folhagem (cai com o manto aberto) · Pisão de Raiz (quica)
//   LC       Trança de Três Fios  três fitas, uma em cada região (tornozelo, cintura, pulso), e o aperto das três juntas
'use strict';

Object.assign(CHAR_DEFS.alga.poses, algPoses({
  // passo de correnteza
  algDriftW: { hip: [-12, -78], ln: 10, hd: -6, hF: [6, 10], hB: [-24, 14], fF: [26, 0], fB: [-44, 0], pl: 30, pa: 170 },
  algDrift: { hip: [30, -64], ln: 40, hd: -20, hF: [58, -2], hB: [-42, 10], fF: [74, 0], fB: [-34, -10], pl: 84, pa: 6, glow: 0.4 },
  algDriftEnd: { hip: [24, -68], ln: 30, hd: -14, hF: [46, 10], hB: [-36, 14], fF: [70, 0], fB: [-36, 0], pl: 50, pa: 70 },
  // folha que sobe
  algRiseW: { hip: [-4, -58], ln: 26, hd: -8, hF: [12, 40], hB: [-30, 20], fF: [36, 0], fB: [-40, 0], pl: 30, pa: 120 },
  algRiseHit: { hip: [10, -82], ln: 6, hd: -18, hF: [54, -26], hB: [-30, 12], fF: [42, 0], fB: [-32, -6], pl: 60, pa: -60, glow: 0.5 },
  algRiseTop: { hip: [6, -90], ln: -12, hd: -24, hF: [28, -58], hB: [-32, 4], fF: [40, 0], fB: [-26, -14], pl: 70, pa: -96 },
  // toque no tornozelo
  algAnkleW: { hip: [-6, -60], ln: 26, hd: -8, hF: [10, 30], hB: [24, 10], fF: [36, 0], fB: [-42, 0], pl: 30, pa: 160 },
  algAnkle: { hip: [16, -50], ln: 42, hd: -16, hF: [50, 42], hB: [-30, 10], fF: [62, 0], fB: [-46, 0], pl: 80, pa: 8, glow: 0.3 },
  // volta de fita: dá a volta no pulso e recua
  algLoopW: { hip: [-6, -78], ln: 4, hd: -6, hF: [-12, -6], hB: [24, 4], fF: [32, 0], fB: [-38, 0], pl: 40, pa: 200 },
  algLoop: { hip: [12, -74], ln: 18, hd: -10, hF: [56, -16], hB: [-30, 12], fF: [48, 0], fB: [-34, -4], pl: 70, pa: -40, glow: 0.4 },
  algLoopBack: { hip: [-20, -78], ln: -8, hd: 2, hF: [36, -4], hB: [-36, -12], fF: [22, 0], fB: [-50, -8], pl: 60, pa: 30 },
  // raiz no calcanhar
  algRootW: { hip: [-8, -60], ln: 24, hd: -6, hF: [30, 18], hB: [-34, -14], fF: [30, 0], fB: [-44, 0], glow: 0.3 },
  algRoot: { hip: [10, -34], ln: 52, hd: -16, hF: [34, 52], hB: [-32, 10], fF: [112, -2], fB: [-34, 0], glow: 1 },
  algRootEnd: { hip: [6, -40], ln: 44, hd: -10, hF: [36, 48], hB: [-30, 16], fF: [84, 0], fB: [-36, 0] },
  // abraço de folhas (meia volta: x invertido sob turn 1)
  algHugW: { hip: [-6, -80], ln: 4, hd: -6, hF: [46, -34], hB: [-46, -30], fF: [34, 0], fB: [-40, 0], glow: 0.3 },
  algHug: { hip: [4, -80], ln: -18, hd: -6, hF: [-30, -26], hB: [-46, -6], fF: [38, 0], fB: [-42, 0], glow: 0.8 },
  algHugEnd: { hip: [8, -78], ln: 10, hd: -8, hF: [24, 14], hB: [14, 18], fF: [40, 0], fB: [-40, 0] },
  // pé de raiz
  algStampW: { hip: [-10, -82], ln: -4, hd: -4, hF: [26, -10], hB: [-30, 8], fF: [20, -42], fB: [-30, 0] },
  algStamp: { hip: [8, -78], ln: -22, hd: 2, hF: [18, 8], hB: [-40, -6], fF: [88, -30], fB: [-34, 0], glow: 0.4 },
  algStampEnd: { hip: [14, -74], ln: -6, hd: -6, hF: [24, 10], hB: [-34, 8], fF: [62, -10], fB: [-34, 0] },
  // joelho flutuante
  algFloatKneeW: { hip: [-4, -58], ln: 24, hd: -8, hF: [30, 20], hB: [-30, 16], fF: [34, 0], fB: [-40, 0] },
  algFloatKnee: { hip: [10, -94], ln: -4, hd: -20, hF: [40, -34], hB: [-34, -24], fF: [32, -58], fB: [-10, -4], glow: 0.7 },
  algFloatKneeTop: { hip: [4, -96], ln: -12, hd: -22, hF: [26, -50], hB: [-34, -36], fF: [24, -62], fB: [-14, -24] },
  // coice de folhagem (de costas sob turn 1: o pé de trás aponta para o rival)
  algBuckW: { hip: [-4, -82], ln: -4, hd: -4, hF: [24, -6], hB: [-30, 6], fF: [30, -40], fB: [-30, 0] },
  algBuck: { hip: [6, -84], ln: 28, hd: 12, hF: [18, 22], hB: [-6, 26], fF: [24, 0], fB: [-98, -64], glow: 0.5 },
  // no ar ↓
  algAirDownW: { hip: [0, -90], ln: -6, hd: -2, hF: [20, -40], hB: [-28, 0], fF: [22, -40], fB: [-12, -22], pl: 40, pa: -120 },
  algAirDown: { hip: [0, -88], ln: 30, hd: -14, hF: [46, 34], hB: [-30, 0], fF: [24, -36], fB: [-14, -16], pl: 90, pa: 70, glow: 0.4 },
  algCanopyW: { hip: [0, -92], ln: -20, hd: 16, hF: [40, -40], hB: [-40, -36], fF: [18, -44], fB: [-14, -30], glow: 0.5 },
  algCanopy: { hip: [0, -86], ln: 40, hd: -10, hF: [46, 30], hB: [-20, 36], fF: [10, -34], fB: [-20, -44], glow: 1 },
  algRootStompW: { hip: [0, -92], ln: 6, hd: -6, hF: [28, -24], hB: [-26, -6], fF: [20, -54], fB: [-12, -36] },
  algRootStomp: { hip: [0, -90], ln: -10, hd: 4, hF: [24, -20], hB: [-30, -6], fF: [56, -6], fB: [-14, -40], glow: 0.5 },
  // trança: a fita baixa (tornozelo), a do meio (cintura), a alta (pulso) e o aperto das três juntas
  algBraidLow: { hip: [8, -66], ln: 30, hd: -12, hF: [52, 34], hB: [-30, 14], fF: [50, 0], fB: [-38, 0], pl: 90, pa: 18, glow: 0.4 },
  algBraidMid: { hip: [6, -76], ln: 14, hd: -10, hF: [56, -2], hB: [-26, 14], fF: [46, 0], fB: [-38, 0], pl: 80, pa: 0, glow: 0.5 },
  algBraidHigh: { hip: [4, -80], ln: 4, hd: -16, hF: [54, -34], hB: [-24, 8], fF: [44, 0], fB: [-38, 0], pl: 76, pa: -22, glow: 0.6 },
  algSqueezeW: { hip: [-4, -78], ln: 8, hd: -6, hF: [52, -8], hB: [44, -2], fF: [36, 0], fB: [-40, 0], pl: 110, pa: 2, glow: 0.7 },
}));

Object.assign(MOVES.alga, {
  LF: {
    name: 'Passo de Correnteza', s: 6, a: 3, r: 14,
    anim: [[0, 'ready'], [3, 'algDriftW', 'o'], [6, { p: 'algDrift', gh: 0.6 }, 'snap'], [9, { p: 'algDrift', gh: 0.3 }], [15, { p: 'algDriftEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 3, seg: ALG_RIBARM, pad: 20, dmg: 34, stun: 19, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', alg: 'trunk', fx: 'algWhip', sfx: 'algWhip' }],
    ev: [[3, 'algRootPush'], [6, 'algSnapFx']],
  },
  LU: {
    name: 'Folha que Sobe', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'algRiseW', 'o'], [6, { p: 'algRiseHit', gh: 0.6 }, 'snap'], [9, { p: 'algRiseTop', gh: 0.5 }], [14, { p: 'algRiseTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 4, seg: ALG_RIBARM, pad: 22, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'algLeaf', sfx: 'algLeaf' }],
    ev: [[6, 'algLeafSwipe']],
  },
  LD: {
    name: 'Toque no Tornozelo', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'algAnkleW', 'o'], [6, { p: 'algAnkle', gh: 0.6 }, 'snap'], [9, 'algAnkle'], [15, 'algAnkleW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [7, 0]],
    hits: [{ f: 6, n: 3, seg: ALG_RIBARM, pad: 22, dmg: 32, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'algWhip', sfx: 'algWrap' }],
    ev: [[6, 'algLassoFx']],
  },
  LB: {
    name: 'Volta de Fita', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'algLoopW', 'o'], [5, { p: 'algLoop', gh: 0.6 }, 'snap'], [9, { p: 'algLoop', gh: 0.3 }], [14, { p: 'algLoopBack', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [5, 120], [6, -60], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: ALG_RIBARM, pad: 20, dmg: 32, stun: 18, bstun: 12, kb: [260, 0], stop: 4, h: 'high', fx: 'algWhip', sfx: 'algWrap' }],
    ev: [[5, 'algSnapFx']],
  },
  // raiz no calcanhar: a raiz do pé varre rente ao chão e prende os dois tornozelos
  HD: {
    name: 'Raiz no Calcanhar', s: 14, a: 6, r: 22,
    desc: 'Rasteira pesada com a raiz do pé aberta em dedos: derruba e, se acertar, põe DUAS voltas nas pernas.',
    anim: [[0, 'ready'], [6, { p: 'algRootW', gh: 0.2 }, 'o'], [11, { p: 'algRootW', hip: [-10, -56] }, 'sine'], [14, { p: 'algRoot', gh: 1 }, 'snap'], [20, 'algRoot'], [28, 'algRootEnd', 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [10, 60], [13, 320], [18, 60], [20, 0]],
    hits: [{ f: 14, n: 6, seg: [ALG_LEG, ALG_LEG_HIP], pad: 24, dmg: 66, stun: 26, bstun: 15, kb: [200, 0], kd: true, stop: 8, h: 'low', algN: 2, fx: 'algRoot', sfx: 'algHeavy', big: 1, chip: 4 }],
    ev: [[6, 'algRootTouch'], [14, 'algRootFx']],
  },
  // abraço de folhas: meia volta, o manto abre de lado e fecha trazendo o rival para perto
  HB: {
    name: 'Abraço de Folhas', s: 15, a: 5, r: 19,
    anim: [
      [0, 'ready'], [6, { p: 'algHugW', turn: 0, gh: 0.2 }, 'o'], [11, { p: 'algHug', turn: 0.7, gh: 0.5 }, 'i2'], [15, { p: 'algHug', turn: 1, gh: 1 }, 'snap'],
      [20, { p: 'algHug', turn: 1.2, gh: 0.4 }], [27, { p: 'algHugEnd', turn: 2 }, 'o'], [39, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 140], [16, 60], [20, 0]],
    hits: [{ f: 15, n: 5, box: [10, -200, 230, 170], dmg: 70, stun: 28, bstun: 16, kb: [0, 0], pullTo: 90, stop: 9, h: 'mid', fx: 'algLeaf', sfx: 'algLeaf', big: 1, chip: 3 }],
    ev: [[11, 'algMantleFx']],
  },
  KF: {
    name: 'Pé de Raiz', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'algStampW', 'o'], [7, { p: 'algStamp', gh: 0.6 }, 'snap'], [13, { p: 'algStamp', gh: 0.3 }], [21, { p: 'algStampEnd', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 120], [6, 560], [12, 200], [16, 0]],
    hits: [{ f: 7, n: 6, seg: ALG_LEG_HIP, pad: 22, dmg: 56, stun: 24, bstun: 14, kb: [520, 0], stop: 6, h: 'mid', alg: 'legs', fx: 'algRoot', sfx: 'algLeaf', big: 1 }],
    ev: [[3, 'algRootPush'], [7, 'algMudFx']],
  },
  KU: {
    name: 'Joelho Flutuante', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'algFloatKneeW', 'o'], [8, { p: 'algFloatKnee', gh: 0.7 }, 'snap'], [12, { p: 'algFloatKneeTop', gh: 0.4 }], [20, { p: 'algFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 250], [8, 60]],
    impulse: [[8, -720, 60]],
    hits: [{ f: 8, n: 5, seg: ALG_LEG_HIP, pad: 24, dmg: 54, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'algFloat', sfx: 'algFloat', big: 1 }],
    ev: [[4, 'algRootTouch'], [8, 'algBladderPop']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice de Folhagem', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'algBuckW', turn: 0.5 }, 'i2'], [9, { p: 'algBuck', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'algBuck', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 150], [9, 40], [11, 0]],
    hits: [{ f: 9, n: 5, seg: ALG_HEEL_HIP, pad: 22, dmg: 58, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', alg: 'trunk', fx: 'algLeaf', sfx: 'algLeaf', big: 1 }],
    ev: [[9, 'algMantleFx']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Fita que Desce', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'algFall'], [3, 'algAirDownW', 'o'], [5, { p: 'algAirDown', gh: 0.5 }, 'snap'], [9, 'algAirDown'], [20, 'algFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: ALG_RIBARM, pad: 22, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'algWhip', sfx: 'algWhip' }],
    ev: [[5, 'algSnapFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // queda de folhagem: abre o manto como um dossel e cai por cima, reto
  JHD: {
    name: 'Queda de Folhagem', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'algFall'], [5, { p: 'algCanopyW', gh: 0.3 }, 'o'], [8, { p: 'algCanopy', gh: 1 }, 'snap'], [22, { p: 'algCanopy', gh: 0.5 }], [34, { p: 'algFall', gh: 0 }, 'sine']],
    impulse: [[8, 1500, 80]],
    hits: [{ f: 8, n: 14, seg: [ALG_ARM, ALG_ELB, ALG_HEAD], pad: 28, dmg: 60, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', alg: 'trunk', fx: 'algLeaf', sfx: 'algHeavy', big: 1 }],
    ev: [[5, 'algMantleFx'], [8, 'algCanopyFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'algAnchorLand', o: { r: 80 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão de Raiz', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'algFall'], [4, { p: 'algRootStompW' }, 'o'], [6, { p: 'algRootStomp', gh: 0.7 }, 'snap'], [22, { p: 'algRootStomp', gh: 0.4 }], [32, 'algFall', 'sine']],
    impulse: [[6, 1100, 820]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: ALG_LEG, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', alg: 'legs', fx: 'algRoot', sfx: 'algLeaf' }],
    ev: [[6, 'algMudFx']],
  },
  // ---------- combo fluido neutro: Trança de Três Fios ----------
  // três fitas saem uma por vez — tornozelo, cintura, pulso — e as três apertam juntas
  LC: {
    name: 'Trança de Três Fios', s: 3, a: 27, r: 24, multi: true,
    anim: [
      [0, 'algLeaf'], [1, { p: 'algFlickW', gh: 0.2 }, 'o'], [3, { p: 'algBraidLow', gh: 0.8 }, 'snap'], [6, 'algBraidLow'],
      [8, { p: 'algFlickW', pl: 50, gh: 0.3 }, 'o'], [10, { p: 'algBraidMid', gh: 0.8 }, 'snap'], [13, 'algBraidMid'],
      [15, { p: 'algFlickW', pl: 50, gh: 0.3 }, 'o'], [17, { p: 'algBraidHigh', gh: 0.8 }, 'snap'], [20, 'algBraidHigh'],
      [23, { p: 'algSqueezeW', gh: 0.4 }, 'o'], [27, { p: 'algReap', gh: 1, glow: 1 }, 'snap'], [33, 'algReap'], [42, { p: 'algSway', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: ALG_RIBARM, pad: 22, dmg: 20, stun: 28, bstun: 9, kb: [20, 0], stop: 3, h: 'low', fx: 'algWhip', sfx: 'algWrap' },
      { f: 10, n: 3, seg: ALG_RIBARM, pad: 22, dmg: 20, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'algWhip', sfx: 'algWrap' },
      { f: 17, n: 3, seg: ALG_RIBARM, pad: 22, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'high', fx: 'algWhip', sfx: 'algWrap' },
      { f: 27, n: 4, box: [20, -220, 230, 220], dmg: 62, stun: 36, bstun: 16, kb: [760, -420], akb: [760, -440], wb: true, stop: 10, h: 'mid', alg: 'trunk', fx: 'algHeavy', sfx: 'algTangle', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[3, 'algBraidFx'], [10, 'algBraidFx'], [17, 'algBraidFx'], [23, 'algBraidPull'], [27, 'algBraidSqueeze']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 110, 560);
      if (!algCanHold(F, O)) return;
      // ela não avança: segura a distância da fita; o rival fica onde está, preso pelas três
      algPin(M, F, O, f, 4, 26, f < 10 ? 'hitLow' : f < 17 ? 'hitMid' : 'algBound');
      if (f >= 4 && f <= 22) { const d = Math.abs(O.x - F.x); F.vx = d < 104 ? -F.face * 160 : d > 130 ? F.face * 160 : 0; }
      // o aperto: as três fitas encurtam, o rival é puxado e erguido e, solto, sai girando para longe
      if (f >= 24 && f <= 26) algHoldAt(O, F.x + F.face * 96, -60, 0.5, 'algBound');
    },
    cancel: ['X'], cw: [31, 48],
  },
});
