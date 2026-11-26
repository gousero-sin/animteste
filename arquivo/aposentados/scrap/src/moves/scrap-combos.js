// Sucateira — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Nos combos fluidos de leve
// o oponente GRUDA na cabeça do ímã (scGrip) e vai para onde o ímã vai; nos de chute o campo o prende à frente
// (scHold) e as botas trabalham. O último golpe de cada um é a inversão: o ímã solta o oponente de repelão.
// Leve: parado é o Bate-Estaca — sobe e soca como um pilão, duas vezes, e arremessa; → é o Trilho Reto — corre
// com ele grudado à frente, soltando faísca no chão, e o solta na parede; ↓ é a Prensa Hidráulica — mantém o
// oponente embaixo da ferradura, aperta com vapor e crava de cima; ↑ é o Guindaste — ergue, balança como carga
// de guindaste e solta lá no alto; ← é o Ímã Giratório — roda inteira como lançamento de martelo, com o oponente
// na ponta, e solta do outro lado.
// Chute: parado é o Giro no Poste — finca o ímã e gira em volta do cabo chutando; → é a Empilhadeira — a ferradura
// entra por baixo, corre com a carga e a joelhada e a biqueira a derrubam da pá; ↓ é a Amassa-Lata — três pisadas
// e o salto com as duas botas; ↑ é o Elevador de Carga — o polo empurra o chão, dois chutes subindo e o machado que
// crava; ← é a Virada de Caçamba — a ferradura pega rente ao chão, joga por cima das costas e a bota manda embora.
'use strict';

Object.assign(CHAR_DEFS.scrap.poses, scPoses({
  // etapas 2
  scStep2W: { hip: [6, -76], ln: 8, hd: -2, hF: [14, -16], hB: [-8, 8], fF: [52, 0], fB: [-36, 0], sa: 160, sg: 72 },
  scStep2: { hip: [30, -70], ln: 22, hd: -8, hF: [58, -6], hB: [-24, 20], fF: [80, 0], fB: [-44, 0], sa: 8, sg: 84, glow: 0.5 },
  scLow2W: { hip: [2, -50], ln: 30, hd: -2, hF: [4, 18], hB: [4, 32], fF: [44, 0], fB: [-48, 0], sa: 152, sg: 72 },
  scLow2: { hip: [18, -46], ln: 36, hd: -10, hF: [54, 28], hB: [-6, 30], fF: [66, 0], fB: [-50, 0], sa: 14, sg: 80, glow: 0.5 },
  scHook2: { hip: [10, -86], ln: -10, hd: -22, hF: [38, -48], hB: [-12, 10], fF: [46, 0], fB: [-32, 0], sa: -60, sg: 76, glow: 0.7 },
  scTug2W: { hip: [-14, -82], ln: -10, hd: 2, hF: [24, -28], hB: [-6, 4], fF: [28, 0], fB: [-44, 0], sa: -54, sg: 80 },
  scTug2: { hip: [-12, -78], ln: 4, hd: -8, hF: [56, -18], hB: [-14, 12], fF: [30, 0], fB: [-46, 0], sa: -2, sg: 80, glow: 0.6 },
  scKick2W: { hip: [2, -82], ln: 6, hd: 0, hF: [30, -6], hB: [-10, 10], fF: [24, 0], fB: [-20, -40] },
  scKick2: { hip: [10, -86], ln: -22, hd: 10, hF: [26, -14], hB: [-26, 4], fF: [20, 0], fB: [102, -82], glow: 0.3 },
  scFly2W: { hip: [8, -80], ln: 10, hd: -2, hF: [20, -4], hB: [10, 10], fF: [44, -6], fB: [-34, 0] },
  scFly2: { hip: [28, -88], ln: -18, hd: 8, hF: [16, -16], hB: [-14, 8], fF: [116, -60], fB: [-16, -14], glow: 0.4 },
  scScoopW: { hip: [0, -52], ln: 26, hd: 2, hF: [34, 24], hB: [2, 28], fF: [34, 0], fB: [-36, 0], sa: 40, sg: 76 },
  scScoop: { hip: [8, -60], ln: 18, hd: -14, hF: [46, 8], hB: [-4, 24], fF: [84, -52], fB: [-42, 0], sa: 26, sg: 76, glow: 0.5 },
  scAirUpKick: { hip: [0, -86], ln: -30, hd: -14, hF: [24, -22], hB: [-16, -8], fF: [56, -152], fB: [-8, -40], glow: 0.4 },

  // ---------- leve parado: o Bate-Estaca ----------
  scStick: { hip: [10, -78], ln: 14, hd: -6, hF: [58, -14], hB: [-14, 12], fF: [44, 0], fB: [-36, 0], sa: -2, sg: 88, glow: 0.9 },
  scPileUp: { hip: [-4, -92], ln: -14, hd: -18, hF: [14, -58], fF: [34, -2], fB: [-36, 0], sa: -66, sg: 74, sb: 26, sbw: 1, glow: 0.9 },
  scPileDown: { hip: [14, -52], ln: 32, hd: 6, hF: [54, 20], fF: [54, 0], fB: [-44, 0], sa: 32, sg: 74, sb: 26, sbw: 1, glow: 1 },
  scPileThrowW: { hip: [-10, -80], ln: -8, hd: -2, hF: [16, -34], fF: [32, 0], fB: [-44, 0], sa: -14, sg: 76, sb: 26, sbw: 1, glow: 1 },
  scPileThrow: { hip: [26, -70], ln: 24, hd: -8, hF: [58, -10], fF: [78, 0], fB: [-48, 0], sa: -2, sg: 76, sb: 26, sbw: 1, glow: 1 },

  // ---------- leve →: o Trilho Reto ----------
  scRailA: { hip: [18, -68], ln: 26, hd: -6, hF: [56, 2], fF: [66, 0], fB: [-46, -4], sa: 4, sg: 72, sb: 26, sbw: 1, glow: 0.9 },
  scRailB: { hip: [22, -70], ln: 24, hd: -8, hF: [56, 0], fF: [20, -14], fB: [-30, 0], sa: 2, sg: 72, sb: 26, sbw: 1, glow: 1 },
  scRailThrowW: { hip: [6, -76], ln: 4, hd: -4, hF: [24, -14], fF: [52, 0], fB: [-46, 0], sa: 0, sg: 72, sb: 26, sbw: 1, glow: 1 },

  // ---------- leve ↓: a Prensa Hidráulica ----------
  scPressHold: { hip: [6, -70], ln: 26, hd: 6, hF: [46, 8], fF: [44, 0], fB: [-44, 0], sa: 46, sg: 88, sb: 44, sbw: 1, glow: 0.9 },
  scPressDown: { hip: [14, -46], ln: 40, hd: 10, hF: [50, 26], fF: [50, 0], fB: [-48, 0], sa: 54, sg: 88, sb: 44, sbw: 1, glow: 1 },
  scPressUp: { hip: [-4, -94], ln: -14, hd: -22, hF: [8, -58], fF: [30, -2], fB: [-34, 0], sa: -100, sg: 62, sb: 22, sbw: 1, glow: 1 },
  scPressSlam: { hip: [18, -44], ln: 42, hd: 10, hF: [54, 28], fF: [60, 0], fB: [-50, 0], sa: 50, sg: 62, sb: 22, sbw: 1, glow: 1 },

  // ---------- leve ↑: o Guindaste ----------
  scCraneA: { hip: [4, -80], ln: 4, hd: -14, hF: [46, -36], fF: [36, 0], fB: [-40, 0], sa: -44, sg: 70, sb: 24, sbw: 1, glow: 0.9 },
  scCraneB: { hip: [0, -90], ln: -10, hd: -24, hF: [30, -56], fF: [32, 0], fB: [-38, 0], sa: -74, sg: 56, sb: 22, sbw: 1, glow: 1 },
  scCraneL: { hip: [-6, -90], ln: -18, hd: -22, hF: [4, -60], fF: [34, 0], fB: [-36, 0], sa: -104, sg: 56, sb: 22, sbw: 1, glow: 1 },
  scCraneR: { hip: [8, -90], ln: 0, hd: -22, hF: [38, -48], fF: [34, 0], fB: [-36, 0], sa: -56, sg: 56, sb: 22, sbw: 1, glow: 1 },
  scCraneEnd: { hip: [0, -94], ln: -14, hd: -30, hF: [18, -60], hB: [-20, -48], fF: [24, -8], fB: [-26, 0], sa: -84, sg: 50, sbw: 0, glow: 1 },

  // ---------- leve ←: o Ímã Giratório ----------
  scWhirlW: { hip: [-6, -74], ln: 8, hd: -4, hF: [54, -2], fF: [34, 0], fB: [-44, 0], sa: 0, sg: 70, sb: 24, sbw: 1, glow: 1 },
  scWhirl: { hip: [0, -72], ln: -10, hd: -8, hF: [56, -14], fF: [28, -4], fB: [-30, 0], sa: -6, sg: 70, sb: 24, sbw: 1, glow: 1 },
  scWhirlEnd: { hip: [6, -70], ln: 6, hd: -6, hF: [50, -6], fF: [40, 0], fB: [-44, 0], sa: -2, sg: 70, sb: 24, sbw: 1, glow: 1 },

  // ---------- chute parado: o Giro no Poste ----------
  scPole: { hip: [-2, -78], ln: 8, hd: -4, hF: [48, -22], hB: [30, -30], fF: [18, 0], fB: [-26, 0], sa: 88, sg: 128, glow: 0.5 },
  scPoleKickA: { hip: [14, -104], ln: -18, hd: 6, hF: [40, -22], hB: [24, -30], fF: [110, -94], fB: [-10, -66], sa: 88, sg: 128, glow: 0.6 },
  scPoleKickB: { hip: [8, -108], ln: -26, hd: 10, hF: [40, -28], hB: [28, -36], fF: [-12, -60], fB: [108, -100], sa: 88, sg: 128, glow: 0.6 },
  scPoleBoots: { hip: [22, -112], ln: -44, hd: 14, hF: [36, -30], hB: [26, -36], fF: [130, -88], fB: [118, -76], sa: 88, sg: 128, glow: 1 },

  // ---------- chute →: a Empilhadeira ----------
  scForkW: { hip: [8, -58], ln: 32, hd: -4, hF: [52, 26], fF: [40, 0], fB: [-44, 0], sa: 14, sg: 70, sb: 24, sbw: 1, glow: 0.8 },
  scForkRun: { hip: [14, -76], ln: 18, hd: -6, hF: [52, -14], fF: [40, 0], fB: [-38, -6], sa: -12, sg: 70, sb: 24, sbw: 1, glow: 0.9 },
  scForkKnee: { hip: [18, -84], ln: 4, hd: -6, hF: [48, -22], fF: [54, -58], fB: [-30, 0], sa: -12, sg: 70, sb: 24, sbw: 1, glow: 0.9 },
  scForkKick: { hip: [14, -88], ln: -20, hd: 8, hF: [40, -24], fF: [102, -64], fB: [-20, 0], sa: -18, sg: 70, sb: 24, sbw: 1, glow: 1 },
  scForkFlyW: { hip: [8, -68], ln: 16, hd: -4, hF: [24, 2], hB: [4, 12], fF: [36, 0], fB: [-36, 0], sa: 150, sg: 70, glow: 1 },
  scForkFly: { hip: [28, -102], ln: -26, hd: 12, hF: [12, -14], hB: [-16, 12], fF: [118, -84], fB: [88, -72], sa: 170, sg: 70, glow: 1 },

  // ---------- chute ↓: a Amassa-Lata ----------
  scCanHold: { hip: [2, -66], ln: 18, hd: 10, hF: [40, 16], hB: [-8, 24], fF: [32, 0], fB: [-40, 0], sa: 72, sg: 96, glow: 0.8 },
  scCanStompW: { hip: [-2, -92], ln: 6, hd: 12, hF: [36, 2], hB: [-14, 14], fF: [56, -70], fB: [-26, 0], sa: 72, sg: 96, glow: 0.7 },
  scCanStomp: { hip: [8, -70], ln: 18, hd: 16, hF: [36, 16], hB: [-14, 24], fF: [66, 0], fB: [-30, 0], sa: 72, sg: 96, glow: 0.9 },
  scCanStomp2W: { hip: [2, -92], ln: 8, hd: 12, hF: [34, 4], hB: [-16, 14], fF: [22, 0], fB: [58, -72], sa: 72, sg: 96, glow: 0.8 },
  scCanStomp2: { hip: [12, -70], ln: 20, hd: 16, hF: [34, 18], hB: [-16, 24], fF: [10, 0], fB: [70, 0], sa: 72, sg: 96, glow: 1 },
  scCanJump: { hip: [18, -130], ln: 10, hd: 12, hF: [24, -24], hB: [-20, -18], fF: [40, -74], fB: [8, -66], sa: -120, sg: 76, glow: 1 },
  scCanLand: { hip: [40, -68], ln: 24, hd: 18, hF: [36, 8], hB: [-18, 16], fF: [78, 0], fB: [42, 0], sa: -120, sg: 76, glow: 1 },

  // ---------- chute ↑: o Elevador de Carga ----------
  scLiftGrab: { hip: [4, -72], ln: 8, hd: -12, hF: [36, 18], fF: [38, 0], fB: [-36, 0], sa: 88, sg: 118, sb: 76, sbw: 1, glow: 1 },
  scLiftA: { hip: [0, -86], ln: -18, hd: -6, hF: [18, 24], fF: [84, -86], fB: [-12, -30], sa: 88, sg: 118, sb: 76, sbw: 1, glow: 1 },
  scLiftB: { hip: [0, -86], ln: -22, hd: -8, hF: [18, 22], fF: [-6, -34], fB: [86, -100], sa: 88, sg: 118, sb: 76, sbw: 1, glow: 1 },
  scLiftAxeW: { hip: [0, -92], ln: -26, hd: -14, hF: [28, -18], hB: [-20, -8], fF: [58, -160], fB: [-8, -36], sa: -130, sg: 76, glow: 1 },
  scLiftAxe: { hip: [4, -84], ln: 24, hd: 12, hF: [20, 12], hB: [-14, 14], fF: [86, -30], fB: [-14, -30], sa: -130, sg: 76, glow: 1 },

  // ---------- chute ←: a Virada de Caçamba ----------
  scDumpA: { hip: [4, -58], ln: 30, hd: 2, hF: [50, 26], fF: [40, 0], fB: [-42, 0], sa: 16, sg: 70, sb: 24, sbw: 1, glow: 0.8 },
  scDumpB: { hip: [0, -82], ln: -6, hd: -22, hF: [32, -48], fF: [46, 0], fB: [-46, 0], sa: -78, sg: 70, sb: 24, sbw: 1, glow: 1 },
  scDumpC: { hip: [-10, -78], ln: -22, hd: -10, hF: [-30, -38], fF: [40, 0], fB: [-44, 0], sa: -150, sg: 70, sb: 24, sbw: 1, glow: 1 },
  scDumpTurn: { hip: [4, -74], ln: 12, hd: -2, hF: [34, -10], hB: [-12, 14], fF: [36, 0], fB: [-38, 0], sa: -130, sg: 76, glow: 0.8 },
  scDumpKick: { hip: [10, -84], ln: -24, hd: 10, hF: [26, -14], hB: [-24, 8], fF: [100, -66], fB: [-14, 0], sa: -130, sg: 76, glow: 1 },
}));

// chaves comuns dos combos fluidos: emenda só no supremo, no fim
const SC_FIN = { multi: true, cancel: ['X'] };

Object.assign(MOVES.scrap, {
  // ---------- etapas 2 ----------
  LF2: {
    name: 'Segundo Passo', s: 6, a: 3, r: 15,
    anim: [[0, 'scStep'], [3, 'scStep2W', 'o'], [6, { p: 'scStep2', gh: 0.8 }, 'snap'], [9, { p: 'scStep2', gh: 0.3 }], [15, { p: 'scJabEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 420], [7, 200], [10, 0]],
    hits: [{ f: 6, n: 3, seg: SC_LINE, pad: 19, dmg: 34, stun: 20, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'scHit', sfx: 'scClang' }],
    ev: [[3, 'scDust']],
  },
  LD2: {
    name: 'Raspa-Canela', s: 6, a: 3, r: 16,
    anim: [[0, 'scScrape'], [3, 'scLow2W', 'o'], [6, { p: 'scLow2', gh: 0.7 }, 'snap'], [9, 'scLow2'], [16, { p: 'scScrapeW', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 280], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SC_LINE, pad: 20, dmg: 32, stun: 20, bstun: 11, kb: [120, 0], stop: 4, h: 'low', fx: 'scHit', sfx: 'scClang' }],
    ev: [[6, 'scSparkFloor']],
  },
  LU2: {
    name: 'Segundo Gancho', s: 5, a: 5, r: 16,
    anim: [[0, 'scHookHigh'], [2, { p: 'scHookMid', gh: 0.3 }, 'o'], [5, { p: 'scHook2', gh: 0.8 }, 'snap'], [10, { p: 'scHook2', gh: 0.2 }], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 5, n: 5, seg: SC_LINE, pad: 26, dmg: 30, stun: 22, bstun: 11, kb: [40, -520], akb: [40, -620], stop: 4, h: 'high', fx: 'scHit', sfx: 'scClang' }],
  },
  LB2: {
    name: 'Segundo Puxão', s: 5, a: 4, r: 16,
    anim: [[0, 'scTugBack'], [2, 'scTug2W', 'o'], [5, { p: 'scTug2', gh: 0.8 }, 'snap'], [9, { p: 'scTug2', gh: 0.3 }], [14, { p: 'scTugBack', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [8, -30], [11, -200], [15, 0]],
    hits: [{ f: 5, n: 4, seg: SC_LINE, pad: 22, dmg: 30, stun: 20, bstun: 12, kb: [0, 0], pullTo: 92, stop: 4, h: 'mid', fx: 'scPull', sfx: 'scPull' }],
  },
  K2: {
    name: 'Bota Trocada', s: 6, a: 4, r: 16,
    anim: [[0, 'scKickEnd'], [3, 'scKick2W', 'o'], [6, { p: 'scKick2', gh: 0.6 }, 'snap'], [10, 'scKick2'], [16, { p: 'scKickEnd', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [7, 0]],
    hits: [{ f: 6, n: 4, seg: ['hip', 'kB', 'fB'], pad: 24, dmg: 42, stun: 22, bstun: 13, kb: [220, 0], stop: 5, h: 'mid', fx: 'scKick', sfx: 'scBoot' }],
  },
  KF2: {
    name: 'Biqueira Relançada', s: 6, a: 4, r: 17,
    anim: [[0, 'scFlyKick'], [3, 'scFly2W', 'o'], [6, { p: 'scFly2', gh: 0.9 }, 'snap'], [10, 'scFly2'], [17, 'scKickEnd', 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 620], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 4, seg: SC_LEG, pad: 22, dmg: 44, stun: 22, bstun: 13, kb: [240, 0], stop: 5, h: 'mid', fx: 'scKick', sfx: 'scBoot' }],
    ev: [[3, 'scDust']],
  },
  // a ferradura pega o oponente antes de ele cair da rasteira e a perna varre
  KD2: {
    name: 'Pá de Ferro', s: 5, a: 4, r: 18,
    anim: [[0, 'scSweep'], [2, { p: 'scScoopW', gh: 0.2 }, 'o'], [5, { p: 'scScoop', gh: 0.8 }, 'snap'], [9, { p: 'scScoop', gh: 0.3 }], [16, { p: 'scScoopW', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: [SC_LEG, SC_LINE], pad: 24, dmg: 40, stun: 26, bstun: 12, kb: [70, -460], akb: [60, -440], stop: 5, h: 'low', fx: 'scKick', sfx: 'scBoot' }],
    ev: [[5, 'scSparkFloor']],
  },
  KU2: {
    name: 'Subida de Aço', s: 6, a: 4, r: 19, landEnds: true, landLag: 8,
    anim: [[0, 'scLiftKick'], [2, { p: 'scTuck', gh: 0.3 }, 'o'], [6, { p: 'scAirUpKick', gh: 0.8 }, 'snap'], [10, { p: 'scAirUpKick', gh: 0.3 }], [18, { p: 'scFall', gh: 0 }, 'o'], [29, 'scFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 280); },
    hits: [{ f: 6, n: 4, seg: SC_LEG, pad: 26, dmg: 42, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'scKick', sfx: 'scBoot' }],
    ev: [[2, 'scDust']],
  },
  KB2: {
    name: 'Segundo Coice', s: 6, a: 4, r: 19,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'scChamber', turn: 2.5 }, 'i2'], [6, { p: 'scMule', turn: 3, gh: 0.7 }, 'snap'], [10, { p: 'scMule', turn: 3.1, gh: 0.3 }], [18, { p: 'ready', turn: 4, gh: 0 }, 'o'], [29, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 4, seg: SC_HEEL, pad: 24, dmg: 40, stun: 24, bstun: 13, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'scKick', sfx: 'scBoot' }],
  },

  // ---------- combos fluidos de leve ----------
  // o Bate-Estaca: gruda, sobe e soca como um pilão duas vezes, e o repelão arremessa
  LC: Object.assign({
    name: 'Bate-Estaca', s: 3, a: 37, r: 18,
    anim: [[0, 'scSwing'], [3, { p: 'scStick', gh: 0.7 }, 'snap'], [8, 'scStick'], [13, { p: 'scPileUp', gh: 0.5 }, 'o'], [17, { p: 'scPileDown', gh: 0.9 }, 'snap'], [21, 'scPileDown'], [26, { p: 'scPileUp', gh: 0.5 }, 'o'], [29, { p: 'scPileDown', gh: 0.9 }, 'snap'], [33, 'scPileDown'], [37, 'scPileThrowW', 'o'], [40, { p: 'scPileThrow', gh: 1 }, 'snap'], [44, 'scPileThrow'], [51, { p: 'scJabEnd', gh: 0 }, 'o'], [58, 'ready', 'sine']],
    vel: [[0, 0], [37, 0], [40, 280], [44, 0]],
    hits: [
      { f: 3, n: 4, seg: SC_LINE, pad: 26, dmg: 22, stun: 24, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'scStick', sfx: 'scStuck' },
      { f: 17, n: 3, seg: SC_TIP, pad: 46, dmg: 24, stun: 24, kb: [0, 0], akb: [0, -80], stop: 5, h: 'mid', fx: 'scHitBig', sfx: 'scAnvil' },
      { f: 29, n: 3, seg: SC_TIP, pad: 46, dmg: 28, stun: 24, kb: [0, 0], akb: [0, -80], stop: 6, h: 'mid', fx: 'scHitBig', sfx: 'scAnvil' },
      { f: 40, n: 3, seg: SC_LINE, pad: 40, dmg: 46, stun: 30, kb: [780, -180], akb: [780, -220], wb: true, stop: 10, h: 'mid', fx: 'scRepelBig', sfx: 'scRepel', big: 2, g: 26, mag: 1 },
    ],
    script(M, F, O, f) { scGrip(M, F, O, f, 4, 39, 0.56); },
    ev: [[3, 'scStuckFx'], [17, 'scSlamFx'], [29, 'scSlamFx'], [40, 'scRepelFx']],
    cw: [40, 53],
  }, SC_FIN),
  // o Trilho Reto: corre com ele grudado à frente, soltando faísca, e solta na parede
  LCF: Object.assign({
    name: 'Trilho Reto', s: 3, a: 33, r: 16,
    anim: [[0, 'scStep2'], [3, { p: 'scRailA', gh: 0.8 }, 'snap'], [10, { p: 'scRailB', gh: 0.8 }, 'sine'], [18, { p: 'scRailA', gh: 0.8 }, 'sine'], [26, { p: 'scRailB', gh: 0.8 }, 'sine'], [30, { p: 'scRailThrowW', gh: 0.5 }, 'o'], [34, { p: 'scPileThrow', gh: 1 }, 'snap'], [38, 'scPileThrow'], [44, { p: 'scJabEnd', gh: 0 }, 'o'], [52, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 640], [28, 640], [32, 200], [36, 120], [40, 0]],
    hits: [
      { f: 3, n: 4, seg: SC_LINE, pad: 28, dmg: 22, stun: 24, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'scStick', sfx: 'scStuck' },
      { f: 12, n: 3, seg: SC_TIP, pad: 46, dmg: 24, stun: 24, kb: [0, 0], akb: [0, -60], stop: 3, h: 'low', fx: 'scHit', sfx: 'scScrape' },
      { f: 21, n: 3, seg: SC_TIP, pad: 46, dmg: 26, stun: 24, kb: [0, 0], akb: [0, -60], stop: 3, h: 'low', fx: 'scHit', sfx: 'scScrape' },
      { f: 34, n: 3, seg: SC_LINE, pad: 40, dmg: 50, stun: 30, kb: [1000, -220], akb: [1000, -240], wb: true, stop: 10, h: 'mid', fx: 'scRepelBig', sfx: 'scRepel', big: 2, g: 26, mag: 1 },
    ],
    script(M, F, O, f) {
      scGrip(M, F, O, f, 4, 33, 0.56);
      if (f >= 6 && f <= 28 && f % 5 === 0 && F.hitMask & 1) emit(M, 'scScrapeFx', F, { px: O.x });
    },
    ev: [[3, 'scStuckFx'], [34, 'scRepelFx']],
    cw: [34, 48],
  }, SC_FIN),
  // a Prensa Hidráulica: a ferradura mantém o oponente embaixo, aperta com vapor e crava de cima
  LCD: Object.assign({
    name: 'Prensa Hidráulica', s: 3, a: 42, r: 19,
    anim: [[0, 'scLow2'], [3, { p: 'scPressHold', gh: 0.6 }, 'snap'], [10, 'scPressHold'], [14, { p: 'scPressDown', gh: 0.8 }, 'snap'], [19, 'scPressDown'], [25, 'scPressHold', 'sine'], [30, { p: 'scPressDown', gh: 0.8 }, 'snap'], [34, 'scPressDown'], [40, { p: 'scPressUp', gh: 0.5 }, 'o'], [45, { p: 'scPressSlam', gh: 1 }, 'snap'], [51, 'scPressSlam'], [64, 'ready', 'sine']],
    hits: [
      { f: 3, n: 4, seg: SC_LINE, pad: 26, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'scStick', sfx: 'scStuck' },
      { f: 14, n: 3, seg: SC_TIP, pad: 50, dmg: 24, stun: 26, kb: [0, 0], akb: [0, -40], stop: 5, h: 'low', fx: 'scCrush', sfx: 'scCompress' },
      { f: 30, n: 3, seg: SC_TIP, pad: 50, dmg: 26, stun: 26, kb: [0, 0], akb: [0, -40], stop: 6, h: 'low', fx: 'scCrush', sfx: 'scCompress' },
      { f: 45, n: 3, seg: SC_TIP, pad: 54, dmg: 46, stun: 34, kb: [120, 800], akb: [120, 800], gb: true, stop: 10, h: 'low', fx: 'scHitHuge', sfx: 'scAnvil', big: 2, g: 26, mag: 1 },
    ],
    script(M, F, O, f) { scGrip(M, F, O, f, 4, 44, 0.62); },
    ev: [[3, 'scStuckFx'], [14, 'scSteamFx'], [30, 'scSteamFx'], [45, 'scSlamFx']],
    cw: [45, 59],
  }, SC_FIN),
  // o Guindaste: ergue, balança como carga de guindaste e solta lá no alto
  LCU: Object.assign({
    name: 'Guindaste', s: 3, a: 36, r: 20,
    anim: [[0, 'scHook2'], [3, { p: 'scCraneA', gh: 0.7 }, 'snap'], [12, { p: 'scCraneB', gh: 0.6 }, 'sine'], [19, { p: 'scCraneL', gh: 0.7 }, 'sine'], [27, { p: 'scCraneR', gh: 0.7 }, 'sine'], [34, { p: 'scCraneB', gh: 0.6 }, 'sine'], [39, { p: 'scCraneEnd', gh: 1 }, 'snap'], [45, 'scCraneEnd'], [59, 'ready', 'sine']],
    hits: [
      { f: 3, n: 4, seg: SC_LINE, pad: 30, dmg: 22, stun: 24, bstun: 10, kb: [0, -300], akb: [0, -300], stop: 3, h: 'high', fx: 'scStick', sfx: 'scStuck' },
      { f: 19, n: 3, seg: SC_TIP, pad: 48, dmg: 24, stun: 24, kb: [0, -120], akb: [0, -120], stop: 4, h: 'high', fx: 'scHit', sfx: 'scClang' },
      { f: 27, n: 3, seg: SC_TIP, pad: 48, dmg: 26, stun: 24, kb: [0, -120], akb: [0, -120], stop: 4, h: 'high', fx: 'scHit', sfx: 'scClang' },
      { f: 39, n: 3, seg: SC_TIP, pad: 58, dmg: 46, stun: 34, kb: [70, -1240], akb: [70, -1240], stop: 10, h: 'high', fx: 'scRepelBig', sfx: 'scRepel', big: 2, g: 20, mag: 1 },
    ],
    script(M, F, O, f) { scGrip(M, F, O, f, 4, 38, 0.5); },
    ev: [[3, 'scStuckFx'], [12, 'scWhoosh'], [39, 'scRepelFx']],
    cw: [39, 53],
  }, SC_FIN),
  // o Ímã Giratório: roda inteira como lançamento de martelo, com o oponente na ponta, e solta do outro lado
  LCB: Object.assign({
    name: 'Ímã Giratório', s: 3, a: 39, r: 18,
    anim: [[0, 'scTug2'], [3, { p: 'scStick', gh: 0.7 }, 'snap'], [8, { p: 'scWhirlW', gh: 0.6 }, 'o'], [14, { p: 'scWhirl', turn: 0.3, gh: 0.9 }, 'i'], [20, { p: 'scWhirl', turn: 0.65, gh: 1 }, 'l'], [26, { p: 'scWhirl', turn: 1, gh: 1 }, 'l'], [29, { p: 'scWhirl', turn: 1, gh: 1 }], [30, { p: 'scWhirlEnd', turn: 0, gh: 0.7 }, 'h'], [35, { p: 'scPileThrowW', turn: 0, gh: 0.7 }, 'o'], [39, { p: 'scPileThrow', turn: 0, gh: 1 }, 'snap'], [43, { p: 'scPileThrow', turn: 0 }], [60, { p: 'ready', turn: 0 }, 'sine']],
    hits: [
      { f: 3, n: 4, seg: SC_LINE, pad: 26, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'scStick', sfx: 'scStuck' },
      { f: 15, n: 3, seg: SC_TIP, pad: 52, dmg: 24, stun: 24, kb: [0, -100], akb: [0, -100], stop: 4, h: 'high', fx: 'scHit', sfx: 'scClang' },
      { f: 25, n: 3, seg: SC_TIP, pad: 56, dmg: 30, stun: 26, kb: [0, 0], akb: [0, -80], stop: 6, h: 'high', fx: 'scHitBig', sfx: 'scClang' },
      { f: 39, n: 3, seg: SC_LINE, pad: 44, dmg: 48, stun: 30, kb: [860, -180], akb: [860, -220], wb: true, stop: 10, h: 'mid', fx: 'scRepelBig', sfx: 'scRepel', big: 2, g: 26, mag: 1 },
    ],
    script(M, F, O, f) {
      // o oponente deu a volta: vira para ele
      if (f === 30 && SC_HELD_ST.has(O.st)) { F.face = sgn(O.x - F.x) || -F.face; emit(M, 'scWhirlFx', F, {}); }
      scGrip(M, F, O, f, 4, 38, f < 30 ? 0.66 : 0.5);
    },
    ev: [[3, 'scStuckFx'], [14, 'scWhoosh'], [22, 'scWhoosh'], [39, 'scRepelFx']],
    cw: [39, 54],
  }, SC_FIN),

  // ---------- combos fluidos de chute ----------
  // o Giro no Poste: finca o ímã, sobe e gira em volta do cabo chutando; o campo mantém o oponente ao alcance
  KC: Object.assign({
    name: 'Giro no Poste', s: 3, a: 40, r: 20,
    anim: [[0, 'scKick2'], [3, { p: 'scStick', gh: 0.6 }, 'snap'], [6, 'scStick'], [9, { p: 'scPole', gh: 0.4 }, 'o'], [13, { p: 'scPoleKickA', gh: 0.7 }, 'snap'], [18, { p: 'scPole', hip: [0, -92], gh: 0.3 }, 'o'], [24, { p: 'scPoleKickB', gh: 0.7 }, 'snap'], [29, { p: 'scPole', hip: [0, -96], gh: 0.3 }, 'o'], [36, { p: 'scPoleKickA', hip: [4, -106], gh: 0.4 }, 'o'], [40, { p: 'scPoleBoots', gh: 1 }, 'snap'], [45, 'scPoleBoots'], [54, { p: 'scPole', gh: 0 }, 'o'], [63, 'ready', 'sine']],
    vel: [[0, 0], [36, 0], [39, 180], [42, 0]],
    hits: [
      { f: 3, n: 4, seg: SC_LINE, pad: 30, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'scStick', sfx: 'scStuck' },
      { f: 13, n: 3, seg: SC_LEG, pad: 40, dmg: 32, stun: 24, kb: [0, 0], akb: [0, -80], stop: 5, h: 'mid', fx: 'scKick', sfx: 'scBoot' },
      { f: 24, n: 3, seg: SC_HEEL, pad: 40, dmg: 34, stun: 24, kb: [0, 0], akb: [0, -80], stop: 5, h: 'high', fx: 'scKick', sfx: 'scBoot' },
      { f: 40, n: 4, seg: [SC_LEG, SC_HEEL], pad: 44, dmg: 56, stun: 30, kb: [840, -200], akb: [840, -220], wb: true, stop: 10, h: 'mid', fx: 'scRepelBig', sfx: 'scAnvil', big: 2, g: 26, mag: 1 },
    ],
    script(M, F, O, f) { scHold(M, F, O, f, 4, 39, 118, -46, 0.5); },
    ev: [[3, 'scPlantFx'], [13, 'scSparkBoot'], [24, 'scSparkBoot'], [40, 'scRepelFx']],
    cw: [40, 56],
  }, SC_FIN),
  // a Empilhadeira: a ferradura entra por baixo, corre com a carga, joelhada, biqueira e voadora
  KCF: Object.assign({
    name: 'Empilhadeira', s: 3, a: 37, r: 18,
    anim: [[0, 'scFly2'], [3, { p: 'scForkW', gh: 0.9 }, 'snap'], [8, { p: 'scForkRun', gh: 0.8 }, 'o'], [13, { p: 'scForkKnee', gh: 0.8 }, 'snap'], [18, 'scForkRun', 'o'], [22, { p: 'scForkKick', gh: 0.8 }, 'snap'], [27, 'scForkRun', 'o'], [32, { p: 'scForkFlyW', gh: 0.6 }, 'o'], [37, { p: 'scForkFly', gh: 1 }, 'snap'], [42, 'scForkFly'], [48, { p: 'scKickEnd', gh: 0 }, 'o'], [58, 'ready', 'sine']],
    vel: [[0, 0], [3, 520], [28, 520], [32, 160], [37, 680], [42, 200], [46, 0]],
    hits: [
      { f: 3, n: 4, seg: SC_LINE, pad: 30, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'scStick', sfx: 'scStuck' },
      { f: 13, n: 3, seg: SC_LEG, pad: 42, dmg: 30, stun: 24, kb: [0, 0], akb: [0, -80], stop: 5, h: 'mid', fx: 'scKick', sfx: 'scBoot' },
      { f: 22, n: 3, seg: SC_SHIN, pad: 42, dmg: 34, stun: 24, kb: [0, 0], akb: [0, -80], stop: 5, h: 'mid', fx: 'scKick', sfx: 'scBoot' },
      { f: 37, n: 4, seg: SC_LEG, pad: 46, dmg: 56, stun: 30, kb: [1060, -220], akb: [1060, -240], wb: true, stop: 10, h: 'mid', fx: 'scRepelBig', sfx: 'scAnvil', big: 2, g: 26, mag: 1 },
    ],
    script(M, F, O, f) {
      scHold(M, F, O, f, 4, 27, 112, -36, 0.6);
      if (f === 28 && SC_HELD_ST.has(O.st)) { O.noPush = 0; O.vy = -420; }
    },
    ev: [[3, 'scSparkFloor'], [13, 'scSparkBoot'], [22, 'scSparkBoot'], [37, 'scRepelFx']],
    cw: [37, 52],
  }, SC_FIN),
  // a Amassa-Lata: três pisadas no oponente preso embaixo e o salto com as duas botas
  KCD: Object.assign({
    name: 'Amassa-Lata', s: 3, a: 41, r: 20,
    anim: [[0, 'scScoop'], [3, { p: 'scCanHold', gh: 0.7 }, 'snap'], [8, 'scCanStompW', 'o'], [13, { p: 'scCanStomp', gh: 0.7 }, 'snap'], [17, 'scCanStomp'], [20, 'scCanStomp2W', 'o'], [24, { p: 'scCanStomp2', gh: 0.7 }, 'snap'], [29, 'scCanStomp2'], [37, { p: 'scCanJump', gh: 0.6 }, 'o'], [42, { p: 'scCanLand', gh: 1 }, 'snap'], [48, 'scCanLand'], [64, 'ready', 'sine']],
    vel: [[0, 0], [33, 0], [38, 120], [42, 0]],
    hits: [
      { f: 3, n: 4, seg: SC_LINE, pad: 30, dmg: 20, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'scStick', sfx: 'scStuck' },
      { f: 13, n: 3, seg: SC_SHIN, pad: 44, dmg: 30, stun: 24, kb: [0, 0], akb: [0, -40], stop: 5, h: 'low', fx: 'scKick', sfx: 'scBoot' },
      { f: 24, n: 3, seg: ['kB', 'fB'], pad: 44, dmg: 32, stun: 24, kb: [0, 0], akb: [0, -40], stop: 5, h: 'low', fx: 'scKick', sfx: 'scBoot' },
      { f: 42, n: 4, seg: [SC_SHIN, ['kB', 'fB']], pad: 48, dmg: 58, stun: 34, kb: [120, 800], akb: [120, 800], gb: true, stop: 10, h: 'high', fx: 'scHitHuge', sfx: 'scAnvil', big: 2, g: 26, mag: 1 },
    ],
    script(M, F, O, f) {
      scHold(M, F, O, f, 4, 41, 74, -18, 0.56);
    },
    ev: [[3, 'scPlantFx'], [13, 'scStompFx'], [24, 'scStompFx'], [42, 'scSlamFx']],
    cw: [42, 58],
  }, SC_FIN),
  // o Elevador de Carga: o polo empurra o chão e ela sobe com o oponente, dois chutes e o machado que crava
  KCU: Object.assign({
    name: 'Elevador de Carga', s: 3, a: 37, r: 16, landEnds: true, landLag: 12,
    anim: [[0, 'scAirUpKick'], [3, { p: 'scLiftGrab', gh: 0.6 }, 'snap'], [8, 'scLiftGrab'], [13, { p: 'scLiftA', gh: 0.7 }, 'snap'], [18, 'scLiftGrab', 'o'], [23, { p: 'scLiftB', gh: 0.7 }, 'snap'], [28, 'scLiftGrab', 'o'], [34, { p: 'scLiftAxeW', gh: 0.6 }, 'o'], [38, { p: 'scLiftAxe', gh: 1 }, 'snap'], [46, 'scLiftAxe'], [56, 'scFall', 'sine']],
    impulse: [[5, -780, 40], [14, -300], [24, -320], [38, 240, 0]],
    hits: [
      { f: 3, n: 4, seg: [SC_LINE, ['sh', 'head']], pad: 44, dmg: 20, stun: 24, bstun: 10, kb: [0, -240], akb: [0, -240], stop: 3, h: 'high', fx: 'scStick', sfx: 'scStuck' },
      { f: 13, n: 3, seg: SC_LEG, pad: 46, dmg: 30, stun: 24, kb: [0, -80], akb: [0, -80], stop: 5, h: 'high', fx: 'scKick', sfx: 'scBoot' },
      { f: 23, n: 3, seg: SC_HEEL, pad: 46, dmg: 32, stun: 24, kb: [0, -80], akb: [0, -80], stop: 5, h: 'high', fx: 'scKick', sfx: 'scBoot' },
      { f: 38, n: 4, seg: SC_LEG, pad: 50, dmg: 56, stun: 34, kb: [120, 900], akb: [120, 900], gb: true, stop: 10, h: 'high', fx: 'scHitHuge', sfx: 'scAnvil', big: 2, g: 26, mag: 1 },
    ],
    script(M, F, O, f) {
      scHold(M, F, O, f, 4, 37, 88, -60, 0.56);
      if (f === 5) emit(M, 'scRocketEv', F, { px: F.x });
    },
    ev: [[13, 'scSparkBoot'], [23, 'scSparkBoot'], [38, 'scSlamFx']],
    cw: [38, 50],
  }, SC_FIN),
  // a Virada de Caçamba: a ferradura pega rente ao chão, joga por cima das costas, vira e a bota manda embora
  KCB: Object.assign({
    name: 'Virada de Caçamba', s: 3, a: 39, r: 20,
    anim: [[0, { p: 'scMule', turn: 3 }], [3, { p: 'scDumpA', turn: 4, gh: 0.7 }, 'snap'], [10, { p: 'scDumpA', turn: 4 }], [18, { p: 'scDumpB', turn: 4, gh: 0.8 }, 'sine'], [27, { p: 'scDumpC', turn: 4, gh: 0.9 }, 'sine'], [31, { p: 'scDumpC', turn: 4 }], [32, { p: 'scDumpTurn', turn: 4, gh: 0.5 }, 'h'], [37, { p: 'scKickW', turn: 4, gh: 0.5 }, 'o'], [41, { p: 'scDumpKick', turn: 4, gh: 1 }, 'snap'], [46, { p: 'scDumpKick', turn: 4 }], [61, { p: 'ready', turn: 4, gh: 0 }, 'sine']],
    hits: [
      { f: 3, n: 4, seg: SC_LINE, pad: 30, dmg: 22, stun: 24, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'scStick', sfx: 'scStuck' },
      { f: 16, n: 3, seg: SC_TIP, pad: 52, dmg: 28, stun: 24, kb: [0, 0], akb: [0, -40], stop: 4, h: 'high', fx: 'scHit', sfx: 'scClang' },
      { f: 25, n: 3, seg: SC_TIP, pad: 56, dmg: 32, stun: 24, kb: [0, 0], akb: [0, -40], stop: 5, h: 'high', fx: 'scHitBig', sfx: 'scClang' },
      { f: 41, n: 4, seg: SC_LEG, pad: 50, dmg: 58, stun: 30, kb: [880, -200], akb: [880, -220], wb: true, stop: 10, h: 'mid', fx: 'scRepelBig', sfx: 'scAnvil', big: 2, g: 26, mag: 1 },
    ],
    script(M, F, O, f) {
      if (f === 32 && SC_HELD_ST.has(O.st)) F.face = sgn(O.x - F.x) || -F.face;
      if (f <= 31) scGrip(M, F, O, f, 4, 31, 0.56);
      else scHold(M, F, O, f, 32, 40, 100, -50, 0.5);
    },
    ev: [[3, 'scStuckFx'], [18, 'scWhoosh'], [41, 'scRepelFx']],
    cw: [41, 55],
  }, SC_FIN),
});
