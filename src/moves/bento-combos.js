// Bento, o Barqueiro das Duas Margens (id bento, prefixo bnt) · Travessia · motor 5.0 — sequências.
// Etapas 2 (a mesma entrada durante a etapa 1) e os dez combos fluidos (dois acertos de leve ou chute e o próximo
// toque daquela direção). Cada combo é uma LIDA DE CAIS em três tempos; nenhum mexe na ponta do remo (as versões de
// Cabo saem do gerador em bento-extra.js, com os mesmos acertos). Os combos seguram o rival pelo estado do quadro
// anterior (histAt), igual nos dois slots: o espelho dá o mesmo combo quadro a quadro.
// Leve: parado Bater no Cais · → Proa Alta · ↓ Água Rasa · ↑ Rede Erguida · ← Nó de Volta (troca de lado).
// Chute: parado Tábua Solta · → Salto de Margem · ↓ Banco de Lodo · ↑ Correnteza · ← A Contramaré (troca de lado).
'use strict';

// ---------- segurar o rival ----------
const BNT_HELD_ST = new Set(['hitstun', 'juggle']);
// o primeiro acerto do golpe entrou e o rival ainda está atordoado
const bntCanHold = (F, O) => (F.hitMask & 1) && BNT_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// o lado de um empate: com d exatamente 0 fica o lado de antes (no espelho a direita é o outro lado)
const bntSide = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);
function bntGoTo(F, tx, ty) {
  const lim = bntLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o rival num ponto do mundo (a base do lerp é a posição do fim do quadro anterior: igual nos dois slots)
function bntHoldAt(O, x, y, k, anim) {
  const Q = bntFoe(O);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(Q.x, clamp(x, -bntLim(), bntLim()), k); O.y = Math.min(-2, lerp(Q.y, y, k));
  O.vx = 0; O.grav = 1; O.noPush = 1;
  // parado no ar no fim do quadro nos dois slots (a mesma conta do integrate)
  O.vy = O.slot === 1 ? -statsOf(O).gravity * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT : 0;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
// segura o rival de pé onde está
function bntPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !bntCanHold(F, O)) return false;
  const Q = bntFoe(O);
  if (Q.y < -2) { bntHoldAt(O, Q.x, Q.y, 0.4, 'airHit'); return true; }
  O.x = Q.x; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// leva o rival junto, à frente, a `gap`
function bntCarryAhead(F, O, gap, k) {
  O.x = lerp(bntFoe(O).x, clamp(F.x + F.face * gap, -bntLim(), bntLim()), k);
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
}
// salta por cima do rival num arco (de f0 a f1, até `gap` do outro lado); `turn` vira para ele na chegada
function bntVault(M, F, O, f, f0, f1, gap, peak, turn) {
  if (f < f0 || f > f1) return;
  if (f === f0 || F.bntVf !== f - 1) {
    const Q = bntFoe(O);
    F.bntVx0 = F.x;
    F.bntVtx = clamp(Q.x + bntSide(Q.x - F.x, F.face) * gap, -bntLim(), bntLim());
    emit(M, 'mvfx', F, { name: 'bntVaultFx', o: { x0: F.x, x1: F.bntVtx }, mv: F.mv });
  }
  F.bntVf = f;
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  bntGoTo(F, lerp(F.bntVx0, F.bntVtx, Ease.sine(u)), -peak * 4 * u * (1 - u));
  if (f === f1 && turn) F.face = bntSide(bntFoe(O).x - F.x, -F.face);
}
// o puxão do Nó de Volta: o rival passa por baixo do braço até `gap` do outro lado e o Bento vira para ele
function bntPull(M, F, O, f, f0, f1, gap) {
  if (f < f0 || f > f1 || !bntCanHold(F, O)) return;
  if (f === f0 || F.bntPf !== f - 1) {
    F.bntPx0 = bntFoe(O).x;
    F.bntPtx = clamp(F.x - bntSide(F.bntPx0 - F.x, F.face) * gap, -bntLim(), bntLim());
    emit(M, 'mvfx', F, { name: 'bntTugFx', o: { x0: F.bntPx0, x1: F.bntPtx }, mv: F.mv });
  }
  F.bntPf = f;
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  bntHoldAt(O, lerp(F.bntPx0, F.bntPtx, Ease.sine(u)), -10 - 30 * 4 * u * (1 - u), 1, 'airHit');
  if (f === f1) F.face = bntSide(bntFoe(O).x - F.x, -F.face);
}

// as caixas dos combos (fixas, relativas à raiz e à face)
const BNT_BOX = [0, -170, 130, 170];
const BNT_BOX_LOW = [0, -80, 140, 80];
const BNT_BOX_FIN = [-10, -190, 170, 190];
const BNT_BOX_BACK = [-200, -170, 210, 170];

Object.assign(BNT_DEF.poses, bntPoses({
  // ---------- etapas 2 ----------
  bntPalmW: { hip: [-4, -76], ln: 4, hd: -2, hF: [20, 6], hB: [-20, -6], fF: [40, 0], fB: [-38, 0], sa: -94, sb: -1 },
  bntPalm: { hip: [10, -72], ln: 18, hd: -8, hF: [24, 2], hB: [50, -14], fF: [64, 0], fB: [-30, 0], sa: -98, sb: -1 },
  bntElbowLow: { hip: [2, -50], ln: 30, hd: -10, hF: [20, 28], hB: [28, 12], fF: [50, 0], fB: [-40, 0], sa: -106, sb: -1 },
  bntWristUp: { hip: [4, -80], ln: -2, hd: -12, hF: [50, -40], hB: [-4, 14], fF: [42, 0], fB: [-36, 0], sa: -112 },
  bntTugW: { hip: [2, -74], ln: 14, hd: -4, hF: [24, 2], hB: [42, -8], fF: [50, 0], fB: [-36, 0], sa: -94, sb: -1 },
  bntTug: { hip: [-14, -72], ln: -10, hd: 6, hF: [22, 4], hB: [16, 4], fF: [34, 0], fB: [-50, 0], sa: -88, sb: -1 },
  bntHeelCais: { hip: [0, -84], ln: -6, hd: 4, hF: [22, -4], hB: [-10, 12], fF: [86, -12], fB: [-28, 0], sa: -96 },
  bntStepKickW: { hip: [14, -78], ln: 6, hd: -2, hF: [24, -2], hB: [-8, 12], fF: [36, -34], fB: [-20, 0], sa: -96 },
  bntStepKick: { hip: [20, -82], ln: -18, hd: 6, hF: [16, -8], hB: [-14, 8], fF: [100, -48], fB: [-2, 0], sa: -108 },
  bntAnkle: { hip: [4, -60], ln: 18, hd: -6, hF: [24, 18], hB: [-6, 24], fF: [92, -6], fB: [-38, 0], sa: -112 },
  bntKneeHigh: { hip: [8, -92], ln: -14, hd: -10, hF: [20, -14], hB: [-12, 6], fF: [42, -64], fB: [-20, 0], sa: -104 },
  bntKneeCounter: { hip: [14, -88], ln: 4, hd: -4, hF: [26, -4], hB: [-8, 10], fF: [56, -54], fB: [-24, 0], sa: -98 },
  // ---------- combos ----------
  bntCrossStep: { hip: [22, -70], ln: 16, hd: -8, hF: [28, -2], hB: [60, -12], fF: [72, 0], fB: [44, -4], sa: -96, sb: -1 },
  bntOarPushW: { hip: [-10, -72], ln: -4, hd: 4, hF: [18, -20], hB: [6, 18], fF: [40, 0], fB: [-44, 0], sa: -82, sg: 70, sb: 24, aux: 0.3 },
  bntOarPush: { hip: [22, -68], ln: 22, hd: -8, hF: [56, -16], hB: [48, 18], fF: [74, 0], fB: [-32, 0], sa: -80, sg: 70, sb: 24, aux: 0.9 },
  bntBentArm: { hip: [6, -82], ln: 4, hd: -10, hF: [34, -30], hB: [-6, 8], fF: [44, 0], fB: [-36, 0], sa: -116 },
  bntNetLift: { hip: [8, -94], ln: -10, hd: -18, hF: [44, -52], hB: [6, -50], fF: [30, -4], fB: [-30, 0], sa: 0, glow: 0.4, aux: 0.6 },
  bntStompFront: { hip: [14, -84], ln: -12, hd: 4, hF: [22, -6], hB: [-10, 10], fF: [96, -30], fB: [-22, 0], sa: -102 },
  bntPlant: { hip: [8, -80], ln: 12, hd: -6, hF: [34, -2], hB: [24, -16], fF: [36, 0], fB: [-34, 0], sa: 80, sg: 20, sb: 4 },
  bntAirStep: { hip: [0, -92], ln: 10, hd: -6, hF: [30, 10], hB: [16, 20], fF: [50, -60], fB: [-10, -30], sa: 84 },
  bntLongKick: { hip: [6, -86], ln: -20, hd: 6, hF: [14, -8], hB: [-14, 6], fF: [118, -50], fB: [-20, 0], sa: -110 },
  bntAnkle2: { hip: [4, -60], ln: 22, hd: -8, hF: [26, 20], hB: [-4, 26], fF: [34, 0], fB: [92, -6], sa: -110 },
  bntSoleSpin: { hip: [0, -58], ln: 26, hd: 0, hF: [20, 20], hB: [-10, 24], fF: [30, 0], fB: [-104, -10], sa: -100 },
  bntRiseKick: { hip: [0, -86], ln: -22, hd: 4, hF: [18, -8], hB: [-14, 6], fF: [68, -98], fB: [-24, 0], sa: -106 },
  bntHipTurn: { hip: [4, -86], ln: 22, hd: 6, hF: [16, 10], hB: [-12, 20], fF: [26, 0], fB: [-92, -72], sa: -90 },
  bntHeelDrop: { hip: [0, -90], ln: -10, hd: 6, hF: [22, -20], hB: [-20, -10], fF: [62, -28], fB: [-14, -36], sa: -96 },
  bntVaultOar: { hip: [0, -96], ln: 28, hd: -4, hF: [24, 18], hB: [14, 14], fF: [24, -50], fB: [-10, -56], sa: 88, sg: 24, sb: 4, aux: 1 },
}));

Object.assign(MOVES.bento, {
  // ---------- etapas 2 ----------
  LF2: {
    name: 'Mão Aberta', s: 5, a: 3, r: 10,
    anim: [[0, { p: 'bntProa' }], [2, { p: 'bntPalmW', gh: 0.2 }, 'o'], [5, { p: 'bntPalm', gh: 0.5 }, 'snap'], [8, 'bntPalm', 'sine'], [12, { p: 'bntProaEnd', gh: 0 }, 'o'], [18, 'ready', 'sine']],
    vel: [[0, 0], [2, 200], [6, 0]],
    hits: [{ f: 5, n: 3, seg: BNT_ARM_B, pad: 20, dmg: 30, stun: 20, bstun: 11, kb: [220, 0], stop: 5, h: 'mid', fx: 'bntFistHit', sfx: 'bntFist' }],
    ev: [[5, 'bntPunchFx']],
  },
  LD2: {
    name: 'Cotovelo Baixo', s: 5, a: 3, r: 10,
    anim: [[0, { p: 'bntLow' }], [2, { p: 'bntLowW', gh: 0.2 }, 'o'], [5, { p: 'bntElbowLow', gh: 0.5 }, 'snap'], [8, 'bntElbowLow', 'sine'], [12, 'bntLowW', 'sine'], [18, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [6, 0]],
    hits: [{ f: 5, n: 3, seg: BNT_ARM_B, pad: 22, dmg: 28, stun: 18, bstun: 11, kb: [160, 0], stop: 5, h: 'low', fx: 'bntFistHit', sfx: 'bntFist' }],
    ev: [[5, 'bntPunchFx']],
  },
  LU2: {
    name: 'Pulso Erguido', s: 5, a: 3, r: 11,
    anim: [[0, { p: 'bntHookTop' }], [2, { p: 'bntHookW', gh: 0.2 }, 'o'], [5, { p: 'bntWristUp', gh: 0.5 }, 'snap'], [8, 'bntWristUp', 'sine'], [13, { p: 'bntHookTop', gh: 0 }, 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [2, 200], [6, 0]],
    hits: [{ f: 5, n: 3, seg: BNT_ARM_F, pad: 24, dmg: 30, stun: 22, bstun: 11, kb: [140, 0], akb: [80, -520], stop: 5, h: 'high', fx: 'bntFistHit', sfx: 'bntFist' }],
    ev: [[5, 'bntPunchFx']],
  },
  LB2: {
    name: 'Puxão de Cabo', s: 5, a: 3, r: 11,
    anim: [[0, { p: 'bntRe' }], [2, { p: 'bntReW', gh: 0.2 }, 'o'], [5, { p: 'bntTugW', gh: 0.5 }, 'snap'], [8, { p: 'bntTug', gh: 0.2 }, 'o'], [12, 'bntTug', 'sine'], [19, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [6, 0], [8, -120], [12, 0]],
    hits: [{ f: 5, n: 3, seg: BNT_ARM_B, pad: 22, dmg: 30, stun: 22, bstun: 12, kb: [160, 0], stop: 5, h: 'mid', fx: 'bntFistHit', sfx: 'bntRope' }],
    ev: [[5, 'bntPunchFx']],
  },
  K2: {
    name: 'Calcanhar de Cais', s: 6, a: 4, r: 12,
    anim: [[0, { p: 'bntKickEnd' }], [3, { p: 'bntKickW', gh: 0.2 }, 'o'], [6, { p: 'bntHeelCais', gh: 0.5 }, 'snap'], [10, 'bntHeelCais', 'sine'], [15, { p: 'bntKickEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [6, 60], [8, 0]],
    hits: [{ f: 6, n: 4, seg: BNT_LEG_HIP, pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [260, 0], stop: 6, h: 'mid', fx: 'bntKickHit', sfx: 'bntKick' }],
    ev: [[6, 'bntKickFx']],
  },
  KF2: {
    name: 'Passada de Margem', s: 6, a: 4, r: 12,
    anim: [[0, { p: 'bntPlankEnd' }], [3, { p: 'bntStepKickW', gh: 0.2 }, 'o'], [6, { p: 'bntStepKick', gh: 0.6 }, 'snap'], [10, 'bntStepKick', 'sine'], [15, { p: 'bntPlankEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 120], [9, 0]],
    hits: [{ f: 6, n: 4, seg: BNT_LEG_HIP, pad: 22, dmg: 42, stun: 22, bstun: 13, kb: [300, 0], stop: 6, h: 'mid', fx: 'bntKickHit', sfx: 'bntKick' }],
    ev: [[2, 'bntStepFx'], [6, 'bntKickFx']],
  },
  KD2: {
    name: 'Tornozelo de Lodo', s: 6, a: 4, r: 13,
    anim: [[0, { p: 'bntSweep' }], [3, { p: 'bntSweepW', gh: 0.2 }, 'o'], [6, { p: 'bntAnkle', gh: 0.5 }, 'snap'], [10, 'bntAnkle', 'sine'], [16, 'bntSweepW', 'sine'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [6, 0]],
    hits: [{ f: 6, n: 4, seg: BNT_LEG, pad: 20, dmg: 38, stun: 20, bstun: 12, kb: [160, 0], stop: 5, h: 'low', fx: 'bntSweepHit', sfx: 'bntKick' }],
    ev: [[6, 'bntSweepFx']],
  },
  KU2: {
    name: 'Joelho Alto', s: 6, a: 4, r: 13,
    anim: [[0, { p: 'bntMastTop' }], [3, { p: 'bntMastW', gh: 0.2 }, 'o'], [6, { p: 'bntKneeHigh', gh: 0.6 }, 'snap'], [10, 'bntKneeHigh', 'sine'], [16, { p: 'bntMastW', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 200], [6, 0]],
    hits: [{ f: 6, n: 4, seg: [BNT_KNEE, BNT_LEG], pad: 24, dmg: 40, stun: 24, bstun: 13, kb: [140, 0], akb: [100, -560], stop: 6, h: 'mid', fx: 'bntKickHit', sfx: 'bntKick' }],
    ev: [[6, 'bntKickFx']],
  },
  KB2: {
    name: 'Joelho de Contramaré', s: 6, a: 4, r: 13,
    anim: [[0, { p: 'bntMule', turn: 0 }], [3, { p: 'bntMastW', gh: 0.2 }, 'o'], [6, { p: 'bntKneeCounter', gh: 0.6 }, 'snap'], [10, 'bntKneeCounter', 'sine'], [16, { p: 'bntMastW', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 60], [8, 0]],
    hits: [{ f: 6, n: 4, seg: [BNT_KNEE, BNT_LEG], pad: 24, dmg: 40, stun: 24, bstun: 13, kb: [160, 0], stop: 6, h: 'mid', fx: 'bntKickHit', sfx: 'bntKick' }],
    ev: [[6, 'bntKickFx']],
  },

  // ---------- combos de leve ----------
  // bater no cais: duas palmadas (peito e ombro) e o empurrão de través com o cabo
  LC: {
    name: 'Bater no Cais', s: 5, a: 26, r: 14, multi: true,
    anim: [[0, { p: 'bntSlap' }], [2, { p: 'bntPalmW', gh: 0.2 }, 'o'], [5, { p: 'bntPalm', gh: 0.6 }, 'snap'], [9, { p: 'bntJabW', gh: 0.2 }, 'o'], [13, { p: 'bntSlap', gh: 0.6 }, 'snap'],
      [18, { p: 'bntPushW', gh: 0.3 }, 'o'], [24, { p: 'bntPush', gh: 1 }, 'snap'], [30, 'bntPush', 'sine'], [36, { p: 'bntPushEnd', gh: 0 }, 'o'], [45, 'ready', 'sine']],
    vel: [[0, 0], [2, 280], [6, 0], [22, 0], [24, 460], [27, 0]],
    hits: [
      { f: 5, n: 3, box: BNT_BOX, dmg: 34, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'bntFistHit', sfx: 'bntFist' },
      { f: 13, n: 3, box: BNT_BOX, dmg: 34, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'bntFistHit', sfx: 'bntFist' },
      { f: 24, n: 4, box: BNT_BOX_FIN, dmg: 52, stun: 36, bstun: 16, kb: [760, -260], akb: [760, -300], stop: 10, h: 'mid', fx: 'bntWoodHit', sfx: 'bntTap', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[5, 'bntPunchFx'], [13, 'bntPunchFx'], [18, 'bntCoatFx'], [24, 'bntPushFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, bntFoe(O), 80, 520);
      if (f >= 4 && f <= 23 && bntPin(M, F, O, f, 4, 23, 'hitMid')) bntCarryAhead(F, O, 84, 0.4);
    },
    cancel: ['X'], cw: [28, 42],
  },
  // proa alta: a palma, o passo cruzado e o remo atravessado empurrado com as duas mãos · arremessa na parede
  LCF: {
    name: 'Proa Alta', s: 5, a: 28, r: 16, multi: true,
    anim: [[0, { p: 'bntPalm' }], [2, { p: 'bntPalmW', gh: 0.2 }, 'o'], [5, { p: 'bntPalm', gh: 0.6 }, 'snap'], [10, { p: 'bntPalmW', gh: 0.2 }, 'o'], [14, { p: 'bntCrossStep', gh: 0.6 }, 'snap'],
      [20, { p: 'bntOarPushW', gh: 0.3 }, 'o'], [27, { p: 'bntOarPush', gh: 1 }, 'snap'], [33, 'bntOarPush', 'sine'], [40, { p: 'bntPushEnd', gh: 0 }, 'o'], [49, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 0], [11, 380], [15, 0], [25, 0], [27, 520], [30, 0]],
    hits: [
      { f: 5, n: 3, box: BNT_BOX, dmg: 32, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'bntFistHit', sfx: 'bntFist' },
      { f: 14, n: 3, box: BNT_BOX, dmg: 36, stun: 32, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'bntFistHit', sfx: 'bntFist' },
      { f: 27, n: 4, box: BNT_BOX_FIN, dmg: 54, stun: 36, bstun: 16, kb: [900, -300], akb: [900, -320], wb: true, stop: 10, h: 'mid', fx: 'bntWoodHit', sfx: 'bntSplash', big: 2 },
    ],
    noPush: [4, 27],
    ev: [[5, 'bntPunchFx'], [11, 'bntStepFx'], [14, 'bntPunchFx'], [20, 'bntCoatFx'], [27, 'bntPushFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, bntFoe(O), 80, 520);
      if (f >= 4 && f <= 26 && bntPin(M, F, O, f, 4, 26, 'hitMid')) bntCarryAhead(F, O, 86, 0.45);
    },
    cancel: ['X'], cw: [31, 46],
  },
  // água rasa: o cotovelo, agacha com a mão baixa e varre rente ao convés · derruba
  LCD: {
    name: 'Água Rasa', s: 5, a: 28, r: 16, multi: true,
    anim: [[0, { p: 'bntElbowLow' }], [2, { p: 'bntReW', gh: 0.2 }, 'o'], [5, { p: 'bntRe', gh: 0.6 }, 'snap'], [10, { p: 'bntLowW', gh: 0.2 }, 'o'], [14, { p: 'bntLow', gh: 0.6 }, 'snap'],
      [20, { p: 'bntSweepW', gh: 0.3 }, 'o'], [26, { p: 'bntSweep', gh: 1 }, 'snap'], [32, 'bntSweep', 'sine'], [40, 'bntSweepW', 'o'], [49, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [6, 0], [10, 200], [14, 0], [24, 0], [26, 240], [29, 0]],
    hits: [
      { f: 5, n: 3, box: BNT_BOX, dmg: 34, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'bntFistHit', sfx: 'bntFist' },
      { f: 14, n: 3, box: BNT_BOX_LOW, dmg: 30, stun: 32, bstun: 10, kb: [0, 0], stop: 5, h: 'low', fx: 'bntFistHit', sfx: 'bntFist' },
      { f: 26, n: 4, box: BNT_BOX_LOW, dmg: 56, stun: 36, bstun: 16, kb: [180, -540], akb: [180, -560], stop: 10, h: 'low', fx: 'bntSweepHit', sfx: 'bntSplash', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[5, 'bntPunchFx'], [14, 'bntPunchFx'], [20, 'bntCoatFx'], [26, 'bntSweepFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, bntFoe(O), 80, 520);
      if (f >= 4 && f <= 25 && bntPin(M, F, O, f, 4, 25, 'hitLow')) bntCarryAhead(F, O, 84, 0.4);
    },
    cancel: ['X'], cw: [30, 46],
  },
  // rede erguida: o pulso sobe, o braço dobra e o cabo atravessado lança o rival para o alto
  LCU: {
    name: 'Rede Erguida', s: 5, a: 30, r: 18, multi: true,
    anim: [[0, { p: 'bntWristUp' }], [2, { p: 'bntHookW', gh: 0.2 }, 'o'], [5, { p: 'bntWristUp', gh: 0.6 }, 'snap'], [10, { p: 'bntHookW', gh: 0.2 }, 'o'], [14, { p: 'bntBentArm', gh: 0.6 }, 'snap'],
      [21, { p: 'bntHoistW', gh: 0.3 }, 'o'], [28, { p: 'bntNetLift', gh: 1 }, 'snap'], [34, 'bntNetLift', 'sine'], [42, { p: 'bntFall', gh: 0 }, 'o'], [53, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [6, 0], [26, 0], [28, 160], [31, 0]],
    hits: [
      { f: 5, n: 3, box: BNT_BOX, dmg: 32, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'bntFistHit', sfx: 'bntFist' },
      { f: 14, n: 3, box: BNT_BOX, dmg: 34, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'bntFistHit', sfx: 'bntFist' },
      { f: 28, n: 4, box: [-20, -250, 200, 250], dmg: 56, stun: 40, bstun: 16, kb: [120, -1000], akb: [120, -1040], stop: 10, h: 'mid', fx: 'bntWoodHit', sfx: 'bntRope', big: 2 },
    ],
    noPush: [4, 28],
    ev: [[5, 'bntPunchFx'], [14, 'bntPunchFx'], [21, 'bntRopeFx'], [28, 'bntHoistFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, bntFoe(O), 80, 520);
      if (!bntCanHold(F, O)) return;
      if (f >= 4 && f <= 13) bntPin(M, F, O, f, 4, 13, 'hitHigh');
      // o braço dobrado ergue o rival até a altura do cabo
      if (f >= 14 && f <= 27) bntHoldAt(O, F.x + F.face * 82, -24 - (f - 14) * 3, 0.45, 'airHit');
    },
    cancel: ['X'], cw: [32, 50],
  },
  // nó de volta: recua a cintura, puxa o braço do rival por baixo do seu e fecha com o cotovelo do outro lado
  LCB: {
    name: 'Nó de Volta', s: 5, a: 28, r: 16, multi: true,
    anim: [[0, { p: 'bntTug' }], [2, { p: 'bntReW', gh: 0.2 }, 'o'], [5, { p: 'bntRe', gh: 0.6 }, 'snap'], [9, { p: 'bntTugW', gh: 0.3 }, 'o'], [14, { p: 'bntTug', gh: 0.7 }, 'snap'],
      [20, { p: 'bntTug', turn: 0.4, gh: 0.2 }, 'i2'], [22, { p: 'bntReW', turn: 0 }, 'o'], [26, { p: 'bntRe', gh: 1 }, 'snap'], [32, 'bntRe', 'sine'], [39, { p: 'bntReEnd', gh: 0 }, 'o'], [49, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [6, 0], [24, 0], [26, 300], [29, 0]],
    hits: [
      { f: 5, n: 3, box: BNT_BOX, dmg: 34, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'bntFistHit', sfx: 'bntFist' },
      { f: 14, n: 3, box: BNT_BOX, dmg: 34, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'bntFistHit', sfx: 'bntRope' },
      { f: 26, n: 4, box: BNT_BOX_FIN, dmg: 52, stun: 36, bstun: 16, kb: [880, -300], akb: [880, -320], wb: true, stop: 10, h: 'mid', fx: 'bntFistHit', sfx: 'bntCoat', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[5, 'bntPunchFx'], [14, 'bntPunchFx'], [22, 'bntCoatFx'], [26, 'bntPunchFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, bntFoe(O), 80, 520);
      if (f >= 4 && f <= 14) bntPin(M, F, O, f, 4, 14, 'hitMid');
      bntPull(M, F, O, f, 15, 22, 84);
      if (f >= 23 && f <= 25 && bntCanHold(F, O)) bntHoldAt(O, bntFoe(O).x, -10, 0.5, 'airHit');
    },
    cancel: ['X'], cw: [30, 46],
  },

  // ---------- combos de chute ----------
  // tábua solta: o calcanhar no chão, o joelho e o pisão à frente
  KC: {
    name: 'Tábua Solta', s: 6, a: 28, r: 16, multi: true,
    anim: [[0, { p: 'bntHeelCais' }], [3, { p: 'bntKickW', gh: 0.2 }, 'o'], [6, { p: 'bntHeelCais', gh: 0.6 }, 'snap'], [11, { p: 'bntMastW', gh: 0.2 }, 'o'], [15, { p: 'bntMast', gh: 0.6 }, 'snap'],
      [21, { p: 'bntKickW', gh: 0.3 }, 'o'], [27, { p: 'bntStompFront', gh: 1 }, 'snap'], [33, 'bntStompFront', 'sine'], [40, { p: 'bntKickEnd', gh: 0 }, 'o'], [50, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [6, 0], [11, 160], [15, 0], [25, 0], [27, 420], [30, 0]],
    hits: [
      { f: 6, n: 3, box: BNT_BOX, dmg: 42, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'bntKickHit', sfx: 'bntKick' },
      { f: 15, n: 3, box: BNT_BOX, dmg: 42, stun: 32, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'bntKickHit', sfx: 'bntKick' },
      { f: 27, n: 4, box: BNT_BOX_FIN, dmg: 54, stun: 36, bstun: 16, kb: [780, -260], akb: [780, -300], stop: 10, h: 'mid', fx: 'bntKickHit', sfx: 'bntPlant', big: 2 },
    ],
    noPush: [4, 27],
    ev: [[6, 'bntKickFx'], [15, 'bntKickFx'], [21, 'bntStepFx'], [27, 'bntKickFx']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) chaseTo(F, bntFoe(O), 84, 520);
      if (f >= 5 && f <= 26 && bntPin(M, F, O, f, 5, 26, 'hitMid')) bntCarryAhead(F, O, 88, 0.4);
    },
    cancel: ['X'], cw: [31, 46],
  },
  // salto de margem: o chute, a pá plantada, duas passadas no ar e o chute lateral longo · arremessa
  KCF: {
    name: 'Salto de Margem', s: 6, a: 30, r: 18, multi: true,
    anim: [[0, { p: 'bntStepKick' }], [3, { p: 'bntPlankW', gh: 0.2 }, 'o'], [6, { p: 'bntPlank', gh: 0.6 }, 'snap'], [10, { p: 'bntPlant', gh: 0.3 }, 'o'], [13, { p: 'bntAirStep', gh: 0.5 }, 'o'],
      [17, { p: 'bntAirStep', fF: [70, -40], gh: 0.8 }, 'snap'], [22, { p: 'bntAirStep', gh: 0.3 }, 'o'], [27, { p: 'bntPlankW', gh: 0.3 }, 'o'], [30, { p: 'bntLongKick', gh: 1 }, 'snap'], [36, 'bntLongKick', 'sine'],
      [44, { p: 'bntPlankEnd', gh: 0 }, 'o'], [54, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [6, 0], [28, 0], [30, 380], [33, 0]],
    hits: [
      { f: 6, n: 3, box: BNT_BOX, dmg: 40, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'bntKickHit', sfx: 'bntKick' },
      { f: 17, n: 3, box: [-20, -240, 190, 240], dmg: 42, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'bntKickHit', sfx: 'bntKick' },
      { f: 30, n: 4, box: BNT_BOX_FIN, dmg: 56, stun: 36, bstun: 16, kb: [920, -320], akb: [920, -340], wb: true, stop: 10, h: 'mid', fx: 'bntKickHit', sfx: 'bntSplash', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[6, 'bntKickFx'], [10, 'bntPlantFx'], [17, 'bntKickFx'], [30, 'bntKickFx']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) chaseTo(F, bntFoe(O), 84, 520);
      if (!bntCanHold(F, O)) return;
      if (f >= 5 && f <= 29) bntPin(M, F, O, f, 5, 29, 'hitMid');
      // as duas passadas no ar: sobe no remo plantado e desce perto do rival
      if (f >= 11 && f <= 26) {
        const u = (f - 10) / 16, Q = bntFoe(O), side = bntSide(Q.x - F.x, F.face);
        bntGoTo(F, lerp(F.x, Q.x - side * 96, 0.3), -150 * 4 * u * (1 - u));
      }
    },
    cancel: ['X'], cw: [34, 50],
  },
  // banco de lodo: toca um tornozelo, o outro, e roda na sola de apoio varrendo · derruba
  KCD: {
    name: 'Banco de Lodo', s: 6, a: 28, r: 16, multi: true,
    anim: [[0, { p: 'bntAnkle' }], [3, { p: 'bntSweepW', gh: 0.2 }, 'o'], [6, { p: 'bntAnkle', gh: 0.6 }, 'snap'], [10, { p: 'bntSweepW', gh: 0.2 }, 'o'], [14, { p: 'bntAnkle2', gh: 0.6 }, 'snap'],
      [20, { p: 'bntSweepW', turn: 0.3, gh: 0.3 }, 'i2'], [26, { p: 'bntSoleSpin', turn: 1, gh: 1 }, 'snap'], [32, { p: 'bntSoleSpin', turn: 1.1 }, 'sine'], [40, { p: 'bntSweepW', turn: 0.4, gh: 0 }, 'o'], [50, { p: 'ready', turn: 0 }, 'sine']],
    vel: [[0, 0], [2, 240], [6, 0], [11, 160], [14, 0], [24, 0], [26, 200], [29, 0]],
    hits: [
      { f: 6, n: 3, box: BNT_BOX_LOW, dmg: 40, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'low', fx: 'bntSweepHit', sfx: 'bntKick' },
      { f: 14, n: 3, box: BNT_BOX_LOW, dmg: 40, stun: 32, bstun: 10, kb: [0, 0], stop: 5, h: 'low', fx: 'bntSweepHit', sfx: 'bntKick' },
      { f: 26, n: 4, box: [-60, -90, 240, 90], dmg: 56, stun: 36, bstun: 16, kb: [200, -560], akb: [200, -580], stop: 10, h: 'low', fx: 'bntSweepHit', sfx: 'bntSplash', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[6, 'bntSweepFx'], [14, 'bntSweepFx'], [20, 'bntCoatFx'], [26, 'bntSweepFx']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) chaseTo(F, bntFoe(O), 84, 520);
      if (f >= 5 && f <= 25 && bntPin(M, F, O, f, 5, 25, 'hitLow')) bntCarryAhead(F, O, 90, 0.4);
    },
    cancel: ['X'], cw: [30, 46],
  },
  // correnteza: o chute que sobe, o giro do quadril e o calcanhar na descida · quica
  KCU: {
    name: 'Correnteza', s: 6, a: 30, r: 18, multi: true,
    anim: [[0, { p: 'bntKneeHigh' }], [3, { p: 'bntMastW', gh: 0.2 }, 'o'], [6, { p: 'bntRiseKick', gh: 0.6 }, 'snap'], [11, { p: 'bntHipTurn', turn: 0.5, gh: 0.3 }, 'i2'], [16, { p: 'bntHipTurn', turn: 1, gh: 0.8 }, 'snap'],
      [22, { p: 'bntHeelDrop', turn: 0.2, gh: 0.3 }, 'o'], [28, { p: 'bntHeelDrop', fF: [60, 0], turn: 0, gh: 1 }, 'snap'], [34, 'bntKickEnd', 'sine'], [44, { p: 'bntKickEnd', gh: 0 }, 'o'],
      [54, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [6, 0], [26, 0], [28, 200], [31, 0]],
    hits: [
      { f: 6, n: 3, box: [0, -220, 160, 220], dmg: 42, stun: 30, bstun: 10, kb: [40, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'bntKickHit', sfx: 'bntKick' },
      { f: 16, n: 3, box: [-40, -240, 210, 240], dmg: 40, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'bntKickHit', sfx: 'bntKick' },
      { f: 28, n: 4, box: [-20, -230, 200, 230], dmg: 56, stun: 36, bstun: 16, kb: [260, 700], akb: [260, 740], gb: true, stop: 10, h: 'high', fx: 'bntKickHit', sfx: 'bntPlant', big: 2 },
    ],
    noPush: [4, 28],
    ev: [[6, 'bntKickFx'], [11, 'bntCoatFx'], [16, 'bntKickFx'], [28, 'bntKickFx']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) chaseTo(F, bntFoe(O), 84, 520);
      if (!bntCanHold(F, O)) return;
      // o chute que sobe leva o rival junto; o giro o segura no alto; o calcanhar desce nele
      if (f >= 5 && f <= 27) bntHoldAt(O, F.x + F.face * 86, f < 16 ? -20 - (f - 5) * 6 : -86, 0.45, 'airHit');
    },
    cancel: ['X'], cw: [32, 50],
  },
  // a contramaré: o joelho intercepta, ele salta por cima do rival no remo e o coice de lá o afasta
  KCB: {
    name: 'A Contramaré', s: 6, a: 28, r: 16, multi: true,
    anim: [[0, { p: 'bntKneeCounter' }], [3, { p: 'bntMastW', gh: 0.2 }, 'o'], [6, { p: 'bntKneeCounter', gh: 0.6 }, 'snap'], [10, { p: 'bntPlant', gh: 0.3 }, 'o'], [14, { p: 'bntVaultOar', gh: 0.6 }, 'o'],
      [18, { p: 'bntVaultOar', rot: 12, gh: 0.6 }, 'sine'], [21, { p: 'bntLand', gh: 0.3 }, 'o'], [24, { p: 'bntMuleW', turn: 0.5, gh: 0.3 }, 'i2'], [26, { p: 'bntMule', turn: 1, gh: 1 }, 'snap'],
      [32, { p: 'bntMule', turn: 1.1 }, 'sine'], [40, { p: 'ready', turn: 0.4, gh: 0 }, 'o'], [50, { p: 'ready', turn: 0 }, 'sine']],
    vel: [[0, 0], [2, 280], [6, 0]],
    hits: [
      { f: 6, n: 3, box: BNT_BOX, dmg: 42, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'bntKickHit', sfx: 'bntKick' },
      { f: 14, n: 3, box: [-130, -120, 260, 330], dmg: 40, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'high', fx: 'bntWoodHit', sfx: 'bntTap' },
      { f: 26, n: 4, box: BNT_BOX_BACK, dmg: 56, stun: 36, bstun: 16, kb: [940, -320], akb: [940, -340], wb: true, stop: 10, h: 'mid', fx: 'bntKickHit', sfx: 'bntKick', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[6, 'bntKickFx'], [10, 'bntPlantFx'], [26, 'bntKickFx']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) chaseTo(F, bntFoe(O), 80, 520);
      if (!bntCanHold(F, O)) return;
      if (f >= 5 && f <= 25) bntPin(M, F, O, f, 5, 25, 'hitMid');
      // salta por cima apoiado no remo e cai de costas para ele (o coice sai para trás)
      bntVault(M, F, O, f, 11, 21, 74, 200, false);
    },
    cancel: ['X'], cw: [30, 46],
  },
});
