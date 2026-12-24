// Golpes da Vívia (dados) — os combos de direção do leve (Raiz que Persegue, Erva Daninha, Girassol, Volta da Trepadeira)
// e os cinco do chute (Dança das Estações, Semente no Calcanhar, Raiz Profunda, Copa ao Vento, Sementeira Reversa). Os
// do chute terminam plantando uma semente onde o rival estava. O neutro do leve (Ciranda dos Galhos) fica em vivia-plus.js.
'use strict';

// salta por cima do rival num arco: de f0 a f1, até `gap` do outro lado; na chegada vira para ele
function vivVault(M, F, O, f, f0, f1, gap, peak) {
  if (f < f0 || f > f1) return;
  if (f === f0 || F.vivVf !== f - 1) {
    F.vivVx0 = F.x;
    const Q = vivFoe(O);
    F.vivVtx = clamp(Q.x + vivSide(Q.x - F.x, F.face) * gap, -vivLim(), vivLim());
    emit(M, 'mvfx', F, { name: 'vivVaultFx', o: { x0: F.x, x1: F.vivVtx }, mv: F.mv });
  }
  F.vivVf = f;
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  vivGoTo(F, lerp(F.vivVx0, F.vivVtx, Ease.sine(u)), -peak * 4 * u * (1 - u));
  if (f === f1) F.face = vivSide(vivFoe(O).x - F.x, -F.face);
}
// a trepadeira joga o rival por cima dela, num arco, até `gap` do outro lado (de f0 a f1); depois ela vira para ele
function vivSwingOver(M, F, O, f, f0, f1, gap, peak) {
  if (f < f0 || f > f1 || !vivCanHold(F, O)) return;
  if (f === f0 || F.vivSf !== f - 1) { F.vivSx0 = vivFoe(O).x; F.vivStx = clamp(F.x - F.face * gap, -vivLim(), vivLim()); }
  F.vivSf = f;
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  vivHoldAt(O, lerp(F.vivSx0, F.vivStx, Ease.sine(u)), -40 - peak * 4 * u * (1 - u), 0.6, 'cineSpin');
  if (f === f1) F.face = vivSide(F.vivStx - F.x, -F.face);
}
// o fim dos combos do chute: a semente cai onde o rival estava
function vivComboPlant(M, F, O) {
  if (F.connected) vivPlant(M, F, vivFoe(O).x, null, 'kc');
}

Object.assign(VIV_DEF.poses, vivPoses({
  vivRootStab: { hip: [14, -60], ln: 30, hd: -8, hF: [64, 24], hB: [-24, 16], fF: [62, 0], fB: [-40, 0], glow: 0.8, aux: 1 },
  vivRootStab2: { hip: [16, -58], ln: 30, hd: -8, hF: [-10, 20], hB: [62, 26], fF: [62, 0], fB: [-40, 0], glow: 0.8, aux: 1 },
  vivBranchThrust: { hip: [26, -72], ln: 26, hd: -10, hF: [66, -18], hB: [-30, 6], fF: [76, 0], fB: [-44, -8], glow: 1, aux: 1 },
  vivRisePalm: { hip: [8, -88], ln: -6, hd: -18, hF: [40, -60], hB: [-20, 4], fF: [44, 0], fB: [-34, -6], glow: 1, aux: 1 },
  vivSunSpin: { hip: [6, -90], ln: -4, hd: -16, hF: [56, -40], hB: [-50, -36], fF: [30, -10], fB: [-30, 0], glow: 1, aux: 1, rot: 20 },
  vivSunSmash: { hip: [12, -80], ln: 26, hd: -6, hF: [60, 12], hB: [52, 20], fF: [52, 0], fB: [-40, -4], glow: 1, aux: 1 },
  vivPullOver: { hip: [-8, -84], ln: -20, hd: 18, hF: [-10, -62], hB: [-26, -56], fF: [30, 0], fB: [-40, 0], glow: 0.8, aux: 1 },
  vivSpinKick: { hip: [6, -88], ln: -20, hd: 6, hF: [20, -26], hB: [-36, -8], fF: [84, -96], fB: [-22, 0], aux: 1, glow: 0.6 },
  vivSeasonKick: { hip: [12, -90], ln: -26, hd: 6, hF: [24, -30], hB: [-40, -12], fF: [96, -110], fB: [-24, 0], aux: 1, glow: 1 },
  vivHeelDropUp: { hip: [4, -92], ln: -10, hd: 4, hF: [20, -30], hB: [-30, -20], fF: [40, -190], fB: [-20, 0], aux: 1 },
  vivHeelDrop: { hip: [10, -80], ln: 20, hd: -8, hF: [30, 0], hB: [-34, 6], fF: [70, -20], fB: [-30, 0], aux: 1, glow: 1 },
  vivRootKick: { hip: [8, -48], ln: 34, hd: -10, hF: [30, 30], hB: [-24, 14], fF: [-26, 0], fB: [92, -12], aux: 1, glow: 0.8 },
  vivRootRise: { hip: [6, -94], ln: -22, hd: 4, hF: [24, -40], hB: [-34, -20], fF: [44, -150], fB: [-20, 0], aux: 1, glow: 1 },
  vivVaultUp: { hip: [0, -110], ln: 30, hd: -10, hF: [30, -40], hB: [-20, -40], fF: [20, -70], fB: [-20, -60], aux: 1 },
  vivVaultKick: { hip: [0, -110], ln: 40, hd: -14, hF: [26, -30], hB: [-26, -30], fF: [40, -40], fB: [-30, -80], aux: 1, glow: 0.8, rot: -30 },
  vivLandPalm: { hip: [10, -46], ln: 36, hd: 6, hF: [60, 40], hB: [-10, 22], fF: [46, 0], fB: [-36, 0], glow: 1, aux: 1 },
}));

// atalho dos acertos de combo (caixa fixa, empurrão zero: o rival fica onde a Vívia o segura)
const vivCH = (f, dmg, h, fx, sfx, box, o) => Object.assign({ f, n: 3, box: box || VIV_BOX, dmg, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h, fx, sfx }, o);

Object.assign(MOVES.vivia, {
  // ================= leve =================
  LCF: {
    name: 'Raiz que Persegue', s: 3, a: 36, r: 22, multi: true,
    anim: [
      [0, 'vivStep2'], [1, { p: 'vivPalmW' }, 'o'], [3, { p: 'vivPalm' }, 'snap'], [6, { p: 'vivCrossW' }, 'o'], [9, { p: 'vivCross' }, 'snap'],
      [13, { p: 'vivSowW' }, 'o'], [16, { p: 'vivRootStab' }, 'snap'], [20, { p: 'vivSowW' }, 'o'], [24, { p: 'vivRootStab2' }, 'snap'],
      [30, { p: 'vivStepW' }, 'o'], [36, { p: 'vivBranchThrust' }, 'snap'], [42, 'vivBranchThrust'], [50, { p: 'vivStepEnd' }, 'o'], [61, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 280], [5, 0], [12, 260], [28, 260], [30, 0], [34, 600], [38, 0]],
    hits: [
      vivCH(3, 22, 'mid', 'vivLeaf', 'vivSnap'), vivCH(9, 22, 'mid', 'vivLeaf', 'vivSnap'),
      vivCH(16, 24, 'low', 'vivRoot', 'vivRustle', VIV_BOX_LOW), vivCH(24, 24, 'low', 'vivRoot', 'vivRustle', VIV_BOX_LOW),
      { f: 36, n: 4, box: VIV_BOX_FIN, dmg: 36, stun: 34, bstun: 16, kb: [940, -300], akb: [940, -320], wb: true, stop: 10, h: 'mid', fx: 'vivBark', sfx: 'vivWood', big: 2 },
    ],
    noPush: [4, 35],
    ev: [[3, 'vivPalmFx'], [9, 'vivPalmFx'], [16, 'vivRootFx'], [24, 'vivRootFx'], [36, 'vivBranchFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, vivFoe(O), 80, 520);
      if (!vivCanHold(F, O)) return;
      if (f >= 4 && f <= 11) vivPin(M, F, O, f, 4, 11, 'hitMid');
      if (f >= 12 && f <= 35) vivCarryAhead(F, O, 84, 0.5);
    },
    cancel: ['X'], cw: [40, 56],
  },
  LCD: {
    name: 'Erva Daninha', s: 3, a: 32, r: 24, multi: true,
    anim: [
      [0, 'vivLow2'], [1, { p: 'vivLowW' }, 'o'], [3, { p: 'vivLow' }, 'snap'], [6, { p: 'vivLowW' }, 'o'], [8, { p: 'vivLow2' }, 'snap'],
      [11, { p: 'vivSweepW' }, 'o'], [14, { p: 'vivSweep' }, 'snap'], [17, { p: 'vivSweepW' }, 'o'], [20, { p: 'vivSweep2' }, 'snap'],
      [26, { p: 'vivTrunkW' }, 'o'], [32, { p: 'vivRisePalm' }, 'snap'], [38, 'vivRisePalm'], [46, { p: 'vivRainW' }, 'o'], [59, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 240], [5, 0], [30, 0], [32, 300], [35, 0]],
    hits: [
      vivCH(3, 20, 'low', 'vivLeaf', 'vivSnap', VIV_BOX_LOW), vivCH(8, 20, 'low', 'vivLeaf', 'vivSnap', VIV_BOX_LOW),
      vivCH(14, 22, 'low', 'vivRoot', 'vivRustle', VIV_BOX_LOW), vivCH(20, 22, 'low', 'vivRoot', 'vivRustle', VIV_BOX_LOW),
      { f: 32, n: 4, box: [0, -230, 170, 230], dmg: 40, stun: 40, bstun: 16, kb: [260, -1150], akb: [260, -1150], stop: 10, h: 'mid', fx: 'vivBloom', sfx: 'vivRustle', big: 2 },
    ],
    noPush: [4, 31],
    ev: [[3, 'vivSweepFx'], [8, 'vivSweepFx'], [14, 'vivRootFx'], [20, 'vivRootFx'], [32, 'vivBloomFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, vivFoe(O), 76, 520);
      if (vivCanHold(F, O) && f >= 4 && f <= 31) vivPin(M, F, O, f, 4, 31, 'hitLow');
    },
    cancel: ['X'], cw: [36, 54],
  },
  LCU: {
    name: 'Girassol', s: 3, a: 36, r: 22, multi: true,
    anim: [
      [0, 'vivRise2'], [1, { p: 'vivRiseW' }, 'o'], [3, { p: 'vivRise1' }, 'snap'], [6, { p: 'vivRiseW' }, 'o'], [9, { p: 'vivRise2' }, 'snap'],
      [13, { p: 'vivBloom' }, 'o'], [18, { p: 'vivBloomTop' }, 'snap'], [22, { p: 'vivSunSpin' }, 'o'], [26, { p: 'vivBloomTop' }, 'snap'],
      [31, { p: 'vivSunSpin' }, 'i2'], [36, { p: 'vivSunSmash' }, 'snap'], [42, 'vivSunSmash'], [50, { p: 'vivPalmEnd' }, 'o'], [61, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 220], [5, 0]],
    hits: [
      vivCH(3, 22, 'mid', 'vivLeaf', 'vivSnap'), vivCH(9, 22, 'mid', 'vivLeaf', 'vivSnap'),
      vivCH(18, 24, 'high', 'vivBloom', 'vivRustle', [0, -260, 170, 200], { akb: [0, -10] }), vivCH(26, 24, 'high', 'vivBloom', 'vivRustle', [0, -260, 170, 200], { akb: [0, -10] }),
      { f: 36, n: 4, box: [0, -240, 200, 240], dmg: 34, stun: 34, bstun: 16, kb: [760, 420], akb: [760, 480], gb: true, stop: 10, h: 'high', fx: 'vivBloom', sfx: 'vivBell', big: 2 },
    ],
    noPush: [4, 35],
    ev: [[3, 'vivPalmFx'], [9, 'vivPalmFx'], [14, 'vivSunflowerFx'], [18, 'vivBloomFx'], [26, 'vivBloomFx'], [36, 'vivSunflowerFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, vivFoe(O), 80, 520);
      if (!vivCanHold(F, O)) return;
      if (f >= 4 && f <= 11) vivPin(M, F, O, f, 4, 11, 'hitMid');
      // a haste do girassol ergue o rival até o alto da copa
      if (f >= 12 && f <= 35) vivHoldAt(O, F.x + F.face * 76, f < 18 ? -60 - (f - 12) * 12 : -150, 0.45, 'vivBound');
    },
    cancel: ['X'], cw: [40, 56],
  },
  LCB: {
    name: 'Volta da Trepadeira', s: 3, a: 36, r: 22, multi: true,
    anim: [
      [0, 'vivWhip2'], [1, { p: 'vivWhipW' }, 'o'], [3, { p: 'vivWhip' }, 'snap'], [6, { p: 'vivWhipW' }, 'o'], [9, { p: 'vivWhip2' }, 'snap'],
      [13, { p: 'vivLassoW' }, 'o'], [16, { p: 'vivLasso' }, 'snap'], [20, { p: 'vivPullOver' }, 'o'], [28, { p: 'vivPullOver', turn: 0.5 }, 'sine'],
      [31, { p: 'vivShoveW', turn: 1 }, 'o'], [36, { p: 'vivShove', turn: 1 }, 'snap'], [42, { p: 'vivShove', turn: 1 }], [50, { p: 'vivShoveEnd', turn: 0.4 }, 'o'], [61, { p: 'ready', turn: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 200], [5, 0], [34, 0], [36, 360], [39, 0]],
    hits: [
      vivCH(3, 22, 'high', 'vivVine', 'vivWhip', VIV_HAIR_BOX), vivCH(9, 22, 'high', 'vivVine', 'vivWhip', VIV_HAIR_BOX),
      vivCH(16, 24, 'mid', 'vivVine', 'vivWhip', [-40, -200, 220, 200]), vivCH(24, 24, 'high', 'vivVine', 'vivWhip', [-200, -300, 400, 300], { akb: [0, -10] }),
      { f: 36, n: 4, box: VIV_BOX_FIN, dmg: 36, stun: 34, bstun: 16, kb: [920, -300], akb: [920, -320], wb: true, stop: 10, h: 'mid', fx: 'vivBark', sfx: 'vivWood', big: 2 },
    ],
    noPush: [4, 35],
    ev: [[3, 'vivHairFx'], [9, 'vivHairFx'], [16, 'vivHairFx'], [20, 'vivSeasonFx'], [36, 'vivShoveFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, vivFoe(O), 90, 520);
      if (!vivCanHold(F, O)) return;
      if (f >= 4 && f <= 19) vivPin(M, F, O, f, 4, 19, 'hitMid');
      vivSwingOver(M, F, O, f, 20, 31, 80, 170);
      if (f >= 32 && f <= 35) vivPin(M, F, O, f, 32, 35, 'hitMid');
    },
    cancel: ['X'], cw: [40, 56],
  },

  // ================= chute =================
  KC: {
    name: 'Dança das Estações', s: 3, a: 34, r: 24, multi: true,
    anim: [
      [0, 'vivHeel'], [1, { p: 'vivKickW' }, 'o'], [3, { p: 'vivKick' }, 'snap'], [6, { p: 'vivKickW' }, 'o'], [9, { p: 'vivHeel' }, 'snap'],
      [13, { p: 'vivUpKickW' }, 'o'], [16, { p: 'vivSpinKick' }, 'snap'], [19, { p: 'vivSweepW' }, 'o'], [23, { p: 'vivSweep2' }, 'snap'],
      [28, { p: 'vivUpKickW' }, 'o'], [34, { p: 'vivSeasonKick' }, 'snap'], [40, 'vivSeasonKick'], [48, { p: 'vivKickEnd' }, 'o'], [61, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 260], [5, 0], [32, 0], [34, 320], [37, 0]],
    hits: [
      vivCH(3, 24, 'mid', 'vivLeaf', 'vivThud'), vivCH(9, 24, 'mid', 'vivLeaf', 'vivThud'),
      vivCH(16, 26, 'high', 'vivBloom', 'vivRustle'), vivCH(23, 26, 'low', 'vivLeaf', 'vivRustle', VIV_BOX_LOW),
      { f: 34, n: 4, box: VIV_BOX_FIN, dmg: 38, stun: 34, bstun: 16, kb: [960, -320], akb: [960, -340], wb: true, stop: 10, h: 'mid', fx: 'vivBark', sfx: 'vivWood', big: 2 },
    ],
    noPush: [4, 33],
    ev: [[3, 'vivKickFx'], [9, 'vivKickFx'], [16, 'vivSeasonFx'], [23, 'vivSweepFx'], [34, 'vivSeasonFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, vivFoe(O), 80, 520);
      if (f === 35) vivComboPlant(M, F, O);
      if (vivCanHold(F, O) && f >= 4 && f <= 33) vivPin(M, F, O, f, 4, 33, 'hitMid');
    },
    cancel: ['X'], cw: [38, 56],
  },
  KCF: {
    name: 'Semente no Calcanhar', s: 3, a: 38, r: 22, multi: true,
    anim: [
      [0, 'vivKnee'], [1, { p: 'vivHopKickW' }, 'o'], [3, { p: 'vivSoleKick' }, 'snap'], [6, { p: 'vivHopKickW' }, 'o'], [9, { p: 'vivKnee' }, 'snap'],
      [13, { p: 'vivKickW' }, 'o'], [17, { p: 'vivKick' }, 'snap'], [21, { p: 'vivKickW' }, 'o'], [26, { p: 'vivHeel' }, 'snap'],
      [31, { p: 'vivHeelDropUp' }, 'o'], [38, { p: 'vivHeelDrop' }, 'snap'], [44, 'vivHeelDrop'], [52, { p: 'vivKickEnd' }, 'o'], [63, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 300], [6, 0], [12, 200], [28, 200], [30, 0]],
    hits: [
      vivCH(3, 24, 'mid', 'vivLeaf', 'vivThud'), vivCH(9, 24, 'mid', 'vivBark', 'vivThud'),
      vivCH(17, 26, 'mid', 'vivLeaf', 'vivThud'), vivCH(26, 26, 'mid', 'vivLeaf', 'vivThud'),
      { f: 38, n: 4, box: [0, -220, 180, 220], dmg: 40, stun: 36, bstun: 16, kb: [520, 700], akb: [520, 760], gb: true, stop: 10, h: 'high', fx: 'vivRoot', sfx: 'vivWood', big: 2 },
    ],
    noPush: [4, 37],
    ev: [[3, 'vivKickFx'], [9, 'vivKickFx'], [17, 'vivKickFx'], [26, 'vivKickFx'], [31, 'vivSeedFx'], [38, 'vivRootFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, vivFoe(O), 80, 540);
      if (f === 39) vivComboPlant(M, F, O);
      if (!vivCanHold(F, O)) return;
      if (f >= 4 && f <= 11) vivPin(M, F, O, f, 4, 11, 'hitMid');
      if (f >= 12 && f <= 37) vivCarryAhead(F, O, 80, 0.5);
    },
    cancel: ['X'], cw: [42, 58],
  },
  KCD: {
    name: 'Raiz Profunda', s: 3, a: 34, r: 24, multi: true,
    anim: [
      [0, 'vivSweep2'], [1, { p: 'vivSweepW' }, 'o'], [3, { p: 'vivSweep' }, 'snap'], [6, { p: 'vivSweepW' }, 'o'], [9, { p: 'vivSweep2' }, 'snap'],
      [13, { p: 'vivSowW' }, 'o'], [16, { p: 'vivRootKick' }, 'snap'], [19, { p: 'vivSowW' }, 'o'], [23, { p: 'vivLandPalm' }, 'snap'],
      [28, { p: 'vivTrunkW' }, 'o'], [34, { p: 'vivRootRise' }, 'snap'], [40, 'vivRootRise'], [48, { p: 'vivKickEnd' }, 'o'], [61, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 240], [5, 0], [32, 0], [34, 200], [37, 0]],
    hits: [
      vivCH(3, 24, 'low', 'vivLeaf', 'vivRustle', VIV_BOX_LOW), vivCH(9, 24, 'low', 'vivLeaf', 'vivRustle', VIV_BOX_LOW),
      vivCH(16, 26, 'low', 'vivRoot', 'vivRustle', VIV_BOX_LOW), vivCH(23, 26, 'low', 'vivRoot', 'vivWood', VIV_BOX_LOW),
      { f: 34, n: 4, box: [0, -240, 170, 240], dmg: 36, stun: 40, bstun: 16, kb: [220, -1180], akb: [220, -1180], stop: 10, h: 'mid', fx: 'vivRoot', sfx: 'vivWood', big: 2 },
    ],
    noPush: [4, 33],
    ev: [[3, 'vivSweepFx'], [9, 'vivSweepFx'], [16, 'vivRootFx'], [23, 'vivRootFx'], [34, 'vivTrunkFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, vivFoe(O), 76, 520);
      if (f === 35) vivComboPlant(M, F, O);
      if (vivCanHold(F, O) && f >= 4 && f <= 33) vivPin(M, F, O, f, 4, 33, 'hitLow');
    },
    cancel: ['X'], cw: [38, 56],
  },
  KCU: {
    name: 'Copa ao Vento', s: 3, a: 38, r: 22, multi: true,
    anim: [
      [0, 'vivUpKick2'], [1, { p: 'vivUpKickW' }, 'o'], [3, { p: 'vivUpKick' }, 'snap'], [6, { p: 'vivUpKickW' }, 'o'], [9, { p: 'vivUpKick2' }, 'snap'],
      [13, { p: 'vivUpKickW' }, 'o'], [17, { p: 'vivSpinKick' }, 'snap'], [21, { p: 'vivUpKickW' }, 'o'], [26, { p: 'vivUpKick' }, 'snap'],
      [31, { p: 'vivSunSpin' }, 'i2'], [38, { p: 'vivSeasonKick' }, 'snap'], [44, 'vivSeasonKick'], [52, { p: 'vivKickEnd' }, 'o'], [63, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 220], [5, 0]],
    hits: [
      vivCH(3, 24, 'mid', 'vivLeaf', 'vivThud'), vivCH(9, 24, 'mid', 'vivLeaf', 'vivThud'),
      vivCH(17, 26, 'high', 'vivBloom', 'vivRustle', [0, -260, 170, 220], { akb: [0, -10] }), vivCH(26, 26, 'high', 'vivBloom', 'vivRustle', [0, -260, 170, 220], { akb: [0, -10] }),
      { f: 38, n: 4, box: [0, -260, 200, 260], dmg: 38, stun: 34, bstun: 16, kb: [900, -420], akb: [900, -460], wb: true, stop: 10, h: 'high', fx: 'vivBloom', sfx: 'vivBell', big: 2 },
    ],
    noPush: [4, 37],
    ev: [[3, 'vivKickFx'], [9, 'vivKickFx'], [17, 'vivSeasonFx'], [26, 'vivKickFx'], [38, 'vivSeasonFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, vivFoe(O), 80, 520);
      if (f === 39) vivComboPlant(M, F, O);
      if (!vivCanHold(F, O)) return;
      if (f >= 4 && f <= 9) vivPin(M, F, O, f, 4, 9, 'hitMid');
      // o vento da copa segura o rival no alto
      if (f >= 10 && f <= 37) vivHoldAt(O, F.x + F.face * 80, f < 16 ? -40 - (f - 10) * 16 : -140, 0.45, 'airHit');
    },
    cancel: ['X'], cw: [42, 58],
  },
  KCB: {
    name: 'Sementeira Reversa', s: 3, a: 38, r: 22, multi: true,
    anim: [
      [0, { p: 'vivBackKick2', turn: 0 }], [1, { p: 'vivBackKickW' }, 'o'], [3, { p: 'vivBackKick' }, 'snap'], [6, { p: 'vivBackKickW' }, 'o'], [9, { p: 'vivBackKick2' }, 'snap'],
      [13, { p: 'vivCrouch' }, 'o'], [16, { p: 'vivVaultUp' }, 'o'], [19, { p: 'vivVaultKick' }, 'snap'], [24, { p: 'vivVaultUp' }, 'o'],
      [27, { p: 'vivLandPalm' }, 'snap'], [31, { p: 'vivSowW' }, 'o'], [38, { p: 'vivRootKick' }, 'snap'], [44, 'vivRootKick'], [52, { p: 'vivSweepW' }, 'o'], [63, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 240], [5, 0], [36, 0], [38, 300], [41, 0]],
    hits: [
      vivCH(3, 24, 'mid', 'vivBark', 'vivThud'), vivCH(9, 24, 'mid', 'vivBark', 'vivThud'),
      vivCH(19, 26, 'high', 'vivLeaf', 'vivThud', [-130, -120, 260, 330], { akb: [0, -10] }),
      vivCH(27, 26, 'low', 'vivRoot', 'vivRustle', [-60, -120, 210, 120]),
      { f: 38, n: 4, box: VIV_BOX_FIN, dmg: 40, stun: 36, bstun: 16, kb: [980, -320], akb: [980, -340], wb: true, stop: 10, h: 'mid', fx: 'vivRoot', sfx: 'vivWood', big: 2 },
    ],
    noPush: [4, 37],
    ev: [[3, 'vivKickFx'], [9, 'vivKickFx'], [16, 'vivSeasonFx'], [27, 'vivSowFx'], [38, 'vivRootFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, vivFoe(O), 76, 520);
      if (f === 39) vivComboPlant(M, F, O);
      if (!vivCanHold(F, O)) return;
      if (f >= 4 && f <= 37) vivPin(M, F, O, f, 4, 37, 'hitMid');
      vivVault(M, F, O, f, 13, 26, 80, 210);
    },
    cancel: ['X'], cw: [42, 58],
  },
});
