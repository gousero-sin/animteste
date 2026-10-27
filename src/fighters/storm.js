// 2. Lança da Tempestade — alcance longo, giro defensivo, investida relâmpago, raio do céu.
'use strict';

CHAR_DEFS.storm = {
  id: 'storm',
  name: 'Lança da Tempestade',
  short: 'TEMPESTADE',
  glyph: '雷',
  desc: 'Alcance longo e velocidade de relâmpago. Domina a distância com a lança.',
  stats: {
    hp: 1110, walkF: 282, walkB: 228, run: 672,
    dashV: 1100, dashF: 15, dashInv: [2, 9], bdashV: 924, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1490, jump2V: 1140, jumpX: 380, airAccel: 2530, airMax: 370, jumpPre: 5,
    gravity: 3450, fallMax: 1700, maxJumps: 2, weight: 1,
    airDashes: 1, airDashV: 1180, airDashF: 12, airDashInv: [1, 6], wallJumpX: 660,
  },
  rig: { scale: 1, weapon: 'spear', spearLen: 210 },
  look: {
    accent: '#7b52d6', ghost: '#f5d45a', tint: '#3f7397', glowRGB: '255,225,110',
    pumpArms: false,
    acc: { type: 'scarf', color: '#6a46c4', tails: [{ n: 10, len: 76, w0: 9, w1: 3 }, { n: 8, len: 56, w0: 7, w1: 2, off: 3 }] },
    tassel: '#f2c230',
  },
  poses: {
    ready: Object.assign({}, POSES.spGuard, { zap: 0.12 }),
    guard: Object.assign({}, POSES.spBlockMid),
    run: { hip: [6, -80], ln: 24, hd: -6, hF: [34, 30], spear: 1, sa: 4, sg: 110, sb: 50 },
  },
  anims: {
    dash: {
      k: [[0, 'ready'], [3, { p: 'run', gh: 1, ln: 34, hip: [12, -72] }, 'o'], [11, { gh: 0.9 }], [16, { p: 'ready', gh: 0 }, 'sine']],
      blend: 2,
    },
    backdash: {
      k: [[0, 'ready'], [3, { p: 'hopBack', hF: [24, 20], sa: -20, gh: 0.9 }, 'o'], [12, { gh: 0.5 }], [19, { p: 'ready', gh: 0 }, 'sine']],
      blend: 2,
    },
    land: { k: [[0, { p: 'spLow', sq: 0.86 }], [3, { sq: 0.97 }], [10, { p: 'ready', sq: 1 }, 'sine']], blend: 1 },
    prejump: { k: [[0, 'ready'], [3, 'spLow', 'o']], blend: 2 },
    jump: { k: [[0, 'spLow'], [5, { p: 'jumpRise', hF: [30, 10], sa: -30 }, 'o'], [18, {}]], blend: 1 },
    jumpB: { k: [[0, 'spLow'], [5, { p: 'jumpRise', hF: [30, 10], sa: -30, ln: -14 }, 'o'], [18, {}]], blend: 1 },
    fall: { k: [[0, { p: 'jumpRise', hF: [30, 10], sa: -30 }], [12, { p: 'jumpFall', hF: [34, 20], sa: -14 }, 'sine']], blend: 5 },
    brake: { k: [[0, { p: 'skid', hF: [36, 26], sa: -10 }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
  },
};
