// 6. Monge da Gravidade — puxa e empurra, faz pedras flutuarem e caírem, controla o tempo do pulo do inimigo.
'use strict';

CHAR_DEFS.monk = {
  id: 'monk',
  name: 'Monge da Gravidade',
  short: 'GRAVIDADE',
  glyph: '重',
  desc: 'Controla a gravidade: puxa, empurra, derruba pedras e prende o pulo do inimigo no ar.',
  stats: {
    hp: 1160, walkF: 266, walkB: 223, run: 612,
    dashV: 990, dashF: 16, dashInv: [2, 9], bdashV: 880, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1250, jump2V: 1080, jumpX: 310, airAccel: 2300, airMax: 345, jumpPre: 4,
    gravity: 2875, fallMax: 1450, maxJumps: 2, weight: 1.05,
    airDashes: 1, airDashV: 900, airDashF: 18, wallJumpX: 620,
  },
  rig: { scale: 1, lw: 16, tw: 19, hr: 23, weapon: null },
  look: {
    accent: '#f0a81c', ghost: '#9b7bff', tint: '#8b6bff', glowRGB: '150,120,255',
    pumpArms: true,
    acc: { type: 'monk', color: '#f0a81c', tails: [{ n: 10, len: 84, w0: 11, w1: 3 }] },
  },
  poses: {
    ready: { hip: [-4, -74], ln: 4, hd: 0, hF: [46, -24], hB: [30, 8], fF: [40, 0], fB: [-40, 0], glow: 0.25 },
    guard: { hip: [-6, -74], ln: -2, hd: 4, hF: [40, -40], hB: [34, -20], fF: [40, 0], fB: [-40, 0], glow: 0.5 },
    run: { hip: [8, -80], ln: 26, hd: -8, hF: [-26, 36], hB: [36, 10] },
    mPalmW: { hip: [-8, -74], ln: 0, hd: 2, hF: [20, -6], hB: [30, 10], fF: [40, 0], fB: [-40, 0], glow: 0.5 },
    mPalm: { hip: [12, -72], ln: 14, hd: 0, hF: [76, -12], hB: [10, 16], fF: [52, 0], fB: [-40, 0], glow: 0.7 },
    mElbowW: { hip: [-6, -74], ln: -6, hd: 4, hF: [10, 20], hB: [30, 0], fF: [42, 0], fB: [-40, 0] },
    mElbow: { hip: [16, -70], ln: 26, hd: 6, hF: [24, -20], hB: [-6, 10], fF: [56, 0], fB: [-42, 0], sF: -1 },
    mPushW: { hip: [-12, -72], ln: -6, hd: 4, hF: [6, 10], hB: [0, 16], fF: [44, 0], fB: [-42, 0], glow: 1 },
    mPush: { hip: [16, -68], ln: 18, hd: 0, hF: [80, -8], hB: [76, 8], fF: [58, 0], fB: [-46, 0], glow: 1 },
    mLiftW: { hip: [-4, -56], ln: 24, hd: 6, hF: [40, 36], hB: [30, 40], fF: [44, 0], fB: [-44, 0], glow: 1 },
    mLiftMid: { hip: [8, -76], ln: 6, hd: -6, hF: [64, -26], hB: [56, -16], fF: [44, 0], fB: [-40, 0], glow: 1 },
    mLift: { hip: [4, -84], ln: -6, hd: -12, hF: [48, -66], hB: [40, -58], fF: [40, 0], fB: [-36, 0], glow: 1 },
    mKick: { hip: [-10, -84], ln: -30, hd: 10, hF: [16, 20], hB: [-36, 4], fF: [90, -70], fB: [-12, 0] },
    mSweep: { hip: [-8, -38], ln: 42, hd: -12, hF: [24, 54], hB: [-20, 56], fF: [104, -4], fB: [-22, 0] },
    mReach: { hip: [8, -74], ln: 8, hd: -4, hF: [72, -22], hB: [-24, 12], fF: [48, 0], fB: [-40, 0], glow: 1 },
    mClench: { hip: [-8, -74], ln: -8, hd: 4, hF: [30, -14], hB: [-24, 12], fF: [44, 0], fB: [-40, 0], glow: 1 },
    mRaise: { hip: [0, -78], ln: -2, hd: -14, hF: [44, -68], hB: [-40, -60], fF: [46, 0], fB: [-46, 0], glow: 1 },
    mSlamHands: { hip: [6, -60], ln: 28, hd: 6, hF: [54, 30], hB: [40, 36], fF: [48, 0], fB: [-46, 0], glow: 1 },
    mSpread: { hip: [0, -82], ln: 0, hd: -16, hF: [64, -50], hB: [-54, -50], fF: [40, 0], fB: [-40, 0], glow: 1 },
    mAirPalm: { hip: [0, -88], ln: 12, hd: 2, hF: [72, 4], hB: [-30, 12], fF: [26, -38], fB: [-14, -14], glow: 0.7 },
    mAirSlam: { hip: [0, -88], ln: 30, hd: 16, hF: [50, 50], hB: [40, 56], fF: [10, -30], fB: [-14, -20], glow: 1 },
    mMeditate: { hip: [0, -112], ln: 2, hd: 4, hF: [24, 30], hB: [20, 34], fF: [30, -64], fB: [-26, -64], kF: 1, kB: 1, glow: 0.8 },
  },
  anims: {
    intro: {
      k: [[0, { p: 'mMeditate', glow: 0.4 }], [40, { p: 'mMeditate', hip: [0, -122], glow: 0.9 }], [80, { p: 'mMeditate', hip: [0, -114] }], [104, { p: 'mSpread' }, 'o'], [140, 'ready', 'sine']],
      blend: 1,
    },
    victory: { k: [[0, 'ready'], [20, { p: 'mMeditate' }, 'sine'], [60, { p: 'mMeditate', hip: [0, -124] }, 'sine'], [100, { p: 'mMeditate', hip: [0, -116] }, 'sine']], blend: 4 },
  },
};
