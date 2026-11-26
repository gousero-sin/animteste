// Lutador Rúnico: punhos e chutes de curta distância, runas gravadas no chão e um julgamento ancestral.
'use strict';

const RU_ARM = ['eF', 'hF'];
const RU_LEG = ['kF', 'fF'];
const RUNE_MARK_LIFETIME = 600;
const RUNE_MARK_DAMAGE = 16;

function runeSlot(fighter) { return typeof fighter === 'number' ? fighter : fighter && fighter.slot; }

// A contagem é consultável sem atualizar a partida: expiração e round também valem no replay.
function runeMarks(M, attacker, target) {
  const a = runeSlot(attacker), d = runeSlot(target);
  const state = M && M.runeState;
  if (!state || state.round !== M.round || a === d || !M.fighters[a] || !M.fighters[d] || M.fighters[a].char !== 'rune') return 0;
  const entry = state.pairs[`${a}:${d}`];
  return entry && M.frame < entry.expiresAt ? entry.count : 0;
}

function runeWriteMarks(M, A, D, count, source) {
  const state = M.runeState && M.runeState.round === M.round ? M.runeState : { round: M.round, pairs: {} };
  const key = `${A.slot}:${D.slot}`, prior = state.pairs[key];
  const seen = Object.fromEntries(Object.entries(prior ? prior.seen : {}).filter(([, frame]) => M.frame - frame < RUNE_MARK_LIFETIME));
  if (source) seen[source] = M.frame;
  const entry = { count, expiresAt: M.frame + RUNE_MARK_LIFETIME, seen };
  M.runeState = { round: M.round, pairs: { ...state.pairs, [key]: entry } };
}

function runeInscribeHit(M, A, D, point, P) {
  if (A.char !== 'rune' || A === D) return;
  const old = runeMarks(M, A, D);
  const state = M.runeState, entry = state && state.round === M.round && state.pairs[`${A.slot}:${D.slot}`];
  const source = P ? `${P.runeOrigin}:${P.runeMoveAt}` : `${A.slot}:${A.mvAt}`;
  if (entry && entry.seen[source] !== undefined && M.frame - entry.seen[source] < RUNE_MARK_LIFETIME) return;
  const count = Math.min(3, old + 1);
  runeWriteMarks(M, A, D, count, source);
  if (count !== old) emit(M, 'mvfx', A, { name: 'runeInscribe', target: D.slot, o: { target: D.slot, count, previous: old }, mv: A.mv || A.lastMv });
  void point;
}

function runeDetonateHit(M, A, D) {
  const previous = runeMarks(M, A, D);
  if (!previous) return;
  runeWriteMarks(M, A, D, 0, null);
  emit(M, 'mvfx', A, { name: 'runeDetonate', target: D.slot, o: { target: D.slot, count: 0, previous }, mv: A.mv || A.lastMv });
}

Object.assign(CHAR_DEFS.rune.poses, {
  ruJab: { hip: [10, -70], ln: 12, hd: -4, hF: [82, -16], hB: [12, -12], fF: [48, 0], fB: [-46, 0] },
  ruCross: { hip: [16, -64], ln: 24, hd: -8, hF: [86, -6], hB: [-4, -12], fF: [52, 0], fB: [-46, 0] },
  ruHook: { hip: [2, -68], ln: 18, hd: -6, hF: [70, -22], hB: [4, 8], fF: [46, 0], fB: [-42, 0] },
  ruUpper: { hip: [6, -66], ln: -12, hd: -8, hF: [56, -58], hB: [-20, 12], fF: [42, 0], fB: [-44, 0] },
  ruKick: { hip: [0, -80], ln: -25, hd: 6, hF: [22, -14], hB: [-36, 2], fF: [96, -65], fB: [-24, 0] },
  ruLowKick: { hip: [-4, -48], ln: 32, hd: -6, hF: [28, 24], hB: [-32, 20], fF: [96, -12], fB: [-40, 0] },
  ruHighKick: { hip: [0, -78], ln: -24, hd: -4, hF: [18, -8], hB: [-36, 12], fF: [64, -130], fB: [-30, 0] },
  ruSmash: { hip: [18, -60], ln: 32, hd: -10, hF: [92, 0], hB: [24, 8], fF: [60, 0], fB: [-52, 0] },
  ruCast: { hip: [0, -70], ln: 8, hd: -4, hF: [72, -22], hB: [22, -12], fF: [44, 0], fB: [-44, 0] },
  ruRise: { hip: [4, -90], ln: -10, hd: -12, hF: [54, -72], hB: [-28, -12], fF: [38, -28], fB: [-30, -12] },
  ruSlam: { hip: [8, -48], ln: 50, hd: 10, hF: [68, 50], hB: [26, 44], fF: [48, 0], fB: [-48, 0] },
  ruBrace: { hip: [-12, -64], ln: -10, hd: 4, hF: [38, -28], hB: [24, 2], fF: [36, 0], fB: [-46, 0] },
  ruAir: { hip: [0, -90], ln: 8, hd: 0, hF: [36, -22], hB: [-28, 0], fF: [22, -34], fB: [-22, -20] },
  ruKnee: { hip: [4, -84], ln: -12, hd: -6, hF: [34, -30], hB: [-32, 0], fF: [48, -46], fB: [-24, 0] },
});

CHAR_DEFS.rune.anims['cine.runeJudgment'] = {
  k: [[0, 'ruBrace'], [6, { p: 'ruBrace', hip: [-18, -62], hF: [6, -34], hB: [-38, 6], glow: 0.7 }, 'o'],
    [12, { p: 'ruCast', glow: 1 }, 'snap'], [20, { p: 'ruBrace', hF: [12, -18] }, 'sine'],
    [24, { p: 'ruBrace', hip: [-14, -66], hF: [2, -26] }, 'o'], [27, { p: 'ruJab', gh: 0.8 }, 'snap'],
    [32, { p: 'ruBrace', hF: [16, -20], hB: [-42, 0] }, 'o'], [39, { p: 'ruCross', gh: 0.9 }, 'snap'],
    [45, { p: 'ruBrace', hip: [-8, -54], hF: [4, 22] }, 'o'], [51, { p: 'ruUpper', glow: 1, gh: 1 }, 'snap'],
    [60, { p: 'ruBrace', hF: [20, -34], hB: [-36, -4], gh: 0.4 }, 'sine'],
    [72, { p: 'ruRise', glow: 1, gh: 0.8 }, 'o'], [86, { p: 'ruAir', ln: -18, hF: [35, -62], hB: [-36, -52], glow: 1 }, 'sine'],
    [96, { p: 'ruRise', hF: [18, -76], hB: [-28, -60], glow: 1 }, 'i2'],
    [102, { p: 'ruSlam', glow: 1, gh: 1 }, 'snap'], [112, { p: 'ruSlam', hip: [14, -50], gh: 0 }],
    [126, { p: 'ruBrace', glow: 0.4 }, 'sine'], [140, 'ready', 'sine']],
  blend: 2,
};

MOVES.rune = {
  L1: {
    name: 'Punho Inscrito', s: 5, a: 3, r: 13,
    anim: [[0, 'ready'], [3, { p: 'ruBrace', hF: [4, -16] }, 'o'], [5, { p: 'ruJab', gh: 0.65, glow: 0.7 }, 'snap'], [8, { p: 'ruJab', gh: 0.2 }], [21, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 5, n: 3, seg: RU_ARM, pad: 20, dmg: 36, stun: 19, bstun: 11, kb: [180, 0], stop: 4, h: 'mid', fx: 'runeHit', sfx: 'runeHit' }],
    cancel: ['L2', 'K', 'H', 'S', 'X'], cw: [5, 16],
  },
  L2: {
    name: 'Cruz da Pedra', s: 5, a: 3, r: 13,
    anim: [[0, 'ruJab'], [2, { p: 'ruBrace', hF: [4, -4], ln: -16 }, 'o'], [5, { p: 'ruCross', gh: 0.7, glow: 0.8 }, 'snap'], [8, { p: 'ruCross', gh: 0.2 }], [21, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 100], [2, 300], [6, 120], [9, 0]],
    hits: [{ f: 5, n: 3, seg: RU_ARM, pad: 22, dmg: 32, stun: 21, bstun: 11, kb: [160, 0], stop: 4, h: 'mid', fx: 'runeHit', sfx: 'runeHit' }],
    cancel: ['H', 'K', 'S', 'X'], cw: [5, 17],
  },
  H: {
    name: 'Martelo de Runa', s: 14, a: 4, r: 20,
    anim: [[0, 'ready'], [8, { p: 'ruBrace', hF: [-12, -40], glow: 0.7 }, 'o'], [14, { p: 'ruSmash', gh: 0.9, glow: 1 }, 'snap'], [18, { p: 'ruSmash', gh: 0.3 }], [38, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [11, 100], [14, 310], [18, 0]],
    charge: { at: 10, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{ f: 14, n: 4, seg: RU_ARM, pad: 26, dmg: 82, stun: 25, bstun: 16, kb: [680, -100], stop: 8, h: 'mid', fx: 'runeHitBig', sfx: 'runeHit', big: 1,
      ch: { dmg: 115, gbreak: true, kb: [850, -260], stop: 10, g: 100, big: 2, fx: 'runeHitHuge' } }],
    ev: [[14, 'runeFinish']], cancel: ['S', 'X'], cw: [14, 28],
  },
  HF: {
    name: 'Investida de Granito', s: 13, a: 5, r: 21,
    anim: [[0, 'ready'], [7, { p: 'ruBrace', hip: [-20, -62], ln: -20 }, 'o'], [13, { p: 'ruSmash', hip: [24, -58], gh: 1, glow: 1 }, 'snap'], [18, { p: 'ruSmash', gh: 0.35 }], [39, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [8, 0], [12, 700], [17, 250], [20, 0]],
    hits: [{ f: 13, n: 5, seg: ['sh', 'eF', 'hF'], pad: 25, dmg: 82, stun: 25, bstun: 15, kb: [850, -140], wb: true, stop: 8, h: 'mid', fx: 'runeHitBig', sfx: 'runeHit', big: 1 }],
    ev: [[11, 'runeRush']], cancel: ['S', 'X'], cw: [13, 29],
  },
  HU: {
    name: 'Punho Ascendente', s: 9, a: 4, r: 20,
    anim: [[0, 'ready'], [5, { p: 'ruBrace', hip: [-12, -50], hF: [8, 26] }, 'o'], [9, { p: 'ruUpper', gh: 0.8, glow: 1 }, 'snap'], [13, { p: 'ruUpper', gh: 0.3 }], [33, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [5, 180], [10, 0]],
    hits: [{ f: 9, n: 4, seg: RU_ARM, pad: 26, dmg: 60, stun: 32, bstun: 13, kb: [80, -950], akb: [80, -950], floaty: 0.65, stop: 7, h: 'mid', fx: 'runeHitBig', sfx: 'runeHit', big: 1, jp: 0 }],
    jc: true, cancel: ['S', 'X'], cw: [9, 24],
  },
  K: {
    name: 'Chute Gravado', s: 7, a: 4, r: 15,
    anim: [[0, 'ready'], [4, { p: 'ruKnee', fF: [28, -50] }, 'o'], [7, { p: 'ruKick', gh: 0.65, glow: 0.7 }, 'snap'], [11, { p: 'ruKick', gh: 0.2 }], [26, { p: 'ready', gh: 0 }, 'sine']],
    hits: [{ f: 7, n: 4, seg: RU_LEG, pad: 22, dmg: 48, stun: 21, bstun: 12, kb: [280, 0], stop: 5, h: 'mid', fx: 'runeHit', sfx: 'runeHit' }],
    cancel: ['H', 'S', 'X'], cw: [7, 20],
  },
  KD: {
    name: 'Rasteira de Ardósia', s: 9, a: 4, r: 17,
    anim: [[0, 'ready'], [5, { p: 'crouch', hip: [-12, -46] }, 'o'], [9, { p: 'ruLowKick', gh: 0.65, glow: 0.65 }, 'snap'], [13, { p: 'ruLowKick', gh: 0.2 }], [30, { p: 'ready', gh: 0 }, 'sine']],
    hits: [{ f: 9, n: 4, seg: RU_LEG, pad: 22, dmg: 48, stun: 23, bstun: 12, kb: [140, 0], kd: true, stop: 5, h: 'low', fx: 'runeHit', sfx: 'runeHit' }],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Golpe das Alturas', s: 5, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'ruAir'], [3, { p: 'ruAir', hF: [2, -20] }, 'o'], [5, { p: 'ruJab', hip: [8, -90], fF: [24, -35], fB: [-20, -25], gh: 0.7 }, 'snap'], [9, { gh: 0.2 }], [21, { p: 'ruAir', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: RU_ARM, pad: 21, dmg: 38, stun: 18, kb: [200, -100], akb: [200, -300], stop: 4, h: 'high', fx: 'runeHit', sfx: 'runeHit' }],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Chute do Firmamento', s: 6, a: 5, r: 13, air: true, landLag: 6,
    anim: [[0, 'ruAir'], [3, 'tuck', 'o'], [6, { p: 'ruKick', hip: [0, -92], fB: [-24, -34], gh: 0.7 }, 'snap'], [11, { gh: 0.2 }], [24, { p: 'ruAir', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 5, seg: RU_LEG, pad: 22, dmg: 48, stun: 20, kb: [300, -120], akb: [260, -320], stop: 5, h: 'high', fx: 'runeHit', sfx: 'runeHit' }],
    cancel: ['JH', 'JS'], cw: [6, 19],
  },
  JH: {
    name: 'Queda do Monólito', s: 9, a: 12, r: 13, air: true, landLag: 10,
    anim: [[0, 'ruAir'], [6, { p: 'ruRise', hF: [32, -70], hB: [-30, -50] }, 'o'], [9, { p: 'ruSlam', hip: [0, -88], fF: [16, -42], fB: [-20, -24], gh: 0.8 }, 'snap'], [21, { gh: 0.3 }], [34, { p: 'ruAir', gh: 0 }, 'sine']],
    hits: [{ f: 9, n: 12, seg: RU_ARM, pad: 24, dmg: 68, stun: 22, kb: [220, -200], akb: [160, 850], gb: true, stop: 7, h: 'high', fx: 'runeHitBig', sfx: 'runeHit', big: 1 }],
  },
  SN: {
    name: 'Runas de Arremesso', s: 13, a: 2, r: 21, special: true,
    anim: [[0, 'ready'], [7, { p: 'ruBrace', glow: 0.7 }, 'o'], [13, { p: 'ruCast', glow: 1, gh: 0.6 }, 'snap'], [17, { p: 'ruCast', gh: 0.2 }], [36, { p: 'ready', gh: 0 }, 'sine']],
    proj: [[13, 'runeBolt']], ev: [[13, 'runeCast']],
  },
  SF: {
    name: 'Avanço da Inscrição', s: 11, a: 6, r: 21, special: true,
    anim: [[0, 'ready'], [6, { p: 'ruBrace', hip: [-18, -60], glow: 0.8 }, 'o'], [11, { p: 'ruSmash', gh: 1, glow: 1 }, 'snap'], [17, { p: 'ruSmash', gh: 0.35 }], [38, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [7, 100], [10, 1050], [16, 500], [20, 0]],
    hits: [{ f: 11, n: 6, seg: ['sh', 'eF', 'hF'], pad: 25, dmg: 75, stun: 25, bstun: 14, kb: [780, -120], wb: true, stop: 7, h: 'mid', fx: 'runeHitBig', sfx: 'runeHit', big: 1, chip: 6, onHit: runeInscribeHit }],
    ev: [[9, 'runeRush']], cancel: ['X'], cw: [11, 25],
  },
  SD: {
    name: 'Selo do Abismo', s: 16, a: 2, r: 24, special: true,
    anim: [[0, 'ready'], [9, { p: 'ruRise', glow: 0.6 }, 'o'], [16, { p: 'ruSlam', glow: 1, gh: 0.8 }, 'snap'], [21, { p: 'ruSlam', gh: 0.2 }], [42, { p: 'ready', gh: 0 }, 'sine']],
    proj: [[16, 'runeSeal']], ev: [[16, 'runePillar']],
  },
  SU: {
    name: 'Coluna Ancestral', s: 7, a: 9, r: 20, special: true, landEnds: true, landLag: 10,
    anim: [[0, 'ready'], [4, { p: 'ruBrace', hip: [-8, -54], glow: 0.7 }, 'o'], [7, { p: 'ruRise', gh: 1, glow: 1 }, 'snap'], [16, { p: 'ruRise', gh: 0.3 }], [36, { p: 'ruAir', gh: 0 }, 'sine']],
    impulse: [[7, -1000, 160]], inv: [3, 8],
    hits: [{ f: 7, n: 9, seg: RU_ARM, pad: 25, dmg: 64, stun: 27, bstun: 14, kb: [150, -840], akb: [150, -840], stop: 7, h: 'mid', fx: 'runeHitBig', sfx: 'runeHit', big: 1, onHit: runeInscribeHit }],
    proj: [[7, 'runePillar']], ev: [[7, 'runePillar']],
  },
  X: {
    name: 'Julgamento das Runas', super: true, special: true, freeze: 44, s: 46, a: 2, r: 32,
    anim: [[0, 'ready'], [12, { p: 'ruBrace', glow: 0.7 }, 'o'], [38, { p: 'ruRise', glow: 1 }], [46, { p: 'ruCast', gh: 1, glow: 1 }, 'snap'], [52, { p: 'ruCast', gh: 0.3 }], [80, { p: 'ready', gh: 0 }, 'sine']],
    proj: [[46, 'runeSuper']], ev: [[44, 'runeCast']],
  },
};

// Símbolo móvel: pode ser refletido como outros projéteis comuns.
PROJ.runeBolt = {
  life: 62, hits: 1, w: 72, h: 70,
  hit: { dmg: 52, stun: 21, bstun: 12, kb: [360, -80], stop: 5, h: 'mid', fx: 'runeHit', sfx: 'runeHit', chip: 5, onHit: runeInscribeHit },
  init(M, P, F, O, o) {
    P.x = F.x + F.face * 70; P.y = F.y - 110;
    P.vx = F.face * 780; P.vy = o.down ? 620 : 0;
    P.runeOrigin = F.slot; P.runeMoveAt = F.mvAt;
  },
  // projStep consulta a caixa depois de step; zerá-la evita contatos no quadro da dissipação.
  box(P) { return P.dead ? [P.x, P.y, 0, 0] : [P.x - 36, P.y - 35, 72, 70]; },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.vy > 0 && P.y >= -6) killProj(M, P, 'ground');
  },
};

// A marca é limitada a uma distância visível, permanece no chão e avisa antes de explodir.
PROJ.runeSeal = {
  life: 44, hits: 1, noClash: true, noReflect: true, limit: 1,
  hit: { dmg: 65, stun: 25, bstun: 14, kb: [180, -620], stop: 7, h: 'low', fx: 'runeHitBig', sfx: 'runeHit', chip: 5, big: 1, onHit: runeDetonateHit },
  init(M, P, F, O) {
    const lim = ARENA.half - ARENA.wallPad;
    const offset = clamp((O.x - F.x) * F.face, 110, 440);
    P.x = clamp(F.x + F.face * offset, -lim, lim); P.y = 0;
  },
  step(M, P) {
    const A = M.fighters[P.owner], D = M.fighters[1 - P.owner];
    P.hitOverride = null;
    P.hitOverride = Object.assign({}, projHit(P), { dmg: PROJ.runeSeal.hit.dmg + runeMarks(M, A, D) * RUNE_MARK_DAMAGE });
  },
  box(P) { return [P.x - 65, -180, 130, 180]; },
  active(P) { return P.t >= 22 && P.t <= 28; },
};

PROJ.runePillar = {
  life: 16, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 30, stun: 24, bstun: 12, kb: [100, -660], stop: 4, h: 'mid', fx: 'runeHit', sfx: 'runeHit', chip: 3, onHit: runeInscribeHit },
  init(M, P, F) { P.x = F.x + F.face * 64; P.y = F.y; P.runeOrigin = F.slot; P.runeMoveAt = F.mvAt; },
  box(P) { return [P.x - 45, P.y - 240, 90, 240]; },
  active(P) { return P.t >= 2 && P.t <= 9; },
};

PROJ.runeSuper = {
  life: 42, hits: 1, noClash: true, noReflect: true, w: 125, h: 160,
  hit: { dmg: 35, stun: 40, bstun: 24, kb: [100, -220], stop: 8, h: 'mid', fx: 'runeHitBig', sfx: 'runeHit', chip: 25, big: 2, cine: 'runeJudgment' },
  init(M, P, F) { P.x = F.x + F.face * 80; P.y = F.y - 100; P.vx = F.face * 1050; },
};

CINE.runeJudgment = {
  len: 140, aAnim: 'cine.runeJudgment',
  vAnim: [[0, 'cineHit'], [12, 'cineHeld'], [27, 'cineHitLoop'], [72, 'cineSpin'], [99, 'cineFall']],
  setup(M, A, D) {
    const side = A.face, lim = ARENA.half - ARENA.wallPad - 50;
    const victim = clamp(D.x, -lim, lim), attacker = clamp(victim - side * 100, -lim, lim);
    return {
      a: [[0, A.x, A.y], [20, attacker, 0], [27, attacker + side * 14, 0, 'o'],
        [34, attacker - side * 6, 0], [39, attacker + side * 18, 0, 'o'],
        [51, attacker + side * 16, 0], [72, attacker, -30, 'o'], [88, attacker, -110, 'sine'],
        [104, attacker + side * 8, -20, 'i2'], [112, attacker + side * 8, 0], [140, attacker, 0, 'sine']],
      v: [[0, D.x, D.y], [14, victim, -40, 'o'], [68, victim, -40], [88, victim, -300, 'o'], [102, victim, -10, 'i'], [140, victim, 0]],
    };
  },
  events: [[10, 'runeCineMark'], [27, 'dmg', { dmg: 26, fx: 'runeHit', sfx: 'runeHit' }],
    [39, 'dmg', { dmg: 26, fx: 'runeHit', sfx: 'runeHit' }], [51, 'dmg', { dmg: 32, fx: 'runeHitBig', sfx: 'runeHit' }],
    [72, 'dmg', { dmg: 30, fx: 'runeHitBig', sfx: 'runeHit' }], [102, 'runeCineBreak']],
  final: { f: 104, hit: { dmg: 150, stun: 44, kb: [280, -520], stop: 16, h: 'mid', fx: 'runeHitHuge', sfx: 'runeBurst', big: 2 } },
  cam: [[0, 'victim', 1.1], [20, 'mid', 1.05], [72, 'victim', 1.15], [100, 'victim', 0.95], [105, 'victim', 1.3], [130, 'mid', 1.0]],
};

AI_DATA.rune = {
  plan: 'rush', range: 150, keep: 220,
  poke: ['L1', 'K', 'KD'], mid: ['SN', 'SD', 'SF'], far: ['SN', 'SD'], approach: ['SF', 'HF'],
  antiAir: ['HU', 'SU'], reflect: 'SB',
  combos: [['L1', 'L2', 'LC'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'SF'], ['L1', 'L2', 'H']],
  punish: [['L1', 'L2', 'LC'], ['HF'], ['L1', 'L2', 'H']],
};
