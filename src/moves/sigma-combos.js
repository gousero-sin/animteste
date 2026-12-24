// Sigma — etapas 2 e nove combos fluidos (o neutro LC está em sigma-plus.js). Cada combo fluido tem coreografia
// própria de singularidade, dilatação temporal ou Buraco Branco, com simetria exata nos slots 0 e 1:
//  Leve:
//   → LCF  Lente em Cascata         dois toques e uma Micro-Singularidade que expande e arremessa contra a parede (wb)
//   ↓ LCD  Poço Abissal             duas pinças baixas, fenda no chão e erupção branca por baixo (kd, gb)
//   ↑ LCU  Ascensão Relativística   ergue, congela 3 Lanças de Fótons no tempo sobre o rival e as libera cravando (gb)
//   ← LCB  Buraco Branco nas Costas revés, colapsa no Ponto Zero e irrompe em Buraco Branco nas costas (wb, troca de lado)
//  Chute:
//   · KC   Órbita Quíntupla         quatro chutes acendendo anéis orbitais e o chute de eixo gravitacional
//   → KCF  Estilingue Gravitacional três chutes acelerando e a voadora através da lente (wb)
//   ↓ KCD  Colapso da Base          duas rasteiras puxando as pernas e o calcanhar descendente que racha o espaço (gb)
//   ↑ KCU  Escada de Singularidades joelho, dois chutes subindo em micro-lentes de apoio e o pisão orbital (gb)
//   ← KCB  Inversão de Eixo         coice de costas, lente gira o rival por cima e calcanhar do Buraco Branco (wb, troca de lado)
'use strict';

// salto em arco por cima do rival (determinístico com sgmFoe e sgmSide)
function sgmVault(M, F, O, f, f0, f1, gap, peak) {
  if (f < f0 || f > f1) return;
  if (f === f0 || F.sgmVf !== f - 1) {
    F.sgmVx0 = F.x;
    const Q = sgmFoe(O);
    F.sgmVtx = clamp(Q.x + sgmSide(Q.x - F.x, F.face) * gap, -sgmLim(), sgmLim());
    emit(M, 'mvfx', F, { name: 'sgmVaultFx', o: { x0: F.x, x1: F.sgmVtx }, mv: F.mv });
  }
  F.sgmVf = f;
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  sgmGoTo(F, lerp(F.sgmVx0, F.sgmVtx, Ease.sine(u)), -peak * 4 * u * (1 - u));
  if (f === f1) F.face = sgmSide(sgmFoe(O).x - F.x, -F.face);
}

// teleporte curto de Buraco Branco para as costas do rival (usado no LCB)
function sgmComboWarpBehind(M, F, O, gap) {
  const Q = sgmFoe(O), lim = sgmLim(), x0 = F.x, y0 = F.y - 95;
  const side = sgmSide(Q.x - F.x, F.face);
  const behind = Q.x + side * gap;
  const tx = Math.abs(behind) <= lim - 8 ? behind : clamp(Q.x - side * gap, -lim, lim);
  F.x = tx; F.vx = 0; F.face = sgmSide(Q.x - F.x, -F.face);
  F.sgmTpAt = M.frame; F.sgmTpFlash = 24;
  emit(M, 'sgmWhiteHole', F, { x0, y0, x1: F.x, y1: F.y - 95, orb: 0 });
}

Object.assign(SGM_DEF.poses, sgmPoses({
  // ---------- etapas 2 ----------
  sgmStep2: { hip: [30, -68], ln: 26, hd: -10, hF: [-26, 12], hB: [64, -12], fF: [74, 0], fB: [-34, -8], aux: 0, nk: 3, glow: 0.55 },
  sgmLow2: { hip: [18, -46], ln: 40, hd: -14, hF: [-14, 28], hB: [54, 34], fF: [64, 0], fB: [-44, 0], aux: 0, nk: 2, glow: 0.5 },
  sgmSky2: { hip: [0, -94], ln: -12, hd: -16, hF: [42, -52], hB: [-24, -6], fF: [20, -38], fB: [-14, -20], aux: 4, nk: 0, glow: 0.9 },
  sgmBack2: { hip: [14, -74], ln: 18, hd: -8, hF: [-18, 12], hB: [58, -16], fF: [50, 0], fB: [-34, -4], aux: 0, nk: 3, glow: 0.6 },
  sgmKick2: { hip: [10, -86], ln: -18, hd: 2, hF: [26, -16], hB: [-34, 4], fF: [-18, 0], fB: [88, -58], aux: 2, nk: 0, glow: 0.55 },
  sgmKneeRun: { hip: [26, -86], ln: 8, hd: -6, hF: [30, -20], hB: [-30, 4], fF: [50, -50], fB: [-28, 0], aux: 2, nk: 0, glow: 0.6 },
  sgmSweep2: { hip: [10, -44], ln: 32, hd: -10, hF: [30, 28], hB: [-28, 16], fF: [-26, 0], fB: [96, -14], aux: 2, nk: 0, glow: 0.5 },
  sgmBackKick2: { hip: [6, -88], ln: 28, hd: 12, hF: [14, 12], hB: [-14, 18], fF: [24, 0], fB: [-98, -74], aux: 2, nk: 0, glow: 0.6 },
  // ---------- poses exclusivas dos combos fluidos ----------
  sgmOrbitA: { hip: [8, -86], ln: -14, hd: 0, hF: [30, -16], hB: [-34, 0], fF: [82, -50], fB: [-24, 0], aux: 2, nk: 0, glow: 0.6 },
  sgmOrbitB: { hip: [8, -86], ln: -14, hd: 0, hF: [-20, -6], hB: [30, -16], fF: [-24, 0], fB: [82, -50], aux: 0, nk: 2, glow: 0.6 },
  sgmSpinKick: { hip: [4, -88], ln: -22, hd: 4, hF: [20, -22], hB: [-40, -10], fF: [94, -56], fB: [-22, 0], aux: 4, nk: 0, glow: 1 },
  sgmSlingKick: { hip: [0, -96], ln: -28, hd: 6, hF: [12, -22], hB: [-32, -28], fF: [88, -30], fB: [68, -42], aux: 4, nk: 0, glow: 1 },
  sgmAxeUp: { hip: [-4, -90], ln: -10, hd: 4, hF: [30, -12], hB: [-30, -6], fF: [32, -118], fB: [-22, 0], aux: 3, nk: 0, glow: 0.7 },
  sgmAxeDown: { hip: [10, -76], ln: 20, hd: 8, hF: [36, -6], hB: [-30, -10], fF: [72, -12], fB: [-28, 0], aux: 4, nk: 0, glow: 1 },
  sgmRiseKickA: { hip: [0, -94], ln: -22, hd: -10, hF: [18, -16], hB: [-30, 10], fF: [72, -72], fB: [-10, -20], aux: 2, nk: 0, glow: 0.7 },
  sgmRiseKickB: { hip: [0, -94], ln: -22, hd: -10, hF: [-18, -18], hB: [26, 10], fF: [-10, -20], fB: [72, -72], aux: 0, nk: 2, glow: 0.7 },
  sgmVaultAir: { hip: [0, -94], ln: 24, hd: 8, hF: [30, -28], hB: [-22, -36], fF: [14, -44], fB: [-20, -34], aux: 3, nk: 3, glow: 0.85 },
  sgmStompAir: { hip: [4, -90], ln: 14, hd: 8, hF: [34, -10], hB: [-30, -12], fF: [52, 8], fB: [-22, -36], aux: 4, nk: 4, glow: 1 },
}));

const SGM_BOX = [0, -175, 175, 175];
const SGM_BOX_LOW = [0, -95, 185, 95];
const SGM_BOX_FIN = [-15, -195, 220, 195];

Object.assign(MOVES.sigma, {
  // ================= leve → =================
  LF2: {
    name: 'Segundo Passo Dobrado', s: 6, a: 3, r: 14,
    anim: [[0, 'sgmStep'], [2, { p: 'sgmStepW', hB: [18, -12], gh: 0.3 }, 'o'], [6, { p: 'sgmStep2', gh: 0.7 }, 'snap'], [9, { p: 'sgmStep2', gh: 0.3 }], [15, { p: 'sgmStepEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: SGM_ARM_B, pad: 22, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'sgmPinch', sfx: 'sgmPinch' }],
    ev: [[2, 'sgmStepFx'], [6, 'sgmPinchFx']],
  },
  // LCF Lente em Cascata: dois toques avançando + projeta uma Micro-Singularidade real à frente que estoura o rival (wb)
  LCF: {
    name: 'Lente em Cascata', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'sgmStep2'], [1, { p: 'sgmPalmW', gh: 0.2 }, 'o'], [3, { p: 'sgmPalm', gh: 0.65 }, 'snap'],
      [7, { p: 'sgmPinchW', gh: 0.25 }, 'o'], [10, { p: 'sgmPinch', gh: 0.7 }, 'snap'],
      [15, { p: 'sgmOrbW', gh: 0.4 }, 'o'], [19, { p: 'sgmOrbOut', gh: 0.9 }, 'snap'],
      [25, { p: 'sgmGlideW', gh: 0.4 }, 'o'], [29, { p: 'sgmGlide', gh: 1 }, 'snap'], [36, 'sgmGlide'],
      [44, { p: 'sgmStepEnd', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 280], [20, 220], [24, 0], [28, 480], [33, 0]],
    hits: [
      { f: 3, n: 3, box: SGM_BOX, dmg: 22, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'sgmPulse', sfx: 'sgmPulse' },
      { f: 10, n: 3, box: SGM_BOX, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'sgmPinch', sfx: 'sgmPinch' },
      { f: 19, n: 3, box: SGM_BOX, dmg: 28, stun: 32, bstun: 11, kb: [0, 0], stop: 5, h: 'mid', fx: 'sgmOrbHit', sfx: 'sgmOrbHit' },
      { f: 29, n: 4, box: SGM_BOX_FIN, dmg: 54, stun: 36, bstun: 16, kb: [940, -300], akb: [940, -320], wb: true, stop: 10, h: 'mid', fx: 'sgmWarpHit', sfx: 'sgmMerge', big: 2 },
    ],
    noPush: [4, 28],
    ev: [[3, 'sgmPalmFx'], [10, 'sgmPinchFx'], [19, 'sgmLcfLensFx'], [29, 'sgmLcfBurstFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, sgmFoe(O), 84, 520);
      // deixa uma Micro-Singularidade estabilizada no palco no fim do combo!
      if (f === 29 && sgmCanHold(F, O)) sgmSpawnOrb(M, F, F.x + F.face * 170, -108, F.face * 60, -10, SGM_ORBIT, 1);
      if (!sgmCanHold(F, O)) return;
      if (f >= 4 && f <= 28) { sgmPin(M, F, O, f, 4, 28, 'hitMid'); sgmCarryAhead(F, O, 86, 0.4); }
    },
    cancel: ['X'], cw: [33, 52],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Segunda Pinça', s: 6, a: 3, r: 14,
    anim: [[0, 'sgmLow'], [3, { p: 'sgmLowW', gh: 0.3 }, 'o'], [6, { p: 'sgmLow2', gh: 0.7 }, 'snap'], [9, 'sgmLow2'], [15, { p: 'sgmLowW', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [7, 0]],
    hits: [{ f: 6, n: 3, seg: [SGM_ARM_B, SGM_LEG], pad: 24, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 5, h: 'low', fx: 'sgmPinch', sfx: 'sgmPinch' }],
    ev: [[6, 'sgmPinchFx']],
  },
  // LCD Poço Abissal: duas pinças baixas, fenda sob os pés e erupção branca por baixo (kd, gb)
  LCD: {
    name: 'Poço Abissal', s: 3, a: 24, r: 23, multi: true,
    anim: [
      [0, 'sgmLow2'], [1, { p: 'sgmLowW', gh: 0.3 }, 'o'], [3, { p: 'sgmLow', gh: 0.7 }, 'snap'],
      [6, { p: 'sgmLowW', gh: 0.3 }, 'o'], [9, { p: 'sgmLow2', gh: 0.7 }, 'snap'],
      [13, { p: 'sgmWellW', gh: 0.35 }, 'o'], [16, { p: 'sgmWellOut', gh: 0.85 }, 'snap'],
      [21, { p: 'sgmDomeW', gh: 0.5 }, 'o'], [25, { p: 'sgmRiftUp', hip: [8, -84], gh: 1 }, 'snap'], [31, 'sgmDomeOut'],
      [40, { p: 'sgmReady', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 300], [14, 240], [18, 0]],
    hits: [
      { f: 3, n: 3, box: SGM_BOX_LOW, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'sgmPinch', sfx: 'sgmPinch' },
      { f: 9, n: 3, box: SGM_BOX_LOW, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'sgmPinch', sfx: 'sgmPinch' },
      { f: 16, n: 3, box: SGM_BOX, dmg: 24, stun: 30, bstun: 11, kb: [0, 0], stop: 5, h: 'low', fx: 'sgmOrbHit', sfx: 'sgmCrush' },
      { f: 25, n: 4, box: [-20, -165, 220, 165], dmg: 52, stun: 36, bstun: 16, kb: [260, -540], akb: [260, -560], kd: true, gb: true, stop: 10, h: 'mid', fx: 'sgmWhiteHit', sfx: 'sgmWhiteHole', big: 2 },
    ],
    noPush: [2, 24],
    ev: [[3, 'sgmPinchFx'], [9, 'sgmPinchFx'], [16, 'sgmLcdWellFx'], [25, 'sgmLcdEruptFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, sgmFoe(O), 72, 520);
      if (!sgmCanHold(F, O)) return;
      if (f >= 4 && f <= 24) { sgmPin(M, F, O, f, 4, 24, f < 13 ? 'hitLow' : 'sgmCollapsed'); sgmCarryAhead(F, O, 76, 0.4); }
    },
    cancel: ['X'], cw: [29, 47],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Salto Zenital', s: 7, a: 4, r: 18, landEnds: true, landLag: 6,
    anim: [[0, 'sgmSkyTop'], [2, { p: 'sgmCrouch', gh: 0.2 }, 'o'], [4, { p: 'sgmRise', gh: 0.5 }, 'o'], [7, { p: 'sgmSky2', gh: 0.85 }, 'snap'], [11, { p: 'sgmSky2', gh: 0.3 }], [20, { p: 'sgmFall', gh: 0 }, 'sine'], [29, 'sgmFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, sgmFoe(O), -800, 440);
      if (f >= 3 && f <= 10) chaseTo(F, sgmFoe(O), 62, 520);
    },
    hits: [{ f: 7, n: 4, seg: [SGM_ARM_F, SGM_LEG_HIP], pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 5, h: 'mid', fx: 'sgmUp', sfx: 'sgmLift' }],
    ev: [[3, 'sgmStepFx'], [7, 'sgmUpFx']],
  },
  // LCU Ascensão Relativística: ergue o rival, congela 3 Lanças de Fótons no tempo sobre ele e as libera cravando (gb)
  LCU: {
    name: 'Ascensão Relativística', s: 3, a: 34, r: 22, multi: true,
    anim: [
      [0, 'sgmSky2'], [1, { p: 'sgmLiftW', gh: 0.3 }, 'o'], [3, { p: 'sgmLift', gh: 0.85 }, 'snap'],
      [8, { p: 'sgmDomeW', gh: 0.4 }, 'o'], [13, { p: 'sgmDomeOut', gh: 0.7 }, 'snap'],
      [20, { p: 'sgmInvW', gh: 0.5 }, 'o'], [24, { p: 'sgmInvSnap', gh: 0.9 }, 'snap'],
      [30, { p: 'sgmCrushW', gh: 0.5 }, 'o'], [33, { p: 'sgmCrush', gh: 1 }, 'snap'], [41, 'sgmCrushEnd', 'o'], [59, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -210, 175, 210], dmg: 22, stun: 34, bstun: 10, kb: [20, -520], akb: [20, -520], stop: 4, h: 'mid', fx: 'sgmUp', sfx: 'sgmLift' },
      { f: 15, n: 3, box: [-20, -330, 210, 330], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'sgmLanceHit', sfx: 'sgmLanceHit' },
      { f: 21, n: 3, box: [-20, -330, 210, 330], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'sgmLanceHit', sfx: 'sgmLanceHit' },
      { f: 26, n: 3, box: [-20, -330, 210, 330], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'sgmLanceHit', sfx: 'sgmLanceHit' },
      { f: 33, n: 4, box: [-50, -360, 250, 360], dmg: 50, stun: 36, bstun: 16, kb: [60, 900], akb: [60, 980], gb: true, stop: 10, h: 'high', fx: 'sgmWarpHit', sfx: 'sgmCrush', big: 2 },
    ],
    noPush: [4, 33],
    ev: [[3, 'sgmUpFx'], [11, 'sgmLcuFreezeFx'], [24, 'sgmLcuDropFx'], [33, 'sgmCrushFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, sgmFoe(O), 72, 520);
      F.vx = 0;
      if (!sgmCanHold(F, O) || f > 32) return;
      if (f >= 4) sgmHoldAt(O, F.x + F.face * 80, -155, 0.5, 'sgmDilated');
    },
    cancel: ['X'], cw: [37, 55],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Maré Retrógrada', s: 6, a: 4, r: 15,
    anim: [[0, 'sgmBackRet'], [3, { p: 'sgmBackW', gh: 0.3 }, 'o'], [6, { p: 'sgmBack2', gh: 0.7 }, 'snap'], [10, 'sgmBack2'], [16, { p: 'sgmPinchEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 80], [8, 0]],
    hits: [{ f: 6, n: 4, seg: SGM_ARM_B, pad: 24, dmg: 30, stun: 22, bstun: 12, kb: [-150, 0], stop: 5, h: 'mid', fx: 'sgmPulse', sfx: 'sgmPulse' }],
    ev: [[6, 'sgmPalmFx']],
  },
  // LCB Buraco Branco nas Costas: revés, colapsa no Ponto Zero e irrompe em Buraco Branco do outro lado (wb, troca de lado!)
  LCB: {
    name: 'Buraco Branco nas Costas', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'sgmBack2'], [1, { p: 'sgmBackW', gh: 0.3 }, 'o'], [3, { p: 'sgmBack', gh: 0.7 }, 'snap'],
      [8, { p: 'sgmWbIn', gh: 0.5 }, 'o'], [11, 'sgmWbHide', 'snap'], [15, 'sgmWbHide'],
      [16, { p: 'sgmWbOut', gh: 1, vis: 1 }, 'snap'], [21, { p: 'sgmPalmW', gh: 0.4 }, 'o'],
      [24, { p: 'sgmPinch', gh: 0.85 }, 'snap'], [28, { p: 'sgmGlideW', gh: 0.4 }, 'o'],
      [31, { p: 'sgmGlide', gh: 1 }, 'snap'], [38, 'sgmGlide'], [46, { p: 'sgmStepEnd', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 260], [5, 0], [29, 0], [31, 460], [34, 0]],
    hits: [
      { f: 3, n: 3, box: SGM_BOX, dmg: 22, stun: 34, bstun: 10, kb: [-60, 0], stop: 4, h: 'mid', fx: 'sgmPulse', sfx: 'sgmPulse' },
      { f: 16, n: 3, box: [-100, -190, 240, 190], dmg: 26, stun: 34, bstun: 11, kb: [0, 0], stop: 5, h: 'mid', fx: 'sgmWhiteHit', sfx: 'sgmWhiteHole' },
      { f: 24, n: 3, box: [-30, -180, 200, 180], dmg: 24, stun: 32, bstun: 11, kb: [0, 0], stop: 4, h: 'mid', fx: 'sgmPinch', sfx: 'sgmPinch' },
      { f: 31, n: 4, box: SGM_BOX_FIN, dmg: 52, stun: 36, bstun: 16, kb: [920, -300], akb: [920, -320], wb: true, stop: 10, h: 'mid', fx: 'sgmWarpHit', sfx: 'sgmMerge', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[3, 'sgmPalmFx'], [11, 'sgmWbPrepFx'], [16, 'sgmWbBurstFx'], [31, 'sgmGlideFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, sgmFoe(O), 84, 520);
      if (!sgmCanHold(F, O)) return;
      if (f >= 4 && f <= 30) sgmPin(M, F, O, f, 4, 30, 'hitMid');
      if (f === 16) sgmComboWarpBehind(M, F, O, 82);
    },
    cancel: ['X'], cw: [35, 52],
  },

  // ================= chute parado =================
  K2: {
    name: 'Órbita Dupla', s: 6, a: 4, r: 14,
    anim: [[0, 'sgmKickEnd'], [3, { p: 'sgmKickW', gh: 0.3 }, 'o'], [6, { p: 'sgmKick2', gh: 0.7 }, 'snap'], [10, 'sgmKick2'], [16, { p: 'sgmKickEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 120], [9, 0]],
    hits: [{ f: 6, n: 4, seg: SGM_HEEL_HIP, pad: 24, dmg: 40, stun: 22, bstun: 13, kb: [260, 0], stop: 6, h: 'mid', fx: 'sgmKick', sfx: 'sgmKick' }],
    ev: [[6, 'sgmKickFx']],
  },
  // KC Órbita Quíntupla: quatro chutes acendendo anéis orbitais e o giratório de eixo gravitacional
  KC: {
    name: 'Órbita Quíntupla', s: 3, a: 33, r: 23, multi: true,
    anim: [
      [0, 'sgmKick2'], [1, { p: 'sgmKickW', gh: 0.2 }, 'o'], [3, { p: 'sgmOrbitA', gh: 0.6 }, 'snap'],
      [7, { p: 'sgmOrbitB', gh: 0.7 }, 'snap'], [11, { p: 'sgmOrbitA', gh: 0.7 }, 'snap'],
      [16, { p: 'sgmOrbitB', gh: 0.8 }, 'snap'], [23, { p: 'sgmBackKickW', turn: 0.6, gh: 0.5 }, 'o'],
      [29, { p: 'sgmSpinKick', turn: 0, gh: 1 }, 'snap'], [36, 'sgmSpinKick'], [45, { p: 'sgmKickEnd', gh: 0 }, 'o'], [59, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 260], [24, 220], [29, 440], [34, 0]],
    hits: [
      { f: 3, n: 3, box: SGM_BOX, dmg: 20, stun: 28, bstun: 10, kb: [30, 0], stop: 3, h: 'mid', fx: 'sgmKick', sfx: 'sgmKick' },
      { f: 7, n: 3, box: SGM_BOX, dmg: 20, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'sgmKick', sfx: 'sgmKick' },
      { f: 11, n: 3, box: SGM_BOX, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'sgmKick', sfx: 'sgmKick' },
      { f: 16, n: 3, box: SGM_BOX, dmg: 22, stun: 32, bstun: 11, kb: [0, 0], stop: 5, h: 'mid', fx: 'sgmKick', sfx: 'sgmKick' },
      { f: 29, n: 5, box: SGM_BOX_FIN, dmg: 54, stun: 38, bstun: 16, kb: [840, -340], akb: [840, -340], stop: 10, h: 'mid', fx: 'sgmWarpHit', sfx: 'sgmCrush', big: 2 },
    ],
    noPush: [4, 28],
    ev: [[3, 'sgmOrbitRingFx'], [7, 'sgmOrbitRingFx'], [11, 'sgmOrbitRingFx'], [16, 'sgmOrbitRingFx'], [29, 'sgmKcFinFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, sgmFoe(O), 84, 520);
      if (!sgmCanHold(F, O)) return;
      if (f >= 4 && f <= 28) { sgmPin(M, F, O, f, 4, 28, 'hitMid'); sgmCarryAhead(F, O, 86, 0.4); }
    },
    cancel: ['X'], cw: [34, 54],
  },

  // ================= chute → =================
  KF2: {
    name: 'Periélio Dobrado', s: 7, a: 4, r: 15,
    anim: [[0, 'sgmPeriEnd'], [3, { p: 'sgmPeriW', gh: 0.3 }, 'o'], [7, { p: 'sgmKneeRun', gh: 0.7 }, 'snap'], [11, 'sgmKneeRun'], [17, { p: 'sgmPeriEnd', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 660], [8, 220], [11, 0]],
    hits: [{ f: 7, n: 4, seg: [SGM_KNEE, SGM_LEG], pad: 24, dmg: 40, stun: 23, bstun: 13, kb: [240, 0], stop: 6, h: 'mid', fx: 'sgmKick', sfx: 'sgmKick' }],
    ev: [[3, 'sgmStepFx'], [7, 'sgmKickFx']],
  },
  // KCF Estilingue Gravitacional: três chutes acelerando e a voadora através da lente (wb)
  KCF: {
    name: 'Estilingue Gravitacional', s: 3, a: 31, r: 23, multi: true,
    anim: [
      [0, 'sgmKneeRun'], [1, { p: 'sgmPeriW', gh: 0.2 }, 'o'], [3, { p: 'sgmPeri', gh: 0.65 }, 'snap'],
      [8, { p: 'sgmKneeRun', gh: 0.7 }, 'snap'], [14, { p: 'sgmOrbitA', gh: 0.8 }, 'snap'],
      [21, { p: 'sgmCrouch', gh: 0.4 }, 'o'], [27, { p: 'sgmSlingKick', gh: 1 }, 'snap'], [34, 'sgmSlingKick'],
      [44, { p: 'sgmLand', gh: 0 }, 'o'], [57, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 340], [18, 280], [22, 0], [26, 760], [34, 240], [38, 0]],
    hits: [
      { f: 3, n: 3, box: SGM_BOX, dmg: 26, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'sgmKick', sfx: 'sgmKick' },
      { f: 8, n: 3, box: SGM_BOX, dmg: 28, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'sgmKick', sfx: 'sgmKick' },
      { f: 14, n: 3, box: SGM_BOX, dmg: 30, stun: 32, bstun: 11, kb: [0, 0], stop: 5, h: 'mid', fx: 'sgmKick', sfx: 'sgmKick' },
      { f: 27, n: 5, box: SGM_BOX_FIN, dmg: 58, stun: 38, bstun: 16, kb: [960, -300], akb: [960, -320], wb: true, stop: 10, h: 'mid', fx: 'sgmWarpHit', sfx: 'sgmWarp', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'sgmKickFx'], [8, 'sgmKickFx'], [14, 'sgmOrbitRingFx'], [24, 'sgmKcfGateFx'], [27, 'sgmRushFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, sgmFoe(O), 84, 520);
      if (f >= 24 && f <= 34) sgmGoTo(F, F.x + F.face * 10, f < 29 ? -46 * (f - 23) / 6 : -46 * (35 - f) / 6);
      if (!sgmCanHold(F, O)) return;
      if (f >= 4 && f <= 26) { sgmPin(M, F, O, f, 4, 26, 'hitMid'); sgmCarryAhead(F, O, 88, 0.45); }
    },
    cancel: ['X'], cw: [33, 52],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Varrida do Horizonte', s: 6, a: 4, r: 15,
    anim: [[0, 'sgmSweep'], [3, { p: 'sgmSweepW', gh: 0.3 }, 'o'], [6, { p: 'sgmSweep2', gh: 0.7 }, 'snap'], [10, 'sgmSweep2'], [17, { p: 'sgmSweepW', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 360], [7, 100], [10, 0]],
    // pega o rival antes de ele cair do KD (caixa generosa rente ao chão)
    hits: [{ f: 6, n: 4, box: [0, -100, 185, 100], dmg: 38, stun: 24, bstun: 12, kb: [160, -320], akb: [160, -360], stop: 6, h: 'low', fx: 'sgmKick', sfx: 'sgmSweep' }],
    ev: [[6, 'sgmSweepFx']],
  },
  // KCD Colapso da Base: duas rasteiras puxando as pernas e o calcanhar descendente que racha o espaço (gb)
  KCD: {
    name: 'Colapso da Base', s: 3, a: 27, r: 23, multi: true,
    anim: [
      [0, 'sgmSweep2'], [1, { p: 'sgmSweepW', gh: 0.3 }, 'o'], [3, { p: 'sgmSweep', gh: 0.7 }, 'snap'],
      [8, { p: 'sgmSweepW', gh: 0.3 }, 'o'], [11, { p: 'sgmSweep2', gh: 0.75 }, 'snap'],
      [18, { p: 'sgmAxeUp', gh: 0.5 }, 'o'], [25, { p: 'sgmAxeDown', gh: 1 }, 'snap'], [31, 'sgmAxeDown'],
      [41, { p: 'sgmReady', gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 260], [14, 180], [18, 0]],
    hits: [
      { f: 3, n: 3, box: SGM_BOX_LOW, dmg: 28, stun: 30, bstun: 10, kb: [-20, 0], stop: 4, h: 'low', fx: 'sgmKick', sfx: 'sgmSweep' },
      { f: 11, n: 3, box: SGM_BOX_LOW, dmg: 32, stun: 32, bstun: 11, kb: [-20, 0], stop: 5, h: 'low', fx: 'sgmKick', sfx: 'sgmSweep' },
      { f: 25, n: 4, box: [-15, -185, 215, 185], dmg: 76, stun: 38, bstun: 16, kb: [240, 760], akb: [240, 860], kd: true, gb: true, stop: 10, h: 'high', fx: 'sgmQuake', sfx: 'sgmCrush', big: 2 },
    ],
    noPush: [2, 24],
    ev: [[3, 'sgmSweepFx'], [11, 'sgmSweepFx'], [18, 'sgmChargeFx'], [25, 'sgmKcdCrackFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, sgmFoe(O), 78, 520);
      if (!sgmCanHold(F, O)) return;
      if (f >= 4 && f <= 24) { sgmPin(M, F, O, f, 4, 24, 'hitLow'); sgmCarryAhead(F, O, 80, 0.45); }
    },
    cancel: ['X'], cw: [30, 49],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Joelho Relativístico', s: 7, a: 4, r: 18, landEnds: true, landLag: 6,
    anim: [[0, 'sgmZenTop'], [2, { p: 'sgmCrouch', gh: 0.2 }, 'o'], [4, { p: 'sgmRise', gh: 0.5 }, 'o'], [7, { p: 'sgmAirKnee', gh: 0.85 }, 'snap'], [11, { p: 'sgmAirKnee', gh: 0.3 }], [20, { p: 'sgmFall', gh: 0 }, 'sine'], [29, 'sgmFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, sgmFoe(O), -860, 460);
      if (f >= 3 && f <= 10) chaseTo(F, sgmFoe(O), 62, 520);
    },
    hits: [{ f: 7, n: 4, seg: [SGM_KNEE, SGM_LEG], pad: 26, dmg: 40, stun: 28, bstun: 12, kb: [60, -780], akb: [50, -800], stop: 6, h: 'mid', fx: 'sgmUp', sfx: 'sgmKick' }],
    ev: [[3, 'sgmStepFx'], [7, 'sgmKickFx']],
  },
  // KCU Escada de Singularidades: joelho, dois chutes subindo em micro-lentes de apoio e o pisão orbital que crava (gb)
  KCU: {
    name: 'Escada de Singularidades', s: 3, a: 32, r: 22, multi: true,
    anim: [
      [0, 'sgmAirKnee'], [1, { p: 'sgmZenW', gh: 0.2 }, 'o'], [3, { p: 'sgmZen', gh: 0.75 }, 'snap'],
      [10, { p: 'sgmRiseKickA', gh: 0.85 }, 'snap'], [18, { p: 'sgmRiseKickB', gh: 0.9 }, 'snap'],
      [25, { p: 'sgmVaultAir', gh: 0.6 }, 'o'], [30, { p: 'sgmStompAir', gh: 1 }, 'snap'], [38, 'sgmMeteorLand', 'o'], [57, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -210, 175, 210], dmg: 28, stun: 34, bstun: 10, kb: [30, -520], akb: [30, -520], stop: 4, h: 'mid', fx: 'sgmUp', sfx: 'sgmLift' },
      { f: 10, n: 3, box: [-30, -280, 210, 280], dmg: 28, stun: 34, bstun: 11, kb: [0, -200], akb: [0, -180], stop: 5, h: 'mid', fx: 'sgmKick', sfx: 'sgmKick' },
      { f: 18, n: 3, box: [-30, -330, 210, 310], dmg: 30, stun: 34, bstun: 11, kb: [0, -180], akb: [0, -160], stop: 5, h: 'mid', fx: 'sgmKick', sfx: 'sgmKick' },
      { f: 30, n: 4, box: [-50, -360, 240, 360], dmg: 54, stun: 38, bstun: 16, kb: [140, 960], akb: [140, 1020], gb: true, stop: 10, h: 'high', fx: 'sgmCrush', sfx: 'sgmCrush', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[3, 'sgmUpFx'], [10, 'sgmKcuStepFx'], [18, 'sgmKcuStepFx'], [30, 'sgmQuakeFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, sgmFoe(O), 72, 520);
      if (f >= 6 && f <= 34) {
        const y = f < 14 ? lerp(0, -110, (f - 6) / 8) : f < 24 ? lerp(-110, -200, (f - 14) / 10) : f < 31 ? lerp(-200, -140, (f - 24) / 7) : lerp(-140, 0, (f - 31) / 3);
        sgmGoTo(F, F.x + F.face * 2, y);
      }
      if (!sgmCanHold(F, O) || f > 29) return;
      if (f >= 4) {
        const oy = f < 12 ? -120 : f < 22 ? -195 : -210;
        sgmHoldAt(O, F.x + F.face * 74, oy, 0.5, 'sgmDilated');
      }
    },
    cancel: ['X'], cw: [34, 53],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Coice Retrógrado', s: 6, a: 4, r: 16,
    anim: [[0, 'sgmBackKick'], [3, { p: 'sgmBackKickW', turn: 0.6, gh: 0.3 }, 'o'], [6, { p: 'sgmBackKick2', turn: 1, gh: 0.7 }, 'snap'], [10, { p: 'sgmBackKick2', turn: 1 }], [18, { p: 'ready', turn: 0.3, gh: 0 }, 'o'], [26, { p: 'ready', turn: 0 }, 'sine']],
    vel: [[0, 0], [2, 260], [6, 80], [9, 0]],
    hits: [{ f: 6, n: 4, seg: SGM_HEEL_HIP, pad: 24, dmg: 40, stun: 24, bstun: 13, kb: [-160, 0], stop: 6, h: 'mid', fx: 'sgmKick', sfx: 'sgmKick' }],
    ev: [[6, 'sgmKickFx']],
  },
  // KCB Inversão de Eixo: coice de costas, salta em arco de Buraco Branco por cima do rival e o calcanhar do outro lado arremessa (wb, troca de lado!)
  KCB: {
    name: 'Inversão de Eixo', s: 3, a: 33, r: 22, multi: true,
    anim: [
      [0, 'sgmBackKick2'], [1, { p: 'sgmBackKickW', turn: 0.5, gh: 0.3 }, 'o'], [3, { p: 'sgmBackKick', turn: 1, gh: 0.7 }, 'snap'],
      [9, { p: 'sgmCrouch', turn: 0, gh: 0.3 }, 'o'], [14, { p: 'sgmVaultAir', gh: 0.85 }, 'o'],
      [18, { p: 'sgmAirKnee', gh: 1 }, 'snap'], [23, { p: 'sgmVaultAir', gh: 0.6 }, 'o'],
      [26, { p: 'sgmLand', gh: 0.3 }, 'o'], [29, { p: 'sgmBackKickW', turn: 0.6, gh: 0.4 }, 'o'],
      [32, { p: 'sgmSpinKick', turn: 0, gh: 1 }, 'snap'], [39, 'sgmSpinKick'], [48, { p: 'sgmKickEnd', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 240], [5, 0], [30, 0], [32, 460], [36, 0]],
    hits: [
      { f: 3, n: 3, box: SGM_BOX, dmg: 26, stun: 34, bstun: 10, kb: [-60, 0], stop: 4, h: 'mid', fx: 'sgmKick', sfx: 'sgmKick' },
      { f: 18, n: 3, box: [-130, -110, 260, 320], dmg: 28, stun: 34, bstun: 11, kb: [0, 0], akb: [0, -10], stop: 5, h: 'high', fx: 'sgmWhiteHit', sfx: 'sgmWhiteHole' },
      { f: 26, n: 3, box: [-50, -180, 210, 180], dmg: 28, stun: 32, bstun: 11, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'sgmPinch', sfx: 'sgmPinch' },
      { f: 32, n: 4, box: SGM_BOX_FIN, dmg: 56, stun: 38, bstun: 16, kb: [920, -300], akb: [920, -320], wb: true, stop: 10, h: 'mid', fx: 'sgmWarpHit', sfx: 'sgmMerge', big: 2 },
    ],
    noPush: [4, 31],
    ev: [[3, 'sgmKickFx'], [11, 'sgmWbPrepFx'], [18, 'sgmKcbAxisFx'], [32, 'sgmKcFinFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, sgmFoe(O), 84, 520);
      if (!sgmCanHold(F, O)) return;
      if (f >= 4 && f <= 31) sgmPin(M, F, O, f, 4, 31, 'hitMid');
      sgmVault(M, F, O, f, 11, 24, 82, 205);
    },
    cancel: ['X'], cw: [36, 54],
  },
});
