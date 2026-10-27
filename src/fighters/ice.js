// 1. Mestre do Gelo — kung fu chinês: palmas congelantes, lança e parede de gelo, espada formada na hora.
'use strict';

CHAR_DEFS.ice = {
  id: 'ice',
  name: 'Mestre do Gelo',
  short: 'GELO',
  glyph: '冰',
  desc: 'Kung fu chinês. Congela com as palmas e controla o espaço com gelo.',
  stats: {
    hp: 920, walkF: 300, walkB: 240, run: 710,
    dashV: 1120, dashF: 15, dashInv: [2, 9], bdashV: 950, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1370, jump2V: 1160, jumpX: 345, airAccel: 2760, airMax: 380, jumpPre: 3,
    gravity: 3450, fallMax: 1700, maxJumps: 2, weight: 1,
    airDashes: 1, airDashV: 1060, airDashF: 14, wallJumpX: 680,
  },
  rig: { scale: 1, weapon: 'ice', swordLen: 104 },
  look: {
    accent: '#38bdf0', ghost: '#8fdcff', tint: '#8fd6f2', glowRGB: '120,220,255',
    pumpArms: true,
    acc: { type: 'headband', color: '#38bdf0', tails: [{ n: 9, len: 68, w0: 7, w1: 2.4 }, { n: 8, len: 52, w0: 6, w1: 2, off: 4 }] },
  },
  poses: {
    ready: Object.assign({}, POSES.kfReady, { glow: 0.22 }),
    guard: Object.assign({}, POSES.guardX, { glow: 0.4 }),
    run: { hip: [8, -80], ln: 30, hd: -10, hF: [-26, 36], hB: [36, 10] },
  },
  anims: {},
};
