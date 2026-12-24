// Bento, o Barqueiro das Duas Margens (id bento, prefixo bnt) · Travessia · motor 5.0 — golpes (dados) e a mecânica.
// Aqui: o estado da REMADA E VOLTA, os ganchos do lutador e a base (Mão de Proa, Bate-Remo, Empurrão de Través, Passo
// de Estiva, Içar a Vela, Pé de Cais, Rasteira de Convés e os aéreos). Os outros ficam em bento-plus.js (direções e
// aéreos de ↓), bento-special.js (as remadas e as versões de Cabo escritas à mão, SD, SU, SB, JS, JSD, o supremo e a
// IA), bento-combos.js (as dez sequências) e bento-extra.js (as versões de Cabo geradas dos outros golpes, o perfil da
// câmera e o cadastro).
//
// MECÂNICA DE ASSINATURA — REMADA E VOLTA. Tudo é estado da simulação (determinístico), no próprio lutador, prefixo bnt:
//  - F.bntTip: a ponta à frente (0 Pá, 1 Cabo). Cada round começa em Pá (bntInit, pela troca de M.round).
//  - onStart guarda a intenção (o golpe, o quadro e a ponta de partida); afterState, uma vez por ação, troca F.mv pela
//    versão de Cabo (`<id>~C`) quando a ponta de partida é o Cabo. A versão fica fixa até o fim do golpe.
//  - As quatro remadas (SN SF HD HB) invertem a ponta no roteiro, no primeiro quadro ativo da versão em curso, uma vez
//    por ação, acerte ou não (erro, guarda, aparo, absorção). O roteiro só roda com o golpe vivo: interrompida antes do
//    primeiro ativo, a ponta fica; depois, a troca fica.
//  - SD (Troca de Mão) inverte no quadro 12 (com ou sem alvo); interrompida até o 11, não inverte.
//  - Nenhum outro comando mexe na ponta (o supremo guarda a de partida e a devolve ao sair da cena).
//  - onContact e onDefend só contam estatística (acertos por ponta, punições do SD): não são relógio da troca.
'use strict';

const BNT_PA = 0, BNT_CABO = 1;
const BNT_ROW_IDS = ['SN', 'SF', 'HD', 'HB'];
const BNT_SD_FLIP = 12;
// o golpe de origem de uma versão (SN~C → SN)
const bntBaseId = id => (id && id.endsWith('~C') ? id.slice(0, -2) : id);

// linhas de juntas dos acertos
const BNT_ARM_F = ['sh', 'eF', 'hF'];
const BNT_ARM_B = ['sh', 'eB', 'hB'];
const BNT_SHAFT = ['hB', 'hF'];
const BNT_LEG = ['kF', 'fF'];
const BNT_LEG_HIP = ['hip', 'kF', 'fF'];
const BNT_HEEL = ['hip', 'kB', 'fB'];
const BNT_HEEL_LOW = ['kB', 'fB'];
const BNT_KNEE = ['hip', 'kF'];
const BNT_BODY = ['hip', 'chest', 'neck', 'sh'];
// a pá: do pulso de trás até a ponta (cobre a base colado); o cabo: das mãos até o anel
const BNT_OAR_PA = ['hB', 'hF', 'tip'];
const BNT_OAR_CABO = ['hB', 'hF', 'butt'];

const bntLim = () => ARENA.half - ARENA.wallPad;
// o rival como estava no fim do quadro anterior (igual para os dois slots)
const bntFoe = O => histAt(O, 0) || O;

// ---------- estado ----------
function bntInit(M, F) {
  if (F.bntRound === M.round) return;
  F.bntRound = M.round;
  F.bntTip = BNT_PA; F.bntVer = BNT_PA; F.bntVerAt = -1; F.bntSwapAt = -1;
  F.bntIntent = null; F.bntIntentAt = -1; F.bntIntentTip = BNT_PA; F.bntTipX = -1;
  // estatística do round (a IA e o equilíbrio leem; ninguém decide nada por ela)
  F.bntRows = [0, 0]; F.bntRowHits = [0, 0]; F.bntSwaps = 0; F.bntSds = 0; F.bntSdPun = 0; F.bntBlockedAt = -999;
}
// a ponta à frente; fora de luta (boneco da seleção, prévia) ou antes do primeiro passo do round, Pá
const bntTipOf = (F, M) => (F && F.bntTip === BNT_CABO && (!M || F.bntRound === M.round) ? BNT_CABO : BNT_PA);
function bntSwap(M, F, why) {
  const from = F.bntTip;
  F.bntTip = 1 - from;
  F.bntSwaps++;
  emit(M, 'bntSwap', F, { from, to: F.bntTip, why, mv: F.mv });
}

// ---------- ganchos do lutador ----------
function bntOnTick(M, F) {
  bntInit(M, F);
}
function bntOnStart(M, F, O, id) {
  bntInit(M, F);
  F.bntIntent = id; F.bntIntentAt = M.frame; F.bntIntentTip = F.bntTip;
  if (id === 'X') F.bntTipX = F.bntTip;
}
// a versão do golpe pela ponta de partida, uma vez por ação, no quadro em que o golpe começa (ou no primeiro passo
// depois, se ele começou fora do passo)
function bntAfterState(M, F) {
  if (F.bntRound !== M.round || F.st !== 'attack' || !F.mv || F.bntVerAt === F.mvAt) return;
  F.bntVerAt = F.mvAt;
  const tip = F.bntIntentAt === F.mvAt ? F.bntIntentTip : F.bntTip;
  F.bntVer = tip;
  if (tip !== BNT_CABO || F.mv.endsWith('~C')) return;
  const mv = charOf(F).moves[F.mv + '~C'];
  if (!mv) return;
  F.mv = mv.id;
  playAnim(F, mv.animId);
}
// o roteiro das remadas: no primeiro quadro ativo da versão em curso, inverte uma única vez
function bntRowScript(M, F, O, f) {
  const mv = charOf(F).moves[F.mv];
  if (!mv || f !== mv.s || F.bntSwapAt === F.mvAt) return;
  F.bntSwapAt = F.mvAt;
  const ver = mv.bntGrip || 0;
  F.bntRows[ver]++;
  emit(M, 'bntRow', F, { ver, id: bntBaseId(F.mv) });
  bntSwap(M, F, 'row');
}
// o giro da Troca de Mão: inverte no quadro 12
function bntSdScript(M, F, O, f) {
  if (f !== BNT_SD_FLIP || F.bntSwapAt === F.mvAt) return;
  F.bntSwapAt = F.mvAt;
  F.bntSds++;
  bntSwap(M, F, 'sd');
}
function bntOnContact(M, A, D, r, h, p, P) {
  if (P || A.st !== 'attack' || !A.mv || !A.bntRowHits) return;
  const mv = charOf(A).moves[A.mv];
  if (!mv || !mv.bntRow) return;
  if (r === 'hit') A.bntRowHits[mv.bntGrip || 0]++;
  // a remada defendida (a IA lê para escolher a resposta curta)
  else if (r === 'block' || r === 'parry') A.bntBlockedAt = M.frame;
}
// apanhou no giro da Troca de Mão (punição do SD): só conta
function bntOnDefend(M, D, A, r, hit) {
  bntInit(M, D);
  if (r !== 'hit' || hit.cine || D.lastMv !== 'SD' || M.frame - D.mvAt > 22) return;
  D.bntSdPun++;
  emit(M, 'bntSdPunish', D, { attacker: A.slot });
}
Object.assign(BNT_DEF, {
  onTick: bntOnTick, onStart: bntOnStart, afterState: bntAfterState, onContact: bntOnContact, onDefend: bntOnDefend,
});

// ---------- poses da base (em Pá; as de Cabo saem da inversão em bento-extra.js) ----------
Object.assign(BNT_DEF.poses, bntPoses({
  // mão de proa: o punho da frente sai com o remo erguido em pé na mão (a pá para cima, longe do golpe)
  bntJabW: { hip: [-6, -76], ln: 4, hd: -2, hF: [18, 2], hB: [-6, 18], fF: [34, 0], fB: [-40, 0], sa: -96 },
  bntJab: { hip: [8, -74], ln: 14, hd: -8, hF: [54, -12], hB: [22, 10], fF: [50, 0], fB: [-36, 0], sa: -98 },
  bntJabEnd: { hip: [2, -75], ln: 10, hd: -4, hF: [40, -2], hB: [8, 14], fF: [42, 0], fB: [-38, 0], sa: -86 },
  // bate-remo: a mão de trás solta do cabo e estala no ombro do rival
  bntSlapW: { hip: [-4, -76], ln: 2, hd: 2, hF: [26, -8], hB: [-30, -8], fF: [38, 0], fB: [-40, 0], sa: -92, sb: -1 },
  bntSlap: { hip: [10, -74], ln: 18, hd: -10, hF: [20, -2], hB: [46, -14], fF: [52, 0], fB: [-34, 0], sa: -100, sb: -1 },
  bntSlapEnd: { hip: [4, -75], ln: 12, hd: -4, hF: [24, -2], hB: [36, -4], fF: [46, 0], fB: [-36, 0], sa: -92, sb: -1 },
  // empurrão de través: o remo em pé atravessado na frente, as duas mãos empurram
  bntPushW: { hip: [-14, -74], ln: -6, hd: 6, hF: [16, -18], hB: [2, 18], fF: [34, 0], fB: [-46, 0], sa: -80, sg: 70, sb: 24, aux: 0.2 },
  bntPush: { hip: [18, -70], ln: 20, hd: -8, hF: [42, -24], hB: [46, 14], fF: [62, 0], fB: [-36, 0], sa: -78, sg: 70, sb: 24, aux: 0.4 },
  bntPushEnd: { hip: [8, -72], ln: 12, hd: -4, hF: [42, -16], hB: [28, 16], fF: [52, 0], fB: [-38, 0], sa: -74, sg: 66, sb: 22 },
  // passo de estiva: a passada larga de quem carrega saca no ombro; o ombro e o cabo atravessado vão juntos
  bntHaulW: { hip: [-18, -72], ln: -8, hd: 8, hF: [10, -12], hB: [-6, 22], fF: [30, 0], fB: [-48, 0], sa: -84, sg: 68, sb: 24, aux: 0.2 },
  bntHaul: { hip: [26, -62], ln: 32, hd: -14, hF: [42, -14], hB: [38, 22], fF: [78, 0], fB: [-34, -4], sa: -76, sg: 68, sb: 24, aux: 0.6 },
  bntHaulEnd: { hip: [14, -68], ln: 18, hd: -6, hF: [40, -8], hB: [24, 18], fF: [62, 0], fB: [-40, 0], sa: -78, sg: 66, sb: 22, aux: 0.2 },
  // içar a vela: o cabo atravessado sobe de baixo para cima com as duas mãos, como quem puxa a adriça
  bntHoistW: { hip: [-4, -54], ln: 18, hd: -2, hF: [30, 26], hB: [10, 40], fF: [38, 0], fB: [-40, 0], sa: -72, sg: 66, sb: 22 },
  bntHoist: { hip: [6, -92], ln: -8, hd: -16, hF: [44, -50], hB: [22, -30], fF: [26, -6], fB: [-30, 0], sa: -70, sg: 66, sb: 22, aux: 0.3 },
  bntHoistTop: { hip: [4, -90], ln: -4, hd: -12, hF: [30, -60], hB: [18, -34], fF: [24, 0], fB: [-30, 0], sa: -74, sg: 66, sb: 22 },
  // pé de cais: o chute de sola, o remo em pé na mão para equilibrar
  bntKickW: { hip: [-8, -80], ln: -6, hd: 4, hF: [22, -4], hB: [-8, 14], fF: [12, -40], fB: [-30, 0], sa: -92 },
  bntKick: { hip: [-2, -84], ln: -16, hd: 6, hF: [18, -6], hB: [-12, 10], fF: [80, -40], fB: [-26, 0], sa: -104 },
  bntKickEnd: { hip: [0, -80], ln: -6, hd: 2, hF: [24, 0], hB: [-8, 14], fF: [46, -24], fB: [-30, 0], sa: -96 },
  // rasteira de convés: agacha de lado, a perna da frente esticada rente às tábuas; o remo deitado para trás
  bntSweepW: { hip: [-6, -50], ln: 16, hd: -4, hF: [24, 30], hB: [2, 40], fF: [30, 0], fB: [-40, 0], sa: -112 },
  bntSweep: { hip: [2, -40], ln: 22, hd: -8, hF: [16, 36], hB: [-6, 44], fF: [104, -4], fB: [-36, 0], sa: -124 },
  // aéreos
  bntAirJabW: { hip: [0, -88], ln: 6, hd: -2, hF: [20, 4], hB: [-6, 14], fF: [22, -36], fB: [-12, -16], sa: -96 },
  bntAirJab: { hip: [0, -88], ln: 22, hd: -2, hF: [42, 46], hB: [18, 30], fF: [24, -36], fB: [-12, -16], sa: -100 },
  bntAirKickW: { hip: [0, -90], ln: 8, hd: -2, hF: [24, -6], hB: [-6, 8], fF: [6, -46], fB: [-16, -30], sa: -92 },
  bntAirKick: { hip: [0, -88], ln: -14, hd: 4, hF: [16, -8], hB: [-12, 6], fF: [90, -34], fB: [-20, -26], sa: -106 },
  bntAirBarW: { hip: [0, -92], ln: -18, hd: 12, hF: [16, -56], hB: [2, -42], fF: [20, -36], fB: [-14, -22], sa: -96, sg: 68, sb: 24, aux: 0.2 },
  bntAirBar: { hip: [0, -88], ln: 36, hd: -12, hF: [54, 22], hB: [44, 40], fF: [-18, -44], fB: [-34, -30], sa: -66, sg: 68, sb: 24, aux: 0.5 },
}));

MOVES.bento = {
  L1: {
    name: 'Mão de Proa', s: 5, a: 3, r: 9,
    anim: [[0, 'ready'], [2, 'bntJabW', 'o'], [5, { p: 'bntJab', gh: 0.3 }, 'snap'], [8, { p: 'bntJab' }], [11, 'bntJabEnd', 'o'], [17, 'ready', 'sine']],
    vel: [[0, 0], [2, 160], [6, 0]],
    hits: [{ f: 5, n: 3, seg: BNT_ARM_F, pad: 18, dmg: 34, stun: 18, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'bntFistHit', sfx: 'bntFist' }],
    ev: [[2, 'bntStepFx'], [5, 'bntPunchFx']],
    cancel: ['L2', 'K', 'H', 'HF', 'HU', 'S', 'X'], cw: [5, 14],
  },
  L2: {
    name: 'Bate-Remo', s: 5, a: 3, r: 10,
    anim: [[0, { p: 'bntJab' }], [2, { p: 'bntSlapW', gh: 0.2 }, 'o'], [5, { p: 'bntSlap', gh: 0.5 }, 'snap'], [8, { p: 'bntSlap' }], [12, 'bntSlapEnd', 'o'], [18, 'ready', 'sine']],
    vel: [[0, 0], [2, 160], [6, 0]],
    hits: [{ f: 5, n: 3, seg: BNT_ARM_B, pad: 20, dmg: 30, stun: 20, bstun: 11, kb: [220, 0], stop: 5, h: 'mid', fx: 'bntFistHit', sfx: 'bntFist' }],
    ev: [[2, 'bntStepFx'], [5, 'bntPunchFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [5, 15],
  },
  H: {
    name: 'Empurrão de Través', s: 10, a: 4, r: 18,
    anim: [[0, 'ready'], [5, { p: 'bntPushW', gh: 0.1 }, 'o'], [9, { p: 'bntPushW', hip: [-16, -72] }, 'sine'], [10, { p: 'bntPush', gh: 0.8 }, 'snap'], [14, { p: 'bntPush' }], [21, 'bntPushEnd', 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [8, -20], [10, 360], [13, 120], [16, 0]],
    hits: [{ f: 10, n: 4, seg: [BNT_SHAFT, ['hF', 'sh']], pad: 26, dmg: 62, stun: 26, bstun: 16, kb: [420, 0], stop: 8, h: 'mid', fx: 'bntWoodHit', sfx: 'bntTap', big: 1, chip: 4 }],
    ev: [[5, 'bntCoatFx'], [10, 'bntPushFx']],
    cancel: ['S', 'X'], cw: [10, 26],
  },
  HF: {
    name: 'Passo de Estiva', s: 12, a: 5, r: 18,
    anim: [[0, 'ready'], [6, { p: 'bntHaulW', gh: 0.2 }, 'o'], [11, { p: 'bntHaulW', hip: [-20, -68] }], [12, { p: 'bntHaul', gh: 1 }, 'snap'], [17, { p: 'bntHaul' }], [25, 'bntHaulEnd', 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [11, 620], [16, 260], [20, 0]],
    hits: [{ f: 12, n: 5, seg: [BNT_SHAFT, BNT_BODY], pad: 26, dmg: 64, stun: 28, bstun: 16, kb: [480, -80], stop: 9, h: 'mid', fx: 'bntWoodHit', sfx: 'bntTap', big: 1, chip: 5 }],
    ev: [[10, 'bntRushFx'], [12, 'bntPushFx']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  HU: {
    name: 'Içar a Vela', s: 9, a: 5, r: 20,
    anim: [[0, 'ready'], [5, { p: 'bntHoistW', gh: 0.2 }, 'o'], [9, { p: 'bntHoist', gh: 0.9 }, 'snap'], [13, { p: 'bntHoistTop' }], [16, { p: 'bntHoistTop', gh: 0.3 }], [24, { p: 'bntFall', gh: 0 }, 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [4, 260], [9, 60], [11, 0]],
    hits: [{ f: 9, n: 5, seg: [BNT_SHAFT, ['hF', 'sh']], pad: 26, dmg: 60, stun: 34, bstun: 14, kb: [120, -720], akb: [120, -760], stop: 8, h: 'mid', fx: 'bntWoodHit', sfx: 'bntTap', big: 1, jp: 0 }],
    ev: [[5, 'bntRopeFx'], [9, 'bntHoistFx']],
    jc: true, cancel: ['S', 'X'], cw: [9, 24],
  },
  K: {
    name: 'Pé de Cais', s: 7, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'bntKickW', 'o'], [7, { p: 'bntKick', gh: 0.4 }, 'o'], [10, { p: 'bntKick' }], [15, { p: 'bntKickEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [7, 80], [9, 0]],
    hits: [{ f: 7, n: 3, seg: BNT_LEG_HIP, pad: 22, dmg: 50, stun: 19, bstun: 13, kb: [320, 0], stop: 6, h: 'mid', fx: 'bntKickHit', sfx: 'bntKick' }],
    ev: [[3, 'bntStepFx'], [7, 'bntKickFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 18],
  },
  KD: {
    name: 'Rasteira de Convés', s: 8, a: 4, r: 15,
    anim: [[0, 'ready'], [4, 'bntSweepW', 'o'], [8, { p: 'bntSweep', gh: 0.5 }, 'snap'], [12, { p: 'bntSweep' }], [19, 'bntSweepW', 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [8, 0]],
    hits: [{ f: 8, n: 4, seg: BNT_LEG, pad: 20, dmg: 48, stun: 20, bstun: 12, kb: [120, -420], akb: [120, -420], stop: 6, h: 'low', fx: 'bntSweepHit', sfx: 'bntKick' }],
    ev: [[4, 'bntStepFx'], [8, 'bntSweepFx']],
    cancel: ['S', 'X'], cw: [8, 20],
  },
  JL: {
    name: 'Mão no Mastro', s: 4, a: 4, r: 10, air: true, landLag: 5,
    anim: [[0, { p: 'bntFall' }], [2, 'bntAirJabW', 'o'], [4, { p: 'bntAirJab', gh: 0.5 }, 'snap'], [8, { p: 'bntAirJab', gh: 0.2 }], [18, { p: 'bntFall', gh: 0 }, 'sine']],
    hits: [{ f: 4, n: 4, seg: BNT_ARM_F, pad: 22, dmg: 32, stun: 18, kb: [220, -160], akb: [200, -320], stop: 5, h: 'high', fx: 'bntFistHit', sfx: 'bntFist' }],
    ev: [[4, 'bntPunchFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [4, 14],
  },
  JK: {
    name: 'Pé de Vento', s: 6, a: 5, r: 12, air: true, landLag: 5,
    anim: [[0, { p: 'bntFall' }], [3, 'bntAirKickW', 'o'], [6, { p: 'bntAirKick', gh: 0.6 }, 'snap'], [11, { p: 'bntAirKick', gh: 0.2 }], [23, { p: 'bntFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 5, seg: BNT_LEG_HIP, pad: 24, dmg: 46, stun: 20, kb: [320, -120], akb: [300, -320], stop: 6, h: 'high', fx: 'bntKickHit', sfx: 'bntKick' }],
    ev: [[6, 'bntKickFx']],
    cancel: ['JH', 'JS'], cw: [6, 17],
  },
  JH: {
    name: 'Remo Deitado', s: 9, a: 5, r: 16, air: true, landLag: 8,
    anim: [[0, { p: 'bntFall' }], [4, { p: 'bntAirBarW', gh: 0.2 }, 'o'], [9, { p: 'bntAirBar', gh: 0.9 }, 'snap'], [14, { p: 'bntAirBar', gh: 0.4 }], [30, { p: 'bntFall', gh: 0 }, 'sine']],
    impulse: [[9, 600, 120]],
    hits: [{ f: 9, n: 5, seg: [BNT_SHAFT, BNT_ARM_F], pad: 26, dmg: 58, stun: 22, kb: [300, -200], akb: [240, 760], gb: true, stop: 8, h: 'high', fx: 'bntWoodHit', sfx: 'bntTap', big: 1 }],
    ev: [[4, 'bntCoatFx'], [9, 'bntPushFx']],
  },
};
