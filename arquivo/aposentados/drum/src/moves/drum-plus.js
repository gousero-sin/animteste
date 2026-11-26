// Mestre do Compasso — golpes por direção, aéreos ↓ e o combo fluido parado. Com leve são as baquetas: avança
// batendo no compasso, sobe marcando, raspa as canelas e, de costas, as duas pontas fisgam e puxam. Com pesado:
// o tremor no chão e o giro do arco inteiro. Com chute é o corpo que dança: a joelhada correndo, o crescente que
// lança e o coice de calcanhar que gira. Toda a coreografia é a de um ritmista: cotovelos altos, joelhos
// que sobem e o peso do corpo sempre descendo na pancada.
'use strict';

Object.assign(CHAR_DEFS.drum.poses, dcPoses({
  // passo do compasso: avança com a perna da frente e bate de cima
  dcStepW: { hip: [-14, -72], ln: -4, hd: -4, hF: [22, -50], hB: [-30, -22], fF: [38, 0], fB: [-52, 0], swa: -124, ba: 170 },
  dcStep: { hip: [20, -64], ln: 20, hd: -8, hF: [60, -14], hB: [-20, -30], fF: [70, 0], fB: [-46, 0], swa: 6, ba: -140, glow: 0.3 },
  // sobe marcando: a ponta sai da altura do peito e vai ao alto
  dcUpW: { hip: [-4, -56], ln: 18, hd: 0, hF: [40, 10], hB: [8, 14], fF: [44, 0], fB: [-40, 0], swa: 40, ba: 80 },
  dcUpMid: { hip: [6, -74], ln: 6, hd: -10, hF: [54, -18], hB: [-10, 8], fF: [46, 0], fB: [-36, 0], swa: -36, ba: 60, glow: 0.4 },
  dcUpHigh: { hip: [8, -84], ln: -6, hd: -18, hF: [36, -50], hB: [-14, -6], fF: [42, 0], fB: [-32, 0], swa: -84, ba: 20, glow: 0.5 },
  // toque rasteiro: abaixa e a ponta raspa a canela
  dcLowW: { hip: [-8, -50], ln: 22, hd: 2, hF: [22, 16], hB: [-10, 12], fF: [44, 0], fB: [-48, 0], swa: 90, ba: 130 },
  dcLow: { hip: [12, -40], ln: 36, hd: -10, hF: [58, 24], hB: [-8, 24], fF: [64, 0], fB: [-54, 0], swa: 28, ba: 130, glow: 0.3 },
  // anzol: as duas pontas sobem na frente e puxam, com o corpo indo para trás
  dcHookW: { hip: [-4, -72], ln: -4, hd: -2, hF: [32, -38], hB: [20, -40], fF: [40, 0], fB: [-44, 0], swa: -60, ba: -70 },
  dcHook: { hip: [-6, -68], ln: 6, hd: -6, hF: [58, -18], hB: [50, -12], fF: [42, 0], fB: [-50, 0], swa: 6, ba: 12, glow: 0.5 },
  dcHookPull: { hip: [-26, -72], ln: -14, hd: 4, hF: [24, -34], hB: [14, -26], fF: [18, -10], fB: [-50, -8], swa: 110, ba: 124, glow: 0.3 },
  // tremor: as duas baquetas descem no chão, com o joelho
  dcQuakeW: { hip: [-6, -84], ln: -12, hd: -14, hF: [18, -58], hB: [-2, -60], fF: [40, 0], fB: [-44, 0], swa: -140, ba: -120, glow: 0.6 },
  dcQuake: { hip: [10, -36], ln: 40, hd: 6, hF: [48, 34], hB: [34, 36], fF: [50, 0], fB: [-48, 0], swa: 66, ba: 78, glow: 1 },
  dcQuakeEnd: { hip: [6, -44], ln: 32, hd: 8, hF: [44, 34], hB: [28, 36], fF: [50, 0], fB: [-48, 0], swa: 84, ba: 96, glow: 0.3 },
  // o aro: dá uma volta inteira de braços abertos e as duas pontas chegam de lado
  dcWheelW: { hip: [-10, -72], ln: -8, hd: 4, hF: [-24, -28], hB: [24, -30], fF: [36, 0], fB: [-46, 0], swa: 190, ba: -10, glow: 0.4 },
  dcWheelMid: { hip: [0, -74], ln: 0, hd: 0, hF: [10, -56], hB: [-10, -50], fF: [36, 0], fB: [-40, 0], swa: -90, ba: -90, glow: 0.8 },
  dcWheel: { hip: [20, -64], ln: 20, hd: -6, hF: [62, -8], hB: [40, -18], fF: [62, 0], fB: [-46, 0], swa: 0, ba: -8, glow: 1 },
  // joelhada correndo e o pé que sai depois
  dcKneeW: { hip: [-8, -74], ln: 10, hd: -2, hF: [24, -30], hB: [-30, -14], fF: [28, -8], fB: [-40, 0], swa: -100, ba: 170, glow: 0.2 },
  dcFlyKick: { hip: [18, -86], ln: -20, hd: 8, hF: [18, -44], hB: [-36, -20], fF: [108, -64], fB: [-20, -22], swa: -70, ba: 170, glow: 0.5 },
  // crescente que lança
  dcCrescentW: { hip: [-2, -66], ln: 14, hd: 0, hF: [36, -22], hB: [-14, -14], fF: [38, 0], fB: [-38, 0], swa: -60, ba: -100 },
  dcCrescent: { hip: [6, -88], ln: -26, hd: -12, hF: [24, -42], hB: [-20, -26], fF: [72, -116], fB: [-10, -6], swa: -40, ba: -130, glow: 0.4 },
  // coice de calcanhar: dá as costas e o calcanhar sai reto
  dcChamber: { hip: [-4, -82], ln: -6, hd: 0, hF: [30, -36], hB: [-14, -30], fF: [30, -50], fB: [-10, 0], swa: -60, ba: -120 },
  dcBackKick: { hip: [6, -82], ln: 28, hd: 10, hF: [22, -22], hB: [-6, -6], fF: [24, 0], fB: [-102, -80], swa: -40, ba: 60, glow: 0.3 },
  // no ar
  dcAirLowW: { hip: [0, -88], ln: -8, hd: -2, hF: [20, -46], hB: [-16, -34], fF: [16, -28], fB: [-16, -16], swa: -110, ba: -120 },
  dcAirLow: { hip: [0, -88], ln: 18, hd: 8, hF: [38, 24], hB: [-14, -18], fF: [16, -32], fB: [-20, -14], swa: 72, ba: -130, glow: 0.3 },
  dcStompW: { hip: [0, -92], ln: 4, hd: 6, hF: [26, -44], hB: [-18, -36], fF: [18, -60], fB: [-16, -42], swa: -60, ba: -120 },
  dcStomp: { hip: [0, -86], ln: 14, hd: 12, hF: [30, -50], hB: [-22, -42], fF: [24, 0], fB: [-14, -40], swa: -50, ba: -130, glow: 0.3 },
  dcDropW: { hip: [0, -90], ln: -14, hd: -12, hF: [14, -56], hB: [-6, -56], fF: [14, -36], fB: [-14, -18], swa: -130, ba: -110, glow: 0.6 },
  dcDrop: { hip: [0, -86], ln: 30, hd: 10, hF: [34, 30], hB: [24, 34], fF: [20, -44], fB: [-24, -14], swa: 84, ba: 96, glow: 1 },
  // rufada dobrada: o combo parado (também usado no Rufar)
  dcDblA: { hip: [10, -64], ln: 16, hd: -4, hF: [60, -10], hB: [24, -40], fF: [56, 0], fB: [-46, 0], swa: 8, ba: -74, glow: 0.5 },
  dcDblB: { hip: [14, -62], ln: 20, hd: -4, hF: [24, -38], hB: [60, -8], fF: [58, 0], fB: [-46, 0], swa: -74, ba: 8, glow: 0.5 },
  dcDblW: { hip: [-8, -80], ln: -12, hd: -12, hF: [14, -60], hB: [-4, -58], fF: [46, 0], fB: [-48, 0], swa: -150, ba: -126, glow: 1 },
  dcDblEnd: { hip: [22, -46], ln: 38, hd: 4, hF: [58, 18], hB: [48, 26], fF: [64, 0], fB: [-52, 0], swa: 30, ba: 40, glow: 1 },
}));

Object.assign(MOVES.drum, {
  // avança batendo de cima
  LF: {
    name: 'Passo do Compasso', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [4, 'dcStepW', 'o'], [7, { p: 'dcStep', gh: 0.8 }, 'snap'], [10, { p: 'dcStep', gh: 0.3 }], [16, { p: 'dcJabEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [4, 540], [9, 180], [12, 0]],
    hits: [{ f: 7, n: 3, seg: DC_FRONT, pad: 16, dmg: 38, stun: 19, bstun: 11, kb: [210, 0], stop: 4, h: 'mid', fx: 'dcTok', sfx: 'dcRim' }],
    ev: [[4, 'dcStep']],
  },
  // a ponta sobe marcando e levanta
  LU: {
    name: 'Marca ao Alto', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'dcUpW', 'o'], [6, { p: 'dcUpMid', gh: 0.7 }, 'snap'], [9, { p: 'dcUpHigh', gh: 0.6 }], [14, { p: 'dcUpHigh', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 4, seg: DC_FRONT, pad: 22, dmg: 38, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -660], stop: 4, h: 'high', fx: 'dcTok', sfx: 'dcRim' }],
    ev: [[3, 'dcWhoosh']],
  },
  // raspa as canelas
  LD: {
    name: 'Toque Rasteiro', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'dcLowW', 'o'], [6, { p: 'dcLow', gh: 0.7 }, 'snap'], [9, 'dcLow'], [15, 'dcLowW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [7, 0]],
    hits: [{ f: 6, n: 3, seg: DC_FRONT, pad: 18, dmg: 36, stun: 18, bstun: 11, kb: [150, 0], stop: 4, h: 'low', fx: 'dcTok', sfx: 'dcRim' }],
    ev: [[6, 'dcDust']],
  },
  // o anzol: as duas pontas fisgam na frente e o corpo vai para trás, trazendo o oponente
  LB: {
    name: 'Anzol de Baqueta', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'dcHookW', 'o'], [6, { p: 'dcHook', gh: 0.8 }, 'snap'], [10, { p: 'dcHook', gh: 0.3 }], [15, { p: 'dcHookPull', gh: 0.2 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [8, -40], [11, -260], [15, -100], [18, 0]],
    hits: [{ f: 6, n: 4, seg: DC_BOTH, pad: 20, dmg: 36, stun: 20, bstun: 12, kb: [0, 0], pullTo: 88, stop: 4, h: 'high', fx: 'dcTok', sfx: 'dcRim' }],
  },
  // o tremor: as duas descem no chão e o abalo derruba
  HD: {
    name: 'Tremor de Surdo', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [8, { p: 'dcQuakeW', gh: 0.2 }, 'o'], [14, { p: 'dcQuake', gh: 0.9 }, 'snap'], [18, { p: 'dcQuake', gh: 0.2 }], [28, 'dcQuakeEnd'], [40, 'ready', 'sine']],
    vel: [[0, 0], [8, 150], [14, 0]],
    hits: [{ f: 14, n: 4, seg: [DC_BOTH[0], DC_BOTH[1], ['hip', 'kF', 'fF']], pad: 22, dmg: 68, stun: 24, bstun: 14, kb: [260, -300], kd: true, stop: 7, h: 'low', fx: 'dcBum', sfx: 'dcTaiko', big: 1, g: 30 }],
    ev: [[6, 'dcWhoosh'], [14, 'dcFloorRing']],
    cancel: ['S', 'X'], cw: [14, 28],
  },
  // o aro: dá uma volta de braços abertos e as duas pontas chegam de lado; quica na parede
  HB: {
    name: 'Volta de Baquetas', s: 14, a: 4, r: 20,
    anim: [[0, 'ready'], [5, { p: 'dcWheelW', turn: 0.4 }, 'o'], [10, { p: 'dcWheelMid', turn: 1.2, gh: 0.7 }, 'sine'], [14, { p: 'dcWheel', turn: 2, gh: 1 }, 'snap'], [18, { p: 'dcWheel', turn: 2 }], [28, { p: 'dcJabEnd', turn: 2, gh: 0 }, 'o'], [38, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [8, 240], [15, 0]],
    hits: [{ f: 14, n: 4, seg: DC_BOTH, pad: 22, dmg: 70, stun: 26, bstun: 15, kb: [640, -120], wb: true, stop: 7, h: 'high', fx: 'dcBum', sfx: 'dcTaiko', big: 1, g: 30 }],
    ev: [[6, 'dcWhoosh'], [14, 'dcAirRing']],
    cancel: ['S', 'X'], cw: [14, 26],
  },
  // chega correndo com a joelhada e o pé esticado
  KF: {
    name: 'Voadora de Bloco', s: 9, a: 4, r: 15,
    anim: [[0, 'ready'], [5, 'dcKneeW', 'o'], [9, { p: 'dcFlyKick', gh: 0.9 }, 'snap'], [13, 'dcFlyKick'], [20, 'dcKickEnd', 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [5, 640], [10, 240], [13, 0]],
    hits: [{ f: 9, n: 4, seg: DC_LEG, pad: 20, dmg: 60, stun: 20, bstun: 13, kb: [300, 0], stop: 6, h: 'mid', fx: 'dcKick', sfx: 'K' }],
    ev: [[5, 'dcStep']],
  },
  // crescente que lança alto (a etapa 2 sobe atrás)
  KU: {
    name: 'Crescente de Marcha', s: 8, a: 5, r: 18, jc: true,
    anim: [[0, 'ready'], [4, 'dcCrescentW', 'o'], [8, { p: 'dcCrescent', gh: 0.7 }, 'snap'], [13, 'dcCrescent'], [20, 'dcKickEnd', 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [4, 180], [8, 0]],
    hits: [{ f: 8, n: 5, seg: DC_LEG, pad: 24, dmg: 54, stun: 28, bstun: 12, kb: [70, -720], akb: [70, -760], stop: 5, h: 'mid', fx: 'dcKick', sfx: 'K' }],
  },
  // coice girando: acerta de costas e traz o oponente para perto
  KB: {
    name: 'Coice do Contrabaixo', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, { p: 'dcChamber', turn: 0.5 }, 'i2'], [9, { p: 'dcBackKick', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'dcBackKick', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [32, { p: 'ready', turn: 2 }]],
    hits: [{ f: 9, n: 5, seg: DC_HEEL, pad: 22, dmg: 56, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 6, h: 'high', fx: 'dcKick', sfx: 'K' }],
  },

  // ---------- aéreos ↓ ----------
  JLD: {
    name: 'Toque Cadente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'dcFall'], [3, 'dcAirLowW', 'o'], [5, { p: 'dcAirLow', gh: 0.5 }, 'snap'], [9, 'dcAirLow'], [20, 'dcFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: DC_FRONT, pad: 20, dmg: 36, stun: 18, kb: [120, -80], akb: [100, 620], stop: 4, h: 'high', fx: 'dcTok', sfx: 'dcRim' }],
    cancel: ['JK', 'JH', 'JS', 'JSD'], cw: [5, 16],
  },
  JKD: {
    name: 'Pisão de Bumbo', s: 7, a: 6, r: 12, air: true, landLag: 7,
    anim: [[0, 'dcFall'], [4, 'dcStompW', 'o'], [7, { p: 'dcStomp', gh: 0.6 }, 'snap'], [13, 'dcStomp'], [25, 'dcFall', 'sine']],
    impulse: [[7, 640]],
    hits: [{ f: 7, n: 6, seg: DC_SHIN, pad: 22, dmg: 50, stun: 22, kb: [120, -120], akb: [80, 760], stop: 6, h: 'high', fx: 'dcKick', sfx: 'K' }],
    cancel: ['JS', 'JSD'], cw: [7, 18],
  },
  JHD: {
    name: 'Pancada Vertical', s: 10, a: 5, r: 16, air: true, landLag: 9,
    anim: [[0, 'dcFall'], [6, 'dcDropW', 'o'], [10, { p: 'dcDrop', gh: 0.8 }, 'snap'], [15, 'dcDrop'], [31, 'dcFall', 'sine']],
    hits: [{ f: 10, n: 5, seg: DC_BOTH, pad: 24, dmg: 66, stun: 26, kb: [100, -200], akb: [70, 980], gb: true, stop: 8, h: 'high', fx: 'dcBum', sfx: 'dcTaiko', big: 1 }],
    ev: [[5, 'dcWhoosh']],
    cancel: ['JS'], cw: [10, 22],
  },

  // ---------- combo fluido parado ----------
  // rufada dobrada: quatro toques alternados, sempre no mesmo lugar, ergue as duas e desce com o corpo inteiro
  LC: {
    name: 'Rufada Dobrada', s: 3, a: 24, r: 28, multi: true,
    anim: [
      [0, 'dcJab2'], [1, { p: 'dcDblB', gh: 0.2 }, 'o'], [3, { p: 'dcDblA', gh: 1 }, 'snap'], [5, { p: 'dcRollW', gh: 0.2 }, 'o'], [7, { p: 'dcDblB', gh: 1 }, 'snap'],
      [9, { p: 'dcRollW', gh: 0.2 }, 'o'], [11, { p: 'dcDblA', gh: 1 }, 'snap'], [13, { p: 'dcRollW', gh: 0.2 }, 'o'], [15, { p: 'dcDblB', gh: 1 }, 'snap'],
      [18, { p: 'dcDblW', gh: 0.3 }, 'o'], [23, { p: 'dcDblW', hip: [-10, -84] }], [25, { p: 'dcDblEnd', gh: 1 }, 'snap'], [32, { p: 'dcDblEnd', gh: 0.3 }],
      [43, { p: 'dcHeavyEnd', gh: 0 }, 'o'], [55, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 150], [16, 90], [18, 0], [23, 0], [24, 480], [28, 80], [31, 0]],
    hits: [
      { f: 3, n: 2, seg: DC_FRONT, pad: 18, dmg: 15, stun: 22, bstun: 9, kb: [70, 0], stop: 2, h: 'mid', fx: 'dcTok', sfx: 'dcRim' },
      { f: 7, n: 2, seg: DC_BACK, pad: 18, dmg: 15, stun: 22, bstun: 9, kb: [70, 0], stop: 2, h: 'mid', fx: 'dcTok', sfx: 'dcRim' },
      { f: 11, n: 2, seg: DC_FRONT, pad: 18, dmg: 16, stun: 22, bstun: 9, kb: [70, 0], stop: 2, h: 'mid', fx: 'dcTok', sfx: 'dcRim' },
      { f: 15, n: 2, seg: DC_BACK, pad: 18, dmg: 16, stun: 30, bstun: 10, kb: [50, 0], stop: 3, h: 'mid', fx: 'dcTok', sfx: 'dcRim' },
      { f: 25, n: 5, seg: DC_BOTH, pad: 24, dmg: 58, stun: 36, bstun: 16, kb: [860, -300], akb: [860, -320], wb: true, stop: 10, h: 'high', fx: 'dcBoom', sfx: 'dcTaikoBig', big: 2 },
    ],
    ev: [[1, 'dcRollFx'], [18, 'dcWhoosh'], [25, 'dcFloorRing']],
    cancel: ['X'], cw: [26, 48],
  },
});
