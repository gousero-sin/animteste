// Destiny — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Nos combos fluidos as ANKHS SEGURAM o
// oponente (dtnGrip): para onde o feitiço vai, ele vai. O último golpe de cada um soma ankh ou stack (`stack`).
// Leve: parado é a Oferenda de Ouro — três ankhs cravam em volta dele e a monumental desce; → é a Procissão do Sol — anda
// empurrando, cada passo acende uma ankh no chão e a lança de sol o arremessa; ↓ é o Sepultamento — a areia engole, a
// tampa do sarcófago bate; ↑ é a Barca de Rá — a barca solar o leva para o céu; ← é a Travessia dos Mortos — vira areia,
// passa por dentro dele e reaparece do outro lado.
// Chute: parado é a Dança do Escaravelho — asas de ouro abrem a cada chute; → é o Galope de Sekhmet — corre com o oponente e a
// garra da leoa fecha; ↓ é o Pilão de Ptah — duas varridas e o machado que quica; ↑ é o Voo de Hórus — sobe de asas abertas e
// mergulha com ele; ← é a Balança Virada — salta por cima dele e o calcanhar pesa o golpe do outro lado.
'use strict';

Object.assign(CHAR_DEFS.destiny.poses, dtnPoses({
  // etapas 2
  dtnStep2W: { hip: [6, -79], ln: 8, hd: -2, hF: [16, -28], hB: [-10, 4], fF: [52, 0], fB: [-36, 0], pl: 44, pa: 150, aux: 2 },
  dtnStep2: { hip: [28, -73], ln: 22, hd: -8, hF: [60, -14], hB: [-28, 16], fF: [78, 0], fB: [-44, 0], pl: 78, pa: 0, aux: 2, glow: 0.6 },
  dtnLow2W: { hip: [2, -53], ln: 28, hd: -2, hF: [10, 20], hB: [4, 26], fF: [44, 0], fB: [-48, 0], pl: 50, pa: 150, aux: 1 },
  dtnLow2: { hip: [18, -47], ln: 36, hd: -10, hF: [56, 22], hB: [-10, 24], fF: [66, 0], fB: [-50, 0], pl: 112, pa: 14, aux: 1, glow: 0.5 },
  dtnUp2: { hip: [10, -89], ln: -10, hd: -22, hF: [40, -50], hB: [-16, 8], fF: [46, 0], fB: [-32, 0], pl: 106, pa: -68, aux: 2, glow: 0.7 },
  dtnLasso2W: { hip: [-14, -85], ln: -10, hd: 2, hF: [32, -36], hB: [-8, 0], fF: [28, 0], fB: [-44, 0], pl: 56, pa: -36, aux: 1 },
  dtnLasso2: { hip: [-12, -81], ln: 4, hd: -8, hF: [58, -18], hB: [-18, 8], fF: [30, 0], fB: [-46, 0], pl: 116, pa: 0, aux: 1, glow: 0.6 },
  dtnKick2W: { hip: [2, -85], ln: 6, hd: 0, hF: [42, -14], hB: [-22, -2], fF: [24, 0], fB: [-20, -38] },
  dtnKick2: { hip: [10, -89], ln: -22, hd: 10, hF: [32, -26], hB: [-38, -6], fF: [20, 0], fB: [106, -84], glow: 0.4 },
  dtnFly2W: { hip: [8, -82], ln: 12, hd: -2, hF: [-22, 2], hB: [-42, 6], fF: [44, -6], fB: [-34, 0], glow: 0.5 },
  dtnFly2: { hip: [26, -89], ln: -18, hd: 8, hF: [-28, 2], hB: [-46, -4], fF: [120, -62], fB: [-16, -14], glow: 0.7 },
  dtnScoopW: { hip: [0, -55], ln: 24, hd: 2, hF: [38, 16], hB: [-6, 22], fF: [34, 0], fB: [-36, 0] },
  dtnScoop: { hip: [8, -63], ln: 18, hd: -14, hF: [52, 0], hB: [-16, 12], fF: [88, -54], fB: [-42, 0], glow: 0.6 },
  dtnAirUpKick: { hip: [0, -87], ln: -30, hd: -14, hF: [30, -30], hB: [-30, -18], fF: [58, -154], fB: [-8, -40], glow: 0.5 },

  // ---------- leve parado: a Oferenda de Ouro ----------
  dtnOfferHold: { hip: [6, -83], ln: 10, hd: -8, hF: [58, -20], hB: [-16, 8], fF: [44, 0], fB: [-36, 0], pl: 96, pa: -4, aux: 0, glow: 0.8 },
  dtnOfferA: { hip: [0, -89], ln: -6, hd: -14, hF: [50, -44], hB: [-30, -30], fF: [40, 0], fB: [-36, 0], pl: 96, pa: -18, aux: 0, glow: 1 },
  dtnOfferB: { hip: [4, -79], ln: 12, hd: -2, hF: [56, -10], hB: [-38, 8], fF: [44, 0], fB: [-36, 0], pl: 96, pa: 6, aux: 0, glow: 1 },
  dtnOfferW: { hip: [-8, -96], ln: -14, hd: -18, hF: [14, -72], hB: [4, -64], fF: [36, -2], fB: [-42, -2], pl: 130, pa: -106, aux: 2, glow: 1, sq: 1.03 },
  dtnOfferSlam: { hip: [26, -66], ln: 30, hd: -4, hF: [60, 8], hB: [36, 2], fF: [78, 0], fB: [-48, 0], pl: 130, pa: 14, aux: 2, glow: 1 },

  // ---------- leve →: a Procissão do Sol ----------
  dtnProcA: { hip: [14, -77], ln: 16, hd: -6, hF: [58, -14], hB: [-30, 12], fF: [60, 0], fB: [-44, -4], pl: 92, pa: 4, aux: 3, glow: 0.8 },
  dtnProcB: { hip: [18, -79], ln: 14, hd: -8, hF: [58, -18], hB: [-28, 6], fF: [20, -14], fB: [-30, 0], pl: 110, pa: -4, aux: 3, glow: 0.9 },
  dtnProcC: { hip: [18, -79], ln: 14, hd: -8, hF: [58, -18], hB: [-28, 8], fF: [62, 0], fB: [-30, -8], pl: 128, pa: -4, aux: 3, glow: 1 },
  dtnProcW: { hip: [4, -80], ln: 2, hd: -4, hF: [14, -14], hB: [6, 0], fF: [50, 0], fB: [-46, 0], pl: 40, pa: 170, aux: 4, glow: 1 },
  dtnProcEnd: { hip: [28, -71], ln: 26, hd: -10, hF: [60, -14], hB: [-32, 14], fF: [84, 0], fB: [-48, 0], pl: 240, pa: -2, aux: 4, glow: 1 },

  // ---------- leve ↓: o Sepultamento ----------
  dtnTombGrab: { hip: [6, -61], ln: 28, hd: 4, hF: [52, 16], hB: [-8, 22], fF: [46, 0], fB: [-44, 0], pl: 96, pa: 40, aux: 1, glow: 0.8 },
  dtnTombPull: { hip: [10, -53], ln: 36, hd: 8, hF: [44, 32], hB: [14, 28], fF: [50, 0], fB: [-46, 0], pl: 84, pa: 72, aux: 1, glow: 1 },
  dtnTombUp: { hip: [-4, -92], ln: -12, hd: -22, hF: [28, -58], hB: [-16, -30], fF: [36, 0], fB: [-36, 0], pl: 130, pa: -66, aux: 1, glow: 1 },
  dtnTombMid: { hip: [0, -86], ln: -2, hd: -14, hF: [40, -40], hB: [-16, -12], fF: [40, 0], fB: [-38, 0], pl: 120, pa: -40, aux: 1, glow: 1 },
  dtnTombSlam: { hip: [12, -57], ln: 34, hd: 8, hF: [54, 8], hB: [20, 10], fF: [54, 0], fB: [-44, 0], pl: 104, pa: 16, aux: 2, glow: 1 },

  // ---------- leve ↑: a Barca de Rá ----------
  dtnBarkA: { hip: [4, -85], ln: 2, hd: -14, hF: [52, -36], hB: [-16, 8], fF: [34, 0], fB: [-36, 0], pl: 96, pa: -44, aux: 3, glow: 0.8 },
  dtnBarkB: { hip: [0, -90], ln: -6, hd: -20, hF: [32, -54], hB: [-24, 0], fF: [32, 0], fB: [-34, 0], pl: 160, pa: -64, aux: 3, glow: 0.9 },
  dtnBarkC: { hip: [-2, -93], ln: -12, hd: -26, hF: [16, -60], hB: [-16, -30], fF: [28, -4], fB: [-30, 0], pl: 220, pa: -78, aux: 3, glow: 1 },
  dtnBarkEnd: { hip: [0, -96], ln: -16, hd: -30, hF: [26, -60], hB: [-22, -48], fF: [24, -8], fB: [-26, 0], pl: 270, pa: -78, aux: 4, glow: 1 },

  // ---------- leve ←: a Travessia dos Mortos ----------
  dtnCrossA: { hip: [2, -85], ln: 2, hd: -8, hF: [52, -30], hB: [-12, 6], fF: [38, 0], fB: [-38, 0], pl: 100, pa: -16, aux: 1, glow: 0.9 },
  dtnCrossFade: { hip: [10, -80], ln: 18, hd: -4, hF: [42, -16], hB: [-28, 8], fF: [30, -6], fB: [-32, -6], pl: 70, pa: -6, aux: 1, glow: 1, vis: 0.1 },
  dtnCrossIn: { hip: [-4, -85], ln: -8, hd: 2, hF: [20, -24], hB: [-6, 2], fF: [32, 0], fB: [-36, 0], pl: 40, pa: 170, aux: 2, glow: 1 },
  dtnCrossCut: { hip: [24, -73], ln: 24, hd: -8, hF: [60, -12], hB: [-26, 14], fF: [74, 0], fB: [-48, 0], pl: 104, pa: -2, aux: 2, glow: 1 },

  // ---------- chute parado: a Dança do Escaravelho ----------
  dtnBugHold: { hip: [-2, -85], ln: -4, hd: -6, hF: [52, -30], hB: [-24, -16], fF: [28, 0], fB: [-30, 0], pl: 62, pa: -8, aux: 0, glow: 0.8 },
  dtnBugA: { hip: [-10, -87], ln: -24, hd: 10, hF: [42, -34], hB: [-38, -8], fF: [90, -74], fB: [-12, 0], pl: 70, pa: -4, aux: 0, glow: 0.9 },
  dtnBugB: { hip: [-6, -89], ln: -26, hd: 12, hF: [40, -34], hB: [-40, -4], fF: [14, 0], fB: [94, -96], pl: 70, pa: -6, aux: 0, glow: 0.9 },
  dtnBugW: { hip: [-4, -85], ln: 8, hd: 2, hF: [20, -8], hB: [-8, 10], fF: [28, 0], fB: [-30, -22], glow: 0.8 },
  dtnBugEnd: { hip: [6, -89], ln: 24, hd: 10, hF: [20, -6], hB: [-10, 16], fF: [24, 0], fB: [-110, -72], glow: 1 },

  // ---------- chute →: o Galope de Sekhmet ----------
  dtnGallopHold: { hip: [14, -81], ln: 20, hd: -8, hF: [54, -20], hB: [-36, 10], fF: [40, 0], fB: [-40, -6], pl: 72, pa: -2, aux: 0, glow: 0.8 },
  dtnGallopKnee: { hip: [18, -85], ln: 6, hd: -6, hF: [50, -28], hB: [-34, 8], fF: [52, -56], fB: [-30, 0], pl: 70, pa: -4, aux: 0, glow: 0.9 },
  dtnGallopKick: { hip: [12, -89], ln: -20, hd: 8, hF: [46, -28], hB: [-38, 0], fF: [104, -64], fB: [-20, 0], pl: 72, pa: -2, aux: 0, glow: 0.9 },
  dtnGallopW: { hip: [8, -71], ln: 16, hd: -4, hF: [-22, 4], hB: [-42, 10], fF: [36, 0], fB: [-36, 0], glow: 1 },
  dtnGallopFly: { hip: [26, -104], ln: -26, hd: 12, hF: [-34, 2], hB: [-46, 6], fF: [120, -86], fB: [88, -74], glow: 1 },

  // ---------- chute ↓: o Pilão de Ptah ----------
  dtnPestleHold: { hip: [2, -67], ln: 22, hd: 8, hF: [52, 12], hB: [-16, 14], fF: [38, 0], fB: [-40, 0], pl: 90, pa: 36, aux: 1, glow: 0.9 },
  dtnPestleA: { hip: [-4, -61], ln: 6, hd: 6, hF: [46, 14], hB: [-32, 12], fF: [96, -20], fB: [-30, 0], pl: 90, pa: 32, aux: 1, glow: 0.9 },
  dtnPestleB: { hip: [-2, -59], ln: 8, hd: 8, hF: [46, 16], hB: [-32, 12], fF: [20, 0], fB: [92, -16], pl: 90, pa: 32, aux: 1, glow: 0.9 },
  dtnAxeUpD: { hip: [-4, -92], ln: -22, hd: -6, hF: [32, -14], hB: [-32, -10], fF: [74, -150], fB: [-14, 0], glow: 1 },
  dtnAxeDownD: { hip: [10, -71], ln: 26, hd: 10, hF: [18, 16], hB: [-14, 18], fF: [96, -14], fB: [-30, 0], glow: 1 },

  // ---------- chute ↑: o Voo de Hórus ----------
  dtnHawkGrab: { hip: [4, -75], ln: 8, hd: -12, hF: [52, -28], hB: [-22, 4], fF: [38, 0], fB: [-36, 0], pl: 76, pa: -36, aux: 0, glow: 0.8 },
  dtnHawkA: { hip: [0, -89], ln: -18, hd: -6, hF: [42, -36], hB: [-44, -30], fF: [86, -86], fB: [-12, -30], pl: 76, pa: -16, aux: 0, glow: 0.9 },
  dtnHawkB: { hip: [0, -89], ln: -22, hd: -8, hF: [42, -36], hB: [-44, -30], fF: [-6, -34], fB: [88, -100], pl: 76, pa: -16, aux: 0, glow: 0.9 },
  dtnHawkW: { hip: [0, -92], ln: -26, hd: -14, hF: [50, -44], hB: [-50, -42], fF: [60, -162], fB: [-8, -36], glow: 1 },
  dtnHawkDive: { hip: [4, -85], ln: 24, hd: 12, hF: [50, -16], hB: [-48, -20], fF: [90, -28], fB: [-14, -30], glow: 1 },

  // ---------- chute ←: a Balança Virada ----------
  dtnFlipA: { hip: [2, -79], ln: 12, hd: 2, hF: [48, -6], hB: [-22, 6], fF: [38, 0], fB: [-40, 0], pl: 84, pa: 10, aux: 0, glow: 0.8 },
  dtnFlipKick: { hip: [-6, -61], ln: 6, hd: 6, hF: [46, 6], hB: [-32, 10], fF: [92, -12], fB: [-30, 0], pl: 84, pa: 12, aux: 0, glow: 0.9 },
  dtnFlipVault: { hip: [6, -94], ln: 30, hd: 8, hF: [50, -10], hB: [-50, -10], fF: [20, -56], fB: [-26, -48], glow: 1 },
  dtnFlipLand: { hip: [-6, -82], ln: 8, hd: 2, hF: [24, -10], hB: [-8, 12], fF: [28, 0], fB: [-30, -22], glow: 1 },
  dtnFlipHeel: { hip: [10, -87], ln: -24, hd: 10, hF: [36, -24], hB: [-36, -2], fF: [104, -66], fB: [-14, 0], glow: 1 },
}));

// chaves comuns dos combos fluidos: emenda só no supremo, no fim
const DTN_FIN = { multi: true, cancel: ['X'] };

Object.assign(MOVES.destiny, {
  // ---------- etapas 2 ----------
  LF2: {
    name: 'Segundo Passo do Escriba', s: 6, a: 3, r: 14,
    anim: [[0, 'dtnStep'], [3, 'dtnStep2W', 'o'], [6, { p: 'dtnStep2', gh: 0.8 }, 'snap'], [9, { p: 'dtnStep2', gh: 0.3 }], [15, { p: 'dtnStep2', pl: 44, gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 420], [7, 200], [10, 0]],
    hits: [{ f: 6, n: 3, seg: DTN_REACH, pad: 28, dmg: 32, stun: 20, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'dtnAnkhFx', sfx: 'dtnAnkhS', spell: 1 }],
    ev: [[3, 'dtnPrint']],
  },
  LD2: {
    name: 'Serpente nas Canelas', s: 6, a: 3, r: 15,
    anim: [[0, 'dtnLow'], [3, 'dtnLow2W', 'o'], [6, { p: 'dtnLow2', gh: 0.7 }, 'snap'], [9, 'dtnLow2'], [16, { p: 'dtnLowW', pl: 50, pa: 60 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 280], [7, 0]],
    hits: [{ f: 6, n: 3, seg: DTN_REACH, pad: 26, dmg: 30, stun: 20, bstun: 11, kb: [120, 0], stop: 4, h: 'low', fx: 'dtnSandFx', sfx: 'dtnSandS', spell: 1 }],
    ev: [[6, 'dtnSandSweep']],
  },
  LU2: {
    name: 'Ankh ao Alto', s: 5, a: 5, r: 15,
    anim: [[0, 'dtnUpHigh'], [2, { p: 'dtnUpMid', pl: 70, gh: 0.3 }, 'o'], [5, { p: 'dtnUp2', gh: 0.8 }, 'snap'], [10, { p: 'dtnUp2', gh: 0.2 }], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 5, n: 5, seg: DTN_REACH, pad: 32, dmg: 28, stun: 22, bstun: 11, kb: [40, -520], akb: [40, -620], stop: 4, h: 'high', fx: 'dtnAnkhFx', sfx: 'dtnAnkhS', spell: 1 }],
  },
  LB2: {
    name: 'Segundo Laço da Uraeus', s: 5, a: 4, r: 15,
    anim: [[0, 'dtnLassoPull'], [2, 'dtnLasso2W', 'o'], [5, { p: 'dtnLasso2', gh: 0.8 }, 'snap'], [9, { p: 'dtnLasso2', gh: 0.3 }], [14, { p: 'dtnLassoPull', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [8, -30], [11, -200], [15, 0]],
    hits: [{ f: 5, n: 4, seg: DTN_REACH, pad: 28, dmg: 28, stun: 20, bstun: 12, kb: [0, 0], pullTo: 92, stop: 4, h: 'mid', fx: 'dtnSandFx', sfx: 'dtnSandS', spell: 1 }],
  },
  K2: {
    name: 'Outra Sandália', s: 6, a: 4, r: 15,
    anim: [[0, 'dtnKickEnd'], [3, 'dtnKick2W', 'o'], [6, { p: 'dtnKick2', gh: 0.6 }, 'snap'], [10, 'dtnKick2'], [16, { p: 'dtnKickEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [7, 0]],
    hits: [{ f: 6, n: 4, seg: DTN_HEEL, pad: 24, dmg: 38, stun: 22, bstun: 13, kb: [220, 0], stop: 5, h: 'mid', fx: 'dtnBootFx', sfx: 'dtnKickS' }],
    ev: [[6, 'dtnCapeSnap']],
  },
  KF2: {
    name: 'Segunda Voadora', s: 6, a: 4, r: 16,
    anim: [[0, 'dtnFly'], [3, 'dtnFly2W', 'o'], [6, { p: 'dtnFly2', gh: 0.9 }, 'snap'], [10, 'dtnFly2'], [17, 'dtnKickEnd', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 620], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 4, seg: DTN_LEG, pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [240, 0], stop: 5, h: 'mid', fx: 'dtnBootFx', sfx: 'dtnKickS' }],
    ev: [[3, 'dtnPrint'], [6, 'dtnCapeSnap']],
  },
  KD2: {
    name: 'Pá de Areia', s: 5, a: 4, r: 17,
    anim: [[0, 'dtnSweep'], [2, { p: 'dtnScoopW', gh: 0.2 }, 'o'], [5, { p: 'dtnScoop', gh: 0.8 }, 'snap'], [9, { p: 'dtnScoop', gh: 0.3 }], [16, { p: 'dtnScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: DTN_LEG, pad: 28, dmg: 36, stun: 26, bstun: 12, kb: [70, -460], akb: [60, -440], stop: 5, h: 'low', fx: 'dtnSandFx', sfx: 'dtnKickS' }],
    ev: [[5, 'dtnSandSweep']],
  },
  KU2: {
    name: 'Subida do Falcão', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'dtnBeak'], [2, { p: 'dtnTuck', gh: 0.3 }, 'o'], [6, { p: 'dtnAirUpKick', gh: 0.8 }, 'snap'], [10, { p: 'dtnAirUpKick', gh: 0.3 }], [18, { p: 'dtnFallAir', gh: 0 }, 'o'], [28, 'dtnFallAir']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 280); },
    hits: [{ f: 6, n: 4, seg: DTN_LEG, pad: 26, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'dtnBootFx', sfx: 'dtnKickS' }],
    ev: [[2, 'dtnFeathers']],
  },
  KB2: {
    name: 'Segundo Calcanhar', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'dtnChamber', turn: 2.5 }, 'i2'], [6, { p: 'dtnHeelPose', turn: 3, gh: 0.7 }, 'snap'], [10, { p: 'dtnHeelPose', turn: 3.1, gh: 0.3 }], [18, { p: 'ready', turn: 4, gh: 0 }, 'o'], [28, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 4, seg: DTN_HEEL, pad: 24, dmg: 38, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'dtnBootFx', sfx: 'dtnKickS' }],
    ev: [[6, 'dtnCapeSnap']],
  },

  // ---------- combos fluidos de leve ----------
  // a Oferenda: a ankh pega, mais duas cravam em volta dele; a monumental desce e arremessa
  LC: Object.assign({
    name: 'Oferenda de Ouro', s: 3, a: 34, r: 18,
    anim: [[0, 'dtnPalm'], [3, { p: 'dtnOfferHold', gh: 0.7 }, 'snap'], [8, 'dtnOfferHold'], [12, { p: 'dtnOfferA', gh: 0.5 }, 'snap'], [17, 'dtnOfferA'], [21, { p: 'dtnOfferB', gh: 0.5 }, 'snap'], [26, 'dtnOfferB'], [31, 'dtnOfferW', 'o'], [34, { p: 'dtnOfferSlam', gh: 1 }, 'snap'], [38, 'dtnOfferSlam'], [46, { p: 'dtnOfferSlam', pl: 70, gh: 0 }, 'o'], [55, 'ready', 'sine']],
    vel: [[0, 0], [31, 0], [34, 300], [38, 0]],
    hits: [
      { f: 3, n: 4, seg: DTN_REACH, pad: 32, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dtnAnkhFx', sfx: 'dtnAnkhS', spell: 1 },
      { f: 12, n: 3, seg: DTN_DOT, pad: 46, dmg: 22, stun: 24, kb: [0, -120], akb: [0, -120], stop: 5, h: 'mid', fx: 'dtnAnkhFx', sfx: 'dtnAnkhS', spell: 1 },
      { f: 21, n: 3, seg: DTN_DOT, pad: 46, dmg: 26, stun: 24, kb: [0, -120], akb: [0, -120], stop: 6, h: 'mid', fx: 'dtnAnkhFx', sfx: 'dtnAnkhS', spell: 1 },
      { f: 34, n: 3, seg: DTN_REACH, pad: 42, dmg: 44, stun: 30, kb: [780, -180], akb: [780, -220], wb: true, stop: 10, h: 'mid', fx: 'dtnAnkhHuge', sfx: 'dtnAnkhB', big: 2, g: 24, spell: 2 },
    ],
    script(M, F, O, f) { dtnGrip(M, F, O, f, 4, 33); },
    ev: [[3, 'dtnOffer', { i: 0 }], [12, 'dtnOffer', { i: 1 }], [21, 'dtnOffer', { i: 2 }], [31, 'dtnGather'], [34, 'dtnMonSlam']],
    cw: [34, 50],
  }, DTN_FIN),
  // a Procissão: anda empurrando com o disco; cada passo acende uma ankh no chão; a lança de sol o arremessa
  LCF: Object.assign({
    name: 'Procissão do Sol', s: 3, a: 33, r: 16,
    anim: [[0, 'dtnStep2'], [3, { p: 'dtnProcA', gh: 0.8 }, 'snap'], [11, 'dtnProcA'], [12, { p: 'dtnProcB', gh: 0.8 }, 'snap'], [20, 'dtnProcB'], [21, { p: 'dtnProcC', gh: 0.8 }, 'snap'], [29, 'dtnProcC'], [31, { p: 'dtnProcW', gh: 0.5 }, 'o'], [34, { p: 'dtnProcEnd', gh: 1 }, 'snap'], [38, 'dtnProcEnd'], [44, { p: 'dtnProcEnd', pl: 80, gh: 0 }, 'o'], [52, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 620], [28, 620], [32, 200], [36, 120], [40, 0]],
    hits: [
      { f: 3, n: 4, seg: DTN_REACH, pad: 34, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dtnSunFx', sfx: 'dtnSunS', spell: 1 },
      { f: 13, n: 3, seg: DTN_DOT, pad: 48, dmg: 22, stun: 24, kb: [0, 0], akb: [0, -60], stop: 3, h: 'mid', fx: 'dtnSunFx', sfx: 'dtnAnkhS', spell: 1 },
      { f: 22, n: 3, seg: DTN_DOT, pad: 48, dmg: 24, stun: 24, kb: [0, 0], akb: [0, -60], stop: 3, h: 'mid', fx: 'dtnSunFx', sfx: 'dtnAnkhS', spell: 1 },
      { f: 34, n: 3, seg: DTN_REACH, pad: 42, dmg: 48, stun: 30, kb: [1000, -220], akb: [1000, -240], wb: true, stop: 10, h: 'mid', fx: 'dtnAnkhHuge', sfx: 'dtnSunS', big: 2, g: 24, spell: 2 },
    ],
    script(M, F, O, f) { dtnGrip(M, F, O, f, 4, 33, 0.6); },
    ev: [[3, 'dtnPrint'], [12, 'dtnPrint'], [21, 'dtnPrint'], [34, 'dtnSunLance']],
    cw: [34, 48],
  }, DTN_FIN),
  // o Sepultamento: a serpente puxa, a areia o engole duas vezes, ele é erguido e a tampa do sarcófago bate
  LCD: Object.assign({
    name: 'Sepultamento', s: 3, a: 42, r: 18,
    anim: [[0, 'dtnLow2'], [3, { p: 'dtnTombGrab', gh: 0.6 }, 'snap'], [10, { p: 'dtnTombPull', gh: 0.7 }, 'o'], [16, 'dtnTombPull'], [24, { p: 'dtnTombUp', gh: 0.4 }, 'o'], [30, { p: 'dtnTombMid', gh: 0.6 }, 'sine'], [36, { p: 'dtnTombMid', pl: 110, pa: -24, gh: 0.8 }, 'sine'], [44, { p: 'dtnTombSlam', gh: 1 }, 'snap'], [50, 'dtnTombSlam'], [63, 'ready', 'sine']],
    hits: [
      { f: 3, n: 4, seg: DTN_REACH, pad: 32, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'dtnSandFx', sfx: 'dtnSandS', spell: 1 },
      { f: 12, n: 3, seg: DTN_DOT, pad: 52, dmg: 22, stun: 26, kb: [0, 0], akb: [0, -80], stop: 4, h: 'low', fx: 'dtnSandFx', sfx: 'dtnSandS', spell: 1 },
      { f: 30, n: 3, seg: DTN_DOT, pad: 56, dmg: 26, stun: 26, kb: [0, 0], akb: [0, -80], stop: 5, h: 'high', fx: 'dtnSandFx', sfx: 'dtnSandS', spell: 1 },
      { f: 44, n: 3, seg: DTN_DOT, pad: 58, dmg: 46, stun: 34, kb: [120, 800], akb: [120, 800], gb: true, stop: 10, h: 'high', fx: 'dtnAnkhHuge', sfx: 'dtnColumnS', big: 2, g: 24, spell: 2 },
    ],
    script(M, F, O, f) { dtnGrip(M, F, O, f, 4, 44, 0.62); },
    ev: [[3, 'dtnSandSweep'], [12, 'dtnTombSand'], [30, 'dtnTombSand'], [36, 'dtnTombLid'], [44, 'dtnGroundFx']],
    cw: [44, 58],
  }, DTN_FIN),
  // a Barca: a barca solar o leva cada vez mais alto e a lança de sol o arremessa de lá
  LCU: Object.assign({
    name: 'Barca de Rá', s: 3, a: 33, r: 20,
    anim: [[0, 'dtnUp2'], [3, { p: 'dtnBarkA', gh: 0.7 }, 'snap'], [11, 'dtnBarkA'], [12, { p: 'dtnBarkB', gh: 0.6 }, 'snap'], [21, 'dtnBarkB'], [22, { p: 'dtnBarkC', gh: 0.6 }, 'snap'], [32, 'dtnBarkC'], [36, { p: 'dtnBarkEnd', gh: 1 }, 'snap'], [42, 'dtnBarkEnd'], [56, 'ready', 'sine']],
    hits: [
      { f: 3, n: 4, seg: DTN_REACH, pad: 36, dmg: 20, stun: 24, bstun: 10, kb: [0, -300], akb: [0, -300], stop: 3, h: 'high', fx: 'dtnSunFx', sfx: 'dtnSunS', spell: 1 },
      { f: 13, n: 3, seg: DTN_DOT, pad: 50, dmg: 22, stun: 24, kb: [0, -120], akb: [0, -120], stop: 4, h: 'high', fx: 'dtnSunFx', sfx: 'dtnAnkhS', spell: 1 },
      { f: 23, n: 3, seg: DTN_DOT, pad: 50, dmg: 24, stun: 24, kb: [0, -120], akb: [0, -120], stop: 4, h: 'high', fx: 'dtnSunFx', sfx: 'dtnAnkhS', spell: 1 },
      { f: 36, n: 3, seg: DTN_DOT, pad: 62, dmg: 44, stun: 34, kb: [70, -1240], akb: [70, -1240], stop: 10, h: 'high', fx: 'dtnAnkhHuge', sfx: 'dtnSunS', big: 2, g: 18, spell: 2 },
    ],
    script(M, F, O, f) { dtnGrip(M, F, O, f, 4, 35, 0.55); },
    ev: [[3, 'dtnBark'], [12, 'dtnFeathers'], [22, 'dtnFeathers'], [36, 'dtnSunLance']],
    cw: [36, 50],
  }, DTN_FIN),
  // a Travessia: vira areia, passa por dentro dele, reaparece atrás e o manda embora do novo lado
  LCB: Object.assign({
    name: 'Travessia dos Mortos', s: 3, a: 37, r: 18,
    anim: [[0, 'dtnLasso2'], [3, { p: 'dtnCrossA', gh: 0.7 }, 'snap'], [12, 'dtnCrossA'], [17, { p: 'dtnCrossFade', gh: 0.8 }, 'o'], [22, { p: 'dtnCrossFade' }], [23, { p: 'dtnCrossIn', vis: 0.1 }, 'h'], [27, { p: 'dtnCrossIn', vis: 1, gh: 0.6 }, 'o'], [34, 'dtnOfferW', 'o'], [37, { p: 'dtnCrossCut', gh: 1 }, 'snap'], [41, 'dtnCrossCut'], [58, 'ready', 'sine']],
    hits: [
      { f: 3, n: 4, seg: DTN_REACH, pad: 32, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'dtnSandFx', sfx: 'dtnSandS', spell: 1 },
      { f: 11, n: 3, seg: DTN_DOT, pad: 50, dmg: 24, stun: 24, kb: [0, -100], akb: [0, -100], stop: 4, h: 'high', fx: 'dtnSandFx', sfx: 'dtnSandS', spell: 1 },
      { f: 27, n: 3, seg: ['sh', 'hF', 'hip'], pad: 60, dmg: 28, stun: 26, kb: [0, 0], akb: [0, -80], stop: 5, h: 'mid', fx: 'dtnSandFx', sfx: 'dtnSandS', spell: 1 },
      { f: 37, n: 3, seg: DTN_REACH, pad: 46, dmg: 46, stun: 30, kb: [840, -180], akb: [840, -220], wb: true, stop: 10, h: 'mid', fx: 'dtnAnkhHuge', sfx: 'dtnAnkhB', big: 2, g: 24, spell: 2 },
    ],
    script(M, F, O, f) {
      dtnGrip(M, F, O, f, 4, 20, 0.55);
      if (f === 22 && (F.hitMask & 1) && DTN_HELD_ST.has(O.st)) {
        const x0 = F.x;
        crossUp(M, F, O, 84);
        O.noPush = 1;
        emit(M, 'dtnSandWalk', F, { x0, x1: F.x, y0: F.y, red: dtnIsRed(F) });
      }
      // fica suspenso na areia até o golpe chegar
      if (f > 20 && f < 38 && DTN_HELD_ST.has(O.st)) { O.vx = 0; O.vy = 0; O.y = Math.min(O.y, -40); O.stunT = Math.max(O.stunT, O.sf + 8); }
      if (f === 38) O.noPush = 0;
    },
    ev: [[3, 'dtnSwish'], [13, 'dtnSandGather'], [27, 'dtnSwish'], [37, 'dtnMonSlam']],
    cw: [37, 52],
  }, DTN_FIN),

  // ---------- combos fluidos de chute ----------
  // a Dança: a ankh segura e ele chuta; asas de escaravelho abrem a cada chute; o último, girando, arremessa
  KC: Object.assign({
    name: 'Dança do Escaravelho', s: 3, a: 39, r: 18,
    anim: [[0, 'dtnKick2'], [3, { p: 'dtnOfferHold', pl: 62, gh: 0.5 }, 'snap'], [7, 'dtnBugHold', 'o'], [12, { p: 'dtnBugA', gh: 0.6 }, 'snap'], [17, 'dtnBugHold', 'o'], [22, { p: 'dtnBugB', gh: 0.6 }, 'snap'], [27, { p: 'dtnBugHold', gh: 0.2 }, 'o'], [32, { p: 'dtnBugW', turn: 0.5, gh: 0.3 }, 'i2'], [37, { p: 'dtnBugEnd', turn: 1, gh: 1 }, 'snap'], [42, { p: 'dtnBugEnd', turn: 1.1 }], [50, { p: 'ready', turn: 2, gh: 0 }, 'o'], [60, { p: 'ready', turn: 2 }]],
    vel: [[0, 0], [33, 0], [36, 240], [39, 0]],
    hits: [
      { f: 3, n: 4, seg: DTN_REACH, pad: 34, dmg: 18, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'dtnAnkhFx', sfx: 'dtnAnkhS', spell: 1 },
      { f: 12, n: 3, seg: DTN_SHIN, pad: 40, dmg: 30, stun: 24, kb: [0, 0], akb: [0, -80], stop: 5, h: 'mid', fx: 'dtnScarabFx', sfx: 'dtnKickS' },
      { f: 22, n: 3, seg: ['hip', 'kB', 'fB'], pad: 40, dmg: 32, stun: 24, kb: [0, 0], akb: [0, -80], stop: 5, h: 'high', fx: 'dtnScarabFx', sfx: 'dtnKickS' },
      { f: 37, n: 4, seg: DTN_HEEL, pad: 44, dmg: 54, stun: 30, kb: [840, -200], akb: [840, -220], wb: true, stop: 10, h: 'mid', fx: 'dtnAnkhHuge', sfx: 'dtnBoom', big: 2, g: 24, stack: true },
    ],
    script(M, F, O, f) { dtnGrip(M, F, O, f, 4, 28, 0.55); },
    ev: [[3, 'dtnSwish'], [12, 'dtnScarabWings'], [22, 'dtnScarabWings'], [37, 'dtnCapeSnap']],
    cw: [37, 52],
  }, DTN_FIN),
  // o Galope: corre com o oponente preso, joelho, sandália, e a garra da leoa fecha enquanto a voadora o manda até a parede
  KCF: Object.assign({
    name: 'Galope de Sekhmet', s: 3, a: 37, r: 18,
    anim: [[0, 'dtnFly2'], [3, { p: 'dtnGallopHold', gh: 0.9 }, 'snap'], [10, 'dtnGallopHold'], [13, { p: 'dtnGallopKnee', gh: 0.8 }, 'snap'], [18, 'dtnGallopHold', 'o'], [22, { p: 'dtnGallopKick', gh: 0.8 }, 'snap'], [27, 'dtnGallopHold', 'o'], [32, { p: 'dtnGallopW', gh: 0.6 }, 'o'], [37, { p: 'dtnGallopFly', gh: 1 }, 'snap'], [42, 'dtnGallopFly'], [48, { p: 'dtnKickEnd', gh: 0 }, 'o'], [58, 'ready', 'sine']],
    vel: [[0, 0], [3, 400], [28, 400], [32, 160], [37, 680], [42, 200], [46, 0]],
    hits: [
      { f: 3, n: 4, seg: DTN_REACH, pad: 34, dmg: 18, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'dtnAnkhFx', sfx: 'dtnAnkhS', spell: 1 },
      { f: 13, n: 3, seg: DTN_LEG, pad: 42, dmg: 28, stun: 24, kb: [0, 0], akb: [0, -80], stop: 5, h: 'mid', fx: 'dtnBootFx', sfx: 'dtnKickS' },
      { f: 22, n: 3, seg: DTN_SHIN, pad: 42, dmg: 32, stun: 24, kb: [0, 0], akb: [0, -80], stop: 5, h: 'mid', fx: 'dtnBootFx', sfx: 'dtnKickS' },
      { f: 37, n: 4, seg: DTN_SHIN, pad: 46, dmg: 54, stun: 30, kb: [1060, -220], akb: [1060, -240], wb: true, stop: 10, h: 'mid', fx: 'dtnAnkhHuge', sfx: 'dtnBoom', big: 2, g: 24, stack: true },
    ],
    script(M, F, O, f) {
      dtnGrip(M, F, O, f, 4, 27, 0.6);
      if (f === 28 && DTN_HELD_ST.has(O.st)) { O.noPush = 0; O.vy = -420; }
    },
    ev: [[3, 'dtnPrint'], [13, 'dtnPrint'], [22, 'dtnPrint'], [33, 'dtnSandGather'], [37, 'dtnLionClaw']],
    cw: [37, 52],
  }, DTN_FIN),
  // o Pilão: a serpente prende os pés, duas varridas e o machado de calcanhar que quica; o chão racha em hieróglifos
  KCD: Object.assign({
    name: 'Pilão de Ptah', s: 3, a: 39, r: 20,
    anim: [[0, 'dtnScoop'], [3, { p: 'dtnPestleHold', gh: 0.7 }, 'snap'], [10, 'dtnPestleHold'], [13, { p: 'dtnPestleA', gh: 0.6 }, 'snap'], [18, 'dtnPestleHold', 'o'], [23, { p: 'dtnPestleB', gh: 0.6 }, 'snap'], [28, 'dtnPestleHold', 'o'], [36, { p: 'dtnAxeUpD', gh: 0.6 }, 'o'], [40, { p: 'dtnAxeDownD', gh: 1 }, 'snap'], [46, 'dtnAxeDownD'], [62, 'ready', 'sine']],
    vel: [[0, 0], [33, 0], [38, 120], [41, 0]],
    hits: [
      { f: 3, n: 4, seg: DTN_REACH, pad: 34, dmg: 18, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'dtnSandFx', sfx: 'dtnSandS', spell: 1 },
      { f: 13, n: 3, seg: DTN_SHIN, pad: 44, dmg: 28, stun: 24, kb: [0, 0], akb: [0, -40], stop: 5, h: 'low', fx: 'dtnBootFx', sfx: 'dtnKickS' },
      { f: 23, n: 3, seg: ['hip', 'kB', 'fB'], pad: 44, dmg: 30, stun: 24, kb: [0, 0], akb: [0, -40], stop: 5, h: 'low', fx: 'dtnBootFx', sfx: 'dtnKickS' },
      { f: 40, n: 4, seg: DTN_SHIN, pad: 48, dmg: 56, stun: 34, kb: [120, 800], akb: [120, 800], gb: true, stop: 10, h: 'high', fx: 'dtnAnkhHuge', sfx: 'dtnColumnS', big: 2, g: 24, stack: true },
    ],
    script(M, F, O, f) {
      dtnGrip(M, F, O, f, 4, 32, 0.6);
      if (f === 33 && DTN_HELD_ST.has(O.st)) { O.y = Math.min(O.y, -30); O.vy = -640; O.stunT = Math.max(O.stunT, O.sf + 24); }
    },
    ev: [[3, 'dtnSandSweep'], [13, 'dtnSandSweep'], [23, 'dtnSandSweep'], [40, 'dtnGroundFx']],
    cw: [40, 56],
  }, DTN_FIN),
  // o Voo: sobe de asas abertas com o oponente preso, dois chutes lá em cima e mergulha com ele
  KCU: Object.assign({
    name: 'Voo de Hórus', s: 3, a: 37, r: 16, landEnds: true, landLag: 12,
    anim: [[0, 'dtnAirUpKick'], [3, { p: 'dtnHawkGrab', gh: 0.6 }, 'snap'], [8, 'dtnHawkGrab'], [13, { p: 'dtnHawkA', gh: 0.7 }, 'snap'], [18, 'dtnHawkGrab', 'o'], [23, { p: 'dtnHawkB', gh: 0.7 }, 'snap'], [28, 'dtnHawkGrab', 'o'], [34, { p: 'dtnHawkW', gh: 0.6 }, 'o'], [38, { p: 'dtnHawkDive', gh: 1 }, 'snap'], [46, 'dtnHawkDive'], [56, 'dtnFallAir', 'sine']],
    impulse: [[5, -780, 40], [14, -300], [24, -320], [38, 240, 0]],
    hits: [
      { f: 3, n: 4, seg: DTN_REACH, pad: 38, dmg: 18, stun: 24, bstun: 10, kb: [0, -240], akb: [0, -240], stop: 3, h: 'high', fx: 'dtnAnkhFx', sfx: 'dtnAnkhS', spell: 1 },
      { f: 13, n: 3, seg: DTN_LEG, pad: 46, dmg: 28, stun: 24, kb: [0, -80], akb: [0, -80], stop: 5, h: 'high', fx: 'dtnBootFx', sfx: 'dtnKickS' },
      { f: 23, n: 3, seg: DTN_HEEL, pad: 46, dmg: 30, stun: 24, kb: [0, -80], akb: [0, -80], stop: 5, h: 'high', fx: 'dtnBootFx', sfx: 'dtnKickS' },
      { f: 38, n: 4, seg: DTN_LEG, pad: 50, dmg: 54, stun: 34, kb: [120, 900], akb: [120, 900], gb: true, stop: 10, h: 'high', fx: 'dtnAnkhHuge', sfx: 'dtnBoom', big: 2, g: 24, stack: true },
    ],
    script(M, F, O, f) { dtnGrip(M, F, O, f, 4, 34, 0.55); },
    ev: [[5, 'dtnFalconWings'], [13, 'dtnCapeSnap'], [23, 'dtnCapeSnap'], [34, 'dtnFalconWings'], [38, 'dtnCapeSnap']],
    cw: [38, 50],
  }, DTN_FIN),
  // a Balança: canelas, salta por cima dele com os braços nivelados e, do outro lado, o calcanhar o manda embora
  KCB: Object.assign({
    name: 'Balança Virada', s: 3, a: 37, r: 20,
    anim: [[0, { p: 'dtnHeelPose', turn: 3 }], [3, { p: 'dtnFlipA', turn: 4, gh: 0.7 }, 'snap'], [10, { p: 'dtnFlipA', turn: 4 }], [14, { p: 'dtnFlipKick', turn: 4, gh: 0.6 }, 'snap'], [20, { p: 'dtnFlipA', turn: 4 }, 'o'], [25, { p: 'dtnFlipKick', turn: 4, fF: [16, 0], fB: [90, -16], gh: 0.6 }, 'snap'], [28, { p: 'dtnFlipVault', turn: 4, gh: 0.8 }, 'o'], [32, { p: 'dtnFlipVault', turn: 4, gh: 0.8 }], [33, { p: 'dtnFlipLand', turn: 4 }, 'h'], [37, { p: 'dtnFlipLand', turn: 4, gh: 0.6 }, 'o'], [40, { p: 'dtnFlipHeel', turn: 4, gh: 1 }, 'snap'], [46, { p: 'dtnFlipHeel', turn: 4 }], [60, { p: 'ready', turn: 4 }, 'sine']],
    hits: [
      { f: 3, n: 4, seg: DTN_REACH, pad: 34, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'dtnSandFx', sfx: 'dtnSandS', spell: 1 },
      { f: 14, n: 3, seg: DTN_SHIN, pad: 48, dmg: 26, stun: 24, kb: [0, 0], akb: [0, -40], stop: 4, h: 'low', fx: 'dtnBootFx', sfx: 'dtnKickS' },
      { f: 25, n: 3, seg: ['hip', 'kB', 'fB'], pad: 48, dmg: 30, stun: 24, kb: [0, 0], akb: [0, -40], stop: 5, h: 'low', fx: 'dtnBootFx', sfx: 'dtnKickS' },
      { f: 40, n: 4, seg: DTN_SHIN, pad: 50, dmg: 56, stun: 30, kb: [880, -200], akb: [880, -220], wb: true, stop: 10, h: 'mid', fx: 'dtnAnkhHuge', sfx: 'dtnBoom', big: 2, g: 24, stack: true },
    ],
    script(M, F, O, f) {
      dtnGrip(M, F, O, f, 4, 31, 0.5);
      if (f === 32 && (F.hitMask & 1) && DTN_HELD_ST.has(O.st)) {
        const x0 = F.x;
        crossUp(M, F, O, 78);
        O.noPush = 1;
        O.y = Math.min(O.y, -60);
        emit(M, 'dtnScaleFlip', F, { x0, x1: F.x, y0: F.y, red: dtnIsRed(F) });
      }
      if (f > 32 && f < 41 && DTN_HELD_ST.has(O.st)) { O.vx = 0; O.vy = 0; O.y = Math.min(O.y, -60); O.stunT = Math.max(O.stunT, O.sf + 8); }
      if (f === 41) O.noPush = 0;
    },
    ev: [[3, 'dtnSwish'], [14, 'dtnSandSweep'], [25, 'dtnSandSweep'], [40, 'dtnCapeSnap']],
    cw: [40, 54],
  }, DTN_FIN),
});
