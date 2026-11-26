// Faísca — golpes por direção, a saída da Meia-Lua e o combo fluido neutro. Tudo com roda no chão: a palmada de passagem, o tapa
// no queixo, o soco agachado, o cotovelo de ré, a frenada de joelho que risca o chão, o chicote de lenço, a voadora rolante. O
// combo fluido neutro é o 360 no Patim: ela gira no próprio eixo, cada volta um cotovelo, e o último sai de calcanhar.
'use strict';

Object.assign(CHAR_DEFS.spark.poses, fscPoses({
  // palma de passagem: entra deitada na velocidade, a mão na frente
  fscPassW: { hip: [-12, -60], ln: 8, hd: -4, hF: [8, 10], hB: [-16, 22], fF: [30, 0], fB: [-50, -4] },
  fscPass: { hip: [24, -58], ln: 36, hd: -22, hF: [62, -18], hB: [-40, 14], fF: [62, 0], fB: [-46, -4] },
  // tapa no queixo: de baixo para cima
  fscChinW: { hip: [-4, -50], ln: 28, hd: -4, hF: [24, 30], hB: [16, 12], fF: [40, 0], fB: [-40, 0] },
  fscChin: { hip: [8, -70], ln: 4, hd: -16, hF: [52, -30], hB: [-20, 10], fF: [44, 0], fB: [-38, 0] },
  fscChinTop: { hip: [8, -76], ln: -6, hd: -18, hF: [34, -54], hB: [-24, 10], fF: [42, 0], fB: [-36, 0] },
  // soco agachado: vai no chão de joelho dobrado
  fscLowW: { hip: [-8, -46], ln: 28, hd: -6, hF: [8, 28], hB: [8, 22], fF: [40, 0], fB: [-46, 0] },
  fscLow: { hip: [14, -38], ln: 40, hd: -18, hF: [62, 24], hB: [-20, 30], fF: [58, 0], fB: [-52, 0] },
  // cotovelo de ré: anda para trás e o cotovelo vem para a frente
  fscRevW: { hip: [-2, -64], ln: 10, hd: 2, hF: [18, -14], hB: [-10, 22], fF: [34, 0], fB: [-44, 0] },
  fscRev: { hip: [-4, -62], ln: 22, hd: -12, hF: [62, -20], hB: [-26, 18], fF: [40, 0], fB: [-48, 0] },
  fscRevHop: { hip: [-22, -70], ln: -14, hd: 6, hF: [32, 8], hB: [-30, 8], fF: [24, -8], fB: [-46, -6] },
  // frenada de joelho: desce deslizando de joelho, e a joelheira risca o chão
  fscKneeW: { hip: [-6, -66], ln: 2, hd: -6, hF: [30, 8], hB: [-30, 2], fF: [36, 0], fB: [-36, 0] },
  fscKneeSlide: { hip: [18, -28], ln: 38, hd: -22, hF: [40, 26], hB: [-46, -12], fF: [64, 0], fB: [-34, -24] },
  fscKneeUp: { hip: [12, -46], ln: 24, hd: -10, hF: [40, 22], hB: [-40, 8], fF: [56, 0], fB: [-40, 0] },
  // chicote de lenço: gira e o lenço estala na frente (a ponta é a mão da frente esticada)
  fscWhipW: { hip: [-10, -64], ln: -4, hd: 4, hF: [-14, 8], hB: [18, 14], fF: [34, 0], fB: [-44, 0] },
  fscWhipBack: { hip: [0, -64], ln: 6, hd: -2, hF: [-54, -10], hB: [10, 22], fF: [36, 0], fB: [-44, 0] },
  fscWhip: { hip: [16, -60], ln: 24, hd: -8, hF: [64, -26], hB: [-22, 22], fF: [52, 0], fB: [-44, 0] },
  // chutes
  fscFlyW: { hip: [-4, -62], ln: 18, hd: -10, hF: [8, 22], hB: [-30, 8], fF: [28, 0], fB: [-52, -6] },
  fscFly: { hip: [18, -80], ln: -26, hd: 10, hF: [-4, 12], hB: [-30, 2], fF: [104, -66], fB: [-20, -18] },
  fscFlyEnd: { hip: [12, -66], ln: 6, hd: 0, hF: [22, 20], hB: [-30, 12], fF: [54, -10], fB: [-40, 0] },
  fscUpKW: { hip: [-2, -56], ln: 20, hd: -4, hF: [24, 22], hB: [-20, 26], fF: [38, 0], fB: [-36, 0] },
  fscUpK: { hip: [6, -86], ln: -28, hd: -10, hF: [12, 18], hB: [-30, 8], fF: [86, -86], fB: [-10, -10] },
  fscUpKTop: { hip: [6, -88], ln: -28, hd: -12, hF: [10, 14], hB: [-30, 2], fF: [36, -152], fB: [-12, -12] },
  fscMuleW: { hip: [-2, -70], ln: 10, hd: 2, hF: [28, 12], hB: [-16, 24], fF: [26, -40], fB: [-16, 0] },
  fscMule: { hip: [8, -78], ln: 30, hd: 12, hF: [18, 24], hB: [-10, 28], fF: [22, 0], fB: [-102, -76] },
  // saída da meia-lua: voadora com o corpo inteiro na reta
  fscExitW: { hip: [0, -72], ln: 28, hd: -14, hF: [10, 22], hB: [-30, 10], fF: [34, -28], fB: [-30, -10] },
  fscExit: { hip: [12, -78], ln: -24, hd: 10, hF: [-8, 8], hB: [-30, -4], fF: [106, -58], fB: [62, -24] },
  // ---- 360 no patim ----
  fscPir: { hip: [0, -74], ln: 8, hd: -8, hF: [42, -24], hB: [-42, -22], fF: [8, 0], fB: [-14, -14] },
  fscPirHit: { hip: [16, -72], ln: 22, hd: -12, hF: [60, -30], hB: [-46, -12], fF: [30, 0], fB: [-20, -14] },
  fscPirHeel: { hip: [10, -80], ln: -22, hd: 8, hF: [8, 12], hB: [-30, 10], fF: [94, -72], fB: [-8, 0] },
}));

Object.assign(MOVES.spark, {
  LF: {
    name: 'Palma de Passagem', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'fscPassW', 'o'], [6, { p: 'fscPass', gh: 0.8 }, 'snap'], [9, { p: 'fscPass', gh: 0.4 }], [15, { p: 'fscPass', hip: [14, -60], hF: [50, 4], gh: 0 }, 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 620], [8, 240], [11, 0]],
    hits: [{ f: 6, n: 3, seg: FSC_ARM, pad: 17, dmg: 30, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'fscHit', sfx: 'fscHit' }],
    ev: [[3, 'fscPush']],
  },
  LU: {
    name: 'Tapa no Queixo', s: 6, a: 4, r: 13,
    anim: [[0, 'ready'], [3, 'fscChinW', 'o'], [6, { p: 'fscChin', gh: 0.8 }, 'snap'], [9, { p: 'fscChinTop', gh: 0.6 }], [14, { p: 'fscChinTop', gh: 0 }], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 4, seg: FSC_ARM, pad: 19, dmg: 30, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'fscHit', sfx: 'fscHit' }],
  },
  LD: {
    name: 'Soco Agachado', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'fscLowW', 'o'], [6, { p: 'fscLow', gh: 0.7 }, 'snap'], [9, 'fscLow'], [14, 'fscLowW', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: FSC_ARM, pad: 19, dmg: 28, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'fscHit', sfx: 'fscHit' }],
    ev: [[6, 'fscScrape']],
  },
  // o cotovelo primeiro; só depois ela sai rolando de ré
  LB: {
    name: 'Cotovelo de Ré', s: 5, a: 4, r: 14,
    anim: [[0, 'ready'], [2, 'fscRevW', 'o'], [5, { p: 'fscRev', gh: 0.7 }, 'snap'], [9, { p: 'fscRev', gh: 0.3 }], [14, { p: 'fscRevHop', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [5, 120], [6, -80], [9, -560], [14, -240], [20, -80], [23, 0]],
    hits: [{ f: 5, n: 4, seg: FSC_ARM, pad: 20, dmg: 28, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'fscHit', sfx: 'fscHit' }],
  },
  // frenada de joelho: entra deslizando de joelho, a joelheira risca o chão, e levanta quem estiver ali
  HD: {
    name: 'Frenada de Joelho', s: 12, a: 6, r: 20,
    anim: [[0, 'ready'], [6, { p: 'fscKneeW', gh: 0.2 }, 'o'], [10, { p: 'fscKneeW', hip: [-8, -70] }], [12, { p: 'fscKneeSlide', gh: 1 }, 'snap'], [18, { p: 'fscKneeSlide', gh: 0.5 }], [26, 'fscKneeUp', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [12, 1000], [18, 620], [26, 0]],
    hits: [{ f: 12, n: 6, seg: [FSC_LEG, FSC_HEEL], pad: 22, dmg: 72, stun: 24, bstun: 14, kb: [240, -320], kd: true, stop: 8, h: 'low', fx: 'fscGrind', sfx: 'fscGrind', big: 1, g: 28, chip: 3 }],
    ev: [[12, 'fscGrindFx'], [17, 'fscGrindFx']],
  },
  // chicote de lenço: gira inteira, o lenço abre em roda, e o estalo joga na parede
  HB: {
    name: 'Chicote de Lenço', s: 14, a: 5, r: 17,
    anim: [
      [0, 'ready'], [6, { p: 'fscWhipW', gh: 0.2 }, 'o'], [10, { p: 'fscWhipBack', turn: 0.6, gh: 0.5 }, 'i2'], [13, { p: 'fscWhip', turn: 1.4, gh: 0.9 }],
      [14, { p: 'fscWhip', turn: 2, gh: 1 }, 'o'], [19, { p: 'fscWhip', turn: 2, gh: 0.4 }], [36, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 190], [16, 90], [20, 0]],
    hits: [{ f: 14, n: 5, box: [10, -170, 190, 120], dmg: 74, stun: 26, bstun: 15, kb: [720, -240], wb: true, stop: 9, h: 'mid', fx: 'fscWhipHit', sfx: 'fscWhip', big: 1, chip: 3 }],
    ev: [[10, 'fscScarfSnap'], [14, 'fscWhipFx']],
  },
  KF: {
    name: 'Voadora Rolante', s: 7, a: 6, r: 16,
    anim: [[0, 'ready'], [3, 'fscFlyW', 'o'], [7, { p: 'fscFly', gh: 0.9 }, 'snap'], [13, { p: 'fscFly', gh: 0.4 }], [20, { p: 'fscFlyEnd', gh: 0 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [6, 620], [12, 260], [16, 0]],
    hits: [{ f: 7, n: 6, seg: FSC_LEG_HIP, pad: 20, dmg: 46, stun: 24, bstun: 14, kb: [540, 0], stop: 6, h: 'mid', fx: 'fscKick', sfx: 'fscKick', big: 1 }],
    ev: [[7, 'fscWheelFlash']],
  },
  KU: {
    name: 'Patim no Queixo', s: 8, a: 5, r: 20, landEnds: true, landLag: 6,
    anim: [[0, 'ready'], [4, 'fscUpKW', 'o'], [8, { p: 'fscUpK', gh: 0.9 }, 'snap'], [12, { p: 'fscUpKTop', gh: 0.5 }], [20, { p: 'fscFall', gh: 0 }, 'o'], [33, 'fscFall', 'sine']],
    vel: [[0, 0], [3, 280], [8, 80]],
    impulse: [[8, -760, 80]],
    hits: [{ f: 8, n: 5, seg: FSC_LEG, pad: 22, dmg: 44, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'fscKick', sfx: 'fscKick', big: 1 }],
    ev: [[8, 'fscWheelFlash']],
    jc: true, cw: [8, 25],
  },
  KB: {
    name: 'Coice de Ré', s: 9, a: 5, r: 17,
    anim: [[0, 'ready'], [5, { p: 'fscMuleW', turn: 0.5 }, 'i2'], [9, { p: 'fscMule', turn: 1, gh: 0.8 }, 'snap'], [14, { p: 'fscMule', turn: 1.15, gh: 0.3 }], [20, { p: 'ready', turn: 2, gh: 0 }, 'o'], [31, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: FSC_HEEL, pad: 20, dmg: 46, stun: 24, bstun: 15, kb: [540, 0], stop: 6, h: 'high', fx: 'fscKick', sfx: 'fscKick', big: 1 }],
    ev: [[9, 'fscScarfSnap']],
  },
  // a saída da meia-lua: golpe apertado na volta da parede. Não tem comando próprio: só existe descendo da rampa
  KP: {
    name: 'Saída da Meia-Lua', s: 3, a: 10, r: 14, hidden: true,
    anim: [[0, 'fscExitW'], [3, { p: 'fscExit', gh: 1 }, 'snap'], [13, { p: 'fscExit', gh: 0.5 }], [20, { p: 'fscFlyEnd', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 240], [12, 120], [18, 0]],
    hits: [{ f: 3, n: 10, seg: FSC_LEG_HIP, pad: 24, dmg: 70, stun: 26, bstun: 15, kb: [720, -260], wb: true, stop: 8, h: 'mid', fx: 'fscHitBig', sfx: 'fscHitBig', big: 1, chip: 3 }],
    ev: [[3, 'fscWheelFlash']],
    cancel: ['S', 'X'], cw: [3, 20],
  },
  // 360 no patim: o corpo gira no eixo, um cotovelo por volta, e o calcanhar fecha
  LC: {
    name: '360 no Patim', s: 3, a: 27, r: 18, multi: true,
    anim: [
      [0, 'fscCross'], [1, { p: 'fscPir', turn: 0 }, 'o'], [3, { p: 'fscPirHit', turn: 0, gh: 0.8 }, 'snap'], [6, { p: 'fscPir', turn: 1, gh: 0.5 }, 'i2'], [9, { p: 'fscPir', turn: 2, gh: 0.8 }],
      [10, { p: 'fscPirHit', turn: 2, gh: 0.9 }, 'snap'], [13, { p: 'fscPir', turn: 3, gh: 0.6 }, 'i2'], [16, { p: 'fscPir', turn: 4, gh: 0.9 }], [17, { p: 'fscPirHit', turn: 4, gh: 1 }, 'snap'],
      [20, { p: 'fscPir', turn: 5, gh: 0.7 }, 'i2'], [23, { p: 'fscPir', turn: 6, gh: 1 }], [25, { p: 'fscPirHeel', turn: 6, gh: 1 }, 'snap'], [30, { p: 'fscPirHeel', turn: 6, gh: 0.4 }], [37, { p: 'fscFlyEnd', turn: 6, gh: 0 }, 'o'], [48, { p: 'ready', turn: 6 }, 'sine'],
    ],
    script(M, F, O, f) { if (f <= 24 && F.y >= 0) fscChase(F, O, 72, 620); },
    hits: [
      { f: 3, n: 3, seg: FSC_ARM, pad: 22, dmg: 20, stun: 22, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'fscHit', sfx: 'fscHit' },
      { f: 10, n: 3, seg: FSC_ARM, pad: 22, dmg: 20, stun: 22, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'fscHit', sfx: 'fscHit' },
      { f: 17, n: 3, seg: FSC_ARM, pad: 22, dmg: 24, stun: 26, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'fscHit', sfx: 'fscHit' },
      { f: 25, n: 5, seg: FSC_LEG_HIP, pad: 26, dmg: 54, stun: 34, bstun: 16, kb: [860, -340], akb: [860, -380], wb: true, stop: 10, h: 'mid', fx: 'fscHuge', sfx: 'fscHitBig', big: 2 },
    ],
    ev: [[1, 'fscSpinFx'], [8, 'fscSpinFx'], [15, 'fscSpinFx'], [22, 'fscSpinFx'], [25, 'fscFluidEnd']],
    cancel: ['X'], cw: [27, 42],
  },
});

// rotas novas da IA (as sequências entram sozinhas); o plano e o alcance continuam os da base
AI_PLUS.spark = {
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF', 'HF', 'SN'], antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'L2', 'LC'], ['L1', 'L2', 'L3', 'SF'], ['L1', 'L2', 'SN'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'SD'], ['K', 'KU', 'J', 'JL', 'JK'], ['LB', 'SN'], ['HD'], ['HB'], ['L1', 'K', 'H'], ['L1', 'L2', 'HU', 'J', 'JS', 'JSD']],
};
