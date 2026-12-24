// Holy — aberturas com direção e a etapa 2 de cada sequência. Leve = a pena-lâmina que sai do pulso (corta, espeta,
// engancha); chute = a perna de mármore, comprida e reta, com a saia de penas abrindo atrás dela.
'use strict';

Object.assign(BH_DEF.poses, bhPoses({
  bhQuillW: { hip: [-14, -84], ln: 2, hd: 4, hF: [6, 6], hB: [-20, 30], fF: [12, 0], fB: [-32, 0], aux: 1 },
  bhQuill: { hip: [20, -80], ln: 26, hd: -14, hF: [61, -6], hB: [-30, 26], fF: [38, 0], fB: [-30, 0], aux: 1 },
  bhQuill2: { hip: [24, -80], ln: 28, hd: -14, hF: [-14, 20], hB: [62, -8], fF: [-6, 0], fB: [40, 0], aux: 2 },
  bhUpCutW: { hip: [-4, -70], ln: 22, hd: -6, hF: [22, 34], hB: [-18, 30], fF: [16, 0], fB: [-24, 0], aux: 1 },
  bhUpCut: { hip: [6, -87], ln: -4, hd: -18, hF: [34, -50], hB: [-24, 32], fF: [16, 0], fB: [-18, 0], aux: 1 },
  bhUpCut2: { hip: [8, -88], ln: -10, hd: -22, hF: [8, 14], hB: [36, -50], fF: [14, 0], fB: [-20, 0], aux: 2 },
  bhLowCutW: { hip: [-8, -62], ln: 20, hd: -4, hF: [12, 6], hB: [-20, 28], fF: [20, 0], fB: [-30, 0], aux: 1 },
  bhLowCut: { hip: [8, -52], ln: 38, hd: -16, hF: [48, 38], hB: [-28, 16], fF: [34, 0], fB: [-36, 0], aux: 1 },
  bhLowCut2: { hip: [10, -52], ln: 34, hd: -14, hF: [0, 42], hB: [54, 30], fF: [30, 0], fB: [-40, 0], aux: 2 },
  bhHookW: { hip: [6, -82], ln: 16, hd: -4, hF: [58, -8], hB: [-22, 30], fF: [24, 0], fB: [-24, 0], aux: 1 },
  bhHook: { hip: [-12, -84], ln: -10, hd: 6, hF: [18, 10], hB: [-30, 24], fF: [18, 0], fB: [-28, 0], aux: 1 },
  bhHook2: { hip: [-8, -84], ln: 4, hd: 2, hF: [-6, 26], hB: [26, 0], fF: [20, 0], fB: [-26, 0], aux: 2 },
  // chutes
  bhStrideW: { hip: [-6, -86], ln: 8, hd: 0, hF: [26, 10], hB: [-22, 32], fF: [20, -52], fB: [-18, 0] },
  bhStride: { hip: [24, -84], ln: -8, hd: 6, hF: [22, 26], hB: [-40, 16], fF: [102, -58], fB: [-18, 0] },
  bhBellW: { hip: [-2, -80], ln: 14, hd: -4, hF: [28, 14], hB: [-24, 26], fF: [-14, -14], fB: [-14, 0] },
  bhBell: { hip: [6, -90], ln: -34, hd: 14, hF: [4, 26], hB: [-42, 14], fF: [58, -160], fB: [-4, 0] },
  bhTurnW: { hip: [2, -84], ln: 24, hd: -10, hF: [24, 20], hB: [10, 34], fF: [16, 0], fB: [-2, -22] },
  bhTurn: { hip: [8, -86], ln: -26, hd: 10, hF: [12, 30], hB: [-38, 12], fF: [-6, 0], fB: [92, -96] },
  bhKnee: { hip: [18, -88], ln: 4, hd: -8, hF: [40, -22], hB: [-26, 18], fF: [40, -52], fB: [-10, 0] },
  bhStep2: { hip: [30, -84], ln: -14, hd: 8, hF: [-6, 24], hB: [34, 10], fF: [-8, 0], fB: [108, -72] },
  bhBell2: { hip: [10, -90], ln: -38, hd: 16, hF: [-4, 26], hB: [-40, 8], fF: [-6, 0], fB: [66, -154] },
  bhHem2: { hip: [6, -56], ln: 26, hd: -8, hF: [-10, 34], hB: [44, 20], fF: [-30, 0], fB: [36, 0] },
  bhStampW: { hip: [0, -90], ln: -8, hd: 6, hF: [30, -26], hB: [-30, -22], fF: [36, -88], fB: [-8, 0] },
  bhStamp: { hip: [18, -78], ln: 20, hd: -6, hF: [38, 14], hB: [-36, 6], fF: [56, 0], fB: [-20, 0] },
}));

// moldes da casa: pena-lâmina (caixa) e perna de mármore (juntas)
const bhQuillHit = (f, n, box, dmg, stun, kb, o) => Object.assign({ f, n, box, dmg, stun, bstun: 12, kb, stop: 5, h: 'mid', fx: 'bhQuill', sfx: 'bhQuill' }, o);
const bhLegHit = (f, n, seg, dmg, stun, kb, o) => Object.assign({ f, n, seg, pad: 24, dmg, stun, bstun: 13, kb, stop: 6, h: 'mid', fx: 'bhHeel', sfx: 'bhHeel' }, o);

Object.assign(MOVES.holy, {
  // ================= leve com direção =================
  LF: {
    name: 'Cálamo', s: 7, a: 4, r: 12,
    anim: [[0, 'ready'], [4, 'bhQuillW', 'o'], [7, { p: 'bhQuill', gh: 0.4 }, 'snap'], [11, 'bhQuill'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 440], [8, 60], [10, 0]], wg: [[0, 'half']],
    hits: [bhQuillHit(7, 4, [10, -146, 142, 74], 35, 20, [260, 0])], ev: [[7, 'bhThrustFx', { x: 150, y: -112 }]], cancel: ['S', 'X'], cw: [7, 18],
  },
  LU: {
    name: 'Pena ao Alto', s: 6, a: 4, r: 13,
    anim: [[0, 'ready'], [3, 'bhUpCutW', 'o'], [6, { p: 'bhUpCut', gh: 0.4 }, 'snap'], [10, 'bhUpCut'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]], wg: [[0, 'half']],
    hits: [bhQuillHit(6, 4, [4, -222, 114, 152], 33, 20, [130, 0], { akb: [110, -420] })], ev: [[5, 'bhSlashFx', { a0: 60, a1: -100, r: 104 }]], cancel: ['S', 'X'], cw: [6, 17],
  },
  LD: {
    name: 'Pena Rasteira', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'bhLowCutW', 'o'], [6, { p: 'bhLowCut', gh: 0.3 }, 'snap'], [9, 'bhLowCut'], [21, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 220], [7, 0]], wg: [[0, 'half']],
    hits: [bhQuillHit(6, 3, [10, -54, 126, 54], 30, 19, [170, 0], { h: 'low' })], ev: [[5, 'bhLowFx', { x: 128 }]], cancel: ['S', 'X'], cw: [6, 16],
  },
  LB: {
    name: 'Gancho de Asa', s: 7, a: 4, r: 13,
    anim: [[0, 'ready'], [4, 'bhHookW', 'o'], [7, { p: 'bhHook', gh: 0.4 }, 'snap'], [11, 'bhHook'], [24, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 160], [6, -60], [10, 0]], wg: [[0, 'slamW'], [5, 'hook'], [16, 'half']],
    hits: [bhQuillHit(7, 4, [10, -160, 132, 100], 32, 21, [60, 0], { fx: 'bhWing' })], ev: [[6, 'bhWingFx', { a0: -30, a1: 70, r: 128, back: 1 }]], cancel: ['S', 'X'], cw: [7, 18],
  },
  LF2: {
    name: 'Cálamo Dobrado', s: 5, a: 3, r: 12, hidden: true,
    anim: [[0, 'bhQuill'], [2, 'bhQuillW', 'o'], [5, { p: 'bhQuill2', gh: 0.4 }, 'snap'], [8, 'bhQuill2'], [20, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 420], [6, 60], [8, 0]], hits: [bhQuillHit(5, 3, [10, -148, 146, 76], 28, 22, [170, 0])], ev: [[5, 'bhThrustFx', { x: 154, y: -116 }]],
  },
  LU2: {
    name: 'Pena Cruzada', s: 5, a: 3, r: 12, hidden: true,
    anim: [[0, 'bhUpCut'], [2, 'bhUpCutW', 'o'], [5, { p: 'bhUpCut2', gh: 0.4 }, 'snap'], [8, 'bhUpCut2'], [20, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 300], [6, 0]], hits: [bhQuillHit(5, 3, [2, -226, 124, 168], 27, 22, [90, 0], { akb: [90, -420] })], ev: [[4, 'bhSlashFx', { a0: 40, a1: -120, r: 108 }]],
  },
  LD2: {
    name: 'Volta Rasteira', s: 5, a: 3, r: 12, hidden: true,
    anim: [[0, 'bhLowCut'], [2, 'bhLowCutW', 'o'], [5, { p: 'bhLowCut2', gh: 0.4 }, 'snap'], [8, 'bhLowCut2'], [20, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 300], [6, 0]], hits: [bhQuillHit(5, 3, [6, -54, 140, 54], 25, 22, [100, 0], { h: 'low' })], ev: [[4, 'bhLowFx', { x: 136, back: 1 }]],
  },
  LB2: {
    name: 'Gancho Fechado', s: 6, a: 3, r: 12, hidden: true,
    anim: [[0, 'bhHook'], [3, 'bhHookW', 'o'], [6, { p: 'bhHook2', gh: 0.4 }, 'snap'], [9, 'bhHook2'], [21, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 280], [7, 0]], wg: [[0, 'slamW'], [4, 'hook'], [14, 'half']], hits: [bhQuillHit(6, 3, [6, -164, 140, 104], 27, 23, [40, 0], { fx: 'bhWing' })], ev: [[5, 'bhWingFx', { a0: -60, a1: 60, r: 126, back: 1 }]],
  },
  // ================= chute com direção =================
  KF: {
    name: 'Passo do Trono', s: 10, a: 4, r: 15,
    anim: [[0, 'ready'], [6, 'bhStrideW', 'o'], [10, { p: 'bhStride', gh: 0.5 }, 'snap'], [14, 'bhStride'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [4, 520], [11, 120], [14, 0]], wg: [[0, 'skirtUp'], [16, 'half']],
    hits: [bhLegHit(10, 4, BH_LEG_F, 54, 22, [430, 0], { stop: 7 })], ev: [[10, 'bhHeelFx']], cancel: ['S', 'X'], cw: [10, 22],
  },
  KU: {
    name: 'Calcanhar de Sino', s: 8, a: 5, r: 16,
    anim: [[0, 'ready'], [5, 'bhBellW', 'o'], [8, { p: 'bhBell', gh: 0.5 }, 'snap'], [13, 'bhBell'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 340], [9, 60], [11, 0]], wg: [[0, 'skirtUp'], [16, 'half']],
    hits: [bhLegHit(8, 5, BH_LEG_F, 50, 22, [160, 0], { akb: [130, -520], pad: 30 })], ev: [[8, 'bhHeelFx', { up: 1 }]], cancel: ['S', 'X'], cw: [8, 21],
  },
  KB: {
    name: 'Meia-Volta do Altar', s: 9, a: 4, r: 15,
    anim: [[0, 'ready'], [5, 'bhTurnW', 'o'], [9, { p: 'bhTurn', gh: 0.5 }, 'snap'], [13, 'bhTurn'], [28, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 280], [10, 0]], wg: [[0, 'skirtUp'], [15, 'half']],
    hits: [bhLegHit(9, 4, BH_LEG_B, 52, 23, [320, 0])], ev: [[8, 'bhHeelFx', { b: 1 }]], cancel: ['S', 'X'], cw: [9, 21],
  },
  K2: {
    name: 'Joelho de Gesso', s: 6, a: 3, r: 13, hidden: true,
    anim: [[0, 'bhKick'], [3, 'bhKickW', 'o'], [6, { p: 'bhKnee', gh: 0.4 }, 'snap'], [9, 'bhKnee'], [22, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 480], [7, 40], [9, 0]], wg: [[0, 'skirtUp']], hits: [bhLegHit(6, 3, BH_LEG_F, 34, 24, [150, 0], { pad: 32 })], ev: [[6, 'bhHeelFx', { knee: 1 }]],
  },
  KF2: {
    name: 'Segundo Degrau', s: 7, a: 3, r: 13, hidden: true,
    anim: [[0, 'bhStride'], [4, { p: 'bhTurnW', hip: [14, -84] }, 'o'], [7, { p: 'bhStep2', gh: 0.5 }, 'snap'], [10, 'bhStep2'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 520], [8, 60], [10, 0]], wg: [[0, 'skirtUp']], hits: [bhLegHit(7, 3, BH_LEG_B, 38, 24, [190, 0])], ev: [[7, 'bhHeelFx', { b: 1 }]],
  },
  KU2: {
    name: 'Sino Rachado', s: 6, a: 4, r: 13, hidden: true,
    anim: [[0, 'bhBell'], [3, 'bhBellW', 'o'], [6, { p: 'bhBell2', gh: 0.5 }, 'snap'], [10, 'bhBell2'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 380], [7, 40], [9, 0]], wg: [[0, 'skirtUp']], hits: [bhLegHit(6, 4, BH_LEG_B, 36, 24, [90, 0], { akb: [90, -460], pad: 32 })], ev: [[6, 'bhHeelFx', { up: 1, b: 1 }]],
  },
  KD2: {
    name: 'Contrassaia', s: 6, a: 4, r: 13, hidden: true,
    anim: [[0, 'bhHem'], [3, 'bhHemW', 'o'], [6, { p: 'bhHem2', gh: 0.4 }, 'snap'], [10, 'bhHem2'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 340], [7, 0]], wg: [[0, 'sweepW'], [4, 'sweep'], [13, 'half']], hits: [bhQuillHit(6, 4, [4, -50, 156, 50], 33, 23, [130, 0], { h: 'low', sfx: 'bhSweep' })], ev: [[5, 'bhLowFx', { x: 148, back: 1 }]],
  },
  KB2: {
    name: 'Pisada do Juízo', s: 7, a: 3, r: 13, hidden: true,
    anim: [[0, 'bhTurn'], [4, 'bhStampW', 'o'], [7, { p: 'bhStamp', gh: 0.4 }, 'snap'], [10, 'bhStamp'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 520], [8, 0]], wg: [[0, 'skirtUp']], hits: [bhLegHit(7, 3, BH_LEG_F, 36, 24, [90, 0], { pad: 32 })], ev: [[7, 'bhHeelFx'], [7, 'bhDustFx']],
  },
});
