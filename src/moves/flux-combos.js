// Flux: etapa 2 e combo fluido de cada direção, cada combo uma FIGURA CELESTE (nomes nos dados). Os Sóis dos combos
// voam pela física; o acerto é do círculo, no gerente (flux-extra.js).
'use strict';

// tipos de voo dos Sóis dos combos (o que eles fazem: flux.js, FLX_KINDS)
const FLX_K_LCF_IDLE = 20, FLX_K_LCF = 21, FLX_K_KCF_IDLE = 22, FLX_K_KCF = 23, FLX_K_KCB = 24;
Object.assign(FLX_COMBO_KINDS, {
  // parado na palma (ou no pé) esperando o empurrão: não machuca; esfria se o combo não o usar
  [FLX_K_LCF_IDLE]: { dmg: 0, grav: 0, temp: 40 },
  [FLX_K_KCF_IDLE]: { dmg: 0, grav: 0, temp: 40 },
  // empurrado no rival seguro: dano fixo do combo, segura o rival
  [FLX_K_LCF]: { dmg: 30, combo: true, grav: 0, temp: 40, hit: { stun: 40, bstun: 14, kb: [40, 0], akb: [40, -200], stop: 6, h: 'mid', fx: 'flxSun', sfx: 'flxBat', chip: 3 } },
  [FLX_K_KCF]: { dmg: 40, combo: true, grav: 0, temp: 40, hit: { stun: 40, bstun: 16, kb: [40, 0], akb: [40, -200], stop: 8, h: 'mid', fx: 'flxWhite', sfx: 'flxBat', chip: 4, big: 1 } },
  // os dois Sóis da Supernova de Bolso: não machucam sozinhos; a fusão é que acerta (o dano do combo)
  [FLX_K_KCB]: { dmg: 0, grav: 0, temp: 40 },
});

// salta por cima do rival num arco (de f0 a f1, até `gap` do outro lado); na chegada vira para ele
function flxVault(M, F, O, f, f0, f1, gap, peak) {
  if (f < f0 || f > f1) return;
  if (f === f0 || F.flxVf !== f - 1) {
    F.flxVx0 = F.x;
    const Q = flxFoe(O);
    F.flxVtx = clamp(Q.x + flxSide(Q.x - F.x, F.face) * gap, -flxLim(), flxLim());
    emit(M, 'mvfx', F, { name: 'flxVaultFx', mv: F.mv });
  }
  F.flxVf = f;
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  flxGoTo(F, lerp(F.flxVx0, F.flxVtx, Ease.sine(u)), -peak * 4 * u * (1 - u));
  if (f === f1) F.face = flxSide(flxFoe(O).x - F.x, -F.face);
}
// leva a Flux ao alto junto do rival (de f0 a f1), a `gap` atrás dele, até a altura h
function flxRiseWith(M, F, O, f, f0, f1, gap, h) {
  if (f < f0 || f > f1) return;
  const Q = flxFoe(O), u = Math.min(1, (f - f0 + 1) / 8);
  flxHoldAt(O, Q.x, -20 - u * h, 0.5, 'airHit');
  flxGoTo(F, Q.x - F.face * gap, -u * (h - 50));
}
// desce a Flux de volta ao chão (de f0 a f1)
function flxDescend(F, f, f0, f1) {
  if (f < f0 || f > f1) return;
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  flxGoTo(F, F.x, F.y * (1 - Ease.sine(u)));
}

Object.assign(FLX_DEF.poses, flxPoses({
  // ---------- etapas 2 ----------
  flxStep2: { hip: [32, -70], ln: 24, hd: -12, hF: [-26, 10], hB: [64, -12], fF: [78, 0], fB: [-34, -8], glow: 0.4 },
  flxLow2: { hip: [16, -46], ln: 42, hd: -16, hF: [-14, 28], hB: [56, 40], fF: [64, 0], fB: [-44, 0], glow: 0.4 },
  flxSky2: { hip: [4, -92], ln: -4, hd: -18, hF: [60, -32], hB: [-22, 2], fF: [22, -36], fB: [-14, -20], glow: 0.8 },
  flxBack2: { hip: [14, -76], ln: 18, hd: -10, hF: [-20, 10], hB: [58, -18], fF: [52, 0], fB: [-36, -4], glow: 0.5 },
  flxKick2: { hip: [10, -86], ln: -18, hd: 2, hF: [26, -26], hB: [-34, -4], fF: [-18, 0], fB: [88, -66], glow: 0.4 },
  flxSide2: { hip: [20, -84], ln: -28, hd: 10, hF: [-16, -20], hB: [26, -30], fF: [-14, 0], fB: [98, -64], glow: 0.5 },
  flxSweep2: { hip: [10, -40], ln: 34, hd: -10, hF: [30, 24], hB: [-28, 12], fF: [-28, 0], fB: [96, -10], glow: 0.5 },
  flxMule2: { hip: [6, -88], ln: 30, hd: 12, hF: [14, 8], hB: [-14, 14], fF: [24, 0], fB: [-100, -84], glow: 0.6 },
  flxKneeUp: { hip: [0, -94], ln: 10, hd: -6, hF: [30, -26], hB: [-28, -16], fF: [46, -56], fB: [-14, -26], glow: 0.5 },
  // ---------- combos ----------
  flxVaultUp: { hip: [0, -94], ln: 30, hd: 10, hF: [30, -34], hB: [-22, -40], fF: [10, -46], fB: [-20, -36], aux: 0.8 },
  flxVaultKnee: { hip: [0, -92], ln: 20, hd: 4, hF: [26, -36], hB: [-26, -32], fF: [42, -52], fB: [-16, -30], glow: 0.6, aux: 0.8 },
  flxLandPalm: { hip: [10, -62], ln: 28, hd: -6, hF: [56, -6], hB: [-30, 10], fF: [42, 0], fB: [-40, 0], glow: 0.6 },
  flxGroundPalm: { hip: [12, -40], ln: 46, hd: -6, hF: [50, 46], hB: [-24, 14], fF: [56, 0], fB: [-44, 0], glow: 1 },
  flxRootsUp: { hip: [6, -92], ln: -8, hd: -20, hF: [40, -50], hB: [-30, -40], fF: [36, 0], fB: [-30, -6], glow: 1, aux: 0.7 },
  flxOrbitA: { hip: [8, -86], ln: -14, hd: 0, hF: [30, -26], hB: [-34, -4], fF: [82, -56], fB: [-26, 0], glow: 0.6 },
  flxOrbitB: { hip: [8, -86], ln: -14, hd: 0, hF: [-20, -12], hB: [30, -24], fF: [-26, 0], fB: [82, -56], glow: 0.6 },
  flxSpinW: { hip: [-4, -84], ln: 6, hd: -4, hF: [30, -24], hB: [-30, -14], fF: [24, -20], fB: [-30, 0], aux: 0.5 },
  flxSpinKick: { hip: [4, -88], ln: -20, hd: 4, hF: [20, -26], hB: [-40, -14], fF: [96, -64], fB: [-24, 0], glow: 1, aux: 1 },
  flxFlyKick: { hip: [0, -98], ln: -28, hd: 6, hF: [12, -24], hB: [-32, -32], fF: [88, -34], fB: [72, -44], glow: 1, aux: 0.8 },
  flxAxeUp: { hip: [-4, -90], ln: -10, hd: 4, hF: [30, -16], hB: [-30, -10], fF: [30, -124], fB: [-24, 0], glow: 0.6 },
  flxAxeDown: { hip: [10, -76], ln: 18, hd: 8, hF: [36, -8], hB: [-30, -14], fF: [70, -10], fB: [-30, 0], glow: 1, aux: 0.6 },
  flxRiseKickA: { hip: [0, -94], ln: -24, hd: -10, hF: [16, -20], hB: [-30, 8], fF: [72, -76], fB: [-10, -20], glow: 0.7 },
  flxRiseKickB: { hip: [0, -94], ln: -24, hd: -10, hF: [-20, -24], hB: [26, 8], fF: [-10, -20], fB: [72, -76], glow: 0.7 },
}));

const FLX_BOX = [0, -170, 170, 170];
const FLX_BOX_LOW = [0, -80, 180, 80];
const FLX_BOX_FIN = [-10, -200, 210, 200];

Object.assign(MOVES.flux, {
  // ================= leve → =================
  LF2: {
    name: 'Segunda Aurora', s: 6, a: 3, r: 15,
    anim: [[0, 'flxStep'], [2, { p: 'flxStepW', hB: [20, -10], gh: 0.3 }, 'o'], [6, { p: 'flxStep2', gh: 0.7 }, 'snap'], [9, { p: 'flxStep2', gh: 0.3 }], [16, { p: 'flxStepEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 600], [7, 220], [10, 0]],
    hits: [{ f: 6, n: 3, seg: FLX_ARM_B, pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'flxSpark', sfx: 'flxPalm' }],
    ev: [[2, 'flxStepFx'], [6, 'flxPalmFx']],
  },
  // órbita rasante: duas palmas; a terceira empurra o Sol da palma no rival seguro e o leque arremessa · parede
  LCF: {
    name: 'Órbita Rasante', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'flxStep2'], [1, { p: 'flxStepW', gh: 0.2 }, 'o'], [3, { p: 'flxStep', gh: 0.6 }, 'snap'], [6, { p: 'flxStepW', gh: 0.2 }, 'o'], [9, { p: 'flxStep2', gh: 0.6 }, 'snap'],
      [12, { p: 'flxSeedW', gh: 0.6 }, 'o'], [15, { p: 'flxSeed', gh: 1 }, 'snap'], [19, 'flxSeedEnd'], [23, { p: 'flxFanW', gh: 0.4 }, 'o'], [31, { p: 'flxFan', gh: 1 }, 'snap'],
      [38, 'flxFan'], [44, { p: 'flxFanEnd', gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 320], [11, 260], [13, 0], [29, 0], [31, 520], [34, 0]],
    hits: [
      { f: 3, n: 3, box: FLX_BOX, dmg: 24, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'flxSpark', sfx: 'flxPalm' },
      { f: 9, n: 3, box: FLX_BOX, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'flxSpark', sfx: 'flxPalm' },
      { f: 31, n: 4, box: FLX_BOX_FIN, dmg: 48, stun: 36, bstun: 16, kb: [940, -300], akb: [940, -320], wb: true, stop: 10, h: 'mid', fx: 'flxFlare', sfx: 'flxFlare', big: 2 },
    ],
    flxBatBox: { f: [15, 17], box: [10, -200, 100, 120], v: [1300, 0], kind: FLX_K_LCF },
    noPush: [4, 30],
    ev: [[3, 'flxPalmFx'], [9, 'flxPalmFx'], [12, 'flxGatherFx'], [15, 'flxSeedFx'], [31, 'flxFanFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, flxFoe(O), 96, 520);
      if (f === 12 && flxCanHold(F, O)) flxLaunch(M, F, FLX_K_LCF_IDLE, F.x + F.face * 44, F.y - 140, 0, 0, { bat: true, dmg: 30 });
      if (!flxCanHold(F, O)) return;
      if (f >= 4 && f <= 30) flxPin(M, F, O, f, 4, 30, 'hitMid');
      if (f >= 4 && f <= 12) flxCarryAhead(F, O, 100, 0.4);
    },
    cancel: ['X'], cw: [35, 50],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Raio Rasteiro Duplo', s: 5, a: 3, r: 14,
    anim: [[0, 'flxLow'], [2, { p: 'flxLowW', gh: 0.2 }, 'o'], [5, { p: 'flxLow2', gh: 0.6 }, 'snap'], [8, 'flxLow2'], [13, 'flxLowW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 200], [6, 0]],
    hits: [{ f: 5, n: 3, seg: FLX_ARM_B, pad: 18, dmg: 28, stun: 20, bstun: 10, kb: [160, 0], stop: 5, h: 'low', fx: 'flxSpark', sfx: 'flxSweep' }],
    ev: [[5, 'flxLowFx']],
  },
  // raízes de luz: dois riscos baixos, a palma no chão abre as raízes e a erupção ergue o rival
  LCD: {
    name: 'Raízes de Luz', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'flxLow2'], [1, { p: 'flxLowW', gh: 0.2 }, 'o'], [3, { p: 'flxLow', gh: 0.6 }, 'snap'], [6, { p: 'flxLowW', gh: 0.2 }, 'o'], [9, { p: 'flxLow2', gh: 0.6 }, 'snap'],
      [13, { p: 'flxLowW', gh: 0.4 }, 'o'], [17, { p: 'flxGroundPalm', gh: 1 }, 'snap'], [22, 'flxGroundPalm'], [26, { p: 'flxRiseW', gh: 0.6 }, 'o'], [31, { p: 'flxRootsUp', gh: 1 }, 'snap'],
      [38, 'flxRootsUp'], [44, { p: 'flxFall', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 240], [12, 200], [15, 0]],
    hits: [
      { f: 3, n: 3, box: FLX_BOX_LOW, dmg: 24, stun: 30, bstun: 10, kb: [30, 0], stop: 4, h: 'low', fx: 'flxSpark', sfx: 'flxSweep' },
      { f: 9, n: 3, box: FLX_BOX_LOW, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'flxSpark', sfx: 'flxSweep' },
      { f: 17, n: 3, box: [0, -120, 180, 120], dmg: 28, stun: 34, bstun: 12, kb: [0, 0], stop: 6, h: 'low', fx: 'flxFlare', sfx: 'flxPulse' },
      { f: 31, n: 4, box: [-10, -230, 200, 230], dmg: 46, stun: 40, bstun: 16, kb: [160, -900], akb: [160, -940], stop: 10, h: 'mid', fx: 'flxUp', sfx: 'flxRise', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[3, 'flxLowFx'], [9, 'flxLowFx'], [17, 'flxRootsFx'], [31, 'flxRiseFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, flxFoe(O), 84, 520);
      if (!flxCanHold(F, O)) return;
      if (f >= 4 && f <= 30) flxPin(M, F, O, f, 4, 30, 'hitLow');
      if (f >= 4 && f <= 14) flxCarryAhead(F, O, 88, 0.4);
    },
    cancel: ['X'], cw: [35, 50],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Palma Erguida', s: 6, a: 4, r: 17,
    anim: [[0, 'flxSkyTop'], [2, { p: 'flxSkyW', gh: 0.2 }, 'o'], [6, { p: 'flxSky2', gh: 0.7 }, 'snap'], [10, 'flxSky2'], [17, { p: 'flxSkyTop', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 180], [7, 0]],
    hits: [{ f: 6, n: 4, seg: FLX_ARM_F, pad: 28, dmg: 30, stun: 24, bstun: 11, kb: [60, -600], akb: [50, -680], stop: 5, h: 'mid', fx: 'flxSpark', sfx: 'flxRise' }],
    ev: [[6, 'flxRiseFx']],
  },
  // nascer do sol: a palma ergue, ela sobe junto, a palma dupla no alto e o disco crava (quique)
  LCU: {
    name: 'Nascer do Sol', s: 3, a: 30, r: 22, multi: true,
    anim: [
      [0, 'flxSky2'], [1, { p: 'flxSkyW', gh: 0.3 }, 'o'], [3, { p: 'flxSky', gh: 0.7 }, 'snap'], [6, { p: 'flxRise', gh: 0.4 }, 'o'], [10, { p: 'flxAirPalm', gh: 0.7 }, 'snap'],
      [14, { p: 'flxAirPalmW', gh: 0.4 }, 'o'], [17, { p: 'flxTwin', gh: 0.9 }, 'snap'], [22, { p: 'flxAirDiscW', gh: 0.5 }, 'o'], [30, { p: 'flxAirDisc', gh: 1 }, 'snap'],
      [36, 'flxAirDisc'], [42, { p: 'flxLand', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -200, 160, 200], dmg: 26, stun: 32, bstun: 10, kb: [20, -200], akb: [20, -200], stop: 4, h: 'mid', fx: 'flxSpark', sfx: 'flxRise' },
      { f: 10, n: 3, box: [-20, -200, 190, 240], dmg: 24, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'flxSpark', sfx: 'flxPalm' },
      { f: 17, n: 3, box: [-20, -200, 190, 240], dmg: 28, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'flxFlare', sfx: 'flxPlasma' },
      { f: 30, n: 4, box: [-30, -160, 220, 260], dmg: 48, stun: 34, bstun: 16, kb: [120, 900], akb: [120, 1000], gb: true, stop: 11, h: 'high', fx: 'flxFlare', sfx: 'flxDive', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[3, 'flxRiseFx'], [10, 'flxPalmFx'], [17, 'flxPlasmaFx'], [22, 'flxGatherFx'], [30, 'flxDiscFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, flxFoe(O), 80, 520);
      if (!flxCanHold(F, O)) { if (f >= 31) flxDescend(F, f, 31, 40); return; }
      flxRiseWith(M, F, O, f, 4, 29, 70, 150);
      flxDescend(F, f, 31, 40);
    },
    cancel: ['X'], cw: [34, 48],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Revés que Puxa', s: 6, a: 4, r: 16,
    anim: [[0, 'flxBackRet'], [3, { p: 'flxBackW', gh: 0.3 }, 'o'], [6, { p: 'flxBack2', gh: 0.7 }, 'snap'], [10, 'flxBack2'], [17, { p: 'flxRingEnd', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 80], [8, 0]],
    hits: [{ f: 6, n: 4, seg: FLX_ARM_B, pad: 24, dmg: 30, stun: 22, bstun: 12, kb: [-150, 0], stop: 5, h: 'mid', fx: 'flxSpark', sfx: 'flxRing' }],
    ev: [[6, 'flxRingFx']],
  },
  // eclipse rasante: o revés segura, ela passa por cima do rival num arco de luz e a palma dupla o manda embora
  LCB: {
    name: 'Eclipse Rasante', s: 3, a: 34, r: 22, multi: true,
    anim: [
      [0, 'flxBack2'], [1, { p: 'flxBackW', gh: 0.3 }, 'o'], [3, { p: 'flxBack', gh: 0.7 }, 'snap'], [8, { p: 'flxCrouch', gh: 0.3 }, 'o'],
      [12, { p: 'flxVaultUp', gh: 0.7 }, 'o'], [16, { p: 'flxVaultKnee', gh: 1 }, 'snap'], [21, { p: 'flxVaultUp', gh: 0.6 }, 'o'],
      [24, { p: 'flxLandPalm', gh: 0.9 }, 'snap'], [28, { p: 'flxPlasmaW', gh: 0.5 }, 'o'], [34, { p: 'flxPlasma', gh: 1 }, 'snap'],
      [41, 'flxPlasma'], [49, { p: 'flxPlasmaEnd', gh: 0 }, 'o'], [59, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 280], [5, 0], [32, 0], [34, 460], [37, 0]],
    hits: [
      { f: 3, n: 3, box: FLX_BOX, dmg: 22, stun: 32, bstun: 10, kb: [-60, 0], stop: 4, h: 'mid', fx: 'flxSpark', sfx: 'flxRing' },
      { f: 16, n: 3, box: [-130, -110, 260, 320], dmg: 24, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'high', fx: 'flxKick', sfx: 'flxKick' },
      { f: 24, n: 3, box: [-60, -190, 210, 190], dmg: 26, stun: 32, bstun: 11, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'flxSpark', sfx: 'flxPalm' },
      { f: 34, n: 4, box: FLX_BOX_FIN, dmg: 50, stun: 36, bstun: 16, kb: [920, -300], akb: [920, -320], wb: true, stop: 10, h: 'mid', fx: 'flxFlare', sfx: 'flxPlasma', big: 2 },
    ],
    noPush: [4, 33],
    ev: [[3, 'flxRingFx'], [24, 'flxPalmFx'], [28, 'flxGatherFx'], [34, 'flxPlasmaFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, flxFoe(O), 84, 520);
      if (!flxCanHold(F, O)) return;
      if (f >= 4 && f <= 33) flxPin(M, F, O, f, 4, 33, 'hitMid');
      flxVault(M, F, O, f, 10, 22, 84, 220);
    },
    cancel: ['X'], cw: [38, 54],
  },

  // ================= chute parado =================
  K2: {
    name: 'Chute Gêmeo', s: 6, a: 4, r: 15,
    anim: [[0, 'flxKick'], [3, { p: 'flxKickW', gh: 0.2 }, 'o'], [6, { p: 'flxKick2', gh: 0.6 }, 'snap'], [10, 'flxKick2'], [16, { p: 'flxKickEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 4, seg: FLX_HEEL_HIP, pad: 22, dmg: 40, stun: 22, bstun: 12, kb: [360, 0], stop: 6, h: 'mid', fx: 'flxKick', sfx: 'flxKick' }],
    flxBat: [1100, -240],
    ev: [[6, 'flxKickFx']],
  },
  // dança dos planetas: quatro chutes alternados em órbita e o giratório de chama
  KC: {
    name: 'Dança dos Planetas', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'flxKick2'], [1, { p: 'flxKickW', gh: 0.2 }, 'o'], [3, { p: 'flxOrbitA', gh: 0.6 }, 'snap'], [6, { p: 'flxKickW', gh: 0.2 }, 'o'], [9, { p: 'flxOrbitB', gh: 0.6 }, 'snap'],
      [12, { p: 'flxKickW', gh: 0.2 }, 'o'], [15, { p: 'flxOrbitA', gh: 0.6 }, 'snap'], [18, { p: 'flxKickW', gh: 0.2 }, 'o'], [21, { p: 'flxOrbitB', gh: 0.6 }, 'snap'],
      [25, { p: 'flxSpinW', turn: 0.6, gh: 0.4 }, 'o'], [31, { p: 'flxSpinKick', turn: 1, gh: 1 }, 'snap'], [37, { p: 'flxSpinKick', turn: 1.3 }], [45, { p: 'ready', turn: 1.8, gh: 0 }, 'o'],
      [53, { p: 'ready', turn: 2 }, 'sine'], [54, { p: 'ready', turn: 0 }, 'h'],
    ],
    vel: [[0, 0], [2, 240], [24, 200], [28, 0]],
    hits: [
      { f: 3, n: 3, box: FLX_BOX, dmg: 24, stun: 30, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'flxKick', sfx: 'flxKick' },
      { f: 9, n: 3, box: FLX_BOX, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'flxKick', sfx: 'flxKick' },
      { f: 15, n: 3, box: FLX_BOX, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'flxKick', sfx: 'flxKick' },
      { f: 21, n: 3, box: FLX_BOX, dmg: 24, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'flxKick', sfx: 'flxKick' },
      { f: 31, n: 4, box: FLX_BOX_FIN, dmg: 44, stun: 36, bstun: 16, kb: [800, -300], akb: [800, -320], stop: 10, h: 'mid', fx: 'flxFlare', sfx: 'flxFlare', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[3, 'flxKickFx'], [9, 'flxKickFx'], [15, 'flxKickFx'], [21, 'flxKickFx'], [25, 'flxSpinFx'], [31, 'flxFanFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, flxFoe(O), 90, 520);
      if (!flxCanHold(F, O)) return;
      if (f >= 4 && f <= 30) { flxPin(M, F, O, f, 4, 30, 'hitMid'); flxCarryAhead(F, O, 92, 0.4); }
    },
    cancel: ['X'], cw: [35, 50],
  },

  // ================= chute → =================
  KF2: {
    name: 'Meridiano Duplo', s: 7, a: 4, r: 16,
    anim: [[0, 'flxSide'], [3, { p: 'flxSideW', gh: 0.3 }, 'o'], [7, { p: 'flxSide2', gh: 0.7 }, 'snap'], [11, 'flxSide2'], [18, { p: 'flxSideEnd', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 460], [8, 100], [10, 0]],
    hits: [{ f: 7, n: 4, seg: FLX_HEEL_HIP, pad: 24, dmg: 42, stun: 24, bstun: 13, kb: [460, 0], stop: 6, h: 'mid', fx: 'flxKick', sfx: 'flxKick' }],
    flxBat: [1250, -120],
    ev: [[3, 'flxStepFx'], [7, 'flxKickFx']],
  },
  // cometa de bilhar: dois chutes, planta um Sol diante do pé e o chuta através do rival; o voador arremessa · parede
  KCF: {
    name: 'Cometa de Bilhar', s: 3, a: 36, r: 22, multi: true,
    anim: [
      [0, 'flxSide2'], [1, { p: 'flxSideW', gh: 0.2 }, 'o'], [3, { p: 'flxOrbitA', gh: 0.6 }, 'snap'], [6, { p: 'flxSideW', gh: 0.2 }, 'o'], [9, { p: 'flxOrbitB', gh: 0.6 }, 'snap'],
      [13, { p: 'flxSeedW', gh: 0.6 }, 'o'], [15, { p: 'flxKickW', gh: 0.5 }, 'o'], [18, { p: 'flxKick', gh: 1 }, 'snap'], [22, 'flxKickEnd'], [28, { p: 'flxCrouch', gh: 0.4 }, 'o'],
      [36, { p: 'flxFlyKick', gh: 1 }, 'snap'], [42, 'flxFlyKick'], [48, { p: 'flxLand', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 300], [11, 260], [13, 0], [34, 0], [36, 560], [40, 0]],
    hits: [
      { f: 3, n: 3, box: FLX_BOX, dmg: 26, stun: 32, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'flxKick', sfx: 'flxKick' },
      { f: 9, n: 3, box: FLX_BOX, dmg: 26, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'flxKick', sfx: 'flxKick' },
      { f: 36, n: 4, box: FLX_BOX_FIN, dmg: 50, stun: 36, bstun: 16, kb: [980, -320], akb: [980, -340], wb: true, stop: 10, h: 'mid', fx: 'flxFlare', sfx: 'flxFlare', big: 2 },
    ],
    flxBatBox: { f: [18, 20], box: [0, -130, 110, 110], v: [1500, -40], kind: FLX_K_KCF },
    noPush: [4, 35],
    ev: [[3, 'flxKickFx'], [9, 'flxKickFx'], [13, 'flxGatherFx'], [18, 'flxKickFx'], [36, 'flxFanFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, flxFoe(O), 96, 520);
      if (f === 13 && flxCanHold(F, O)) flxLaunch(M, F, FLX_K_KCF_IDLE, F.x + F.face * 50, F.y - 76, 0, 0, { bat: true, dmg: 40 });
      if (!flxCanHold(F, O)) return;
      if (f >= 4 && f <= 35) flxPin(M, F, O, f, 4, 35, 'hitMid');
      if (f >= 4 && f <= 12) flxCarryAhead(F, O, 104, 0.4);
    },
    cancel: ['X'], cw: [40, 54],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Poente Duplo', s: 7, a: 5, r: 17,
    anim: [[0, 'flxSweep'], [3, { p: 'flxSweepW', gh: 0.3 }, 'o'], [7, { p: 'flxSweep2', gh: 0.6 }, 'snap'], [12, 'flxSweep2'], [19, 'flxSweepW', 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [7, 0]],
    hits: [{ f: 7, n: 5, seg: FLX_HEEL_HIP, pad: 20, dmg: 40, stun: 22, bstun: 12, kb: [220, 0], kd: true, stop: 6, h: 'low', fx: 'flxKick', sfx: 'flxSweep' }],
    flxBat: [900, -120],
    ev: [[7, 'flxSweepFx']],
  },
  // poente em brasa: duas rasteiras e o machado de calcanhar em chama (quique)
  KCD: {
    name: 'Poente em Brasa', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'flxSweep2'], [1, { p: 'flxSweepW', gh: 0.2 }, 'o'], [3, { p: 'flxSweep', gh: 0.6 }, 'snap'], [7, { p: 'flxSweepW', gh: 0.2 }, 'o'], [10, { p: 'flxSweep2', gh: 0.6 }, 'snap'],
      [15, { p: 'flxCrescW', gh: 0.4 }, 'o'], [22, { p: 'flxAxeUp', gh: 0.8 }, 'o'], [31, { p: 'flxAxeDown', gh: 1 }, 'snap'], [38, 'flxAxeDown'], [46, { p: 'flxSweepW', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 220], [12, 160], [16, 0]],
    hits: [
      { f: 3, n: 3, box: FLX_BOX_LOW, dmg: 30, stun: 32, bstun: 10, kb: [30, 0], stop: 4, h: 'low', fx: 'flxKick', sfx: 'flxSweep' },
      { f: 10, n: 3, box: FLX_BOX_LOW, dmg: 30, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'flxKick', sfx: 'flxSweep' },
      { f: 31, n: 4, box: [-10, -220, 200, 220], dmg: 70, stun: 36, bstun: 16, kb: [180, -760], akb: [120, 900], gb: true, stop: 11, h: 'high', fx: 'flxFlare', sfx: 'flxDive', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[3, 'flxSweepFx'], [10, 'flxSweepFx'], [22, 'flxGatherFx'], [31, 'flxAxeFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, flxFoe(O), 84, 520);
      if (!flxCanHold(F, O)) return;
      if (f >= 4 && f <= 30) flxPin(M, F, O, f, 4, 30, 'hitLow');
      if (f >= 4 && f <= 14) flxCarryAhead(F, O, 88, 0.4);
    },
    cancel: ['X'], cw: [35, 50],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Joelho do Zênite', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'flxCrescTop'], [2, { p: 'flxCrouch', gh: 0.2 }, 'o'], [4, { p: 'flxRise', gh: 0.5 }, 'o'], [7, { p: 'flxAirKnee', gh: 0.8 }, 'snap'], [11, { p: 'flxAirKnee', gh: 0.3 }], [20, { p: 'flxFall', gh: 0 }, 'sine'], [30, 'flxFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, flxFoe(O), -820, 440);
      if (f >= 3 && f <= 10) chaseTo(F, flxFoe(O), 56, 520);
    },
    hits: [{ f: 7, n: 4, seg: [FLX_KNEE, FLX_LEG], pad: 26, dmg: 40, stun: 26, bstun: 12, kb: [60, -700], akb: [50, -760], stop: 6, h: 'mid', fx: 'flxKick', sfx: 'flxKick' }],
    flxBat: [400, -1100],
    ev: [[3, 'flxStepFx'], [7, 'flxKickFx']],
  },
  // escada de raios: joelho e chutes subindo com o rival, o pisão crava de cima (quique)
  KCU: {
    name: 'Escada de Raios', s: 3, a: 32, r: 22, multi: true,
    anim: [
      [0, 'flxAirKnee'], [1, { p: 'flxCrouch', gh: 0.3 }, 'o'], [3, { p: 'flxKneeUp', gh: 0.7 }, 'snap'], [6, { p: 'flxRiseKickA', gh: 0.4 }, 'o'], [10, { p: 'flxRiseKickA', gh: 0.8 }, 'snap'],
      [14, { p: 'flxApex', gh: 0.4 }, 'o'], [17, { p: 'flxRiseKickB', gh: 0.9 }, 'snap'], [23, { p: 'flxStompAirW', gh: 0.5 }, 'o'], [32, { p: 'flxStompAir', gh: 1 }, 'snap'],
      [38, 'flxStompAir'], [44, { p: 'flxLand', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -200, 160, 200], dmg: 28, stun: 32, bstun: 10, kb: [20, -200], akb: [20, -200], stop: 4, h: 'mid', fx: 'flxKick', sfx: 'flxKick' },
      { f: 10, n: 3, box: [-20, -220, 190, 260], dmg: 28, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'flxKick', sfx: 'flxKick' },
      { f: 17, n: 3, box: [-20, -220, 190, 260], dmg: 30, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'flxUp', sfx: 'flxKick' },
      { f: 32, n: 4, box: [-30, -160, 220, 260], dmg: 52, stun: 34, bstun: 16, kb: [120, 900], akb: [120, 1000], gb: true, stop: 11, h: 'high', fx: 'flxFlare', sfx: 'flxDive', big: 2 },
    ],
    noPush: [4, 32],
    ev: [[3, 'flxKickFx'], [10, 'flxArcFx'], [17, 'flxArcFx'], [23, 'flxGatherFx'], [32, 'flxAxeFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, flxFoe(O), 80, 520);
      if (!flxCanHold(F, O)) { if (f >= 33) flxDescend(F, f, 33, 42); return; }
      flxRiseWith(M, F, O, f, 4, 31, 66, 170);
      flxDescend(F, f, 33, 42);
    },
    cancel: ['X'], cw: [36, 50],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Coice Duplo', s: 7, a: 4, r: 16,
    anim: [[0, { p: 'flxMule', turn: 1 }], [3, { p: 'flxMuleW', turn: 1, gh: 0.3 }, 'o'], [7, { p: 'flxMule2', turn: 1, gh: 0.7 }, 'snap'], [11, { p: 'flxMule2', turn: 1 }], [18, { p: 'ready', turn: 0.5, gh: 0 }, 'o'], [27, { p: 'ready', turn: 0 }, 'sine']],
    vel: [[0, 0], [3, 280], [8, 80], [10, 0]],
    hits: [{ f: 7, n: 4, seg: [FLX_HEEL_HIP], pad: 26, dmg: 40, stun: 24, bstun: 15, kb: [-180, 0], stop: 6, h: 'mid', fx: 'flxKick', sfx: 'flxKick' }],
    flxBat: [1100, -200],
    ev: [[7, 'flxKickFx']],
  },
  // supernova de bolso: salta por cima do rival soltando um Sol de cada lado; eles se fundem nele e o coice o manda embora
  KCB: {
    name: 'Supernova de Bolso', s: 3, a: 38, r: 22, multi: true,
    anim: [
      [0, { p: 'flxMule2', turn: 1 }], [1, { p: 'flxMuleW', turn: 1, gh: 0.3 }, 'o'], [3, { p: 'flxMule', turn: 1, gh: 0.7 }, 'snap'], [7, { p: 'flxSeedW', turn: 0, gh: 0.6 }, 'o'],
      [10, { p: 'flxVaultUp', gh: 0.7 }, 'o'], [15, { p: 'flxVaultKnee', gh: 1 }, 'snap'], [20, { p: 'flxVaultUp', gh: 0.6 }, 'o'], [23, { p: 'flxSeed', gh: 1 }, 'snap'],
      [28, { p: 'flxConvClose', gh: 1 }, 'o'], [33, { p: 'flxMuleW', turn: 0.5, gh: 0.5 }, 'i2'], [38, { p: 'flxMule', turn: 1, gh: 1 }, 'snap'], [44, { p: 'flxMule', turn: 1.1 }],
      [52, { p: 'ready', turn: 0.4, gh: 0 }, 'o'], [60, { p: 'ready', turn: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 260], [5, 0], [36, 0], [38, 300], [41, 0]],
    hits: [
      { f: 3, n: 3, box: FLX_BOX, dmg: 26, stun: 32, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'flxKick', sfx: 'flxKick' },
      { f: 15, n: 3, box: [-130, -110, 260, 320], dmg: 28, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'high', fx: 'flxKick', sfx: 'flxKick' },
      { f: 38, n: 4, box: FLX_BOX_FIN, dmg: 46, stun: 36, bstun: 16, kb: [900, -300], akb: [900, -320], wb: true, stop: 10, h: 'mid', fx: 'flxKick', sfx: 'flxKick', big: 2 },
    ],
    noPush: [4, 37],
    ev: [[3, 'flxKickFx'], [7, 'flxGatherFx'], [23, 'flxSeedFx'], [28, 'flxConvFx'], [38, 'flxKickFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, flxFoe(O), 84, 520);
      if (!flxCanHold(F, O)) return;
      if (f >= 4 && f <= 37) flxPin(M, F, O, f, 4, 37, 'hitMid');
      const Q = flxFoe(O);
      // o primeiro Sol fica do lado de cá, parado no ar
      if (f === 8) F.flxKcb0 = flxLaunch(M, F, FLX_K_KCB, Q.x - F.face * 74, -120, 0, 0, { ck: 1, dmg: 40 });
      flxVault(M, F, O, f, 9, 21, 84, 220);
      // do outro lado, o segundo; e os dois disparam um contra o outro, no rival
      if (f === 23) {
        const b1 = flxLaunch(M, F, FLX_K_KCB, Q.x - F.face * 74, -120, 0, 0, { ck: 1, dmg: 40 }), W = flxWorld(F);
        for (const b of [F.flxKcb0, b1]) {
          if (b < 0 || !F.flxOn[b] || F.flxK[b] !== FLX_K_KCB) continue;
          const d = flxSide(Q.x - W.bget(b, MG_B_X), F.face);
          flxSetVel(W, b, d * 900, 0);
        }
      }
    },
    cancel: ['X'], cw: [42, 56],
  },
});
