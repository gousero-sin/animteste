// Samra — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo é um trecho da travessia:
//   Leve  parado  Três Dias de Marcha (samra-plus.js)
//         →  Carga da Caravana     três encontrões de antebraço e ombro, sem parar de andar; o último arremessa · parede
//         ↓  Poço Seco             cava com as duas mãos, puxa o rival para baixo e crava o cotovelo com o peso · quique
//         ↑  Cisterna              três jorros de areia sustentam o rival no ar; ela sobe junto e o afunda · quique
//         ←  Laço do Viajante      laça com o véu, passa agachada por trás, puxa e arremessa do outro lado
//   Chute parado  Compasso da Caravana   quatro passos no mesmo compasso (sola, joelho, sola, calcanhar) e a sola que empurra
//         →  Tropel                joelhos correndo e o voador de lado · parede
//         ↓  Cova Aberta           duas rasteiras em sentidos opostos e o pisão que abre a cova · quique
//         ↑  Redemoinho do Meio-Dia  chutes em giro subindo dentro do redemoinho e o calcanhar que desce · quique
//         ←  Volta do Dromedário   salta por cima, o joelho nas costas na passagem, e o coice do outro lado
'use strict';

Object.assign(SMR_DEF.poses, smrPoses({
  // ---------- etapas 2 ----------
  smrStep2: { hip: [32, -60], ln: 30, hd: -14, hF: [-24, 18], hB: [64, -8], fF: [80, 0], fB: [-36, -8] },
  smrRake2: { hip: [20, -40], ln: 48, hd: -18, hF: [-14, 40], hB: [54, 46], fF: [68, 0], fB: [-46, 0], aux: 0.6 },
  smrSun2: { hip: [0, -90], ln: -8, hd: -18, hF: [38, -50], hB: [28, -54], fF: [22, -42], fB: [-14, -22] },
  smrVeil2: { hip: [14, -68], ln: 18, hd: 8, hF: [24, -42], hB: [58, -28], fF: [54, 0], fB: [-36, -4] },
  smrKick2: { hip: [10, -82], ln: -16, hd: 0, hF: [-22, 18], hB: [28, 2], fF: [-20, 0], fB: [88, -58] },
  smrTrot: { hip: [28, -80], ln: 14, hd: -10, hF: [-20, 20], hB: [30, -8], fF: [52, -50], fB: [-28, 0] },
  smrSweep2: { hip: [10, -38], ln: 34, hd: -8, hF: [28, 38], hB: [-16, 40], fF: [-28, 0], fB: [94, -6] },
  smrClimb: { hip: [4, -92], ln: -16, hd: -8, hF: [20, 14], hB: [-32, 6], fF: [62, -72], fB: [-12, -22] },
  smrMule2: { hip: [6, -80], ln: 40, hd: 8, hF: [24, 28], hB: [4, 34], fF: [24, 0], fB: [-100, -74] },
  // ---------- carga da caravana ----------
  smrRamA: { hip: [30, -64], ln: 34, hd: -18, hF: [38, -26], hB: [-22, 26], fF: [74, 0], fB: [-34, -10] },
  smrRamB: { hip: [30, -64], ln: 34, hd: -18, hF: [-14, 26], hB: [40, -24], fF: [66, 0], fB: [-36, -14] },
  // ---------- poço seco ----------
  smrPullDown: { hip: [0, -46], ln: 30, hd: 6, hF: [40, 44], hB: [30, 48], fF: [44, 0], fB: [-44, 0], aux: 0.6 },
  smrElbowUp: { hip: [0, -90], ln: -14, hd: 6, hF: [24, -20], hB: [6, -60], fF: [30, -34], fB: [-18, -8] },
  smrElbowDown: { hip: [14, -38], ln: 58, hd: -20, hF: [18, 40], hB: [28, 36], fF: [56, 0], fB: [-44, 0], glow: 0.8 },
  // ---------- cisterna ----------
  smrRaiseW: { hip: [0, -56], ln: 20, hd: -14, hF: [36, 30], hB: [-30, 28], fF: [38, 0], fB: [-42, 0], aux: 0.8 },
  smrRaiseA: { hip: [2, -78], ln: -4, hd: -22, hF: [42, -42], hB: [-32, 20], fF: [40, 0], fB: [-40, 0], aux: 1, glow: 0.6 },
  smrRaiseB: { hip: [2, -78], ln: -2, hd: -22, hF: [-28, 20], hB: [42, -42], fF: [40, 0], fB: [-40, 0], aux: 1, glow: 0.6 },
  // ---------- laço do viajante ----------
  smrLasso: { hip: [4, -74], ln: 8, hd: -8, hF: [50, -34], hB: [8, -58], fF: [44, 0], fB: [-38, 0] },
  smrDuck: { hip: [6, -40], ln: 50, hd: -16, hF: [40, 20], hB: [-34, 12], fF: [50, 0], fB: [-42, -6] },
  smrHaul: { hip: [-16, -64], ln: -16, hd: 0, hF: [20, 6], hB: [6, 12], fF: [34, 0], fB: [-54, 0] },
  smrSling: { hip: [26, -64], ln: 34, hd: -12, hF: [62, -14], hB: [54, -4], fF: [70, 0], fB: [-38, -8], glow: 0.7 },
  // ---------- compasso ----------
  smrBeatKnee: { hip: [10, -86], ln: -2, hd: -8, hF: [22, 20], hB: [18, 18], fF: [36, -58], fB: [-24, 0] },
  smrBeatHeel: { hip: [8, -84], ln: -18, hd: 4, hF: [28, 6], hB: [-32, 12], fF: [74, -92], fB: [-24, 0] },
  smrPushKickW: { hip: [-14, -82], ln: 10, hd: -2, hF: [34, -12], hB: [-10, 18], fF: [12, -58], fB: [-34, 0] },
  smrPushKick: { hip: [24, -80], ln: -26, hd: 8, hF: [24, 16], hB: [-38, 12], fF: [104, -70], fB: [-22, 0], glow: 0.6 },
  // ---------- tropel ----------
  smrFlySideW: { hip: [-4, -66], ln: 24, hd: -8, hF: [28, 16], hB: [-26, 22], fF: [26, 0], fB: [-46, 0] },
  smrFlySide: { hip: [0, -94], ln: -38, hd: 14, hF: [18, 4], hB: [-34, -8], fF: [90, -76], fB: [18, -52], glow: 0.7 },
  // ---------- cova aberta ----------
  smrPitUp: { hip: [0, -98], ln: -4, hd: 10, hF: [40, -40], hB: [-40, -34], fF: [30, -64], fB: [-14, -30] },
  smrPitDown: { hip: [6, -50], ln: 30, hd: 8, hF: [46, 6], hB: [-44, -2], fF: [46, 0], fB: [-40, 0], glow: 0.9 },
  // ---------- redemoinho ----------
  smrTwistW: { hip: [0, -86], ln: 14, hd: -8, hF: [-24, 10], hB: [28, 6], fF: [16, -30], fB: [-18, -20] },
  smrTwistA: { hip: [0, -90], ln: -28, hd: -4, hF: [34, 0], hB: [-40, -8], fF: [84, -66], fB: [-8, -30], glow: 0.4 },
  smrTwistB: { hip: [0, -90], ln: -28, hd: -4, hF: [-38, -8], hB: [34, 0], fF: [-8, -30], fB: [84, -66], glow: 0.4 },
  smrHeelUp: { hip: [0, -92], ln: -20, hd: 4, hF: [28, -20], hB: [-32, -16], fF: [30, -150], fB: [-12, -22] },
  smrHeelDown: { hip: [0, -88], ln: 24, hd: 10, hF: [-20, -16], hB: [-40, 0], fF: [64, -22], fB: [-14, -40], glow: 0.9 },
  // ---------- volta do dromedário ----------
  smrLeapOver: { hip: [0, -90], ln: 38, hd: 6, hF: [36, 22], hB: [-34, -26], fF: [8, -44], fB: [-26, -34] },
  smrLeapKnee: { hip: [0, -90], ln: 20, hd: 16, hF: [24, 18], hB: [-34, -20], fF: [34, -40], fB: [2, -30] },
}));

Object.assign(MOVES.samra, {
  // ================= leve → =================
  LF2: {
    name: 'Segundo Fardo', s: 6, a: 3, r: 15,
    anim: [[0, 'smrStep'], [2, { p: 'smrStepW', gh: 0.3 }, 'o'], [6, { p: 'smrStep2', gh: 0.7 }, 'snap'], [9, { p: 'smrStep2', gh: 0.3 }], [16, { p: 'smrStepEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: SMR_ARM_B, pad: 21, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'smrBangle', sfx: 'smrBangle' }],
    ev: [[2, 'smrRushFx'], [6, 'smrPalmFx']],
  },
  LCF: {
    name: 'Carga da Caravana', s: 3, a: 29, r: 22, multi: true,
    anim: [
      [0, 'smrStep2'], [1, { p: 'smrStepW', gh: 0.2 }, 'o'], [3, { p: 'smrRamA', gh: 0.7 }, 'snap'], [7, { p: 'smrStepW', ln: 16, gh: 0.3 }, 'o'], [10, { p: 'smrRamB', gh: 0.7 }, 'snap'],
      [14, { p: 'smrStepW', ln: 16, gh: 0.3 }, 'o'], [17, { p: 'smrRamA', gh: 0.7 }, 'snap'], [23, { p: 'smrShoulderW', gh: 0.4 }, 'o'], [28, { p: 'smrShoulder', gh: 1 }, 'snap'],
      [35, 'smrShoulder'], [43, { p: 'smrShoulderEnd', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 480], [6, 260], [9, 480], [13, 260], [16, 480], [20, 0], [26, 200], [28, 640], [33, 100], [36, 0]],
    hits: [
      { f: 3, n: 3, box: SMR_BOX, dmg: 24, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'smrBangle', sfx: 'smrBangle' },
      { f: 10, n: 3, box: SMR_BOX, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'smrBangle', sfx: 'smrBangle' },
      { f: 17, n: 3, box: SMR_BOX, dmg: 24, stun: 34, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'smrShove', sfx: 'smrShoulder' },
      { f: 28, n: 4, box: SMR_BOX_FIN, dmg: 50, stun: 36, bstun: 16, kb: [940, -300], akb: [940, -320], wb: true, stop: 10, h: 'mid', fx: 'smrSandBurst', sfx: 'smrBurst', big: 2 },
    ],
    noPush: [4, 27],
    ev: [[3, 'smrMarchFx'], [10, 'smrMarchFx'], [17, 'smrMarchFx'], [23, 'smrStepFx'], [28, 'smrMantleFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, smrFoe(O), 84, 520);
      if (f === 28) smrPour(M, F, F.x + F.face * 90, 16, 1);
      if (!smrCanHold(F, O)) return;
      if (f >= 4 && f <= 27) { smrPin(M, F, O, f, 4, 27, 'hitMid'); smrCarryAhead(F, O, 88, 0.5); }
    },
    cancel: ['X'], cw: [32, 48],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Raspar o Fundo', s: 6, a: 3, r: 15,
    anim: [[0, 'smrRake'], [3, { p: 'smrRakeW', gh: 0.3 }, 'o'], [6, { p: 'smrRake2', gh: 0.7 }, 'snap'], [9, 'smrRake2'], [16, { p: 'smrRakeW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SMR_ARM_B, pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 5, h: 'low', fx: 'smrPalmHit', sfx: 'smrPalmHit' }],
    ev: [[6, 'smrRakeFx']],
  },
  LCD: {
    name: 'Poço Seco', s: 3, a: 27, r: 24, multi: true,
    anim: [
      [0, 'smrRake2'], [1, { p: 'smrRakeW', gh: 0.3 }, 'o'], [3, { p: 'smrRake', gh: 0.7 }, 'snap'], [6, { p: 'smrRakeW', gh: 0.3 }, 'o'], [9, { p: 'smrRake2', gh: 0.7 }, 'snap'],
      [13, { p: 'smrStep', gh: 0.3 }, 'o'], [17, { p: 'smrPullDown', gh: 0.7 }, 'snap'], [21, { p: 'smrElbowUp', gh: 0.4 }, 'o'], [25, { p: 'smrElbowUp', gh: 0.5 }], [28, { p: 'smrElbowDown', gh: 1 }, 'snap'],
      [35, 'smrElbowDown'], [43, { p: 'smrLand', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 320], [16, 0]],
    hits: [
      { f: 3, n: 3, box: SMR_BOX_LOW, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'smrPalmHit', sfx: 'smrPalmHit' },
      { f: 9, n: 3, box: SMR_BOX_LOW, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'smrPalmHit', sfx: 'smrPalmHit' },
      { f: 17, n: 3, box: SMR_BOX, dmg: 24, stun: 34, bstun: 11, kb: [0, 0], stop: 5, h: 'mid', fx: 'smrShove', sfx: 'smrGrab' },
      { f: 28, n: 4, box: [-20, -140, 210, 140], dmg: 54, stun: 36, bstun: 16, kb: [260, -520], akb: [260, -560], kd: true, gb: true, stop: 10, h: 'mid', fx: 'smrSandBurst', sfx: 'smrBurst', big: 2 },
    ],
    noPush: [2, 27],
    ev: [[3, 'smrRakeFx'], [9, 'smrRakeFx'], [17, 'smrScoopFx'], [21, 'smrLiftFx'], [28, 'smrPitFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, smrFoe(O), 70, 520);
      if (f >= 21 && f <= 28) smrGoTo(F, F.x + F.face * 2, f < 25 ? -34 * (f - 20) / 4 : -34 * (28 - f) / 4);
      if (f === 29) smrPour(M, F, F.x + F.face * 80, 16, 1);
      if (!smrCanHold(F, O)) return;
      if (f >= 4 && f <= 27) { smrPin(M, F, O, f, 4, 27, f < 17 ? 'hitLow' : 'hitMid'); smrCarryAhead(F, O, 72, 0.4); }
    },
    cancel: ['X'], cw: [32, 48],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Sombra que Sobe', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'smrSunTop'], [2, { p: 'smrCrouch', gh: 0.2 }, 'o'], [4, { p: 'smrRise', gh: 0.5 }, 'o'], [7, { p: 'smrSun2', gh: 0.8 }, 'snap'], [11, { p: 'smrSun2', gh: 0.3 }], [20, { p: 'smrFall', gh: 0 }, 'sine'], [30, 'smrFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, smrFoe(O), -800, 440);
      if (f >= 3 && f <= 10) chaseTo(F, smrFoe(O), 60, 520);
    },
    hits: [{ f: 7, n: 4, seg: [SMR_ARM_F, SMR_ARM_B, SMR_LEG_F], pad: 27, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 5, h: 'mid', fx: 'smrUp', sfx: 'smrUp' }],
    ev: [[3, 'smrStepFx'], [7, 'smrMastFx']],
  },
  // cisterna: de pé, ela ergue uma mão depois da outra e a areia sobe em jorro sob o rival; no fim salta e o afunda
  LCU: {
    name: 'Cisterna', s: 3, a: 36, r: 22, multi: true, landEnds: false,
    anim: [
      [0, 'smrSun2'], [1, { p: 'smrMastW', gh: 0.3 }, 'o'], [3, { p: 'smrMast', gh: 0.8 }, 'snap'], [7, { p: 'smrRaiseW', gh: 0.2 }, 'o'], [11, { p: 'smrRaiseA', gh: 0.5 }, 'snap'], [15, { p: 'smrRaiseW', gh: 0.2 }, 'o'],
      [18, { p: 'smrRaiseB', gh: 0.5 }, 'snap'], [22, { p: 'smrRaiseW', hip: [0, -48], gh: 0.2 }, 'o'], [25, { p: 'smrRise', gh: 0.6 }, 'snap'], [31, { p: 'smrAirLoadW', gh: 0.4 }, 'o'], [35, { p: 'smrAirLoad', gh: 1 }, 'snap'],
      [41, 'smrAirLoad'], [48, { p: 'smrFall', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -200, 170, 200], dmg: 22, stun: 34, bstun: 10, kb: [20, -520], akb: [20, -520], stop: 4, h: 'mid', fx: 'smrUp', sfx: 'smrUp' },
      { f: 11, n: 3, box: [-20, -380, 210, 380], dmg: 25, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'smrSandHit', sfx: 'smrSandHit' },
      { f: 18, n: 3, box: [-20, -380, 210, 380], dmg: 25, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'smrSandHit', sfx: 'smrSandHit' },
      { f: 35, n: 4, box: [-60, -240, 260, 400], dmg: 50, stun: 36, bstun: 16, kb: [60, 900], akb: [60, 1000], gb: true, stop: 10, h: 'high', fx: 'smrSandBurst', sfx: 'smrBurst', big: 2 },
    ],
    noPush: [4, 34],
    ev: [[3, 'smrMastFx'], [11, 'smrGeyserFx'], [18, 'smrGeyserFx'], [25, 'smrStepFx'], [31, 'smrLiftFx'], [35, 'smrLoadFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, smrFoe(O), 70, 520);
      else if (f < 24) F.vx = 0;
      if (f === 11 || f === 18) smrPour(M, F, F.x + F.face * 70, 8, 1);
      if (f === 24) F.smrCy0 = F.x;
      if (f >= 24 && f <= 35) { const u = Math.min(1, (f - 23) / 8); smrGoTo(F, F.smrCy0, -150 * u * (2 - u)); }
      if (f === 36) { F.vx = 0; F.vy = 420; }
      if (!smrCanHold(F, O) || f > 34) return;
      if (f >= 4) smrHoldAt(O, F.x + F.face * 72, f < 11 ? -110 : f < 18 ? -165 : -205, 0.4, 'smrGeyser');
    },
    cancel: ['X'], cw: [39, 56],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Volta do Véu', s: 6, a: 4, r: 16,
    anim: [[0, 'smrVeilRet'], [3, { p: 'smrVeilW', gh: 0.3 }, 'o'], [6, { p: 'smrVeil2', gh: 0.7 }, 'snap'], [10, 'smrVeil2'], [17, { p: 'smrBackEnd', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [6, 80], [8, 0]],
    hits: [{ f: 6, n: 4, seg: [SMR_ARM_B, SMR_ARM_F], pad: 26, dmg: 30, stun: 22, bstun: 12, kb: [-150, 0], stop: 5, h: 'mid', fx: 'smrLash', sfx: 'smrLash' }],
    ev: [[4, 'smrLashFx']],
  },
  // laço do viajante: o véu dá a volta no rival; ela passa agachada por baixo do braço dele, sai do outro lado e puxa
  LCB: {
    name: 'Laço do Viajante', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'smrVeil2'], [1, { p: 'smrVeilW', gh: 0.3 }, 'o'], [3, { p: 'smrVeil', gh: 0.6 }, 'snap'], [8, { p: 'smrLasso', gh: 0.5 }, 'o'], [12, { p: 'smrDuck', gh: 0.7 }, 'o'], [17, { p: 'smrDuck', gh: 0.7 }],
      [20, { p: 'smrBack', gh: 0.6 }, 'snap'], [25, { p: 'smrHaul', gh: 0.4 }, 'o'], [27, { p: 'smrHaul', hip: [-20, -60] }], [30, { p: 'smrSling', gh: 1 }, 'snap'],
      [37, 'smrSling'], [45, { p: 'smrStepEnd', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 280], [5, 0], [28, 0], [30, 420], [34, 0]],
    hits: [
      { f: 3, n: 3, box: SMR_BOX, dmg: 24, stun: 32, bstun: 10, kb: [-60, 0], stop: 4, h: 'mid', fx: 'smrLash', sfx: 'smrLash' },
      { f: 20, n: 3, box: [-60, -180, 210, 180], dmg: 24, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'smrBangle', sfx: 'smrBangle' },
      { f: 25, n: 3, box: [-60, -180, 230, 180], dmg: 24, stun: 32, bstun: 11, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'smrShove', sfx: 'smrGrab' },
      { f: 30, n: 4, box: SMR_BOX_FIN, dmg: 50, stun: 36, bstun: 16, kb: [880, -340], akb: [880, -360], stop: 10, h: 'mid', fx: 'smrSandBurst', sfx: 'smrBurst', big: 2 },
    ],
    noPush: [4, 29],
    ev: [[3, 'smrLashFx'], [8, 'smrLassoFx'], [20, 'smrPalmFx'], [30, 'smrTwinFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, smrFoe(O), 84, 520);
      if (f === 30) smrPour(M, F, F.x + F.face * 90, 16, 1);
      if (!smrCanHold(F, O)) return;
      if (f >= 4 && f <= 29) smrPin(M, F, O, f, 4, 29, 'smrLassoed');
      smrVault(M, F, O, f, 10, 18, 84, 0);
      if (f >= 24 && f <= 29) smrCarryAhead(F, O, 78, 0.3);
    },
    cancel: ['X'], cw: [34, 50],
  },

  // ================= chute parado =================
  K2: {
    name: 'Contra-Passo', s: 6, a: 4, r: 15,
    anim: [[0, 'smrKick'], [3, { p: 'smrKickW', gh: 0.2 }, 'o'], [6, { p: 'smrKick2', gh: 0.6 }, 'snap'], [10, 'smrKick2'], [16, { p: 'smrKickEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 4, seg: SMR_LEG_B, pad: 22, dmg: 40, stun: 22, bstun: 12, kb: [360, 0], stop: 6, h: 'mid', fx: 'smrSole', sfx: 'smrSole' }],
    ev: [[6, 'smrKickFx']],
  },
  KC: {
    name: 'Compasso da Caravana', s: 3, a: 33, r: 22, multi: true,
    anim: [
      [0, 'smrKick2'], [1, { p: 'smrKickW', gh: 0.2 }, 'o'], [3, { p: 'smrKick', gh: 0.6 }, 'snap'], [6, { p: 'smrKickW', gh: 0.2 }, 'o'], [10, { p: 'smrBeatKnee', gh: 0.6 }, 'snap'],
      [13, { p: 'smrKickEnd', gh: 0.2 }, 'o'], [17, { p: 'smrKick2', gh: 0.6 }, 'snap'], [20, { p: 'smrKickW', gh: 0.2 }, 'o'], [24, { p: 'smrBeatHeel', gh: 0.7 }, 'snap'],
      [28, { p: 'smrPushKickW', gh: 0.4 }, 'o'], [32, { p: 'smrPushKick', gh: 1 }, 'snap'], [39, 'smrPushKick'], [47, { p: 'smrStrideEnd', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 240], [28, 0], [31, 260], [35, 0]],
    hits: [
      { f: 3, n: 3, box: SMR_BOX, dmg: 21, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'smrSole', sfx: 'smrMarch' },
      { f: 10, n: 3, box: SMR_BOX, dmg: 21, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'smrSole', sfx: 'smrMarch' },
      { f: 17, n: 3, box: SMR_BOX, dmg: 21, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'smrSole', sfx: 'smrMarch' },
      { f: 24, n: 3, box: SMR_BOX, dmg: 21, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'high', fx: 'smrSole', sfx: 'smrMarch' },
      { f: 32, n: 4, box: SMR_BOX_FIN, dmg: 54, stun: 36, bstun: 16, kb: [840, -300], akb: [840, -320], stop: 10, h: 'mid', fx: 'smrHeavy', sfx: 'smrHeavy', big: 2 },
    ],
    noPush: [4, 31],
    ev: [[3, 'smrMarchFx'], [10, 'smrMarchFx'], [17, 'smrMarchFx'], [24, 'smrMarchFx'], [32, 'smrKickBigFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, smrFoe(O), 84, 520);
      if (f === 32) smrPour(M, F, F.x + F.face * 95, 16, 1);
      if (!smrCanHold(F, O)) return;
      if (f >= 4 && f <= 31) { smrPin(M, F, O, f, 4, 31, 'hitMid'); smrCarryAhead(F, O, 90, 0.4); }
    },
    cancel: ['X'], cw: [36, 52],
  },

  // ================= chute → =================
  KF2: {
    name: 'Trote', s: 7, a: 4, r: 16,
    anim: [[0, 'smrStride'], [3, { p: 'smrStrideW', gh: 0.2 }, 'o'], [7, { p: 'smrTrot', gh: 0.6 }, 'snap'], [11, 'smrTrot'], [18, { p: 'smrStrideEnd', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 620], [8, 220], [11, 0]],
    hits: [{ f: 7, n: 4, seg: [SMR_KNEES, SMR_SHIN], pad: 27, dmg: 40, stun: 22, bstun: 12, kb: [380, 0], stop: 6, h: 'mid', fx: 'smrSole', sfx: 'smrKnee' }],
    ev: [[2, 'smrRushFx'], [7, 'smrKickFx']],
  },
  KCF: {
    name: 'Tropel', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'smrTrot'], [1, { p: 'smrStrideW', gh: 0.2 }, 'o'], [3, { p: 'smrBeatKnee', gh: 0.7 }, 'snap'], [6, { p: 'smrStrideW', gh: 0.2 }, 'o'], [9, { p: 'smrTrot', gh: 0.7 }, 'snap'],
      [12, { p: 'smrStrideW', gh: 0.2 }, 'o'], [15, { p: 'smrBeatKnee', hip: [20, -84], gh: 0.7 }, 'snap'], [20, { p: 'smrFlySideW', gh: 0.4 }, 'o'], [25, { p: 'smrFlySide', gh: 1 }, 'snap'],
      [32, 'smrFlySide'], [40, { p: 'smrLand', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 560], [18, 520], [20, 0], [23, 700], [27, 200], [31, 0]],
    hits: [
      { f: 3, n: 3, box: SMR_BOX, dmg: 24, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'smrSole', sfx: 'smrKnee' },
      { f: 9, n: 3, box: SMR_BOX, dmg: 24, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'smrSole', sfx: 'smrKnee' },
      { f: 15, n: 3, box: SMR_BOX, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'smrSole', sfx: 'smrKnee' },
      { f: 25, n: 4, box: [-10, -220, 220, 220], dmg: 66, stun: 36, bstun: 16, kb: [960, -320], akb: [960, -340], wb: true, stop: 10, h: 'mid', fx: 'smrHeavy', sfx: 'smrHeavy', big: 2 },
    ],
    noPush: [4, 25],
    ev: [[3, 'smrMarchFx'], [9, 'smrMarchFx'], [15, 'smrMarchFx'], [20, 'smrRushFx'], [25, 'smrKickBigFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, smrFoe(O), 86, 560);
      if (f >= 22 && f <= 28) smrGoTo(F, F.x + F.face * 10, f < 25 ? -36 * (f - 21) / 4 : -36 * (29 - f) / 4);
      if (f === 25) smrPour(M, F, F.x + F.face * 95, 16, 1);
      if (!smrCanHold(F, O)) return;
      if (f >= 4 && f <= 24) { smrPin(M, F, O, f, 4, 24, 'hitMid'); smrCarryAhead(F, O, 90, 0.5); }
    },
    cancel: ['X'], cw: [31, 47],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Segunda Onda', s: 6, a: 4, r: 16,
    anim: [[0, 'smrSweep'], [3, { p: 'smrSweepW', gh: 0.2 }, 'o'], [6, { p: 'smrSweep2', gh: 0.6 }, 'snap'], [10, 'smrSweep2'], [17, { p: 'smrSweepW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 420], [7, 0]],
    hits: [{ f: 6, n: 4, seg: [['kB', 'fB']], pad: 30, dmg: 38, stun: 22, bstun: 12, kb: [260, 0], akb: [240, -300], stop: 6, h: 'low', fx: 'smrSole', sfx: 'smrSweep' }],
    ev: [[6, 'smrSweepFx']],
  },
  KCD: {
    name: 'Cova Aberta', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'smrSweep2'], [1, { p: 'smrSweepW', gh: 0.2 }, 'o'], [3, { p: 'smrSweep', gh: 0.7 }, 'snap'], [7, { p: 'smrSweepW', turn: 0.5, gh: 0.2 }, 'o'], [11, { p: 'smrSweep2', turn: 2, gh: 0.7 }, 'snap'], [12, { p: 'smrSweep2', turn: 0 }, 'h'],
      [16, { p: 'smrCrouch', gh: 0.2 }, 'o'], [21, { p: 'smrPitUp', gh: 0.6 }, 'o'], [24, { p: 'smrPitUp', hd: 14 }], [26, { p: 'smrPitDown', gh: 1, sq: 0.94 }, 'snap'], [32, { p: 'smrPitDown', sq: 1 }], [40, { p: 'smrLand', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 300], [12, 220], [16, 0]],
    hits: [
      { f: 3, n: 3, box: SMR_BOX_LOW, dmg: 27, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'smrSole', sfx: 'smrSweep' },
      { f: 11, n: 3, box: SMR_BOX_LOW, dmg: 27, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'smrSole', sfx: 'smrSweep' },
      { f: 26, n: 4, box: [0, -210, 190, 210], dmg: 84, stun: 36, bstun: 16, kb: [240, -480], akb: [240, -520], kd: true, gb: true, stop: 10, h: 'high', fx: 'smrSandBurst', sfx: 'smrStamp', big: 2 },
    ],
    noPush: [2, 25],
    ev: [[3, 'smrSweepFx'], [11, 'smrSweepFx'], [21, 'smrLiftFx'], [26, 'smrPitFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, smrFoe(O), 76, 520);
      if (f >= 18 && f <= 26) smrGoTo(F, F.x + F.face * 2, f < 23 ? -70 * (f - 17) / 5 : -70 * (26 - f) / 4);
      if (f === 27) smrPour(M, F, F.x + F.face * 85, 16, 1);
      if (!smrCanHold(F, O)) return;
      if (f >= 4 && f <= 25) { smrPin(M, F, O, f, 4, 25, f < 16 ? 'hitLow' : 'smrSunk'); smrCarryAhead(F, O, 78, 0.4); }
    },
    cancel: ['X'], cw: [30, 47],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Subir a Encosta', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'smrKneeTop'], [2, { p: 'smrTwistW', gh: 0.2 }, 'o'], [7, { p: 'smrClimb', gh: 0.7 }, 'snap'], [11, { p: 'smrClimb', gh: 0.3 }], [20, { p: 'smrFall', gh: 0 }, 'sine'], [30, 'smrFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, smrFoe(O), -800, 440);
      if (f >= 3 && f <= 10) chaseTo(F, smrFoe(O), 62, 520);
    },
    hits: [{ f: 7, n: 4, seg: [SMR_LEG_F, SMR_KNEES], pad: 28, dmg: 40, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 5, h: 'mid', fx: 'smrUp', sfx: 'smrSole' }],
    ev: [[3, 'smrStepFx'], [7, 'smrKickFx']],
  },
  // redemoinho do meio-dia: gira e chuta subindo com o rival dentro da coluna; lá em cima o calcanhar desce
  KCU: {
    name: 'Redemoinho do Meio-Dia', s: 3, a: 31, r: 24, multi: true, landEnds: true, landLag: 12,
    anim: [
      [0, 'smrClimb'], [1, { p: 'smrTwistW', gh: 0.3 }, 'o'], [3, { p: 'smrTwistA', turn: 0, gh: 0.7 }, 'snap'], [7, { p: 'smrTwistW', turn: 1, gh: 0.4 }, 'o'], [10, { p: 'smrTwistB', turn: 2, gh: 0.7 }, 'snap'],
      [14, { p: 'smrTwistW', turn: 3, gh: 0.4 }, 'o'], [17, { p: 'smrTwistA', turn: 4, gh: 0.7 }, 'snap'], [18, { p: 'smrTwistA', turn: 0 }, 'h'], [25, { p: 'smrHeelUp', gh: 0.5 }, 'o'], [28, { p: 'smrHeelUp', hd: 8 }], [30, { p: 'smrHeelDown', gh: 1 }, 'snap'],
      [37, 'smrHeelDown'], [46, { p: 'smrFall', gh: 0 }, 'o'], [58, 'smrFall'],
    ],
    hits: [
      { f: 3, n: 3, box: [-30, -240, 200, 290], dmg: 26, stun: 34, bstun: 10, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'smrSole', sfx: 'smrSole' },
      { f: 10, n: 3, box: [-40, -260, 230, 330], dmg: 26, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'smrSole', sfx: 'smrSole' },
      { f: 17, n: 3, box: [-40, -260, 230, 330], dmg: 26, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'smrSole', sfx: 'smrSole' },
      { f: 30, n: 4, box: [-60, -260, 250, 380], dmg: 60, stun: 36, bstun: 16, kb: [60, 900], akb: [60, 1000], gb: true, stop: 10, h: 'high', fx: 'smrHeavy', sfx: 'smrHeavy', big: 2 },
    ],
    noPush: [2, 30],
    ev: [[3, 'smrWhirlFx'], [17, 'smrKickFx'], [30, 'smrKickBigFx']],
    script(M, F, O, f) {
      const Q = smrFoe(O);
      if (f === 1) F.smrCy0 = F.y;
      if (f <= 30) {
        const u = Math.min(1, f / 20), ty = lerp(F.smrCy0, -215, u * (2 - u)), tx = f <= 3 ? Q.x - F.face * 78 : F.x;
        smrGoTo(F, lerp(F.x, tx, 0.5), Math.min(-2, ty));
      }
      if (f === 31) { F.vx = 0; F.vy = Math.max(F.vy, 900); }
      if (f === 30) smrPour(M, F, F.x + F.face * 85, 16, 1);
      if (!smrCanHold(F, O) || f > 29) return;
      if (f >= 4) smrHoldAt(O, F.x + F.face * 78, Math.min(-20, F.y - 10), 0.5, 'smrGeyser');
    },
    cancel: ['X'], cw: [34, 50],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Meia-Volta', s: 7, a: 4, r: 17,
    anim: [[0, { p: 'smrMuleW', turn: 0.8 }], [3, { p: 'smrMuleW', turn: 1, gh: 0.3 }, 'o'], [7, { p: 'smrMule2', turn: 1, gh: 0.7 }, 'snap'], [11, { p: 'smrMule2', turn: 1.1 }], [18, { p: 'ready', turn: 1.8, gh: 0 }, 'o'], [27, { p: 'ready', turn: 2 }, 'sine'], [28, { p: 'ready', turn: 0 }, 'h']],
    vel: [[0, 0], [2, 380], [8, 60], [11, 0]],
    hits: [{ f: 7, n: 4, seg: SMR_LEG_B, pad: 24, dmg: 40, stun: 23, bstun: 12, kb: [260, 0], stop: 6, h: 'mid', fx: 'smrSole', sfx: 'smrSole' }],
    ev: [[7, 'smrKickFx']],
  },
  KCB: {
    name: 'Volta do Dromedário', s: 3, a: 32, r: 22, multi: true,
    anim: [
      [0, { p: 'smrMule2', turn: 1 }], [1, { p: 'smrKickW', turn: 1.4, gh: 0.3 }, 'o'], [3, { p: 'smrKick', turn: 2, gh: 0.7 }, 'snap'], [4, { p: 'smrKick', turn: 0 }, 'h'], [8, { p: 'smrCrouch', gh: 0.3 }, 'o'], [12, { p: 'smrLeapOver', gh: 0.7 }, 'o'],
      [16, { p: 'smrLeapKnee', gh: 1 }, 'snap'], [20, { p: 'smrLeapOver', gh: 0.6 }, 'o'], [24, { p: 'smrCrouch', gh: 0.3 }, 'o'], [27, { p: 'smrMuleW', turn: 0.6, gh: 0.4 }, 'o'], [31, { p: 'smrMule2', turn: 1, gh: 1 }, 'snap'],
      [38, { p: 'smrMule2', turn: 1.1 }], [46, { p: 'ready', turn: 1.8, gh: 0 }, 'o'], [55, { p: 'ready', turn: 2 }, 'sine'], [56, { p: 'ready', turn: 0 }, 'h'],
    ],
    vel: [[0, 0], [2, 280], [5, 0], [26, 0], [30, -60], [34, 0]],
    hits: [
      { f: 3, n: 3, box: SMR_BOX, dmg: 28, stun: 32, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'smrSole', sfx: 'smrSole' },
      { f: 16, n: 3, box: [-130, -110, 260, 330], dmg: 34, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'high', fx: 'smrSole', sfx: 'smrKnee' },
      { f: 31, n: 4, box: SMR_BOX_FIN, dmg: 76, stun: 36, bstun: 16, kb: [900, -320], akb: [900, -340], stop: 10, h: 'mid', fx: 'smrHeavy', sfx: 'smrHeavy', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[3, 'smrKickFx'], [10, 'smrStepFx'], [24, 'smrStepFx'], [31, 'smrKickBigFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, smrFoe(O), 84, 520);
      if (f === 31) smrPour(M, F, F.x + F.face * 95, 16, 1);
      if (!smrCanHold(F, O)) return;
      if (f >= 4 && f <= 30) smrPin(M, F, O, f, 4, 30, 'hitMid');
      smrVault(M, F, O, f, 10, 23, 92, 200);
    },
    cancel: ['X'], cw: [35, 51],
  },
});
