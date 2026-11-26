// Monge Exorcista — golpes por direção e combo fluido. As argolas estocam deslizando, sobem pela
// frente como um sino tocado de baixo, a ponteira de metal pica as canelas, o bastão finca no chão
// e abre um selo de luz rasteiro, e o corpo inteiro gira com o bastão aberto. Chutes de peregrino.
// O combo fluido é o Sutra Sem Fim: argolas, ponteira, a roda do bastão, o tapa do talismã que sela e o martelo que expulsa.
'use strict';

Object.assign(CHAR_DEFS.exorcist.poses, {
  // estocadas deslizando com a ponta das argolas
  epSlideW: { hip: [-14, -72], ln: -4, hd: 2, hF: [2, 18], fF: [34, 0], fB: [-48, 0], spear: 1, sa: -4, sg: 120, sb: 60, sbw: 1 },
  epSlide: { hip: [18, -66], ln: 22, hd: -6, hF: [74, -2], fF: [64, 0], fB: [-44, 0], spear: 1, sa: -4, sg: 82, sb: 24, sbw: 1 },
  // giro do bastão numa mão (a outra em selo de mão)
  epTwirl: { hip: [4, -72], ln: 10, hd: -2, hF: [40, -4], hB: [26, -24], fF: [44, 0], fB: [-40, 0], spear: 1, sg: 93, sb: 40, sbw: 0 },
  // o bastão sobe pela frente (argolas para o céu)
  epRiseLow: { hip: [-4, -62], ln: 22, hd: 2, hF: [30, 28], fF: [42, 0], fB: [-40, 0], spear: 1, sa: 30, sg: 100, sb: 40, sbw: 1 },
  epRiseMid: { hip: [6, -74], ln: 6, hd: -6, hF: [54, -10], fF: [46, 0], fB: [-40, 0], spear: 1, sa: -30, sg: 86, sb: 30, sbw: 1 },
  epRiseHigh: { hip: [8, -82], ln: -4, hd: -14, hF: [34, -52], fF: [42, 0], fB: [-36, 0], spear: 1, sa: -84, sg: 80, sb: 30, sbw: 1 },
  // ponteira de metal para a frente e para baixo (as argolas ficam atrás, no alto)
  epLowW: { hip: [-8, -58], ln: 24, hd: 2, hF: [18, 30], fF: [40, 0], fB: [-46, 0], spear: 1, sa: 196, sg: 96, sb: 150, sbw: 1 },
  epLowThrust: { hip: [10, -48], ln: 34, hd: -10, hF: [62, 34], fF: [58, 0], fB: [-54, 0], spear: 1, sa: 194, sg: 52, sb: 112, sbw: 1 },
  epLowSweep: { hip: [6, -44], ln: 32, hd: -8, hF: [58, 40], fF: [54, 0], fB: [-52, 0], spear: 1, sa: 8, sg: 66, sb: 20, sbw: 1 },
  // a cabeça do bastão desce de cima (sino) e o salto para trás
  epBellW: { hip: [-4, -80], ln: -8, hd: 2, hF: [20, -40], fF: [40, 0], fB: [-40, 0], spear: 1, sa: -110, sg: 96, sb: 40, sbw: 1 },
  epBell: { hip: [-10, -74], ln: 10, hd: -4, hF: [56, -4], fF: [34, 0], fB: [-50, 0], spear: 1, sa: 6, sg: 84, sb: 30, sbw: 1, glow: 0.4 },
  epHopBack: { hip: [-24, -84], ln: -14, hd: 6, hF: [36, 6], hB: [26, -24], fF: [20, -14], fB: [-40, -10], spear: 1, sa: -70, sg: 96, sb: 40, sbw: 0 },
  // fincar o bastão no chão à frente, ponteira para baixo e argolas no alto: o selo da terra
  epPlantW: { hip: [-6, -88], ln: -8, hd: -6, hF: [30, -64], fF: [38, 0], fB: [-40, 0], spear: 1, sa: -96, sg: 120, sb: 60, sbw: 1, glow: 0.6 },
  epPlant: { hip: [8, -50], ln: 30, hd: 6, hF: [56, -22], fF: [50, 0], fB: [-44, 0], spear: 1, sa: -84, sg: 150, sb: 96, sbw: 1, glow: 1 },
  // giro do corpo inteiro com o bastão aberto
  epBackW: { hip: [-10, -76], ln: -6, hd: 4, hF: [-10, 10], fF: [36, 0], fB: [-46, 0], spear: 1, sa: 180, sg: 80, sb: 26, sbw: 1 },
  epSpinBack: { hip: [2, -76], ln: 8, hd: -2, hF: [-56, -6], fF: [44, 0], fB: [-42, 0], spear: 1, sa: 180, sg: 40, sb: 10, sbw: 0, glow: 0.4 },
  epBigSwing: { hip: [10, -72], ln: 14, hd: -4, hF: [66, -10], fF: [52, 0], fB: [-46, 0], spear: 1, sa: -6, sg: 56, sb: 18, sbw: 1, glow: 0.6 },
  // chutes de peregrino (o bastão fica em pé na mão, a outra em selo)
  epChamber: { hip: [-4, -88], ln: -6, hd: 0, hF: [26, 10], hB: [18, -24], fF: [30, -50], fB: [-10, 0], spear: 1, sa: -96, sg: 88, sb: 40, sbw: 0 },
  epCraneW: { hip: [-6, -84], ln: -6, hd: 0, hF: [16, 28], hB: [22, -24], fF: [26, -44], fB: [-14, 0], spear: 1, sa: -92, sg: 88, sb: 40, sbw: 0 },
  epSideKick: { hip: [10, -88], ln: -34, hd: 14, hF: [-10, 24], hB: [6, -20], fF: [104, -74], fB: [-16, -6], spear: 1, sa: -112, sg: 88, sb: 40, sbw: 0 },
  epKickRiseW: { hip: [-2, -70], ln: 14, hd: 0, hF: [26, 26], hB: [24, -14], fF: [36, 0], fB: [-36, 0], spear: 1, sa: -84, sg: 88, sb: 40, sbw: 0 },
  epCrescent: { hip: [6, -92], ln: -26, hd: -12, hF: [10, 18], hB: [14, -26], fF: [70, -120], fB: [-10, -10], spear: 1, sa: -100, sg: 88, sb: 40, sbw: 0 },
  epBackKick: { hip: [6, -86], ln: 26, hd: 10, hF: [12, 26], hB: [20, -10], fF: [24, 0], fB: [-102, -84], spear: 1, sa: -96, sg: 88, sb: 40, sbw: 0 },
  // tapa do talismã: a mão do selo vai espalmada à frente com o papel
  epSlapW: { hip: [-6, -78], ln: -6, hd: 2, hF: [10, 30], hB: [-8, -28], fF: [36, 0], fB: [-40, 0], spear: 1, sa: -88, sg: 88, sb: 40, sbw: 0, glow: 0.6 },
  epSlap: { hip: [14, -72], ln: 16, hd: -4, hF: [12, 30], hB: [74, -26], fF: [56, 0], fB: [-42, 0], spear: 1, sa: -86, sg: 88, sb: 40, sbw: 0, glow: 1 },
});

Object.assign(MOVES.exorcist, {
  // desliza e estoca com as argolas (do ombro às argolas: acerta mesmo colado)
  LF: {
    name: 'Passo do Peregrino', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [4, 'epSlideW', 'o'], [7, { p: 'epSlide', gh: 0.7 }, 'snap'], [10, { p: 'epSlide', gh: 0.3 }], [16, { p: 'epSlide', hip: [12, -70], gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [4, 540], [9, 200], [12, 0]],
    hits: [{ f: 7, n: 3, seg: EX_LINE, pad: 15, dmg: 38, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'holy', sfx: 'L' }],
    ev: [[4, 'sutraStep']],
  },
  // o bastão sobe pela frente do peito e toca o céu: levanta o oponente
  LU: {
    name: 'Argolas ao Céu', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'epRiseLow', 'o'], [6, { p: 'epRiseMid', gh: 0.7 }, 'snap'], [9, { p: 'epRiseHigh', gh: 0.6 }], [14, { p: 'epRiseHigh', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 150], [7, 0]],
    hits: [{ f: 6, n: 4, seg: ['eF', 'hF', 'tip'], pad: 16, dmg: 36, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'holy', sfx: 'L' }],
  },
  // a ponteira de metal pica as canelas
  LD: {
    name: 'Ponteira Rasteira', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'epLowW', 'o'], [6, { p: 'epLowThrust', gh: 0.7 }, 'snap'], [9, 'epLowThrust'], [15, 'epLowW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: ['sh', 'eF', 'hF', 'butt'], pad: 15, dmg: 34, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'holy', sfx: 'L' }],
  },
  // a cabeça do bastão desce como um sino e só depois o monge salta para trás
  LB: {
    name: 'Sino Recuado', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'epBellW', 'o'], [5, { p: 'epBell', gh: 0.8 }, 'snap'], [9, { p: 'epBell', gh: 0.3 }], [14, { p: 'epHopBack', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: EX_TIP, pad: 16, dmg: 34, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'holy', sfx: 'slash' }],
  },
  // finca o bastão no chão pela ponteira: o selo de luz se abre rente ao chão à frente e derruba
  HD: {
    name: 'Selo da Terra', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [8, { p: 'epPlantW', glow: 0.6 }, 'o'], [14, { p: 'epPlant', gh: 0.6 }, 'snap'], [18, { p: 'epPlant', gh: 0.2 }], [28, { p: 'epPlant', hip: [6, -60], glow: 0.3 }], [40, 'ready', 'sine']],
    vel: [[0, 0], [8, 120], [14, 0]],
    hits: [{ f: 14, n: 4, seg: [EX_STAFF, ['hip', 'kF', 'fF']], pad: 18, dmg: 64, stun: 24, bstun: 14, kb: [260, -300], kd: true, stop: 7, h: 'low', fx: 'holyBig', sfx: 'H', big: 1, g: 30 }],
    ev: [[14, 'earthSeal']],
  },
  // giro do corpo inteiro com o bastão aberto: as argolas cantam (quica na parede)
  HB: {
    name: 'Giro do Sino', s: 16, a: 5, r: 17,
    anim: [
      [0, 'ready'], [6, { p: 'epBackW', turn: 0, sa: 180 }, 'o'], [10, { p: 'epBackW', turn: 0.6, sa: 150 }, 'i2'], [14, { p: 'epBigSwing', turn: 1.3, sa: 60, gh: 0.8 }],
      [17, { p: 'epBigSwing', turn: 2, sa: -6, gh: 1 }, 'o'], [21, { p: 'epBigSwing', turn: 2, sa: -40, gh: 0.4 }], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 160], [18, 80], [22, 0]],
    hits: [{ f: 16, n: 5, seg: EX_STAFF, pad: 18, dmg: 78, stun: 26, bstun: 16, kb: [720, -260], wb: true, stop: 8, h: 'mid', fx: 'holyBig', sfx: 'H', big: 1 }],
    ev: [[14, 'holyTrail']],
  },
  // chute lateral do peregrino, avançando; empurra no chão (o oponente fica de pé)
  KF: {
    name: 'Passo Voador', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'epCraneW', 'o'], [7, { p: 'epSideKick', gh: 0.8 }, 'snap'], [13, { p: 'epSideKick', gh: 0.3 }], [21, { p: 'epCraneW', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 100], [6, 380], [12, 160], [16, 0]],
    hits: [{ f: 7, n: 6, seg: ['hip', 'kF', 'fF'], pad: 20, dmg: 60, stun: 24, bstun: 14, kb: [560, 0], stop: 6, h: 'mid', fx: 'holy', sfx: 'K', big: 1 }],
  },
  // chute crescente: o pé passa pela frente do peito e sobe, levando o oponente (pule para perseguir)
  KU: {
    name: 'Chute ao Céu', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'epKickRiseW', 'o'], [8, { p: 'epCrescent', fF: [92, -84], gh: 0.8 }, 'snap'], [12, { p: 'epCrescent', fF: [40, -160], gh: 0.4 }], [20, { p: 'eFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -740, 60]],
    hits: [{ f: 8, n: 5, seg: EX_LEG, pad: 22, dmg: 56, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'holyBig', sfx: 'K', big: 1 }],
    jc: true, cw: [8, 26],
  },
  // coice girando de costas: empurra no chão (o oponente fica de pé para o puxão)
  KB: {
    name: 'Coice do Peregrino', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'epChamber', turn: 0.5 }, 'i2'], [9, { p: 'epBackKick', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'epBackKick', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: ['kB', 'fB'], pad: 20, dmg: 60, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'holy', sfx: 'K', big: 1 }],
  },
  // combo fluido: o bastão não para de rodar: argolas, ponteira, a roda numa mão com dois golpes; ele fica em pé na mão
  // da frente, o tapa do talismã sela, o bastão sobe e o martelo arranca a alma
  LC: {
    name: 'Sutra Sem Fim', s: 4, a: 33, r: 15, multi: true,
    anim: [
      [0, 'ready'], [2, { p: 'eJabW', sa: -6 }, 'o'], [4, { p: 'eJab', sa: -4, gh: 0.7 }, 'snap'],
      [6, { p: 'epTwirl', sa: -96, hip: [8, -72], gh: 0.4 }, 'l'], [8, { p: 'eButt', sa: -190, gh: 0.8 }, 'snap'],
      [10, { p: 'epTwirl', sa: -250, gh: 0.5 }, 'l'], [13, { p: 'epBigSwing', sa: -360, gh: 0.9 }, 'l'], [15, { p: 'epTwirl', sa: -430, gh: 0.5 }, 'l'], [18, { p: 'epBigSwing', sa: -540, hF: [60, 6], gh: 0.9 }, 'l'],
      [21, { p: 'epSlapW', sa: -690, gh: 0.3 }, 'l'], [24, { p: 'epSlap', sa: -806, gh: 1 }, 'snap'], [26, { p: 'epSlap', sa: -810, gh: 0.3 }],
      [29, { p: 'eOverW', sa: -870, glow: 1, gh: 0.2 }, 'o'], [31, { p: 'eOverW', sa: -878, hip: [-12, -88], glow: 1 }],
      [33, { p: 'eOver', sa: -694, gh: 1 }, 'snap'], [38, { p: 'eOver', sa: -690, gh: 0.4 }], [52, { p: 'ready', sa: -810 }, 'sine'],
    ],
    vel: [[0, 0], [2, 200], [10, 120], [20, 60], [24, 100], [28, 0], [31, 0], [32, 300], [35, 0]],
    hits: [
      { f: 4, n: 2, seg: EX_LINE, pad: 16, dmg: 18, stun: 16, bstun: 9, kb: [70, 0], stop: 3, h: 'mid', fx: 'holy', sfx: 'L' },
      { f: 8, n: 2, seg: EX_BUTT, pad: 18, dmg: 18, stun: 18, bstun: 9, kb: [70, 0], stop: 3, h: 'mid', fx: 'holy', sfx: 'K' },
      { f: 13, n: 2, seg: EX_STAFF, pad: 16, dmg: 16, stun: 20, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'holy', sfx: 'slash' },
      { f: 18, n: 2, seg: EX_STAFF, pad: 16, dmg: 16, stun: 22, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'holy', sfx: 'slash' },
      { f: 24, n: 2, seg: ['sh', 'eB', 'hB'], pad: 28, dmg: 22, stun: 26, bstun: 12, kb: [40, 0], stop: 5, h: 'mid', fx: 'holy', sfx: 'paper', seal: 120 },
      { f: 33, n: 4, seg: EX_STAFF, pad: 20, dmg: 40, stun: 34, bstun: 16, kb: [760, -420], akb: [760, -460], wb: true, stop: 10, h: 'mid', fx: 'holyHuge', sfx: 'H', big: 2, expel: true },
    ],
    ev: [[6, 'holyTrail'], [13, 'holyTrail'], [24, 'sealStamp'], [33, 'ringSlam']],
    cancel: ['X'], cw: [34, 46],
  },
});

// rotas novas da IA (as sequências entram sozinhas); o plano de zona e o alcance continuam os da base
AI_PLUS.exorcist = {
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], antiAir: ['HU', 'LU', 'KU', 'SU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['KD', 'KD2', 'KCD'], ['LB', 'LB2', 'LCB'], ['KF', 'KF2', 'KCF'], ['L1', 'L2', 'L3'], ['L1', 'L2', 'SN'], ['K', 'KU', 'J', 'JL', 'JK'], ['LD', 'KB'], ['HD'], ['HB'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
};
