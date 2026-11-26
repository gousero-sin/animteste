// Sucateira — golpes por direção. Com leve é o ímã rápido: passo com a cabeça à frente, gancho que levanta,
// o polo raspando o chão e o puxão que traz o oponente para perto. Com pesado: o bate-chão que derruba e o giro
// que vem de trás. Com chute é a bota: a biqueira voadora, o chute elevador e o coice de mula que puxa de volta.
// No ar: a ponta para baixo, a pisada de ponta de aço e a marreta que cai reta. E o combo parado (LC) está em
// scrap-combos.js, junto dos outros nove.
'use strict';

Object.assign(CHAR_DEFS.scrap.poses, scPoses({
  // passo: desliza com a cabeça à frente
  scStepW: { hip: [-14, -78], ln: -6, hd: 0, hF: [8, -18], hB: [-8, 12], fF: [34, 0], fB: [-46, 0], sa: 170, sg: 72 },
  scStep: { hip: [20, -72], ln: 20, hd: -8, hF: [58, -14], hB: [-22, 18], fF: [66, 0], fB: [-44, 0], sa: -2, sg: 92, glow: 0.4 },
  // gancho: a ferradura sobe e fisga
  scHookW: { hip: [-4, -64], ln: 20, hd: 0, hF: [28, 24], hB: [0, 26], fF: [40, 0], fB: [-38, 0], sa: 66, sg: 78 },
  scHookMid: { hip: [6, -78], ln: 6, hd: -10, hF: [48, -16], hB: [-12, 20], fF: [44, 0], fB: [-38, 0], sa: -26, sg: 80, glow: 0.4 },
  scHookHigh: { hip: [8, -86], ln: -6, hd: -18, hF: [32, -50], hB: [-14, 16], fF: [42, 0], fB: [-34, 0], sa: -68, sg: 80, glow: 0.5 },
  // o polo raspa o chão
  scScrapeW: { hip: [-8, -58], ln: 22, hd: 2, hF: [10, 18], hB: [0, 30], fF: [40, 0], fB: [-44, 0], sa: 150, sg: 72 },
  scScrape: { hip: [10, -48], ln: 34, hd: -8, hF: [52, 28], hB: [-2, 32], fF: [58, 0], fB: [-52, 0], sa: 17, sg: 74, glow: 0.4 },
  // puxão: fisga à frente e o corpo vai para trás, trazendo o oponente
  scTugW: { hip: [-4, -82], ln: -6, hd: -2, hF: [24, -30], hB: [6, 6], fF: [36, 0], fB: [-36, 0], sa: -48, sg: 86 },
  scTug: { hip: [-6, -78], ln: 8, hd: -6, hF: [56, -20], hB: [-10, 14], fF: [36, 0], fB: [-44, 0], sa: -4, sg: 90, glow: 0.5 },
  scTugBack: { hip: [-24, -82], ln: -14, hd: 4, hF: [24, -26], hB: [-18, 8], fF: [20, -10], fB: [-44, -8], sa: -14, sg: 86, glow: 0.3 },
  // bate-chão: as duas mãos, a cabeça crava à frente
  scPoundW: { hip: [-6, -90], ln: -12, hd: -14, hF: [10, -58], fF: [36, 0], fB: [-40, 0], sa: -100, sg: 66, sb: 22, sbw: 1, glow: 0.6 },
  scPound: { hip: [12, -50], ln: 34, hd: 8, hF: [50, 30], fF: [52, 0], fB: [-46, 0], sa: 42, sg: 66, sb: 22, sbw: 1, glow: 1 },
  // giro que vem de trás: a cabeça dá a volta por cima
  scOverW: { hip: [-10, -78], ln: -8, hd: 4, hF: [-26, -6], hB: [12, 8], fF: [34, 0], fB: [-46, 0], sa: 176, sg: 72, glow: 0.4 },
  scOverTop: { hip: [0, -84], ln: -6, hd: -10, hF: [6, -58], hB: [2, 12], fF: [34, 0], fB: [-40, 0], sa: -92, sg: 72, glow: 0.8 },
  scOver: { hip: [20, -72], ln: 20, hd: -6, hF: [58, -8], hB: [-20, 18], fF: [60, 0], fB: [-44, 0], sa: 6, sg: 72, glow: 1 },
  // biqueira voadora
  scFlyKickW: { hip: [-10, -78], ln: 8, hd: -2, hF: [24, -4], hB: [8, 10], fF: [30, -8], fB: [-40, 0] },
  scFlyKick: { hip: [18, -92], ln: -22, hd: 10, hF: [18, -18], hB: [-22, 2], fF: [110, -72], fB: [-24, -22], glow: 0.3 },
  // chute elevador: lança alto
  scLiftKickW: { hip: [-2, -70], ln: 14, hd: 0, hF: [28, 2], hB: [-8, 22], fF: [36, 0], fB: [-36, 0] },
  scLiftKick: { hip: [6, -92], ln: -26, hd: -12, hF: [22, -18], hB: [-18, 14], fF: [72, -118], fB: [-10, -10], glow: 0.3 },
  // coice de mula: dá as costas e o calcanhar sai reto
  scMule: { hip: [6, -84], ln: 26, hd: 10, hF: [22, 2], hB: [-6, 22], fF: [24, 0], fB: [-102, -84], glow: 0.2 },
  scChamber: { hip: [-4, -86], ln: -6, hd: 0, hF: [28, -8], hB: [-12, 14], fF: [30, -50], fB: [-10, 0] },
  // no ar
  scAirLowW: { hip: [0, -88], ln: -10, hd: -2, hF: [12, -28], hB: [-16, 8], fF: [16, -28], fB: [-16, -16], sa: -120, sg: 76 },
  scAirLow: { hip: [0, -88], ln: 18, hd: 8, hF: [30, 26], hB: [-14, 12], fF: [16, -32], fB: [-20, -14], sa: 70, sg: 88, glow: 0.3 },
  scStompW: { hip: [0, -92], ln: 4, hd: 6, hF: [24, -24], hB: [-18, -14], fF: [18, -60], fB: [-16, -42] },
  scStomp: { hip: [0, -86], ln: 14, hd: 12, hF: [26, -30], hB: [-24, -24], fF: [24, 0], fB: [-14, -40], glow: 0.2 },
  scDropW: { hip: [0, -90], ln: -16, hd: -12, hF: [8, -58], fF: [14, -36], fB: [-14, -18], sa: -92, sg: 66, sb: 22, sbw: 1, glow: 0.6 },
  scDrop: { hip: [0, -86], ln: 30, hd: 10, hF: [30, 30], fF: [20, -44], fB: [-24, -14], sa: 80, sg: 66, sb: 22, sbw: 1, glow: 1 },
}));

Object.assign(MOVES.scrap, {
  // desliza com a cabeça do ímã à frente
  LF: {
    name: 'Passo de Ferro', s: 7, a: 3, r: 14,
    anim: [[0, 'ready'], [4, 'scStepW', 'o'], [7, { p: 'scStep', gh: 0.7 }, 'snap'], [10, { p: 'scStep', gh: 0.3 }], [16, { p: 'scJabEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [4, 500], [9, 180], [12, 0]],
    hits: [{ f: 7, n: 3, seg: SC_LINE, pad: 17, dmg: 40, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'scHit', sfx: 'scClang' }],
    ev: [[4, 'scDust']],
  },
  // a ferradura sobe e fisga
  LU: {
    name: 'Gancho de Ferradura', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'scHookW', 'o'], [6, { p: 'scHookMid', gh: 0.7 }, 'snap'], [9, { p: 'scHookHigh', gh: 0.6 }], [14, { p: 'scHookHigh', gh: 0 }], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 150], [7, 0]],
    hits: [{ f: 6, n: 4, seg: SC_LINE, pad: 22, dmg: 38, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -660], stop: 4, h: 'high', fx: 'scHit', sfx: 'scClang' }],
    ev: [[6, 'scSparkFloor']],
  },
  // o polo raspa o chão, soltando faísca
  LD: {
    name: 'Polo Rasteiro', s: 6, a: 3, r: 14,
    anim: [[0, 'ready'], [3, 'scScrapeW', 'o'], [6, { p: 'scScrape', gh: 0.7 }, 'snap'], [9, 'scScrape'], [15, { p: 'scScrapeW', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SC_LINE, pad: 18, dmg: 36, stun: 18, bstun: 11, kb: [150, 0], stop: 4, h: 'low', fx: 'scHit', sfx: 'scClang' }],
    ev: [[6, 'scSparkFloor']],
  },
  // fisga à frente e recua: o oponente vem junto
  LB: {
    name: 'Puxa-Ferro', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'scTugW', 'o'], [6, { p: 'scTug', gh: 0.8 }, 'snap'], [10, { p: 'scTug', gh: 0.3 }], [15, { p: 'scTugBack', gh: 0.2 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [8, -40], [11, -260], [15, -100], [18, 0]],
    hits: [{ f: 6, n: 4, seg: SC_LINE, pad: 20, dmg: 36, stun: 20, bstun: 12, kb: [0, 0], pullTo: 92, stop: 4, h: 'high', fx: 'scPull', sfx: 'scPull' }],
  },
  // a cabeça crava no palco à frente: o tremor derruba e solta uma peça
  HD: {
    name: 'Bate-Chão', s: 15, a: 4, r: 23,
    anim: [[0, 'ready'], [9, 'scPoundW', 'o'], [15, { p: 'scPound', gh: 0.6 }, 'snap'], [19, { p: 'scPound', gh: 0.2 }], [29, { p: 'scPound', hip: [8, -60], glow: 0.3 }], [42, 'ready', 'sine']],
    vel: [[0, 0], [9, 110], [15, 0]],
    hits: [{ f: 15, n: 4, seg: [SC_LINE, ['hip', 'kF', 'fF']], pad: 20, dmg: 70, stun: 24, bstun: 14, kb: [260, -300], kd: true, stop: 7, h: 'low', fx: 'scHitBig', sfx: 'scAnvil', big: 1, g: 30, drop: true }],
    ev: [[6, 'scWhoosh'], [15, 'scSlamFx']],
    cancel: ['S', 'X'], cw: [15, 29],
  },
  // a cabeça dá a volta inteira por cima dela e chega de longe; quica na parede
  HB: {
    name: 'Volta da Ferradura', s: 14, a: 4, r: 21,
    anim: [[0, 'ready'], [5, 'scOverW', 'o'], [10, { p: 'scOverTop', gh: 0.7 }, 'sine'], [14, { p: 'scOver', gh: 1 }, 'snap'], [18, 'scOver'], [28, { p: 'scJabEnd', gh: 0 }, 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [8, 170], [15, 0]],
    hits: [{ f: 14, n: 4, seg: SC_LINE, pad: 22, dmg: 72, stun: 26, bstun: 15, kb: [640, -120], wb: true, stop: 7, h: 'high', fx: 'scHitBig', sfx: 'scAnvil', big: 1, g: 30 }],
    ev: [[5, 'scWhoosh']],
    cancel: ['S', 'X'], cw: [14, 27],
  },
  // salta de perna esticada
  KF: {
    name: 'Biqueira Voadora', s: 9, a: 4, r: 16,
    anim: [[0, 'ready'], [5, 'scFlyKickW', 'o'], [9, { p: 'scFlyKick', gh: 0.9 }, 'snap'], [13, 'scFlyKick'], [20, 'scKickEnd', 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [5, 600], [10, 240], [13, 0]],
    hits: [{ f: 9, n: 4, seg: SC_LEG, pad: 20, dmg: 62, stun: 20, bstun: 13, kb: [300, 0], stop: 6, h: 'mid', fx: 'scKick', sfx: 'scBoot' }],
    ev: [[5, 'scDust']],
  },
  // chute elevador: lança alto (a etapa 2 sobe atrás)
  KU: {
    name: 'Chute Elevador', s: 8, a: 5, r: 19,
    anim: [[0, 'ready'], [4, 'scLiftKickW', 'o'], [8, { p: 'scLiftKick', gh: 0.7 }, 'snap'], [13, 'scLiftKick'], [20, 'scKickEnd', 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [8, 0]],
    jc: true,
    hits: [{ f: 8, n: 5, seg: SC_LEG, pad: 24, dmg: 54, stun: 28, bstun: 12, kb: [70, -720], akb: [70, -760], stop: 5, h: 'mid', fx: 'scKick', sfx: 'scBoot' }],
  },
  // coice de mula: acerta de costas e o campo traz o oponente de volta
  KB: {
    name: 'Coice de Mula', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'scChamber', turn: 0.5 }, 'i2'], [9, { p: 'scMule', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'scMule', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }]],
    hits: [{ f: 9, n: 5, seg: SC_HEEL, pad: 22, dmg: 56, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 6, h: 'high', fx: 'scKick', sfx: 'scBoot' }],
  },

  // ---------- aéreos ↓ ----------
  // o polo desce reto, embaixo dela
  JLD: {
    name: 'Polo Cadente', s: 5, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'scFall'], [3, 'scAirLowW', 'o'], [5, { p: 'scAirLow', gh: 0.5 }, 'snap'], [9, 'scAirLow'], [21, 'scFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: SC_LINE, pad: 20, dmg: 36, stun: 18, kb: [120, -80], akb: [100, 620], stop: 4, h: 'high', fx: 'scHit', sfx: 'scClang' }],
    cancel: ['JK', 'JH', 'JS', 'JSD'], cw: [5, 16],
  },
  // pisada: a bota de ponta de aço crava embaixo
  JKD: {
    name: 'Pisada de Aço', s: 7, a: 6, r: 13, air: true, landLag: 7,
    anim: [[0, 'scFall'], [4, 'scStompW', 'o'], [7, { p: 'scStomp', gh: 0.6 }, 'snap'], [13, 'scStomp'], [26, 'scFall', 'sine']],
    impulse: [[7, 680]],
    hits: [{ f: 7, n: 6, seg: SC_SHIN, pad: 22, dmg: 52, stun: 22, kb: [120, -120], akb: [80, 760], stop: 6, h: 'high', fx: 'scKick', sfx: 'scBoot' }],
    cancel: ['JS', 'JSD'], cw: [7, 18],
  },
  // a marreta cai reta: quica o oponente no chão
  JHD: {
    name: 'Marreta Vertical', s: 10, a: 5, r: 17, air: true, landLag: 9,
    anim: [[0, 'scFall'], [6, 'scDropW', 'o'], [10, { p: 'scDrop', gh: 0.8 }, 'snap'], [15, 'scDrop'], [32, 'scFall', 'sine']],
    hits: [{ f: 10, n: 5, seg: SC_LINE, pad: 24, dmg: 68, stun: 26, kb: [100, -200], akb: [70, 980], gb: true, stop: 8, h: 'high', fx: 'scHitBig', sfx: 'scAnvil', big: 1 }],
    ev: [[5, 'scWhoosh']],
    cancel: ['JS'], cw: [10, 23],
  },
});
