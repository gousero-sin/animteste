// Tiamara: a mecânica A NINHADA. O resto do kit: levi-plus.js (base, direções, etapa 2), levi-special.js (especiais, HD, HB,
// aéreos especiais, supremo), levi-combos.js (os dez combos) e levi-extra.js (IA e cadastro).
//
//  - F.lvtQ: a FILA das cabeças acordadas, [{ k, t, n }], no máximo três. Cada especial acorda a cabeça dele por 540 quadros;
//    a quarta manda dormir a mais antiga. O eco usa a primeira da fila, que vai para o fim.
//  - `lvtBoca` (poder 3D): uma cabeça que saiu para fazer algo. E.N é o pescoço: elos de tamanho FIXO (LVT_ELO). O pescoço
//    não estica: ele SAI das costas dela, elo por elo, e volta (o número de elos muda, o tamanho não).
//    Ela só acerta e só apanha quando está no plano da luta: no fundo e na frente, os golpes passam.
//  - ECO: final de combo, H ou HF que ACERTA faz a próxima da fila morder 14 quadros depois.
//  - `lvtNinho`: o gerente (sem corpo): tempo da fila, lentidão do Sal, veneno, puxão e a armadura do Coral, uma vez por
//    quadro, depois dos dois lutadores. Vive só enquanto há o que contar.
'use strict';

const LVT_SAL = 0, LVT_ABISMO = 1, LVT_VENENO = 2, LVT_TROVAO = 3, LVT_CORAL = 4;
const LVT_MAX = 3, LVT_LIFE = 540, LVT_ECHO = 14, LVT_ELO = 34, LVT_ELOS = 19;
const LVT_ROOT_X = -15, LVT_ROOT_Y = -100, LVT_REACH = 560;
const LVT_SLOW = 0.8, LVT_SLOW_T = 90, LVT_PULL = 50, LVT_PULL_T = 10, LVT_POISON = 24, LVT_POISON_T = 120, LVT_ARMOR_T = 45;
const LVT_ECHO_DMG = 18, LVT_FEAST_DMG = 22, LVT_HEAD_R = 38;
// onde cada cabeça descansa quando está acordada (à frente dela, do chão para cima, profundidade)
const LVT_SPOT = [[-34, -292, -70], [-140, -128, -150], [-124, -236, 78], [40, -312, -100], [-112, -150, 104]];
const LVT_DOWN = new Set(['down', 'koDown']);
const LVT_FAR = new Set(['down', 'ko', 'koDown', 'cine', 'cineVictim', 'grabbed', 'intro', 'victory', 'timeLose']);

const lvtLim = () => ARENA.half - ARENA.wallPad;
const lvtFoe = O => histAt(O, 0) || O;
const lvtSide = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);
const lvtSm = u => { const v = mgClamp(u, 0, 1); return v * v * (3 - 2 * v); };

MOVES.levi = {};

// ---------- estado ----------
function lvtInit(M, F) {
  if (F.lvtQ && F.lvtRound === M.round) return;
  if (F.lvtQ) for (const E of mxOf(M, F.slot)) if (E.kind.startsWith('lvt') && E.kind !== 'lvtNinho') mxKill(M, E, 'round');
  F.lvtRound = M.round;
  F.lvtQ = []; F.lvtSer = 0;
  F.lvtSalt = 0; F.lvtPoison = 0; F.lvtPull = 0; F.lvtArmor = 0;   // sal, veneno e puxão são efeitos DELA no rival
  F.lvtFell = 0; F.lvtHung = 0; F.lvtStar = 0; F.lvtDir = 0; F.lvtVf = -9; F.lvtVx0 = 0; F.lvtVtx = 0; F.lvtNested = 0;
  if (!F.lvtCnt) F.lvtCnt = { wake: 0, echo: 0, echoHit: 0, feast: 0, nest: 0, hurt: 0 };
}
const lvtQueue = F => (F.lvtQ ? F.lvtQ.map(q => q.k) : []);
const lvtIsAwake = (F, k) => !!F.lvtQ && F.lvtQ.some(q => q.k === k);
function lvtOldest(F, sign) { let b = null; for (const q of F.lvtQ) if (!b || (q.n - b.n) * sign < 0) b = q; return b; }
function lvtSleep(M, F, k, why) {
  if (!lvtIsAwake(F, k)) return;
  F.lvtQ = F.lvtQ.filter(q => q.k !== k);
  emit(M, 'lvtSleep', F, { k, why, px: F.x, py: F.y - 120 });
}
// acorda (ou renova) a cabeça k: vai para o fim da fila
function lvtWake(M, F, k) {
  lvtInit(M, F);
  const was = lvtIsAwake(F, k);
  if (!was && F.lvtQ.length >= LVT_MAX) lvtSleep(M, F, lvtOldest(F, 1).k, 'cheia');
  F.lvtQ = F.lvtQ.filter(q => q.k !== k).concat([{ k, t: LVT_LIFE, n: ++F.lvtSer }]);
  F.lvtCnt.wake++;
  lvtEnsure(M, F, M.fighters[1 - F.slot]);
  emit(M, 'lvtWake', F, { k, was, px: F.x, py: F.y - 140 });
}
const lvtNeeds = F => F.lvtQ.length > 0 || F.lvtSalt > 0 || F.lvtPoison > 0 || F.lvtPull > 0 || F.lvtArmor > 0;

function lvtEnsure(M, F, O) {
  if (lvtNeeds(F) && !mxFirst(M, F.slot, 'lvtNinho')) mxSpawn(M, F, O, 'lvtNinho');
}

// ---------- os efeitos de cada cabeça ----------
function lvtEffect(M, F, O, k) {
  lvtInit(M, F);
  if (k === LVT_SAL) F.lvtSalt = LVT_SLOW_T;
  else if (k === LVT_ABISMO) F.lvtPull = LVT_PULL_T;
  else if (k === LVT_VENENO) F.lvtPoison = LVT_POISON_T;
  else if (k === LVT_CORAL) F.lvtArmor = LVT_ARMOR_T;
  lvtEnsure(M, F, O);
  emit(M, 'lvtEffect', F, { k, target: O.slot, px: O.x, py: O.y - 100 });
}
// o acerto de uma mordida de eco da cabeça k (o Trovão atordoa 8 quadros a mais)
const lvtHitOf = k => ({ dmg: LVT_ECHO_DMG, stun: 20 + (k === LVT_TROVAO ? 8 : 0), fx: 'lvtBite' + k });

mxDefine('lvtNinho', {
  life: 1e9, limit: 1,
  step(M, F, O, E) {
    E.x = F.x; E.y = F.y - 100;
    lvtInit(M, F);
    for (const q of F.lvtQ.slice()) if (--q.t <= 0) lvtSleep(M, F, q.k, 'tempo');
    if (F.lvtArmor > 0) F.lvtArmor--;
    const fight = M.phase === 'fight';
    if (F.lvtSalt > 0) {
      F.lvtSalt--;
      O.moveK = O.moveT > 0 ? Math.min(O.moveK, LVT_SLOW) : LVT_SLOW; O.moveT = Math.max(O.moveT, 3);
    }
    if (F.lvtPull > 0) {
      F.lvtPull--;
      const dx = F.x - O.x, d = Math.abs(dx);
      if (fight && d > 74 && !(O.inv > 0)) O.x = mgClamp(O.x + lvtSide(dx, 1) * Math.min(LVT_PULL / LVT_PULL_T, d - 74), -lvtLim(), lvtLim());
    }
    if (F.lvtPoison > 0) {
      F.lvtPoison--;
      if (fight && F.lvtPoison % (LVT_POISON_T / LVT_POISON) === 0 && O.hp > 1) O.hp -= 1;
      if (F.lvtPoison % 24 === 0) emit(M, 'lvtDrip', F, { target: O.slot, px: O.x, py: O.y - 110 });
    }
    // cair no chão manda dormir a mais nova
    const down = LVT_DOWN.has(F.st);
    if (down && !F.lvtFell && F.lvtQ.length) lvtSleep(M, F, lvtOldest(F, -1).k, 'queda');
    F.lvtFell = down ? 1 : 0;
    if (!lvtNeeds(F)) mxKill(M, E, 'fim');
  },
});

// ---------- o pescoço ----------
const lvtRoot = F => [F.x + F.face * LVT_ROOT_X, F.y + LVT_ROOT_Y, 0];
const lvtSpot = (F, k) => { const s = LVT_SPOT[k]; return [F.x + F.face * s[0], Math.min(-20, F.y + s[1]), s[2]]; };
// O pescoço é uma curva só, de Bézier: sai da lombar para cima e para o lado da cabeça e chega nela por trás. Os dois
// punhos da curva ATRASAM (H), e é esse atraso que dá o chicote. Os nós ficam a cada LVT_ELO de arco, contados da cabeça
// para trás: a cabeça avança e mais pescoço sai das costas, sem esticar e sem dar nó.
const lvtLean = (root, head) => mgClamp((head[0] - root[0]) / 90, -1, 1);
function lvtGrip(root, head, side) {
  const q = mxDist3(root, head), d = q * mgClamp(q / 230, 0.45, 1), hi = mgClamp((-20 - head[1]) / 110, 0, 1), up = 0.2 + 0.14 * hi;
  return [
    [root[0] - side * d * 0.12, root[1] - d * up, root[2] + (head[2] - root[2]) * 0.85],
    [head[0] - side * d * 0.36, head[1] - d * 0.16 * (2 * hi - 1), head[2] + mgClamp(head[2] / 60, -1, 1) * d * 0.1],
  ];
}
const lvtBez = (a, b, c, d, t) => {
  const v = 1 - t, A = v * v * v, B = 3 * v * v * t, C = 3 * v * t * t, D = t * t * t;
  return [a[0] * A + b[0] * B + c[0] * C + d[0] * D, a[1] * A + b[1] * B + c[1] * C + d[1] * D, a[2] * A + b[2] * B + c[2] * C + d[2] * D];
};
// nós a cada LVT_ELO por uma lista de pontos que vai da cabeça à raiz (o último elo é o que ainda está saindo)
function lvtBeads(Q, root) {
  const N = [Q[0]];
  let last = Q[0];
  for (let i = 1; i < Q.length && N.length < LVT_ELOS + 8; i++) {
    let q = mxDist3(Q[i], last);
    while (q >= LVT_ELO) { last = mxLerp3(last, Q[i], LVT_ELO / q); N.push(last); q = mxDist3(Q[i], last); }
  }
  if (mxDist3(last, root) < LVT_ELO * 0.07 && N.length > 3) N.pop();
  N.push(root);
  return N.reverse();
}
const LVT_BEZ_N = 15;
function lvtThread(root, head, H) {
  const Q = [];
  for (let i = LVT_BEZ_N; i >= 0; i--) Q.push(lvtBez(root, H[0], H[1], head, i / LVT_BEZ_N));
  return lvtBeads(Q, root);
}
// um quadro dos punhos: o de perto da cabeça vai junto com ela (m = quanto ela andou) e os dois seguem o lugar certo com
// atraso, sem encurtar: punho curto é curva seca
function lvtArm(p, h, g) { const a = mxDist3(p, h), b = mxDist3(p, g); return a < 1 ? g : mxLerp3(p, h, b / a); }
function lvtSway(H, G, root, head, m) {
  if (!H) return G;
  const k = mgClamp(1 - (mxDist3(root, head) - 70) / 260, 0.46, 0.9);          // perto dela o pescoço é curto e responde na hora
  return [lvtArm(root, mxLerp3(H[0], G[0], k), G[0]), lvtArm(head, mxLerp3([H[1][0] + m[0], H[1][1] + m[1], H[1][2] + m[2]], G[1], k), G[1])];
}

// ---------- uma cabeça em ação ----------
// caminho: [[quadro, [x, y, z], forma], ...]; forma 's' suave (padrão), 'i' acelera (bote), 'o' freia
function lvtAlong(K, t) {
  if (t <= K[0][0]) return K[0][1].slice();
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) {
    const u = (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]), e = K[i][2];
    return mxLerp3(K[i - 1][1], K[i][1], e === 'i' ? u * u : e === 'o' ? 1 - (1 - u) * (1 - u) : lvtSm(u));
  }
  return K[K.length - 1][1].slice();
}
function lvtMorde(M, F, O, k, mode, delay = 0, o = {}) {
  lvtInit(M, F);
  // a mesma cabeça já estava fora: continua de onde está
  let from = null;
  for (const E of mxOf(M, F.slot, 'lvtBoca')) if (E.c === k) { from = E; mxKill(M, E, 'troca'); }
  return mxSpawn(M, F, O, 'lvtBoca', Object.assign({ k, mode, delay, H: from && from.H }, o));
}
// o alvo da mordida, sempre ao alcance do pescoço
function lvtAim(F, x, y) {
  const r = lvtRoot(F), dx = x - r[0], dy = y - r[1], d = mgHypot(dx, dy);
  const k = d > LVT_REACH ? LVT_REACH / d : 1, lim = lvtLim() + 30;
  return [mgClamp(r[0] + dx * k, -lim, lim), Math.min(-24, r[1] + dy * k), 0];
}
const LVT_BITES = {
  // eco: recua no fundo (ou na frente), mira, e corta o plano no quadro 14
  eco: { T: LVT_ECHO, on: 3, lock: 14, hold: 4, out: 14 },
  // Ninhada Faminta: a mesma mordida, em sequência
  fome: { T: 14, on: 3, lock: 12, hold: 5, out: 14 },
  // Colo de Mãe: a resposta, curta
  resposta: { T: 8, on: 3, lock: 7, hold: 5, out: 14 },
};
function lvtBiteStep(M, F, O, E) {
  const B = LVT_BITES[E.mode], t = E.t - E.delay, T = B.T;
  if (t <= 0) { E.goal = lvtSpot(F, E.c); return; }
  if (t <= B.lock) {
    // mira onde o rival vai estar no quadro da mordida
    const Q = O, lead = (T - t) * DT * 0.7;
    const y = Q.y < -6 ? Math.min(-40, Q.y - 84 + Q.vy * lead * 0.7) : -96, a = lvtAim(F, Q.x + Q.vx * lead, y);
    E.tx = a[0]; E.ty = a[1];
    if (t === 4) emit(M, 'lvtWarn', F, { k: E.c, mode: E.mode, px: E.tx, py: E.ty, n: T - 4 });
  }
  const s = lvtSpot(F, E.c), d = lvtSide(E.tx - F.x, F.face), z = s[2], up = -34;
  if (t <= T) {
    // recua, abre a boca, dá o bote pela profundidade dela
    const back = [s[0] - d * 30, s[1] + up, z * 1.25], mid = [E.tx - d * 70, E.ty - 70, z * 0.9], w = Math.max(2, Math.round(T * 0.42));
    E.goal = lvtAlong([[0, s], [w, back, 'o'], [T - 3, mid, 'i'], [T, [E.tx, E.ty, 0], 'o']], t);
    E.jaw = lvtSm((t - w * 0.5) / (T * 0.4));
  } else if (t <= T + B.hold) { E.goal = [E.tx + d * 6, E.ty + (t - T) * 2, 0]; E.jaw = Math.max(0.06, E.jaw - 0.42); } else {
    const u = lvtSm((t - T - B.hold) / B.out); E.jaw = 0.05;
    E.goal = mxLerp3([E.tx + d * 6, E.ty + B.hold * 2, 0], s, u); E.goal[2] = z * Math.min(1, u * 1.6);
  }
  E.on = t >= T && t < T + B.on; E.near = t >= T - 1 && t <= T + B.hold;
  E.vx = d * 2;
  if (t >= T + B.hold + B.out) mxKill(M, E, 'fim');
}

// os especiais escrevem o próprio passo em LVT_MODES (levi-special.js)
const LVT_MODES = { eco: lvtBiteStep, fome: lvtBiteStep, resposta: lvtBiteStep };

// o rival acertou a cabeça? só conta com ela no plano da luta
function lvtHeadStruck(E, O) {
  if (E.safe || E.abort || E.z > MX_SLAB || E.z < -MX_SLAB || O.st !== 'attack' || !O.mv) return false;
  const ball = [[E.x, E.y, E.x, E.y, LVT_HEAD_R - 6]];
  for (const h of moveOf(O).hits || []) {
    const k = O.mf - h.f;
    if (k < 0 || k >= h.n || !h.boxes) continue;
    if (mxSliceHit(ball, h.boxes[k].map(b => worldBox(O, b)))) return true;
  }
  return false;
}
// recolhe: a cabeça volta para as costas sem morder
function lvtAbort(E) { E.abort = 1; E.at = E.t; E.on = false; E.from = [E.x, E.y, E.z]; }

mxDefine('lvtBoca', {
  life: 260, hits: 1,
  hit: { dmg: LVT_ECHO_DMG, stun: 20, bstun: 12, kb: [90, 0], akb: [70, -320], stop: 6, h: 'mid', fx: 'lvtBite0', sfx: 'lvtBite', chip: 2 },
  init(M, F, O, E, o) {
    const s = lvtSpot(F, o.k);
    Object.assign(E, { c: o.k, mode: o.mode, delay: o.delay || 0, last: o.last ? 1 : 0, jaw: 0, on: false, near: false, safe: 0, abort: 0, at: 0, from: null, tx: O.x, ty: -96, spit: 0, dir: F.face, goal: s });
    const r = lvtRoot(F);
    E.H = o.H || lvtGrip(r, s, lvtLean(r, s));
    E.N = lvtThread(r, s, E.H);
    E.x = s[0]; E.y = s[1]; E.z = s[2];
  },
  step(M, F, O, E) {
    const hurt = MX_HURT.has(F.st);
    if (hurt && !E.on && !E.abort && !E.near && !E.free) lvtAbort(E);
    if (E.abort) {
      const u = (E.t - E.at) / 14;
      E.goal = mxLerp3(E.from, lvtSpot(F, E.c), lvtSm(u)); E.jaw *= 0.7; E.on = false;
      if (u >= 1) { mxKill(M, E, 'recolhida'); return; }
    } else LVT_MODES[E.mode](M, F, O, E);
    if (E.dead) return;
    const g = E.goal, r = lvtRoot(F);
    if (!E.trail) { E.H = lvtSway(E.H, lvtGrip(r, g, lvtLean(r, g)), r, g, [g[0] - E.x, g[1] - E.y, g[2] - E.z]); E.N = lvtThread(r, g, E.H); }
    E.x = g[0]; E.y = g[1]; E.z = g[2];
    if (lvtHeadStruck(E, O)) {
      F.lvtCnt.hurt++;
      lvtSleep(M, F, E.c, 'apanhou');
      emit(M, 'lvtHeadHurt', F, { k: E.c, px: E.x, py: E.y, dir: lvtSide(E.x - O.x, 1) });
      M.hitstop = Math.max(M.hitstop, 4);
      lvtAbort(E);
    }
  },
  active: E => E.on && !E.abort,
  slice: E => mxSliceSphere([E.x, E.y, E.z], E.mode === 'abismo' ? LVT_HEAD_R - 14 : LVT_HEAD_R),
  hitOf(M, F, O, E) {
    const h = lvtHitOf(E.c);
    if (E.mode === 'fome') return E.last ? { dmg: LVT_FEAST_DMG, stun: h.stun + 8, kb: [420, -360], akb: [380, -420], stop: 10, big: 1, fx: h.fx } : { dmg: LVT_FEAST_DMG, stun: h.stun + 10, kb: [20, 0], akb: [10, -260], stop: 6, fx: h.fx };
    if (E.mode === 'resposta') return { dmg: 46, stun: h.stun + 6, kb: [440, -260], akb: [360, -380], stop: 10, big: 1, fx: h.fx };
    return Object.assign(h, LVT_SP_HIT[E.mode]);
  },
  onContact(M, F, O, E, r) {
    E.jaw = 0; E.bit = E.t;
    // a entidade segue viva para o pescoço voltar (sem acertar de novo)
    E.hits = 2; E.cd = 999;
    if (r !== 'hit') return;
    if (E.mode === 'eco') F.lvtCnt.echoHit++;
    lvtEffect(M, F, O, E.c);
  },
});
// troca de campos do acerto dos especiais que mordem (levi-special.js)
const LVT_SP_HIT = {};

// o eco: a primeira da fila morde e vai para o fim
function lvtEcho(M, F, O) {
  if (!F.lvtQ.length || O.hp <= 0) return;
  const busy = new Set(mxOf(M, F.slot, 'lvtBoca').map(E => E.c)), q = F.lvtQ.find(w => !busy.has(w.k)) || F.lvtQ[0];
  F.lvtQ = F.lvtQ.filter(w => w !== q).concat([q]);
  F.lvtCnt.echo++;
  lvtMorde(M, F, O, q.k, 'eco');
  emit(M, 'lvtEcho', F, { k: q.k, target: O.slot, px: F.x, py: F.y - 140 });
}

// ---------- passo por quadro e ganchos ----------
function lvtOnTick(M, F, O) {
  lvtInit(M, F);
  lvtEnsure(M, F, O);
  if (F.y >= pisoY(F)) {
    F.lvtHung = 0;
    if (F.lvtStar) { F.lvtStar = 0; if (!MX_HURT.has(F.st)) mxSpawn(M, F, O, 'lvtEstrela'); }
  }
  if (F.lvtStar && MX_HURT.has(F.st)) F.lvtStar = 0;
}
function lvtOnContact(M, A, D, r, h, p, P) {
  if (P || r !== 'hit' || !h.lvtEco) return;
  lvtInit(M, A);
  lvtEcho(M, A, D);
}
const lvtCanStart = (M, F, id) => id !== 'JS' || !F.lvtHung;
// o Colo de Mãe engole o golpe; a escama do Coral segura um
function lvtAbsorb(M, D, A, h, p, P) {
  if (!D.lvtQ || h.unblock) return false;
  if (D.st === 'attack' && D.mv === 'HB' && D.mf >= LVT_NEST[0] && D.mf <= LVT_NEST[1]) { lvtNestHit(M, D, A, h, p, P); return true; }
  if (D.lvtArmor > 0 && !h.cine && !isBlocking(D) && !D.armorT) { D.lvtArmor = 0; D.armorT = 1; }
  return false;
}
function lvtOnDefend(M, D, A, r) {
  if (r !== 'armor') return;
  const mv = D.st === 'attack' ? moveOf(D) : null;
  if (!(mv && mv.armor && D.mf >= mv.armor[0] && D.mf <= mv.armor[1])) D.armorT = 0;
}
Object.assign(LVT_DEF, {
  onTick: lvtOnTick, onContact: lvtOnContact, canStart: lvtCanStart, absorbHit: lvtAbsorb, onDefend: lvtOnDefend,
});

// ---------- ajudas dos roteiros ----------
const LVT_HELD = new Set(['hitstun', 'juggle']);
const lvtCanHold = (F, O) => (F.hitMask & 1) && LVT_HELD.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
const lvtFloat = O => (O.slot === 1 ? -statsOf(O).gravity * O.grav * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT : 0);
const lvtFree = O => { O.noPush = 0; };
// segura o rival numa posição relativa a ela (dx à frente, y do mundo ou null para deixar a altura dele)
function lvtHold(F, O, dx, y, k) {
  if (!lvtCanHold(F, O)) return false;
  const Q = lvtFoe(O), lim = lvtLim();
  O.x = Q.x + (mgClamp(F.x + F.face * dx, -lim, lim) - Q.x) * k; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (y !== null && O.st === 'juggle') { O.y = Math.min(pisoY(O) - 3, Q.y + (y - Q.y) * k); O.vy = lvtFloat(O); }
  return true;
}
// segura de f0 a f1 a `gap` dela (as pausas entre os tempos do combo)
function lvtKeep(F, O, f, f0, f1, gap, k, y = -24) { if (f < f0 || f > f1) return; lvtHold(F, O, gap, y, k || 0.35); if (f === f1) lvtFree(O); }
// leva o corpo dela a (x, y) no fim do quadro (a gravidade que o integrate soma já sai descontada)
function lvtGo(F, x, y) {
  F.vx = (x - F.x) / DT;
  F.vy = (Math.min(0, y) - F.y) / DT - (y < 0 || F.y < 0 ? statsOf(F).gravity * F.grav * DT : 0);
}
// troca de lado, de f0 a f1, num arco de altura `peak` (0 = dá a volta andando); na parede fica do lado de cá
function lvtCross(M, F, O, f, f0, f1, gap, peak) {
  if (f < f0 || f > f1) return;
  const lim = lvtLim();
  if (f === f0 || F.lvtVf !== f - 1) {
    const Q = lvtFoe(O), side = lvtSide(Q.x - F.x, F.face);
    let tx = Q.x + side * gap;
    if (Math.abs(tx) > lim) tx = Q.x - side * gap;
    F.lvtVx0 = F.x; F.lvtVtx = mgClamp(tx, -lim, lim);
  }
  F.lvtVf = f;
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  lvtGo(F, F.lvtVx0 + (F.lvtVtx - F.lvtVx0) * lvtSm(u), -peak * 4 * u * (1 - u));
  if (f === f1) F.face = lvtSide(lvtFoe(O).x - F.x, -F.face);
}
