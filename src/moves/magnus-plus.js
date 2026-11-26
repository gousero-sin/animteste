// Magnus — golpes direcionais (LF, LU, LD, LB, HD carregável, HB, KF, KU, KB), aéreos ↓ (JLD, JHD, JKD) e LC (Prensa de Aço).
'use strict';

Object.assign(MGN_DEF.poses, mgnPoses({
  // LF: Avanço Polar
  mgnStepW: { hip: [-10, -84], ln: 6, hd: -4, hF: [8, -14], hB: [-28, 10], fF: [28, 0], fB: [-40, 0], pl: 24, pa: -12, aux: 1 },
  mgnStep: { hip: [22, -78], ln: 26, hd: -10, hF: [58, -12], hB: [-22, 16], fF: [60, 0], fB: [-36, -6], pl: 46, pa: -4, aux: 1, glow: 0.55 },
  mgnStepOver: { hip: [24, -76], ln: 28, hd: -8, hF: [56, -8], hB: [-24, 18], fF: [62, 0], fB: [-38, -4], pl: 30, pa: 4, aux: 0, glow: 0.25 },
  // LU: Fio Ascendente Polar
  mgnCutUpW: { hip: [-6, -70], ln: 20, hd: -4, hF: [18, 22], hB: [-20, 24], fF: [32, 0], fB: [-38, 0], pl: 24, pa: 32, aux: 1 },
  mgnCutUp: { hip: [12, -90], ln: 0, hd: -14, hF: [50, -30], hB: [-24, 2], fF: [42, 0], fB: [-30, -4], pl: 46, pa: -44, aux: 1, glow: 0.6 },
  mgnCutTop: { hip: [6, -96], ln: -10, hd: -18, hF: [32, -52], hB: [-28, -10], fF: [38, 0], fB: [-26, -8], pl: 32, pa: -82, aux: 0, glow: 0.3 },
  // LD: Rasgo de Limalha
  mgnLowW: { hip: [-8, -62], ln: 22, hd: -4, hF: [14, 22], hB: [-22, 24], fF: [32, 0], fB: [-40, 0], pl: 24, pa: 22, aux: 1 },
  mgnLow: { hip: [16, -52], ln: 36, hd: -10, hF: [52, 24], hB: [-18, 24], fF: [60, 0], fB: [-38, 0], pl: 44, pa: 18, aux: 1, glow: 0.55 },
  // LB: Corte de Recuo
  mgnBackW: { hip: [-8, -86], ln: 2, hd: -4, hF: [12, -16], hB: [-26, 8], fF: [32, 0], fB: [-38, 0], pl: 26, pa: -26, aux: 1 },
  mgnBack: { hip: [14, -84], ln: 18, hd: -8, hF: [56, -14], hB: [-24, 12], fF: [48, 0], fB: [-32, -2], pl: 44, pa: -8, aux: 1, glow: 0.5 },
  mgnRetreat: { hip: [-18, -86], ln: -8, hd: 2, hF: [30, -14], hB: [-20, 14], fF: [24, 0], fB: [-46, -6], pl: 26, pa: -18, aux: 3, glow: 0.35 },
  // HD: Queda de Viga (carregável!)
  mgnSlamFloorPre: { hip: [-6, -86], ln: 2, hd: -4, hF: [26, -30], hB: [-22, -10], fF: [32, 0], fB: [-36, 0], pl: 28, pa: -76, aux: 4, glow: 0.4 },
  mgnSlamFloorW: { hip: [-12, -92], ln: -14, hd: -12, hF: [12, -56], hB: [-28, -36], fF: [28, -2], fB: [-40, 0], pl: 36, pa: -108, aux: 4, glow: 0.8 },
  mgnSlamFloor: { hip: [18, -54], ln: 44, hd: 10, hF: [50, 34], hB: [-12, 32], fF: [56, 0], fB: [-42, 0], pl: 50, pa: 42, aux: 2, glow: 1 },
  // HB: Puxão Polar
  mgnMagnetPullW: { hip: [-8, -86], ln: 6, hd: -4, hF: [28, -18], hB: [-22, 8], fF: [32, 0], fB: [-38, 0], pl: 36, pa: -12, aux: 4, glow: 0.65 },
  mgnMagnetPull: { hip: [8, -86], ln: -14, hd: -4, hF: [-28, -18], hB: [-40, 6], fF: [38, 0], fB: [-40, 0], pl: 42, pa: 170, aux: 4, glow: 0.95 },
  // KF, KU, KB
  mgnStepKickW: { hip: [-10, -88], ln: 6, hd: -4, hF: [26, -12], hB: [-24, 14], fF: [20, -30], fB: [-26, 0] },
  mgnStepKick: { hip: [12, -88], ln: -18, hd: 4, hF: [22, -10], hB: [-32, 10], fF: [88, -44], fB: [-26, 0], glow: 0.4 },
  mgnKneeW: { hip: [-6, -64], ln: 22, hd: -4, hF: [28, 12], hB: [-20, 18], fF: [32, 0], fB: [-38, 0] },
  mgnKnee: { hip: [12, -96], ln: -8, hd: -16, hF: [36, -28], hB: [-24, -10], fF: [36, -58], fB: [-12, -6], glow: 0.5 },
  mgnHeelW: { hip: [-6, -88], ln: 18, hd: 4, hF: [26, -8], hB: [-24, 12], fF: [28, 0], fB: [-20, -30] },
  mgnHeel: { hip: [8, -90], ln: 34, hd: 10, hF: [24, 16], hB: [-10, 20], fF: [26, 0], fB: [-96, -56], glow: 0.45 },
  // Aéreos ↓
  mgnAirDownW: { hip: [0, -92], ln: -6, hd: 2, hF: [22, -34], hB: [-26, -10], fF: [20, -34], fB: [-12, -20], pl: 24, pa: -40, aux: 1 },
  mgnAirDown: { hip: [0, -90], ln: 26, hd: 8, hF: [48, 22], hB: [-18, 20], fF: [22, -30], fB: [-14, -14], pl: 44, pa: 44, aux: 1, glow: 0.6 },
  mgnAirStompW: { hip: [0, -94], ln: 6, hd: -2, hF: [28, -20], hB: [-24, 4], fF: [18, -50], fB: [-12, -32] },
  mgnAirStomp: { hip: [0, -92], ln: -10, hd: 6, hF: [26, -14], hB: [-28, 8], fF: [56, -4], fB: [-14, -36], glow: 0.45 },
  // LC — Prensa de Aço
  mgnVise1W: { hip: [-8, -88], ln: -6, hd: -4, hF: [42, -34], hB: [-38, -28], fF: [34, 0], fB: [-38, 0], pl: 34, pa: -42, aux: 4, glow: 0.6 },
  mgnVise1: { hip: [16, -82], ln: 20, hd: -6, hF: [56, -12], hB: [34, -8], fF: [50, 0], fB: [-34, 0], pl: 46, pa: -6, aux: 2, glow: 0.85 },
  mgnVise2W: { hip: [-8, -90], ln: -12, hd: -8, hF: [34, -46], hB: [-34, -40], fF: [36, 0], fB: [-38, 0], pl: 38, pa: -70, aux: 4, glow: 0.8 },
  mgnVise2: { hip: [20, -78], ln: 28, hd: -2, hF: [58, 2], hB: [36, 4], fF: [54, 0], fB: [-36, 0], pl: 50, pa: 8, aux: 2, glow: 0.95 },
  mgnVise3: { hip: [24, -68], ln: 38, hd: 6, hF: [60, 18], hB: [40, 16], fF: [62, 0], fB: [-40, -4], pl: 56, pa: 22, aux: 4, glow: 1 },
}));

Object.assign(MOVES.magnus, {
  LF: {
    name: 'Avanço Polar', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'mgnStepW', 'o'], [6, { p: 'mgnStep', gh: 0.65 }, 'snap'], [9, { p: 'mgnStepOver', gh: 0.2 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 540], [8, 180], [11, 0]],
    hits: [{ f: 6, n: 3, seg: MGN_REACH, pad: 19, dmg: 35, stun: 19, bstun: 11, kb: [210, 0], stop: 4, h: 'mid', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true }],
    ev: [[3, 'mgnStepFx'], [6, 'mgnThrustFx']],
  },
  LU: {
    name: 'Lâmina Ascendente', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'mgnCutUpW', 'o'], [6, { p: 'mgnCutUp', gh: 0.65 }, 'snap'], [10, { p: 'mgnCutTop', gh: 0.25 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 4, seg: MGN_REACH, pad: 21, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true }],
    ev: [[6, 'mgnUpFx']],
  },
  LD: {
    name: 'Rasgo de Limalha', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'mgnLowW', 'o'], [6, { p: 'mgnLow', gh: 0.6 }, 'snap'], [9, { p: 'mgnLow', hF: [46, 28], gh: 0.2 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [7, 0]],
    hits: [{ f: 6, n: 3, seg: MGN_REACH, pad: 21, dmg: 33, stun: 18, bstun: 11, kb: [165, 0], stop: 4, h: 'low', fx: 'mgnPulse', sfx: 'mgnPulse', mgnMag: true }],
    ev: [[6, 'mgnSweepFx']],
  },
  LB: {
    name: 'Corte de Recuo', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'mgnBackW', 'o'], [5, { p: 'mgnBack', gh: 0.65 }, 'snap'], [9, 'mgnBack'], [14, 'mgnRetreat', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [5, 80], [6, -90], [10, -400], [15, -100], [18, 0]],
    hits: [{ f: 5, n: 4, seg: MGN_REACH, pad: 20, dmg: 33, stun: 19, bstun: 12, kb: [260, 0], stop: 4, h: 'high', fx: 'mgnSteel', sfx: 'mgnPulse', mgnMag: true }],
    ev: [[5, 'mgnSwipeFx']],
  },
  HD: {
    name: 'Queda de Viga', s: 12, a: 5, r: 20,
    desc: 'Desaba uma placa de aço magnetizado sobre o solo varrendo os pés do rival; carregado ao máximo, esmaga a guarda com descarga polar e quica o alvo.',
    charge: { at: 8, min: 15, max: 38, btn: IN.HEAVY },
    anim: [
      [0, 'ready'], [3, 'mgnSlamFloorPre', 'o'], [8, 'mgnSlamFloorW', 'sine'], [10, { p: 'mgnSlamFloorW', hip: [-14, -94] }],
      [12, { p: 'mgnSlamFloor', gh: 1 }, 'snap'], [17, { p: 'mgnSlamFloor', hF: [52, 38], gh: 0.35 }, 'o'], [37, 'ready', 'sine'],
    ],
    vel: [[0, 0], [8, 200], [13, 80], [16, 0]],
    hits: [{
      f: 12, n: 5, box: [10, -95, 215, 95], dmg: 68, stun: 24, bstun: 15, kb: [240, 0], kd: true, stop: 8, h: 'low', fx: 'mgnCrush', sfx: 'mgnCrush', big: 1, chip: 4, mgnMag: true,
      ch: { dmg: 114, stun: 34, bstun: 21, g: 72, gbreak: true, kb: [160, -240], akb: [160, 1080], kd: true, gb: true, stop: 11, big: 2, chip: 8, fx: 'mgnPolarBurst', sfx: 'mgnPolarBurst', mgnMag: true },
    }],
    ev: [[6, 'mgnGlintFx'], [12, 'mgnQuakeFx']],
    cancel: ['S', 'X'], cw: [12, 26],
  },
  HB: {
    name: 'Puxão Polar', s: 13, a: 5, r: 18,
    anim: [
      [0, 'ready'], [5, { p: 'mgnMagnetPullW', turn: 0, gh: 0.3 }, 'o'], [10, { p: 'mgnMagnetPull', turn: 0.7, gh: 0.7 }, 'i2'],
      [13, { p: 'mgnMagnetPull', turn: 1, gh: 1 }, 'snap'], [18, { p: 'mgnMagnetPull', turn: 1.25, gh: 0.35 }, 'o'],
      [26, { p: 'ready', turn: 2 }, 'sine'], [36, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 140], [15, 50], [19, 0]],
    hits: [{ f: 13, n: 5, box: [10, -195, 235, 175], dmg: 68, stun: 28, bstun: 16, kb: [0, 0], pullTo: 92, stop: 9, h: 'mid', fx: 'mgnCrush', sfx: 'mgnPull', big: 1, chip: 3, mgnMag: true }],
    ev: [[13, 'mgnPullFx']],
  },
  KF: {
    name: 'Chute de Avanço', s: 7, a: 5, r: 16,
    anim: [[0, 'ready'], [3, 'mgnStepKickW', 'o'], [7, { p: 'mgnStepKick', gh: 0.65 }, 'snap'], [12, { p: 'mgnKickOver', gh: 0.2 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [6, 540], [11, 200], [15, 0]],
    hits: [{ f: 7, n: 5, seg: MGN_BOOT, pad: 22, dmg: 52, stun: 23, bstun: 14, kb: [480, 0], stop: 6, h: 'mid', fx: 'mgnBoot', sfx: 'mgnBoot', big: 1 }],
    ev: [[3, 'mgnStepFx'], [7, 'mgnBootFx']],
  },
  KU: {
    name: 'Joelhada Polar', s: 8, a: 5, r: 21, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'mgnKneeW', 'o'], [8, { p: 'mgnKnee', gh: 0.75 }, 'snap'], [13, { p: 'mgnApex', gh: 0.3 }, 'o'], [21, 'mgnFall', 'sine'], [34, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -760, 65]],
    hits: [{ f: 8, n: 5, seg: MGN_BOOT, pad: 23, dmg: 52, stun: 30, kb: [70, -1100], akb: [70, -1060], stop: 6, h: 'mid', fx: 'mgnBoot', sfx: 'mgnBoot', big: 1 }],
    ev: [[8, 'mgnUpFx']],
    jc: true, cw: [8, 25],
  },
  KB: {
    name: 'Coice Giratório', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [4, { p: 'mgnHeelW', turn: 0.5 }, 'i2'], [8, { p: 'mgnHeel', turn: 1, gh: 0.75 }, 'snap'], [13, { p: 'mgnHeel', turn: 1.2, gh: 0.25 }, 'o'], [20, { p: 'ready', turn: 2, gh: 0 }, 'sine'], [31, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 210], [8, 50], [11, 0]],
    hits: [{ f: 8, n: 5, seg: MGN_BACK_BOOT, pad: 23, dmg: 54, stun: 24, bstun: 15, kb: [520, 0], stop: 6, h: 'high', fx: 'mgnBoot', sfx: 'mgnBoot', big: 1 }],
    ev: [[8, 'mgnBootFx']],
  },
  JLD: {
    name: 'Corte Baixo em Voo', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'mgnFall'], [3, 'mgnAirDownW', 'o'], [5, { p: 'mgnAirDown', gh: 0.55 }, 'snap'], [9, { p: 'mgnAirDown', hF: [44, 28], gh: 0.2 }, 'o'], [20, 'mgnFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: MGN_REACH, pad: 20, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'mgnPulse', sfx: 'mgnPulse', mgnMag: true }],
    ev: [[5, 'mgnSwipeFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JHD: {
    name: 'Esmagamento em Queda', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 10,
    anim: [[0, 'mgnFall'], [4, 'mgnDiveW', 'o'], [8, { p: 'mgnDive', gh: 1 }, 'snap'], [22, { p: 'mgnDive', gh: 0.5 }], [34, 'mgnFall', 'sine']],
    impulse: [[8, 1500, 120]],
    hits: [{ f: 8, n: 14, seg: MGN_REACH, pad: 25, dmg: 64, stun: 24, bstun: 16, kb: [200, -280], akb: [140, 1080], gb: true, stop: 8, h: 'high', fx: 'mgnCrush', sfx: 'mgnCrush', big: 1, mgnMag: true }],
    ev: [[4, 'mgnGlintFx'], [8, 'mgnDiveFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'mgnQuakeFx', o: { r: 95 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão em Mergulho', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'mgnFall'], [4, 'mgnAirStompW', 'o'], [6, { p: 'mgnAirStomp', gh: 0.75 }, 'snap'], [22, { p: 'mgnAirStomp', gh: 0.35 }], [32, 'mgnFall', 'sine']],
    impulse: [[6, 1140, 820]],
    hitBounce: [230, 760],
    hits: [{ f: 6, n: 16, seg: MGN_LOW_BOOT, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [290, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'mgnBoot', sfx: 'mgnBoot' }],
    ev: [[6, 'mgnBootFx']],
  },
  // ---------- combo fluido neutro: Prensa de Aço (FXD.mgnIronVise) ----------
  LC: {
    name: 'Prensa de Aço', s: 3, a: 23, r: 23, multi: true,
    anim: [
      [0, 'mgnSlash'], [1, 'mgnVise1W', 'o'], [3, { p: 'mgnVise1', gh: 0.75 }, 'snap'], [6, 'mgnVise1'],
      [8, 'mgnVise2W', 'o'], [11, { p: 'mgnVise2', gh: 0.85 }, 'snap'], [14, 'mgnVise2'],
      [17, 'mgnCrushW', 'o'], [22, { p: 'mgnVise3', gh: 1, sq: 0.88 }, 'snap'], [26, { p: 'mgnCrushOver', sq: 1, gh: 0.35 }, 'o'],
      [38, 'mgnClench', 'sine'], [49, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MGN_REACH, pad: 24, dmg: 28, stun: 26, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true },
      { f: 11, n: 3, box: [0, -185, 195, 185], dmg: 30, stun: 28, bstun: 11, kb: [0, 0], stop: 5, h: 'mid', fx: 'mgnSteel', sfx: 'mgnSteel', mgnMag: true },
      { f: 22, n: 4, box: [0, -200, 215, 200], dmg: 64, stun: 36, bstun: 16, kb: [520, -240], akb: [500, -280], kd: true, stop: 10, h: 'high', fx: 'mgnPolarBurst', sfx: 'mgnPolarBurst', big: 2, mgnMag: true },
    ],
    ev: [[1, 'mgnComboLC'], [3, 'mgnLCBeat', { step: 1 }], [11, 'mgnLCBeat', { step: 2 }], [17, 'mgnGlintFx'], [22, 'mgnLCBeat', { step: 3 }]],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!mgnCanHold(F, O)) return;
      mgnPin(M, F, O, f, 4, 21, 'mgnHeld');
      if (f >= 4 && f <= 19) chaseTo(F, O, 84, 260);
      if (f >= 20 && f <= 23) F.vx = F.face * 180;
    },
    cancel: ['X'], cw: [26, 44],
  },
});
