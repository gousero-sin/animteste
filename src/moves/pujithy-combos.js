// Pujithy, o Eremita — as sequências de três tempos: as nove etapas 2 e os nove fins além das Três Batidas (que estão
// em moves/pujithy-plus.js). Cada fim segura o rival de pé com o histórico do quadro anterior (pjtPin, simétrico nos
// slots), bate três vezes e solta no golpe de fecho.
'use strict';

// salta por cima do rival apoiado no cajado e cai do outro lado, a `gap` dele (Volta à Gruta)
function pjtVault(M, F, O, f, f0, f1, gap, peak) {
  if (f < f0 || f > f1) return;
  if (f === f0 || F.pjtVf !== f - 1) {
    F.pjtVx0 = F.x;
    const Q = pjtFoe(O);
    F.pjtVtx = clamp(Q.x + pjtSide(Q.x - F.x, F.face) * gap, -pjtLim(), pjtLim());
    emit(M, 'mvfx', F, { name: 'pjtVaultFx', o: { x0: F.x, x1: F.pjtVtx }, mv: F.mv });
  }
  F.pjtVf = f;
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  pjtGoTo(F, lerp(F.pjtVx0, F.pjtVtx, Ease.sine(u)), -peak * 4 * u * (1 - u));
  if (f === f1) F.face = pjtSide(pjtFoe(O).x - F.x, -F.face);
}
// a sequência de pé: persegue no começo, depois segura o rival a um passo até o fecho
function pjtFinScript(f0, f1, gap, anim) {
  return function (M, F, O, f) {
    if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, pjtFoe(O), gap, 520);
    if (!pjtCanHold(F, O)) return;
    if (f >= f0 && f <= f1) { pjtPin(M, F, O, f, f0, f1, anim); pjtCarryAhead(F, O, gap, 0.4); }
  };
}

Object.assign(PJT_DEF.poses, pjtPoses({
  // ---------- etapas 2 ----------
  pjtStepUp2: { hip: [22, -96], ln: 18, hd: -8, hF: [26, 20], hB: [62, -22], fF: [52, -18], fB: [-24, 0] },
  pjtLow2: { hip: [14, -48], ln: 34, hd: -6, hF: [58, 30], hB: [30, 40], fF: [58, 0], fB: [-40, 0], sa: 170, sg: 124, sb: 154 },
  pjtShoulderUp: { hip: [14, -90], ln: -14, hd: -16, hF: [24, 20], hB: [44, -34], fF: [44, 0], fB: [-30, -4] },
  // recuo apoiado: recua um passo e o gancho do cajado, deitado na altura do peito, puxa o rival pela nuca
  pjtLeanBack: { hip: [-22, -80], ln: -10, hd: 8, hF: [34, 4], hB: [12, 10], fF: [18, 0], fB: [-50, 0], sa: -8, sg: 44, sb: 20 },
  pjtKick2: { hip: [0, -90], ln: -18, hd: 6, hF: [30, 14], hB: [-20, 18], fF: [90, -62], fB: [-18, 0], sa: -90, sg: 104 },
  pjtVaultUp: { hip: [10, -112], ln: 10, hd: -4, hF: [30, 30], hB: [20, 40], fF: [34, -40], fB: [10, -36], sa: -84, sg: 130, sb: 108 },
  pjtShin: { hip: [6, -60], ln: 24, hd: -6, hF: [36, 32], hB: [-16, 30], fF: [86, -14], fB: [-38, 0], sa: -70, sg: 70 },
  pjtFootUp: { hip: [-4, -92], ln: -22, hd: 4, hF: [30, 10], hB: [-22, 20], fF: [52, -108], fB: [-18, 0] },
  pjtTrap: { hip: [16, -78], ln: 12, hd: -2, hF: [30, 22], hB: [-6, 30], fF: [76, -6], fB: [-32, 0] },
  // ---------- fins ----------
  // ladeira: dois passos que sobem e a estocada no avanço
  pjtClimbA: { hip: [18, -88], ln: 12, hd: -6, hF: [30, 22], hB: [60, -12], fF: [44, -16], fB: [-28, 0] },
  pjtClimbB: { hip: [24, -92], ln: 16, hd: -8, hF: [26, 26], hB: [62, -20], fF: [52, -22], fB: [-24, 0] },
  // musgo: o pulso desvia, o corpo baixa e o cabo varre o tornozelo
  pjtMossW: { hip: [0, -70], ln: 14, hd: 2, hF: [28, 28], hB: [34, -10], fF: [34, 0], fB: [-34, 0], sa: -110, sg: 80 },
  pjtMoss: { hip: [12, -44], ln: 34, hd: -6, hF: [62, 32], hB: [36, 40], fF: [60, 0], fB: [-42, 0], sa: 176, sg: 128, sb: 158 },
  // estrela guia: palma por baixo, ombro em arco e a ponta do cajado para o alto
  pjtGuide: { hip: [10, -98], ln: -16, hd: -22, hF: [28, -52], hB: [14, -30], fF: [32, -6], fB: [-26, 0], sa: -94, sg: 44, sb: 20, glow: 0.6 },
  // volta à gruta: a mão recua, ele gira no cajado e fecha o arco com as costas da mão
  pjtCaveTurn: { hip: [0, -104], ln: 18, hd: -4, hF: [30, 36], hB: [10, 44], fF: [40, -36], fB: [14, -30], sa: -86, sg: 130, sb: 110 },
  pjtBackhand: { hip: [10, -84], ln: 18, hd: -8, hF: [26, 26], hB: [64, -14], fF: [44, 0], fB: [-32, 0] },
  // passos curtos: dois toques e o joelho firme
  pjtKneeFirm: { hip: [16, -96], ln: 4, hd: -6, hF: [32, 14], hB: [-22, 12], fF: [44, -66], fB: [-16, 0] },
  // travessia alta: do alto do cajado fincado estica os dois pés
  pjtHighCross: { hip: [10, -130], ln: -24, hd: 10, hF: [40, 40], hB: [26, 46], fF: [92, -40], fB: [80, -26], sa: -78, sg: 140, sb: 120 },
  // folhas caídas: o giro rasteiro e o calcanhar que desce sobre as folhas
  pjtLeafSpin: { hip: [0, -44], ln: 30, hd: -6, hF: [32, 34], hB: [-10, 30], fF: [-20, 0], fB: [94, -8], turn: 1 },
  pjtHeelUp: { hip: [-2, -92], ln: -24, hd: 6, hF: [30, 12], hB: [-20, 22], fF: [44, -112], fB: [-18, 0] },
  pjtHeelDown: { hip: [14, -80], ln: 20, hd: -4, hF: [30, 24], hB: [-14, 28], fF: [70, -6], fB: [-30, 0] },
  // cume: o joelho curto, o pé que sobe e a meia-lua no ápice
  pjtHalfMoon: { hip: [0, -116], ln: -30, hd: 4, hF: [30, 0], hB: [-24, 12], fF: [-10, -110], fB: [20, -40], rot: -40 },
  // eco do vale: recua a perna, prende o passo e devolve o coice longo
  pjtEchoKick: { hip: [-14, -86], ln: -22, hd: 8, hF: [30, 12], hB: [-14, 18], fF: [100, -52], fB: [-30, 0] },
}));

Object.assign(MOVES.pujithy, {
  // ================= leve → =================
  LF2: {
    name: 'Segundo Degrau', s: 6, a: 3, r: 14,
    anim: [[0, 'pjtStepUp'], [3, { p: 'pjtStepUpW', gh: 0.2 }, 'o'], [6, { p: 'pjtStepUp2', gh: 0.5 }, 'snap'], [9, 'pjtStepUp2'], [15, 'pjtJabEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 380], [7, 0]],
    hits: [{ f: 6, n: 3, seg: PJT_ARM_B, pad: 20, dmg: 32, stun: 22, bstun: 12, kb: [200, 0], stop: 5, h: 'mid', fx: 'pjtKnuckle', sfx: 'pjtKnuckle' }],
    ev: [[3, 'pjtStepFx'], [6, 'pjtHandFx']],
  },
  LCF: {
    name: 'Ladeira', s: 3, a: 24, r: 24, multi: true,
    anim: [
      [0, 'pjtStepUp2'], [1, { p: 'pjtStepUpW', gh: 0.2 }, 'o'], [3, { p: 'pjtClimbA', gh: 0.6 }, 'snap'], [7, { p: 'pjtStepUpW', gh: 0.2 }, 'o'], [11, { p: 'pjtClimbB', gh: 0.6 }, 'snap'],
      [15, { p: 'pjtThrustW', gh: 0.3 }, 'o'], [20, { p: 'pjtThrustW', hip: [-12, -78] }, 'sine'], [23, { p: 'pjtThrust', gh: 1 }, 'snap'], [30, 'pjtThrust'], [39, { p: 'pjtThrustEnd', gh: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 320], [13, 300], [19, 0], [22, 420], [26, 0]],
    hits: [
      { f: 3, n: 3, box: PJT_BOX, dmg: 26, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'pjtKnuckle', sfx: 'pjtKnuckle' },
      { f: 11, n: 3, box: PJT_BOX, dmg: 26, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'pjtKnuckle', sfx: 'pjtKnuckle' },
      { f: 23, n: 4, box: [-10, -190, 250, 190], dmg: 52, stun: 36, bstun: 16, kb: [960, -240], akb: [960, -280], wb: true, stop: 10, h: 'mid', fx: 'pjtStaffBig', sfx: 'pjtWoodHeavy', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[3, 'pjtHandFx'], [11, 'pjtHandFx'], [15, 'pjtDrawFx'], [23, 'pjtThrustFx']],
    script: pjtFinScript(4, 22, PJT_HOLD_GAP, 'hitMid'),
    cancel: ['X'], cw: [29, 48],
  },
  // ================= leve ↓ =================
  LD2: {
    name: 'Corpo Baixo', s: 6, a: 3, r: 14,
    anim: [[0, 'pjtLow'], [3, { p: 'pjtLowW', gh: 0.2 }, 'o'], [6, { p: 'pjtLow2', gh: 0.5 }, 'snap'], [9, 'pjtLow2'], [15, 'pjtLowW', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [6, 0]],
    hits: [{ f: 6, n: 3, seg: ['hF', 'butt'], pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [140, 0], stop: 5, h: 'low', fx: 'pjtSweep', sfx: 'pjtWood' }],
    ev: [[3, 'pjtDustFx'], [6, 'pjtLeafFx']],
  },
  LCD: {
    name: 'Musgo', s: 3, a: 22, r: 24, multi: true,
    anim: [
      [0, 'pjtLow2'], [1, { p: 'pjtLowW', gh: 0.2 }, 'o'], [3, { p: 'pjtMossW', gh: 0.6 }, 'snap'], [7, { p: 'pjtLowW', gh: 0.2 }, 'o'], [11, { p: 'pjtLow2', gh: 0.6 }, 'snap'],
      [15, { p: 'pjtMossW', gh: 0.3 }, 'o'], [21, { p: 'pjtMoss', gh: 1 }, 'snap'], [28, 'pjtMoss'], [37, { p: 'pjtLowW', gh: 0 }, 'o'], [49, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 260], [13, 220], [18, 0], [20, 300], [24, 0]],
    hits: [
      { f: 3, n: 3, box: PJT_BOX, dmg: 24, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'pjtKnuckle', sfx: 'pjtKnuckle' },
      { f: 11, n: 3, box: PJT_BOX_LOW, dmg: 28, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'pjtSweep', sfx: 'pjtWood' },
      { f: 21, n: 4, box: [-10, -100, 200, 100], dmg: 48, stun: 36, bstun: 16, kb: [320, 0], akb: [300, -260], kd: true, stop: 10, h: 'low', fx: 'pjtSweepBig', sfx: 'pjtSweep', big: 2, react: 'pjtSwept' },
    ],
    noPush: [4, 22],
    ev: [[3, 'pjtHandFx'], [11, 'pjtLeafFx'], [15, 'pjtDustFx'], [21, 'pjtMossFx']],
    script: pjtFinScript(4, 20, PJT_HOLD_GAP, 'hitLow'),
    cancel: ['X'], cw: [27, 46],
  },
  // ================= leve ↑ =================
  LU2: {
    name: 'Ombro em Arco', s: 6, a: 4, r: 15,
    anim: [[0, 'pjtUpPalm'], [3, { p: 'pjtUpPalmW', gh: 0.2 }, 'o'], [6, { p: 'pjtShoulderUp', gh: 0.5 }, 'snap'], [10, 'pjtShoulderUp'], [16, 'pjtJabEnd', 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 330], [7, 0]],
    // o ombro avança com o corpo inteiro: a caixa cobre do quadril ao ombro e um passo à frente
    hits: [{ f: 6, n: 4, box: [10, -165, 80, 125], dmg: 32, stun: 22, bstun: 12, kb: [120, 0], akb: [80, -400], stop: 5, h: 'mid', fx: 'pjtPalm', sfx: 'pjtPalm' }],
    ev: [[3, 'pjtDustFx'], [6, 'pjtHandFx']],
  },
  LCU: {
    name: 'Estrela Guia', s: 3, a: 26, r: 24, multi: true,
    anim: [
      [0, 'pjtShoulderUp'], [1, { p: 'pjtUpPalmW', gh: 0.2 }, 'o'], [3, { p: 'pjtUpPalm', gh: 0.6 }, 'snap'], [7, { p: 'pjtUpPalmW', gh: 0.2 }, 'o'], [12, { p: 'pjtShoulderUp', gh: 0.7 }, 'snap'],
      [16, { p: 'pjtSawW', gh: 0.3 }, 'o'], [22, { p: 'pjtSawMid', gh: 0.8 }, 'snap'], [25, { p: 'pjtGuide', gh: 1 }, 'o'], [31, 'pjtGuide'], [40, { p: 'pjtSawEnd', gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 260], [14, 200], [20, 0]],
    hits: [
      { f: 3, n: 3, box: PJT_BOX, dmg: 24, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'pjtPalm', sfx: 'pjtPalm' },
      { f: 12, n: 3, box: PJT_BOX, dmg: 26, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'pjtPalm', sfx: 'pjtPalm' },
      { f: 22, n: 5, box: [-20, -260, 200, 260], dmg: 50, stun: 40, bstun: 16, kb: [100, -1180], akb: [100, -1160], stop: 10, h: 'mid', fx: 'pjtUp', sfx: 'pjtSaw', big: 2 },
    ],
    noPush: [4, 22],
    ev: [[3, 'pjtHandFx'], [12, 'pjtHandFx'], [16, 'pjtDrawFx'], [22, 'pjtGuideFx']],
    script: pjtFinScript(4, 21, PJT_HOLD_GAP, 'hitMid'),
    cancel: ['X'], cw: [31, 50],
  },
  // ================= leve ← =================
  LB2: {
    name: 'Recuo Apoiado', s: 6, a: 4, r: 15,
    anim: [[0, 'pjtBack'], [3, { p: 'pjtBackW', gh: 0.2 }, 'o'], [6, { p: 'pjtLeanBack', gh: 0.5 }, 'snap'], [10, 'pjtLeanBack'], [16, 'pjtSetUp', 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [5, -200], [10, 0]],
    hits: [{ f: 6, n: 4, seg: PJT_STAFF_F, pad: 18, dmg: 32, stun: 21, bstun: 12, kb: [-160, 0], stop: 5, h: 'mid', fx: 'pjtStaff', sfx: 'pjtWood' }],
    ev: [[3, 'pjtStepFx'], [6, 'pjtPlantFx']],
  },
  LCB: {
    name: 'Volta à Gruta', s: 3, a: 26, r: 24, multi: true,
    anim: [
      [0, 'pjtLeanBack'], [1, { p: 'pjtBackW', gh: 0.2 }, 'o'], [3, { p: 'pjtBack', gh: 0.6 }, 'snap'], [7, { p: 'pjtPlantW', gh: 0.3 }, 'o'], [10, { p: 'pjtVaultUp', gh: 0.7 }, 'o'],
      [15, { p: 'pjtCaveTurn', gh: 1 }, 'o'], [19, { p: 'pjtLand', gh: 0.4 }, 'o'], [22, { p: 'pjtBackW', gh: 0.3 }, 'o'], [25, { p: 'pjtBackhand', gh: 1 }, 'snap'], [32, 'pjtBackhand'],
      [41, { p: 'pjtJabEnd', gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 240], [6, 0], [22, 0], [24, 280], [27, 0]],
    hits: [
      { f: 3, n: 3, box: PJT_BOX, dmg: 24, stun: 30, bstun: 10, kb: [-40, 0], stop: 4, h: 'mid', fx: 'pjtKnuckle', sfx: 'pjtKnuckle' },
      { f: 14, n: 3, box: [-120, -150, 240, 260], dmg: 24, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'high', fx: 'pjtKick', sfx: 'pjtSandal' },
      { f: 25, n: 4, box: PJT_BOX_FIN, dmg: 50, stun: 36, bstun: 16, kb: [880, -280], akb: [880, -320], stop: 10, h: 'mid', fx: 'pjtKnuckleBig', sfx: 'pjtKnuckleBig', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[3, 'pjtHandFx'], [7, 'pjtPlantFx'], [19, 'pjtDustFx'], [25, 'pjtBackhandFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, pjtFoe(O), PJT_HOLD_GAP, 520);
      if (!pjtCanHold(F, O)) return;
      if (f >= 4 && f <= 24) pjtPin(M, F, O, f, 4, 24, 'hitMid');
      pjtVault(M, F, O, f, 8, 19, 80, 150);
    },
    cancel: ['X'], cw: [31, 50],
  },
  // ================= chute parado =================
  K2: {
    name: 'Segundo Toque', s: 7, a: 4, r: 14,
    anim: [[0, 'pjtKick'], [3, { p: 'pjtKickW', gh: 0.2 }, 'o'], [7, { p: 'pjtKick2', gh: 0.5 }, 'snap'], [11, 'pjtKick2'], [16, 'pjtKickEnd', 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 280], [7, 0]],
    hits: [{ f: 7, n: 4, seg: PJT_LEG, pad: 22, dmg: 44, stun: 22, bstun: 13, kb: [300, 0], stop: 6, h: 'mid', fx: 'pjtKick', sfx: 'pjtSandal' }],
    ev: [[3, 'pjtStepFx'], [7, 'pjtFootFx']],
  },
  KC: {
    name: 'Passos Curtos', s: 3, a: 24, r: 24, multi: true,
    anim: [
      [0, 'pjtKick2'], [1, { p: 'pjtKickW', gh: 0.2 }, 'o'], [3, { p: 'pjtKick', gh: 0.6 }, 'snap'], [7, { p: 'pjtKickW', gh: 0.2 }, 'o'], [11, { p: 'pjtKick2', gh: 0.6 }, 'snap'],
      [16, { p: 'pjtKneeW', gh: 0.3 }, 'o'], [23, { p: 'pjtKneeFirm', gh: 1 }, 'snap'], [30, 'pjtKneeFirm'], [39, { p: 'pjtKickEnd', gh: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 260], [14, 200], [20, 0], [22, 340], [26, 0]],
    hits: [
      { f: 3, n: 3, box: PJT_BOX, dmg: 26, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'pjtKick', sfx: 'pjtSandal' },
      { f: 11, n: 3, box: PJT_BOX, dmg: 26, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'pjtKick', sfx: 'pjtSandal' },
      { f: 23, n: 4, box: PJT_BOX_FIN, dmg: 50, stun: 36, bstun: 16, kb: [800, -280], akb: [800, -320], stop: 10, h: 'mid', fx: 'pjtKickBig', sfx: 'pjtKnee', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[3, 'pjtFootFx'], [11, 'pjtFootFx'], [16, 'pjtStepFx'], [23, 'pjtKneeFx']],
    script: pjtFinScript(4, 22, PJT_HOLD_GAP, 'hitMid'),
    cancel: ['X'], cw: [29, 48],
  },
  // ================= chute → =================
  KF2: {
    name: 'Sobe no Apoio', s: 8, a: 4, r: 16,
    anim: [[0, 'pjtPlantKick'], [3, { p: 'pjtPlantW', gh: 0.2 }, 'o'], [8, { p: 'pjtVaultUp', fF: [80, -50], gh: 0.6 }, 'snap'], [12, { p: 'pjtVaultUp', fF: [80, -50] }], [19, 'pjtPlantW', 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [8, 0]],
    hits: [{ f: 8, n: 4, seg: PJT_LEG, pad: 24, dmg: 46, stun: 22, bstun: 13, kb: [280, 0], stop: 6, h: 'mid', fx: 'pjtKick', sfx: 'pjtSandal' }],
    ev: [[3, 'pjtPlantFx'], [8, 'pjtFootFx']],
  },
  KCF: {
    name: 'Travessia Alta', s: 3, a: 26, r: 26, multi: true,
    anim: [
      [0, 'pjtPlantKick'], [1, { p: 'pjtPlantW', gh: 0.2 }, 'o'], [3, { p: 'pjtPlantKick', gh: 0.6 }, 'snap'], [7, { p: 'pjtPlantW', gh: 0.2 }, 'o'], [11, { p: 'pjtVaultUp', fF: [80, -50], gh: 0.6 }, 'snap'],
      [16, { p: 'pjtVaultUp', gh: 0.4 }, 'o'], [22, { p: 'pjtHighCross', gh: 0.8 }, 'o'], [25, { p: 'pjtHighCross', gh: 1 }, 'snap'], [32, 'pjtHighCross'], [41, { p: 'pjtLand', gh: 0 }, 'o'], [55, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 260], [14, 200], [20, 0], [24, 380], [28, 0]],
    hits: [
      { f: 3, n: 3, box: PJT_BOX, dmg: 26, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'pjtKick', sfx: 'pjtSandal' },
      { f: 11, n: 3, box: PJT_BOX, dmg: 26, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'pjtKick', sfx: 'pjtSandal' },
      { f: 25, n: 4, box: [-10, -220, 220, 220], dmg: 56, stun: 36, bstun: 16, kb: [960, -260], akb: [960, -300], wb: true, stop: 10, h: 'mid', fx: 'pjtKickBig', sfx: 'pjtKnee', big: 2 },
    ],
    noPush: [4, 25],
    ev: [[3, 'pjtFootFx'], [11, 'pjtFootFx'], [16, 'pjtPlantFx'], [25, 'pjtHighCrossFx']],
    script: pjtFinScript(4, 24, PJT_HOLD_GAP, 'hitMid'),
    cancel: ['X'], cw: [31, 52],
  },
  // ================= chute ↓ =================
  KD2: {
    name: 'Toque na Canela', s: 8, a: 5, r: 16,
    anim: [[0, 'pjtSweepK'], [3, { p: 'pjtSweepKW', gh: 0.2 }, 'o'], [8, { p: 'pjtShin', gh: 0.5 }, 'snap'], [13, 'pjtShin'], [20, 'pjtSweepKW', 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [8, 0]],
    hits: [{ f: 8, n: 5, seg: PJT_LEG, pad: 22, dmg: 42, stun: 22, bstun: 12, kb: [160, 0], stop: 6, h: 'low', fx: 'pjtSweep', sfx: 'pjtSweep' }],
    ev: [[3, 'pjtDustFx'], [8, 'pjtLeafFx']],
  },
  KCD: {
    name: 'Folhas Caídas', s: 3, a: 24, r: 26, multi: true,
    anim: [
      [0, 'pjtShin'], [1, { p: 'pjtSweepKW', gh: 0.2 }, 'o'], [3, { p: 'pjtShin', gh: 0.6 }, 'snap'], [7, { p: 'pjtSweepKW', turn: 0.4, gh: 0.3 }, 'o'], [11, { p: 'pjtLeafSpin', gh: 0.8 }, 'snap'],
      [15, { p: 'pjtLeafSpin', turn: 1.6 }, 'o'], [17, { p: 'pjtKneeW', turn: 2, gh: 0.2 }, 'o'], [18, { p: 'pjtKneeW', turn: 0 }, 'h'], [20, { p: 'pjtHeelUp', gh: 0.6 }, 'o'], [23, { p: 'pjtHeelDown', gh: 1 }, 'snap'],
      [30, 'pjtHeelDown'], [40, { p: 'pjtKickEnd', gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 240], [14, 160], [20, 0]],
    hits: [
      { f: 3, n: 3, box: PJT_BOX_LOW, dmg: 24, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'low', fx: 'pjtSweep', sfx: 'pjtSweep' },
      { f: 11, n: 3, box: PJT_BOX_LOW, dmg: 26, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'pjtSweep', sfx: 'pjtSweep' },
      { f: 23, n: 4, box: [-10, -200, 200, 200], dmg: 52, stun: 36, bstun: 16, kb: [180, 700], akb: [160, 860], gb: true, stop: 10, h: 'high', fx: 'pjtKickBig', sfx: 'pjtStone', big: 2 },
    ],
    noPush: [4, 22],
    ev: [[3, 'pjtLeafFx'], [11, 'pjtLeafSpinFx'], [20, 'pjtLiftFx'], [23, 'pjtHeelFx']],
    script: pjtFinScript(4, 22, PJT_HOLD_GAP, 'hitLow'),
    cancel: ['X'], cw: [29, 50],
  },
  // ================= chute ↑ =================
  KU2: {
    name: 'Pé Ascendente', s: 8, a: 5, r: 18,
    anim: [[0, 'pjtKnee'], [3, { p: 'pjtKneeW', gh: 0.2 }, 'o'], [8, { p: 'pjtFootUp', gh: 0.6 }, 'snap'], [13, 'pjtFootUp'], [20, { p: 'pjtKickEnd', gh: 0 }, 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [8, 0]],
    hits: [{ f: 8, n: 5, seg: PJT_LEG, pad: 24, dmg: 46, stun: 24, bstun: 13, kb: [100, 0], akb: [80, -420], stop: 6, h: 'mid', fx: 'pjtUp', sfx: 'pjtSandal' }],
    ev: [[3, 'pjtStepFx'], [8, 'pjtFootFx']],
  },
  KCU: {
    name: 'Cume', s: 3, a: 26, r: 26, multi: true,
    anim: [
      [0, 'pjtFootUp'], [1, { p: 'pjtKneeW', gh: 0.2 }, 'o'], [3, { p: 'pjtKnee', gh: 0.6 }, 'snap'], [7, { p: 'pjtKneeW', gh: 0.2 }, 'o'], [11, { p: 'pjtFootUp', gh: 0.6 }, 'snap'],
      [16, { p: 'pjtCrouch', gh: 0.3 }, 'o'], [20, { p: 'pjtRise', gh: 0.6 }, 'o'], [24, { p: 'pjtHalfMoon', gh: 1 }, 'snap'], [31, { p: 'pjtHalfMoon', rot: -80 }], [40, { p: 'pjtFall', rot: 0, gh: 0 }, 'o'], [55, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 240], [14, 160], [18, 0]],
    hits: [
      { f: 3, n: 3, box: PJT_BOX, dmg: 24, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'pjtKick', sfx: 'pjtSandal' },
      { f: 11, n: 3, box: PJT_BOX, dmg: 26, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'pjtUp', sfx: 'pjtSandal' },
      { f: 24, n: 5, box: [-20, -300, 200, 300], dmg: 52, stun: 40, bstun: 16, kb: [120, -1100], akb: [120, -1080], stop: 10, h: 'mid', fx: 'pjtKickBig', sfx: 'pjtKnee', big: 2 },
    ],
    noPush: [4, 23],
    ev: [[3, 'pjtFootFx'], [11, 'pjtFootFx'], [16, 'pjtDustFx'], [24, 'pjtHalfMoonFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, pjtFoe(O), PJT_HOLD_GAP, 520);
      if (f === 20) F.vy = -620;
      if (!pjtCanHold(F, O)) return;
      if (f >= 4 && f <= 23) pjtPin(M, F, O, f, 4, 23, 'hitMid');
    },
    cancel: ['X'], cw: [33, 52],
  },
  // ================= chute ← =================
  KB2: {
    name: 'Passo Preso', s: 8, a: 4, r: 16,
    anim: [[0, 'pjtCoil'], [3, { p: 'pjtCoilW', gh: 0.2 }, 'o'], [8, { p: 'pjtTrap', gh: 0.5 }, 'snap'], [12, 'pjtTrap'], [19, 'pjtKickEnd', 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [2, 380], [8, 0]],
    hits: [{ f: 8, n: 4, seg: PJT_LEG, pad: 24, dmg: 44, stun: 23, bstun: 13, kb: [-120, 0], stop: 6, h: 'low', fx: 'pjtSweep', sfx: 'pjtSandal' }],
    ev: [[3, 'pjtStepFx'], [8, 'pjtFootFx']],
  },
  KCB: {
    name: 'Eco do Vale', s: 3, a: 26, r: 26, multi: true,
    anim: [
      [0, 'pjtTrap'], [1, { p: 'pjtCoilW', gh: 0.2 }, 'o'], [3, { p: 'pjtTrap', gh: 0.6 }, 'snap'], [7, { p: 'pjtCoilW', gh: 0.2 }, 'o'], [11, { p: 'pjtCoil', gh: 0.6 }, 'snap'],
      [16, { p: 'pjtCoilW', hip: [-20, -86], gh: 0.3 }, 'o'], [22, { p: 'pjtCoilW', hip: [-24, -84] }, 'sine'], [25, { p: 'pjtEchoKick', gh: 1 }, 'snap'], [32, 'pjtEchoKick'], [41, { p: 'pjtKickEnd', gh: 0 }, 'o'], [55, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 240], [14, 160], [18, 0], [24, 300], [28, 0]],
    hits: [
      { f: 3, n: 3, box: PJT_BOX_LOW, dmg: 24, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'low', fx: 'pjtSweep', sfx: 'pjtSandal' },
      { f: 11, n: 3, box: PJT_BOX, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'pjtKick', sfx: 'pjtSandal' },
      { f: 25, n: 4, box: [-10, -180, 240, 180], dmg: 56, stun: 36, bstun: 16, kb: [1040, -260], akb: [1040, -300], stop: 10, h: 'mid', fx: 'pjtKickBig', sfx: 'pjtKnee', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[3, 'pjtFootFx'], [11, 'pjtFootFx'], [16, 'pjtStepFx'], [25, 'pjtEchoFx']],
    script: pjtFinScript(4, 24, PJT_HOLD_GAP, 'hitMid'),
    cancel: ['X'], cw: [31, 52],
  },
});
