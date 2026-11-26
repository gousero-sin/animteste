// Samael / Lúcifer — 9 etapas 2 (LF2, LD2, LU2, LB2, K2, KF2, KD2, KU2, KB2) e os 9 combos fluidos restantes
// (LCF, LCD, LCU, LCB, KC, KCF, KCD, KCU, KCB), fechando exatamente 50 golpes!
// Combos fluidos (peças FXD únicas em src/fx/samael-combo.js):
//   LC  Sinfonia da Alva (smlChoirBlade)     · LCF Investida do Querubim (smlGoldenCarpet)
//   LCD Sentença da Estrela (smlMorningstarSeal) · LCU Escada do Paraíso (smlJacobLadder)
//   LCB Valsa de Gala (smlChandelierSpin)    · KC  Dança das Asas (smlWingTempest)
//   KCF Corredor de Fogo (smlHellChariot)    · KCD Selo do Trono (smlThronePillar)
//   KCU Ascensão do Caído (smlSeraphGeyser)  · KCB Eclipse da Manhã (smlEclipseRing)
'use strict';

function smlShove(F, O, dx) {
  const lim = smlLim();
  O.x = clamp(O.x + F.face * dx, -lim, lim);
  O.vx = 0;
}

function smlThrough(M, F, O, f, f0, f1, gap) {
  if (f < f0 || f > f1) return;
  const fresh = f === f0 || (F.smlThF !== f - 1 && F.smlThF !== f);
  F.smlThF = f;
  if (fresh) {
    const side = sgn(O.x - F.x) || F.face, lim = smlLim();
    F.smlPx0 = F.x;
    F.smlPx1 = clamp(O.x + side * gap, -lim, lim);
  }
  const u = Ease.io((f - f0 + 1) / (f1 - f0 + 1));
  smlGoTo(F, lerp(F.smlPx0, F.smlPx1, u), 0);
  F.noPush = 1;
  if (f === f1) { F.vx = 0; F.noPush = 0; }
  void M;
}

function smlCarryFresh(F, f, f0, f1) {
  return f >= f0 && f <= f1 && (f === f0 || (F.smlCf !== f - 1 && F.smlCf !== f));
}

function smlCarry(F, O, f, f0, f1, y1, dx, dy, ease) {
  if (f < f0 || f > f1) return;
  if (smlCarryFresh(F, f, f0, f1)) { F.smlCy0 = F.y; F.smlCx0 = F.x; }
  F.smlCf = f;
  const u = (Ease[ease || 'o'])((f - f0 + 1) / (f1 - f0 + 1));
  smlGoTo(F, F.smlCx0, lerp(F.smlCy0, y1, u));
  smlHoldAt(O, F.x + F.face * dx, F.y + dy, 0.6, 'smlHeld');
}

Object.assign(CHAR_DEFS.samael.poses, smlPoses({
  // Etapas 2
  smlStep2: { hip: [28, -70], ln: 32, hd: -12, hF: [62, -6], hB: [-40, 14], fF: [66, 0], fB: [-38, -6], pl: 92, pa: -4, aux: 1, nk: 1, glow: 0.65 },
  smlLow2: { hip: [20, -48], ln: 42, hd: -12, hF: [56, 22], hB: [-30, 26], fF: [64, 0], fB: [-44, 0], pl: 82, pa: 14, aux: 2, nk: 0.8, glow: 0.6 },
  smlAirChase: { hip: [0, -94], ln: -12, hd: -18, hF: [50, -36], hB: [-32, -16], fF: [22, -38], fB: [-14, -20], pl: 86, pa: -52, aux: 2, nk: 1, glow: 0.65 },
  smlPullBack: { hip: [16, -74], ln: 20, hd: -8, hF: [56, -10], hB: [-28, 12], fF: [52, 0], fB: [-36, -4], pl: 74, pa: -8, aux: 3, nk: 1, glow: 0.65 },
  smlKick2: { hip: [14, -86], ln: -10, hd: -4, hF: [26, -8], hB: [-24, 14], fF: [-18, 0], fB: [82, -46], nk: 0.7 },
  smlHopKick: { hip: [12, -96], ln: -24, hd: 6, hF: [18, -10], hB: [-32, 8], fF: [92, -58], fB: [34, -38], nk: 1 },
  smlScoopW: { hip: [-8, -58], ln: 24, hd: -6, hF: [30, 18], hB: [-18, 24], fF: [34, 0], fB: [-42, 0] },
  smlScoop: { hip: [6, -74], ln: -14, hd: -6, hF: [24, -8], hB: [-28, 14], fF: [90, -34], fB: [-24, 0], nk: 0.8 },
  smlAirKickUp: { hip: [0, -94], ln: -26, hd: -10, hF: [22, -14], hB: [-26, 8], fF: [66, -84], fB: [-8, -20], nk: 1 },
  smlHeel2: { hip: [8, -88], ln: 30, hd: 10, hF: [22, 10], hB: [-24, 16], fF: [24, 0], fB: [-100, -74], nk: 1 },
  // Combos fluidos
  smlDriveA: { hip: [22, -70], ln: 30, hd: -10, hF: [58, -4], hB: [-36, 14], fF: [62, 0], fB: [-40, -6], pl: 88, pa: -2, aux: 1, nk: 1, glow: 0.8 },
  smlDriveB: { hip: [28, -66], ln: 34, hd: -12, hF: [62, -6], hB: [-40, 12], fF: [66, 0], fB: [-38, -6], pl: 104, pa: -4, aux: 1, nk: 1, glow: 0.95 },
  smlHurlW: { hip: [-12, -76], ln: -10, hd: -4, hF: [12, 8], hB: [-24, 20], fF: [36, 0], fB: [-44, 0], pl: 62, pa: 22, aux: 4, nk: 1, glow: 0.85 },
  smlHurl: { hip: [26, -68], ln: 34, hd: -12, hF: [62, -14], hB: [-38, 8], fF: [68, 0], fB: [-40, -6], pl: 136, pa: -12, aux: 4, nk: 1, glow: 1 },
  smlSealHold: { hip: [8, -64], ln: 28, hd: 10, hF: [46, 20], hB: [-28, -24], fF: [48, 0], fB: [-38, 0], pl: 74, pa: 42, aux: 3, nk: 1, glow: 0.9 },
  smlLadderUp: { hip: [0, -96], ln: -10, hd: -24, hF: [38, -54], hB: [-34, -36], fF: [14, -28], fB: [-12, -16], pl: 94, pa: -80, aux: 4, nk: 1, glow: 0.95 },
  smlLadderDown: { hip: [0, -84], ln: 44, hd: 14, hF: [52, 30], hB: [-26, -16], fF: [-22, -38], fB: [-38, -26], pl: 112, pa: 58, aux: 4, nk: 1, glow: 1 },
  smlWaltzVault: { hip: [-4, -94], ln: -16, hd: 8, hF: [46, -24], hB: [-36, -12], fF: [26, -34], fB: [-20, -20], pl: 68, pa: -30, aux: 3, nk: 1, glow: 0.95 },
  smlFlurryA: { hip: [6, -80], ln: -14, hd: 4, hF: [26, -10], hB: [-28, 12], fF: [82, -30], fB: [-24, 0], nk: 1, glow: 0.65 },
  smlFlurryB: { hip: [8, -80], ln: -16, hd: 4, hF: [24, -8], hB: [-30, 12], fF: [-22, 0], fB: [84, -34], nk: 1, glow: 0.8 },
  smlChariotW: { hip: [-16, -72], ln: -10, hd: 6, hF: [10, 10], hB: [-26, 18], fF: [32, 0], fB: [-46, 0], nk: 1, glow: 0.7 },
  smlChariot: { hip: [30, -64], ln: 38, hd: -8, hF: [32, 16], hB: [-36, 18], fF: [70, 0], fB: [-38, -8], pl: 90, pa: -4, aux: 3, nk: 1, glow: 1 },
  smlHoist: { hip: [8, -88], ln: -12, hd: -14, hF: [48, -38], hB: [-28, -16], fF: [42, 0], fB: [-34, 0], pl: 80, pa: -56, aux: 2, nk: 1, glow: 0.85 },
  smlCrushW: { hip: [0, -94], ln: -16, hd: 4, hF: [30, -18], hB: [-22, 4], fF: [30, -68], fB: [-20, 0], nk: 1, glow: 0.75 },
  smlCrush: { hip: [16, -64], ln: 28, hd: 12, hF: [32, 16], hB: [-24, 18], fF: [64, 0], fB: [-34, 0], nk: 1, glow: 1 },
  smlSkyDrop: { hip: [0, -86], ln: 34, hd: 14, hF: [28, -12], hB: [-22, -6], fF: [56, 22], fB: [38, 18], nk: 1, glow: 1 },
  smlEclipseSpin: { hip: [0, -68], ln: 24, hd: -8, hF: [40, 4], hB: [-28, 12], fF: [40, 0], fB: [-40, -6], pl: 58, pa: 10, aux: 3, nk: 1, glow: 0.8 },
}));

Object.assign(MOVES.samael, {
  // ================= leve → : Investida do Querubim (FXD.smlGoldenCarpet) =================
  LF2: {
    name: 'Segunda Estocada', s: 6, a: 3, r: 15,
    anim: [[0, 'smlStep'], [2, 'smlStepW', 'o'], [6, { p: 'smlStep2', gh: 0.75 }, 'snap'], [9, 'smlStepOver', 'o'], [16, 'smlSnapEnd', 'sine'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 620], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: SML_REACH, pad: 22, dmg: 30, stun: 21, bstun: 11, kb: [195, 0], stop: 4, h: 'mid', fx: 'smlLightFx', sfx: 'smlLightS', spell: 1 }],
    ev: [[2, 'smlWingSwishFx'], [6, 'smlSwishFx']],
  },
  LCF: {
    name: 'Investida do Querubim', s: 3, a: 24, r: 23, multi: true,
    anim: [
      [0, 'smlStep2'], [1, 'smlStepW', 'o'], [3, { p: 'smlDriveA', gh: 0.75 }, 'snap'], [6, 'smlStepW', 'o'],
      [9, { p: 'smlDriveB', gh: 0.85 }, 'snap'], [12, 'smlDriveA', 'o'], [15, { p: 'smlDriveB', gh: 0.9 }, 'snap'],
      [19, 'smlHurlW', 'o'], [23, { p: 'smlHurl', gh: 1 }, 'snap'], [28, { p: 'smlLanceOver', gh: 0.35 }, 'o'], [38, 'smlSnapEnd', 'sine'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: SML_REACH, pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [30, 0], stop: 3, h: 'mid', fx: 'smlLightFx', sfx: 'smlLightS', spell: 1 },
      { f: 9, n: 3, box: [0, -175, 195, 175], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'smlFeatherFx', sfx: 'smlWingS', spell: 1 },
      { f: 15, n: 3, box: [0, -175, 195, 175], dmg: 20, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'smlLightFx', sfx: 'smlLightS', spell: 1 },
      { f: 23, n: 4, box: [-10, -185, 220, 185], dmg: 66, stun: 36, bstun: 16, kb: [950, -280], akb: [950, -300], wb: true, stop: 10, h: 'mid', fx: 'smlLightBig', sfx: 'smlLightB', big: 2, spell: 2 },
    ],
    noPush: [4, 25],
    ev: [[2, 'smlComboLCF'], [9, 'smlWingSwishFx'], [15, 'smlSwishFx'], [23, 'smlComboFinFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 580);
      if (!smlCanHold(F, O)) return;
      if (f >= 4 && f <= 21) { smlShove(F, O, 4.5); smlPin(M, F, O, f, 4, 21, 'hitMid'); chaseTo(F, O, 80, 440); }
    },
    cancel: ['X'], cw: [27, 45],
  },

  // ================= leve ↓ : Sentença da Estrela (FXD.smlMorningstarSeal) =================
  LD2: {
    name: 'Brilho Rasteiro', s: 6, a: 3, r: 15,
    anim: [[0, 'smlLow'], [3, 'smlLowW', 'o'], [6, { p: 'smlLow2', gh: 0.75 }, 'snap'], [9, 'smlLow', 'o'], [16, 'smlLowW', 'sine'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SML_REACH, pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'smlLightFx', sfx: 'smlLightS', spell: 1 }],
    ev: [[6, 'smlSweepFx']],
  },
  LCD: {
    name: 'Sentença da Estrela', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'smlLow2'], [1, 'smlLowW', 'o'], [3, { p: 'smlLow2', gh: 0.8 }, 'snap'], [8, 'smlSealHold', 'o'],
      [11, { p: 'smlGlory', gh: 0.75 }, 'snap'], [15, 'smlGloryW', 'o'], [18, { p: 'smlGlory', gh: 0.85 }, 'snap'],
      [21, 'smlDecreeW', 'o'], [26, { p: 'smlDecree', gh: 1, sq: 0.88 }, 'snap'], [31, { p: 'smlDecreeOver', sq: 1, gh: 0.35 }, 'o'],
      [41, 'smlSnapEnd', 'sine'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 4, box: [0, -90, 200, 90], dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'smlLightFx', sfx: 'smlLightS', spell: 1 },
      { f: 11, n: 3, box: [-30, -135, 210, 135], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'smlFeatherFx', sfx: 'smlBell', spell: 1 },
      { f: 18, n: 3, box: [-30, -135, 210, 135], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'smlLightFx', sfx: 'smlBell', spell: 1 },
      { f: 26, n: 4, box: [-30, -180, 220, 185], dmg: 60, stun: 38, bstun: 16, kb: [120, 960], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'smlLightBig', sfx: 'smlPillar', big: 2, spell: 2 },
    ],
    noPush: [3, 28],
    ev: [[2, 'smlComboLCD'], [11, 'smlCastFx'], [18, 'smlCastFx'], [26, 'smlComboFinFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 76, 560);
      if (!smlCanHold(F, O)) return;
      if (f >= 4 && f <= 25) { smlHoldAt(O, F.x + F.face * 74, -22, 0.45, 'smlKneel'); F.vx = 0; }
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= leve ↑ : Escada do Paraíso (FXD.smlJacobLadder) =================
  LU2: {
    name: 'Voo Ascendente', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'smlUpTop'], [2, 'smlCrouch', 'o'], [4, { p: 'smlRise', gh: 0.5 }, 'o'], [7, { p: 'smlAirChase', gh: 0.8 }, 'snap'], [11, 'smlAirChase'], [20, 'smlFall', 'sine'], [30, 'smlFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -810, 440);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: SML_REACH, pad: 24, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'smlFeatherFx', sfx: 'smlWingS', spell: 1 }],
    ev: [[7, 'smlWingBeatFx']],
  },
  LCU: {
    name: 'Escada do Paraíso', s: 3, a: 25, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'smlAirChase'], [1, 'smlAirSnapW', 'o'], [3, { p: 'smlLadderUp', gh: 0.85 }, 'snap'], [13, { p: 'smlLadderUp', gh: 0.9, ln: -14 }, 'sine'],
      [18, { p: 'smlAirGloryW', gh: 0.75 }, 'o'], [24, { p: 'smlAirGloryW', hd: -20, glow: 1 }, 'sine'],
      [26, { p: 'smlLadderDown', gh: 1 }, 'snap'], [32, 'smlLadderDown'], [42, 'smlFall', 'sine'], [52, 'smlFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: SML_REACH, pad: 28, dmg: 22, stun: 30, kb: [20, -300], akb: [20, -300], stop: 3, h: 'mid', fx: 'smlLightFx', sfx: 'smlLightS', spell: 1 },
      { f: 8, n: 3, box: [-30, -210, 200, 260], dmg: 20, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'smlFeatherFx', sfx: 'smlWingS', spell: 1 },
      { f: 13, n: 3, box: [-30, -210, 200, 260], dmg: 20, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'smlLightFx', sfx: 'smlBell', spell: 1 },
      { f: 26, n: 4, box: [-50, -180, 240, 300], dmg: 62, stun: 36, kb: [130, 960], akb: [130, 1120], gb: true, stop: 10, h: 'high', fx: 'smlLightBig', sfx: 'smlLightB', big: 2, spell: 2 },
    ],
    ev: [[2, 'smlComboLCU'], [18, 'smlGatherFx'], [26, 'smlComboFinFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 64, 520);
      if (!smlCanHold(F, O)) return;
      if (smlCarryFresh(F, f, 4, 15)) F.smlTopY = Math.min(F.y - 280, -320);
      smlCarry(F, O, f, 4, 15, F.smlTopY || -320, 64, -44, 'o');
      if (f >= 16 && f <= 23) {
        smlGoTo(F, F.x, (F.smlTopY || -320) - 30 * Math.sin(Math.PI * (f - 15) / 8));
        smlHoldAt(O, F.x + F.face * 64, F.y + 20, 0.35, 'smlHeld');
      }
      if (f >= 24 && f <= 30) {
        const u = (f - 23) / 7;
        smlGoTo(F, F.x + F.face * 3, lerp((F.smlTopY || -320) - 16, -10, Ease.i2(u)));
        if (f <= 25) smlHoldAt(O, F.x + F.face * 62, Math.min(-2, F.y + 54), 0.5, 'airHit');
      }
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= leve ← : Valsa de Gala (FXD.smlChandelierSpin) =================
  LB2: {
    name: 'Convite da Corte', s: 8, a: 4, r: 17,
    anim: [[0, 'smlRetreat'], [3, 'smlRetreatCutW', 'o'], [8, { p: 'smlPullBack', gh: 0.8 }, 'snap'], [12, 'smlPullBack'], [18, 'smlSnapEnd', 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 150], [10, 0], [14, -90], [18, 0]],
    hits: [{ f: 8, n: 4, seg: SML_REACH, pad: 22, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'smlLightFx', sfx: 'smlBell', spell: 1 }],
    ev: [[8, 'smlCastFx']],
  },
  LCB: {
    name: 'Valsa de Gala', s: 3, a: 27, r: 24, multi: true,
    anim: [
      [0, 'smlPullBack'], [1, 'smlRetreatCutW', 'o'], [3, { p: 'smlPullW', gh: 0.85 }, 'snap'],
      [7, { p: 'smlPullW', ln: 20, gh: 0.7 }, 'sine'], [12, { p: 'smlWaltzVault', turn: 1.0, gh: 0.9 }, 'l'],
      [17, { p: 'smlWaltzVault', turn: 1.65, gh: 0.9 }, 'l'], [21, { p: 'smlHurlW', turn: 2, gh: 0.5 }, 'o'],
      [25, { p: 'smlHurl', turn: 2, gh: 1 }, 'snap'], [30, { p: 'smlLanceOver', turn: 2, gh: 0.35 }, 'o'],
      [40, { p: 'smlSnapEnd', turn: 2 }, 'sine'], [54, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: SML_REACH, pad: 24, dmg: 22, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'smlLightFx', sfx: 'smlLightS', spell: 1 },
      { f: 10, n: 3, box: [-80, -200, 240, 210], dmg: 18, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'smlFeatherFx', sfx: 'smlWingS', spell: 1 },
      { f: 17, n: 3, box: [-80, -200, 240, 210], dmg: 18, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'smlLightFx', sfx: 'smlBell', spell: 1 },
      { f: 25, n: 4, box: [-20, -200, 230, 205], dmg: 64, stun: 36, bstun: 16, kb: [960, -270], akb: [960, -290], wb: true, stop: 10, h: 'mid', fx: 'smlLightBig', sfx: 'smlLightB', big: 2, spell: 2 },
    ],
    noPush: [4, 24],
    ev: [[2, 'smlComboLCB'], [25, 'smlComboFinFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!smlCanHold(F, O)) return;
      if (f >= 4 && f <= 6) smlPin(M, F, O, f, 4, 6, 'hitMid');
      if (f === 7) {
        const lim = smlLim(), d = clamp(Math.abs(O.x - F.x) / 2, 54, 78);
        F.smlCx = clamp((F.x + O.x) / 2, -lim + d, lim - d);
        F.smlCd = d;
        F.smlCs = sgn(F.x - O.x) || -F.face;
      }
      if (f >= 7 && f <= 20 && F.smlCs) {
        const u = Ease.io((f - 6) / 14), a = Math.PI * u, c = Math.cos(a), h = Math.sin(a) * 78;
        smlGoTo(F, F.smlCx + F.smlCs * c * F.smlCd, -h * 0.45);
        F.noPush = 1;
        smlHoldAt(O, F.smlCx - F.smlCs * c * F.smlCd, -16 - h * 0.85, 0.65, 'cineSpin');
        if (Math.abs(O.x - F.x) > 8) smlFaceO(F, O);
      }
      if (f >= 21 && f <= 24) {
        smlFaceO(F, O);
        smlHoldAt(O, F.x + F.face * 76, -34, 0.55, 'airHit');
      }
    },
    cancel: ['X'], cw: [29, 49],
  },

  // ================= chute parado : Dança das Asas (FXD.smlWingTempest — 5 golpes!) =================
  K2: {
    name: 'Segundo Compasso', s: 7, a: 4, r: 17,
    anim: [[0, 'smlKick'], [3, 'smlKickW', 'o'], [7, { p: 'smlKick2', gh: 0.7 }, 'snap'], [11, 'smlKickOver', 'o'], [18, 'smlKickEnd', 'sine'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 340], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: SML_HEEL, pad: 22, dmg: 39, stun: 23, bstun: 13, kb: [330, 0], stop: 5, h: 'mid', fx: 'smlKickFx', sfx: 'smlKickS' }],
    ev: [[7, 'smlWingSwishFx']],
  },
  KC: {
    name: 'Dança das Asas', s: 3, a: 25, r: 22, multi: true,
    anim: [
      [0, 'smlKick2'], [1, 'smlKickW', 'o'], [3, { p: 'smlFlurryA', gh: 0.8 }, 'snap'], [6, 'smlKickW', 'o'],
      [8, { p: 'smlFlurryB', gh: 0.8 }, 'snap'], [11, 'smlKickW', 'o'], [13, { p: 'smlFlurryA', gh: 0.85 }, 'snap'],
      [16, 'smlKickW', 'o'], [18, { p: 'smlFlurryB', gh: 0.9 }, 'snap'],
      [21, 'smlStepKickW', 'o'], [24, { p: 'smlStepKick', gh: 1, glow: 0.95 }, 'snap'], [29, { p: 'smlKickOver', gh: 0.3 }, 'o'],
      [39, 'smlKickEnd', 'sine'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: SML_LEG, pad: 24, dmg: 18, stun: 26, bstun: 10, kb: [20, 0], stop: 3, h: 'mid', fx: 'smlKickFx', sfx: 'smlKickS' },
      { f: 8, n: 3, box: [0, -175, 185, 175], dmg: 18, stun: 26, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'smlFeatherFx', sfx: 'smlWingS', spell: 1 },
      { f: 13, n: 3, box: [0, -175, 185, 175], dmg: 20, stun: 26, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'smlKickFx', sfx: 'smlKickS' },
      { f: 18, n: 3, box: [0, -175, 185, 175], dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'smlFeatherFx', sfx: 'smlWingS', spell: 1 },
      { f: 24, n: 4, seg: SML_LEG, pad: 28, dmg: 58, stun: 36, bstun: 16, kb: [940, -320], akb: [940, -340], wb: true, stop: 10, h: 'mid', fx: 'smlLightBig', sfx: 'smlLightB', big: 2, spell: 2 },
    ],
    noPush: [4, 23],
    ev: [[1, 'smlComboKC'], [8, 'smlWingBeatFx'], [18, 'smlWingBeatFx'], [24, 'smlComboFinFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!smlCanHold(F, O)) return;
      smlPin(M, F, O, f, 4, 23, 'hitMid');
      if (f >= 4 && f <= 21) chaseTo(F, O, 78, 240);
      if (f >= 22 && f <= 25) F.vx = F.face * 240;
    },
    cancel: ['X'], cw: [28, 46],
  },

  // ================= chute → : Corredor de Fogo (FXD.smlHellChariot) =================
  KF2: {
    name: 'Salto da Corte', s: 7, a: 5, r: 18,
    anim: [[0, 'smlStepKick'], [3, 'smlStepKickW', 'o'], [7, { p: 'smlHopKick', gh: 0.8 }, 'snap'], [12, 'smlHopKick'], [19, 'smlLand', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 740], [10, 480], [14, 0]],
    impulse: [[4, -400]],
    hits: [{ f: 7, n: 5, seg: [SML_LEG, SML_HEEL], pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [370, 0], akb: [370, -200], stop: 5, h: 'mid', fx: 'smlKickFx', sfx: 'smlKickS' }],
    ev: [[3, 'smlWingSwishFx'], [7, 'smlSwishFx']],
  },
  KCF: {
    name: 'Corredor de Fogo', s: 3, a: 25, r: 23, multi: true,
    anim: [
      [0, 'smlHopKick'], [1, 'smlStepKickW', 'o'], [3, { p: 'smlFlurryA', gh: 0.8 }, 'snap'], [7, 'smlStepKickW', 'o'],
      [10, { p: 'smlFlurryB', gh: 0.85 }, 'snap'], [14, 'smlStepKickW', 'o'], [16, { p: 'smlFlurryA', gh: 0.9 }, 'snap'],
      [19, 'smlChariotW', 'o'], [23, { p: 'smlChariot', gh: 1 }, 'snap'], [29, 'smlChariot'], [38, 'smlSnapEnd', 'sine'], [51, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: SML_LEG, pad: 26, dmg: 26, stun: 30, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'smlKickFx', sfx: 'smlKickS' },
      { f: 10, n: 3, box: [0, -180, 195, 180], dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'smlLightFx', sfx: 'smlLightS', spell: 1 },
      { f: 16, n: 3, box: [0, -180, 195, 180], dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'smlFeatherFx', sfx: 'smlWingS', spell: 1 },
      { f: 23, n: 4, box: [-10, -195, 220, 195], dmg: 66, stun: 36, bstun: 16, kb: [1000, -280], akb: [1000, -300], wb: true, stop: 10, h: 'mid', fx: 'smlLightBig', sfx: 'smlLightB', big: 2, spell: 2 },
    ],
    noPush: [4, 24],
    ev: [[2, 'smlComboKCF'], [10, 'smlSoarFx'], [16, 'smlSoarFx'], [23, 'smlComboFinFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 620);
      if (!smlCanHold(F, O)) return;
      if (f >= 4 && f <= 21) { smlShove(F, O, 4.0); smlPin(M, F, O, f, 4, 21, 'hitMid'); chaseTo(F, O, 80, 380); }
      if (f >= 21 && f <= 24) F.vx = F.face * 340;
    },
    cancel: ['X'], cw: [27, 46],
  },

  // ================= chute ↓ : Selo do Trono (FXD.smlThronePillar) =================
  KD2: {
    name: 'Gancho de Gala', s: 5, a: 4, r: 17,
    anim: [[0, 'smlSweep'], [2, 'smlScoopW', 'o'], [5, { p: 'smlScoop', gh: 0.8 }, 'snap'], [9, 'smlScoop'], [16, 'smlScoopW', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 350], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: SML_LEG, pad: 24, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'smlKickFx', sfx: 'smlKickS' }],
    ev: [[5, 'smlWingSwishFx']],
  },
  KCD: {
    name: 'Selo do Trono', s: 3, a: 24, r: 23, multi: true,
    anim: [
      [0, 'smlScoop'], [1, 'smlSweepW', 'o'], [3, { p: 'smlSweep', gh: 0.8 }, 'snap'],
      [8, 'smlRetreatCutW', 'o'], [11, { p: 'smlHoist', gh: 0.85 }, 'snap'], [15, 'smlHoist'],
      [18, 'smlCrushW', 'o'], [22, { p: 'smlCrush', gh: 1, sq: 0.88 }, 'snap'], [28, { p: 'smlCrush', sq: 1 }],
      [38, 'smlKickEnd', 'sine'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -95, 195, 95], dmg: 26, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -80], stop: 4, h: 'low', fx: 'smlKickFx', sfx: 'smlKickS' },
      { f: 11, n: 3, box: [-20, -180, 210, 180], dmg: 24, stun: 32, bstun: 10, kb: [0, -320], akb: [0, -320], stop: 4, h: 'mid', fx: 'smlLightFx', sfx: 'smlBell', spell: 1 },
      { f: 16, n: 2, box: [-20, -210, 210, 210], dmg: 22, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'smlFeatherFx', sfx: 'smlWingS', spell: 1 },
      { f: 22, n: 4, box: [-30, -210, 225, 220], dmg: 64, stun: 38, bstun: 16, kb: [100, 980], akb: [100, 1120], gb: true, stop: 10, h: 'high', fx: 'smlLightBig', sfx: 'smlPillar', big: 2, spell: 2 },
    ],
    noPush: [4, 26],
    ev: [[2, 'smlComboKCD'], [11, 'smlCastFx'], [22, 'smlComboFinFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 600);
      if (!smlCanHold(F, O)) return;
      if (f >= 4 && f <= 10) smlHoldAt(O, F.x + F.face * 74, -24, 0.45, 'smlKneel');
      if (f >= 11 && f <= 21) smlHoldAt(O, F.x + F.face * 72, lerp(-36, -120, Ease.o(Math.min(1, (f - 10) / 8))), 0.5, 'airHit');
      if (f >= 4 && f <= 21) F.vx = 0;
    },
    cancel: ['X'], cw: [26, 45],
  },

  // ================= chute ↑ : Ascensão do Caído (FXD.smlSeraphGeyser) =================
  KU2: {
    name: 'Salto Seráfico', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'smlApex'], [2, 'smlTuck', 'o'], [6, { p: 'smlAirKickUp', gh: 0.8 }, 'snap'], [10, 'smlAirKickUp'], [18, 'smlFall', 'o'], [28, 'smlFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1140, 260); },
    hits: [{ f: 6, n: 4, seg: SML_LEG, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'smlKickFx', sfx: 'smlKickS' }],
    ev: [[6, 'smlWingBeatFx']],
  },
  KCU: {
    name: 'Ascensão do Caído', s: 3, a: 26, r: 23, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'smlAirKickUp'], [1, 'smlTuck', 'o'], [3, { p: 'smlKnee', gh: 0.8 }, 'snap'], [7, 'smlTuck', 'o'],
      [10, { p: 'smlAirKickUp', gh: 0.85 }, 'snap'], [14, 'smlAirSnapW', 'o'], [17, { p: 'smlAirSnap', gh: 0.9 }, 'snap'],
      [21, 'smlAirStompW', 'o'], [25, { p: 'smlSkyDrop', gh: 1 }, 'snap'], [31, 'smlSkyDrop'],
      [41, 'smlFall', 'sine'], [52, 'smlFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: SML_LEG, pad: 28, dmg: 24, stun: 30, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'smlKickFx', sfx: 'smlKickS' },
      { f: 10, n: 3, box: [-20, -220, 200, 270], dmg: 22, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'smlFeatherFx', sfx: 'smlWingS', spell: 1 },
      { f: 17, n: 3, box: [-20, -220, 210, 270], dmg: 24, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'smlLightFx', sfx: 'smlLightS', spell: 1 },
      { f: 25, n: 4, box: [-40, -180, 235, 300], dmg: 68, stun: 36, kb: [140, 980], akb: [140, 1120], gb: true, stop: 10, h: 'high', fx: 'smlLightBig', sfx: 'smlLightB', big: 2, spell: 2 },
    ],
    ev: [[2, 'smlComboKCU'], [10, 'smlWingBeatFx'], [17, 'smlSwishFx'], [25, 'smlComboFinFx']],
    script(M, F, O, f) {
      if (!smlCanHold(F, O)) return;
      if (smlCarryFresh(F, f, 4, 18)) F.smlTopY = Math.min(F.y - 260, -300);
      smlCarry(F, O, f, 4, 18, F.smlTopY || -300, 64, -30, 'sine');
      if (f >= 19 && f <= 24) {
        smlGoTo(F, F.x, (F.smlTopY || -300) - 24);
        smlHoldAt(O, F.x + F.face * 64, F.y + 12, 0.4, 'smlHeld');
      }
      if (f >= 25 && f <= 30) smlGoTo(F, F.x + F.face * 2, lerp((F.smlTopY || -300) - 24, -10, Ease.i2((f - 24) / 6)));
    },
    cancel: ['X'], cw: [30, 47],
  },

  // ================= chute ← : Eclipse da Manhã (FXD.smlEclipseRing) =================
  KB2: {
    name: 'Retorno de Salão', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'smlHeelW', turn: 2.5 }, 'i2'], [8, { p: 'smlHeel2', turn: 3, gh: 0.75 }, 'snap'], [12, { p: 'smlHeel2', turn: 3.1 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 620], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [SML_LEG, SML_HEEL], pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'smlKickFx', sfx: 'smlKickS' }],
    ev: [[8, 'smlWingSwishFx']],
  },
  KCB: {
    name: 'Eclipse da Manhã', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, 'smlKickW', 'o'], [3, { p: 'smlKick', gh: 0.8 }, 'snap'],
      [6, { p: 'smlEclipseSpin', turn: 0.4, gh: 0.65 }, 'o'], [10, { p: 'smlEclipseSpin', turn: 1.0, gh: 0.9 }, 'l'],
      [14, { p: 'smlEclipseSpin', turn: 1.6, gh: 0.9 }, 'l'], [18, { p: 'smlEclipseSpin', turn: 2.2, gh: 0.7 }, 'o'],
      [21, { p: 'smlHeelW', turn: 2.5, gh: 0.5 }, 'i2'], [24, { p: 'smlHeel', turn: 3, gh: 1, glow: 1 }, 'snap'],
      [30, { p: 'smlHeel', turn: 3.1 }], [40, { p: 'ready', turn: 4, gh: 0 }, 'o'], [52, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: SML_LEG, pad: 24, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'smlKickFx', sfx: 'smlKickS' },
      { f: 9, n: 3, box: [-130, -200, 260, 200], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'smlFeatherFx', sfx: 'smlWingS', spell: 1 },
      { f: 15, n: 3, box: [-130, -200, 260, 200], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'smlLightFx', sfx: 'smlBell', spell: 1 },
      { f: 24, n: 4, box: [-20, -205, 230, 205], dmg: 68, stun: 36, bstun: 16, kb: [980, -290], akb: [980, -310], wb: true, stop: 10, h: 'mid', fx: 'smlLightBig', sfx: 'smlLightB', big: 2, spell: 2 },
    ],
    noPush: [4, 23],
    ev: [[2, 'smlComboKCB'], [24, 'smlComboFinFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!smlCanHold(F, O)) return;
      smlPin(M, F, O, f, 4, 23, 'cineSpin');
      smlThrough(M, F, O, f, 6, 17, 94);
      if (f >= 18 && f <= 23) smlFaceO(F, O);
      if (f >= 21 && f <= 24) F.vx = F.face * 150;
    },
    cancel: ['X'], cw: [28, 48],
  },
});
