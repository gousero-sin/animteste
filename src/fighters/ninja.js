// 5. Ninja da Sombra — o mais rápido: teleporte curto, clones de sombra, kunais, combos longos e vida baixa.
'use strict';

CHAR_DEFS.ninja = {
  id: 'ninja',
  name: 'Ninja da Sombra',
  short: 'SOMBRA',
  glyph: '影',
  desc: 'O mais rápido. Teleporte, clones de sombra, kunais e combos longos — mas pouca vida.',
  stats: {
    hp: 930, walkF: 348, walkB: 288, run: 830,
    dashV: 1340, dashF: 14, dashInv: [1, 10], bdashV: 1100, bdashF: 16, bdashInv: [1, 12],
    jumpV: 1420, jump2V: 1240, jumpX: 390, airAccel: 3220, airMax: 450, jumpPre: 2,
    gravity: 3450, fallMax: 1700, maxJumps: 3, weight: 0.9,
    airDashes: 2, airDashV: 1260, airDashF: 12, airDashInv: [1, 7], wallJumpX: 720,
  },
  rig: { scale: 0.94, lw: 14, tw: 15, hr: 21, weapon: 'dagger', swordLen: 50 },
  look: {
    accent: '#16c79a', ghost: '#1f5c4e', tint: '#16c79a', glowRGB: '40,230,180',
    pumpArms: false,
    acc: { type: 'mask', color: '#16c79a', tails: [{ n: 12, len: 116, w0: 8, w1: 2 }, { n: 10, len: 94, w0: 6, w1: 1.5, off: 3 }] },
  },
  poses: {
    ready: { hip: [-8, -66], ln: 22, hd: -8, hF: [34, 10], hB: [8, 26], fF: [46, 0], fB: [-46, 0], sw: 1, swa: 120 },
    guard: { hip: [-8, -68], ln: 10, hd: 4, hF: [34, -22], hB: [24, -10], fF: [44, 0], fB: [-44, 0], sw: 1, swa: -100 },
    run: { hip: [10, -70], ln: 40, hd: -16, hF: [-40, 26], hB: [-50, 20], sw: 1, swa: 160 },
    nSlash1W: { hip: [-4, -66], ln: 14, hd: -4, hF: [10, -20], hB: [10, 26], fF: [46, 0], fB: [-46, 0], sw: 1, swa: -100 },
    nSlash1: { hip: [12, -66], ln: 26, hd: -6, hF: [72, -10], hB: [-14, 26], fF: [56, 0], fB: [-46, 0], sw: 1, swa: 30 },
    nSlash2W: { hip: [6, -66], ln: 20, hd: -4, hF: [30, -34], hB: [-10, 24], fF: [52, 0], fB: [-46, 0], sw: 1, swa: -140 },
    nSlash2: { hip: [14, -62], ln: 28, hd: -2, hF: [66, 16], hB: [-10, 24], fF: [58, 0], fB: [-48, 0], sw: 1, swa: 150 },
    nRoundhouse: { hip: [-8, -86], ln: -26, hd: 10, hF: [10, 20], hB: [-30, 10], fF: [90, -80], fB: [-10, 0], sw: 1, swa: 120 },
    nFlip: { hip: [0, -84], ln: 30, hd: 10, hF: [62, 20], hB: [-10, 30], fF: [20, -40], fB: [-6, -30], sw: 1, swa: 60 },
    nLunge: { hip: [28, -58], ln: 36, hd: -10, hF: [88, -4], hB: [-30, 10], fF: [80, 0], fB: [-58, 0], sw: 1, swa: 0 },
    nFlipKick: { hip: [0, -88], ln: -40, hd: -20, hF: [20, -10], hB: [-30, 0], fF: [40, -150], fB: [-10, -40], sw: 1, swa: 120 },
    nQuickKick: { hip: [-6, -84], ln: -16, hd: 4, hF: [20, 10], hB: [-30, 16], fF: [82, -60], fB: [-10, 0], sw: 1, swa: 120 },
    nSlide: { hip: [-20, -30], ln: -36, hd: -10, hF: [10, 30], hB: [-40, 40], fF: [92, -2], fB: [-6, -2], sw: 1, swa: 120 },
    nThrowW: { hip: [-6, -70], ln: 4, hd: 0, hF: [-24, -30], hB: [30, 10], fF: [46, 0], fB: [-44, 0], sw: 1, swa: 120 },
    nThrow: { hip: [6, -70], ln: 12, hd: -4, hF: [68, -30], hB: [-30, 20], fF: [48, 0], fB: [-44, 0], sw: 1, swa: 120 },
    nAirSlash: { hip: [0, -88], ln: 20, hd: 2, hF: [66, 10], hB: [-20, 20], fF: [24, -40], fB: [-12, -20], sw: 1, swa: 40 },
    nAirThrow: { hip: [0, -88], ln: 30, hd: 14, hF: [56, 40], hB: [-30, -10], fF: [24, -40], fB: [-12, -20], sw: 1, swa: 120 },
    nRise: { hip: [4, -88], ln: -10, hd: -14, hF: [40, -70], hB: [-30, 20], fF: [30, -20], fB: [-14, 0], sw: 1, swa: -80 },
    nSeal: { hip: [0, -80], ln: 0, hd: -4, hF: [20, -36], hB: [18, -32], fF: [30, 0], fB: [-30, 0], sw: 1, swa: -90 },
    nSheath: { hip: [-4, -72], ln: 10, hd: 12, hF: [-12, 30], hB: [-20, 22], fF: [44, 0], fB: [-44, 0], sw: 1, swa: 170 },
  },
  anims: {
    land: { k: [[0, { p: 'squat', sq: 0.9 }], [3, { sq: 0.98 }], [8, { p: 'ready', sq: 1 }, 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'run', gh: 1 }, 'o'], [10, { gh: 0.9 }], [14, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    intro: {
      k: [[0, { p: 'nSeal', vis: 0 }], [30, { p: 'nSeal', vis: 0 }], [32, { p: 'nSeal', vis: 1 }], [70, { p: 'nSeal' }], [86, { p: 'nSlash1' }, 'snap'], [110, 'nSlash1'], [140, 'ready', 'sine']],
      blend: 1,
    },
    victory: { k: [[0, 'ready'], [12, { p: 'nSheath' }, 'o'], [40, { p: 'nSeal' }, 'o'], [90, { p: 'nSeal', hd: -8 }]], blend: 3 },
  },
};
