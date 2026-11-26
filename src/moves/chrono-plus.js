// Mestre das Horas — golpes por direção, aéreos ↓ e o combo fluido parado. O ponteiro estoca avançando,
// sobe das seis à uma, varre rasteiro e dá um corte curto antes do passo atrás; o pesado baixo é o Peso
// da Hora e o giro é do contrapeso; chutes de passo, crescente e coice. O combo fluido parado é a
// Doze Badaladas: uma volta inteira no mostrador (três, seis, nove), o eco da primeira hora e o meio-dia.
'use strict';

Object.assign(CHAR_DEFS.chrono.poses, chPoses({
  // estocada de passo: desliza com a mão perto do contrapeso e o ponteiro sai reto
  chStepW: { hip: [-14, -72], ln: -4, hd: 2, hF: [2, 2], hB: [18, -8], fF: [34, 0], fB: [-48, 0], sa: -2, sg: 44, glow: 0.2 },
  chStep: { hip: [18, -66], ln: 22, hd: -6, hF: [60, -4], hB: [-18, 26], fF: [64, 0], fB: [-44, 0], sa: 0, sg: 44, glow: 0.6 },
  // subida curta: das seis à uma
  chUpW: { hip: [-4, -62], ln: 20, hd: 2, hF: [30, 24], hB: [-14, 32], fF: [42, 0], fB: [-40, 0], sa: 72, sg: 58, glow: 0.2 },
  chUp: { hip: [8, -78], ln: 2, hd: -12, hF: [56, -18], hB: [-22, 24], fF: [44, 0], fB: [-36, 0], sa: -36, sg: 58, glow: 0.6 },
  chUpEnd: { hip: [6, -84], ln: -4, hd: -14, hF: [36, -44], hB: [-22, 20], fF: [42, 0], fB: [-34, 0], sa: -80, sg: 58 },
  // varrida rasteira: agachado, o ponteiro corre na altura dos joelhos
  chLowW: { hip: [-8, -58], ln: 22, hd: 2, hF: [-12, 18], hB: [14, 26], fF: [40, 0], fB: [-46, 0], sa: 166, sg: 58, glow: 0.2 },
  chLow: { hip: [12, -48], ln: 34, hd: -8, hF: [58, 30], hB: [-14, 34], fF: [58, 0], fB: [-54, 0], sa: 8, sg: 58, glow: 0.6 },
  // corte curto antes do passo atrás
  chBackCutW: { hip: [-4, -80], ln: -8, hd: 2, hF: [12, -48], hB: [-20, 26], fF: [40, 0], fB: [-40, 0], sa: -124, sg: 58 },
  chBackCut: { hip: [-8, -74], ln: 10, hd: -4, hF: [56, 2], hB: [-24, 26], fF: [34, 0], fB: [-50, 0], sa: 12, sg: 58, glow: 0.4 },
  chHopBack: { hip: [-24, -84], ln: -14, hd: 6, hF: [38, -6], hB: [-20, 24], fF: [20, -14], fB: [-40, -10], sa: -64, sg: 96 },
  // peso da hora: em duas mãos, varre baixo com o corpo atrás
  chHeavyLowW: { hip: [-10, -56], ln: 20, hd: 2, hF: [-22, 20], fF: [40, 0], fB: [-50, 0], sa: 188, sg: 58, sb: 18, sbw: 1, glow: 0.5 },
  chHeavyLow: { hip: [14, -46], ln: 34, hd: -8, hF: [60, 30], fF: [60, 0], fB: [-54, 0], sa: 10, sg: 58, sb: 18, sbw: 1, glow: 1 },
  // giro do contrapeso: o corpo inteiro gira, o ponteiro estendido
  chSpinW: { hip: [-10, -76], ln: -6, hd: 4, hF: [-8, 8], fF: [36, 0], fB: [-46, 0], sa: 180, sg: 58, sb: 18, sbw: 1, glow: 0.4 },
  chSpinBack: { hip: [2, -76], ln: 8, hd: -2, hF: [-54, -6], fF: [44, 0], fB: [-42, 0], sa: 180, sg: 52, sb: 16, sbw: 1, glow: 0.6 },
  chSpin: { hip: [10, -72], ln: 14, hd: -4, hF: [62, -10], fF: [52, 0], fB: [-46, 0], sa: -6, sg: 58, sb: 18, sbw: 1, glow: 1 },
  // chutes
  chChamber: { hip: [-4, -88], ln: -6, hd: 0, hF: [30, -2], hB: [-14, 26], fF: [30, -50], fB: [-10, 0], sa: -88, sg: 108 },
  chCraneW: { hip: [-6, -84], ln: -6, hd: 0, hF: [28, 6], hB: [-16, 24], fF: [26, -44], fB: [-14, 0], sa: -88, sg: 108 },
  chSideKick: { hip: [10, -88], ln: -34, hd: 14, hF: [-4, -10], hB: [-24, 18], fF: [104, -74], fB: [-16, -6], sa: -112, sg: 96 },
  chKickRiseW: { hip: [-2, -70], ln: 14, hd: 0, hF: [30, 12], hB: [-8, 30], fF: [36, 0], fB: [-36, 0], sa: -84, sg: 104 },
  chCrescent: { hip: [6, -92], ln: -26, hd: -12, hF: [18, -14], hB: [-18, 16], fF: [70, -120], fB: [-10, -10], sa: -100, sg: 100 },
  chBackKick: { hip: [6, -86], ln: 26, hd: 10, hF: [24, 6], hB: [-8, 30], fF: [24, 0], fB: [-102, -84], sa: -76, sg: 104 },
  // no ar, para baixo
  chAirLowW: { hip: [0, -90], ln: -6, hd: 0, hF: [26, -34], hB: [-20, 6], fF: [22, -34], fB: [-14, -18], sa: -66, sg: 58, glow: 0.2 },
  chAirLow: { hip: [0, -88], ln: 18, hd: 4, hF: [44, 26], hB: [-22, 2], fF: [26, -26], fB: [-20, -18], sa: 62, sg: 58, glow: 0.5 },
  chDiveKick: { hip: [0, -88], ln: -30, hd: 14, hF: [18, -40], hB: [-46, -10], fF: [60, 10], fB: [-20, -40], sa: -120, sg: 96 },
}));

Object.assign(MOVES.chrono, {
  // estocada de passo: desliza e o ponteiro sai reto
  LF: {
    name: 'Ponteiro Adiantado', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'chStepW', 'o'], [6, { p: 'chStep', gh: 0.7 }, 'snap'], [9, { p: 'chStep', gh: 0.3 }], [15, { p: 'chC3', hip: [12, -70], gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 520], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 3, seg: CH_LINE, pad: 15, dmg: 38, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'chCut', sfx: 'chCut' }],
    ev: [[3, 'chStepFx']],
  },
  // das seis à uma: a ponta sobe pela frente e levanta o oponente
  LU: {
    name: 'Sete ao Alto', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'chUpW', 'o'], [6, { p: 'chUp', gh: 0.8 }, 'snap'], [9, { p: 'chUpEnd', gh: 0.6 }], [14, { p: 'chUpEnd', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 4, seg: CH_LINE, pad: 18, dmg: 38, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'chCut', sfx: 'chCut' }],
    ev: [[3, 'chWhoosh']],
  },
  // varrida rasteira nas canelas
  LD: {
    name: 'Hora Rasteira', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'chLowW', 'o'], [6, { p: 'chLow', gh: 0.7 }, 'snap'], [9, 'chLow'], [15, { p: 'chLow', hip: [6, -56], sa: -10, glow: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CH_LINE, pad: 15, dmg: 36, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'chCut', sfx: 'chCut' }],
    ev: [[3, 'chWhoosh']],
  },
  // um corte curto e só depois o passo atrás
  LB: {
    name: 'Passo Atrasado', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'chBackCutW', 'o'], [5, { p: 'chBackCut', gh: 0.8 }, 'snap'], [9, { p: 'chBackCut', gh: 0.3 }], [14, { p: 'chHopBack', gh: 0.5 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: CH_LINE, pad: 15, dmg: 34, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'chCut', sfx: 'chCut' }],
    ev: [[2, 'chWhoosh']],
  },
  // peso da hora: em duas mãos, o ponteiro varre baixo com o corpo inteiro e derruba
  HD: {
    name: 'Peso da Hora', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [7, { p: 'chHeavyLowW', gh: 0.2 }, 'o'], [11, { p: 'chHeavyLowW', hip: [-14, -52], glow: 1 }], [14, { p: 'chHeavyLow', gh: 1 }, 'snap'], [18, { p: 'chHeavyLow', gh: 0.3 }], [28, { p: 'chHeavyLow', hip: [8, -56], sa: -30, glow: 0.3 }], [40, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 260], [16, 0]],
    hits: [{ f: 14, n: 4, seg: CH_LINE, pad: 18, dmg: 84, stun: 24, bstun: 14, kb: [260, -300], kd: true, stop: 8, h: 'low', fx: 'chCutBig', sfx: 'chCutBig', big: 1, g: 30, chip: 4 }],
    ev: [[7, 'chWhoosh']],
  },
  // giro do contrapeso: o corpo inteiro gira e o anel de trás vem antes da ponta (quica na parede)
  HB: {
    name: 'Giro do Contrapeso', s: 15, a: 5, r: 18,
    anim: [
      [0, 'ready'], [6, { p: 'chSpinW', turn: 0, gh: 0.2 }, 'o'], [10, { p: 'chSpinBack', turn: 0.6, sa: 150, glow: 0.8 }, 'i2'], [13, { p: 'chSpin', turn: 1.3, sa: 60, gh: 0.8 }],
      [15, { p: 'chSpin', turn: 2, sa: -6, gh: 1 }, 'o'], [20, { p: 'chSpin', turn: 2, sa: -52, gh: 0.4 }], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 160], [17, 80], [21, 0]],
    hits: [{ f: 15, n: 5, seg: CH_LINE, pad: 18, dmg: 86, stun: 26, bstun: 16, kb: [740, -260], wb: true, stop: 9, h: 'mid', fx: 'chGear', sfx: 'chGearHit', big: 1, chip: 4 }],
    ev: [[6, 'chWhoosh']],
  },
  // chute de passo: lateral avançando; empurra no chão
  KF: {
    name: 'Chute de Passo', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'chCraneW', 'o'], [7, { p: 'chSideKick', gh: 0.8 }, 'snap'], [13, { p: 'chSideKick', gh: 0.3 }], [21, { p: 'chCraneW', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 100], [6, 380], [12, 160], [16, 0]],
    hits: [{ f: 7, n: 6, seg: ['hip', 'kF', 'fF'], pad: 20, dmg: 58, stun: 24, bstun: 14, kb: [560, 0], stop: 6, h: 'mid', fx: 'chKick', sfx: 'K', big: 1 }],
  },
  // chute crescente: o pé sobe pela frente do peito e leva o oponente (pule para perseguir)
  KU: {
    name: 'Corda Crescente', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'chKickRiseW', 'o'], [8, { p: 'chCrescent', fF: [92, -84], gh: 0.8 }, 'snap'], [12, { p: 'chCrescent', fF: [40, -160], gh: 0.4 }], [20, { p: 'chFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -740, 60]],
    hits: [{ f: 8, n: 5, seg: CH_LEG, pad: 22, dmg: 54, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'chKick', sfx: 'K', big: 1 }],
    jc: true, cw: [8, 26],
  },
  // coice girando de costas: empurra no chão
  KB: {
    name: 'Coice de Trás do Tempo', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'chChamber', turn: 0.5 }, 'i2'], [9, { p: 'chBackKick', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'chBackKick', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: CH_HEEL, pad: 20, dmg: 58, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'chKick', sfx: 'K', big: 1 }],
  },

  // ---------- no ar, para baixo ----------
  JLD: {
    name: 'Seis no Ar', s: 5, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'chFall'], [3, 'chAirLowW', 'o'], [5, { p: 'chAirLow', gh: 0.7 }, 'snap'], [9, 'chAirLow'], [21, 'chFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: CH_LINE, pad: 18, dmg: 34, stun: 18, kb: [150, -100], akb: [120, 700], stop: 4, h: 'high', fx: 'chCut', sfx: 'chCut' }],
    cw: [5, 16], cancel: ['JK', 'JH', 'JS', 'JSD', 'X'],
  },
  JKD: {
    name: 'Bota que Cai', s: 7, a: 10, r: 12, air: true, landLag: 8, hitBounce: [180, 640],
    anim: [[0, 'chFall'], [4, 'chAirKickW', 'o'], [7, { p: 'chDiveKick', gh: 0.8 }, 'snap'], [17, 'chDiveKick'], [29, 'chFall', 'sine']],
    impulse: [[7, 1200, 240]],
    hits: [{ f: 7, n: 10, seg: CH_LEG, pad: 22, dmg: 46, stun: 20, bstun: 12, kb: [200, -100], akb: [200, 400], stop: 5, h: 'high', fx: 'chKick', sfx: 'K' }],
  },
  JHD: {
    name: 'Ponteiro Cravado', s: 11, a: 5, r: 15, air: true, landLag: 9,
    anim: [[0, 'chFall'], [6, { p: 'chDiveW', gh: 0.2 }, 'o'], [11, { p: 'chDive', gh: 1 }, 'snap'], [16, 'chDive'], [31, 'chFall', 'sine']],
    impulse: [[11, 900, 30]],
    hits: [{ f: 11, n: 5, seg: CH_LINE, pad: 20, dmg: 62, stun: 22, kb: [160, -240], akb: [120, 800], gb: true, stop: 8, h: 'high', fx: 'chCutBig', sfx: 'chCutBig', big: 1 }],
    ev: [[6, 'chWhoosh']],
  },

  // ---------- combo fluido parado ----------
  // doze badaladas: uma volta inteira no mostrador — três, seis, nove horas girando o corpo —, o eco da
  // primeira hora repete o corte enquanto ele ergue o ponteiro nas duas mãos, e o meio-dia lança alto
  LC: {
    name: 'Doze Badaladas', s: 3, a: 26, r: 26, multi: true,
    anim: [
      [0, 'chC6'], [1, { p: 'chC12', gh: 0.2 }, 'o'], [3, { p: 'chC3', gh: 1 }, 'snap'], [5, { p: 'chC45', gh: 0.4 }],
      [7, { p: 'chC6W', gh: 0.2 }, 'o'], [9, { p: 'chC6', gh: 1 }, 'snap'], [11, { p: 'chC6', gh: 0.4 }],
      [13, { p: 'chC9', turn: 0.7, gh: 0.5 }, 'i2'], [15, { p: 'chC3', turn: 2, sa: 8, gh: 1 }, 'o'], [17, { p: 'chC45', turn: 2, gh: 0.3 }],
      [20, { p: 'chNoonW', turn: 2, gh: 0.2, glow: 0.6 }, 'o'], [24, { p: 'chNoonTop', turn: 2, glow: 1 }, 'sine'], [27, { p: 'chNoon', turn: 2, sa: 12, gh: 1 }, 'snap'], [32, { p: 'chNoon', turn: 2, gh: 0.3 }],
      [44, { p: 'chPlant', turn: 2 }, 'o'], [55, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 240], [4, 40], [8, 240], [10, 40], [14, 200], [16, 0], [25, 0], [26, 180], [29, 0]],
    hits: [
      { f: 3, n: 2, seg: CH_LINE, pad: 15, dmg: 18, stun: 24, bstun: 9, kb: [80, 0], stop: 3, h: 'mid', fx: 'chCut', sfx: 'chCut' },
      { f: 9, n: 2, seg: CH_LINE, pad: 15, dmg: 18, stun: 24, bstun: 9, kb: [80, 0], stop: 3, h: 'mid', fx: 'chCut', sfx: 'chCut' },
      { f: 15, n: 2, seg: CH_LINE, pad: 15, dmg: 20, stun: 28, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'chCut', sfx: 'chCut' },
      { f: 27, n: 4, seg: CH_LINE, pad: 20, dmg: 54, stun: 36, bstun: 16, kb: [300, -860], akb: [300, -860], stop: 10, h: 'high', fx: 'chCutHuge', sfx: 'chCutBig', big: 2 },
    ],
    eco: { 0: { delay: 18, dmg: 14, stun: 26, kb: [40, 0], fx: 'chEcho' } },
    ev: [[1, 'chWhoosh'], [7, 'chWhoosh'], [13, 'chWhoosh'], [20, 'chWhoosh'], [27, 'chBellHit']],
    cancel: ['X'], cw: [28, 50],
  },
});

// rotas novas da IA (as sequências entram sozinhas); o plano e o alcance continuam os da base
AI_PLUS.chrono = {
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF', 'HF'], antiAir: ['SU', 'HU', 'LU', 'KU'],
};
