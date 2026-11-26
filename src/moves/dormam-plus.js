// Dormam, o Soberano da Dimensão Negra — golpes por direção (`LF`, `LU`, `LD`, `LB`, `HD` Colapso das Fendas,
// `HB`, `KF`, `KU`, `KB`), aéreos ↓ (`JLD`, `JHD`, `JKD`) e combo fluido neutro `LC` (Trindade Faltine).
'use strict';

Object.assign(DRM_DEF.poses, drmPoses({
  // LF: Estocada Dimensional
  drmStepW: { hip: [-10, -82], ln: 8, hd: -6, hF: [4, -6], hB: [-28, 12], fF: [30, 0], fB: [-44, 0], pl: 24, pa: -8, aux: 1, glow: 0.45 },
  drmStep: { hip: [22, -76], ln: 28, hd: -12, hF: [60, -8], hB: [-30, 12], fF: [62, 0], fB: [-38, -6], pl: 64, pa: -4, aux: 1, glow: 0.85 },
  drmStepOver: { hip: [25, -74], ln: 30, hd: -8, hF: [58, -2], hB: [-32, 16], fF: [64, 0], fB: [-40, -4], pl: 46, pa: 4, aux: 1, glow: 0.35 },
  // LU: Chama Ascendente
  drmCutUpW: { hip: [-6, -68], ln: 22, hd: -4, hF: [22, 24], hB: [-18, 26], fF: [34, 0], fB: [-40, 0], pl: 22, pa: 44, aux: 0, glow: 0.45 },
  drmCutUp: { hip: [12, -88], ln: -2, hd: -16, hF: [50, -32], hB: [-26, -4], fF: [44, 0], fB: [-32, -4], pl: 58, pa: -60, aux: 1, glow: 0.85 },
  drmCutTop: { hip: [6, -94], ln: -14, hd: -22, hF: [32, -52], hB: [-28, -14], fF: [38, 0], fB: [-28, -8], pl: 44, pa: -86, aux: 1, glow: 0.4 },
  // LD: Fissura Rasteira
  drmLowTearW: { hip: [-8, -60], ln: 24, hd: -4, hF: [16, 20], hB: [-18, 24], fF: [34, 0], fB: [-42, 0], pl: 22, pa: 28, aux: 1, glow: 0.45 },
  drmLowTear: { hip: [18, -50], ln: 40, hd: -10, hF: [54, 24], hB: [-24, 22], fF: [62, 0], fB: [-42, 0], pl: 56, pa: 22, aux: 1, glow: 0.8 },
  // LB: Recuo do Vazio
  drmBackSwipeW: { hip: [-8, -82], ln: 4, hd: -4, hF: [10, -10], hB: [-24, 12], fF: [34, 0], fB: [-40, 0], pl: 20, pa: -26, aux: 2, glow: 0.45 },
  drmBackSwipe: { hip: [14, -80], ln: 18, hd: -8, hF: [56, -12], hB: [-26, 8], fF: [48, 0], fB: [-34, -2], pl: 52, pa: -12, aux: 2, glow: 0.8 },
  drmRetreat: { hip: [-18, -82], ln: -8, hd: 2, hF: [34, -10], hB: [-28, 12], fF: [24, 0], fB: [-46, -6], pl: 22, pa: -36, aux: 0 },
  // HD: Colapso das Fendas
  drmCollapseW: { hip: [-10, -90], ln: -14, hd: -14, hF: [32, -52], hB: [-30, -44], fF: [30, 0], fB: [-40, 0], pl: 44, pa: -92, aux: 4, glow: 0.85 },
  drmCollapse: { hip: [18, -52], ln: 46, hd: 12, hF: [54, 34], hB: [30, 32], fF: [58, 0], fB: [-44, 0], pl: 64, pa: 48, aux: 2, glow: 1 },
  drmCollapseOver: { hip: [20, -48], ln: 50, hd: 16, hF: [56, 38], hB: [32, 36], fF: [60, 0], fB: [-46, 0], pl: 48, pa: 56, aux: 2, glow: 0.55 },
  // HB: Puxão Gravitacional
  drmPullW: { hip: [-8, -84], ln: 8, hd: -4, hF: [56, -18], hB: [-22, 8], fF: [34, 0], fB: [-42, 0], pl: 64, pa: -10, aux: 2, glow: 0.75 },
  drmPull: { hip: [-12, -88], ln: -16, hd: -6, hF: [18, -22], hB: [-36, 12], fF: [36, 0], fB: [-44, 0], pl: 36, pa: -26, aux: 2, glow: 0.95 },
  // KF, KU, KB
  drmStepKickW: { hip: [-10, -86], ln: 8, hd: -4, hF: [28, -4], hB: [-24, 14], fF: [22, -32], fB: [-28, 0] },
  drmStepKick: { hip: [14, -86], ln: -20, hd: 4, hF: [22, -2], hB: [-34, 10], fF: [90, -46], fB: [-28, 0], glow: 0.6 },
  drmKneeW: { hip: [-6, -60], ln: 24, hd: -4, hF: [28, 16], hB: [-18, 22], fF: [34, 0], fB: [-40, 0] },
  drmKneeUp: { hip: [12, -96], ln: -8, hd: -18, hF: [38, -32], hB: [-24, -10], fF: [38, -58], fB: [-12, -8], glow: 0.75 },
  drmSpinKickW: { hip: [-6, -88], ln: 18, hd: 4, hF: [26, -2], hB: [-22, 12], fF: [30, 0], fB: [-20, -32] },
  drmSpinKick: { hip: [8, -88], ln: 36, hd: 10, hF: [24, 14], hB: [-12, 18], fF: [26, 0], fB: [-98, -58], glow: 0.65 },
  // Aéreos ↓
  drmAirDownW: { hip: [0, -92], ln: -8, hd: 0, hF: [22, -38], hB: [-20, -14], fF: [20, -38], fB: [-14, -22], pl: 26, pa: -64, aux: 1 },
  drmAirDown: { hip: [0, -90], ln: 28, hd: 8, hF: [50, 26], hB: [-20, 18], fF: [22, -34], fB: [-14, -16], pl: 54, pa: 48, aux: 1, glow: 0.75 },
  drmAirMeteor: { hip: [0, -84], ln: 46, hd: 16, hF: [48, 36], hB: [-18, 22], fF: [-26, -38], fB: [-42, -28], pl: 66, pa: 70, aux: 2, glow: 1 },
  drmAirStompW: { hip: [0, -94], ln: 6, hd: -4, hF: [28, -18], hB: [-22, 4], fF: [20, -54], fB: [-14, -34] },
  drmAirStomp: { hip: [0, -92], ln: -12, hd: 6, hF: [24, -12], hB: [-26, 8], fF: [60, -4], fB: [-14, -38], glow: 0.65 },
  // LC — Trindade Faltine
  drmTri1: { hip: [16, -80], ln: 22, hd: -6, hF: [58, -18], hB: [-28, 10], fF: [52, 0], fB: [-36, 0], pl: 56, pa: -14, aux: 0, glow: 0.85 },
  drmTri2: { hip: [20, -78], ln: 26, hd: -8, hF: [58, 4], hB: [36, -24], fF: [56, 0], fB: [-38, 0], pl: 62, pa: 6, aux: 1, glow: 0.95 },
  drmTri3W: { hip: [-10, -92], ln: -20, hd: -18, hF: [24, -54], hB: [-26, -48], fF: [36, 0], fB: [-44, 0], pl: 46, pa: -96, aux: 2, glow: 1 },
  drmTri3: { hip: [24, -68], ln: 40, hd: 6, hF: [62, 16], hB: [46, 12], fF: [64, 0], fB: [-42, -4], pl: 74, pa: 18, aux: 2, glow: 1 },
}));

Object.assign(MOVES.dormam, {
  LF: {
    name: 'Estocada Dimensional', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'drmStepW', 'o'], [6, { p: 'drmStep', gh: 0.65 }, 'snap'], [9, { p: 'drmStepOver', gh: 0.2 }, 'o'], [15, 'drmSpellEnd', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 520], [8, 180], [11, 0]],
    hits: [{ f: 6, n: 3, seg: DRM_SPELL, pad: 22, dmg: 35, stun: 19, bstun: 11, kb: [205, 0], stop: 4, h: 'mid', fx: 'drmSlash', sfx: 'drmSlash', drmSpell: true }],
    ev: [[3, 'drmStepFx'], [6, 'drmLanceFx']],
  },
  LU: {
    name: 'Chama Ascendente', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'drmCutUpW', 'o'], [6, { p: 'drmCutUp', gh: 0.65 }, 'snap'], [10, { p: 'drmCutTop', gh: 0.25 }, 'o'], [16, 'drmCutTop'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 190], [7, 0]],
    hits: [{ f: 6, n: 4, seg: DRM_SPELL, pad: 22, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'drmFlame', sfx: 'drmCast', drmSpell: true }],
    ev: [[6, 'drmUpperFx']],
  },
  LD: {
    name: 'Fissura Rasteira', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'drmLowTearW', 'o'], [6, { p: 'drmLowTear', gh: 0.6 }, 'snap'], [9, { p: 'drmLowTear', pl: 36, gh: 0.2 }, 'o'], [15, 'drmLowTearW', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 210], [7, 0]],
    hits: [{ f: 6, n: 3, seg: DRM_SPELL, pad: 22, dmg: 33, stun: 18, bstun: 11, kb: [165, 0], stop: 4, h: 'low', fx: 'drmSpark', sfx: 'drmSlash', drmSpell: true }],
    ev: [[6, 'drmSweepFx']],
  },
  LB: {
    name: 'Recuo do Vazio', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'drmBackSwipeW', 'o'], [5, { p: 'drmBackSwipe', gh: 0.65 }, 'snap'], [9, { p: 'drmBackSwipe', pl: 34 }, 'o'], [14, 'drmRetreat', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [5, 90], [6, -80], [10, -390], [15, -90], [18, 0]],
    hits: [{ f: 5, n: 4, seg: DRM_SPELL, pad: 22, dmg: 33, stun: 19, bstun: 12, kb: [260, 0], stop: 4, h: 'high', fx: 'drmSpark', sfx: 'drmCast', drmSpell: true }],
    ev: [[5, 'drmPalmFx']],
  },
  HD: {
    name: 'Colapso das Fendas', s: 12, a: 5, r: 21,
    desc: 'Esmaga o solo com energia planar derrubando o rival e detona todas as Fendas Espaciais abertas no palco em explosões dimensionais massivas (mais fortes com Poder Dimensional)!',
    anim: [
      [0, 'ready'], [5, 'drmCollapseW', 'o'], [10, { p: 'drmCollapseW', hip: [-12, -92] }],
      [12, { p: 'drmCollapse', gh: 1 }, 'snap'], [17, { p: 'drmCollapseOver', gh: 0.35 }, 'o'],
      [27, 'drmSpellEnd', 'sine'], [38, 'ready', 'sine'],
    ],
    vel: [[0, 0], [8, 200], [13, 60], [16, 0]],
    script(M, F, O, f) {
      if (f === 12) drmCollapseRifts(M, F, O);
    },
    hits: [{ f: 12, n: 5, box: [10, -96, 225, 96], dmg: 68, stun: 25, bstun: 15, kb: [240, 0], kd: true, stop: 8, h: 'low', fx: 'drmHeavy', sfx: 'drmCollapse', big: 1, chip: 5, drmSpell: true }],
    ev: [[5, 'drmGlintFx'], [12, 'drmFloorShockFx']],
    cancel: ['S', 'X'], cw: [12, 27],
  },
  HB: {
    name: 'Puxão Gravitacional', s: 13, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'drmPullW', gh: 0.4 }, 'o'], [13, { p: 'drmPull', gh: 0.95 }, 'snap'], [18, { p: 'drmPull', glow: 0.45 }, 'o'], [27, 'drmSpellEnd', 'sine'], [37, 'ready', 'sine']],
    vel: [[0, 0], [8, 120], [14, -120], [19, 0]],
    hits: [{ f: 13, n: 5, box: [10, -195, 250, 180], dmg: 68, stun: 28, bstun: 16, kb: [0, 0], pullTo: 92, stop: 9, h: 'mid', fx: 'drmRiftHit', sfx: 'drmCompress', big: 1, chip: 4, drmSpell: true }],
    ev: [[13, 'drmPullFx']],
  },
  KF: {
    name: 'Avanço do Soberano', s: 7, a: 5, r: 16,
    anim: [[0, 'ready'], [3, 'drmStepKickW', 'o'], [7, { p: 'drmStepKick', gh: 0.65 }, 'snap'], [12, { p: 'drmKickOver', gh: 0.2 }, 'o'], [19, 'drmSpellEnd', 'sine'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [6, 540], [11, 180], [15, 0]],
    hits: [{ f: 7, n: 5, seg: DRM_BOOT, pad: 22, dmg: 54, stun: 23, bstun: 14, kb: [490, 0], stop: 6, h: 'mid', fx: 'drmBoot', sfx: 'drmBoot', big: 1, drmSpell: false }],
    ev: [[3, 'drmStepFx'], [7, 'drmBootFx']],
  },
  KU: {
    name: 'Elevação Arcana', s: 8, a: 5, r: 21, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'drmKneeW', 'o'], [8, { p: 'drmKneeUp', gh: 0.75 }, 'snap'], [13, { p: 'drmApex', gh: 0.3 }, 'o'], [21, 'drmFall', 'sine'], [34, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -760, 65]],
    hits: [{ f: 8, n: 5, seg: DRM_BOOT, pad: 24, dmg: 54, stun: 30, kb: [70, -1100], akb: [70, -1060], stop: 6, h: 'mid', fx: 'drmBoot', sfx: 'drmBoot', big: 1, drmSpell: false }],
    ev: [[8, 'drmUpperFx']],
    jc: true, cw: [8, 25],
  },
  KB: {
    name: 'Giro do Abismo', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [4, { p: 'drmSpinKickW', turn: 0.5 }, 'i2'], [8, { p: 'drmSpinKick', turn: 1, gh: 0.75 }, 'snap'], [13, { p: 'drmSpinKick', turn: 1.2, gh: 0.25 }, 'o'], [20, { p: 'ready', turn: 2, gh: 0 }, 'sine'], [31, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 200], [8, 50], [11, 0]],
    hits: [{ f: 8, n: 5, seg: DRM_BACK_BOOT, pad: 24, dmg: 56, stun: 24, bstun: 15, kb: [520, 0], stop: 6, h: 'high', fx: 'drmBoot', sfx: 'drmBoot', big: 1, drmSpell: false }],
    ev: [[8, 'drmBootFx']],
  },
  // ---------- Aéreos ↓ ----------
  JLD: {
    name: 'Talho Planar Baixo', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'drmFall'], [3, 'drmAirDownW', 'o'], [5, { p: 'drmAirDown', gh: 0.55 }, 'snap'], [9, { p: 'drmAirDown', pl: 34, gh: 0.2 }, 'o'], [20, 'drmFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: DRM_PALM, pad: 22, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'drmSpark', sfx: 'drmSlash', drmSpell: true }],
    ev: [[5, 'drmSlashFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JHD: {
    name: 'Meteoro Faltine', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 11,
    anim: [[0, 'drmFall'], [4, 'drmAirCrushW', 'o'], [8, { p: 'drmAirMeteor', gh: 1 }, 'snap'], [22, { p: 'drmAirMeteor', gh: 0.5 }], [34, 'drmFall', 'sine']],
    impulse: [[8, 1480, 120]],
    hits: [{ f: 8, n: 14, seg: DRM_SPELL, pad: 28, dmg: 64, stun: 24, bstun: 16, kb: [200, -280], akb: [140, 1080], gb: true, stop: 8, h: 'high', fx: 'drmHeavy', sfx: 'drmHeavy', big: 1, drmSpell: true }],
    ev: [[4, 'drmGlintFx'], [8, 'drmCrushFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'drmFloorShockFx', o: { r: 100 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão Dimensional', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'drmFall'], [4, 'drmAirStompW', 'o'], [6, { p: 'drmAirStomp', gh: 0.75 }, 'snap'], [22, { p: 'drmAirStomp', gh: 0.35 }], [32, 'drmFall', 'sine']],
    impulse: [[6, 1120, 820]],
    hitBounce: [230, 760],
    hits: [{ f: 6, n: 16, seg: DRM_LOW_BOOT, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [290, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'drmBoot', sfx: 'drmBoot', drmSpell: false }],
    ev: [[6, 'drmBootFx']],
  },
  // ---------- Combo fluido neutro: Trindade Faltine (FXD.drmComboTrindade) ----------
  LC: {
    name: 'Trindade Faltine', s: 3, a: 23, r: 23, multi: true,
    anim: [
      [0, 'drmBlade'], [1, 'drmPalmW', 'o'], [3, { p: 'drmTri1', gh: 0.75 }, 'snap'], [6, 'drmTri1'],
      [8, 'drmBladeW', 'o'], [11, { p: 'drmTri2', gh: 0.85 }, 'snap'], [14, 'drmTri2'],
      [17, 'drmTri3W', 'o'], [22, { p: 'drmTri3', gh: 1, sq: 0.88 }, 'snap'], [26, { p: 'drmCrushOver', sq: 1, gh: 0.35 }, 'o'],
      [37, 'drmSpellEnd', 'sine'], [49, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: DRM_SPELL, pad: 26, dmg: 26, stun: 26, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'drmSpark', sfx: 'drmCast', drmSpell: true },
      { f: 11, n: 3, box: [0, -185, 195, 185], dmg: 28, stun: 28, bstun: 11, kb: [0, 0], stop: 5, h: 'mid', fx: 'drmSlash', sfx: 'drmSlash', drmSpell: true },
      { f: 22, n: 4, box: [0, -200, 215, 200], dmg: 62, stun: 36, bstun: 16, kb: [490, -220], akb: [490, -260], kd: true, stop: 10, h: 'high', fx: 'drmHeavy', sfx: 'drmHeavy', big: 2, drmSpell: true },
    ],
    ev: [[1, 'drmComboLC'], [3, 'drmLCPulse', { step: 1 }], [11, 'drmLCPulse', { step: 2 }], [17, 'drmGlintFx'], [22, 'drmLCPulse', { step: 3 }]],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!drmCanHold(F, O)) return;
      drmPin(M, F, O, f, 4, 21, 'drmHeld');
      if (f >= 4 && f <= 19) chaseTo(F, O, 84, 260);
      if (f >= 20 && f <= 23) F.vx = F.face * 180;
    },
    cancel: ['X'], cw: [26, 44],
  },
});
