// Golpes do Ceifador de Sangue (dados). Todo acerto de lâmina rouba um pouco de vida (ls).
'use strict';

const SC = ['eF', 'hF', 'tip', 'blade']; // do cotovelo à ponta da lâmina da foice
const SC_ALL = ['butt', 'tip', 'blade'];

CHAR_DEFS.reaper.anims['cine.harvest'] = {
  k: [
    [0, 'rThrow'], [12, 'rPull', 'o'], [20, { p: 'rWindBack', gh: 0.6 }, 'o'],
    [26, { p: 'rSlash', gh: 1 }, 'snap'], [31, { p: 'rWindBack', gh: 1 }, 'o'], [36, { p: 'rSlash', gh: 1 }, 'snap'],
    [41, { p: 'rWindBack', gh: 1 }, 'o'], [46, { p: 'rSlash', gh: 1 }, 'snap'], [51, { p: 'rWindBack', gh: 1 }, 'o'],
    [56, { p: 'rSlash', gh: 1 }, 'snap'], [61, { p: 'rWindBack', gh: 1 }, 'o'], [66, { p: 'rSlash', gh: 1 }, 'snap'],
    [71, { p: 'rWindBack', gh: 1 }, 'o'], [76, { p: 'rSlash', gh: 1 }, 'snap'], [92, { p: 'rLow', gh: 0 }, 'o'],
    [108, { p: 'rUpper' }, 'snap'], [128, 'rUpper'], [150, 'rTaunt', 'sine'], [170, 'ready', 'sine'],
  ],
  blend: 2,
};

MOVES.reaper = {
  L1: {
    name: 'Corte Rápido', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'rWindBack', 'o'], [6, 'rSlash', 'snap'], [9, 'rSlash'], [14, { p: 'rSlash', hip: [8, -72] }, 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SC, pad: 16, dmg: 38, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'high', fx: 'slash', sfx: 'slash', ls: 0.15 }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [6, 17],
  },
  L2: {
    name: 'Corte Reverso', s: 7, a: 3, r: 14,
    anim: [[0, 'rSlash'], [4, { p: 'rLow', sa: 40 }, 'o'], [7, 'rBack', 'snap'], [10, 'rBack'], [24, 'ready', 'sine']],
    vel: [[0, 0], [4, 150], [8, 0]],
    hits: [{ f: 7, n: 3, seg: SC, pad: 16, dmg: 42, stun: 22, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'slash', sfx: 'slash', ls: 0.15 }],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [7, 19],
  },
  H: {
    name: 'Ceifada', s: 14, a: 4, r: 21,
    anim: [[0, 'ready'], [8, 'rChopHigh', 'o'], [11, { p: 'rChopHigh', hip: [-10, -88] }], [14, 'rChop', 'snap'], [18, 'rChop'], [27, { p: 'rChop', hip: [10, -64] }], [39, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [14, 240], [17, 0]],
    charge: { at: 11, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 14, n: 4, seg: SC, pad: 18, dmg: 88, stun: 24, bstun: 17, kb: [360, 0], stop: 7, h: 'high', fx: 'bloodBig', sfx: 'H', ls: 0.2, big: 1,
      ch: { dmg: 122, gbreak: true, kb: [580, -480], stop: 11, g: 100, big: 2, fx: 'bloodHuge' },
    }],
    ev: [[14, 'scytheChop']],
    cancel: ['S', 'X'], cw: [14, 27],
  },
  HF: {
    name: 'Ceifador Giratório', s: 10, a: 18, r: 18, multi: true,
    anim: [
      [0, 'ready'], [6, 'rWindBack', 'o'], [10, { p: 'rSpin', sa: 0, gh: 0.6 }, 'snap'], [16, { sa: 360 }, 'l'], [22, { sa: 720 }, 'l'],
      [28, { sa: 1080, gh: 0.6 }, 'l'], [33, { p: 'rSlash', sa: 1088, gh: 0 }, 'o'], [46, { p: 'ready' }, 'sine'],
    ],
    vel: [[0, 0], [8, 0], [10, 540], [26, 420], [30, 0]],
    hits: [
      { f: 11, n: 4, seg: SC_ALL, pad: 14, dmg: 26, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'mid', fx: 'slash', sfx: 'slash', ls: 0.18, chip: 3 },
      { f: 17, n: 4, seg: SC_ALL, pad: 14, dmg: 26, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'mid', fx: 'slash', sfx: 'slash', ls: 0.18, chip: 3 },
      { f: 23, n: 5, seg: SC_ALL, pad: 16, dmg: 34, stun: 24, bstun: 12, kb: [540, -200], wb: true, stop: 7, h: 'mid', fx: 'bloodBig', sfx: 'H', ls: 0.18, big: 1, chip: 4 },
    ],
    cancel: ['S', 'X'], cw: [23, 34],
  },
  HU: {
    name: 'Gancho Ascendente', s: 9, a: 4, r: 23,
    anim: [[0, 'ready'], [5, 'rLow', 'o'], [9, 'rUpperMid', 'snap'], [12, 'rUpper', 'o'], [14, 'rUpper'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 160], [9, 0]],
    hits: [{ f: 9, n: 4, seg: SC, pad: 18, dmg: 64, stun: 30, bstun: 14, kb: [80, -1180], stop: 7, h: 'mid', fx: 'blood', sfx: 'H', big: 1, jp: 0, ls: 0.15 }],
    jc: true, cancel: ['S', 'X'], cw: [9, 25],
  },
  K: {
    name: 'Chute do Ceifador', s: 8, a: 4, r: 15,
    anim: [[0, 'ready'], [5, 'kickChamber', 'o'], [8, 'kick', 'snap'], [12, 'kick'], [27, 'ready', 'sine']],
    vel: [[0, 0], [6, 100], [9, 0]],
    hits: [{ f: 8, n: 4, seg: ['kF', 'fF'], pad: 20, dmg: 52, stun: 18, bstun: 13, kb: [400, 0], stop: 6, h: 'mid', fx: 'hit', sfx: 'K' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 20],
  },
  KD: {
    name: 'Ceifada Rasteira', s: 10, a: 5, r: 19,
    anim: [[0, 'ready'], [6, 'rLow', 'o'], [10, 'rSweepLow', 'snap'], [15, 'rSweepLow'], [34, 'ready', 'sine']],
    hits: [{ f: 10, n: 5, seg: SC, pad: 16, dmg: 52, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'slash', sfx: 'slash', ls: 0.12 }],
    cancel: ['S', 'X'], cw: [10, 23],
  },
  JL: {
    name: 'Corte Aéreo', s: 6, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, { p: 'jumpRise', hF: [10, 20], sa: -110 }], [3, 'rAirWind', 'o'], [6, 'rAirSlash', 'snap'], [10, 'rAirSlash'], [22, { p: 'jumpFall', hF: [24, 24], sa: -80 }, 'sine']],
    hits: [{ f: 6, n: 4, seg: SC, pad: 16, dmg: 40, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'slash', sfx: 'slash', ls: 0.12 }],
    cancel: ['JK', 'JH', 'JS'], cw: [6, 17],
  },
  JK: {
    name: 'Chute Aéreo', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, { p: 'jumpRise', hF: [10, 20], sa: -110 }], [4, 'tuck', 'o'], [6, 'airKick', 'snap'], [12, 'airKick'], [24, { p: 'jumpFall', hF: [24, 24], sa: -80 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: ['kF', 'fF'], pad: 20, dmg: 50, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'hit', sfx: 'K' }],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  JH: {
    name: 'Queda da Foice', s: 10, a: 6, r: 16, air: true, landLag: 10,
    anim: [[0, { p: 'jumpRise', hF: [10, 20], sa: -110 }], [7, 'rAirWind', 'o'], [10, 'rDive', 'snap'], [16, 'rDive'], [32, { p: 'jumpFall', hF: [24, 24], sa: -80 }, 'sine']],
    hits: [{ f: 10, n: 6, seg: SC, pad: 18, dmg: 76, stun: 22, kb: [220, -200], akb: [150, 1000], gb: true, stop: 8, h: 'high', fx: 'bloodBig', sfx: 'H', big: 1, ls: 0.15 }],
    cancel: ['JS'], cw: [10, 21],
  },
  JS: {
    name: 'Corrente Aérea', s: 9, a: 2, r: 24, air: true, special: true, landLag: 8,
    anim: [[0, { p: 'jumpRise', hF: [10, 20], sa: -110 }], [5, 'rAirWind', 'o'], [9, { p: 'rThrow', hF: [56, 30] }, 'snap'], [26, { p: 'rPull' }], [35, { p: 'jumpFall', spear: 1, sa: -80 }, 'sine']],
    proj: [[9, 'sickle', { vy: 900, dy: 40 }]],
  },
  SN: {
    name: 'Corrente Ceifadora', s: 12, a: 2, r: 30, special: true,
    anim: [[0, 'ready'], [8, 'rWindBack', 'o'], [12, 'rThrow', 'snap'], [28, 'rThrow'], [34, 'rPull', 'o'], [43, { p: 'ready', spear: 1 }, 'sine']],
    proj: [[12, 'sickle', {}]],
  },
  SF: {
    name: 'Turbilhão', s: 8, a: 24, r: 18, special: true, multi: true,
    anim: [
      [0, 'ready'], [5, { p: 'rWindBack' }, 'o'], [8, { p: 'rSpin', sa: 0, gh: 1, ln: 24 }, 'snap'],
      [14, { sa: 540 }, 'l'], [20, { sa: 1080 }, 'l'], [26, { sa: 1620 }, 'l'], [32, { sa: 2160, gh: 0.8 }, 'l'],
      [36, { p: 'rSlash', sa: 2168, gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [7, 0], [8, 760], [30, 640], [34, 0]],
    hits: [9, 14, 19, 24].map(f => ({ f, n: 4, seg: SC_ALL, pad: 14, dmg: 18, stun: 18, bstun: 9, kb: [160, 0], stop: 3, h: 'mid', fx: 'slash', sfx: 'slash', ls: 0.25, chip: 3 }))
      .concat([{ f: 29, n: 4, seg: SC_ALL, pad: 16, dmg: 30, stun: 26, bstun: 12, kb: [480, -420], stop: 7, h: 'mid', fx: 'bloodBig', sfx: 'H', ls: 0.25, big: 1, chip: 4 }]),
    ev: [[8, 'reapWind']],
    cancel: ['X'], cw: [29, 38],
  },
  SU: {
    name: 'Foice Ascendente', s: 4, a: 18, r: 20, special: true, multi: true, landEnds: true, landLag: 14,
    anim: [[0, 'rLow'], [4, { p: 'rUpper', sa: -84 }, 'snap'], [10, { p: 'rSpin', sa: -20, rot: -30 }, 'l'], [16, { sa: 340, rot: -60 }, 'l'], [22, { sa: 700, rot: -80 }, 'l'], [34, { p: 'jumpFall', spear: 1, sa: 640, rot: 0 }, 'sine']],
    impulse: [[4, -1020, 110]],
    inv: [1, 8],
    hits: [
      { f: 4, n: 6, seg: SC, pad: 18, dmg: 36, stun: 22, bstun: 12, kb: [100, -900], stop: 5, h: 'mid', fx: 'blood', sfx: 'slash', ls: 0.15 },
      { f: 12, n: 8, seg: SC_ALL, pad: 18, dmg: 44, stun: 26, bstun: 12, kb: [300, -760], akb: [300, -760], stop: 7, h: 'high', fx: 'bloodBig', sfx: 'H', big: 1, ls: 0.15 },
    ],
  },
  SD: {
    name: 'Colheita', s: 20, a: 5, r: 22, special: true,
    anim: [[0, 'ready'], [10, { p: 'rLow', hip: [-10, -50] }, 'o'], [18, { p: 'rSweepLow', sa: 30 }], [20, 'rUpperMid', 'snap'], [24, 'rUpper', 'o'], [26, 'rUpper'], [47, 'ready', 'sine']],
    vel: [[0, 0], [16, 0], [20, 380], [24, 0]],
    hits: [{ f: 20, n: 5, seg: SC, pad: 22, dmg: 90, stun: 30, bstun: 18, kb: [140, -950], stop: 9, h: 'mid', fx: 'bloodHuge', sfx: 'H', big: 1, ls: 0.6, chip: 8 }],
    ev: [[10, 'harvestCharge']],
  },
  X: {
    name: 'Colheita Sangrenta', super: true, special: true, freeze: 44,
    s: 54, a: 4, r: 36,
    anim: [[0, 'ready'], [10, 'rTaunt', 'o'], [42, { p: 'rTaunt', hd: -26 }], [48, 'rWindBack', 'o'], [54, 'rThrow', 'snap'], [80, 'rThrow'], [93, { p: 'ready', spear: 1 }, 'sine']],
    proj: [[54, 'bloodChain']],
  },
};

// foice lançada na corrente: vai, volta e puxa quem acertar
PROJ.sickle = {
  life: 40, hits: 99, w: 72, h: 60, noReflect: true, pierce: true, limit: 1,
  hit: { dmg: 40, stun: 34, bstun: 12, kb: [0, 0], pullTo: 95, stop: 6, h: 'mid', fx: 'blood', sfx: 'chainHit', ls: 0.15, chip: 4, g: 14 },
  init(M, P, F, O, o) { P.x = F.x + F.face * 60; P.y = F.y - 110 + (o.dy || 0); P.vx = F.face * 1600; P.vy = o.vy || 0; P.out = true; },
  step(M, P) {
    const F = M.fighters[P.owner];
    if (P.out && P.t >= 16) P.out = false;
    if (P.out) {
      P.x += P.vx * DT; P.y += P.vy * DT;
      if (P.y > -12) { P.y = -12; P.vy = 0; }
      return;
    }
    const tx = F.x + F.face * 40, ty = F.y - 110;
    const dx = tx - P.x, dy = ty - P.y, d = Math.hypot(dx, dy);
    const sp = 2300 * DT;
    if (d <= sp) { killProj(M, P, 'return'); return; }
    P.vx = dx / d * 2300; P.vy = dy / d * 2300;
    P.x += P.vx * DT; P.y += P.vy * DT;
  },
  active(P) { return P.out; },
  onContact(M, P) { P.out = false; },
};

PROJ.bloodChain = Object.assign({}, PROJ.sickle, {
  life: 44, limit: 1,
  hit: { dmg: 50, stun: 40, bstun: 26, kb: [0, 0], stop: 10, h: 'mid', fx: 'bloodHuge', sfx: 'chainHit', chip: 40, g: 70, big: 2, cine: 'bloodHarvest' },
  init(M, P, F) { P.x = F.x + F.face * 60; P.y = F.y - 110; P.vx = F.face * 1800; P.vy = 0; P.out = true; P.blood = true; },
});

CINE.bloodHarvest = {
  len: 170, aAnim: 'cine.harvest',
  vAnim: [[0, 'cineHit'], [16, 'cineHitLoop'], [96, 'cineHit']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 130;
    const vx = clamp(A.x + f * 120, -lim, lim);
    const v = [[0, D.x, D.y], [14, vx, -10, 'o'], [100, vx, -10]];
    const a = [[0, A.x, 0], [20, A.x, 0]];
    let side = 1;
    for (let k = 26; k <= 76; k += 10) { a.push([k, vx + f * side * 120, 0, 'o']); side = -side; }
    a.push([96, vx - f * 105, 0, 'sine'], [170, vx - f * 105, 0]);
    return { a, v };
  },
  events: [
    [26, 'dmg', { dmg: 24, fx: 'slash', sfx: 'slash', ls: 0.5 }], [36, 'dmg', { dmg: 24, fx: 'slash', sfx: 'slash', ls: 0.5 }],
    [46, 'dmg', { dmg: 24, fx: 'slash', sfx: 'slash', ls: 0.5 }], [56, 'dmg', { dmg: 24, fx: 'slash', sfx: 'slash', ls: 0.5 }],
    [66, 'dmg', { dmg: 24, fx: 'bloodBig', sfx: 'slash', ls: 0.5, big: 1 }], [76, 'dmg', { dmg: 30, fx: 'bloodBig', sfx: 'H', ls: 0.5, big: 1 }],
    [26, 'bloodSlash'], [36, 'bloodSlash'], [46, 'bloodSlash'], [56, 'bloodSlash'], [66, 'bloodSlash'], [76, 'bloodSlash'],
    [88, 'bloodFountain'],
  ],
  final: { f: 108, hit: { dmg: 140, stun: 44, kb: [200, -1080], stop: 16, h: 'mid', fx: 'bloodHuge', sfx: 'H', big: 2, ls: 0.5 } },
  cam: [[0, 'mid', 1.05], [20, 'victim', 1.3], [80, 'victim', 1.15], [100, 'mid', 1.3], [112, 'victim', 1.0]],
};

AI_DATA.reaper = {
  plan: 'rush', mid: ['SN', 'SN', 'SF'],
  range: 190, poke: ['L1', 'KD', 'K'], far: ['SN'], approach: ['SF'], antiAir: ['HU', 'SU'],
  combos: [['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['L1', 'L2', 'SF'], ['K', 'HF'], ['L1', 'SD']],
  punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['SD'], ['L1', 'L2', 'SF']],
};
