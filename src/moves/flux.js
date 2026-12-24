// Golpes da Flux (dados) e a mecânica SÓIS: até três, corpos de um MoveGoWorld em F.flxW (o replay o copia); F.flxK é o
// tipo de voo. BILHAR: pesado ou chute que toca um Sol o acende em Branco. FUSÃO: dois Sóis que se tocam viram Supernova
// (três: Hipernova) e OFUSCAM o rival (+15% no próximo golpe dela, F.flxDazeT).
'use strict';

const FLX_K_SEED = 1, FLX_K_WELL = 2, FLX_K_ZEN = 3, FLX_K_FALL = 4, FLX_K_WHITE = 5, FLX_K_CALL = 6, FLX_K_COLD = 7, FLX_K_REFL = 8;
const FLX_K_ZENDOWN = 9;
const FLX_LIFE = 420, FLX_DANGER_V = 420, FLX_DAZE_T = 150, FLX_DAZE_K = 1.15, FLX_SB_T = 40;
// tipos de voo: dmg na velocidade v (escala de 0,6 a 1,13; flat: fixo; 0: não acerta), grav (vezes a do mundo), hit,
// touch (acerta parado: o Poço queima), pass (atravessa o rival), down (só descendo), self (acerta a própria Flux)
const FLX_KINDS = {
  [FLX_K_SEED]: { dmg: 50, v: 760, grav: 0.7, hit: { stun: 22, bstun: 14, kb: [380, 0], akb: [340, -380], stop: 7, h: 'mid', fx: 'flxSun', sfx: 'flxSunHit', chip: 5 } },
  [FLX_K_WELL]: { dmg: 26, flat: true, touch: true, grav: 0, hit: { stun: 18, bstun: 12, kb: [260, 0], akb: [220, -320], stop: 6, h: 'mid', fx: 'flxSun', sfx: 'flxSunHit', chip: 3 } },
  [FLX_K_ZEN]: { dmg: 58, v: 1150, grav: 2.4, hit: { stun: 30, bstun: 14, kb: [120, -720], akb: [120, -780], stop: 8, h: 'mid', fx: 'flxUp', sfx: 'flxSunHit', chip: 5, big: 1 } },
  [FLX_K_ZENDOWN]: { dmg: 40, v: 700, grav: 0.55, down: true, hit: { stun: 24, bstun: 13, kb: [160, 0], akb: [140, 560], gb: true, stop: 7, h: 'high', fx: 'flxSun', sfx: 'flxSunHit', chip: 4 } },
  [FLX_K_FALL]: { dmg: 48, v: 860, grav: 0.8, hit: { stun: 22, bstun: 14, kb: [320, 0], akb: [260, -300], stop: 7, h: 'high', fx: 'flxSun', sfx: 'flxSunHit', chip: 5 } },
  [FLX_K_WHITE]: { dmg: 60, v: 1150, grav: 0.35, hit: { stun: 26, bstun: 16, kb: [520, -120], akb: [500, -420], stop: 9, h: 'mid', fx: 'flxWhite', sfx: 'flxBat', chip: 6, big: 1, wb: true } },
  [FLX_K_CALL]: { dmg: 44, flat: true, pass: true, grav: 0, hit: { stun: 26, bstun: 14, kb: [-160, 0], akb: [-160, -360], stop: 7, h: 'mid', fx: 'flxSun', sfx: 'flxSunHit', chip: 4 } },
  [FLX_K_COLD]: { dmg: 0, grav: 0.75 },
  [FLX_K_REFL]: { dmg: 40, flat: true, self: true, grav: 0.5, hit: { stun: 22, bstun: 13, kb: [360, 0], akb: [320, -360], stop: 7, h: 'mid', fx: 'flxSun', sfx: 'flxSunHit', chip: 4 } },
};
// tipos de voo dos combos (flux-combos.js): combo = dano fixo (F.flxDmg); temp = esfria se o combo não o usar
const FLX_COMBO_KINDS = {};

// linhas de juntas dos acertos
const FLX_ARM_F = ['sh', 'eF', 'hF'];
const FLX_ARM_B = ['sh', 'eB', 'hB'];
const FLX_LEG = ['kF', 'fF'];
const FLX_LEG_HIP = ['hip', 'kF', 'fF'];
const FLX_HEEL_HIP = ['hip', 'kB', 'fB'];
const FLX_KNEE = ['hip', 'kF'];
const FLX_BODY = ['hip', 'chest', 'neck', 'sh'];

const flxLim = () => ARENA.half - ARENA.wallPad;
// o rival como estava no fim do quadro anterior (igual para os dois slots)
const flxFoe = O => histAt(O, 0) || O;
// o lado de um empate: com d exatamente 0 fica o lado de antes (o sgn do motor dá 1 no zero)
const flxSide = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);

// ---------- estado ----------
function flxInit(M, F) {
  if (F.flxRound === M.round && F.flxOn) return;
  F.flxRound = M.round;
  F.flxOn = [0, 0, 0]; F.flxK = [0, 0, 0]; F.flxT = [0, 0, 0]; F.flxHit = [0, 0, 0]; F.flxSeq = [0, 0, 0];
  F.flxBatF = [-1, -1, -1]; F.flxBatO = [-1, -1, -1]; F.flxR = [0, 0, 0]; F.flxDmg = [0, 0, 0]; F.flxPh = [0, 0, 0];
  F.flxG = [0, 0, 0]; F.flxGx = [0, 0, 0]; F.flxGy = [0, 0, 0]; F.flxCk = [0, 0, 0];
  F.flxW = typeof flxWorldMake === 'function' ? flxWorldMake(charOf(F).R) : null;
  F.flxSeqN = 0; F.flxConv = 0; F.flxDazeT = 0; F.flxNovaAt = -1;
  // estatística (a IA e as medidas leem)
  F.flxSpawned = 0; F.flxBats = 0; F.flxSunHits = 0; F.flxFusions = 0; F.flxNovaHits = 0; F.flxHypers = 0; F.flxSB = 0;
  F.flxDazeHits = 0; F.flxRefl = 0;
}
function flxCount(F) {
  if (!F.flxOn) return 0;
  return F.flxOn[0] + F.flxOn[1] + F.flxOn[2];
}

// ---------- passo por quadro ----------
function flxOnTick(M, F, O) {
  flxInit(M, F);
  if (typeof flxEnsureMestre === 'function' && !M.cine) flxEnsureMestre(M, F, O);
  if (M.phase === 'fight' && !M.freeze && F.flxDazeT > 0) F.flxDazeT--;
}
function flxOnStart(M, F, O, id) {
  flxInit(M, F);
  if (id === 'SB') { F.flxSB++; emit(M, 'flxConverge', F, { n: flxCount(F) }); }
}
function flxCanStart(M, F, id) {
  flxInit(M, F);
  if (id === 'SB') return flxCount(F) > 0;
  return true;
}
// Ofuscado: o próximo golpe dela que acertar o rival ofuscado ganha +15% (o golpe que pôs o Ofuscado não conta)
function flxModHit(M, A, D, h, p, P) {
  if (!A.flxDazeT || h.flxNova || h.cine) return h;
  return Object.assign({}, h, { dmg: Math.max(1, Math.round(h.dmg * FLX_DAZE_K)), flxDazed: 1 });
}
function flxOnContact(M, A, D, r, h, p, P) {
  if (!A.flxOn) return;
  if (r === 'hit' && h.flxDazed && A.flxDazeT > 0) {
    A.flxDazeT = 0; A.flxDazeHits++;
    emit(M, 'flxCrown', A, { px: p[0], py: p[1], target: D.slot });
  }
  if (r === 'hit' && h.flxNova) {
    A.flxNovaHits++;
    A.flxDazeT = FLX_DAZE_T;
    emit(M, 'flxDazed', A, { target: D.slot, px: p[0], py: p[1], hyper: h.flxNova > 1 ? 1 : 0 });
  }
  if (r === 'hit' && h.flxSun) A.flxSunHits++;
}
Object.assign(FLX_DEF, {
  onTick: flxOnTick, onStart: flxOnStart, canStart: flxCanStart, modHit: flxModHit, onContact: flxOnContact,
});

// ---------- ajudas dos roteiros ----------
// leva a Flux até (tx, ty) neste quadro, compensando a gravidade
function flxGoTo(F, tx, ty) {
  const lim = flxLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o rival num ponto do mundo (atordoado, sem deslizar); a base do lerp é a posição do fim do quadro anterior
function flxHoldAt(O, x, y, k, anim) {
  const Q = flxFoe(O);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(Q.x, clamp(x, -flxLim(), flxLim()), k); O.y = Math.min(-2, lerp(Q.y, y, k));
  O.vx = 0; O.grav = 1; O.noPush = 1;
  // parado no ar no fim do quadro nos dois slots (a mesma conta do fighter.js para quem ainda vai dar o passo)
  O.vy = O.slot === 1 ? -statsOf(O).gravity * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT : 0;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const FLX_HELD_ST = new Set(['hitstun', 'juggle']);
// o primeiro acerto do golpe entrou e o rival ainda está atordoado
const flxCanHold = (F, O) => (F.hitMask & 1) && FLX_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o rival onde está enquanto a Flux trabalha em volta dele
function flxPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !flxCanHold(F, O)) return false;
  const Q = flxFoe(O);
  if (Q.y < -2) { flxHoldAt(O, Q.x, Q.y, 0.4, 'airHit'); return true; }
  O.x = Q.x; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// leva o rival junto, à frente, a `gap`
function flxCarryAhead(F, O, gap, k) {
  O.x = lerp(flxFoe(O).x, clamp(F.x + F.face * gap, -flxLim(), flxLim()), k);
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
}

// ---------- poses de base ----------
Object.assign(FLX_DEF.poses, flxPoses({
  // palma da aurora: a palma recua ao ombro e sai reta, o aro do pulso acende
  flxPalmW: { hip: [-6, -84], ln: 0, hd: -4, hF: [18, -8], hB: [14, 10], fF: [30, 0], fB: [-34, 0] },
  flxPalm: { hip: [12, -80], ln: 14, hd: -8, hF: [64, -8], hB: [-12, 12], fF: [52, 0], fB: [-36, -2], glow: 0.3 },
  flxPalmEnd: { hip: [8, -82], ln: 8, hd: -6, hF: [48, -12], hB: [-6, 10], fF: [50, 0], fB: [-36, 0] },
  // aro dourado: a mão de trás cruza o corpo e o aro do pulso bate de lado
  flxRingW: { hip: [-4, -82], ln: 2, hd: -4, hF: [32, -20], hB: [4, -8], fF: [34, 0], fB: [-36, 0] },
  flxRing: { hip: [14, -78], ln: 20, hd: -10, hF: [8, 12], hB: [58, -14], fF: [54, 0], fB: [-36, -4], glow: 0.4 },
  flxRingEnd: { hip: [12, -80], ln: 14, hd: -8, hF: [14, 8], hB: [44, -2], fF: [52, 0], fB: [-36, 0] },
  // coroa de plasma: as palmas se juntam junto ao quadril (o plasma cresce) e empurram juntas
  flxPlasmaW: { hip: [-12, -82], ln: -10, hd: 4, hF: [4, 26], hB: [-2, 28], fF: [32, 0], fB: [-42, 0], glow: 0.5 },
  flxPlasma: { hip: [18, -74], ln: 22, hd: -8, hF: [62, -12], hB: [58, -6], fF: [60, 0], fB: [-40, -4], glow: 1 },
  flxPlasmaEnd: { hip: [14, -76], ln: 16, hd: -6, hF: [52, -4], hB: [46, 0], fF: [58, 0], fB: [-40, 0] },
  // leque de corona: o braço vem de trás e varre na horizontal num passo longo; o manto abre em leque
  flxFanW: { hip: [-10, -80], ln: -6, hd: 0, hF: [-30, -20], hB: [-18, 10], fF: [26, 0], fB: [-48, 0], glow: 0.3, aux: 0.3 },
  flxFan: { hip: [30, -72], ln: 22, hd: -12, hF: [62, -18], hB: [-36, -6], fF: [80, 0], fB: [-30, -8], glow: 1, aux: 0.8 },
  flxFanEnd: { hip: [26, -74], ln: 14, hd: -8, hF: [40, 10], hB: [-30, 0], fF: [76, 0], fB: [-32, 0], aux: 0.4 },
  // ascensão solar: agacha e a palma sobe com a coluna de luz
  flxRiseW: { hip: [-4, -60], ln: 20, hd: -6, hF: [16, 30], hB: [-20, 14], fF: [36, 0], fB: [-38, 0], glow: 0.3 },
  flxRiseUp: { hip: [10, -94], ln: -8, hd: -18, hF: [30, -58], hB: [-30, -4], fF: [36, 0], fB: [-26, -10], glow: 1 },
  flxRiseTop: { hip: [6, -94], ln: -12, hd: -22, hF: [20, -62], hB: [-30, 2], fF: [34, 0], fB: [-22, -14], glow: 0.6 },
  // chute do horizonte: a perna de trás vem armada e estica reta, o rastro de chama no pé
  flxKickW: { hip: [-8, -84], ln: 2, hd: -4, hF: [32, -26], hB: [-20, 6], fF: [22, -32], fB: [-30, 0] },
  flxKick: { hip: [6, -86], ln: -16, hd: 0, hF: [26, -30], hB: [-36, -6], fF: [90, -60], fB: [-26, 0], glow: 0.4 },
  flxKickEnd: { hip: [8, -84], ln: -6, hd: -2, hF: [30, -24], hB: [-30, 2], fF: [60, -22], fB: [-28, 0] },
  // rasteira do poente
  flxSweepW: { hip: [-6, -58], ln: 20, hd: -6, hF: [34, 6], hB: [-14, 20], fF: [34, 0], fB: [-40, 0] },
  flxSweep: { hip: [6, -38], ln: 34, hd: -10, hF: [30, 24], hB: [-30, 8], fF: [100, -4], fB: [-30, 0], glow: 0.5 },
  // no ar
  flxAirPalmW: { hip: [0, -90], ln: 4, hd: -4, hF: [16, -22], hB: [-24, 4], fF: [22, -38], fB: [-10, -22] },
  flxAirPalm: { hip: [0, -88], ln: 20, hd: -10, hF: [58, 14], hB: [-30, -6], fF: [24, -36], fB: [-12, -16], glow: 0.3 },
  flxAirKneeW: { hip: [0, -92], ln: 10, hd: -2, hF: [26, -20], hB: [-26, -6], fF: [6, -46], fB: [-16, -30] },
  flxAirKnee: { hip: [0, -88], ln: -10, hd: 2, hF: [22, -26], hB: [-30, -10], fF: [46, -52], fB: [-20, -28], glow: 0.3 },
  flxAirDiscW: { hip: [0, -92], ln: -18, hd: 10, hF: [14, -58], hB: [6, -54], fF: [20, -36], fB: [-14, -22], glow: 0.4 },
  flxAirDisc: { hip: [0, -88], ln: 36, hd: -14, hF: [54, 26], hB: [48, 30], fF: [-18, -46], fB: [-34, -30], glow: 1 },
}));

MOVES.flux = {
  L1: {
    name: 'Palma da Aurora', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [2, 'flxPalmW', 'o'], [5, { p: 'flxPalm', gh: 0.3 }, 'snap'], [8, 'flxPalm'], [12, 'flxPalmEnd', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [6, 0]],
    hits: [{ f: 5, n: 3, seg: FLX_ARM_F, pad: 18, dmg: 32, stun: 18, bstun: 11, kb: [210, 0], stop: 5, h: 'mid', fx: 'flxSpark', sfx: 'flxPalm' }],
    ev: [[2, 'flxStepFx'], [5, 'flxPalmFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Aro Dourado', s: 6, a: 3, r: 13,
    anim: [[0, 'flxPalm'], [3, { p: 'flxRingW', gh: 0.2 }, 'o'], [6, { p: 'flxRing', gh: 0.5 }, 'snap'], [9, 'flxRing'], [13, 'flxRingEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 250], [7, 0]],
    hits: [{ f: 6, n: 3, seg: FLX_ARM_B, pad: 20, dmg: 32, stun: 21, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'flxSpark', sfx: 'flxRing' }],
    ev: [[3, 'flxStepFx'], [6, 'flxRingFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 16],
  },
  // a coroa de plasma: as duas palmas empurram o clarão; rebate Sol
  H: {
    name: 'Coroa de Plasma', s: 13, a: 4, r: 20,
    anim: [[0, 'ready'], [6, { p: 'flxPlasmaW', gh: 0.1 }, 'o'], [11, { p: 'flxPlasmaW', hip: [-14, -84] }, 'sine'], [13, { p: 'flxPlasma', gh: 0.9 }, 'snap'], [17, 'flxPlasma'], [26, 'flxPlasmaEnd', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [10, -30], [12, 400], [16, 100], [19, 0]],
    hits: [{ f: 13, n: 4, seg: [FLX_ARM_F, FLX_ARM_B], pad: 30, dmg: 76, stun: 26, bstun: 17, kb: [480, 0], stop: 9, h: 'mid', fx: 'flxFlare', sfx: 'flxPlasma', big: 1, chip: 5 }],
    flxBat: [1200, -150],
    ev: [[6, 'flxGatherFx'], [13, 'flxPlasmaFx']],
    cancel: ['S', 'X'], cw: [13, 31],
  },
  // o leque de corona: passo longo e o braço varre o fogo na horizontal; rebate Sol
  HF: {
    name: 'Leque de Corona', s: 13, a: 5, r: 20,
    anim: [[0, 'ready'], [7, { p: 'flxFanW', gh: 0.2 }, 'o'], [11, { p: 'flxFanW', hip: [-14, -78] }], [13, { p: 'flxFan', gh: 1 }, 'snap'], [18, 'flxFan'], [26, 'flxFanEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 780], [17, 340], [21, 0]],
    hits: [{ f: 13, n: 5, seg: FLX_ARM_F, pad: 30, dmg: 74, stun: 28, bstun: 16, kb: [620, 0], stop: 9, h: 'mid', fx: 'flxFlare', sfx: 'flxFlare', big: 1, chip: 5 }],
    flxBat: [1150, -60],
    ev: [[10, 'flxStepFx'], [13, 'flxFanFx']],
    cancel: ['S', 'X'], cw: [13, 30],
  },
  // a ascensão solar: a palma sobe com a coluna de luz — lança
  HU: {
    name: 'Ascensão Solar', s: 11, a: 5, r: 21,
    anim: [[0, 'ready'], [5, { p: 'flxRiseW', gh: 0.2 }, 'o'], [11, { p: 'flxRiseUp', gh: 0.9 }, 'snap'], [14, 'flxRiseTop'], [17, { p: 'flxRiseTop', gh: 0.3 }], [27, { p: 'flxFall', gh: 0 }, 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [5, 300], [11, 60], [13, 0]],
    hits: [{ f: 11, n: 5, seg: FLX_ARM_F, pad: 26, dmg: 64, stun: 34, bstun: 14, kb: [60, -1050], akb: [60, -1000], stop: 8, h: 'mid', fx: 'flxUp', sfx: 'flxRise', big: 1, jp: 0 }],
    flxBat: [380, -1250],
    ev: [[5, 'flxGatherFx'], [11, 'flxRiseFx']],
    jc: true, cancel: ['S', 'X'], cw: [11, 27],
  },
  K: {
    name: 'Chute do Horizonte', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'flxKickW', 'o'], [7, { p: 'flxKick', gh: 0.4 }, 'o'], [11, 'flxKick'], [16, { p: 'flxKickEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 340], [7, 90], [9, 0]],
    hits: [{ f: 7, n: 4, seg: FLX_LEG_HIP, pad: 22, dmg: 50, stun: 19, bstun: 13, kb: [400, 0], stop: 6, h: 'mid', fx: 'flxKick', sfx: 'flxKick' }],
    flxBat: [1100, -260],
    ev: [[3, 'flxStepFx'], [7, 'flxKickFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira do Poente', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'flxSweepW', 'o'], [8, { p: 'flxSweep', gh: 0.5 }, 'snap'], [13, 'flxSweep'], [21, 'flxSweepW', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [8, 0]],
    hits: [{ f: 8, n: 5, seg: FLX_LEG, pad: 20, dmg: 48, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'flxKick', sfx: 'flxSweep' }],
    flxBat: [900, -120],
    ev: [[4, 'flxStepFx'], [8, 'flxSweepFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Palma Cadente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'flxFall'], [3, 'flxAirPalmW', 'o'], [5, { p: 'flxAirPalm', gh: 0.5 }, 'snap'], [9, { p: 'flxAirPalm', gh: 0.2 }], [20, { p: 'flxFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: FLX_ARM_F, pad: 22, dmg: 32, stun: 18, kb: [220, -180], akb: [200, -320], stop: 5, h: 'high', fx: 'flxSpark', sfx: 'flxPalm' }],
    ev: [[5, 'flxPalmFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Joelho de Brasa', s: 6, a: 5, r: 12, air: true, landLag: 5,
    anim: [[0, 'flxFall'], [3, 'flxAirKneeW', 'o'], [6, { p: 'flxAirKnee', gh: 0.6 }, 'snap'], [11, { p: 'flxAirKnee', gh: 0.2 }], [23, { p: 'flxFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 5, seg: [FLX_KNEE], pad: 26, dmg: 44, stun: 20, kb: [320, -120], akb: [300, -320], stop: 6, h: 'high', fx: 'flxKick', sfx: 'flxKick' }],
    flxBat: [900, 380],
    ev: [[6, 'flxKickFx']],
    cancel: ['JH', 'JS'], cw: [6, 17],
  },
  JH: {
    name: 'Disco Solar', s: 9, a: 7, r: 13, air: true, landLag: 9,
    anim: [[0, 'flxFall'], [4, { p: 'flxAirDiscW', gh: 0.2 }, 'o'], [9, { p: 'flxAirDisc', gh: 0.9 }, 'snap'], [16, { p: 'flxAirDisc', gh: 0.4 }], [29, { p: 'flxFall', gh: 0 }, 'sine']],
    hits: [{ f: 9, n: 7, seg: [FLX_ARM_F, FLX_ARM_B], pad: 30, dmg: 60, stun: 22, kb: [260, -220], akb: [200, 820], gb: true, stop: 8, h: 'high', fx: 'flxFlare', sfx: 'flxPlasma', big: 1 }],
    flxBat: [900, 620],
    ev: [[4, 'flxGatherFx'], [9, 'flxDiscFx']],
  },
};
