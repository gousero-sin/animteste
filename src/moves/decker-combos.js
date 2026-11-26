// Detetive Decker — sequências de etapa 2 e os 9 combos fluidos restantes (totalizando 49 golpes!).
// Combos fluidos (cada um com efeito FXD exclusivo em src/fx/decker-combo.js):
//   LC  Interrogatório Tático (dckComboLamp)     · LCF Perseguição de Viatura (dckComboSiren)
//   LCD Cena do Crime (dckComboTape)             · LCU Busca em Telhado (dckComboChopper)
//   LCB Voz de Prisão (dckComboCuffs)            · KC  Imobilização LAPD (dckComboShield)
//   KCF Arrombamento de Mandado (dckComboRam)    · KCD Prova Forense (dckComboMarker)
//   KCU Escolta Aérea (dckComboBeacon)           · KCB Contra-Emboscada (dckComboReticle)
'use strict';

Object.assign(CHAR_DEFS.decker.poses, dckPoses({
  // ---------- Etapas 2 ----------
  dckStepBaton2: { hip: [26, -66], ln: 32, hd: -12, hF: [60, -4], hB: [-8, 12], fF: [66, 0], fB: [-36, -6], aux: 2, pl: 68, pa: -4, glow: 0.55 },
  dckLowBaton2: { hip: [20, -48], ln: 42, hd: -10, hF: [56, 20], hB: [-10, 26], fF: [64, 0], fB: [-42, 0], aux: 2, pl: 68, pa: 14, glow: 0.55 },
  dckAirChase: { hip: [0, -92], ln: -10, hd: -16, hF: [46, -38], hB: [-8, 6], fF: [22, -38], fB: [-14, -20], aux: 2, pl: 66, pa: -54, glow: 0.55 },
  dckPullCuff: { hip: [16, -72], ln: 20, hd: -8, hF: [54, -8], hB: [22, 4], fF: [50, 0], fB: [-34, -4], aux: 4, pl: 32, pa: -6, glow: 0.55 },
  dckKick2: { hip: [14, -84], ln: -10, hd: -4, hF: [24, 8], hB: [-20, 14], fF: [-18, 0], fB: [78, -44] },
  dckHopKick: { hip: [12, -96], ln: -24, hd: 6, hF: [16, 12], hB: [-28, 8], fF: [90, -58], fB: [32, -38] },
  dckScoopKickW: { hip: [-8, -56], ln: 22, hd: -6, hF: [28, 18], hB: [2, 24], fF: [34, 0], fB: [-42, 0] },
  dckScoopKick: { hip: [6, -72], ln: -14, hd: -6, hF: [22, 10], hB: [-24, 14], fF: [88, -34], fB: [-24, 0] },
  dckAirKickUp: { hip: [0, -92], ln: -24, hd: -10, hF: [20, -14], hB: [-22, 8], fF: [64, -82], fB: [-8, -20] },
  dckBackHeel2: { hip: [8, -86], ln: 28, hd: 10, hF: [20, 14], hB: [-12, 18], fF: [24, 0], fB: [-98, -72] },

  // ---------- Combos fluidos ----------
  dckDriveA: { hip: [22, -66], ln: 30, hd: -10, hF: [56, 2], hB: [-10, 14], fF: [60, 0], fB: [-38, -6], aux: 2, pl: 68, pa: -2, glow: 0.7 },
  dckDriveB: { hip: [28, -62], ln: 34, hd: -12, hF: [60, -4], hB: [-8, 12], fF: [66, 0], fB: [-38, -6], aux: 2, pl: 70, pa: -6, glow: 0.9 },
  dckHurlW: { hip: [-12, -74], ln: -8, hd: -4, hF: [10, 10], hB: [-16, 18], fF: [36, 0], fB: [-44, 0], aux: 2, pl: 58, pa: 22, glow: 0.8 },
  dckHurl: { hip: [26, -65], ln: 34, hd: -10, hF: [60, -14], hB: [-8, 10], fF: [68, 0], fB: [-38, -6], aux: 2, pl: 70, pa: -18, glow: 1 },
  dckPinLow: { hip: [10, -56], ln: 32, hd: 10, hF: [42, 24], hB: [24, 18], fF: [48, 0], fB: [-38, 0], aux: 4, pl: 28, pa: 38, glow: 0.8 },
  dckRoofUp: { hip: [0, -94], ln: -8, hd: -22, hF: [36, -52], hB: [-10, -10], fF: [12, -28], fB: [-10, -16], aux: 2, pl: 68, pa: -80, glow: 0.95 },
  dckRoofDown: { hip: [0, -84], ln: 44, hd: 14, hF: [50, 32], hB: [-10, 22], fF: [-22, -38], fB: [-38, -26], aux: 2, pl: 70, pa: 56, glow: 1 },
  dckCuffVault: { hip: [-4, -92], ln: -14, hd: 8, hF: [42, -24], hB: [20, -12], fF: [26, -34], fB: [-20, -20], aux: 4, pl: 30, pa: -26, glow: 0.9 },
  dckRapidKickA: { hip: [6, -78], ln: -14, hd: 4, hF: [24, 6], hB: [-22, 12], fF: [80, -28], fB: [-24, 0], glow: 0.55 },
  dckRapidKickB: { hip: [8, -78], ln: -16, hd: 4, hF: [22, 8], hB: [-24, 12], fF: [-22, 0], fB: [82, -32], glow: 0.7 },
  dckRamW: { hip: [-16, -70], ln: -8, hd: 6, hF: [12, 12], hB: [-20, 16], fF: [32, 0], fB: [-46, 0], aux: 3, pl: 24, pa: -6, glow: 0.65 },
  dckRamHit: { hip: [30, -62], ln: 38, hd: -8, hF: [42, 6], hB: [20, 12], fF: [68, 0], fB: [-38, -8], aux: 3, pl: 32, pa: -4, glow: 1 },
  dckHoistCuff: { hip: [8, -84], ln: -10, hd: -12, hF: [46, -34], hB: [22, -16], fF: [42, 0], fB: [-34, 0], aux: 4, pl: 30, pa: -48, glow: 0.8 },
  dckHeelDropW: { hip: [0, -92], ln: -14, hd: 4, hF: [26, -16], hB: [-16, 4], fF: [30, -66], fB: [-20, 0], glow: 0.7 },
  dckHeelDrop: { hip: [16, -64], ln: 28, hd: 12, hF: [28, 16], hB: [-18, 18], fF: [62, 0], fB: [-34, 0], glow: 0.95 },
  dckEscortDrop: { hip: [0, -86], ln: 32, hd: 14, hF: [24, -10], hB: [-18, -6], fF: [56, 22], fB: [36, 18], glow: 1 },
  dckAmbushSpin: { hip: [0, -66], ln: 24, hd: -8, hF: [38, 4], hB: [-24, 12], fF: [40, 0], fB: [-40, -6], aux: 1, pl: 28, pa: 0, glow: 0.75 },
}));

Object.assign(MOVES.decker, {
  // ================= leve → : Perseguição de Viatura (FXD.dckComboSiren) =================
  LF2: {
    name: 'Segunda Investida', s: 6, a: 3, r: 14,
    anim: [[0, 'dckStepBaton'], [2, 'dckStepBatonW', 'o'], [6, { p: 'dckStepBaton2', gh: 0.75 }, 'snap'], [9, 'dckStepBatonOver', 'o'], [16, 'ready', 'sine'], [23, 'ready']],
    vel: [[0, 0], [2, 620], [7, 220], [10, 0]],
    hits: [{ f: 6, n: 3, seg: DCK_BATON, pad: 20, dmg: 29, stun: 21, bstun: 11, kb: [190, 0], stop: 4, h: 'mid', fx: 'dckBaton', sfx: 'dckBaton', dckVuln: 10 }],
    ev: [[2, 'dckStepDust'], [6, 'dckThrustFx']],
  },
  LCF: {
    name: 'Perseguição de Viatura', s: 3, a: 24, r: 22, multi: true,
    anim: [
      [0, 'dckStepBaton2'], [1, 'dckStepBatonW', 'o'], [3, { p: 'dckDriveA', gh: 0.75 }, 'snap'], [6, 'dckStepBatonW', 'o'],
      [9, { p: 'dckDriveB', gh: 0.85 }, 'snap'], [12, 'dckDriveA', 'o'], [15, { p: 'dckDriveB', gh: 0.9 }, 'snap'],
      [19, 'dckHurlW', 'o'], [23, { p: 'dckHurl', gh: 1 }, 'snap'], [28, { p: 'dckDriveOver', gh: 0.35 }, 'o'], [38, 'ready', 'sine'], [49, 'ready'],
    ],
    hits: [
      { f: 3, n: 3, seg: DCK_BATON, pad: 23, dmg: 22, stun: 28, bstun: 10, kb: [30, 0], stop: 3, h: 'mid', fx: 'dckBaton', sfx: 'dckBaton', dckVuln: 6 },
      { f: 9, n: 3, box: [0, -175, 195, 175], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'dckBaton', sfx: 'dckBaton', dckVuln: 6 },
      { f: 15, n: 3, box: [0, -175, 195, 175], dmg: 20, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dckBaton', sfx: 'dckBatonHeavy', dckVuln: 8 },
      { f: 23, n: 4, box: [-10, -185, 220, 185], dmg: 64, stun: 36, bstun: 16, kb: [960, -270], akb: [960, -290], wb: true, stop: 10, h: 'mid', fx: 'dckHeavy', sfx: 'dckBatonHeavy', big: 2, dckVuln: 14 },
    ],
    noPush: [4, 25],
    ev: [[2, 'dckComboLCF'], [9, 'dckBatonFx'], [15, 'dckBatonFx'], [23, 'dckLCFImpactFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 580);
      if (!dckCanHold(F, O)) return;
      if (f >= 4 && f <= 21) { dckShove(F, O, 4.5); dckPin(M, F, O, f, 4, 21, 'hitMid'); chaseTo(F, O, 80, 440); }
    },
    cancel: ['X'], cw: [27, 44],
  },

  // ================= leve ↓ : Cena do Crime (FXD.dckComboTape) =================
  LD2: {
    name: 'Varrida Dupla', s: 6, a: 3, r: 14,
    anim: [[0, 'dckLowBaton'], [3, 'dckLowBatonW', 'o'], [6, { p: 'dckLowBaton2', gh: 0.75 }, 'snap'], [9, 'dckLowBatonOver', 'o'], [16, 'dckLowBatonW', 'sine'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 290], [7, 0]],
    hits: [{ f: 6, n: 3, seg: DCK_BATON, pad: 21, dmg: 27, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'dckBaton', sfx: 'dckBaton', dckVuln: 10 }],
    ev: [[6, 'dckSweepFx']],
  },
  LCD: {
    name: 'Cena do Crime', s: 3, a: 26, r: 22, multi: true,
    anim: [
      [0, 'dckLowBaton2'], [1, 'dckLowBatonW', 'o'], [3, { p: 'dckLowBaton', gh: 0.8 }, 'snap'], [8, 'dckPinLow', 'o'],
      [11, { p: 'dckInterrog1', gh: 0.75 }, 'snap'], [15, 'dckClubW', 'o'], [18, { p: 'dckClub', gh: 0.85 }, 'snap'],
      [21, 'dckGroundClubW', 'o'], [26, { p: 'dckGroundClub', gh: 1, sq: 0.88 }, 'snap'], [31, { p: 'dckGroundClubOver', sq: 1, gh: 0.35 }, 'o'],
      [41, 'ready', 'sine'], [51, 'ready'],
    ],
    hits: [
      { f: 3, n: 4, box: [0, -90, 200, 90], dmg: 23, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'dckBaton', sfx: 'dckBaton', dckVuln: 6 },
      { f: 11, n: 3, box: [-30, -130, 210, 130], dmg: 21, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dckCuff', sfx: 'dckCuffSnap', dckVuln: 8 },
      { f: 18, n: 3, box: [-30, -130, 210, 130], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dckBaton', sfx: 'dckBaton', dckVuln: 8 },
      { f: 26, n: 4, box: [-30, -180, 220, 185], dmg: 58, stun: 38, bstun: 16, kb: [120, 960], akb: [120, 1080], gb: true, stop: 10, h: 'high', fx: 'dckHeavy', sfx: 'dckBatonHeavy', big: 2, dckVuln: 14 },
    ],
    noPush: [3, 28],
    ev: [[2, 'dckComboLCD'], [11, 'dckCuffRingFx'], [26, 'dckFloorSlamFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 76, 560);
      if (!dckCanHold(F, O)) return;
      if (f >= 4 && f <= 25) {
        dckHoldAt(O, F.x + F.face * 74, -22, 0.45, 'dckPinned');
        F.vx = 0;
      }
    },
    cancel: ['X'], cw: [30, 47],
  },

  // ================= leve ↑ : Busca em Telhado (FXD.dckComboChopper) =================
  LU2: {
    name: 'Salto de Interceptação', s: 7, a: 4, r: 18, landEnds: true, landLag: 6,
    anim: [[0, 'dckCutTop'], [2, 'dckCrouch', 'o'], [4, { p: 'dckRise', gh: 0.5 }, 'o'], [7, { p: 'dckAirChase', gh: 0.8 }, 'snap'], [11, 'dckAirChase'], [20, 'dckFall', 'sine'], [29, 'dckFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -800, 440);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: DCK_BATON, pad: 24, dmg: 29, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'dckBaton', sfx: 'dckBaton', dckVuln: 10 }],
    ev: [[7, 'dckBatonFx']],
  },
  LCU: {
    name: 'Busca em Telhado', s: 3, a: 25, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'dckAirChase'], [1, 'dckAirBatonW', 'o'], [3, { p: 'dckRoofUp', gh: 0.85 }, 'snap'], [13, { p: 'dckRoofUp', gh: 0.9, ln: -14 }, 'sine'],
      [18, { p: 'dckAirSlamW', gh: 0.75 }, 'o'], [24, { p: 'dckAirSlamW', hd: -20, glow: 1 }, 'sine'],
      [26, { p: 'dckRoofDown', gh: 1 }, 'snap'], [32, 'dckRoofDown'], [42, 'dckFall', 'sine'], [52, 'dckFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: DCK_BATON, pad: 26, dmg: 21, stun: 30, kb: [20, -300], akb: [20, -300], stop: 3, h: 'mid', fx: 'dckBaton', sfx: 'dckBaton', dckVuln: 6 },
      { f: 8, n: 3, box: [-30, -210, 200, 260], dmg: 19, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'dckFlashHit', sfx: 'dckBaton', dckVuln: 8 },
      { f: 13, n: 3, box: [-30, -210, 200, 260], dmg: 19, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'dckBaton', sfx: 'dckBaton', dckVuln: 8 },
      { f: 26, n: 4, box: [-50, -180, 240, 300], dmg: 60, stun: 36, kb: [130, 960], akb: [130, 1100], gb: true, stop: 10, h: 'high', fx: 'dckHeavy', sfx: 'dckBatonHeavy', big: 2, dckVuln: 14 },
    ],
    ev: [[2, 'dckComboLCU'], [18, 'dckGlintFx'], [26, 'dckFloorSlamFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 64, 520);
      if (!dckCanHold(F, O)) return;
      if (dckCarryFresh(F, f, 4, 15)) F.dckTopY = Math.min(F.y - 270, -310);
      dckCarry(F, O, f, 4, 15, F.dckTopY || -310, 64, -44, 'o');
      if (f >= 16 && f <= 23) {
        dckGoTo(F, F.x, (F.dckTopY || -310) - 28 * Math.sin(Math.PI * (f - 15) / 8));
        dckHoldAt(O, F.x + F.face * 64, F.y + 20, 0.35, 'airHit');
      }
      if (f >= 24 && f <= 30) {
        const u = (f - 23) / 7;
        dckGoTo(F, F.x + F.face * 3, lerp((F.dckTopY || -310) - 16, -10, Ease.i2(u)));
        if (f <= 25) dckHoldAt(O, F.x + F.face * 62, Math.min(-2, F.y + 54), 0.5, 'airHit');
      }
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= leve ← : Voz de Prisão (FXD.dckComboCuffs) =================
  LB2: {
    name: 'Engate de Algema', s: 7, a: 4, r: 16,
    anim: [[0, 'dckRetreat'], [3, 'dckBackSlashW', 'o'], [7, { p: 'dckPullCuff', gh: 0.8 }, 'snap'], [11, 'dckPullCuff'], [17, 'ready', 'o'], [27, 'ready']],
    vel: [[0, 0], [3, 560], [7, 140], [10, 0], [14, -80], [18, 0]],
    hits: [{ f: 7, n: 4, seg: DCK_BATON, pad: 22, dmg: 27, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'dckCuff', sfx: 'dckCuffSnap', dckVuln: 12 }],
    ev: [[7, 'dckCuffRingFx']],
  },
  LCB: {
    name: 'Voz de Prisão', s: 3, a: 27, r: 23, multi: true,
    anim: [
      [0, 'dckPullCuff'], [1, 'dckBackSlashW', 'o'], [3, { p: 'dckArrestLock', gh: 0.85 }, 'snap'],
      [7, { p: 'dckArrestLock', ln: 24, gh: 0.7 }, 'sine'], [12, { p: 'dckCuffVault', turn: 1.0, gh: 0.9 }, 'l'],
      [17, { p: 'dckCuffVault', turn: 1.65, gh: 0.9 }, 'l'], [21, { p: 'dckHurlW', turn: 2, gh: 0.5 }, 'o'],
      [25, { p: 'dckHurl', turn: 2, gh: 1 }, 'snap'], [30, { p: 'dckDriveOver', turn: 2, gh: 0.35 }, 'o'],
      [40, { p: 'ready', turn: 2 }, 'sine'], [53, { p: 'ready', turn: 2 }],
    ],
    hits: [
      { f: 3, n: 3, seg: DCK_BATON, pad: 23, dmg: 21, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dckCuff', sfx: 'dckCuffSnap', dckVuln: 8 },
      { f: 10, n: 3, box: [-80, -200, 240, 210], dmg: 18, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'dckCuff', sfx: 'dckBaton', dckVuln: 8 },
      { f: 17, n: 3, box: [-80, -200, 240, 210], dmg: 18, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'dckBaton', sfx: 'dckCuffSnap', dckVuln: 8 },
      { f: 25, n: 4, box: [-20, -200, 230, 205], dmg: 62, stun: 36, bstun: 16, kb: [960, -260], akb: [960, -280], wb: true, stop: 10, h: 'mid', fx: 'dckHeavy', sfx: 'dckBatonHeavy', big: 2, dckVuln: 14 },
    ],
    noPush: [4, 24],
    ev: [[2, 'dckComboLCB'], [25, 'dckLCFImpactFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!dckCanHold(F, O)) return;
      if (f >= 4 && f <= 6) dckPin(M, F, O, f, 4, 6, 'dckCuffed');
      if (f === 7) {
        const lim = dckLim(), d = clamp(Math.abs(O.x - F.x) / 2, 54, 78);
        F.dckCx = clamp((F.x + O.x) / 2, -lim + d, lim - d);
        F.dckCd = d;
        F.dckCs = sgn(F.x - O.x) || -F.face;
      }
      if (f >= 7 && f <= 20 && F.dckCs) {
        const u = Ease.io((f - 6) / 14), a = Math.PI * u, c = Math.cos(a), h = Math.sin(a) * 76;
        dckGoTo(F, F.dckCx + F.dckCs * c * F.dckCd, -h * 0.45);
        F.noPush = 1;
        dckHoldAt(O, F.dckCx - F.dckCs * c * F.dckCd, -16 - h * 0.85, 0.65, 'cineSpin');
        if (Math.abs(O.x - F.x) > 8) dckFaceO(F, O);
      }
      if (f >= 21 && f <= 24) {
        dckFaceO(F, O);
        dckHoldAt(O, F.x + F.face * 76, -34, 0.55, 'airHit');
      }
    },
    cancel: ['X'], cw: [29, 48],
  },

  // ================= chute parado : Imobilização LAPD (FXD.dckComboShield) =================
  K2: {
    name: 'Segundo Chute Tático', s: 7, a: 4, r: 16,
    anim: [[0, 'dckKick'], [3, 'dckKickW', 'o'], [7, { p: 'dckKick2', gh: 0.7 }, 'snap'], [11, 'dckKickOver', 'o'], [18, 'ready', 'sine'], [27, 'ready']],
    vel: [[0, 0], [3, 340], [8, 130], [11, 0]],
    hits: [{ f: 7, n: 4, seg: DCK_BACK_BOOT, pad: 21, dmg: 38, stun: 23, bstun: 13, kb: [320, 0], stop: 5, h: 'mid', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 8 }],
    ev: [[7, 'dckBootFx']],
  },
  KC: {
    name: 'Imobilização LAPD', s: 3, a: 25, r: 22, multi: true,
    anim: [
      [0, 'dckKick2'], [1, 'dckKickW', 'o'], [3, { p: 'dckRapidKickA', gh: 0.8 }, 'snap'], [6, 'dckKickW', 'o'],
      [8, { p: 'dckRapidKickB', gh: 0.8 }, 'snap'], [11, 'dckKickW', 'o'], [13, { p: 'dckRapidKickA', gh: 0.85 }, 'snap'],
      [16, 'dckKickW', 'o'], [18, { p: 'dckRapidKickB', gh: 0.9 }, 'snap'],
      [21, 'dckMarchKickW', 'o'], [24, { p: 'dckMarchKick', gh: 1, glow: 0.95 }, 'snap'], [29, { p: 'dckKickOver', gh: 0.3 }, 'o'],
      [39, 'ready', 'sine'], [50, 'ready'],
    ],
    hits: [
      { f: 3, n: 3, seg: DCK_BOOT, pad: 23, dmg: 18, stun: 26, bstun: 10, kb: [20, 0], stop: 3, h: 'mid', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 5 },
      { f: 8, n: 3, box: [0, -175, 185, 175], dmg: 18, stun: 26, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 5 },
      { f: 13, n: 3, box: [0, -175, 185, 175], dmg: 20, stun: 26, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 6 },
      { f: 18, n: 3, box: [0, -175, 185, 175], dmg: 20, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 6 },
      { f: 24, n: 4, seg: DCK_BOOT, pad: 26, dmg: 56, stun: 36, bstun: 16, kb: [920, -310], akb: [920, -330], wb: true, stop: 10, h: 'mid', fx: 'dckHeavy', sfx: 'dckBatonHeavy', big: 2, dckVuln: 12 },
    ],
    noPush: [4, 23],
    ev: [[1, 'dckComboKC'], [24, 'dckLCFImpactFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!dckCanHold(F, O)) return;
      dckPin(M, F, O, f, 4, 23, 'hitMid');
      if (f >= 4 && f <= 21) chaseTo(F, O, 78, 240);
      if (f >= 22 && f <= 25) F.vx = F.face * 240;
    },
    cancel: ['X'], cw: [28, 46],
  },

  // ================= chute → : Arrombamento de Mandado (FXD.dckComboRam) =================
  KF2: {
    name: 'Salto de Incursão', s: 7, a: 5, r: 17,
    anim: [[0, 'dckMarchKick'], [3, 'dckMarchKickW', 'o'], [7, { p: 'dckHopKick', gh: 0.8 }, 'snap'], [12, 'dckHopKick'], [19, 'dckLand', 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 720], [10, 460], [14, 0]],
    impulse: [[4, -400]],
    hits: [{ f: 7, n: 5, seg: [DCK_BOOT, DCK_BACK_BOOT], pad: 21, dmg: 38, stun: 22, bstun: 13, kb: [360, 0], akb: [360, -200], stop: 5, h: 'mid', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 8 }],
    ev: [[3, 'dckStepDust'], [7, 'dckBootFx']],
  },
  KCF: {
    name: 'Arrombamento de Mandado', s: 3, a: 25, r: 22, multi: true,
    anim: [
      [0, 'dckHopKick'], [1, 'dckMarchKickW', 'o'], [3, { p: 'dckRapidKickA', gh: 0.8 }, 'snap'], [7, 'dckMarchKickW', 'o'],
      [10, { p: 'dckRapidKickB', gh: 0.85 }, 'snap'], [14, 'dckMarchKickW', 'o'], [16, { p: 'dckRapidKickA', gh: 0.9 }, 'snap'],
      [19, 'dckRamW', 'o'], [23, { p: 'dckRamHit', gh: 1 }, 'snap'], [29, 'dckRamHit'], [38, 'ready', 'sine'], [50, 'ready'],
    ],
    hits: [
      { f: 3, n: 3, seg: DCK_BOOT, pad: 25, dmg: 24, stun: 30, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 6 },
      { f: 10, n: 3, box: [0, -180, 195, 180], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 6 },
      { f: 16, n: 3, box: [0, -180, 195, 180], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 8 },
      { f: 23, n: 4, box: [-10, -195, 220, 195], dmg: 64, stun: 36, bstun: 16, kb: [980, -270], akb: [980, -290], wb: true, stop: 10, h: 'mid', fx: 'dckHeavy', sfx: 'dckBatonHeavy', big: 2, dckVuln: 14 },
    ],
    noPush: [4, 24],
    ev: [[2, 'dckComboKCF'], [23, 'dckLCFImpactFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 620);
      if (!dckCanHold(F, O)) return;
      if (f >= 4 && f <= 21) { dckShove(F, O, 4.0); dckPin(M, F, O, f, 4, 21, 'hitMid'); chaseTo(F, O, 80, 380); }
      if (f >= 21 && f <= 24) F.vx = F.face * 340;
    },
    cancel: ['X'], cw: [27, 45],
  },

  // ================= chute ↓ : Prova Forense (FXD.dckComboMarker) =================
  KD2: {
    name: 'Gancho de Calcanhar', s: 5, a: 4, r: 16,
    anim: [[0, 'dckSweep'], [2, 'dckScoopKickW', 'o'], [5, { p: 'dckScoopKick', gh: 0.8 }, 'snap'], [9, 'dckScoopKick'], [16, 'dckScoopKickW', 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: DCK_BOOT, pad: 23, dmg: 36, stun: 26, bstun: 12, kb: [80, -450], akb: [70, -430], stop: 5, h: 'low', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 8 }],
    ev: [[5, 'dckBootFx']],
  },
  KCD: {
    name: 'Prova Forense', s: 3, a: 24, r: 22, multi: true,
    anim: [
      [0, 'dckScoopKick'], [1, 'dckSweepW', 'o'], [3, { p: 'dckSweep', gh: 0.8 }, 'snap'],
      [8, 'dckBackSlashW', 'o'], [11, { p: 'dckHoistCuff', gh: 0.85 }, 'snap'], [15, 'dckHoistCuff'],
      [18, 'dckHeelDropW', 'o'], [22, { p: 'dckHeelDrop', gh: 1, sq: 0.88 }, 'snap'], [28, { p: 'dckHeelDrop', sq: 1 }],
      [38, 'ready', 'sine'], [49, 'ready'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -95, 195, 95], dmg: 24, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -80], stop: 4, h: 'low', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 6 },
      { f: 11, n: 3, box: [-20, -180, 210, 180], dmg: 22, stun: 32, bstun: 10, kb: [0, -320], akb: [0, -320], stop: 4, h: 'mid', fx: 'dckCuff', sfx: 'dckCuffSnap', dckVuln: 8 },
      { f: 16, n: 2, box: [-20, -210, 210, 210], dmg: 20, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'dckBaton', sfx: 'dckBaton', dckVuln: 8 },
      { f: 22, n: 4, box: [-30, -210, 225, 220], dmg: 62, stun: 38, bstun: 16, kb: [100, 960], akb: [100, 1100], gb: true, stop: 10, h: 'high', fx: 'dckHeavy', sfx: 'dckBatonHeavy', big: 2, dckVuln: 14 },
    ],
    noPush: [4, 26],
    ev: [[2, 'dckComboKCD'], [11, 'dckCuffRingFx'], [22, 'dckFloorSlamFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 600);
      if (!dckCanHold(F, O)) return;
      if (f >= 4 && f <= 10) dckHoldAt(O, F.x + F.face * 74, -24, 0.45, 'dckPinned');
      if (f >= 11 && f <= 21) dckHoldAt(O, F.x + F.face * 72, lerp(-36, -120, Ease.o(Math.min(1, (f - 10) / 8))), 0.5, 'airHit');
      if (f >= 4 && f <= 21) F.vx = 0;
    },
    cancel: ['X'], cw: [26, 44],
  },

  // ================= chute ↑ : Escolta Aérea (FXD.dckComboBeacon) =================
  KU2: {
    name: 'Segundo Salto Tático', s: 6, a: 4, r: 17, landEnds: true, landLag: 8,
    anim: [[0, 'dckApex'], [2, 'dckTuck', 'o'], [6, { p: 'dckAirKickUp', gh: 0.8 }, 'snap'], [10, 'dckAirKickUp'], [18, 'dckFall', 'o'], [27, 'dckFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1120, 260); },
    hits: [{ f: 6, n: 4, seg: DCK_BOOT, pad: 23, dmg: 36, stun: 30, kb: [60, -760], akb: [60, -800], stop: 5, h: 'mid', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 8 }],
    ev: [[6, 'dckBootFx']],
  },
  KCU: {
    name: 'Escolta Aérea', s: 3, a: 26, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'dckAirKickUp'], [1, 'dckTuck', 'o'], [3, { p: 'dckKneeUp', gh: 0.8 }, 'snap'], [7, 'dckTuck', 'o'],
      [10, { p: 'dckAirKickUp', gh: 0.85 }, 'snap'], [14, 'dckAirBatonW', 'o'], [17, { p: 'dckAirBaton', gh: 0.9 }, 'snap'],
      [21, 'dckAirStompW', 'o'], [25, { p: 'dckEscortDrop', gh: 1 }, 'snap'], [31, 'dckEscortDrop'],
      [41, 'dckFall', 'sine'], [51, 'dckFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: DCK_BOOT, pad: 26, dmg: 22, stun: 30, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 6 },
      { f: 10, n: 3, box: [-20, -220, 200, 270], dmg: 20, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 6 },
      { f: 17, n: 3, box: [-20, -220, 210, 270], dmg: 22, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'dckBaton', sfx: 'dckBaton', dckVuln: 8 },
      { f: 25, n: 4, box: [-40, -180, 235, 300], dmg: 64, stun: 36, kb: [140, 960], akb: [140, 1100], gb: true, stop: 10, h: 'high', fx: 'dckHeavy', sfx: 'dckBatonHeavy', big: 2, dckVuln: 14 },
    ],
    ev: [[2, 'dckComboKCU'], [17, 'dckBatonFx'], [25, 'dckFloorSlamFx']],
    script(M, F, O, f) {
      if (!dckCanHold(F, O)) return;
      if (dckCarryFresh(F, f, 4, 18)) F.dckTopY = Math.min(F.y - 255, -295);
      dckCarry(F, O, f, 4, 18, F.dckTopY || -295, 64, -30, 'sine');
      if (f >= 19 && f <= 24) {
        dckGoTo(F, F.x, (F.dckTopY || -295) - 24);
        dckHoldAt(O, F.x + F.face * 64, F.y + 12, 0.4, 'airHit');
      }
      if (f >= 25 && f <= 30) dckGoTo(F, F.x + F.face * 2, lerp((F.dckTopY || -295) - 24, -10, Ease.i2((f - 24) / 6)));
    },
    cancel: ['X'], cw: [30, 46],
  },

  // ================= chute ← : Contra-Emboscada (FXD.dckComboReticle) =================
  KB2: {
    name: 'Retorno Giratório', s: 8, a: 4, r: 17,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'dckBackHeelW', turn: 2.5 }, 'i2'], [8, { p: 'dckBackHeel2', turn: 3, gh: 0.75 }, 'snap'], [12, { p: 'dckBackHeel2', turn: 3.1 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [29, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 600], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [DCK_BOOT, DCK_BACK_BOOT], pad: 25, dmg: 34, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 10 }],
    ev: [[8, 'dckBootFx']],
  },
  KCB: {
    name: 'Contra-Emboscada', s: 3, a: 25, r: 23, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, 'dckKickW', 'o'], [3, { p: 'dckKick', gh: 0.8 }, 'snap'],
      [6, { p: 'dckAmbushSpin', turn: 0.4, gh: 0.65 }, 'o'], [10, { p: 'dckAmbushSpin', turn: 1.0, gh: 0.9 }, 'l'],
      [14, { p: 'dckAmbushSpin', turn: 1.6, gh: 0.9 }, 'l'], [18, { p: 'dckAmbushSpin', turn: 2.2, gh: 0.7 }, 'o'],
      [21, { p: 'dckBackHeelW', turn: 2.5, gh: 0.5 }, 'i2'], [24, { p: 'dckBackHeel', turn: 3, gh: 1, glow: 1 }, 'snap'],
      [30, { p: 'dckBackHeel', turn: 3.1 }], [40, { p: 'ready', turn: 4, gh: 0 }, 'o'], [51, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: DCK_BOOT, pad: 23, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 6 },
      { f: 9, n: 3, box: [-130, -200, 260, 200], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'dckBulletHit', sfx: 'dckGunshot', dckVuln: 8 },
      { f: 15, n: 3, box: [-130, -200, 260, 200], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 8 },
      { f: 24, n: 4, box: [-20, -205, 230, 205], dmg: 66, stun: 36, bstun: 16, kb: [960, -280], akb: [960, -300], wb: true, stop: 10, h: 'mid', fx: 'dckHeavy', sfx: 'dckBatonHeavy', big: 2, dckVuln: 14 },
    ],
    noPush: [4, 23],
    ev: [[2, 'dckComboKCB'], [24, 'dckLCFImpactFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!dckCanHold(F, O)) return;
      dckPin(M, F, O, f, 4, 23, 'cineSpin');
      dckThrough(M, F, O, f, 6, 17, 94);
      if (f >= 18 && f <= 23) dckFaceO(F, O);
      if (f >= 21 && f <= 24) F.vx = F.face * 150;
    },
    cancel: ['X'], cw: [28, 47],
  },
});
