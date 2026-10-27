// Golpes do Ninja da Sombra (dados). Golpes curtíssimos, cadeia de três leves, teleporte,
// clone de sombra, kunais e contra-golpe de substituição.
'use strict';

const NJ_BLADE = ['eF', 'hF', 'swTip'];

CHAR_DEFS.ninja.anims['cine.shadows'] = {
  k: [[0, { p: 'nLunge', vis: 0 }], [98, { p: 'nSheath', vis: 0 }], [100, { p: 'nSheath', vis: 1, gh: 1 }], [106, { p: 'nSheath', gh: 0 }], [112, { p: 'nSheath', swa: 178 }, 'o'], [150, 'ready', 'sine']],
  blend: 1,
};

MOVES.ninja = {
  L1: {
    name: 'Corte Ágil', s: 4, a: 2, r: 9,
    anim: [[0, 'ready'], [2, 'nSlash1W', 'o'], [4, 'nSlash1', 'snap'], [6, 'nSlash1'], [15, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [5, 0]],
    hits: [{ f: 4, n: 2, seg: NJ_BLADE, pad: 16, dmg: 28, stun: 17, bstun: 10, kb: [150, 0], stop: 3, h: 'high', fx: 'shadow', sfx: 'swish' }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [4, 12],
  },
  L2: {
    name: 'Corte Duplo', s: 5, a: 3, r: 10,
    anim: [[0, 'nSlash1'], [3, 'nSlash2W', 'o'], [5, 'nSlash2', 'snap'], [8, 'nSlash2'], [18, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [6, 0]],
    hits: [{ f: 5, n: 3, seg: NJ_BLADE, pad: 16, dmg: 30, stun: 19, bstun: 10, kb: [170, 0], stop: 3, h: 'mid', fx: 'shadow', sfx: 'swish' }],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [5, 14],
  },
  L3: {
    name: 'Chute Giratório', s: 6, a: 3, r: 13,
    anim: [[0, 'nSlash2'], [4, { p: 'kickChamber', sw: 1, swa: 120 }, 'o'], [6, 'nRoundhouse', 'snap'], [9, 'nRoundhouse'], [22, 'ready', 'sine']],
    vel: [[0, 0], [4, 140], [7, 0]],
    hits: [{ f: 6, n: 3, seg: ['kF', 'fF'], pad: 20, dmg: 38, stun: 23, bstun: 12, kb: [300, 0], stop: 5, h: 'high', fx: 'hit', sfx: 'K' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [6, 18],
  },
  H: {
    name: 'Lâmina Sombria', s: 8, a: 5, r: 21, landEnds: true, landLag: 6,
    anim: [[0, 'ready'], [4, { p: 'squat', sw: 1, swa: 120 }, 'o'], [7, { p: 'nFlip', rot: -40 }, 'o'], [11, { p: 'nFlip', rot: 80 }, 'l'], [15, { p: 'nFlip', rot: 220 }, 'l'], [19, { p: 'squat', rot: 360 }, 'o'], [34, { p: 'ready', rot: 360 }, 'sine']],
    impulse: [[6, -430, 160]],
    charge: { at: 4, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 8, n: 5, seg: NJ_BLADE, pad: 22, dmg: 72, stun: 24, bstun: 16, kb: [420, -220], stop: 7, h: 'high', fx: 'shadowBig', sfx: 'slash', big: 1,
      ch: { dmg: 98, gbreak: true, kb: [560, -480], stop: 10, g: 100, big: 2, fx: 'shadowBig' },
    }],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  HF: {
    name: 'Passo Fantasma', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [6, { p: 'nSlash1W', gh: 0.5 }, 'o'], [9, { p: 'nLunge', gh: 1 }, 'snap'], [14, { p: 'nLunge', gh: 1 }], [20, { p: 'nLunge', gh: 0.2 }], [32, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [7, 0], [8, 1250], [14, 900], [17, 0]],
    noPush: [10, 15],
    hits: [{ f: 9, n: 5, seg: [['hip', 'sh', 'eF', 'hF', 'swTip']], pad: 24, dmg: 64, stun: 26, bstun: 14, kb: [640, -120], wb: true, stop: 7, h: 'mid', fx: 'shadowBig', sfx: 'slash', big: 1 }],
    ev: [[8, 'shadowDash']],
    cancel: ['S', 'X'], cw: [9, 24],
  },
  HU: {
    name: 'Mortal Ascendente', s: 7, a: 5, r: 20, landEnds: true, landLag: 6,
    anim: [[0, 'ready'], [4, { p: 'squat', sw: 1, swa: 120 }, 'o'], [7, { p: 'nQuickKick', rot: 0 }, 'snap'], [10, { p: 'nFlipKick', rot: -50 }, 'o'], [14, { p: 'nFlipKick', rot: -200 }, 'l'], [19, { p: 'flip', rot: -360 }, 'o'], [32, { p: 'ready', rot: -360 }, 'sine']],
    impulse: [[6, -560, -60]],
    hits: [{ f: 7, n: 5, seg: ['kF', 'fF'], pad: 24, dmg: 56, stun: 30, bstun: 13, kb: [60, -1160], stop: 6, h: 'mid', fx: 'shadow', sfx: 'K', big: 1, jp: 0 }],
    jc: true, cancel: ['S', 'X'], cw: [7, 22],
  },
  K: {
    name: 'Chute Rápido', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [4, { p: 'kickChamber', sw: 1, swa: 120 }, 'o'], [6, 'nQuickKick', 'snap'], [9, 'nQuickKick'], [21, 'ready', 'sine']],
    vel: [[0, 0], [4, 140], [7, 0]],
    hits: [{ f: 6, n: 3, seg: ['kF', 'fF'], pad: 20, dmg: 40, stun: 18, bstun: 11, kb: [300, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [6, 16],
  },
  KD: {
    name: 'Rasteira Deslizante', s: 7, a: 8, r: 16,
    anim: [[0, 'ready'], [5, 'crouch', 'o'], [7, { p: 'nSlide', gh: 0.6 }, 'snap'], [15, { p: 'nSlide', gh: 0.3 }], [31, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [6, 0], [7, 860], [15, 480], [18, 0]],
    hits: [{ f: 7, n: 8, seg: ['kF', 'fF'], pad: 18, dmg: 44, stun: 20, bstun: 11, kb: [220, 0], kd: true, stop: 5, h: 'low', fx: 'hit', sfx: 'K' }],
    cancel: ['S', 'X'], cw: [7, 22],
  },
  JL: {
    name: 'Corte Aéreo', s: 4, a: 3, r: 10, air: true, landLag: 4,
    anim: [[0, 'jumpRise'], [2, { p: 'nSlash1W', hip: [0, -88], fF: [22, -40], fB: [-10, -20] }, 'o'], [4, 'nAirSlash', 'snap'], [7, 'nAirSlash'], [17, 'jumpFall', 'sine']],
    hits: [{ f: 4, n: 3, seg: NJ_BLADE, pad: 18, dmg: 30, stun: 17, kb: [180, -160], akb: [160, -360], stop: 3, h: 'high', fx: 'shadow', sfx: 'swish' }],
    cancel: ['JK', 'JH', 'JS'], cw: [4, 13],
  },
  JK: {
    name: 'Chute Aéreo', s: 5, a: 5, r: 11, air: true, landLag: 5,
    anim: [[0, 'jumpRise'], [3, 'tuck', 'o'], [5, 'airKick', 'snap'], [10, 'airKick'], [21, 'jumpFall', 'sine']],
    hits: [{ f: 5, n: 5, seg: ['kF', 'fF'], pad: 20, dmg: 42, stun: 19, kb: [300, -120], akb: [260, -340], stop: 5, h: 'high', fx: 'hit', sfx: 'K' }],
    cancel: ['JH', 'JS'], cw: [5, 15],
  },
  JH: {
    name: 'Mergulho Sombrio', s: 8, a: 12, r: 12, air: true, landLag: 8,
    anim: [[0, 'jumpRise'], [5, 'tuck', 'o'], [8, { p: 'diveKick', gh: 1 }, 'snap'], [20, { p: 'diveKick', gh: 0.5 }], [32, { p: 'jumpFall', gh: 0 }, 'sine']],
    impulse: [[8, 1250, 720]],
    hits: [{ f: 8, n: 12, seg: ['kF', 'fF'], pad: 22, dmg: 58, stun: 22, kb: [260, -240], akb: [200, 900], gb: true, stop: 7, h: 'high', fx: 'shadowBig', sfx: 'K', big: 1 }],
  },
  JS: {
    name: 'Chuva de Kunais', s: 6, a: 2, r: 16, air: true, special: true, landLag: 6,
    anim: [[0, 'jumpRise'], [3, { p: 'nThrowW', hip: [0, -88], fF: [22, -40], fB: [-10, -20] }, 'o'], [6, 'nAirThrow', 'snap'], [24, 'jumpFall', 'sine']],
    proj: [[6, 'kunai', { a: 30 }], [6, 'kunai', { a: 45 }], [7, 'kunai', { a: 60 }]],
  },
  SN: {
    name: 'Kunais', s: 9, a: 2, r: 16, special: true,
    anim: [[0, 'ready'], [5, 'nThrowW', 'o'], [9, 'nThrow', 'snap'], [14, 'nThrow'], [27, 'ready', 'sine']],
    proj: [[9, 'kunai', { a: -7 }], [9, 'kunai', { a: 0 }], [10, 'kunai', { a: 7 }]],
  },
  SF: {
    name: 'Teleporte Sombrio', s: 14, a: 4, r: 16, special: true,
    anim: [
      [0, 'ready'], [2, { p: 'nSeal' }, 'o'], [4, { p: 'nSeal', vis: 0 }], [12, { p: 'nSlash1W', vis: 0 }], [13, { p: 'nSlash1W', vis: 1, gh: 1 }],
      [14, { p: 'nSlash1', gh: 0.5 }, 'snap'], [18, { p: 'nSlash1', gh: 0 }], [34, 'ready', 'sine'],
    ],
    inv: [3, 13],
    script(M, F, O, f) {
      if (f !== 10) return;
      const lim = ARENA.half - ARENA.wallPad;
      const x0 = F.x, d = O.x - F.x;
      F.x = Math.abs(d) < 460 ? clamp(O.x + sgn(d) * 82, -lim, lim) : clamp(F.x + F.face * 260, -lim, lim);
      F.face = sgn(O.x - F.x) || F.face;
      emit(M, 'teleport', F, { x0, x1: F.x });
    },
    hits: [{ f: 14, n: 4, seg: NJ_BLADE, pad: 20, dmg: 54, stun: 26, bstun: 13, kb: [380, -200], stop: 6, h: 'high', fx: 'shadowBig', sfx: 'slash', big: 1 }],
    cancel: ['X'], cw: [14, 24],
  },
  SB: {
    name: 'Clone de Sombra', s: 10, a: 2, r: 18, special: true,
    anim: [[0, 'ready'], [4, 'nSeal', 'o'], [10, { p: 'nSeal', gh: 1 }, 'snap'], [16, { p: 'nSeal', gh: 0 }], [30, 'ready', 'sine']],
    proj: [[10, 'shadowClone']],
  },
  SD: {
    name: 'Substituição', s: 2, a: 26, r: 12, special: true,
    anim: [[0, 'ready'], [2, 'nSeal', 'snap'], [28, 'nSeal'], [40, 'ready', 'sine']],
    counter: [2, 27], counterMove: 'SD2',
  },
  SD2: {
    name: 'Corte Reverso', s: 3, a: 3, r: 18, special: true,
    anim: [[0, { p: 'nSlash2W', gh: 1 }], [3, { p: 'nSlash2', gh: 0.6 }, 'snap'], [6, { p: 'nSlash2', gh: 0 }], [24, 'ready', 'sine']],
    hits: [{ f: 3, n: 3, seg: NJ_BLADE, pad: 22, dmg: 70, stun: 30, bstun: 14, kb: [520, -420], stop: 8, h: 'mid', fx: 'shadowBig', sfx: 'slash', big: 1 }],
    cancel: ['X'], cw: [3, 14],
  },
  SU: {
    name: 'Ascensão Sombria', s: 3, a: 12, r: 18, special: true, multi: true, landEnds: true, landLag: 10,
    anim: [[0, 'squat'], [3, { p: 'nRise', gh: 1 }, 'snap'], [9, { p: 'nRise', rot: -30, gh: 0.6 }], [15, { p: 'nRise', rot: -60, gh: 0 }], [33, 'jumpFall', 'sine']],
    impulse: [[3, -1100, 160]],
    inv: [1, 7],
    hits: [
      { f: 3, n: 5, seg: NJ_BLADE, pad: 22, dmg: 34, stun: 22, bstun: 11, kb: [100, -920], stop: 5, h: 'mid', fx: 'shadow', sfx: 'slash' },
      { f: 9, n: 6, seg: NJ_BLADE, pad: 24, dmg: 40, stun: 26, bstun: 12, kb: [280, -760], akb: [280, -760], stop: 6, h: 'high', fx: 'shadowBig', sfx: 'slash', big: 1 },
    ],
  },
  X: {
    name: 'Mil Sombras', super: true, special: true, freeze: 44,
    s: 50, a: 10, r: 30,
    anim: [[0, 'ready'], [8, 'nSeal', 'o'], [42, { p: 'nSeal', hd: -10 }], [46, { p: 'nLunge', vis: 0, gh: 1 }, 'snap'], [60, { p: 'nLunge', vis: 0 }], [62, { p: 'nLunge', vis: 1, gh: 1 }], [90, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [45, 0], [46, 1500], [58, 1400], [61, 0]],
    noPush: [46, 60],
    hits: [{ f: 50, n: 10, box: [-40, -200, 220, 200], dmg: 40, stun: 40, bstun: 26, kb: [200, -200], stop: 8, h: 'mid', fx: 'shadowBig', sfx: 'slash', chip: 35, g: 60, big: 2, cine: 'thousandShadows' }],
  },
};

PROJ.kunai = {
  life: 40, hits: 1, w: 44, h: 16,
  hit: { dmg: 22, stun: 14, bstun: 8, kb: [140, 0], akb: [120, -200], stop: 3, h: 'high', fx: 'shadow', sfx: 'kunaiHit', chip: 2, g: 6 },
  init(M, P, F, O, o) {
    const a = (o.a || 0) * DEG;
    P.x = F.x + F.face * 60; P.y = F.y - (F.y < 0 ? 90 : 120);
    P.vx = F.face * Math.cos(a) * 1500; P.vy = Math.sin(a) * 1500;
  },
  step(M, P) { P.x += P.vx * DT; P.y += P.vy * DT; if (P.y >= -4) killProj(M, P, 'ground'); },
};

// clone de sombra: corre e golpeia sozinho
PROJ.shadowClone = {
  life: 34, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 50, stun: 24, bstun: 14, kb: [420, -200], stop: 6, h: 'mid', fx: 'shadowBig', sfx: 'slash', chip: 5, big: 1 },
  init(M, P, F) { P.x = F.x + F.face * 20; P.y = 0; P.vx = F.face * 980; },
  step(M, P) {
    if (P.t > 22) P.vx *= 0.7;
    P.x += P.vx * DT;
  },
  box(P) { return P.face > 0 ? [P.x - 30, -170, 140, 170] : [P.x - 110, -170, 140, 170]; },
  active(P) { return P.t >= 6 && P.t <= 26; },
};

CINE.thousandShadows = {
  len: 150, aAnim: 'cine.shadows',
  vAnim: [[0, 'cineHit'], [10, 'cineHitLoop'], [96, 'cineHit']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 60;
    const vx = clamp(D.x, -lim, lim), bx = clamp(vx + f * 110, -lim, lim);
    return {
      a: [[0, A.x, 0], [96, bx, 0], [150, bx, 0]],
      v: [[0, D.x, D.y], [10, vx, -40, 'o'], [96, vx, -60], [110, vx, -60]],
    };
  },
  events: [14, 22, 30, 38, 46, 54, 62, 70].map(f => [f, 'dmg', { dmg: 20, fx: 'shadow', sfx: 'slash' }])
    .concat([14, 22, 30, 38, 46, 54, 62, 70].map(f => [f, 'shadowSlash']))
    .concat([[100, 'shadowAppear'], [112, 'sheath']]),
  final: { f: 116, hit: { dmg: 160, stun: 44, kb: [220, -360], stop: 18, h: 'mid', fx: 'shadowHuge', sfx: 'H', big: 2 } },
  cam: [[0, 'victim', 1.2], [40, 'victim', 1.38], [96, 'victim', 1.15], [108, 'mid', 1.3], [118, 'victim', 1.25]],
};

AI_DATA.ninja = {
  plan: 'rush', counter: 'SD', mid: ['SN', 'SB', 'SF'],
  range: 150, poke: ['L1', 'K', 'KD'], far: ['SN', 'SF'], approach: ['SF', 'HF'], antiAir: ['HU', 'SU'],
  combos: [['L1', 'L2', 'L3', 'H'], ['L1', 'L2', 'L3', 'HU', 'J', 'JL', 'JK', 'JH'], ['L1', 'L2', 'HF'], ['K', 'SF'], ['L1', 'L2', 'L3', 'SB']],
  punish: [['L1', 'L2', 'L3', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['L1', 'L2', 'L3', 'H']],
};
