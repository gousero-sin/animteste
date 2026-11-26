// Sequências de leve e de chute (etapas 2 e os 9 combos fluidos direcionais/chute, cada um com coreografia e peça
// pirotécnica única!) de Hanabi, a Artífice da Pólvora, e o cadastro final de CHAR_DEFS.pavio na última linha.
'use strict';

function pavShove(F, O, dx) {
  const lim = pavLim();
  O.x = clamp(O.x + F.face * dx, -lim, lim);
  O.vx = 0;
}

// Estrela acrobática / salto por cima da Roda Catarina Gigante (Salto de Fumaça)
function pavVault(M, F, O, f, f0, f1, gap, apexH) {
  if (f < f0 || f > f1) return;
  const fresh = f === f0 || (F.pavVf !== f - 1 && F.pavVf !== f);
  F.pavVf = f;
  if (fresh) {
    const side = sgn(O.x - F.x) || F.face, lim = pavLim();
    F.pavVx0 = F.x; F.pavVy0 = F.y;
    F.pavVx1 = clamp(O.x + side * gap, -lim, lim);
  }
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  pavGoTo(F, lerp(F.pavVx0, F.pavVx1, Ease.io(u)), lerp(F.pavVy0, 0, u) - Math.sin(Math.PI * u) * apexH);
  F.noPush = 1;
  if (f === f1) { F.vx = 0; F.vy = 0; F.y = 0; F.noPush = 0; }
  void M;
}

function pavCarryFresh(F, f, f0, f1) { return f >= f0 && f <= f1 && (f === f0 || (F.pavCf !== f - 1 && F.pavCf !== f)); }
function pavCarry(F, O, f, f0, f1, y1, dx, dy, ease) {
  if (f < f0 || f > f1) return;
  if (pavCarryFresh(F, f, f0, f1)) { F.pavCy0 = F.y; F.pavCx0 = F.x; }
  F.pavCf = f;
  const u = (Ease[ease || 'o'])((f - f0 + 1) / (f1 - f0 + 1));
  pavGoTo(F, F.pavCx0, lerp(F.pavCy0, y1, u));
  pavHoldAt(O, F.x + F.face * dx, F.y + dy, 0.6, 'pavSwept');
}

Object.assign(PAV_DEF.poses, pavPoses({
  // Etapas 2 refinadas
  pavLf2: { hip: [28, -62], ln: 32, hd: -16, hF: [56, -6], hB: [-26, 12], fF: [70, 0], fB: [-36, -8], sa: 6, sg: 26, aux: 0.9 },
  pavLd2: { hip: [18, -44], ln: 44, hd: -14, hF: [50, 32], hB: [-22, 12], fF: [64, 0], fB: [-44, 0], sa: 18, sg: 26, aux: 0.8 },
  pavLu2: { hip: [0, -92], ln: -10, hd: -18, hF: [46, -38], hB: [-28, -6], fF: [22, -40], fB: [-14, -20], sa: -46, sg: 28, aux: 1 },
  pavLb2: { hip: [18, -68], ln: 22, hd: -10, hF: [56, -10], hB: [-24, 14], fF: [54, 0], fB: [-36, -4], sa: 0, sg: 26, aux: 1 },
  pavK2: { hip: [14, -86], ln: -4, hd: -6, hF: [28, -10], hB: [-28, 6], fF: [-18, 0], fB: [76, -44], sa: 154, sg: 34, aux: 0.7 },
  pavKf2: { hip: [10, -96], ln: -24, hd: 4, hF: [18, 8], hB: [-34, -2], fF: [92, -60], fB: [34, -38], sa: 162, sg: 34, aux: 1 },
  pavKd2: { hip: [6, -68], ln: -12, hd: -6, hF: [22, 16], hB: [-32, 6], fF: [88, -32], fB: [-24, 0], sa: 152, sg: 34, aux: 0.8 },
  pavKu2: { hip: [0, -92], ln: -24, hd: -12, hF: [22, -20], hB: [-28, 8], fF: [64, -82], fB: [-8, -20], sa: -40, sg: 32, aux: 1 },
  pavKb2: { hip: [-10, -86], ln: 30, hd: 12, hF: [18, 14], hB: [-12, 18], fF: [24, 0], fB: [-94, -74], sa: 156, sg: 34, aux: 1 },

  // Combos fluidos acrobáticos
  pavTrailRun: { hip: [24, -60], ln: 38, hd: -18, hF: [56, 4], hB: [22, 12], fF: [64, 0], fB: [-42, -8], sa: 2, sg: 26, sb: 8, glow: 0.8, aux: 0.9 },
  pavTrailAlt: { hip: [24, -62], ln: 34, hd: -16, hF: [48, -14], hB: [16, -2], fF: [36, -8], fB: [-40, 0], sa: -14, sg: 26, sb: 8, glow: 0.9, aux: 1 },
  pavPopLowA: { hip: [12, -46], ln: 44, hd: -8, hF: [48, 38], hB: [-22, 16], fF: [54, 0], fB: [-42, 0], sa: 26, sg: 28, glow: 0.7, aux: 0.8 },
  pavPopLowB: { hip: [14, -48], ln: 40, hd: -10, hF: [-18, 22], hB: [50, 36], fF: [56, 0], fB: [-42, 0], sa: 148, sg: 34, glow: 0.8, aux: 0.9 },
  pavRocketUp: { hip: [0, -94], ln: 4, hd: -24, hF: [28, -48], hB: [12, -38], fF: [8, -26], fB: [-8, -14], sa: 88, sg: 52, sb: 20, glow: 0.95, aux: 1 },
  pavCartwheel: { hip: [0, -90], ln: 12, hd: 0, hF: [36, -34], hB: [-34, -30], fF: [42, 34], fB: [-42, 30], sa: 156, sg: 34, glow: 0.9, aux: 1 },
  pavWheelKick: { hip: [18, -82], ln: -24, hd: 4, hF: [18, 6], hB: [-34, 2], fF: [94, -52], fB: [-26, 0], sa: 162, sg: 34, glow: 1, aux: 1 },
  pavDanceA: { hip: [8, -82], ln: -24, hd: 2, hF: [22, -16], hB: [-36, 4], fF: [88, -56], fB: [-24, 0], sa: 156, sg: 34, aux: 1 },
  pavDanceB: { hip: [8, -82], ln: -24, hd: 2, hF: [22, -16], hB: [-36, 4], fF: [-24, 0], fB: [88, -56], sa: 156, sg: 34, aux: 1 },
  pavTripodSet: { hip: [-10, -52], ln: 24, hd: -6, hF: [40, 14], hB: [18, 22], fF: [44, 0], fB: [-48, 0], sa: -4, sg: 30, sb: 10, glow: 0.9, aux: 0.8 },
  pavTripodFire: { hip: [-18, -56], ln: -18, hd: 8, hF: [32, -8], hB: [8, 4], fF: [52, 0], fB: [-50, 0], sa: -12, sg: 32, sb: 10, glow: 1, aux: 1 },
  pavStandOn: { hip: [0, -84], ln: 8, hd: 12, hF: [28, -18], hB: [-26, -12], fF: [10, -24], fB: [-16, 0], sa: 146, sg: 34, aux: 0.6 },
  pavStamp: { hip: [0, -76], ln: 6, hd: 18, hF: [32, -28], hB: [-30, -22], fF: [8, 0], fB: [-20, -28], sa: 150, sg: 34, glow: 0.8, aux: 0.95 },
  pavBackflipOff: { hip: [0, -94], ln: -26, hd: -16, hF: [30, -46], hB: [-24, -38], fF: [20, -8], fB: [-10, -42], sa: 64, sg: 28, sb: 10, glow: 1, aux: 1 },
  pavPeonyA: { hip: [0, -92], ln: -22, hd: -10, hF: [20, -16], hB: [-28, 8], fF: [74, -74], fB: [-10, -20], sa: 154, sg: 34, aux: 1 },
  pavPeonyB: { hip: [0, -92], ln: -22, hd: -10, hF: [-18, -18], hB: [24, 8], fF: [-10, -20], fB: [74, -74], sa: 154, sg: 34, aux: 1 },
  pavAxeHigh: { hip: [0, -94], ln: -22, hd: -18, hF: [26, -28], hB: [-24, -18], fF: [34, -84], fB: [-10, -20], sa: 150, sg: 34, glow: 0.85, aux: 0.9 },
  pavAxeDown: { hip: [0, -88], ln: 28, hd: 8, hF: [30, 16], hB: [-26, 6], fF: [66, -8], fB: [-14, -28], sa: 162, sg: 34, glow: 1, aux: 1 },
  pavSmokeDash: { hip: [16, -64], ln: 42, hd: -18, hF: [-14, 18], hB: [-34, 12], fF: [46, -8], fB: [-54, -14], sa: 170, sg: 24, glow: 0.9, aux: 1, vis: 0.65 },
}));

Object.assign(MOVES.pavio, {
  // ================= leve → : Rastilho Vivo (Dragão de Papel e Fogo de Festival) =================
  LF2: {
    name: 'Segundo Estopim', s: 6, a: 3, r: 15,
    anim: [[0, 'pavLf'], [2, 'pavLfW', 'o'], [6, { p: 'pavLf2', gh: 0.8 }, 'snap'], [9, 'pavLf2'], [16, 'pavJabEnd', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 660], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: PAV_TUBE_FULL, pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'pavPop', sfx: 'pavStrike' }],
    ev: [[2, 'pavRunSparks'], [6, 'pavSwingFx']],
  },
  LCF: {
    name: 'Rastilho Vivo', s: 3, a: 23, r: 24, multi: true,
    anim: [
      [0, 'pavLf2'], [1, 'pavLfW', 'o'], [3, { p: 'pavTrailRun', gh: 0.75 }, 'snap'], [6, 'pavTrailAlt', 'sine'],
      [9, { p: 'pavTrailRun', gh: 0.85 }, 'sine'], [12, 'pavTrailAlt', 'sine'], [15, { p: 'pavTrailRun', gh: 0.85 }, 'sine'],
      [18, 'pavLc3W', 'o'], [22, { p: 'pavLc3', gh: 1 }, 'snap'], [27, 'pavRecoil', 'o'], [37, 'pavJabEnd', 'o'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: PAV_TUBE, pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'pavPop', sfx: 'pavPop' },
      { f: 9, n: 2, box: [0, -170, 175, 170], dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'pavSpark', sfx: 'pavCrackle' },
      { f: 15, n: 2, box: [0, -170, 175, 170], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'pavSpark', sfx: 'pavCrackle' },
      { f: 22, n: 4, box: [-10, -180, 205, 180], dmg: 64, stun: 36, bstun: 16, kb: [960, -300], akb: [960, -320], wb: true, stop: 10, h: 'mid', fx: 'pavGrandPop', sfx: 'pavBloom', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[2, 'pavComboLcfFx'], [22, 'pavComboLcfBurst']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 78, 560);
      if (!pavCanHold(F, O)) return;
      if (f >= 4 && f <= 20) { pavShove(F, O, 4.4); pavPin(M, F, O, f, 4, 20, 'hitMid'); chaseTo(F, O, 74, 420); }
      if (f === 22) F.vx = -F.face * 200;
    },
    cancel: ['X'], cw: [26, 45],
  },

  // ================= leve ↓ : Estalinhos de Chão (Fita Vermelha de 18 Bombinhas / Panchão) =================
  LD2: {
    name: 'Faísca Baixa', s: 6, a: 3, r: 15,
    anim: [[0, 'pavLd'], [3, 'pavLdW', 'o'], [6, { p: 'pavLd2', gh: 0.8 }, 'snap'], [9, 'pavLd2'], [16, 'pavLdW', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [7, 0]],
    hits: [{ f: 6, n: 3, seg: PAV_TUBE, pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'pavSpark', sfx: 'pavStrike' }],
    ev: [[6, 'pavSweepSparks']],
  },
  LCD: {
    name: 'Estalinhos de Chão', s: 3, a: 30, r: 22, multi: true,
    anim: [
      [0, 'pavLd2'], [1, 'pavLdW', 'o'], [3, { p: 'pavPopLowA', gh: 0.8 }, 'snap'], [7, 'pavLdW', 'o'],
      [10, { p: 'pavPopLowB', gh: 0.8 }, 'snap'], [14, 'pavSkyW', 'o'], [18, { p: 'pavSky', gh: 0.9 }, 'snap'],
      [23, 'pavAirSlamW', 'o'], [29, { p: 'pavAirSlam', hip: [16, -54], gh: 1 }, 'snap'], [35, 'pavRecoil', 'o'], [44, 'pavJabEnd', 'o'], [55, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 4, box: [0, -85, 190, 85], dmg: 24, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'pavPop', sfx: 'pavPop' },
      { f: 10, n: 3, box: [-30, -85, 200, 85], dmg: 24, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'pavSpark', sfx: 'pavCrackle' },
      { f: 18, n: 3, box: [-60, -230, 220, 230], dmg: 22, stun: 32, bstun: 10, kb: [0, -600], akb: [0, -600], stop: 4, h: 'mid', fx: 'pavBlast', sfx: 'pavMortar' },
      { f: 29, n: 4, box: [-60, -320, 240, 320], dmg: 56, stun: 36, bstun: 16, kb: [100, 960], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'pavGrandPop', sfx: 'pavBloom', big: 2 },
    ],
    noPush: [2, 28],
    ev: [[2, 'pavComboLcdFx'], [29, 'pavComboLcdBurst']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 74, 560);
      if (!pavCanHold(F, O)) return;
      if (f >= 3 && f <= 12) chaseTo(F, O, 52, 480);
      if (f >= 4 && f <= 17) pavPin(M, F, O, f, 4, 17, 'hitLow');
      if (f >= 19 && f <= 28) pavHoldAt(O, F.x + F.face * 56, lerp(-60, -210, Ease.o(Math.min(1, (f - 18) / 7))), 0.5, 'pavSwept');
      if (f >= 13 && f <= 28) F.vx = 0;
    },
    cancel: ['X'], cw: [33, 50],
  },

  // ================= leve ↑ : Rojão Duplo (Dois Rojões Gêmeos Listrados + Hélice Trançada) =================
  LU2: {
    name: 'Perseguição de Rojão', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'pavLuTop'], [2, 'pavCrouch', 'o'], [4, 'pavTuck', 'o'], [7, { p: 'pavLu2', gh: 0.8 }, 'snap'], [11, 'pavLu2'], [20, 'pavFall', 'sine'], [30, 'pavFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -800, 440);
      if (f >= 3 && f <= 10) chaseTo(F, O, 60, 520);
    },
    hits: [{ f: 7, n: 4, seg: PAV_TUBE, pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'pavPop', sfx: 'pavStrike' }],
    ev: [[3, 'pavLaunchGroundFx']],
  },
  LCU: {
    name: 'Rojão Duplo', s: 3, a: 26, r: 23, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'pavLu2'], [1, 'pavAirJabW', 'o'], [3, { p: 'pavAirJab', gh: 0.8 }, 'snap'], [6, { p: 'pavRocketUp', gh: 0.9 }, 'o'],
      [13, { p: 'pavRocketUp', gh: 1, ln: -6 }, 'sine'], [18, { p: 'pavAirSlamW', gh: 0.7 }, 'o'],
      [25, { p: 'pavAirSlam', gh: 1, glow: 1 }, 'snap'], [31, 'pavAirSlam'], [40, 'pavFall', 'sine'], [52, 'pavFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: PAV_TUBE, pad: 30, dmg: 22, stun: 30, kb: [20, -300], akb: [20, -300], stop: 3, h: 'mid', fx: 'pavPop', sfx: 'pavStrike' },
      { f: 8, n: 3, box: [-40, -200, 200, 260], dmg: 19, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'pavSpark', sfx: 'pavWhistle' },
      { f: 13, n: 3, box: [-40, -200, 200, 260], dmg: 19, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'pavSpark', sfx: 'pavWhistle' },
      { f: 25, n: 4, box: [-60, -180, 240, 300], dmg: 62, stun: 36, kb: [120, 960], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'pavGrandPop', sfx: 'pavBloom', big: 2 },
    ],
    ev: [[3, 'pavComboLcuFx'], [25, 'pavComboLcuBurst']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 60, 520);
      if (!pavCanHold(F, O)) return;
      if (pavCarryFresh(F, f, 4, 15)) F.pavTopY = Math.min(F.y - 290, -330);
      pavCarry(F, O, f, 4, 15, F.pavTopY || -330, 58, -44, 'o');
      if (f >= 16 && f <= 21) { pavGoTo(F, F.x, (F.pavTopY || -330) - 34); pavHoldAt(O, O.x, O.y, 0.35, 'pavSwept'); }
      if (f >= 22 && f <= 28) {
        const u = (f - 21) / 7;
        pavGoTo(F, F.x + F.face * 4, lerp((F.pavTopY || -330) - 20, -12, Ease.i2(u)));
        if (f <= 24) pavHoldAt(O, F.x + F.face * 56, Math.min(-2, F.y + 56), 0.5, 'airHit');
      }
    },
    cancel: ['X'], cw: [29, 47],
  },

  // ================= leve ← : Salto de Fumaça (Roda Catarina Gigante de 6 Tubos + Estrela Acrobática) =================
  LB2: {
    name: 'Puxão de Corda', s: 8, a: 4, r: 17,
    anim: [[0, 'pavLbBack'], [3, 'pavLbW', 'o'], [8, { p: 'pavLb2', gh: 0.8 }, 'snap'], [11, 'pavLb2'], [18, 'pavJabEnd', 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [2, 680], [8, 220], [10, 0]],
    script(M, F, O, f) { if (f >= 2 && f <= 7) chaseTo(F, O, 82, 760); },
    hits: [{ f: 8, n: 4, seg: PAV_TUBE_FULL, pad: 24, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'pavPop', sfx: 'pavStrike' }],
    ev: [[8, 'pavSwingFx']],
  },
  LCB: {
    name: 'Salto de Fumaça', s: 3, a: 25, r: 26, multi: true,
    anim: [
      [0, 'pavLb2'], [1, 'pavJabW', 'o'], [3, { p: 'pavJab', gh: 0.8 }, 'snap'],
      [6, { p: 'pavCartwheel', rot: 70, gh: 0.9 }, 'o'], [11, { p: 'pavCartwheel', rot: 200, gh: 1 }, 'l'],
      [16, { p: 'pavLand', rot: 360, gh: 0.6 }, 'snap'], [20, { p: 'pavKfW', rot: 360 }, 'o'],
      [24, { p: 'pavWheelKick', rot: 360, gh: 1 }, 'snap'], [30, { p: 'pavKickOver', rot: 360 }, 'o'], [41, { p: 'pavJabEnd', rot: 360 }, 'o'], [54, { p: 'ready', rot: 360 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: PAV_TUBE, pad: 24, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'pavPop', sfx: 'pavStrike' },
      { f: 9, n: 3, box: [-130, -210, 260, 210], dmg: 19, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'pavSpark', sfx: 'pavCrackle' },
      { f: 14, n: 3, box: [-130, -210, 260, 210], dmg: 19, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'pavSpark', sfx: 'pavCrackle' },
      { f: 24, n: 4, box: [-20, -210, 230, 210], dmg: 64, stun: 36, bstun: 16, kb: [940, -280], akb: [940, -300], wb: true, stop: 10, h: 'mid', fx: 'pavGrandPop', sfx: 'pavBloom', big: 2 },
    ],
    noPush: [4, 23],
    ev: [[3, 'pavComboLcbFx'], [24, 'pavComboLcbBurst']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 560);
      if (!pavCanHold(F, O)) return;
      pavPin(M, F, O, f, 4, 23, 'cineSpin');
      pavVault(M, F, O, f, 6, 16, 94, 155);
      if (f >= 17 && f <= 21) pavFaceO(F, O);
      if (f === 24) F.vx = -F.face * 150;
    },
    cancel: ['X'], cw: [28, 50],
  },

  // ================= chute parado : Dança do Festival (Dossel de Chuva de Ouro / Kamuro) =================
  K2: {
    name: 'Passo de Polaina', s: 7, a: 4, r: 17,
    anim: [[0, 'pavKick'], [3, 'pavKickW', 'o'], [7, { p: 'pavK2', gh: 0.7 }, 'snap'], [11, 'pavK2'], [18, 'pavKickW', 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 420], [8, 150], [11, 0]],
    hits: [{ f: 7, n: 4, seg: PAV_HEEL_HIP, pad: 22, dmg: 40, stun: 23, bstun: 13, kb: [320, 0], stop: 5, h: 'mid', fx: 'pavPop', sfx: 'pavKick' }],
    ev: [[7, 'pavKickSparks']],
  },
  KC: {
    name: 'Dança do Festival', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'pavK2'], [1, 'pavKfW', 'o'], [3, { p: 'pavDanceA', gh: 0.8 }, 'snap'], [6, { p: 'pavKfW', turn: 0.6 }, 'o'],
      [8, { p: 'pavDanceB', turn: 1, gh: 0.8 }, 'snap'], [11, { p: 'pavKfW', turn: 1.6 }, 'o'],
      [13, { p: 'pavDanceA', turn: 2, gh: 0.8 }, 'snap'], [16, { p: 'pavKfW', turn: 2.6 }, 'o'],
      [18, { p: 'pavDanceB', turn: 3, gh: 0.8 }, 'snap'], [22, { p: 'pavKfW', turn: 3.5, glow: 0.8 }, 'o'],
      [26, { p: 'pavKf', turn: 4, gh: 1, glow: 1 }, 'snap'], [31, { p: 'pavKickOver', turn: 4 }, 'o'], [40, { p: 'pavKickW', turn: 4 }, 'o'], [52, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: PAV_LEG, pad: 24, dmg: 22, stun: 24, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'pavPop', sfx: 'pavKick' },
      { f: 8, n: 2, box: [-20, -175, 185, 175], dmg: 19, stun: 24, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'pavSpark', sfx: 'pavPop' },
      { f: 13, n: 2, box: [-20, -175, 185, 175], dmg: 19, stun: 24, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'pavSpark', sfx: 'pavPop' },
      { f: 18, n: 2, box: [-20, -175, 185, 175], dmg: 19, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'pavSpark', sfx: 'pavCrackle' },
      { f: 26, n: 4, seg: PAV_LEG_HIP, pad: 30, dmg: 59, stun: 36, bstun: 16, kb: [930, -340], akb: [930, -360], wb: true, stop: 10, h: 'mid', fx: 'pavGrandPop', sfx: 'pavBloom', big: 2 },
    ],
    noPush: [4, 25],
    ev: [[2, 'pavComboKcFx'], [26, 'pavComboKcBurst']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!pavCanHold(F, O)) return;
      pavPin(M, F, O, f, 4, 25, 'hitMid');
      if (f >= 4 && f <= 22) chaseTo(F, O, 80, 240);
      if (f >= 24 && f <= 27) F.vx = F.face * 260;
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= chute → : Pólvora Seca (Morteiro em Tripé de Artilharia Imperial) =================
  KF2: {
    name: 'Voo de Fagulha', s: 7, a: 5, r: 18,
    anim: [[0, 'pavKf'], [3, 'pavKfW', 'o'], [7, { p: 'pavKf2', gh: 0.8 }, 'snap'], [12, 'pavKf2'], [19, 'pavLand', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 800], [10, 500], [14, 0]],
    impulse: [[4, -400]],
    hits: [{ f: 7, n: 5, seg: [PAV_LEG, PAV_HEEL], pad: 23, dmg: 40, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'pavPop', sfx: 'pavKick' }],
    ev: [[3, 'pavRunSparks'], [7, 'pavKickSparks']],
  },
  KCF: {
    name: 'Pólvora Seca', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'pavKf2'], [1, 'pavKfW', 'o'], [3, { p: 'pavDanceA', gh: 0.8 }, 'snap'], [8, 'pavKfW', 'o'],
      [12, { p: 'pavKf', gh: 0.9 }, 'snap'], [16, 'pavTripodSet', 'o'],
      [22, { p: 'pavTripodFire', gh: 1, glow: 1 }, 'snap'], [28, 'pavRecoil', 'o'], [38, 'pavJabEnd', 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: PAV_LEG_HIP, pad: 28, dmg: 28, stun: 32, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'pavPop', sfx: 'pavKick' },
      { f: 12, n: 3, box: [0, -180, 195, 180], dmg: 30, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'pavSpark', sfx: 'pavKick' },
      { f: 22, n: 4, box: [-10, -200, 225, 200], dmg: 78, stun: 36, bstun: 16, kb: [1000, -280], akb: [1000, -300], wb: true, stop: 10, h: 'mid', fx: 'pavGrandPop', sfx: 'pavBloom', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[3, 'pavComboKcfFx'], [22, 'pavComboKcfBurst']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 620);
      if (!pavCanHold(F, O)) return;
      if (f >= 4 && f <= 21) { pavShove(F, O, 2.8); pavPin(M, F, O, f, 4, 21, 'hitMid'); chaseTo(F, O, 82, 280); }
      if (f === 22) F.vx = -F.face * 240;
    },
    cancel: ['X'], cw: [27, 48],
  },

  // ================= chute ↓ : Bomba de Pé (Tubo de Mina Estelar / Star Mine) =================
  KD2: {
    name: 'Levante de Pederneira', s: 5, a: 4, r: 17,
    anim: [[0, 'pavSweep'], [2, 'pavSweepW', 'o'], [5, { p: 'pavKd2', gh: 0.8 }, 'snap'], [9, 'pavKd2'], [16, 'pavSweepW', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 380], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: [PAV_LEG, PAV_TUBE], pad: 25, dmg: 38, stun: 26, bstun: 12, kb: [75, -460], akb: [65, -440], stop: 5, h: 'low', fx: 'pavSpark', sfx: 'pavKick' }],
    ev: [[5, 'pavSweepSparks']],
  },
  KCD: {
    name: 'Bomba de Pé', s: 3, a: 25, r: 26, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'pavKd2'], [1, 'pavSweepW', 'o'], [3, { p: 'pavSweep', gh: 0.8 }, 'snap'], [6, 'pavTuck', 'o'], [9, 'pavStandOn', 'sine'],
      [11, { p: 'pavStamp', gh: 0.8 }, 'snap'], [13, 'pavStandOn', 'o'], [15, { p: 'pavStamp', gh: 0.8 }, 'snap'], [17, 'pavCrouch', 'o'],
      [19, { p: 'pavBackflipOff', gh: 1 }, 'snap'], [26, 'pavApex', 'o'], [36, 'pavFall', 'sine'], [54, 'pavFall'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -90, 195, 90], dmg: 25, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -100], stop: 4, h: 'low', fx: 'pavPop', sfx: 'pavKick' },
      { f: 11, n: 2, box: [-70, -65, 140, 115], dmg: 23, stun: 32, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 4, h: 'high', fx: 'pavSpark', sfx: 'pavPop' },
      { f: 15, n: 2, box: [-70, -65, 140, 115], dmg: 23, stun: 32, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 4, h: 'high', fx: 'pavSpark', sfx: 'pavCrackle' },
      { f: 19, n: 4, box: [-90, -85, 180, 145], dmg: 65, stun: 36, bstun: 16, kb: [80, 1000], akb: [80, 1100], gb: true, stop: 10, h: 'high', fx: 'pavGrandPop', sfx: 'pavBloom', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[3, 'pavComboKcdFx'], [19, 'pavComboKcdBurst']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 620);
      if (!pavCanHold(F, O)) return;
      if (f >= 4 && f <= 19) pavHoldAt(O, O.x, -16, 0.4, 'pavPinned');
      if (f === 5) { F.pavPx0 = F.x; F.pavPy0 = F.y; }
      if (f >= 5 && f <= 9) { const u = (f - 4) / 5; pavGoTo(F, lerp(F.pavPx0, O.x - F.face * 6, Ease.sine(u)), lerp(F.pavPy0, -64, u) - Math.sin(Math.PI * u) * 68); }
      if (f >= 10 && f <= 18) pavGoTo(F, O.x - F.face * 6, f === 11 || f === 15 ? -48 : -64);
      if (f === 19) { F.vy = -960; F.vx = -F.face * 260; }
    },
    cancel: ['X'], cw: [24, 48],
  },

  // ================= chute ↑ : Peônia Alta (Escada Celeste de Fogo / Sky Ladder) =================
  KU2: {
    name: 'Impulso de Mecha', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'pavKuTop'], [2, 'pavTuck', 'o'], [6, { p: 'pavKu2', gh: 0.8 }, 'snap'], [10, 'pavKu2'], [18, 'pavFall', 'o'], [28, 'pavFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1120, 280); },
    hits: [{ f: 6, n: 4, seg: [PAV_LEG, PAV_TUBE], pad: 26, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'pavSpark', sfx: 'pavKick' }],
    ev: [[2, 'pavRocketTrailFx']],
  },
  KCU: {
    name: 'Peônia Alta', s: 3, a: 27, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'pavKu2'], [1, 'pavTuck', 'o'], [3, { p: 'pavKu', gh: 0.8 }, 'snap'], [6, 'pavTuck', 'o'], [8, { p: 'pavPeonyA', gh: 0.9 }, 'snap'],
      [10, 'pavTuck', 'o'], [12, { p: 'pavPeonyB', gh: 0.9 }, 'snap'], [14, 'pavTuck', 'o'], [16, { p: 'pavPeonyA', gh: 0.9 }, 'snap'],
      [20, 'pavAxeHigh', 'o'], [26, { p: 'pavAxeDown', gh: 1 }, 'snap'], [33, 'pavAxeDown'], [42, 'pavFall', 'sine'], [54, 'pavFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: PAV_LEG_HIP, pad: 30, dmg: 24, stun: 30, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'pavPop', sfx: 'pavKick' },
      { f: 8, n: 2, box: [-20, -220, 200, 280], dmg: 19, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'pavSpark', sfx: 'pavPop' },
      { f: 12, n: 2, box: [-20, -220, 200, 280], dmg: 19, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'pavSpark', sfx: 'pavPop' },
      { f: 16, n: 2, box: [-20, -220, 200, 280], dmg: 19, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'pavSpark', sfx: 'pavCrackle' },
      { f: 26, n: 4, box: [-40, -160, 230, 300], dmg: 59, stun: 36, kb: [120, 980], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'pavGrandPop', sfx: 'pavBloom', big: 2 },
    ],
    ev: [[2, 'pavComboKcuFx'], [26, 'pavComboKcuBurst']],
    script(M, F, O, f) {
      if (!pavCanHold(F, O)) return;
      if (pavCarryFresh(F, f, 4, 18)) F.pavTopY = Math.min(F.y - 260, -300);
      pavCarry(F, O, f, 4, 18, F.pavTopY || -300, 62, -30, 'sine');
      if (f >= 19 && f <= 24) { pavGoTo(F, F.x, (F.pavTopY || -300) - 30); pavHoldAt(O, F.x + F.face * 62, F.y + 10, 0.4, 'pavSwept'); }
      if (f >= 25 && f <= 30) pavGoTo(F, F.x + F.face * 2, lerp((F.pavTopY || -300) - 30, -10, Ease.i2((f - 24) / 6)));
    },
    cancel: ['X'], cw: [31, 48],
  },

  // ================= chute ← : Giro da Roda de Fogo (Lanternas Chōchin + Cortina de Fumaça) =================
  KB2: {
    name: 'Giro de Contramarcha', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'pavKbW', turn: 2.5 }, 'i2'], [8, { p: 'pavKb2', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'pavKb2', turn: 3.1 }], [20, { p: 'ready', turn: 4 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [2, 720], [8, 160], [10, 0]],
    script(M, F, O, f) { if (f >= 2 && f <= 7) chaseTo(F, O, 84, 760); },
    hits: [{ f: 8, n: 4, seg: [PAV_LEG, PAV_HEEL], pad: 26, dmg: 38, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'pavSpark', sfx: 'pavKick' }],
    ev: [[8, 'pavKickSparks']],
  },
  KCB: {
    name: 'Giro da Roda de Fogo', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'ready'], [1, 'pavKickW', 'o'], [3, { p: 'pavKick', gh: 0.8 }, 'snap'], [7, { p: 'pavSfW', gh: 0.7 }, 'o'],
      [12, { p: 'pavSmokeDash', gh: 1 }, 'l'], [19, { p: 'pavSmokeDash', gh: 1 }, 'l'], [24, { p: 'pavBrake', gh: 0.5 }, 'o'],
      [27, { p: 'pavKbW', turn: 0.5, gh: 0.5 }, 'i2'], [31, { p: 'pavKb', turn: 1, gh: 1, glow: 1 }, 'snap'], [36, { p: 'pavKb', turn: 1.15 }],
      [46, { p: 'ready', turn: 2 }, 'o'], [60, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: PAV_LEG_HIP, pad: 24, dmg: 26, stun: 32, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'pavPop', sfx: 'pavKick' },
      { f: 12, n: 3, box: [-90, -200, 260, 220], dmg: 22, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'pavSpark', sfx: 'pavCrackle' },
      { f: 19, n: 3, box: [-90, -200, 260, 220], dmg: 22, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'pavSpark', sfx: 'pavCrackle' },
      { f: 31, n: 4, box: [-20, -200, 225, 220], dmg: 68, stun: 36, bstun: 16, kb: [1020, -300], akb: [1020, -320], wb: true, stop: 10, h: 'mid', fx: 'pavGrandPop', sfx: 'pavBloom', big: 2 },
    ],
    noPush: [6, 30],
    ev: [[3, 'pavComboKcbFx'], [31, 'pavComboKcbBurst']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!pavCanHold(F, O)) return;
      if (f >= 4 && f <= 8) pavPin(M, F, O, f, 4, 8, 'hitMid');
      if (f === 9) {
        const lim = pavLim(), d = clamp(Math.abs(O.x - F.x) / 2, 56, 82);
        F.pavCx = clamp((F.x + O.x) / 2, -lim + d, lim - d); F.pavCd = d; F.pavCs = sgn(F.x - O.x) || -F.face;
      }
      if (f >= 9 && f <= 26 && F.pavCs) {
        const u = Ease.io((f - 8) / 18), a = Math.PI * u, c = Math.cos(a), h = Math.sin(a) * 68;
        pavGoTo(F, F.pavCx + F.pavCs * c * F.pavCd, -h * 0.35);
        F.noPush = 1;
        pavHoldAt(O, F.pavCx - F.pavCs * c * F.pavCd, -10 - h * 0.55, 0.6, 'pavSwept');
        if (Math.abs(O.x - F.x) > 10) pavFaceO(F, O);
      }
      if (f >= 27 && f <= 30) { pavFaceO(F, O); pavHoldAt(O, F.x + F.face * 72, -38, 0.5, 'airHit'); }
    },
    cancel: ['X'], cw: [35, 54],
  },
});

// ---------- Cadastro Final no Elenco ----------
CHAR_DEFS.pavio = PAV_DEF;
