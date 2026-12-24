// Filó — aberturas com direção e a etapa 2 de cada sequência. Leve = as patas de alfinete (furam, engancham, riscam) com as
// mãos conduzindo os bilros; chute = os tamancos dela, balançando no corpo pendurado entre as patas.
'use strict';

Object.assign(FIL_DEF.poses, filPoses({
  filReachW: { hip: [-16, -88], ln: 8, hd: 2, hF: [8, 14], hB: [-14, 20], fF: [0, -12], fB: [-18, -16], aux: 1 },
  filReach: { hip: [22, -88], ln: 34, hd: -18, hF: [60, -6], hB: [-24, 26], fF: [-20, -24], fB: [-36, -30], aux: 1 },
  filPluckW: { hip: [-2, -78], ln: 22, hd: -4, hF: [26, 30], hB: [18, 26], fF: [8, -8], fB: [-10, -10], aux: 2 },
  filPluckUp: { hip: [6, -102], ln: -6, hd: -16, hF: [36, -46], hB: [18, 4], fF: [4, -18], fB: [-12, -26], aux: 2 },
  filPluckUp2: { hip: [8, -106], ln: -12, hd: -20, hF: [14, 0], hB: [38, -48], fF: [0, -22], fB: [-16, -28], aux: 2 },
  filHemW: { hip: [-8, -72], ln: 18, hd: -2, hF: [28, 6], hB: [-8, 22], fF: [8, -8], fB: [-12, -8], aux: 1 },
  filHem: { hip: [6, -62], ln: 38, hd: -14, hF: [46, 30], hB: [-24, 16], fF: [-8, -8], fB: [-26, -12], aux: 1 },
  filHem2: { hip: [10, -64], ln: 34, hd: -12, hF: [4, 34], hB: [50, 26], fF: [-12, -8], fB: [-30, -14], aux: 1 },
  filHookW: { hip: [4, -92], ln: 20, hd: -4, hF: [48, -10], hB: [30, 6], fF: [-4, -14], fB: [-20, -20], aux: 2 },
  filHook: { hip: [-14, -92], ln: -14, hd: 8, hF: [16, 6], hB: [6, 14], fF: [18, -16], fB: [2, -24], aux: 2 },
  // tamancos
  filSwingW: { hip: [-18, -96], ln: 16, hd: -2, hF: [28, -14], hB: [-20, 6], fF: [-54, -36], fB: [-66, -50], aux: 1 },
  filSwing: { hip: [26, -100], ln: -38, hd: 20, hF: [-4, 18], hB: [-40, 4], fF: [106, -78], fB: [96, -58], aux: 1 },
  filHeelUpW: { hip: [-4, -86], ln: 6, hd: 0, hF: [24, 8], hB: [-22, 10], fF: [-12, -10], fB: [-26, -14], aux: 1 },
  filHeelUp: { hip: [8, -110], ln: -44, hd: 24, hF: [-6, 20], hB: [-44, 2], fF: [62, -178], fB: [34, -120], aux: 1 },
  filBackW: { hip: [6, -92], ln: 26, hd: -8, hF: [30, 12], hB: [16, 26], fF: [10, -18], fB: [0, -22], aux: 1 },
  filBack: { hip: [-6, -98], ln: -30, hd: 12, hF: [18, 24], hB: [-28, 16], fF: [78, -92], fB: [-14, -28], aux: 1 },
  filToeA: { hip: [12, -94], ln: -18, hd: 8, hF: [20, 14], hB: [-28, 14], fF: [94, -82], fB: [-6, -24], aux: 1 },
  filToeB: { hip: [16, -92], ln: -22, hd: 10, hF: [-14, 18], hB: [32, 6], fF: [-10, -26], fB: [98, -64], aux: 1 },
  filStampW: { hip: [0, -112], ln: -10, hd: 6, hF: [28, -20], hB: [-28, -16], fF: [30, -88], fB: [14, -78], aux: 1 },
  filStampDn: { hip: [16, -88], ln: 18, hd: -4, hF: [36, 10], hB: [-32, 4], fF: [58, -10], fB: [42, -8], aux: 1 },
}));

// moldes da casa: golpe de pata (caixa) e golpe de tamanco (juntas)
const filLegHit = (f, n, box, dmg, stun, kb, o) => Object.assign({ f, n, box, dmg, stun, bstun: 12, kb, stop: 5, h: 'mid', fx: 'filPrick', sfx: 'filTap' }, o);
const filClogHit = (f, n, seg, dmg, stun, kb, o) => Object.assign({ f, n, seg, pad: 22, dmg, stun, bstun: 13, kb, stop: 6, h: 'mid', fx: 'filClog', sfx: 'filClog' }, o);

Object.assign(MOVES.filo, {
  // ================= leve com direção =================
  LF: {
    name: 'Ponto Corrido', s: 7, a: 4, r: 12,
    anim: [[0, 'ready'], [3, 'filReachW', 'o'], [7, { p: 'filReach', gh: 0.4 }, 'snap'], [11, 'filReach'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 60], [10, 0]], pat: [[0, 2, 7, 12, 142, -98]],
    hits: [filLegHit(7, 4, [10, -138, 138, 76], 38, 20, [260, 0])],
    ev: [[7, 'filPokeFx', { x: 142, y: -98 }]], cancel: ['S', 'X'], cw: [7, 18],
  },
  LU: {
    name: 'Ponto Puxado', s: 6, a: 4, r: 13,
    anim: [[0, 'ready'], [3, 'filPluckW', 'o'], [6, { p: 'filPluckUp', gh: 0.4 }, 'snap'], [10, 'filPluckUp'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]], pat: [[0, 2, 6, 12, 98, -178]],
    hits: [filLegHit(6, 4, [4, -210, 114, 142], 36, 20, [130, 0], { akb: [110, -420] })],
    ev: [[6, 'filPokeFx', { x: 98, y: -178 }]], cancel: ['S', 'X'], cw: [6, 17],
  },
  LD: {
    name: 'Bainha', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'filHemW', 'o'], [6, { p: 'filHem', gh: 0.3 }, 'snap'], [9, 'filHem'], [21, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 220], [7, 0]], pat: [[0, 2, 6, 11, 126, -18]],
    hits: [filLegHit(6, 3, [10, -52, 124, 52], 33, 19, [170, 0], { h: 'low' })],
    ev: [[6, 'filPokeFx', { x: 126, y: -18 }]], cancel: ['S', 'X'], cw: [6, 16],
  },
  LB: {
    name: 'Ponto de Gancho', s: 7, a: 4, r: 13,
    anim: [[0, 'ready'], [4, 'filHookW', 'o'], [7, { p: 'filHook', gh: 0.4 }, 'snap'], [11, 'filHook'], [24, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 160], [6, -60], [10, 0]], pat: [[0, 1, 4, 11, 138, -112], [3, 2, 7, 12, 112, -88]],
    hits: [filLegHit(7, 4, [10, -146, 132, 88], 35, 21, [60, 0], { fx: 'filLace' })],
    ev: [[7, 'filPokeFx', { x: 124, y: -100 }]], cancel: ['S', 'X'], cw: [7, 18],
  },
  // ================= chute com direção =================
  KF: {
    name: 'Balanço de Tamanco', s: 10, a: 4, r: 15,
    anim: [[0, 'ready'], [6, 'filSwingW', 'o'], [10, { p: 'filSwing', gh: 0.7 }, 'snap'], [14, 'filSwing'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [5, 80], [6, 520], [11, 80], [13, 0]],
    hits: [filClogHit(10, 4, FIL_CLOGS, 58, 21, [430, 0], { stop: 7 })],
    ev: [[6, 'filDustFx'], [10, 'filClogFx', { big: 1 }]], cancel: ['S', 'X'], cw: [10, 21],
  },
  KU: {
    name: 'Tamanco no Teto', s: 8, a: 5, r: 16,
    anim: [[0, 'ready'], [4, 'filHeelUpW', 'o'], [8, { p: 'filHeelUp', gh: 0.6 }, 'snap'], [13, 'filHeelUp'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 380], [9, 0]],
    hits: [filClogHit(8, 5, FIL_CLOGS, 54, 22, [160, 0], { pad: 26, akb: [130, -460] })],
    ev: [[8, 'filClogFx']], cancel: ['S', 'X'], cw: [8, 20],
  },
  KB: {
    name: 'Coice de Lado', s: 9, a: 4, r: 15,
    anim: [[0, 'ready'], [5, 'filBackW', 'o'], [9, { p: 'filBack', gh: 0.5 }, 'snap'], [13, 'filBack'], [28, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 260], [9, 60], [12, -120], [18, 0]],
    hits: [filClogHit(9, 4, FIL_LEG_F, 56, 22, [420, 0], { pad: 26, stop: 7 })],
    ev: [[9, 'filClogFx']], cancel: ['S', 'X'], cw: [9, 20],
  },
  // ================= etapa 2 =================
  LF2: {
    name: 'Ponto Atrás', s: 5, a: 3, r: 12,
    anim: [[0, 'filReach'], [2, 'filJab2W', 'o'], [5, { p: 'filJab2', gh: 0.4 }, 'snap'], [8, 'filJab2'], [20, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 380], [6, 0]], pat: [[3, 1, 5, 10, 136, -116]],
    hits: [filLegHit(5, 3, [6, -150, 136, 86], 31, 22, [180, 0])], ev: [[5, 'filPokeFx', { x: 136, y: -116 }]],
  },
  LU2: {
    name: 'Ponto Alto Dobrado', s: 5, a: 3, r: 12,
    anim: [[0, 'filPluckUp'], [2, 'filPluckW', 'o'], [5, { p: 'filPluckUp2', gh: 0.4 }, 'snap'], [8, 'filPluckUp2'], [20, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 260], [6, 0]], pat: [[3, 1, 5, 10, 104, -188]],
    hits: [filLegHit(5, 3, [2, -216, 122, 152], 30, 22, [140, 0], { akb: [110, -380] })], ev: [[5, 'filPokeFx', { x: 104, y: -188 }]],
  },
  LD2: {
    name: 'Bainha Dupla', s: 5, a: 3, r: 12,
    anim: [[0, 'filHem'], [2, 'filHemW', 'o'], [5, { p: 'filHem2', gh: 0.3 }, 'snap'], [8, 'filHem2'], [20, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 280], [6, 0]], pat: [[3, 1, 5, 10, 130, -14]],
    hits: [filLegHit(5, 3, [6, -52, 132, 52], 28, 22, [150, 0], { h: 'low' })], ev: [[5, 'filPokeFx', { x: 130, y: -14 }]],
  },
  LB2: {
    name: 'Laço Apertado', s: 6, a: 3, r: 12,
    anim: [[0, 'filHook'], [3, 'filHookW', 'o'], [6, { p: 'filHook', gh: 0.4, ln: -20 }, 'snap'], [9, 'filHook'], [21, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 320], [6, 0]], pat: [[0, 1, 6, 11, 122, -130], [3, 1, 6, 11, 126, -84]],
    hits: [filLegHit(6, 3, [2, -154, 136, 100], 30, 23, [-40, 0], { fx: 'filLace' })], ev: [[6, 'filPokeFx', { x: 122, y: -106 }]],
  },
  K2: {
    name: 'Bico do Tamanco', s: 6, a: 3, r: 13,
    anim: [[0, 'filClog'], [3, 'filClogW', 'o'], [6, { p: 'filToeA', gh: 0.4 }, 'snap'], [9, 'filToeA'], [22, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 320], [7, 0]], hits: [filClogHit(6, 3, FIL_LEG_F, 38, 23, [200, 0])], ev: [[6, 'filClogFx']],
  },
  KF2: {
    name: 'Volta do Balanço', s: 7, a: 3, r: 13,
    anim: [[0, 'filSwing'], [4, 'filClogW', 'o'], [7, { p: 'filToeB', gh: 0.5 }, 'snap'], [10, 'filToeB'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 440], [8, 0]], hits: [filClogHit(7, 3, FIL_LEG_B, 42, 24, [220, 0], { pad: 24 })], ev: [[7, 'filClogFx']],
  },
  KU2: {
    name: 'Calcanhar de Teto', s: 6, a: 4, r: 13,
    anim: [[0, 'filHeelUp'], [3, 'filStampW', 'o'], [6, { p: 'filClog', gh: 0.5 }, 'snap'], [10, 'filClog'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 320], [7, 0]], hits: [filClogHit(6, 4, FIL_CLOGS, 40, 24, [130, 0], { pad: 26, akb: [110, -380] })], ev: [[6, 'filClogFx']],
  },
  KD2: {
    name: 'Varrida de Volta', s: 6, a: 4, r: 13,
    anim: [[0, 'filSweep'], [3, 'filSweepW', 'o'], [6, { p: 'filSweep', gh: 0.4 }, 'snap'], [10, 'filSweep'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 340], [7, 0]], pat: [[3, 1, 6, 12, 148, -10]],
    hits: [filLegHit(6, 4, [4, -46, 154, 46], 36, 23, [130, 0], { h: 'low', fx: 'filClog', sfx: 'filSweep' })], ev: [[6, 'filSweepFx', { x: 146 }]],
  },
  KB2: {
    name: 'Pisa no Pedal', s: 7, a: 3, r: 13,
    anim: [[0, 'filBack'], [4, 'filStampW', 'o'], [7, { p: 'filStampDn', gh: 0.4 }, 'snap'], [10, 'filStampDn'], [23, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 520], [8, 0]], hits: [filClogHit(7, 3, FIL_CLOGS, 40, 24, [90, 0], { pad: 30 })], ev: [[7, 'filClogFx'], [7, 'filDustFx']],
  },
});
