// Golpes da Ann (dados): o estado da mecânica, os ganchos e a base. Os outros: ann-plus.js (direções e aéreos),
// ann-special.js (especiais, supremo e IA), ann-combos.js (sequências) e ann-extra.js (Fragmentos, gerente, cadastro).
//
// MECÂNICA — GELO VERDADEIRO (estado da simulação, prefixo `anv`):
//  - GARRA ERRANTE (SF): o projétil anvGarra rasga o chão; com ela viva, o SF seguinte vira EMERGIR NA GARRA (`SF~E`,
//    trocado em afterState): Ann reaparece nela num estouro. Sem reativação, vira um Fragmento no fim do caminho.
//  - GRILHÃO DE GEADA (SD): prende os pés por 50 q (anvRootT: moveK 0,08, sem pulo), aplicado em onContact.
//  - FRAGMENTOS: até 3 corpos de um MoveGoWorld em F.anvW (Float64Array; structuredClone no replay) e F.anvFs/Ft/Fk/Fn.
//    O gerente PROJ.anvMestre anda o mundo, testa os acertos e detona (ann-extra.js).
//  - MAUSOLÉU (HD): auto-estase invulnerável com nevasca; o estouro detona os Fragmentos.
'use strict';

const ANV_FRAGS = 3, ANV_FRAG_LIFE = 480;
const ANV_ROOT_T = 50, ANV_ROOT_K = 0.08;
const ANV_TOMB_INV = [6, 34], ANV_TOMB_BURST = 35, ANV_TOMB_CD = 210, ANV_TOMB_R = 240, ANV_TOMB_SLOW = 0.5;
const ANV_GARRA_V = 390, ANV_GARRA_LIFE = 52;

// linhas de juntas dos acertos
const ANV_ARM_F = ['sh', 'eF', 'hF'];
const ANV_ARM_B = ['sh', 'eB', 'hB'];
const ANV_LEG = ['kF', 'fF'];
const ANV_LEG_HIP = ['hip', 'kF', 'fF'];
const ANV_HEEL_HIP = ['hip', 'kB', 'fB'];

const anvLim = () => ARENA.half - ARENA.wallPad;
// o rival como estava no fim do quadro anterior (igual para os dois slots)
const anvFoe = O => histAt(O, 0) || O;
// o lado de um empate: com d exatamente 0 fica o lado de antes (o sgn do motor dá 1 no zero)
const anvSide = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);

// ---------- estado ----------
function anvInit(M, F) {
  if (F.anvRound === M.round && F.anvFs) return;
  F.anvRound = M.round;
  F.anvFs = [0, 0, 0]; F.anvFt = [0, 0, 0]; F.anvFk = [0, 0, 0]; F.anvFn = [0, 0, 0]; F.anvKick = [-1, -1, -1]; F.anvFhit = [0, 0, 0];
  F.anvW = typeof anvWorldMake === 'function' ? anvWorldMake() : null;
  F.anvSeq = 0; F.anvSwapAt = -1; F.anvEmergeAt = -100000;
  // contadores (testes, equilíbrio e a IA)
  F.anvGarras = 0; F.anvEmerges = 0; F.anvRoots = 0; F.anvSig = 0; F.anvFrags = 0; F.anvBursts = 0; F.anvRams = 0; F.anvTombs = 0; F.anvCones = 0;
}
const anvFragCount = F => (F.anvFs ? F.anvFs[0] + F.anvFs[1] + F.anvFs[2] : 0);
// a Garra viva desta Ann (a refletida não conta: o dono mudou)
function anvGarraOf(M, F) {
  for (const P of M.projectiles) if (!P.dead && P.type === 'anvGarra' && P.owner === F.slot && P.o.by === F.slot) return P;
  return null;
}

// ---------- ganchos ----------
function anvOnTick(M, F, O) {
  anvInit(M, F);
  if (typeof anvEnsureMestre === 'function' && !M.cine) anvEnsureMestre(M, F, O);
}
function anvOnStart(M, F, O, id) {
  anvInit(M, F);
  if (id === 'HD') F.anvTombs++;
  // a jogada assinatura: Garra → Emergir → Grilhão
  if (id === 'SD' && M.frame - F.anvEmergeAt <= 45) F.anvSig++;
}
// Emergir na Garra: o SF que começa com a Garra viva troca pelo golpe oculto (no quadro em que começa)
function anvAfterState(M, F) {
  if (!F.anvFs || F.st !== 'attack' || F.mv !== 'SF' || F.anvSwapAt === F.mvAt) return;
  F.anvSwapAt = F.mvAt;
  if (!anvGarraOf(M, F)) return;
  const mv = charOf(F).moves['SF~E'];
  if (!mv) return;
  F.mv = 'SF~E';
  playAnim(F, mv.animId);
}
// prende os pés (o Grilhão e os golpes marcados `anvRoot`): só no chão
function anvRoot(M, A, D, t) {
  if (D.hp <= 0 || D.y < -4) return;
  D.anvRootT = Math.max(D.anvRootT || 0, t);
  D.moveK = ANV_ROOT_K; D.moveT = Math.max(D.moveT, t);
  D.noJump = Math.max(D.noJump || 0, t);
  A.anvRoots++;
  emit(M, 'anvRoot', D, { by: A.slot, t });
}
function anvOnContact(M, A, D, r, h, p, P) {
  if (!A.anvFs) return;
  if (r === 'hit' && h.anvRoot) anvRoot(M, A, D, h.anvRoot);
  if (r === 'hit' && P && P.type === 'anvGarra') A.anvGarraHits = (A.anvGarraHits || 0) + 1;
}
Object.assign(ANV_DEF, { onTick: anvOnTick, onStart: anvOnStart, afterState: anvAfterState, onContact: anvOnContact });

// ---------- ajudas dos roteiros ----------
// leva a Ann até (tx, ty) neste quadro, compensando a gravidade
function anvGoTo(F, tx, ty) {
  const lim = anvLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o rival num ponto do mundo (a base do lerp é o fim do quadro anterior: igual nos dois slots)
function anvHoldAt(O, x, y, k, anim) {
  const Q = anvFoe(O);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(Q.x, clamp(x, -anvLim(), anvLim()), k); O.y = Math.min(-2, lerp(Q.y, y, k));
  O.vx = 0; O.grav = 1; O.noPush = 1;
  O.vy = O.slot === 1 ? -statsOf(O).gravity * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT : 0;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const ANV_HELD_ST = new Set(['hitstun', 'juggle']);
const anvCanHold = (F, O) => (F.hitMask & 1) && ANV_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o rival de pé onde está enquanto a Ann trabalha em volta dele
function anvPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !anvCanHold(F, O)) return false;
  const Q = anvFoe(O);
  if (Q.y < -2) { anvHoldAt(O, Q.x, Q.y, 0.4, 'airHit'); return true; }
  O.x = Q.x; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// leva o rival junto, à frente, a `gap`
function anvCarryAhead(F, O, gap, k) {
  O.x = lerp(anvFoe(O).x, clamp(F.x + F.face * gap, -anvLim(), anvLim()), k);
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
}

// ---------- poses de base ----------
Object.assign(ANV_DEF.poses, anvPoses({
  // toque gélido: a mão da frente recua ao peito e estoca com as garras
  anvJabW: { hip: [-6, -86], ln: -2, hd: -4, hF: [16, -18], hB: [10, 32], fF: [22, 0], fB: [-26, 0], aux: 0.6 },
  anvJab: { hip: [8, -84], ln: 10, hd: -8, hF: [62, -18], hB: [-10, 30], fF: [34, 0], fB: [-24, -2], aux: 1, glow: 0.4 },
  anvJabEnd: { hip: [6, -85], ln: 6, hd: -6, hF: [46, -12], hB: [-6, 30], fF: [32, 0], fB: [-24, 0], aux: 0.8 },
  // garra de revés: a mão de trás sobe atrás do ombro e rasga de lado
  anvSlashW: { hip: [-6, -86], ln: -6, hd: 2, hF: [30, -6], hB: [-16, -40], fF: [22, 0], fB: [-26, 0], aux: 0.5 },
  anvSlash: { hip: [10, -82], ln: 14, hd: -8, hF: [8, 20], hB: [56, 6], fF: [36, 0], fB: [-26, -2], aux: 0.5, glow: 0.4 },
  anvSlashEnd: { hip: [8, -84], ln: 10, hd: -6, hF: [14, 16], hB: [44, 18], fF: [34, 0], fB: [-26, 0], aux: 0.4 },
  // lâmina do abismo: as duas mãos descem até o chão e puxam a lâmina para cima
  anvBladeW: { hip: [-8, -70], ln: 24, hd: 4, hF: [40, 44], hB: [30, 48], fF: [26, 0], fB: [-30, 0], aux: 0.8, glow: 0.4 },
  anvBlade: { hip: [10, -88], ln: -10, hd: -14, hF: [44, -50], hB: [30, -46], fF: [36, 0], fB: [-26, -4], aux: 1, glow: 1 },
  anvBladeEnd: { hip: [8, -86], ln: -4, hd: -10, hF: [44, -30], hB: [24, -26], fF: [34, 0], fB: [-26, 0], aux: 0.7, glow: 0.4 },
  // avanço do monólito: desliza e crava a palma
  anvPalmW: { hip: [-14, -84], ln: -6, hd: 2, hF: [6, -10], hB: [-24, 22], fF: [20, 0], fB: [-34, 0], aux: 0.3, glow: 0.3 },
  anvPalm: { hip: [24, -80], ln: 18, hd: -10, hF: [62, -10], hB: [-30, 26], fF: [52, 0], fB: [-20, -4], aux: 0.2, glow: 1 },
  anvPalmEnd: { hip: [20, -82], ln: 12, hd: -8, hF: [52, -4], hB: [-24, 26], fF: [48, 0], fB: [-22, 0], glow: 0.4 },
  // coroa de pontas: agacha com a mão baixa e a ergue reta; a coroa brota acima da cabeça
  anvCrownW: { hip: [-2, -66], ln: 18, hd: -2, hF: [26, 30], hB: [-20, 22], fF: [26, 0], fB: [-28, 0], aux: 0.6, glow: 0.3 },
  anvCrown: { hip: [6, -94], ln: -10, hd: -20, hF: [18, -62], hB: [-28, 6], fF: [26, 0], fB: [-20, -6], aux: 1, glow: 1 },
  anvCrownTop: { hip: [4, -94], ln: -14, hd: -22, hF: [10, -64], hB: [-28, 12], fF: [24, 0], fB: [-18, -8], aux: 0.8, glow: 0.6 },
  // varrida do manto: o chute sai de dentro da saia, alto
  anvKickW: { hip: [-8, -86], ln: -2, hd: -4, hF: [30, -14], hB: [-22, 10], fF: [16, -32], fB: [-26, 0], aux: 0.4 },
  anvKick: { hip: [4, -86], ln: -18, hd: 4, hF: [22, -24], hB: [-34, -2], fF: [84, -58], fB: [-24, 0], aux: 0.4, glow: 0.3 },
  anvKickEnd: { hip: [6, -86], ln: -8, hd: 0, hF: [28, -16], hB: [-30, 4], fF: [56, -22], fB: [-24, 0], aux: 0.4 },
  // espinho rasteiro: o joelho sobe e o pé pisa à frente
  anvStompW: { hip: [-4, -88], ln: -4, hd: -6, hF: [34, -16], hB: [-24, 8], fF: [20, -40], fB: [-22, 0], aux: 0.5 },
  anvStomp: { hip: [12, -74], ln: 16, hd: 6, hF: [40, 4], hB: [-30, -6], fF: [52, 0], fB: [-28, 0], aux: 0.5, glow: 0.8 },
  // no ar
  anvAirJabW: { hip: [0, -92], ln: 2, hd: -4, hF: [16, -22], hB: [-24, 6], fF: [18, -36], fB: [-8, -22], aux: 0.6 },
  anvAirJab: { hip: [0, -90], ln: 20, hd: -10, hF: [58, 18], hB: [-30, 6], fF: [22, -34], fB: [-10, -16], aux: 1 },
  anvAirHeelW: { hip: [0, -92], ln: 8, hd: -2, hF: [26, -18], hB: [-26, -6], fF: [4, -44], fB: [-14, -28] },
  anvAirHeel: { hip: [0, -90], ln: -14, hd: 4, hF: [24, -22], hB: [-30, -10], fF: [66, -26], fB: [-18, -26], glow: 0.3 },
  anvAirFanW: { hip: [0, -92], ln: -16, hd: 10, hF: [20, -58], hB: [-6, -56], fF: [18, -34], fB: [-12, -22], aux: 0.8, glow: 0.4 },
  anvAirFan: { hip: [0, -90], ln: 30, hd: -12, hF: [56, 24], hB: [40, 34], fF: [-16, -42], fB: [-32, -30], aux: 1, glow: 1 },
}));

MOVES.ann = {
  L1: {
    name: 'Toque Gélido', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [2, 'anvJabW', 'o'], [5, { p: 'anvJab', gh: 0.3 }, 'snap'], [8, 'anvJab'], [12, 'anvJabEnd', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [6, 0]],
    hits: [{ f: 5, n: 3, seg: ANV_ARM_F, pad: 30, dmg: 30, stun: 18, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'anvIce', sfx: 'anvCut' }],
    ev: [[2, 'anvGlideFx'], [5, 'anvClawFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Garra de Revés', s: 6, a: 3, r: 14,
    anim: [[0, 'anvJab'], [3, { p: 'anvSlashW', gh: 0.2 }, 'o'], [6, { p: 'anvSlash', gh: 0.5 }, 'snap'], [9, 'anvSlash'], [14, 'anvSlashEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: ANV_ARM_B, pad: 21, dmg: 34, stun: 21, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'anvIce', sfx: 'anvCut' }],
    ev: [[3, 'anvGlideFx'], [6, 'anvSlashFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // a lâmina do abismo: as mãos puxam do chão uma lâmina de Gelo Verdadeiro que corta de baixo para cima
  H: {
    name: 'Lâmina do Abismo', s: 13, a: 4, r: 20, anvRam: true,
    anim: [[0, 'ready'], [6, { p: 'anvBladeW', gh: 0.1 }, 'o'], [11, { p: 'anvBladeW', hip: [-10, -66] }, 'sine'], [13, { p: 'anvBlade', gh: 0.9 }, 'snap'], [17, 'anvBlade'], [26, 'anvBladeEnd', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [10, -20], [12, 300], [16, 60], [19, 0]],
    hits: [{ f: 13, n: 4, box: [24, -200, 130, 200], dmg: 80, stun: 26, bstun: 17, kb: [420, -120], akb: [380, -420], stop: 9, h: 'mid', fx: 'anvHeavy', sfx: 'anvHeavy', big: 1, chip: 5 }],
    ev: [[6, 'anvFrostFx'], [13, 'anvBladeFx']],
    cancel: ['S', 'X'], cw: [13, 31],
  },
  // o avanço do monólito: desliza e crava um espinho com a palma que empurra até a parede
  HF: {
    name: 'Avanço do Monólito', s: 14, a: 5, r: 20, anvRam: true,
    anim: [[0, 'ready'], [8, { p: 'anvPalmW', gh: 0.2 }, 'o'], [12, { p: 'anvPalmW', hip: [-18, -82] }], [14, { p: 'anvPalm', gh: 1 }, 'snap'], [19, 'anvPalm'], [27, 'anvPalmEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [13, 780], [18, 320], [22, 0]],
    hits: [{ f: 14, n: 5, seg: ANV_ARM_F, pad: 30, dmg: 76, stun: 28, bstun: 16, kb: [660, 0], akb: [600, -300], wb: true, stop: 9, h: 'mid', fx: 'anvSpike', sfx: 'anvSpike', big: 1, chip: 5 }],
    ev: [[11, 'anvGlideFx'], [14, 'anvPalmFx']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  // a coroa de pontas: a mão sobe e as pontas brotam acima da cabeça — lança
  HU: {
    name: 'Coroa de Pontas', s: 10, a: 5, r: 21, anvRam: true,
    anim: [[0, 'ready'], [5, { p: 'anvCrownW', gh: 0.2 }, 'o'], [10, { p: 'anvCrown', gh: 0.9 }, 'snap'], [13, 'anvCrownTop'], [16, { p: 'anvCrownTop', gh: 0.3 }], [26, { p: 'anvFall', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 260], [10, 40], [12, 0]],
    hits: [{ f: 10, n: 5, box: [-20, -250, 140, 170], dmg: 68, stun: 34, bstun: 14, kb: [60, -1050], akb: [60, -1000], stop: 8, h: 'mid', fx: 'anvSpike', sfx: 'anvSpike', big: 1, jp: 0 }],
    ev: [[5, 'anvFrostFx'], [10, 'anvCrownFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Varrida do Manto', s: 7, a: 4, r: 14, anvRam: true,
    anim: [[0, 'ready'], [3, 'anvKickW', 'o'], [7, { p: 'anvKick', gh: 0.4 }, 'o'], [11, 'anvKick'], [16, { p: 'anvKickEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [7, 80], [9, 0]],
    hits: [{ f: 7, n: 4, seg: ANV_LEG_HIP, pad: 21, dmg: 48, stun: 19, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'anvKick', sfx: 'anvKick' }],
    ev: [[3, 'anvGlideFx'], [7, 'anvKickFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Espinho Rasteiro', s: 9, a: 4, r: 17,
    anim: [[0, 'ready'], [4, 'anvStompW', 'o'], [9, { p: 'anvStomp', gh: 0.5 }, 'snap'], [13, 'anvStomp'], [21, 'anvStompW', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 140], [9, 0]],
    hits: [{ f: 9, n: 4, box: [40, -70, 120, 70], dmg: 46, stun: 20, bstun: 12, kb: [180, 0], kd: true, stop: 6, h: 'low', fx: 'anvSpike', sfx: 'anvSpike' }],
    ev: [[4, 'anvGlideFx'], [9, 'anvStompFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Toque Suspenso', s: 5, a: 4, r: 10, air: true, landLag: 5,
    anim: [[0, 'anvFall'], [3, 'anvAirJabW', 'o'], [5, { p: 'anvAirJab', gh: 0.5 }, 'snap'], [9, { p: 'anvAirJab', gh: 0.2 }], [19, { p: 'anvFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: ANV_ARM_F, pad: 32, dmg: 30, stun: 18, kb: [220, -160], akb: [200, -320], stop: 5, h: 'high', fx: 'anvIce', sfx: 'anvCut' }],
    ev: [[5, 'anvClawFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 15],
  },
  JK: {
    name: 'Calcanhar de Cristal', s: 6, a: 5, r: 12, air: true, landLag: 5,
    anim: [[0, 'anvFall'], [3, 'anvAirHeelW', 'o'], [6, { p: 'anvAirHeel', gh: 0.6 }, 'snap'], [11, { p: 'anvAirHeel', gh: 0.2 }], [23, { p: 'anvFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 5, seg: [ANV_LEG], pad: 24, dmg: 46, stun: 20, kb: [320, -120], akb: [300, -320], stop: 6, h: 'high', fx: 'anvKick', sfx: 'anvKick' }],
    ev: [[6, 'anvKickFx']],
    cancel: ['JH', 'JS'], cw: [6, 17],
  },
  JH: {
    name: 'Leque Glacial', s: 9, a: 6, r: 14, air: true, landLag: 9,
    anim: [[0, 'anvFall'], [4, { p: 'anvAirFanW', gh: 0.2 }, 'o'], [9, { p: 'anvAirFan', gh: 0.9 }, 'snap'], [15, { p: 'anvAirFan', gh: 0.4 }], [29, { p: 'anvFall', gh: 0 }, 'sine']],
    hits: [{ f: 9, n: 6, box: [0, -150, 160, 190], dmg: 70, stun: 22, kb: [300, -200], akb: [260, 700], gb: true, stop: 8, h: 'high', fx: 'anvHeavy', sfx: 'anvHeavy', big: 1 }],
    ev: [[4, 'anvFrostFx'], [9, 'anvFanFx']],
  },
};
