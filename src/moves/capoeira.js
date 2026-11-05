// Golpes do Mestre da Ginga (dados) — base: a ginga cruzada (palma curta), o galopante (mão aberta na
// orelha), a cabeçada, a meia-lua de compasso (golpe assinatura: as mãos no chão e a perna varrendo na
// altura da cabeça; segure para carregar), a bênção (chute frontal que empurra), a armada (giro que
// lança), o martelo, a rasteira e a finta de martelo (o especial parado: ameaça o martelo e solta a
// queixada; lê a guarda). Aqui também fica a MALÍCIA, a mecânica de assinatura. Os outros golpes ficam em
// capoeira-special.js (especiais, aéreos e supremo), capoeira-plus.js (direções e combo fluido) e
// capoeira-combos.js (sequências).
'use strict';

const CP_HAND = ['eF', 'hF'];                 // braço da frente
const CP_HANDB = ['eB', 'hB'];                // braço de trás
const CP_HEAD = ['neck', 'head'];             // cabeçada
const CP_LEGF = ['hip', 'kF', 'fF'];          // perna da frente (do quadril: acerta mesmo colado)
const CP_LEGB = ['hip', 'kB', 'fB'];          // perna de trás (nos giros, com turn 1, ela é a que vai à frente)
const CP_SHIN = ['kF', 'fF'];                 // só a canela e o pé da frente
const CP_FEET = [['kF', 'fF'], ['kB', 'fB']]; // os dois pés

// ================= MALÍCIA: a mecânica de assinatura do Mestre da Ginga =================
// A malandragem da capoeira em três regras (tudo determinístico, na simulação):
// 1. FINTA — vários golpes ameaçam um golpe (um fantasma dourado completa a ameaça) e mudam no meio.
//    Se, no quadro da finta, o oponente está GUARDANDO, a finta "lê a guarda": o golpe de verdade sai
//    malicioso (versão `ch` dos acertos: não se bloqueia). Se ele está atordoado (no combo), a finta
//    engana do mesmo jeito. Nos dois casos o mestre ganha uma CONTA de malícia.
// 2. ESQUIVA — a negativa, a vingativa e o aú contam quando um golpe (ou projétil) de verdade passa
//    por eles nos quadros invulneráveis: +1 conta, e a vingativa/negativa que sai dela é maliciosa.
// 3. MALÍCIA CHEIA — com 3 contas (as contas douradas acima da cabeça brilham), o próximo especial
//    gasta as três e sai malicioso.
// As contas valem só no round em que foram ganhas.
const CP_MAL_MAX = 3;
function cpMalN(M, F) { return F.cpMalR === M.round ? (F.cpMal | 0) : 0; }
function cpMalSet(M, F, n, why) {
  const was = cpMalN(M, F), v = clamp(n, 0, CP_MAL_MAX);
  F.cpMal = v; F.cpMalR = M.round;
  if (v !== was) emit(M, 'cpConta', F, { n: v, was, why });
}
function cpGuarding(O) { return O.st === 'block' || O.st === 'blockstun' || isBlocking(O); }
// o golpe sai malicioso: os acertos com `ch` passam a valer a versão maliciosa
function cpMalicioso(M, F, why) {
  if (F.chargeLv === 2) return;
  F.chargeLv = 2;
  emit(M, 'cpMalicia', F, { why, mv: F.mv });
}
// especial com malícia cheia: no 1º quadro gasta as três contas
function cpMalCheia(M, F, f) {
  if (f !== 1 || cpMalN(M, F) < CP_MAL_MAX) return;
  cpMalSet(M, F, 0, 'gasta');
  cpMalicioso(M, F, 'cheia');
}
// finta no quadro `at`: `ghost` é a pose do golpe ameaçado (o fantasma dourado que a apresentação desenha)
function cpFinta(M, F, O, f, at, ghost) {
  if (f !== at) return;
  const how = cpGuarding(O) ? 'guarda' : (O.st === 'hitstun' || O.st === 'juggle') ? 'combo' : 'livre';
  emit(M, 'cpFinta', F, { ghost, how, mv: F.mv });
  if (how === 'livre') return;
  if (how === 'guarda') cpMalicioso(M, F, 'leitura');
  cpMalSet(M, F, cpMalN(M, F) + 1, how);
}
// um golpe (ou projétil) do oponente passaria pelo corpo do mestre agora?
function cpThreat(M, F, O) {
  const mv = moveOf(F);
  if (!mv) return false;
  const mine = mv.hurt[Math.min(F.mf, mv.total - 1)].map(b => worldBox(F, b));
  const touches = b => mine.some(h => overlapBox(b, h));
  if (O.st === 'attack' && O.mv) {
    const om = moveOf(O);
    for (const h of om.hits) {
      if (O.hitMask & (1 << h.idx)) continue;
      const k = O.mf - h.f;
      if (k < -1 || k >= h.n) continue;
      for (const b of h.boxes[Math.max(0, k)]) if (touches(worldBox(O, b))) return true;
    }
  }
  for (const P of M.projectiles) if (!P.dead && P.owner === O.slot && touches(projBox(P))) return true;
  return false;
}
// esquiva de verdade nos quadros [a, b]: +1 conta (uma vez por golpe); `mal` torna o golpe malicioso
function cpEsquiva(M, F, O, f, a, b, mal) {
  if (f < a || f > b || F.cpDodgeAt === F.mvAt || !cpThreat(M, F, O)) return;
  F.cpDodgeAt = F.mvAt;
  emit(M, 'cpEsquiva', F, { mv: F.mv });
  cpMalSet(M, F, cpMalN(M, F) + 1, 'esquiva');
  if (mal) cpMalicioso(M, F, 'esquiva');
}
// segura o oponente atordoado num ponto relativo ao mestre (dx à frente, y absoluto); devolve se segurou
function cpHoldO(F, O, dx, y) {
  if (O.st !== 'hitstun' && O.st !== 'juggle') return false;
  const lim = ARENA.half - ARENA.wallPad;
  O.x = clamp(F.x + F.face * dx, -lim, lim);
  O.y = Math.min(0, y);
  O.vx = 0;
  O.vy = O.y < 0 ? -statsOf(O).gravity * O.grav * DT : 0;
  O.sf = 0;
  return true;
}
// leva o próprio mestre até um ponto (no ar, contra a gravidade)
function cpSteerF(F, x, y) {
  const g = statsOf(F).gravity * F.grav;
  F.vx = (x - F.x) / DT;
  F.vy = (Math.min(0, y) - F.y) / DT - g * DT;
}
// acerto aplicado pelo roteiro (agarrões da tesoura): dados de golpe completos, sem caixa
function cpScriptHit(M, F, O, h, idx) {
  const hit = Object.assign({}, HIT_DEFAULTS, h, { idx });
  if (hit.g === null) hit.g = Math.round(hit.dmg * 0.4);
  if (!hit.akb) hit.akb = [hit.kb[0], Math.min(hit.kb[1], -380)];
  if (F.hitMask & (1 << idx)) return;
  applyContact(M, F, O, hit, [O.x, O.y - 70], null);
}

MOVES.capoeira = {
  // ginga cruzada: a palma da mão da frente sai curta, do próprio balanço da ginga
  L1: {
    name: 'Ginga Cruzada', s: 4, a: 3, r: 10,
    anim: [[0, 'ready'], [2, 'cpPalmW', 'o'], [4, { p: 'cpPalm', gh: 0.4 }, 'snap'], [7, 'cpPalm'], [11, { p: 'cpPalm', hip: [4, -72], hF: [44, 4] }, 'o'], [17, 'ready', 'sine']],
    vel: [[0, 0], [1, 500], [4, 260], [6, 0]],
    hits: [{ f: 4, n: 3, seg: CP_HAND, pad: 15, dmg: 37, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'high', fx: 'ginga', sfx: 'L' }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [4, 14],
  },
  // galopante: a mão de trás vem aberta, de fora para dentro, na orelha
  L2: {
    name: 'Galopante', s: 6, a: 3, r: 12,
    anim: [[0, 'cpPalm'], [3, { p: 'cpSlapW', gh: 0.3 }, 'o'], [6, { p: 'cpSlap', gh: 0.6 }, 'snap'], [9, 'cpSlap'], [15, { p: 'cpSlap', hB: [40, 8] }, 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 160], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CP_HANDB, pad: 17, dmg: 39, stun: 21, bstun: 12, kb: [220, 0], stop: 5, h: 'high', fx: 'ginga', sfx: 'K' }],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 16],
  },
  // cabeçada: o tronco inteiro mergulha e a testa bate no peito
  L3: {
    name: 'Cabeçada', s: 7, a: 4, r: 15,
    anim: [[0, 'cpSlap'], [3, { p: 'cpHeadW', gh: 0.3 }, 'o'], [7, { p: 'cpHead', gh: 0.8 }, 'snap'], [11, { p: 'cpHead', gh: 0.3 }], [17, { p: 'cpHead', hip: [8, -70], ln: 24, hd: -6 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [8, 80], [11, 0]],
    hits: [{ f: 7, n: 4, seg: CP_HEAD, pad: 22, dmg: 48, stun: 23, bstun: 13, kb: [380, -60], stop: 6, h: 'high', fx: 'gingaBig', sfx: 'H', big: 1 }],
    ev: [[3, 'cpSand']],
    cancel: ['S', 'X'], cw: [7, 20],
  },
  // meia-lua de compasso: as mãos vão ao chão, o corpo gira e a perna de trás varre na altura da cabeça
  // (segure para carregar)
  H: {
    name: 'Meia-Lua de Compasso', s: 13, a: 5, r: 22,
    anim: [
      [0, 'ready'], [5, { p: 'cpCompassW', turn: 0.1 }, 'o'], [9, { p: 'cpCompassDown', turn: 0.55, glow: 0.4 }, 'i2'],
      [13, { p: 'cpCompass', turn: 1, gh: 0.9, glow: 0.8 }, 'snap'], [18, { p: 'cpCompass', turn: 1, fB: [-72, -126], gh: 0.6 }],
      [24, { p: 'cpCompassEnd', turn: 1.55, gh: 0.2, glow: 0 }, 'o'], [40, { p: 'ready', turn: 2, gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [9, 0], [12, 220], [17, 60], [20, 0]],
    charge: { at: 9, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 13, n: 5, seg: CP_LEGB, pad: 20, dmg: 86, stun: 25, bstun: 16, kb: [380, -90], stop: 7, h: 'high', fx: 'gingaBig', sfx: 'H', g: 34, big: 1,
      ch: { dmg: 118, gbreak: true, kb: [640, -520], stop: 11, g: 100, big: 2, fx: 'gingaHuge' },
    }],
    ev: [[9, 'cpSand'], [13, 'cpArcB']],
    cancel: ['S', 'X'], cw: [13, 28],
  },
  // bênção: chute frontal com a sola, empurrando o oponente (quica na parede)
  HF: {
    name: 'Bênção', s: 11, a: 5, r: 20,
    anim: [[0, 'ready'], [6, { p: 'cpBencaoW', glow: 0.5 }, 'o'], [11, { p: 'cpBencao', gh: 1 }, 'snap'], [16, 'cpBencao'], [22, { p: 'cpBencao', hip: [12, -78], fF: [70, -30], gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [6, 0], [8, 780], [14, 420], [18, 0]],
    hits: [{ f: 11, n: 5, seg: CP_LEGF, pad: 18, dmg: 80, stun: 26, bstun: 16, kb: [840, -140], stop: 8, wb: true, h: 'mid', fx: 'gingaBig', sfx: 'H', big: 1 }],
    ev: [[9, 'cpSand']],
    cancel: ['S', 'X'], cw: [11, 26],
  },
  // armada: o corpo gira inteiro e a perna de trás sobe por fora, levantando o oponente (pule para perseguir)
  HU: {
    name: 'Armada', s: 10, a: 5, r: 22,
    anim: [
      [0, 'ready'], [4, { p: 'cpArmadaW', turn: 0.15 }, 'o'], [7, { p: 'cpArmadaMid', turn: 0.6, gh: 0.4 }, 'i2'],
      [10, { p: 'cpArmada', turn: 1, gh: 0.9, glow: 0.6 }, 'snap'], [14, { p: 'cpArmada', turn: 1, fB: [-54, -150], gh: 0.6 }],
      [20, { p: 'cpArmadaW', turn: 1.6, fB: [-30, -40], gh: 0.2, glow: 0 }, 'o'], [37, { p: 'ready', turn: 2, gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [6, 120], [10, 60], [13, 0]],
    hits: [{ f: 10, n: 5, seg: CP_LEGB, pad: 22, dmg: 64, stun: 30, bstun: 14, kb: [70, -1160], stop: 7, h: 'mid', fx: 'gingaBig', sfx: 'H', big: 1, jp: 0 }],
    ev: [[7, 'cpSpin'], [10, 'cpArcB']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  // martelo: chute semicircular com a perna da frente
  K: {
    name: 'Martelo', s: 6, a: 4, r: 12,
    anim: [[0, 'ready'], [3, 'cpMarteloW', 'o'], [6, { p: 'cpMartelo', gh: 0.6 }, 'snap'], [10, 'cpMartelo'], [14, { p: 'cpMartelo', fF: [60, -40] }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [5, 200], [8, 0]],
    hits: [{ f: 6, n: 4, seg: CP_LEGF, pad: 20, dmg: 60, stun: 19, bstun: 13, kb: [340, 0], stop: 6, h: 'high', fx: 'ginga', sfx: 'K' }],
    ev: [[6, 'cpArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [6, 17],
  },
  // rasteira: agacha com a mão no chão e a perna da frente varre a base do oponente
  KD: {
    name: 'Rasteira', s: 7, a: 5, r: 18,
    anim: [[0, 'ready'], [3, 'cpRasteiraW', 'o'], [7, { p: 'cpRasteira', gh: 0.6 }, 'snap'], [12, 'cpRasteira'], [19, { p: 'cpRasteiraW', fF: [50, 0] }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [7, 140], [9, 0]],
    hits: [{ f: 7, n: 5, seg: CP_LEGF, pad: 18, dmg: 58, stun: 20, bstun: 12, kb: [220, 0], kd: true, stop: 6, h: 'low', fx: 'rasteira', sfx: 'K' }],
    ev: [[7, 'cpSweep']],
    cancel: ['S', 'X'], cw: [7, 20],
  },
  // finta de martelo: a perna da frente sobe como martelo (o fantasma dourado completa o chute), desce,
  // o corpo se esquiva para trás e a queixada vem de fora para dentro. Lê a guarda: contra quem está
  // guardando, a queixada sai maliciosa (não se bloqueia) e levanta o oponente pelo queixo.
  SN: {
    name: 'Finta de Martelo', s: 15, a: 5, r: 20, special: true,
    anim: [
      [0, 'ready'], [4, { p: 'cpMarteloW', gh: 0.3 }, 'o'], [8, { p: 'cpMarteloW', fF: [52, -74], ln: -10, glow: 0.4 }, 'o'],
      [11, { p: 'cpQueixadaW', hip: [-20, -70], ln: -16, gh: 0.6 }, 'snap'], [15, { p: 'cpQueixada', gh: 0.9, glow: 0.8 }, 'snap'],
      [20, { p: 'cpQueixada', fF: [40, -140], gh: 0.4 }], [27, { p: 'cpQueixadaW', hip: [-6, -76], gh: 0, glow: 0 }, 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [4, 80], [8, 0], [10, -120], [11, 0], [12, 820], [17, 200], [20, 0]],
    script(M, F, O, f) { cpMalCheia(M, F, f); cpFinta(M, F, O, f, 8, { p: 'cpMartelo' }); },
    hits: [{
      f: 15, n: 5, seg: CP_LEGF, pad: 22, dmg: 70, stun: 26, bstun: 14, kb: [440, -120], stop: 7, h: 'high', fx: 'gingaBig', sfx: 'H', big: 1,
      ch: { unblock: true, dmg: 86, stun: 36, kb: [260, -820], akb: [260, -820], stop: 10, big: 2, fx: 'malicia' },
    }],
    ev: [[4, 'cpArc'], [11, 'cpDodge'], [15, 'cpArc']],
    cancel: ['X'], cw: [15, 28],
  },
};

AI_DATA.capoeira = {
  plan: 'rush', range: 140, keep: 40, poke: ['LF', 'L1', 'K', 'KF', 'KD'], mid: ['SF'], approach: ['SF'],
  antiAir: ['SU', 'HU', 'KU'],
  combos: [['L1', 'L2', 'L3'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['L1', 'L2', 'SN'], ['L1', 'K', 'H'], ['K', 'HU', 'J', 'JK', 'JH']],
  punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['L1', 'L2', 'L3'], ['SN']],
};
