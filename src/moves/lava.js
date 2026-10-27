// Golpes dos Punhos de Lava (dados). Armadura de super nos golpes pesados (armor = quadros em que
// o golpe não é interrompido), agarrões que viram cinemáticas curtas e brasas que queimam o chão.
'use strict';

const ARM_F = ['eF', 'hF'], ARM_B = ['eB', 'hB'];

Object.assign(CHAR_DEFS.lava.anims, {
  'cine.grab': {
    k: [[0, 'grabReach'], [16, 'liftOver', 'o'], [30, 'liftOver'], [38, 'slamDown', 'snap'], [50, 'slamDown'], [56, 'upperWind', 'o'], [62, 'uppercut', 'snap'], [80, 'uppercut'], [92, 'ready', 'sine']],
    blend: 2,
  },
  'cine.throw': {
    k: [[0, 'grabReach'], [14, 'liftOver', 'o'], [24, { p: 'liftOver', ln: -26, hip: [-12, -86] }], [32, 'haymaker', 'snap'], [50, 'haymaker'], [80, 'ready', 'sine']],
    blend: 2,
  },
  'cine.eruption': {
    k: [
      [0, 'grabReach'], [6, 'jabWind', 'o'], [10, 'jab', 'snap'], [14, 'crossWind', 'o'], [18, 'cross', 'snap'], [22, 'jabWind', 'o'], [26, 'jab', 'snap'],
      [30, 'hayWind', 'o'], [34, 'haymaker', 'snap'], [44, 'liftOver', 'o'], [62, 'liftOver'], [70, 'slamDown', 'snap'], [84, 'slamDown'],
      [96, 'flex', 'o'], [126, 'flex'], [170, 'ready', 'sine'],
    ],
    blend: 2,
  },
});

MOVES.lava = {
  L1: {
    name: 'Jab de Ferro', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'jabWind', 'o'], [6, 'jab', 'snap'], [9, 'jab'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [7, 0]],
    hits: [{ f: 6, n: 3, seg: ARM_F, pad: 24, dmg: 46, stun: 18, bstun: 11, kb: [220, 0], stop: 5, h: 'high', fx: 'fire', sfx: 'L' }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [6, 17],
  },
  L2: {
    name: 'Direto Incandescente', s: 8, a: 3, r: 14,
    anim: [[0, 'jab'], [4, 'crossWind', 'o'], [8, 'cross', 'snap'], [11, 'cross'], [25, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [8, 0]],
    hits: [{ f: 8, n: 3, seg: ARM_B, pad: 24, dmg: 54, stun: 23, bstun: 13, kb: [280, 0], stop: 6, h: 'mid', fx: 'fire', sfx: 'K' }],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [8, 20],
  },
  H: {
    name: 'Soco Vulcânico', s: 16, a: 4, r: 22, armor: [2, 18],
    anim: [[0, 'ready'], [8, 'hayWind', 'o'], [12, { p: 'hayWind', hip: [-18, -74] }], [16, 'haymaker', 'snap'], [20, 'haymaker'], [30, { p: 'haymaker', hip: [16, -66] }], [42, 'ready', 'sine']],
    vel: [[0, 0], [14, 0], [16, 360], [20, 0]],
    charge: { at: 12, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 16, n: 4, seg: ARM_B, pad: 28, dmg: 108, stun: 26, bstun: 18, kb: [560, 0], stop: 9, h: 'mid', fx: 'fireBig', sfx: 'fireHit', g: 40, big: 1,
      ch: { dmg: 140, gbreak: true, kb: [780, -300], stop: 12, g: 100, big: 2, fx: 'fireHuge' },
    }],
    ev: [[16, 'fistBurst']],
    cancel: ['S', 'X'], cw: [16, 28],
  },
  HF: {
    name: 'Investida de Magma', s: 14, a: 6, r: 22, armor: [2, 20],
    anim: [[0, 'ready'], [8, { p: 'hayWind', ln: 10 }, 'o'], [14, 'shoulder', 'snap'], [20, 'shoulder'], [30, { p: 'shoulder', hip: [14, -66] }, 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 780], [19, 620], [22, 0]],
    hits: [{ f: 14, n: 6, seg: [['neck', 'sh', 'eF', 'hF']], pad: 28, dmg: 100, stun: 26, bstun: 16, kb: [920, -180], wb: true, stop: 9, h: 'mid', fx: 'fireBig', sfx: 'fireHit', big: 1 }],
    ev: [[12, 'magmaTrail']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  HU: {
    name: 'Uppercut Vulcânico', s: 11, a: 5, r: 24, armor: [2, 14],
    anim: [[0, 'ready'], [6, 'upperWind', 'o'], [11, 'upperMid', 'snap'], [14, 'uppercut', 'o'], [16, 'uppercut'], [40, 'ready', 'sine']],
    vel: [[0, 0], [6, 180], [11, 0]],
    hits: [{ f: 11, n: 5, seg: ARM_F, pad: 28, dmg: 80, stun: 30, bstun: 15, kb: [70, -1140], stop: 8, h: 'mid', fx: 'fireUp', sfx: 'fireHit', big: 1, jp: 0 }],
    jc: true, cancel: ['S', 'X'], cw: [11, 28],
  },
  K: {
    name: 'Joelhada', s: 7, a: 4, r: 15,
    anim: [[0, 'ready'], [4, { p: 'knee', fF: [30, -30] }, 'o'], [7, 'knee', 'snap'], [11, 'knee'], [26, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [8, 0]],
    hits: [{ f: 7, n: 4, seg: ['hip', 'kF'], pad: 24, dmg: 58, stun: 20, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'hit', sfx: 'K' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Pisão Sísmico', s: 14, a: 4, r: 20, armor: [2, 16],
    anim: [[0, 'ready'], [8, 'stompUp', 'o'], [14, 'stompDown', 'snap'], [18, 'stompDown'], [38, 'ready', 'sine']],
    hits: [{ f: 14, n: 4, box: [10, -70, 200, 70], dmg: 66, stun: 22, bstun: 14, kb: [200, 0], kd: true, stop: 8, h: 'low', fx: 'fireBig', sfx: 'stomp', big: 1 }],
    proj: [[14, 'emberPatch', { dx: 110, w: 150 }]],
    ev: [[14, 'stompQuake']],
    cancel: ['S', 'X'], cw: [14, 26],
  },
  JL: {
    name: 'Soco Aéreo', s: 6, a: 4, r: 12, air: true, landLag: 6,
    anim: [[0, 'jumpRise'], [3, { p: 'airJab', hF: [20, 0] }, 'o'], [6, 'airJab', 'snap'], [10, 'airJab'], [22, 'jumpFall', 'sine']],
    hits: [{ f: 6, n: 4, seg: ARM_F, pad: 24, dmg: 46, stun: 18, kb: [220, -180], akb: [200, -360], stop: 5, h: 'high', fx: 'fire', sfx: 'L' }],
    cancel: ['JK', 'JH'], cw: [6, 17],
  },
  JK: {
    name: 'Joelhada Aérea', s: 6, a: 6, r: 12, air: true, landLag: 7,
    anim: [[0, 'jumpRise'], [4, 'tuck', 'o'], [6, 'airKnee', 'snap'], [12, 'airKnee'], [24, 'jumpFall', 'sine']],
    hits: [{ f: 6, n: 6, seg: ['hip', 'kF', 'fF'], pad: 22, dmg: 54, stun: 20, kb: [320, -140], akb: [280, -360], stop: 6, h: 'high', fx: 'hit', sfx: 'K' }],
    cancel: ['JH'], cw: [6, 18],
  },
  JH: {
    name: 'Meteoro', s: 12, a: 12, r: 16, air: true, landLag: 14,
    anim: [[0, 'jumpRise'], [8, { p: 'liftOver', glow: 1 }, 'o'], [12, 'meteor', 'snap'], [24, 'meteor'], [40, 'jumpFall', 'sine']],
    impulse: [[12, 1450, 160]],
    hits: [{ f: 12, n: 12, seg: ARM_F, pad: 30, dmg: 84, stun: 24, kb: [240, -300], akb: [160, 1050], gb: true, stop: 9, h: 'high', fx: 'fireBig', sfx: 'fireHit', big: 1 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'lavaBurst', {}); spawnProjectile(M, F, O, 'emberPatch', { dx: 0, w: 170 }); },
  },
  SN: {
    name: 'Agarrão Vulcânico', s: 8, a: 3, r: 30, special: true,
    anim: [[0, 'ready'], [5, { p: 'jabWind', hF: [10, -10], hB: [6, 0] }, 'o'], [8, 'grabReach', 'snap'], [11, 'grabReach'], [24, { p: 'grabReach', hip: [6, -70] }], [41, 'ready', 'sine']],
    vel: [[0, 0], [5, 220], [9, 0]],
    hits: [{ f: 8, n: 3, seg: [ARM_F, ARM_B], pad: 26, grab: true, unblock: true, dmg: 20, stun: 40, kb: [0, 0], stop: 5, h: 'mid', fx: 'hit', sfx: 'grab', cine: 'lavaGrab' }],
  },
  SF: {
    name: 'Agarrão em Corrida', s: 12, a: 8, r: 24, special: true,
    anim: [[0, 'ready'], [8, { p: 'run', ln: 30 }, 'o'], [12, 'grabReach', 'snap'], [20, 'grabReach'], [44, 'ready', 'sine']],
    vel: [[0, 0], [6, 0], [8, 760], [18, 680], [22, 0]],
    hits: [{ f: 12, n: 8, seg: [ARM_F, ARM_B], pad: 26, grab: true, unblock: true, dmg: 20, stun: 40, kb: [0, 0], stop: 5, h: 'mid', fx: 'hit', sfx: 'grab', cine: 'lavaThrow' }],
  },
  SD: {
    name: 'Chão em Brasa', s: 16, a: 2, r: 24, special: true, armor: [2, 16],
    anim: [[0, 'ready'], [8, { p: 'liftOver', glow: 1 }, 'o'], [16, 'groundPunch', 'snap'], [24, 'groundPunch'], [42, 'ready', 'sine']],
    proj: [[16, 'eruptions']],
    ev: [[16, 'groundPunch']],
  },
  SU: {
    name: 'Coluna de Fogo', s: 6, a: 14, r: 20, special: true, multi: true, landEnds: true, landLag: 14, armor: [1, 10],
    anim: [[0, 'upperWind'], [6, 'upperMid', 'snap'], [10, 'uppercut', 'o'], [20, { p: 'uppercut', rot: -10 }], [40, 'jumpFall', 'sine']],
    impulse: [[6, -980, 60]],
    inv: [1, 5],
    hits: [
      { f: 6, n: 6, seg: ARM_F, pad: 28, dmg: 42, stun: 22, bstun: 12, kb: [80, -900], stop: 6, h: 'mid', fx: 'fireUp', sfx: 'fireHit' },
      { f: 13, n: 6, seg: ARM_F, pad: 30, dmg: 48, stun: 26, bstun: 14, kb: [260, -760], akb: [260, -760], stop: 8, h: 'high', fx: 'fireBig', sfx: 'fireHit', big: 1 },
    ],
    ev: [[6, 'fireColumn']],
  },
  X: {
    name: 'Erupção', super: true, special: true, freeze: 44,
    s: 50, a: 10, r: 30,
    anim: [[0, 'ready'], [10, 'flex', 'o'], [40, 'flex'], [46, 'grabReach', 'snap'], [60, 'grabReach'], [90, 'ready', 'sine']],
    vel: [[0, 0], [44, 0], [46, 940], [58, 820], [62, 0]],
    hits: [{ f: 50, n: 10, seg: [ARM_F, ARM_B], pad: 34, grab: true, unblock: true, dmg: 20, stun: 40, kb: [0, 0], stop: 6, h: 'mid', fx: 'fireBig', sfx: 'grab', cine: 'eruption' }],
  },
};

CINE.lavaGrab = {
  len: 92, aAnim: 'cine.grab',
  vAnim: [[0, 'cineHit'], [8, 'cineHeld'], [38, 'cineHit'], [44, 'airHit']],
  setup(M, A, D) {
    const f = A.face, x = A.x;
    return {
      a: [[0, x, 0], [92, x, 0]],
      v: [[0, x + f * 70, 0], [16, x + f * 12, -176, 'o'], [30, x + f * 12, -176], [38, x + f * 96, -10, 'i'], [40, x + f * 96, 0, 'l'], [56, x + f * 96, -60, 'o'], [62, x + f * 90, -50]],
    };
  },
  events: [[38, 'dmg', { dmg: 45, fx: 'fireBig', sfx: 'fireHit', big: 1 }], [38, 'slamFire']],
  final: { f: 62, hit: { dmg: 85, stun: 36, kb: [700, -650], stop: 12, h: 'mid', fx: 'fireHuge', sfx: 'fireHit', big: 2 } },
  cam: [[0, 'mid', 1.25], [30, 'mid', 1.15], [40, 'victim', 1.35], [62, 'victim', 1.2], [80, 'mid', 1.0]],
};

CINE.lavaThrow = {
  len: 80, aAnim: 'cine.throw',
  vAnim: [[0, 'cineHit'], [8, 'cineHeld']],
  setup(M, A, D) {
    const f = A.face, x = A.x;
    return { a: [[0, x, 0], [80, x, 0]], v: [[0, x + f * 70, 0], [14, x + f * 10, -182, 'o'], [24, x - f * 18, -190], [32, x + f * 130, -120, 'o']] };
  },
  events: [[32, 'throwFire']],
  final: { f: 32, hit: { dmg: 110, stun: 40, kb: [1120, -420], wb: true, stop: 10, h: 'mid', fx: 'fireBig', sfx: 'fireHit', big: 2 } },
  cam: [[0, 'mid', 1.2], [24, 'mid', 1.1], [34, 'victim', 1.0]],
};

CINE.eruption = {
  len: 170, aAnim: 'cine.eruption',
  vAnim: [[0, 'cineHit'], [8, 'cineHitLoop'], [44, 'cineHeld'], [70, 'cineFall'], [104, 'cineSpin']],
  setup(M, A, D) {
    const f = A.face, x = A.x, lim = ARENA.half - ARENA.wallPad - 100;
    const vx0 = clamp(x + f * 80, -lim, lim), vx1 = clamp(x + f * 92, -lim, lim);
    return {
      a: [[0, x, 0], [170, x, 0]],
      v: [[0, vx0, 0], [10, vx0 + f * 8, 0], [18, vx0 + f * 14, 0], [26, vx0 + f * 20, 0], [34, vx0 + f * 28, 0],
        [52, x + f * 12, -180, 'o'], [62, x + f * 12, -184], [70, vx1, 0, 'i'], [104, vx1, 0], [116, vx1, -560, 'o'], [126, vx1, -610]],
    };
  },
  events: [
    [10, 'dmg', { dmg: 22, fx: 'fire', sfx: 'fireHit' }], [18, 'dmg', { dmg: 22, fx: 'fire', sfx: 'fireHit' }],
    [26, 'dmg', { dmg: 22, fx: 'fire', sfx: 'fireHit' }], [34, 'dmg', { dmg: 26, fx: 'fireBig', sfx: 'fireHit', big: 1 }],
    [70, 'dmg', { dmg: 30, fx: 'fireHuge', sfx: 'stomp', big: 2 }], [70, 'slamFire'], [76, 'eruptionCharge'],
    [104, 'eruption'], [104, 'dmg', { dmg: 40, fx: 'fireHuge', sfx: 'eruption', big: 2 }],
  ],
  final: { f: 126, hit: { dmg: 110, stun: 44, kb: [260, -520], stop: 14, h: 'mid', fx: 'fireHuge', sfx: 'fireHit', big: 2 } },
  cam: [[0, 'mid', 1.3], [40, 'mid', 1.15], [70, 'victim', 1.3], [100, 'victim', 1.0], [116, 'victim', 0.75], [140, 'mid', 0.9]],
};

// brasas no chão: queimam quem pisa (não nocauteiam)
PROJ.emberPatch = {
  life: 210, hits: 0, noClash: true, noReflect: true, limit: 6,
  init(M, P, F, O, o) {
    const lim = ARENA.half - ARENA.wallPad;
    P.x = clamp(o.x !== undefined ? o.x : F.x + F.face * (o.dx || 90), -lim, lim);
    P.y = 0; P.w = o.w || 140;
  },
  step(M, P) {
    const D = M.fighters[1 - P.owner];
    if (P.t % 15 === 0 && D.y > -6 && Math.abs(D.x - P.x) < P.w / 2 && !isInvulnerable(D) && D.hp > 1) {
      D.hp = Math.max(1, D.hp - 6);
      M.fighters[P.owner].meter = Math.min(100, M.fighters[P.owner].meter + 0.6);
      M.events.push({ type: 'burn', slot: P.owner, target: D.slot, x: D.x, y: D.y });
    }
  },
  box(P) { return [P.x - P.w / 2, -20, P.w, 20]; },
  active() { return false; },
};

// fileira de erupções que corre pelo chão e deixa brasas
PROJ.eruptions = {
  life: 30, hits: 1, noReflect: true, noClash: true,
  hit: { dmg: 72, stun: 26, bstun: 14, kb: [120, -940], stop: 8, h: 'low', fx: 'fireUp', sfx: 'fireHit', g: 24, chip: 8, big: 1 },
  init(M, P, F) { P.x0 = F.x + F.face * 60; P.x = P.x0; P.y = 0; P.vx = F.face * 760; P.patches = 0; },
  step(M, P) {
    P.x += P.vx * DT;
    if (Math.abs(P.x - P.x0) > (P.patches + 1) * 150) {
      P.patches++;
      spawnProjectile(M, M.fighters[P.owner], M.fighters[1 - P.owner], 'emberPatch', { x: P.x, w: 110 });
    }
  },
  box(P) { return [P.x - 50, -150, 100, 150]; },
  active(P) { return P.t >= 2; },
};

PROJ.lavaBurst = {
  life: 10, hits: 1, noReflect: true, noClash: true,
  hit: { dmg: 30, stun: 20, bstun: 10, kb: [320, -520], stop: 5, h: 'low', fx: 'fireBig', sfx: 'fireHit', chip: 4 },
  init(M, P, F) { P.x = F.x; P.y = 0; },
  box(P) { const r = 70 + P.t * 9; return [P.x - r, -80, r * 2, 80]; },
};

AI_DATA.lava = {
  plan: 'grappler', grab: 'SN', armor: ['H', 'HF'], mid: ['SF', 'SD', 'HF'],
  range: 140, poke: ['L1', 'K', 'KD'], far: ['SD', 'SF'], approach: ['HF', 'SF'], antiAir: ['HU', 'SU'],
  combos: [['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['L1', 'SN'], ['L1', 'L2', 'SD']],
  punish: [['SN'], ['L1', 'L2', 'HU', 'J', 'JL', 'JH'], ['H']],
};
