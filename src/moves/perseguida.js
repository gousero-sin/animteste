// Golpes da Perseguida (dados) — a mecânica TRÊS NOTAS e a base: a palma de seda, o toque de âmbar, o leque de véu, o
// passo de cetim, a fonte de perfume, a ponta de sapatilha, a rasteira de barra e os aéreos. Os outros ficam em
// perseguida-special.js (especiais, o beijo, o Convite, o supremo e a IA), perseguida-plus.js (direções e aéreos de ↓),
// perseguida-combos.js (sequências) e perseguida-extra.js (o gerente, o pulso e o cadastro).
//
// MECÂNICA DE ASSINATURA — TRÊS NOTAS. Tudo é estado da simulação (determinístico), no próprio lutador, com o prefixo `psg`:
//  - F.psgN (0 a 3 pétalas), F.psgT (quadros vivos que faltam; 240 a cada aplicação), F.psgTgt (o slot do rival que leva a
//    flor no ombro, −1 sem flor), F.psgActs (as últimas ações premiadas: uma pétala por execução).
//  - Só marcam a confirmação positiva: o beijo (SN) que acerta o rival original e o primeiro acerto confirmado de cada
//    combo fluido (LC*/KC*). O gancho é o `onHit` do acerto (só roda depois do `doHit`) e o `onContact` do projétil com
//    r === 'hit'; guarda, armadura, aparo, absorção, reflexão e objeto não chegam lá.
//  - A duração anda no gerente (PROJ.psgMestre, perseguida-extra.js), em projStep: só em quadros vivos (nada no impacto,
//    no supremo nem na cena). Ao chegar a zero caem todas.
//  - CONVITE (SD): com menos de 3, a nuvem rasteira (não mexe nas pétalas). Com 3, o onStart gasta tudo e grava a
//    intenção; o afterState troca uma vez por ação para a variante oculta SD~P, cujo pulso (16 de preparo, 2 ativos, 360 u
//    entre raízes, só à frente, só no chão) é resolvido pelo gerente. No acerto no chão, a aproximação exata até 110 u
//    (teto 250 u), sem lançar, derrubar nem atravessar.
'use strict';

const PSG_MAX = 3, PSG_PETAL_T = 240, PSG_ACTS_KEEP = 6;
const PSG_PULSE_R = 360, PSG_PULL_TO = 110, PSG_PULL_MAX = 250, PSG_PREP = 16, PSG_PULSE_A = 2;
// atrito no atordoamento (fighter.js: ST.hitstun usa 0,75 do atrito do chão) e depois, no neutro; lidos na hora
// (fighter.js nasce depois dos golpes)
const psgFrStun = () => GROUND_FRICTION * 0.75, psgFrIdle = () => GROUND_FRICTION;
const PSG_AIR_ST = new Set(['juggle', 'air', 'airRecover', 'airdash', 'wall', 'cineVictim', 'grabbed']);
const PSG_FINS = new Set(['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB']);

// linhas de juntas dos acertos
const PSG_ARM_F = ['sh', 'eF', 'hF'];
const PSG_ARM_B = ['sh', 'eB', 'hB'];
const PSG_LEG_F = ['hip', 'kF', 'fF'];
const PSG_LEG_B = ['hip', 'kB', 'fB'];
const PSG_SHIN_F = ['kF', 'fF'];
const PSG_SHIN_B = ['kB', 'fB'];
const PSG_KNEE = ['hip', 'kF'];
const PSG_BODY = ['hip', 'chest', 'neck', 'sh'];

const psgLim = () => ARENA.half - ARENA.wallPad;
// o rival como estava no fim do quadro anterior (igual para os dois slots)
const psgFoe = O => histAt(O, 0) || O;
// o lado de um empate: com d exatamente 0 fica o lado de antes (o sgn do motor dá 1 no zero)
const psgSide = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);
const psgIs = F => !!F && F.char === 'perseguida';

// ---------- estado (zera a cada round) ----------
function psgInit(M, F) {
  if (F.psgRound === M.round && F.psgActs) return;
  F.psgRound = M.round;
  F.psgN = 0; F.psgT = 0; F.psgTgt = -1; F.psgActs = [];
  F.psgWant = 0; F.psgSwapAt = -1; F.psgPulseAt = -1; F.psgPulseDone = -1;
  F.psgFull = 0; F.psgTries = 0; F.psgPulls = 0; F.psgPulseHits = 0; F.psgKissHits = 0; F.psgComboHits = 0;
  // o salto por cima das sequências de trás e a parte do pulso quando as duas atacam juntas
  F.psgVf = -1; F.psgVx0 = 0; F.psgVtx = 0; F.psgVo0 = 0; F.psgVox = 0; F.psgShare = 1;
}

// uma pétala (máximo 3) por ação `act`; a aplicação, mesmo com 3, renova a duração conjunta para 240
function psgAddPetal(M, F, act, D) {
  if (act !== undefined && act !== null) {
    if (F.psgActs.includes(act)) return false;
    F.psgActs.push(act);
    if (F.psgActs.length > PSG_ACTS_KEEP) F.psgActs.shift();
  }
  const was = F.psgN;
  F.psgN = Math.min(PSG_MAX, F.psgN + 1);
  F.psgT = PSG_PETAL_T;
  F.psgTgt = D ? D.slot : 1 - F.slot;
  if (F.psgN === PSG_MAX && was < PSG_MAX) F.psgFull++;
  const T = D || M.fighters[1 - F.slot];
  emit(M, 'psgPetal', F, { n: F.psgN, renew: was === PSG_MAX, act, target: F.psgTgt, px: T.x, py: T.y - 140 });
  return true;
}
// a duração conjunta (quadro vivo, chamado pelo gerente)
function psgTickCharge(M, F) {
  if (!psgIs(F) || !F.psgActs || F.psgN <= 0) return;
  if (--F.psgT > 0) return;
  const n = F.psgN, tgt = F.psgTgt;
  F.psgN = 0; F.psgT = 0; F.psgTgt = -1;
  emit(M, 'psgExpire', F, { n, target: tgt });
}
// acerto confirmado do combo fluido: uma pétala por execução (o primeiro acerto que passa pelo doHit)
function psgComboOnHit(M, A, D) {
  if (!psgIs(A) || !A.psgActs || !PSG_FINS.has(A.mv)) return;
  if (psgAddPetal(M, A, A.mvAt, D)) A.psgComboHits++;
}

// ---------- a aproximação exata do Convite ----------
// distância que o alvo desliza com a velocidade v0: `stun` quadros com o atrito do atordoamento, depois o do neutro
function psgSlideDist(v0, stun) {
  const fs = psgFrStun() * DT, fi = psgFrIdle() * DT;
  let v = v0, x = 0;
  for (let k = 0; k < stun; k++) { v = Math.max(0, v - fs); x += v * DT; }
  for (let k = 0; k < 240 && v > 0; k++) { v = Math.max(0, v - fi); x += v * DT; }
  return x;
}
// a velocidade que faz o alvo parar a `d` (bisseção determinística)
function psgSlideV(d, stun) {
  if (!(d > 0)) return 0;
  let lo = 0, hi = 4000;
  for (let i = 0; i < 44; i++) {
    const m = (lo + hi) / 2;
    if (psgSlideDist(m, stun) < d) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
}
// o pulso só roda aqui depois do doHit (confirmação positiva): alvo no chão em atordoamento vem até 110 u, teto 250 u;
// dentro de 110 u não mexe (igual ao controle sem puxão)
function psgPulseOnHit(M, A, D) {
  // fora do hitstun no chão (no ar, em juggle, nocauteado) o pulso não mexe na trajetória: só tira o empurrão
  if (D.st !== 'hitstun' || D.y < -2) { if (D.st === 'hitstun') D.vx = 0; return; }
  // as duas feiticeiras no mesmo quadro: cada uma puxa metade (elas se encontram no meio, ninguém atravessa)
  const dist = Math.abs(D.x - A.x), share = A.psgShare || 1;
  const d = Math.min(dist - PSG_PULL_TO, PSG_PULL_MAX) * share, dir = psgSide(D.x - A.x, A.face);
  A.psgPulseHits++;
  if (!(d > 0)) { D.vx = 0; return; }
  D.vx = -dir * psgSlideV(d, D.stunT);
  playAnim(D, 'psgPulled');
  A.psgPulls++;
  emit(M, 'psgPull', A, { target: D.slot, d, x0: D.x, x1: D.x - dir * d, px: D.x, py: D.y - 100 });
}
// o golpe do pulso (cópia local do contato, montada uma vez; o gerente a usa com P nulo, como corpo a corpo)
const PSG_PULSE_HIT = Object.assign({}, HIT_DEFAULTS, {
  idx: 0, n: PSG_PULSE_A, dmg: 24, stun: 16, bstun: 12, kb: [0, 0], akb: [0, 0], stop: 6, h: 'mid', chip: 2, g: 10, push: 0.3,
  fx: 'psgPulseHit', sfx: 'psgPulseHit', pullTo: PSG_PULL_TO, onHit: psgPulseOnHit, boxes: [],
});

// ---------- ganchos do lutador ----------
function psgOnTick(M, F, O) {
  psgInit(M, F);
  if (typeof psgEnsureMestre === 'function' && !M.cine) psgEnsureMestre(M, F, O);
}
// o Convite com 3 pétalas: gasta as três no quadro 0 e grava a intenção (a troca é no afterState)
function psgOnStart(M, F, O, id) {
  psgInit(M, F);
  F.psgWant = 0;
  if (id !== 'SD' || F.psgN < PSG_MAX) return;
  F.psgN = 0; F.psgT = 0;
  F.psgWant = 1; F.psgPulseAt = F.mvAt; F.psgTries++;
  emit(M, 'psgConvite', F, { act: F.mvAt, target: O.slot, px: F.x, py: F.y - 120, tgt: F.psgTgt });
}
// troca para a variante oculta uma vez por ação (o objeto de golpe compartilhado nunca é editado)
function psgAfterState(M, F) {
  if (!F.psgWant || F.st !== 'attack' || F.mv !== 'SD' || F.psgSwapAt === F.mvAt) return;
  F.psgSwapAt = F.mvAt; F.psgWant = 0;
  F.mv = 'SD~P';
  playAnim(F, charOf(F).moves['SD~P'].animId);
}

Object.assign(PSG_DEF, { onTick: psgOnTick, onStart: psgOnStart, afterState: psgAfterState });

// ---------- poses de base ----------
Object.assign(PSG_DEF.poses, psgPoses({
  // palma de seda: a palma da frente sai reta do peito, o corpo de lado
  psgPalmW: { hip: [-6, -80], ln: 2, hd: -4, hF: [14, -16], hB: [-4, 22], fF: [32, 0], fB: [-36, 0] },
  psgPalm: { hip: [12, -78], ln: 14, hd: -6, hF: [60, -14], hB: [-16, 20], fF: [50, 0], fB: [-36, -2], glow: 0.3 },
  psgPalmEnd: { hip: [8, -80], ln: 10, hd: -6, hF: [44, -10], hB: [-12, 20], fF: [48, 0], fB: [-36, 0] },
  // toque de âmbar: a joia do pulso de trás cruza o corpo
  psgAmberW: { hip: [-4, -80], ln: 4, hd: -4, hF: [26, -4], hB: [-8, -12], fF: [34, 0], fB: [-38, 0] },
  psgAmber: { hip: [16, -76], ln: 20, hd: -8, hF: [6, 14], hB: [58, -18], fF: [54, 0], fB: [-36, -4], glow: 0.4 },
  psgAmberEnd: { hip: [12, -78], ln: 14, hd: -6, hF: [12, 12], hB: [42, -6], fF: [52, 0], fB: [-36, 0] },
  // leque de véu: os dois braços vão para trás e o véu abre em leque para a frente
  psgFanW: { hip: [-12, -82], ln: -12, hd: 6, hF: [-24, -40], hB: [-40, -20], fF: [30, 0], fB: [-42, 0], aux: 0.3 },
  psgFan: { hip: [16, -76], ln: 22, hd: -8, hF: [60, -10], hB: [42, 4], fF: [54, 0], fB: [-38, -4], glow: 0.6, aux: 1 },
  psgFanEnd: { hip: [12, -78], ln: 14, hd: -6, hF: [48, 12], hB: [24, 18], fF: [52, 0], fB: [-38, 0], aux: 0.5 },
  // passo de cetim: o ombro na frente, o véu esticado de um pulso ao outro
  psgSatinW: { hip: [-14, -74], ln: 14, hd: -4, hF: [4, 10], hB: [-22, 14], fF: [28, 0], fB: [-54, 0] },
  psgSatin: { hip: [30, -72], ln: 30, hd: -12, hF: [62, -4], hB: [-30, -6], fF: [74, 0], fB: [-34, -8], glow: 0.5, aux: 0.7 },
  psgSatinEnd: { hip: [26, -74], ln: 22, hd: -10, hF: [34, 8], hB: [-24, 6], fF: [70, 0], fB: [-36, 0], aux: 0.3 },
  // fonte de perfume: afunda e a palma sobe com o perfume
  psgFountW: { hip: [-4, -58], ln: 22, hd: -6, hF: [22, 30], hB: [-22, 18], fF: [36, 0], fB: [-36, 0], glow: 0.3 },
  psgFount: { hip: [10, -94], ln: -8, hd: -18, hF: [34, -56], hB: [-26, -20], fF: [40, 0], fB: [-28, -10], glow: 1, aux: 0.6 },
  psgFountTop: { hip: [6, -94], ln: -12, hd: -22, hF: [22, -60], hB: [-26, -16], fF: [38, 0], fB: [-24, -12], glow: 0.6, aux: 0.4 },
  // ponta de sapatilha: o chute reto, a perna saindo pela fenda do vestido
  psgToeW: { hip: [-8, -84], ln: 2, hd: -4, hF: [30, -24], hB: [-26, 0], fF: [24, -32], fB: [-30, 0] },
  psgToe: { hip: [6, -86], ln: -16, hd: 2, hF: [24, -30], hB: [-36, -6], fF: [92, -52], fB: [-28, 0] },
  psgToeEnd: { hip: [8, -84], ln: -6, hd: -2, hF: [30, -20], hB: [-30, 0], fF: [60, -20], fB: [-30, 0] },
  // rasteira de barra: a perna varre rente ao chão e a barra do vestido acompanha
  psgSweepW: { hip: [-6, -56], ln: 20, hd: -6, hF: [30, 10], hB: [-14, 22], fF: [34, 0], fB: [-40, 0] },
  psgSweep: { hip: [8, -38], ln: 34, hd: -10, hF: [34, 26], hB: [-30, 8], fF: [104, -4], fB: [-30, 0], aux: 0.4 },
  // no ar
  psgAirPalmW: { hip: [0, -90], ln: 4, hd: -4, hF: [14, -22], hB: [-24, 0], fF: [22, -38], fB: [-10, -22] },
  psgAirPalm: { hip: [0, -88], ln: 22, hd: -10, hF: [58, 16], hB: [-30, 4], fF: [24, -36], fB: [-12, -16], glow: 0.3 },
  psgAirKneeW: { hip: [0, -92], ln: 10, hd: -2, hF: [26, -20], hB: [-26, -8], fF: [6, -46], fB: [-16, -30] },
  psgAirKnee: { hip: [0, -88], ln: -10, hd: 2, hF: [24, -26], hB: [-32, -12], fF: [46, -52], fB: [-20, -28] },
  psgAirVeilW: { hip: [0, -92], ln: -20, hd: 14, hF: [-10, -58], hB: [-24, -50], fF: [20, -36], fB: [-14, -22], aux: 0.3 },
  psgAirVeil: { hip: [0, -88], ln: 36, hd: -14, hF: [56, 26], hB: [42, 30], fF: [-20, -46], fB: [-36, -32], glow: 0.6, aux: 1 },
}));

// a caixa do véu (relativa à raiz, para a frente): o tecido não é junta do esqueleto
const PSG_VEIL_H = [24, -150, 129, 118];
const PSG_VEIL_AIR = [10, -40, 140, 120];

MOVES.perseguida = {
  L1: {
    name: 'Palma de Seda', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'psgPalmW', 'o'], [5, { p: 'psgPalm', gh: 0.3 }, 'snap'], [8, 'psgPalm'], [12, 'psgPalmEnd', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [2, 400], [6, 0]],
    hits: [{ f: 5, n: 3, seg: PSG_ARM_F, pad: 20, dmg: 34, stun: 17, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'psgSilk', sfx: 'psgSilkHit' }],
    ev: [[3, 'psgStepFx'], [5, 'psgPalmFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Toque de Âmbar', s: 6, a: 3, r: 13,
    anim: [[0, 'psgPalm'], [3, { p: 'psgAmberW', gh: 0.2 }, 'o'], [6, { p: 'psgAmber', gh: 0.5 }, 'snap'], [9, 'psgAmber'], [13, 'psgAmberEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 250], [7, 0]],
    hits: [{ f: 6, n: 3, seg: PSG_ARM_B, pad: 20, dmg: 32, stun: 20, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'psgAmberHit', sfx: 'psgAmberHit' }],
    ev: [[3, 'psgStepFx'], [6, 'psgAmberFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // o leque de véu: os dois braços abrem o tecido e ele estala na frente
  H: {
    name: 'Leque de Véu', s: 13, a: 4, r: 19,
    anim: [[0, 'ready'], [6, { p: 'psgFanW', gh: 0.1 }, 'o'], [11, { p: 'psgFanW', hip: [-14, -84] }, 'sine'], [13, { p: 'psgFan', gh: 0.8 }, 'snap'], [17, 'psgFan'], [25, 'psgFanEnd', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [10, -20], [12, 300], [16, 60], [18, 0]],
    hits: [{ f: 13, n: 4, box: PSG_VEIL_H, dmg: 76, stun: 26, bstun: 16, kb: [460, 0], stop: 8, h: 'mid', fx: 'psgVeilHit', sfx: 'psgVeilCrack', big: 1, chip: 5 }],
    ev: [[6, 'psgVeilUpFx'], [13, 'psgVeilFx']],
    cancel: ['S', 'X'], cw: [13, 30],
  },
  // o passo de cetim: avança com o ombro e o véu esticado entre os pulsos
  HF: {
    name: 'Passo de Cetim', s: 14, a: 5, r: 19,
    anim: [[0, 'ready'], [8, { p: 'psgSatinW', gh: 0.2 }, 'o'], [12, { p: 'psgSatinW', hip: [-18, -72] }], [14, { p: 'psgSatin', gh: 1 }, 'snap'], [19, 'psgSatin'], [26, 'psgSatinEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [13, 900], [18, 360], [21, 0]],
    hits: [{ f: 14, n: 5, seg: [PSG_BODY, PSG_ARM_F], pad: 34, dmg: 72, stun: 28, bstun: 16, kb: [620, 0], stop: 8, h: 'mid', fx: 'psgSatinHit', sfx: 'psgSatin', big: 1, chip: 5 }],
    ev: [[11, 'psgRushFx'], [14, 'psgVeilFx']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  // a fonte de perfume: a palma sobe com o perfume — lança
  HU: {
    name: 'Fonte de Perfume', s: 11, a: 5, r: 20,
    anim: [[0, 'ready'], [5, { p: 'psgFountW', gh: 0.2 }, 'o'], [11, { p: 'psgFount', gh: 0.9 }, 'snap'], [14, 'psgFountTop'], [17, { p: 'psgFountTop', gh: 0.3 }], [26, { p: 'psgFall', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 300], [11, 60], [13, 0]],
    hits: [{ f: 11, n: 5, seg: PSG_ARM_F, pad: 28, dmg: 62, stun: 34, bstun: 14, kb: [60, -1040], akb: [60, -1000], stop: 8, h: 'mid', fx: 'psgScentUp', sfx: 'psgFountain', big: 1, jp: 0 }],
    ev: [[5, 'psgScentFx'], [11, 'psgFountFx']],
    jc: true, cancel: ['S', 'X'], cw: [11, 26],
  },
  K: {
    name: 'Ponta de Sapatilha', s: 8, a: 4, r: 13,
    anim: [[0, 'ready'], [4, 'psgToeW', 'o'], [8, { p: 'psgToe', gh: 0.4 }, 'o'], [12, 'psgToe'], [16, { p: 'psgToeEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 340], [8, 80], [10, 0]],
    hits: [{ f: 8, n: 4, seg: PSG_LEG_F, pad: 22, dmg: 50, stun: 19, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'psgKick', sfx: 'psgKick' }],
    ev: [[4, 'psgStepFx'], [8, 'psgKickFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 19],
  },
  KD: {
    name: 'Rasteira de Barra', s: 9, a: 5, r: 16,
    anim: [[0, 'ready'], [4, 'psgSweepW', 'o'], [9, { p: 'psgSweep', gh: 0.5 }, 'snap'], [14, 'psgSweep'], [21, 'psgSweepW', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 360], [9, 0]],
    hits: [{ f: 9, n: 5, seg: PSG_SHIN_F, pad: 34, dmg: 48, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'psgKick', sfx: 'psgSweep' }],
    ev: [[4, 'psgStepFx'], [9, 'psgHemFx']],
    cancel: ['S', 'X'], cw: [9, 21],
  },
  JL: {
    name: 'Pulso no Ar', s: 5, a: 4, r: 10, air: true, landLag: 5,
    anim: [[0, 'psgFall'], [3, 'psgAirPalmW', 'o'], [5, { p: 'psgAirPalm', gh: 0.5 }, 'snap'], [9, { p: 'psgAirPalm', gh: 0.2 }], [19, { p: 'psgFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: PSG_ARM_F, pad: 22, dmg: 32, stun: 18, kb: [220, -180], akb: [200, -320], stop: 5, h: 'high', fx: 'psgSilk', sfx: 'psgSilkHit' }],
    ev: [[5, 'psgPalmFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 15],
  },
  JK: {
    name: 'Joelho de Seda', s: 6, a: 5, r: 11, air: true, landLag: 5,
    anim: [[0, 'psgFall'], [3, 'psgAirKneeW', 'o'], [6, { p: 'psgAirKnee', gh: 0.6 }, 'snap'], [11, { p: 'psgAirKnee', gh: 0.2 }], [22, { p: 'psgFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 5, seg: [PSG_KNEE, PSG_SHIN_F], pad: 24, dmg: 44, stun: 20, kb: [300, -120], akb: [280, -320], stop: 6, h: 'high', fx: 'psgKick', sfx: 'psgKick' }],
    ev: [[6, 'psgKickFx']],
    cancel: ['JH', 'JS'], cw: [6, 16],
  },
  JH: {
    name: 'Véu Descendente', s: 9, a: 6, r: 13, air: true, landLag: 8,
    anim: [[0, 'psgFall'], [4, { p: 'psgAirVeilW', gh: 0.2 }, 'o'], [9, { p: 'psgAirVeil', gh: 0.8 }, 'snap'], [15, { p: 'psgAirVeil', gh: 0.4 }], [28, { p: 'psgFall', gh: 0 }, 'sine']],
    impulse: [[9, 560, 120]],
    hits: [{ f: 9, n: 6, box: PSG_VEIL_AIR, dmg: 60, stun: 22, kb: [260, -200], akb: [200, 780], gb: true, stop: 7, h: 'high', fx: 'psgVeilHit', sfx: 'psgVeilCrack', big: 1 }],
    ev: [[4, 'psgVeilUpFx'], [9, 'psgVeilFx']],
  },
};
