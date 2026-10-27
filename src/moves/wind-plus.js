// Monge do Vento — golpes por direção e combo fluido. Estocadas que deslizam no vento, o bambu que
// sobe varrendo o ar, giros de corpo inteiro com o bastão estendido e chutes de garça. O combo fluido
// é a Dança do Bambu: estocada, ponta reversa, dois giros, martelo e a rajada final que arremessa.
'use strict';

Object.assign(CHAR_DEFS.wind.poses, {
  // estocadas
  wpGlideW: { hip: [-14, -72], ln: -4, hd: 2, hF: [2, 18], fF: [34, 0], fB: [-48, 0], spear: 1, sa: -4, sg: 150, sb: 80, sbw: 1 },
  wpGlide: { hip: [18, -66], ln: 22, hd: -6, hF: [74, -2], fF: [64, 0], fB: [-44, 0], spear: 1, sa: -4, sg: 96, sb: 34, sbw: 1 },
  wpTwirl: { hip: [4, -72], ln: 10, hd: -2, hF: [40, -4], fF: [44, 0], fB: [-40, 0], spear: 1, sg: 95, sb: 40, sbw: 0 },
  // bambu subindo pela frente
  wpRiseLow: { hip: [-4, -62], ln: 22, hd: 2, hF: [30, 28], fF: [42, 0], fB: [-40, 0], spear: 1, sa: 30, sg: 120, sb: 50, sbw: 1 },
  wpRiseMid: { hip: [6, -74], ln: 6, hd: -6, hF: [50, -10], fF: [46, 0], fB: [-40, 0], spear: 1, sa: -30, sg: 100, sb: 40, sbw: 1 },
  wpRiseHigh: { hip: [8, -82], ln: -4, hd: -14, hF: [34, -50], fF: [42, 0], fB: [-36, 0], spear: 1, sa: -84, sg: 96, sb: 40, sbw: 1 },
  // baixo
  wpLowW: { hip: [-8, -56], ln: 26, hd: 2, hF: [16, 32], fF: [40, 0], fB: [-46, 0], spear: 1, sa: 14, sg: 130, sb: 60, sbw: 1 },
  wpLowThrust: { hip: [10, -48], ln: 34, hd: -10, hF: [66, 36], fF: [58, 0], fB: [-54, 0], spear: 1, sa: 12, sg: 90, sb: 30, sbw: 1 },
  wpLowSweep: { hip: [6, -44], ln: 32, hd: -8, hF: [58, 40], fF: [54, 0], fB: [-52, 0], spear: 1, sa: 8, sg: 70, sb: 20, sbw: 1 },
  wpSpinLow: { hip: [0, -46], ln: 30, hd: -6, hF: [60, 34], fF: [56, 0], fB: [-50, 0], spear: 1, sa: 6, sg: 70, sb: 20, sbw: 1 },
  // estalo de cima para baixo e recuo
  wpSnapW: { hip: [-4, -80], ln: -8, hd: 2, hF: [20, -40], fF: [40, 0], fB: [-40, 0], spear: 1, sa: -110, sg: 110, sb: 40, sbw: 1 },
  wpSnapDown: { hip: [-10, -74], ln: 10, hd: -4, hF: [56, -4], fF: [34, 0], fB: [-50, 0], spear: 1, sa: 4, sg: 90, sb: 30, sbw: 1 },
  wpHopBack: { hip: [-24, -84], ln: -14, hd: 6, hF: [40, 0], fF: [20, -14], fB: [-40, -10], spear: 1, sa: -10, sg: 110, sb: 44, sbw: 1 },
  // giro de costas com o bastão estendido
  wpBackW: { hip: [-10, -76], ln: -6, hd: 4, hF: [-10, 10], fF: [36, 0], fB: [-46, 0], spear: 1, sa: 180, sg: 90, sb: 30, sbw: 1 },
  wpBigSwing: { hip: [10, -72], ln: 14, hd: -4, hF: [66, -10], fF: [52, 0], fB: [-46, 0], spear: 1, sa: -6, sg: 60, sb: 20, sbw: 1, glow: 0.6 },
  // meio do giro, de costas: a mão vai estendida para trás e o bambu aponta para trás (no giro
  // isso fica à frente, na direção do oponente)
  wpSpinBack: { hip: [2, -76], ln: 8, hd: -2, hF: [-56, -6], fF: [44, 0], fB: [-42, 0], spear: 1, sa: 180, sg: 40, sb: 10, sbw: 0, glow: 0.4 },
  // chutes de garça (o bastão fica de pé atrás, como cauda)
  wpCraneW: { hip: [-6, -84], ln: -6, hd: 0, hF: [10, -20], fF: [26, -44], fB: [-14, 0], spear: 1, sa: -100, sg: 100, sb: 40, sbw: 1 },
  wpSideKick: { hip: [10, -88], ln: -34, hd: 14, hF: [-14, 6], fF: [104, -74], fB: [-16, -6], spear: 1, sa: -150, sg: 110, sb: 40, sbw: 1 },
  wpKickRiseW: { hip: [-2, -70], ln: 14, hd: 0, hF: [30, 10], fF: [36, 0], fB: [-36, 0], spear: 1, sa: -60, sg: 100, sb: 40, sbw: 1 },
  wpCrescent: { hip: [6, -92], ln: -26, hd: -12, hF: [10, -10], fF: [70, -120], fB: [-10, -10], spear: 1, sa: -120, sg: 100, sb: 40, sbw: 1 },
  wpBackKick: { hip: [6, -86], ln: 26, hd: 10, hF: [10, 14], fF: [24, 0], fB: [-102, -84], spear: 1, sa: -110, sg: 100, sb: 40, sbw: 1 },
});

Object.assign(MOVES.wind, {
  // desliza no vento e estoca com a ponta (do ombro à ponta: acerta mesmo colado)
  LF: {
    name: 'Passo do Vento', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [4, 'wpGlideW', 'o'], [7, { p: 'wpGlide', gh: 0.7 }, 'snap'], [10, { p: 'wpGlide', gh: 0.3 }], [16, { p: 'wpGlide', hip: [12, -70], gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [4, 560], [9, 200], [12, 0]],
    hits: [{ f: 7, n: 3, seg: WD_LINE, pad: 15, dmg: 40, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'wind', sfx: 'L' }],
    ev: [[4, 'gustTrail']],
  },
  // o bambu sobe varrendo pela frente do peito e termina apontado para o céu (lança)
  LU: {
    name: 'Bambu ao Céu', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'wpRiseLow', 'o'], [6, { p: 'wpRiseMid', gh: 0.7 }, 'snap'], [9, { p: 'wpRiseHigh', gh: 0.6 }], [14, { p: 'wpRiseHigh', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 150], [7, 0]],
    hits: [{ f: 6, n: 4, seg: ['eF', 'hF', 'tip'], pad: 16, dmg: 38, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'wind', sfx: 'L' }],
  },
  // estocada baixa nas canelas
  LD: {
    name: 'Raiz do Bambu', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'wpLowW', 'o'], [6, { p: 'wpLowThrust', gh: 0.7 }, 'snap'], [9, 'wpLowThrust'], [15, 'wpLowW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: WD_LINE, pad: 15, dmg: 36, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'wind', sfx: 'L' }],
  },
  // estalo do bambu de cima para baixo e só depois o salto para trás
  LB: {
    name: 'Recuo do Vento', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'wpSnapW', 'o'], [5, { p: 'wpSnapDown', gh: 0.8 }, 'snap'], [9, { p: 'wpSnapDown', gh: 0.3 }], [14, { p: 'wpHopBack', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: WD_TIP, pad: 16, dmg: 36, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'wind', sfx: 'slash' }],
  },
  // giro agachado com o bastão varrendo rente ao chão: derruba e solta uma onda de vento baixa
  HD: {
    name: 'Tufão Rasteiro', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [6, { p: 'wSweepW', turn: 0 }, 'o'], [9, { p: 'wpSpinLow', turn: 0.6, gh: 0.6 }, 'i2'], [12, { p: 'wpSpinLow', turn: 1.4, gh: 0.8 }], [14, { p: 'wpSpinLow', turn: 2, gh: 0.9 }, 'o'], [18, { p: 'wpSpinLow', turn: 2, gh: 0.3 }], [28, { p: 'wSweepW', turn: 2, gh: 0 }, 'o'], [40, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [6, 120], [14, 60], [16, 0]],
    hits: [{ f: 14, n: 4, seg: WD_STAFF, pad: 16, dmg: 66, stun: 24, bstun: 14, kb: [260, -300], kd: true, stop: 7, h: 'low', fx: 'windBig', sfx: 'H', big: 1, g: 30 }],
    ev: [[14, 'groundGust']],
  },
  // contragolpe: gira o corpo inteiro com o bastão estendido (quica na parede)
  HB: {
    name: 'Contragolpe do Vento', s: 16, a: 5, r: 17,
    anim: [
      [0, 'ready'], [6, { p: 'wpBackW', turn: 0, sa: 180 }, 'o'], [10, { p: 'wpBackW', turn: 0.6, sa: 150 }, 'i2'], [14, { p: 'wpBigSwing', turn: 1.3, sa: 60, gh: 0.8 }],
      [17, { p: 'wpBigSwing', turn: 2, sa: -6, gh: 1 }, 'o'], [21, { p: 'wpBigSwing', turn: 2, sa: -40, gh: 0.4 }], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 160], [18, 80], [22, 0]],
    hits: [{ f: 16, n: 5, seg: WD_STAFF, pad: 18, dmg: 80, stun: 26, bstun: 16, kb: [720, -260], wb: true, stop: 8, h: 'mid', fx: 'windBig', sfx: 'H', big: 1 }],
    ev: [[14, 'gustTrail']],
  },
  // chute lateral de garça, avançando no ar baixo; empurra no chão (o oponente fica de pé)
  KF: {
    name: 'Garça Voadora', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'wpCraneW', 'o'], [7, { p: 'wpSideKick', gh: 0.8 }, 'snap'], [12, { p: 'wpSideKick', gh: 0.3 }], [20, { p: 'wpCraneW', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 0], [5, 760], [11, 420], [15, 0]],
    // do quadril ao pé: colado, o corpo inteiro entra na voadora
    hits: [{ f: 7, n: 6, seg: ['hip', 'kF', 'fF'], pad: 20, dmg: 62, stun: 24, bstun: 14, kb: [560, 0], stop: 6, h: 'mid', fx: 'wind', sfx: 'K', big: 1 }],
    ev: [[4, 'gustTrail']],
  },
  // chute crescente: o pé passa pela frente do peito e sobe, levando o oponente (pule para perseguir)
  KU: {
    name: 'Chute Crescente', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'wpKickRiseW', 'o'], [8, { p: 'wpCrescent', fF: [92, -84], gh: 0.8 }, 'snap'], [12, { p: 'wpCrescent', fF: [40, -160], gh: 0.4 }], [20, { p: 'wFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -760, 60]],
    hits: [{ f: 8, n: 5, seg: WD_LEG, pad: 22, dmg: 58, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'windBig', sfx: 'K', big: 1 }],
    ev: [[8, 'twister']],
    jc: true, cw: [8, 26],
  },
  // chute giratório de costas: empurra no chão (o oponente fica de pé para o puxão)
  KB: {
    name: 'Calcanhar do Vento', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'kickChamber', turn: 0.5 }, 'i2'], [9, { p: 'wpBackKick', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'wpBackKick', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: ['kB', 'fB'], pad: 20, dmg: 62, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'wind', sfx: 'K', big: 1 }],
  },
  // combo fluido: estocada, ponta reversa, dois giros com o bastão, martelo e a rajada que arremessa
  LC: {
    name: 'Dança do Bambu', s: 4, a: 33, r: 15, multi: true,
    anim: [
      [0, 'ready'], [2, 'wThrustW', 'o'], [4, { p: 'wThrust', gh: 0.7 }, 'snap'], [6, { p: 'wButtW', sa: 196, gh: 0.2 }, 'o'], [8, { p: 'wButt', sa: 168, gh: 0.8 }, 'snap'],
      // no giro o bambu fica para trás no meio da volta (de costas ele aponta para o oponente)
      [10, { p: 'wSpinA', turn: 0.2, sa: 172 }, 'o'], [13, { p: 'wpSpinBack', turn: 1, sa: 180, gh: 0.8 }, 'i2'], [16, { p: 'wSpinA', turn: 1.5, sa: 270 }], [18, { p: 'wSpinB', turn: 2, sa: 360, gh: 0.8 }, 'o'],
      [21, { p: 'wOverW', turn: 2, sa: 210, glow: 1, gh: 0.2 }, 'o'], [25, { p: 'wOver', turn: 2, sa: 386, gh: 0.9 }, 'snap'], [28, { p: 'wOver', turn: 2, sa: 386 }],
      [30, { p: 'wSwingW', turn: 2, sa: 560, glow: 1, gh: 0.2 }, 'o'], [33, { p: 'wSwing', turn: 2, sa: 734, gh: 1 }, 'snap'], [38, { p: 'wSwing', turn: 2, sa: 734, gh: 0.4 }], [52, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 200], [10, 120], [20, 60], [24, 100], [30, 0], [32, 260], [35, 0]],
    hits: [
      { f: 4, n: 2, seg: WD_LINE, pad: 16, dmg: 18, stun: 16, bstun: 9, kb: [70, 0], stop: 3, h: 'mid', fx: 'wind', sfx: 'L' },
      { f: 8, n: 2, seg: WD_BUTT, pad: 18, dmg: 18, stun: 18, bstun: 9, kb: [70, 0], stop: 3, h: 'mid', fx: 'wind', sfx: 'K' },
      { f: 13, n: 3, seg: WD_STAFF, pad: 16, dmg: 16, stun: 20, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'wind', sfx: 'slash' },
      { f: 18, n: 2, seg: WD_STAFF, pad: 16, dmg: 16, stun: 22, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'wind', sfx: 'slash' },
      { f: 25, n: 3, seg: WD_STAFF, pad: 18, dmg: 22, stun: 24, bstun: 12, kb: [80, 0], stop: 5, h: 'high', fx: 'windBig', sfx: 'H' },
      { f: 33, n: 4, seg: WD_STAFF, pad: 18, dmg: 40, stun: 34, bstun: 16, kb: [760, -420], akb: [760, -460], wb: true, stop: 10, h: 'mid', fx: 'windHuge', sfx: 'H', big: 2 },
    ],
    ev: [[10, 'twister'], [30, 'gustTrail']],
    cancel: ['X'], cw: [34, 46],
  },
});

AI_PLUS.wind = {
  // combos de perto (os chutes alcançam menos que a ponta do bastão)
  range: 170,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF', 'HF'], antiAir: ['HU', 'LU', 'KU', 'SU'], mid: ['SN', 'HF', 'SF', 'KF', 'LF'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'L2', 'LC'], ['L1', 'L2', 'L3'], ['K', 'KU', 'J', 'JL', 'JK'], ['LD', 'KB'], ['HB'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
};
