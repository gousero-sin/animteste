// Mestre da Ginga — golpes por direção e combo fluido. Leve: o asfixiante (soco reto avançando), o
// godeme (dorso da mão subindo, que levanta), o cutelo (mão em cutelo na canela) e o telefone (as duas
// palmas nas orelhas, recuando). Pesado: o rabo de arraia (meia-lua baixa que derruba) e a meia-lua
// pulada (giro inteiro no ar que arremessa). Chute: a chapa de frente (empurra no chão), a meia-lua de
// frente (crescente que levanta) e a calcanheira (giro com o calcanhar). O combo fluido é a Roda Sem
// Fim: ginga, martelo, meia-lua de frente, armada e a meia-lua de compasso final.
'use strict';

Object.assign(CHAR_DEFS.capoeira.poses, {
  // asfixiante: passo e soco reto da mão da frente
  cpPJabW: { hip: [-12, -72], ln: -6, hd: 0, hF: [6, 6], hB: [-10, 22], fF: [38, 0], fB: [-48, 0] },
  cpPJab: { hip: [16, -68], ln: 22, hd: -4, hF: [68, -10], hB: [-24, 28], fF: [62, 0], fB: [-42, 0] },
  // godeme: o dorso da mão sobe pela frente até o céu
  cpPGodemeW: { hip: [-4, -62], ln: 18, hd: 2, hF: [20, 34], hB: [-10, 36], fF: [42, 0], fB: [-40, 0] },
  cpPGodemeMid: { hip: [6, -74], ln: 4, hd: -6, hF: [58, -6], hB: [-14, 28], fF: [46, 0], fB: [-40, 0] },
  cpPGodemeHigh: { hip: [8, -82], ln: -6, hd: -14, hF: [34, -58], hB: [-16, 24], fF: [42, 0], fB: [-36, 0] },
  // cutelo: agachado, a mão corta a canela
  cpPCuteloW: { hip: [-8, -58], ln: 22, hd: 2, hF: [12, 24], hB: [2, 38], fF: [40, 0], fB: [-46, 0] },
  cpPCutelo: { hip: [10, -50], ln: 36, hd: -8, hF: [60, 40], hB: [0, 42], fF: [58, 0], fB: [-54, 0] },
  // telefone: as duas palmas batem juntas nas orelhas; depois ele salta para trás
  cpPTelefoneW: { hip: [-6, -76], ln: 0, hd: 0, hF: [-6, -30], hB: [-14, -28], fF: [40, 0], fB: [-42, 0] },
  cpPTelefone: { hip: [8, -74], ln: 14, hd: -4, hF: [58, -22], hB: [50, -30], fF: [50, 0], fB: [-40, 0] },
  // rabo de arraia: meia-lua de compasso baixa; a perna varre a altura do joelho (turn 1)
  cpPArraiaW: { hip: [-12, -56], ln: 44, hd: 6, hF: [30, 50], hB: [16, 54], fF: [36, 0], fB: [-44, 0] },
  cpPArraia: { hip: [-6, -48], ln: 60, hd: 10, hF: [22, 58], hB: [8, 60], fF: [36, 0], fB: [-100, -26] },
  // meia-lua pulada: o corpo inteiro gira no ar com a perna esticada
  cpPPuladaW: { hip: [-8, -70], ln: 10, hd: -4, hF: [-16, 10], hB: [-26, 18], fF: [40, 0], fB: [-44, 0] },
  cpPPulada: { hip: [0, -104], ln: -14, hd: -8, hF: [-16, 4], hB: [-30, -4], fF: [-20, -40], fB: [-100, -110] },
  // chutes
  cpPChamber: { hip: [-4, -88], ln: -6, hd: 0, hF: [28, 14], hB: [-12, 24], fF: [30, -50], fB: [-10, 0] },
  cpPChapaW: { hip: [-6, -84], ln: -6, hd: 0, hF: [20, 28], hB: [-14, 24], fF: [26, -44], fB: [-14, 0] },
  cpPChapa: { hip: [10, -88], ln: -34, hd: 14, hF: [-6, 26], hB: [-24, 14], fF: [104, -74], fB: [-16, -6] },
  cpPCrescentW: { hip: [-2, -70], ln: 14, hd: 0, hF: [28, 26], hB: [-6, 30], fF: [36, 0], fB: [-36, 0] },
  cpPCrescent: { hip: [6, -92], ln: -26, hd: -12, hF: [14, 20], hB: [-16, 18], fF: [70, -120], fB: [-10, -10] },
  cpPCalcanheira: { hip: [6, -86], ln: 26, hd: 10, hF: [16, 26], hB: [-8, 30], fF: [24, 0], fB: [-102, -84] },
});

Object.assign(MOVES.capoeira, {
  // asfixiante: passo e soco reto (do ombro ao punho: acerta mesmo colado)
  LF: {
    name: 'Asfixiante', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'cpPJabW', 'o'], [6, { p: 'cpPJab', gh: 0.7 }, 'snap'], [9, { p: 'cpPJab', gh: 0.3 }], [15, { p: 'cpPJab', hip: [10, -70], hF: [50, 2], gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 620], [8, 260], [11, 0]],
    hits: [{ f: 6, n: 3, seg: ['sh', 'eF', 'hF'], pad: 15, dmg: 40, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'high', fx: 'ginga', sfx: 'L' }],
    ev: [[3, 'cpSand']],
  },
  // godeme: o dorso da mão sobe pela frente e levanta o oponente
  LU: {
    name: 'Godeme', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'cpPGodemeW', 'o'], [6, { p: 'cpPGodemeMid', gh: 0.7 }, 'snap'], [9, { p: 'cpPGodemeHigh', gh: 0.6 }], [14, { p: 'cpPGodemeHigh', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 150], [7, 0]],
    hits: [{ f: 6, n: 4, seg: ['sh', 'eF', 'hF'], pad: 16, dmg: 36, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'ginga', sfx: 'L' }],
  },
  // cutelo: a mão em cutelo corta a canela
  LD: {
    name: 'Cutelo', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'cpPCuteloW', 'o'], [6, { p: 'cpPCutelo', gh: 0.7 }, 'snap'], [9, 'cpPCutelo'], [15, { p: 'cpPCuteloW', hF: [30, 30] }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [6, 120], [8, 0]],
    hits: [{ f: 6, n: 3, seg: ['sh', 'eF', 'hF'], pad: 15, dmg: 34, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'ginga', sfx: 'L' }],
  },
  // telefone: as duas palmas nas orelhas e um pulo para trás
  LB: {
    name: 'Telefone', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'cpPTelefoneW', 'o'], [5, { p: 'cpPTelefone', gh: 0.8 }, 'snap'], [9, { p: 'cpPTelefone', gh: 0.3 }], [14, { p: 'cpHop', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: [['sh', 'eF', 'hF'], ['sh', 'eB', 'hB']], pad: 16, dmg: 34, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'ginga', sfx: 'K' }],
  },
  // rabo de arraia: meia-lua de compasso baixa que varre as pernas e derruba
  HD: {
    name: 'Rabo de Arraia', s: 13, a: 5, r: 22,
    anim: [
      [0, 'ready'], [5, { p: 'cpPArraiaW', turn: 0.1 }, 'o'], [9, { p: 'cpPArraiaW', hip: [-14, -50], turn: 0.55, glow: 0.4 }, 'i2'],
      [13, { p: 'cpPArraia', turn: 1, gh: 0.9, glow: 0.7 }, 'snap'], [18, { p: 'cpPArraia', turn: 1, fB: [-80, -60], gh: 0.5 }],
      [25, { p: 'cpCompassEnd', turn: 1.55, gh: 0.2, glow: 0 }, 'o'], [40, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 120], [13, 60], [16, 0]],
    hits: [{ f: 13, n: 5, seg: CP_LEGB, pad: 20, dmg: 64, stun: 24, bstun: 14, kb: [260, -300], kd: true, stop: 7, h: 'low', fx: 'rasteira', sfx: 'H', big: 1, g: 30 }],
    ev: [[9, 'cpSand'], [13, 'cpSweep']],
  },
  // meia-lua pulada: salta e gira o corpo inteiro com a perna esticada (quica na parede)
  HB: {
    name: 'Meia-Lua Pulada', s: 15, a: 5, r: 18,
    anim: [
      [0, 'ready'], [6, { p: 'cpPPuladaW', turn: 0 }, 'o'], [10, { p: 'cpPPuladaW', turn: 0.5, hip: [-4, -82] }, 'i2'], [15, { p: 'cpPPulada', turn: 1, gh: 1, glow: 0.7 }, 'snap'],
      [20, { p: 'cpPPulada', turn: 1.2, fB: [-60, -150], gh: 0.5 }], [26, { p: 'cpLand', turn: 2, gh: 0, glow: 0 }, 'o'], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 160], [18, 80], [22, 0]],
    impulse: [[10, -420, 140]],
    hits: [{ f: 15, n: 5, seg: CP_LEGB, pad: 22, dmg: 78, stun: 26, bstun: 16, kb: [720, -260], wb: true, stop: 8, h: 'high', fx: 'gingaBig', sfx: 'H', big: 1 }],
    ev: [[10, 'cpSpin'], [15, 'cpArcB']],
  },
  // chapa de frente: chute lateral avançando que empurra no chão (o oponente fica de pé)
  KF: {
    name: 'Chapa de Frente', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'cpPChapaW', 'o'], [7, { p: 'cpPChapa', gh: 0.8 }, 'snap'], [13, { p: 'cpPChapa', gh: 0.3 }], [21, { p: 'cpPChapaW', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 100], [6, 380], [12, 160], [16, 0]],
    hits: [{ f: 7, n: 6, seg: CP_LEGF, pad: 20, dmg: 62, stun: 24, bstun: 14, kb: [560, 0], stop: 6, h: 'mid', fx: 'ginga', sfx: 'K', big: 1 }],
    ev: [[3, 'cpSand']],
  },
  // meia-lua de frente: a perna sobe esticada por dentro e leva o oponente (pule para perseguir)
  KU: {
    name: 'Meia-Lua de Frente', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'cpPCrescentW', 'o'], [8, { p: 'cpPCrescent', fF: [92, -84], gh: 0.8 }, 'snap'], [12, { p: 'cpPCrescent', fF: [40, -160], gh: 0.4 }], [20, { p: 'cpFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -740, 60]],
    hits: [{ f: 8, n: 5, seg: CP_LEGF, pad: 22, dmg: 56, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'gingaBig', sfx: 'K', big: 1 }],
    ev: [[8, 'cpArc']],
    jc: true, cw: [8, 26],
  },
  // calcanheira: gira de costas e o calcanhar bate; empurra no chão
  KB: {
    name: 'Calcanheira', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'cpPChamber', turn: 0.5 }, 'i2'], [9, { p: 'cpPCalcanheira', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'cpPCalcanheira', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: CP_LEGB, pad: 20, dmg: 60, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'ginga', sfx: 'K', big: 1 }],
    ev: [[5, 'cpSpin']],
  },
  // combo fluido: ginga cruzada, martelo, meia-lua de frente, armada e a meia-lua de compasso que arremessa
  LC: {
    name: 'Roda Sem Fim', s: 4, a: 33, r: 15, multi: true,
    anim: [
      [0, 'ready'], [2, 'cpPalmW', 'o'], [4, { p: 'cpPalm', gh: 0.7 }, 'snap'], [6, { p: 'cpMarteloW', gh: 0.2 }, 'o'], [9, { p: 'cpMartelo', gh: 0.8 }, 'snap'],
      [11, { p: 'cpPCrescentW', gh: 0.2 }, 'o'], [14, { p: 'cpPCrescent', fF: [88, -80], gh: 0.8 }, 'snap'], [17, { p: 'cpArmadaW', turn: 0.2, gh: 0.2 }, 'o'],
      [20, { p: 'cpArmadaMid', turn: 0.6 }, 'i2'], [23, { p: 'cpArmada', turn: 1, gh: 0.9 }, 'snap'], [26, { p: 'cpArmada', turn: 1, fB: [-54, -150] }],
      // a meia-lua de compasso completa mais uma volta: a perna de trás só vai à frente com turn ímpar
      [28, { p: 'cpCompassW', turn: 2.1, gh: 0.2 }, 'o'], [31, { p: 'cpCompassDown', turn: 2.55, glow: 0.6 }, 'i2'], [34, { p: 'cpCompass', turn: 3, gh: 1, glow: 1 }, 'snap'],
      [38, { p: 'cpCompass', turn: 3, fB: [-70, -130], gh: 0.5 }], [52, { p: 'ready', turn: 4, gh: 0, glow: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 200], [10, 120], [20, 60], [26, 100], [31, 0], [33, 300], [36, 0]],
    hits: [
      { f: 4, n: 2, seg: CP_HAND, pad: 16, dmg: 18, stun: 16, bstun: 9, kb: [70, 0], stop: 3, h: 'high', fx: 'ginga', sfx: 'L' },
      { f: 9, n: 2, seg: CP_LEGF, pad: 20, dmg: 20, stun: 18, bstun: 9, kb: [70, 0], stop: 3, h: 'high', fx: 'ginga', sfx: 'K' },
      { f: 14, n: 3, seg: CP_LEGF, pad: 20, dmg: 18, stun: 20, bstun: 10, kb: [60, 0], stop: 3, h: 'high', fx: 'ginga', sfx: 'K' },
      { f: 23, n: 3, seg: CP_LEGB, pad: 22, dmg: 20, stun: 24, bstun: 12, kb: [80, 0], stop: 5, h: 'high', fx: 'gingaBig', sfx: 'H' },
      { f: 34, n: 4, seg: CP_LEGB, pad: 24, dmg: 44, stun: 34, bstun: 16, kb: [760, -420], akb: [760, -460], wb: true, stop: 10, h: 'high', fx: 'gingaHuge', sfx: 'H', big: 2 },
    ],
    ev: [[9, 'cpArc'], [23, 'cpArcB'], [31, 'cpSand'], [34, 'cpArcB']],
    cancel: ['X'], cw: [35, 47],
  },
});

// rotas novas da IA (as sequências entram sozinhas); o plano e o alcance continuam os da base.
// Estas listas substituem as da base (o ai.js aplica AI_PLUS por cima), então todas as rotas ficam aqui.
AI_PLUS.capoeira = {
  poke: ['LF', 'L1', 'LD', 'K', 'KD', 'KF', 'HF'], antiAir: ['SU', 'HU', 'KU', 'LU'],
  combos: [
    ['L1', 'L2', 'LC'], ['LF', 'L2', 'LC'], ['L1', 'L2', 'L3'], ['L1', 'L2', 'SN'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'SU'], ['K', 'HF'], ['K', 'SF'],
    ['K', 'KU', 'J', 'JL', 'JK'], ['K', 'HU', 'J', 'JK', 'JH'], ['LD', 'KB'], ['KD', 'SD'], ['HD'], ['HB'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'],
  ],
};
