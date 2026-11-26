// Golpes do Constantino (dados) — base: o direto de bar, o cruzado, a testada, a garrafada, a palma do sinal, o gancho
// de sigilo, a mão do porão, a bituca na cara e os chutes de sapato. Os outros golpes ficam em constantino-special.js
// (feitiços, aéreos, supremo), constantino-plus.js (direções) e constantino-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — PREÇO DE SANGUE. Tudo é estado da simulação (determinístico):
//  - PAGAR: segurar o especial durante o preparo (campo `charge` com min = max: chargeLv 2) faz o feitiço sair na versão
//    paga (`ch` no acerto, `paid` no projétil). O preço sai da vida dele (CTN_PRICE) e gera DÍVIDA (CTN_DEBT_GAIN).
//  - DÍVIDA (F.ctnDebt, 0 a 100): quanto mais deve, mais forte batem os feitiços (e um pouco os golpes), e mais depressa
//    corre o relógio da cobrança.
//  - COBRANÇA (projétil ctnDemand): quando o relógio zera, um círculo nasce sob os pés do devedor, segue-o por um instante
//    e crava; depois do aviso, mãos saem do chão e pegam quem estiver na roda. Sem bloqueio. Pegou o devedor: dano pela
//    dívida e a dívida cai pela metade. Quem escapa ganha tempo, não perdão: o relógio volta curto. O oponente que estiver
//    na roda também paga, e isso abate a dívida.
//  - ABATER: acertos com `pay` (fim dos combos fluidos, a garrafada) abatem a dívida: o sangue dos outros também vale.
//  - PACTO (SB): agarrão sem bloqueio que passa TODA a dívida para o oponente (O.ctnOwed). A partir daí os demônios cobram
//    dele, e cada cobrança devolve vida ao Constantino como juros.
//  - SIGILOS (ctnSigil): até dois no chão, armadilhas desenhadas a nanquim. Pisou, as mãos seguram os tornozelos. Pago, ele
//    nasce sob o oponente, arma rápido, é maior e assusta. De pé sobre um sigilo próprio, o preço e a dívida caem à metade.
//  - MEDO (`fear` no acerto): o oponente anda mais devagar por um tempo.
//  - SUPREMO (O Credor): consome toda a dívida, a dele e a transferida, em dano extra.
'use strict';

const CTN_DEBT_MAX = 100;
const CTN_PRICE = { SN: 22, SF: 30, SD: 26, SU: 26, JS: 18, JSD: 22 };      // vida paga por feitiço
const CTN_DEBT_GAIN = { SN: 20, SF: 28, SD: 24, SU: 24, JS: 16, JSD: 20 };  // dívida gerada
const CTN_HOLD = 14;                 // quadros segurando o especial para pagar
const CTN_HOLD_AIR = 9;
const CTN_CLOCK_SLOW = 720;          // relógio da cobrança com pouca dívida
const CTN_CLOCK_FAST = 300;          // e com a dívida cheia
const CTN_CLOCK_MISS = 240;          // quem escapou é cobrado de novo mais cedo
const CTN_DEMAND_WARN = 54;          // aviso até as mãos saírem
const CTN_DEMAND_TRACK = 16;         // o círculo segue o devedor por este tempo e depois crava
const CTN_DEMAND_R = 108;            // raio da roda
const CTN_DEMAND_HIGH = 150;         // quem pulou acima disto escapa
const CTN_DEMAND_BASE = 16;
const CTN_DEMAND_K = 0.62;           // dano por ponto de dívida
const CTN_OWED_K = 0.9;              // dano por ponto de dívida transferida
const CTN_INTEREST = 0.35;           // vida devolvida pelos juros
const CTN_OWED_MIN = 8;              // dívida transferida abaixo disto se apaga
const CTN_SPELL_K = 0.0025;          // +25% nos feitiços com a dívida cheia
const CTN_BODY_K = 0.0008;           // +8% nos golpes com a dívida cheia
const CTN_FEAR_K = 0.7;              // o medo: velocidade do oponente
const CTN_SIGIL_R = 74;
const CTN_SIGIL_R_PAID = 112;
const CTN_SIGIL_ARM = 34;
const CTN_SIGIL_ARM_PAID = 16;
const CTN_SIGIL_DISCOUNT = 0.5;
const CTN_TIERS = [34, 67, 100];
const CTN_GRIP_LOW = 14;             // altura de quem está preso rente ao chão, no ar

const CTN_FIST = ['eF', 'hF'];
const CTN_ARM = ['sh', 'eF', 'hF'];
const CTN_CROSS = ['eB', 'hB'];
const CTN_CROSS_ARM = ['sh', 'eB', 'hB'];
const CTN_SIGN = ['sh', 'hF', 'sigil'];
const CTN_LEG = ['kF', 'fF'];
const CTN_LEG_HIP = ['hip', 'kF', 'fF'];
const CTN_HEEL = ['kB', 'fB'];
const CTN_HEEL_HIP = ['hip', 'kB', 'fB'];
const CTN_HEAD = ['neck', 'head'];
const CTN_HELD_ST = new Set(['hitstun', 'juggle']);

const ctnLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado ----------
// round novo: createFighter não conhece estes campos
function ctnInit(M, F, O) {
  if (F.ctnRound === M.round) return;
  F.ctnRound = M.round;
  F.ctnDebt = 0; F.ctnClock = 0; F.ctnOwedClock = 0; F.ctnPaySeq = -1; F.ctnBleedT = 0;
  O.ctnOwed = 0;
}
const ctnPeriod = debt => Math.round(lerp(CTN_CLOCK_SLOW, CTN_CLOCK_FAST, clamp(debt / CTN_DEBT_MAX, 0, 1)));
const ctnTier = debt => CTN_TIERS.filter(t => debt >= t).length;
const ctnDemandOut = (M, F, owed) => M.projectiles.some(P => !P.dead && P.type === 'ctnDemand' && P.owner === F.slot && !!P.o.owed === owed);

// ele está sobre um sigilo armado próprio?
function ctnOnSigil(M, F) {
  return M.projectiles.some(P => !P.dead && P.type === 'ctnSigil' && P.owner === F.slot && P.t >= P.o.arm && Math.abs(F.x - P.x) <= P.o.r && F.y > -30);
}

// soma dívida (e mostra quando ela muda de faixa)
function ctnAddDebt(M, F, n) {
  const was = ctnTier(F.ctnDebt);
  const had = F.ctnDebt;
  F.ctnDebt = clamp(F.ctnDebt + n, 0, CTN_DEBT_MAX);
  if (had <= 0 && F.ctnDebt > 0) F.ctnClock = ctnPeriod(F.ctnDebt);
  else if (n > 0) F.ctnClock = Math.min(F.ctnClock, ctnPeriod(F.ctnDebt));
  const now = ctnTier(F.ctnDebt);
  if (now > was) emit(M, 'ctnTier', F, { tier: now });
}

// o pagamento: sai da vida dele (nunca mata) e vira dívida
function ctnPay(M, F, id) {
  const k = ctnOnSigil(M, F) ? CTN_SIGIL_DISCOUNT : 1;
  const price = Math.round((CTN_PRICE[id] || 30) * k), gain = Math.round((CTN_DEBT_GAIN[id] || 20) * k);
  F.hp = Math.max(1, F.hp - price);
  F.ctnBleedT = 200;
  ctnAddDebt(M, F, gain);
  emit(M, 'ctnPay', F, { id, price, debt: F.ctnDebt, onSigil: k < 1 });
}
// roteiro de feitiço: paga no primeiro quadro depois de soltar o botão (quem segurou até o fim)
function ctnSpell(id, inner) {
  return (M, F, O, f) => {
    if (F.chargeLv === 2 && F.ctnPaySeq !== F.mvAt) { F.ctnPaySeq = F.mvAt; ctnPay(M, F, id); }
    if (inner) inner(M, F, O, f);
  };
}
const ctnHolding = (at, air) => ({ at, min: air ? CTN_HOLD_AIR : CTN_HOLD, max: air ? CTN_HOLD_AIR : CTN_HOLD, btn: IN.SPECIAL });

// ---------- cobrança ----------
function ctnDemandHit(M, A, D, dmg, P) {
  const h = Object.assign({}, HIT_DEFAULTS, {
    idx: 0, dmg, stun: 30, bstun: 0, kb: [0, -640], akb: [0, -640], stop: 10, h: 'low', fx: 'ctnHands', sfx: 'ctnClaim', big: 1, unblock: true, noScale: true, g: 0, chip: 0, jp: 0,
  });
  const c = A.connected, cf = A.confirmed;
  doHit(M, A, D, h, [D.x, D.y - 60], sgn(D.x - A.x) || 1, P);
  A.connected = c; A.confirmed = cf;
}
function ctnDemandStrike(M, P) {
  const A = M.fighters[P.owner], D = M.fighters[1 - P.owner];
  const reach = F => Math.abs(F.x - P.x) <= CTN_DEMAND_R && F.y > -CTN_DEMAND_HIGH && !isInvulnerable(F) && F.st !== 'cineVictim' && F.st !== 'cine';
  let caught = false;
  if (P.o.owed) {
    if (reach(D) && D.ctnOwed > 0) {
      const dmg = Math.round(CTN_DEMAND_BASE + D.ctnOwed * CTN_OWED_K);
      ctnDemandHit(M, A, D, dmg, P);
      A.hp = Math.min(A.hpMax, A.hp + Math.round(dmg * CTN_INTEREST));
      D.ctnOwed = Math.floor(D.ctnOwed / 2);
      if (D.ctnOwed < CTN_OWED_MIN) D.ctnOwed = 0;
      caught = true;
    }
    A.ctnOwedClock = caught ? ctnPeriod(D.ctnOwed) : CTN_CLOCK_MISS;
    emit(M, 'ctnDemandEnd', A, { hit: caught, owed: true, px: P.x, left: D.ctnOwed });
    return;
  }
  const debt = A.ctnDebt, dmg = Math.round(CTN_DEMAND_BASE + debt * CTN_DEMAND_K);
  if (reach(D)) { ctnDemandHit(M, A, D, dmg, P); A.ctnDebt = Math.max(0, A.ctnDebt - Math.round(debt * 0.35)); caught = true; }
  if (reach(A) && A.hp > 0) { ctnDemandHit(M, D, A, dmg, P); A.ctnDebt = Math.floor(A.ctnDebt / 2); caught = true; }
  if (A.ctnDebt < CTN_OWED_MIN && caught) A.ctnDebt = 0;
  A.ctnClock = caught ? ctnPeriod(A.ctnDebt) : CTN_CLOCK_MISS;
  emit(M, 'ctnDemandEnd', A, { hit: caught, owed: false, px: P.x, left: A.ctnDebt });
}
PROJ.ctnDemand = {
  life: CTN_DEMAND_WARN + 30, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P, F, O, o) { const T = M.fighters[o.who]; P.x = T.x; P.y = 0; P.face = F.face; },
  active() { return false; },
  step(M, P) {
    const T = M.fighters[P.o.who];
    if (P.t <= CTN_DEMAND_TRACK) P.x = lerp(P.x, T.x, 0.35);
    if (P.t === CTN_DEMAND_WARN) ctnDemandStrike(M, P);
  },
  box(P) { return [P.x - CTN_DEMAND_R, -60, CTN_DEMAND_R * 2, 60]; },
};

// o aperto de mão: toda a dívida passa para o oponente
function ctnTransfer(M, A, D) {
  ctnInit(M, A, D);
  const n = A.ctnDebt;
  D.ctnOwed = clamp((D.ctnOwed || 0) + n, 0, CTN_DEBT_MAX);
  A.ctnDebt = 0; A.ctnClock = 0;
  if (D.ctnOwed > 0) A.ctnOwedClock = Math.min(A.ctnOwedClock > 0 ? A.ctnOwedClock : 1e9, Math.round(ctnPeriod(D.ctnOwed) * 0.5));
  emit(M, 'ctnTransfer', A, { target: D.slot, n, owed: D.ctnOwed });
}

// ---------- passo por quadro ----------
function ctnOnTick(M, F, O) {
  ctnInit(M, F, O);
  if (F.ctnBleedT > 0) F.ctnBleedT--;
  if (M.phase !== 'fight' || M.freeze || F.hp <= 0) return;
  if (F.ctnDebt > 0 && !ctnDemandOut(M, F, false) && --F.ctnClock <= 0) {
    spawnProjectile(M, F, O, 'ctnDemand', { who: F.slot, owed: false });
    emit(M, 'ctnDemandWarn', F, { who: F.slot, debt: F.ctnDebt });
  }
  if (O.ctnOwed > 0 && !ctnDemandOut(M, F, true) && --F.ctnOwedClock <= 0) {
    spawnProjectile(M, F, O, 'ctnDemand', { who: O.slot, owed: true });
    emit(M, 'ctnDemandWarn', F, { who: O.slot, debt: O.ctnOwed, owed: true });
  }
}

// ---------- ganchos do lutador ----------
function ctnModHit(M, A, D, h, p, P) {
  ctnInit(M, A, D);
  if (!A.ctnDebt) return h;
  const mv = !P && A.mv ? moveOf(A) : null;
  const k = 1 + A.ctnDebt * (P || (mv && mv.special) ? CTN_SPELL_K : CTN_BODY_K);
  return Object.assign({}, h, { dmg: Math.round(h.dmg * k) });
}
function ctnOnContact(M, A, D, r, h, p) {
  if (r !== 'hit') return;
  if (h.fear && D.hp > 0) {
    D.moveK = CTN_FEAR_K; D.moveT = Math.max(D.moveT, h.fear);
    emit(M, 'ctnFear', A, { target: D.slot, t: h.fear });
  }
  if (h.pay && A.ctnDebt > 0) {
    A.ctnDebt = Math.max(0, A.ctnDebt - h.pay);
    emit(M, 'ctnPayDown', A, { n: h.pay, left: A.ctnDebt, px: p[0], py: p[1] });
  }
}

Object.assign(CHAR_DEFS.constantino, { onTick: ctnOnTick, modHit: ctnModHit, onContact: ctnOnContact });

// ---------- a pegada ----------
// junta da pose do quadro f do golpe atual, em relação à âncora de F (x à frente)
function ctnJointAt(F, f, joint) {
  const C = charOf(F), S = sampleSkel(C, C.anims['mv.' + F.mv], f);
  return S[joint] || null;
}
// entre f0 e f1 o oponente fica preso na junta da pose (a mão que segura a gola, a fumaça no pescoço, as mãos do chão),
// desde que o primeiro acerto do golpe tenha entrado. dy leva o corpo dele até o ponto preso
function ctnGrip(M, F, O, f, f0, f1, o = {}) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !CTN_HELD_ST.has(O.st) || O.hp <= 0) return false;
  const p = ctnJointAt(F, f, o.joint || 'hF');
  if (!p) return false;
  const lim = ctnLim(), k = o.k || 0.5;
  const tx = clamp(F.x + F.face * (p[0] + (o.dx || 0)), -lim, lim);
  // preso rente ao chão (mãos nos tornozelos, nuca abaixada): de pé continua de pé, e no ar não toca o chão antes da hora
  if (o.ground && O.st === 'hitstun' && O.y >= -2) {
    O.x = lerp(O.x, tx, k); O.vx = 0; O.noPush = 1;
    O.stunT = Math.max(O.stunT, O.sf + 8);
    const stand = o.anim || 'ctnGrasped';
    if (O.anim !== stand) playAnim(O, stand);
    if (f === f1) O.noPush = 0;
    return true;
  }
  const ty = o.ground ? -CTN_GRIP_LOW : Math.min(-2, F.y + p[1] + (o.dy !== undefined ? o.dy : 100));
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, tx, k); O.y = lerp(O.y, ty, k);
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  const anim = o.anim || 'ctnThroat';
  if (O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.constantino.poses, ctnPoses({
  // direto de bar: o ombro entra antes, sem cerimônia
  ctnJabW: { hip: [-8, -78], ln: 0, hd: 8, hF: [14, -6], hB: [20, 8], fF: [30, 0], fB: [-34, 0], aux: 1, nk: 1 },
  ctnJab: { hip: [14, -74], ln: 20, hd: 0, hF: [62, -18], hB: [4, 20], fF: [50, 0], fB: [-36, 0], aux: 1, nk: 1 },
  // cruzado: gira o quadril e a mão de trás atravessa
  ctnCrossW: { hip: [-6, -76], ln: 2, hd: 6, hF: [20, 6], hB: [-20, -6], fF: [36, 0], fB: [-36, 0], aux: 1, nk: 1 },
  ctnCross: { hip: [16, -72], ln: 24, hd: -2, hF: [-4, 18], hB: [62, -20], fF: [54, 0], fB: [-38, -4], aux: 1, nk: 1 },
  // testada: agarra a gola com as duas mãos e a cabeça vai junto
  ctnButtW: { hip: [-8, -78], ln: -18, hd: -18, hF: [52, -12], hB: [46, -2], fF: [36, 0], fB: [-36, 0], aux: 3, nk: 3 },
  ctnButt: { hip: [20, -70], ln: 32, hd: 22, hF: [48, 10], hB: [42, 18], fF: [56, 0], fB: [-40, 0], aux: 3, nk: 3 },
  // garrafada: a mão vai ao bolso de dentro, a garrafa sobe atrás da cabeça e desce com o corpo inteiro
  ctnBottleDraw: { hip: [-4, -78], ln: 6, hd: 10, hF: [8, 24], hB: [10, 12], fF: [32, 0], fB: [-34, 0], aux: 4, nk: 0 },
  ctnBottleUp: { hip: [-12, -84], ln: -14, hd: -8, hF: [-8, -58], hB: [26, -6], fF: [34, 0], fB: [-40, 0], aux: 4 },
  ctnBottleHit: { hip: [18, -62], ln: 36, hd: 6, hF: [58, 18], hB: [-16, 30], fF: [60, 0], fB: [-48, 0], aux: 7 },
  // palma do sinal: a mão aberta empurra o ar, e o sinal desenhado no ar empurra o oponente
  ctnPalmW: { hip: [-14, -74], ln: -8, hd: 4, hF: [2, -8], hB: [16, 12], fF: [32, 0], fB: [-44, 0], aux: 3, nk: 2 },
  ctnPalm: { hip: [24, -68], ln: 24, hd: -6, hF: [60, -14], hB: [-26, 22], fF: [68, 0], fB: [-48, 0], aux: 3, pl: 88, pa: -6, glow: 1 },
  ctnPalmEnd: { hip: [18, -70], ln: 16, hd: 0, hF: [50, -6], hB: [-20, 24], fF: [62, 0], fB: [-46, 0], aux: 3, pl: 40, pa: 0, glow: 0.3 },
  // gancho de sigilo: desce o corpo, sobe tudo pelo punho
  ctnUpW: { hip: [-4, -56], ln: 26, hd: 4, hF: [22, 34], hB: [14, 18], fF: [42, 0], fB: [-42, 0], aux: 2, nk: 1 },
  ctnUpHit: { hip: [10, -80], ln: 2, hd: -12, hF: [56, -24], hB: [-8, 14], fF: [46, 0], fB: [-30, 0], aux: 1, nk: 1, glow: 1 },
  ctnUpTop: { hip: [6, -92], ln: -8, hd: -18, hF: [28, -60], hB: [-14, 16], fF: [34, -6], fB: [-18, 0], aux: 1, nk: 1, glow: 0.6 },
  // mão do porão: bate a palma no chão, e o chão responde
  ctnSlamW: { hip: [-2, -92], ln: -6, hd: -6, hF: [12, -54], hB: [-14, 8], fF: [30, 0], fB: [-34, 0], aux: 3, glow: 0.6 },
  ctnSlam: { hip: [10, -40], ln: 58, hd: 10, hF: [40, 54], hB: [-12, 44], fF: [40, 0], fB: [-46, 0], aux: 3, glow: 1 },
  // bituca na cara: gira o tronco, o sobretudo abre e as costas da mão vêm junto
  ctnSpinW: { hip: [-10, -76], ln: -6, hd: 4, hF: [-10, 12], hB: [14, 18], fF: [34, 0], fB: [-44, 0], aux: 1 },
  ctnSpinBack: { hip: [2, -76], ln: 8, hd: -2, hF: [-54, -2], hB: [10, 22], fF: [42, 0], fB: [-40, 0], aux: 1 },
  ctnSpin: { hip: [14, -72], ln: 16, hd: -4, hF: [62, -18], hB: [-12, 24], fF: [54, 0], fB: [-44, 0], aux: 1, nk: 0 },
  // chutes de sapato
  ctnKickW: { hip: [-8, -84], ln: -6, hd: 4, hF: [22, 16], hB: [-10, 26], fF: [32, -46], fB: [-12, 0], aux: 1 },
  ctnKick: { hip: [-10, -84], ln: -24, hd: 8, hF: [16, 12], hB: [-16, 24], fF: [90, -58], fB: [-12, 0], aux: 1 },
  ctnStompW: { hip: [-4, -60], ln: 22, hd: 2, hF: [30, 26], hB: [4, 34], fF: [38, 0], fB: [-38, 0], aux: 1 },
  ctnStomp: { hip: [6, -44], ln: 34, hd: -8, hF: [52, 30], hB: [-2, 38], fF: [98, -6], fB: [-24, 0], aux: 1 },
}));

MOVES.constantino = {
  // direto de bar: curto, sem aviso, o cigarro nem sai da boca
  L1: {
    name: 'Direto de Bar', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'ctnJabW', 'o'], [5, { p: 'ctnJab', gh: 0.4 }, 'snap'], [8, 'ctnJab'], [13, { p: 'ctnJab', hip: [6, -76], hF: [46, 6] }, 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 190], [6, 0]],
    hits: [{ f: 5, n: 3, seg: CTN_ARM, pad: 17, dmg: 36, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'high', fx: 'ctnPunch', sfx: 'ctnPunch' }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  // cruzado: a mão de trás atravessa o queixo
  L2: {
    name: 'Cruzado de Beco', s: 6, a: 3, r: 13,
    anim: [[0, 'ctnJab'], [3, { p: 'ctnCrossW', gh: 0.2 }, 'o'], [6, { p: 'ctnCross', gh: 0.5 }, 'snap'], [9, 'ctnCross'], [15, { p: 'ctnCross', hB: [44, 0] }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CTN_CROSS_ARM, pad: 18, dmg: 40, stun: 22, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'ctnPunch', sfx: 'ctnPunch' }],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // testada: agarra a gola e bate com a cabeça
  L3: {
    name: 'Testada na Gola', s: 7, a: 4, r: 15,
    anim: [[0, 'ctnCross'], [4, { p: 'ctnButtW', gh: 0.2 }, 'o'], [7, { p: 'ctnButt', gh: 0.7 }, 'snap'], [11, { p: 'ctnButt', gh: 0.2 }], [18, { p: 'ctnButt', hip: [8, -74], ln: 10, hd: -6 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [4, 200], [9, 60], [11, 0]],
    hits: [{ f: 7, n: 4, seg: [CTN_HEAD, CTN_ARM], pad: 22, dmg: 50, stun: 22, bstun: 13, kb: [380, -60], stop: 6, h: 'high', fx: 'ctnPunchBig', sfx: 'ctnHeadbutt', big: 1 }],
    cancel: ['S', 'X'], cw: [7, 21],
  },
  // garrafada: tira a garrafa do bolso de dentro e quebra na cabeça; sobra o gargalo. Sangue alheio abate a dívida
  H: {
    name: 'Garrafada', s: 15, a: 4, r: 25,
    anim: [
      [0, 'ready'], [5, { p: 'ctnBottleDraw' }, 'o'], [10, { p: 'ctnBottleUp', gh: 0.2 }, 'o'], [13, { p: 'ctnBottleUp', hip: [-14, -86] }],
      [15, { p: 'ctnBottleHit', aux: 4, gh: 1 }, 'snap'], [16, { p: 'ctnBottleHit', gh: 0.8 }], [19, 'ctnBottleHit'], [30, { p: 'ctnBottleHit', hip: [10, -68], hF: [50, 6] }], [44, 'ready', 'sine'],
    ],
    vel: [[0, 0], [11, 0], [15, 240], [18, 0]],
    hits: [{ f: 15, n: 4, seg: CTN_ARM, pad: 24, dmg: 98, stun: 26, bstun: 18, kb: [380, 0], stop: 9, h: 'high', fx: 'ctnGlass', sfx: 'ctnGlass', g: 40, big: 1, chip: 2, pay: 8 }],
    ev: [[5, 'ctnBottleOut'], [15, 'ctnSwing']],
    cancel: ['S', 'X'], cw: [15, 32],
  },
  // palma do sinal: o sinal aberto no ar arremessa contra a parede
  HF: {
    name: 'Palma do Sinal', s: 14, a: 5, r: 23,
    anim: [[0, 'ready'], [7, { p: 'ctnPalmW', gh: 0.2 }, 'o'], [11, { p: 'ctnPalmW', hip: [-18, -72], glow: 1 }], [14, { p: 'ctnPalm', gh: 1 }, 'snap'], [19, 'ctnPalm'], [26, { p: 'ctnPalmEnd', gh: 0.3 }, 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 620], [18, 320], [22, 0]],
    hits: [{ f: 14, n: 5, seg: CTN_SIGN, pad: 22, dmg: 92, stun: 28, bstun: 17, kb: [840, -160], stop: 9, wb: true, h: 'mid', fx: 'ctnInk', sfx: 'ctnInk', big: 1, chip: 4 }],
    ev: [[7, 'ctnSignCast'], [14, 'ctnAirSign']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  // gancho de sigilo: sobe do chão pelo punho e levanta o oponente (pule para perseguir)
  HU: {
    name: 'Gancho de Sigilo', s: 10, a: 6, r: 22,
    anim: [[0, 'ready'], [5, { p: 'ctnUpW', gh: 0.2 }, 'o'], [10, { p: 'ctnUpHit', gh: 0.9 }, 'snap'], [13, { p: 'ctnUpTop', gh: 0.7 }], [16, { p: 'ctnUpTop', gh: 0.3 }], [27, { p: 'ctnFall', gh: 0 }, 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [6, 180], [11, 40], [13, 0]],
    hits: [{ f: 10, n: 6, seg: CTN_ARM, pad: 24, dmg: 72, stun: 30, bstun: 15, kb: [70, -1180], stop: 8, h: 'mid', fx: 'ctnInk', sfx: 'ctnPunchBig', big: 1, jp: 0, chip: 2 }],
    ev: [[5, 'ctnSignCast'], [10, 'ctnUpInk']],
    jc: true, cancel: ['S', 'X'], cw: [10, 27],
  },
  // bico de sapato
  K: {
    name: 'Bico de Sapato', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'ctnKickW', 'o'], [7, { p: 'ctnKick', gh: 0.5 }, 'snap'], [11, 'ctnKick'], [25, 'ready', 'sine']],
    vel: [[0, 0], [5, 110], [8, 0]],
    hits: [{ f: 7, n: 4, seg: CTN_LEG, pad: 20, dmg: 56, stun: 18, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'ctnKick', sfx: 'ctnKick' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  // canelada rente ao chão: derruba
  KD: {
    name: 'Canelada Baixa', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, 'ctnStompW', 'o'], [9, { p: 'ctnStomp', gh: 0.6 }, 'snap'], [14, 'ctnStomp'], [23, 'ctnStompW', 'o'], [32, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: CTN_LEG, pad: 18, dmg: 56, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'ctnKick', sfx: 'ctnKick' }],
    cancel: ['S', 'X'], cw: [9, 22],
  },
};

// plano de cutucar e armar armadilha: fica a meia distância com sigilos e a bituca, entra brigando sujo
AI_DATA.constantino = {
  plan: 'poke', range: 180, keep: 260, poke: ['L1', 'K', 'KD', 'HF'], far: ['SN', 'SD'], mid: ['SN', 'SD', 'HF', 'SF'], approach: ['SF', 'HF'],
  antiAir: ['SU', 'HU'],
  combos: [['L1', 'L2', 'L3'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['L1', 'L2', 'SF'], ['L1', 'K', 'H']],
  punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['L1', 'L2', 'L3']],
};
