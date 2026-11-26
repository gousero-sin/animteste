// Dormam, o Soberano da Dimensão Negra — 9 etapas 2 e os 9 combos fluidos restantes (total: 49 golpes).
// Combos fluidos (cada um com peça FXD sólida única em src/fx/dormam-combo.js):
//   LC  Trindade Faltine (drmComboTrindade) · LCF Corredor do Abismo (drmComboCorredor) · LCD Prisão de Obsidiana (drmComboPrisao)
//   LCU Espiral Galáctica (drmComboEspiral) · LCB Espelho Invertido (drmComboEspelho)   · KC  Tempestade de Runas (drmComboRunas)
//   KCF Aríete Planar (drmComboAriete)      · KCD Fossa Dimensional (drmComboFossa)     · KCU Zênite do Caos (drmComboZenite)
//   KCB Órbita Quebrada (drmComboOrbita)
'use strict';

function drmShove(F, O, dx) {
  const lim = drmLim();
  O.x = clamp(O.x + F.face * dx, -lim, lim);
  O.vx = 0;
}

function drmThrough(M, F, O, f, f0, f1, gap) {
  if (f < f0 || f > f1) return;
  const fresh = f === f0 || (F.drmThF !== f - 1 && F.drmThF !== f);
  F.drmThF = f;
  if (fresh) {
    const side = sgn(O.x - F.x) || F.face, lim = drmLim();
    F.drmPx0 = F.x;
    F.drmPx1 = clamp(O.x + side * gap, -lim, lim);
  }
  const u = Ease.io((f - f0 + 1) / (f1 - f0 + 1));
  drmGoTo(F, lerp(F.drmPx0, F.drmPx1, u), 0);
  F.noPush = 1;
  if (f === f1) { F.vx = 0; F.noPush = 0; }
  void M;
}

function drmCarryFresh(F, f, f0, f1) {
  return f >= f0 && f <= f1 && (f === f0 || (F.drmCf !== f - 1 && F.drmCf !== f));
}

function drmCarry(F, O, f, f0, f1, y1, dx, dy, ease) {
  if (f < f0 || f > f1) return;
  if (drmCarryFresh(F, f, f0, f1)) { F.drmCy0 = F.y; F.drmCx0 = F.x; }
  F.drmCf = f;
  const u = (Ease[ease || 'o'])((f - f0 + 1) / (f1 - f0 + 1));
  drmGoTo(F, F.drmCx0, lerp(F.drmCy0, y1, u));
  drmHoldAt(O, F.x + F.face * dx, F.y + dy, 0.6, 'drmHeld');
}

Object.assign(DRM_DEF.poses, drmPoses({
  // Etapas 2
  drmStep2: { hip: [28, -74], ln: 32, hd: -14, hF: [62, -10], hB: [-28, 10], fF: [68, 0], fB: [-38, -6], pl: 68, pa: -6, aux: 4, glow: 0.75 },
  drmLowTear2: { hip: [20, -48], ln: 42, hd: -12, hF: [58, 22], hB: [-24, 22], fF: [66, 0], fB: [-44, 0], pl: 62, pa: 14, aux: 1, glow: 0.75 },
  drmAirChase: { hip: [0, -94], ln: -12, hd: -18, hF: [48, -40], hB: [-28, -14], fF: [22, -38], fB: [-14, -20], pl: 56, pa: -54, aux: 1, glow: 0.75 },
  drmPullClaw: { hip: [16, -78], ln: 20, hd: -8, hF: [58, -12], hB: [-28, 8], fF: [52, 0], fB: [-36, -4], pl: 62, pa: -10, aux: 2, glow: 0.75 },
  drmKick2: { hip: [14, -88], ln: -10, hd: -4, hF: [28, -4], hB: [-26, 12], fF: [-18, 0], fB: [82, -46], glow: 0.55 },
  drmHopKick: { hip: [12, -96], ln: -24, hd: 6, hF: [20, 4], hB: [-32, 6], fF: [90, -58], fB: [34, -38], glow: 0.65 },
  drmScoopW: { hip: [-8, -60], ln: 22, hd: -6, hF: [30, 16], hB: [-18, 24], fF: [34, 0], fB: [-44, 0] },
  drmScoop: { hip: [6, -76], ln: -14, hd: -6, hF: [24, 4], hB: [-28, 12], fF: [90, -34], fB: [-24, 0], glow: 0.6 },
  drmAirKickUp: { hip: [0, -94], ln: -24, hd: -10, hF: [24, -18], hB: [-28, 8], fF: [66, -84], fB: [-8, -20], glow: 0.65 },
  drmSpinKick2: { hip: [8, -88], ln: 28, hd: 10, hF: [22, 8], hB: [-16, 16], fF: [24, 0], fB: [-98, -72], glow: 0.65 },
  // Poses exclusivas de combos fluidos
  drmCorridorA: { hip: [22, -74], ln: 30, hd: -12, hF: [58, -4], hB: [30, 12], fF: [62, 0], fB: [-40, -6], pl: 60, pa: -6, aux: 4, glow: 0.85 },
  drmCorridorB: { hip: [28, -70], ln: 36, hd: -14, hF: [62, -12], hB: [36, 4], fF: [68, 0], fB: [-38, -6], pl: 74, pa: -12, aux: 4, glow: 1 },
  drmPrisonHold: { hip: [8, -66], ln: 30, hd: 10, hF: [46, 22], hB: [38, -14], fF: [48, 0], fB: [-38, 0], pl: 52, pa: 38, aux: 2, glow: 0.9 },
  drmSpiralUp: { hip: [0, -96], ln: -10, hd: -24, hF: [42, -54], hB: [-38, -36], fF: [12, -28], fB: [-10, -16], pl: 64, pa: -86, aux: 0, glow: 1 },
  drmSpiralDown: { hip: [0, -86], ln: 44, hd: 14, hF: [52, 32], hB: [28, 28], fF: [-24, -38], fB: [-40, -26], pl: 68, pa: 62, aux: 2, glow: 1 },
  drmMirrorVault: { hip: [-4, -94], ln: -16, hd: 8, hF: [46, -24], hB: [-42, -16], fF: [24, -34], fB: [-20, -20], pl: 46, pa: -36, aux: 3, glow: 0.95 },
  drmRuneKickA: { hip: [6, -84], ln: -14, hd: 4, hF: [28, -6], hB: [-28, 8], fF: [82, -30], fB: [-24, 0], pl: 28, pa: -40, aux: 0, glow: 0.7 },
  drmRuneKickB: { hip: [8, -84], ln: -16, hd: 4, hF: [26, -4], hB: [-30, 10], fF: [-22, 0], fB: [84, -34], pl: 32, pa: -48, aux: 0, glow: 0.85 },
  drmRamW: { hip: [-16, -74], ln: -10, hd: 6, hF: [14, -4], hB: [-32, 14], fF: [32, 0], fB: [-48, 0], pl: 34, pa: -20, aux: 3, glow: 0.75 },
  drmRam: { hip: [30, -68], ln: 38, hd: -8, hF: [54, -8], hB: [-22, 16], fF: [70, 0], fB: [-38, -8], pl: 70, pa: -6, aux: 4, glow: 1 },
  drmChasmLift: { hip: [8, -88], ln: -12, hd: -14, hF: [50, -38], hB: [-30, -18], fF: [42, 0], fB: [-34, 0], pl: 58, pa: -64, aux: 2, glow: 0.9 },
  drmChasmStompW: { hip: [0, -94], ln: -16, hd: 4, hF: [30, -20], hB: [-22, 4], fF: [30, -68], fB: [-20, 0], glow: 0.8 },
  drmChasmStomp: { hip: [16, -66], ln: 30, hd: 12, hF: [34, 14], hB: [-22, 16], fF: [64, 0], fB: [-34, 0], pl: 46, pa: 40, aux: 2, glow: 1 },
  drmZenithDrop: { hip: [0, -88], ln: 34, hd: 14, hF: [34, -14], hB: [-28, -10], fF: [56, 22], fB: [38, 18], pl: 58, pa: 56, aux: 4, glow: 1 },
  drmOrbitSpin: { hip: [0, -72], ln: 24, hd: -8, hF: [44, -8], hB: [-36, 8], fF: [40, 0], fB: [-42, -6], pl: 42, pa: -14, aux: 1, glow: 0.85 },
}));

Object.assign(MOVES.dormam, {
  // ================= leve → : Corredor do Abismo (FXD.drmComboCorredor) =================
  LF2: {
    name: 'Corte Distorcido', s: 6, a: 3, r: 15,
    anim: [[0, 'drmStep'], [2, 'drmStepW', 'o'], [6, { p: 'drmStep2', gh: 0.75 }, 'snap'], [9, 'drmStepOver', 'o'], [16, 'drmSpellEnd', 'sine'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 600], [7, 220], [10, 0]],
    hits: [{ f: 6, n: 3, seg: DRM_SPELL, pad: 22, dmg: 30, stun: 21, bstun: 11, kb: [195, 0], stop: 4, h: 'mid', fx: 'drmSlash', sfx: 'drmSlash', drmSpell: true }],
    ev: [[2, 'drmStepFx'], [6, 'drmLanceFx']],
  },
  LCF: {
    name: 'Corredor do Abismo', s: 3, a: 24, r: 23, multi: true,
    anim: [
      [0, 'drmStep2'], [1, 'drmStepW', 'o'], [3, { p: 'drmCorridorA', gh: 0.75 }, 'snap'], [6, 'drmStepW', 'o'],
      [9, { p: 'drmCorridorB', gh: 0.85 }, 'snap'], [12, 'drmCorridorA', 'o'], [15, { p: 'drmCorridorB', gh: 0.9 }, 'snap'],
      [19, 'drmLanceW', 'o'], [23, { p: 'drmLance', gh: 1 }, 'snap'], [28, { p: 'drmLanceOver', gh: 0.35 }, 'o'], [38, 'drmSpellEnd', 'sine'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: DRM_SPELL, pad: 26, dmg: 22, stun: 28, bstun: 10, kb: [30, 0], stop: 3, h: 'mid', fx: 'drmSpark', sfx: 'drmCast', drmSpell: true },
      { f: 9, n: 3, box: [0, -180, 200, 180], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'drmFlame', sfx: 'drmSlash', drmSpell: true },
      { f: 15, n: 3, box: [0, -180, 200, 180], dmg: 20, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'drmFlame', sfx: 'drmCast', drmSpell: true },
      { f: 23, n: 4, box: [-10, -190, 230, 190], dmg: 66, stun: 36, bstun: 16, kb: [960, -280], akb: [960, -300], wb: true, stop: 10, h: 'mid', fx: 'drmHeavy', sfx: 'drmHeavy', big: 2, drmSpell: true },
    ],
    noPush: [4, 25],
    ev: [[2, 'drmComboLCF'], [9, 'drmSlashFx'], [15, 'drmSlashFx'], [23, 'drmLanceFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 580);
      if (!drmCanHold(F, O)) return;
      if (f >= 4 && f <= 21) { drmShove(F, O, 4.4); drmPin(M, F, O, f, 4, 21, 'drmHeld'); chaseTo(F, O, 82, 440); }
    },
    cancel: ['X'], cw: [27, 45],
  },

  // ================= leve ↓ : Prisão de Obsidiana (FXD.drmComboPrisao) =================
  LD2: {
    name: 'Rasgo Sombrio', s: 6, a: 3, r: 15,
    anim: [[0, 'drmLowTear'], [3, 'drmLowTearW', 'o'], [6, { p: 'drmLowTear2', gh: 0.75 }, 'snap'], [9, 'drmLowTear', 'o'], [16, 'drmLowTearW', 'sine'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 280], [7, 0]],
    hits: [{ f: 6, n: 3, seg: DRM_SPELL, pad: 24, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'drmSlash', sfx: 'drmSlash', drmSpell: true }],
    ev: [[6, 'drmSweepFx']],
  },
  LCD: {
    name: 'Prisão de Obsidiana', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'drmLowTear2'], [1, 'drmLowTearW', 'o'], [3, { p: 'drmLowTear2', gh: 0.8 }, 'snap'], [8, 'drmPrisonHold', 'o'],
      [11, { p: 'drmCollapse', gh: 0.75 }, 'snap'], [15, 'drmCollapseW', 'o'], [18, { p: 'drmPrisonHold', gh: 0.85 }, 'snap'],
      [21, 'drmCollapseW', 'o'], [26, { p: 'drmCollapse', gh: 1, sq: 0.88 }, 'snap'], [31, { p: 'drmCollapseOver', sq: 1, gh: 0.35 }, 'o'],
      [41, 'drmSpellEnd', 'sine'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 4, box: [0, -95, 205, 95], dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'drmSpark', sfx: 'drmCast', drmSpell: true },
      { f: 11, n: 3, box: [-30, -140, 215, 140], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'drmRiftHit', sfx: 'drmRiftOpen', drmSpell: true },
      { f: 18, n: 3, box: [-30, -140, 215, 140], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'drmRiftHit', sfx: 'drmCast', drmSpell: true },
      { f: 26, n: 4, box: [-30, -185, 225, 190], dmg: 60, stun: 38, bstun: 16, kb: [120, 960], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'drmHeavy', sfx: 'drmCollapse', big: 2, drmSpell: true },
    ],
    noPush: [3, 28],
    ev: [[2, 'drmComboLCD'], [11, 'drmCrushFx'], [26, 'drmFloorShockFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 78, 560);
      if (!drmCanHold(F, O)) return;
      if (f >= 4 && f <= 25) {
        drmHoldAt(O, F.x + F.face * 78, -24, 0.45, 'drmCrushed');
        F.vx = 0;
      }
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= leve ↑ : Espiral Galáctica (FXD.drmComboEspiral) =================
  LU2: {
    name: 'Voo do Vazio', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'drmCutTop'], [2, 'drmCrouch', 'o'], [4, { p: 'drmRise', gh: 0.5 }, 'o'], [7, { p: 'drmAirChase', gh: 0.8 }, 'snap'], [11, 'drmAirChase'], [20, 'drmFall', 'sine'], [30, 'drmFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -820, 440);
      if (f >= 3 && f <= 10) chaseTo(F, O, 66, 520);
    },
    hits: [{ f: 7, n: 4, seg: DRM_SPELL, pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'drmSlash', sfx: 'drmSlash', drmSpell: true }],
    ev: [[7, 'drmUpperFx']],
  },
  LCU: {
    name: 'Espiral Galáctica', s: 3, a: 25, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'drmAirChase'], [1, 'drmAirClawW', 'o'], [3, { p: 'drmSpiralUp', gh: 0.85 }, 'snap'], [13, { p: 'drmSpiralUp', gh: 0.9, ln: -16 }, 'sine'],
      [18, { p: 'drmAirCrushW', gh: 0.75 }, 'o'], [24, { p: 'drmAirCrushW', hd: -20, glow: 1 }, 'sine'],
      [26, { p: 'drmSpiralDown', gh: 1 }, 'snap'], [32, 'drmSpiralDown'], [42, 'drmFall', 'sine'], [52, 'drmFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: DRM_SPELL, pad: 28, dmg: 22, stun: 30, kb: [20, -300], akb: [20, -300], stop: 3, h: 'mid', fx: 'drmSpark', sfx: 'drmCast', drmSpell: true },
      { f: 8, n: 3, box: [-30, -210, 205, 260], dmg: 20, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'drmFlame', sfx: 'drmPillar', drmSpell: true },
      { f: 13, n: 3, box: [-30, -210, 205, 260], dmg: 20, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'drmFlame', sfx: 'drmCast', drmSpell: true },
      { f: 26, n: 4, box: [-50, -180, 245, 300], dmg: 62, stun: 36, kb: [130, 960], akb: [130, 1120], gb: true, stop: 10, h: 'high', fx: 'drmHeavy', sfx: 'drmHeavy', big: 2, drmSpell: true },
    ],
    ev: [[2, 'drmComboLCU'], [18, 'drmGlintFx'], [26, 'drmCrushFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 66, 520);
      if (!drmCanHold(F, O)) return;
      if (drmCarryFresh(F, f, 4, 15)) F.drmTopY = Math.min(F.y - 280, -320);
      drmCarry(F, O, f, 4, 15, F.drmTopY || -320, 66, -44, 'o');
      if (f >= 16 && f <= 23) {
        drmGoTo(F, F.x, (F.drmTopY || -320) - 30 * Math.sin(Math.PI * (f - 15) / 8));
        drmHoldAt(O, F.x + F.face * 66, F.y + 20, 0.35, 'drmHeld');
      }
      if (f >= 24 && f <= 30) {
        const u = (f - 23) / 7;
        drmGoTo(F, F.x + F.face * 3, lerp((F.drmTopY || -320) - 16, -10, Ease.i2(u)));
        if (f <= 25) drmHoldAt(O, F.x + F.face * 64, Math.min(-2, F.y + 54), 0.5, 'airHit');
      }
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= leve ← : Espelho Invertido (FXD.drmComboEspelho) =================
  LB2: {
    name: 'Garra de Retorno', s: 8, a: 4, r: 17,
    anim: [[0, 'drmRetreat'], [3, 'drmBackSwipeW', 'o'], [8, { p: 'drmPullClaw', gh: 0.8 }, 'snap'], [12, 'drmPullClaw'], [18, 'drmSpellEnd', 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 540], [8, 140], [10, 0], [14, -90], [18, 0]],
    hits: [{ f: 8, n: 4, seg: DRM_SPELL, pad: 24, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 86, stop: 4, h: 'mid', fx: 'drmRiftHit', sfx: 'drmCompress', drmSpell: true }],
    ev: [[8, 'drmPullFx']],
  },
  LCB: {
    name: 'Espelho Invertido', s: 3, a: 27, r: 24, multi: true,
    anim: [
      [0, 'drmPullClaw'], [1, 'drmBackSwipeW', 'o'], [3, { p: 'drmPullClaw', gh: 0.85 }, 'snap'],
      [7, { p: 'drmPullClaw', ln: 24, gh: 0.7 }, 'sine'], [12, { p: 'drmMirrorVault', turn: 1.0, gh: 0.9 }, 'l'],
      [17, { p: 'drmMirrorVault', turn: 1.65, gh: 0.9 }, 'l'], [21, { p: 'drmLanceW', turn: 2, gh: 0.5 }, 'o'],
      [25, { p: 'drmLance', turn: 2, gh: 1 }, 'snap'], [30, { p: 'drmLanceOver', turn: 2, gh: 0.35 }, 'o'],
      [40, { p: 'drmSpellEnd', turn: 2 }, 'sine'], [54, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: DRM_SPELL, pad: 26, dmg: 22, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'drmSpark', sfx: 'drmCast', drmSpell: true },
      { f: 10, n: 3, box: [-80, -200, 240, 210], dmg: 18, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'drmRiftHit', sfx: 'drmRiftOpen', drmSpell: true },
      { f: 17, n: 3, box: [-80, -200, 240, 210], dmg: 18, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'drmFlame', sfx: 'drmWarpClaw', drmSpell: true },
      { f: 25, n: 4, box: [-20, -200, 235, 205], dmg: 64, stun: 36, bstun: 16, kb: [960, -270], akb: [960, -290], wb: true, stop: 10, h: 'mid', fx: 'drmHeavy', sfx: 'drmHeavy', big: 2, drmSpell: true },
    ],
    noPush: [4, 24],
    ev: [[2, 'drmComboLCB'], [25, 'drmLanceFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!drmCanHold(F, O)) return;
      if (f >= 4 && f <= 6) drmPin(M, F, O, f, 4, 6, 'drmHeld');
      if (f === 7) {
        const lim = drmLim(), d = clamp(Math.abs(O.x - F.x) / 2, 56, 80);
        F.drmCx = clamp((F.x + O.x) / 2, -lim + d, lim - d);
        F.drmCd = d;
        F.drmCs = sgn(F.x - O.x) || -F.face;
      }
      if (f >= 7 && f <= 20 && F.drmCs) {
        const u = Ease.io((f - 6) / 14), a = Math.PI * u, c = Math.cos(a), h = Math.sin(a) * 78;
        drmGoTo(F, F.drmCx + F.drmCs * c * F.drmCd, -h * 0.45);
        F.noPush = 1;
        drmHoldAt(O, F.drmCx - F.drmCs * c * F.drmCd, -16 - h * 0.85, 0.65, 'cineSpin');
        if (Math.abs(O.x - F.x) > 8) drmFaceO(F, O);
      }
      if (f >= 21 && f <= 24) {
        drmFaceO(F, O);
        drmHoldAt(O, F.x + F.face * 78, -34, 0.55, 'airHit');
      }
    },
    cancel: ['X'], cw: [29, 49],
  },

  // ================= chute parado : Tempestade de Runas (FXD.drmComboRunas) =================
  K2: {
    name: 'Segundo Chute Etéreo', s: 7, a: 4, r: 17,
    anim: [[0, 'drmKick'], [3, 'drmKickW', 'o'], [7, { p: 'drmKick2', gh: 0.7 }, 'snap'], [11, 'drmKickOver', 'o'], [18, 'drmSpellEnd', 'sine'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 330], [8, 130], [11, 0]],
    hits: [{ f: 7, n: 4, seg: DRM_BACK_BOOT, pad: 22, dmg: 40, stun: 23, bstun: 13, kb: [330, 0], stop: 5, h: 'mid', fx: 'drmBoot', sfx: 'drmBoot', drmSpell: false }],
    ev: [[7, 'drmBootFx']],
  },
  KC: {
    name: 'Tempestade de Runas', s: 3, a: 25, r: 22, multi: true,
    anim: [
      [0, 'drmKick2'], [1, 'drmKickW', 'o'], [3, { p: 'drmRuneKickA', gh: 0.8 }, 'snap'], [6, 'drmKickW', 'o'],
      [8, { p: 'drmRuneKickB', gh: 0.8 }, 'snap'], [11, 'drmKickW', 'o'], [13, { p: 'drmRuneKickA', gh: 0.85 }, 'snap'],
      [16, 'drmKickW', 'o'], [18, { p: 'drmRuneKickB', gh: 0.9 }, 'snap'],
      [21, 'drmStepKickW', 'o'], [24, { p: 'drmStepKick', gh: 1, glow: 1 }, 'snap'], [29, { p: 'drmKickOver', gh: 0.3 }, 'o'],
      [39, 'drmSpellEnd', 'sine'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: DRM_BOOT, pad: 24, dmg: 18, stun: 26, bstun: 10, kb: [20, 0], stop: 3, h: 'mid', fx: 'drmBoot', sfx: 'drmBoot', drmSpell: false },
      { f: 8, n: 3, box: [0, -180, 190, 180], dmg: 18, stun: 26, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'drmFlame', sfx: 'drmCast', drmSpell: true },
      { f: 13, n: 3, box: [0, -180, 190, 180], dmg: 20, stun: 26, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'drmFlame', sfx: 'drmBoot', drmSpell: true },
      { f: 18, n: 3, box: [0, -180, 190, 180], dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'drmRiftHit', sfx: 'drmRiftEcho', drmSpell: true },
      { f: 24, n: 4, seg: DRM_BOOT, pad: 28, dmg: 58, stun: 36, bstun: 16, kb: [940, -320], akb: [940, -340], wb: true, stop: 10, h: 'mid', fx: 'drmHeavy', sfx: 'drmHeavy', big: 2, drmSpell: true },
    ],
    noPush: [4, 23],
    ev: [[1, 'drmComboKC'], [8, 'drmPalmFx'], [18, 'drmPalmFx'], [24, 'drmCrushFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!drmCanHold(F, O)) return;
      drmPin(M, F, O, f, 4, 23, 'drmHeld');
      if (f >= 4 && f <= 21) chaseTo(F, O, 80, 240);
      if (f >= 22 && f <= 25) F.vx = F.face * 240;
    },
    cancel: ['X'], cw: [28, 46],
  },

  // ================= chute → : Aríete Planar (FXD.drmComboAriete) =================
  KF2: {
    name: 'Passo Fracturado', s: 7, a: 5, r: 18,
    anim: [[0, 'drmStepKick'], [3, 'drmStepKickW', 'o'], [7, { p: 'drmHopKick', gh: 0.8 }, 'snap'], [12, 'drmHopKick'], [19, 'drmLand', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 720], [10, 460], [14, 0]],
    impulse: [[4, -400]],
    hits: [{ f: 7, n: 5, seg: [DRM_BOOT, DRM_BACK_BOOT], pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [370, 0], akb: [370, -200], stop: 5, h: 'mid', fx: 'drmBoot', sfx: 'drmBoot', drmSpell: false }],
    ev: [[3, 'drmStepFx'], [7, 'drmBootFx']],
  },
  KCF: {
    name: 'Aríete Planar', s: 3, a: 25, r: 23, multi: true,
    anim: [
      [0, 'drmHopKick'], [1, 'drmStepKickW', 'o'], [3, { p: 'drmRuneKickA', gh: 0.8 }, 'snap'], [7, 'drmStepKickW', 'o'],
      [10, { p: 'drmRuneKickB', gh: 0.85 }, 'snap'], [14, 'drmStepKickW', 'o'], [16, { p: 'drmRuneKickA', gh: 0.9 }, 'snap'],
      [19, 'drmRamW', 'o'], [23, { p: 'drmRam', gh: 1 }, 'snap'], [29, 'drmRam'], [38, 'drmSpellEnd', 'sine'], [51, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: DRM_BOOT, pad: 26, dmg: 26, stun: 30, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'drmBoot', sfx: 'drmBoot', drmSpell: false },
      { f: 10, n: 3, box: [0, -185, 200, 185], dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'drmBoot', sfx: 'drmBoot', drmSpell: false },
      { f: 16, n: 3, box: [0, -185, 200, 185], dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'drmFlame', sfx: 'drmCast', drmSpell: true },
      { f: 23, n: 4, box: [-10, -200, 230, 200], dmg: 66, stun: 36, bstun: 16, kb: [1000, -280], akb: [1000, -300], wb: true, stop: 10, h: 'mid', fx: 'drmHeavy', sfx: 'drmHeavy', big: 2, drmSpell: true },
    ],
    noPush: [4, 24],
    ev: [[2, 'drmComboKCF'], [10, 'drmStepFx'], [23, 'drmLanceFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 86, 620);
      if (!drmCanHold(F, O)) return;
      if (f >= 4 && f <= 21) { drmShove(F, O, 4.0); drmPin(M, F, O, f, 4, 21, 'drmHeld'); chaseTo(F, O, 82, 380); }
      if (f >= 21 && f <= 24) F.vx = F.face * 340;
    },
    cancel: ['X'], cw: [27, 46],
  },

  // ================= chute ↓ : Fossa Dimensional (FXD.drmComboFossa) =================
  KD2: {
    name: 'Gancho do Limbo', s: 5, a: 4, r: 17,
    anim: [[0, 'drmLowKick'], [2, 'drmScoopW', 'o'], [5, { p: 'drmScoop', gh: 0.8 }, 'snap'], [9, 'drmScoop'], [16, 'drmScoopW', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: DRM_BOOT, pad: 24, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'drmBoot', sfx: 'drmBoot', drmSpell: false }],
    ev: [[5, 'drmBootFx']],
  },
  KCD: {
    name: 'Fossa Dimensional', s: 3, a: 24, r: 23, multi: true,
    anim: [
      [0, 'drmScoop'], [1, 'drmLowKickW', 'o'], [3, { p: 'drmLowKick', gh: 0.8 }, 'snap'],
      [8, 'drmBackSwipeW', 'o'], [11, { p: 'drmChasmLift', gh: 0.85 }, 'snap'], [15, 'drmChasmLift'],
      [18, 'drmChasmStompW', 'o'], [22, { p: 'drmChasmStomp', gh: 1, sq: 0.88 }, 'snap'], [28, { p: 'drmChasmStomp', sq: 1 }],
      [38, 'drmSpellEnd', 'sine'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -95, 200, 95], dmg: 26, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -80], stop: 4, h: 'low', fx: 'drmBoot', sfx: 'drmBoot', drmSpell: false },
      { f: 11, n: 3, box: [-20, -185, 215, 185], dmg: 24, stun: 32, bstun: 10, kb: [0, -320], akb: [0, -320], stop: 4, h: 'mid', fx: 'drmRiftHit', sfx: 'drmRiftOpen', drmSpell: true },
      { f: 16, n: 2, box: [-20, -210, 215, 210], dmg: 22, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'drmFlame', sfx: 'drmCast', drmSpell: true },
      { f: 22, n: 4, box: [-30, -215, 230, 220], dmg: 64, stun: 38, bstun: 16, kb: [100, 980], akb: [100, 1120], gb: true, stop: 10, h: 'high', fx: 'drmHeavy', sfx: 'drmCollapse', big: 2, drmSpell: true },
    ],
    noPush: [4, 26],
    ev: [[2, 'drmComboKCD'], [11, 'drmPullFx'], [22, 'drmFloorShockFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 600);
      if (!drmCanHold(F, O)) return;
      if (f >= 4 && f <= 10) drmHoldAt(O, F.x + F.face * 76, -24, 0.45, 'drmCrushed');
      if (f >= 11 && f <= 21) drmHoldAt(O, F.x + F.face * 74, lerp(-36, -124, Ease.o(Math.min(1, (f - 10) / 8))), 0.5, 'drmHeld');
      if (f >= 4 && f <= 21) F.vx = 0;
    },
    cancel: ['X'], cw: [26, 45],
  },

  // ================= chute ↑ : Zênite do Caos (FXD.drmComboZenite) =================
  KU2: {
    name: 'Salto do Soberano', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'drmApex'], [2, 'drmTuck', 'o'], [6, { p: 'drmAirKickUp', gh: 0.8 }, 'snap'], [10, 'drmAirKickUp'], [18, 'drmFall', 'o'], [28, 'drmFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1120, 260); },
    hits: [{ f: 6, n: 4, seg: DRM_BOOT, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'drmBoot', sfx: 'drmBoot', drmSpell: false }],
    ev: [[6, 'drmBootFx']],
  },
  KCU: {
    name: 'Zênite do Caos', s: 3, a: 26, r: 23, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'drmAirKickUp'], [1, 'drmTuck', 'o'], [3, { p: 'drmKneeUp', gh: 0.8 }, 'snap'], [7, 'drmTuck', 'o'],
      [10, { p: 'drmAirKickUp', gh: 0.85 }, 'snap'], [14, 'drmAirClawW', 'o'], [17, { p: 'drmAirClaw', gh: 0.9 }, 'snap'],
      [21, 'drmAirStompW', 'o'], [25, { p: 'drmZenithDrop', gh: 1 }, 'snap'], [31, 'drmZenithDrop'],
      [41, 'drmFall', 'sine'], [52, 'drmFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: DRM_BOOT, pad: 28, dmg: 24, stun: 30, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'drmBoot', sfx: 'drmBoot', drmSpell: false },
      { f: 10, n: 3, box: [-20, -220, 205, 270], dmg: 22, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'drmBoot', sfx: 'drmBoot', drmSpell: false },
      { f: 17, n: 3, box: [-20, -220, 215, 270], dmg: 24, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'drmSlash', sfx: 'drmSlash', drmSpell: true },
      { f: 25, n: 4, box: [-40, -185, 240, 300], dmg: 68, stun: 36, kb: [140, 980], akb: [140, 1120], gb: true, stop: 10, h: 'high', fx: 'drmHeavy', sfx: 'drmHeavy', big: 2, drmSpell: true },
    ],
    ev: [[2, 'drmComboKCU'], [10, 'drmBootFx'], [17, 'drmSlashFx'], [25, 'drmCrushFx']],
    script(M, F, O, f) {
      if (!drmCanHold(F, O)) return;
      if (drmCarryFresh(F, f, 4, 18)) F.drmTopY = Math.min(F.y - 260, -300);
      drmCarry(F, O, f, 4, 18, F.drmTopY || -300, 66, -30, 'sine');
      if (f >= 19 && f <= 24) {
        drmGoTo(F, F.x, (F.drmTopY || -300) - 24);
        drmHoldAt(O, F.x + F.face * 66, F.y + 12, 0.4, 'drmHeld');
      }
      if (f >= 25 && f <= 30) drmGoTo(F, F.x + F.face * 2, lerp((F.drmTopY || -300) - 24, -10, Ease.i2((f - 24) / 6)));
    },
    cancel: ['X'], cw: [30, 47],
  },

  // ================= chute ← : Órbita Quebrada (FXD.drmComboOrbita) =================
  KB2: {
    name: 'Retorno Astral', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'drmSpinKickW', turn: 2.5 }, 'i2'], [8, { p: 'drmSpinKick2', turn: 3, gh: 0.75 }, 'snap'], [12, { p: 'drmSpinKick2', turn: 3.1 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 600], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [DRM_BOOT, DRM_BACK_BOOT], pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 88, stop: 5, h: 'mid', fx: 'drmBoot', sfx: 'drmBoot', drmSpell: false }],
    ev: [[8, 'drmBootFx']],
  },
  KCB: {
    name: 'Órbita Quebrada', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, 'drmKickW', 'o'], [3, { p: 'drmKick', gh: 0.8 }, 'snap'],
      [6, { p: 'drmOrbitSpin', turn: 0.4, gh: 0.65 }, 'o'], [10, { p: 'drmOrbitSpin', turn: 1.0, gh: 0.9 }, 'l'],
      [14, { p: 'drmOrbitSpin', turn: 1.6, gh: 0.9 }, 'l'], [18, { p: 'drmOrbitSpin', turn: 2.2, gh: 0.7 }, 'o'],
      [21, { p: 'drmSpinKickW', turn: 2.5, gh: 0.5 }, 'i2'], [24, { p: 'drmSpinKick', turn: 3, gh: 1, glow: 1 }, 'snap'],
      [30, { p: 'drmSpinKick', turn: 3.1 }], [40, { p: 'ready', turn: 4, gh: 0 }, 'o'], [52, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: DRM_BOOT, pad: 24, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'drmBoot', sfx: 'drmBoot', drmSpell: false },
      { f: 9, n: 3, box: [-130, -200, 260, 200], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'drmFlame', sfx: 'drmCast', drmSpell: true },
      { f: 15, n: 3, box: [-130, -200, 260, 200], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'drmRiftHit', sfx: 'drmRiftEcho', drmSpell: true },
      { f: 24, n: 4, box: [-20, -205, 235, 205], dmg: 68, stun: 36, bstun: 16, kb: [980, -290], akb: [980, -310], wb: true, stop: 10, h: 'mid', fx: 'drmHeavy', sfx: 'drmHeavy', big: 2, drmSpell: true },
    ],
    noPush: [4, 23],
    ev: [[2, 'drmComboKCB'], [24, 'drmCrushFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!drmCanHold(F, O)) return;
      drmPin(M, F, O, f, 4, 23, 'cineSpin');
      drmThrough(M, F, O, f, 6, 17, 94);
      if (f >= 18 && f <= 23) drmFaceO(F, O);
      if (f >= 21 && f <= 24) F.vx = F.face * 150;
    },
    cancel: ['X'], cw: [28, 48],
  },
});

// Garante o cadastro completo dos 49 golpes em CHAR_DEFS.dormam
CHAR_DEFS.dormam = DRM_DEF;
