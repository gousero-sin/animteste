// Feiticeira do Caos — a mecânica (O Lance) e os golpes de base: o corte de carta, o dorso da luva, o maço fechado como
// martelo, a estocada de ás, a virada de carta que lança, o salto agulha, a rasteira de saia e os aéreos. Os outros
// ficam em hex-special.js (especiais, ↓ e ← pesados, supremo e IA), hex-plus.js (direções, aéreos de ↓ e o combo
// neutro), hex-combos.js (sequências e o cadastro em CHAR_DEFS) e hex-extra.js (o que os dados fazem na mesa).
//
// MECÂNICA DE ASSINATURA — O LANCE. Tudo é estado da simulação (determinístico, sem acaso), com o prefixo `fcx`:
//  - DADOS F.fcxDie = [rubro, negro], faces 1 a 6; cada round e cada volta começam em [1, 4].
//  - RUBRO +1 (6 volta a 1) quando um golpe DELA acerta: uma vez por golpe (F.fcxCountAt = F.mvAt); projéteis levam
//    P.fcxAt = F.mvAt no disparo e contam pela mesma marca. Bloqueado não conta; o X e o resultado do lance não contam.
//  - NEGRO +1 quando um golpe DO RIVAL acerta nela ou ela bloqueia, uma vez por golpe dele (F.fcxFoeAt = A.mvAt; o
//    projétil dele pelo P.fcxFoe gravado na primeira vez).
//  - FICHAS F.fcxBet (0 a 2): sobem a cada Rubro +1, zeram na volta dos dados. Dupla só VALE com as duas fichas; com
//    menos é DUPLA FRIA e o lance sai como Lance Simples.
//  - DUPLA quando rubro === negro (sai na face do Negro); faltam (negro − rubro) mod 6 acertos dela. SETE: soma 7.
//  - AVESSO (SB, hex-special.js) vira os dois dados para a face oposta (7 − face): inverte a conta, mantém o Sete.
//  - JOGAR OS DADOS (SD) gasta o lance: os dados saem (PROJ.fcxDie), F.fcxAway conta 90 quadros (20 no Sete) e eles
//    voltam em [1, 4] com fcxBet = 0. Fora da mão, canStart recusa SD e SB e nada conta.
//  - AZAR (F.fcxJinx, até 420 quadros ou um golpe): o próximo golpe do rival que a acertaria escorrega inteiro
//    (absorbHit), só com ela livre e sem bloquear.
//  - GAIOLA do Terno (F.fcxCage): segura o rival no ar ou de pé por até 50 quadros; um Terno por queda.
'use strict';

const FCX_START = [1, 4];
const FCX_AWAY_T = 90, FCX_SEVEN_AWAY = 20, FCX_JINX_T = 420, FCX_FLIP_CD = 300, FCX_CAGE_T = 50, FCX_BET_MAX = 2;
// o que cada dupla faz (pela face do Negro) e o nome na mesa
const FCX_KIND = ['', 'snake', 'deuce', 'cage', 'block', 'needle', 'big'];
const FCX_PAIR_NAME = ['', 'OLHO DE COBRA', 'DUQUES', 'TERNOS', 'QUADRAS', 'QUINAS', 'SENAS'];
const FCX_LANCE_NAME = {
  simple: 'Lance Simples', seven: 'Sete da Sorte', snake: 'Olho de Cobra', deuce: 'Par de Duques', cage: 'Par de Ternos',
  block: 'Par de Quadras', needle: 'Par de Quinas', big: 'Par de Senas',
};
// estados em que o Azar age (ela livre) e em que o rival "voltou ao neutro" (libera o próximo Terno)
const FCX_JINX_ST = new Set(['idle', 'walk', 'run', 'dash', 'attack', 'air', 'land', 'brake']);
const FCX_FREE_ST = new Set(['idle', 'walk', 'run', 'crouch', 'block', 'land', 'brake', 'dash', 'backdash', 'prejump', 'attack', 'air', 'down', 'koDown']);

const FCX_HAND = ['eF', 'hF'];
const FCX_CARD = ['eF', 'hF', 'sigil'];
const FCX_BACKHAND = ['eB', 'hB'];
const FCX_LEG = ['kF', 'fF'];
const FCX_LEG_HIP = ['hip', 'kF', 'fF'];
const FCX_HEEL = ['kB', 'fB'];

const fcxLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado ----------
function fcxInit(M, F) {
  if (F.fcxRound === M.round) return;
  F.fcxRound = M.round;
  F.fcxDie = FCX_START.slice(); F.fcxBet = 0; F.fcxAway = 0; F.fcxAwayT = 0; F.fcxJinx = 0;
  F.fcxCountAt = -1; F.fcxFoeAt = -1; F.fcxCage = null; F.fcxCageUsed = 0; F.fcxLance = '';
}
const fcxPair = F => F.fcxDie[0] === F.fcxDie[1];
const fcxHot = F => fcxPair(F) && F.fcxBet >= FCX_BET_MAX;
const fcxSeven = F => F.fcxDie[0] + F.fcxDie[1] === 7;
// quantos acertos dela faltam para a dupla (na face do Negro)
const fcxNeed = F => ((F.fcxDie[1] - F.fcxDie[0]) % 6 + 6) % 6;
// o que sai se ela jogar agora (null: os dados estão fora da mão)
function fcxLanceOf(F) {
  if (F.fcxAway > 0) return null;
  if (fcxHot(F)) return FCX_KIND[F.fcxDie[1]];
  if (fcxSeven(F)) return 'seven';
  return 'simple';
}
// um dado vira uma face (6 volta a 1); a vista mostra o tombo e o número que sobe
function fcxTurn(M, F, i, why) {
  F.fcxDie[i] = F.fcxDie[i] % 6 + 1;
  if (i === 0) F.fcxBet = Math.min(FCX_BET_MAX, F.fcxBet + 1);
  emit(M, 'fcxTick', F, { die: i, face: F.fcxDie[i], why, faces: F.fcxDie.slice(), bet: F.fcxBet, hot: fcxHot(F), seven: fcxSeven(F) });
}
// o Avesso: os dois dados para a face oposta, como dados de verdade
function fcxFlip(M, F) {
  const from = F.fcxDie.slice();
  F.fcxDie = [7 - F.fcxDie[0], 7 - F.fcxDie[1]];
  emit(M, 'fcxFlip', F, { from, faces: F.fcxDie.slice(), hot: fcxHot(F), seven: fcxSeven(F), need: fcxNeed(F) });
}
function fcxReturn(M, F) {
  F.fcxDie = FCX_START.slice(); F.fcxBet = 0; F.fcxAway = 0;
  emit(M, 'fcxBack', F, { faces: F.fcxDie.slice() });
}

// ---------- a gaiola do Terno ----------
const FCX_HELD_ST = new Set(['hitstun', 'juggle']);
function fcxCageFree(M, F, O) {
  if (!F.fcxCage) return;
  F.fcxCage = null;
  if (O) O.grav = 1;
  emit(M, 'fcxCageOpen', F, { target: O ? O.slot : -1 });
}
// segura o rival no ponto da gaiola: reescrito no onTick e no afterState dela (a gravidade não o arrasta, venha ele
// antes ou depois dela no passo)
function fcxCageHold(M, F, O, tick) {
  const c = F.fcxCage;
  if (!c || !O) return;
  if (tick) c.t--;
  if (c.t <= 0 || FCX_HELD_ST.has(F.st) || !FCX_HELD_ST.has(O.st) || M.cine) { fcxCageFree(M, F, O); return; }
  O.x = c.x; O.y = c.y; O.vx = 0; O.vy = 0; O.grav = 0;
}

// ---------- passo por quadro ----------
function fcxOnTick(M, F, O) {
  fcxInit(M, F);
  if (F.fcxAway > 0 && --F.fcxAway === 0) fcxReturn(M, F);
  if (F.fcxJinx > 0 && --F.fcxJinx === 0) emit(M, 'fcxJinxEnd', F, {});
  // um Terno por queda: libera quando o rival volta ao neutro ou ao chão derrubado
  if (F.fcxCageUsed && !F.fcxCage && O && FCX_FREE_ST.has(O.st)) F.fcxCageUsed = 0;
  fcxCageHold(M, F, O, true);
}
function fcxAfterState(M, F, O) { fcxCageHold(M, F, O, false); }

// RUBRO: o golpe dela acertou (uma vez por golpe; projétil pela marca do disparo)
function fcxOnContact(M, A, D, r, h, p, P) {
  fcxInit(M, A);
  if (r !== 'hit' || h.cine || A.fcxAway > 0) return;
  const key = P ? P.fcxAt : A.mvAt;
  if (key === undefined || key === null || key === A.fcxCountAt) return;
  A.fcxCountAt = key;
  fcxTurn(M, A, 0, P ? 'proj' : 'hit');
}
// NEGRO: o golpe do rival acertou nela ou ela bloqueou (uma vez por golpe dele)
function fcxOnDefend(M, D, A, r, h, p, P) {
  fcxInit(M, D);
  if (h.cine || (r !== 'hit' && r !== 'block') || D.fcxAway > 0) return;
  if (P) { if (P.fcxFoe) return; P.fcxFoe = 1; } else { if (A.mvAt === D.fcxFoeAt) return; D.fcxFoeAt = A.mvAt; }
  fcxTurn(M, D, 1, r);
}
// a regra do bloqueio (isBlocking, combat.js), repetida porque não é exportada
function fcxGuarding(D) {
  if (D.y < -2) return false;
  if (D.st === 'block' || D.st === 'blockstun') return true;
  return (D.st === 'idle' || D.st === 'walk' || D.st === 'land' || D.st === 'brake') && held(D, IN.BLOCK);
}
// AZAR: o próximo golpe que a acertaria escorrega inteiro (golpe: máscara cheia; projétil: some)
function fcxAbsorbHit(M, D, A, hit, p, P) {
  fcxInit(M, D);
  if (!(D.fcxJinx > 0) || hit.cine || hit.grab || !FCX_JINX_ST.has(D.st) || fcxGuarding(D)) return false;
  D.fcxJinx = 0;
  if (P) killProj(M, P, 'fcxJinx');
  else { A.hitMask = 0x7fffffff; A.connected = true; }
  A.lockHandT = Math.max(A.lockHandT || 0, 40);
  if (!(A.moveT > 0 && A.moveK < 0.6)) { A.moveK = 0.6; A.moveT = 40; }
  emit(M, 'fcxSlip', D, { attacker: A.slot, px: p ? p[0] : D.x, py: p ? p[1] : D.y - 100, proj: !!P });
  return true;
}
// fora da mão os dados não se jogam nem viram
function fcxCanStart(M, F, id) {
  if ((id === 'SD' || id === 'SB') && (F.fcxAway || 0) > 0) return false;
  return true;
}
Object.assign(FCX_DEF, {
  onTick: fcxOnTick, afterState: fcxAfterState, onContact: fcxOnContact, onDefend: fcxOnDefend, absorbHit: fcxAbsorbHit, canStart: fcxCanStart,
});

// ---------- ajudas dos roteiros ----------
// leva a Feiticeira até (tx, ty) neste quadro, compensando a gravidade (caminho desenhado à mão)
function fcxGoTo(F, tx, ty) {
  const lim = fcxLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o oponente num ponto do mundo (atordoado, sem deslizar)
function fcxHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -fcxLim(), fcxLim()), k); O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
// o primeiro acerto entrou e o oponente ainda está atordoado
const fcxCanHold = (F, O) => (F.hitMask & 1) && FCX_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o oponente de pé onde está enquanto ela trabalha em volta dele
function fcxPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !fcxCanHold(F, O)) return false;
  if (O.y < -2) { fcxHoldAt(O, O.x, O.y, 0.4, 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
const fcxFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

// ---------- poses de base ----------
Object.assign(FCX_DEF.poses, fcxPoses({
  // corte de carta: o maço volta ao ombro com a carta de pé e corta na horizontal, o braço inteiro
  fcxSlashW: { hip: [-4, -84], ln: -2, hd: -4, hF: [6, -34], hB: [-12, 38], fF: [22, 0], fB: [-18, 0], aux: 1, pa: -110 },
  fcxSlash: { hip: [12, -80], ln: 12, hd: -6, hF: [58, -14], hB: [-30, 20], fF: [42, 0], fB: [-24, 0], aux: 1, pa: 4 },
  fcxSlashEnd: { hip: [10, -82], ln: 8, hd: -6, hF: [40, 10], hB: [-24, 26], fF: [40, 0], fB: [-24, 0], aux: 0.8, pa: 50 },
  // dorso da luva: a mão de trás cruza e bate de costas
  fcxBackW: { hip: [-6, -82], ln: 0, hd: -2, hF: [16, 14], hB: [26, -26], fF: [26, 0], fB: [-20, 0], aux: 0.4, pa: 60 },
  fcxBack: { hip: [16, -78], ln: 16, hd: -8, hF: [-4, 20], hB: [58, -14], fF: [46, 0], fB: [-26, 0], aux: 0.4, pa: 80 },
  fcxBackEnd: { hip: [14, -80], ln: 12, hd: -6, hF: [6, 22], hB: [42, 4], fF: [44, 0], fB: [-26, 0], aux: 0.4, pa: 80 },
  // o maço fechado como martelo: as duas mãos juntas lá no alto e o corpo inteiro desce
  fcxHammerW: { hip: [-10, -86], ln: -14, hd: 6, hF: [10, -60], hB: [2, -58], fF: [24, 0], fB: [-26, 0], aux: 0 },
  fcxHammer: { hip: [20, -66], ln: 34, hd: -10, hF: [56, 18], hB: [50, 22], fF: [56, 0], fB: [-30, 0], glow: 0.6, aux: 0 },
  fcxHammerEnd: { hip: [16, -68], ln: 26, hd: -6, hF: [44, 30], hB: [36, 32], fF: [52, 0], fB: [-30, 0], aux: 0 },
  // estocada de ás: o passo de esgrima, o braço e a carta inteira numa linha
  fcxLungeW: { hip: [-12, -78], ln: -8, hd: 2, hF: [10, -6], hB: [-30, -24], fF: [24, 0], fB: [-30, 0], aux: 1, pa: 0 },
  fcxLunge: { hip: [30, -62], ln: 18, hd: -8, hF: [62, -8], hB: [-46, -26], fF: [82, 0], fB: [-30, 0], glow: 0.5, aux: 1, pa: -4 },
  fcxLungeEnd: { hip: [26, -66], ln: 12, hd: -6, hF: [52, 4], hB: [-40, -12], fF: [78, 0], fB: [-30, 0], aux: 0.8, pa: 10 },
  // virada de carta: agacha, a carta rente ao chão, e ela vira para o alto num arco só
  fcxFlipW: { hip: [-4, -58], ln: 26, hd: -10, hF: [34, 34], hB: [-24, 20], fF: [34, 0], fB: [-30, 0], aux: 1, pa: 70 },
  fcxFlipUp: { hip: [10, -92], ln: -10, hd: -18, hF: [40, -48], hB: [-30, 10], fF: [40, 0], fB: [-20, -10], glow: 0.6, aux: 1, pa: -80 },
  fcxFlipTop: { hip: [6, -94], ln: -16, hd: -20, hF: [22, -58], hB: [-30, 0], fF: [36, 0], fB: [-18, -14], aux: 0.8, pa: -110 },
  // salto agulha: o joelho sobe e o salto entra reto na altura do peito
  fcxStabW: { hip: [-6, -86], ln: -6, hd: -2, hF: [30, -20], hB: [-22, 30], fF: [26, -44], fB: [-14, 0], aux: 0.4, pa: -70 },
  fcxStab: { hip: [-4, -86], ln: -22, hd: 6, hF: [24, -14], hB: [-36, 20], fF: [84, -50], fB: [-16, 0], aux: 0.4, pa: -70 },
  fcxStabEnd: { hip: [0, -84], ln: -10, hd: 0, hF: [28, -18], hB: [-28, 26], fF: [48, -20], fB: [-16, 0], aux: 0.4, pa: -70 },
  // rasteira de saia: abaixa e a perna varre rente, a saia gira junto
  fcxSweepW: { hip: [-6, -58], ln: 22, hd: -8, hF: [34, 18], hB: [-22, 26], fF: [32, 0], fB: [-34, 0], aux: 0.3, pa: -20 },
  fcxSweep: { hip: [4, -40], ln: 34, hd: -12, hF: [40, 30], hB: [-34, 14], fF: [96, -4], fB: [-26, 0], aux: 0.3, pa: -20, turn: 0.15 },
  // no ar
  fcxAirCardW: { hip: [0, -90], ln: -6, hd: -6, hF: [6, -40], hB: [-24, 6], fF: [16, -36], fB: [-6, -22], aux: 1, pa: -120 },
  fcxAirCard: { hip: [0, -88], ln: 22, hd: -10, hF: [54, 16], hB: [-30, 4], fF: [20, -34], fB: [-10, -14], aux: 1, pa: 40 },
  fcxAirHeelW: { hip: [0, -90], ln: 10, hd: -4, hF: [26, -20], hB: [-24, -4], fF: [10, -50], fB: [-14, -30], aux: 0.4, pa: -60 },
  fcxAirHeel: { hip: [0, -88], ln: -20, hd: 6, hF: [16, -16], hB: [-34, -2], fF: [70, 18], fB: [-10, -30], aux: 0.4, pa: -60 },
  fcxAirHamW: { hip: [0, -92], ln: -18, hd: 10, hF: [14, -60], hB: [4, -58], fF: [18, -36], fB: [-12, -24], aux: 0 },
  fcxAirHam: { hip: [0, -86], ln: 36, hd: -10, hF: [54, 34], hB: [48, 38], fF: [-10, -40], fB: [-26, -30], glow: 0.7, aux: 0 },
}));

MOVES.hex = {
  L1: {
    name: 'Corte de Carta', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'fcxSlashW', 'o'], [5, { p: 'fcxSlash', gh: 0.4 }, 'snap'], [8, 'fcxSlash'], [12, 'fcxSlashEnd', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [6, 0]],
    hits: [{ f: 5, n: 3, seg: FCX_CARD, pad: 16, dmg: 30, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'fcxCut', sfx: 'fcxFlick' }],
    ev: [[5, 'fcxCardArc']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Dorso da Luva', s: 6, a: 3, r: 13,
    anim: [[0, 'fcxSlash'], [3, { p: 'fcxBackW', gh: 0.2 }, 'o'], [6, { p: 'fcxBack', gh: 0.6 }, 'snap'], [9, 'fcxBack'], [14, 'fcxBackEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 250], [7, 0]],
    hits: [{ f: 6, n: 3, seg: FCX_BACKHAND, pad: 20, dmg: 32, stun: 21, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'fcxSlap', sfx: 'fcxDeck' }],
    ev: [[6, 'fcxGloveFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // o maço fechado desce como martelo: as duas mãos lá no alto, o corpo inteiro atrás
  H: {
    name: 'Maço Fechado', s: 12, a: 4, r: 20,
    anim: [[0, 'ready'], [6, { p: 'fcxHammerW', gh: 0.1 }, 'o'], [10, { p: 'fcxHammerW', hip: [-12, -88] }, 'sine'], [12, { p: 'fcxHammer', gh: 1 }, 'snap'], [16, 'fcxHammer'], [25, 'fcxHammerEnd', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [9, -40], [11, 380], [15, 120], [18, 0]],
    hits: [{ f: 12, n: 4, seg: [['sh', 'eF', 'hF'], ['sh', 'eB', 'hB']], pad: 26, dmg: 70, stun: 26, bstun: 17, kb: [440, 0], stop: 9, h: 'high', fx: 'fcxDeckHit', sfx: 'fcxDeck', big: 1 }],
    ev: [[6, 'fcxRiffleFx'], [12, 'fcxDeckSlam']],
    cancel: ['S', 'X'], cw: [12, 30],
  },
  // estocada de ás: o passo de esgrima; o ás inteiro numa linha com o braço
  HF: {
    name: 'Estocada de Ás', s: 13, a: 5, r: 20,
    anim: [[0, 'ready'], [8, { p: 'fcxLungeW', gh: 0.2 }, 'o'], [11, { p: 'fcxLungeW', hip: [-16, -76] }], [13, { p: 'fcxLunge', gh: 1 }, 'snap'], [18, 'fcxLunge'], [26, 'fcxLungeEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 780], [17, 300], [21, 0]],
    hits: [{ f: 13, n: 5, seg: FCX_CARD, pad: 20, dmg: 70, stun: 28, bstun: 16, kb: [640, -120], stop: 9, h: 'mid', fx: 'fcxAce', sfx: 'fcxFlick', big: 1, chip: 4 }],
    ev: [[11, 'fcxHeelFx'], [13, 'fcxAceFx']],
    cancel: ['S', 'X'], cw: [13, 29],
  },
  // virada de carta: a carta rente ao chão vira para o alto num arco só — lança
  HU: {
    name: 'Virada de Carta', s: 10, a: 5, r: 21,
    anim: [[0, 'ready'], [5, { p: 'fcxFlipW', gh: 0.2 }, 'o'], [10, { p: 'fcxFlipUp', gh: 0.9 }, 'snap'], [13, 'fcxFlipTop'], [16, { p: 'fcxFlipTop', gh: 0.3 }], [26, { p: 'fcxFall', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 300], [10, 60], [12, 0]],
    hits: [{ f: 10, n: 5, seg: FCX_CARD, pad: 24, dmg: 48, stun: 36, bstun: 14, kb: [60, -1150], stop: 7, h: 'mid', fx: 'fcxCut', sfx: 'fcxFlick', big: 1, jp: 0 }],
    ev: [[10, 'fcxFlipArc']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Salto Agulha', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'fcxStabW', 'o'], [7, { p: 'fcxStab', gh: 0.5 }, 'snap'], [11, 'fcxStab'], [16, { p: 'fcxStabEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 360], [8, 100], [10, 0]],
    hits: [{ f: 7, n: 4, seg: FCX_LEG_HIP, pad: 20, dmg: 50, stun: 18, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'fcxHeel', sfx: 'fcxHeel' }],
    ev: [[7, 'fcxHeelArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Saia', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'fcxSweepW', 'o'], [8, { p: 'fcxSweep', gh: 0.6 }, 'snap'], [13, 'fcxSweep'], [21, 'fcxSweepW', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [9, 0]],
    hits: [{ f: 8, n: 5, seg: FCX_LEG, pad: 20, dmg: 50, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'fcxHeel', sfx: 'fcxWheel' }],
    ev: [[8, 'fcxSkirtSweep']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Carta que Cai', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'fcxFall'], [3, 'fcxAirCardW', 'o'], [5, { p: 'fcxAirCard', gh: 0.6 }, 'snap'], [9, { p: 'fcxAirCard', gh: 0.3 }], [20, { p: 'fcxFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: FCX_CARD, pad: 18, dmg: 36, stun: 18, kb: [220, -180], akb: [200, -340], stop: 4, h: 'high', fx: 'fcxCut', sfx: 'fcxFlick' }],
    ev: [[5, 'fcxCardArc']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Salto que Desce', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'fcxFall'], [3, 'fcxAirHeelW', 'o'], [6, { p: 'fcxAirHeel', gh: 0.7 }, 'snap'], [12, { p: 'fcxAirHeel', gh: 0.3 }], [23, { p: 'fcxFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: FCX_LEG_HIP, pad: 20, dmg: 44, stun: 20, kb: [320, -120], akb: [300, -320], stop: 5, h: 'high', fx: 'fcxHeel', sfx: 'fcxHeel' }],
    ev: [[6, 'fcxHeelArc']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  // de cima, o maço fechado desce com as duas mãos
  JH: {
    name: 'Maço de Cima', s: 8, a: 8, r: 13, air: true, landLag: 9,
    anim: [[0, 'fcxFall'], [4, { p: 'fcxAirHamW', gh: 0.2 }, 'o'], [8, { p: 'fcxAirHam', gh: 0.9 }, 'snap'], [16, { p: 'fcxAirHam', gh: 0.4 }], [29, { p: 'fcxFall', gh: 0 }, 'sine']],
    impulse: [[8, 880, 150]],
    hits: [{ f: 8, n: 8, seg: [['sh', 'eF', 'hF'], ['sh', 'eB', 'hB']], pad: 26, dmg: 62, stun: 22, kb: [260, -220], akb: [180, 900], gb: true, stop: 8, h: 'high', fx: 'fcxDeckHit', sfx: 'fcxDeck', big: 1 }],
    ev: [[4, 'fcxRiffleFx'], [8, 'fcxDeckSlam']],
  },
};
