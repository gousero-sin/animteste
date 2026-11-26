// Pulsara, a Estrela Giratória — golpes por direção, o Arabesque de Costas, os aéreos ↓ e o combo fluido neutro (Três
// Voltas). Bailarina: todo golpe sai de uma posição de balé, e toda volta fecha os braços no meio e abre para frear.
'use strict';

Object.assign(CHAR_DEFS.pulsar.poses, plsPoses({
  // chassé: o pé de trás persegue o da frente e a mão entra reta no fim do deslize
  plsChasseW: { hip: [-12, -74], ln: 4, hd: 4, hF: [10, -4], hB: [-34, 6], fF: [30, 0], fB: [-40, 0] },
  plsChasse: { hip: [24, -78], ln: 22, hd: -8, hF: [62, -14], hB: [-52, -12], fF: [64, 0], fB: [-34, -8], glow: 0.4 },
  plsChasseEnd: { hip: [18, -80], ln: 14, hd: -4, hF: [52, -8], hB: [-46, -6], fF: [56, 0], fB: [-30, 0] },
  // braço em coroa: a mão vem de baixo e sobe por cima da cabeça
  plsCrownW: { hip: [-4, -66], ln: 14, hd: 6, hF: [30, 26], hB: [-26, 10], fF: [28, 0], fB: [-26, 0] },
  plsCrown: { hip: [10, -94], ln: -2, hd: -14, hF: [50, -38], hB: [-44, -20], fF: [18, 0], fB: [-14, -4], glow: 0.5 },
  plsCrownTop: { hip: [4, -96], ln: -10, hd: -18, hF: [10, -63], hB: [-44, -24], fF: [14, 0], fB: [-12, -6] },
  // toque de ponta: desce no plié e a ponta do pé risca reta rente ao chão
  plsToeW: { hip: [-6, -66], ln: 10, hd: 4, hF: [30, -24], hB: [-36, -18], fF: [14, -14], fB: [-24, 0] },
  plsToe: { hip: [-4, -68], ln: 2, hd: 4, hF: [36, -30], hB: [-46, -24], fF: [92, -6], fB: [-26, 0], glow: 0.3 },
  // meia pirueta: meia volta; de costas, o dorso da mão de trás bate e ela recua leve
  plsHalfTurn: { hip: [0, -88], ln: -8, hd: 4, hF: [14, -10], hB: [-58, -20], fF: [8, 0], fB: [-6, -8], aux: 2 },
  plsDrift: { hip: [-20, -92], ln: -12, hd: 6, hF: [40, -20], hB: [-36, -26], fF: [10, -16], fB: [-34, -12] },
  // tesoura: pula trocando as pernas; a de trás passa por baixo e acerta na frente
  plsScissorW: { hip: [-6, -90], ln: -6, hd: 2, hF: [30, -30], hB: [-40, -26], fF: [40, -40], fB: [-10, 0] },
  plsScissorK: { hip: [8, -96], ln: -16, hd: 8, hF: [36, -40], hB: [-44, -30], fF: [-30, -30], fB: [92, -70], glow: 0.4 },
  // joelho em passé: sobe na ponta e o joelho estoura para cima
  plsPasseW: { hip: [-2, -66], ln: 14, hd: 2, hF: [26, 16], hB: [-20, 18], fF: [28, 0], fB: [-26, 0], aux: 1 },
  plsPasseKnee: { hip: [4, -98], ln: -14, hd: -8, hF: [30, -50], hB: [-40, -40], fF: [44, -64], fB: [-4, 0], aux: 1, glow: 0.4 },
  // coice em attitude: vira de costas e a perna de trás sobe dobrada até o alto
  plsAttW: { hip: [-2, -88], ln: -4, hd: 2, hF: [26, -30], hB: [-30, -20], fF: [8, 0], fB: [-20, -30] },
  plsAttKick: { hip: [-4, -86], ln: 20, hd: 8, hF: [30, -40], hB: [-20, -50], fF: [8, 0], fB: [-88, -56], glow: 0.4 },
  // arabesque de costas: de costas, a perna de trás varre em arco alto e engancha
  plsArabKickW: { hip: [-6, -86], ln: 6, hd: -2, hF: [40, -30], hB: [-40, -24], fF: [10, 0], fB: [-40, -6] },
  plsArabKick: { hip: [-8, -84], ln: 30, hd: -12, hF: [44, -30], hB: [52, -20], fF: [4, 0], fB: [-88, -50], glow: 0.8 },
  plsArabHook: { hip: [-4, -86], ln: 12, hd: -6, hF: [46, -36], hB: [36, -24], fF: [6, 0], fB: [-50, -20], glow: 0.4 },
  // no ar ↓
  plsAirToeW: { hip: [0, -90], ln: 6, hd: 2, hF: [30, -40], hB: [-30, -40], fF: [10, -30], fB: [-10, -30] },
  plsAirToe: { hip: [0, -90], ln: -10, hd: 8, hF: [34, -44], hB: [-34, -40], fF: [40, 8], fB: [-10, -30], glow: 0.4 },
  plsDiveW: { hip: [0, -92], ln: -14, hd: -8, hF: [26, -56], hB: [-20, -54], fF: [14, -40], fB: [-12, -26], glow: 0.6 },
  plsDive: { hip: [0, -86], ln: 34, hd: 6, hF: [-30, -40], hB: [-46, -30], fF: [62, 26], fB: [52, 20], glow: 1 },
  plsCompassW: { hip: [0, -90], ln: -14, hd: 4, hF: [30, -40], hB: [-40, -30], fF: [30, -150], fB: [-20, -40] },
  plsCompass: { hip: [0, -90], ln: 18, hd: 4, hF: [30, -40], hB: [-40, -30], fF: [62, 20], fB: [-30, -50], glow: 0.5 },
}));

Object.assign(MOVES.pulsar, {
  LF: {
    name: 'Chassé', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'plsChasseW', 'o'], [6, { p: 'plsChasse', gh: 0.6 }, 'snap'], [9, { p: 'plsChasse', gh: 0.3 }], [15, { p: 'plsChasseEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 210], [11, 0]],
    hits: [{ f: 6, n: 3, seg: PLS_ARM, pad: 19, dmg: 34, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'plsTap', sfx: 'plsSnap' }],
    ev: [[3, 'plsSlideFx']],
  },
  LU: {
    name: 'Braço em Coroa', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'plsCrownW', 'o'], [6, { p: 'plsCrown', gh: 0.6 }, 'snap'], [9, { p: 'plsCrownTop', gh: 0.5 }], [14, { p: 'plsCrownTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [7, 0]],
    hits: [{ f: 6, n: 4, seg: PLS_ARM, pad: 22, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'plsUp', sfx: 'plsSnap' }],
    ev: [[6, 'plsRiseFx']],
  },
  LD: {
    name: 'Toque de Ponta', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'plsToeW', 'o'], [5, { p: 'plsToe', gh: 0.6 }, 'snap'], [8, 'plsToe'], [13, 'plsToeW', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [7, 0]],
    hits: [{ f: 5, n: 3, seg: PLS_LEG, pad: 18, dmg: 30, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'plsTap', sfx: 'plsSnap' }],
    ev: [[5, 'plsFloorArc']],
  },
  LB: {
    name: 'Meia Pirueta', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, { p: 'plsClosed', turn: 0.5 }, 'i2'], [5, { p: 'plsHalfTurn', turn: 1, gh: 0.7 }, 'snap'], [9, { p: 'plsHalfTurn', turn: 1, gh: 0.3 }], [15, { p: 'plsDrift', turn: 2, gh: 0 }, 'o'], [24, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [2, 320], [5, 120], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: PLS_BACK, pad: 20, dmg: 32, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'plsTap', sfx: 'plsSnap' }],
    ev: [[2, 'plsSpinFx']],
  },
  // arabesque de costas: de costas, a perna de trás sobe em arco e traz o oponente para perto
  HB: {
    name: 'Arabesque de Costas', s: 14, a: 5, r: 20,
    anim: [[0, 'ready'], [6, { p: 'plsArabKickW', turn: 0.4, gh: 0.2 }, 'o'], [11, { p: 'plsArabKickW', turn: 0.9, gh: 0.4 }, 'i2'], [14, { p: 'plsArabKick', turn: 1, gh: 1 }, 'snap'], [19, { p: 'plsArabKick', turn: 1, gh: 0.5 }], [27, { p: 'plsArabHook', turn: 1.5 }, 'o'], [39, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [8, 200], [14, 60], [16, 0]],
    hits: [{ f: 14, n: 5, seg: PLS_HEEL_HIP, pad: 24, dmg: 66, stun: 34, bstun: 16, kb: [0, 0], pullTo: 96, stop: 9, h: 'mid', fx: 'plsKick', sfx: 'plsKickHit', big: 1, chip: 3 }],
    ev: [[11, 'plsKickArc'], [14, 'plsHookFx']],
  },
  KF: {
    name: 'Tesoura', s: 7, a: 5, r: 17,
    anim: [[0, 'ready'], [3, 'plsScissorW', 'o'], [7, { p: 'plsScissorK', gh: 0.7 }, 'snap'], [12, { p: 'plsScissorK', gh: 0.3 }], [20, { p: 'plsLand', gh: 0 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 120], [6, 380], [12, 140], [16, 0]],
    hits: [{ f: 7, n: 5, seg: PLS_HEEL_HIP, pad: 21, dmg: 56, stun: 24, bstun: 14, kb: [540, 0], stop: 6, h: 'mid', fx: 'plsKick', sfx: 'plsKickHit', big: 1 }],
    ev: [[7, 'plsKickArc']],
  },
  KU: {
    name: 'Joelho em Passé', s: 8, a: 5, r: 20,
    anim: [[0, 'ready'], [4, { p: 'plsPasseW', sq: 0.92 }, 'o'], [8, { p: 'plsPasseKnee', gh: 0.7, sq: 1.05 }, 'snap'], [12, { p: 'plsPasseKnee', gh: 0.4 }], [20, { p: 'plsPointe', gh: 0 }, 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [3, 600], [8, 260], [11, 0]],
    hits: [{ f: 8, n: 5, seg: PLS_LEG_HIP, pad: 24, dmg: 52, stun: 30, kb: [70, -1080], akb: [70, -1040], stop: 6, h: 'mid', fx: 'plsKick', sfx: 'plsKickHit', big: 1 }],
    ev: [[8, 'plsRiseFx']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice em Attitude', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'plsAttW', turn: 0.5 }, 'i2'], [9, { p: 'plsAttKick', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'plsAttKick', turn: 1.1, gh: 0.3 }], [21, { p: 'plsAttitude', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: PLS_HEEL, pad: 21, dmg: 58, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'plsKick', sfx: 'plsKickHit', big: 1 }],
    ev: [[9, 'plsKickArc']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Ponta que Desce', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'plsFall'], [3, 'plsAirToeW', 'o'], [5, { p: 'plsAirToe', gh: 0.5 }, 'snap'], [9, 'plsAirToe'], [20, 'plsFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: PLS_LEG, pad: 20, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'plsTap', sfx: 'plsSnap' }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // broca: as duas pernas juntas, em diagonal para baixo; crava quem pega
  JHD: {
    name: 'Broca', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'plsFall'], [4, { p: 'plsDiveW', gh: 0.3 }, 'o'], [8, { p: 'plsDive', gh: 1 }, 'snap'], [22, { p: 'plsDive', gh: 0.5 }], [34, { p: 'plsFall', gh: 0 }, 'sine']],
    impulse: [[8, 1500, 420]],
    hits: [{ f: 8, n: 14, seg: [PLS_LEG, PLS_HEEL], pad: 22, dmg: 60, stun: 24, bstun: 15, kb: [200, -300], akb: [140, 1050], gb: true, stop: 8, h: 'high', fx: 'plsHeavy', sfx: 'plsDrill', big: 1 }],
    ev: [[4, 'plsDrillFx']],
  },
  JKD: {
    name: 'Pé de Compasso', s: 6, a: 6, r: 12, air: true, landLag: 7,
    anim: [[0, 'plsFall'], [3, { p: 'plsCompassW', gh: 0.3 }, 'o'], [6, { p: 'plsCompass', gh: 0.7 }, 'snap'], [12, { p: 'plsCompass', gh: 0.3 }], [24, 'plsFall', 'sine']],
    hitBounce: [200, 700],
    hits: [{ f: 6, n: 6, seg: PLS_LEG_HIP, pad: 22, dmg: 44, stun: 22, bstun: 13, kb: [300, -160], akb: [260, 560], stop: 5, h: 'high', fx: 'plsKick', sfx: 'plsKickHit' }],
    ev: [[3, 'plsKickArc']],
  },
  // ---------- combo fluido neutro: Três Voltas ----------
  // tapa, tapa de costas, e a terceira volta com os dois braços abertos: as fitas batem junto
  LC: {
    name: 'Três Voltas', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'plsElbowT'], [1, { p: 'plsJabW', turn: 0 }, 'o'], [3, { p: 'plsJab', turn: 0, gh: 0.6 }, 'snap'], [6, { p: 'plsClosed', turn: 0.5, gh: 0.3 }, 'i2'],
      [10, { p: 'plsHalfTurn', turn: 1, gh: 0.6 }, 'l'], [13, { p: 'plsHalfTurn', turn: 1, gh: 0.5 }], [17, { p: 'plsClosed', turn: 1.5, gh: 0.6 }, 'i2'],
      [20, { p: 'plsClosed', turn: 1.9, gh: 0.8 }, 'l'], [22, { p: 'plsOpenArms', turn: 2, gh: 1 }, 'snap'], [28, { p: 'plsOpenArms', turn: 2, gh: 0.4 }],
      [38, { p: 'plsBow', turn: 2, gh: 0 }, 'o'], [52, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [1, 160], [5, 40], [10, 80], [14, 20], [22, 120], [26, 0]],
    hits: [
      { f: 3, n: 3, box: [0, -170, 112, 150], dmg: 22, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'plsTap', sfx: 'plsSnap' },
      { f: 10, n: 3, box: [0, -170, 112, 150], dmg: 24, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'plsTap', sfx: 'plsSnap' },
      { f: 22, n: 4, box: [-24, -190, 160, 180], dmg: 66, stun: 36, bstun: 16, kb: [860, -360], akb: [860, -380], wb: true, stop: 10, h: 'mid', fx: 'plsHuge', sfx: 'plsBell', big: 2, giro: 1 },
    ],
    ev: [[3, 'plsFingerFx'], [6, 'plsSpinFx'], [17, 'plsSpinFx'], [22, 'plsRibbonLash']],
    script(M, F, O, f) { plsHold(M, F, O, f, 4, 21, { joint: 'hip', dx: 74, k: 0.5, ground: true, anim: 'hitMid' }); },
    cancel: ['X'], cw: [23, 44],
  },
});
