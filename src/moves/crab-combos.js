// Chama-Maré — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido é uma cena de
// praia; o último golpe de todos é forte.
// Leve: → Corrida de Banda (corre de lado rente ao rival, três tesouradas, a última arremessa); ↓ Toca (ele se enterra, o
// rival afunda até a cintura, leva dois beliscões de baixo e é arrancado pelo pé); ↑ Chama a Maré (o aceno: a garra
// gigante sobe acenando, cada aceno ergue o rival, e ela fecha no alto); ← Dança do Mangue (dá a volta no rival de lado,
// em semicírculo, com a garra presa nele, e larga do outro lado).
// Chute: parado Sapateado (cinco patadas de lado, areia voando); → Empurra-Casa (dois trancos com a casca, ou com as
// costas sem ela, e o coice); ↓ Areia Movediça (rasteira, cobre o rival de areia com as patas e pisa em cima); ↑ Bolha
// Grande (a pata lança, o rival sobe preso numa bolha, ele pula e estoura a bolha com a garra); ← Carapaça Giratória
// (gira como pião sobre a casca, passa por baixo do rival e o coice sai do outro lado).
'use strict';

Object.assign(CHAR_DEFS.crab.poses, crbPoses({
  // ---------- etapas 2 ----------
  crbCrossW: { hip: [-6, -62], ln: 6, hd: 4, hF: [30, -20], pa: -30, hB: [-4, 10], fF: [-10, -14], fB: [-44, 0], aux: 0.3, nk: 1 },
  crbCross: { hip: [24, -58], ln: 26, hd: -2, hF: [28, -18], pa: -30, hB: [62, -4], fF: [72, 0], fB: [-36, 0], aux: 0.3, nk: 0 },
  crbLowPinchW: { hip: [-6, -48], ln: 26, hd: 8, hF: [34, 0], pa: -10, hB: [14, 24], fF: [44, 0], fB: [-46, 0], nk: 1 },
  crbLowPinch: { hip: [14, -40], ln: 40, hd: 2, hF: [36, 8], pa: 0, hB: [62, 36], fF: [60, 0], fB: [-50, 0], nk: 0 },
  crbUpPinch: { hip: [0, -88], ln: -12, hd: -16, hF: [30, -30], pa: -60, hB: [44, -46], fF: [22, -40], fB: [-14, -20], nk: 0 },
  crbTugW: { hip: [-6, -64], ln: 2, hd: 4, hF: [44, -16], pa: -18, hB: [50, -6], fF: [40, 0], fB: [-42, 0], aux: 1, nk: 1 },
  crbTug: { hip: [-16, -62], ln: -12, hd: 6, hF: [30, -10], pa: -14, hB: [16, -2], fF: [34, 0], fB: [-50, 0], aux: 0, nk: 0 },
  crbSwapK: { hip: [-4, -74], ln: -22, hd: 10, hF: [24, -24], pa: -40, hB: [-14, -4], fF: [24, 0], fB: [90, -46] },
  crbHighKW: { hip: [-6, -74], ln: 8, hd: 4, hF: [30, -20], pa: -30, hB: [-26, 0], fF: [34, -30], fB: [-30, 0] },
  crbHighK: { hip: [10, -88], ln: -26, hd: 12, hF: [16, -24], pa: -40, hB: [-30, -2], fF: [94, -62], fB: [40, -40] },
  crbScoopK: { hip: [2, -64], ln: -14, hd: 6, hF: [28, -14], pa: -24, hB: [-30, 4], fF: [88, -32], fB: [-24, 0] },
  crbAirUpK: { hip: [0, -88], ln: -28, hd: -10, hF: [24, -30], pa: -50, hB: [-30, 10], fF: [62, -84], fB: [-8, -20] },
  crbHookK: { hip: [6, -78], ln: 26, hd: 10, hF: [24, 10], pa: 10, hB: [-14, 18], fF: [24, 0], fB: [-100, -80] },
  // ---------- leve →: Corrida de Banda ----------
  crbRunCutA: { hip: [18, -56], ln: 22, hd: -2, hF: [60, -14], pa: -10, hB: [-16, 12], fF: [56, 0], fB: [-30, 0], aux: 0, nk: 0 },
  crbRunCutOpen: { hip: [16, -58], ln: 16, hd: 0, hF: [46, -24], pa: -30, hB: [-10, 10], fF: [20, -14], fB: [-44, 0], aux: 1, nk: 0 },
  crbRunCutB: { hip: [20, -56], ln: 24, hd: 0, hF: [60, 0], pa: 6, hB: [-16, 14], fF: [60, 0], fB: [-36, 0], aux: 0, nk: 0 },
  // ---------- leve ↓: Toca ----------
  crbTocaClaw: { hip: [6, -30], ln: 50, hd: 26, hF: [56, 30], pa: 20, hB: [44, 34], fF: [40, 0], fB: [-40, 0], aux: 0, nk: 0 },
  crbTocaYank: { hip: [-10, -72], ln: -16, hd: -10, hF: [40, -30], pa: -60, hB: [30, -20], fF: [40, 0], fB: [-48, 0], aux: 0, nk: 0 },
  // ---------- leve ↑: Chama a Maré ----------
  crbWaveUpA: { hip: [6, -68], ln: -10, hd: -20, hF: [30, -56], pa: -80, hB: [24, 4], fF: [46, 0], fB: [-40, 0], aux: 0.9, nk: 0.3 },
  crbWaveUpB: { hip: [6, -66], ln: 0, hd: -14, hF: [44, -38], pa: -50, hB: [24, 6], fF: [46, 0], fB: [-40, 0], aux: 0.5, nk: 0.3 },
  crbWaveClose: { hip: [10, -76], ln: -16, hd: -24, hF: [18, -62], pa: -96, hB: [-14, -10], fF: [48, 0], fB: [-36, 0], aux: 0, nk: 0.3 },
  // ---------- leve ←: Dança do Mangue ----------
  crbMangroveGrip: { hip: [10, -62], ln: 16, hd: -4, hF: [56, -20], pa: -10, hB: [24, 6], fF: [52, 0], fB: [-42, 0], aux: 0, nk: 0.3 },
  crbMangroveStep: { hip: [0, -60], ln: 10, hd: 2, hF: [40, -30], pa: -40, hB: [16, 4], fF: [30, -16], fB: [-30, 0], aux: 0, nk: 0.5 },
  crbMangroveFling: { hip: [24, -58], ln: 30, hd: -2, hF: [60, -10], pa: 4, hB: [-20, 14], fF: [70, 0], fB: [-48, 0], aux: 1, nk: 0 },
  // ---------- chute parado: Sapateado ----------
  crbTapA: { hip: [-4, -70], ln: -14, hd: 8, hF: [30, -20], pa: -30, hB: [6, 6], fF: [86, -30], fB: [-22, 0] },
  crbTapB: { hip: [-2, -70], ln: -18, hd: 10, hF: [28, -18], pa: -30, hB: [4, 8], fF: [22, -4], fB: [84, -40] },
  crbTapMid: { hip: [-6, -66], ln: 4, hd: 4, hF: [34, -16], pa: -26, hB: [12, 8], fF: [40, -10], fB: [-36, 0] },
  // ---------- chute →: Empurra-Casa ----------
  crbShoveW: { hip: [-6, -62], ln: 20, hd: 10, hF: [30, 10], pa: 20, hB: [10, 16], fF: [36, 0], fB: [-46, 0] },
  crbShove: { hip: [22, -58], ln: 34, hd: 16, hF: [24, 18], pa: 40, hB: [6, 22], fF: [58, 0], fB: [-40, 0] },
  // ---------- chute ↓: Areia Movediça ----------
  crbBuryKick: { hip: [-6, -66], ln: -10, hd: 6, hF: [30, -20], pa: -30, hB: [-10, 4], fF: [70, -20], fB: [-30, 0] },
  crbBuryPaw: { hip: [6, -60], ln: 20, hd: 10, hF: [34, 6], pa: 10, hB: [20, 16], fF: [74, -6], fB: [-36, 0] },
  crbStompUp: { hip: [0, -84], ln: -6, hd: 4, hF: [34, -36], pa: -50, hB: [-24, -20], fF: [40, -52], fB: [-30, 0], aux: 0.5 },
  crbStompDown: { hip: [12, -62], ln: 20, hd: 10, hF: [40, -10], pa: -10, hB: [-24, 6], fF: [70, 0], fB: [-40, 0], aux: 0.5 },
  // ---------- chute ↑: Bolha Grande ----------
  crbBubbleBlow: { hip: [0, -64], ln: -10, hd: -24, hF: [30, -40], pa: -60, hB: [26, -20], fF: [44, 0], fB: [-44, 0], aux: 0.6, nk: 0.6 },
  crbPopW: { hip: [0, -90], ln: -16, hd: -10, hF: [16, -62], pa: -100, hB: [-20, -30], fF: [20, -40], fB: [-12, -24], aux: 1 },
  crbPop: { hip: [0, -86], ln: 24, hd: 10, hF: [48, 30], pa: 56, hB: [-20, 10], fF: [16, -30], fB: [-14, -20], aux: 0 },
  // ---------- chute ←: Carapaça Giratória ----------
  crbSpinLow: { hip: [0, -40], ln: -60, hd: -20, hF: [40, -10], pa: -20, hB: [-30, -10], fF: [50, -40], fB: [-20, -50], aux: 0.3, nk: 0.3 },
  crbSpinKick: { hip: [6, -72], ln: 30, hd: 12, hF: [22, 18], pa: 30, hB: [-6, 24], fF: [24, 0], fB: [-100, -70] },
}));

// a bolha da Bolha Grande e a areia da Toca: o oponente sobe/afunda com ela
function crbSink(M, F, O, f, f0, f1, dx, k) { return crbHoldRel(M, F, O, f, f0, f1, dx, 0, k, 'crbSunk'); }

Object.assign(MOVES.crab, {
  // ---------- leve → ----------
  LF2: {
    name: 'Passo Cruzado', s: 6, a: 3, r: 15,
    anim: [[0, 'crbSideStep'], [2, { p: 'crbCrossW', gh: 0.3 }, 'o'], [6, { p: 'crbCross', gh: 0.8, sq: 0.92 }, 'snap'], [9, { p: 'crbCross', gh: 0.3 }], [16, { p: 'crbSideStepEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 620], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: CRB_SMALL, pad: 20, dmg: 28, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'crbPinch', sfx: 'crbPinch' }],
    ev: [[2, 'crbScuttle'], [6, 'crbPinchFx']],
  },
  LCF: {
    name: 'Corrida de Banda', s: 3, a: 27, r: 26, multi: true,
    anim: [
      [0, 'crbCross'], [1, { p: 'crbRunCutOpen', gh: 0.3 }, 'o'], [3, { p: 'crbRunCutA', gh: 0.8, sq: 0.92 }, 'snap'], [7, 'crbRunCutOpen', 'o'],
      [10, { p: 'crbRunCutB', gh: 0.8, sq: 0.92 }, 'snap'], [14, 'crbRunCutOpen', 'o'], [17, { p: 'crbRunCutA', gh: 0.6 }, 'snap'],
      [21, { p: 'crbScissorW', gh: 0.3 }, 'o'], [24, { p: 'crbScissor', gh: 1 }, 'snap'], [26, { p: 'crbScissorCut', gh: 1 }, 'snap'], [32, 'crbScissorCut'], [42, { p: 'crbBigEnd', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [4, 300], [20, 300], [22, 0], [23, 600], [27, 120], [29, 0]],
    hits: [
      { f: 3, n: 3, seg: CRB_CLAW_SH, pad: 24, dmg: 22, stun: 26, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'crbClaw', sfx: 'crbClaw' },
      { f: 10, n: 3, seg: CRB_CLAW_SH, pad: 24, dmg: 24, stun: 26, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'crbClaw', sfx: 'crbClaw' },
      { f: 26, n: 4, seg: CRB_CLAW_SH, pad: 30, dmg: 70, stun: 36, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'crbHuge', sfx: 'crbPinch', big: 2 },
    ],
    ev: [[1, 'crbScuttle'], [3, 'crbCutFx'], [10, 'crbCutFx'], [17, 'crbScuttle'], [26, 'crbSnapFx']],
    script(M, F, O, f) { crbHoldRel(M, F, O, f, 3, 25, 100, 0, 0.55, 'hitMid'); },
    cancel: ['X'], cw: [27, 46],
  },

  // ---------- leve ↓ ----------
  LD2: {
    name: 'Pinça Rasteira', s: 6, a: 3, r: 15,
    anim: [[0, 'crbAnkle'], [3, { p: 'crbLowPinchW', gh: 0.3 }, 'o'], [6, { p: 'crbLowPinch', gh: 0.8 }, 'snap'], [9, { p: 'crbLowPinch', gh: 0.3 }], [16, { p: 'crbLowPinchW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CRB_PINCH, pad: 22, dmg: 26, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'crbPinch', sfx: 'crbPinch' }],
    ev: [[6, 'crbPinchFx']],
  },
  LCD: {
    name: 'Toca', s: 3, a: 27, r: 26, multi: true,
    anim: [
      [0, 'crbLowPinch'], [1, { p: 'crbDig', gh: 0.2 }, 'o'], [3, { p: 'crbBurrow', vis: 0 }, 'o'], [8, { p: 'crbBurrow', vis: 0 }],
      [10, { p: 'crbTocaClaw', vis: 0 }, 'snap'], [14, { p: 'crbBurrow', vis: 0 }], [17, { p: 'crbTocaClaw', vis: 0 }, 'snap'], [21, { p: 'crbBurrow', vis: 0 }],
      [24, { p: 'crbDig', vis: 1 }, 'o'], [26, { p: 'crbTocaYank', gh: 1 }, 'snap'], [32, 'crbTocaYank'], [44, { p: 'crbCrouch', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 200], [5, 40], [8, 0]],
    noPush: [2, 25],
    hits: [
      { f: 3, n: 4, box: [30, -110, 170, 110], dmg: 16, stun: 30, bstun: 9, kb: [10, 0], stop: 3, h: 'low', fx: 'crbSand', sfx: 'crbBurrow' },
      { f: 10, n: 2, box: [30, -100, 170, 100], dmg: 18, stun: 30, bstun: 9, kb: [10, 0], stop: 4, h: 'low', fx: 'crbPinch', sfx: 'crbPinch' },
      { f: 17, n: 2, box: [30, -100, 170, 100], dmg: 20, stun: 30, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'crbPinch', sfx: 'crbPinch' },
      { f: 26, n: 4, box: [10, -190, 200, 190], dmg: 60, stun: 36, bstun: 16, kb: [180, -880], akb: [180, -940], gb: true, stop: 10, h: 'mid', fx: 'crbHuge', sfx: 'crbEmerge', big: 2 },
    ],
    ev: [[1, 'crbTocaDig'], [3, 'crbTocaSink'], [10, 'crbTocaPinch'], [17, 'crbTocaPinch'], [26, 'crbTocaYankFx']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 76, 720);
      crbSink(M, F, O, f, 4, 25, 98, 0.4);
    },
    cancel: ['X'], cw: [27, 48],
  },

  // ---------- leve ↑ ----------
  LU2: {
    name: 'Pinça que Sobe', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'crbPokeUpTop'], [2, { p: 'crbCrouch', gh: 0.2 }, 'o'], [4, { p: 'crbTuck', gh: 0.6 }, 'o'], [7, { p: 'crbUpPinch', gh: 0.8 }, 'snap'], [11, { p: 'crbUpPinch', gh: 0.3 }], [20, { p: 'crbFall', gh: 0 }, 'sine'], [30, 'crbFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -760, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: CRB_SMALL, pad: 24, dmg: 28, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'crbPinch', sfx: 'crbPinch' }],
    ev: [[3, 'crbScuttle'], [7, 'crbPinchFx']],
  },
  LCU: {
    name: 'Chama a Maré', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'crbUpPinch'], [1, { p: 'crbWaveUpB', gh: 0.2 }, 'o'], [3, { p: 'crbWaveUpA', gh: 0.8 }, 'snap'], [7, 'crbWaveUpB', 'sine'],
      [10, { p: 'crbWaveUpA', gh: 0.8 }, 'snap'], [14, 'crbWaveUpB', 'sine'], [17, { p: 'crbWaveUpA', gh: 0.8 }, 'snap'], [21, { p: 'crbWaveUpB', aux: 1 }, 'o'],
      [26, { p: 'crbWaveClose', gh: 1, sq: 0.92 }, 'snap'], [32, 'crbWaveClose'], [42, { p: 'crbWaveHi', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: CRB_CLAW_SH, pad: 30, dmg: 20, stun: 30, kb: [20, -440], akb: [20, -440], stop: 3, h: 'mid', fx: 'crbClaw', sfx: 'crbClaw' },
      { f: 10, n: 3, seg: CRB_CLAW_SH, pad: 30, dmg: 22, stun: 30, kb: [20, -420], akb: [20, -420], stop: 3, h: 'mid', fx: 'crbClaw', sfx: 'crbClaw' },
      { f: 17, n: 3, seg: CRB_CLAW_SH, pad: 30, dmg: 22, stun: 30, kb: [20, -400], akb: [20, -400], stop: 3, h: 'mid', fx: 'crbClaw', sfx: 'crbClaw' },
      { f: 26, n: 4, seg: CRB_CLAW_SH, pad: 34, dmg: 58, stun: 40, kb: [380, -900], akb: [380, -900], stop: 10, h: 'mid', fx: 'crbHuge', sfx: 'crbPinch', big: 2 },
    ],
    ev: [[3, 'crbWaveFx'], [10, 'crbWaveFx'], [17, 'crbWaveFx'], [26, 'crbSnapFx']],
    script(M, F, O, f) {
      if (F.y < -2 && f <= 2) F.vy = Math.max(F.vy, 600);
      crbHoldRel(M, F, O, f, 4, 25, 46, 130 + f * 2.4, 0.45, 'crbPinched');
    },
    cancel: ['X'], cw: [27, 40],
  },

  // ---------- leve ← ----------
  LB2: {
    name: 'Puxão de Pinça', s: 8, a: 4, r: 17,
    anim: [[0, 'crbSlideBack'], [3, { p: 'crbTugW', gh: 0.2 }, 'o'], [8, { p: 'crbTugW', gh: 0.8, nk: 0 }, 'snap'], [11, { p: 'crbTug', gh: 0.3 }, 'o'], [16, { p: 'crbTug', gh: 0.5 }], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0], [14, -120], [18, 0]],
    hits: [{ f: 8, n: 4, seg: CRB_SMALL, pad: 24, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'crbPinch', sfx: 'crbPinch' }],
    ev: [[8, 'crbPinchFx']],
  },
  LCB: {
    name: 'Dança do Mangue', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'crbTug'], [1, { p: 'crbTugW', gh: 0.2 }, 'o'], [3, { p: 'crbMangroveGrip', gh: 0.8 }, 'snap'], [6, { p: 'crbMangroveStep', gh: 0.3 }, 'o'],
      [10, { p: 'crbMangroveStep', fF: [-10, -16], fB: [30, 0], gh: 0.5 }, 'sine'], [14, { p: 'crbMangroveStep', gh: 0.5 }, 'sine'], [18, { p: 'crbLand', gh: 0.3, sq: 0.9 }, 'o'], [21, { p: 'crbMangroveGrip', gh: 0.6 }, 'snap'],
      [25, { p: 'crbTug', gh: 0.4 }, 'o'], [30, { p: 'crbBigW', gh: 0.3 }, 'o'], [33, { p: 'crbMangroveFling', gh: 1 }, 'snap'], [40, 'crbMangroveFling'], [48, { p: 'crbBigEnd', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    noPush: [3, 20],
    hits: [
      { f: 3, n: 3, seg: CRB_CLAW_SH, pad: 26, dmg: 18, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'crbClaw', sfx: 'crbPinch' },
      { f: 12, n: 3, box: [-160, -240, 320, 240], dmg: 20, stun: 40, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'crbPinch', sfx: 'crbClaw' },
      { f: 21, n: 3, box: [-40, -200, 220, 200], dmg: 24, stun: 36, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'crbClaw', sfx: 'crbPinch' },
      { f: 33, n: 4, box: [-40, -220, 240, 220], dmg: 60, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'crbHuge', sfx: 'crbClaw', big: 2 },
    ],
    ev: [[3, 'crbGripFx'], [6, 'crbScuttle'], [21, 'crbGripFx'], [33, 'crbFlingFx']],
    script(M, F, O, f) {
      if (F.hitMask & 1) crbVault(M, F, O, f, 6, 12, 80, 70);
      if (f >= 3 && f <= 32 && (F.hitMask & 1) && O.st === 'hitstun' && O.hp > 0) { O.vx = 0; O.stunT = Math.max(O.stunT, O.sf + 8); }
    },
    cancel: ['X'], cw: [34, 50],
  },

  // ---------- chute parado ----------
  K2: {
    name: 'Pata Trocada', s: 7, a: 4, r: 17,
    anim: [[0, 'crbSideK'], [3, { p: 'crbSideKW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'crbSwapK', gh: 0.7 }, 'snap'], [11, { p: 'crbSwapK', gh: 0.3 }], [18, { p: 'crbSideKW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: CRB_HEEL, pad: 22, dmg: 36, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'crbLeg', sfx: 'crbStep' }],
    ev: [[7, 'crbLegArc']],
  },
  KC: {
    name: 'Sapateado', s: 3, a: 27, r: 24, multi: true,
    anim: [
      [0, 'crbSwapK'], [1, { p: 'crbTapMid', gh: 0.2 }, 'o'], [3, { p: 'crbTapA', gh: 0.7 }, 'snap'], [5, 'crbTapMid', 'o'], [7, { p: 'crbTapB', gh: 0.7 }, 'snap'], [9, 'crbTapMid', 'o'],
      [11, { p: 'crbTapA', gh: 0.7 }, 'snap'], [13, 'crbTapMid', 'o'], [15, { p: 'crbTapB', gh: 0.7 }, 'snap'], [18, 'crbTapMid', 'o'],
      [22, { p: 'crbDoubleW', gh: 0.3 }, 'o'], [26, { p: 'crbDouble', gh: 1 }, 'snap'], [32, 'crbDouble'], [40, { p: 'crbDoubleW', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 200], [3, 40], [18, 40], [24, 0], [25, 420], [29, 120], [32, 0]],
    hits: [
      { f: 3, n: 2, seg: CRB_LEG, pad: 28, dmg: 14, stun: 22, bstun: 8, kb: [30, 0], stop: 2, h: 'mid', fx: 'crbLeg', sfx: 'crbStep' },
      { f: 7, n: 2, seg: CRB_HEEL, pad: 26, dmg: 14, stun: 22, bstun: 8, kb: [30, 0], stop: 2, h: 'mid', fx: 'crbLeg', sfx: 'crbStep' },
      { f: 11, n: 2, seg: CRB_LEG, pad: 26, dmg: 14, stun: 22, bstun: 8, kb: [30, 0], stop: 2, h: 'mid', fx: 'crbLeg', sfx: 'crbStep' },
      { f: 15, n: 2, seg: CRB_HEEL, pad: 26, dmg: 16, stun: 26, bstun: 8, kb: [30, 0], stop: 3, h: 'mid', fx: 'crbLeg', sfx: 'crbStep' },
      { f: 26, n: 4, seg: CRB_FEET, pad: 30, dmg: 68, stun: 34, bstun: 16, kb: [980, -260], akb: [980, -280], wb: true, stop: 10, h: 'mid', fx: 'crbHuge', sfx: 'crbStep', big: 2 },
    ],
    ev: [[3, 'crbTapFx'], [7, 'crbTapFx'], [11, 'crbTapFx'], [15, 'crbTapFx'], [26, 'crbLegArc']],
    script(M, F, O, f) { crbHoldRel(M, F, O, f, 3, 24, 100, 0, 0.5, 'hitMid'); },
    cancel: ['X'], cw: [27, 44],
  },

  // ---------- chute → ----------
  KF2: {
    name: 'Patada Alta', s: 7, a: 5, r: 18,
    anim: [[0, 'crbDouble'], [2, { p: 'crbHighKW', gh: 0.2 }, 'o'], [7, { p: 'crbHighK', gh: 0.7 }, 'snap'], [12, { p: 'crbHighK', gh: 0.3 }], [20, { p: 'crbCrouch', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [2, 380], [8, 160], [12, 0]],
    hits: [{ f: 7, n: 5, seg: CRB_LEG_HIP, pad: 22, dmg: 38, stun: 24, bstun: 13, kb: [300, 0], stop: 5, h: 'mid', fx: 'crbLeg', sfx: 'crbStep' }],
    ev: [[7, 'crbLegArc']],
  },
  KCF: {
    name: 'Empurra-Casa', s: 3, a: 27, r: 28, multi: true,
    anim: [
      [0, 'crbHighK'], [1, { p: 'crbShoveW', turn: 0.6, gh: 0.2 }, 'o'], [3, { p: 'crbShove', turn: 1, gh: 0.8, sq: 0.9 }, 'snap'], [7, { p: 'crbShoveW', turn: 1 }, 'o'],
      [11, { p: 'crbShove', turn: 1, gh: 0.8, sq: 0.9 }, 'snap'], [15, { p: 'crbShoveW', turn: 1 }, 'o'],
      [21, { p: 'crbMuleW', turn: 0.5, gh: 0.3 }, 'o'], [26, { p: 'crbMule', turn: 1, gh: 1 }, 'snap'], [32, { p: 'crbMule', turn: 1.1 }], [42, { p: 'ready', turn: 2, gh: 0 }, 'o'], [58, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [1, 300], [4, 120], [8, 260], [12, 120], [16, 0], [24, 0], [25, 260], [28, 0]],
    hits: [
      { f: 3, n: 3, box: [-10, -150, 130, 120], dmg: 24, stun: 32, bstun: 9, kb: [90, 0], stop: 4, h: 'mid', fx: 'crbShell', sfx: 'crbShellHit' },
      { f: 11, n: 3, box: [-10, -150, 130, 120], dmg: 26, stun: 32, bstun: 9, kb: [90, 0], stop: 4, h: 'mid', fx: 'crbShell', sfx: 'crbShellHit' },
      { f: 26, n: 4, seg: CRB_HEEL_HIP, pad: 32, dmg: 84, stun: 36, bstun: 16, kb: [1100, -240], akb: [1100, -260], wb: true, stop: 10, h: 'mid', fx: 'crbHuge', sfx: 'crbShellHit', big: 2 },
    ],
    ev: [[3, 'crbShoveFx'], [11, 'crbShoveFx'], [26, 'crbLegArc']],
    script(M, F, O, f) { crbHoldRel(M, F, O, f, 3, 25, 104, 0, 0.5, 'hitMid'); },
    cancel: ['X'], cw: [27, 44],
  },

  // ---------- chute ↓ ----------
  KD2: {
    name: 'Rasteira de Volta', s: 5, a: 4, r: 17,
    anim: [[0, 'crbSand'], [2, { p: 'crbSandW', gh: 0.2 }, 'o'], [5, { p: 'crbScoopK', gh: 0.7 }, 'snap'], [9, { p: 'crbScoopK', gh: 0.3 }], [16, { p: 'crbSandW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [6, 0]],
    hits: [{ f: 5, n: 4, seg: CRB_LEG, pad: 22, dmg: 36, stun: 24, bstun: 12, kb: [120, 0], stop: 4, h: 'low', fx: 'crbSand', sfx: 'crbStep' }],
    ev: [[5, 'crbSandSweep']],
  },
  KCD: {
    name: 'Areia Movediça', s: 3, a: 28, r: 28, multi: true,
    anim: [
      [0, 'crbScoopK'], [1, { p: 'crbSandW', gh: 0.2 }, 'o'], [3, { p: 'crbSand', gh: 0.8 }, 'snap'], [7, 'crbSandW', 'o'],
      [9, { p: 'crbBuryKick', gh: 0.3 }, 'o'], [11, { p: 'crbBuryPaw', gh: 0.8 }, 'snap'], [14, 'crbBuryKick', 'o'], [18, { p: 'crbBuryPaw', gh: 0.8 }, 'snap'],
      [24, { p: 'crbStompUp', gh: 0.3 }, 'o'], [28, { p: 'crbStompUp', hip: [0, -88] }], [30, { p: 'crbStompDown', gh: 1, sq: 0.86 }, 'snap'], [36, 'crbStompDown'], [46, { p: 'crbCrouch', gh: 0 }, 'o'], [59, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [5, 60], [8, 0], [27, 0], [28, 240], [31, 0]],
    hits: [
      { f: 3, n: 3, seg: CRB_LEG, pad: 24, dmg: 16, stun: 30, bstun: 9, kb: [40, 0], stop: 3, h: 'low', fx: 'crbSand', sfx: 'crbStep' },
      { f: 11, n: 3, box: [30, -120, 150, 120], dmg: 20, stun: 30, bstun: 9, kb: [20, 0], stop: 4, h: 'low', fx: 'crbSand', sfx: 'crbBurrow' },
      { f: 18, n: 3, box: [20, -130, 170, 130], dmg: 22, stun: 30, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'crbSand', sfx: 'crbBurrow' },
      { f: 30, n: 4, box: [20, -180, 190, 180], dmg: 70, stun: 36, bstun: 16, kb: [120, 950], akb: [120, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'crbHuge', sfx: 'crbStep', big: 2 },
    ],
    ev: [[3, 'crbSandSweep'], [11, 'crbBuryFx'], [18, 'crbBuryFx'], [30, 'crbStompFx']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 76, 700);
      if (f >= 11) crbSink(M, F, O, f, 11, 29, 104, 0.4);
      else crbHoldRel(M, F, O, f, 4, 10, 104, 0, 0.4, 'hitLow');
    },
    cancel: ['X'], cw: [32, 48],
  },

  // ---------- chute ↑ ----------
  KU2: {
    name: 'Pata no Ar', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'crbHopKTop'], [2, { p: 'crbTuck', gh: 0.3 }, 'o'], [6, { p: 'crbAirUpK', gh: 0.8 }, 'snap'], [10, { p: 'crbAirUpK', gh: 0.3 }], [18, { p: 'crbFall', gh: 0 }, 'o'], [28, 'crbFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1100, 260); },
    hits: [{ f: 6, n: 4, seg: CRB_LEG, pad: 24, dmg: 36, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'crbLeg', sfx: 'crbStep' }],
    ev: [[2, 'crbScuttle']],
  },
  KCU: {
    name: 'Bolha Grande', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'crbAirUpK'], [1, { p: 'crbHopK', hF: [34, -12] }, 'o'], [3, { p: 'crbHopKTop', gh: 0.7 }, 'snap'], [8, { p: 'crbFall', gh: 0 }, 'o'],
      [11, { p: 'crbBubbleBlow', gh: 0.4 }, 'o'], [15, { p: 'crbBubbleBlow', hd: -30 }, 'sine'], [18, { p: 'crbCrouch', sq: 0.9 }, 'o'], [20, { p: 'crbTuck', gh: 0.4 }, 'o'],
      [25, { p: 'crbPopW', gh: 0.4 }, 'o'], [28, { p: 'crbPopW', hip: [0, -94] }], [30, { p: 'crbPop', gh: 1 }, 'snap'], [36, 'crbPop'], [44, { p: 'crbFall', gh: 0 }, 'o'], [52, 'crbFall', 'sine'],
    ],
    impulse: [[1, -620, 30], [20, -1180, 40], [32, 900, -260]],
    hits: [
      { f: 3, n: 3, seg: CRB_LEG_HIP, pad: 30, dmg: 22, stun: 30, kb: [20, -460], akb: [20, -460], stop: 3, h: 'mid', fx: 'crbLeg', sfx: 'crbStep' },
      { f: 12, n: 3, box: [-60, -340, 260, 340], dmg: 18, stun: 34, kb: [0, -200], akb: [0, -200], stop: 3, h: 'mid', fx: 'crbPop', sfx: 'crbBubble' },
      { f: 18, n: 3, box: [-60, -360, 260, 360], dmg: 20, stun: 34, kb: [0, -200], akb: [0, -200], stop: 3, h: 'mid', fx: 'crbPop', sfx: 'crbBubble' },
      { f: 30, n: 4, seg: CRB_CLAW_SH, pad: 36, dmg: 64, stun: 36, kb: [760, 950], akb: [760, 1150], gb: true, stop: 10, h: 'high', fx: 'crbHuge', sfx: 'crbPop', big: 2 },
    ],
    ev: [[3, 'crbLegArc'], [11, 'crbBigBubble'], [20, 'crbScuttle'], [30, 'crbBigPop']],
    script(M, F, O, f) {
      if (f >= 4 && f <= 29) {
        const dy = f < 20 ? 170 + (f - 4) * 4 : Math.max(60, 234 - (f - 20) * 8);
        crbHoldRel(M, F, O, f, 4, 29, 96, dy, 0.4, 'crbBubbled');
      }
    },
    cancel: ['X'], cw: [31, 44],
  },

  // ---------- chute ← ----------
  KB2: {
    name: 'Coice Puxado', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'crbSideKW', turn: 2.5 }, 'i2'], [8, { p: 'crbHookK', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'crbHookK', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 640], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [CRB_LEG, CRB_HEEL], pad: 26, dmg: 38, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'crbLeg', sfx: 'crbStep' }],
    ev: [[8, 'crbLegArc']],
  },
  KCB: {
    name: 'Carapaça Giratória', s: 3, a: 32, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [2, { p: 'crbSandW', gh: 0.2 }, 'o'], [5, { p: 'crbSpinLow', turn: 0.5, gh: 0.9 }, 'snap'], [8, { p: 'crbSpinLow', turn: 1.5, gh: 0.6 }, 'l'],
      [12, { p: 'crbSpinLow', turn: 3, gh: 0.6 }, 'l'], [16, { p: 'crbSpinLow', turn: 4.5, gh: 0.5 }, 'l'], [19, { p: 'crbSpinLow', turn: 6, gh: 0.5 }, 'l'], [21, { p: 'crbCrouch', turn: 6, gh: 0.6, sq: 0.9 }, 'o'],
      [25, { p: 'crbMuleW', turn: 6.5 }, 'i2'], [31, { p: 'crbSpinKick', turn: 7, gh: 1 }, 'snap'], [36, { p: 'crbSpinKick', turn: 7.15, gh: 0.3 }], [44, { p: 'ready', turn: 8, gh: 0 }, 'o'], [61, { p: 'ready', turn: 8 }, 'sine'],
    ],
    vel: [[0, 0], [30, 0], [31, 240], [35, 0]],
    noPush: [3, 22],
    script(M, F, O, f) {
      if (F.hitMask & 1) crbVault(M, F, O, f, 6, 13, 76, 0);
      if (f >= 5 && f <= 30 && (F.hitMask & 1) && O.st === 'hitstun' && O.hp > 0) { O.vx = 0; O.stunT = Math.max(O.stunT, O.sf + 8); }
    },
    hits: [
      { f: 5, n: 4, box: [-10, -100, 160, 100], dmg: 22, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'low', fx: 'crbShell', sfx: 'crbShellHit' },
      { f: 13, n: 3, box: [-90, -110, 180, 110], dmg: 20, stun: 40, bstun: 12, kb: [0, 0], stop: 3, h: 'low', fx: 'crbShell', sfx: 'crbShellHit' },
      { f: 21, n: 3, seg: CRB_LEG_HIP, pad: 28, dmg: 24, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'mid', fx: 'crbSand', sfx: 'crbStep' },
      { f: 31, n: 4, seg: CRB_HEEL_HIP, pad: 30, dmg: 66, stun: 34, bstun: 16, kb: [1020, -280], akb: [1020, -300], wb: true, stop: 10, h: 'mid', fx: 'crbHuge', sfx: 'crbShellHit', big: 2 },
    ],
    ev: [[5, 'crbSpinFx'], [13, 'crbSpinFx'], [21, 'crbScuttle'], [31, 'crbLegArc']],
    cancel: ['X'], cw: [32, 48],
  },
});
