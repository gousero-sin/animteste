// Golpes do Mestre da Ginga (dados) — base: a ginga cruzada (palma curta), o galopante (mão aberta na
// orelha), a cabeçada, a meia-lua de compasso (golpe assinatura: as mãos no chão e a perna varrendo na
// altura da cabeça; segure para carregar), a bênção (chute frontal que empurra), a armada (giro que
// lança), o martelo, a rasteira e a queixada (que nasce de uma esquiva). Os outros golpes ficam em
// capoeira-special.js (especiais, aéreos e supremo), capoeira-plus.js (direções e combo fluido) e
// capoeira-combos.js (sequências).
'use strict';

const CP_HAND = ['eF', 'hF'];                 // braço da frente
const CP_HANDB = ['eB', 'hB'];                // braço de trás
const CP_HEAD = ['neck', 'head'];             // cabeçada
const CP_LEGF = ['hip', 'kF', 'fF'];          // perna da frente (do quadril: acerta mesmo colado)
const CP_LEGB = ['hip', 'kB', 'fB'];          // perna de trás (nos giros, com turn 1, ela é a que vai à frente)
const CP_SHIN = ['kF', 'fF'];                 // só a canela e o pé da frente
const CP_FEET = [['kF', 'fF'], ['kB', 'fB']]; // os dois pés

MOVES.capoeira = {
  // ginga cruzada: a palma da mão da frente sai curta, do próprio balanço da ginga
  L1: {
    name: 'Ginga Cruzada', s: 4, a: 3, r: 10,
    anim: [[0, 'ready'], [2, 'cpPalmW', 'o'], [4, { p: 'cpPalm', gh: 0.4 }, 'snap'], [7, 'cpPalm'], [11, { p: 'cpPalm', hip: [4, -72], hF: [44, 4] }, 'o'], [17, 'ready', 'sine']],
    vel: [[0, 0], [1, 500], [4, 260], [6, 0]],
    hits: [{ f: 4, n: 3, seg: CP_HAND, pad: 15, dmg: 37, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'high', fx: 'ginga', sfx: 'L' }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [4, 14],
  },
  // galopante: a mão de trás vem aberta, de fora para dentro, na orelha
  L2: {
    name: 'Galopante', s: 6, a: 3, r: 12,
    anim: [[0, 'cpPalm'], [3, { p: 'cpSlapW', gh: 0.3 }, 'o'], [6, { p: 'cpSlap', gh: 0.6 }, 'snap'], [9, 'cpSlap'], [15, { p: 'cpSlap', hB: [40, 8] }, 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 160], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CP_HANDB, pad: 17, dmg: 39, stun: 21, bstun: 12, kb: [220, 0], stop: 5, h: 'high', fx: 'ginga', sfx: 'K' }],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 16],
  },
  // cabeçada: o tronco inteiro mergulha e a testa bate no peito
  L3: {
    name: 'Cabeçada', s: 7, a: 4, r: 15,
    anim: [[0, 'cpSlap'], [3, { p: 'cpHeadW', gh: 0.3 }, 'o'], [7, { p: 'cpHead', gh: 0.8 }, 'snap'], [11, { p: 'cpHead', gh: 0.3 }], [17, { p: 'cpHead', hip: [8, -70], ln: 24, hd: -6 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [8, 80], [11, 0]],
    hits: [{ f: 7, n: 4, seg: CP_HEAD, pad: 22, dmg: 48, stun: 23, bstun: 13, kb: [380, -60], stop: 6, h: 'high', fx: 'gingaBig', sfx: 'H', big: 1 }],
    ev: [[3, 'cpSand']],
    cancel: ['S', 'X'], cw: [7, 20],
  },
  // meia-lua de compasso: as mãos vão ao chão, o corpo gira e a perna de trás varre na altura da cabeça
  // (segure para carregar)
  H: {
    name: 'Meia-Lua de Compasso', s: 13, a: 5, r: 22,
    anim: [
      [0, 'ready'], [5, { p: 'cpCompassW', turn: 0.1 }, 'o'], [9, { p: 'cpCompassDown', turn: 0.55, glow: 0.4 }, 'i2'],
      [13, { p: 'cpCompass', turn: 1, gh: 0.9, glow: 0.8 }, 'snap'], [18, { p: 'cpCompass', turn: 1, fB: [-72, -126], gh: 0.6 }],
      [24, { p: 'cpCompassEnd', turn: 1.55, gh: 0.2, glow: 0 }, 'o'], [40, { p: 'ready', turn: 2, gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [9, 0], [12, 220], [17, 60], [20, 0]],
    charge: { at: 9, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 13, n: 5, seg: CP_LEGB, pad: 20, dmg: 86, stun: 25, bstun: 16, kb: [380, -90], stop: 7, h: 'high', fx: 'gingaBig', sfx: 'H', g: 34, big: 1,
      ch: { dmg: 118, gbreak: true, kb: [640, -520], stop: 11, g: 100, big: 2, fx: 'gingaHuge' },
    }],
    ev: [[9, 'cpSand'], [13, 'cpArcB']],
    cancel: ['S', 'X'], cw: [13, 28],
  },
  // bênção: chute frontal com a sola, empurrando o oponente (quica na parede)
  HF: {
    name: 'Bênção', s: 11, a: 5, r: 20,
    anim: [[0, 'ready'], [6, { p: 'cpBencaoW', glow: 0.5 }, 'o'], [11, { p: 'cpBencao', gh: 1 }, 'snap'], [16, 'cpBencao'], [22, { p: 'cpBencao', hip: [12, -78], fF: [70, -30], gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [6, 0], [8, 780], [14, 420], [18, 0]],
    hits: [{ f: 11, n: 5, seg: CP_LEGF, pad: 18, dmg: 80, stun: 26, bstun: 16, kb: [840, -140], stop: 8, wb: true, h: 'mid', fx: 'gingaBig', sfx: 'H', big: 1 }],
    ev: [[9, 'cpSand']],
    cancel: ['S', 'X'], cw: [11, 26],
  },
  // armada: o corpo gira inteiro e a perna de trás sobe por fora, levantando o oponente (pule para perseguir)
  HU: {
    name: 'Armada', s: 10, a: 5, r: 22,
    anim: [
      [0, 'ready'], [4, { p: 'cpArmadaW', turn: 0.15 }, 'o'], [7, { p: 'cpArmadaMid', turn: 0.6, gh: 0.4 }, 'i2'],
      [10, { p: 'cpArmada', turn: 1, gh: 0.9, glow: 0.6 }, 'snap'], [14, { p: 'cpArmada', turn: 1, fB: [-54, -150], gh: 0.6 }],
      [20, { p: 'cpArmadaW', turn: 1.6, fB: [-30, -40], gh: 0.2, glow: 0 }, 'o'], [37, { p: 'ready', turn: 2, gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [6, 120], [10, 60], [13, 0]],
    hits: [{ f: 10, n: 5, seg: CP_LEGB, pad: 22, dmg: 64, stun: 30, bstun: 14, kb: [70, -1160], stop: 7, h: 'mid', fx: 'gingaBig', sfx: 'H', big: 1, jp: 0 }],
    ev: [[7, 'cpSpin'], [10, 'cpArcB']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  // martelo: chute semicircular com a perna da frente
  K: {
    name: 'Martelo', s: 6, a: 4, r: 12,
    anim: [[0, 'ready'], [3, 'cpMarteloW', 'o'], [6, { p: 'cpMartelo', gh: 0.6 }, 'snap'], [10, 'cpMartelo'], [14, { p: 'cpMartelo', fF: [60, -40] }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [5, 200], [8, 0]],
    hits: [{ f: 6, n: 4, seg: CP_LEGF, pad: 20, dmg: 60, stun: 19, bstun: 13, kb: [340, 0], stop: 6, h: 'high', fx: 'ginga', sfx: 'K' }],
    ev: [[6, 'cpArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [6, 17],
  },
  // rasteira: agacha com a mão no chão e a perna da frente varre a base do oponente
  KD: {
    name: 'Rasteira', s: 7, a: 5, r: 18,
    anim: [[0, 'ready'], [3, 'cpRasteiraW', 'o'], [7, { p: 'cpRasteira', gh: 0.6 }, 'snap'], [12, 'cpRasteira'], [19, { p: 'cpRasteiraW', fF: [50, 0] }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [7, 140], [9, 0]],
    hits: [{ f: 7, n: 5, seg: CP_LEGF, pad: 18, dmg: 58, stun: 20, bstun: 12, kb: [220, 0], kd: true, stop: 6, h: 'low', fx: 'rasteira', sfx: 'K' }],
    ev: [[7, 'cpSweep']],
    cancel: ['S', 'X'], cw: [7, 20],
  },
  // queixada: o corpo se esquiva para trás (invulnerável no começo) e a perna vem de fora para dentro, alta
  SN: {
    name: 'Queixada', s: 10, a: 5, r: 20, special: true,
    anim: [[0, 'ready'], [4, { p: 'cpQueixadaW', gh: 0.5 }, 'o'], [7, { p: 'cpQueixadaW', hip: [-20, -70], ln: -16 }], [10, { p: 'cpQueixada', gh: 0.9, glow: 0.6 }, 'snap'], [15, { p: 'cpQueixada', fF: [40, -140], gh: 0.4 }], [22, { p: 'cpQueixadaW', hip: [-6, -76], gh: 0, glow: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, -160], [7, 0], [9, 260], [14, 80], [17, 0]],
    inv: [1, 7],
    hits: [{ f: 10, n: 5, seg: CP_LEGF, pad: 22, dmg: 66, stun: 26, bstun: 14, kb: [420, -120], stop: 7, h: 'high', fx: 'gingaBig', sfx: 'H', big: 1 }],
    ev: [[3, 'cpDodge'], [10, 'cpArc']],
    cancel: ['X'], cw: [10, 24],
  },
};

AI_DATA.capoeira = {
  plan: 'rush', range: 140, keep: 40, poke: ['LF', 'L1', 'K', 'KF', 'KD'], mid: ['SF'], approach: ['SF'],
  antiAir: ['SU', 'HU', 'KU'],
  combos: [['L1', 'L2', 'L3'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['L1', 'L2', 'SN'], ['L1', 'K', 'H'], ['K', 'HU', 'J', 'JK', 'JH']],
  punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['L1', 'L2', 'L3'], ['SN']],
};
