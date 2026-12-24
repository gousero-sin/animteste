// Golpes de Sigma (dados) — estado da mecânica SINGULARIDADES & HORIZONTE TEMPORAL, ajudas determinísticas dos
// roteiros e golpes de base (L1, L2, H, HF, HU, K, KD, JL, JK, JH).
// Os especiais, HD, HB, supremo e IA ficam em sigma-special.js; direções, aéreos de ↓ e LC em sigma-plus.js;
// as dez sequências em sigma-combos.js; o mundo MoveGo das Micro-Singularidades, o gerente PROJ.sgmMestre, a
// Distorção Temporal de projéteis e o cadastro em CHAR_DEFS ficam em sigma-extra.js.
'use strict';

const SGM_MAX = 2;                     // até 2 Micro-Singularidades físicas simultâneas no palco
const SGM_OFF = 0, SGM_FLY = 1, SGM_ORBIT = 2;
const SGM_ORB_LIFE = 360;              // 6 s estabilizada em órbita
const SGM_DOME_LIFE = 95;              // duração do Domo de Dilatação Temporal (HD)
const SGM_DOME_R = 250;                // raio do Domo Temporal
const SGM_ORB_TIME_R = 145;            // raio de dilatação temporal ao redor de cada Micro-Singularidade
const SGM_ORB_PULL_R = 195;            // raio de curvatura gravitacional suave
const SGM_MERGE_R = 78;                // distância de fusão em Colapso Binário
const SGM_SB_CD = 75;                  // recarga do Salto do Buraco Branco

// linhas de juntas dos golpes
const SGM_ARM_F = ['sh', 'eF', 'hF'];
const SGM_ARM_B = ['sh', 'eB', 'hB'];
const SGM_LEG = ['kF', 'fF'];
const SGM_LEG_HIP = ['hip', 'kF', 'fF'];
const SGM_HEEL_HIP = ['hip', 'kB', 'fB'];
const SGM_KNEE = ['hip', 'kF'];
const SGM_BODY = ['hip', 'chest', 'neck', 'sh'];

const sgmLim = () => ARENA.half - ARENA.wallPad;
const sgmLive = M => M.phase === 'fight' && !M.cine && !M.freeze;
// posição do rival no fim do quadro anterior (garante simetria entre slots 0 e 1)
const sgmFoe = O => histAt(O, 0) || O;
// empate de lado sem viés para a direita (sgn(0) do motor dá 1 e quebraria o espelho)
const sgmSide = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);

// ---------- estado no lutador (somente dados simples + Float64Array, compatível com structuredClone) ----------
function sgmInit(M, F) {
  if (F.sgmRound === M.round && F.sgmS) return;
  F.sgmRound = M.round;
  F.sgmS = [0, 0]; F.sgmT = [0, 0]; F.sgmHit = [0, 0]; F.sgmKind = [0, 0];
  F.sgmV0 = [1, 1]; F.sgmR = [0, 0]; F.sgmSeq = [0, 0]; F.sgmNextSeq = 1;
  F.sgmW = typeof sgmWorldMake === 'function' ? sgmWorldMake() : null;
  F.sgmDomeT = 0; F.sgmDomeX = 0; F.sgmDomeY = -100;
  F.sgmDilCount = 0; F.sgmTpFlash = 0; F.sgmMergeFlash = 0; F.sgmTpAt = -1;
  F.sgmTpOrb = -1; F.sgmTpTx = 0; F.sgmTpTy = 0; F.sgmTpUsedOrb = 0;
  F.sgmInvReq = 0; F.sgmRelReq = 0;
  // contadores para telemetria / testes
  F.sgmSpawned = 0; F.sgmTps = 0; F.sgmOrbTps = 0; F.sgmMerges = 0; F.sgmWarps = 0; F.sgmInverts = 0; F.sgmDomes = 0;
}

function sgmActiveCount(F) {
  if (!F.sgmS) return 0;
  return (F.sgmS[0] > 0 ? 1 : 0) + (F.sgmS[1] > 0 ? 1 : 0);
}

// ---------- ganchos do lutador ----------
function sgmOnTick(M, F, O) {
  sgmInit(M, F);
  if (typeof sgmEnsureMestre === 'function' && !M.cine) sgmEnsureMestre(M, F, O);
  if (F.sgmTpFlash > 0) F.sgmTpFlash--;
  if (F.sgmMergeFlash > 0) F.sgmMergeFlash--;
}

function sgmOnStart(M, F, O, id) {
  sgmInit(M, F);
  if (id === 'SB') { F.sgmTpOrb = -1; F.sgmTpUsedOrb = 0; }
}

Object.assign(SGM_DEF, {
  onTick: sgmOnTick,
  onStart: sgmOnStart,
});

// ---------- ajudas determinísticas dos roteiros de combo ----------
function sgmGoTo(F, tx, ty) {
  const lim = sgmLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}

// segura o rival num ponto no ar com desconto de gravidade pela ordem dos slots (bit a bit igual nos slots 0 e 1)
function sgmHoldAt(O, x, y, k, anim) {
  const Q = sgmFoe(O);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(Q.x, clamp(x, -sgmLim(), sgmLim()), k);
  O.y = Math.min(-2, lerp(Q.y, y, k));
  O.vx = 0; O.grav = 1; O.noPush = 1;
  O.vy = O.slot === 1 ? -statsOf(O).gravity * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT : 0;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}

const SGM_HELD_ST = { hitstun: 1, juggle: 1 };
const sgmCanHold = (F, O) => (F.hitMask & 1) && !!SGM_HELD_ST[O.st] && O.hp > 0 && F.connected && F.confirmed;

function sgmPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !sgmCanHold(F, O)) return false;
  const Q = sgmFoe(O);
  if (Q.y < -2) { sgmHoldAt(O, Q.x, Q.y, 0.4, 'airHit'); return true; }
  O.x = Q.x; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}

function sgmCarryAhead(F, O, gap, k) {
  O.x = lerp(sgmFoe(O).x, clamp(F.x + F.face * gap, -sgmLim(), sgmLim()), k);
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
}

// ---------- poses dos golpes de base ----------
Object.assign(SGM_DEF.poses, sgmPoses({
  // L1 Pulso de Horizonte: palma da frente corta em arco horizontal
  sgmPalmW: { hip: [-6, -82], ln: -2, hd: -2, hF: [10, -16], hB: [-20, 14], fF: [34, 0], fB: [-40, 0], aux: 3, nk: 0, glow: 0.25 },
  sgmPalm: { hip: [12, -78], ln: 14, hd: -6, hF: [64, -18], hB: [-28, 18], fF: [48, 0], fB: [-36, -2], aux: 3, nk: 0, glow: 0.6 },
  sgmPalmEnd: { hip: [8, -80], ln: 8, hd: -4, hF: [46, -8], hB: [-22, 16], fF: [46, 0], fB: [-36, 0], aux: 2, nk: 0 },
  // L2 Pinça de Curvatura: mão de trás cruza com pinça luminosa
  sgmPinchW: { hip: [-4, -80], ln: 4, hd: -2, hF: [32, -8], hB: [-4, -12], fF: [36, 0], fB: [-40, 0], aux: 0, nk: 2, glow: 0.3 },
  sgmPinch: { hip: [14, -76], ln: 20, hd: -8, hF: [-14, 16], hB: [62, -16], fF: [52, 0], fB: [-34, -2], aux: 0, nk: 2, glow: 0.75 },
  sgmPinchEnd: { hip: [10, -78], ln: 12, hd: -6, hF: [-8, 14], hB: [44, -4], fF: [50, 0], fB: [-34, 0], aux: 0, nk: 2 },
  // H Compressão Abissal: braços abrem puxando luz e fecham numa esfera gravitacional à frente
  sgmCrushW: { hip: [-14, -84], ln: -12, hd: 4, hF: [-8, -46], hB: [-30, 12], fF: [30, 0], fB: [-46, 0], aux: 3, nk: 3, glow: 0.5 },
  sgmCrush: { hip: [18, -72], ln: 24, hd: -8, hF: [62, -14], hB: [56, 2], fF: [58, 0], fB: [-38, -4], aux: 4, nk: 4, glow: 1 },
  sgmCrushEnd: { hip: [14, -76], ln: 16, hd: -6, hF: [50, 0], hB: [42, 12], fF: [54, 0], fB: [-38, 0], aux: 2, nk: 2, glow: 0.4 },
  // HF Avanço Relativístico: desliza inclinado e rasga com a palma em arco largo
  sgmGlideW: { hip: [-18, -74], ln: 16, hd: -4, hF: [-14, 4], hB: [18, -14], fF: [28, 0], fB: [-54, 0], aux: 3, nk: 0, glow: 0.4 },
  sgmGlide: { hip: [28, -72], ln: 28, hd: -12, hF: [64, -12], hB: [-36, 10], fF: [68, 0], fB: [-36, -10], aux: 4, nk: 0, glow: 0.95 },
  sgmGlideEnd: { hip: [22, -74], ln: 18, hd: -8, hF: [48, -2], hB: [-28, 14], fF: [62, 0], fB: [-38, 0], aux: 2, nk: 0, glow: 0.3 },
  // HU Eixo Ascendente: agacha e ergue coluna de lente de baixo para cima
  sgmLiftW: { hip: [-4, -60], ln: 20, hd: -4, hF: [24, 34], hB: [-22, 14], fF: [36, 0], fB: [-38, 0], aux: 3, nk: 0, glow: 0.4 },
  sgmLift: { hip: [10, -94], ln: -10, hd: -18, hF: [38, -54], hB: [-30, 4], fF: [40, 0], fB: [-28, -8], aux: 4, nk: 2, glow: 1 },
  sgmLiftTop: { hip: [4, -96], ln: -14, hd: -20, hF: [22, -62], hB: [-30, 8], fF: [36, 0], fB: [-24, -12], aux: 3, nk: 0, glow: 0.6 },
  // K Chute de Órbita
  sgmKickW: { hip: [-8, -84], ln: 2, hd: -4, hF: [32, -12], hB: [-24, 10], fF: [22, -32], fB: [-28, 0], aux: 2, nk: 0 },
  sgmKick: { hip: [6, -86], ln: -16, hd: 2, hF: [28, -18], hB: [-36, 2], fF: [88, -48], fB: [-26, 0], aux: 2, nk: 0, glow: 0.45 },
  sgmKickEnd: { hip: [8, -84], ln: -6, hd: -2, hF: [32, -10], hB: [-28, 8], fF: [56, -16], fB: [-28, 0], aux: 2, nk: 0 },
  // KD Rasteira do Vazio
  sgmSweepW: { hip: [-6, -56], ln: 18, hd: -4, hF: [34, 16], hB: [-16, 22], fF: [34, 0], fB: [-40, 0], aux: 2, nk: 0 },
  sgmSweep: { hip: [8, -40], ln: 32, hd: -10, hF: [38, 28], hB: [-28, 12], fF: [98, -10], fB: [-28, 0], aux: 3, nk: 0, glow: 0.5 },
  // Aéreos base
  sgmAirPalmW: { hip: [0, -92], ln: 4, hd: -4, hF: [14, -22], hB: [-26, 8], fF: [20, -36], fB: [-10, -22], aux: 3, nk: 0 },
  sgmAirPalm: { hip: [0, -90], ln: 24, hd: -10, hF: [58, 28], hB: [-32, 8], fF: [22, -34], fB: [-12, -16], aux: 3, nk: 0, glow: 0.55 },
  sgmAirKneeW: { hip: [0, -94], ln: 8, hd: -2, hF: [28, -16], hB: [-26, -4], fF: [6, -44], fB: [-16, -28], aux: 2, nk: 0 },
  sgmAirKnee: { hip: [0, -90], ln: -6, hd: 2, hF: [22, -20], hB: [-30, -8], fF: [56, -28], fB: [-20, -26], aux: 2, nk: 0, glow: 0.5 },
  sgmAirCrushW: { hip: [0, -94], ln: -18, hd: 12, hF: [12, -58], hB: [4, -54], fF: [18, -34], fB: [-14, -22], aux: 3, nk: 3, glow: 0.4 },
  sgmAirCrush: { hip: [0, -90], ln: 38, hd: -12, hF: [56, 28], hB: [48, 32], fF: [-18, -44], fB: [-34, -30], aux: 4, nk: 4, glow: 0.9 },
}));

MOVES.sigma = {
  L1: {
    name: 'Pulso de Horizonte', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [2, 'sgmPalmW', 'o'], [5, { p: 'sgmPalm', gh: 0.35 }, 'snap'], [8, 'sgmPalm'], [12, 'sgmPalmEnd', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [6, 0]],
    hits: [{ f: 5, n: 3, seg: SGM_ARM_F, pad: 20, dmg: 32, stun: 18, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'sgmPulse', sfx: 'sgmPulse' }],
    ev: [[2, 'sgmStepFx'], [5, 'sgmPalmFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Pinça de Curvatura', s: 6, a: 3, r: 13,
    anim: [[0, 'sgmPalm'], [3, { p: 'sgmPinchW', gh: 0.2 }, 'o'], [6, { p: 'sgmPinch', gh: 0.5 }, 'snap'], [9, 'sgmPinch'], [14, 'sgmPinchEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 280], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SGM_ARM_B, pad: 22, dmg: 34, stun: 21, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'sgmPinch', sfx: 'sgmPinch' }],
    ev: [[3, 'sgmStepFx'], [6, 'sgmPinchFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  H: {
    name: 'Compressão Abissal', s: 13, a: 4, r: 20,
    anim: [[0, 'ready'], [6, { p: 'sgmCrushW', gh: 0.15 }, 'o'], [11, { p: 'sgmCrushW', hip: [-16, -86] }, 'sine'], [13, { p: 'sgmCrush', gh: 0.9 }, 'snap'], [17, 'sgmCrush'], [25, 'sgmCrushEnd', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [10, -20], [12, 460], [16, 100], [19, 0]],
    hits: [{ f: 13, n: 4, seg: [SGM_ARM_F, SGM_ARM_B], pad: 26, dmg: 76, stun: 26, bstun: 17, kb: [490, 0], stop: 9, h: 'mid', fx: 'sgmCrush', sfx: 'sgmCrush', big: 1, chip: 5 }],
    ev: [[6, 'sgmChargeFx'], [13, 'sgmCrushFx']],
    cancel: ['S', 'X'], cw: [13, 30],
  },
  HF: {
    name: 'Avanço Relativístico', s: 13, a: 5, r: 20,
    anim: [[0, 'ready'], [7, { p: 'sgmGlideW', gh: 0.25 }, 'o'], [11, { p: 'sgmGlideW', hip: [-20, -72] }], [13, { p: 'sgmGlide', gh: 1 }, 'snap'], [18, 'sgmGlide'], [26, 'sgmGlideEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 860], [17, 360], [21, 0]],
    hits: [{ f: 13, n: 5, seg: [SGM_ARM_F, SGM_BODY], pad: 28, dmg: 74, stun: 28, bstun: 16, kb: [640, 0], stop: 9, h: 'mid', fx: 'sgmWarpHit', sfx: 'sgmWarp', big: 1, chip: 5 }],
    ev: [[10, 'sgmRushFx'], [13, 'sgmGlideFx']],
    cancel: ['S', 'X'], cw: [13, 29],
  },
  HU: {
    name: 'Eixo Ascendente', s: 10, a: 5, r: 20,
    anim: [[0, 'ready'], [5, { p: 'sgmLiftW', gh: 0.2 }, 'o'], [10, { p: 'sgmLift', gh: 0.9 }, 'snap'], [13, 'sgmLiftTop'], [16, { p: 'sgmLiftTop', gh: 0.3 }], [25, { p: 'sgmFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [5, 300], [10, 60], [12, 0]],
    hits: [{ f: 10, n: 5, seg: SGM_ARM_F, pad: 26, dmg: 62, stun: 34, bstun: 14, kb: [60, -1060], akb: [60, -1000], stop: 8, h: 'mid', fx: 'sgmUp', sfx: 'sgmLift', big: 1, jp: 0 }],
    ev: [[5, 'sgmChargeFx'], [10, 'sgmUpFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Chute de Órbita', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'sgmKickW', 'o'], [7, { p: 'sgmKick', gh: 0.45 }, 'snap'], [11, 'sgmKick'], [16, { p: 'sgmKickEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 350], [7, 90], [9, 0]],
    hits: [{ f: 7, n: 4, seg: SGM_LEG_HIP, pad: 22, dmg: 50, stun: 19, bstun: 13, kb: [390, 0], stop: 6, h: 'mid', fx: 'sgmKick', sfx: 'sgmKick' }],
    ev: [[4, 'sgmStepFx'], [7, 'sgmKickFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira do Vazio', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'sgmSweepW', 'o'], [8, { p: 'sgmSweep', gh: 0.55 }, 'snap'], [13, 'sgmSweep'], [21, 'sgmSweepW', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 200], [8, 0]],
    // pad 26 cobre o monge levitando a 90 e 110
    hits: [{ f: 8, n: 5, seg: SGM_LEG, pad: 26, dmg: 50, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'sgmKick', sfx: 'sgmSweep' }],
    ev: [[4, 'sgmStepFx'], [8, 'sgmSweepFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Toque Estelar', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'sgmFall'], [3, 'sgmAirPalmW', 'o'], [5, { p: 'sgmAirPalm', gh: 0.5 }, 'snap'], [9, { p: 'sgmAirPalm', gh: 0.2 }], [20, { p: 'sgmFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: SGM_ARM_F, pad: 24, dmg: 34, stun: 18, kb: [210, -180], akb: [200, -320], stop: 5, h: 'high', fx: 'sgmPulse', sfx: 'sgmPulse' }],
    ev: [[5, 'sgmPalmFx']],
    cancel: ['JK', 'JH', 'JS', 'JSD'], cw: [5, 16],
  },
  JK: {
    name: 'Joelho de Lente', s: 6, a: 5, r: 12, air: true, landLag: 5,
    anim: [[0, 'sgmFall'], [3, 'sgmAirKneeW', 'o'], [6, { p: 'sgmAirKnee', gh: 0.6 }, 'snap'], [11, { p: 'sgmAirKnee', gh: 0.2 }], [23, { p: 'sgmFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 5, seg: [SGM_KNEE, SGM_LEG], pad: 26, dmg: 46, stun: 20, kb: [310, -120], akb: [300, -320], stop: 6, h: 'high', fx: 'sgmKick', sfx: 'sgmKick' }],
    ev: [[6, 'sgmKickFx']],
    cancel: ['JH', 'JS', 'JSD'], cw: [6, 17],
  },
  JH: {
    name: 'Colapso Aéreo', s: 9, a: 7, r: 13, air: true, landLag: 9,
    anim: [[0, 'sgmFall'], [4, { p: 'sgmAirCrushW', gh: 0.25 }, 'o'], [9, { p: 'sgmAirCrush', gh: 0.9 }, 'snap'], [16, { p: 'sgmAirCrush', gh: 0.4 }], [29, { p: 'sgmFall', gh: 0 }, 'sine']],
    impulse: [[9, 680, 140]],
    hits: [{ f: 9, n: 7, seg: [SGM_ARM_F, SGM_ARM_B], pad: 26, dmg: 62, stun: 22, kb: [250, -220], akb: [200, 820], gb: true, stop: 8, h: 'high', fx: 'sgmCrush', sfx: 'sgmCrush', big: 1 }],
    ev: [[4, 'sgmChargeFx'], [9, 'sgmCrushFx']],
  },
};
