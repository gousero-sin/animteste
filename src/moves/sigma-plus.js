// Sigma — golpes por direção, aéreos de ↓ e o combo fluido neutro (LC).
//   → leve   Passo Dobrado          passo à frente com estocada de palma · empurra
//   ↑ leve   Palma Zenital          palma de trás sobe em arco alto · ergue
//   ↓ leve   Pinça Rente            agachado, risco gravitacional no tornozelo · baixo
//   ← leve   Revés de Maré          meia-volta com a palma inversa · puxa
//   → chute  Passo de Periélio      avança com chute de ponta em arco · empurra
//   ↑ chute  Joelho Zenital         joelhada que sobe em anel · lança
//   ← chute  Coice de Lente         gira de costas e dispara coice com aro ciano · empurra
//   no ar ↓  Corte Descendente · Meteoro do Ponto Zero (onda gravitacional ao pousar) · Calcanhar Orbital (quica no rival)
//   LC       Três Horizontes        três cortes gravitacionais e a explosão do Ponto Zero
'use strict';

Object.assign(SGM_DEF.poses, sgmPoses({
  // LF Passo Dobrado
  sgmStepW: { hip: [-8, -78], ln: 8, hd: -6, hF: [16, -12], hB: [-18, 16], fF: [32, 0], fB: [-44, 0], aux: 3, nk: 0 },
  sgmStep: { hip: [28, -72], ln: 24, hd: -10, hF: [64, -14], hB: [-34, 14], fF: [72, 0], fB: [-36, -8], aux: 3, nk: 0, glow: 0.6 },
  sgmStepEnd: { hip: [22, -74], ln: 16, hd: -8, hF: [46, -4], hB: [-26, 16], fF: [66, 0], fB: [-36, 0], aux: 2, nk: 0 },
  // LU Palma Zenital
  sgmSkyW: { hip: [-4, -64], ln: 18, hd: -4, hF: [28, 12], hB: [-8, 34], fF: [36, 0], fB: [-38, 0], aux: 0, nk: 3 },
  sgmSky: { hip: [12, -88], ln: 4, hd: -14, hF: [22, -6], hB: [54, -44], fF: [42, 0], fB: [-30, -6], aux: 0, nk: 4, glow: 0.65 },
  sgmSkyTop: { hip: [6, -92], ln: -10, hd: -18, hF: [20, -8], hB: [26, -62], fF: [38, 0], fB: [-26, -12], aux: 0, nk: 3 },
  // LD Pinça Rente
  sgmLowW: { hip: [-6, -58], ln: 20, hd: -4, hF: [8, 22], hB: [22, 10], fF: [36, 0], fB: [-42, 0], aux: 2, nk: 0 },
  sgmLow: { hip: [16, -46], ln: 36, hd: -12, hF: [60, 32], hB: [-28, 8], fF: [62, 0], fB: [-44, 0], aux: 2, nk: 0, glow: 0.5 },
  // LB Revés de Maré
  sgmBackW: { hip: [-6, -78], ln: 4, hd: -6, hF: [20, -8], hB: [36, -18], fF: [34, 0], fB: [-40, 0], aux: 0, nk: 3 },
  sgmBack: { hip: [12, -76], ln: 14, hd: -8, hF: [-18, 8], hB: [62, -18], fF: [46, 0], fB: [-34, -4], aux: 0, nk: 3, glow: 0.55 },
  sgmBackRet: { hip: [-16, -78], ln: -10, hd: 2, hF: [30, -6], hB: [-32, -4], fF: [24, 0], fB: [-48, -6], aux: 2, nk: 0 },
  // KF Passo de Periélio
  sgmPeriW: { hip: [-6, -86], ln: 4, hd: -4, hF: [28, -8], hB: [-24, 10], fF: [24, -40], fB: [-26, 0], aux: 2, nk: 0 },
  sgmPeri: { hip: [18, -82], ln: -12, hd: 0, hF: [26, -14], hB: [-32, 4], fF: [92, -32], fB: [-24, 0], aux: 2, nk: 0, glow: 0.6 },
  sgmPeriEnd: { hip: [20, -80], ln: -2, hd: -4, hF: [28, -10], hB: [-28, 8], fF: [66, 0], fB: [-28, 0], aux: 2, nk: 0 },
  // KU Joelho Zenital
  sgmZenW: { hip: [-4, -62], ln: 20, hd: -6, hF: [30, 14], hB: [-26, 12], fF: [34, 0], fB: [-38, 0], aux: 2, nk: 0 },
  sgmZen: { hip: [10, -100], ln: -8, hd: -16, hF: [32, -36], hB: [-30, -10], fF: [32, -58], fB: [-8, -4], aux: 3, nk: 0, glow: 0.6 },
  sgmZenTop: { hip: [4, -98], ln: -14, hd: -20, hF: [22, -48], hB: [-28, -14], fF: [24, -62], fB: [-12, -24], aux: 2, nk: 0 },
  // KB Coice de Lente
  sgmBackKickW: { hip: [-4, -84], ln: 18, hd: 4, hF: [24, 8], hB: [-30, 6], fF: [28, 0], fB: [-20, -30], aux: 0, nk: 0 },
  sgmBackKick: { hip: [6, -86], ln: 40, hd: 14, hF: [22, 28], hB: [-4, 32], fF: [24, 0], fB: [-100, -60], aux: 2, nk: 0, glow: 0.65 },
  // No ar ↓
  sgmAirCutW: { hip: [0, -94], ln: -10, hd: 0, hF: [24, -20], hB: [-10, -48], fF: [20, -38], fB: [-10, -24], aux: 0, nk: 3 },
  sgmAirCut: { hip: [0, -90], ln: 32, hd: -10, hF: [24, 10], hB: [36, 34], fF: [20, -40], fB: [-14, -20], aux: 0, nk: 3, glow: 0.55 },
  sgmMeteorW: { hip: [0, -96], ln: -8, hd: -4, hF: [26, -32], hB: [-24, -28], fF: [14, -40], fB: [-14, -30], aux: 4, nk: 4, glow: 0.6 },
  sgmMeteor: { hip: [0, -92], ln: 10, hd: 8, hF: [20, 34], hB: [-18, 34], fF: [12, -6], fB: [-12, -4], aux: 4, nk: 4, glow: 1 },
  sgmMeteorLand: { hip: [0, -56], ln: 24, hd: -4, hF: [48, 22], hB: [-38, 20], fF: [42, 0], fB: [-42, 0], aux: 4, nk: 4, glow: 0.9 },
  sgmDiveKickW: { hip: [0, -94], ln: 6, hd: -6, hF: [28, -24], hB: [-26, -6], fF: [20, -54], fB: [-12, -36], aux: 2, nk: 0 },
  sgmDiveKick: { hip: [0, -90], ln: -10, hd: 4, hF: [24, -22], hB: [-30, -6], fF: [60, -6], fB: [-14, -40], aux: 2, nk: 0, glow: 0.6 },
  // LC Três Horizontes
  sgmTwinPalm: { hip: [16, -74], ln: 20, hd: -8, hF: [62, -14], hB: [56, 0], fF: [54, 0], fB: [-38, -4], aux: 3, nk: 3, glow: 0.75 },
  sgmZeroW: { hip: [-10, -80], ln: -8, hd: 2, hF: [12, -14], hB: [6, -6], fF: [34, 0], fB: [-46, 0], aux: 2, nk: 2, glow: 0.8 },
  sgmZeroOut: { hip: [22, -72], ln: 22, hd: -10, hF: [64, -18], hB: [60, 4], fF: [60, 0], fB: [-38, -6], aux: 4, nk: 4, glow: 1 },
}));

Object.assign(MOVES.sigma, {
  LF: {
    name: 'Passo Dobrado', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'sgmStepW', 'o'], [6, { p: 'sgmStep', gh: 0.55 }, 'snap'], [9, { p: 'sgmStep', gh: 0.2 }], [14, { p: 'sgmStepEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 560], [7, 200], [10, 0]],
    hits: [{ f: 6, n: 3, seg: SGM_ARM_F, pad: 20, dmg: 36, stun: 19, bstun: 11, kb: [220, 0], stop: 5, h: 'mid', fx: 'sgmPulse', sfx: 'sgmPulse' }],
    ev: [[3, 'sgmStepFx'], [6, 'sgmPalmFx']],
  },
  LU: {
    name: 'Palma Zenital', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'sgmSkyW', 'o'], [6, { p: 'sgmSky', gh: 0.55 }, 'snap'], [10, { p: 'sgmSkyTop', gh: 0.35 }], [14, { p: 'sgmSkyTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 320], [7, 0]],
    hits: [{ f: 6, n: 4, seg: SGM_ARM_B, pad: 28, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 5, h: 'high', fx: 'sgmUp', sfx: 'sgmPulse' }],
    ev: [[6, 'sgmUpFx']],
  },
  LD: {
    name: 'Pinça Rente', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'sgmLowW', 'o'], [6, { p: 'sgmLow', gh: 0.5 }, 'snap'], [9, 'sgmLow'], [14, 'sgmLowW', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    // pad 26 garante contato contra o monge levitando a 90 e 110
    hits: [{ f: 6, n: 3, seg: SGM_ARM_F, pad: 26, dmg: 32, stun: 18, bstun: 11, kb: [170, 0], stop: 5, h: 'low', fx: 'sgmPinch', sfx: 'sgmPinch' }],
    ev: [[6, 'sgmPinchFx']],
  },
  LB: {
    name: 'Revés de Maré', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'sgmBackW', 'o'], [5, { p: 'sgmBack', gh: 0.6 }, 'snap'], [9, { p: 'sgmBack', gh: 0.2 }], [14, { p: 'sgmBackRet', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [5, 100], [6, -80], [9, -360], [14, -90], [17, 0]],
    hits: [{ f: 5, n: 4, seg: SGM_ARM_B, pad: 24, dmg: 32, stun: 20, bstun: 12, kb: [-160, 0], stop: 5, h: 'high', fx: 'sgmPulse', sfx: 'sgmPulse' }],
    ev: [[5, 'sgmPalmFx']],
  },
  KF: {
    name: 'Passo de Periélio', s: 8, a: 5, r: 16,
    anim: [[0, 'ready'], [4, 'sgmPeriW', 'o'], [8, { p: 'sgmPeri', gh: 0.6 }, 'snap'], [13, { p: 'sgmPeri', gh: 0.2 }], [20, { p: 'sgmPeriEnd', gh: 0 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 160], [6, 580], [11, 200], [15, 0]],
    hits: [{ f: 8, n: 5, seg: SGM_LEG_HIP, pad: 22, dmg: 56, stun: 24, bstun: 14, kb: [510, 0], stop: 7, h: 'mid', fx: 'sgmKick', sfx: 'sgmKick', big: 1 }],
    ev: [[4, 'sgmStepFx'], [8, 'sgmKickFx']],
  },
  KU: {
    name: 'Joelho Zenital', s: 8, a: 5, r: 21, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'sgmZenW', 'o'], [8, { p: 'sgmZen', gh: 0.6 }, 'o'], [12, { p: 'sgmZenTop', gh: 0.3 }], [20, { p: 'sgmFall', gh: 0 }, 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [8, 60]],
    impulse: [[8, -720, 60]],
    hits: [{ f: 8, n: 5, seg: [SGM_KNEE, SGM_LEG], pad: 26, dmg: 54, stun: 30, kb: [70, -1060], akb: [70, -1020], stop: 7, h: 'mid', fx: 'sgmUp', sfx: 'sgmLift', big: 1 }],
    ev: [[4, 'sgmStepFx'], [8, 'sgmUpFx']],
    jc: true, cw: [8, 25],
  },
  KB: {
    name: 'Coice de Lente', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [4, { p: 'sgmBackKickW', turn: 0.5 }, 'i2'], [9, { p: 'sgmBackKick', turn: 1, gh: 0.65 }, 'snap'], [14, { p: 'sgmBackKick', turn: 1.1, gh: 0.2 }], [21, { p: 'ready', turn: 0.4, gh: 0 }, 'o'], [32, { p: 'ready', turn: 0 }, 'sine']],
    vel: [[0, 0], [4, 160], [9, 40], [11, 0]],
    hits: [{ f: 9, n: 5, seg: SGM_HEEL_HIP, pad: 24, dmg: 56, stun: 24, bstun: 15, kb: [540, 0], stop: 7, h: 'mid', fx: 'sgmKick', sfx: 'sgmKick', big: 1 }],
    ev: [[9, 'sgmKickFx']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Corte Descendente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'sgmFall'], [3, 'sgmAirCutW', 'o'], [5, { p: 'sgmAirCut', gh: 0.5 }, 'snap'], [9, 'sgmAirCut'], [20, 'sgmFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: SGM_ARM_B, pad: 24, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 5, h: 'high', fx: 'sgmPulse', sfx: 'sgmPulse' }],
    ev: [[5, 'sgmPalmFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JHD: {
    name: 'Meteoro do Ponto Zero', s: 8, a: 28, r: 12, air: true, landEnds: true, landLag: 11,
    anim: [[0, 'sgmFall'], [4, { p: 'sgmMeteorW', gh: 0.35 }, 'o'], [8, { p: 'sgmMeteor', gh: 0.95 }, 'snap'], [28, { p: 'sgmMeteor', gh: 0.6 }], [36, { p: 'sgmMeteorLand', gh: 0 }, 'o'], [48, 'ready', 'sine']],
    impulse: [[8, 1480, 0]],
    hits: [{ f: 8, n: 28, seg: [SGM_BODY, SGM_LEG_HIP], pad: 26, dmg: 58, stun: 22, bstun: 14, kb: [240, 0], akb: [160, 700], gb: true, stop: 8, h: 'high', fx: 'sgmCrush', sfx: 'sgmCrush', big: 1, chip: 4 }],
    ev: [[4, 'sgmChargeFx'], [8, 'sgmMeteorFx']],
    onLand(M, F) {
      spawnProjectile(M, F, M.fighters[1 - F.slot], 'sgmQuake', {});
      emit(M, 'mvfx', F, { name: 'sgmQuakeFx', o: {}, mv: 'JHD' });
    },
  },
  JKD: {
    name: 'Calcanhar Orbital', s: 6, a: 14, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'sgmFall'], [3, 'sgmDiveKickW', 'o'], [6, { p: 'sgmDiveKick', gh: 0.7 }, 'snap'], [20, { p: 'sgmDiveKick', gh: 0.4 }], [30, { p: 'sgmFall', gh: 0 }, 'sine']],
    impulse: [[6, 880, 520]],
    hitBounce: [220, 700],
    hits: [{ f: 6, n: 14, seg: SGM_LEG_HIP, pad: 24, dmg: 46, stun: 22, kb: [300, 0], akb: [260, 380], stop: 6, h: 'high', fx: 'sgmKick', sfx: 'sgmKick' }],
    ev: [[6, 'sgmKickFx']],
  },
  // ---------- combo fluido neutro ----------
  LC: {
    name: 'Três Horizontes', s: 3, a: 25, r: 23, multi: true,
    anim: [
      [0, 'sgmPinchEnd'], [1, { p: 'sgmPalmW', gh: 0.2 }, 'o'], [3, { p: 'sgmPalm', gh: 0.65 }, 'snap'],
      [6, { p: 'sgmPinchW', gh: 0.2 }, 'o'], [9, { p: 'sgmPinch', gh: 0.65 }, 'snap'],
      [12, { p: 'sgmPalmW', gh: 0.2 }, 'o'], [15, { p: 'sgmTwinPalm', gh: 0.8 }, 'snap'],
      [20, { p: 'sgmZeroW', gh: 0.5 }, 'o'], [25, { p: 'sgmZeroOut', gh: 1 }, 'snap'], [32, 'sgmZeroOut'],
      [40, { p: 'sgmStepEnd', gh: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 290], [16, 250], [22, 0], [25, 280], [28, 0]],
    hits: [
      { f: 3, n: 3, box: [0, -175, 175, 175], dmg: 26, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'sgmPulse', sfx: 'sgmPulse' },
      { f: 9, n: 3, box: [0, -175, 175, 175], dmg: 26, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'sgmPinch', sfx: 'sgmPinch' },
      { f: 15, n: 3, box: [0, -175, 175, 175], dmg: 26, stun: 28, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'sgmCrush', sfx: 'sgmPinch' },
      { f: 25, n: 4, box: [-10, -195, 215, 195], dmg: 44, stun: 36, bstun: 16, kb: [760, -280], akb: [760, -300], stop: 10, h: 'mid', fx: 'sgmZeroBurst', sfx: 'sgmCrush', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'sgmPalmFx'], [9, 'sgmPinchFx'], [15, 'sgmCrushFx'], [20, 'sgmChargeFx'], [25, 'sgmZeroFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, sgmFoe(O), 84, 520);
      if (!sgmCanHold(F, O)) return;
      if (f >= 4 && f <= 24) { sgmPin(M, F, O, f, 4, 24, 'hitMid'); sgmCarryAhead(F, O, 86, 0.4); }
    },
    cancel: ['X'], cw: [29, 47],
  },
});

// onda gravitacional baixa do pouso de Meteoro do Ponto Zero (JHD)
PROJ.sgmQuake = {
  life: 6, hits: 1, noReflect: true, noClash: true,
  hit: { dmg: 20, stun: 20, bstun: 11, kb: [260, 0], akb: [240, -300], stop: 5, h: 'low', fx: 'sgmQuake', sfx: 'sgmCrush' },
  init(M, P, F) { P.x = F.x; P.y = -24; P.vx = F.face; P.face = F.face; },
  step() {},
  box(P) { return [P.x - 150, -56, 300, 56]; },
};
