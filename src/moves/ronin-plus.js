// Rōnin da Lâmina Longa — golpes por direção e combo fluido. O pomo estoca avançando, a bainha sobe
// até o céu e estala nas canelas, um corte curto de cima e o recuo; o corte rasteiro que derruba e o
// corte giratório de corpo inteiro; chutes: lateral, crescente e o coice. Os cortes deixam marcas
// (`mk`, ver ronin.js). O combo fluido parado é o Iai em Série: três desembainhes com clique entre
// eles, cada vez mais rápidos, uma pausa imóvel com a mão no cabo, o iai que sobe do agachamento e,
// de costas, o noto lento — no clique, todas as marcas florescem com o oponente ainda no ar.
'use strict';

Object.assign(CHAR_DEFS.ronin.poses, rnPoses({
  // estocada da tsuka: desliza e o pomo estala reto
  rpStepW: { hip: [-14, -72], ln: -4, hd: 2, hF: [8, 42], hB: [16, 22], fF: [34, 0], fB: [-48, 0], aux: 1 },
  rpStep: { hip: [18, -66], ln: 22, hd: -6, hF: [70, 6], hB: [-16, 30], fF: [64, 0], fB: [-44, 0], aux: 1 },
  // a bainha sobe pela frente até o céu (a lâmina sai para trás)
  rpSayaUpW: { hip: [-4, -62], ln: 22, hd: 2, hF: [-10, -30], hB: [28, 32], fF: [42, 0], fB: [-40, 0], spear: 1, sa: -160, sg: 50, sbw: 0, sw: 1, swa: 110 },
  rpSayaUp: { hip: [8, -82], ln: -4, hd: -14, hF: [-14, -40], hB: [42, -46], fF: [42, 0], fB: [-36, 0], spear: 1, sa: -168, sg: 50, sbw: 0, sw: 1, swa: -84 },
  // a bainha estala nas canelas
  rpSayaLowW: { hip: [-8, -58], ln: 24, hd: 2, hF: [-6, -26], hB: [8, 34], fF: [40, 0], fB: [-46, 0], spear: 1, sa: -156, sg: 50, sbw: 0, sw: 1, swa: 150 },
  rpSayaLow: { hip: [10, -48], ln: 34, hd: -10, hF: [-10, -34], hB: [56, 34], fF: [58, 0], fB: [-54, 0], spear: 1, sa: -164, sg: 50, sbw: 0, sw: 1, swa: 12 },
  // recuo: um corte curto de cima e só depois o salto para trás
  rpBackCutW: { hip: [-4, -80], ln: -8, hd: 2, hF: [12, -56], fF: [40, 0], fB: [-40, 0], spear: 1, sa: -128, sg: 54, sb: 12, sbw: 1 },
  rpBackCut: { hip: [-8, -74], ln: 10, hd: -4, hF: [58, 2], fF: [34, 0], fB: [-50, 0], spear: 1, sa: 14, sg: 56, sb: 14, sbw: 1, glow: 0.4 },
  rpHopBack: { hip: [-24, -84], ln: -14, hd: 6, hF: [40, 4], fF: [20, -14], fB: [-40, -10], spear: 1, sa: -60, sg: 54, sb: 14, sbw: 1 },
  // corte rasteiro: agachado, a lâmina vem de trás na altura dos joelhos e varre
  rpLowCutW: { hip: [-8, -56], ln: 20, hd: 2, hF: [-22, 24], fF: [40, 0], fB: [-50, 0], spear: 1, sa: 192, sg: 54, sb: 12, sbw: 1, glow: 0.5 },
  rpLowCut: { hip: [14, -48], ln: 32, hd: -8, hF: [62, 30], fF: [60, 0], fB: [-54, 0], spear: 1, sa: 10, sg: 56, sb: 14, sbw: 1, glow: 1 },
  // corte giratório: o corpo inteiro gira com a ōdachi estendida
  rpSpinW: { hip: [-10, -76], ln: -6, hd: 4, hF: [-8, 10], fF: [36, 0], fB: [-46, 0], spear: 1, sa: 180, sg: 56, sb: 14, sbw: 1, glow: 0.4 },
  rpSpinBack: { hip: [2, -76], ln: 8, hd: -2, hF: [-56, -6], fF: [44, 0], fB: [-42, 0], spear: 1, sa: 180, sg: 50, sb: 14, sbw: 1, glow: 0.6 },
  rpSpin: { hip: [10, -72], ln: 14, hd: -4, hF: [66, -10], fF: [52, 0], fB: [-46, 0], spear: 1, sa: -6, sg: 56, sb: 14, sbw: 1, glow: 1 },
  // cortes do combo fluido: diagonal de baixo para cima e de cima para baixo
  rpUpW: { hip: [-6, -70], ln: 10, hd: 2, hF: [18, 34], fF: [40, 0], fB: [-44, 0], spear: 1, sa: 150, sg: 54, sb: 14, sbw: 1, glow: 0.3 },
  rpUp: { hip: [10, -80], ln: 0, hd: -10, hF: [52, -24], fF: [48, 0], fB: [-42, 0], spear: 1, sa: -52, sg: 56, sb: 14, sbw: 1, glow: 0.8 },
  rpDiagW: { hip: [-6, -80], ln: -8, hd: -4, hF: [-8, -50], fF: [38, 0], fB: [-44, 0], spear: 1, sa: -140, sg: 54, sb: 14, sbw: 1, glow: 0.3 },
  rpDiag: { hip: [12, -70], ln: 22, hd: 0, hF: [60, 14], fF: [56, 0], fB: [-46, 0], spear: 1, sa: 36, sg: 56, sb: 14, sbw: 1, glow: 0.8 },
  // chutes
  rpChamber: { hip: [-4, -88], ln: -6, hd: 0, hF: [28, 14], hB: [-12, 24], fF: [30, -50], fB: [-10, 0] },
  rpCraneW: { hip: [-6, -84], ln: -6, hd: 0, hF: [20, 28], hB: [-14, 24], fF: [26, -44], fB: [-14, 0] },
  rpSideKick: { hip: [10, -88], ln: -34, hd: 14, hF: [-6, 26], hB: [-24, 14], fF: [104, -74], fB: [-16, -6] },
  rpKickRiseW: { hip: [-2, -70], ln: 14, hd: 0, hF: [28, 26], hB: [-6, 30], fF: [36, 0], fB: [-36, 0] },
  rpCrescent: { hip: [6, -92], ln: -26, hd: -12, hF: [14, 20], hB: [-16, 18], fF: [70, -120], fB: [-10, -10] },
  rpBackKick: { hip: [6, -86], ln: 26, hd: 10, hF: [16, 26], hB: [-8, 30], fF: [24, 0], fB: [-102, -84] },
}));

const RN_SAYA_ARM = ['eB', 'hB', 'swTip'];   // a bainha com o antebraço (acerta colado)
const RN_FIST_ARM = ['sh', 'eF', 'hF'];      // estocada do pomo: do ombro ao punho

Object.assign(MOVES.ronin, {
  // desliza e o pomo estala à frente (do ombro ao punho: acerta mesmo colado)
  LF: {
    name: 'Estocada da Tsuka', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'rpStepW', 'o'], [6, { p: 'rpStep', gh: 0.7 }, 'snap'], [9, { p: 'rpStep', gh: 0.3 }], [15, { p: 'rpStep', hip: [12, -70], hF: [54, 20], gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 540], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 3, seg: RN_FIST_ARM, pad: 16, dmg: 38, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'tsuka', sfx: 'L' }],
    ev: [[3, 'rnStep']],
  },
  // desembainha e a bainha sobe pela frente até o céu: levanta o oponente
  LU: {
    name: 'Bainha ao Céu', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'rpSayaUpW', 'o'], [6, { p: 'rpSayaUp', hip: [4, -76], hB: [52, 4], swa: 16, gh: 0.7 }, 'snap'], [9, { p: 'rpSayaUp', gh: 0.6 }], [14, { p: 'rpSayaUp', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 150], [7, 0]],
    hits: [{ f: 6, n: 4, seg: RN_SAYA_ARM, pad: 17, dmg: 38, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'saya', sfx: 'K' }],
    ev: [[3, 'iaiDraw']],
  },
  // a bainha estala nas canelas
  LD: {
    name: 'Bainha nas Canelas', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'rpSayaLowW', 'o'], [6, { p: 'rpSayaLow', gh: 0.7 }, 'snap'], [9, 'rpSayaLow'], [15, { p: 'rpSayaLowW', swa: 60 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: RN_SAYA_ARM, pad: 17, dmg: 36, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'saya', sfx: 'K' }],
    ev: [[3, 'iaiDraw']],
  },
  // um corte curto de cima e só depois o salto para trás
  LB: {
    name: 'Recuo da Lâmina', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'rpBackCutW', 'o'], [5, { p: 'rpBackCut', gh: 0.8 }, 'snap'], [9, { p: 'rpBackCut', gh: 0.3 }], [14, { p: 'rpHopBack', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: RN_LINE, pad: 16, dmg: 34, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'cut', sfx: 'slash', mk: 1 }],
    ev: [[2, 'iaiDraw']],
  },
  // corte rasteiro: agachado, a ōdachi varre na altura dos joelhos e derruba
  HD: {
    name: 'Corte Rasteiro', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [7, { p: 'rpLowCutW', gh: 0.2 }, 'o'], [11, { p: 'rpLowCutW', hip: [-14, -52], glow: 1 }], [14, { p: 'rpLowCut', gh: 1 }, 'snap'], [18, { p: 'rpLowCut', gh: 0.3 }], [28, { p: 'rpLowCut', hip: [8, -56], sa: -30, glow: 0.3 }], [40, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 260], [16, 0]],
    hits: [{ f: 14, n: 4, seg: RN_LINE, pad: 18, dmg: 90, stun: 24, bstun: 14, kb: [260, -300], kd: true, stop: 8, h: 'low', fx: 'cutBig', sfx: 'H', big: 1, g: 30, chip: 4, mk: 1 }],
    ev: [[7, 'iaiDraw'], [14, 'bladeArc']],
  },
  // corte giratório: o corpo inteiro gira com a ōdachi estendida (quica na parede)
  HB: {
    name: 'Corte Giratório', s: 15, a: 5, r: 18,
    anim: [
      [0, 'ready'], [6, { p: 'rpSpinW', turn: 0, gh: 0.2 }, 'o'], [10, { p: 'rpSpinBack', turn: 0.6, sa: 150, glow: 0.8 }, 'i2'], [13, { p: 'rpSpin', turn: 1.3, sa: 60, gh: 0.8 }],
      [15, { p: 'rpSpin', turn: 2, sa: -6, gh: 1 }, 'o'], [20, { p: 'rpSpin', turn: 2, sa: -52, gh: 0.4 }], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 160], [17, 80], [21, 0]],
    hits: [{ f: 15, n: 5, seg: RN_LINE, pad: 18, dmg: 92, stun: 26, bstun: 16, kb: [740, -260], wb: true, stop: 9, h: 'mid', fx: 'cutBig', sfx: 'H', big: 1, chip: 4, mk: 2 }],
    ev: [[6, 'iaiDraw'], [13, 'bladeArc']],
  },
  // chute lateral avançando; empurra no chão (o oponente fica de pé)
  KF: {
    name: 'Chute Avançado', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'rpCraneW', 'o'], [7, { p: 'rpSideKick', gh: 0.8 }, 'snap'], [13, { p: 'rpSideKick', gh: 0.3 }], [21, { p: 'rpCraneW', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 100], [6, 380], [12, 160], [16, 0]],
    hits: [{ f: 7, n: 6, seg: ['hip', 'kF', 'fF'], pad: 20, dmg: 60, stun: 24, bstun: 14, kb: [560, 0], stop: 6, h: 'mid', fx: 'hit', sfx: 'K', big: 1 }],
  },
  // chute crescente: o pé passa pela frente do peito e sobe, levando o oponente (pule para perseguir)
  KU: {
    name: 'Chute Crescente', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'rpKickRiseW', 'o'], [8, { p: 'rpCrescent', fF: [92, -84], gh: 0.8 }, 'snap'], [12, { p: 'rpCrescent', fF: [40, -160], gh: 0.4 }], [20, { p: 'rFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -740, 60]],
    hits: [{ f: 8, n: 5, seg: RN_LEG, pad: 22, dmg: 56, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'hit', sfx: 'K', big: 1 }],
    jc: true, cw: [8, 26],
  },
  // coice girando de costas: empurra no chão
  KB: {
    name: 'Coice do Rōnin', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'rpChamber', turn: 0.5 }, 'i2'], [9, { p: 'rpBackKick', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'rpBackKick', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: RN_HEEL, pad: 20, dmg: 60, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'hit', sfx: 'K', big: 1 }],
  },
  // iai em série: três desembainhes com o clique da bainha entre eles, cada um mais rápido que o
  // anterior (uma marca cada); uma pausa imóvel com a mão no cabo; o iai que sobe do agachamento e
  // lança (duas marcas); e, de costas para o oponente, o noto lento — no clique, tudo floresce
  LC: {
    name: 'Iai em Série: Sete Pétalas', s: 3, a: 28, r: 27, multi: true,
    anim: [
      [0, 'rSaya'], [1, { p: 'rIaiW', gh: 0.2 }, 'o'],
      [3, { p: 'rIai', gh: 1 }, 'snap'], [5, { p: 'rIaiEnd', gh: 0.4 }],
      [7, { p: 'rIaiW', hip: [-12, -68] }, 'o'], [9, { p: 'rIai', hip: [30, -62], hF: [72, 2], sa: 8, gh: 1 }, 'snap'],
      [11, { p: 'rIaiW', hip: [-8, -66] }, 'o'], [13, { p: 'rIai', hip: [32, -64], sa: -16, gh: 1 }, 'snap'],
      [15, { p: 'rsXSheath', gh: 0.2 }, 'o'], [22, { p: 'rsXSheath', hd: 14, glow: 1 }, 'sine'],
      [24, { p: 'rsMoonW', glow: 1 }, 'o'], [27, { p: 'rsMoonHit', hF: [60, -6], sa: -26, gh: 1, glow: 1 }, 'snap'], [31, { p: 'rsMoonTop', gh: 0.6 }],
      [36, { p: 'rVicFlick', gh: 0.3 }, 'snap'], [42, { p: 'rsXNoto', turn: 1, glow: 0.4 }, 'o'], [48, { p: 'rsXClick', turn: 1, glow: 0.6 }, 'snap'],
      [52, { p: 'rsXClick', turn: 1, hd: 22 }], [58, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 260], [4, 40], [8, 260], [10, 40], [12, 260], [14, 0], [24, 0], [26, 180], [29, 0]],
    hits: [
      { f: 3, n: 2, seg: RN_LINE, pad: 16, dmg: 18, stun: 22, bstun: 9, kb: [90, 0], stop: 3, h: 'mid', fx: 'cut', sfx: 'slash', mk: 1 },
      { f: 9, n: 2, seg: RN_LINE, pad: 16, dmg: 18, stun: 22, bstun: 9, kb: [90, 0], stop: 3, h: 'mid', fx: 'cut', sfx: 'slash', mk: 1 },
      { f: 13, n: 2, seg: RN_LINE, pad: 16, dmg: 19, stun: 26, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'cut', sfx: 'slash', mk: 1 },
      { f: 27, n: 4, seg: RN_LINE, pad: 20, dmg: 57, stun: 36, bstun: 16, kb: [300, -860], akb: [300, -860], stop: 10, h: 'mid', fx: 'cutHuge', sfx: 'H', big: 2, mk: 2 },
    ],
    ev: [[1, 'iaiDraw'], [3, 'iaiFlash'], [9, 'iaiFlash'], [13, 'iaiFlash'], [15, 'rnStill'], [27, 'iaiFlash']],
    bloom: 48,
    cancel: ['X'], cw: [28, 50],
  },
});

// rotas novas da IA (as sequências entram sozinhas); o plano e o alcance continuam os da base
AI_PLUS.ronin = {
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF', 'HF', 'SN'], antiAir: ['HU', 'LU', 'KU', 'SU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'L2', 'LC'], ['L1', 'L2', 'L3', 'SD'], ['L1', 'L2', 'SN'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'SU'], ['K', 'KU', 'J', 'JL', 'JK'], ['LB', 'SD'], ['HD', 'SD'], ['HB'], ['L1', 'L2', 'HU', 'J', 'JS', 'JSD']],
};
