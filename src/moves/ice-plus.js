// Mestre do Gelo — golpes por direção, combo fluido e locomoção de kung fu: salto da garça com
// estilhaços no impulso, pulo duplo chutando um disco de gelo que nasce no ar, dash patinando,
// palma que congela na parede e pouso com a palma no chão.
'use strict';

Object.assign(CHAR_DEFS.ice.poses, {
  // locomoção
  icCraneLeap: { hip: [0, -90], ln: -6, hd: -6, hF: [42, -52], hB: [-52, -30], fF: [22, -50], fB: [-14, -8] },
  icGlide: { hip: [0, -90], ln: 4, hd: 4, hF: [52, -22], hB: [-58, -12], fF: [14, -22], fB: [-8, -8] },
  icPlatform: { hip: [0, -70], ln: 24, hd: 6, hF: [40, 16], hB: [-36, 10], fF: [16, -4], fB: [-14, -4] },
  icPush: { hip: [0, -96], ln: -4, hd: -10, hF: [30, -60], hB: [-40, -50], fF: [6, -6], fB: [-16, 0] },
  icLand: { hip: [0, -52], ln: 34, hd: 10, hF: [46, 40], hB: [-42, 0], fF: [30, 0], fB: [-36, 0] },
  icSkate: { hip: [12, -60], ln: 30, hd: -10, hF: [-40, 20], hB: [-58, 8], fF: [42, 0], fB: [-62, -4] },
  icAirDash: { hip: [0, -88], ln: 46, hd: -16, hF: [-30, 30], hB: [-52, 24], fF: [-10, -30], fB: [-42, -20], glow: 0.8 },
  icAirDashB: { hip: [0, -88], ln: -22, hd: 8, hF: [44, -10], hB: [30, 6], fF: [30, -20], fB: [-6, -38] },
  icWall: { hip: [-14, -80], ln: -10, hd: 8, hF: [32, 10], hB: [-42, -42], fF: [10, -32], fB: [-30, -8], glow: 0.6 },
  icWallPush: { hip: [8, -88], ln: 26, hd: -10, hF: [50, -30], hB: [-50, -10], fF: [16, -44], fB: [-44, -10] },
  // golpes
  icSnake: { hip: [-4, -44], ln: 40, hd: -10, hF: [66, 44], hB: [10, 40], fF: [46, 0], fB: [-50, 0] },
  icCraneSweep: { hip: [-10, -86], ln: -10, hd: -4, hF: [62, -20], hB: [-46, -24], fF: [16, -44], fB: [-8, 0] },
  icSpinWind: { hip: [-6, -80], ln: 4, hd: 0, hF: [20, -10], hB: [10, 0], fF: [30, 0], fB: [-30, 0] },
  icBackFist: { hip: [-4, -78], ln: -8, hd: -4, hF: [30, 10], hB: [-78, -16], fF: [24, 0], fB: [-42, 0] },
  icBackKick: { hip: [6, -88], ln: 24, hd: 8, hF: [14, 10], hB: [-16, 26], fF: [22, 0], fB: [-100, -72] },
  icFlyKick: { hip: [10, -104], ln: -20, hd: 4, hF: [16, 6], hB: [-40, -16], fF: [100, -70], fB: [-24, -40] },
  icKnee: { hip: [6, -90], ln: -10, hd: -6, hF: [36, -30], hB: [-30, 10], fF: [40, -46], fB: [-14, 0] },
  icAirPalmDown: { hip: [0, -88], ln: 30, hd: 14, hF: [52, 50], hB: [-30, 0], fF: [20, -40], fB: [-14, -20] },
  icMeteor: { hip: [0, -88], ln: 62, hd: 20, hF: [42, 60], hB: [32, 64], fF: [-30, -40], fB: [-50, -30] },
  icDiveKick: { hip: [0, -88], ln: -28, hd: 10, hF: [20, -30], hB: [-40, -20], fF: [66, 30], fB: [-20, -40] },
  icStake: { hip: [0, -96], ln: 6, hd: 10, hF: [40, -40], hB: [-40, -40], fF: [6, -2], fB: [-6, -2], glow: 1 },
});

Object.assign(CHAR_DEFS.ice.anims, {
  prejump: { k: [[0, 'ready'], [3, { p: 'squat', glow: 0.6 }, 'o']], blend: 2 },
  jump: { k: [[0, 'squat'], [4, 'icCraneLeap', 'o'], [16, { p: 'icCraneLeap', hF: [48, -40], hB: [-56, -20] }], [24, 'icGlide', 'sine']], blend: 1 },
  jumpB: { k: [[0, 'squat'], [4, { p: 'icCraneLeap', ln: -18 }, 'o'], [16, { p: 'icCraneLeap', ln: -10 }], [24, 'icGlide', 'sine']], blend: 1 },
  fall: { k: [[0, 'icCraneLeap'], [12, 'icGlide', 'sine']], blend: 5 },
  // pulo duplo: pisa num disco de gelo que nasce no ar e gira como a garça
  jump2: { k: [[0, { p: 'icPlatform', glow: 0.8 }], [3, { p: 'icPush', rot: 0 }, 'snap'], [8, { p: 'tuck', rot: 160 }, 'o'], [16, { p: 'tuck', rot: 330 }], [24, { p: 'icGlide', rot: 360 }, 'sine']], blend: 1 },
  jump2b: { k: [[0, { p: 'icPlatform', glow: 0.8 }], [3, { p: 'icPush', rot: 0 }, 'snap'], [8, { p: 'tuck', rot: -160 }, 'o'], [16, { p: 'tuck', rot: -330 }], [24, { p: 'icGlide', rot: -360 }, 'sine']], blend: 1 },
  land: { k: [[0, { p: 'icLand', sq: 0.86, glow: 0.8 }], [4, { p: 'icLand', sq: 0.98 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
  dash: { k: [[0, 'ready'], [3, { p: 'icSkate', gh: 1 }, 'o'], [11, { p: 'icSkate', gh: 0.8, hip: [16, -58] }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
  airdash: { k: [[0, { p: 'icAirDash', gh: 1 }], [3, { p: 'icAirDash', gh: 1, ln: 52 }, 'o'], [10, { gh: 0.6 }], [15, { p: 'icGlide', gh: 0, glow: 0.22 }, 'sine']], blend: 1 },
  airdashB: { k: [[0, { p: 'icAirDashB', gh: 0.9 }], [3, { p: 'icAirDashB', ln: -28 }, 'o'], [10, { gh: 0.5 }], [15, { p: 'icGlide', gh: 0 }, 'sine']], blend: 1 },
  wallSlide: { k: [[0, { p: 'icWall', sq: 0.94 }], [4, { p: 'icWall', sq: 1 }, 'o'], [30, { p: 'icWall', hd: 12, hip: [-14, -78] }, 'sine']], blend: 2 },
  wallJump: { k: [[0, 'icWall'], [3, { p: 'icWallPush', glow: 1 }, 'snap'], [8, { p: 'tuck', rot: 150 }, 'o'], [15, { p: 'tuck', rot: 310 }], [22, { p: 'icGlide', rot: 360, glow: 0.22 }, 'sine']], blend: 1 },
});

// tai chi: as palmas desenham círculos lentos e o gelo pulsa nas mãos
CHAR_DEFS.ice.look.idleFn = (out, t) => {
  out[PX['hF.0']] += Math.cos(t * 1.4) * 6;
  out[PX['hF.1']] += Math.sin(t * 1.4) * 5;
  out[PX['hB.0']] += Math.cos(t * 1.4 + Math.PI) * 4;
  out[PX['hB.1']] += Math.sin(t * 1.4 + Math.PI) * 4;
  out[PX.glow] = 0.22 + 0.16 * (0.5 + 0.5 * Math.sin(t * 2.8));
};
CHAR_DEFS.ice.look.gait = {
  walk: { D: 108, lift: 12, bob: 1.6 },
  run: { D: 250, lift: 36, bob: 5 },
};

const IC_ARM = ['eF', 'hF'], IC_ARMB = ['eB', 'hB'], IC_LEG = ['kF', 'fF'];

Object.assign(MOVES.ice, {
  LF: {
    name: 'Palma Deslizante', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [4, { p: 'kfLow', glow: 0.5 }, 'o'], [7, { p: 'palm', hip: [24, -66], ln: 18, glow: 0.7, gh: 0.5 }, 'snap'], [10, { gh: 0.2 }], [16, { p: 'palm', hip: [18, -70], gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [4, 580], [8, 200], [11, 0]],
    hits: [{ f: 7, n: 3, seg: IC_ARM, pad: 20, dmg: 42, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'ice', sfx: 'L' }],
    ev: [[3, 'iceSkate']],
  },
  LU: {
    name: 'Palma do Céu', s: 5, a: 4, r: 14,
    // a palma sobe rente ao corpo do oponente: pega quem está de pé e também quem pula
    anim: [[0, 'ready'], [3, { p: 'crouch', glow: 0.5 }, 'o'], [5, { p: 'palmRise', hF: [58, -26], glow: 0.9 }, 'snap'], [8, { p: 'palmUp', hF: [44, -66] }, 'o'], [10, 'palmUp'], [15, { p: 'palmUp', hip: [4, -80] }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: IC_ARM, pad: 22, dmg: 38, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'iceUp', sfx: 'L' }],
  },
  LD: {
    name: 'Toque da Serpente', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, { p: 'crouch', hF: [30, 30] }, 'o'], [6, { p: 'icSnake', glow: 0.6 }, 'snap'], [9, 'icSnake'], [15, 'crouch', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [7, 0]],
    hits: [{ f: 6, n: 3, seg: IC_ARM, pad: 16, dmg: 34, stun: 18, bstun: 11, kb: [160, 0], stop: 4, h: 'low', fx: 'ice', sfx: 'L' }],
  },
  LB: {
    name: 'Recuo da Garça', s: 5, a: 5, r: 14,
    // bica de garça na perna de apoio e só depois o recuo
    anim: [[0, 'ready'], [3, { p: 'kfCrane', hF: [30, -30] }, 'o'], [5, { p: 'icBeakStrike', glow: 0.6, gh: 0.5 }, 'snap'], [8, { p: 'icBeakStrike', hF: [64, -4], gh: 0.2 }], [14, { p: 'icCraneSweep', hip: [-10, -86], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 80], [5, 40], [7, -480], [12, -180], [15, 0]],
    hits: [{ f: 5, n: 4, seg: IC_ARM, pad: 24, dmg: 36, stun: 20, bstun: 12, kb: [260, 0], stop: 4, h: 'mid', fx: 'ice', sfx: 'L' }],
  },
  HD: {
    name: 'Palma da Avalanche', s: 15, a: 5, r: 22,
    anim: [[0, 'ready'], [8, { p: 'palmUp', hB: [20, -60], glow: 1 }, 'o'], [15, { p: 'slamGround', glow: 1 }, 'snap'], [20, 'slamGround'], [30, { p: 'slamGround', hip: [-10, -48] }], [42, 'ready', 'sine']],
    hits: [{ f: 15, n: 3, seg: [IC_ARM, IC_ARMB], pad: 24, dmg: 60, stun: 22, bstun: 14, kb: [200, -200], kd: true, stop: 7, h: 'low', fx: 'iceBig', sfx: 'H', big: 1 }],
    proj: [[15, 'iceBurst', { dx: 110, r: 80 }]],
    ev: [[15, 'groundSlamIce']],
  },
  HB: {
    name: 'Giro do Tigre', s: 14, a: 5, r: 20,
    anim: [[0, 'ready'], [6, { p: 'icSpinWind', turn: 0.2, glow: 0.8 }, 'o'], [11, { p: 'icSpinWind', turn: 0.7 }, 'i2'], [14, { p: 'icBackFist', turn: 1, glow: 1, gh: 0.7 }, 'snap'], [19, { p: 'icBackFist', turn: 1.15, gh: 0.3 }], [26, { p: 'kfReady', turn: 2, gh: 0 }, 'o'], [39, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [8, 160], [16, 60], [20, 0]],
    hits: [{ f: 14, n: 5, seg: IC_ARMB, pad: 24, dmg: 84, stun: 26, bstun: 16, kb: [720, -240], wb: true, stop: 8, h: 'high', fx: 'iceBig', sfx: 'H', big: 1 }],
  },
  KF: {
    name: 'Chute Voador', s: 9, a: 6, r: 19, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [5, { p: 'kickChamber', hip: [0, -80] }, 'o'], [9, { p: 'icFlyKick', gh: 0.6 }, 'snap'], [15, { p: 'icFlyKick', gh: 0.2 }], [24, { p: 'jumpFall', gh: 0 }, 'o'], [34, 'ready', 'sine']],
    impulse: [[8, -460, 640]],
    hits: [{ f: 9, n: 6, seg: IC_LEG, pad: 22, dmg: 66, stun: 22, bstun: 14, kb: [600, 0], stop: 6, h: 'mid', fx: 'ice', sfx: 'K', big: 1 }],
  },
  KU: {
    name: 'Chute da Garça', s: 8, a: 5, r: 22,
    anim: [[0, 'ready'], [4, { p: 'crouch', glow: 0.6 }, 'o'], [8, { p: 'craneKick', fF: [74, -128], glow: 1, rot: -12 }, 'snap'], [13, { p: 'craneKick', fF: [60, -150], rot: -22 }], [22, { p: 'kfCrane', rot: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [4, 260], [9, 60], [11, 0]],
    hits: [{ f: 8, n: 5, seg: IC_LEG, pad: 24, dmg: 58, stun: 30, bstun: 14, kb: [80, -1160], akb: [80, -1100], stop: 7, h: 'mid', fx: 'iceUp', sfx: 'K', big: 1 }],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Chute Giratório', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'kickChamber', turn: 0.5 }, 'i2'], [9, { p: 'icBackKick', turn: 1, gh: 0.6 }, 'snap'], [14, { p: 'icBackKick', turn: 1.15, gh: 0.2 }], [21, { p: 'kfReady', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: ['kB', 'fB'], pad: 22, dmg: 64, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'hit', sfx: 'K', big: 1 }],
  },
  JLD: {
    name: 'Palma Descendente', s: 5, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'icGlide'], [3, { p: 'airWind', glow: 0.6 }, 'o'], [5, { p: 'icAirPalmDown', glow: 0.8 }, 'snap'], [9, 'icAirPalmDown'], [21, 'icGlide', 'sine']],
    hits: [{ f: 5, n: 4, seg: IC_ARM, pad: 22, dmg: 40, stun: 18, kb: [150, -100], akb: [160, 300], stop: 4, h: 'high', fx: 'ice', sfx: 'L' }],
  },
  JHD: {
    name: 'Meteoro de Gelo', s: 10, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'icGlide'], [7, { p: 'icPush', glow: 1 }, 'o'], [10, { p: 'icMeteor', glow: 1, gh: 0.8 }, 'snap'], [24, { p: 'icMeteor', gh: 0.5 }], [36, 'icGlide', 'sine']],
    impulse: [[10, 1600, 160]],
    hits: [{ f: 10, n: 14, seg: [IC_ARM, IC_ARMB], pad: 24, dmg: 70, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 7, h: 'high', fx: 'iceBig', sfx: 'H', big: 1 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'iceBurst', { dx: 40, r: 110 }); },
  },
  JKD: {
    name: 'Chute Diagonal', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'icGlide'], [4, { p: 'tuck', glow: 0.5 }, 'o'], [6, { p: 'icDiveKick', gh: 0.7 }, 'snap'], [22, { p: 'icDiveKick', gh: 0.4 }], [32, 'icGlide', 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 760],
    hits: [{ f: 6, n: 16, seg: IC_LEG, pad: 22, dmg: 50, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'ice', sfx: 'K' }],
  },
  JSD: {
    name: 'Estaca de Gelo', s: 8, a: 12, r: 16, air: true, special: true, landEnds: true, landLag: 14,
    anim: [[0, 'icGlide'], [5, { p: 'icStake', glow: 1, hip: [0, -86] }, 'o'], [8, { p: 'icStake', gh: 0.6 }, 'snap'], [20, 'icStake'], [36, 'icGlide', 'sine']],
    impulse: [[8, 1500, 0]],
    hits: [{ f: 8, n: 12, seg: [IC_LEG, ['kB', 'fB']], pad: 30, dmg: 68, stun: 24, bstun: 16, kb: [100, -400], akb: [100, 1100], gb: true, stop: 7, h: 'high', fx: 'iceBig', sfx: 'H', big: 1 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'iceBurst', { dx: 0, r: 150 }); },
    ev: [[5, 'iceStake']],
  },
  // combo fluido: três palmas, soco giratório, joelhada e explosão de gelo com as duas palmas
  LC: {
    name: 'Dança da Garça', s: 3, a: 42, r: 19, multi: true,
    anim: [
      [0, 'ready'], [2, 'jabWind', 'o'], [4, { p: 'palm', glow: 0.6, gh: 0.5 }, 'snap'], [6, { p: 'kfWind', hB: [10, 10], hF: [40, -10], gh: 0.2 }, 'o'],
      [8, { p: 'palmB', gh: 0.5 }, 'snap'], [10, { p: 'jabWind', gh: 0.2 }, 'o'], [12, { p: 'palm', hF: [70, -20], gh: 0.5 }, 'snap'],
      [15, { p: 'icSpinWind', turn: 0.5, gh: 0.3 }, 'i2'], [20, { p: 'icBackFist', turn: 1, gh: 0.7 }, 'snap'], [24, { p: 'icBackFist', turn: 1.3 }], [27, { p: 'kfReady', turn: 2, gh: 0.2 }, 'o'],
      [30, { p: 'icKnee', turn: 2, gh: 0.5 }, 'snap'], [34, { p: 'icKnee', turn: 2 }], [38, { p: 'gather', turn: 2, glow: 1, gh: 0 }, 'o'],
      [42, { p: 'palm2', turn: 2, glow: 1, gh: 1 }, 'snap'], [48, { p: 'palm2', turn: 2, glow: 0.8, gh: 0.3 }], [64, { p: 'ready', turn: 2, gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [3, 150], [14, 100], [18, 60], [28, 130], [40, 150], [44, 0]],
    hits: [
      { f: 4, n: 2, seg: IC_ARM, pad: 20, dmg: 20, stun: 16, bstun: 10, kb: [60, 0], stop: 3, h: 'high', fx: 'ice', sfx: 'L' },
      { f: 8, n: 2, seg: IC_ARMB, pad: 20, dmg: 20, stun: 16, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'ice', sfx: 'L' },
      { f: 12, n: 2, seg: IC_ARM, pad: 20, dmg: 22, stun: 18, bstun: 10, kb: [70, 0], stop: 3, h: 'mid', fx: 'ice', sfx: 'L' },
      { f: 20, n: 4, seg: IC_ARMB, pad: 22, dmg: 30, stun: 22, bstun: 12, kb: [80, 0], stop: 4, h: 'high', fx: 'iceBig', sfx: 'H' },
      { f: 30, n: 4, seg: ['hip', 'kF'], pad: 26, dmg: 30, stun: 24, bstun: 12, kb: [70, 0], stop: 4, h: 'mid', fx: 'ice', sfx: 'K' },
      { f: 42, n: 4, seg: [IC_ARM, IC_ARMB], pad: 26, dmg: 50, stun: 34, bstun: 16, kb: [300, -1000], akb: [300, -1000], stop: 10, h: 'mid', fx: 'iceHuge', sfx: 'H', big: 2 },
    ],
    ev: [[38, 'iceGather'], [42, 'frostBurst']],
    cancel: ['X'], cw: [44, 54],
  },
});

// explosão de gelo no chão (palma da avalanche, meteoro, estaca)
PROJ.iceBurst = {
  life: 14, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 40, stun: 22, bstun: 12, kb: [220, -460], stop: 5, h: 'low', fx: 'iceBig', sfx: 'iceHit', chip: 5, g: 16 },
  init(M, P, F, O, o) {
    P.x = F.x + F.face * (o.dx || 100); P.y = 0; P.r = o.r || 90;
    if (o.dmg) P.hitOverride = Object.assign({}, projHit(P), { dmg: o.dmg }); // pouso dos combos aéreos: estouro mais fraco
  },
  box(P) { return [P.x - P.r, -90, P.r * 2, 90]; },
  active(P) { return P.t >= 1 && P.t < 6; },
};

AI_PLUS.ice = {
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], antiAir: ['HU', 'LU', 'KU', 'SU'], mid: ['SD', 'SF', 'KF', 'HD'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'L2', 'LC'], ['L1', 'L2', 'H'], ['K', 'KU'], ['LD', 'KB'], ['HB'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
};
