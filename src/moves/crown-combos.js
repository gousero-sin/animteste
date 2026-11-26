// Crown — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Em todo combo fluido a telecinese SEGURA o
// oponente (crwGrip): para onde a energia vai, ele vai. A ave de sombra entra em vários: ela é o golpe de quem não usa as mãos.
// Leve: parado é a Mão que Não Solta — sacode em cima, embaixo, passa por cima da cabeça dela e arremessa; → é o Arrasto
// das Penas — voa empurrando o oponente com a palma e a ave o acerta no caminho; ↓ é a Cova Aberta — a mão o ergue e o crava duas
// vezes, e o chão salta; ↑ é o Céu Fechado — a ave sobe batendo nele por baixo até lançar; ← é o Reflexo na Sombra — afunda na capa
// e sai do outro lado com o oponente ainda preso.
// Chute: parado é o Peso do Silêncio — dois chutes no preso, a ave bica e o coice girando; → é o Corredor de Penas — joelho e bota voando
// baixo, a ave do lado, e a voadora; ↓ é Pedra sobre Pedra — uma laje sobe nas canelas, pisão, e o machado com a laje caindo junto; ↑ é a
// Ave Ascendente — sobe com ele, dois chutes lá em cima, e crava; ← é a Asa por Baixo — desliza pela própria sombra e chuta do outro lado.
'use strict';

Object.assign(CHAR_DEFS.crown.poses, crwPoses({
  // etapas 2
  crwStep2W: { hip: [6, -78], ln: 8, hd: 0, hF: [14, -26], hB: [-8, 4], fF: [52, 0], fB: [-36, 0], pl: 44, pa: 150, aux: 3 },
  crwStep2: { hip: [28, -72], ln: 22, hd: -6, hF: [60, -12], hB: [-26, 16], fF: [78, 0], fB: [-44, 0], pl: 78, pa: 0, aux: 3, glow: 0.6 },
  crwLow2W: { hip: [2, -52], ln: 28, hd: 0, hF: [8, 20], hB: [4, 26], fF: [44, 0], fB: [-48, 0], pl: 48, pa: 150, aux: 1 },
  crwLow2: { hip: [18, -46], ln: 36, hd: -8, hF: [54, 22], hB: [-8, 24], fF: [66, 0], fB: [-50, 0], pl: 110, pa: 14, aux: 1, glow: 0.5 },
  crwUp2: { hip: [10, -88], ln: -10, hd: -20, hF: [38, -48], hB: [-14, 8], fF: [46, 0], fB: [-32, 0], pl: 130, pa: -68, aux: 1, glow: 0.7 },
  crwPull2W: { hip: [-14, -84], ln: -10, hd: 4, hF: [30, -34], hB: [-6, 0], fF: [28, 0], fB: [-44, 0], pl: 56, pa: -36, aux: 1 },
  crwPull2: { hip: [-12, -80], ln: 4, hd: -6, hF: [56, -16], hB: [-16, 8], fF: [30, 0], fB: [-46, 0], pl: 112, pa: 0, aux: 1, glow: 0.6 },
  crwKick2W: { hip: [2, -84], ln: 6, hd: 2, hF: [40, -12], hB: [-20, -2], fF: [24, 0], fB: [-20, -38] },
  crwKick2: { hip: [10, -88], ln: -22, hd: 12, hF: [30, -24], hB: [-36, -6], fF: [20, 0], fB: [104, -82], glow: 0.4 },
  crwFly2W: { hip: [8, -80], ln: 12, hd: 0, hF: [-20, 2], hB: [-40, 6], fF: [44, -6], fB: [-34, 0], glow: 0.5 },
  crwFly2: { hip: [26, -88], ln: -18, hd: 10, hF: [-26, 2], hB: [-44, -4], fF: [118, -60], fB: [-16, -14], glow: 0.7 },
  crwScoopW: { hip: [0, -54], ln: 24, hd: 4, hF: [36, 16], hB: [-4, 22], fF: [34, 0], fB: [-36, 0] },
  crwScoop: { hip: [8, -62], ln: 18, hd: -12, hF: [50, 0], hB: [-14, 12], fF: [86, -52], fB: [-42, 0], glow: 0.6 },
  crwAirUpKick: { hip: [0, -86], ln: -30, hd: -12, hF: [28, -28], hB: [-28, -18], fF: [56, -152], fB: [-8, -40], glow: 0.5 },

  // ---------- leve parado: a Mão que Não Solta ----------
  crwShakeHold: { hip: [6, -82], ln: 8, hd: -4, hF: [58, -18], hB: [-22, 10], fF: [40, 0], fB: [-34, 0], pl: 66, pa: -6, aux: 3, glow: 0.8 },
  crwShakeUp: { hip: [0, -92], ln: -12, hd: -16, hF: [42, -54], hB: [-28, 4], fF: [34, -2], fB: [-34, -3], pl: 92, pa: -66, aux: 3, glow: 1 },
  crwShakeDown: { hip: [12, -66], ln: 28, hd: 2, hF: [56, 18], hB: [-22, 6], fF: [48, 0], fB: [-38, 0], pl: 84, pa: 36, aux: 3, glow: 1 },
  crwOverhead: { hip: [-12, -86], ln: -24, hd: -24, hF: [6, -60], hB: [-30, -2], fF: [36, 0], fB: [-40, 0], pl: 110, pa: -112, aux: 3, glow: 1 },
  crwFling: { hip: [22, -72], ln: 26, hd: -6, hF: [62, -14], hB: [-38, 8], fF: [62, 0], fB: [-46, 0], pl: 110, pa: -6, aux: 3, glow: 1 },

  // ---------- leve →: o Arrasto das Penas ----------
  crwPushA: { hip: [20, -88], ln: 22, hd: -8, hF: [62, -16], hB: [-40, 8], fF: [18, -18], fB: [-42, -22], pl: 74, pa: -4, aux: 3, glow: 0.8 },
  crwPushB: { hip: [22, -86], ln: 24, hd: -10, hF: [62, -8], hB: [-44, 2], fF: [14, -24], fB: [-46, -20], pl: 78, pa: 2, aux: 3, glow: 0.9 },
  crwPushC: { hip: [22, -90], ln: 18, hd: -12, hF: [60, -22], hB: [-44, 10], fF: [20, -14], fB: [-44, -26], pl: 80, pa: -10, aux: 3, glow: 1 },
  crwPushW: { hip: [6, -88], ln: -6, hd: 2, hF: [18, -14], hB: [14, -6], fF: [20, -12], fB: [-30, -12], pl: 72, pa: -4, aux: 3, glow: 1 },
  crwPushEnd: { hip: [26, -74], ln: 30, hd: -8, hF: [62, -8], hB: [-30, 16], fF: [64, 0], fB: [-46, 0], pl: 116, pa: 0, aux: 3, glow: 1 },

  // ---------- leve ↓: a Cova Aberta ----------
  crwPitGrab: { hip: [10, -62], ln: 30, hd: 0, hF: [52, 20], hB: [-16, 16], fF: [50, 0], fB: [-42, 0], pl: 62, pa: 34, aux: 3, glow: 0.7 },
  crwPitPress: { hip: [14, -48], ln: 38, hd: 8, hF: [50, 36], hB: [-18, 24], fF: [54, 0], fB: [-46, 0], pl: 66, pa: 60, aux: 3, glow: 1 },
  crwPitLift: { hip: [2, -94], ln: -16, hd: -18, hF: [40, -60], hB: [-26, 6], fF: [36, -2], fB: [-34, -4], pl: 110, pa: -74, aux: 3, glow: 1 },
  crwPitHigh: { hip: [0, -96], ln: -20, hd: -24, hF: [34, -66], hB: [-32, -4], fF: [34, -4], fB: [-32, -6], pl: 120, pa: -78, aux: 3, glow: 1 },
  crwPitSlam: { hip: [18, -46], ln: 44, hd: 12, hF: [56, 36], hB: [-20, 22], fF: [62, 0], fB: [-50, 0], pl: 78, pa: 56, aux: 3, glow: 1 },

  // ---------- leve ↑: o Céu Fechado ----------
  crwSkyA: { hip: [6, -88], ln: -4, hd: -14, hF: [46, -34], hB: [-22, 6], fF: [38, 0], fB: [-34, 0], pl: 96, pa: -56, aux: 1, glow: 0.8 },
  crwSkyB: { hip: [8, -94], ln: -12, hd: -20, hF: [40, -52], hB: [-32, -8], fF: [34, -2], fB: [-30, -4], pl: 126, pa: -70, aux: 4, glow: 1 },
  crwSkyC: { hip: [6, -100], ln: -18, hd: -26, hF: [34, -62], hB: [-40, -18], fF: [30, -6], fB: [-26, -8], pl: 150, pa: -76, aux: 4, glow: 1 },
  crwSkyEnd: { hip: [8, -104], ln: -24, hd: -32, hF: [32, -68], hB: [-44, -26], fF: [26, -10], fB: [-22, -10], pl: 190, pa: -80, aux: 4, glow: 1 },

  // ---------- leve ←: o Reflexo na Sombra ----------
  crwTurnGrip: { hip: [6, -80], ln: 10, hd: -2, hF: [58, -14], hB: [-20, 10], fF: [40, 0], fB: [-34, 0], pl: 70, pa: -4, aux: 1, glow: 0.8 },
  crwTurnSink: { hip: [2, -30], ln: 24, hd: 14, hF: [26, 6], hB: [8, 12], fF: [18, 0], fB: [-18, 0], pl: 40, pa: -40, aux: 1, vis: 0.5, glow: 1 },
  crwTurnRise: { hip: [4, -80], ln: 4, hd: -4, hF: [50, -30], hB: [-30, -6], fF: [28, 0], fB: [-30, 0], pl: 60, pa: -12, aux: 2, glow: 0.8 },
  crwTurnW: { hip: [-14, -82], ln: -12, hd: 2, hF: [-10, -30], hB: [20, -4], fF: [28, 0], fB: [-44, 0], pl: 70, pa: 150, aux: 2, glow: 1 },
  crwTurnCut: { hip: [20, -72], ln: 24, hd: -6, hF: [60, -10], hB: [-34, 10], fF: [56, 0], fB: [-44, 0], pl: 120, pa: 0, aux: 2, glow: 1 },

  // ---------- chute parado: o Peso do Silêncio ----------
  crwSilHold: { hip: [2, -84], ln: 2, hd: -2, hF: [54, -26], hB: [-24, 6], fF: [36, 0], fB: [-32, 0], pl: 48, pa: -10, aux: 3, glow: 0.7 },
  crwSilA: { hip: [6, -88], ln: -24, hd: 10, hF: [50, -30], hB: [-40, -14], fF: [96, -68], fB: [-16, 0], pl: 26, pa: -10, aux: 3, glow: 0.7 },
  crwSilB: { hip: [8, -88], ln: -22, hd: 10, hF: [48, -28], hB: [-38, -8], fF: [20, 0], fB: [100, -76], pl: 26, pa: -10, aux: 3, glow: 0.7 },
  crwSilW: { hip: [-6, -84], ln: 10, hd: 8, hF: [30, -12], hB: [-12, 14], fF: [30, -46], fB: [-10, 0], glow: 0.6 },
  crwSilEnd: { hip: [8, -86], ln: 28, hd: 12, hF: [20, -4], hB: [-8, 18], fF: [22, 0], fB: [-108, -82], glow: 1 },

  // ---------- chute →: o Corredor de Penas ----------
  crwRaceHold: { hip: [22, -92], ln: 26, hd: -8, hF: [60, -14], hB: [-38, 8], fF: [14, -24], fB: [-48, -28], pl: 42, pa: -4, aux: 3, glow: 0.7 },
  crwRaceKnee: { hip: [24, -94], ln: 12, hd: -6, hF: [56, -22], hB: [-40, 2], fF: [60, -56], fB: [-44, -32], pl: 30, pa: -8, aux: 3, glow: 0.7 },
  crwRaceBoot: { hip: [24, -94], ln: -14, hd: 8, hF: [50, -26], hB: [-42, -6], fF: [116, -66], fB: [-30, -30], pl: 20, pa: -8, aux: 3, glow: 0.7 },
  crwRaceW: { hip: [10, -80], ln: 14, hd: 2, hF: [-16, 4], hB: [-38, 8], fF: [40, -14], fB: [-36, -6], glow: 0.8 },
  crwRaceEnd: { hip: [30, -92], ln: -26, hd: 12, hF: [-30, 0], hB: [-46, -8], fF: [122, -60], fB: [84, -52], glow: 1 },

  // ---------- chute ↓: Pedra sobre Pedra ----------
  crwSlabHold: { hip: [4, -74], ln: 16, hd: 2, hF: [52, 10], hB: [-22, 10], fF: [40, 0], fB: [-36, 0], pl: 52, pa: 50, aux: 0, glow: 0.8 },
  crwSlabSweep: { hip: [8, -48], ln: 32, hd: -6, hF: [44, 28], hB: [-22, 30], fF: [100, -6], fB: [-34, 0], pl: 30, pa: 30, aux: 0, glow: 0.6 },
  crwSlabStomp: { hip: [14, -76], ln: 18, hd: 8, hF: [40, -12], hB: [-30, -6], fF: [84, -6], fB: [-36, 0], pl: 30, pa: 20, aux: 0, glow: 0.7 },
  crwAxeUp: { hip: [6, -92], ln: -22, hd: -6, hF: [44, -30], hB: [-40, -16], fF: [64, -172], fB: [-14, 0], pl: 44, pa: -6, aux: 0, glow: 0.8 },
  crwAxeDown: { hip: [14, -68], ln: 28, hd: 12, hF: [28, -8], hB: [-34, -2], fF: [92, -14], fB: [-26, 0], glow: 1 },

  // ---------- chute ↑: a Ave Ascendente ----------
  crwAscGrab: { hip: [2, -92], ln: -8, hd: -12, hF: [44, -40], hB: [-36, -6], fF: [18, -30], fB: [-18, -14], pl: 66, pa: -52, aux: 4, glow: 1 },
  crwAscA: { hip: [0, -90], ln: -28, hd: 6, hF: [36, -44], hB: [-40, -12], fF: [92, -68], fB: [-14, -24], pl: 44, pa: -40, aux: 4, glow: 1 },
  crwAscB: { hip: [0, -90], ln: -24, hd: 6, hF: [34, -42], hB: [-40, -12], fF: [-10, -26], fB: [96, -74], pl: 44, pa: -40, aux: 4, glow: 1 },
  crwAscAxeW: { hip: [0, -94], ln: -26, hd: -10, hF: [34, -44], hB: [-34, -20], fF: [50, -170], fB: [-12, -24], pl: 56, pa: -30, aux: 4, glow: 1 },
  crwAscAxe: { hip: [0, -90], ln: 28, hd: 14, hF: [26, -14], hB: [-34, -8], fF: [84, 12], fB: [-22, -28], glow: 1 },

  // ---------- chute ←: a Asa por Baixo ----------
  crwSlideHold: { hip: [6, -74], ln: 18, hd: 0, hF: [56, -18], hB: [-22, 12], fF: [42, 0], fB: [-36, 0], pl: 66, pa: -26, aux: 1, glow: 0.8 },
  crwSlideKick: { hip: [6, -56], ln: 30, hd: -6, hF: [48, -12], hB: [-26, 22], fF: [98, -24], fB: [-34, 0], pl: 60, pa: -40, aux: 1, glow: 0.7 },
  crwSlideLow: { hip: [12, -26], ln: -58, hd: 20, hF: [-14, 44], hB: [-30, 48], fF: [90, -14], fB: [40, -2], vis: 0.7, glow: 1 },
  crwRiseKickW: { hip: [-2, -60], ln: 16, hd: 8, hF: [26, 10], hB: [-16, 20], fF: [30, -12], fB: [-30, 0], glow: 0.8 },
  crwRiseKick: { hip: [8, -92], ln: -30, hd: 14, hF: [24, -26], hB: [-44, -14], fF: [112, -82], fB: [-14, -4], glow: 1 },
}));

// chaves comuns dos combos fluidos: emenda só no supremo, no fim
const CRW_FIN = { multi: true, cancel: ['X'] };

Object.assign(MOVES.crown, {
  // ---------- etapas 2 ----------
  LF2: {
    name: 'Segunda Palma', s: 6, a: 3, r: 14,
    anim: [[0, 'crwStep'], [3, 'crwStep2W', 'o'], [6, { p: 'crwStep2', gh: 0.8 }, 'snap'], [9, { p: 'crwStep2', gh: 0.3 }], [15, { p: 'crwStep2', pl: 40, gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 420], [7, 200], [10, 0]],
    hits: [{ f: 6, n: 3, seg: CRW_REACH, pad: 26, dmg: 30, stun: 20, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'crwClaw', sfx: 'crwFlick', tk: true }],
    ev: [[3, 'crwWhisk']],
  },
  LD2: {
    name: 'Fio nas Canelas', s: 6, a: 3, r: 15,
    anim: [[0, 'crwLow'], [3, 'crwLow2W', 'o'], [6, { p: 'crwLow2', gh: 0.7 }, 'snap'], [9, 'crwLow2'], [16, { p: 'crwLowW', pl: 50, pa: 60 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 280], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CRW_REACH, pad: 24, dmg: 28, stun: 20, bstun: 11, kb: [120, 0], stop: 4, h: 'low', fx: 'crwClaw', sfx: 'crwFlick', tk: true }],
    ev: [[6, 'crwDust']],
  },
  LU2: {
    name: 'Fio Alto', s: 5, a: 5, r: 15,
    anim: [[0, 'crwUpHigh'], [2, { p: 'crwUpMid', pl: 74, gh: 0.3 }, 'o'], [5, { p: 'crwUp2', gh: 0.8 }, 'snap'], [10, { p: 'crwUp2', gh: 0.2 }], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 5, n: 5, seg: CRW_REACH, pad: 30, dmg: 28, stun: 22, bstun: 11, kb: [40, -520], akb: [40, -620], stop: 4, h: 'high', fx: 'crwClaw', sfx: 'crwSnare', tk: true }],
  },
  LB2: {
    name: 'Segundo Puxão', s: 5, a: 4, r: 15,
    anim: [[0, 'crwPullBack'], [2, 'crwPull2W', 'o'], [5, { p: 'crwPull2', gh: 0.8 }, 'snap'], [9, { p: 'crwPull2', gh: 0.3 }], [14, { p: 'crwPullBack', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [8, -30], [11, -200], [15, 0]],
    hits: [{ f: 5, n: 4, seg: CRW_REACH, pad: 26, dmg: 28, stun: 20, bstun: 12, kb: [0, 0], pullTo: 92, stop: 4, h: 'mid', fx: 'crwClaw', sfx: 'crwSnare', tk: true }],
  },
  K2: {
    name: 'Outro Chute', s: 6, a: 4, r: 15,
    anim: [[0, 'crwKickEnd'], [3, 'crwKick2W', 'o'], [6, { p: 'crwKick2', gh: 0.6 }, 'snap'], [10, 'crwKick2'], [16, { p: 'crwKickEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [7, 0]],
    hits: [{ f: 6, n: 4, seg: CRW_HEEL, pad: 24, dmg: 38, stun: 22, bstun: 13, kb: [220, 0], stop: 5, h: 'mid', fx: 'crwFoot', sfx: 'crwKickS' }],
    ev: [[6, 'crwCapeSnap']],
  },
  KF2: {
    name: 'Segunda Voadora', s: 6, a: 4, r: 16,
    anim: [[0, 'crwFly'], [3, 'crwFly2W', 'o'], [6, { p: 'crwFly2', gh: 0.9 }, 'snap'], [10, 'crwFly2'], [17, 'crwKickEnd', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 620], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 4, seg: CRW_LEG, pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [240, 0], stop: 5, h: 'mid', fx: 'crwFoot', sfx: 'crwKickS' }],
    ev: [[3, 'crwDust'], [6, 'crwCapeSnap']],
  },
  KD2: {
    name: 'Pá do Manto', s: 5, a: 4, r: 17,
    anim: [[0, 'crwSweep'], [2, { p: 'crwScoopW', gh: 0.2 }, 'o'], [5, { p: 'crwScoop', gh: 0.8 }, 'snap'], [9, { p: 'crwScoop', gh: 0.3 }], [16, { p: 'crwScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: CRW_LEG, pad: 28, dmg: 36, stun: 26, bstun: 12, kb: [70, -460], akb: [60, -440], stop: 5, h: 'low', fx: 'crwFoot', sfx: 'crwKickS' }],
    ev: [[5, 'crwCapeSnap']],
  },
  KU2: {
    name: 'Subida na Capa', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'crwCresc'], [2, { p: 'crwTuck', gh: 0.3 }, 'o'], [6, { p: 'crwAirUpKick', gh: 0.8 }, 'snap'], [10, { p: 'crwAirUpKick', gh: 0.3 }], [18, { p: 'crwFallAir', gh: 0 }, 'o'], [28, 'crwFallAir']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 280); },
    hits: [{ f: 6, n: 4, seg: CRW_LEG, pad: 26, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'crwFoot', sfx: 'crwKickS' }],
    ev: [[2, 'crwCapeFlare']],
  },
  KB2: {
    name: 'Segundo Coice', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'crwChamber', turn: 2.5 }, 'i2'], [6, { p: 'crwHeel', turn: 3, gh: 0.7 }, 'snap'], [10, { p: 'crwHeel', turn: 3.1, gh: 0.3 }], [18, { p: 'ready', turn: 4, gh: 0 }, 'o'], [28, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 4, seg: CRW_HEEL, pad: 24, dmg: 38, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'crwFoot', sfx: 'crwKickS' }],
    ev: [[6, 'crwCapeSnap']],
  },

  // ---------- combos fluidos de leve ----------
  // a mão pega, sacode em cima, crava embaixo, passa o oponente por cima da cabeça dela e arremessa
  LC: Object.assign({
    name: 'Mão que Não Solta', s: 3, a: 36, r: 18,
    anim: [[0, 'crwBack'], [3, { p: 'crwShakeHold', gh: 0.7 }, 'snap'], [8, 'crwShakeHold'], [12, { p: 'crwShakeUp', gh: 0.5 }, 'snap'], [17, 'crwShakeUp'], [21, { p: 'crwShakeDown', gh: 0.5 }, 'snap'], [26, 'crwShakeDown'], [32, { p: 'crwOverhead', gh: 0.5 }, 'o'], [36, { p: 'crwFling', gh: 1 }, 'snap'], [40, 'crwFling'], [48, { p: 'crwFling', pl: 60, gh: 0 }, 'o'], [57, 'ready', 'sine']],
    vel: [[0, 0], [33, 0], [36, 300], [40, 0]],
    hits: [
      { f: 3, n: 4, seg: CRW_REACH, pad: 30, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'crwClaw', sfx: 'crwSnare', tk: true },
      { f: 12, n: 3, seg: CRW_DOT, pad: 46, dmg: 22, stun: 24, kb: [0, -120], akb: [0, -120], stop: 5, h: 'mid', fx: 'crwClaw', sfx: 'crwFlick', tk: true },
      { f: 21, n: 3, seg: CRW_DOT, pad: 46, dmg: 26, stun: 24, kb: [0, -120], akb: [0, -120], stop: 6, h: 'mid', fx: 'crwClawBig', sfx: 'crwFist', tk: true },
      { f: 36, n: 3, seg: CRW_REACH, pad: 42, dmg: 46, stun: 30, kb: [800, -180], akb: [800, -220], wb: true, stop: 10, h: 'mid', fx: 'crwHuge', sfx: 'crwBurst', big: 2, g: 24, tk: true, keepHold: true },
    ],
    script(M, F, O, f) { crwGrip(M, F, O, f, 4, 35); },
    ev: [[3, 'crwWhisk'], [12, 'crwGather'], [21, 'crwFloorFx'], [32, 'crwCapeFlare'], [36, 'crwFinFx']],
    cw: [36, 52],
  }, CRW_FIN),
  // voa baixo empurrando o oponente com a palma; a ave o acerta de lado no meio do caminho; a palma final arremessa
  LCF: Object.assign({
    name: 'Arrasto das Penas', s: 3, a: 33, r: 16,
    anim: [[0, 'crwStep2'], [3, { p: 'crwPushA', gh: 0.8 }, 'snap'], [11, 'crwPushA'], [12, { p: 'crwPushB', gh: 0.8 }, 'snap'], [20, 'crwPushB'], [21, { p: 'crwPushC', gh: 0.8 }, 'snap'], [29, 'crwPushC'], [31, { p: 'crwPushW', gh: 0.5 }, 'o'], [34, { p: 'crwPushEnd', gh: 1 }, 'snap'], [38, 'crwPushEnd'], [44, { p: 'crwPushEnd', pl: 60, gh: 0 }, 'o'], [52, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 640], [28, 640], [32, 200], [36, 120], [40, 0]],
    hits: [
      { f: 3, n: 4, seg: CRW_REACH, pad: 32, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'crwClaw', sfx: 'crwSnare', tk: true },
      { f: 13, n: 3, seg: CRW_DOT, pad: 48, dmg: 22, stun: 24, kb: [0, 0], akb: [0, -60], stop: 3, h: 'mid', fx: 'crwWing', sfx: 'crwPeck', tk: true },
      { f: 22, n: 3, seg: CRW_DOT, pad: 48, dmg: 24, stun: 24, kb: [0, 0], akb: [0, -60], stop: 3, h: 'mid', fx: 'crwWing', sfx: 'crwPeck', tk: true },
      { f: 34, n: 3, seg: CRW_REACH, pad: 44, dmg: 48, stun: 30, kb: [1000, -220], akb: [1000, -240], wb: true, stop: 10, h: 'mid', fx: 'crwHuge', sfx: 'crwBurst', big: 2, g: 24, tk: true, keepHold: true },
    ],
    script(M, F, O, f) { crwGrip(M, F, O, f, 4, 33, 0.6); },
    ev: [[3, 'crwCapeFlare'], [12, 'crwBirdPass'], [21, 'crwBirdPass'], [31, 'crwCapeFlare'], [34, 'crwFinFx']],
    cw: [34, 48],
  }, CRW_FIN),
  // a mão crava no chão, ergue alto e crava de novo: o chão salta com os destroços
  LCD: Object.assign({
    name: 'Cova Aberta', s: 3, a: 42, r: 18,
    anim: [[0, 'crwLow2'], [3, { p: 'crwPitGrab', gh: 0.6 }, 'snap'], [10, { p: 'crwPitPress', gh: 0.7 }, 'o'], [16, 'crwPitPress'], [24, { p: 'crwPitLift', gh: 0.4 }, 'o'], [30, { p: 'crwPitHigh', gh: 0.6 }, 'sine'], [38, { p: 'crwPitHigh', pl: 130, gh: 0.8 }, 'sine'], [44, { p: 'crwPitSlam', gh: 1 }, 'snap'], [50, 'crwPitSlam'], [63, 'ready', 'sine']],
    hits: [
      { f: 3, n: 4, seg: CRW_REACH, pad: 30, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'crwClaw', sfx: 'crwSnare', tk: true },
      { f: 12, n: 3, seg: CRW_DOT, pad: 52, dmg: 22, stun: 26, kb: [0, 0], akb: [0, -80], stop: 4, h: 'low', fx: 'crwClawBig', sfx: 'crwFist', tk: true },
      { f: 30, n: 3, seg: CRW_DOT, pad: 56, dmg: 26, stun: 26, kb: [0, 0], akb: [0, -80], stop: 5, h: 'high', fx: 'crwClawBig', sfx: 'crwFist', tk: true },
      { f: 44, n: 3, seg: CRW_DOT, pad: 58, dmg: 46, stun: 34, kb: [120, 800], akb: [120, 800], gb: true, stop: 10, h: 'high', fx: 'crwHuge', sfx: 'crwBurst', big: 2, g: 24, tk: true, keepHold: true },
    ],
    script(M, F, O, f) { crwGrip(M, F, O, f, 4, 44, 0.62); },
    ev: [[3, 'crwWhisk'], [12, 'crwFloorFx'], [24, 'crwGather'], [44, 'crwPitFx']],
    cw: [44, 58],
  }, CRW_FIN),
  // o fio sobe com ele; a ave entra por baixo e bate até lançá-lo no alto
  LCU: Object.assign({
    name: 'Céu Fechado', s: 3, a: 33, r: 20,
    anim: [[0, 'crwUp2'], [3, { p: 'crwSkyA', gh: 0.7 }, 'snap'], [11, 'crwSkyA'], [12, { p: 'crwSkyB', gh: 0.6 }, 'snap'], [21, 'crwSkyB'], [22, { p: 'crwSkyC', gh: 0.6 }, 'snap'], [32, 'crwSkyC'], [36, { p: 'crwSkyEnd', gh: 1 }, 'snap'], [42, 'crwSkyEnd'], [56, 'ready', 'sine']],
    hits: [
      { f: 3, n: 4, seg: CRW_REACH, pad: 34, dmg: 20, stun: 24, bstun: 10, kb: [0, -300], akb: [0, -300], stop: 3, h: 'high', fx: 'crwClaw', sfx: 'crwSnare', tk: true },
      { f: 13, n: 3, seg: CRW_DOT, pad: 50, dmg: 22, stun: 24, kb: [0, -120], akb: [0, -120], stop: 4, h: 'high', fx: 'crwWing', sfx: 'crwPeck', tk: true },
      { f: 23, n: 3, seg: CRW_DOT, pad: 50, dmg: 24, stun: 24, kb: [0, -120], akb: [0, -120], stop: 4, h: 'high', fx: 'crwWing', sfx: 'crwPeck', tk: true },
      { f: 36, n: 3, seg: CRW_DOT, pad: 62, dmg: 44, stun: 34, kb: [70, -1240], akb: [70, -1240], stop: 10, h: 'high', fx: 'crwHuge', sfx: 'crwCaw', big: 2, g: 18, tk: true, keepHold: true },
    ],
    script(M, F, O, f) { crwGrip(M, F, O, f, 4, 35, 0.55); },
    ev: [[3, 'crwWhisk'], [12, 'crwBirdBurst'], [22, 'crwBirdBurst'], [36, 'crwFinFx']],
    cw: [36, 50],
  }, CRW_FIN),
  // pega e afunda na própria capa levando o fio; sai do outro lado e a asa o manda embora de lá
  LCB: Object.assign({
    name: 'Reflexo na Sombra', s: 3, a: 37, r: 18,
    anim: [[0, 'crwPull2'], [3, { p: 'crwTurnGrip', gh: 0.7 }, 'snap'], [12, 'crwTurnGrip'], [17, { p: 'crwTurnSink', gh: 0.8 }, 'o'], [22, { p: 'crwTurnSink', vis: 0.1 }], [23, { p: 'crwTurnRise', vis: 0.2 }, 'h'], [27, { p: 'crwTurnRise', vis: 1, gh: 0.6 }, 'o'], [34, 'crwTurnW', 'o'], [37, { p: 'crwTurnCut', gh: 1 }, 'snap'], [41, 'crwTurnCut'], [58, 'ready', 'sine']],
    hits: [
      { f: 3, n: 4, seg: CRW_REACH, pad: 30, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'crwClaw', sfx: 'crwSnare', tk: true },
      { f: 11, n: 3, seg: CRW_DOT, pad: 50, dmg: 24, stun: 24, kb: [0, -100], akb: [0, -100], stop: 4, h: 'high', fx: 'crwClaw', sfx: 'crwFlick', tk: true },
      { f: 27, n: 3, seg: ['sh', 'hF', 'hip'], pad: 64, dmg: 28, stun: 26, kb: [0, 0], akb: [0, -80], stop: 5, h: 'mid', fx: 'crwWing', sfx: 'crwWingS', tk: true },
      { f: 37, n: 3, seg: CRW_REACH, pad: 46, dmg: 46, stun: 30, kb: [840, -180], akb: [840, -220], wb: true, stop: 10, h: 'mid', fx: 'crwHuge', sfx: 'crwBurst', big: 2, g: 24, tk: true, keepHold: true },
    ],
    script(M, F, O, f) {
      crwGrip(M, F, O, f, 4, 20, 0.55);
      crwCrossHeld(M, F, O, f, 22, 84, -40);
      crwSuspend(M, O, f, 20, 38, -40);
    },
    ev: [[3, 'crwWhisk'], [13, 'crwSinkFx'], [23, 'crwEmergeFx'], [34, 'crwCapeFlare'], [37, 'crwFinFx']],
    cw: [37, 52],
  }, CRW_FIN),

  // ---------- combos fluidos de chute ----------
  // a mão segura o preso; dois chutes, a ave bica entre eles, e o coice girando com a capa aberta
  KC: Object.assign({
    name: 'Peso do Silêncio', s: 3, a: 39, r: 18,
    anim: [[0, 'crwKick2'], [3, { p: 'crwSilHold', gh: 0.5 }, 'snap'], [7, 'crwSilHold', 'o'], [12, { p: 'crwSilA', gh: 0.6 }, 'snap'], [17, 'crwSilHold', 'o'], [22, { p: 'crwSilB', gh: 0.6 }, 'snap'], [27, { p: 'crwSilHold', gh: 0.2 }, 'o'], [32, { p: 'crwSilW', turn: 0.5, gh: 0.3 }, 'i2'], [37, { p: 'crwSilEnd', turn: 1, gh: 1 }, 'snap'], [42, { p: 'crwSilEnd', turn: 1.1 }], [50, { p: 'ready', turn: 2, gh: 0 }, 'o'], [60, { p: 'ready', turn: 2 }]],
    vel: [[0, 0], [33, 0], [36, 240], [39, 0]],
    hits: [
      { f: 3, n: 4, seg: CRW_REACH, pad: 32, dmg: 18, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'crwClaw', sfx: 'crwSnare', tk: true },
      { f: 12, n: 3, seg: CRW_SHIN, pad: 42, dmg: 30, stun: 24, kb: [0, 0], akb: [0, -80], stop: 5, h: 'mid', fx: 'crwFoot', sfx: 'crwKickS' },
      { f: 22, n: 3, seg: ['hip', 'kB', 'fB'], pad: 42, dmg: 32, stun: 24, kb: [0, 0], akb: [0, -80], stop: 5, h: 'high', fx: 'crwWing', sfx: 'crwPeck' },
      { f: 37, n: 4, seg: CRW_HEEL, pad: 46, dmg: 54, stun: 30, kb: [840, -200], akb: [840, -220], wb: true, stop: 10, h: 'mid', fx: 'crwHuge', sfx: 'crwBurst', big: 2, g: 24, keepHold: true },
    ],
    script(M, F, O, f) { crwGrip(M, F, O, f, 4, 28, 0.55); },
    ev: [[3, 'crwWhisk'], [12, 'crwCapeSnap'], [17, 'crwBirdPass'], [22, 'crwCapeSnap'], [32, 'crwCapeFlare'], [37, 'crwFinFx']],
    cw: [37, 52],
  }, CRW_FIN),
  // voa baixo com o preso à frente: joelho, bota, ela solta e a voadora o manda para a parede; a ave corre ao lado
  KCF: Object.assign({
    name: 'Corredor de Penas', s: 3, a: 37, r: 18,
    anim: [[0, 'crwFly2'], [3, { p: 'crwRaceHold', gh: 0.9 }, 'snap'], [10, 'crwRaceHold'], [13, { p: 'crwRaceKnee', gh: 0.8 }, 'snap'], [18, 'crwRaceHold', 'o'], [22, { p: 'crwRaceBoot', gh: 0.8 }, 'snap'], [27, 'crwRaceHold', 'o'], [32, { p: 'crwRaceW', gh: 0.6 }, 'o'], [37, { p: 'crwRaceEnd', gh: 1 }, 'snap'], [42, 'crwRaceEnd'], [48, { p: 'crwKickEnd', gh: 0 }, 'o'], [58, 'ready', 'sine']],
    vel: [[0, 0], [3, 420], [28, 420], [32, 160], [37, 700], [42, 200], [46, 0]],
    hits: [
      { f: 3, n: 4, seg: CRW_REACH, pad: 32, dmg: 18, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'crwClaw', sfx: 'crwSnare', tk: true },
      { f: 13, n: 3, seg: CRW_LEG, pad: 44, dmg: 28, stun: 24, kb: [0, 0], akb: [0, -80], stop: 5, h: 'mid', fx: 'crwFoot', sfx: 'crwKickS' },
      { f: 22, n: 3, seg: CRW_SHIN, pad: 44, dmg: 32, stun: 24, kb: [0, 0], akb: [0, -80], stop: 5, h: 'mid', fx: 'crwFoot', sfx: 'crwKickS' },
      { f: 37, n: 4, seg: CRW_SHIN, pad: 48, dmg: 54, stun: 30, kb: [1060, -220], akb: [1060, -240], wb: true, stop: 10, h: 'mid', fx: 'crwHuge', sfx: 'crwBurst', big: 2, g: 24, keepHold: true },
    ],
    script(M, F, O, f) {
      crwGrip(M, F, O, f, 4, 27, 0.6);
      if (f === 28 && CRW_HELD_ST.has(O.st)) { O.noPush = 0; O.vy = -420; }
    },
    ev: [[3, 'crwCapeFlare'], [6, 'crwBirdPass'], [13, 'crwCapeSnap'], [22, 'crwCapeSnap'], [33, 'crwDust'], [37, 'crwFinFx']],
    cw: [37, 52],
  }, CRW_FIN),
  // uma laje sobe nas canelas dele, a perna varre, ela pisa, e o machado desce com a laje caindo junto
  KCD: Object.assign({
    name: 'Pedra sobre Pedra', s: 3, a: 39, r: 20,
    anim: [[0, 'crwScoop'], [3, { p: 'crwSlabHold', gh: 0.7 }, 'snap'], [10, 'crwSlabHold'], [13, { p: 'crwSlabSweep', gh: 0.6 }, 'snap'], [18, 'crwSlabHold', 'o'], [23, { p: 'crwSlabStomp', gh: 0.6 }, 'snap'], [28, 'crwSlabHold', 'o'], [36, { p: 'crwAxeUp', gh: 0.6 }, 'o'], [40, { p: 'crwAxeDown', gh: 1 }, 'snap'], [46, 'crwAxeDown'], [62, 'ready', 'sine']],
    vel: [[0, 0], [33, 0], [38, 120], [41, 0]],
    hits: [
      { f: 3, n: 4, box: [-40, -300, 300, 300], dmg: 18, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'crwRockFx', sfx: 'crwRockHit', tk: true },
      { f: 13, n: 3, seg: CRW_SHIN, pad: 46, dmg: 28, stun: 24, kb: [0, 0], akb: [0, -40], stop: 5, h: 'low', fx: 'crwFoot', sfx: 'crwKickS' },
      { f: 23, n: 3, seg: CRW_LEG, pad: 46, dmg: 30, stun: 24, kb: [0, 0], akb: [0, -40], stop: 5, h: 'low', fx: 'crwFoot', sfx: 'crwKickS' },
      { f: 40, n: 4, seg: CRW_LEG, pad: 54, dmg: 56, stun: 34, kb: [120, 800], akb: [120, 800], gb: true, stop: 10, h: 'high', fx: 'crwHuge', sfx: 'crwBurst', big: 2, g: 24, keepHold: true },
    ],
    script(M, F, O, f) {
      crwGrip(M, F, O, f, 4, 39, 0.6);
    },
    ev: [[3, 'crwSlabRise'], [13, 'crwCapeSnap'], [23, 'crwStompFx'], [33, 'crwSlabRise'], [40, 'crwPitFx']],
    cw: [40, 56],
  }, CRW_FIN),
  // a ave a leva junto: sobe com o preso, dois chutes lá em cima e crava para baixo
  KCU: Object.assign({
    name: 'Ave Ascendente', s: 3, a: 37, r: 16, landEnds: true, landLag: 12,
    anim: [[0, 'crwAirUpKick'], [3, { p: 'crwAscGrab', gh: 0.6 }, 'snap'], [8, 'crwAscGrab'], [13, { p: 'crwAscA', gh: 0.7 }, 'snap'], [18, 'crwAscGrab', 'o'], [23, { p: 'crwAscB', gh: 0.7 }, 'snap'], [28, 'crwAscGrab', 'o'], [34, { p: 'crwAscAxeW', gh: 0.6 }, 'o'], [38, { p: 'crwAscAxe', gh: 1 }, 'snap'], [46, 'crwAscAxe'], [56, 'crwFallAir', 'sine']],
    impulse: [[5, -780, 40], [14, -300], [24, -320], [38, 240, 0]],
    hits: [
      { f: 3, n: 4, box: [-60, -560, 340, 560], dmg: 18, stun: 24, bstun: 10, kb: [0, -240], akb: [0, -240], stop: 3, h: 'high', fx: 'crwWing', sfx: 'crwCaw', tk: true },
      { f: 13, n: 3, seg: CRW_LEG, pad: 48, dmg: 28, stun: 24, kb: [0, -80], akb: [0, -80], stop: 5, h: 'high', fx: 'crwFoot', sfx: 'crwKickS' },
      { f: 23, n: 3, seg: CRW_HEEL, pad: 48, dmg: 30, stun: 24, kb: [0, -80], akb: [0, -80], stop: 5, h: 'high', fx: 'crwFoot', sfx: 'crwKickS' },
      { f: 38, n: 4, seg: CRW_LEG, pad: 52, dmg: 54, stun: 34, kb: [120, 900], akb: [120, 900], gb: true, stop: 10, h: 'high', fx: 'crwHuge', sfx: 'crwBurst', big: 2, g: 24, keepHold: true },
    ],
    script(M, F, O, f) { crwGrip(M, F, O, f, 4, 37, 0.55); },
    ev: [[3, 'crwBirdBurst'], [13, 'crwCapeSnap'], [23, 'crwCapeSnap'], [34, 'crwCapeFlare'], [38, 'crwFinFx']],
    cw: [38, 50],
  }, CRW_FIN),
  // canelas, ela desliza pela própria sombra por baixo do preso e, do outro lado, sobe chutando e o manda embora
  KCB: Object.assign({
    name: 'Asa por Baixo', s: 3, a: 37, r: 20,
    anim: [[0, { p: 'crwHeel', turn: 3 }], [3, { p: 'crwSlideHold', turn: 4, gh: 0.7 }, 'snap'], [10, { p: 'crwSlideHold', turn: 4 }], [14, { p: 'crwSlideKick', turn: 4, gh: 0.6 }, 'snap'], [20, { p: 'crwSlideHold', turn: 4 }, 'o'], [25, { p: 'crwSlideKick', turn: 4, fF: [16, 0], fB: [88, -16], gh: 0.6 }, 'snap'], [28, { p: 'crwSlideLow', turn: 4, gh: 0.8 }, 'o'], [32, { p: 'crwSlideLow', turn: 4, gh: 0.8 }], [33, { p: 'crwRiseKickW', turn: 4 }, 'h'], [37, { p: 'crwRiseKickW', turn: 4, gh: 0.5 }, 'o'], [40, { p: 'crwRiseKick', turn: 4, gh: 1 }, 'snap'], [45, { p: 'crwRiseKick', turn: 4 }], [60, { p: 'ready', turn: 4, gh: 0 }, 'sine']],
    hits: [
      { f: 3, n: 4, box: [-130, -280, 420, 280], dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'crwClaw', sfx: 'crwSnare', tk: true },
      { f: 14, n: 3, seg: CRW_SHIN, pad: 50, dmg: 26, stun: 24, kb: [0, 0], akb: [0, -40], stop: 4, h: 'low', fx: 'crwFoot', sfx: 'crwKickS' },
      { f: 25, n: 3, seg: ['hip', 'kB', 'fB'], pad: 50, dmg: 30, stun: 24, kb: [0, 0], akb: [0, -40], stop: 5, h: 'low', fx: 'crwFoot', sfx: 'crwKickS' },
      { f: 40, n: 4, seg: CRW_SHIN, pad: 52, dmg: 56, stun: 30, kb: [880, -200], akb: [880, -220], wb: true, stop: 10, h: 'mid', fx: 'crwHuge', sfx: 'crwBurst', big: 2, g: 24, keepHold: true },
    ],
    script(M, F, O, f) {
      crwGrip(M, F, O, f, 4, 26, 0.5);
      crwSuspend(M, O, f, 26, 41, -60);
      crwCrossHeld(M, F, O, f, 32, 78, -60);
    },
    ev: [[3, 'crwWhisk'], [14, 'crwCapeSnap'], [25, 'crwCapeSnap'], [28, 'crwSinkFx'], [33, 'crwEmergeFx'], [40, 'crwFinFx']],
    cw: [40, 54],
  }, CRW_FIN),
});
