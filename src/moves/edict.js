// Golpes da Magistrada dos Éditos (dados) — a base: a tala, a ponta preta, a vara de fogo, a estocada, o chifre, os chutes e
// os aéreos. Os outros ficam em edict-plus.js (direções e aéreos com ↓), edict-special.js (especiais, Sentença, supremo e
// IA) e edict-combos.js (sequências e combos fluidos).
//
// MECÂNICA DE ASSINATURA — OS ÉDITOS. Tudo é estado da simulação (determinístico, igual dos dois lados):
//  - ATOS: cada lutador tem um último ato (F.edtAct[slot] = { cat, at }), que vale por EDT_ACT_MEM quadros. Sete categorias:
//    PULO, DASH, GUARDA, LEVE, CHUTE, PESADO, ESPECIAL. O supremo não é ato; aparar não é guarda; subir por impulso dentro
//    de um golpe não é pulo. Os atos são lidos por COMPARAÇÃO DE ESTADO no onTick dela (nunca por M.events), os golpes dela
//    no onStart e a guarda no contato.
//  - PROCLAMAR: ↓ + especial (SD) proíbe a categoria do último ato do oponente; ← + especial (SB) a do último ato dela.
//    A lei entra no quadro 18. Vigoram no máximo EDT_MAX; um terceiro derruba o mais antigo; repetir a categoria renova.
//  - A LEI VALE PARA OS DOIS. O oponente que infringe paga EDT_FINE + EDT_FINE_K por Auto que já tem, passa 10 de barra
//    para ela e ganha um Auto (até 3). Ela que infringe paga EDT_SELF_FINE, dá 12 de barra ao oponente e o édito cai.
//    A multa nunca nocauteia nem interrompe nada. Uma multa por sequência de golpes; pulo, dash e guarda têm recarga.
//  - O QUE DERRUBA UM ÉDITO: o tempo (EDT_TIME), o desacato (cada ponto de dano que ela leva tira um de autoridade) e a
//    infração dela mesma. Round novo zera tudo.
//  - SENTENÇA (↓ + pesado, edict-special.js): cobra os Autos. Com 3, é a Pena Máxima: não se bloqueia.
'use strict';

const EDT_ACT_MEM = 150;        // quadros em que o último ato vale como flagrante
const EDT_MAX = 2;              // éditos em vigor ao mesmo tempo (por magistrada)
const EDT_TIME = 480;           // duração de um édito
const EDT_AUTH = 150;           // autoridade: dano que ela aguenta antes de o édito cair por desacato
const EDT_FINE = 30, EDT_FINE_K = 12;   // multa do oponente: base e por Auto que ele já tem
const EDT_SELF_FINE = 45;       // multa dela quando quebra a própria lei
const EDT_FINE_CD = 45;         // recarga da multa de pulo, dash e guarda (por lutador e categoria)
const EDT_METER = 10, EDT_SELF_METER = 12;
const EDT_AUTOS_MAX = 3;
const EDT_SENT_BASE = 58, EDT_SENT_K = 34;  // Sentença: dano base e por Auto
const EDT_X_K = 14;             // supremo: dano por Auto
const EDT_PROCLAIM_F = 18;      // quadro em que a lei entra em vigor
const EDT_CATS = ['PULO', 'DASH', 'GUARDA', 'LEVE', 'CHUTE', 'PESADO', 'ESPECIAL'];
const EDT_CAT_MOVE = { L: 'LEVE', K: 'CHUTE', H: 'PESADO', S: 'ESPECIAL' };
// quem está nestes estados não escolheu nada: não paga multa
const EDT_HELD = new Set(['hitstun', 'juggle', 'down', 'getup', 'tech', 'koDown', 'ko', 'cine', 'cineVictim', 'airRecover', 'knockdown']);
const EDT_DASH_ST = new Set(['dash', 'backdash', 'airdash']);
const EDT_AIR_ST = new Set(['air', 'airdash', 'wall']);

const EDT_SLIP = ['sh', 'eF', 'hF'];
const EDT_BACK = ['sh', 'eB', 'hB'];
const EDT_TIP = ['hF', 'tip'];
const EDT_BUTT = ['hF', 'butt'];
const EDT_STAFF = ['butt', 'hF', 'tip'];
const EDT_THRUST = ['sh', 'eF', 'hF', 'tip'];
const EDT_LEG = ['kF', 'fF'];
const EDT_LEG_HIP = ['hip', 'kF', 'fF'];
const EDT_HEEL = ['kB', 'fB'];
const EDT_HEAD = ['neck', 'head'];

const edtLim = () => ARENA.half - ARENA.wallPad;

// categoria de um golpe pelo id (o supremo e golpes sem botão não são atos)
function edtCatOf(id) {
  if (!id || id === 'X' || id === 'JX') return null;
  const m = /^J?([LKHS])/.exec(id);
  return m ? EDT_CAT_MOVE[m[1]] : null;
}

// ---------- estado ----------
function edtInit(M, F, O) {
  if (F.edtRound !== M.round) {
    F.edtRound = M.round;
    F.edtLaws = []; F.edtAct = [null, null]; F.edtSnap = [null, null];
    F.edtFinedStr = [{}, {}]; F.edtFinedAt = [{}, {}]; F.edtSeen = [{}, {}];
    F.edtHp = F.hp; F.edtPend = null; F.edtFines = [0, 0];
  }
  for (const X of [F, O]) if (X && X.edtAutosRound !== M.round) { X.edtAutosRound = M.round; X.edtAutos = 0; }
}
const edtAutosOf = F => (F && F.edtAutosRound !== undefined ? F.edtAutos : 0);
// último ato ainda em flagrante
function edtLastAct(M, F, slot) {
  const a = F.edtAct && F.edtAct[slot];
  return a && M.frame - a.at <= EDT_ACT_MEM ? a : null;
}
// a categoria está proibida por esta magistrada?
function edtLawOf(F, cat) { return F.edtLaws ? F.edtLaws.find(l => l.cat === cat) : null; }
// alguma magistrada em campo proíbe esta categoria? (a IA usa para não pagar multa à toa)
function edtForbids(M, F, cat) {
  for (const X of M.fighters) if (X.char === 'edict' && X.edtRound === M.round && edtLawOf(X, cat)) return true;
  return false;
}
function edtLeft(M, law) { return Math.max(0, law.until - M.frame); }

// ---------- proclamar, revogar ----------
function edtProclaim(M, F, cat, how) {
  const old = edtLawOf(F, cat);
  if (old) {
    old.until = M.frame + EDT_TIME; old.auth = EDT_AUTH; old.at = M.frame;
    emit(M, 'edtProclaim', F, { cat, renew: true, how, n: F.edtLaws.length });
    return;
  }
  if (F.edtLaws.length >= EDT_MAX) {
    const gone = F.edtLaws.shift();
    emit(M, 'edtRevoke', F, { cat: gone.cat, why: 'substituida' });
  }
  F.edtLaws.push({ cat, at: M.frame, until: M.frame + EDT_TIME, auth: EDT_AUTH });
  emit(M, 'edtProclaim', F, { cat, renew: false, how, n: F.edtLaws.length });
}
function edtRevoke(M, F, law, why) {
  const i = F.edtLaws.indexOf(law);
  if (i < 0) return;
  F.edtLaws.splice(i, 1);
  emit(M, 'edtRevoke', F, { cat: law.cat, why });
}

// ---------- atos e multa ----------
// F é a magistrada que observa; X quem agiu. `o.str` = sequência do golpe (uma multa por sequência); `o.mark` = não grava
// como último ato (o próprio golpe que proclama)
function edtNote(M, F, X, cat, o = {}) {
  if (!cat) return;
  const slot = X.slot;
  if (!o.mark) {
    F.edtAct[slot] = { cat, at: M.frame };
    F.edtSeen[slot][cat] = (F.edtSeen[slot][cat] || 0) + 1;
  }
  const law = edtLawOf(F, cat);
  if (!law || (EDT_HELD.has(X.st) && !o.guard)) return;
  if (o.str !== undefined) {
    if (F.edtFinedStr[slot][cat] === o.str) return;
    F.edtFinedStr[slot][cat] = o.str;
  } else {
    const last = F.edtFinedAt[slot][cat];
    if (last !== undefined && M.frame - last < EDT_FINE_CD) return;
    F.edtFinedAt[slot][cat] = M.frame;
  }
  edtFine(M, F, X, law);
}
function edtPay(X, amount) {
  const before = X.hp;
  X.hp = Math.max(1, X.hp - amount);
  const paid = before - X.hp;
  // a multa não conta como dano para a autoridade dela (se quem paga é uma magistrada)
  if (X.edtHp !== undefined) X.edtHp -= paid;
  return paid;
}
function edtFine(M, F, X, law) {
  const O = M.fighters[1 - F.slot];
  if (X === F) {
    const paid = edtPay(F, EDT_SELF_FINE);
    O.meter = Math.min(100, O.meter + EDT_SELF_METER);
    F.edtFines[F.slot]++;
    emit(M, 'edtFine', F, { target: F.slot, fine: EDT_SELF_FINE, paid, cat: law.cat, self: true, autos: 0, px: F.x, py: F.y - 200 });
    edtRevoke(M, F, law, 'propria');
    return;
  }
  const autos = edtAutosOf(X), fine = EDT_FINE + EDT_FINE_K * autos;
  const paid = edtPay(X, fine);
  const take = Math.min(EDT_METER, X.meter);
  X.meter -= take; F.meter = Math.min(100, F.meter + take);
  X.edtAutos = Math.min(EDT_AUTOS_MAX, autos + 1);
  F.edtFines[X.slot]++;
  emit(M, 'edtFine', F, { target: X.slot, fine, paid, cat: law.cat, self: false, autos: X.edtAutos, px: X.x, py: X.y - 200 });
  emit(M, 'edtAuto', F, { target: X.slot, n: X.edtAutos, px: X.x, py: X.y });
}

// atos lidos por comparação com o quadro anterior: pulo, dash e golpes (os do oponente; os dela vêm do onStart)
function edtWatch(M, F, X) {
  const prev = F.edtSnap[X.slot];
  const now = { st: X.st, mvAt: X.mvAt, mv: X.mv, jumps: X.jumps, vy: X.vy };
  F.edtSnap[X.slot] = now;
  if (!prev) return;
  if (X.st !== prev.st) {
    if (X.st === 'prejump') edtNote(M, F, X, 'PULO');
    else if (X.st === 'air' && prev.st === 'wall' && X.vy < 0) edtNote(M, F, X, 'PULO');
    else if (EDT_DASH_ST.has(X.st)) edtNote(M, F, X, 'DASH');
  }
  if (X.st === 'air' && EDT_AIR_ST.has(prev.st) && X.jumps > prev.jumps) edtNote(M, F, X, 'PULO');
  if (X !== F && X.st === 'attack' && X.mv && X.mvAt !== prev.mvAt) edtNote(M, F, X, edtCatOf(X.mv), { str: X.strAt });
}

// ---------- ganchos ----------
function edtOnTick(M, F, O) {
  edtInit(M, F, O);
  // o fim da cinemática dela: os éditos voltam cheios
  const mine = F.edtSnap[F.slot];
  if (mine && mine.st === 'cine' && F.st !== 'cine') for (const l of F.edtLaws) { l.until = M.frame + EDT_TIME; l.auth = EDT_AUTH; }
  edtWatch(M, F, O);
  edtWatch(M, F, F);
  // desacato: o dano que ela levou desde o último quadro (sem contar multa) tira autoridade de todos os éditos dela
  const dmg = F.edtHp - F.hp;
  F.edtHp = F.hp;
  if (dmg > 0) {
    for (const l of F.edtLaws.slice()) {
      l.auth -= dmg;
      if (l.auth <= 0) edtRevoke(M, F, l, 'desacato');
    }
  }
  for (const l of F.edtLaws.slice()) if (M.frame >= l.until) { F.edtLaws.splice(F.edtLaws.indexOf(l), 1); emit(M, 'edtExpire', F, { cat: l.cat }); }
}
function edtOnStart(M, F, O, id, mv) {
  edtInit(M, F, O);
  // o golpe que proclama: lê o flagrante antes de qualquer coisa (o próprio especial não entra na memória)
  if (mv.edtDecree) {
    const a = edtLastAct(M, F, mv.edtDecree === 'self' ? F.slot : O.slot);
    F.edtPend = a ? a.cat : null;
    edtNote(M, F, F, 'ESPECIAL', { str: F.strAt, mark: true });
    return;
  }
  edtNote(M, F, F, edtCatOf(id), { str: F.strAt });
}
// guarda: quem bloqueia um golpe dela (contato) ou ela bloqueando (defesa)
function edtOnContact(M, A, D, r, h, p, P) {
  edtInit(M, A, D);
  if (r === 'block') edtNote(M, A, D, 'GUARDA', { guard: true });
  if (r === 'hit' && h.edtSent) {
    const n = edtAutosOf(D);
    if (n > 0) { D.edtAutos = 0; emit(M, 'edtSentence', A, { target: D.slot, n, max: n >= EDT_AUTOS_MAX, px: D.x, py: D.y - 110 }); }
  }
}
function edtOnDefend(M, D, A, r, h, p, P) {
  edtInit(M, D, A);
  if (r === 'block') edtNote(M, D, D, 'GUARDA', { guard: true });
}
// a Sentença cresce com os Autos; com três, é a Pena Máxima
function edtModHit(M, A, D, h, p, P) {
  edtInit(M, A, D);
  if (!h.edtSent) return h;
  const n = edtAutosOf(D);
  const out = Object.assign({}, h, { dmg: EDT_SENT_BASE + EDT_SENT_K * n });
  if (n >= EDT_AUTOS_MAX) Object.assign(out, { unblock: true, wb: true, big: 2, stop: 14, kb: [980, -300], akb: [980, -320], fx: 'edtVerdict', sfx: 'edtMax' });
  return out;
}
// a proclamação: no quadro 18 a lei entra (ou não havia flagrante)
function edtDecreeStep(M, F, O, f) {
  if (f !== EDT_PROCLAIM_F) return;
  const cat = F.edtPend;
  F.edtPend = null;
  if (!cat) { emit(M, 'edtNoAct', F, { how: moveOf(F).edtDecree }); return; }
  edtProclaim(M, F, cat, moveOf(F).edtDecree);
}
Object.assign(CHAR_DEFS.edict, { onTick: edtOnTick, onStart: edtOnStart, onContact: edtOnContact, onDefend: edtOnDefend, modHit: edtModHit });

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.edict.poses, edtPoses({
  // toque de tala: a mão da frente recua e estala para a frente, a vara inclina junto
  edtTapW: { hip: [-6, -80], ln: -4, hd: -6, hF: [14, 4], hB: [-16, 22], fF: [32, 0], fB: [-34, 0], sa: -84, sg: 108, sb: -1, aux: 1 },
  edtTap: { hip: [10, -76], ln: 12, hd: -4, hF: [60, -14], hB: [-24, 18], fF: [52, 0], fB: [-36, 0], sa: -66, sg: 100, sb: -1, aux: 1 },
  // ponta preta: a vara gira e a ponta de trás vem por baixo
  edtButtW: { hip: [-6, -76], ln: 8, hd: 0, hF: [26, 6], fF: [40, 0], fB: [-40, 0], sa: 206, sg: 120, sb: 54, sbw: 1 },
  edtButt: { hip: [12, -70], ln: 16, hd: -2, hF: [44, -4], fF: [56, 0], fB: [-44, 0], sa: 160, sg: 40, sb: 112, sbw: 1, glow: 0.3 },
  // vara de fogo: sobe por cima da cabeça e desce em arco com a ponta vermelha
  edtOverW: { hip: [-8, -82], ln: -12, hd: -8, hF: [10, -60], fF: [36, 0], fB: [-40, 0], sa: -150, sg: 100, sb: 40, sbw: 1 },
  edtOver: { hip: [14, -62], ln: 32, hd: 4, hF: [56, 18], fF: [58, 0], fB: [-50, 0], sa: 24, sg: 98, sb: 34, sbw: 1, glow: 1 },
  edtOverEnd: { hip: [10, -60], ln: 28, hd: 8, hF: [50, 26], fF: [56, 0], fB: [-50, 0], sa: 34, sg: 98, sb: 34, sbw: 1 },
  // estocada de ofício: a vara recua no ombro e entra reta
  edtThrustW: { hip: [-12, -74], ln: -4, hd: 2, hF: [8, 14], fF: [38, 0], fB: [-44, 0], sa: -6, sg: 128, sb: 56, sbw: 1 },
  edtThrust: { hip: [16, -70], ln: 20, hd: -4, hF: [62, 0], fF: [64, 0], fB: [-46, 0], sa: -4, sg: 92, sb: 30, sbw: 1, glow: 1 },
  // chifre erguido: desce baixo e a vara sobe do chão até o céu
  edtLiftW: { hip: [-4, -58], ln: 22, hd: 6, hF: [40, 26], fF: [44, 0], fB: [-44, 0], sa: 24, sg: 100, sb: 40, sbw: 1 },
  edtLift: { hip: [6, -90], ln: -10, hd: -16, hF: [36, -40], fF: [44, 0], fB: [-30, 0], sa: -72, sg: 60, sb: 30, sbw: 1, glow: 1 },
  // passo de audiência: a sola sobe e entra no peito; a vara de pé, ela não se curva
  edtKickW: { hip: [-6, -86], ln: -6, hd: -4, hF: [30, 8], hB: [-18, 20], fF: [30, -50], fB: [-14, 0], sa: -86, sg: 108, sb: -1, aux: 1 },
  edtKick: { hip: [-10, -84], ln: -20, hd: 2, hF: [24, 10], hB: [-20, 16], fF: [92, -58], fB: [-14, 0], sa: -90, sg: 108, sb: -1, aux: 1 },
  // rasteira da barra: senta e a perna varre rente, a barra da toga junto
  edtSweepW: { hip: [-6, -56], ln: 24, hd: 6, hF: [34, 26], hB: [-18, 24], fF: [38, 0], fB: [-40, 0], sa: -74, sg: 108, sb: -1, aux: 1 },
  edtSweep: { hip: [6, -40], ln: 34, hd: -6, hF: [40, 34], hB: [-26, 18], fF: [104, -4], fB: [-26, 0], sa: -58, sg: 108, sb: -1, aux: 1 },
  // no ar
  edtAirTapW: { hip: [0, -90], ln: -4, hd: 4, hF: [14, 4], hB: [-24, 6], fF: [22, -40], fB: [-10, -22], sa: -70, sg: 100, sb: -1, aux: 1 },
  edtAirTap: { hip: [0, -88], ln: 12, hd: 2, hF: [62, 0], hB: [-28, 10], fF: [24, -40], fB: [-12, -20], sa: -36, sg: 100, sb: -1, aux: 1 },
  edtAirKick: { hip: [0, -88], ln: -16, hd: 6, hF: [22, -6], hB: [-30, 10], fF: [80, -26], fB: [-8, -40], sa: -80, sg: 108, sb: -1, aux: 1 },
  edtAirOverW: { hip: [0, -92], ln: -18, hd: -10, hF: [16, -58], fF: [18, -40], fB: [-12, -24], sa: -150, sg: 100, sb: 40, sbw: 1 },
  edtAirOver: { hip: [0, -88], ln: 28, hd: 12, hF: [50, 30], fF: [12, -28], fB: [-14, -18], sa: 52, sg: 100, sb: 34, sbw: 1, glow: 1 },
}));

MOVES.edict = {
  L1: {
    name: 'Toque de Tala', s: 5, a: 3, r: 10,
    anim: [[0, 'ready'], [3, 'edtTapW', 'o'], [5, { p: 'edtTap', gh: 0.4 }, 'snap'], [8, 'edtTap'], [18, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [6, 0]],
    hits: [{ f: 5, n: 3, seg: EDT_SLIP, pad: 20, dmg: 34, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'high', fx: 'edtSlipHit', sfx: 'edtTap' }],
    ev: [[5, 'edtSlipFlick']],
    cancel: ['L2', 'K', 'HF', 'HU', 'HD', 'S', 'X'], cw: [5, 14],
  },
  L2: {
    name: 'Ponta Preta', s: 6, a: 3, r: 12,
    anim: [[0, 'edtTap'], [3, { p: 'edtButtW', gh: 0.2 }, 'o'], [6, { p: 'edtButt', gh: 0.6 }, 'snap'], [9, 'edtButt'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [7, 0]],
    hits: [{ f: 6, n: 3, seg: EDT_BUTT, pad: 20, dmg: 30, stun: 22, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'edtWood', sfx: 'edtStaffL' }],
    ev: [[6, 'edtStaffTrail']],
    cancel: ['H', 'HF', 'HU', 'HD', 'K', 'S', 'X'], cw: [6, 16],
  },
  H: {
    name: 'Vara de Fogo', s: 13, a: 4, r: 20,
    anim: [[0, 'ready'], [6, { p: 'edtOverW', gh: 0.2 }, 'o'], [11, { p: 'edtOverW', hip: [-10, -86] }], [13, { p: 'edtOver', gh: 1 }, 'snap'], [17, 'edtOver'], [26, 'edtOverEnd', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [13, 220], [16, 0]],
    hits: [{ f: 13, n: 4, seg: EDT_STAFF, pad: 22, dmg: 84, stun: 26, bstun: 18, kb: [420, -60], stop: 9, h: 'high', fx: 'edtWood', sfx: 'edtStaffH', big: 1 }],
    ev: [[13, 'edtFireArc']],
    cancel: ['S', 'X'], cw: [13, 28],
  },
  HF: {
    name: 'Estocada de Ofício', s: 15, a: 4, r: 22,
    anim: [[0, 'ready'], [7, { p: 'edtThrustW', gh: 0.2 }, 'o'], [12, { p: 'edtThrustW', hip: [-14, -72] }], [15, { p: 'edtThrust', gh: 1 }, 'snap'], [19, 'edtThrust'], [28, { p: 'edtThrust', gh: 0 }], [41, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [13, 880], [17, 300], [20, 0]],
    hits: [{ f: 15, n: 4, seg: EDT_THRUST, pad: 20, dmg: 90, stun: 28, bstun: 17, kb: [880, -120], akb: [880, -220], wb: true, stop: 9, h: 'mid', fx: 'edtWood', sfx: 'edtStaffH', big: 1, chip: 4 }],
    ev: [[12, 'edtStepDust'], [15, 'edtThrustFx']],
    cancel: ['S', 'X'], cw: [15, 30],
  },
  HU: {
    name: 'Chifre Erguido', s: 9, a: 5, r: 22,
    anim: [[0, 'ready'], [5, { p: 'edtLiftW', gh: 0.2 }, 'o'], [9, { p: 'edtLift', gh: 0.9 }, 'snap'], [14, 'edtLift'], [24, { p: 'edtFall', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [4, 260], [11, 140], [13, 0]],
    hits: [{ f: 9, n: 5, seg: EDT_STAFF, pad: 24, dmg: 76, stun: 34, bstun: 14, kb: [60, -900], stop: 7, h: 'mid', fx: 'edtWood', sfx: 'edtStaffH', big: 1 }],
    ev: [[9, 'edtRiseArc']],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  K: {
    name: 'Passo de Audiência', s: 8, a: 3, r: 14,
    anim: [[0, 'ready'], [4, 'edtKickW', 'o'], [8, { p: 'edtKick', gh: 0.5 }, 'snap'], [11, 'edtKick'], [16, { p: 'edtKickW', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [5, 120], [9, 0]],
    hits: [{ f: 8, n: 3, seg: EDT_LEG, pad: 20, dmg: 52, stun: 18, bstun: 13, kb: [420, 0], stop: 6, h: 'mid', fx: 'edtWood', sfx: 'edtStaffL' }],
    ev: [[8, 'edtSoleFx']],
    cancel: ['H', 'HF', 'HU', 'HD', 'S', 'X'], cw: [8, 18],
  },
  KD: {
    name: 'Rasteira da Barra', s: 9, a: 3, r: 16,
    anim: [[0, 'ready'], [5, 'edtSweepW', 'o'], [9, { p: 'edtSweep', gh: 0.6 }, 'snap'], [12, 'edtSweep'], [20, 'edtSweepW', 'o'], [28, 'ready', 'sine']],
    hits: [{ f: 9, n: 3, seg: EDT_LEG, pad: 20, dmg: 48, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'edtWood', sfx: 'edtSleeve' }],
    ev: [[9, 'edtHemSweep']],
    cancel: ['S', 'X'], cw: [9, 20],
  },
  JL: {
    name: 'Tala no Ar', s: 5, a: 4, r: 8, air: true, landLag: 5,
    anim: [[0, 'edtRise'], [3, 'edtAirTapW', 'o'], [5, { p: 'edtAirTap', gh: 0.6 }, 'snap'], [9, { p: 'edtAirTap', gh: 0.3 }], [17, { p: 'edtFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: EDT_SLIP, pad: 22, dmg: 30, stun: 18, kb: [220, -180], akb: [190, -360], stop: 4, h: 'high', fx: 'edtSlipHit', sfx: 'edtTap' }],
    cancel: ['JK', 'JH', 'JS', 'JLD', 'JKD', 'JHD'], cw: [5, 14],
  },
  JK: {
    name: 'Sola de Toga', s: 7, a: 5, r: 10, air: true, landLag: 6,
    anim: [[0, 'edtRise'], [3, { p: 'edtTuck', ln: 10 }, 'o'], [7, { p: 'edtAirKick', gh: 0.7 }, 'snap'], [12, { p: 'edtAirKick', gh: 0.3 }], [22, { p: 'edtFall', gh: 0 }, 'sine']],
    hits: [{ f: 7, n: 5, seg: EDT_LEG_HIP, pad: 22, dmg: 46, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'edtWood', sfx: 'edtStaffL' }],
    cancel: ['JH', 'JS', 'JHD', 'JSD'], cw: [7, 18],
  },
  JH: {
    name: 'Vara que Desce', s: 10, a: 5, r: 14, air: true, landLag: 9,
    anim: [[0, 'edtRise'], [5, { p: 'edtAirOverW', gh: 0.2 }, 'o'], [10, { p: 'edtAirOver', gh: 0.9 }, 'snap'], [15, { p: 'edtAirOver', gh: 0.4 }], [29, { p: 'edtFall', gh: 0 }, 'sine']],
    hits: [{ f: 10, n: 5, seg: EDT_STAFF, pad: 24, dmg: 70, stun: 22, kb: [240, -200], akb: [160, 1000], gb: true, stop: 8, h: 'high', fx: 'edtWood', sfx: 'edtStaffH', big: 1 }],
    ev: [[10, 'edtFireArc']],
    cancel: ['JS', 'JSD'], cw: [10, 22],
  },
};

// a tala de comando: reta, rápida, crava no chão ou na parede e fica de enfeite
PROJ.edtSlip = {
  life: 150, hits: 1, w: 44, h: 22, noClash: true,
  hit: { dmg: 36, stun: 18, bstun: 10, kb: [240, -40], akb: [220, -320], stop: 5, h: 'mid', fx: 'edtSlipHit', sfx: 'edtSlipStick', chip: 4 },
  init(M, P, F, O, o) {
    const ang = (o.ang || 0) * Math.PI / 180, sp = o.v || 900;
    P.x = F.x + F.face * 50; P.y = F.y - (o.y || 120);
    P.vx = F.face * Math.cos(ang) * sp; P.vy = Math.sin(ang) * sp;
    P.stuck = 0;
  },
  step(M, P) {
    if (P.stuck) { if (--P.stuck <= 0) killProj(M, P, 'fade'); return; }
    P.x += P.vx * DT; P.y += P.vy * DT;
    const lim = ARENA.half - 10, F = M.fighters[P.owner];
    if (P.y >= -6) { P.y = -6; P.stuck = 90; P.vx = 0; P.vy = 0; emit(M, 'edtSlipLand', F, { px: P.x, py: P.y, wall: 0, face: P.face }); }
    else if (Math.abs(P.x) >= lim) { P.x = Math.sign(P.x) * lim; P.stuck = 90; P.vx = 0; P.vy = 0; emit(M, 'edtSlipLand', F, { px: P.x, py: P.y, wall: Math.sign(P.x), face: P.face }); }
  },
  active(P) { return !P.stuck; },
  box(P) { return [P.x - 22, P.y - 11, 44, 22]; },
};
