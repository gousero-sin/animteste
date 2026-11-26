// Golpes de Kane, o Fundidor de Sinos — base + MECÂNICA DE ASSINATURA: VIBRAÇÃO DO BRONZE (F.knbVib, 0 a 100).
//  - GANHO:
//    * Apanhar (lost > 0 no onTick): +lost * 0.45 (teto +28 num único quadro);
//    * Bloquear golpe (onDefend com r === 'block'): +12 (o golpe inimigo bate no bronze);
//    * Acertar golpe pesado (H, HF, HD, HB, HU): +8 (quando não descarrega Ressonância);
//    * Carga máxima (chargeLv === 2 em H, HF ou HD): +14 na soltura (o sino nas costas entra em harmônico);
//    * ↓ + especial (SD, Tocar o Bronze): +28 na hora.
//    * Após 180 quadros sem ganhar Vibração, o som esmorece devagar (-4 por segundo).
//  - EFEITOS DA VIBRAÇÃO:
//    1. Ressonância (knbVib >= 30): pesados (H, HF, HD, HB) que acertam transferem 12 de knbVib para os ossos do rival
//       (+11 de dano extra e +3 quadros de stun);
//    2. Sino Dobrado (knbVib >= 65): especiais ofensivos (SN, SF, SU, JS) consomem 30 de knbVib no início para disparar
//       junto um Segundo Harmônico (PROJ.knbEcho, 18 de dano) logo atrás do golpe;
//    3. Mão no Bronze (SB, ← + especial, cd 180): exige knbVib >= 20; espalma a mão no sino calando toda a Vibração,
//       recuperando Math.round(knbVib * 0.5) de vida (até hpMax), com armadura e pulso defensivo de 24 de dano.
'use strict';

const KNB_MAX = 100;
const KNB_MUTE_MIN = 20, KNB_RES_AT = 30, KNB_DOUBLE_AT = 65;
const KNB_HURT_K = 0.45, KNB_HURT_CAP = 28, KNB_BLOCK_GAIN = 12, KNB_HEAVY_GAIN = 8, KNB_CHARGE_GAIN = 14, KNB_SD_GAIN = 28;
const KNB_DECAY_WAIT = 180, KNB_DECAY_RATE = 4;
const KNB_RES_COST = 12, KNB_RES_DMG = 11, KNB_RES_STUN = 3;
const KNB_ECHO_COST = 30, KNB_ECHO_DMG = 18;
const KNB_MUTE_HEAL_K = 0.5, KNB_MUTE_T = 30;

const KNB_HEAVY_MOVES = new Set(['H', 'HF', 'HD', 'HB', 'HU']);
const KNB_RES_MOVES = new Set(['H', 'HF', 'HD', 'HB']);
const KNB_ECHO_MOVES = new Set(['SN', 'SF', 'SU', 'JS']);

const KNB_SPEAR = ['sh', 'eF', 'hF', 'tip'];
const KNB_RAM = ['sh', 'eF', 'hF', 'butt', 'tip'];
const KNB_HAND = ['sh', 'eF', 'hF'];
const KNB_BACK_HAND = ['sh', 'eB', 'hB'];
const KNB_LEG = ['kF', 'fF'];
const KNB_LEG_HIP = ['hip', 'kF', 'fF'];
const KNB_HEEL_HIP = ['hip', 'kB', 'fB'];
const KNB_BODY = ['hip', 'neck', 'head'];

const knbLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado e ganchos ----------
function knbInit(M, F) {
  if (F.knbRound === M.round) return;
  F.knbRound = M.round;
  F.knbVib = 0;
  F.knbMuteT = 0;
  F.knbIdleT = 0;
  F.knbHp = F.hp;
  F.knbEchoMv = null;
  F.knbResUsed = 0;
  F.knbChargePaid = 0;
}

function knbSetVib(M, F, v, why) {
  const prev = F.knbVib || 0;
  const next = clamp(v, 0, KNB_MAX);
  F.knbVib = next;
  if (prev < KNB_DOUBLE_AT && next >= KNB_DOUBLE_AT) emit(M, 'knbDoubleReady', F, { vib: Math.round(next), why: why || '' });
  else if (prev < KNB_RES_AT && next >= KNB_RES_AT) emit(M, 'knbResReady', F, { vib: Math.round(next), why: why || '' });
}

function knbGain(M, F, d, why) {
  if (d <= 0) return;
  F.knbIdleT = 0;
  knbSetVib(M, F, (F.knbVib || 0) + d, why);
}

function knbSpend(M, F, d, why) {
  if (d <= 0) return;
  knbSetVib(M, F, (F.knbVib || 0) - d, why);
}

function knbReleaseCharge(M, F) {
  if (F.chargeDone && F.chargeLv === 2 && !F.knbChargePaid) {
    F.knbChargePaid = 1;
    knbGain(M, F, KNB_CHARGE_GAIN, 'charge');
    emit(M, 'knbChargeMax', F, { mv: F.mv, vib: Math.round(F.knbVib), heavy: 1 });
  }
}

const knbFightLive = M => M.phase === 'fight' && !M.cine;

function knbOnTick(M, F) {
  knbInit(M, F);
  if (F.knbMuteT > 0) F.knbMuteT--;
  const lost = F.knbHp - F.hp;
  F.knbHp = F.hp;
  if (M.phase === 'fight' && lost > 0) {
    knbGain(M, F, Math.min(KNB_HURT_CAP, lost * KNB_HURT_K), 'hurt');
  }
  if (!knbFightLive(M)) return;
  F.knbIdleT++;
  if (F.knbIdleT > KNB_DECAY_WAIT && F.knbVib > 0) {
    knbSetVib(M, F, F.knbVib - KNB_DECAY_RATE * DT, 'decay');
  }
}

function knbCanStart(M, F, id) {
  knbInit(M, F);
  if (id === 'SB' && F.knbVib < KNB_MUTE_MIN) return false;
  return true;
}

function knbOnStart(M, F, O, id) {
  knbInit(M, F);
  F.knbEchoMv = null;
  F.knbResUsed = 0;
  F.knbChargePaid = 0;
  if (KNB_ECHO_MOVES.has(id) && F.knbVib >= KNB_DOUBLE_AT) {
    knbSpend(M, F, KNB_ECHO_COST, 'echo');
    F.knbEchoMv = id;
    emit(M, 'knbDoubleCast', F, { mv: id, vib: Math.round(F.knbVib) });
  }
  if (id === 'SB') {
    const vib = F.knbVib || 0;
    const heal = Math.min(50, Math.round(vib * KNB_MUTE_HEAL_K));
    const hp0 = F.hp;
    F.hp = Math.min(F.hpMax, F.hp + heal);
    F.knbHp = F.hp;
    F.knbVib = 0;
    F.knbIdleT = 0;
    F.knbMuteT = KNB_MUTE_T;
    emit(M, 'knbMute', F, { vib: Math.round(vib), heal: F.hp - hp0, rawHeal: heal });
  }
  void O;
}

function knbModHit(M, A, D, h, p, P) {
  if (P || !A || A.knbRound !== M.round) return h;
  if (KNB_RES_MOVES.has(A.mv) && !A.knbResUsed && A.knbVib >= KNB_RES_AT) {
    return Object.assign({}, h, { dmg: h.dmg + KNB_RES_DMG, stun: h.stun + KNB_RES_STUN, knbRes: true });
  }
  void D; void p;
  return h;
}

function knbOnContact(M, A, D, r, h, p, P) {
  knbInit(M, A);
  if (!knbFightLive(M) || P || r !== 'hit') return;
  if (h.knbRes && !A.knbResUsed) {
    A.knbResUsed = 1;
    knbSpend(M, A, KNB_RES_COST, 'res');
    emit(M, 'knbResonance', A, { target: D.slot, px: p[0], py: p[1], vib: Math.round(A.knbVib) });
  } else if (KNB_HEAVY_MOVES.has(A.mv)) {
    knbGain(M, A, KNB_HEAVY_GAIN, 'heavy');
    emit(M, 'knbClang', A, { px: p[0], py: p[1], vib: Math.round(A.knbVib) });
  }
}

function knbOnDefend(M, D, A, r, h, p) {
  knbInit(M, D);
  if (M.phase !== 'fight' || r !== 'block') return;
  knbGain(M, D, KNB_BLOCK_GAIN, 'block');
  emit(M, 'knbBlockBell', D, { attacker: A.slot, px: p ? p[0] : D.x, py: p ? p[1] : D.y - 110, vib: Math.round(D.knbVib) });
  void h;
}

Object.assign(KNB_DEF, {
  onTick: knbOnTick,
  canStart: knbCanStart,
  onStart: knbOnStart,
  modHit: knbModHit,
  onContact: knbOnContact,
  onDefend: knbOnDefend,
});

// ---------- ajudas dos roteiros ----------
function knbGoTo(F, tx, ty) {
  const lim = knbLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
function knbHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -knbLim(), knbLim()), k);
  O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const KNB_HELD_ST = new Set(['hitstun', 'juggle']);
const knbCanHold = (F, O) => (F.hitMask & 1) && KNB_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
function knbPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !knbCanHold(F, O)) return false;
  if (O.y < -2) { knbHoldAt(O, O.x, O.y, 0.45, anim === 'hitLow' ? 'airHit' : anim || 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  void M;
  return true;
}
const knbFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

// ---------- poses colossais em 5 tempos (Pre -> W -> Impacto -> Over -> End) ----------
Object.assign(KNB_DEF.poses, knbPoses({
  // L1: Toque de Aro — recolhe nos ombros, crava a ponta e o peso passa à frente antes de assentar
  knbJabPre: { hip: [-6, -71], ln: 6, hd: -2, hF: [24, 18], hB: [-16, 28], fF: [36, 0], fB: [-40, 0], sa: -12, sg: 54, sb: 12, sbw: 1 },
  knbJabW: { hip: [-11, -70], ln: -2, hd: 2, hF: [12, 20], hB: [-24, 28], fF: [32, 0], fB: [-44, 0], sa: -10, sg: 60, sb: 16, sbw: 1, aux: 0.15 },
  knbJab: { hip: [14, -69], ln: 18, hd: -8, hF: [54, 6], hB: [6, 20], fF: [50, 0], fB: [-38, 0], sa: -3, sg: 36, sb: 8, sbw: 1, glow: 0.25 },
  knbJabOver: { hip: [18, -68], ln: 22, hd: -10, hF: [58, 10], hB: [10, 22], fF: [52, 0], fB: [-38, -2], sa: 2, sg: 34, sb: 7, sbw: 1 },
  knbJabEnd: { hip: [8, -71], ln: 12, hd: -5, hF: [40, 14], hB: [-6, 26], fF: [46, 0], fB: [-38, 0], sa: -8, sg: 44, sb: 10, sbw: 1 },
  // L2: Reverso de Bronze — torce o tronco puxando o jugo e varre num arco horizontal pesado
  knbRevW: { hip: [-8, -71], ln: -4, hd: 2, hF: [16, 0], hB: [-22, 16], fF: [34, 0], fB: [-42, 0], sa: -42, sg: 58, sb: 18, sbw: 1, aux: 0.2 },
  knbRev: { hip: [18, -67], ln: 24, hd: -10, hF: [58, 4], hB: [12, 16], fF: [54, 0], fB: [-36, -2], sa: 6, sg: 34, sb: 8, sbw: 1, glow: 0.35 },
  knbRevOver: { hip: [22, -66], ln: 28, hd: -12, hF: [54, 14], hB: [8, 22], fF: [56, 0], fB: [-36, -4], sa: 16, sg: 36, sb: 8, sbw: 1 },
  // H: Badalada Direta — finca a bota, recua a trave como pêndulo de santuário e esmaga à frente
  knbTollPre: { hip: [-12, -68], ln: -4, hd: 4, hF: [6, 18], hB: [-28, 24], fF: [32, 0], fB: [-44, 0], sa: -12, sg: 58, sb: 16, sbw: 1, aux: 0.2 },
  knbTollW: { hip: [-24, -64], ln: -16, hd: 10, hF: [-16, 14], hB: [-42, 20], fF: [24, 0], fB: [-52, 0], sa: -6, sg: 64, sb: 18, sbw: 1, glow: 0.45, aux: 0.45 },
  knbToll: { hip: [28, -62], ln: 32, hd: -14, hF: [60, 4], hB: [20, 12], fF: [66, 0], fB: [-38, -4], sa: -2, sg: 28, sb: 6, sbw: 1, glow: 0.9 },
  knbTollOver: { hip: [32, -60], ln: 36, hd: -16, hF: [60, 12], hB: [22, 18], fF: [68, 0], fB: [-36, -6], sa: 6, sg: 26, sb: 6, sbw: 1, glow: 0.5 },
  knbTollEnd: { hip: [18, -66], ln: 18, hd: -8, hF: [44, 14], hB: [4, 22], fF: [58, 0], fB: [-38, 0], sa: 4, sg: 42, sb: 10, sbw: 1 },
  // HF: Tora de Cerco — abaixa o centro de gravidade atrás da viga e dispara como aríete de bronze
  knbSiegePre: { hip: [-14, -64], ln: 12, hd: -2, hF: [12, 20], hB: [-24, 26], fF: [30, 0], fB: [-48, 0], sa: -6, sg: 56, sb: 14, sbw: 1, aux: 0.2 },
  knbSiegeW: { hip: [-26, -58], ln: 22, hd: -6, hF: [-2, 22], hB: [-38, 28], fF: [22, 0], fB: [-56, 0], sa: -2, sg: 62, sb: 18, sbw: 1, glow: 0.5, aux: 0.5 },
  knbSiege: { hip: [32, -58], ln: 40, hd: -18, hF: [60, 4], hB: [24, 12], fF: [74, 0], fB: [-36, -8], sa: 0, sg: 26, sb: 6, sbw: 1, glow: 1 },
  knbSiegeOver: { hip: [36, -56], ln: 44, hd: -20, hF: [60, 10], hB: [24, 16], fF: [76, 0], fB: [-32, -10], sa: 5, sg: 26, sb: 6, sbw: 1, glow: 0.55 },
  // HU: Repique Alto — agacha fundo sob o jugo e rasga o ar de baixo para cima
  knbUpPre: { hip: [-6, -62], ln: 18, hd: 2, hF: [28, 28], hB: [-10, 32], fF: [36, 0], fB: [-40, 0], sa: 26, sg: 50, sb: 12, sbw: 1 },
  knbUpW: { hip: [-8, -50], ln: 32, hd: 6, hF: [24, 38], hB: [-14, 40], fF: [36, 0], fB: [-44, 0], sa: 48, sg: 52, sb: 14, sbw: 1, aux: 0.25 },
  knbUp: { hip: [12, -84], ln: -10, hd: -20, hF: [46, -36], hB: [8, -14], fF: [48, 0], fB: [-32, -4], sa: -58, sg: 32, sb: 8, sbw: 1, glow: 0.8 },
  knbUpTop: { hip: [6, -90], ln: -18, hd: -26, hF: [28, -54], hB: [-6, -28], fF: [44, -4], fB: [-30, -10], sa: -82, sg: 36, sb: 10, sbw: 1, glow: 0.35 },
  // K: Passo de Fundidor — ergue o joelho de greva de bronze e empurra a sola ferrada à frente
  knbKickPre: { hip: [-6, -74], ln: 4, hd: -2, hF: [28, 14], hB: [-16, 24], fF: [18, -12], fB: [-32, 0], sa: -22, sg: 52, sb: 12, sbw: 1 },
  knbKickW: { hip: [-10, -76], ln: -2, hd: 0, hF: [24, 10], hB: [-20, 22], fF: [24, -30], fB: [-28, 0], sa: -30, sg: 54, sb: 14, sbw: 1 },
  knbKick: { hip: [12, -78], ln: -16, hd: 4, hF: [18, 14], hB: [-26, 20], fF: [80, -38], fB: [-22, 0], sa: -38, sg: 56, sb: 14, sbw: 1 },
  knbKickOver: { hip: [14, -76], ln: -12, hd: 2, hF: [22, 16], hB: [-22, 22], fF: [72, -24], fB: [-24, 0], sa: -32, sg: 54, sb: 14, sbw: 1 },
  // KD: Calcanhar na Escória — afunda o quadril e varre o chão com o calcanhar de bronze
  knbLowKickW: { hip: [-10, -52], ln: 26, hd: 0, hF: [28, 28], hB: [-16, 32], fF: [30, -6], fB: [-44, 0], sa: 16, sg: 54, sb: 14, sbw: 1 },
  knbLowKick: { hip: [10, -42], ln: 36, hd: -6, hF: [24, 36], hB: [-22, 32], fF: [84, -4], fB: [-32, 0], sa: 24, sg: 56, sb: 14, sbw: 1 },
  knbLowKickOver: { hip: [14, -44], ln: 32, hd: -4, hF: [28, 34], hB: [-18, 30], fF: [76, 0], fB: [-34, 0], sa: 20, sg: 54, sb: 14, sbw: 1 },
  // Aéreos
  knbAirJabW: { hip: [0, -86], ln: 4, hd: -2, hF: [14, 4], hB: [-22, 16], fF: [22, -38], fB: [-12, -22], sa: -18, sg: 56, sb: 14, sbw: 1 },
  knbAirJab: { hip: [0, -86], ln: 20, hd: -8, hF: [56, 4], hB: [10, 14], fF: [24, -34], fB: [-14, -14], sa: 4, sg: 34, sb: 8, sbw: 1 },
  knbAirJabOver: { hip: [0, -85], ln: 24, hd: -10, hF: [52, 12], hB: [6, 18], fF: [22, -30], fB: [-16, -12], sa: 12, sg: 36, sb: 8, sbw: 1 },
  knbAirKickW: { hip: [0, -86], ln: 10, hd: 0, hF: [26, 4], hB: [-22, 14], fF: [16, -46], fB: [-16, -24], sa: -28, sg: 54, sb: 14, sbw: 1 },
  knbAirKick: { hip: [0, -86], ln: -20, hd: 6, hF: [18, 8], hB: [-28, 16], fF: [80, -18], fB: [-12, -34], sa: -42, sg: 56, sb: 14, sbw: 1 },
  knbAirSlamW: { hip: [0, -92], ln: -20, hd: -16, hF: [16, -50], hB: [-10, -40], fF: [20, -36], fB: [-14, -22], sa: -124, sg: 48, sb: 12, sbw: 1, glow: 0.45, aux: 0.3 },
  knbAirSlam: { hip: [0, -84], ln: 40, hd: 12, hF: [54, 28], hB: [16, 30], fF: [-18, -36], fB: [-36, -24], sa: 48, sg: 30, sb: 8, sbw: 1, glow: 0.95 },
  knbAirSlamOver: { hip: [0, -82], ln: 44, hd: 16, hF: [48, 36], hB: [12, 34], fF: [-22, -32], fB: [-38, -20], sa: 60, sg: 32, sb: 8, sbw: 1, glow: 0.45 },
}));

MOVES.kane = {
  L1: {
    name: 'Toque de Aro', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [2, 'knbJabPre', 'o'], [3, 'knbJabW', 'o'], [5, { p: 'knbJab', gh: 0.45 }, 'snap'], [8, 'knbJab'], [11, { p: 'knbJabOver', gh: 0.15 }, 'o'], [15, 'knbJabEnd', 'sine'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [6, 0]],
    hits: [{ f: 5, n: 3, seg: KNB_SPEAR, pad: 18, dmg: 30, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'knbClack', sfx: 'knbHeavy' }],
    ev: [[5, 'knbSwingFx']],
    cancel: ['L2', 'K', 'H', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Reverso de Bronze', s: 6, a: 3, r: 13,
    anim: [[0, 'knbJabOver'], [3, { p: 'knbRevW', gh: 0.2 }, 'o'], [6, { p: 'knbRev', gh: 0.65 }, 'snap'], [9, 'knbRev'], [12, { p: 'knbRevOver', gh: 0.2 }, 'o'], [17, 'knbJabEnd', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [7, 0]],
    hits: [{ f: 6, n: 3, seg: KNB_SPEAR, pad: 19, dmg: 31, stun: 21, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'knbClack', sfx: 'knbHeavy' }],
    ev: [[6, 'knbSwingFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  H: {
    name: 'Badalada Direta', s: 12, a: 4, r: 22,
    charge: { at: 9, min: 16, max: 42, btn: IN.HEAVY },
    anim: [[0, 'ready'], [4, 'knbTollPre', 'o'], [9, { p: 'knbTollW', gh: 0.3, glow: 0.5 }, 'sine'], [12, { p: 'knbToll', gh: 1 }, 'snap'], [16, 'knbToll'], [20, { p: 'knbTollOver', gh: 0.25 }, 'o'], [28, 'knbTollEnd', 'sine'], [38, 'ready', 'sine']],
    vel: [[0, 0], [9, -40], [11, 420], [15, 120], [18, 0]],
    hits: [{
      f: 12, n: 4, seg: KNB_RAM, pad: 24, dmg: 64, stun: 26, bstun: 16, kb: [460, 0], stop: 9, h: 'mid', fx: 'knbHeavy', sfx: 'knbBell', big: 1, chip: 4,
      ch: { dmg: 102, stun: 34, bstun: 24, g: 78, wb: true, kb: [920, -220], akb: [920, -280], stop: 12, big: 2, chip: 9, fx: 'knbChargedHit', sfx: 'knbDeep' },
    }],
    script(M, F) { knbReleaseCharge(M, F); },
    ev: [[6, 'knbDrawBackFx'], [12, 'knbBellHitFx']],
    cancel: ['S', 'X'], cw: [12, 30],
  },
  HF: {
    name: 'Tora de Cerco', s: 14, a: 5, r: 22,
    charge: { at: 11, min: 16, max: 42, btn: IN.HEAVY },
    anim: [[0, 'ready'], [5, 'knbSiegePre', 'o'], [11, { p: 'knbSiegeW', gh: 0.3, glow: 0.5 }, 'sine'], [14, { p: 'knbSiege', gh: 1 }, 'snap'], [19, 'knbSiege'], [23, { p: 'knbSiegeOver', gh: 0.25 }, 'o'], [31, 'knbTollEnd', 'sine'], [41, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [13, 700], [18, 300], [22, 0]],
    hits: [{
      f: 14, n: 5, seg: KNB_RAM, pad: 25, dmg: 68, stun: 28, bstun: 16, kb: [880, -160], stop: 10, wb: true, h: 'mid', fx: 'knbHeavy', sfx: 'knbRam', big: 1, chip: 5,
      ch: { dmg: 108, stun: 36, bstun: 24, g: 78, wb: true, kb: [1060, -260], akb: [1040, -300], stop: 12, big: 2, chip: 10, fx: 'knbChargedHit', sfx: 'knbRam' },
    }],
    script(M, F) { knbReleaseCharge(M, F); },
    ev: [[11, 'knbStepDust'], [14, 'knbBellHitFx']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  HU: {
    name: 'Repique Alto', s: 10, a: 5, r: 21,
    anim: [[0, 'ready'], [3, 'knbUpPre', 'o'], [6, { p: 'knbUpW', gh: 0.25 }, 'o'], [10, { p: 'knbUp', gh: 0.9 }, 'snap'], [15, 'knbUpTop'], [25, { p: 'knbReady', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 320], [10, 60], [12, 0]],
    hits: [{ f: 10, n: 5, seg: KNB_SPEAR, pad: 24, dmg: 56, stun: 34, bstun: 15, kb: [55, -1080], stop: 8, h: 'mid', fx: 'knbHeavy', sfx: 'knbBell', big: 1, jp: 0 }],
    ev: [[5, 'knbStepDust'], [10, 'knbUpArcFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Passo de Fundidor', s: 8, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'knbKickPre', 'o'], [5, 'knbKickW', 'o'], [8, { p: 'knbKick', gh: 0.55 }, 'snap'], [12, 'knbKick'], [16, { p: 'knbKickOver', gh: 0.15 }, 'o'], [21, 'knbKickPre', 'sine'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 380], [9, 100], [11, 0]],
    hits: [{ f: 8, n: 4, seg: KNB_LEG_HIP, pad: 24, dmg: 46, stun: 19, bstun: 14, kb: [360, 0], stop: 6, h: 'mid', fx: 'knbClack', sfx: 'knbHeavy' }],
    ev: [[8, 'knbStepDust']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 20],
  },
  KD: {
    name: 'Calcanhar na Escória', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'knbLowKickW', 'o'], [8, { p: 'knbLowKick', gh: 0.65 }, 'snap'], [13, 'knbLowKick'], [17, { p: 'knbLowKickOver', gh: 0.2 }, 'o'], [23, 'knbLowKickW', 'sine'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 210], [9, 0]],
    hits: [{ f: 8, n: 5, seg: KNB_LEG_HIP, pad: 24, dmg: 52, stun: 20, bstun: 13, kb: [180, 0], kd: true, stop: 6, h: 'low', fx: 'knbWave', sfx: 'knbHeavy' }],
    ev: [[8, 'knbLowWaveFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Argola no Ar', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'knbFall'], [3, 'knbAirJabW', 'o'], [5, { p: 'knbAirJab', gh: 0.6 }, 'snap'], [9, 'knbAirJab'], [13, { p: 'knbAirJabOver', gh: 0.2 }, 'o'], [20, { p: 'knbFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: KNB_SPEAR, pad: 20, dmg: 36, stun: 18, kb: [220, -180], akb: [200, -340], stop: 4, h: 'high', fx: 'knbClack', sfx: 'knbHeavy' }],
    ev: [[5, 'knbSwingFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Bota de Bronze', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'knbFall'], [3, 'knbAirKickW', 'o'], [6, { p: 'knbAirKick', gh: 0.7 }, 'snap'], [12, 'knbAirKick'], [16, { p: 'knbAirKick', fF: [70, -10], gh: 0.2 }, 'o'], [23, { p: 'knbFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: KNB_LEG_HIP, pad: 23, dmg: 46, stun: 20, kb: [320, -120], akb: [300, -320], stop: 5, h: 'high', fx: 'knbClack', sfx: 'knbHeavy' }],
    ev: [[6, 'knbSwingFx']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  JH: {
    name: 'Martelo Sineiro', s: 9, a: 7, r: 13, air: true, landLag: 10,
    anim: [[0, 'knbFall'], [4, { p: 'knbAirSlamW', gh: 0.35 }, 'o'], [9, { p: 'knbAirSlam', gh: 0.95 }, 'snap'], [16, 'knbAirSlam'], [21, { p: 'knbAirSlamOver', gh: 0.25 }, 'o'], [29, { p: 'knbFall', gh: 0 }, 'sine']],
    impulse: [[9, 860, 140]],
    hits: [{ f: 9, n: 7, seg: KNB_SPEAR, pad: 26, dmg: 66, stun: 23, kb: [260, -220], akb: [180, 920], gb: true, stop: 8, h: 'high', fx: 'knbHeavy', sfx: 'knbBell', big: 1 }],
    ev: [[4, 'knbDrawBackFx'], [9, 'knbBellHitFx']],
  },
};
