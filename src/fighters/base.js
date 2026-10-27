// Animações genéricas compartilhadas por todos os personagens.
// Cada personagem compila estas animações sobre a própria postura (pose "ready"),
// então arma, acessório e jeito de ficar em guarda se mantêm em todas elas.
'use strict';

const CHAR_DEFS = {};
const CHARS = {};

Object.assign(POSES, {
  hopBack: { hip: [-10, -86], ln: -16, hd: 6, hF: [34, 2], hB: [-22, 18], fF: [30, -14], fB: [-24, -22] },
  skid: { hip: [-14, -68], ln: -14, hd: 4, hF: [44, 8], hB: [-30, 14], fF: [50, 0], fB: [-26, 0] },
});

const GENERIC_ANIMS = {
  prejump: { k: [[0, 'ready'], [3, 'squat', 'o']], blend: 2 },
  jump: { k: [[0, 'squat'], [5, 'jumpRise', 'o'], [18, 'jumpRise']], blend: 1 },
  jumpB: { k: [[0, 'squat'], [5, { p: 'jumpRise', ln: -14, hd: 4 }, 'o'], [18, { p: 'jumpRise', ln: -8 }]], blend: 1 },
  fall: { k: [[0, 'jumpRise'], [12, 'jumpFall', 'sine']], blend: 5 },
  jump2: {
    k: [[0, { p: 'flip', rot: 0 }], [4, { p: 'flip', rot: 50 }, 'i2'], [18, { p: 'flip', rot: 360 }, 'o2'], [27, { p: 'jumpFall', rot: 360 }, 'sine']],
    blend: 2,
  },
  jump2b: {
    k: [[0, { p: 'flip', rot: 0 }], [4, { p: 'flip', rot: -50 }, 'i2'], [18, { p: 'flip', rot: -360 }, 'o2'], [27, { p: 'jumpFall', rot: -360 }, 'sine']],
    blend: 2,
  },
  land: { k: [[0, { p: 'land', sq: 0.86 }], [3, { p: 'land', sq: 0.97 }], [10, { p: 'ready', sq: 1 }, 'sine']], blend: 1 },
  dash: { k: [[0, 'ready'], [3, { p: 'dash', gh: 1 }, 'o'], [11, { p: 'dash', gh: 0.9 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
  backdash: { k: [[0, 'ready'], [3, { p: 'hopBack', gh: 0.9 }, 'o'], [12, { p: 'hopBack', gh: 0.5 }], [19, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
  brake: { k: [[0, 'skid'], [7, 'skid'], [12, 'ready', 'sine']], blend: 3 },
};

// mobilidade aérea: dash no ar, deslizar na parede e pulo na parede (cada classe pode trocar)
Object.assign(POSES, {
  airDash: { hip: [0, -88], ln: 34, hd: -14, hF: [-30, 26], hB: [-46, 18], fF: [26, -36], fB: [-44, -22] },
  airDashB: { hip: [0, -88], ln: -24, hd: 10, hF: [40, -8], hB: [24, 6], fF: [34, -18], fB: [-10, -40] },
  wallCling: { hip: [-16, -72], ln: -12, hd: 10, hF: [34, 6], hB: [-42, -36], fF: [12, -34], fB: [-34, -8] },
  wallPush: { hip: [8, -86], ln: 30, hd: -12, hF: [-34, 20], hB: [-50, 6], fF: [16, -44], fB: [-44, -10] },
});
Object.assign(GENERIC_ANIMS, {
  airdash: { k: [[0, { p: 'airDash', gh: 1, ln: 20 }], [3, { p: 'airDash', gh: 1 }, 'o'], [11, { p: 'airDash', gh: 0.6 }], [16, { p: 'jumpFall', gh: 0 }, 'sine']], blend: 2 },
  airdashB: { k: [[0, { p: 'airDashB', gh: 0.9 }], [3, { p: 'airDashB', gh: 0.9, ln: -30 }, 'o'], [11, { p: 'airDashB', gh: 0.5 }], [16, { p: 'jumpFall', gh: 0 }, 'sine']], blend: 2 },
  wallSlide: { k: [[0, { p: 'wallCling', sq: 0.94 }], [4, { p: 'wallCling', sq: 1 }, 'o'], [30, { p: 'wallCling', hd: 14 }, 'sine']], blend: 2 },
  wallJump: {
    k: [[0, { p: 'wallCling', sq: 0.9 }], [3, { p: 'wallPush', rot: 0 }, 'snap'], [8, { p: 'flip', rot: 120 }, 'o'],
      [16, { p: 'flip', rot: 300 }], [22, { p: 'jumpFall', rot: 360 }, 'sine']],
    blend: 1,
  },
});

// reações e estados de combate (hold = quadro que estica até o fim do atordoamento)
Object.assign(GENERIC_ANIMS, {
  block: { k: [[0, 'guard']], blend: 3 },
  blockHit: { k: [[0, { p: 'guard', hip: [-18, -72], ln: -8, hd: 8 }], [3, { p: 'guard', hip: [-14, -73] }, 'o'], [12, 'guard', 'sine']], blend: 1 },
  parry: { k: [[0, { p: 'guard', ln: 6, hip: [4, -74] }], [3, { p: 'ready', ln: 10, hip: [8, -72] }, 'o'], [12, 'ready', 'sine']], blend: 1 },
  hitHigh: { k: [[0, { p: 'hit', ln: -14, hd: -6 }], [4, { p: 'hit', ln: -36, hd: -28 }, 'o'], [9, 'hit'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
  hitMid: { k: [[0, { p: 'hitFwd', ln: 22 }], [4, { p: 'hitFwd', ln: 44, hd: 28 }, 'o'], [9, 'hitFwd'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
  hitLow: { k: [[0, 'hitLow'], [4, { p: 'hitLow', hip: [-8, -54], ln: 40 }, 'o'], [9, 'hitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
  launch: { k: [[0, { p: 'flyBack', ln: -12 }], [6, 'flyBack', 'o'], [26, { p: 'flyBack', rot: -55 }], [60, { p: 'flyBack', rot: -110 }]], blend: 1 },
  airHit: { k: [[0, { p: 'flyBack', ln: -44, hd: -30 }], [5, 'flyBack', 'o'], [24, { p: 'flyBack', rot: -40 }], [60, { p: 'flyBack', rot: -90 }]], blend: 1 },
  wallSplat: { k: [[0, { p: 'hitFwd', sq: 0.9, ln: 50 }], [4, { p: 'flyBack', rot: 20 }, 'o'], [30, { p: 'flyBack', rot: -60 }]], blend: 1 },
  knockdown: { k: [[0, { p: 'lie', sq: 0.82 }], [4, { p: 'lie', sq: 1.04 }, 'o'], [9, 'lie', 'sine']], blend: 2 },
  getup: { k: [[0, 'lie'], [7, { p: 'kneel', ln: 30 }, 'o'], [15, 'kneel'], [24, 'ready', 'sine']], blend: 1 },
  tech: { k: [[0, { p: 'roll', rot: 0 }], [14, { p: 'roll', rot: -360 }, 'l'], [22, { p: 'ready', rot: -360 }, 'sine']], blend: 2 },
  techF: { k: [[0, { p: 'roll', rot: 0 }], [14, { p: 'roll', rot: 360 }, 'l'], [22, { p: 'ready', rot: 360 }, 'sine']], blend: 2 },
  airRecover: { k: [[0, { p: 'flip', rot: 0 }], [12, { p: 'flip', rot: -360 }, 'o2'], [20, { p: 'jumpFall', rot: -360 }, 'sine']], blend: 1 },
  dizzy: { k: [[0, 'dizzy'], [22, { p: 'dizzy', ln: -18, hd: 26, hip: [-8, -80] }], [44, 'dizzy']], loop: true, len: 44, blend: 4 },
  stagger: { k: [[0, { p: 'stagger', ln: -10 }], [5, { p: 'stagger', ln: -30, hd: -18 }, 'o'], [24, 'stagger'], [34, 'ready', 'sine']], blend: 1 },
  frozen: { k: [[0, { p: 'hit', tint: 1 }]], blend: 1 },
  thaw: { k: [[0, { p: 'hit', tint: 0.6 }], [12, { p: 'ready', tint: 0 }, 'sine']], blend: 1 },
  ko: { k: [[0, { p: 'flyBack', ln: -20 }], [8, 'flyBack', 'o'], [30, { p: 'flyBack', rot: -60 }], [70, { p: 'flyBack', rot: -120 }]], blend: 1 },
  koDown: { k: [[0, { p: 'lie', sq: 0.8 }], [5, { p: 'lie', sq: 1.05 }, 'o'], [12, 'lie', 'sine'], [80, { p: 'lie', hd: -12 }]], blend: 2 },
  cineHit: { k: [[0, { p: 'hit', ln: -30, hd: -24 }], [6, { p: 'flyBack', ln: -20 }, 'o']], blend: 1 },
  cineSpin: { k: [[0, { p: 'flyBack', rot: 0 }], [30, { p: 'flyBack', rot: -360 }, 'l'], [60, { p: 'flyBack', rot: -720 }, 'l'], [90, { p: 'flyBack', rot: -1080 }, 'l']], blend: 2 },
  cineHeld: { k: [[0, { p: 'lie', hip: [0, -16], hF: [34, 26], hB: [-10, 30], fF: [64, 6], fB: [44, 12] }], [20, { p: 'lie', hip: [0, -18], hF: [30, 30], hB: [-14, 34], fF: [60, 10], fB: [40, 16] }]], loop: true, len: 40, blend: 3 },
  cineHitLoop: { k: [[0, { p: 'hit', ln: -30 }], [5, { p: 'hitFwd', ln: 40 }, 'o'], [10, { p: 'hit', ln: -34 }, 'o']], loop: true, len: 10, blend: 1 },
  cineFall: { k: [[0, { p: 'flyBack', rot: -40 }], [8, { p: 'hitFwd', ln: 60, rot: 0 }, 'i2']], blend: 2 },
  cineEncased: { k: [[0, { p: 'hitLow', tint: 1, sq: 0.9 }], [4, { p: 'hitLow', tint: 1, sq: 1 }, 'o']], blend: 1 },
  cinePinned: { k: [[0, { p: 'flyBack', ln: -24, hd: -30, hF: [34, 46], hB: [14, 50], fF: [16, -6], fB: [-8, 0] }], [40, { p: 'flyBack', ln: -30, hd: -36, hF: [30, 50], hB: [12, 54], fF: [14, -4], fB: [-6, 2] }]], blend: 2 },
  intro: { k: [[0, { p: 'stand', gh: 0 }], [30, 'stand'], [50, { p: 'ready' }, 'back'], [90, 'ready']], blend: 1 },
  victory: { k: [[0, 'ready'], [14, { p: 'salute' }, 'o'], [60, 'salute']], blend: 4 },
  timeLose: { k: [[0, 'ready'], [20, { p: 'kneel', ln: 26, hd: 18 }, 'sine']], blend: 4 },
});

// animações geradas proceduralmente pela vista (respiração e passadas sem deslizar os pés)
const PROCEDURAL_ANIMS = new Set(['idle', 'walk', 'run']);
