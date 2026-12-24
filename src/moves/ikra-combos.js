// Ikra — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Três combos usam o espelho de verdade:
// Leve: parado Sete Reflexos (ikra-plus.js); → Corredor de Espelhos (cortes avançando; o Eixo nasce atrás do rival e o
// corte final fecha em PINÇA com o Reflexo, que arremessa · parede); ↓ Lago Partido (dois cortes rentes, a meia-lua que
// sobe e a palma que bate o rival no chão · quique); ↑ Escada de Lua (três cortes no ar segurando o rival e a lâmina
// descendente · quique); ← Passagem do Espelho (o espelho nasce no rival: TRAVESSIA pelo vidro para as costas dele e o
// corte do outro lado).
// Chute: parado Ciranda Lunar (quatro chutes girando e o chute em meia-lua); → Cometa de Prata (chutes avançando, o voador
// atravessa o espelho e o ESTILHAÇA em 4 Cacos sem gume, munição no chão · parede); ↓ Maré de Mercúrio (duas rasteiras, a
// meia-lua de calcanhar e o machado · quique); ↑ Eclipse Ascendente (chutes subindo no ar e o calcanhar que crava · quique);
// ← Meia-Volta do Espelho (salta por cima do rival, o calcanhar na passagem, e o giro de mercúrio do outro lado).
'use strict';

// distância do Eixo do Corredor de Espelhos atrás do rival (o Reflexo do corte final cobre o rival: ver ficha 9.1)
const IKR_LCF_AX = 24, IKR_KCF_AX = 30;

// salta por cima do rival num arco: de f0 a f1, até `gap` do outro lado; na chegada vira para ele
function ikrVault(M, F, O, f, f0, f1, gap, peak) {
  if (f < f0 || f > f1) return;
  if (f === f0 || F.ikrVf !== f - 1) {
    F.ikrVx0 = F.x;
    const Q = ikrFoe(O);
    F.ikrVtx = clamp(Q.x + ikrSide(Q.x - F.x, F.face) * gap, -ikrLim(), ikrLim());
    emit(M, 'mvfx', F, { name: 'ikrVaultFx', o: { x0: F.x, x1: F.ikrVtx }, mv: F.mv });
  }
  F.ikrVf = f;
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  ikrGoTo(F, lerp(F.ikrVx0, F.ikrVtx, Ease.sine(u)), -peak * 4 * u * (1 - u));
  if (f === f1) F.face = ikrSide(ikrFoe(O).x - F.x, -F.face);
}
// o Eixo dos combos (90 quadros) em x; o Eixo que já estava no palco dá lugar a ele
function ikrComboAxis(M, F, x) {
  if (ikrAxOn(F)) ikrAxisClose(M, F, 'replace');
  ikrAxisOpen(M, F, x, IKR_AX_COMBO_T, 2);
}
// a Travessia dos combos: atravessa o Eixo para o lugar do Reflexo e vira para o rival (sem o rastro que corta: o dano é
// o do combo); como a do SB, quem troca é o gerente, depois dos dois slots
function ikrComboSwap(M, F, O) {
  if (ikrAxOn(F)) F.ikrSwapPend = 2;
}

Object.assign(IKR_DEF.poses, ikrPoses({
  // ---------- etapas 2 ----------
  ikrGlide2: { hip: [24, -76], ln: 18, hd: -8, hF: [-10, -8], hB: [70, -14], fF: [64, 0], fB: [-30, -2], glow: 0.8 },
  ikrSkim2: { hip: [12, -44], ln: 34, hd: -10, hF: [-14, 26], hB: [72, 42], fF: [58, 0], fB: [-40, 0], glow: 0.8 },
  ikrGleam2: { hip: [0, -92], ln: -12, hd: -18, hF: [40, -54], hB: [-24, -6], fF: [22, -40], fB: [-14, -20], glow: 1 },
  ikrRet2: { hip: [-16, -80], ln: 4, hd: -6, hF: [64, -18], hB: [-10, -6], fF: [24, 0], fB: [-46, 0], glow: 0.8 },
  ikrKick2: { hip: [8, -86], ln: -18, hd: 2, hF: [26, -16], hB: [-34, 4], fF: [-18, 0], fB: [92, -74], glow: 0.7 },
  ikrEdge2: { hip: [12, -86], ln: -20, hd: 4, hF: [-20, -20], hB: [30, -26], fF: [-20, 0], fB: [104, -50], glow: 0.7 },
  ikrSweep2: { hip: [8, -36], ln: 36, hd: -10, hF: [30, 30], hB: [-28, 16], fF: [-30, 0], fB: [100, -6], glow: 0.7 },
  ikrHighKick: { hip: [0, -92], ln: -24, hd: -10, hF: [16, -16], hB: [-30, 10], fF: [72, -80], fB: [-10, -20], glow: 0.8 },
  ikrMule2: { hip: [6, -86], ln: 30, hd: 12, hF: [14, 12], hB: [-14, 18], fF: [-102, -70], fB: [24, 0], glow: 0.8 },
  // ---------- combos ----------
  // o fecho em foice que abre a meia-lua por cima da cabeça
  ikrCrescentKick: { hip: [4, -88], ln: -24, hd: 4, hF: [20, -30], hB: [-36, -6], fF: [82, -100], fB: [-24, 0], glow: 1 },
  // cometa: o salto e o voador de lado
  ikrCometW: { hip: [-6, -60], ln: 18, hd: -6, hF: [24, 10], hB: [-24, 4], fF: [34, 0], fB: [-40, 0], glow: 0.5 },
  ikrComet: { hip: [0, -100], ln: -30, hd: 6, hF: [10, -20], hB: [-30, -30], fF: [98, -40], fB: [-12, -52], glow: 1 },
  // o machado: o calcanhar sobe acima da cabeça e cai reto
  ikrAxeUp: { hip: [-4, -88], ln: -10, hd: 4, hF: [30, -10], hB: [-30, -6], fF: [30, -124], fB: [-24, 0], glow: 0.6 },
  ikrAxeDown: { hip: [10, -74], ln: 20, hd: 8, hF: [36, -4], hB: [-30, -10], fF: [70, -10], fB: [-30, 0], glow: 1 },
  // escada: o corte que sobe no ar e o chute que sobe
  ikrAirRiseCut: { hip: [0, -92], ln: -18, hd: -14, hF: [40, -56], hB: [-28, 6], fF: [16, -40], fB: [-16, -22], glow: 1 },
  ikrAirKickUp: { hip: [0, -92], ln: -24, hd: -10, hF: [16, -16], hB: [-30, 10], fF: [70, -74], fB: [-10, -20], glow: 0.8 },
  // a passagem por cima: o calcanhar que corta de cima
  ikrVaultHeel: { hip: [0, -90], ln: 26, hd: 10, hF: [30, -30], hB: [-20, -40], fF: [60, -20], fB: [-10, -40], glow: 0.9 },
  ikrVaultLand: { hip: [6, -62], ln: 24, hd: -6, hF: [30, 10], hB: [-30, 4], fF: [38, 0], fB: [-38, 0], glow: 0.4 },
}));

const IKR_BOX_LOW = [0, -80, 180, 80];
const IKR_BOX_AIR = [-40, -320, 220, 320];
const IKR_BOX_SLAM = [-60, -140, 250, 280];

Object.assign(MOVES.ikra, {
  // ================= leve → =================
  LF2: {
    name: 'Segundo Reflexo', s: 6, a: 3, r: 15,
    anim: [[0, 'ikrGlide'], [2, { p: 'ikrGlideW', hB: [24, -16], gh: 0.3 }, 'o'], [6, { p: 'ikrGlide2', gh: 0.7 }, 'snap'], [9, { p: 'ikrGlide2', gh: 0.3 }], [16, { p: 'ikrGlideEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 600], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: IKR_ARM_B, pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [210, 0], stop: 5, h: 'mid', fx: 'ikrSilver', sfx: 'ikrChime' }],
    ev: [[2, 'ikrSlideFx'], [6, 'ikrBackFx']],
  },
  // corredor de espelhos: três cortes avançando; a mão traça o Eixo atrás do rival; o corte final fecha em Pinça com o
  // Reflexo e as duas metades do espelho arremessam o rival (parede)
  LCF: {
    name: 'Corredor de Espelhos', s: 3, a: 40, r: 22, multi: true, ikrRHit: true, ikrPinKb: [980, -320],
    anim: [
      [0, 'ikrGlide2'], [1, { p: 'ikrTouchW', gh: 0.2 }, 'o'], [3, { p: 'ikrTouch', gh: 0.7 }, 'snap'], [6, { p: 'ikrBackhandW', gh: 0.2 }, 'o'], [9, { p: 'ikrBackhand', gh: 0.7 }, 'snap'],
      [12, { p: 'ikrGlideW', gh: 0.2 }, 'o'], [15, { p: 'ikrGlide', gh: 0.8 }, 'snap'], [17, { p: 'ikrTraceW', hF: [60, -60], gh: 0.6 }, 'o'], [20, { p: 'ikrTrace', hF: [70, 20], gh: 1 }, 'o'],
      [24, { p: 'ikrScytheW', gh: 0.4 }, 'o'], [27, { p: 'ikrScytheTop', gh: 1 }, 'snap'], [29, { p: 'ikrScythe', gh: 1 }, 'o'], [35, 'ikrScythe'],
      [45, { p: 'ikrScytheEnd', gh: 0 }, 'o'], [65, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 280], [16, 240], [18, 0], [26, 0], [27, 320], [30, 0]],
    hits: [
      { f: 3, n: 3, box: IKR_BOX, dmg: 18, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'ikrSilver', sfx: 'ikrChime' },
      { f: 9, n: 3, box: IKR_BOX, dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'ikrSilver', sfx: 'ikrChime' },
      { f: 15, n: 3, box: IKR_BOX, dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'ikrSilver', sfx: 'ikrChime' },
      { f: 27, n: 4, box: IKR_BOX_FIN, dmg: 68, stun: 36, bstun: 16, kb: [900, -300], akb: [900, -320], wb: true, stop: 10, h: 'mid', fx: 'ikrLunar', sfx: 'ikrBlade', big: 2, ikrR: true },
    ],
    noPush: [4, 30],
    ev: [[3, 'ikrPalmFx'], [9, 'ikrBackFx'], [15, 'ikrPalmFx'], [17, 'ikrGatherFx'], [20, 'ikrTraceFx'], [27, 'ikrArcFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, ikrFoe(O), 84, 520);
      if (!ikrCanHold(F, O)) return;
      if (f === 20) ikrComboAxis(M, F, ikrFoe(O).x + F.face * IKR_LCF_AX);
      if (f >= 4 && f <= 26) { ikrPin(M, F, O, f, 4, 26, 'hitMid'); if (f < 18) ikrCarryAhead(F, O, 86, 0.4); }
    },
    cancel: ['X'], cw: [46, 60],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Lâmina Baixa', s: 6, a: 3, r: 15,
    anim: [[0, 'ikrSkim'], [3, { p: 'ikrSkimW', gh: 0.3 }, 'o'], [6, { p: 'ikrSkim2', gh: 0.7 }, 'snap'], [9, 'ikrSkim2'], [16, { p: 'ikrSkimW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 3, seg: IKR_ARM_B, pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [150, 0], stop: 5, h: 'low', fx: 'ikrSilver', sfx: 'ikrChime' }],
    ev: [[6, 'ikrSkimFx']],
  },
  // lago partido: dois cortes rentes, a meia-lua que sobe e a palma que bate o rival no chão (quique)
  LCD: {
    name: 'Lago Partido', s: 3, a: 28, r: 24, multi: true,
    anim: [
      [0, 'ikrSkim2'], [1, { p: 'ikrSkimW', gh: 0.3 }, 'o'], [3, { p: 'ikrSkim', gh: 0.8 }, 'snap'], [5, { p: 'ikrSkimW', gh: 0.3 }, 'o'], [8, { p: 'ikrSkim2', gh: 0.8 }, 'snap'],
      [11, { p: 'ikrGleamW', gh: 0.3 }, 'o'], [14, { p: 'ikrGleam', gh: 1 }, 'snap'], [18, { p: 'ikrGleam', hF: [40, -70] }, 'sine'], [21, { p: 'ikrAirChopW', hip: [6, -90], fF: [30, 0], fB: [-30, 0], gh: 0.6 }, 'o'],
      [26, { p: 'ikrSkim', hF: [70, 56], gh: 1 }, 'snap'], [33, 'ikrSkim'], [42, { p: 'ikrSkimW', gh: 0 }, 'o'], [55, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 320], [13, 240], [17, 0]],
    hits: [
      { f: 3, n: 3, box: IKR_BOX_LOW, dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'ikrSilver', sfx: 'ikrChime' },
      { f: 8, n: 3, box: IKR_BOX_LOW, dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'ikrSilver', sfx: 'ikrChime' },
      { f: 14, n: 3, box: [0, -210, 170, 210], dmg: 28, stun: 32, bstun: 11, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'ikrRise', sfx: 'ikrBlade' },
      { f: 26, n: 3, box: [-20, -200, 210, 200], dmg: 50, stun: 36, bstun: 16, kb: [260, -520], akb: [220, 900], kd: true, gb: true, stop: 10, h: 'mid', fx: 'ikrDrop', sfx: 'ikrShatter', big: 2 },
    ],
    noPush: [2, 25],
    ev: [[3, 'ikrSkimFx'], [8, 'ikrSkimFx'], [14, 'ikrRiseFx'], [21, 'ikrGatherFx'], [26, 'ikrChopFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, ikrFoe(O), 70, 520);
      if (!ikrCanHold(F, O)) return;
      if (f >= 4 && f <= 13) { ikrPin(M, F, O, f, 4, 13, 'hitLow'); ikrCarryAhead(F, O, 76, 0.4); }
      // a meia-lua ergue o rival um palmo e a palma o espera no alto
      if (f >= 15 && f <= 25) ikrHoldAt(O, F.x + F.face * 78, lerp(-10, -70, Ease.o(Math.min(1, (f - 14) / 6))), 0.5, 'airHit');
    },
    cancel: ['X'], cw: [32, 50],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Subida de Prata', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'ikrGleam'], [2, { p: 'ikrCrouch', gh: 0.2 }, 'o'], [4, { p: 'ikrRise', gh: 0.5 }, 'o'], [7, { p: 'ikrGleam2', gh: 0.9 }, 'snap'], [11, { p: 'ikrGleam2', gh: 0.3 }], [20, { p: 'ikrFall', gh: 0 }, 'sine'], [30, 'ikrFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, ikrFoe(O), -800, 440);
      if (f >= 3 && f <= 10) chaseTo(F, ikrFoe(O), 60, 520);
    },
    hits: [{ f: 7, n: 4, seg: [IKR_ARM_F, IKR_KNEE], pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 5, h: 'mid', fx: 'ikrRise', sfx: 'ikrBlade' }],
    ev: [[3, 'ikrSlideFx'], [7, 'ikrRiseFx']],
  },
  // escada de lua: o corte que ergue; ela sobe atrás do rival e o segura no ar com três cortes; a lâmina desce e crava
  LCU: {
    name: 'Escada de Lua', s: 3, a: 34, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'ikrGleam2'], [1, { p: 'ikrGleamW', gh: 0.3 }, 'o'], [3, { p: 'ikrGleam', gh: 0.9 }, 'snap'], [6, { p: 'ikrRise', gh: 0.4 }, 'o'],
      [9, { p: 'ikrAirCutW', gh: 0.3 }, 'o'], [12, { p: 'ikrAirCut', gh: 0.8 }, 'snap'], [15, { p: 'ikrAirCutW', gh: 0.3 }, 'o'], [18, { p: 'ikrAirRiseCut', gh: 0.8 }, 'snap'],
      [21, { p: 'ikrAirCutW', gh: 0.3 }, 'o'], [24, { p: 'ikrAirCut', hF: [62, -20], gh: 0.9 }, 'snap'], [28, { p: 'ikrAirChopW', gh: 0.5 }, 'o'], [32, { p: 'ikrAirChop', gh: 1 }, 'snap'],
      [40, { p: 'ikrAirChop', gh: 0.4 }], [52, { p: 'ikrFall', gh: 0 }, 'sine'], [59, 'ikrFall'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -200, 170, 200], dmg: 24, stun: 32, bstun: 10, kb: [20, -500], akb: [20, -500], stop: 4, h: 'mid', fx: 'ikrRise', sfx: 'ikrBlade' },
      { f: 12, n: 3, box: IKR_BOX_AIR, dmg: 20, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'ikrSilver', sfx: 'ikrChime' },
      { f: 18, n: 3, box: IKR_BOX_AIR, dmg: 20, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'ikrSilver', sfx: 'ikrChime' },
      { f: 24, n: 3, box: IKR_BOX_AIR, dmg: 20, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'ikrSilver', sfx: 'ikrChime' },
      { f: 32, n: 4, box: IKR_BOX_SLAM, dmg: 40, stun: 36, bstun: 16, kb: [100, 1000], akb: [100, 1000], gb: true, stop: 10, h: 'high', fx: 'ikrLunar', sfx: 'ikrBlade', big: 2 },
    ],
    noPush: [4, 32],
    ev: [[3, 'ikrRiseFx'], [12, 'ikrPalmFx'], [18, 'ikrRiseFx'], [24, 'ikrPalmFx'], [28, 'ikrGatherFx'], [32, 'ikrChopFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, ikrFoe(O), 70, 520);
      if (f === 4) { F.ikrCy0 = F.y; F.ikrCx0 = F.x; }
      if (f >= 4 && f <= 31) ikrGoTo(F, F.ikrCx0 + F.face * (f - 4) * 1.4, lerp(F.ikrCy0, -200, Ease.o(Math.min(1, (f - 3) / 14))));
      if (f >= 33) F.vy = Math.max(F.vy, 900);
      if (!ikrCanHold(F, O) || f > 31) return;
      if (f >= 4) ikrHoldAt(O, F.x + F.face * 72, F.y - 90, 0.6, 'airHit');
    },
    cancel: ['X'], cw: [38, 52],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Dorso de Vidro', s: 6, a: 4, r: 16,
    anim: [[0, 'ikrRetEnd'], [3, { p: 'ikrRetW', hF: [-6, -30], gh: 0.3 }, 'o'], [6, { p: 'ikrRet2', gh: 0.7 }, 'snap'], [10, 'ikrRet2'], [17, { p: 'ikrRetEnd', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [6, 80], [8, 0]],
    hits: [{ f: 6, n: 4, seg: IKR_ARM_F, pad: 24, dmg: 30, stun: 22, bstun: 12, kb: [200, 0], stop: 5, h: 'mid', fx: 'ikrSilver', sfx: 'ikrChime' }],
    ev: [[6, 'ikrPalmFx']],
  },
  // passagem do espelho: dois cortes seguram; o espelho nasce no rival e ela atravessa o vidro para as costas dele; um
  // corte e o golpe final do outro lado
  LCB: {
    name: 'Passagem do Espelho', s: 3, a: 36, r: 22, multi: true,
    anim: [
      [0, 'ikrRet2'], [1, { p: 'ikrRetW', gh: 0.3 }, 'o'], [3, { p: 'ikrRet', gh: 0.7 }, 'snap'], [5, { p: 'ikrTouchW', gh: 0.2 }, 'o'], [8, { p: 'ikrTouch', gh: 0.7 }, 'snap'],
      [10, { p: 'ikrTraceW', gh: 0.6 }, 'o'], [12, { p: 'ikrTrace', gh: 1 }, 'o'], [14, { p: 'ikrGlassW', gh: 1, vis: 0.6 }, 'o'], [16, { p: 'ikrGlassW', vis: 0.15, gh: 1 }, 'snap'],
      [18, { p: 'ikrGlass', vis: 1, gh: 0.7 }, 'o'], [21, { p: 'ikrBackhand', gh: 0.8 }, 'snap'], [24, { p: 'ikrScytheW', gh: 0.4 }, 'o'], [28, { p: 'ikrScytheTop', gh: 1 }, 'o'],
      [30, { p: 'ikrScythe', gh: 1 }, 'snap'], [37, 'ikrScythe'], [46, { p: 'ikrScytheEnd', gh: 0 }, 'o'], [61, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 260], [9, 0], [29, 0], [30, 300], [33, 0]],
    hits: [
      { f: 3, n: 3, box: IKR_BOX, dmg: 20, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'ikrSilver', sfx: 'ikrChime' },
      { f: 8, n: 3, box: IKR_BOX, dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'ikrSilver', sfx: 'ikrChime' },
      { f: 21, n: 3, box: IKR_BOX, dmg: 24, stun: 32, bstun: 11, kb: [0, 0], stop: 5, h: 'mid', fx: 'ikrReflex', sfx: 'ikrReflex' },
      { f: 30, n: 4, box: IKR_BOX_FIN, dmg: 60, stun: 36, bstun: 16, kb: [900, -300], akb: [900, -320], stop: 10, h: 'mid', fx: 'ikrLunar', sfx: 'ikrBlade', big: 2 },
    ],
    noPush: [4, 29],
    inv: [14, 18],
    ev: [[3, 'ikrBackFx'], [8, 'ikrPalmFx'], [10, 'ikrTraceFx'], [14, 'ikrGlassFx'], [21, 'ikrBackFx'], [30, 'ikrArcFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, ikrFoe(O), 80, 520);
      if (!ikrCanHold(F, O)) return;
      if (f === 12) ikrComboAxis(M, F, ikrFoe(O).x);
      if (f === 16) ikrComboSwap(M, F, O);
      if (f >= 4 && f <= 29) { ikrPin(M, F, O, f, 4, 29, 'hitMid'); if (f < 10 || f > 18) ikrCarryAhead(F, O, 86, 0.4); }
    },
    cancel: ['X'], cw: [40, 56],
  },

  // ================= chute parado =================
  K2: {
    name: 'Chute Duplo de Prata', s: 6, a: 4, r: 15,
    anim: [[0, 'ikrKick'], [3, { p: 'ikrKickW', gh: 0.2 }, 'o'], [6, { p: 'ikrKick2', gh: 0.6 }, 'snap'], [10, 'ikrKick2'], [16, { p: 'ikrKickEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [6, 60], [8, 0]],
    hits: [{ f: 6, n: 4, seg: IKR_HEEL_HIP, pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [300, 0], stop: 6, h: 'mid', fx: 'ikrShin', sfx: 'ikrKick' }],
    ev: [[6, 'ikrKickFx']],
  },
  // ciranda lunar: quatro chutes girando (de frente, de costas, de frente, de costas) e o chute em meia-lua por cima
  KC: {
    name: 'Ciranda Lunar', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'ikrKick2'], [1, { p: 'ikrKickW', turn: 0, gh: 0.3 }, 'o'], [3, { p: 'ikrKick', turn: 0, gh: 0.7 }, 'snap'], [6, { p: 'ikrMuleW', turn: 0.5, gh: 0.3 }, 'i2'],
      [9, { p: 'ikrMule', turn: 1, gh: 0.8 }, 'snap'], [12, { p: 'ikrMuleW', turn: 1.5, gh: 0.3 }, 'i2'], [15, { p: 'ikrKick', turn: 2, gh: 0.8 }, 'snap'],
      [18, { p: 'ikrMuleW', turn: 2.5, gh: 0.3 }, 'i2'], [21, { p: 'ikrMule', turn: 3, gh: 0.9 }, 'snap'], [24, { p: 'ikrMuleW', turn: 3.5, gh: 0.4 }, 'i2'],
      [28, { p: 'ikrCrescentKick', turn: 4, gh: 1 }, 'snap'], [34, { p: 'ikrCrescentKick', turn: 4, gh: 0.4 }], [43, { p: 'ikrKickEnd', turn: 4, gh: 0 }, 'o'], [56, { p: 'ready', turn: 4 }, 'sine'],
    ],
    vel: [[0, 0], [2, 240], [24, 200], [27, 0], [28, 260], [31, 0]],
    hits: [
      { f: 3, n: 3, box: IKR_BOX, dmg: 22, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'ikrShin', sfx: 'ikrKick' },
      { f: 9, n: 3, box: IKR_BOX, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'ikrShin', sfx: 'ikrKick' },
      { f: 15, n: 3, box: IKR_BOX, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'ikrShin', sfx: 'ikrKick' },
      { f: 21, n: 3, box: IKR_BOX, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'ikrShin', sfx: 'ikrKick' },
      { f: 28, n: 4, box: IKR_BOX_FIN, dmg: 48, stun: 36, bstun: 16, kb: [780, -300], akb: [780, -320], stop: 10, h: 'mid', fx: 'ikrLunar', sfx: 'ikrBlade', big: 2 },
    ],
    noPush: [4, 27],
    ev: [[3, 'ikrKickFx'], [6, 'ikrSpinFx'], [9, 'ikrKickFx'], [15, 'ikrKickFx'], [18, 'ikrSpinFx'], [21, 'ikrKickFx'], [28, 'ikrFlipFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, ikrFoe(O), 84, 520);
      if (!ikrCanHold(F, O)) return;
      if (f >= 4 && f <= 27) { ikrPin(M, F, O, f, 4, 27, 'hitMid'); ikrCarryAhead(F, O, 86, 0.4); }
    },
    cancel: ['X'], cw: [33, 50],
  },

  // ================= chute → =================
  KF2: {
    name: 'Segundo Gume', s: 7, a: 4, r: 16,
    anim: [[0, 'ikrEdge'], [3, { p: 'ikrEdgeW', fF: [-10, 0], fB: [30, -46], gh: 0.3 }, 'o'], [7, { p: 'ikrEdge2', gh: 0.7 }, 'snap'], [11, 'ikrEdge2'], [18, { p: 'ikrEdgeEnd', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 420], [8, 120], [11, 0]],
    hits: [{ f: 7, n: 4, seg: IKR_HEEL_HIP, pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'ikrShin', sfx: 'ikrKick' }],
    ev: [[3, 'ikrSlideFx'], [7, 'ikrKickFx']],
  },
  // cometa de prata: chutes avançando; o espelho nasce logo atrás do rival e o voador o atravessa e o estilhaça em 4 Cacos
  // sem gume (munição no chão); o rival vai na parede
  KCF: {
    name: 'Cometa de Prata', s: 3, a: 30, r: 22, multi: true,
    anim: [
      [0, 'ikrEdge2'], [1, { p: 'ikrEdgeW', gh: 0.3 }, 'o'], [3, { p: 'ikrEdge', gh: 0.7 }, 'snap'], [5, { p: 'ikrEdgeW', fF: [-10, 0], fB: [30, -46], gh: 0.3 }, 'o'], [8, { p: 'ikrEdge2', gh: 0.7 }, 'snap'],
      [10, { p: 'ikrEdgeW', gh: 0.3 }, 'o'], [13, { p: 'ikrEdge', gh: 0.7 }, 'snap'], [16, { p: 'ikrCometW', gh: 0.6 }, 'o'], [19, { p: 'ikrComet', gh: 0.9 }, 'o'],
      [22, { p: 'ikrComet', fF: [104, -46], gh: 1 }, 'snap'], [28, { p: 'ikrComet', gh: 0.6 }], [32, { p: 'ikrLand', gh: 0.2 }, 'o'], [55, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 280], [14, 260], [16, 0]],
    hits: [
      { f: 3, n: 3, box: IKR_BOX, dmg: 20, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'ikrShin', sfx: 'ikrKick' },
      { f: 8, n: 3, box: IKR_BOX, dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'ikrShin', sfx: 'ikrKick' },
      { f: 13, n: 3, box: IKR_BOX, dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'ikrShin', sfx: 'ikrKick' },
      { f: 22, n: 4, box: [-10, -200, 230, 200], dmg: 78, stun: 36, bstun: 16, kb: [960, -320], akb: [960, -340], wb: true, stop: 10, h: 'mid', fx: 'ikrShatter', sfx: 'ikrShatter', big: 2 },
    ],
    noPush: [4, 22],
    ev: [[3, 'ikrKickFx'], [8, 'ikrKickFx'], [13, 'ikrKickFx'], [16, 'ikrGatherFx'], [19, 'ikrCometFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, ikrFoe(O), 84, 520);
      // o voador: um arco curto para a frente, que pousa no fim
      if (f === 17) { F.ikrCx0 = F.x; F.ikrCy0 = F.y; }
      if (f >= 17 && f <= 30) { const u = (f - 16) / 14; ikrGoTo(F, F.ikrCx0 + F.face * 44 * Ease.o(u), -70 * 4 * u * (1 - u)); }
      if (f === 23 && F.hitMask & 8 && ikrAxOn(F) && F.ikrAxWhy === 2) ikrShatter(M, F, 'combo');
      if (!ikrCanHold(F, O)) return;
      if (f === 16) ikrComboAxis(M, F, ikrFoe(O).x + F.face * IKR_KCF_AX);
      if (f >= 4 && f <= 21) { ikrPin(M, F, O, f, 4, 21, 'hitMid'); if (f < 16) ikrCarryAhead(F, O, 86, 0.4); }
    },
    cancel: ['X'], cw: [34, 48],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Rasteira Dupla', s: 6, a: 4, r: 16,
    anim: [[0, 'ikrSweep'], [3, { p: 'ikrSweepW', gh: 0.3 }, 'o'], [6, { p: 'ikrSweep2', gh: 0.7 }, 'snap'], [10, 'ikrSweep2'], [17, { p: 'ikrSweepW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 200], [6, 0]],
    hits: [{ f: 6, n: 4, seg: ['hip', 'kB', 'fB'], pad: 20, dmg: 38, stun: 22, bstun: 12, kb: [180, 0], stop: 6, h: 'low', fx: 'ikrSweep', sfx: 'ikrSweep' }],
    ev: [[6, 'ikrSweepFx']],
  },
  // maré de mercúrio: duas rasteiras, a meia-lua de calcanhar que sobe e o machado (quique)
  KCD: {
    name: 'Maré de Mercúrio', s: 3, a: 26, r: 22, multi: true,
    anim: [
      [0, 'ikrSweep2'], [1, { p: 'ikrSweepW', gh: 0.3 }, 'o'], [3, { p: 'ikrSweep', gh: 0.7 }, 'snap'], [5, { p: 'ikrSweepW', gh: 0.3 }, 'o'], [8, { p: 'ikrSweep2', gh: 0.7 }, 'snap'],
      [11, { p: 'ikrFlipW', gh: 0.4 }, 'o'], [14, { p: 'ikrCrescentKick', gh: 0.9 }, 'snap'], [18, { p: 'ikrAxeUp', gh: 0.7 }, 'o'], [21, { p: 'ikrAxeUp', fF: [40, -130], gh: 0.9 }, 'sine'],
      [24, { p: 'ikrAxeDown', gh: 1 }, 'snap'], [30, 'ikrAxeDown'], [38, { p: 'ikrLand', gh: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 260], [12, 200], [16, 0]],
    hits: [
      { f: 3, n: 3, box: IKR_BOX_LOW, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'ikrSweep', sfx: 'ikrSweep' },
      { f: 8, n: 3, box: IKR_BOX_LOW, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'ikrSweep', sfx: 'ikrSweep' },
      { f: 14, n: 3, box: [0, -210, 180, 210], dmg: 30, stun: 32, bstun: 11, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'ikrShin', sfx: 'ikrKick' },
      { f: 24, n: 4, box: [-20, -220, 210, 220], dmg: 58, stun: 36, bstun: 16, kb: [260, -520], akb: [220, 900], kd: true, gb: true, stop: 10, h: 'high', fx: 'ikrDrop', sfx: 'ikrShatter', big: 2 },
    ],
    noPush: [2, 23],
    ev: [[3, 'ikrSweepFx'], [8, 'ikrSweepFx'], [14, 'ikrFlipFx'], [18, 'ikrGatherFx'], [24, 'ikrAxeFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, ikrFoe(O), 70, 520);
      if (!ikrCanHold(F, O)) return;
      if (f >= 4 && f <= 13) { ikrPin(M, F, O, f, 4, 13, 'hitLow'); ikrCarryAhead(F, O, 80, 0.4); }
      if (f >= 15 && f <= 23) ikrHoldAt(O, F.x + F.face * 80, lerp(-10, -60, Ease.o(Math.min(1, (f - 14) / 5))), 0.5, 'airHit');
    },
    cancel: ['X'], cw: [30, 46],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Lua Alta', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, { p: 'ikrFall', rot: 0 }], [2, { p: 'ikrCrouch', gh: 0.2 }, 'o'], [4, { p: 'ikrRise', gh: 0.4 }, 'o'], [7, { p: 'ikrHighKick', gh: 0.8 }, 'snap'], [11, { p: 'ikrHighKick', gh: 0.3 }], [20, { p: 'ikrFall', gh: 0 }, 'sine'], [30, 'ikrFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, ikrFoe(O), -820, 440);
      if (f >= 3 && f <= 10) chaseTo(F, ikrFoe(O), 60, 520);
    },
    hits: [{ f: 7, n: 4, seg: IKR_LEG_HIP, pad: 26, dmg: 40, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 6, h: 'mid', fx: 'ikrRise', sfx: 'ikrKick' }],
    ev: [[3, 'ikrSlideFx'], [7, 'ikrKickFx']],
  },
  // eclipse ascendente: o chute que ergue; ela sobe com o rival e o segura com dois chutes; o calcanhar desce e crava
  KCU: {
    name: 'Eclipse Ascendente', s: 3, a: 29, r: 20, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'ikrHighKick'], [1, { p: 'ikrFlipW', gh: 0.3 }, 'o'], [3, { p: 'ikrHighKick', hip: [0, -86], gh: 0.8 }, 'snap'], [6, { p: 'ikrRise', gh: 0.4 }, 'o'],
      [9, { p: 'ikrAirKickUp', gh: 0.8 }, 'snap'], [12, { p: 'ikrTuck', gh: 0.3 }, 'o'], [15, { p: 'ikrAirKickUp', fF: [76, -60], gh: 0.8 }, 'snap'],
      [19, { p: 'ikrAxeUp', hip: [0, -92], fB: [-16, -20], gh: 0.6 }, 'o'], [23, { p: 'ikrAxeUp', hip: [0, -92], fF: [40, -134], fB: [-16, -20], gh: 0.9 }, 'sine'],
      [26, { p: 'ikrAxeDown', hip: [0, -90], fB: [-20, -30], gh: 1 }, 'snap'], [34, { p: 'ikrAxeDown', hip: [0, -90], fB: [-20, -30], gh: 0.4 }], [44, { p: 'ikrFall', gh: 0 }, 'sine'], [52, 'ikrFall'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -200, 170, 200], dmg: 24, stun: 32, bstun: 10, kb: [20, -500], akb: [20, -500], stop: 4, h: 'mid', fx: 'ikrRise', sfx: 'ikrKick' },
      { f: 9, n: 3, box: IKR_BOX_AIR, dmg: 22, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'ikrShin', sfx: 'ikrKick' },
      { f: 15, n: 3, box: IKR_BOX_AIR, dmg: 22, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'ikrShin', sfx: 'ikrKick' },
      { f: 26, n: 4, box: IKR_BOX_SLAM, dmg: 64, stun: 36, bstun: 16, kb: [100, 1000], akb: [100, 1000], gb: true, stop: 10, h: 'high', fx: 'ikrDrop', sfx: 'ikrShatter', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'ikrFlipFx'], [9, 'ikrKickFx'], [15, 'ikrKickFx'], [19, 'ikrGatherFx'], [26, 'ikrAxeFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, ikrFoe(O), 70, 520);
      if (f === 4) { F.ikrCy0 = F.y; F.ikrCx0 = F.x; }
      if (f >= 4 && f <= 25) ikrGoTo(F, F.ikrCx0 + F.face * (f - 4) * 1.5, lerp(F.ikrCy0, -210, Ease.o(Math.min(1, (f - 3) / 14))));
      if (f >= 27) F.vy = Math.max(F.vy, 900);
      if (!ikrCanHold(F, O) || f > 25) return;
      if (f >= 4) ikrHoldAt(O, F.x + F.face * 72, F.y - 90, 0.6, 'airHit');
    },
    cancel: ['X'], cw: [32, 46],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Coice de Vidro', s: 7, a: 4, r: 16,
    anim: [[0, { p: 'ikrMule', turn: 1 }], [3, { p: 'ikrMuleW', turn: 1, gh: 0.3 }, 'o'], [7, { p: 'ikrMule2', turn: 1, gh: 0.7 }, 'snap'], [11, { p: 'ikrMule2', turn: 1 }], [18, { p: 'ready', turn: 0.5, gh: 0 }, 'o'], [27, { p: 'ready', turn: 0 }, 'sine']],
    vel: [[0, 0], [3, 280], [8, 80], [10, 0]],
    hits: [{ f: 7, n: 4, seg: [IKR_LEG_HIP], pad: 26, dmg: 40, stun: 24, bstun: 15, kb: [420, 0], stop: 6, h: 'mid', fx: 'ikrShin', sfx: 'ikrKick' }],
    ev: [[7, 'ikrKickFx']],
  },
  // meia-volta do espelho: dois chutes seguram; ela salta por cima do rival (o calcanhar corta na passagem) e, do outro
  // lado, o giro de mercúrio de costas o manda embora
  KCB: {
    name: 'Meia-Volta do Espelho', s: 3, a: 34, r: 22, multi: true,
    anim: [
      [0, { p: 'ikrMule2', turn: 1 }], [1, { p: 'ikrKickW', turn: 1, gh: 0.3 }, 'o'], [3, { p: 'ikrKick', turn: 0, gh: 0.7 }, 'snap'], [5, { p: 'ikrKickW', gh: 0.3 }, 'o'], [8, { p: 'ikrKick2', gh: 0.7 }, 'snap'],
      [11, { p: 'ikrCrouch', gh: 0.3 }, 'o'], [13, { p: 'ikrRise', gh: 0.6 }, 'o'], [16, { p: 'ikrVaultHeel', rot: 90, gh: 1 }, 'snap'], [19, { p: 'ikrTuck', rot: 220, gh: 0.6 }, 'o'],
      [22, { p: 'ikrVaultLand', rot: 360, gh: 0.4 }, 'o'], [25, { p: 'ikrMuleW', rot: 360, turn: 0.5, gh: 0.4 }, 'i2'], [29, { p: 'ikrMule', rot: 360, turn: 1, gh: 1 }, 'snap'],
      [35, { p: 'ikrMule', rot: 360, turn: 1.1, gh: 0.4 }], [45, { p: 'ready', rot: 360, turn: 0.4, gh: 0 }, 'o'], [59, { p: 'ready', rot: 360, turn: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 240], [10, 0]],
    hits: [
      { f: 3, n: 3, box: IKR_BOX, dmg: 22, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'ikrShin', sfx: 'ikrKick' },
      { f: 8, n: 3, box: IKR_BOX, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'ikrShin', sfx: 'ikrKick' },
      { f: 16, n: 3, box: [-70, -60, 140, 110], dmg: 28, stun: 32, bstun: 11, kb: [0, 0], akb: [0, -10], stop: 5, h: 'high', fx: 'ikrLunar', sfx: 'ikrBlade' },
      { f: 29, n: 4, box: IKR_BOX_FIN, dmg: 66, stun: 36, bstun: 16, kb: [900, -300], akb: [900, -320], wb: true, stop: 10, h: 'mid', fx: 'ikrMercury', sfx: 'ikrKick', big: 2 },
    ],
    noPush: [4, 29],
    ev: [[3, 'ikrKickFx'], [8, 'ikrKickFx'], [16, 'ikrChopFx'], [25, 'ikrSpinFx'], [29, 'ikrKickFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, ikrFoe(O), 80, 520);
      if (!ikrCanHold(F, O)) return;
      ikrVault(M, F, O, f, 12, 22, 86, 150);
      if (f >= 4 && f <= 28) { ikrPin(M, F, O, f, 4, 28, 'hitMid'); if (f < 11 || f > 22) ikrCarryAhead(F, O, 86, 0.4); }
    },
    cancel: ['X'], cw: [38, 54],
  },
});
