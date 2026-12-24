// Monge Feiticeiro da Gravidade — golpes por direção, aéreos de ↓ e o combo neutro de leve. O corpo bate, mas o peso vem
// junto: o chão afunda no passo, a palma tira o peso, a mão puxa pelo vazio, a sola leva uma lápide, a mó cai do ar.
'use strict';

Object.assign(MLT_DEF.poses, mltPoses({
  // passo que afunda: o pé da frente afunda no chão e a palma da pedra entra
  mltStepW: { hip: [-4, -70], ln: 0, hd: 6, hF: [20, 14], hB: [24, -8], fF: [40, 0], fB: [-40, 0] },
  mltStep: { hip: [26, -62], ln: 8, hd: 4, hF: [62, 0], hB: [16, -6], fF: [72, 0], fB: [-30, 0], pl: 22, pa: 0, glow: 0.4 },
  // palma sem peso: a palma sobe aberta, os dedos para cima
  mltUpW: { hip: [-2, -58], ln: 4, hd: 8, hF: [30, 26], hB: [22, -4], fF: [42, 0], fB: [-40, 0] },
  mltUp: { hip: [14, -78], ln: -4, hd: -16, hF: [54, -38], hB: [20, -10], fF: [52, 0], fB: [-34, 0], pl: 20, pa: -60, glow: 0.6 },
  // seixo no tornozelo: abaixa e a palma bate rente
  mltLowW: { hip: [-2, -54], ln: 10, hd: 10, hF: [30, 28], hB: [22, 0], fF: [42, 0], fB: [-40, 0] },
  mltLow: { hip: [12, -40], ln: 18, hd: 16, hF: [62, 32], hB: [18, 10], fF: [58, 0], fB: [-40, 0], glow: 0.3 },
  // puxão do vazio: a mão de trás agarra o ar à frente e puxa
  mltPullW: { hip: [-4, -70], ln: 2, hd: 4, hF: [30, 10], hB: [58, -14], fF: [44, 0], fB: [-42, 0], glow: 0.4 },
  mltPull: { hip: [-16, -68], ln: -8, hd: 8, hF: [36, 14], hB: [-10, -2], fF: [36, 0], fB: [-48, 0], glow: 0.8 },
  // sola de lápide: o pé da frente sobe com a lápide presa na sola
  mltSoleW: { hip: [-8, -76], ln: -6, hd: 6, hF: [36, 4], hB: [-16, 14], fF: [24, -40], fB: [-38, 0], glow: 0.3 },
  mltSole: { hip: [10, -74], ln: -12, hd: 8, hF: [34, 10], hB: [-30, 12], fF: [90, -46], fB: [-30, 0], glow: 0.6 },
  // joelho que flutua: ele mesmo fica leve e sobe com o joelho
  mltFloatKneeW: { hip: [0, -56], ln: 4, hd: 6, hF: [36, 20], hB: [20, 24], fF: [42, 0], fB: [-42, 0] },
  mltFloatKnee: { hip: [8, -94], ln: -8, hd: -10, hF: [40, -24], hB: [-20, 8], fF: [48, -80], fB: [-6, -26], glow: 0.6 },
  // coice de rocha: gira e o calcanhar de pedra sai para a frente
  mltBuckW: { hip: [-6, -74], ln: 10, hd: 12, hF: [30, 20], hB: [-20, 20], fF: [30, 0], fB: [-10, -30] },
  mltBuck: { hip: [4, -74], ln: -10, hd: 10, hF: [22, 24], hB: [-30, 16], fF: [-24, 0], fB: [92, -40], glow: 0.5 },
  // no ar: palma que afunda, a mó que cai por baixo, a pisada
  mltAirDownW: { hip: [0, -92], ln: -6, hd: 0, hF: [26, -34], hB: [-18, 6], fF: [22, -40], fB: [-10, -24] },
  mltAirDown: { hip: [0, -88], ln: 18, hd: 16, hF: [42, 50], hB: [-24, 14], fF: [20, -34], fB: [-14, -18], glow: 0.5 },
  mltAirMillW: { hip: [0, -94], ln: 4, hd: 8, hF: [30, -20], hB: [22, -18], fF: [20, -50], fB: [-8, -44], glow: 0.6 },
  mltAirMill: { hip: [0, -90], ln: 10, hd: 14, hF: [26, 56], hB: [16, 58], fF: [24, -40], fB: [-10, -34], glow: 1 },
  mltAirStompW: { hip: [0, -94], ln: -4, hd: 6, hF: [30, 0], hB: [-20, 8], fF: [20, -50], fB: [-10, -30] },
  mltAirStomp: { hip: [0, -86], ln: -8, hd: 10, hF: [34, -14], hB: [-30, -6], fF: [56, -6], fB: [-14, -30], glow: 0.4 },
  // rosário de pedra: palmas alternadas, uma conta do mala sai a cada palma
  mltBeadA: { hip: [18, -68], ln: 4, hd: 4, hF: [60, -4], hB: [16, 14], fF: [58, 0], fB: [-36, 0], glow: 0.4 },
  mltBeadB: { hip: [18, -68], ln: 4, hd: 4, hF: [18, 12], hB: [58, -6], fF: [58, 0], fB: [-36, 0], glow: 0.4 },
  mltBeadW: { hip: [8, -70], ln: 2, hd: 6, hF: [30, 10], hB: [26, 16], fF: [54, 0], fB: [-38, 0] },
  mltBeadCall: { hip: [0, -74], ln: -6, hd: -10, hF: [44, -36], hB: [-30, -30], fF: [50, 0], fB: [-40, 0], glow: 0.8 },
  mltBeadSlam: { hip: [22, -64], ln: 8, hd: 4, hF: [62, 2], hB: [58, 10], fF: [64, 0], fB: [-36, 0], glow: 1 },
}));

// o rosário: entre as palmas, o rival fica a 82 diante dele
function mltRosaryScript(M, F, O, f) {
  if (f <= 2 && !(F.hitMask & 1)) mltChase(F, O, 80, 420);
  if (!mltCanHold(F, O)) return;
  if (f >= 4 && f <= 29) { F.vx = 0; mltPin(M, F, O, f, 4, 29, 'hitMid', 82); }
}

Object.assign(MOVES.monolito, {
  LF: {
    name: 'Passo que Afunda', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'mltStepW', 'o'], [6, { p: 'mltStep', gh: 0.5 }, 'snap'], [9, 'mltStep'], [14, 'mltPalmEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 460], [7, 120], [9, 0]],
    hits: [{ f: 6, n: 3, seg: MLT_PALM, pad: 22, dmg: 36, stun: 19, bstun: 11, kb: [260, 0], stop: 5, h: 'mid', fx: 'mltPebble', sfx: 'mltPalm' }],
    ev: [[6, 'mltStepFx']],
    cancel: ['L2', 'K', 'H', 'HF', 'HU', 'S', 'X'], cw: [6, 17],
  },
  LU: {
    name: 'Palma sem Peso', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'mltUpW', 'o'], [6, { p: 'mltUp', gh: 0.5 }, 'snap'], [10, 'mltUp'], [16, { p: 'mltLiftTop', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [7, 0]],
    hits: [{ f: 6, n: 4, seg: MLT_PALM, pad: 26, dmg: 34, stun: 24, bstun: 11, kb: [40, -820], akb: [50, -720], stop: 6, h: 'mid', fx: 'mltFeather', sfx: 'mltLight', mlt: MLT_LEVE }],
    ev: [[6, 'mltLiftFx']],
    jc: true, cancel: ['K', 'H', 'HU', 'S', 'X'], cw: [6, 20],
  },
  LD: {
    name: 'Seixo no Tornozelo', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'mltLowW', 'o'], [5, { p: 'mltLow', gh: 0.4 }, 'snap'], [8, 'mltLow'], [13, 'mltLowW', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 200], [6, 0]],
    hits: [{ f: 5, n: 3, seg: ['eF', 'hF'], pad: 22, dmg: 30, stun: 18, bstun: 10, kb: [150, 0], stop: 5, h: 'low', fx: 'mltGravel', sfx: 'mltPalm' }],
    ev: [[5, 'mltLowFx']],
    cancel: ['L2', 'K', 'KD', 'H', 'S', 'X'], cw: [5, 15],
  },
  // puxão do vazio: a mão de trás fecha no ar e o rival vem até 70
  LB: {
    name: 'Puxão do Vazio', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, { p: 'mltPullW', gh: 0.3 }, 'o'], [7, { p: 'mltPullW', hB: [62, -10] }, 'snap'], [11, { p: 'mltPull', gh: 0.6 }, 'o'], [18, 'mltPull'], [25, 'ready', 'sine']],
    hits: [{ f: 7, n: 4, box: [20, -170, 160, 170], dmg: 32, stun: 22, bstun: 10, kb: [0, 0], pullTo: 70, stop: 5, h: 'mid', fx: 'mltPull', sfx: 'mltPull' }],
    ev: [[7, 'mltPullFx']],
    cancel: ['L2', 'K', 'H', 'S', 'X'], cw: [7, 20],
  },
  KF: {
    name: 'Sola de Lápide', s: 9, a: 4, r: 16,
    anim: [[0, 'ready'], [5, { p: 'mltSoleW', gh: 0.2 }, 'o'], [9, { p: 'mltSole', gh: 0.6 }, 'snap'], [13, 'mltSole'], [19, { p: 'mltShinEnd', gh: 0 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [5, 320], [10, 60], [12, 0]],
    hits: [{ f: 9, n: 4, seg: MLT_LEG_HIP, pad: 24, dmg: 56, stun: 20, bstun: 14, kb: [520, 0], stop: 7, h: 'mid', fx: 'mltStoneHit', sfx: 'mltSlabHit', big: 1 }],
    ev: [[5, 'mltCrustFx'], [9, 'mltSoleFx']],
    cancel: ['H', 'HF', 'S', 'X'], cw: [9, 22],
  },
  KU: {
    name: 'Joelho que Flutua', s: 7, a: 5, r: 16, landEnds: true, landLag: 6,
    anim: [[0, 'ready'], [4, 'mltFloatKneeW', 'o'], [7, { p: 'mltFloatKnee', gh: 0.6 }, 'snap'], [12, 'mltFloatKnee'], [18, 'mltApex', 'o'], [28, 'mltFall', 'sine']],
    vel: [[0, 0], [3, 260], [8, 120], [10, 60]],
    impulse: [[7, -560]],
    hits: [{ f: 7, n: 5, seg: MLT_LEG_HIP, pad: 26, dmg: 50, stun: 26, bstun: 12, kb: [40, -980], akb: [40, -860], stop: 6, h: 'mid', fx: 'mltFeather', sfx: 'mltStone', mlt: MLT_LEVE }],
    ev: [[4, 'mltSinkFx'], [7, 'mltFloatFx']],
    jc: true, cancel: ['S', 'X'], cw: [7, 22],
  },
  KB: {
    name: 'Coice de Rocha', s: 9, a: 4, r: 18,
    anim: [[0, 'ready'], [5, { p: 'mltBuckW', gh: 0.2 }, 'o'], [9, { p: 'mltBuck', gh: 0.7 }, 'snap'], [13, 'mltBuck'], [21, { p: 'mltBuckW', gh: 0 }, 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [5, 200], [10, 0]],
    hits: [{ f: 9, n: 4, seg: MLT_HEEL_HIP, pad: 26, dmg: 58, stun: 24, bstun: 14, kb: [420, 0], stop: 7, h: 'mid', fx: 'mltStoneHit', sfx: 'mltSlabHit', big: 1 }],
    ev: [[5, 'mltCrustFx'], [9, 'mltKickArc']],
    cancel: ['H', 'S', 'X'], cw: [9, 24],
  },
  // ---------- aéreos de ↓ ----------
  JLD: {
    name: 'Palma que Afunda', s: 5, a: 5, r: 12, air: true, landLag: 6,
    anim: [[0, 'mltFall'], [3, 'mltAirDownW', 'o'], [5, { p: 'mltAirDown', gh: 0.5 }, 'snap'], [10, 'mltAirDown'], [22, 'mltFall', 'sine']],
    hits: [{ f: 5, n: 5, seg: ['sh', 'eF', 'hF'], pad: 24, dmg: 38, stun: 18, kb: [120, -120], akb: [100, 500], stop: 5, h: 'high', fx: 'mltPebble', sfx: 'mltPalm' }],
    ev: [[5, 'mltPalmRing']],
    cancel: ['JK', 'JH', 'JS', 'JSD'], cw: [5, 18],
  },
  JHD: {
    name: 'Pedra de Moinho', s: 8, a: 6, r: 14, air: true, landLag: 10,
    anim: [[0, 'mltFall'], [4, { p: 'mltAirMillW', gh: 0.2 }, 'o'], [8, { p: 'mltAirMill', gh: 0.8 }, 'snap'], [14, 'mltAirMill'], [28, { p: 'mltFall', gh: 0 }, 'sine']],
    script(M, F, O, f) { if (f >= 4 && f <= 10) F.vy = Math.min(F.vy, 120); },
    hits: [{ f: 8, n: 6, box: [-30, -60, 120, 170], dmg: 50, stun: 22, kb: [140, -100], akb: [60, 1100], gb: true, stop: 8, h: 'high', fx: 'mltCrush', sfx: 'mltMill', big: 1, mlt: MLT_PESADO }],
    ev: [[4, 'mltMoForm'], [8, 'mltMillDrop']],
  },
  JKD: {
    name: 'Pisada de Seixo', s: 6, a: 10, r: 12, air: true, landEnds: true, landLag: 9,
    anim: [[0, 'mltFall'], [3, { p: 'mltAirStompW', gh: 0.3 }, 'o'], [6, { p: 'mltAirStomp', gh: 0.8 }, 'snap'], [16, { p: 'mltAirStomp', gh: 0.4 }], [28, 'mltFall', 'sine']],
    impulse: [[6, 1000, 620]],
    hits: [{ f: 6, n: 10, seg: MLT_LEG_HIP, pad: 26, dmg: 44, stun: 20, kb: [180, -120], akb: [120, 600], stop: 6, h: 'high', fx: 'mltStoneHit', sfx: 'mltStone' }],
    ev: [[3, 'mltCrustFx'], [6, 'mltDiveFx']],
  },
  // ---------- combo neutro de leve ----------
  // rosário de pedra: quatro palmas, cada uma tira uma conta do mala que gira em volta do rival; na última as contas se
  // juntam e batem no peito dele
  LC: {
    name: 'Rosário de Pedra', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, 'ready'], [2, { p: 'mltBeadW', gh: 0.2 }, 'o'], [3, { p: 'mltBeadA', gh: 0.6 }, 'snap'], [7, 'mltBeadW', 'o'], [11, { p: 'mltBeadB', gh: 0.6 }, 'snap'], [15, 'mltBeadW', 'o'],
      [19, { p: 'mltBeadA', gh: 0.6 }, 'snap'], [23, { p: 'mltBeadCall', gh: 0.5 }, 'o'], [30, { p: 'mltBeadSlam', gh: 1 }, 'snap'], [36, 'mltBeadSlam'], [46, 'mltPalmEnd', 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: MLT_PALM, pad: 22, dmg: 22, stun: 22, bstun: 8, kb: [30, 0], stop: 4, h: 'mid', fx: 'mltPebble', sfx: 'mltBeadHit' },
      { f: 11, n: 2, seg: MLT_BACKPALM, pad: 22, dmg: 22, stun: 22, bstun: 8, kb: [30, 0], stop: 4, h: 'mid', fx: 'mltPebble', sfx: 'mltBeadHit' },
      { f: 19, n: 2, seg: MLT_PALM, pad: 22, dmg: 24, stun: 24, bstun: 8, kb: [30, 0], stop: 4, h: 'mid', fx: 'mltPebble', sfx: 'mltBeadHit' },
      { f: 30, n: 4, box: [10, -170, 150, 150], dmg: 54, stun: 30, bstun: 16, kb: [700, -260], akb: [660, -320], stop: 10, h: 'mid', fx: 'mltBeads', sfx: 'mltRosary', big: 2 },
    ],
    script: mltRosaryScript,
    ev: [[3, 'mltRosaryBead', { n: 1 }], [11, 'mltRosaryBead', { n: 2 }], [19, 'mltRosaryBead', { n: 3 }], [23, 'mltRosaryCall'], [30, 'mltRosarySlam']],
    cancel: ['X'], cw: [34, 50],
  },
});
