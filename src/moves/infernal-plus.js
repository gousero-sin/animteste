// Carcereiro do Inferno — golpes por direção e combo fluido. O gancho açoita avançando, sobe pela
// frente até o céu, estala nas canelas e recua; a bola de ferro abre o chão em brasa; o corpo inteiro
// gira com as duas correntes abertas. Bota pesada: chute lateral, crescente e coice girando.
// O combo fluido é o Tormento Sem Fim: gancho, bola, gancho de revés, bola do alto, X e o chicote final.
'use strict';

Object.assign(CHAR_DEFS.infernal.poses, ifPoses({
  // passo acorrentado: desliza e o gancho estala reto
  jPStepW: { hip: [-14, -72], ln: -4, hd: 2, hF: [-10, -26], hB: [14, 28], fF: [34, 0], fB: [-48, 0], cl: 64, ca: -160 },
  jPStep: { hip: [18, -66], ln: 22, hd: -6, hF: [70, -2], hB: [-16, 30], fF: [64, 0], fB: [-44, 0], cl: 150, ca: -2 },
  // o gancho sobe pela frente até o céu
  jPUpW: { hip: [-4, -62], ln: 22, hd: 2, hF: [32, 26], hB: [6, 36], fF: [42, 0], fB: [-40, 0], cl: 70, ca: 120 },
  jPUpMid: { hip: [6, -74], ln: 6, hd: -6, hF: [56, -10], hB: [-10, 28], fF: [46, 0], fB: [-40, 0], cl: 140, ca: -30 },
  jPUpHigh: { hip: [8, -82], ln: -4, hd: -14, hF: [34, -52], hB: [-12, 24], fF: [42, 0], fB: [-36, 0], cl: 140, ca: -82 },
  // açoite rasteiro: agachado, o gancho corre rente ao chão
  jPLowW: { hip: [-8, -58], ln: 24, hd: 2, hF: [16, 28], hB: [4, 38], fF: [40, 0], fB: [-46, 0], cl: 64, ca: 170 },
  jPLow: { hip: [10, -48], ln: 34, hd: -10, hF: [62, 34], hB: [6, 40], fF: [58, 0], fB: [-54, 0], cl: 150, ca: 16 },
  // recuo do grilhão: o gancho desce de cima e só depois ele salta para trás
  jPBackW: { hip: [-4, -80], ln: -8, hd: 2, hF: [20, -40], hB: [10, 26], fF: [40, 0], fB: [-40, 0], cl: 70, ca: -112 },
  jPBack: { hip: [-10, -74], ln: 10, hd: -4, hF: [58, -4], hB: [-10, 28], fF: [34, 0], fB: [-50, 0], cl: 140, ca: 6, glow: 0.4 },
  jPHopBack: { hip: [-24, -84], ln: -14, hd: 6, hF: [36, 6], hB: [-20, 18], fF: [20, -14], fB: [-40, -10] },
  // gancho de revés: a mão cruza o peito e o gancho volta estalando
  jPBackhandW: { hip: [-6, -76], ln: 4, hd: 2, hF: [-12, -6], hB: [14, 28], fF: [38, 0], fB: [-42, 0], cl: 80, ca: 160 },
  jPBackhand: { hip: [10, -74], ln: 18, hd: -4, hF: [60, -16], hB: [-12, 28], fF: [52, 0], fB: [-44, 0], cl: 150, ca: -10, glow: 0.4 },
  // brasa no chão: a bola de ferro sobe e afunda o chão à frente
  jPQuakeW: { hip: [-6, -88], ln: -8, hd: -6, hF: [30, 8], hB: [12, -60], fF: [38, 0], fB: [-40, 0], bl: 70, ba: -110, glow: 0.6 },
  jPQuake: { hip: [8, -50], ln: 30, hd: 6, hF: [30, 30], hB: [58, 30], fF: [50, 0], fB: [-44, 0], bl: 142, ba: 34, glow: 1 },
  // giro do carcereiro: o corpo inteiro gira com o gancho e a bola abertos
  jPSpinW: { hip: [-10, -76], ln: -6, hd: 4, hF: [-12, 10], hB: [-24, 18], fF: [36, 0], fB: [-46, 0], cl: 90, ca: 170, bl: 80, ba: 180 },
  jPSpin: { hip: [10, -72], ln: 14, hd: -4, hF: [66, -10], hB: [50, 6], fF: [52, 0], fB: [-46, 0], cl: 180, ca: -4, bl: 140, ba: 10, glow: 0.6 },
  // chutes da bota pesada
  jPChamber: { hip: [-4, -88], ln: -6, hd: 0, hF: [28, 14], hB: [-12, 24], fF: [30, -50], fB: [-10, 0] },
  jPCraneW: { hip: [-6, -84], ln: -6, hd: 0, hF: [20, 28], hB: [-14, 24], fF: [26, -44], fB: [-14, 0] },
  jPSideKick: { hip: [10, -88], ln: -34, hd: 14, hF: [-6, 26], hB: [-24, 14], fF: [104, -74], fB: [-16, -6] },
  jPKickRiseW: { hip: [-2, -70], ln: 14, hd: 0, hF: [28, 26], hB: [-6, 30], fF: [36, 0], fB: [-36, 0] },
  jPCrescent: { hip: [6, -92], ln: -26, hd: -12, hF: [14, 20], hB: [-16, 18], fF: [70, -120], fB: [-10, -10] },
  jPBackKick: { hip: [6, -86], ln: 26, hd: 10, hF: [16, 26], hB: [-8, 30], fF: [24, 0], fB: [-102, -84] },
}));

Object.assign(MOVES.infernal, {
  // desliza e o gancho estala à frente (do ombro ao gancho: acerta mesmo colado)
  LF: {
    name: 'Passo Acorrentado', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [4, 'jPStepW', 'o'], [7, { p: 'jPStep', gh: 0.7 }, 'snap'], [10, { p: 'jPStep', gh: 0.3 }], [16, { p: 'jPStep', hip: [12, -70], cl: 110, ca: 34, gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [4, 540], [9, 200], [12, 0]],
    hits: [{ f: 7, n: 3, seg: IF_HOOK, pad: 15, dmg: 38, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'hellChain', sfx: 'chainHit' }],
    ev: [[4, 'emberStep']],
  },
  // o gancho sobe pela frente do peito até o céu: levanta o oponente
  LU: {
    name: 'Açoite ao Céu', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'jPUpW', 'o'], [6, { p: 'jPUpMid', gh: 0.7 }, 'snap'], [9, { p: 'jPUpHigh', gh: 0.6 }], [14, { p: 'jPUpHigh', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 150], [7, 0]],
    hits: [{ f: 6, n: 4, seg: IF_HOOK, pad: 16, dmg: 36, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'hellChain', sfx: 'chainHit' }],
  },
  // o gancho estala nas canelas
  LD: {
    name: 'Açoite Rasteiro', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'jPLowW', 'o'], [6, { p: 'jPLow', gh: 0.7 }, 'snap'], [9, 'jPLow'], [15, { p: 'jPLowW', cl: 90, ca: 60 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: IF_HOOK, pad: 15, dmg: 34, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'hellChain', sfx: 'chainHit' }],
  },
  // o gancho desce de cima e só depois o carcereiro salta para trás
  LB: {
    name: 'Recuo do Grilhão', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'jPBackW', 'o'], [5, { p: 'jPBack', gh: 0.8 }, 'snap'], [9, { p: 'jPBack', gh: 0.3 }], [14, { p: 'jPHopBack', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: IF_HOOK, pad: 16, dmg: 34, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'hellChain', sfx: 'chainHit' }],
  },
  // a bola de ferro afunda o chão à frente: brasas sobem e derrubam
  HD: {
    name: 'Brasa no Chão', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [8, { p: 'jPQuakeW', glow: 0.6 }, 'o'], [14, { p: 'jPQuake', gh: 0.6 }, 'snap'], [18, { p: 'jPQuake', gh: 0.2 }], [28, { p: 'jPQuake', hip: [6, -60], glow: 0.3 }], [40, 'ready', 'sine']],
    vel: [[0, 0], [8, 120], [14, 0]],
    hits: [{ f: 14, n: 4, seg: [IF_BALL, ['hip', 'kF', 'fF']], pad: 18, dmg: 64, stun: 24, bstun: 14, kb: [260, -300], kd: true, stop: 7, h: 'low', fx: 'hellBig', sfx: 'H', big: 1, g: 30 }],
    ev: [[14, 'emberQuake']],
  },
  // giro do corpo inteiro com o gancho e a bola abertos (quica na parede)
  HB: {
    name: 'Giro do Carcereiro', s: 16, a: 5, r: 17,
    anim: [
      [0, 'ready'], [6, { p: 'jPSpinW', turn: 0 }, 'o'], [10, { p: 'jPSpinW', turn: 0.6 }, 'i2'], [14, { p: 'jPSpin', turn: 1.3, gh: 0.8 }],
      [17, { p: 'jPSpin', turn: 2, gh: 1 }, 'o'], [21, { p: 'jPSpin', turn: 2, ca: 30, ba: 40, gh: 0.4 }], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 160], [18, 80], [22, 0]],
    hits: [{ f: 16, n: 5, seg: [IF_HOOK, IF_BALLC], pad: 18, dmg: 78, stun: 26, bstun: 16, kb: [720, -260], wb: true, stop: 8, h: 'mid', fx: 'hellBig', sfx: 'H', big: 1 }],
    ev: [[14, 'chainTrail']],
  },
  // chute lateral avançando com a bota; empurra no chão (o oponente fica de pé)
  KF: {
    name: 'Bota Avançada', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'jPCraneW', 'o'], [7, { p: 'jPSideKick', gh: 0.8 }, 'snap'], [13, { p: 'jPSideKick', gh: 0.3 }], [21, { p: 'jPCraneW', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 100], [6, 380], [12, 160], [16, 0]],
    hits: [{ f: 7, n: 6, seg: ['hip', 'kF', 'fF'], pad: 20, dmg: 60, stun: 24, bstun: 14, kb: [560, 0], stop: 6, h: 'mid', fx: 'hell', sfx: 'K', big: 1 }],
  },
  // chute crescente: o pé passa pela frente do peito e sobe, levando o oponente (pule para perseguir)
  KU: {
    name: 'Chute Crescente', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'jPKickRiseW', 'o'], [8, { p: 'jPCrescent', fF: [92, -84], gh: 0.8 }, 'snap'], [12, { p: 'jPCrescent', fF: [40, -160], gh: 0.4 }], [20, { p: 'jFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -740, 60]],
    hits: [{ f: 8, n: 5, seg: IF_LEG, pad: 22, dmg: 56, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'hellBig', sfx: 'K', big: 1 }],
    jc: true, cw: [8, 26],
  },
  // coice girando de costas: empurra no chão (o oponente fica de pé para a fisgada)
  KB: {
    name: 'Coice do Condenado', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'jPChamber', turn: 0.5 }, 'i2'], [9, { p: 'jPBackKick', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'jPBackKick', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: ['kB', 'fB'], pad: 20, dmg: 60, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'hell', sfx: 'K', big: 1 }],
  },
  // combo fluido: gancho, bola, gancho de revés, bola do alto, o X das duas correntes e o chicote em brasa
  // combo fluido: a corrente desenha um oito no ar (alto, baixo, bola por dentro); o gancho fisga o peito, as duas mãos
  // o trazem até a bola, à queima-roupa, e ele voa preso: no fim da corrente, ricocheteia
  LC: {
    name: 'Oito do Carrasco', s: 4, a: 32, r: 16, multi: true,
    anim: [
      [0, 'jBall'], [2, { p: 'jeEightOver', ca: -200, gh: 0.2 }, 'o'], [4, { p: 'jeEightHi', gh: 0.8 }, 'snap'],
      [7, { p: 'jeEightOver', ca: -300, gh: 0.3 }, 'i2'], [9, { p: 'jeEightUnder', ca: -210, gh: 0.3 }, 'l'], [11, { p: 'jeEightLo', ca: -346, gh: 0.8 }, 'snap'],
      [14, { p: 'jBallW', gh: 0.2 }, 'o'], [17, { p: 'jBall', gh: 0.8 }, 'snap'],
      [20, { p: 'jPBackhandW', gh: 0.2 }, 'o'], [22, { p: 'jeCast', gh: 0.8 }, 'snap'],
      [26, { p: 'jeReel', gh: 0.5 }, 'o'], [30, { p: 'jeReel', hip: [-22, -70] }],
      [32, { p: 'jeGutW', gh: 0.3 }, 'o'], [35, { p: 'jeGut', gh: 1 }, 'snap'], [40, { p: 'jeGut', gh: 0.4 }], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 60], [20, 60], [22, 0], [31, 0], [33, 300], [36, 0]],
    script(M, F, O, f) { ifGrip(M, F, O, f, 22, 34, 0.42); },
    hits: [
      { f: 4, n: 2, seg: IF_HOOK, pad: 16, dmg: 20, stun: 18, bstun: 9, kb: [50, 0], stop: 3, h: 'mid', fx: 'hellChain', sfx: 'chainHit' },
      { f: 11, n: 2, seg: IF_HOOK, pad: 18, dmg: 20, stun: 20, bstun: 9, kb: [50, 0], stop: 3, h: 'low', fx: 'hellChain', sfx: 'chainHit' },
      { f: 17, n: 2, seg: IF_BALL, pad: 18, dmg: 20, stun: 22, bstun: 10, kb: [50, 0], stop: 3, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 22, n: 3, seg: IF_HOOK, pad: 20, dmg: 20, stun: 34, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'hellChain', sfx: 'chainHit' },
      { f: 35, n: 4, seg: IF_BALL, pad: 24, dmg: 52, stun: 34, bstun: 16, kb: [860, -420], akb: [860, -460], wb: true, bind: 130, stop: 10, h: 'mid', fx: 'hellHuge', sfx: 'H', big: 2 },
    ],
    ev: [[2, 'chainTrail'], [9, 'chainSwing'], [22, 'ifTug'], [35, 'ifFinishBall']],
    cancel: ['X'], cw: [36, 46],
  },
});

// rotas novas da IA (as sequências entram sozinhas); o plano e o alcance continuam os da base
AI_PLUS.infernal = {
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF', 'HF'], antiAir: ['HU', 'LU', 'KU', 'SU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'L2', 'LC'], ['L1', 'L2', 'L3'], ['L1', 'L2', 'SN'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'SU'], ['K', 'KU', 'J', 'JL', 'JK'], ['LD', 'KB'], ['HD'], ['HB'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
};
