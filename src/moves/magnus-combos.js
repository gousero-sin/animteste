// Magnus — etapas 2 e os 9 combos fluidos restantes (cada um com peça FXD sólida única em src/fx/magnus-combo.js).
// Total completo: 49 golpes determinísticos.
//   LC  Prensa de Aço (mgnIronVise)      · LCF Trilho Magnético (mgnRailTrack)  · LCD Jaula de Vergalhões (mgnRebarCage)
//   LCU Bobina Celeste (mgnCoilTower)    · LCB Inversão Polar (mgnPolarityLoop) · KC  Turbina de Aço (mgnSteelTurbine)
//   KCF Aríete Maglev (mgnMaglevRam)     · KCD Âncora de Ferro (mgnAnchorDrop)  · KCU Elevador Orbital (mgnOrbitalLift)
//   KCB Tesoura Polar (mgnCompassShear)
'use strict';

function mgnShove(F, O, dx) {
  const lim = mgnLim();
  O.x = clamp(O.x + F.face * dx, -lim, lim);
  O.vx = 0;
}

function mgnThrough(M, F, O, f, f0, f1, gap) {
  if (f < f0 || f > f1) return;
  const fresh = f === f0 || (F.mgnThF !== f - 1 && F.mgnThF !== f);
  F.mgnThF = f;
  if (fresh) {
    const side = sgn(O.x - F.x) || F.face, lim = mgnLim();
    F.mgnPx0 = F.x;
    F.mgnPx1 = clamp(O.x + side * gap, -lim, lim);
  }
  const u = Ease.io((f - f0 + 1) / (f1 - f0 + 1));
  mgnGoTo(F, lerp(F.mgnPx0, F.mgnPx1, u), 0);
  F.noPush = 1;
  if (f === f1) { F.vx = 0; F.noPush = 0; }
  void M;
}

function mgnCarryFresh(F, f, f0, f1) {
  return f >= f0 && f <= f1 && (f === f0 || (F.mgnCf !== f - 1 && F.mgnCf !== f));
}

function mgnCarry(F, O, f, f0, f1, y1, dx, dy, ease) {
  if (f < f0 || f > f1) return;
  if (mgnCarryFresh(F, f, f0, f1)) { F.mgnCy0 = F.y; F.mgnCx0 = F.x; }
  F.mgnCf = f;
  const u = (Ease[ease || 'o'])((f - f0 + 1) / (f1 - f0 + 1));
  mgnGoTo(F, F.mgnCx0, lerp(F.mgnCy0, y1, u));
  mgnHoldAt(O, F.x + F.face * dx, F.y + dy, 0.6, 'mgnHeld');
}

Object.assign(MGN_DEF.poses, mgnPoses({
  // Etapas 2
  mgnStep2: { hip: [26, -76], ln: 30, hd: -12, hF: [60, -14], hB: [-20, 14], fF: [66, 0], fB: [-36, -6], pl: 50, pa: -4, aux: 1, glow: 0.65 },
  mgnLow2: { hip: [20, -52], ln: 40, hd: -10, hF: [56, 20], hB: [-16, 24], fF: [64, 0], fB: [-40, 0], pl: 46, pa: 12, aux: 1, glow: 0.6 },
  mgnAirChase: { hip: [0, -94], ln: -10, hd: -16, hF: [48, -40], hB: [-24, -18], fF: [20, -34], fB: [-14, -18], pl: 46, pa: -50, aux: 1, glow: 0.65 },
  mgnPull2: { hip: [16, -84], ln: 18, hd: -8, hF: [56, -16], hB: [-22, 10], fF: [50, 0], fB: [-34, -4], pl: 46, pa: -12, aux: 4, glow: 0.65 },
  mgnKick2: { hip: [14, -88], ln: -10, hd: -4, hF: [28, -14], hB: [-24, 12], fF: [-18, 0], fB: [80, -44], glow: 0.45 },
  mgnHopKick: { hip: [12, -98], ln: -24, hd: 6, hF: [20, -12], hB: [-30, 8], fF: [90, -56], fB: [32, -36], glow: 0.55 },
  mgnScoopW: { hip: [-8, -62], ln: 22, hd: -4, hF: [30, 14], hB: [-18, 20], fF: [32, 0], fB: [-40, 0] },
  mgnScoop: { hip: [6, -78], ln: -12, hd: -6, hF: [24, -12], hB: [-26, 12], fF: [88, -34], fB: [-24, 0], glow: 0.45 },
  mgnAirKickUp: { hip: [0, -94], ln: -24, hd: -8, hF: [24, -18], hB: [-24, 6], fF: [66, -82], fB: [-8, -20], glow: 0.55 },
  mgnHeel2: { hip: [8, -90], ln: 28, hd: 8, hF: [22, 10], hB: [-14, 16], fF: [24, 0], fB: [-98, -72], glow: 0.55 },
  // Combos fluidos
  mgnRailPushA: { hip: [22, -78], ln: 28, hd: -10, hF: [56, -12], hB: [-20, 14], fF: [60, 0], fB: [-38, -6], pl: 48, pa: -4, aux: 2, glow: 0.8 },
  mgnRailPushB: { hip: [28, -76], ln: 34, hd: -12, hF: [62, -14], hB: [-16, 12], fF: [66, 0], fB: [-36, -6], pl: 54, pa: -4, aux: 1, glow: 0.95 },
  mgnThrowW: { hip: [-12, -84], ln: -10, hd: -4, hF: [16, -8], hB: [-30, 12], fF: [34, 0], fB: [-44, 0], pl: 36, pa: 14, aux: 4, glow: 0.85 },
  mgnThrow: { hip: [26, -78], ln: 34, hd: -12, hF: [62, -18], hB: [-18, 12], fF: [68, 0], fB: [-38, -6], pl: 58, pa: -14, aux: 2, glow: 1 },
  mgnCageHold: { hip: [8, -72], ln: 26, hd: 8, hF: [44, 14], hB: [28, 16], fF: [46, 0], fB: [-36, 0], pl: 42, pa: 28, aux: 4, glow: 0.9 },
  mgnCoilUp: { hip: [0, -96], ln: -8, hd: -22, hF: [40, -52], hB: [-34, -36], fF: [12, -26], fB: [-12, -16], pl: 48, pa: -82, aux: 4, glow: 1 },
  mgnCoilDrop: { hip: [0, -86], ln: 42, hd: 14, hF: [48, 30], hB: [-12, 24], fF: [-22, -36], fB: [-38, -24], pl: 52, pa: 58, aux: 2, glow: 1 },
  mgnVault: { hip: [-4, -96], ln: -14, hd: 6, hF: [44, -26], hB: [-34, -18], fF: [24, -32], fB: [-20, -20], pl: 40, pa: -28, aux: 4, glow: 0.95 },
  mgnTurbineA: { hip: [6, -84], ln: -12, hd: 4, hF: [28, -14], hB: [-24, 10], fF: [82, -28], fB: [-24, 0], glow: 0.65 },
  mgnTurbineB: { hip: [8, -84], ln: -14, hd: 4, hF: [26, -12], hB: [-26, 10], fF: [-22, 0], fB: [84, -32], glow: 0.8 },
  mgnRamW: { hip: [-14, -76], ln: -8, hd: 4, hF: [16, -6], hB: [-28, 14], fF: [32, 0], fB: [-44, 0], pl: 32, pa: -12, aux: 3, glow: 0.7 },
  mgnRam: { hip: [30, -72], ln: 36, hd: -8, hF: [42, -8], hB: [-22, 16], fF: [68, 0], fB: [-38, -8], pl: 52, pa: -4, aux: 3, glow: 1 },
  mgnAnchorLift: { hip: [8, -90], ln: -12, hd: -14, hF: [48, -40], hB: [-28, -22], fF: [40, 0], fB: [-32, 0], pl: 46, pa: -60, aux: 4, glow: 0.9 },
  mgnStompW: { hip: [0, -96], ln: -14, hd: 4, hF: [30, -22], hB: [-24, 4], fF: [28, -66], fB: [-20, 0], glow: 0.75 },
  mgnStomp: { hip: [16, -68], ln: 28, hd: 10, hF: [32, 12], hB: [-22, 14], fF: [64, 0], fB: [-34, 0], glow: 1 },
  mgnOrbitDrop: { hip: [0, -88], ln: 32, hd: 12, hF: [30, -14], hB: [-22, -8], fF: [56, 22], fB: [38, 18], glow: 1 },
  mgnCapeSpin: { hip: [0, -74], ln: 22, hd: -6, hF: [44, -10], hB: [-36, 8], fF: [38, 0], fB: [-40, -6], pl: 38, pa: -8, aux: 4, glow: 0.8 },
}));

Object.assign(MOVES.magnus, {
  // ================= leve → : Trilho Magnético (FXD.mgnRailTrack) =================
  LF2: {
    name: 'Segunda Estaca', s: 6, a: 3, r: 15,
    anim: [[0, 'mgnStep'], [2, 'mgnStepW', 'o'], [6, { p: 'mgnStep2', gh: 0.75 }, 'snap'], [9, 'mgnStepOver', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 620], [7, 220], [10, 0]],
    hits: [{ f: 6, n: 3, seg: MGN_REACH, pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [195, 0], stop: 4, h: 'mid', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true }],
    ev: [[2, 'mgnStepFx'], [6, 'mgnThrustFx']],
  },
  LCF: {
    name: 'Trilho Magnético', s: 3, a: 24, r: 23, multi: true,
    anim: [
      [0, 'mgnStep2'], [1, 'mgnStepW', 'o'], [3, { p: 'mgnRailPushA', gh: 0.75 }, 'snap'], [6, 'mgnStepW', 'o'],
      [9, { p: 'mgnRailPushB', gh: 0.85 }, 'snap'], [12, 'mgnRailPushA', 'o'], [15, { p: 'mgnRailPushB', gh: 0.9 }, 'snap'],
      [19, 'mgnThrowW', 'o'], [23, { p: 'mgnThrow', gh: 1 }, 'snap'], [28, { p: 'mgnLanceOver', gh: 0.35 }, 'o'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MGN_REACH, pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [30, 0], stop: 3, h: 'mid', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true },
      { f: 9, n: 3, box: [0, -180, 200, 180], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'mgnPulse', sfx: 'mgnRail', mgnMag: true },
      { f: 15, n: 3, box: [0, -180, 200, 180], dmg: 20, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'mgnPulse', sfx: 'mgnRail', mgnMag: true },
      { f: 23, n: 4, box: [-10, -190, 225, 190], dmg: 66, stun: 36, bstun: 16, kb: [960, -280], akb: [960, -300], wb: true, stop: 10, h: 'mid', fx: 'mgnPolarBurst', sfx: 'mgnPolarBurst', big: 2, mgnMag: true },
    ],
    noPush: [4, 25],
    ev: [[2, 'mgnComboLCF'], [9, 'mgnRailStepFx'], [15, 'mgnRailStepFx'], [23, 'mgnLCFFireFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 580);
      if (!mgnCanHold(F, O)) return;
      if (f >= 4 && f <= 21) { mgnShove(F, O, 4.5); mgnPin(M, F, O, f, 4, 21, 'mgnHeld'); chaseTo(F, O, 82, 440); }
    },
    cancel: ['X'], cw: [27, 45],
  },

  // ================= leve ↓ : Jaula de Vergalhões (FXD.mgnRebarCage) =================
  LD2: {
    name: 'Lâmina Rasteira', s: 6, a: 3, r: 15,
    anim: [[0, 'mgnLow'], [3, 'mgnLowW', 'o'], [6, { p: 'mgnLow2', gh: 0.75 }, 'snap'], [9, 'mgnLow', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 290], [7, 0]],
    hits: [{ f: 6, n: 3, seg: MGN_REACH, pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true }],
    ev: [[6, 'mgnSweepFx']],
  },
  LCD: {
    name: 'Jaula de Vergalhões', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'mgnLow2'], [1, 'mgnLowW', 'o'], [3, { p: 'mgnLow2', gh: 0.8 }, 'snap'], [8, 'mgnCageHold', 'o'],
      [11, { p: 'mgnVise1', gh: 0.75 }, 'snap'], [15, 'mgnCageHold', 'o'], [18, { p: 'mgnVise2', gh: 0.85 }, 'snap'],
      [21, 'mgnSlamFloorW', 'o'], [26, { p: 'mgnSlamFloor', gh: 1, sq: 0.88 }, 'snap'], [31, { p: 'mgnSlamFloor', sq: 1, gh: 0.35 }, 'o'],
      [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 4, box: [0, -95, 205, 95], dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true },
      { f: 11, n: 3, box: [-30, -140, 215, 140], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true },
      { f: 18, n: 3, box: [-30, -140, 215, 140], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true },
      { f: 26, n: 4, box: [-30, -185, 225, 190], dmg: 60, stun: 38, bstun: 16, kb: [120, 960], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'mgnPolarBurst', sfx: 'mgnPolarBurst', big: 2, mgnMag: true },
    ],
    noPush: [3, 28],
    ev: [[2, 'mgnComboLCD'], [11, 'mgnLCDStep', { step: 1 }], [18, 'mgnLCDStep', { step: 2 }], [26, 'mgnLCDCrushFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 78, 560);
      if (!mgnCanHold(F, O)) return;
      if (f >= 4 && f <= 25) { mgnHoldAt(O, F.x + F.face * 76, -24, 0.45, 'mgnCrushed'); F.vx = 0; }
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= leve ↑ : Bobina Celeste (FXD.mgnCoilTower) =================
  LU2: {
    name: 'Ascensão Magnética', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'mgnCutTop'], [2, 'mgnCrouch', 'o'], [4, { p: 'mgnRise', gh: 0.5 }, 'o'], [7, { p: 'mgnAirChase', gh: 0.8 }, 'snap'], [11, 'mgnAirChase'], [20, 'mgnFall', 'sine'], [30, 'mgnFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -800, 440);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: MGN_REACH, pad: 24, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true }],
    ev: [[7, 'mgnSwipeFx']],
  },
  LCU: {
    name: 'Bobina Celeste', s: 3, a: 25, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'mgnAirChase'], [1, 'mgnAirJabW', 'o'], [3, { p: 'mgnCoilUp', gh: 0.85 }, 'snap'], [13, { p: 'mgnCoilUp', gh: 0.9, ln: -14 }, 'sine'],
      [18, { p: 'mgnDiveW', gh: 0.75 }, 'o'], [24, { p: 'mgnDiveW', hd: -18, glow: 1 }, 'sine'],
      [26, { p: 'mgnCoilDrop', gh: 1 }, 'snap'], [32, 'mgnCoilDrop'], [42, 'mgnFall', 'sine'], [52, 'mgnFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: MGN_REACH, pad: 28, dmg: 22, stun: 30, kb: [20, -300], akb: [20, -300], stop: 3, h: 'mid', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true },
      { f: 8, n: 3, box: [-30, -210, 200, 260], dmg: 20, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'mgnPulse', sfx: 'mgnVortex', mgnMag: true },
      { f: 13, n: 3, box: [-30, -210, 200, 260], dmg: 20, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'mgnPulse', sfx: 'mgnSteel', mgnMag: true },
      { f: 26, n: 4, box: [-50, -180, 240, 300], dmg: 62, stun: 36, kb: [130, 960], akb: [130, 1120], gb: true, stop: 10, h: 'high', fx: 'mgnPolarBurst', sfx: 'mgnPolarBurst', big: 2, mgnMag: true },
    ],
    ev: [[2, 'mgnComboLCU'], [18, 'mgnGlintFx'], [26, 'mgnLCUDropFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 64, 520);
      if (!mgnCanHold(F, O)) return;
      if (mgnCarryFresh(F, f, 4, 15)) F.mgnTopY = Math.min(F.y - 280, -320);
      mgnCarry(F, O, f, 4, 15, F.mgnTopY || -320, 64, -44, 'o');
      if (f >= 16 && f <= 23) {
        mgnGoTo(F, F.x, (F.mgnTopY || -320) - 30 * Math.sin(Math.PI * (f - 15) / 8));
        mgnHoldAt(O, F.x + F.face * 64, F.y + 20, 0.35, 'mgnHeld');
      }
      if (f >= 24 && f <= 30) {
        const u = (f - 23) / 7;
        mgnGoTo(F, F.x + F.face * 3, lerp((F.mgnTopY || -320) - 16, -10, Ease.i2(u)));
        if (f <= 25) mgnHoldAt(O, F.x + F.face * 62, Math.min(-2, F.y + 54), 0.5, 'airHit');
      }
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= leve ← : Inversão Polar (FXD.mgnPolarityLoop) =================
  LB2: {
    name: 'Atração de Retorno', s: 8, a: 4, r: 17,
    anim: [[0, 'mgnRetreat'], [3, 'mgnBackW', 'o'], [8, { p: 'mgnPull2', gh: 0.8 }, 'snap'], [12, 'mgnPull2'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 540], [8, 140], [10, 0], [14, -90], [18, 0]],
    hits: [{ f: 8, n: 4, seg: MGN_REACH, pad: 22, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'mgnPulse', sfx: 'mgnPull', mgnMag: true }],
    ev: [[8, 'mgnPullFx']],
  },
  LCB: {
    name: 'Inversão Polar', s: 3, a: 27, r: 24, multi: true,
    anim: [
      [0, 'mgnPull2'], [1, 'mgnBackW', 'o'], [3, { p: 'mgnPull2', gh: 0.85 }, 'snap'],
      [7, { p: 'mgnPull2', ln: 22, gh: 0.7 }, 'sine'], [12, { p: 'mgnVault', turn: 1.0, gh: 0.9 }, 'l'],
      [17, { p: 'mgnVault', turn: 1.65, gh: 0.9 }, 'l'], [21, { p: 'mgnThrowW', turn: 2, gh: 0.5 }, 'o'],
      [25, { p: 'mgnThrow', turn: 2, gh: 1 }, 'snap'], [30, { p: 'mgnLanceOver', turn: 2, gh: 0.35 }, 'o'],
      [54, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MGN_REACH, pad: 24, dmg: 22, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'mgnPulse', sfx: 'mgnPull', mgnMag: true },
      { f: 10, n: 3, box: [-80, -200, 240, 210], dmg: 18, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true },
      { f: 17, n: 3, box: [-80, -200, 240, 210], dmg: 18, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'mgnPulse', sfx: 'mgnSteel', mgnMag: true },
      { f: 25, n: 4, box: [-20, -200, 230, 205], dmg: 64, stun: 36, bstun: 16, kb: [960, -270], akb: [960, -290], wb: true, stop: 10, h: 'mid', fx: 'mgnPolarBurst', sfx: 'mgnPolarBurst', big: 2, mgnMag: true },
    ],
    noPush: [4, 24],
    ev: [[2, 'mgnComboLCB'], [25, 'mgnHurlFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!mgnCanHold(F, O)) return;
      if (f >= 4 && f <= 6) mgnPin(M, F, O, f, 4, 6, 'mgnHeld');
      if (f === 7) {
        const lim = mgnLim(), d = clamp(Math.abs(O.x - F.x) / 2, 54, 78);
        F.mgnCx = clamp((F.x + O.x) / 2, -lim + d, lim - d);
        F.mgnCd = d;
        F.mgnCs = sgn(F.x - O.x) || -F.face;
      }
      if (f >= 7 && f <= 20 && F.mgnCs) {
        const u = Ease.io((f - 6) / 14), a = Math.PI * u, c = Math.cos(a), h = Math.sin(a) * 76;
        mgnGoTo(F, F.mgnCx + F.mgnCs * c * F.mgnCd, -h * 0.45);
        F.noPush = 1;
        mgnHoldAt(O, F.mgnCx - F.mgnCs * c * F.mgnCd, -16 - h * 0.85, 0.65, 'cineSpin');
        if (Math.abs(O.x - F.x) > 8) mgnFaceO(F, O);
      }
      if (f >= 21 && f <= 24) {
        mgnFaceO(F, O);
        mgnHoldAt(O, F.x + F.face * 76, -34, 0.55, 'airHit');
      }
    },
    cancel: ['X'], cw: [29, 49],
  },

  // ================= chute parado : Turbina de Aço (FXD.mgnSteelTurbine) =================
  K2: {
    name: 'Segundo Impacto', s: 7, a: 4, r: 17,
    anim: [[0, 'mgnKick'], [3, 'mgnKickW', 'o'], [7, { p: 'mgnKick2', gh: 0.7 }, 'snap'], [11, 'mgnKickOver', 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 320], [8, 130], [11, 0]],
    hits: [{ f: 7, n: 4, seg: MGN_BACK_BOOT, pad: 22, dmg: 38, stun: 23, bstun: 13, kb: [320, 0], stop: 5, h: 'mid', fx: 'mgnBoot', sfx: 'mgnBoot' }],
    ev: [[7, 'mgnBootFx']],
  },
  KC: {
    name: 'Turbina de Aço', s: 3, a: 25, r: 22, multi: true,
    anim: [
      [0, 'mgnKick2'], [1, 'mgnKickW', 'o'], [3, { p: 'mgnTurbineA', gh: 0.8 }, 'snap'], [6, 'mgnKickW', 'o'],
      [8, { p: 'mgnTurbineB', gh: 0.8 }, 'snap'], [11, 'mgnKickW', 'o'], [13, { p: 'mgnTurbineA', gh: 0.85 }, 'snap'],
      [16, 'mgnKickW', 'o'], [18, { p: 'mgnTurbineB', gh: 0.9 }, 'snap'],
      [21, 'mgnStepKickW', 'o'], [24, { p: 'mgnStepKick', gh: 1, glow: 0.95 }, 'snap'], [29, { p: 'mgnKickOver', gh: 0.3 }, 'o'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MGN_BOOT, pad: 24, dmg: 18, stun: 26, bstun: 10, kb: [20, 0], stop: 3, h: 'mid', fx: 'mgnBoot', sfx: 'mgnBoot' },
      { f: 8, n: 3, box: [0, -175, 185, 175], dmg: 18, stun: 26, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true },
      { f: 13, n: 3, box: [0, -175, 185, 175], dmg: 20, stun: 26, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'mgnBoot', sfx: 'mgnBoot' },
      { f: 18, n: 3, box: [0, -175, 185, 175], dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true },
      { f: 24, n: 4, seg: MGN_BOOT, pad: 28, dmg: 58, stun: 36, bstun: 16, kb: [940, -320], akb: [940, -340], wb: true, stop: 10, h: 'mid', fx: 'mgnPolarBurst', sfx: 'mgnPolarBurst', big: 2 },
    ],
    noPush: [4, 23],
    ev: [[1, 'mgnComboKC'], [3, 'mgnKCSpin', { side: 0 }], [8, 'mgnKCSpin', { side: 1 }], [13, 'mgnKCSpin', { side: 0 }], [18, 'mgnKCSpin', { side: 1 }], [24, 'mgnHurlFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!mgnCanHold(F, O)) return;
      mgnPin(M, F, O, f, 4, 23, 'mgnHeld');
      if (f >= 4 && f <= 21) chaseTo(F, O, 78, 240);
      if (f >= 22 && f <= 25) F.vx = F.face * 240;
    },
    cancel: ['X'], cw: [28, 46],
  },

  // ================= chute → : Aríete Maglev (FXD.mgnMaglevRam) =================
  KF2: {
    name: 'Salto Blindado', s: 7, a: 5, r: 18,
    anim: [[0, 'mgnStepKick'], [3, 'mgnStepKickW', 'o'], [7, { p: 'mgnHopKick', gh: 0.8 }, 'snap'], [12, 'mgnHopKick'], [19, 'mgnLand', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 720], [10, 460], [14, 0]],
    impulse: [[4, -400]],
    hits: [{ f: 7, n: 5, seg: [MGN_BOOT, MGN_BACK_BOOT], pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [370, 0], akb: [370, -200], stop: 5, h: 'mid', fx: 'mgnBoot', sfx: 'mgnBoot' }],
    ev: [[3, 'mgnStepFx'], [7, 'mgnBootFx']],
  },
  KCF: {
    name: 'Aríete Maglev', s: 3, a: 25, r: 23, multi: true,
    anim: [
      [0, 'mgnHopKick'], [1, 'mgnStepKickW', 'o'], [3, { p: 'mgnTurbineA', gh: 0.8 }, 'snap'], [7, 'mgnStepKickW', 'o'],
      [10, { p: 'mgnTurbineB', gh: 0.85 }, 'snap'], [14, 'mgnStepKickW', 'o'], [16, { p: 'mgnTurbineA', gh: 0.9 }, 'snap'],
      [19, 'mgnRamW', 'o'], [23, { p: 'mgnRam', gh: 1 }, 'snap'], [29, 'mgnRam'], [51, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MGN_BOOT, pad: 26, dmg: 26, stun: 30, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'mgnBoot', sfx: 'mgnBoot' },
      { f: 10, n: 3, box: [0, -180, 195, 180], dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'mgnBoot', sfx: 'mgnBoot' },
      { f: 16, n: 3, box: [0, -180, 195, 180], dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'mgnPulse', sfx: 'mgnSteel', mgnMag: true },
      { f: 23, n: 4, box: [-10, -195, 225, 195], dmg: 66, stun: 36, bstun: 16, kb: [1000, -280], akb: [1000, -300], wb: true, stop: 10, h: 'mid', fx: 'mgnPolarBurst', sfx: 'mgnPolarBurst', big: 2, mgnMag: true },
    ],
    noPush: [4, 24],
    ev: [[2, 'mgnComboKCF'], [10, 'mgnRailStepFx'], [16, 'mgnRailStepFx'], [23, 'mgnHurlFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 620);
      if (!mgnCanHold(F, O)) return;
      if (f >= 4 && f <= 21) { mgnShove(F, O, 4.0); mgnPin(M, F, O, f, 4, 21, 'mgnHeld'); chaseTo(F, O, 80, 380); }
      if (f >= 21 && f <= 24) F.vx = F.face * 340;
    },
    cancel: ['X'], cw: [27, 46],
  },

  // ================= chute ↓ : Âncora de Ferro (FXD.mgnAnchorDrop) =================
  KD2: {
    name: 'Gancho Blindado', s: 5, a: 4, r: 17,
    anim: [[0, 'mgnSweep'], [2, 'mgnScoopW', 'o'], [5, { p: 'mgnScoop', gh: 0.8 }, 'snap'], [9, 'mgnScoop'], [16, 'mgnScoopW', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: MGN_BOOT, pad: 24, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'mgnBoot', sfx: 'mgnBoot' }],
    ev: [[5, 'mgnBootFx']],
  },
  KCD: {
    name: 'Âncora de Ferro', s: 3, a: 24, r: 23, multi: true,
    anim: [
      [0, 'mgnScoop'], [1, 'mgnSweepW', 'o'], [3, { p: 'mgnSweep', gh: 0.8 }, 'snap'],
      [8, 'mgnBackW', 'o'], [11, { p: 'mgnAnchorLift', gh: 0.85 }, 'snap'], [15, 'mgnAnchorLift'],
      [18, 'mgnStompW', 'o'], [22, { p: 'mgnStomp', gh: 1, sq: 0.88 }, 'snap'], [28, { p: 'mgnStomp', sq: 1 }], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -95, 195, 95], dmg: 26, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -80], stop: 4, h: 'low', fx: 'mgnBoot', sfx: 'mgnBoot' },
      { f: 11, n: 3, box: [-20, -180, 210, 180], dmg: 24, stun: 32, bstun: 10, kb: [0, -320], akb: [0, -320], stop: 4, h: 'mid', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true },
      { f: 16, n: 2, box: [-20, -210, 210, 210], dmg: 22, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true },
      { f: 22, n: 4, box: [-30, -210, 225, 220], dmg: 64, stun: 38, bstun: 16, kb: [100, 980], akb: [100, 1120], gb: true, stop: 10, h: 'high', fx: 'mgnPolarBurst', sfx: 'mgnPolarBurst', big: 2, mgnMag: true },
    ],
    noPush: [4, 26],
    ev: [[2, 'mgnComboKCD'], [11, 'mgnPullFx'], [22, 'mgnQuakeFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 600);
      if (!mgnCanHold(F, O)) return;
      if (f >= 4 && f <= 10) mgnHoldAt(O, F.x + F.face * 74, -24, 0.45, 'mgnCrushed');
      if (f >= 11 && f <= 21) mgnHoldAt(O, F.x + F.face * 72, lerp(-36, -120, Ease.o(Math.min(1, (f - 10) / 8))), 0.5, 'mgnHeld');
      if (f >= 4 && f <= 21) F.vx = 0;
    },
    cancel: ['X'], cw: [26, 45],
  },

  // ================= chute ↑ : Elevador Orbital (FXD.mgnOrbitalLift) =================
  KU2: {
    name: 'Salto Magnético', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'mgnApex'], [2, 'mgnTuck', 'o'], [6, { p: 'mgnAirKickUp', gh: 0.8 }, 'snap'], [10, 'mgnAirKickUp'], [18, 'mgnFall', 'o'], [28, 'mgnFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1140, 260); },
    hits: [{ f: 6, n: 4, seg: MGN_BOOT, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'mgnBoot', sfx: 'mgnBoot' }],
    ev: [[6, 'mgnBootFx']],
  },
  KCU: {
    name: 'Elevador Orbital', s: 3, a: 26, r: 23, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'mgnAirKickUp'], [1, 'mgnTuck', 'o'], [3, { p: 'mgnKnee', gh: 0.8 }, 'snap'], [7, 'mgnTuck', 'o'],
      [10, { p: 'mgnAirKickUp', gh: 0.85 }, 'snap'], [14, 'mgnAirJabW', 'o'], [17, { p: 'mgnAirJab', gh: 0.9 }, 'snap'],
      [21, 'mgnAirStompW', 'o'], [25, { p: 'mgnOrbitDrop', gh: 1 }, 'snap'], [31, 'mgnOrbitDrop'], [41, 'mgnFall', 'sine'], [52, 'mgnFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: MGN_BOOT, pad: 28, dmg: 24, stun: 30, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'mgnBoot', sfx: 'mgnBoot' },
      { f: 10, n: 3, box: [-20, -220, 200, 270], dmg: 22, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'mgnBoot', sfx: 'mgnBoot' },
      { f: 17, n: 3, box: [-20, -220, 210, 270], dmg: 24, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true },
      { f: 25, n: 4, box: [-40, -180, 235, 300], dmg: 68, stun: 36, kb: [140, 980], akb: [140, 1120], gb: true, stop: 10, h: 'high', fx: 'mgnPolarBurst', sfx: 'mgnPolarBurst', big: 2, mgnMag: true },
    ],
    ev: [[2, 'mgnComboKCU'], [10, 'mgnBootFx'], [17, 'mgnSwipeFx'], [25, 'mgnLCUDropFx']],
    script(M, F, O, f) {
      if (!mgnCanHold(F, O)) return;
      if (mgnCarryFresh(F, f, 4, 18)) F.mgnTopY = Math.min(F.y - 260, -300);
      mgnCarry(F, O, f, 4, 18, F.mgnTopY || -300, 64, -30, 'sine');
      if (f >= 19 && f <= 24) {
        mgnGoTo(F, F.x, (F.mgnTopY || -300) - 24);
        mgnHoldAt(O, F.x + F.face * 64, F.y + 12, 0.4, 'mgnHeld');
      }
      if (f >= 25 && f <= 30) mgnGoTo(F, F.x + F.face * 2, lerp((F.mgnTopY || -300) - 24, -10, Ease.i2((f - 24) / 6)));
    },
    cancel: ['X'], cw: [30, 47],
  },

  // ================= chute ← : Tesoura Polar (FXD.mgnCompassShear) =================
  KB2: {
    name: 'Retorno Giratório', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'mgnHeelW', turn: 2.5 }, 'i2'], [8, { p: 'mgnHeel2', turn: 3, gh: 0.75 }, 'snap'], [12, { p: 'mgnHeel2', turn: 3.1 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 600], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [MGN_BOOT, MGN_BACK_BOOT], pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'mgnBoot', sfx: 'mgnBoot' }],
    ev: [[8, 'mgnBootFx']],
  },
  KCB: {
    name: 'Tesoura Polar', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, 'mgnKickW', 'o'], [3, { p: 'mgnKick', gh: 0.8 }, 'snap'],
      [6, { p: 'mgnCapeSpin', turn: 0.4, gh: 0.65 }, 'o'], [10, { p: 'mgnCapeSpin', turn: 1.0, gh: 0.9 }, 'l'],
      [14, { p: 'mgnCapeSpin', turn: 1.6, gh: 0.9 }, 'l'], [18, { p: 'mgnCapeSpin', turn: 2.2, gh: 0.7 }, 'o'],
      [21, { p: 'mgnHeelW', turn: 2.5, gh: 0.5 }, 'i2'], [24, { p: 'mgnHeel', turn: 3, gh: 1, glow: 1 }, 'snap'],
      [30, { p: 'mgnHeel', turn: 3.1 }], [40, { p: 'ready', turn: 4, gh: 0 }, 'o'], [52, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MGN_BOOT, pad: 24, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'mgnBoot', sfx: 'mgnBoot' },
      { f: 9, n: 3, box: [-130, -200, 260, 200], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true },
      { f: 15, n: 3, box: [-130, -200, 260, 200], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'mgnPulse', sfx: 'mgnVortex', mgnMag: true },
      { f: 24, n: 4, box: [-20, -205, 230, 205], dmg: 68, stun: 36, bstun: 16, kb: [980, -290], akb: [980, -310], wb: true, stop: 10, h: 'mid', fx: 'mgnPolarBurst', sfx: 'mgnPolarBurst', big: 2 },
    ],
    noPush: [4, 23],
    ev: [[2, 'mgnComboKCB'], [24, 'mgnHurlFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!mgnCanHold(F, O)) return;
      mgnPin(M, F, O, f, 4, 23, 'cineSpin');
      mgnThrough(M, F, O, f, 6, 17, 94);
      if (f >= 18 && f <= 23) mgnFaceO(F, O);
      if (f >= 21 && f <= 24) F.vx = F.face * 150;
    },
    cancel: ['X'], cw: [28, 48],
  },
});
