// Golpes do Mestre do Gelo (dados). Quadros a 60 Hz: s = startup, a = ativo, r = recuperação.
'use strict';

Object.assign(CHAR_DEFS.ice.poses, {
  jabWind: { hip: [-8, -76], ln: 2, hd: 0, hF: [18, 8], hB: [34, -2], fF: [40, 0], fB: [-36, 0] },
  gather: { hip: [-12, -68], ln: -4, hd: 4, hF: [-4, 32], hB: [-12, 30], fF: [44, 0], fB: [-42, 0] },
  lunge: { hip: [26, -62], ln: 30, hd: -6, hF: [86, -2], hB: [-34, 30], fF: [80, 0], fB: [-50, 0] },
  sweepLow: { hip: [-8, -36], ln: 44, hd: -14, hF: [22, 56], hB: [-22, 58], fF: [106, -4], fB: [-20, 0] },
  airWind: { hip: [0, -88], ln: -6, hd: 0, hF: [10, 6], hB: [36, -6], fF: [22, -40], fB: [-10, -20] },
  airPalm: { hip: [0, -88], ln: 12, hd: 2, hF: [72, 8], hB: [-32, 12], fF: [26, -38], fB: [-14, -14] },
  axeHigh: { hip: [0, -88], ln: -24, hd: -8, hF: [24, -30], hB: [-40, 4], fF: [44, -170], fB: [-10, -26] },
  axeDown: { hip: [0, -88], ln: 22, hd: 10, hF: [34, 14], hB: [-34, 6], fF: [74, -4], fB: [-14, -34] },
  shardThrow: { hip: [0, -88], ln: 26, hd: 14, hF: [56, 40], hB: [-30, -10], fF: [24, -36], fB: [-12, -16] },
  palmRise: { hip: [12, -74], ln: 4, hd: -8, hF: [60, -44], hB: [-30, 26], fF: [52, 0], fB: [-36, 0] },
  craneKick: { hip: [0, -88], ln: -30, hd: -12, hF: [30, -50], hB: [-44, -10], fF: [50, -150], fB: [-6, -20] },
  victoryIce: { hip: [0, -88], ln: -2, hd: -6, hF: [30, -66], hB: [-6, 24], fF: [10, 0], fB: [-10, 0], glow: 1 },
});

CHAR_DEFS.ice.anims.intro = {
  k: [[0, { p: 'kfCrane', glow: 0.3 }], [40, { p: 'kfCrane', glow: 0.6 }], [56, { p: 'palmUp', glow: 0.8 }, 'o'], [78, { p: 'kfHorse', glow: 1 }, 'snap'], [104, { p: 'kfLow', glow: 0.6 }], [140, { p: 'ready' }, 'sine']],
  blend: 1,
};
CHAR_DEFS.ice.anims.victory = {
  k: [[0, 'ready'], [12, { p: 'kfWind', glow: 0.8 }, 'o'], [26, { p: 'victoryIce' }, 'back'], [80, { p: 'victoryIce', hd: -10 }]],
  blend: 3,
};

const ICE_FX = 'ice';

MOVES.ice = {
  L1: {
    name: 'Palma Rápida', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'jabWind', 'o'], [5, { p: 'palm', glow: 0.5 }, 'snap'], [8, 'palm'], [12, { p: 'palm', hF: [58, -2], hip: [6, -72], ln: 12 }, 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [6, 60], [9, 0]],
    hits: [{ f: 5, n: 3, seg: ['eF', 'hF'], pad: 20, dmg: 40, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'high', fx: ICE_FX, sfx: 'L' }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 16],
  },
  L2: {
    name: 'Palma Reversa', s: 6, a: 3, r: 13,
    anim: [[0, 'palm'], [3, { p: 'kfWind', hB: [10, 10], hF: [40, -10] }, 'o'], [6, { p: 'palmB', glow: 0.6 }, 'snap'], [9, 'palmB'], [14, { p: 'palmB', hB: [60, -4], hip: [8, -72] }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 40], [10, 0]],
    hits: [{ f: 6, n: 3, seg: ['eB', 'hB'], pad: 20, dmg: 46, stun: 22, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: ICE_FX, sfx: 'L' }],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 18],
  },
  H: {
    name: 'Palma Congelante', s: 13, a: 4, r: 19,
    anim: [[0, 'ready'], [6, { p: 'kfWind', glow: 0.7, hip: [-14, -74] }, 'o'], [9, { p: 'gather', glow: 1 }, 'sine'], [13, { p: 'palm2', glow: 1 }, 'snap'], [17, { p: 'palm2', glow: 0.9 }], [24, { p: 'palm2', glow: 0.5, hip: [6, -70] }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [13, 320], [17, 40], [20, 0]],
    charge: { at: 9, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 13, n: 4, seg: [['eF', 'hF'], ['eB', 'hB']], pad: 24, dmg: 85, stun: 24, bstun: 17, kb: [420, 0], stop: 7, h: 'mid',
      freeze: 28, fx: 'iceBig', sfx: 'H', g: 34, big: 1,
      ch: { dmg: 125, freeze: 46, gbreak: true, kb: [700, -240], stop: 11, g: 100, big: 2, fx: 'iceHuge' },
    }],
    ev: [[13, 'frostBurst']],
    cancel: ['S', 'X'], cw: [13, 26],
  },
  HF: {
    name: 'Passo do Dragão', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [8, { p: 'kfLow', glow: 0.8 }, 'o'], [14, { p: 'lunge', glow: 1 }, 'snap'], [18, 'lunge'], [28, { p: 'lunge', hip: [16, -66], glow: 0.4 }, 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [8, 0], [10, 720], [16, 480], [20, 0]],
    hits: [{ f: 14, n: 4, seg: ['eF', 'hF'], pad: 24, dmg: 90, stun: 26, bstun: 16, kb: [950, -160], stop: 8, wb: true, h: 'mid', fx: 'iceBig', sfx: 'H', big: 1 }],
    ev: [[14, 'frostBurst']],
    cancel: ['S', 'X'], cw: [14, 28],
  },
  HU: {
    name: 'Palma Ascendente', s: 9, a: 4, r: 22,
    anim: [[0, 'ready'], [5, { p: 'kfLow', hF: [30, 26], glow: 0.7 }, 'o'], [9, { p: 'palmRise', glow: 1 }, 'snap'], [13, { p: 'palmUp', glow: 1 }, 'o'], [22, { p: 'palmUp', hF: [36, -60], hip: [4, -82] }], [35, 'ready', 'sine']],
    vel: [[0, 0], [4, 220], [9, 60], [11, 0]],
    hits: [{ f: 9, n: 4, seg: ['eF', 'hF'], pad: 28, dmg: 70, stun: 30, bstun: 14, kb: [90, -1180], stop: 7, h: 'mid', fx: 'iceUp', sfx: 'H', big: 1, jp: 0 }],
    jc: true, cancel: ['S', 'X'], cw: [9, 24],
  },
  K: {
    name: 'Chute Lateral', s: 8, a: 4, r: 15,
    anim: [[0, 'ready'], [5, 'kickChamber', 'o'], [8, 'sideKick', 'snap'], [12, 'sideKick'], [18, { p: 'kickChamber', fF: [40, -30] }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [6, 120], [9, 0]],
    hits: [{ f: 8, n: 4, seg: ['kF', 'fF'], pad: 20, dmg: 58, stun: 18, bstun: 13, kb: [430, 0], stop: 6, h: 'mid', fx: 'hit', sfx: 'K' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 20],
  },
  KD: {
    name: 'Rasteira', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, 'crouch', 'o'], [9, 'sweepLow', 'snap'], [14, 'sweepLow'], [24, 'kfLow', 'o'], [33, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: ['kF', 'fF'], pad: 18, dmg: 55, stun: 20, bstun: 12, kb: [180, 0], kd: true, stop: 6, h: 'low', fx: 'hit', sfx: 'K' }],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Palma Aérea', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'jumpRise'], [3, 'airWind', 'o'], [5, { p: 'airPalm', glow: 0.5 }, 'snap'], [9, 'airPalm'], [20, 'jumpFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: ['eF', 'hF'], pad: 22, dmg: 40, stun: 18, kb: [200, -200], akb: [170, -380], stop: 4, h: 'high', fx: ICE_FX, sfx: 'L' }],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Chute Voador', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, 'jumpRise'], [4, 'tuck', 'o'], [6, 'airKick', 'snap'], [12, 'airKick'], [24, 'jumpFall', 'sine']],
    hits: [{ f: 6, n: 6, seg: ['kF', 'fF'], pad: 20, dmg: 52, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'hit', sfx: 'K' }],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  JH: {
    name: 'Chute Machado', s: 10, a: 5, r: 16, air: true, landLag: 9,
    anim: [[0, 'jumpRise'], [7, 'axeHigh', 'o'], [10, 'axeDown', 'snap'], [15, 'axeDown'], [31, 'jumpFall', 'sine']],
    hits: [{ f: 10, n: 5, seg: ['kF', 'fF'], pad: 22, dmg: 75, stun: 22, kb: [220, -200], akb: [160, 1000], gb: true, stop: 8, h: 'high', fx: 'iceBig', sfx: 'H', big: 1 }],
    cancel: ['JS'], cw: [10, 20],
  },
  JS: {
    name: 'Chuva de Gelo', s: 8, a: 2, r: 18, air: true, special: true, landLag: 8,
    anim: [[0, 'jumpRise'], [5, { p: 'airWind', glow: 1 }, 'o'], [8, { p: 'shardThrow', glow: 1 }, 'snap'], [12, 'shardThrow'], [28, 'jumpFall', 'sine']],
    proj: [[8, 'iceShards']],
    ev: [[8, 'iceShot']],
  },
  SN: {
    name: 'Lança de Gelo', s: 14, a: 2, r: 22, special: true,
    anim: [[0, 'ready'], [8, { p: 'kfWind', glow: 1, hF: [-10, 20] }, 'o'], [14, { p: 'palm', glow: 1 }, 'snap'], [18, 'palm'], [38, 'ready', 'sine']],
    proj: [[14, 'iceLance']],
    ev: [[6, 'iceGather'], [14, 'iceShot']],
  },
  SF: {
    name: 'Espada de Gelo', s: 12, a: 13, r: 22, special: true, multi: true,
    anim: [
      [0, { p: 'ready', sw: 0 }], [6, { p: 'swordReady', sw: 0.6, glow: 1 }, 'o'], [11, { p: 'swHigh', sw: 1 }, 'o'],
      [14, { p: 'swChop', sw: 1 }, 'snap'], [17, 'swChop'], [20, { p: 'swLean', sw: 1 }, 'o'],
      [22, { p: 'swSlash', sw: 1, swa: -40 }, 'snap'], [25, { p: 'swSlash', sw: 1 }], [36, { p: 'swordReady', sw: 1 }, 'o'],
      [41, { p: 'swordReady', sw: 0.2 }], [47, { p: 'ready', sw: 0, glow: 0.22 }, 'sine'],
    ],
    vel: [[0, 0], [8, 0], [10, 900], [16, 400], [20, 300], [23, 100], [26, 0]],
    hits: [
      { f: 13, n: 4, seg: ['eF', 'swBase', 'swTip'], pad: 16, dmg: 45, stun: 20, bstun: 12, kb: [260, 0], stop: 5, h: 'high', fx: 'iceSlash', sfx: 'slash', chip: 5 },
      { f: 21, n: 4, seg: ['eF', 'swBase', 'swTip'], pad: 18, dmg: 60, stun: 26, bstun: 14, kb: [520, -560], stop: 7, h: 'mid', fx: 'iceBig', sfx: 'slash', big: 1, chip: 7 },
    ],
    ev: [[2, 'swordForm'], [40, 'swordBreak']],
    cancel: ['X'], cw: [21, 34],
  },
  SB: {
    name: 'Parede de Gelo', s: 16, a: 2, r: 20, special: true,
    anim: [[0, 'ready'], [8, { p: 'kfCrane', glow: 1 }, 'o'], [16, { p: 'kfHorse', glow: 1 }, 'snap'], [22, 'kfHorse'], [38, 'ready', 'sine']],
    proj: [[16, 'iceWall']],
    ev: [[16, 'stompFrost']],
  },
  SD: {
    name: 'Espinhos do Chão', s: 15, a: 2, r: 22, special: true,
    anim: [[0, 'ready'], [8, { p: 'palmUp', glow: 1 }, 'o'], [15, { p: 'slamGround', glow: 1 }, 'snap'], [22, 'slamGround'], [39, 'ready', 'sine']],
    proj: [[15, 'iceSpikes']],
    ev: [[15, 'groundSlamIce']],
  },
  SU: {
    name: 'Garça Ascendente', s: 5, a: 15, r: 20, special: true, multi: true, landEnds: true, landLag: 12,
    anim: [[0, 'crouch'], [5, { p: 'kfCrane', glow: 1 }, 'snap'], [10, { p: 'craneKick', glow: 1 }, 'o'], [16, { p: 'craneKick', rot: -20 }], [22, 'tuck'], [40, 'jumpFall', 'sine']],
    impulse: [[5, -1080, 140]],
    inv: [1, 10],
    hits: [
      { f: 5, n: 5, seg: [['kF', 'fF'], ['eF', 'hF']], pad: 24, dmg: 40, stun: 22, bstun: 12, kb: [120, -900], stop: 5, h: 'mid', fx: ICE_FX, sfx: 'K' },
      { f: 11, n: 6, seg: ['kF', 'fF'], pad: 26, dmg: 52, stun: 26, bstun: 14, kb: [260, -820], akb: [260, -820], stop: 7, h: 'high', fx: 'iceBig', sfx: 'H', big: 1 },
    ],
    ev: [[5, 'iceRise']],
  },
};

PROJ.iceLance = {
  life: 52, hits: 1, w: 84, h: 26, limit: 1,
  hit: { dmg: 60, stun: 18, bstun: 12, kb: [300, 0], stop: 5, h: 'mid', fx: 'ice', sfx: 'iceHit', chip: 6, g: 18 },
  init(M, P, F) { P.x = F.x + F.face * 74; P.y = F.y - 120; P.vx = F.face * 1350; },
};
PROJ.iceShards = {
  life: 40, hits: 1, w: 50, h: 50,
  hit: { dmg: 46, stun: 18, bstun: 11, kb: [220, -200], akb: [200, 600], stop: 5, h: 'high', fx: 'ice', sfx: 'iceHit', chip: 5 },
  init(M, P, F) { P.x = F.x + F.face * 50; P.y = F.y - 70; P.vx = F.face * 760; P.vy = 760; },
  step(M, P) { P.x += P.vx * DT; P.y += P.vy * DT; if (P.y >= -6) killProj(M, P, 'ground'); },
};
PROJ.iceWall = {
  life: 270, hits: 1, solid: true, wallHp: 3, noReflect: true, limit: 1,
  hit: { dmg: 45, stun: 22, bstun: 14, kb: [520, -560], stop: 6, h: 'low', fx: 'iceBig', sfx: 'iceHit', g: 30 },
  init(M, P, F) { P.x = clamp(F.x + F.face * 120, -ARENA.half + 60, ARENA.half - 60); P.y = 0; },
  box(P) { const g = Math.min(1, P.t / 6); return [P.x - 34, -186 * g, 68, 186 * g]; },
  active(P) { return P.t <= 8; },
};
// a parede só machuca enquanto nasce; depois vira obstáculo
PROJ.iceWall.step = (M, P) => {
  if (P.t > 8 || P.hitDone) return;
  const D = M.fighters[1 - P.owner], A = M.fighters[P.owner];
  for (const hu of hurtboxes(D)) {
    const p = overlapBox(projBox(P), hu);
    if (p) { applyContact(M, A, D, projHit(P), p, P); P.hitDone = true; break; }
  }
};
PROJ.iceSpikes = {
  life: 34, hits: 1, noReflect: true,
  hit: { dmg: 70, stun: 24, bstun: 14, kb: [140, -980], stop: 7, h: 'low', fx: 'iceBig', sfx: 'iceHit', g: 24, chip: 8, big: 1 },
  init(M, P, F) { P.x0 = F.x + F.face * 60; P.x = P.x0; P.y = 0; P.vx = F.face * 820; },
  box(P) { return [P.x - 46, -112, 92, 112]; },
  active(P) { return P.t >= 2; },
};

// ---------- supremo: Dragão de Gelo ----------
CHAR_DEFS.ice.anims['cine.dragon'] = {
  k: [
    [0, { p: 'palm2', glow: 1 }], [16, { p: 'kfHorse', glow: 1, hF: [50, -30], hB: [40, -10] }, 'o'],
    [40, { p: 'palmUp', glow: 1 }], [64, { p: 'kfCrane', glow: 1, hF: [44, -64] }], [88, { p: 'palmUp', glow: 1, hF: [52, -50] }],
    [108, { p: 'slamGround', glow: 1 }, 'snap'], [124, { p: 'crouch', glow: 1 }, 'o'], [136, { p: 'tuck', glow: 1 }, 'o'],
    [146, { p: 'gather', glow: 1 }, 'i2'], [150, { p: 'palm2', glow: 1 }, 'snap'], [166, { p: 'palm2', glow: 0.8 }], [190, 'ready', 'sine'],
  ],
  blend: 2,
};

MOVES.ice.X = {
  name: 'Dragão de Gelo', super: true, special: true, freeze: 44,
  s: 54, a: 4, r: 40,
  anim: [
    [0, 'ready'], [10, { p: 'kfCrane', glow: 1 }, 'o'], [28, { p: 'palmUp', glow: 1 }, 'sine'], [44, { p: 'gather', glow: 1 }, 'o'],
    [52, { p: 'palm2', glow: 1 }, 'snap'], [70, { p: 'palm2', glow: 0.7 }], [98, 'ready', 'sine'],
  ],
  proj: [[52, 'iceDragonHead']],
  ev: [[44, 'dragonCall']],
};

PROJ.iceDragonHead = {
  life: 44, hits: 1, w: 190, h: 190, noReflect: true, noClash: true,
  hit: { dmg: 60, stun: 40, bstun: 26, kb: [260, -300], stop: 10, h: 'mid', fx: 'iceHuge', sfx: 'H', chip: 40, g: 70, big: 2, cine: 'iceDragon' },
  init(M, P, F) { P.x = F.x + F.face * 90; P.y = F.y - 120; P.vx = F.face * 1250; },
  step(M, P) { P.x += P.vx * DT; P.y = -120 - Math.sin(P.t * 0.18) * 26; },
};

CINE.iceDragon = {
  len: 190, aAnim: 'cine.dragon',
  vAnim: [[0, 'cineHit'], [18, 'cineSpin'], [106, 'cineFall'], [118, 'cineEncased']],
  setup(M, A, D) {
    const f = A.face, x0 = D.x;
    const v = [[0, x0, D.y], [18, x0 + f * 110, -250, 'o'], [44, x0 + f * 170, -430], [72, x0 + f * 70, -540], [98, x0 + f * 30, -470], [112, x0 + f * 70, -40, 'i'], [116, x0 + f * 70, 0, 'l'], [190, x0 + f * 70, 0]];
    const tx = x0 + f * 70 - f * 96;
    const a = [[0, A.x, 0], [124, A.x, 0], [136, (A.x + tx) / 2, -190, 'o'], [146, tx, 0, 'i'], [190, tx, 0]];
    return { a, v };
  },
  events: [
    [18, 'dmg', { dmg: 22, fx: 'ice', sfx: 'iceHit' }], [32, 'dmg', { dmg: 22, fx: 'ice', sfx: 'iceHit' }],
    [46, 'dmg', { dmg: 22, fx: 'ice', sfx: 'iceHit' }], [60, 'dmg', { dmg: 22, fx: 'ice', sfx: 'iceHit' }],
    [74, 'dmg', { dmg: 22, fx: 'ice', sfx: 'iceHit' }], [88, 'dmg', { dmg: 22, fx: 'iceBig', sfx: 'iceHit', big: 1 }],
    [114, 'dmg', { dmg: 30, fx: 'iceHuge', sfx: 'H', big: 2 }],
    [20, 'roar'], [114, 'slam'], [118, 'encase'], [144, 'focus'],
  ],
  final: { f: 150, hit: { dmg: 150, stun: 44, kb: [760, -940], stop: 16, h: 'mid', fx: 'iceHuge', sfx: 'H', big: 2 } },
  cam: [[0, 'victim', 1.15], [30, 'victim', 0.74], [100, 'victim', 0.8], [116, 'victim', 1.1], [128, 'mid', 1.2], [148, 'victim', 1.55], [170, 'victim', 1.1]],
};
