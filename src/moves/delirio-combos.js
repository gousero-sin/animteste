// Delírio — sequências de leve e de chute (a etapa 2 e o combo fluido de cada direção). Cada combo fluido é um SONHO DE
// FEBRE com coreografia própria; o último acerto (big 2) MUTA pela Roda (moves/delirio.js). Quatro crescem uma forma no
// meio do combo (F.dlrCmb: o desenho a mostra e a física do tentáculo e da cauda acorda): LC o Tentáculo, KCF a Pinça,
// KCD a Cauda e LCU as Asas.
'use strict';

const DLR_BOX = [0, -170, 170, 170];
const DLR_BOX_LOW = [0, -80, 180, 80];
const DLR_BOX_FIN = [-10, -190, 210, 190];

// pula para o outro lado do rival (o quadro que falta no sonho): some e reaparece a `gap`, virado para ele
function dlrBlink(M, F, O, gap) {
  const Q = dlrFoe(O), side = dlrSide(F.x - Q.x, -F.face), lim = dlrLim() - 20;
  const nx = clamp(Q.x - side * gap, -lim, lim);
  if (Math.abs(nx - Q.x) < gap * 0.5) return false;
  emit(M, 'dlrBlink', F, { x0: F.x, x1: nx, y: F.y });
  F.x = nx; F.vx = 0;
  F.face = dlrSide(Q.x - F.x, F.face);
  return true;
}
// sobe (ou desce) num arco até a altura y no quadro f1, a partir de f0
function dlrRiseTo(F, f, f0, f1, y) {
  if (f < f0 || f > f1) return;
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  dlrGoTo(F, F.x + F.face * 2, lerp(F.dlrY0 || 0, y, u * u * (3 - 2 * u)));
}

Object.assign(DLR_DEF.poses, dlrPoses({
  // ---------- etapas 2 ----------
  dlrStumble2: { hip: [30, -66], ln: 32, hd: 10, hF: [-26, 12], hB: [62, -8], fF: [80, 0], fB: [-34, -8], aux: 1 },
  dlrScrape: { hip: [16, -44], ln: 46, hd: 4, hF: [-16, 30], hB: [56, 44], fF: [66, 0], fB: [-46, 0], aux: 1 },
  dlrElbowUp: { hip: [6, -90], ln: -10, hd: -14, hF: [-10, -20], hB: [30, -50], fF: [36, 0], fB: [-32, -6] },
  dlrBackSlap: { hip: [-2, -80], ln: 2, hd: 8, hF: [-20, 20], hB: [80, -22], fF: [30, 0], fB: [-48, 0], aux: 1 },
  dlrKnee: { hip: [12, -84], ln: -4, hd: 16, hF: [24, -16], hB: [-30, -8], fF: [48, -60], fB: [-28, 0] },
  dlrHeelSlide: { hip: [20, -60], ln: 22, hd: 12, hF: [30, -14], hB: [-34, -6], fF: [96, -10], fB: [-22, 0] },
  dlrSweep2: { hip: [4, -36], ln: 40, hd: 2, hF: [-26, 30], hB: [36, 30], fF: [40, 0], fB: [100, -4] },
  dlrFlip2: { hip: [0, -98], ln: -40, hd: -28, hF: [-24, 30], hB: [-40, 12], fF: [80, -140], fB: [-10, -40], rot: -15 },
  dlrMule2: { hip: [12, -78], ln: 46, hd: 28, hF: [36, 42], hB: [22, 46], fF: [-90, -56], fB: [36, 0], turn: 1 },
  // ---------- combos ----------
  dlrSlapA: { hip: [12, -76], ln: 18, hd: 4, hF: [60, -18], hB: [-14, 20], fF: [54, 0], fB: [-38, 0], aux: 1 },
  dlrSlapB: { hip: [14, -76], ln: 22, hd: 0, hF: [0, 20], hB: [58, -10], fF: [56, 0], fB: [-36, 0], aux: 1 },
  dlrTentReach: { hip: [8, -80], ln: 14, hd: 6, hF: [56, -18], hB: [-20, 24], fF: [50, 0], fB: [-40, 0], aux: 2, glow: 0.6 },
  dlrTentHold: { hip: [-4, -82], ln: -8, hd: -10, hF: [44, -30], hB: [-26, 20], fF: [42, 0], fB: [-44, 0], aux: 2, glow: 0.8 },
  dlrTentThrow: { hip: [20, -74], ln: 30, hd: 8, hF: [50, 26], hB: [-34, -16], fF: [62, 0], fB: [-36, -6], aux: 2, glow: 1 },
  dlrSink: { hip: [0, -40], ln: 40, hd: 30, hF: [30, 34], hB: [20, 36], fF: [30, 0], fB: [-30, 0], glow: 0.6 },
  dlrPuddle: { hip: [0, -18], ln: 70, hd: 40, hF: [40, 20], hB: [30, 22], fF: [40, 0], fB: [-40, 0], glow: 1 },
  dlrErupt: { hip: [0, -96], ln: -20, hd: -24, hF: [26, -60], hB: [-10, -62], fF: [16, -30], fB: [-14, -20], glow: 1, aux: 1 },
  dlrSlam: { hip: [8, -84], ln: 44, hd: 10, hF: [54, 30], hB: [46, 36], fF: [30, -20], fB: [-30, -10], glow: 1 },
  dlrWingUp: { hip: [0, -94], ln: -6, hd: -12, hF: [44, -30], hB: [-40, -34], fF: [10, -24], fB: [-16, -14], aux: 1, glow: 0.7 },
  dlrSpiral: { hip: [0, -94], ln: 20, hd: -6, hF: [50, 0], hB: [40, 6], fF: [-6, -26], fB: [-30, -18], glow: 0.8 },
  dlrSpike: { hip: [0, -90], ln: 50, hd: 6, hF: [52, 40], hB: [44, 44], fF: [-20, -46], fB: [-36, -30], glow: 1 },
  dlrMirror: { hip: [0, -84], ln: 4, hd: -6, hF: [20, 30], hB: [-20, 30], fF: [22, 0], fB: [-22, 0], vis: 0.35 },
  dlrDance1: { hip: [6, -86], ln: -16, hd: 16, hF: [30, -30], hB: [-36, -20], fF: [86, -66], fB: [-24, 0] },
  dlrDance2: { hip: [10, -84], ln: -8, hd: 10, hF: [-30, -24], hB: [30, -30], fF: [-24, 0], fB: [84, -40], turn: 0.5 },
  dlrSpinKick: { hip: [8, -86], ln: -20, hd: 8, hF: [-36, -10], hB: [-40, 10], fF: [94, -56], fB: [-20, 0], turn: 1, glow: 0.8 },
  dlrClawGrab: { hip: [10, -78], ln: 20, hd: 0, hF: [58, -10], hB: [-24, 20], fF: [52, 0], fB: [-40, 0], aux: 2, glow: 0.6 },
  dlrClawLift: { hip: [-6, -86], ln: -14, hd: -14, hF: [36, -46], hB: [-30, 14], fF: [40, 0], fB: [-44, 0], aux: 2, glow: 1 },
  dlrClawThrow: { hip: [24, -74], ln: 30, hd: 10, hF: [62, 6], hB: [-34, -12], fF: [70, 0], fB: [-34, -6], aux: 2, glow: 1 },
  dlrTailCurl: { hip: [-6, -78], ln: -16, hd: 8, hF: [30, -14], hB: [-26, 8], fF: [38, 0], fB: [-40, 0], aux: 2, glow: 0.5 },
  dlrUpside: { hip: [0, -98], ln: -10, hd: 0, hF: [20, 40], hB: [-20, 40], fF: [30, -150], fB: [-30, -150], rot: 180, glow: 0.8 },
  dlrMoth: { hip: [0, -86], ln: 6, hd: 10, hF: [30, -40], hB: [-30, -40], fF: [20, 0], fB: [-20, 0], vis: 0.25, glow: 0.8 },
}));

Object.assign(MOVES.delirio, {
  // ================= etapas 2 =================
  LF2: {
    name: 'Segundo Tropeço', s: 6, a: 3, r: 15,
    anim: [[0, 'dlrStumble'], [2, { p: 'dlrStumbleW', hB: [20, -10], gh: 0.3 }, 'o'], [6, { p: 'dlrStumble2', gh: 0.7 }, 'snap'], [9, { p: 'dlrStumble2', gh: 0.3 }], [16, { p: 'dlrStumbleEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 600], [7, 220], [10, 0]],
    hits: [{ f: 6, n: 3, seg: DLR_ARM_B, pad: 20, dmg: 32, stun: 21, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'dlrSlap', sfx: 'dlrSlap' }],
    ev: [[2, 'dlrStumbleFx'], [6, 'dlrHandFx']],
  },
  LD2: {
    name: 'Arranhão Rasteiro', s: 6, a: 3, r: 15,
    anim: [[0, 'dlrPinchLow'], [3, { p: 'dlrPinchLowW', gh: 0.3 }, 'o'], [6, { p: 'dlrScrape', gh: 0.7 }, 'snap'], [9, 'dlrScrape'], [16, { p: 'dlrPinchLowW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 280], [7, 0]],
    hits: [{ f: 6, n: 3, seg: DLR_ARM_B, pad: 22, dmg: 30, stun: 21, bstun: 11, kb: [140, 0], stop: 5, h: 'low', fx: 'dlrScratch', sfx: 'dlrScratch' }],
    ev: [[6, 'dlrClawFx']],
  },
  LU2: {
    name: 'Cotovelo Mole', s: 6, a: 4, r: 16,
    anim: [[0, 'dlrRiseHand'], [3, { p: 'dlrRiseHandW', gh: 0.3 }, 'o'], [6, { p: 'dlrElbowUp', gh: 0.7 }, 'snap'], [10, 'dlrElbowUp'], [17, { p: 'dlrElbowUp', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 200], [7, 0]],
    hits: [{ f: 6, n: 4, seg: DLR_ARM_B, pad: 24, dmg: 32, stun: 24, bstun: 12, kb: [60, -700], akb: [60, -720], stop: 5, h: 'mid', fx: 'dlrSlap', sfx: 'dlrSlap' }],
    ev: [[6, 'dlrHandFx']],
  },
  LB2: {
    name: 'Tapa Invertido', s: 6, a: 4, r: 15,
    anim: [[0, 'dlrFlinch'], [3, { p: 'dlrFlinchW', gh: 0.3 }, 'o'], [6, { p: 'dlrBackSlap', gh: 0.7 }, 'snap'], [10, 'dlrBackSlap'], [16, { p: 'dlrFlinchW', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 60], [8, 0]],
    hits: [{ f: 6, n: 4, seg: DLR_ARM_B, pad: 24, dmg: 30, stun: 21, bstun: 11, kb: [220, 0], stop: 5, h: 'mid', fx: 'dlrSnapFx', sfx: 'dlrSnap' }],
    ev: [[6, 'dlrSnapHandFx']],
  },
  K2: {
    name: 'Joelho Mole', s: 6, a: 4, r: 15,
    anim: [[0, 'dlrKick'], [3, { p: 'dlrKickW', gh: 0.3 }, 'o'], [6, { p: 'dlrKnee', gh: 0.7 }, 'snap'], [10, 'dlrKnee'], [16, { p: 'dlrKickEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 4, seg: [DLR_KNEE], pad: 26, dmg: 40, stun: 21, bstun: 12, kb: [260, 0], stop: 6, h: 'mid', fx: 'dlrKick', sfx: 'dlrKick' }],
    ev: [[6, 'dlrKickFx']],
  },
  KF2: {
    name: 'Calcanhar que Escorrega', s: 7, a: 4, r: 16,
    anim: [[0, 'dlrStompDown'], [3, { p: 'dlrKickW', gh: 0.3 }, 'o'], [7, { p: 'dlrHeelSlide', gh: 0.7 }, 'snap'], [11, 'dlrHeelSlide'], [18, { p: 'dlrLand', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 520], [8, 200], [11, 0]],
    hits: [{ f: 7, n: 4, seg: DLR_LEG_HIP, pad: 22, dmg: 40, stun: 22, bstun: 12, kb: [300, 0], stop: 6, h: 'mid', fx: 'dlrKick', sfx: 'dlrSweep' }],
    ev: [[2, 'dlrStumbleFx'], [7, 'dlrKickFx']],
  },
  KD2: {
    name: 'Segunda Rasteira', s: 7, a: 5, r: 16,
    anim: [[0, 'dlrSweep'], [3, { p: 'dlrSweepW', gh: 0.3 }, 'o'], [7, { p: 'dlrSweep2', gh: 0.7 }, 'snap'], [12, 'dlrSweep2'], [19, { p: 'dlrSweepW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [8, 0]],
    hits: [{ f: 7, n: 5, seg: ['kB', 'fB'], pad: 20, dmg: 38, stun: 22, bstun: 12, kb: [160, 0], stop: 6, h: 'low', fx: 'dlrKick', sfx: 'dlrSweep' }],
    ev: [[7, 'dlrSweepFx']],
  },
  KU2: {
    name: 'Mortal Desengonçado', s: 7, a: 5, r: 18,
    anim: [[0, 'dlrMoonEnd'], [3, { p: 'dlrMoonW', gh: 0.3 }, 'o'], [7, { p: 'dlrFlip2', gh: 0.7 }, 'snap'], [12, { p: 'dlrFlip2', rot: -70 }], [20, { p: 'dlrMoonEnd', rot: 0, gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [2, 140], [7, 0]],
    hits: [{ f: 7, n: 5, seg: DLR_LEG_HIP, pad: 24, dmg: 40, stun: 26, bstun: 13, kb: [100, -760], akb: [100, -800], stop: 6, h: 'mid', fx: 'dlrKick', sfx: 'dlrKick' }],
    ev: [[7, 'dlrMoonFx']],
  },
  KB2: {
    name: 'Coice Duplo', s: 7, a: 4, r: 16,
    anim: [[0, 'dlrMule'], [3, { p: 'dlrMuleW', gh: 0.3 }, 'o'], [7, { p: 'dlrMule2', gh: 0.7 }, 'snap'], [11, 'dlrMule2'], [17, { p: 'dlrMuleEnd', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 7, n: 4, seg: DLR_LEG_HIP, pad: 24, dmg: 40, stun: 22, bstun: 12, kb: [330, 0], stop: 6, h: 'mid', fx: 'dlrKick', sfx: 'dlrKick' }],
    ev: [[7, 'dlrKickFx']],
  },

  // ================= leve parado: Mil Dedos =================
  // dois tapas, o antebraço borbulha e vira TENTÁCULO, enlaça o rival e aperta duas vezes; o chicote o arremessa
  LC: {
    name: 'Mil Dedos', s: 3, a: 40, r: 22, multi: true,
    anim: [
      [0, 'dlrClaw'], [1, { p: 'dlrPokeW', gh: 0.2 }, 'o'], [3, { p: 'dlrSlapA', gh: 0.6 }, 'snap'], [6, { p: 'dlrClawW', gh: 0.2 }, 'o'], [8, { p: 'dlrSlapB', gh: 0.6 }, 'snap'],
      [12, { p: 'dlrTentReach', gh: 0.4 }, 'o'], [16, { p: 'dlrTentHold', gh: 0.5 }, 'o'], [20, { p: 'dlrTentHold', ln: -14 }, 'sine'], [24, { p: 'dlrTentHold', ln: -4, sq: 0.97 }, 'snap'],
      [30, { p: 'dlrTentHold', hF: [36, -40] }, 'sine'], [36, { p: 'dlrTentThrow', gh: 1 }, 'snap'], [42, 'dlrTentThrow'], [52, { p: 'dlrStumbleEnd', gh: 0 }, 'o'], [65, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 240], [10, 120], [12, 0]],
    hits: [
      { f: 3, n: 3, box: DLR_BOX, dmg: 18, stun: 30, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'dlrSlap', sfx: 'dlrSlap' },
      { f: 8, n: 3, box: DLR_BOX, dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dlrSlap', sfx: 'dlrSlap' },
      { f: 18, n: 3, box: [0, -190, 190, 190], dmg: 16, stun: 34, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'dlrSqueeze', sfx: 'dlrSquish' },
      { f: 26, n: 3, box: [0, -190, 190, 190], dmg: 16, stun: 34, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'dlrSqueeze', sfx: 'dlrSquish' },
      { f: 36, n: 4, box: DLR_BOX_FIN, dmg: 52, stun: 36, bstun: 16, kb: [900, -420], akb: [900, -440], wb: true, stop: 10, h: 'mid', fx: 'dlrWhip', sfx: 'dlrWhip', big: 2 },
    ],
    dlrServo: [[12, 15, 0, DLR_M_COIL], [16, 33, 0, DLR_M_WRAP], [34, 46, 0, DLR_M_WHIP, -0.35]],
    dlrLash: [{ f0: 35, f1: 40, chain: 0, idx: 4, hit: { dmg: 52, stun: 36, bstun: 16, kb: [900, -420], akb: [900, -440], wb: true, stop: 10, h: 'mid', fx: 'dlrWhip', sfx: 'dlrWhip', big: 2 } }],
    noPush: [4, 35],
    ev: [[3, 'dlrHandFx'], [8, 'dlrClawFx'], [36, 'dlrWhipFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, dlrFoe(O), 78, 520);
      dlrComboForm(M, F, DLR_TENT, f, 12);
      if (!dlrCanHold(F, O)) return;
      if (f >= 4 && f <= 15) { dlrPin(M, F, O, f, 4, 15, 'hitMid'); dlrCarryAhead(F, O, 74, 0.4); }
      if (f >= 16 && f <= 35) dlrHoldAt(O, F.x + F.face * 78, -26 - Math.min(20, (f - 16) * 2), 0.35, 'dlrWrapped');
    },
    cancel: ['X'], cw: [40, 58],
  },

  // ================= leve →: Corredor sem Fim =================
  LCF: {
    name: 'Corredor sem Fim', s: 3, a: 42, r: 22, multi: true,
    anim: [
      [0, 'dlrStumble2'], [1, { p: 'dlrStumbleW', gh: 0.2 }, 'o'], [3, { p: 'dlrSlapA', gh: 0.6 }, 'snap'], [8, { p: 'dlrMirror', gh: 0.4 }, 'o'], [10, { p: 'dlrMirror', vis: 0.1 }, 'snap'],
      [12, { p: 'dlrSlapB', gh: 0.6, vis: 1 }, 'snap'], [18, { p: 'dlrMirror', gh: 0.4 }, 'o'], [20, { p: 'dlrMirror', vis: 0.1 }, 'snap'], [22, { p: 'dlrSlapA', gh: 0.6, vis: 1 }, 'snap'],
      [28, { p: 'dlrMirror', gh: 0.4 }, 'o'], [30, { p: 'dlrMirror', vis: 0.1 }, 'snap'], [32, { p: 'dlrSlapB', gh: 0.6, vis: 1 }, 'snap'], [36, { p: 'dlrShoveW', gh: 0.3 }, 'o'],
      [40, { p: 'dlrShove', gh: 1 }, 'snap'], [46, 'dlrShove'], [54, { p: 'dlrShoveEnd', gh: 0 }, 'o'], [67, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 300], [6, 0], [38, 0], [40, 500], [44, 0]],
    hits: [
      { f: 3, n: 3, box: DLR_BOX, dmg: 20, stun: 30, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'dlrSlap', sfx: 'dlrSlap' },
      { f: 12, n: 3, box: DLR_BOX, dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dlrSlap', sfx: 'dlrSlap' },
      { f: 22, n: 3, box: DLR_BOX, dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dlrSlap', sfx: 'dlrSlap' },
      { f: 32, n: 3, box: DLR_BOX, dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dlrSlap', sfx: 'dlrSlap' },
      { f: 40, n: 4, box: DLR_BOX_FIN, dmg: 48, stun: 36, bstun: 16, kb: [940, -300], akb: [940, -320], wb: true, stop: 10, h: 'mid', fx: 'dlrHeavy', sfx: 'dlrThud', big: 2 },
    ],
    noPush: [4, 39],
    ev: [[3, 'dlrHandFx'], [36, 'dlrRushFx'], [40, 'dlrHeavyFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, dlrFoe(O), 78, 520);
      if (!dlrCanHold(F, O)) return;
      if (f === 10 || f === 20 || f === 30) dlrBlink(M, F, O, 76);
      if (f >= 4 && f <= 39) dlrPin(M, F, O, f, 4, 39, f < 20 ? 'hitMid' : 'hitHigh');
    },
    cancel: ['X'], cw: [44, 60],
  },

  // ================= leve ↓: Afundar no Colchão =================
  LCD: {
    name: 'Afundar no Colchão', s: 3, a: 36, r: 24, multi: true,
    anim: [
      [0, 'dlrScrape'], [1, { p: 'dlrPinchLowW', gh: 0.3 }, 'o'], [3, { p: 'dlrPinchLow', gh: 0.7 }, 'snap'], [6, { p: 'dlrPinchLowW', gh: 0.3 }, 'o'], [8, { p: 'dlrScrape', gh: 0.7 }, 'snap'],
      [12, { p: 'dlrSink', gh: 0.4 }, 'o'], [16, { p: 'dlrPuddle', gh: 0.6, sq: 0.6 }, 'o'], [24, { p: 'dlrPuddle', sq: 0.5 }, 'sine'], [26, { p: 'dlrErupt', gh: 1, sq: 1.15 }, 'snap'],
      [30, { p: 'dlrErupt', sq: 1 }, 'o'], [32, { p: 'dlrSlam', gh: 1 }, 'snap'], [38, 'dlrSlam'], [48, { p: 'dlrLand', gh: 0 }, 'o'], [63, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 300], [10, 0]],
    hits: [
      { f: 3, n: 3, box: DLR_BOX_LOW, dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'dlrScratch', sfx: 'dlrScratch' },
      { f: 8, n: 3, box: DLR_BOX_LOW, dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'dlrScratch', sfx: 'dlrScratch' },
      { f: 26, n: 3, box: [-60, -200, 140, 200], dmg: 30, stun: 34, bstun: 12, kb: [0, -700], akb: [0, -720], stop: 6, h: 'mid', fx: 'dlrFlesh', sfx: 'dlrSquish' },
      { f: 32, n: 4, box: [-40, -240, 200, 240], dmg: 52, stun: 36, bstun: 16, kb: [260, 600], akb: [260, 900], kd: true, gb: true, stop: 10, h: 'high', fx: 'dlrHeavy', sfx: 'dlrThud', big: 2 },
    ],
    inv: [13, 25],
    noPush: [4, 31],
    ev: [[3, 'dlrHandFx'], [12, 'dlrSinkFx'], [26, 'dlrEruptFx'], [32, 'dlrHeavyFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, dlrFoe(O), 70, 520);
      const Q = dlrFoe(O);
      // a poça corre por baixo do rival
      if (f >= 14 && f <= 24 && (F.hitMask & 1)) F.vx = clamp((Q.x - F.x) * 9, -700, 700);
      if (f === 26) { F.dlrY0 = 0; F.vy = -900; }
      if (!dlrCanHold(F, O)) return;
      if (f >= 4 && f <= 25) dlrPin(M, F, O, f, 4, 25, f < 12 ? 'hitLow' : 'hitMid');
      if (f >= 27 && f <= 31) dlrHoldAt(O, F.x + F.face * 46, -150 - (f - 27) * 8, 0.45, 'airHit');
    },
    cancel: ['X'], cw: [40, 58],
  },

  // ================= leve ↑: Sonho de Voar =================
  LCU: {
    name: 'Sonho de Voar', s: 3, a: 40, r: 24, multi: true,
    anim: [
      [0, 'dlrElbowUp'], [1, { p: 'dlrRiseHandW', gh: 0.3 }, 'o'], [3, { p: 'dlrRiseHand', gh: 0.7 }, 'snap'], [6, { p: 'dlrRiseHandW', gh: 0.2 }, 'o'], [8, { p: 'dlrElbowUp', gh: 0.7 }, 'snap'],
      [12, { p: 'dlrWingUp', gh: 0.6, sq: 0.94 }, 'o'], [16, { p: 'dlrWingUp', sq: 1 }, 'snap'], [18, { p: 'dlrSpiral', gh: 0.7 }, 'o'], [24, { p: 'dlrSpiral', rot: 180 }, 'sine'],
      [30, { p: 'dlrSpiral', rot: 360 }, 'sine'], [34, { p: 'dlrSpike', gh: 1, rot: 360 }, 'snap'], [40, { p: 'dlrSpike', rot: 360 }], [50, { p: 'dlrFall', rot: 360, gh: 0 }, 'o'], [67, { p: 'ready', rot: 360 }, 'sine'],
    ],
    vel: [[0, 0], [2, 220], [10, 0]],
    hits: [
      { f: 3, n: 3, box: DLR_BOX, dmg: 20, stun: 30, bstun: 10, kb: [20, -200], akb: [20, -320], stop: 4, h: 'mid', fx: 'dlrSlap', sfx: 'dlrSlap' },
      { f: 8, n: 3, box: DLR_BOX, dmg: 22, stun: 30, bstun: 10, kb: [0, -300], akb: [0, -300], stop: 4, h: 'mid', fx: 'dlrSlap', sfx: 'dlrSlap' },
      { f: 20, n: 3, box: [-20, -200, 190, 220], dmg: 16, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dlrWing', sfx: 'dlrWing' },
      { f: 27, n: 3, box: [-20, -200, 190, 220], dmg: 16, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dlrWing', sfx: 'dlrWing' },
      { f: 34, n: 4, box: [-30, -200, 210, 260], dmg: 54, stun: 36, bstun: 16, kb: [120, 1100], akb: [120, 1200], kd: true, gb: true, stop: 10, h: 'high', fx: 'dlrHeavy', sfx: 'dlrThud', big: 2 },
    ],
    noPush: [4, 34],
    ev: [[3, 'dlrHandFx'], [16, 'dlrWingBurstFx'], [34, 'dlrHeavyFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, dlrFoe(O), 72, 520);
      dlrComboForm(M, F, DLR_ASAS, f, 12);
      if (!dlrCanHold(F, O)) return;
      if (f >= 4 && f <= 13) dlrPin(M, F, O, f, 4, 13, 'hitHigh');
      if (f === 14) F.dlrY0 = F.y;
      if (f >= 14 && f <= 33) {
        dlrRiseTo(F, f, 14, 30, -190);
        const y = Math.min(F.y, F.y + F.vy * DT);
        dlrHoldAt(O, F.x + F.face * 66, y - 20, 0.45, 'airHit');
      }
    },
    cancel: ['X'], cw: [42, 60],
  },

  // ================= leve ←: Do Outro Lado do Espelho =================
  LCB: {
    name: 'Do Outro Lado do Espelho', s: 3, a: 38, r: 22, multi: true,
    anim: [
      [0, 'dlrBackSlap'], [1, { p: 'dlrFlinchW', gh: 0.3 }, 'o'], [3, { p: 'dlrFlinch', gh: 0.7 }, 'snap'], [6, { p: 'dlrClawW', gh: 0.3 }, 'o'], [8, { p: 'dlrSlapB', gh: 0.7 }, 'snap'],
      [12, { p: 'dlrMirror', gh: 0.5 }, 'o'], [16, { p: 'dlrMirror', vis: 0.15 }, 'sine'], [18, { p: 'dlrSlapA', vis: 1, gh: 0.6 }, 'snap'], [20, 'dlrSlapA'],
      [25, { p: 'dlrClawW', gh: 0.3 }, 'o'], [28, { p: 'dlrSlapB', gh: 0.7 }, 'snap'], [32, { p: 'dlrShoveW', gh: 0.3 }, 'o'], [36, { p: 'dlrShove', gh: 1 }, 'snap'], [42, 'dlrShove'],
      [50, { p: 'dlrShoveEnd', gh: 0 }, 'o'], [63, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 220], [8, 0], [34, 0], [36, 380], [40, 0]],
    hits: [
      { f: 3, n: 3, box: DLR_BOX, dmg: 22, stun: 30, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'dlrSnapFx', sfx: 'dlrSnap' },
      { f: 8, n: 3, box: DLR_BOX, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dlrScratch', sfx: 'dlrScratch' },
      { f: 20, n: 3, box: DLR_BOX, dmg: 24, stun: 32, bstun: 11, kb: [0, 0], stop: 5, h: 'mid', fx: 'dlrSlap', sfx: 'dlrSlap', unblock: true },
      { f: 28, n: 3, box: DLR_BOX, dmg: 18, stun: 32, bstun: 11, kb: [0, 0], stop: 4, h: 'mid', fx: 'dlrScratch', sfx: 'dlrScratch' },
      { f: 36, n: 4, box: DLR_BOX_FIN, dmg: 32, stun: 36, bstun: 16, kb: [880, -320], akb: [880, -340], wb: true, stop: 10, h: 'mid', fx: 'dlrGlass', sfx: 'dlrGlass', big: 2 },
    ],
    noPush: [4, 35],
    ev: [[3, 'dlrSnapHandFx'], [12, 'dlrMirrorFx'], [36, 'dlrHeavyFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, dlrFoe(O), 74, 520);
      if (!dlrCanHold(F, O)) return;
      if (f === 16) dlrBlink(M, F, O, 74);
      if (f >= 4 && f <= 35) dlrPin(M, F, O, f, 4, 35, 'hitMid');
    },
    cancel: ['X'], cw: [40, 58],
  },

  // ================= chute parado: Dança da Febre Alta =================
  KC: {
    name: 'Dança da Febre Alta', s: 3, a: 34, r: 22, multi: true,
    anim: [
      [0, 'dlrKnee'], [1, { p: 'dlrKickW', gh: 0.3 }, 'o'], [3, { p: 'dlrDance1', gh: 0.7 }, 'snap'], [6, { p: 'dlrKickW', gh: 0.2 }, 'o'], [9, { p: 'dlrDance2', gh: 0.7 }, 'snap'],
      [12, { p: 'dlrKickW', gh: 0.2 }, 'o'], [15, { p: 'dlrDance1', gh: 0.7, hd: -10 }, 'snap'], [18, { p: 'dlrKickW', gh: 0.2 }, 'o'], [21, { p: 'dlrDance2', gh: 0.7 }, 'snap'],
      [26, { p: 'dlrMoonW', gh: 0.3 }, 'o'], [30, { p: 'dlrSpinKick', gh: 1 }, 'snap'], [36, { p: 'dlrSpinKick', turn: 2 }, 'o'], [44, { p: 'dlrKickEnd', turn: 2, gh: 0 }, 'o'], [59, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 220], [24, 160], [28, 0], [30, 360], [34, 0]],
    hits: [
      { f: 3, n: 3, box: DLR_BOX, dmg: 24, stun: 30, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'dlrKick', sfx: 'dlrKick' },
      { f: 9, n: 3, box: DLR_BOX, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dlrKick', sfx: 'dlrKick' },
      { f: 15, n: 3, box: DLR_BOX, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dlrKick', sfx: 'dlrKick' },
      { f: 21, n: 3, box: DLR_BOX, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dlrKick', sfx: 'dlrKick' },
      { f: 30, n: 4, box: DLR_BOX_FIN, dmg: 42, stun: 36, bstun: 16, kb: [860, -380], akb: [860, -400], wb: true, stop: 10, h: 'mid', fx: 'dlrHeavy', sfx: 'dlrThud', big: 2 },
    ],
    noPush: [4, 29],
    ev: [[3, 'dlrKickFx'], [9, 'dlrDanceFx'], [15, 'dlrKickFx'], [21, 'dlrDanceFx'], [30, 'dlrSpinFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, dlrFoe(O), 80, 520);
      if (!dlrCanHold(F, O)) return;
      if (f >= 4 && f <= 29) { dlrPin(M, F, O, f, 4, 29, f % 12 < 6 ? 'hitMid' : 'hitHigh'); dlrCarryAhead(F, O, 82, 0.35); }
    },
    cancel: ['X'], cw: [36, 52],
  },

  // ================= chute →: Pinça Sonâmbula =================
  KCF: {
    name: 'Pinça Sonâmbula', s: 3, a: 40, r: 22, multi: true,
    anim: [
      [0, 'dlrHeelSlide'], [1, { p: 'dlrKickW', gh: 0.3 }, 'o'], [3, { p: 'dlrKick', gh: 0.7 }, 'snap'], [6, { p: 'dlrKickW', gh: 0.2 }, 'o'], [9, { p: 'dlrHeelSlide', gh: 0.7 }, 'snap'],
      [14, { p: 'dlrTentReach', gh: 0.5 }, 'o'], [20, { p: 'dlrClawGrab', gh: 0.8 }, 'snap'], [24, { p: 'dlrClawLift', gh: 0.8 }, 'o'], [26, { p: 'dlrClawLift', sq: 0.96 }, 'snap'],
      [30, { p: 'dlrClawLift', hF: [40, -50] }, 'sine'], [34, { p: 'dlrClawThrow', gh: 1 }, 'snap'], [40, 'dlrClawThrow'], [50, { p: 'dlrShoveEnd', gh: 0 }, 'o'], [65, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 360], [12, 160], [14, 0], [32, 0], [34, 360], [38, 0]],
    hits: [
      { f: 3, n: 3, box: DLR_BOX, dmg: 24, stun: 30, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'dlrKick', sfx: 'dlrKick' },
      { f: 9, n: 3, box: DLR_BOX, dmg: 26, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dlrKick', sfx: 'dlrSweep' },
      { f: 20, n: 3, box: [0, -190, 190, 190], dmg: 24, stun: 36, bstun: 12, kb: [0, 0], stop: 7, h: 'mid', fx: 'dlrCrush', sfx: 'dlrClack' },
      { f: 26, n: 3, box: [0, -230, 190, 230], dmg: 20, stun: 36, bstun: 12, kb: [0, 0], stop: 8, h: 'mid', fx: 'dlrCrush', sfx: 'dlrClack' },
      { f: 34, n: 4, box: DLR_BOX_FIN, dmg: 46, stun: 36, bstun: 16, kb: [960, -300], akb: [960, -320], wb: true, stop: 11, h: 'mid', fx: 'dlrCrush', sfx: 'dlrClack', big: 2 },
    ],
    noPush: [4, 33],
    ev: [[3, 'dlrKickFx'], [9, 'dlrKickFx'], [14, 'dlrPincaOpenFx'], [34, 'dlrHeavyFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, dlrFoe(O), 80, 520);
      dlrComboForm(M, F, DLR_PINCA, f, 14);
      if (!dlrCanHold(F, O)) return;
      if (f >= 4 && f <= 19) { dlrPin(M, F, O, f, 4, 19, 'hitMid'); dlrCarryAhead(F, O, 80, 0.35); }
      if (f >= 20 && f <= 33) dlrHoldAt(O, F.x + F.face * 74, f < 24 ? -10 : -10 - Math.min(40, (f - 24) * 6), 0.4, 'dlrPinched');
    },
    cancel: ['X'], cw: [42, 60],
  },

  // ================= chute ↓: Cauda de Pesadelo =================
  KCD: {
    name: 'Cauda de Pesadelo', s: 3, a: 38, r: 22, multi: true,
    anim: [
      [0, 'dlrSweep2'], [1, { p: 'dlrSweepW', gh: 0.3 }, 'o'], [3, { p: 'dlrSweep', gh: 0.7 }, 'snap'], [6, { p: 'dlrSweepW', gh: 0.2 }, 'o'], [9, { p: 'dlrSweep2', gh: 0.7 }, 'snap'],
      [13, { p: 'dlrTailCurl', gh: 0.6 }, 'o'], [18, { p: 'dlrTailCurl', ln: 10 }, 'sine'], [24, { p: 'dlrTailW', gh: 0.4 }, 'o'], [30, { p: 'dlrTailW', ln: -20 }, 'sine'],
      [34, { p: 'dlrTail', gh: 1 }, 'snap'], [40, 'dlrTail'], [48, { p: 'dlrTail', ln: 16, gh: 0 }, 'o'], [63, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 240], [11, 0]],
    hits: [
      { f: 3, n: 3, box: DLR_BOX_LOW, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'dlrKick', sfx: 'dlrSweep' },
      { f: 9, n: 3, box: DLR_BOX_LOW, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'dlrKick', sfx: 'dlrSweep' },
      { f: 18, n: 4, box: [-40, -90, 220, 90], dmg: 24, stun: 34, bstun: 11, kb: [0, -300], akb: [0, -360], stop: 5, h: 'low', fx: 'dlrTail', sfx: 'dlrWhip' },
      { f: 34, n: 4, box: [10, -200, 200, 200], dmg: 66, stun: 36, bstun: 16, kb: [300, 700], akb: [300, 1000], kd: true, gb: true, stop: 11, h: 'high', fx: 'dlrTail', sfx: 'dlrWhip', big: 2 },
    ],
    dlrServo: [[14, 22, 1, DLR_M_SWEEP], [24, 44, 1, DLR_M_OVER]],
    dlrLash: [
      { f0: 17, f1: 22, chain: 1, idx: 2, hit: { dmg: 24, stun: 34, bstun: 11, kb: [0, -300], akb: [0, -360], stop: 5, h: 'low', fx: 'dlrTail', sfx: 'dlrWhip' } },
      { f0: 33, f1: 38, chain: 1, idx: 3, hit: { dmg: 66, stun: 36, bstun: 16, kb: [300, 700], akb: [300, 1000], kd: true, gb: true, stop: 11, h: 'high', fx: 'dlrTail', sfx: 'dlrWhip', big: 2 } },
    ],
    noPush: [4, 33],
    ev: [[3, 'dlrSweepFx'], [9, 'dlrSweepFx'], [18, 'dlrTailFx'], [34, 'dlrTailSlamFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, dlrFoe(O), 70, 520);
      dlrComboForm(M, F, DLR_CAUDA, f, 13);
      if (!dlrCanHold(F, O)) return;
      if (f >= 4 && f <= 17) dlrPin(M, F, O, f, 4, 17, 'hitLow');
      if (f >= 19 && f <= 33) dlrHoldAt(O, F.x + F.face * 80, -40 - Math.min(30, (f - 19) * 3), 0.35, 'airHit');
    },
    cancel: ['X'], cw: [40, 58],
  },

  // ================= chute ↑: Lua Torta =================
  KCU: {
    name: 'Lua Torta', s: 3, a: 36, r: 22, multi: true,
    anim: [
      [0, 'dlrFlip2'], [1, { p: 'dlrMoonW', gh: 0.3 }, 'o'], [3, { p: 'dlrKnee', gh: 0.7 }, 'snap'], [6, { p: 'dlrMoonW', gh: 0.2 }, 'o'], [9, { p: 'dlrMoon', gh: 0.7 }, 'snap'],
      [12, { p: 'dlrApex', gh: 0.3 }, 'o'], [15, { p: 'dlrFlip2', gh: 0.7 }, 'snap'], [20, { p: 'dlrUpside', gh: 0.6 }, 'o'], [26, { p: 'dlrUpside', rot: 200 }, 'sine'],
      [30, { p: 'dlrAirStomp', gh: 1, rot: 360 }, 'snap'], [36, { p: 'dlrAirStomp', rot: 360 }], [46, { p: 'dlrFall', rot: 360, gh: 0 }, 'o'], [61, { p: 'ready', rot: 360 }, 'sine'],
    ],
    vel: [[0, 0], [2, 200], [8, 0]],
    hits: [
      { f: 3, n: 3, box: DLR_BOX, dmg: 24, stun: 30, bstun: 10, kb: [20, -240], akb: [20, -320], stop: 4, h: 'mid', fx: 'dlrKick', sfx: 'dlrKick' },
      { f: 9, n: 3, box: [-10, -220, 190, 230], dmg: 24, stun: 30, bstun: 10, kb: [0, -300], akb: [0, -300], stop: 4, h: 'mid', fx: 'dlrKick', sfx: 'dlrKick' },
      { f: 15, n: 3, box: [-20, -220, 200, 240], dmg: 24, stun: 34, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'dlrKick', sfx: 'dlrKick' },
      { f: 30, n: 4, box: [-40, -200, 220, 260], dmg: 64, stun: 36, bstun: 16, kb: [140, 1100], akb: [140, 1200], kd: true, gb: true, stop: 11, h: 'high', fx: 'dlrHeavy', sfx: 'dlrThud', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[3, 'dlrKickFx'], [9, 'dlrMoonFx'], [15, 'dlrMoonFx'], [30, 'dlrHeavyFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, dlrFoe(O), 72, 520);
      if (!dlrCanHold(F, O)) return;
      if (f >= 4 && f <= 8) dlrPin(M, F, O, f, 4, 8, 'hitHigh');
      if (f === 9) F.dlrY0 = F.y;
      if (f >= 9 && f <= 29) {
        dlrRiseTo(F, f, 9, 22, -200);
        const y = Math.min(F.y, F.y + F.vy * DT);
        dlrHoldAt(O, F.x + F.face * (f < 20 ? 62 : 30), y + (f < 20 ? -10 : 40), 0.45, 'airHit');
      }
    },
    cancel: ['X'], cw: [38, 56],
  },

  // ================= chute ←: Coice de Mariposa =================
  KCB: {
    name: 'Coice de Mariposa', s: 3, a: 38, r: 22, multi: true,
    anim: [
      [0, 'dlrMule2'], [1, { p: 'dlrMuleW', gh: 0.3 }, 'o'], [3, { p: 'dlrMule', gh: 0.7 }, 'snap'], [6, { p: 'dlrMuleW', gh: 0.2 }, 'o'], [9, { p: 'dlrMule2', gh: 0.7 }, 'snap'],
      [13, { p: 'dlrMoth', gh: 0.6 }, 'o'], [20, { p: 'dlrMoth', vis: 0.1 }, 'sine'], [22, { p: 'dlrKickW', vis: 1, gh: 0.3 }, 'snap'], [24, { p: 'dlrDance1', gh: 0.7 }, 'snap'],
      [29, { p: 'dlrMuleW', gh: 0.3 }, 'o'], [34, { p: 'dlrMule', gh: 1 }, 'snap'], [40, 'dlrMule'], [48, { p: 'dlrMuleEnd', gh: 0 }, 'o'], [63, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 120], [8, 0]],
    hits: [
      { f: 3, n: 3, box: DLR_BOX, dmg: 26, stun: 30, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'dlrKick', sfx: 'dlrKick' },
      { f: 9, n: 3, box: DLR_BOX, dmg: 26, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'dlrKick', sfx: 'dlrKick' },
      { f: 24, n: 3, box: DLR_BOX, dmg: 24, stun: 32, bstun: 11, kb: [0, 0], stop: 5, h: 'mid', fx: 'dlrKick', sfx: 'dlrKick', unblock: true },
      { f: 34, n: 4, box: [-20, -180, 230, 180], dmg: 58, stun: 36, bstun: 16, kb: [900, -340], akb: [900, -360], wb: true, stop: 10, h: 'mid', fx: 'dlrHeavy', sfx: 'dlrThud', big: 2 },
    ],
    noPush: [4, 33],
    ev: [[3, 'dlrKickFx'], [13, 'dlrMothCloudFx'], [24, 'dlrKickFx'], [34, 'dlrHeavyFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, dlrFoe(O), 72, 520);
      if (!dlrCanHold(F, O)) return;
      if (f === 18) dlrBlink(M, F, O, 72);
      if (f >= 4 && f <= 33) dlrPin(M, F, O, f, 4, 33, f < 18 ? 'hitMid' : 'hitHigh');
    },
    cancel: ['X'], cw: [40, 58],
  },
});
