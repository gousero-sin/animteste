// Monge da Gravidade — golpes por direção, combo fluido e locomoção sem peso: flutua parado,
// desliza em vez de andar, inverte a gravidade no pulo e cai devagar, dá o dash aéreo meditando
// e pousa empurrando a poeira com uma onda.
'use strict';

Object.assign(CHAR_DEFS.monk.poses, {
  // locomoção
  mGather: { hip: [0, -62], ln: 14, hd: 6, hF: [30, 30], hB: [24, 34], fF: [36, 0], fB: [-36, 0], glow: 1 },
  mRiseSpread: { hip: [0, -96], ln: 0, hd: -10, hF: [60, -46], hB: [-52, -46], fF: [12, -30], fB: [-10, -30], glow: 0.9 },
  mFloat: { hip: [0, -96], ln: 2, hd: 2, hF: [44, -18], hB: [-34, -8], fF: [16, -22], fB: [-12, -16], glow: 0.5 },
  mLandSoft: { hip: [0, -60], ln: 18, hd: 4, hF: [56, 20], hB: [-50, 20], fF: [38, 0], fB: [-38, 0], glow: 0.8 },
  mGlide: { hip: [10, -84], ln: 30, hd: -6, hF: [-20, 30], hB: [-36, 26], fF: [16, -24], fB: [-36, -14], glow: 0.7 },
  mWall: { hip: [-14, -82], ln: -6, hd: 6, hF: [36, -10], hB: [-42, -36], fF: [12, -32], fB: [-30, -8], glow: 0.8 },
  mWallPush: { hip: [8, -90], ln: 26, hd: -10, hF: [56, -30], hB: [-50, -10], fF: [16, -44], fB: [-44, -10], glow: 1 },
  // golpes
  mGlidePalm: { hip: [16, -84], ln: 16, hd: 0, hF: [78, -12], hB: [10, 16], fF: [40, -14], fB: [-40, -10], glow: 0.8 },
  mLowPalm: { hip: [0, -46], ln: 40, hd: -6, hF: [72, 40], hB: [10, 40], fF: [50, 0], fB: [-50, 0], glow: 0.7 },
  mRepel: { hip: [-14, -76], ln: -14, hd: 6, hF: [70, -16], hB: [60, -4], fF: [30, -6], fB: [-44, 0], glow: 1 },
  mCrush: { hip: [8, -48], ln: 50, hd: 10, hF: [64, 54], hB: [20, 30], fF: [46, 0], fB: [-48, 0], glow: 1 },
  mOrbitBack: { hip: [-4, -78], ln: -8, hd: -4, hF: [30, 6], hB: [-82, -14], fF: [26, 0], fB: [-44, 0], glow: 1 },
  mFloatKick: { hip: [10, -100], ln: -22, hd: 4, hF: [20, 4], hB: [-36, -14], fF: [100, -66], fB: [-20, -36], glow: 0.6 },
  mFlipKick: { hip: [0, -98], ln: -26, hd: -14, hF: [-10, -20], hB: [-34, -6], fF: [60, -116], fB: [-10, -36], glow: 0.8 },
  mBackKick: { hip: [6, -86], ln: 24, hd: 8, hF: [16, 10], hB: [-14, 26], fF: [22, 0], fB: [-100, -70], glow: 0.6 },
  mAirPalmDown: { hip: [0, -88], ln: 30, hd: 14, hF: [52, 48], hB: [-30, 0], fF: [20, -40], fB: [-14, -20], glow: 0.8 },
  mDivePalms: { hip: [0, -88], ln: 52, hd: 18, hF: [62, 40], hB: [54, 48], fF: [-20, -40], fB: [-40, -30], glow: 1 },
  mDiveKick: { hip: [0, -88], ln: -28, hd: 10, hF: [20, -30], hB: [-40, -20], fF: [64, 30], fB: [-20, -40], glow: 0.6 },
  mDrop: { hip: [0, -98], ln: 10, hd: 20, hF: [30, 50], hB: [20, 54], fF: [14, -30], fB: [-14, -30], glow: 1 },
  mKnee: { hip: [8, -100], ln: -8, hd: -6, hF: [40, -26], hB: [-30, 10], fF: [42, -54], fB: [-14, -10], glow: 0.8 },
});

const MK_AIR = 'mFloat';

Object.assign(CHAR_DEFS.monk.anims, {
  prejump: { k: [[0, 'ready'], [4, 'mGather', 'o']], blend: 2 },
  // a gravidade inverte: sobe de braços abertos, quase meditando
  jump: { k: [[0, 'mGather'], [4, 'mRiseSpread', 'o'], [20, { p: 'mRiseSpread', hd: -14 }], [30, MK_AIR, 'sine']], blend: 1 },
  jumpB: { k: [[0, 'mGather'], [4, { p: 'mRiseSpread', ln: -14 }, 'o'], [20, { p: 'mRiseSpread', ln: -8 }], [30, MK_AIR, 'sine']], blend: 1 },
  fall: { k: [[0, 'mRiseSpread'], [16, MK_AIR, 'sine']], blend: 6 },
  jump2: { k: [[0, { p: 'tuck', glow: 1 }], [4, { p: 'mRiseSpread', rot: 0 }, 'o'], [12, { p: 'mMeditate', rot: 0 }, 'sine'], [24, MK_AIR, 'sine']], blend: 1 },
  jump2b: { k: [[0, { p: 'tuck', glow: 1 }], [4, { p: 'mRiseSpread', ln: -14 }, 'o'], [12, { p: 'mMeditate' }, 'sine'], [24, MK_AIR, 'sine']], blend: 1 },
  land: { k: [[0, { p: 'mLandSoft', sq: 0.92 }], [5, { p: 'mLandSoft', sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 1 },
  dash: { k: [[0, 'ready'], [3, { p: 'mGlide', gh: 0.9 }, 'o'], [11, { p: 'mGlide', gh: 0.6 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
  // dash aéreo meditando: desliza sentado no ar
  airdash: { k: [[0, { p: 'mMeditate', gh: 0.8, ln: 14 }], [4, { p: 'mMeditate', ln: 18, gh: 0.6 }, 'o'], [14, { p: 'mMeditate', ln: 12, gh: 0.3 }], [19, { p: MK_AIR, gh: 0 }, 'sine']], blend: 1 },
  airdashB: { k: [[0, { p: 'mMeditate', gh: 0.8, ln: -14 }], [4, { p: 'mMeditate', ln: -18 }, 'o'], [14, { gh: 0.3 }], [19, { p: MK_AIR, gh: 0 }, 'sine']], blend: 1 },
  wallSlide: { k: [[0, { p: 'mWall', sq: 0.94 }], [4, { p: 'mWall', sq: 1 }, 'o'], [30, { p: 'mWall', hd: 10, hip: [-14, -78] }, 'sine']], blend: 2 },
  wallJump: { k: [[0, 'mWall'], [3, { p: 'mWallPush' }, 'snap'], [8, { p: 'mRiseSpread', rot: 120 }, 'o'], [16, { p: 'tuck', rot: 300 }], [24, { p: MK_AIR, rot: 360 }, 'sine']], blend: 1 },
});

// flutua parado: os pés mal tocam o chão e o corpo sobe e desce devagar
CHAR_DEFS.monk.look.idleFn = (out, t) => {
  const b = Math.sin(t * 1.6);
  out[PX['hip.1']] -= 20 + b * 5;
  out[PX['fF.1']] -= 18 + b * 4;
  out[PX['fB.1']] -= 15 + b * 4;
  out[PX['fF.0']] -= 6;
  out[PX['fB.0']] += 8;
  out[PX['hF.1']] += Math.sin(t * 1.6 - 0.7) * 3;
  out[PX.glow] = 0.25 + 0.2 * (0.5 + 0.5 * Math.sin(t * 2.4));
};
// desliza em vez de andar: os pés quase não mexem
CHAR_DEFS.monk.look.gait = {
  walk: { D: 170, lift: 3, bob: 1, fn: (out) => { out[PX['hip.1']] -= 10; out[PX['fF.1']] -= 8; out[PX['fB.1']] -= 6; } },
  run: { D: 300, lift: 8, bob: 2, fn: (out) => { out[PX['hip.1']] -= 14; out[PX['fF.1']] -= 22; out[PX['fB.1']] -= 26; out[PX.glow] = 0.8; } },
};

const MK_LEG = ['kF', 'fF'];

Object.assign(MOVES.monk, {
  LF: {
    name: 'Palma Deslizante', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [4, { p: 'mPalmW', hip: [-6, -82] }, 'o'], [7, { p: 'mGlidePalm', gh: 0.5 }, 'snap'], [10, { p: 'mGlidePalm', gh: 0.2 }], [16, { p: 'mGlidePalm', hip: [12, -80], gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [4, 540], [8, 160], [11, 0]],
    hits: [{ f: 7, n: 3, seg: MK_F, pad: 22, dmg: 42, stun: 19, bstun: 11, kb: [260, 0], stop: 4, h: 'mid', fx: 'gravity', sfx: 'L' }],
  },
  LU: {
    name: 'Palma Ascendente', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'mLiftW', 'o'], [5, { p: 'mLiftMid', hF: [70, -12] }, 'snap'], [7, { p: 'mLiftMid', hF: [60, -46] }], [9, 'mLift'], [16, { p: 'mLift', hip: [4, -88] }], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [6, 40], [8, 0]],
    hits: [{ f: 5, n: 4, seg: MK_F, pad: 24, dmg: 38, stun: 22, bstun: 11, kb: [60, -600], akb: [60, -660], stop: 4, h: 'high', fx: 'gravityUp', sfx: 'L' }],
  },
  LD: {
    name: 'Varredura Leve', s: 6, a: 3, r: 14,
    anim: [[0, 'ready'], [3, { p: 'mLiftW', hF: [40, 30] }, 'o'], [6, 'mLowPalm', 'snap'], [9, 'mLowPalm'], [16, 'mLiftW', 'o'], [23, 'ready', 'sine']],
    hits: [{ f: 6, n: 3, seg: MK_F, pad: 18, dmg: 34, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'gravity', sfx: 'L' }],
  },
  LB: {
    name: 'Repulsão', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, { p: 'mPushW', hip: [-14, -76] }, 'o'], [6, { p: 'mRepel', hip: [4, -76], ln: 2, gh: 0.5 }, 'snap'], [10, 'mRepel'], [17, { p: 'mRepel', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [5, 60], [6, -500], [12, -180], [16, 0]],
    hits: [{ f: 6, n: 4, seg: [MK_F, MK_B], pad: 30, dmg: 36, stun: 20, bstun: 12, kb: [480, 0], stop: 4, h: 'mid', fx: 'gravity', sfx: 'gravHit', push: 1.6 }],
    ev: [[6, 'gravPulse']],
  },
  HD: {
    name: 'Esmagamento', s: 15, a: 3, r: 22,
    anim: [[0, 'ready'], [8, { p: 'mRaise', hip: [0, -86] }, 'o'], [15, { p: 'mCrush', gh: 0.5 }, 'snap'], [19, { p: 'mCrush', gh: 0 }], [30, 'mCrush'], [40, 'ready', 'sine']],
    hits: [{ f: 15, n: 3, seg: MK_F, pad: 26, dmg: 58, stun: 22, bstun: 14, kb: [160, -300], kd: true, stop: 7, h: 'low', fx: 'gravityBig', sfx: 'gravHit', big: 1 }],
    proj: [[15, 'gravCrush']],
  },
  HB: {
    name: 'Giro Orbital', s: 14, a: 5, r: 20,
    anim: [[0, 'ready'], [6, { p: 'mPushW', turn: 0.2 }, 'o'], [11, { p: 'mSpread', turn: 0.7 }, 'i2'], [14, { p: 'mOrbitBack', turn: 1, gh: 0.7 }, 'snap'], [19, { p: 'mOrbitBack', turn: 1.15, gh: 0.3 }], [26, { p: 'ready', turn: 2, gh: 0 }, 'o'], [39, { p: 'ready', turn: 2 }]],
    vel: [[0, 0], [8, 160], [16, 60], [20, 0]],
    hits: [{ f: 14, n: 5, seg: MK_B, pad: 30, dmg: 80, stun: 26, bstun: 16, kb: [700, -240], wb: true, stop: 8, h: 'mid', fx: 'gravityBig', sfx: 'gravHit', big: 1 }],
    ev: [[11, 'rockSpin']],
  },
  KF: {
    name: 'Chute Flutuante', s: 8, a: 6, r: 18,
    anim: [[0, 'ready'], [5, { p: 'kickChamber', hip: [0, -92] }, 'o'], [8, { p: 'mFloatKick', gh: 0.5 }, 'snap'], [14, { p: 'mFloatKick', gh: 0.2 }], [22, { p: 'mGlide', gh: 0 }, 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [5, 0], [7, 540], [14, 0]],
    hits: [{ f: 8, n: 6, seg: MK_LEG, pad: 22, dmg: 62, stun: 22, bstun: 14, kb: [600, 0], stop: 6, h: 'mid', fx: 'gravity', sfx: 'K', big: 1 }],
  },
  KU: {
    name: 'Chute Lunar', s: 7, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'mGather', 'o'], [7, { p: 'mFlipKick', fF: [88, -78], gh: 0.5 }, 'snap'], [9, { p: 'mFlipKick', rot: -40 }], [12, { p: 'mFlipKick', rot: -120 }], [20, { p: 'mRiseSpread', rot: -360 }, 'o2'], [34, { p: 'ready', rot: -360 }, 'sine']],
    vel: [[0, 0], [3, 280], [7, 80], [9, 0]],
    impulse: [[7, -640, 40]],
    hits: [{ f: 7, n: 5, seg: MK_LEG, pad: 22, dmg: 56, stun: 30, bstun: 13, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'gravityUp', sfx: 'K', big: 1 }],
    jc: true, cw: [7, 26],
  },
  KB: {
    name: 'Chute Reverso', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'kickChamber', turn: 0.5 }, 'i2'], [9, { p: 'mBackKick', turn: 1, gh: 0.5 }, 'snap'], [14, { p: 'mBackKick', turn: 1.15, gh: 0.2 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }]],
    hits: [{ f: 9, n: 5, seg: ['kB', 'fB'], pad: 22, dmg: 62, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'gravity', sfx: 'K', big: 1 }],
  },
  JLD: {
    name: 'Palma Descendente', s: 5, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, MK_AIR], [3, { p: 'mPalmW', hip: [0, -88], fF: [22, -40], fB: [-10, -20] }, 'o'], [5, { p: 'mAirPalmDown', gh: 0.5 }, 'snap'], [9, 'mAirPalmDown'], [21, MK_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: MK_F, pad: 22, dmg: 40, stun: 18, kb: [150, -100], akb: [160, 300], stop: 4, h: 'high', fx: 'gravity', sfx: 'L' }],
  },
  JHD: {
    name: 'Dupla Gravidade', s: 10, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, MK_AIR], [6, { p: 'mRaise', hip: [0, -88], fF: [22, -40], fB: [-10, -20] }, 'o'], [10, { p: 'mDivePalms', gh: 0.8 }, 'snap'], [24, { p: 'mDivePalms', gh: 0.5 }], [36, MK_AIR, 'sine']],
    impulse: [[10, 1350, 600]],
    hits: [{ f: 10, n: 14, seg: [MK_F, MK_B], pad: 26, dmg: 72, stun: 24, bstun: 16, kb: [200, -300], akb: [140, 1100], gb: true, stop: 7, h: 'high', fx: 'gravityBig', sfx: 'gravHit', big: 1 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'gravShock', {}); },
  },
  JKD: {
    name: 'Chute Meteoro', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, MK_AIR], [4, { p: 'tuck', glow: 0.6 }, 'o'], [6, { p: 'mDiveKick', gh: 0.7 }, 'snap'], [22, { p: 'mDiveKick', gh: 0.4 }], [32, MK_AIR, 'sine']],
    impulse: [[6, 1100, 820]],
    hitBounce: [240, 760],
    hits: [{ f: 6, n: 16, seg: MK_LEG, pad: 22, dmg: 50, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'gravity', sfx: 'K' }],
  },
  // inversão: flutua para trás soltando um anel que empurra quem estiver perto
  SB: {
    name: 'Inversão', s: 8, a: 2, r: 22, special: true,
    anim: [[0, 'ready'], [4, { p: 'mPushW', hip: [-6, -80] }, 'o'], [8, { p: 'mSpread', hip: [-10, -100], gh: 0.6 }, 'snap'], [16, { p: 'mMeditate', gh: 0.3 }, 'sine'], [26, { p: 'mMeditate', gh: 0 }], [32, 'ready', 'sine']],
    vel: [[0, 0], [7, -560], [18, -240], [24, 0]],
    proj: [[8, 'repulseRing']],
  },
  // pedra cadente: solta uma rocha enorme logo abaixo
  JSD: {
    name: 'Pedra Cadente', s: 9, a: 2, r: 20, air: true, special: true, landLag: 8,
    anim: [[0, MK_AIR], [5, { p: 'mRaise', hip: [0, -88], fF: [22, -40], fB: [-10, -20] }, 'o'], [9, { p: 'mDrop', gh: 0.4 }, 'snap'], [14, 'mDrop'], [31, MK_AIR, 'sine']],
    impulse: [[9, -320, 0]],
    proj: [[9, 'boulderDrop']],
  },
  // combo fluido: palma, cotovelo, palma com pedras, joelhada flutuante e empurrão duplo
  LC: {
    name: 'Fluxo Gravitacional', s: 3, a: 44, r: 19, multi: true,
    anim: [
      [0, 'ready'], [2, 'mPalmW', 'o'], [4, { p: 'mPalm', gh: 0.5 }, 'snap'], [7, { p: 'mElbowW', gh: 0.2 }, 'o'], [9, { p: 'mElbow', gh: 0.5 }, 'snap'],
      [12, { p: 'mPalmW', gh: 0.2 }, 'o'], [15, { p: 'mPalm', hF: [78, -24], gh: 0.6 }, 'snap'], [19, { p: 'mGather', gh: 0 }, 'o'],
      [23, { p: 'mKnee', gh: 0.6 }, 'snap'], [28, { p: 'mKnee', hip: [8, -104] }], [32, { p: 'mPushW', gh: 0, glow: 1 }, 'o'],
      [38, { p: 'mSpread', glow: 1 }, 'o'], [44, { p: 'mPush', glow: 1, gh: 1 }, 'snap'], [50, { p: 'mPush', gh: 0.3 }], [66, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [3, 150], [18, 120], [24, 80], [30, 0], [42, 160], [46, 0]],
    hits: [
      { f: 4, n: 2, seg: MK_F, pad: 22, dmg: 20, stun: 16, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'gravity', sfx: 'L' },
      { f: 9, n: 2, seg: MK_F, pad: 24, dmg: 22, stun: 18, bstun: 10, kb: [60, 0], stop: 3, h: 'high', fx: 'gravity', sfx: 'L' },
      { f: 15, n: 3, seg: MK_F, pad: 24, dmg: 24, stun: 24, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'rock', sfx: 'rock' },
      { f: 23, n: 4, seg: ['hip', 'kF'], pad: 26, dmg: 30, stun: 28, bstun: 12, kb: [40, -420], akb: [40, -420], floaty: 0.5, stop: 5, h: 'mid', fx: 'gravityUp', sfx: 'K' },
      { f: 44, n: 4, seg: [MK_F, MK_B], pad: 30, dmg: 50, stun: 34, bstun: 16, kb: [860, -380], akb: [860, -380], wb: true, stop: 10, h: 'mid', fx: 'gravityHuge', sfx: 'gravHit', big: 2 },
    ],
    ev: [[13, 'rockSpin'], [38, 'gravPulse']],
    cancel: ['X'], cw: [46, 56],
  },
});

// esmagamento: a gravidade afunda o chão à frente
PROJ.gravCrush = {
  life: 12, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 36, stun: 20, bstun: 12, kb: [140, -420], stop: 5, h: 'low', fx: 'gravityBig', sfx: 'gravHit', chip: 5, g: 16 },
  init(M, P, F) { P.x = F.x + F.face * 130; P.y = 0; },
  box(P) { return [P.x - 80, -90, 160, 90]; },
  active(P) { return P.t >= 1 && P.t < 6; },
};
// anel de repulsão em volta do monge
PROJ.repulseRing = {
  life: 12, hits: 1, noClash: true,
  hit: { dmg: 30, stun: 18, bstun: 12, kb: [760, -260], stop: 5, h: 'mid', fx: 'gravity', sfx: 'gravHit', push: 2 },
  init(M, P, F) { P.x = F.x; P.y = F.y - 90; },
  box(P) { const r = 70 + P.t * 14; return [P.x - r, P.y - r, r * 2, r * 2]; },
  active(P) { return P.t < 8; },
};
// rocha enorme que despenca do monge até o chão
PROJ.boulderDrop = {
  life: 60, hits: 1, w: 110, h: 110, noReflect: true,
  hit: { dmg: 64, stun: 24, bstun: 14, kb: [180, -300], akb: [140, 900], gb: true, stop: 7, h: 'high', fx: 'rock', sfx: 'rock', chip: 8, g: 26, big: 1 },
  init(M, P, F) { P.x = F.x + F.face * 20; P.y = F.y + 10; P.vx = 0; P.vy = 200; P.seed = P.id; },
  step(M, P) {
    P.vy += 2600 * DT; P.y += P.vy * DT;
    if (P.y >= -50) { killProj(M, P, 'ground'); M.events.push({ type: 'rockLand', slot: P.owner, x: P.x, y: 0, big: true }); }
  },
};

AI_PLUS.monk = {
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], antiAir: ['HU', 'LU', 'KU', 'SU'], mid: ['SF', 'SD', 'SN', 'LB'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'L2', 'LC'], ['L1', 'L2', 'H'], ['K', 'KU'], ['LD', 'KB'], ['HB'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
};
