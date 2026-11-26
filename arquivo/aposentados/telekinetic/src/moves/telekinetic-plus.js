// Telecinético — golpes por direção. Com leve e pesado quem bate é a mão: a palma salta avançando, a garra
// sobe pela frente, a palma raspa o chão, a mão agarra e puxa enquanto o corpo recua; o punho esmaga o palco
// à frente; e a mão dá a volta inteira por cima dele e chega de longe. Com chute é o corpo: a mão empurra o
// ar atrás dele e ele chega voando, o crescente que lança, e o coice girando que puxa de volta. No ar: a palma
// que desce, o pisão e o punho que cai reto.
'use strict';

Object.assign(CHAR_DEFS.telekinetic.poses, tkPoses({
  // passo: desliza e a palma salta à frente
  tkStepW: { hip: [-14, -80], ln: -6, hd: 0, hF: [10, -28], hB: [-8, 8], fF: [34, 0], fB: [-46, 0], pl: 44, pa: 160, aux: 4 },
  tkStep: { hip: [18, -74], ln: 20, hd: -8, hF: [56, -16], hB: [-22, 18], fF: [64, 0], fB: [-44, 0], pl: 118, pa: 2, aux: 4, glow: 0.4 },
  // garra ao alto: leve, sobe pela frente
  tkUpW: { hip: [-4, -66], ln: 18, hd: 0, hF: [28, 22], hB: [0, 26], fF: [40, 0], fB: [-38, 0], pl: 60, pa: 70, aux: 2 },
  tkUpMid: { hip: [6, -80], ln: 6, hd: -10, hF: [48, -16], hB: [-12, 20], fF: [44, 0], fB: [-38, 0], pl: 98, pa: -28, aux: 2, glow: 0.4 },
  tkUpHigh: { hip: [8, -86], ln: -6, hd: -18, hF: [32, -52], hB: [-14, 16], fF: [42, 0], fB: [-34, 0], pl: 124, pa: -76, aux: 2, glow: 0.5 },
  // palma rasteira
  tkLowW: { hip: [-8, -60], ln: 20, hd: 2, hF: [18, 22], hB: [0, 30], fF: [40, 0], fB: [-44, 0], pl: 52, pa: 120, aux: 4 },
  tkLow: { hip: [10, -50], ln: 32, hd: -8, hF: [54, 26], hB: [-2, 32], fF: [58, 0], fB: [-52, 0], pl: 100, pa: 22, aux: 4, glow: 0.4 },
  // recuo: a mão agarra na frente e o corpo vai para trás, trazendo o oponente
  tkBackW: { hip: [-4, -84], ln: -6, hd: -2, hF: [26, -36], hB: [6, 6], fF: [36, 0], fB: [-36, 0], pl: 54, pa: -24, aux: 0 },
  tkBack: { hip: [-6, -80], ln: 6, hd: -6, hF: [54, -22], hB: [-10, 14], fF: [36, 0], fB: [-44, 0], pl: 110, pa: -2, aux: 2, glow: 0.5 },
  tkBackPull: { hip: [-24, -84], ln: -14, hd: 4, hF: [22, -34], hB: [-20, 8], fF: [20, -10], fB: [-44, -8], pl: 62, pa: -6, aux: 2, glow: 0.3 },
  // o punho esmaga o palco à frente
  tkQuakeW: { hip: [-6, -92], ln: -10, hd: -14, hF: [20, -58], hB: [-16, 10], fF: [36, 0], fB: [-40, 0], pl: 136, pa: -92, aux: 1, glow: 0.6 },
  tkQuake: { hip: [10, -54], ln: 30, hd: 8, hF: [46, 30], hB: [-8, 30], fF: [50, 0], fB: [-44, 0], pl: 126, pa: 42, aux: 1, glow: 1 },
  // arco: a mão dá a volta por cima dele, de trás para a frente
  tkArcW: { hip: [-10, -80], ln: -8, hd: 4, hF: [-26, -20], hB: [12, 6], fF: [34, 0], fB: [-46, 0], pl: 104, pa: 176, aux: 1, glow: 0.4 },
  tkArcTop: { hip: [0, -86], ln: -6, hd: -10, hF: [6, -60], hB: [2, 12], fF: [34, 0], fB: [-40, 0], pl: 150, pa: -92, aux: 1, glow: 0.8 },
  tkArc: { hip: [18, -76], ln: 18, hd: -6, hF: [56, -14], hB: [-20, 18], fF: [58, 0], fB: [-44, 0], pl: 176, pa: 2, aux: 1, glow: 1 },
  // chute empurrado: a mão faz força no ar atrás dele e ele chega voando
  tkFlyKickW: { hip: [-10, -80], ln: 8, hd: -2, hF: [-34, -8], hB: [8, 10], fF: [30, -8], fB: [-40, 0], pl: 54, pa: 176, aux: 4, glow: 0.6 },
  tkFlyKick: { hip: [18, -92], ln: -22, hd: 10, hF: [-44, -6], hB: [-6, 10], fF: [110, -72], fB: [-24, -22], pl: 62, pa: 180, aux: 4, glow: 0.8 },
  // crescente que lança
  tkCrescentW: { hip: [-2, -72], ln: 14, hd: 0, hF: [32, -2], hB: [-8, 22], fF: [36, 0], fB: [-36, 0] },
  tkCrescent: { hip: [6, -92], ln: -26, hd: -12, hF: [24, -24], hB: [-18, 14], fF: [72, -118], fB: [-10, -10], glow: 0.4 },
  // coice girando: o corpo dá as costas e o calcanhar sai reto
  tkBackKick: { hip: [6, -86], ln: 26, hd: 10, hF: [20, -6], hB: [-6, 22], fF: [24, 0], fB: [-102, -84], glow: 0.3 },
  tkChamber: { hip: [-4, -88], ln: -6, hd: 0, hF: [30, -18], hB: [-12, 14], fF: [30, -50], fB: [-10, 0] },
  // no ar
  tkAirLowW: { hip: [0, -88], ln: -8, hd: -2, hF: [18, -30], hB: [-16, 8], fF: [16, -28], fB: [-16, -16], pl: 40, pa: -60, aux: 4 },
  tkAirLow: { hip: [0, -88], ln: 18, hd: 8, hF: [36, 24], hB: [-14, 12], fF: [16, -32], fB: [-20, -14], pl: 86, pa: 72, aux: 4, glow: 0.3 },
  tkStompW: { hip: [0, -92], ln: 4, hd: 6, hF: [28, -30], hB: [-18, -14], fF: [18, -60], fB: [-16, -42] },
  tkStomp: { hip: [0, -86], ln: 14, hd: 12, hF: [30, -38], hB: [-24, -24], fF: [24, 0], fB: [-14, -40], glow: 0.3 },
  tkDropW: { hip: [0, -90], ln: -14, hd: -12, hF: [14, -56], hB: [-18, 6], fF: [14, -36], fB: [-14, -18], pl: 100, pa: -88, aux: 1, glow: 0.6 },
  tkDrop: { hip: [0, -86], ln: 30, hd: 10, hF: [30, 30], hB: [-12, 18], fF: [20, -44], fB: [-24, -14], pl: 140, pa: 84, aux: 1, glow: 1 },
}));

Object.assign(MOVES.telekinetic, {
  // desliza e a palma salta à frente
  LF: {
    name: 'Palma Avançada', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [4, 'tkStepW', 'o'], [7, { p: 'tkStep', gh: 0.7 }, 'snap'], [10, { p: 'tkStep', gh: 0.3 }], [16, { p: 'tkStep', hip: [12, -76], pl: 70, aux: 0, gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [4, 520], [9, 180], [12, 0]],
    hits: [{ f: 7, n: 3, seg: TK_REACH, pad: 22, dmg: 40, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'tele', sfx: 'tele' }],
    ev: [[4, 'tkDust'], [7, 'tkTouch']],
  },
  // a garra sobe pela frente e levanta
  LU: {
    name: 'Garra ao Alto', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'tkUpW', 'o'], [6, { p: 'tkUpMid', gh: 0.7 }, 'snap'], [9, { p: 'tkUpHigh', gh: 0.6 }], [14, { p: 'tkUpHigh', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 150], [7, 0]],
    hits: [{ f: 6, n: 4, seg: TK_REACH, pad: 28, dmg: 38, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -660], stop: 4, h: 'high', fx: 'teleLift', sfx: 'teleLift' }],
    ev: [[6, 'tkLiftDust']],
  },
  // a palma corre rente ao chão
  LD: {
    name: 'Palma Rasteira', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'tkLowW', 'o'], [6, { p: 'tkLow', gh: 0.7 }, 'snap'], [9, 'tkLow'], [15, { p: 'tkLowW', pl: 60, pa: 60, aux: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: TK_REACH, pad: 22, dmg: 36, stun: 18, bstun: 11, kb: [150, 0], stop: 4, h: 'low', fx: 'tele', sfx: 'tele' }],
    ev: [[6, 'tkDust']],
  },
  // a mão agarra na frente e o corpo recua: o oponente vem junto
  LB: {
    name: 'Recuo Telecinético', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'tkBackW', 'o'], [6, { p: 'tkBack', gh: 0.8 }, 'snap'], [10, { p: 'tkBack', gh: 0.3 }], [15, { p: 'tkBackPull', gh: 0.2 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [8, -40], [11, -260], [15, -100], [18, 0]],
    hits: [{ f: 6, n: 4, seg: TK_REACH, pad: 24, dmg: 36, stun: 20, bstun: 12, kb: [0, 0], pullTo: 92, stop: 4, h: 'high', fx: 'tele', sfx: 'tkGrip' }],
  },
  // o punho sobe e esmaga o palco à frente: o tremor derruba
  HD: {
    name: 'Punho no Palco', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [8, 'tkQuakeW', 'o'], [14, { p: 'tkQuake', gh: 0.6 }, 'snap'], [18, { p: 'tkQuake', gh: 0.2 }], [28, { p: 'tkQuake', hip: [6, -64], pl: 90, aux: 0, glow: 0.3 }], [40, 'ready', 'sine']],
    vel: [[0, 0], [8, 110], [14, 0]],
    hits: [{ f: 14, n: 4, seg: [TK_REACH, ['hip', 'kF', 'fF']], pad: 20, dmg: 68, stun: 24, bstun: 14, kb: [260, -300], kd: true, stop: 7, h: 'low', fx: 'teleCrush', sfx: 'tkCrush', big: 1, g: 30 }],
    ev: [[6, 'tkGather'], [14, 'tkPressFx']],
    cancel: ['S', 'X'], cw: [14, 28],
  },
  // a mão dá a volta inteira por cima dele e chega de longe; quica na parede
  HB: {
    name: 'Arco da Mão', s: 14, a: 4, r: 20,
    anim: [[0, 'ready'], [5, 'tkArcW', 'o'], [10, { p: 'tkArcTop', gh: 0.7 }, 'sine'], [14, { p: 'tkArc', gh: 1 }, 'snap'], [18, 'tkArc'], [28, { p: 'tkArc', pl: 80, aux: 0, gh: 0 }, 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [8, 160], [15, 0]],
    hits: [{ f: 14, n: 4, seg: TK_REACH, pad: 26, dmg: 70, stun: 26, bstun: 15, kb: [640, -120], wb: true, stop: 7, h: 'high', fx: 'teleBig', sfx: 'teleHit', big: 1, g: 30 }],
    ev: [[8, 'tkShove']],
    cancel: ['S', 'X'], cw: [14, 26],
  },
  // a mão empurra o ar atrás dele e ele chega voando, de perna esticada
  KF: {
    name: 'Chute Lançado', s: 9, a: 4, r: 15,
    anim: [[0, 'ready'], [5, 'tkFlyKickW', 'o'], [9, { p: 'tkFlyKick', gh: 0.9 }, 'snap'], [13, 'tkFlyKick'], [20, 'tkKickEnd', 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [5, 620], [10, 240], [13, 0]],
    hits: [{ f: 9, n: 4, seg: TK_LEG, pad: 20, dmg: 62, stun: 20, bstun: 13, kb: [300, 0], stop: 6, h: 'mid', fx: 'teleKick', sfx: 'K' }],
    ev: [[5, 'tkShove'], [9, 'tkKickWave']],
  },
  // crescente que lança alto (a etapa 2 sobe atrás)
  KU: {
    name: 'Crescente de Força', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [4, 'tkCrescentW', 'o'], [8, { p: 'tkCrescent', gh: 0.7 }, 'snap'], [13, 'tkCrescent'], [20, 'tkKickEnd', 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [8, 0]],
    jc: true,
    hits: [{ f: 8, n: 5, seg: TK_LEG, pad: 24, dmg: 54, stun: 28, bstun: 12, kb: [70, -720], akb: [70, -760], stop: 5, h: 'mid', fx: 'teleKick', sfx: 'K' }],
    ev: [[8, 'tkLiftDust']],
  },
  // coice girando: acerta de costas e a mão puxa o oponente de volta para perto
  KB: {
    name: 'Coice de Retorno', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, { p: 'tkChamber', turn: 0.5 }, 'i2'], [9, { p: 'tkBackKick', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'tkBackKick', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [32, { p: 'ready', turn: 2 }]],
    hits: [{ f: 9, n: 5, seg: TK_HEEL, pad: 22, dmg: 56, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 6, h: 'high', fx: 'teleKick', sfx: 'K' }],
    ev: [[9, 'tkKickWave']],
  },

  // ---------- aéreos ↓ ----------
  // a palma desce reto, embaixo dele
  JLD: {
    name: 'Palma Cadente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'tkFallAir'], [3, 'tkAirLowW', 'o'], [5, { p: 'tkAirLow', gh: 0.5 }, 'snap'], [9, 'tkAirLow'], [20, 'tkFallAir', 'sine']],
    hits: [{ f: 5, n: 4, seg: TK_REACH, pad: 22, dmg: 36, stun: 18, kb: [120, -80], akb: [100, 620], stop: 4, h: 'high', fx: 'tele', sfx: 'tele' }],
    cancel: ['JK', 'JH', 'JS', 'JSD'], cw: [5, 16],
  },
  // pisão: as duas mãos para o alto e os pés cravam embaixo
  JKD: {
    name: 'Pisão Pesado', s: 7, a: 6, r: 12, air: true, landLag: 7,
    anim: [[0, 'tkFallAir'], [4, 'tkStompW', 'o'], [7, { p: 'tkStomp', gh: 0.6 }, 'snap'], [13, 'tkStomp'], [25, 'tkFallAir', 'sine']],
    impulse: [[7, 640]],
    hits: [{ f: 7, n: 6, seg: TK_LEG, pad: 22, dmg: 50, stun: 22, kb: [120, -120], akb: [80, 760], stop: 6, h: 'high', fx: 'teleKick', sfx: 'K' }],
    cancel: ['JS', 'JSD'], cw: [7, 18],
  },
  // o punho cai reto: quica o oponente no chão
  JHD: {
    name: 'Punho Vertical', s: 10, a: 5, r: 16, air: true, landLag: 9,
    anim: [[0, 'tkFallAir'], [6, 'tkDropW', 'o'], [10, { p: 'tkDrop', gh: 0.8 }, 'snap'], [15, 'tkDrop'], [31, 'tkFallAir', 'sine']],
    hits: [{ f: 10, n: 5, seg: TK_REACH, pad: 28, dmg: 66, stun: 26, kb: [100, -200], akb: [70, 980], gb: true, stop: 8, h: 'high', fx: 'teleCrush', sfx: 'tkCrush', big: 1 }],
    ev: [[5, 'tkGather']],
    cancel: ['JS'], cw: [10, 22],
  },
});
