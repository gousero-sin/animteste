// Detetive Decker — golpes por direção (LF, LU, LD, LB, HD, HB, KF, KU, KB), aéreos ↓ (JLD, JHD, JKD)
// e o combo fluido neutro LC (Interrogatório Tático).
'use strict';

Object.assign(CHAR_DEFS.decker.poses, dckPoses({
  // LF: estocada curta de bastão avançando
  dckStepBatonW: { hip: [-10, -76], ln: 8, hd: -4, hF: [4, 8], hB: [-18, 16], fF: [30, 0], fB: [-42, 0], aux: 2, pl: 50, pa: -4 },
  dckStepBaton: { hip: [22, -68], ln: 28, hd: -10, hF: [58, -2], hB: [-10, 14], fF: [62, 0], fB: [-36, -6], aux: 2, pl: 68, pa: -2, glow: 0.45 },
  dckStepBatonOver: { hip: [24, -66], ln: 32, hd: -8, hF: [59, 4], hB: [-8, 18], fF: [64, 0], fB: [-38, -4], aux: 2, pl: 64, pa: 6, glow: 0.2 },
  // LU: golpe alto com o bastão / palma
  dckCutUpW: { hip: [-6, -60], ln: 22, hd: -4, hF: [18, 28], hB: [-4, 30], fF: [34, 0], fB: [-40, 0], aux: 2, pl: 52, pa: 36 },
  dckCutUp: { hip: [12, -84], ln: 2, hd: -16, hF: [50, -24], hB: [-6, 8], fF: [44, 0], fB: [-30, -4], aux: 2, pl: 66, pa: -42, glow: 0.5 },
  dckCutTop: { hip: [6, -90], ln: -10, hd: -22, hF: [30, -50], hB: [-8, 10], fF: [40, 0], fB: [-26, -10], aux: 2, pl: 62, pa: -78, glow: 0.25 },
  // LD: varrida baixa de bastão
  dckLowBatonW: { hip: [-8, -56], ln: 24, hd: -4, hF: [12, 24], hB: [-12, 28], fF: [34, 0], fB: [-42, 0], aux: 2, pl: 52, pa: 28 },
  dckLowBaton: { hip: [18, -48], ln: 40, hd: -10, hF: [52, 24], hB: [-10, 26], fF: [60, 0], fB: [-40, 0], aux: 2, pl: 68, pa: 18, glow: 0.45 },
  dckLowBatonOver: { hip: [20, -50], ln: 42, hd: -8, hF: [54, 28], hB: [-8, 28], fF: [62, 0], fB: [-40, 0], aux: 2, pl: 64, pa: 26, glow: 0.2 },
  // LB: golpe tático com recuo ágil
  dckBackSlashW: { hip: [-8, -76], ln: 4, hd: -4, hF: [8, 0], hB: [-16, 14], fF: [32, 0], fB: [-40, 0], aux: 2, pl: 52, pa: -24 },
  dckBackSlash: { hip: [14, -74], ln: 18, hd: -8, hF: [56, -8], hB: [-8, 12], fF: [48, 0], fB: [-32, -2], aux: 2, pl: 66, pa: -6, glow: 0.45 },
  dckRetreat: { hip: [-18, -76], ln: -6, hd: 2, hF: [28, 4], hB: [4, 16], fF: [24, 0], fB: [-46, -6], aux: 0 },
  // HD: Batida de Contenção no chão
  dckGroundClubW: { hip: [-12, -82], ln: -14, hd: -10, hF: [8, -52], hB: [-14, -18], fF: [30, 0], fB: [-42, 0], aux: 2, pl: 60, pa: -124, glow: 0.55 },
  dckGroundClub: { hip: [18, -46], ln: 46, hd: 10, hF: [50, 36], hB: [-10, 28], fF: [58, 0], fB: [-42, 0], aux: 2, pl: 70, pa: 38, glow: 0.95 },
  dckGroundClubOver: { hip: [20, -42], ln: 50, hd: 14, hF: [52, 40], hB: [-8, 30], fF: [60, 0], fB: [-44, 0], aux: 2, pl: 66, pa: 44, glow: 0.4 },
  // HB: Desarme Giratório com Algemas (puxa o rival para perto)
  dckSpinDisarmW: { hip: [-8, -76], ln: 8, hd: -4, hF: [24, -6], hB: [0, 10], fF: [34, 0], fB: [-40, 0], aux: 4, pl: 28, pa: -14, glow: 0.45 },
  dckSpinDisarm: { hip: [8, -74], ln: -12, hd: -4, hF: [-44, -8], hB: [-16, 8], fF: [40, 0], fB: [-40, 0], aux: 4, pl: 34, pa: 174, glow: 0.85 },
  // KF, KU, KB (chutes CQC)
  dckMarchKickW: { hip: [-10, -82], ln: 8, hd: -4, hF: [24, 10], hB: [-16, 18], fF: [22, -30], fB: [-26, 0] },
  dckMarchKick: { hip: [12, -82], ln: -18, hd: 4, hF: [16, 12], hB: [-26, 12], fF: [88, -44], fB: [-26, 0] },
  dckKneeUpW: { hip: [-6, -54], ln: 24, hd: -6, hF: [26, 22], hB: [2, 26], fF: [32, 0], fB: [-40, 0] },
  dckKneeUp: { hip: [12, -94], ln: -8, hd: -18, hF: [34, -24], hB: [-8, 6], fF: [36, -58], fB: [-12, -6] },
  dckBackHeelW: { hip: [-6, -82], ln: 18, hd: 4, hF: [24, 10], hB: [-18, 16], fF: [28, 0], fB: [-20, -30] },
  dckBackHeel: { hip: [8, -84], ln: 36, hd: 10, hF: [22, 24], hB: [-6, 26], fF: [26, 0], fB: [-96, -56] },
  // Aéreos ↓
  dckAirDownW: { hip: [0, -90], ln: -8, hd: 0, hF: [18, -34], hB: [-14, -10], fF: [22, -38], fB: [-12, -22], aux: 2, pl: 54, pa: -72 },
  dckAirDown: { hip: [0, -88], ln: 28, hd: 8, hF: [46, 26], hB: [-8, 22], fF: [24, -34], fB: [-14, -16], aux: 2, pl: 66, pa: 46, glow: 0.5 },
  dckAirDrop: { hip: [0, -82], ln: 46, hd: 16, hF: [46, 36], hB: [-10, 26], fF: [-26, -38], fB: [-42, -28], aux: 2, pl: 68, pa: 76, glow: 0.95 },
  dckAirStompW: { hip: [0, -92], ln: 6, hd: -4, hF: [24, -14], hB: [-16, 6], fF: [20, -54], fB: [-12, -34] },
  dckAirStomp: { hip: [0, -90], ln: -12, hd: 6, hF: [22, -8], hB: [-22, 8], fF: [56, -4], fB: [-14, -38] },
  // LC — Interrogatório Tático (bastão → coronhada → disparo à queima-roupa)
  dckInterrog1W: { hip: [-8, -78], ln: -8, hd: -6, hF: [12, -40], hB: [-10, 8], fF: [34, 0], fB: [-38, 0], aux: 2, pl: 58, pa: -96, glow: 0.45 },
  dckInterrog1: { hip: [16, -68], ln: 24, hd: 2, hF: [54, 12], hB: [-8, 16], fF: [50, 0], fB: [-34, 0], aux: 2, pl: 68, pa: 16, glow: 0.75 },
  dckInterrog2W: { hip: [-4, -80], ln: -10, hd: -8, hF: [10, 14], hB: [-12, 18], fF: [38, 0], fB: [-38, 0], aux: 2, pl: 58, pa: 48, glow: 0.65 },
  dckInterrog2: { hip: [20, -68], ln: 28, hd: -6, hF: [56, -16], hB: [-6, 12], fF: [54, 0], fB: [-36, 0], aux: 2, pl: 68, pa: -26, glow: 0.9 },
  dckInterrog3W: { hip: [-8, -82], ln: 2, hd: -4, hF: [36, -12], hB: [26, -10], fF: [36, 0], fB: [-40, 0], aux: 1, pl: 30, pa: -4, glow: 0.85 },
  dckInterrog3: { hip: [12, -74], ln: 16, hd: -8, hF: [54, -14], hB: [42, -12], fF: [52, 0], fB: [-38, -2], aux: 1, pl: 36, pa: -8, glow: 1 },
}));

Object.assign(MOVES.decker, {
  LF: {
    name: 'Passo de Abordagem', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [2, 'dckStepBatonW', 'o'], [5, { p: 'dckStepBaton', gh: 0.65 }, 'snap'], [8, { p: 'dckStepBatonOver', gh: 0.2 }, 'o'], [14, 'ready', 'sine'], [20, 'ready']],
    vel: [[0, 0], [2, 540], [7, 180], [10, 0]],
    hits: [{ f: 5, n: 3, seg: DCK_BATON, pad: 19, dmg: 33, stun: 19, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'dckBaton', sfx: 'dckBaton', dckVuln: 12 }],
    ev: [[2, 'dckStepDust'], [5, 'dckThrustFx']],
  },
  LU: {
    name: 'Bastão de Interceptação', s: 6, a: 4, r: 13,
    anim: [[0, 'ready'], [3, 'dckCutUpW', 'o'], [6, { p: 'dckCutUp', gh: 0.65 }, 'snap'], [10, { p: 'dckCutTop', gh: 0.25 }, 'o'], [16, 'dckCutTop'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 210], [7, 0]],
    hits: [{ f: 6, n: 4, seg: DCK_BATON, pad: 21, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'dckBaton', sfx: 'dckBaton', dckVuln: 12 }],
    ev: [[6, 'dckUpperFx']],
  },
  LD: {
    name: 'Varrida de Bastão', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [2, 'dckLowBatonW', 'o'], [5, { p: 'dckLowBaton', gh: 0.6 }, 'snap'], [8, { p: 'dckLowBatonOver', gh: 0.2 }, 'o'], [14, 'dckLowBatonW', 'sine'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 230], [6, 0]],
    hits: [{ f: 5, n: 3, seg: DCK_BATON, pad: 20, dmg: 31, stun: 18, bstun: 11, kb: [160, 0], stop: 4, h: 'low', fx: 'dckBaton', sfx: 'dckBaton', dckVuln: 12 }],
    ev: [[5, 'dckSweepFx']],
  },
  LB: {
    name: 'Recuo de Perímetro', s: 5, a: 4, r: 14,
    anim: [[0, 'ready'], [2, 'dckBackSlashW', 'o'], [5, { p: 'dckBackSlash', gh: 0.65 }, 'snap'], [9, { p: 'dckBackSlash', hF: [46, -2] }, 'o'], [14, 'dckRetreat', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 280], [5, 90], [6, -80], [10, -420], [15, -100], [18, 0]],
    hits: [{ f: 5, n: 4, seg: DCK_BATON, pad: 20, dmg: 32, stun: 19, bstun: 12, kb: [250, 0], stop: 4, h: 'high', fx: 'dckBaton', sfx: 'dckBaton', dckVuln: 12 }],
    ev: [[5, 'dckBatonFx']],
  },
  HD: {
    name: 'Batida de Contenção', s: 11, a: 5, r: 19,
    desc: 'Desce o bastão tático contra os pés do suspeito. Derruba no acerto e rende 16 pontos de leitura.',
    anim: [
      [0, 'ready'], [5, 'dckGroundClubW', 'o'], [11, { p: 'dckGroundClub', gh: 1 }, 'snap'],
      [16, { p: 'dckGroundClubOver', gh: 0.35 }, 'o'], [25, 'ready', 'sine'], [35, 'ready'],
    ],
    vel: [[0, 0], [7, 230], [12, 80], [15, 0]],
    hits: [{ f: 11, n: 5, box: [10, -92, 205, 92], dmg: 66, stun: 24, bstun: 15, kb: [230, 0], kd: true, stop: 8, h: 'low', fx: 'dckHeavy', sfx: 'dckBatonHeavy', big: 1, chip: 4, dckVuln: 16 }],
    ev: [[5, 'dckGlintFx'], [11, 'dckFloorSlamFx']],
    cancel: ['S', 'X'], cw: [11, 25],
  },
  HB: {
    name: 'Desarme Giratório', s: 12, a: 5, r: 17,
    anim: [
      [0, 'ready'], [4, { p: 'dckSpinDisarmW', turn: 0, gh: 0.25 }, 'o'], [8, { p: 'dckSpinDisarm', turn: 0.7, gh: 0.65 }, 'i2'],
      [12, { p: 'dckSpinDisarm', turn: 1, gh: 1 }, 'snap'], [17, { p: 'dckSpinDisarm', turn: 1.25, gh: 0.35 }, 'o'],
      [25, { p: 'ready', turn: 2 }, 'sine'], [34, { p: 'ready', turn: 2 }],
    ],
    vel: [[0, 0], [7, 170], [13, 60], [17, 0]],
    hits: [{ f: 12, n: 5, box: [10, -190, 220, 170], dmg: 66, stun: 28, bstun: 16, kb: [0, 0], pullTo: 88, stop: 9, h: 'mid', fx: 'dckCuff', sfx: 'dckCuffSnap', big: 1, chip: 3, dckVuln: 16 }],
    ev: [[12, 'dckCuffRingFx']],
  },
  KF: {
    name: 'Avanço de Bota', s: 7, a: 5, r: 15,
    anim: [[0, 'ready'], [3, 'dckMarchKickW', 'o'], [7, { p: 'dckMarchKick', gh: 0.65 }, 'snap'], [12, { p: 'dckKickOver', gh: 0.2 }, 'o'], [19, 'ready', 'sine'], [27, 'ready']],
    vel: [[0, 0], [3, 150], [6, 560], [11, 200], [15, 0]],
    hits: [{ f: 7, n: 5, seg: DCK_BOOT, pad: 21, dmg: 52, stun: 23, bstun: 14, kb: [470, 0], stop: 6, h: 'mid', fx: 'dckCqc', sfx: 'dckKick', big: 1, dckVuln: 10 }],
    ev: [[3, 'dckStepDust'], [7, 'dckBootFx']],
  },
  KU: {
    name: 'Joelhada Policial', s: 7, a: 5, r: 20, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [3, 'dckKneeUpW', 'o'], [7, { p: 'dckKneeUp', gh: 0.75 }, 'snap'], [12, { p: 'dckApex', gh: 0.3 }, 'o'], [20, 'dckFall', 'sine'], [32, 'ready', 'sine']],
    vel: [[0, 0], [3, 250], [7, 60]],
    impulse: [[7, -760, 65]],
    hits: [{ f: 7, n: 5, seg: DCK_BOOT, pad: 23, dmg: 52, stun: 30, kb: [70, -1080], akb: [70, -1040], stop: 6, h: 'mid', fx: 'dckCqc', sfx: 'dckKick', big: 1, dckVuln: 10 }],
    ev: [[7, 'dckUpperFx']],
    jc: true, cw: [7, 24],
  },
  KB: {
    name: 'Chute Giratório Tático', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, { p: 'dckBackHeelW', turn: 0.5 }, 'i2'], [8, { p: 'dckBackHeel', turn: 1, gh: 0.75 }, 'snap'], [13, { p: 'dckBackHeel', turn: 1.2, gh: 0.25 }, 'o'], [20, { p: 'ready', turn: 2, gh: 0 }, 'sine'], [30, { p: 'ready', turn: 2 }]],
    vel: [[0, 0], [3, 220], [8, 50], [11, 0]],
    hits: [{ f: 8, n: 5, seg: DCK_BACK_BOOT, pad: 23, dmg: 54, stun: 24, bstun: 15, kb: [500, 0], stop: 6, h: 'high', fx: 'dckCqc', sfx: 'dckKick', big: 1, dckVuln: 10 }],
    ev: [[8, 'dckBootFx']],
  },
  // ---------- aéreos ↓ ----------
  JLD: {
    name: 'Bastão Aéreo Baixo', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'dckFall'], [3, 'dckAirDownW', 'o'], [5, { p: 'dckAirDown', gh: 0.55 }, 'snap'], [9, { p: 'dckAirDown', pa: 56, gh: 0.2 }, 'o'], [20, 'dckFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: DCK_BATON, pad: 20, dmg: 32, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'dckBaton', sfx: 'dckBaton', dckVuln: 12 }],
    ev: [[5, 'dckBatonFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JHD: {
    name: 'Contenção Aérea', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 10,
    anim: [[0, 'dckFall'], [4, 'dckAirSlamW', 'o'], [8, { p: 'dckAirDrop', gh: 1 }, 'snap'], [22, { p: 'dckAirDrop', gh: 0.5 }], [34, 'dckFall', 'sine']],
    impulse: [[8, 1500, 120]],
    hits: [{ f: 8, n: 14, seg: DCK_BATON, pad: 25, dmg: 62, stun: 24, bstun: 16, kb: [200, -280], akb: [140, 1060], gb: true, stop: 8, h: 'high', fx: 'dckHeavy', sfx: 'dckBatonHeavy', big: 1, dckVuln: 14 }],
    ev: [[4, 'dckGlintFx'], [8, 'dckDiveTrailFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'dckFloorSlamFx', o: { r: 92 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão Tático Aéreo', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'dckFall'], [4, 'dckAirStompW', 'o'], [6, { p: 'dckAirStomp', gh: 0.75 }, 'snap'], [22, { p: 'dckAirStomp', gh: 0.35 }], [32, 'dckFall', 'sine']],
    impulse: [[6, 1140, 820]],
    hitBounce: [220, 740],
    hits: [{ f: 6, n: 16, seg: DCK_LOW_BOOT, pad: 21, dmg: 44, stun: 22, bstun: 14, kb: [280, -160], akb: [250, 580], stop: 5, h: 'high', fx: 'dckCqc', sfx: 'dckKick', dckVuln: 10 }],
    ev: [[6, 'dckBootFx']],
  },
  // ---------- combo fluido neutro: Interrogatório Tático (FXD.dckComboLamp) ----------
  LC: {
    name: 'Interrogatório Tático', s: 3, a: 23, r: 22, multi: true,
    anim: [
      [0, 'dckBatonSnap'], [1, 'dckInterrog1W', 'o'], [3, { p: 'dckInterrog1', gh: 0.75 }, 'snap'], [6, 'dckInterrog1'],
      [8, 'dckInterrog2W', 'o'], [11, { p: 'dckInterrog2', gh: 0.85 }, 'snap'], [14, 'dckInterrog2'],
      [17, 'dckInterrog3W', 'o'], [22, { p: 'dckInterrog3', gh: 1 }, 'snap'], [26, { p: 'dckShootOver', gh: 0.35 }, 'o'],
      [37, 'ready', 'sine'], [48, 'ready'],
    ],
    hits: [
      { f: 3, n: 3, seg: DCK_BATON, pad: 23, dmg: 26, stun: 26, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'dckBaton', sfx: 'dckBaton', dckVuln: 8 },
      { f: 11, n: 3, box: [0, -180, 185, 180], dmg: 28, stun: 28, bstun: 11, kb: [0, 0], stop: 5, h: 'mid', fx: 'dckBaton', sfx: 'dckBatonHeavy', dckVuln: 10 },
      { f: 22, n: 4, box: [0, -195, 210, 195], dmg: 62, stun: 36, bstun: 16, kb: [520, -220], akb: [520, -260], kd: true, stop: 10, h: 'mid', fx: 'dckBulletHit', sfx: 'dckGunshot', big: 2, dckVuln: 16 },
    ],
    ev: [[1, 'dckComboLC'], [3, 'dckLCBeat', { step: 1 }], [11, 'dckLCBeat', { step: 2 }], [17, 'dckAimFx'], [22, 'dckLCShot']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 82, 560);
      if (!dckCanHold(F, O)) return;
      dckPin(M, F, O, f, 4, 21, 'hitMid');
      if (f >= 4 && f <= 19) chaseTo(F, O, 82, 260);
      if (f >= 20 && f <= 23) F.vx = F.face * 160;
    },
    cancel: ['X'], cw: [26, 43],
  },
});
