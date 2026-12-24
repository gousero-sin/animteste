// Tiamara: a base, as direções e a etapa 2 de cada sequência. Leve = mãos abertas e garras (tapa, costas da mão, dedo,
// beliscão); chute = joelho, sola e a cauda do vestido, que varre junto. Peso no quadril, ombro largo, sem pressa.
'use strict';

const LVT_LEG_F = ['hip', 'kF', 'fF'], LVT_LEG_B = ['hip', 'kB', 'fB'], LVT_KNEE = ['hip', 'kF'];

Object.assign(LVT_DEF.poses, lvtPoses({
  lvtSlapW: { hip: [-10, -80], ln: -8, hd: -2, hF: [-26, -24], hB: [22, 16], fF: [18, 0], fB: [-26, 0] },
  lvtSlap: { hip: [8, -80], ln: 14, hd: -8, hF: [60, -10], hB: [-22, 24], fF: [26, 0], fB: [-24, 0] },
  lvtBackW: { hip: [2, -80], ln: 12, hd: -2, hF: [14, 16], hB: [-10, -6], fF: [26, 0], fB: [-24, 0] },
  lvtBack: { hip: [10, -80], ln: 6, hd: -10, hF: [58, -26], hB: [-34, 14], fF: [26, 0], fB: [-26, 0], aux: 1 },
  lvtRakeW: { hip: [-18, -78], ln: -18, hd: 4, hF: [-18, -58], hB: [28, 0], fF: [22, 0], fB: [-30, 0], aux: 1 },
  lvtRake: { hip: [20, -70], ln: 34, hd: -14, hF: [54, 28], hB: [-34, 6], fF: [44, 0], fB: [-34, 0], aux: 1 },
  lvtPushW: { hip: [-18, -74], ln: 6, hd: 0, hF: [10, -6], hB: [4, 4], fF: [16, 0], fB: [-32, 0] },
  lvtPush: { hip: [26, -72], ln: 26, hd: -14, hF: [60, -8], hB: [58, 6], fF: [50, 0], fB: [-32, 0] },
  lvtScoopW: { hip: [0, -56], ln: 30, hd: -10, hF: [34, 34], hB: [18, 38], fF: [28, 0], fB: [-24, 0], aux: 1 },
  lvtScoop: { hip: [6, -88], ln: -12, hd: -22, hF: [38, -50], hB: [-26, 20], fF: [22, 0], fB: [-20, 0], aux: 1 },
  lvtKneeW: { hip: [-10, -80], ln: 8, hd: -4, hF: [30, 0], hB: [22, 10], fF: [-24, -6], fB: [-18, 0], aux: 1 },
  lvtKnee: { hip: [18, -84], ln: -10, hd: -4, hF: [12, 26], hB: [-30, 20], fF: [44, -52], fB: [2, 0], aux: 1 },
  lvtKnee2: { hip: [22, -84], ln: -14, hd: 0, hF: [-20, 24], hB: [26, 14], fF: [4, 0], fB: [54, -56], aux: 1 },
  lvtTailW: { hip: [-6, -52], ln: 24, hd: -6, hF: [30, 26], hB: [-24, 26], fF: [20, 0], fB: [-28, 0] },
  lvtTail: { hip: [2, -46], ln: 4, hd: 4, hF: [-26, 34], hB: [-40, 24], fF: [76, -6], fB: [-22, 0] },
  lvtTail2: { hip: [10, -48], ln: 38, hd: -14, hF: [34, 34], hB: [-20, 30], fF: [16, 0], fB: [72, -8] },
  // direções
  lvtPokeW: { hip: [-14, -80], ln: -4, hd: 2, hF: [-4, -8], hB: [-12, 34], fF: [14, 0], fB: [-28, 0], aux: 2 },
  lvtPoke: { hip: [18, -76], ln: 18, hd: -10, hF: [64, -4], hB: [-12, 34], fF: [40, 0], fB: [-28, 0], aux: 2 },
  lvtPoke2: { hip: [24, -76], ln: 24, hd: -12, hF: [62, -16], hB: [-12, 34], fF: [44, 0], fB: [-26, 0], aux: 2 },
  lvtChinW: { hip: [-4, -70], ln: 16, hd: -4, hF: [22, 34], hB: [-12, 32], fF: [20, 0], fB: [-26, 0], aux: 1 },
  lvtChin: { hip: [10, -86], ln: -4, hd: -16, hF: [48, -44], hB: [-12, 34], fF: [28, 0], fB: [-20, 0], aux: 1 },
  lvtChin2: { hip: [12, -86], ln: -6, hd: -18, hF: [40, -30], hB: [48, -42], fF: [28, 0], fB: [-20, 0], aux: 1 },
  lvtPinchW: { hip: [-4, -58], ln: 20, hd: -2, hF: [12, 24], hB: [-20, 24], fF: [22, 0], fB: [-26, 0], aux: 1 },
  lvtPinch: { hip: [12, -50], ln: 40, hd: -18, hF: [54, 34], hB: [-28, 14], fF: [36, 0], fB: [-30, 0], aux: 1 },
  lvtPinch2: { hip: [8, -50], ln: 34, hd: -12, hF: [44, 40], hB: [30, 36], fF: [36, 0], fB: [-30, 0], aux: 1 },
  lvtHookW: { hip: [8, -80], ln: 18, hd: -8, hF: [60, -18], hB: [-14, 30], fF: [34, 0], fB: [-24, 0], aux: 1 },
  lvtHook: { hip: [-14, -76], ln: -14, hd: 2, hF: [14, 4], hB: [-20, 28], fF: [20, 0], fB: [-32, 0], aux: 1 },
  // chutes
  lvtSoleW: { hip: [-16, -82], ln: 12, hd: -2, hF: [30, -6], hB: [-18, 20], fF: [6, -46], fB: [-24, 0] },
  lvtSole: { hip: [22, -84], ln: -20, hd: 6, hF: [-6, 24], hB: [-38, 8], fF: [102, -78], fB: [0, 0] },
  lvtSole2: { hip: [26, -84], ln: -18, hd: 6, hF: [-32, 14], hB: [16, 20], fF: [6, 0], fB: [106, -72] },
  lvtHemW: { hip: [-6, -78], ln: 14, hd: 0, hF: [28, 20], hB: [-24, 20], fF: [-26, -10], fB: [-14, 0] },
  lvtHem: { hip: [8, -86], ln: -34, hd: 20, hF: [-20, 22], hB: [-46, -4], fF: [62, -152], fB: [4, 0] },
  lvtHeelDn: { hip: [16, -80], ln: 8, hd: -8, hF: [26, 20], hB: [-38, 0], fF: [84, -44], fB: [-4, 0] },
  lvtTurnW: { hip: [4, -80], ln: 22, hd: -4, hF: [16, 22], hB: [8, 28], fF: [10, 0], fB: [-4, -26] },
  lvtTurn: { hip: [4, -82], ln: 36, hd: -30, hF: [-20, 40], hB: [22, 34], fF: [-6, 0], fB: [88, -84] },
  lvtStampW: { hip: [0, -84], ln: -6, hd: 0, hF: [30, -14], hB: [-32, -10], fF: [30, -66], fB: [-12, 0] },
  lvtStamp: { hip: [16, -72], ln: 16, hd: -8, hF: [38, 14], hB: [-38, 6], fF: [56, 0], fB: [-20, 0] },
  // no ar
  lvtAirPalm: { hip: [0, -92], ln: 24, hd: -8, hF: [56, 14], hB: [-26, 18], fF: [0, -30], fB: [-20, -40] },
  lvtAirKneeW: { hip: [0, -92], ln: 10, hd: -2, hF: [30, 4], hB: [-26, 12], fF: [2, -46], fB: [-24, -36] },
  lvtAirSole: { hip: [0, -92], ln: -18, hd: 8, hF: [10, 24], hB: [-42, 2], fF: [76, -50], fB: [-10, -34] },
  lvtAirRakeW: { hip: [0, -92], ln: -20, hd: 8, hF: [2, -58], hB: [-18, -54], fF: [18, -30], fB: [-10, -40], aux: 1 },
  lvtAirRake: { hip: [0, -92], ln: 40, hd: -14, hF: [46, 38], hB: [32, 48], fF: [-20, -36], fB: [-38, -44], aux: 1 },
  lvtAirKnuck: { hip: [0, -92], ln: 44, hd: -12, hF: [30, 54], hB: [-34, 6], fF: [-20, -46], fB: [-34, -54], aux: 1 },
  lvtAirStomp: { hip: [0, -96], ln: -4, hd: 14, hF: [38, -24], hB: [-40, -20], fF: [12, -10], fB: [2, -40] },
}));

// moldes da casa: golpe de mão (caixa) e golpe de perna (juntas)
const lvtHand = (f, n, box, dmg, stun, kb, o) => Object.assign({ f, n, box, dmg, stun, bstun: 12, kb, stop: 5, h: 'mid', fx: 'lvtSlap', sfx: 'lvtSlap' }, o);
const lvtKick = (f, n, seg, dmg, stun, kb, o) => Object.assign({ f, n, seg, pad: 24, dmg, stun, bstun: 13, kb, stop: 6, h: 'mid', fx: 'lvtKick', sfx: 'lvtKick' }, o);
const LVT_LEGS = [LVT_LEG_F, LVT_LEG_B];

Object.assign(MOVES.levi, {
  // ================= neutros =================
  L1: {
    name: 'Tapa Molhado', s: 5, a: 3, r: 9,
    anim: [[0, 'ready'], [2, 'lvtSlapW', 'o'], [5, { p: 'lvtSlap', gh: 0.3 }, 'snap'], [8, 'lvtSlap'], [17, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 110], [6, 0]], hits: [lvtHand(5, 3, [8, -150, 118, 74], 34, 17, [190, 0])],
    ev: [[5, 'lvtSlapFx', { x: 92, y: -132 }]], cancel: ['S', 'X'], cw: [5, 14],
  },
  L2: {
    name: 'Costas da Mão', s: 5, a: 3, r: 11,
    anim: [[0, 'lvtSlap'], [2, 'lvtBackW', 'o'], [5, { p: 'lvtBack', gh: 0.3 }, 'snap'], [8, 'lvtBack'], [19, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 130], [6, 0]], hits: [lvtHand(5, 3, [8, -168, 122, 82], 35, 20, [220, 0], { bstun: 12 })],
    ev: [[5, 'lvtSlapFx', { x: 94, y: -146, back: 1 }]], cancel: ['S', 'X'], cw: [5, 15],
  },
  H: {
    name: 'Garra de Coral', s: 11, a: 4, r: 18,
    anim: [[0, 'ready'], [7, 'lvtRakeW', 'o'], [11, { p: 'lvtRake', gh: 0.7 }, 'snap'], [15, 'lvtRake'], [33, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [7, -20], [9, 420], [13, 0]],
    hits: [lvtHand(11, 4, [6, -170, 160, 130], 80, 26, [470, 0], { bstun: 17, stop: 9, fx: 'lvtClaw', sfx: 'lvtClaw', big: 1, chip: 5, lvtEco: 1 })],
    ev: [[10, 'lvtRakeFx', { big: 1 }]], cancel: ['S', 'X'], cw: [11, 27],
  },
  HF: {
    name: 'Maré que Empurra', s: 12, a: 5, r: 18,
    anim: [[0, 'ready'], [8, 'lvtPushW', 'o'], [12, { p: 'lvtPush', gh: 0.8 }, 'snap'], [17, 'lvtPush'], [35, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [6, 0], [8, 780], [13, 620], [17, 0]],
    hits: [lvtHand(12, 5, [4, -158, 146, 118], 76, 26, [620, 0], { bstun: 16, stop: 9, fx: 'lvtWaveHit', sfx: 'lvtPush', big: 1, chip: 5, lvtEco: 1 })],
    ev: [[8, 'lvtDustFx'], [12, 'lvtPushFx', { big: 1 }]], cancel: ['S', 'X'], cw: [12, 28],
  },
  HU: {
    name: 'Levanta, Menino', s: 8, a: 5, r: 20,
    anim: [[0, 'ready'], [5, 'lvtScoopW', 'o'], [8, { p: 'lvtScoop', gh: 0.6 }, 'snap'], [14, 'lvtScoop'], [33, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [4, 300], [9, 0]],
    hits: [lvtHand(8, 5, [0, -236, 116, 180], 62, 34, [70, -1030], { bstun: 14, akb: [60, -980], stop: 8, fx: 'lvtClaw', sfx: 'lvtClaw', big: 1 })],
    ev: [[8, 'lvtRiseFx']], jc: true, cancel: ['S', 'X'], cw: [8, 23],
  },
  K: {
    name: 'Joelhada de Cais', s: 7, a: 4, r: 13,
    anim: [[0, 'ready'], [4, 'lvtKneeW', 'o'], [7, { p: 'lvtKnee', gh: 0.4 }, 'snap'], [11, 'lvtKnee'], [24, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 90], [10, 0]], hits: [lvtKick(7, 4, LVT_LEG_F, 51, 19, [370, 0], { pad: 32 })],
    ev: [[7, 'lvtKneeFx']], cancel: ['S', 'X'], cw: [7, 18],
  },
  KD: {
    name: 'Rabo de Maré', s: 8, a: 4, r: 16,
    anim: [[0, 'ready'], [4, 'lvtTailW', 'o'], [8, { p: 'lvtTail', gh: 0.4 }, 'snap'], [12, 'lvtTail'], [28, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [4, 280], [8, 0]],
    hits: [{ f: 8, n: 4, box: [2, -48, 146, 48], dmg: 48, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'lvtKick', sfx: 'lvtTailHit' }],
    ev: [[8, 'lvtTailFx', { x: 140 }]], cancel: ['S', 'X'], cw: [8, 20],
  },
  // ================= no ar =================
  JL: {
    name: 'Tapinha no Ar', s: 4, a: 4, r: 10, air: true, landLag: 5,
    anim: [[0, 'lvtFall'], [2, 'lvtApex', 'o'], [4, 'lvtAirPalm', 'snap'], [8, 'lvtAirPalm'], [18, 'lvtFall', 'sine']],
    hits: [lvtHand(4, 4, [2, -140, 112, 92], 34, 18, [220, -160], { akb: [200, -330], h: 'high' })],
    ev: [[4, 'lvtSlapFx', { x: 86, y: -98 }]], cancel: ['S', 'X'], cw: [4, 12],
  },
  JK: {
    name: 'Pé na Espuma', s: 5, a: 5, r: 12, air: true, landLag: 6,
    anim: [[0, 'lvtFall'], [3, 'lvtAirKneeW', 'o'], [5, { p: 'lvtAirSole', gh: 0.4 }, 'snap'], [10, 'lvtAirSole'], [22, { p: 'lvtFall', gh: 0 }, 'sine']],
    hits: [lvtKick(5, 5, LVT_LEG_F, 47, 20, [320, -120], { pad: 28, akb: [300, -320], h: 'high' })],
    ev: [[5, 'lvtSoleFx']], cancel: ['S', 'X'], cw: [5, 14],
  },
  JH: {
    name: 'Garra de Gaivota', s: 8, a: 4, r: 14, air: true, landLag: 8,
    anim: [[0, 'lvtFall'], [5, 'lvtAirRakeW', 'o'], [8, { p: 'lvtAirRake', gh: 0.7 }, 'snap'], [12, 'lvtAirRake'], [26, { p: 'lvtFall', gh: 0 }, 'sine']],
    hits: [lvtHand(8, 4, [-4, -164, 134, 146], 64, 22, [300, -160], { akb: [260, -300], stop: 8, h: 'high', fx: 'lvtClaw', sfx: 'lvtClaw', big: 1 })],
    ev: [[7, 'lvtRakeFx', { air: 1 }]], cancel: ['S', 'X'], cw: [8, 17],
  },
  JLD: {
    name: 'Cascudo', s: 6, a: 14, r: 4, air: true, landLag: 8,
    anim: [[0, 'lvtFall'], [4, 'lvtApex', 'o'], [6, { p: 'lvtAirKnuck', gh: 0.5 }, 'snap'], [20, 'lvtAirKnuck'], [24, { p: 'lvtAirKnuck', gh: 0 }]],
    impulse: [[6, 880, 150]], hits: [lvtHand(6, 14, [-6, -86, 88, 112], 44, 18, [200, 0], { akb: [160, 300], h: 'high' })],
    ev: [[6, 'lvtFallFx']],
  },
  JHD: {
    name: 'Mão Pesada', s: 9, a: 6, r: 14, air: true, landLag: 9,
    anim: [[0, 'lvtFall'], [6, { p: 'lvtAirRakeW', ln: -26 }, 'o'], [9, { p: 'lvtAirRake', gh: 0.9, ln: 50 }, 'snap'], [15, 'lvtAirRake'], [29, { p: 'lvtFall', gh: 0 }, 'sine']],
    impulse: [[9, 620, 120]], hits: [lvtHand(9, 6, [-6, -136, 118, 160], 68, 22, [240, -200], { akb: [200, 820], gb: true, stop: 8, h: 'high', fx: 'lvtClaw', sfx: 'lvtPush', big: 1 })],
    ev: [[9, 'lvtFallFx', { big: 1 }]],
  },
  JKD: {
    name: 'Pisão na Onda', s: 6, a: 6, r: 14, air: true, landLag: 6, hitBounce: [200, 760],
    anim: [[0, 'lvtFall'], [3, 'lvtAirKneeW', 'o'], [6, { p: 'lvtAirStomp', gh: 0.5 }, 'snap'], [12, 'lvtAirStomp'], [26, { p: 'lvtFall', gh: 0 }, 'sine']],
    impulse: [[6, 540, 60]], hits: [lvtKick(6, 6, LVT_LEGS, 48, 20, [160, -120], { pad: 28, akb: [140, 380], h: 'high' })],
    ev: [[6, 'lvtSoleFx', { down: 1 }]],
  },
  // ================= leve com direção =================
  LF: {
    name: 'Dedo na Cara', s: 7, a: 4, r: 12,
    anim: [[0, 'ready'], [4, 'lvtPokeW', 'o'], [7, { p: 'lvtPoke', gh: 0.4 }, 'snap'], [11, 'lvtPoke'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 440], [8, 60], [10, 0]], hits: [lvtHand(7, 4, [6, -156, 136, 76], 38, 20, [260, 0], { fx: 'lvtPoke', sfx: 'lvtPoke' })],
    ev: [[7, 'lvtPokeFx', { x: 104, y: -128 }]], cancel: ['S', 'X'], cw: [7, 18],
  },
  LU: {
    name: 'Queixo Erguido', s: 6, a: 4, r: 13,
    anim: [[0, 'ready'], [3, 'lvtChinW', 'o'], [6, { p: 'lvtChin', gh: 0.4 }, 'snap'], [10, 'lvtChin'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]], hits: [lvtHand(6, 4, [2, -212, 112, 146], 36, 20, [130, 0], { akb: [110, -420] })],
    ev: [[6, 'lvtRiseFx', { small: 1 }]], cancel: ['S', 'X'], cw: [6, 17],
  },
  LD: {
    name: 'Beliscão', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'lvtPinchW', 'o'], [6, { p: 'lvtPinch', gh: 0.3 }, 'snap'], [9, 'lvtPinch'], [21, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]], hits: [lvtHand(6, 3, [6, -58, 122, 58], 33, 19, [170, 0], { h: 'low', fx: 'lvtPoke', sfx: 'lvtPinch' })],
    ev: [[6, 'lvtPinchFx']], cancel: ['S', 'X'], cw: [6, 16],
  },
  LB: {
    name: 'Vem Cá', s: 7, a: 4, r: 13,
    anim: [[0, 'ready'], [4, 'lvtHookW', 'o'], [7, { p: 'lvtHook', gh: 0.4 }, 'snap'], [11, 'lvtHook'], [24, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 200], [6, -60], [10, 0]], hits: [lvtHand(7, 4, [6, -158, 130, 96], 35, 21, [60, 0], { fx: 'lvtClaw', sfx: 'lvtClaw' })],
    ev: [[7, 'lvtHookFx']], cancel: ['S', 'X'], cw: [7, 18],
  },
  // ================= chute com direção =================
  KF: {
    name: 'Passo de Ressaca', s: 10, a: 4, r: 18,
    anim: [[0, 'ready'], [6, 'lvtSoleW', 'o'], [10, { p: 'lvtSole', gh: 0.7 }, 'snap'], [14, 'lvtSole'], [32, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [5, 80], [6, 520], [11, 80], [13, 0]], hits: [lvtKick(10, 4, LVT_LEG_F, 50, 21, [430, 0], { stop: 7 })],
    ev: [[6, 'lvtDustFx'], [10, 'lvtSoleFx', { big: 1 }]], cancel: ['S', 'X'], cw: [10, 21],
  },
  KU: {
    name: 'Barra da Saia', s: 8, a: 5, r: 16,
    anim: [[0, 'ready'], [4, 'lvtHemW', 'o'], [8, { p: 'lvtHem', gh: 0.6 }, 'snap'], [13, 'lvtHem'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [9, 0]], hits: [lvtKick(8, 5, LVT_LEG_F, 54, 22, [160, 0], { pad: 32, akb: [130, -460] })],
    ev: [[8, 'lvtHemFx']], cancel: ['S', 'X'], cw: [8, 20],
  },
  KB: {
    name: 'Meia-Volta', s: 9, a: 4, r: 15,
    anim: [[0, 'ready'], [5, 'lvtTurnW', 'o'], [9, { p: 'lvtTurn', gh: 0.5 }, 'snap'], [13, 'lvtTurn'], [28, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 300], [9, 60], [12, -60], [18, 0]], hits: [lvtKick(9, 4, LVT_LEG_B, 56, 22, [420, 0], { pad: 28, stop: 7 })],
    ev: [[9, 'lvtSoleFx', { back: 1 }]], cancel: ['S', 'X'], cw: [9, 20],
  },
  // ================= etapa 2 =================
  LF2: {
    name: 'Sermão', s: 5, a: 3, r: 12,
    anim: [[0, 'lvtPoke'], [2, 'lvtPokeW', 'o'], [5, { p: 'lvtPoke2', gh: 0.4 }, 'snap'], [8, 'lvtPoke2'], [20, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 400], [6, 0]], hits: [lvtHand(5, 3, [2, -164, 134, 92], 31, 22, [180, 0], { fx: 'lvtPoke', sfx: 'lvtPoke' })], ev: [[5, 'lvtPokeFx', { x: 106, y: -140 }]],
  },
  LU2: {
    name: 'Olha para Mim', s: 5, a: 3, r: 12,
    anim: [[0, 'lvtChin'], [2, 'lvtChinW', 'o'], [5, { p: 'lvtChin2', gh: 0.4 }, 'snap'], [8, 'lvtChin2'], [20, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 280], [6, 0]], hits: [lvtHand(5, 3, [0, -216, 122, 154], 30, 22, [140, 0], { akb: [110, -380] })], ev: [[5, 'lvtSlapFx', { x: 80, y: -172 }]],
  },
  LD2: {
    name: 'Beliscão Torcido', s: 5, a: 3, r: 12,
    anim: [[0, 'lvtPinch'], [2, 'lvtPinchW', 'o'], [5, { p: 'lvtPinch2', gh: 0.3 }, 'snap'], [8, 'lvtPinch2'], [20, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 300], [6, 0]], hits: [lvtHand(5, 3, [2, -58, 132, 58], 28, 22, [150, 0], { h: 'low', fx: 'lvtPoke', sfx: 'lvtPinch' })], ev: [[5, 'lvtPinchFx', { twist: 1 }]],
  },
  LB2: {
    name: 'Anda Logo', s: 6, a: 3, r: 12,
    anim: [[0, 'lvtHook'], [3, 'lvtHookW', 'o'], [6, { p: 'lvtHook', gh: 0.4, ln: -20 }, 'snap'], [9, 'lvtHook'], [21, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 340], [6, 0]], hits: [lvtHand(6, 3, [0, -160, 136, 104], 30, 23, [-40, 0], { fx: 'lvtClaw', sfx: 'lvtClaw' })], ev: [[6, 'lvtHookFx']],
  },
  K2: {
    name: 'Joelho Duplo', s: 6, a: 3, r: 13,
    anim: [[0, 'lvtKnee'], [3, 'lvtKneeW', 'o'], [6, { p: 'lvtKnee2', gh: 0.4 }, 'snap'], [9, 'lvtKnee2'], [22, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 380], [7, 0]], hits: [lvtKick(6, 3, LVT_LEG_B, 38, 23, [200, 0], { pad: 34 })], ev: [[6, 'lvtKneeFx', { b: 1 }]],
  },
  KF2: {
    name: 'Segundo Passo', s: 7, a: 3, r: 13,
    anim: [[0, 'lvtSole'], [4, 'lvtSoleW', 'o'], [7, { p: 'lvtSole2', gh: 0.5 }, 'snap'], [10, 'lvtSole2'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 440], [8, 0]], hits: [lvtKick(7, 3, LVT_LEG_B, 36, 24, [220, 0])], ev: [[7, 'lvtSoleFx', { b: 1 }]],
  },
  KU2: {
    name: 'Barra Dobrada', s: 6, a: 4, r: 13,
    anim: [[0, 'lvtHem'], [3, { p: 'lvtHem', fF: [50, -140] }, 'o'], [6, { p: 'lvtHeelDn', gh: 0.5 }, 'snap'], [10, 'lvtHeelDn'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 340], [7, 0]], hits: [lvtKick(6, 4, LVT_LEG_F, 40, 24, [130, 0], { pad: 34, akb: [110, -380] })], ev: [[6, 'lvtHemFx', { down: 1 }]],
  },
  KD2: {
    name: 'Rabo de Volta', s: 6, a: 4, r: 13,
    anim: [[0, 'lvtTail'], [3, 'lvtTailW', 'o'], [6, { p: 'lvtTail2', gh: 0.4 }, 'snap'], [10, 'lvtTail2'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 360], [7, 0]], hits: [{ f: 6, n: 4, box: [0, -50, 152, 50], dmg: 36, stun: 23, bstun: 12, kb: [130, 0], stop: 6, h: 'low', fx: 'lvtKick', sfx: 'lvtTailHit' }], ev: [[6, 'lvtTailFx', { x: 142, back: 1 }]],
  },
  KB2: {
    name: 'Calcanhar de Cais', s: 7, a: 3, r: 13,
    anim: [[0, 'lvtTurn'], [4, 'lvtStampW', 'o'], [7, { p: 'lvtStamp', gh: 0.4 }, 'snap'], [10, 'lvtStamp'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 540], [8, 0]], hits: [lvtKick(7, 3, LVT_LEG_F, 40, 24, [90, 0], { pad: 32 })], ev: [[7, 'lvtStompFx']],
  },
});
