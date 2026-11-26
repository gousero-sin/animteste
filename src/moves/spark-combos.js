// Faísca — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido é uma manobra, curto, com
// muitos acertos pequenos e deslocamento largo, sem nunca parar de rolar.
// Leve: → Trem de Passagem (o ombro empurra rolando, cada vez mais rápido, até a parede); ↓ Grind no Braço (sobe no antebraço do
// oponente e risca o patim nele); ↑ Ollie por Cima (salta do queixo dele, passa por cima e crava de patins); ← Slide por Baixo
// (entra deitada entre as pernas e sai do outro lado).
// Chute: parado Rodopio de Patins (roda no chão, apoiada nas mãos, as rodas fazem um círculo); → Chute de Remada (cada remada é
// um chute); ↓ Frenada Cravada (o toe-stop finca no pé dele e o calcanhar desce); ↑ Rampa no Peito (sobe patinando pelo tronco dele
// e dá o mortal na cabeça); ← Travessia 720 (duas voltas no ar por cima dele e chuta do outro lado).
'use strict';

// entre f0 e f1 ela anda até (x, y) como se estivesse sobre um trilho: sem gravidade e sem peso
function fscRide(F, f, f0, f1, x, y, k = 0.5) {
  if (f < f0 || f > f1) return;
  const lim = fscLim();
  F.grav = 0;
  F.vx = (clamp(x, -lim, lim) - F.x) * k / DT;
  F.vy = (y - F.y) * k / DT;
  if (f === f1) F.grav = 1;
}
// segura o oponente onde está, em pé ou no ar, até o golpe seguinte
function fscHold(F, O, f, f0, f1) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !FSC_HELD.has(O.st) || O.hp <= 0) return false;
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (O.st === 'juggle') { O.vy = 0; O.grav = 0.01; }
  if (f === f1) { O.noPush = 0; O.grav = 1; }
  return true;
}

Object.assign(CHAR_DEFS.spark.poses, fscPoses({
  // ---------- etapas 2 ----------
  fscPass2W: { hip: [-8, -60], ln: 12, hd: -6, hF: [10, 12], hB: [-14, -10], fF: [34, 0], fB: [-46, 0] },
  fscPass2: { hip: [24, -56], ln: 36, hd: -22, hF: [-10, 18], hB: [64, -18], fF: [62, 0], fB: [-44, -4] },
  fscLow2: { hip: [14, -38], ln: 40, hd: -18, hF: [-14, 28], hB: [60, 20], fF: [58, 0], fB: [-52, 0] },
  fscUp2: { hip: [0, -84], ln: -8, hd: -14, hF: [36, -44], hB: [-28, 12], fF: [28, -36], fB: [-16, -16] },
  fscBack2W: { hip: [-6, -66], ln: 4, hd: 2, hF: [28, -14], hB: [-14, 20], fF: [32, 0], fB: [-44, 0] },
  fscBack2: { hip: [-2, -64], ln: 16, hd: -6, hF: [64, -12], hB: [-22, 20], fF: [38, 0], fB: [-46, 0] },
  fscYank: { hip: [-18, -66], ln: -12, hd: 6, hF: [24, 4], hB: [-26, 18], fF: [28, 0], fB: [-52, 0] },
  fscPaw2: { hip: [10, -68], ln: -22, hd: 6, hF: [8, 14], hB: [-28, 16], fF: [-6, 0], fB: [94, -56] },
  fscFly2W: { hip: [10, -58], ln: 26, hd: -8, hF: [20, 8], hB: [-30, 16], fF: [36, 0], fB: [-44, -10] },
  fscFly2: { hip: [26, -90], ln: -34, hd: 14, hF: [-14, 8], hB: [-30, -6], fF: [110, -88], fB: [86, -70] },
  fscHookW: { hip: [-2, -44], ln: 26, hd: 0, hF: [24, 24], hB: [2, 30], fF: [32, 0], fB: [-36, 0] },
  fscHook: { hip: [8, -50], ln: 20, hd: -10, hF: [30, 26], hB: [-6, 26], fF: [86, -36], fB: [-42, 0] },
  fscAirUp: { hip: [0, -84], ln: -28, hd: -14, hF: [14, -26], hB: [-18, -18], fF: [56, -148], fB: [-8, -40] },
  fscHookKick: { hip: [8, -80], ln: 28, hd: 10, hF: [14, 18], hB: [-8, 22], fF: [22, 0], fB: [-102, -88] },

  // ---------- leve →: Trem de Passagem ----------
  fscTrainA: { hip: [26, -62], ln: 40, hd: -24, hF: [28, 14], hB: [-44, 8], fF: [60, 0], fB: [-60, -10] },
  fscTrainB: { hip: [30, -60], ln: 44, hd: -28, hF: [36, 8], hB: [-46, 2], fF: [-58, -12], fB: [62, 0] },
  fscTrainC: { hip: [34, -56], ln: 48, hd: -30, hF: [40, 6], hB: [-48, -4], fF: [70, 0], fB: [-68, -14] },
  fscShoveW: { hip: [-4, -58], ln: 8, hd: -4, hF: [10, 6], hB: [6, 12], fF: [30, 0], fB: [-52, 0] },
  fscShove: { hip: [36, -56], ln: 38, hd: -18, hF: [66, -10], hB: [60, 2], fF: [80, 0], fB: [-56, 0] },

  // ---------- leve ↓: Grind no Braço ----------
  fscArmGrab: { hip: [12, -58], ln: 28, hd: -14, hF: [58, 8], hB: [-28, 16], fF: [50, 0], fB: [-42, 0] },
  fscArmHop: { hip: [0, -64], ln: 12, hd: -14, hF: [34, 8], hB: [-44, -24], fF: [26, -6], fB: [-14, -2] },
  fscArmGrind: { hip: [-8, -46], ln: 18, hd: -22, hF: [46, -8], hB: [-54, -30], fF: [36, 0], fB: [-44, 2] },
  fscArmGrind2: { hip: [-4, -50], ln: 12, hd: -18, hF: [50, -18], hB: [-50, -36], fF: [40, 0], fB: [-38, -2] },
  fscArmPop: { hip: [0, -78], ln: -18, hd: -6, hF: [36, -30], hB: [-40, -34], fF: [24, -32], fB: [-24, -24] },
  fscArmDrop: { hip: [6, -70], ln: 26, hd: 16, hF: [36, 18], hB: [-44, -14], fF: [58, 18], fB: [10, 10] },

  // ---------- leve ↑: Ollie por Cima ----------
  fscOverA: { hip: [6, -60], ln: 14, hd: -14, hF: [56, -24], hB: [-30, 10], fF: [44, 0], fB: [-40, 0] },
  fscOverB: { hip: [0, -86], ln: -18, hd: -10, hF: [38, -36], hB: [-38, -18], fF: [52, -56], fB: [12, -36] },
  fscOverC: { hip: [0, -84], ln: 34, hd: 14, hF: [58, 24], hB: [-30, -10], fF: [24, -46], fB: [-12, -34] },
  fscOverD: { hip: [0, -84], ln: 26, hd: 14, hF: [-20, 30], hB: [56, 26], fF: [26, -46], fB: [-12, -34] },
  fscOverGrab: { hip: [0, -84], ln: 18, hd: 10, hF: [44, 40], hB: [-30, -20], fF: [40, -48], fB: [-10, -30] },
  fscOverStomp: { hip: [0, -86], ln: 16, hd: 18, hF: [32, 2], hB: [-40, -2], fF: [28, 12], fB: [-14, 12] },

  // ---------- leve ←: Slide por Baixo ----------
  fscUnderIn: { hip: [10, -42], ln: 18, hd: -16, hF: [58, 16], hB: [-24, 34], fF: [56, 0], fB: [-34, 0] },
  fscUnder: { hip: [6, -22], ln: -68, hd: 28, hF: [48, -10], hB: [-16, 32], fF: [84, -8], fB: [44, -2] },
  fscUnderHit: { hip: [8, -22], ln: -70, hd: 30, hF: [50, -34], hB: [-16, 32], fF: [86, -10], fB: [46, -2] },
  fscUnderUp: { hip: [-10, -52], ln: -6, hd: 4, hF: [8, -20], hB: [-30, 22], fF: [30, 0], fB: [-44, 0] },
  fscUnderElbow: { hip: [12, -60], ln: 30, hd: -10, hF: [50, -18], hB: [-24, 18], fF: [50, 0], fB: [-38, 0] },
  fscUnderPalm: { hip: [30, -56], ln: 34, hd: -14, hF: [66, -16], hB: [-34, 14], fF: [74, 0], fB: [-54, 0] },

  // ---------- chute parado: Rodopio de Patins ----------
  fscBreakIn: { hip: [0, -40], ln: 46, hd: -8, hF: [34, 56], hB: [-6, 50], fF: [50, -10], fB: [-40, 0] },
  fscBreakA: { hip: [4, -40], ln: 62, hd: 14, hF: [20, 58], hB: [-14, 54], fF: [92, -22], fB: [-74, -18] },
  fscBreakB: { hip: [4, -44], ln: 58, hd: 14, hF: [22, 58], hB: [-12, 54], fF: [86, -44], fB: [-80, -8] },
  fscBreakUp: { hip: [6, -70], ln: -14, hd: 2, hF: [18, 20], hB: [-30, 16], fF: [36, -34], fB: [-26, 0] },
  fscBreakRound: { hip: [8, -78], ln: -30, hd: 12, hF: [-8, 12], hB: [-34, 6], fF: [102, -84], fB: [-16, 0] },

  // ---------- chute →: Chute de Remada ----------
  fscRowA: { hip: [14, -68], ln: -10, hd: -2, hF: [-8, 22], hB: [-30, 14], fF: [94, -36], fB: [-26, 0] },
  fscRowAW: { hip: [8, -60], ln: 20, hd: -14, hF: [20, 20], hB: [-30, 10], fF: [30, -24], fB: [-40, 0] },
  fscRowB: { hip: [14, -68], ln: -12, hd: -2, hF: [-30, 14], hB: [-4, 22], fF: [-22, 0], fB: [96, -40] },
  fscRowBW: { hip: [8, -60], ln: 20, hd: -14, hF: [-30, 10], hB: [20, 20], fF: [-40, 0], fB: [30, -24] },
  fscRowEndW: { hip: [6, -48], ln: 26, hd: -10, hF: [-16, 26], hB: [-34, 18], fF: [30, 0], fB: [-46, -2] },
  fscRowEnd: { hip: [26, -96], ln: -42, hd: 16, hF: [-22, 2], hB: [-32, -12], fF: [116, -96], fB: [90, -78], glow: 1 },
  fscRowLand: { hip: [16, -44], ln: 24, hd: 2, hF: [30, 34], hB: [-20, 30], fF: [50, 0], fB: [-44, 0] },

  // ---------- chute ↓: Frenada Cravada ----------
  fscToeIn: { hip: [10, -66], ln: 10, hd: -6, hF: [20, 14], hB: [-34, 4], fF: [62, -28], fB: [-34, 0] },
  fscToeDown: { hip: [22, -60], ln: 18, hd: -2, hF: [16, 22], hB: [-30, 2], fF: [64, 0], fB: [-30, -2] },
  fscToeRakeA: { hip: [6, -48], ln: 4, hd: 4, hF: [14, 30], hB: [-36, 12], fF: [66, -2], fB: [86, -8] },
  fscToeRakeB: { hip: [6, -50], ln: 6, hd: 4, hF: [14, 30], hB: [-36, 12], fF: [94, -10], fB: [-42, 0] },
  fscAxeUp: { hip: [-4, -82], ln: -26, hd: -6, hF: [28, -8], hB: [-32, -8], fF: [70, -142], fB: [-14, 0], glow: 0.6 },
  fscAxeDown: { hip: [12, -56], ln: 30, hd: 14, hF: [18, 16], hB: [-14, 20], fF: [92, -8], fB: [-30, 0], glow: 1 },

  // ---------- chute ↑: Rampa no Peito ----------
  fscRampA: { hip: [-6, -70], ln: -30, hd: -2, hF: [32, 14], hB: [-34, 14], fF: [44, -8], fB: [8, -2] },
  fscRampB: { hip: [-10, -66], ln: -44, hd: 6, hF: [34, 6], hB: [-36, 10], fF: [46, -24], fB: [2, 0] },
  fscRampC: { hip: [-10, -64], ln: -52, hd: 10, hF: [34, -4], hB: [-38, 2], fF: [34, -2], fB: [50, -24] },
  fscRampFlip: { hip: [0, -84], ln: 30, hd: 14, hF: [20, 24], hB: [6, 28], fF: [26, -48], fB: [2, -40], rot: -180 },
  fscRampKick: { hip: [0, -84], ln: -34, hd: 12, hF: [8, 10], hB: [-30, 2], fF: [50, -152], fB: [-10, -24] },

  // ---------- chute ←: Travessia 720 ----------
  fscLeapW: { hip: [-4, -42], ln: 28, hd: -14, hF: [14, 34], hB: [-26, 30], fF: [34, 0], fB: [-36, 0] },
  fscLeapA: { hip: [0, -82], ln: 8, hd: -4, hF: [30, 10], hB: [-30, 8], fF: [58, -44], fB: [-34, -32] },
  fscLeapB: { hip: [0, -84], ln: 2, hd: -6, hF: [24, -8], hB: [-26, -10], fF: [76, -18], fB: [-40, -44] },
  fscLeapLand: { hip: [-6, -44], ln: 26, hd: -8, hF: [28, 28], hB: [-30, 22], fF: [36, 0], fB: [-42, 0] },
  fscLeapKick: { hip: [14, -80], ln: -30, hd: 10, hF: [2, 14], hB: [-32, 6], fF: [104, -70], fB: [-14, 0], glow: 1 },
}));

Object.assign(MOVES.spark, {
  // ---------- leve → ----------
  LF2: {
    name: 'Segunda Palma', s: 5, a: 3, r: 14,
    anim: [[0, 'fscPass'], [2, { p: 'fscPass2W', gh: 0.3 }, 'o'], [5, { p: 'fscPass2', gh: 0.8 }, 'snap'], [8, { p: 'fscPass2', gh: 0.3 }], [15, { p: 'fscPass2', hB: [48, 6], gh: 0 }, 'o'], [22, 'ready', 'sine']],
    script(M, F, O, f) { if (f <= 7) fscChase(F, O, 58, 1200); },
    hits: [{ f: 5, n: 3, seg: FSC_ARM2, pad: 19, dmg: 26, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'fscHit', sfx: 'fscHit' }],
    ev: [[2, 'fscPush']],
  },
  // o ombro entra no peito e ela não para de remar: cada remada mais rápida, até a parede
  LCF: {
    name: 'Trem de Passagem', s: 2, a: 28, r: 20, multi: true,
    anim: [
      [0, 'fscPass2'], [2, { p: 'fscTrainA', gh: 0.6 }, 'snap'], [6, { p: 'fscTrainB', gh: 0.7 }, 'sine'], [10, { p: 'fscTrainA', gh: 0.8 }, 'sine'], [14, { p: 'fscTrainB', gh: 0.9 }, 'sine'], [18, { p: 'fscTrainC', gh: 1 }, 'sine'], [22, { p: 'fscTrainC', fF: [-60, -14], fB: [70, 0], gh: 1 }, 'sine'],
      [25, { p: 'fscShoveW', gh: 0.2 }, 'o'], [28, { p: 'fscShove', gh: 1 }, 'snap'], [32, 'fscShove'], [40, { p: 'fscShove', hip: [22, -58], hF: [50, 4], hB: [44, 12], gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    script(M, F, O, f) { if (f <= 25) fscChase(F, O, 60, 360 + f * 40); else if (f <= 29) F.vx = F.face * 480; else F.vx = F.face * Math.max(0, 480 - (f - 29) * 40); },
    hits: [
      { f: 2, n: 3, seg: [FSC_BODY, FSC_ELBOW], pad: 24, dmg: 14, stun: 22, bstun: 9, kb: [60, 0], stop: 2, h: 'mid', fx: 'fscHit', sfx: 'fscHit' },
      { f: 6, n: 3, seg: [FSC_BODY, FSC_ELBOW], pad: 24, dmg: 14, stun: 22, bstun: 9, kb: [90, 0], stop: 2, h: 'mid', fx: 'fscHit', sfx: 'fscHit' },
      { f: 11, n: 3, seg: [FSC_BODY, FSC_ELBOW], pad: 24, dmg: 16, stun: 22, bstun: 9, kb: [120, 0], stop: 2, h: 'mid', fx: 'fscHit', sfx: 'fscHit' },
      { f: 16, n: 3, seg: [FSC_BODY, FSC_ELBOW], pad: 24, dmg: 16, stun: 24, bstun: 9, kb: [140, 0], stop: 2, h: 'mid', fx: 'fscHit', sfx: 'fscHit' },
      { f: 21, n: 3, seg: [FSC_BODY, FSC_ELBOW], pad: 24, dmg: 18, stun: 26, bstun: 10, kb: [120, 0], stop: 3, h: 'mid', fx: 'fscHit', sfx: 'fscHit' },
      { f: 28, n: 4, seg: FSC_ARM, pad: 26, dmg: 46, stun: 34, bstun: 16, kb: [1120, -240], akb: [1120, -260], wb: true, stop: 10, h: 'mid', fx: 'fscHuge', sfx: 'fscHitBig', big: 2 },
    ],
    ev: [[2, 'fscGrindFx'], [6, 'fscPush'], [10, 'fscPush'], [10, 'fscGrindFx'], [14, 'fscPush'], [14, 'fscSpeedFx'], [18, 'fscPush'], [18, 'fscGrindFx'], [22, 'fscPush'], [22, 'fscSpeedFx'], [28, 'fscFluidEnd']],
    cancel: ['X'], cw: [30, 44],
  },
  LD2: {
    name: 'Soco de Rim Rolante', s: 5, a: 3, r: 14,
    anim: [[0, 'fscLow'], [2, { p: 'fscLowW', gh: 0.3 }, 'o'], [5, { p: 'fscLow2', gh: 0.7 }, 'snap'], [8, 'fscLow2'], [14, 'fscLowW', 'o'], [22, 'ready', 'sine']],
    script(M, F, O, f) { if (f <= 7) fscChase(F, O, 56, 1100); },
    hits: [{ f: 5, n: 3, seg: FSC_ARM2, pad: 20, dmg: 26, stun: 20, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'fscHit', sfx: 'fscHit' }],
    ev: [[5, 'fscScrape']],
  },
  // agarra o antebraço dele, sobe nele com os dois patins e risca: o braço do oponente vira corrimão
  LCD: {
    name: 'Grind no Braço', s: 3, a: 28, r: 20, multi: true, noPush: [4, 30],
    anim: [
      [0, 'fscLow2'], [3, { p: 'fscArmGrab', gh: 0.6 }, 'snap'], [6, 'fscArmGrab'], [9, { p: 'fscArmHop', gh: 0.6 }, 'o'], [11, { p: 'fscArmGrind', gh: 0.5 }, 'snap'], [14, { p: 'fscArmGrind2', gh: 0.6 }, 'sine'],
      [17, { p: 'fscArmGrind', gh: 0.7 }, 'sine'], [20, { p: 'fscArmGrind2', gh: 0.7 }, 'sine'], [24, { p: 'fscArmPop', gh: 0.6 }, 'o'], [28, { p: 'fscArmDrop', gh: 1 }, 'snap'], [31, 'fscArmDrop'], [38, { p: 'fscLand', gh: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    script(M, F, O, f) {
      if (f <= 3) fscChase(F, O, 62, 1000);
      fscHold(F, O, f, 3, 27);
      // o antebraço dele fica à frente do peito: ela entra por um lado e sai pelo outro
      fscRide(F, f, 7, 25, O.x + F.face * lerp(-46, 4, clamp((f - 7) / 18, 0, 1)), -96, 0.42);
      if (f === 26) { F.vx = F.face * 160; F.vy = -240; F.grav = 1; }
    },
    hits: [
      { f: 3, n: 3, seg: FSC_ARM, pad: 22, dmg: 16, stun: 24, bstun: 10, kb: [20, 0], stop: 3, h: 'low', fx: 'fscHit', sfx: 'fscGrab' },
      { f: 11, n: 2, seg: [FSC_LEG, FSC_HEEL], pad: 26, dmg: 14, stun: 24, bstun: 9, kb: [10, 0], stop: 2, h: 'high', fx: 'fscGrind', sfx: 'fscGrind' },
      { f: 15, n: 2, seg: [FSC_LEG, FSC_HEEL], pad: 26, dmg: 14, stun: 24, bstun: 9, kb: [10, 0], stop: 2, h: 'high', fx: 'fscGrind', sfx: 'fscGrind' },
      { f: 19, n: 2, seg: [FSC_LEG, FSC_HEEL], pad: 26, dmg: 16, stun: 26, bstun: 9, kb: [10, 0], stop: 2, h: 'high', fx: 'fscGrind', sfx: 'fscGrind' },
      { f: 28, n: 3, seg: [FSC_LEG, FSC_HEEL, FSC_LEG_HIP], pad: 30, dmg: 58, stun: 36, bstun: 16, kb: [180, -260], akb: [180, 1000], kd: true, gb: true, stop: 10, h: 'high', fx: 'fscHuge', sfx: 'fscStomp', big: 2 },
    ],
    ev: [[3, 'fscArmFx'], [11, 'fscRailFx'], [15, 'fscRailFx'], [19, 'fscRailFx'], [28, 'fscFluidEnd']],
    cancel: ['X'], cw: [30, 46],
  },
  LU2: {
    name: 'Segundo Tapa', s: 5, a: 5, r: 16, landEnds: true, landLag: 5,
    anim: [[0, 'fscChinTop'], [3, 'fscChinW', 'o'], [5, { p: 'fscUp2', gh: 0.8 }, 'snap'], [10, { p: 'fscUp2', gh: 0.3 }], [20, { p: 'fscFall', gh: 0 }, 'o'], [26, 'fscFall', 'sine']],
    script(M, F, O, f) { if (f === 3) leapAfter(F, O, -1000, 620); },
    hits: [{ f: 5, n: 5, seg: FSC_ARM, pad: 24, dmg: 28, stun: 26, bstun: 12, kb: [40, -760], akb: [40, -760], stop: 4, h: 'mid', fx: 'fscHit', sfx: 'fscHit' }],
  },
  // salta do queixo dele, passa por cima na vertical, dois tapas para baixo, agarra o patim e crava
  LCU: {
    name: 'Ollie por Cima', s: 2, a: 26, r: 14, multi: true, landEnds: true, landLag: 6,
    anim: [
      [0, 'fscUp2'], [2, { p: 'fscOverA', gh: 0.6 }, 'snap'], [5, { p: 'fscOverB', gh: 0.8 }, 'o'], [9, { p: 'fscOverC', gh: 0.8 }, 'snap'], [12, 'fscOverC'], [14, { p: 'fscOverD', gh: 0.8 }, 'snap'], [17, 'fscOverD'],
      [21, { p: 'fscOverGrab', gh: 0.6, rot: -40 }, 'o'], [24, { p: 'fscOverGrab', gh: 0.6, rot: 0 }, 'sine'], [26, { p: 'fscOverStomp', gh: 1 }, 'snap'], [30, 'fscOverStomp'], [40, 'fscFall', 'sine'],
    ],
    impulse: [[3, -1060]],
    script(M, F, O, f) {
      if (f >= 3 && f <= 14 && F.y < 0) F.vx = clamp((O.x - F.x) * 8, -520, 520);
      if (f === 15) F.vy = Math.min(F.vy, -220);
      fscGrip(M, F, O, f, 4, 24, { joint: 'hF', dy: 130, dx: 14, k: 0.4 });
    },
    hits: [
      { f: 2, n: 3, seg: FSC_ARM, pad: 24, dmg: 16, stun: 26, bstun: 10, kb: [30, -860], akb: [30, -860], stop: 3, h: 'high', fx: 'fscHit', sfx: 'fscHit' },
      { f: 9, n: 3, seg: FSC_ARM, pad: 30, dmg: 18, stun: 26, kb: [10, -300], akb: [10, -300], stop: 3, h: 'high', fx: 'fscHit', sfx: 'fscHit' },
      { f: 14, n: 3, seg: FSC_ARM2, pad: 30, dmg: 18, stun: 26, kb: [10, -300], akb: [10, -300], stop: 3, h: 'high', fx: 'fscHit', sfx: 'fscHit' },
      { f: 26, n: 2, seg: [FSC_LEG, FSC_HEEL, FSC_LEG_HIP], pad: 36, dmg: 70, stun: 36, kb: [70, 1200], akb: [70, 1300], gb: true, stop: 10, h: 'high', fx: 'fscHuge', sfx: 'fscStomp', big: 2 },
    ],
    ev: [[3, 'fscOllieFx'], [21, 'fscWheelFlash'], [26, 'fscFluidEnd']],
    cancel: ['X'], cw: [28, 38],
  },
  LB2: {
    name: 'Puxão de Lenço', s: 5, a: 4, r: 14,
    anim: [[0, 'fscRevHop'], [3, 'fscBack2W', 'o'], [5, { p: 'fscBack2', gh: 0.7 }, 'snap'], [9, 'fscBack2'], [13, { p: 'fscYank', gh: 0.2 }, 'o'], [23, 'ready', 'sine']],
    script(M, F, O, f) { if (f <= 5) fscChase(F, O, 96, 1100); },
    hits: [{ f: 5, n: 4, seg: FSC_ARM, pad: 24, dmg: 26, stun: 24, bstun: 11, kb: [-60, 0], pullTo: 70, stop: 4, h: 'mid', fx: 'fscWhipHit', sfx: 'fscWhip' }],
    ev: [[5, 'fscScarfSnap']],
  },
  // entra deitada, passa entre as pernas dele batendo de baixo para cima e sai do outro lado: cotovelo nas costas e palma
  LCB: {
    name: 'Slide por Baixo', s: 2, a: 28, r: 18, multi: true, noPush: [4, 24], noCarry: true,
    anim: [
      [0, 'fscYank'], [2, { p: 'fscUnderIn', gh: 0.6 }, 'snap'], [5, { p: 'fscUnder', gh: 0.9 }, 'o'], [9, { p: 'fscUnderHit', gh: 0.9 }, 'snap'], [13, { p: 'fscUnder', gh: 0.9 }], [16, { p: 'fscUnderHit', gh: 0.9 }, 'snap'], [18, { p: 'fscUnder', gh: 0.6 }],
      [22, { p: 'fscUnderUp', gh: 0.3 }, 'o'], [24, { p: 'fscUnderElbow', gh: 0.8 }, 'snap'], [26, 'fscUnderElbow'], [28, { p: 'fscUnderPalm', gh: 1 }, 'snap'], [33, 'fscUnderPalm'], [40, { p: 'fscUnderPalm', hip: [18, -58], hF: [46, 6], gh: 0 }, 'o'], [48, 'ready', 'sine'],
    ],
    script(M, F, O, f) {
      if (f < 4) fscChase(F, O, 56, 900);
      fscHold(F, O, f, 2, 23);
      fscGlideTo(F, f, 4, 18, fscOtherSide(F, O, 72), 'sine');
      if (f === 22) fscFaceFoe(F, O);
      if (f === 22) emit(M, 'mvfx', F, { name: 'fscUnderOut', o: {}, mv: 'LCB' });
    },
    hits: [
      { f: 2, n: 3, seg: FSC_ARM, pad: 24, dmg: 16, stun: 26, bstun: 10, kb: [10, 0], stop: 3, h: 'low', fx: 'fscHit', sfx: 'fscHit' },
      { f: 9, n: 2, box: [-40, -130, 120, 130], dmg: 16, stun: 26, bstun: 9, kb: [0, 0], stop: 2, h: 'low', fx: 'fscGrind', sfx: 'fscGrind' },
      { f: 16, n: 2, box: [-40, -130, 120, 130], dmg: 16, stun: 26, bstun: 9, kb: [0, 0], stop: 2, h: 'low', fx: 'fscGrind', sfx: 'fscGrind' },
      { f: 24, n: 2, seg: FSC_ARM, pad: 26, dmg: 18, stun: 26, bstun: 10, kb: [20, 0], stop: 3, h: 'mid', fx: 'fscHit', sfx: 'fscHit' },
      { f: 28, n: 4, seg: FSC_ARM, pad: 28, dmg: 54, stun: 34, bstun: 16, kb: [920, -280], akb: [920, -320], wb: true, stop: 10, h: 'mid', fx: 'fscHuge', sfx: 'fscHitBig', big: 2 },
    ],
    ev: [[4, 'fscSlideFx'], [9, 'fscGrindFx'], [16, 'fscGrindFx'], [28, 'fscFluidEnd']],
    cancel: ['X'], cw: [30, 42],
  },

  // ---------- chute parado ----------
  K2: {
    name: 'Segunda Patada', s: 6, a: 4, r: 14,
    anim: [[0, 'fscPaw'], [3, 'fscPawW', 'o'], [6, { p: 'fscPaw2', gh: 0.7 }, 'snap'], [10, 'fscPaw2'], [24, 'ready', 'sine']],
    script(M, F, O, f) { if (f <= 8) fscChase(F, O, 78, 1100); },
    hits: [{ f: 6, n: 4, seg: FSC_HEEL, pad: 22, dmg: 34, stun: 20, bstun: 12, kb: [300, 0], stop: 5, h: 'mid', fx: 'fscKick', sfx: 'fscKick' }],
    ev: [[6, 'fscWheelFlash']],
  },
  // apoiada nas duas mãos, o corpo vira e os patins fazem um círculo de faísca; levanta num chute alto
  KC: {
    name: 'Rodopio de Patins', s: 3, a: 28, r: 18, multi: true,
    anim: [
      [0, 'fscPaw2'], [2, { p: 'fscBreakIn', gh: 0.4 }, 'o'], [4, { p: 'fscBreakA', turn: 0, gh: 0.9 }, 'snap'], [8, { p: 'fscBreakB', turn: 1, gh: 1 }, 'l'], [12, { p: 'fscBreakA', turn: 2, gh: 1 }, 'l'], [16, { p: 'fscBreakB', turn: 3, gh: 1 }, 'l'],
      [20, { p: 'fscBreakA', turn: 4, gh: 1 }, 'l'], [24, { p: 'fscBreakUp', turn: 4, gh: 0.5 }, 'o'], [27, { p: 'fscBreakRound', turn: 4, gh: 1 }, 'snap'], [32, { p: 'fscBreakRound', turn: 4, gh: 0.4 }], [40, { p: 'fscFlyEnd', turn: 4, gh: 0 }, 'o'], [49, { p: 'ready', turn: 4 }, 'sine'],
    ],
    script(M, F, O, f) { if (f <= 25) fscChase(F, O, 66, 620); },
    hits: [
      { f: 4, n: 2, box: [-50, -90, 150, 90], dmg: 18, stun: 22, bstun: 9, kb: [20, 0], stop: 2, h: 'low', fx: 'fscKick', sfx: 'fscWheelHit' },
      { f: 8, n: 2, box: [-50, -90, 150, 90], dmg: 18, stun: 22, bstun: 9, kb: [20, 0], stop: 2, h: 'low', fx: 'fscKick', sfx: 'fscWheelHit' },
      { f: 12, n: 2, box: [-50, -90, 150, 90], dmg: 18, stun: 22, bstun: 9, kb: [20, 0], stop: 2, h: 'low', fx: 'fscKick', sfx: 'fscWheelHit' },
      { f: 16, n: 2, box: [-50, -90, 150, 90], dmg: 20, stun: 24, bstun: 9, kb: [20, 0], stop: 2, h: 'low', fx: 'fscKick', sfx: 'fscWheelHit' },
      { f: 20, n: 2, box: [-50, -90, 150, 90], dmg: 20, stun: 26, bstun: 9, kb: [20, 0], stop: 3, h: 'low', fx: 'fscKick', sfx: 'fscWheelHit' },
      { f: 27, n: 4, seg: FSC_LEG_HIP, pad: 28, dmg: 58, stun: 34, bstun: 16, kb: [780, -420], akb: [780, -440], wb: true, stop: 10, h: 'mid', fx: 'fscHuge', sfx: 'fscHitBig', big: 2 },
    ],
    ev: [[4, 'fscWheelRing'], [12, 'fscGrindFx'], [27, 'fscFluidEnd']],
    cancel: ['X'], cw: [29, 43],
  },
  // ---------- chute → ----------
  KF2: {
    name: 'Voadora Dupla', s: 6, a: 5, r: 15,
    anim: [[0, 'fscFly'], [3, { p: 'fscFly2W', gh: 0.3 }, 'o'], [6, { p: 'fscFly2', gh: 1 }, 'snap'], [11, { p: 'fscFly2', gh: 0.3 }], [18, { p: 'fscRowLand', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    script(M, F, O, f) { if (f <= 8) fscChase(F, O, 86, 1400); },
    hits: [{ f: 6, n: 5, seg: FSC_LEG_HIP, pad: 22, dmg: 36, stun: 22, bstun: 12, kb: [320, 0], stop: 5, h: 'mid', fx: 'fscKick', sfx: 'fscKick' }],
    ev: [[6, 'fscWheelFlash']],
  },
  // cada remada é um chute: empurra o chão e o oponente, alternando as pernas, cada vez mais rápido
  KCF: {
    name: 'Chute de Remada', s: 3, a: 28, r: 20, multi: true,
    anim: [
      [0, 'fscFly2'], [1, 'fscRowAW', 'o'], [3, { p: 'fscRowA', gh: 0.7 }, 'snap'], [6, { p: 'fscRowBW', gh: 0.5 }, 'o'], [8, { p: 'fscRowB', gh: 0.8 }, 'snap'], [11, { p: 'fscRowAW', gh: 0.5 }, 'o'], [13, { p: 'fscRowA', gh: 0.9 }, 'snap'],
      [16, { p: 'fscRowBW', gh: 0.6 }, 'o'], [18, { p: 'fscRowB', gh: 1 }, 'snap'], [21, { p: 'fscRowAW', gh: 0.6 }, 'o'], [23, { p: 'fscRowA', gh: 1 }, 'snap'], [26, { p: 'fscRowEndW', gh: 0.4 }, 'o'], [29, { p: 'fscRowEnd', gh: 1 }, 'snap'], [34, 'fscRowEnd'], [42, { p: 'fscRowLand', gh: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    script(M, F, O, f) { if (f <= 28) fscChase(F, O, 84, 420 + f * 34); else if (f <= 33) F.vx = F.face * 520; else F.vx = F.face * Math.max(0, 520 - (f - 33) * 40); },
    hits: [
      { f: 3, n: 3, seg: FSC_LEG, pad: 24, dmg: 18, stun: 22, bstun: 9, kb: [90, 0], stop: 2, h: 'mid', fx: 'fscKick', sfx: 'fscKick' },
      { f: 8, n: 3, seg: FSC_HEEL, pad: 24, dmg: 18, stun: 22, bstun: 9, kb: [110, 0], stop: 2, h: 'mid', fx: 'fscKick', sfx: 'fscKick' },
      { f: 13, n: 3, seg: FSC_LEG, pad: 24, dmg: 20, stun: 22, bstun: 9, kb: [130, 0], stop: 2, h: 'mid', fx: 'fscKick', sfx: 'fscKick' },
      { f: 18, n: 3, seg: FSC_HEEL, pad: 24, dmg: 20, stun: 24, bstun: 9, kb: [130, 0], stop: 2, h: 'mid', fx: 'fscKick', sfx: 'fscKick' },
      { f: 23, n: 3, seg: FSC_LEG, pad: 24, dmg: 22, stun: 26, bstun: 10, kb: [90, 0], stop: 3, h: 'mid', fx: 'fscKick', sfx: 'fscKick' },
      { f: 29, n: 4, seg: [FSC_LEG, FSC_HEEL], pad: 30, dmg: 52, stun: 34, bstun: 16, kb: [1160, -260], akb: [1160, -280], wb: true, stop: 10, h: 'mid', fx: 'fscHuge', sfx: 'fscWheelHit', big: 2 },
    ],
    ev: [[3, 'fscPush'], [8, 'fscPush'], [13, 'fscPush'], [13, 'fscSpeedFx'], [18, 'fscPush'], [23, 'fscPush'], [23, 'fscSpeedFx'], [29, 'fscFluidEnd']],
    cancel: ['X'], cw: [31, 46],
  },
  // ---------- chute ↓ ----------
  KD2: {
    name: 'Gancho de Roda', s: 5, a: 4, r: 15,
    anim: [[0, 'fscScrape'], [2, 'fscHookW', 'o'], [5, { p: 'fscHook', gh: 0.8 }, 'snap'], [9, 'fscHook'], [16, 'fscHookW', 'o'], [24, 'ready', 'sine']],
    script(M, F, O, f) { if (f <= 7) fscChase(F, O, 84, 1100); },
    hits: [{ f: 5, n: 4, seg: FSC_LEG_HIP, pad: 28, dmg: 34, stun: 24, bstun: 11, kb: [60, -560], akb: [60, -560], stop: 5, h: 'low', fx: 'fscGrind', sfx: 'fscGrind' }],
    ev: [[5, 'fscGrindFx']],
  },
  // o toe-stop finca no pé dele e o prende; a roda risca a canela duas vezes; a perna sobe inteira e o calcanhar desce
  KCD: {
    name: 'Frenada Cravada', s: 3, a: 27, r: 18, multi: true,
    anim: [
      [0, 'fscHook'], [1, 'fscToeIn', 'o'], [3, { p: 'fscToeDown', gh: 0.7 }, 'snap'], [7, 'fscToeDown'], [9, { p: 'fscToeRakeA', gh: 0.8 }, 'snap'], [12, 'fscToeRakeA'], [14, { p: 'fscToeRakeB', gh: 0.8 }, 'snap'], [17, 'fscToeRakeB'],
      [21, { p: 'fscAxeUp', gh: 0.6 }, 'o'], [25, { p: 'fscAxeUp', gh: 0.2, hip: [-6, -84] }], [27, { p: 'fscAxeDown', gh: 1 }, 'snap'], [31, 'fscAxeDown'], [38, 'fscScrapeW', 'o'], [48, 'ready', 'sine'],
    ],
    script(M, F, O, f) { if (f <= 3) fscChase(F, O, 66, 900); fscHold(F, O, f, 3, 26); if (f > 3 && f <= 26) F.vx = 0; },
    hits: [
      { f: 3, n: 3, box: [20, -70, 90, 70], dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'fscGrind', sfx: 'fscStomp' },
      { f: 9, n: 2, seg: [FSC_LEG, FSC_HEEL], pad: 26, dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 2, h: 'low', fx: 'fscGrind', sfx: 'fscGrind' },
      { f: 14, n: 2, seg: FSC_LEG, pad: 26, dmg: 20, stun: 28, bstun: 9, kb: [0, 0], stop: 2, h: 'low', fx: 'fscGrind', sfx: 'fscGrind' },
      { f: 21, n: 3, seg: FSC_LEG, pad: 26, dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 2, h: 'high', fx: 'fscKick', sfx: 'fscKick' },
      { f: 27, n: 3, seg: FSC_LEG_HIP, pad: 30, dmg: 62, stun: 36, bstun: 16, kb: [120, -300], akb: [120, 1000], kd: true, gb: true, stop: 10, h: 'high', fx: 'fscHuge', sfx: 'fscStomp', big: 2 },
    ],
    ev: [[3, 'fscToeFx'], [9, 'fscGrindFx'], [14, 'fscGrindFx'], [27, 'fscToeFx'], [27, 'fscFluidEnd']],
    cancel: ['X'], cw: [29, 43],
  },
  // ---------- chute ↑ ----------
  KU2: {
    name: 'Patim na Testa', s: 5, a: 5, r: 16, landEnds: true, landLag: 5,
    anim: [[0, 'fscUpKTop'], [3, { p: 'fscFall', fF: [30, -40] }, 'o'], [5, { p: 'fscAirUp', gh: 0.8 }, 'snap'], [10, { p: 'fscAirUp', gh: 0.3 }], [20, { p: 'fscFall', gh: 0 }, 'o'], [26, 'fscFall', 'sine']],
    script(M, F, O, f) { if (f === 3) leapAfter(F, O, -1040, 620); },
    hits: [{ f: 5, n: 5, seg: FSC_LEG_HIP, pad: 26, dmg: 36, stun: 26, bstun: 12, kb: [40, -780], akb: [40, -780], stop: 5, h: 'mid', fx: 'fscKick', sfx: 'fscKick' }],
    ev: [[5, 'fscWheelFlash']],
  },
  // sobe patinando pelo peito dele, três acertos de roda, dá o mortal em cima da cabeça e o chute final lança alto
  KCU: {
    name: 'Rampa no Peito', s: 3, a: 27, r: 16, multi: true, noPush: [3, 30], landEnds: true, landLag: 6,
    anim: [
      [0, 'fscAirUp'], [1, { p: 'fscRampA', rot: -24 }, 'o'], [3, { p: 'fscRampA', rot: -40, gh: 0.7 }, 'snap'], [8, { p: 'fscRampB', rot: -58, gh: 0.8 }, 'sine'], [13, { p: 'fscRampC', rot: -70, gh: 0.9 }, 'sine'], [18, { p: 'fscRampB', rot: -86, gh: 1 }, 'sine'],
      [22, { p: 'fscTuckAir', rot: -180, gh: 1 }, 'l'], [25, { p: 'fscTuckAir', rot: -300, gh: 1 }, 'l'], [27, { p: 'fscRampKick', rot: -360, gh: 1 }, 'snap'], [32, { p: 'fscRampKick', rot: -360, gh: 0.4 }], [44, { p: 'fscFall', rot: -360, gh: 0 }, 'sine'],
    ],
    script(M, F, O, f) {
      fscGrip(M, F, O, f, 2, 23, { joint: 'hip', dx: 58, dy: 34, k: 0.36 });
      fscRide(F, f, 2, 20, O.x - F.face * 62, O.y - lerp(10, 150, clamp((f - 2) / 18, 0, 1)), 0.5);
      if (f === 21) { F.vx = F.face * 90; F.vy = -420; F.grav = 1; }
    },
    hits: [
      { f: 3, n: 3, seg: [FSC_LEG, FSC_HEEL], pad: 26, dmg: 18, stun: 28, bstun: 10, kb: [0, -240], akb: [0, -240], stop: 3, h: 'mid', fx: 'fscGrind', sfx: 'fscWheelHit' },
      { f: 8, n: 3, seg: [FSC_LEG, FSC_HEEL], pad: 26, dmg: 18, stun: 28, kb: [0, -240], akb: [0, -240], stop: 2, h: 'mid', fx: 'fscGrind', sfx: 'fscWheelHit' },
      { f: 13, n: 3, seg: [FSC_LEG, FSC_HEEL], pad: 26, dmg: 20, stun: 28, kb: [0, -240], akb: [0, -240], stop: 2, h: 'high', fx: 'fscGrind', sfx: 'fscWheelHit' },
      { f: 18, n: 3, seg: [FSC_LEG, FSC_HEEL], pad: 28, dmg: 20, stun: 28, kb: [0, -300], akb: [0, -300], stop: 3, h: 'high', fx: 'fscKick', sfx: 'fscKick' },
      { f: 27, n: 3, seg: FSC_LEG_HIP, pad: 40, dmg: 58, stun: 36, kb: [120, -1380], akb: [120, -1380], stop: 10, h: 'high', fx: 'fscHuge', sfx: 'fscHitBig', big: 2 },
    ],
    ev: [[3, 'fscRailFx'], [8, 'fscRailFx'], [13, 'fscRailFx'], [18, 'fscOllieFx'], [27, 'fscFluidEnd']],
    cancel: ['X'], cw: [29, 40],
  },
  // ---------- chute ← ----------
  KB2: {
    name: 'Coice com Puxada', s: 6, a: 4, r: 15,
    anim: [[0, { p: 'fscMule', turn: 1 }], [3, { p: 'fscMuleW', turn: 1.5 }, 'o'], [5, { p: 'fscMuleW', turn: 2.6 }], [6, { p: 'fscHookKick', turn: 3, gh: 0.7 }, 'snap'], [10, { p: 'fscHookKick', turn: 3 }], [18, { p: 'fscYank', turn: 4 }, 'o'], [25, { p: 'ready', turn: 4 }, 'sine']],
    script(M, F, O, f) { if (f <= 6) fscChase(F, O, 92, 1100); },
    hits: [{ f: 6, n: 4, seg: FSC_HEEL_HIP, pad: 28, dmg: 34, stun: 24, bstun: 12, kb: [-80, 0], pullTo: 70, stop: 5, h: 'high', fx: 'fscKick', sfx: 'fscKick' }],
  },
  // duas voltas inteiras no ar por cima dele, batendo na passagem; pousa do outro lado e já chuta
  KCB: {
    name: 'Travessia 720', s: 3, a: 27, r: 18, multi: true, noCarry: true, noPush: [4, 25],
    anim: [
      [0, { p: 'fscHookKick', turn: 3 }], [2, { p: 'fscLeapW', turn: 4, gh: 0.3 }, 'o'], [3, { p: 'fscLeapW', turn: 4, hip: [-2, -38] }], [5, { p: 'fscLeapA', turn: 4, gh: 0.9 }, 'snap'], [9, { p: 'fscLeapB', turn: 5, gh: 1 }, 'l'], [13, { p: 'fscLeapA', turn: 6, gh: 1 }, 'l'], [17, { p: 'fscLeapB', turn: 7, gh: 1 }, 'l'], [21, { p: 'fscLeapA', turn: 8, gh: 0.9 }, 'l'],
      [24, { p: 'fscLeapLand', turn: 8, gh: 0.3 }, 'o'], [27, { p: 'fscLeapKick', turn: 8, gh: 1 }, 'snap'], [32, { p: 'fscLeapKick', turn: 8, gh: 0.4 }], [38, { p: 'fscFlyEnd', turn: 8, gh: 0 }, 'o'], [48, { p: 'ready', turn: 8 }, 'sine'],
    ],
    impulse: [[4, -1000]],
    script(M, F, O, f) {
      if (f < 4) fscChase(F, O, 70, 800);
      fscHold(F, O, f, 3, 26);
      fscGlideTo(F, f, 4, 19, fscOtherSide(F, O, 78), 'sine');
      if (f === 23) { F.vx = 0; fscFaceFoe(F, O); }
      if (f === 15 && F.y < -40) F.vy = Math.max(F.vy, 240);
      if (f > 23 && f < 27) F.vx = 0;
    },
    hits: [
      { f: 3, n: 3, seg: FSC_LEG, pad: 26, dmg: 20, stun: 26, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'fscKick', sfx: 'fscKick' },
      { f: 9, n: 3, box: [-110, -190, 220, 190], dmg: 20, stun: 26, bstun: 9, kb: [0, 0], stop: 2, h: 'high', fx: 'fscKick', sfx: 'fscWheelHit' },
      { f: 15, n: 3, box: [-110, -190, 220, 190], dmg: 22, stun: 26, bstun: 9, kb: [0, 0], stop: 2, h: 'high', fx: 'fscKick', sfx: 'fscWheelHit' },
      { f: 21, n: 3, box: [-110, -190, 220, 190], dmg: 22, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'fscKick', sfx: 'fscWheelHit' },
      { f: 27, n: 3, seg: FSC_LEG_HIP, pad: 30, dmg: 58, stun: 34, bstun: 16, kb: [960, -300], akb: [960, -340], wb: true, stop: 10, h: 'mid', fx: 'fscHuge', sfx: 'fscHitBig', big: 2 },
    ],
    ev: [[4, 'fscOllieFx'], [9, 'fscSpinFx'], [15, 'fscSpinFx'], [27, 'fscFluidEnd']],
    cancel: ['X'], cw: [29, 43],
  },
});
