// Kane, o Fundidor de Sinos — sequências de leve e de chute (9 etapas 2 + 9 combos fluidos) e registro final em CHAR_DEFS.kane.
//   LCF  Aríete do Templo   portão duplo de bronze arrombado pela investida sônica (wb)
//   LCD  Molde de Barro     fôrma de fundição de barro e ferro que fecha e racha no pisão (gb)
//   LCU  Torre Sineira      campanário de madeira e verdigris erguendo os dois até o sino do telhado (gb)
//   LCB  Volta do Jugo      grande pêndulo de corrente e badalo balançando por cima para o outro lado (wb)
//   KC   Passos de Bronze   cinco polígonos cimáticos sagrados acendendo a cada pisada (wb)
//   KCF  Quebra-Portão      rolo cilíndrico de bronze entalhado esmagando à frente até o arremesso (wb)
//   KCD  Fundação           campânula de bronze invertida emborcada no chão, tocada duas vezes e chutada (gb)
//   KCU  Contrapeso         roldana e contrapeso de ferro despencando para içar Kane e o rival ao alto (gb)
//   KCB  Pêndulo Largo      carrilhão circular de 6 sinos de bronze em órbita enquanto Kane troca de lado (wb)
'use strict';

function knbShove(F, O, dx) {
  const lim = knbLim();
  O.x = clamp(O.x + F.face * dx, -lim, lim);
  O.vx = 0;
}

function knbCarryFresh(F, f, f0, f1) {
  return f >= f0 && f <= f1 && (f === f0 || (F.knbCf !== f - 1 && F.knbCf !== f));
}

function knbCarry(F, O, f, f0, f1, y1, dx, dy, ease) {
  if (f < f0 || f > f1) return;
  if (knbCarryFresh(F, f, f0, f1)) { F.knbCy0 = F.y; F.knbCx0 = F.x; }
  F.knbCf = f;
  const u = (Ease[ease || 'o'])((f - f0 + 1) / (f1 - f0 + 1));
  knbGoTo(F, F.knbCx0, lerp(F.knbCy0, y1, u));
  knbHoldAt(O, F.x + F.face * dx, F.y + dy, 0.6, 'airHit');
}

function knbPendulumThrough(M, F, O, f, f0, f1, gap, arcH) {
  if (f < f0 || f > f1) return;
  const fresh = f === f0 || (F.knbPf !== f - 1 && F.knbPf !== f);
  F.knbPf = f;
  if (fresh) {
    const side = sgn(O.x - F.x) || F.face, lim = knbLim();
    if (Math.abs(O.x + side * gap) > lim - 8) {
      O.x = clamp(O.x - side * 110, -lim + 110, lim - 110);
    }
    F.knbPx0 = F.x;
    F.knbPx1 = clamp(O.x + side * gap, -lim, lim);
  }
  const u = Ease.io((f - f0 + 1) / (f1 - f0 + 1));
  knbGoTo(F, lerp(F.knbPx0, F.knbPx1, u), -Math.sin(Math.PI * u) * arcH);
  F.noPush = 1;
  if (f === f1) { F.vx = 0; F.vy = 0; F.y = 0; F.noPush = 0; }
  void M;
}

Object.assign(KNB_DEF.poses, knbPoses({
  // Etapas 2 com antecipação e passagem do ponto
  knbThrust2: { hip: [28, -63], ln: 30, hd: -14, hF: [58, -4], hB: [18, 8], fF: [68, 0], fB: [-36, -6], sa: -6, sg: 28, sb: 6, sbw: 1, glow: 0.35 },
  knbLowPoke2: { hip: [20, -46], ln: 42, hd: -12, hF: [56, 30], hB: [14, 30], fF: [62, 0], fB: [-42, 0], sa: 24, sg: 28, sb: 6, sbw: 1 },
  knbHookUp2: { hip: [0, -90], ln: -12, hd: -18, hF: [46, -40], hB: [6, -18], fF: [22, -38], fB: [-14, -20], sa: -56, sg: 32, sb: 8, sbw: 1, glow: 0.35 },
  knbPullHit: { hip: [18, -68], ln: 20, hd: -8, hF: [56, 4], hB: [14, 14], fF: [54, 0], fB: [-38, -2], sa: -4, sg: 30, sb: 8, sbw: 1 },
  knbKick2: { hip: [16, -80], ln: -10, hd: 2, hF: [24, 10], hB: [-20, 18], fF: [-18, 0], fB: [78, -40], sa: -32, sg: 54, sb: 14, sbw: 1 },
  knbFlyKick: { hip: [14, -90], ln: -24, hd: 6, hF: [18, 12], hB: [-24, 16], fF: [84, -52], fB: [24, -32], sa: -40, sg: 56, sb: 14, sbw: 1, glow: 0.35 },
  knbScoopW: { hip: [-8, -54], ln: 24, hd: -4, hF: [28, 22], hB: [-16, 26], fF: [34, 0], fB: [-42, 0], sa: 14, sg: 54, sb: 14, sbw: 1 },
  knbScoop: { hip: [6, -68], ln: -14, hd: -4, hF: [20, 16], hB: [-24, 18], fF: [84, -34], fB: [-24, 0], sa: -26, sg: 54, sb: 14, sbw: 1 },
  knbAirUpKick: { hip: [0, -90], ln: -26, hd: -10, hF: [22, -16], hB: [-22, 10], fF: [64, -80], fB: [-10, -20], sa: -50, sg: 52, sb: 12, sbw: 1 },
  knbMule2: { hip: [10, -82], ln: 30, hd: 10, hF: [24, 18], hB: [-10, 24], fF: [24, 0], fB: [-86, -64], sa: 16, sg: 54, sb: 14, sbw: 1 },
  // Combos fluidos — coreografia pesada e distinta para cada escultura FXD
  knbRamStepA: { hip: [22, -58], ln: 34, hd: -14, hF: [58, 6], hB: [18, 14], fF: [62, 0], fB: [-42, -6], sa: 0, sg: 28, sb: 6, sbw: 1, glow: 0.65 },
  knbRamStepB: { hip: [24, -58], ln: 36, hd: -16, hF: [60, 4], hB: [20, 10], fF: [-38, -6], fB: [64, 0], sa: -2, sg: 26, sb: 6, sbw: 1, glow: 0.75 },
  knbMoldSlam: { hip: [14, -46], ln: 44, hd: 8, hF: [48, 34], hB: [18, 32], fF: [54, 0], fB: [-42, 0], sa: 68, sg: 30, sb: 8, sbw: 1, glow: 0.75 },
  knbMoldCrush: { hip: [18, -42], ln: 50, hd: 12, hF: [52, 38], hB: [24, 34], fF: [58, 0], fB: [-46, 0], sa: 86, sg: 26, sb: 6, sbw: 1, glow: 1, aux: 0.4 },
  knbTowerSpin: { hip: [0, -90], ln: 4, hd: -18, hF: [44, -34], hB: [8, -22], fF: [18, -34], fB: [-14, -18], sa: -64, sg: 34, sb: 8, sbw: 1, glow: 0.85 },
  knbYokeLock: { hip: [8, -72], ln: 14, hd: -6, hF: [50, -18], hB: [16, -12], fF: [46, 0], fB: [-40, 0], sa: -88, sg: 48, sb: 12, sbw: 1, aux: 0.55 },
  knbYokeSwing: { hip: [-8, -80], ln: -20, hd: 8, hF: [48, -26], hB: [20, -20], fF: [38, -18], fB: [-34, -8], sa: -82, sg: 48, sb: 12, sbw: 1, glow: 0.85, aux: 0.75 },
  knbBronzeStepA: { hip: [10, -76], ln: -16, hd: 4, hF: [24, 12], hB: [-20, 18], fF: [82, -48], fB: [-24, 0], sa: -34, sg: 54, sb: 14, sbw: 1, glow: 0.55 },
  knbBronzeStepB: { hip: [10, -76], ln: -16, hd: 4, hF: [24, 12], hB: [-20, 18], fF: [-24, 0], fB: [82, -48], sa: -34, sg: 54, sb: 14, sbw: 1, glow: 0.65 },
  knbGateShoulder: { hip: [30, -56], ln: 42, hd: -12, hF: [28, 20], hB: [-24, 18], fF: [70, 0], fB: [-44, -8], sa: 20, sg: 54, sb: 14, sbw: 1, glow: 1, aux: 0.8 },
  knbFoundStand: { hip: [0, -80], ln: 8, hd: 12, hF: [30, -10], hB: [-18, 12], fF: [12, -26], fB: [-18, 0], sa: 82, sg: 38, sbw: 0 },
  knbFoundStamp: { hip: [0, -70], ln: 16, hd: 18, hF: [34, -2], hB: [-18, 16], fF: [10, 0], fB: [-20, -26], sa: 86, sg: 34, sbw: 0, glow: 0.8 },
  knbAxeDropW: { hip: [0, -92], ln: -20, hd: -14, hF: [26, -26], hB: [-18, 4], fF: [34, -138], fB: [-12, -20], sa: -50, sg: 52, sb: 12, sbw: 1, glow: 0.85 },
  knbAxeDrop: { hip: [0, -84], ln: 28, hd: 10, hF: [30, 18], hB: [-18, 18], fF: [64, -6], fB: [-16, -28], sa: 26, sg: 50, sb: 12, sbw: 1, glow: 1 },
  knbPendulumArc: { hip: [0, -84], ln: 24, hd: -6, hF: [38, 4], hB: [-14, 16], fF: [28, -36], fB: [-26, -24], sa: -12, sg: 48, sb: 12, sbw: 1, glow: 0.75, aux: 0.65 },
}));

Object.assign(MOVES.kane, {
  // ================= leve → =================
  LF2: {
    name: 'Avanço do Jugo', s: 6, a: 4, r: 15,
    anim: [[0, 'knbThrustOver'], [2, { p: 'knbThrustW', gh: 0.3 }, 'o'], [6, { p: 'knbThrust2', gh: 0.8 }, 'snap'], [10, 'knbThrust2'], [15, { p: 'knbThrustOver', gh: 0.2 }, 'o'], [20, 'knbJabEnd', 'sine'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 620], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 4, seg: KNB_SPEAR, pad: 21, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'knbClack', sfx: 'knbHeavy' }],
    ev: [[2, 'knbStepDust'], [6, 'knbSwingFx']],
  },
  // LCF: Aríete do Templo (22 + 22 + 24 + 60 = 128) — Portão Duplo de Bronze Cravejado
  LCF: {
    name: 'Aríete do Templo', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'knbThrust2'], [1, { p: 'knbRamW', gh: 0.35 }, 'o'], [3, { p: 'knbRamStepA', gh: 0.75 }, 'snap'], [7, 'knbRamW', 'o'],
      [10, { p: 'knbRamStepB', gh: 0.75 }, 'snap'], [14, 'knbRamW', 'o'], [17, { p: 'knbRamStepA', gh: 0.85 }, 'snap'],
      [21, { p: 'knbTollW', gh: 0.55 }, 'o'], [24, { p: 'knbClang3', gh: 1 }, 'snap'], [29, 'knbClang3Over', 'o'],
      [40, { p: 'knbTollEnd', gh: 0 }, 'sine'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: KNB_SPEAR, pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'knbClack', sfx: 'knbHeavy' },
      { f: 10, n: 3, box: [0, -175, 185, 175], dmg: 22, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'knbWave', sfx: 'knbRam' },
      { f: 17, n: 3, box: [0, -175, 185, 175], dmg: 24, stun: 28, bstun: 9, kb: [0, 0], stop: 4, h: 'mid', fx: 'knbWave', sfx: 'knbRam' },
      { f: 24, n: 4, box: [-10, -190, 215, 190], dmg: 60, stun: 36, bstun: 16, kb: [960, -300], akb: [960, -320], wb: true, stop: 10, h: 'mid', fx: 'knbComboFinale', sfx: 'knbDeep', big: 2 },
    ],
    noPush: [4, 25],
    ev: [[1, 'knbComboLcfStart'], [3, 'knbRamFx'], [10, 'knbTollPulseFx'], [17, 'knbTollPulseFx'], [24, 'knbGateCrashFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 580);
      if (!knbCanHold(F, O)) return;
      if (f >= 4 && f <= 23) { knbShove(F, O, 4.0); knbPin(M, F, O, f, 4, 23, 'hitMid'); chaseTo(F, O, 76, 420); }
    },
    cancel: ['X'], cw: [28, 46],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Varredura de Molde', s: 6, a: 4, r: 15,
    anim: [[0, 'knbLowPokeOver'], [3, { p: 'knbLowPokeW', gh: 0.3 }, 'o'], [6, { p: 'knbLowPoke2', gh: 0.8 }, 'snap'], [10, 'knbLowPoke2'], [17, 'knbLowPokeW', 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 290], [7, 0]],
    hits: [{ f: 6, n: 4, seg: KNB_SPEAR, pad: 22, dmg: 30, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'knbClack', sfx: 'knbHeavy' }],
    ev: [[6, 'knbLowWaveFx']],
  },
  // LCD: Molde de Barro (24 + 26 + 70 = 120) — Fôrma/Molde de Fundição de Campânula
  LCD: {
    name: 'Molde de Barro', s: 3, a: 23, r: 24, multi: true,
    anim: [
      [0, 'knbLowPoke2'], [1, { p: 'knbLowPokeW', gh: 0.3 }, 'o'], [3, { p: 'knbMoldSlam', gh: 0.8 }, 'snap'], [7, 'knbQuakeW', 'o'],
      [12, { p: 'knbMoldSlam', gh: 0.9 }, 'snap'], [16, { p: 'knbQuakeW', hip: [-10, -86], gh: 0.55 }, 'o'],
      [22, { p: 'knbMoldCrush', gh: 1, sq: 0.88 }, 'snap'], [27, { p: 'knbQuakeOver', sq: 1 }, 'o'],
      [38, 'knbLowPokeW', 'sine'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 4, box: [0, -100, 195, 100], dmg: 24, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'knbWave', sfx: 'knbHeavy' },
      { f: 12, n: 4, box: [-10, -120, 205, 120], dmg: 26, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'low', fx: 'knbQuake', sfx: 'knbBell' },
      { f: 22, n: 4, box: [-20, -190, 225, 195], dmg: 70, stun: 36, bstun: 16, kb: [110, 960], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'knbComboFinale', sfx: 'knbDeep', big: 2 },
    ],
    noPush: [4, 22],
    ev: [[1, 'knbComboLcdStart'], [3, 'knbLowWaveFx'], [12, 'knbQuakeFx'], [22, 'knbMoldCrackFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 78, 560);
      if (!knbCanHold(F, O)) return;
      if (f >= 4 && f <= 11) knbPin(M, F, O, f, 4, 11, 'hitLow');
      if (f >= 12 && f <= 21) knbHoldAt(O, F.x + F.face * 78, -14, 0.45, 'knbMoldPinned');
    },
    cancel: ['X'], cw: [26, 46],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Subida da Alça', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'knbHookTop'], [2, { p: 'knbCrouch', gh: 0.2 }, 'o'], [4, { p: 'knbTuck', gh: 0.5 }, 'o'], [7, { p: 'knbHookUp2', gh: 0.8 }, 'snap'], [11, 'knbHookUp2'], [20, { p: 'knbFall', gh: 0 }, 'sine'], [30, 'knbFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -800, 440);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
      void M;
    },
    hits: [{ f: 7, n: 4, seg: KNB_SPEAR, pad: 25, dmg: 32, stun: 26, bstun: 12, kb: [55, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'knbClack', sfx: 'knbHeavy' }],
    ev: [[3, 'knbStepDust']],
  },
  // LCU: Torre Sineira (24 + 22 + 22 + 60 = 128) — Campanário de Madeira e Verdigris
  LCU: {
    name: 'Torre Sineira', s: 3, a: 26, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'knbHookUp2'], [1, { p: 'knbAirJabW', gh: 0.3 }, 'o'], [3, { p: 'knbAirJab', gh: 0.8 }, 'snap'],
      [7, { p: 'knbTowerSpin', gh: 0.8 }, 'o'], [14, { p: 'knbTowerSpin', ln: -12, gh: 0.9 }, 'sine'],
      [19, { p: 'knbAirSlamW', gh: 0.75, glow: 1 }, 'o'], [25, { p: 'knbAirSlam', gh: 1 }, 'snap'],
      [30, 'knbAirSlamOver', 'o'], [42, { p: 'knbFall', gh: 0 }, 'sine'], [53, 'knbFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: KNB_SPEAR, pad: 28, dmg: 24, stun: 30, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'knbClack', sfx: 'knbHeavy' },
      { f: 9, n: 3, box: [-30, -210, 210, 260], dmg: 22, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'knbWave', sfx: 'knbBell' },
      { f: 15, n: 3, box: [-30, -210, 210, 260], dmg: 22, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'knbWave', sfx: 'knbBell' },
      { f: 25, n: 4, box: [-50, -190, 240, 300], dmg: 60, stun: 36, kb: [120, 960], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'knbComboFinale', sfx: 'knbDeep', big: 2 },
    ],
    ev: [[1, 'knbComboLcuStart'], [3, 'knbSwingFx'], [9, 'knbTowerRingFx'], [15, 'knbTowerRingFx'], [25, 'knbThirdTollFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 64, 520);
      if (!knbCanHold(F, O)) return;
      if (knbCarryFresh(F, f, 4, 16)) F.knbTopY = Math.min(F.y - 250, -290);
      knbCarry(F, O, f, 4, 16, F.knbTopY || -290, 64, -36, 'o');
      if (f >= 17 && f <= 23) {
        knbGoTo(F, F.x, (F.knbTopY || -290) - 24);
        knbHoldAt(O, F.x + F.face * 64, F.y + 18, 0.45, 'knbDeafened');
      }
      if (f >= 24 && f <= 28) knbGoTo(F, F.x + F.face * 3, lerp((F.knbTopY || -290) - 24, -12, Ease.i2((f - 23) / 5)));
    },
    cancel: ['X'], cw: [29, 48],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Laço Curto', s: 8, a: 4, r: 17,
    anim: [[0, 'knbBackStep'], [3, { p: 'knbJabW', gh: 0.25 }, 'o'], [8, { p: 'knbPullHit', gh: 0.8 }, 'snap'], [12, 'knbPullHit'], [19, 'knbJabEnd', 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 160], [10, 0]],
    hits: [{ f: 8, n: 4, seg: KNB_SPEAR, pad: 22, dmg: 30, stun: 26, bstun: 12, kb: [0, 0], pullTo: 86, stop: 4, h: 'mid', fx: 'knbClack', sfx: 'knbHeavy' }],
    ev: [[8, 'knbSwingFx']],
  },
  // LCB: Volta do Jugo (24 + 22 + 22 + 58 = 126, troca de lado real!) — Grande Pêndulo de Corrente e Badalo
  LCB: {
    name: 'Volta do Jugo', s: 3, a: 26, r: 25, multi: true,
    anim: [
      [0, 'knbPullHit'], [1, { p: 'knbJabW', gh: 0.25 }, 'o'], [3, { p: 'knbYokeLock', gh: 0.75 }, 'snap'],
      [8, { p: 'knbYokeSwing', turn: 0.5, gh: 0.85 }, 'sine'], [14, { p: 'knbYokeSwing', turn: 1.3, gh: 0.9 }, 'sine'],
      [19, { p: 'knbTollW', turn: 2, gh: 0.55 }, 'o'], [24, { p: 'knbClang3', turn: 2, gh: 1 }, 'snap'],
      [29, { p: 'knbClang3Over', turn: 2 }, 'o'], [40, { p: 'knbTollEnd', turn: 2, gh: 0 }, 'sine'], [54, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: KNB_SPEAR, pad: 24, dmg: 24, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'knbClack', sfx: 'knbHeavy' },
      { f: 9, n: 3, box: [-80, -200, 240, 210], dmg: 22, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'knbWave', sfx: 'knbRope' },
      { f: 15, n: 3, box: [-80, -200, 240, 210], dmg: 22, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'knbWave', sfx: 'knbBell' },
      { f: 24, n: 4, box: [-20, -200, 230, 210], dmg: 58, stun: 36, bstun: 16, kb: [940, -280], akb: [940, -300], wb: true, stop: 10, h: 'mid', fx: 'knbComboFinale', sfx: 'knbDeep', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[1, 'knbComboLcbStart'], [3, 'knbSwingFx'], [9, 'knbYokeSpinFx'], [24, 'knbThirdTollFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 560);
      if (!knbCanHold(F, O)) return;
      if (f >= 4 && f <= 6) knbPin(M, F, O, f, 4, 6, 'hitMid');
      const fresh = f === 7 || (f > 7 && f <= 19 && F.knbYf !== f - 1 && F.knbYf !== f);
      if (fresh) {
        const lim = knbLim(), d = clamp(Math.abs(O.x - F.x) / 2, 54, 78);
        F.knbYcx = clamp((F.x + O.x) / 2, -lim + d + 20, lim - d - 20);
        F.knbYd = d;
        F.knbYs = sgn(F.x - O.x) || -F.face;
      }
      if (f >= 7 && f <= 19 && F.knbYs) {
        F.knbYf = f;
        const u = Ease.io((f - 6) / 13), a = Math.PI * u, c = Math.cos(a), h = Math.sin(a) * 58;
        knbGoTo(F, F.knbYcx + F.knbYs * c * F.knbYd, 0);
        F.noPush = 1;
        knbHoldAt(O, F.knbYcx - F.knbYs * c * F.knbYd, -8 - h, 0.65, 'knbDeafened');
        if (Math.abs(O.x - F.x) > 8) knbFaceO(F, O);
      }
      if (f >= 20 && f <= 23) { knbFaceO(F, O); knbHoldAt(O, F.x + F.face * 74, -22, 0.5, 'airHit'); }
    },
    cancel: ['X'], cw: [28, 48],
  },

  // ================= chute parado =================
  K2: {
    name: 'Segundo Passo', s: 7, a: 4, r: 17,
    anim: [[0, 'knbKickOver'], [3, 'knbKickW', 'o'], [7, { p: 'knbKick2', gh: 0.7 }, 'snap'], [11, 'knbKick2'], [18, 'knbKickW', 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 340], [8, 120], [11, 0]],
    hits: [{ f: 7, n: 4, seg: KNB_HEEL_HIP, pad: 24, dmg: 42, stun: 23, bstun: 13, kb: [320, 0], stop: 5, h: 'mid', fx: 'knbClack', sfx: 'knbHeavy' }],
    ev: [[7, 'knbStepDust']],
  },
  // KC: Passos de Bronze (26 + 26 + 26 + 62 = 140) — Cinco Polígonos Cimáticos Sagrados
  KC: {
    name: 'Passos de Bronze', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'knbKick2'], [1, { p: 'knbKickW', gh: 0.25 }, 'o'], [3, { p: 'knbBronzeStepA', gh: 0.75 }, 'snap'],
      [7, 'knbKickW', 'o'], [10, { p: 'knbBronzeStepB', gh: 0.8 }, 'snap'],
      [14, 'knbKickW', 'o'], [17, { p: 'knbBronzeStepA', gh: 0.85 }, 'snap'],
      [21, { p: 'knbRamW', gh: 0.55 }, 'o'], [24, { p: 'knbBeamKick', gh: 1, glow: 1 }, 'snap'],
      [29, 'knbBeamKickOver', 'o'], [40, { p: 'knbKickW', gh: 0 }, 'sine'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: KNB_LEG_HIP, pad: 25, dmg: 26, stun: 26, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'knbWave', sfx: 'knbHeavy' },
      { f: 10, n: 3, box: [0, -180, 185, 180], dmg: 26, stun: 26, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'knbWave', sfx: 'knbBell' },
      { f: 17, n: 3, box: [0, -180, 185, 180], dmg: 26, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'knbWave', sfx: 'knbBell' },
      { f: 24, n: 4, seg: KNB_LEG_HIP, pad: 28, dmg: 62, stun: 36, bstun: 16, kb: [920, -340], akb: [920, -360], wb: true, stop: 10, h: 'mid', fx: 'knbComboFinale', sfx: 'knbDeep', big: 2 },
    ],
    noPush: [4, 23],
    ev: [[1, 'knbComboKcStart'], [3, 'knbStepRingFx'], [10, 'knbStepRingFx'], [17, 'knbStepRingFx'], [24, 'knbThirdTollFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!knbCanHold(F, O)) return;
      knbPin(M, F, O, f, 4, 23, 'hitMid');
      if (f >= 4 && f <= 21) chaseTo(F, O, 80, 260);
      if (f >= 22 && f <= 25) F.vx = F.face * 260;
    },
    cancel: ['X'], cw: [28, 48],
  },

  // ================= chute → =================
  KF2: {
    name: 'Bota de Cerco', s: 7, a: 5, r: 17,
    anim: [[0, 'knbBeamKickOver'], [3, { p: 'knbBeamKickW', gh: 0.3 }, 'o'], [7, { p: 'knbFlyKick', gh: 0.8 }, 'snap'], [12, 'knbFlyKick'], [19, 'knbLand', 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 720], [10, 440], [14, 0]],
    impulse: [[4, -380]],
    hits: [{ f: 7, n: 5, seg: [KNB_LEG_HIP, KNB_HEEL_HIP], pad: 24, dmg: 42, stun: 22, bstun: 13, kb: [360, 0], akb: [360, -200], stop: 5, h: 'mid', fx: 'knbHeavy', sfx: 'knbHeavy' }],
    ev: [[3, 'knbStepDust'], [7, 'knbSwingFx']],
  },
  // KCF: Quebra-Portão (28 + 30 + 80 = 138) — Rolo Cilíndrico de Bronze Entalhado
  KCF: {
    name: 'Quebra-Portão', s: 3, a: 23, r: 24, multi: true,
    anim: [
      [0, 'knbFlyKick'], [1, { p: 'knbBeamKickW', gh: 0.3 }, 'o'], [3, { p: 'knbBronzeStepA', gh: 0.8 }, 'snap'],
      [8, 'knbBeamKickW', 'o'], [12, { p: 'knbBronzeStepB', gh: 0.8 }, 'snap'],
      [17, { p: 'knbRamW', hip: [-20, -56], gh: 0.65, glow: 0.85 }, 'o'], [22, { p: 'knbGateShoulder', gh: 1 }, 'snap'],
      [27, { p: 'knbGateShoulder', hip: [34, -55] }, 'o'], [38, 'knbTollEnd', 'sine'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: KNB_LEG_HIP, pad: 26, dmg: 28, stun: 32, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'knbHeavy', sfx: 'knbHeavy' },
      { f: 12, n: 3, box: [0, -180, 190, 180], dmg: 30, stun: 32, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'knbWave', sfx: 'knbBell' },
      { f: 22, n: 4, box: [-10, -200, 220, 200], dmg: 80, stun: 36, bstun: 16, kb: [1000, -280], akb: [1000, -300], wb: true, stop: 10, h: 'mid', fx: 'knbComboFinale', sfx: 'knbRam', big: 2 },
    ],
    noPush: [4, 23],
    ev: [[1, 'knbComboKcfStart'], [3, 'knbStepRingFx'], [12, 'knbStepRingFx'], [22, 'knbGateCrashFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 600);
      if (!knbCanHold(F, O)) return;
      if (f >= 4 && f <= 21) { knbShove(F, O, 3.2); knbPin(M, F, O, f, 4, 21, 'hitMid'); chaseTo(F, O, 80, 320); }
      if (f >= 20 && f <= 23) F.vx = F.face * 380;
    },
    cancel: ['X'], cw: [26, 46],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Ergue-Escória', s: 5, a: 4, r: 17,
    anim: [[0, 'knbLowKickOver'], [2, { p: 'knbScoopW', gh: 0.25 }, 'o'], [5, { p: 'knbScoop', gh: 0.8 }, 'snap'], [9, 'knbScoop'], [17, 'knbScoopW', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: KNB_LEG_HIP, pad: 25, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'knbWave', sfx: 'knbHeavy' }],
    ev: [[5, 'knbLowWaveFx']],
  },
  // KCD: Fundação (28 + 26 + 26 + 62 = 142) — Campânula de Bronze Invertida
  KCD: {
    name: 'Fundação', s: 3, a: 23, r: 26, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'knbScoop'], [1, { p: 'knbLowKickW', gh: 0.3 }, 'o'], [3, { p: 'knbLowKick', gh: 0.8 }, 'snap'],
      [7, { p: 'knbTuck', gh: 0.4 }, 'o'], [9, 'knbFoundStand', 'sine'],
      [11, { p: 'knbFoundStamp', gh: 0.85 }, 'snap'], [13, 'knbFoundStand', 'o'],
      [15, { p: 'knbFoundStamp', gh: 0.85 }, 'snap'], [18, { p: 'knbCrouch', gh: 0.45 }, 'o'],
      [21, { p: 'knbYokeUp', gh: 1 }, 'snap'], [30, { p: 'knbApex', gh: 0.4 }, 'o'], [42, { p: 'knbFall', gh: 0 }, 'sine'], [52, 'knbFall'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -100, 195, 100], dmg: 28, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -100], stop: 4, h: 'low', fx: 'knbWave', sfx: 'knbHeavy' },
      { f: 11, n: 2, box: [-75, -70, 150, 120], dmg: 26, stun: 32, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 4, h: 'high', fx: 'knbQuake', sfx: 'knbBell' },
      { f: 15, n: 2, box: [-75, -70, 150, 120], dmg: 26, stun: 32, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 4, h: 'high', fx: 'knbQuake', sfx: 'knbBell' },
      { f: 21, n: 4, box: [-95, -90, 190, 150], dmg: 62, stun: 36, bstun: 16, kb: [90, 1000], akb: [90, 1100], gb: true, stop: 10, h: 'high', fx: 'knbComboFinale', sfx: 'knbDeep', big: 2 },
    ],
    noPush: [4, 28],
    ev: [[1, 'knbComboKcdStart'], [3, 'knbLowWaveFx'], [11, 'knbStepRingFx'], [15, 'knbStepRingFx'], [21, 'knbMoldCrackFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 600);
      if (!knbCanHold(F, O)) return;
      if (f >= 4 && f <= 20) knbHoldAt(O, O.x, -16, 0.45, 'knbMoldPinned');
      const fresh = f === 5 || (f > 5 && f <= 9 && F.knbFf !== f - 1 && F.knbFf !== f);
      if (fresh) { F.knbFx0 = F.x; F.knbFy0 = F.y; }
      if (f >= 5 && f <= 9) {
        F.knbFf = f;
        const u = (f - 4) / 5;
        knbGoTo(F, lerp(F.knbFx0, O.x, Ease.sine(u)), lerp(F.knbFy0, -64, u) - Math.sin(Math.PI * u) * 65);
      }
      if (f >= 10 && f <= 20) knbGoTo(F, O.x, f === 11 || f === 15 ? -46 : -64);
      if (f === 21) { F.vy = -940; F.vx = -F.face * 240; }
    },
    cancel: ['X'], cw: [25, 46],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Salto de Contrapeso', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'knbTowerKnee'], [2, { p: 'knbTuck', gh: 0.3 }, 'o'], [6, { p: 'knbAirUpKick', gh: 0.8 }, 'snap'], [10, 'knbAirUpKick'], [18, { p: 'knbFall', gh: 0 }, 'o'], [28, 'knbFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1120, 260); void M; },
    hits: [{ f: 6, n: 4, seg: KNB_LEG_HIP, pad: 25, dmg: 40, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'knbHeavy', sfx: 'knbHeavy' }],
    ev: [[2, 'knbUpArcFx']],
  },
  // KCU: Contrapeso (26 + 24 + 24 + 66 = 140) — Roldana e Contrapeso de Ferro da Fundição
  KCU: {
    name: 'Contrapeso', s: 3, a: 26, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'knbAirUpKick'], [1, { p: 'knbTuck', gh: 0.3 }, 'o'], [3, { p: 'knbTowerKnee', gh: 0.8 }, 'snap'],
      [7, 'knbTuck', 'o'], [9, { p: 'knbAirUpKick', gh: 0.9 }, 'snap'],
      [12, 'knbTuck', 'o'], [15, { p: 'knbAirKick', gh: 0.9 }, 'snap'],
      [20, { p: 'knbAxeDropW', gh: 0.75 }, 'o'], [25, { p: 'knbAxeDrop', gh: 1 }, 'snap'],
      [31, { p: 'knbAxeDrop', ln: 34 }, 'o'], [42, { p: 'knbFall', gh: 0 }, 'sine'], [53, 'knbFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: KNB_LEG_HIP, pad: 28, dmg: 26, stun: 30, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'knbHeavy', sfx: 'knbHeavy' },
      { f: 9, n: 3, box: [-25, -220, 205, 280], dmg: 24, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'knbWave', sfx: 'knbBell' },
      { f: 15, n: 3, box: [-25, -220, 205, 280], dmg: 24, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'knbWave', sfx: 'knbBell' },
      { f: 25, n: 4, box: [-45, -170, 235, 300], dmg: 66, stun: 36, kb: [120, 980], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'knbComboFinale', sfx: 'knbDeep', big: 2 },
    ],
    ev: [[1, 'knbComboKcuStart'], [3, 'knbUpArcFx'], [9, 'knbTowerRingFx'], [15, 'knbTowerRingFx'], [25, 'knbThirdTollFx']],
    script(M, F, O, f) {
      if (!knbCanHold(F, O)) return;
      if (knbCarryFresh(F, f, 4, 17)) F.knbTopY = Math.min(F.y - 250, -290);
      knbCarry(F, O, f, 4, 17, F.knbTopY || -290, 62, -30, 'sine');
      if (f >= 18 && f <= 23) { knbGoTo(F, F.x, (F.knbTopY || -290) - 26); knbHoldAt(O, F.x + F.face * 62, F.y + 12, 0.45, 'knbDeafened'); }
      if (f >= 24 && f <= 29) knbGoTo(F, F.x + F.face * 3, lerp((F.knbTopY || -290) - 26, -10, Ease.i2((f - 23) / 6)));
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Retorno de Bronze', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'knbBellMuleW', turn: 2.5 }, 'i2'], [8, { p: 'knbMule2', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'knbMule2', turn: 3.1 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 620], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [KNB_LEG_HIP, KNB_HEEL_HIP], pad: 26, dmg: 38, stun: 25, bstun: 15, kb: [0, 0], pullTo: 88, stop: 5, h: 'mid', fx: 'knbHeavy', sfx: 'knbHeavy' }],
    ev: [[8, 'knbSwingFx']],
  },
  // KCB: Pêndulo Largo (28 + 24 + 24 + 64 = 140, troca de lado real!) — Carrilhão Circular de 6 Sinos
  KCB: {
    name: 'Pêndulo Largo', s: 3, a: 27, r: 25, multi: true,
    anim: [
      [0, 'ready'], [1, 'knbKickW', 'o'], [3, { p: 'knbKick', gh: 0.8 }, 'snap'],
      [7, { p: 'knbPendulumArc', gh: 0.9 }, 'o'], [13, { p: 'knbPendulumArc', turn: 1, gh: 1 }, 'sine'],
      [18, { p: 'knbLand', turn: 2, gh: 0.5 }, 'o'], [21, { p: 'knbBellMuleW', turn: 2.5, gh: 0.55 }, 'i2'],
      [25, { p: 'knbBellMule', turn: 3, gh: 1, glow: 1 }, 'snap'], [31, { p: 'knbBellMule', turn: 3.12 }],
      [41, { p: 'ready', turn: 4, gh: 0 }, 'o'], [55, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: KNB_LEG_HIP, pad: 25, dmg: 28, stun: 32, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'knbHeavy', sfx: 'knbHeavy' },
      { f: 10, n: 3, box: [-130, -210, 260, 220], dmg: 24, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'knbWave', sfx: 'knbBell' },
      { f: 16, n: 3, box: [-130, -210, 260, 220], dmg: 24, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'knbWave', sfx: 'knbRope' },
      { f: 25, n: 4, box: [-20, -200, 225, 210], dmg: 64, stun: 36, bstun: 16, kb: [980, -300], akb: [980, -320], wb: true, stop: 10, h: 'mid', fx: 'knbComboFinale', sfx: 'knbDeep', big: 2 },
    ],
    noPush: [5, 24],
    ev: [[1, 'knbComboKcbStart'], [3, 'knbStepDust'], [8, 'knbPendulumArcFx'], [25, 'knbThirdTollFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!knbCanHold(F, O)) return;
      knbPin(M, F, O, f, 4, 24, 'knbDeafened');
      knbPendulumThrough(M, F, O, f, 6, 17, 94, 92);
      if (f >= 18 && f <= 24) knbFaceO(F, O);
      if (f >= 22 && f <= 25) F.vx = F.face * 180;
    },
    cancel: ['X'], cw: [29, 49],
  },
});

// Registro final no elenco compilado — todos os 49 golpes estão prontos
CHAR_DEFS.kane = KNB_DEF;
