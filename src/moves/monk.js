// Golpes do Monge da Gravidade (dados). Poços que puxam, ondas que empurram, pedras que flutuam e caem,
// e um campo que desacelera o pulo do inimigo.
'use strict';

const MK_F = ['eF', 'hF'], MK_B = ['eB', 'hB'];

CHAR_DEFS.monk.anims['cine.collapse'] = {
  k: [
    [0, 'mReach'], [20, 'mRaise', 'o'], [52, 'mRaise'], [56, 'mClench', 'snap'], [60, 'mReach', 'o'], [64, 'mClench', 'snap'],
    [68, 'mReach', 'o'], [72, 'mClench', 'snap'], [76, 'mReach', 'o'], [80, 'mClench', 'snap'], [84, 'mReach', 'o'], [88, 'mClench', 'snap'],
    [96, 'mRaise', 'o'], [104, 'mSlamHands', 'snap'], [130, 'mSlamHands'], [170, 'ready', 'sine'],
  ],
  blend: 2,
};

MOVES.monk = {
  L1: {
    name: 'Palma Pesada', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'mPalmW', 'o'], [6, 'mPalm', 'snap'], [9, 'mPalm'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: MK_F, pad: 22, dmg: 42, stun: 18, bstun: 11, kb: [230, 0], stop: 4, h: 'high', fx: 'gravity', sfx: 'L' }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [6, 17],
  },
  L2: {
    name: 'Cotovelo Gravitacional', s: 7, a: 3, r: 14,
    anim: [[0, 'mPalm'], [4, 'mElbowW', 'o'], [7, 'mElbow', 'snap'], [10, 'mElbow'], [24, 'ready', 'sine']],
    vel: [[0, 0], [4, 220], [8, 0]],
    hits: [{ f: 7, n: 3, seg: ['sh', 'eF', 'hF'], pad: 24, dmg: 44, stun: 22, bstun: 12, kb: [260, 0], stop: 5, h: 'mid', fx: 'gravity', sfx: 'K' }],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [7, 19],
  },
  H: {
    name: 'Onda de Gravidade', s: 14, a: 4, r: 20,
    anim: [[0, 'ready'], [8, 'mPushW', 'o'], [11, { p: 'mPushW', hip: [-14, -70] }], [14, 'mPush', 'snap'], [18, 'mPush'], [26, { p: 'mPush', hip: [10, -70] }], [38, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [14, 260], [17, 0]],
    charge: { at: 11, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 14, n: 4, seg: [MK_F, MK_B], pad: 26, dmg: 84, stun: 24, bstun: 17, kb: [720, 0], stop: 7, h: 'mid', fx: 'gravityBig', sfx: 'gravHit', g: 34, big: 1,
      ch: { dmg: 118, gbreak: true, kb: [900, -260], stop: 11, g: 100, big: 2, fx: 'gravityHuge' },
    }],
    ev: [[14, 'gravPulse']],
    cancel: ['S', 'X'], cw: [14, 26],
  },
  HF: {
    name: 'Empurrão Gravitacional', s: 15, a: 5, r: 22,
    anim: [[0, 'ready'], [9, { p: 'mPushW', ln: -10 }, 'o'], [15, { p: 'mPush', hip: [24, -64], ln: 26 }, 'snap'], [20, { p: 'mPush', hip: [24, -64], ln: 26 }], [30, { p: 'mPush', hip: [14, -68] }, 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [13, 520], [18, 300], [21, 0]],
    hits: [{ f: 15, n: 5, seg: [MK_F, MK_B], pad: 28, dmg: 90, stun: 26, bstun: 16, kb: [960, -150], wb: true, stop: 8, h: 'mid', fx: 'gravityBig', sfx: 'gravHit', big: 1 }],
    ev: [[15, 'gravPulse']],
    cancel: ['S', 'X'], cw: [15, 30],
  },
  HU: {
    name: 'Elevação', s: 10, a: 4, r: 22,
    anim: [[0, 'ready'], [5, 'mLiftW', 'o'], [10, 'mLiftMid', 'snap'], [13, 'mLift', 'o'], [15, 'mLift'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 160], [10, 0]],
    hits: [{ f: 10, n: 4, seg: [MK_F, MK_B], pad: 26, dmg: 62, stun: 34, bstun: 14, kb: [60, -1040], floaty: 0.55, stop: 7, h: 'mid', fx: 'gravityUp', sfx: 'gravHit', big: 1, jp: 0 }],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Chute Circular', s: 8, a: 4, r: 15,
    anim: [[0, 'ready'], [5, 'kickChamber', 'o'], [8, 'mKick', 'snap'], [12, 'mKick'], [27, 'ready', 'sine']],
    vel: [[0, 0], [6, 110], [9, 0]],
    hits: [{ f: 8, n: 4, seg: ['kF', 'fF'], pad: 20, dmg: 55, stun: 18, bstun: 13, kb: [410, 0], stop: 6, h: 'mid', fx: 'hit', sfx: 'K' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 20],
  },
  KD: {
    name: 'Rasteira Pesada', s: 10, a: 5, r: 18,
    anim: [[0, 'ready'], [6, 'crouch', 'o'], [10, 'mSweep', 'snap'], [15, 'mSweep'], [33, 'ready', 'sine']],
    hits: [{ f: 10, n: 5, seg: ['kF', 'fF'], pad: 18, dmg: 52, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'hit', sfx: 'K' }],
    cancel: ['S', 'X'], cw: [10, 22],
  },
  JL: {
    name: 'Palma Aérea', s: 6, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'jumpRise'], [3, { p: 'mPalmW', hip: [0, -88], fF: [22, -40], fB: [-10, -20] }, 'o'], [6, 'mAirPalm', 'snap'], [10, 'mAirPalm'], [22, 'jumpFall', 'sine']],
    hits: [{ f: 6, n: 4, seg: MK_F, pad: 22, dmg: 40, stun: 18, kb: [220, -180], akb: [190, -360], stop: 4, h: 'high', fx: 'gravity', sfx: 'L' }],
    cancel: ['JK', 'JH', 'JS'], cw: [6, 17],
  },
  JK: {
    name: 'Chute Aéreo', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, 'jumpRise'], [4, 'tuck', 'o'], [6, 'airKick', 'snap'], [12, 'airKick'], [24, 'jumpFall', 'sine']],
    hits: [{ f: 6, n: 6, seg: ['kF', 'fF'], pad: 20, dmg: 50, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'hit', sfx: 'K' }],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  JH: {
    name: 'Queda Gravitacional', s: 9, a: 14, r: 14, air: true, landLag: 12,
    anim: [[0, 'jumpRise'], [6, 'mRaise', 'o'], [9, 'mAirSlam', 'snap'], [23, 'mAirSlam'], [37, 'jumpFall', 'sine']],
    impulse: [[9, 1600, 60]],
    hits: [{ f: 9, n: 14, seg: [MK_F, MK_B], pad: 26, dmg: 76, stun: 22, kb: [240, -240], akb: [150, 1050], gb: true, stop: 8, h: 'high', fx: 'gravityBig', sfx: 'gravHit', big: 1 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'gravShock', {}); },
  },
  JS: {
    name: 'Pedra Aérea', s: 10, a: 2, r: 18, air: true, special: true, landLag: 8,
    anim: [[0, 'jumpRise'], [5, { p: 'mRaise', hip: [0, -88], fF: [22, -40], fB: [-10, -20] }, 'o'], [10, { p: 'mAirSlam' }, 'snap'], [30, 'jumpFall', 'sine']],
    proj: [[10, 'rockShot']],
  },
  SN: {
    name: 'Puxão Gravitacional', s: 12, a: 2, r: 22, special: true,
    anim: [[0, 'ready'], [7, 'mReach', 'o'], [12, { p: 'mReach', glow: 1 }], [20, 'mClench', 'o'], [36, 'ready', 'sine']],
    proj: [[12, 'gravWell']],
  },
  SF: {
    name: 'Onda de Choque', s: 14, a: 2, r: 20, special: true,
    anim: [[0, 'ready'], [8, 'mPushW', 'o'], [14, 'mPush', 'snap'], [18, 'mPush'], [36, 'ready', 'sine']],
    proj: [[14, 'gravWave']],
  },
  SD: {
    name: 'Chuva de Pedras', s: 18, a: 2, r: 22, special: true,
    anim: [[0, 'ready'], [8, 'mRaise', 'o'], [18, { p: 'mRaise', hd: -20 }], [24, 'mSlamHands', 'o'], [42, 'ready', 'sine']],
    proj: [[18, 'rockFall', { dx: -80, i: 0 }], [20, 'rockFall', { dx: 0, i: 1 }], [22, 'rockFall', { dx: 80, i: 2 }]],
    ev: [[10, 'rocksUp']],
  },
  SU: {
    name: 'Campo de Gravidade', s: 12, a: 2, r: 18, special: true,
    anim: [[0, 'ready'], [6, 'mPushW', 'o'], [12, 'mSpread', 'snap'], [20, 'mSpread'], [32, 'ready', 'sine']],
    proj: [[12, 'gravField']],
  },
  X: {
    name: 'Colapso Gravitacional', super: true, special: true, freeze: 44,
    s: 50, a: 2, r: 34,
    anim: [[0, 'ready'], [10, 'mMeditate', 'sine'], [40, { p: 'mMeditate', hip: [0, -122] }], [46, 'mReach', 'o'], [50, { p: 'mReach', glow: 1 }, 'snap'], [70, 'mReach'], [86, 'ready', 'sine']],
    proj: [[50, 'gravSuper']],
  },
};

// poço gravitacional: arrasta o oponente e implode puxando-o para o monge
PROJ.gravWell = {
  life: 48, hits: 1, noClash: true, noReflect: true, limit: 1,
  hit: { dmg: 30, stun: 26, bstun: 12, kb: [-260, -320], akb: [-260, -320], stop: 6, h: 'mid', fx: 'gravityBig', sfx: 'gravHit', chip: 4, g: 14 },
  init(M, P, F) {
    const lim = ARENA.half - ARENA.wallPad;
    P.x = clamp(F.x + F.face * 300, -lim, lim); P.y = -100;
  },
  step(M, P) {
    const D = M.fighters[1 - P.owner];
    if (P.t < 40 && !isInvulnerable(D) && !['cine', 'cineVictim', 'grabbed'].includes(D.st)) {
      const dx = P.x - D.x, dist = Math.abs(dx);
      if (dist < 560 && dist > 4) D.x += sgn(dx) * Math.min(dist, (240 + 420 * (1 - dist / 560)) * DT);
    }
  },
  box(P) { return [P.x - 76, P.y - 80, 152, 160]; },
  active(P) { return P.t >= 40 && P.t <= 44; },
};

// onda de choque que empurra longe (quica na parede)
PROJ.gravWave = {
  life: 36, hits: 1, noReflect: true,
  hit: { dmg: 62, stun: 22, bstun: 14, kb: [900, -120], wb: true, stop: 7, h: 'mid', fx: 'gravityBig', sfx: 'gravHit', chip: 6, g: 24, big: 1 },
  init(M, P, F) { P.x = F.x + F.face * 70; P.y = -95; P.vx = F.face * 820; },
  box(P) { return [P.x - 46, -190, 92, 190]; },
};

// pedras que sobem, pairam sobre o alvo e caem
PROJ.rockFall = {
  life: 74, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 48, stun: 22, bstun: 12, kb: [80, -200], akb: [60, 420], stop: 5, h: 'high', fx: 'rock', sfx: 'rock', chip: 4, g: 14 },
  init(M, P, F, O, o) {
    const lim = ARENA.half - ARENA.wallPad;
    P.x0 = F.x + F.face * (50 + (o.i || 0) * 26); P.x = P.x0; P.y = -10;
    P.tx = clamp(O.x + (o.dx || 0), -lim, lim);
    P.seed = (o.i || 0) * 37 + P.id;
  },
  step(M, P) {
    const t = P.t;
    if (t <= 16) { P.y = lerp(-10, -360, Ease.o(t / 16)); }
    else if (t <= 32) { const u = Ease.sine((t - 16) / 16); P.x = lerp(P.x0, P.tx, u); P.y = -360 - Math.sin(u * Math.PI) * 40; }
    else if (t <= 40) { P.x = P.tx + Math.sin(t * 2.3) * 3; P.y = -360; }
    else {
      P.vy = (P.vy || 0) + 3200 * DT;
      P.y += P.vy * DT;
      if (P.y >= -26) { killProj(M, P, 'ground'); M.events.push({ type: 'rockLand', slot: P.owner, x: P.x, y: 0 }); }
    }
  },
  box(P) { return [P.x - 34, P.y - 34, 68, 68]; },
  active(P) { return P.t > 40; },
};

PROJ.rockShot = {
  life: 40, hits: 1, w: 60, h: 60, noReflect: true,
  hit: { dmg: 46, stun: 18, bstun: 11, kb: [220, -200], akb: [200, 600], stop: 5, h: 'high', fx: 'rock', sfx: 'rock', chip: 5 },
  init(M, P, F) { P.x = F.x + F.face * 50; P.y = F.y - 60; P.vx = F.face * 700; P.vy = 700; P.seed = P.id; },
  step(M, P) { P.x += P.vx * DT; P.y += P.vy * DT; if (P.y >= -20) { killProj(M, P, 'ground'); M.events.push({ type: 'rockLand', slot: P.owner, x: P.x, y: 0 }); } },
};

// campo que desacelera o tempo de quem está no ar e prende o pulo de quem está no chão
PROJ.gravField = {
  life: 160, hits: 0, noClash: true, noReflect: true, limit: 1,
  init(M, P, F, O) { const lim = ARENA.half - ARENA.wallPad; P.x = clamp(O.x, -lim, lim); P.y = -120; P.r = 230; },
  step(M, P) {
    const D = M.fighters[1 - P.owner];
    if (Math.abs(D.x - P.x) < P.r && D.st !== 'cineVictim' && D.st !== 'cine') {
      if (D.y < -4 || D.vy < 0) { D.slowT = Math.max(D.slowT, 2); D.slowK = 0.38; }
      else D.noJump = Math.max(D.noJump || 0, 2);
    }
  },
  box(P) { return [P.x - P.r, -420, P.r * 2, 420]; },
  active() { return false; },
};

PROJ.gravShock = {
  life: 10, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 30, stun: 20, bstun: 10, kb: [320, -520], stop: 5, h: 'low', fx: 'gravity', sfx: 'gravHit', chip: 4 },
  init(M, P, F) { P.x = F.x; P.y = 0; },
  box(P) { const r = 70 + P.t * 10; return [P.x - r, -80, r * 2, 80]; },
};

PROJ.gravSuper = {
  life: 16, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 40, stun: 40, bstun: 26, kb: [0, -220], stop: 8, h: 'mid', fx: 'gravityHuge', sfx: 'gravHit', chip: 35, g: 60, big: 2, cine: 'gravityCollapse' },
  init(M, P, F, O) { P.x = O.x; P.y = O.y - 100; P.face = F.face; },
  box(P) { return [P.x - 110, P.y - 110, 220, 220]; },
  active(P) { return P.t >= 4 && P.t <= 11; },
};

CINE.gravityCollapse = {
  len: 170, aAnim: 'cine.collapse',
  vAnim: [[0, 'cineHit'], [10, 'cineSpin'], [96, 'cineFall'], [106, 'knockdown']],
  setup(M, A, D) {
    const x = D.x;
    return {
      a: [[0, A.x, 0], [170, A.x, 0]],
      v: [[0, x, D.y], [50, x, -420, 'sine'], [92, x, -470, 'sine'], [104, x, -40, 'i'], [106, x, 0, 'l'], [170, x, 0]],
    };
  },
  events: [
    [10, 'rocksRise'],
    [56, 'dmg', { dmg: 22, fx: 'rock', sfx: 'rock' }], [64, 'dmg', { dmg: 22, fx: 'rock', sfx: 'rock' }],
    [72, 'dmg', { dmg: 22, fx: 'rock', sfx: 'rock' }], [80, 'dmg', { dmg: 22, fx: 'rock', sfx: 'rock' }],
    [88, 'dmg', { dmg: 26, fx: 'gravityBig', sfx: 'gravHit', big: 1 }], [92, 'compress'], [106, 'gravSlam'],
  ],
  final: { f: 108, hit: { dmg: 150, stun: 44, kb: [200, -520], stop: 16, h: 'mid', fx: 'gravityHuge', sfx: 'gravHit', big: 2 } },
  cam: [[0, 'victim', 1.1], [40, 'victim', 0.86], [90, 'victim', 1.0], [100, 'mid', 0.9], [108, 'victim', 1.3], [140, 'mid', 1.0]],
};

AI_DATA.monk = {
  plan: 'zoner', keep: 340, field: 'SU', mid: ['SF', 'SD', 'SN'],
  range: 160, poke: ['L1', 'K', 'KD'], far: ['SF', 'SD', 'SN'], approach: ['SN'], antiAir: ['HU', 'SU'],
  combos: [['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['L1', 'L2', 'SF'], ['L1', 'SD']],
  punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['L1', 'L2', 'H']],
};
