// Ann — as etapas 2 e os dez combos fluidos (RITOS DO GELO VERDADEIRO; quatro usam a mecânica de verdade).
// Leve: Sinfonia de Geada · → Trilha da Garra (emerge na Garra · parede) · ↓ Grilhão Selado (quique) · ↑ Ascensão do
// Trono (quique) · ← Passo do Espectro. Chute: Aríete de Gelo (Fragmento-aríete) · → Avalanche Negra (parede) ·
// ↓ Sepultura Rasa (quique) · ↑ Coluna Sem Fim (quique) · ← Meia-Volta Glacial (o Fragmento explode no rival).
'use strict';

const ANV_CBOX = [0, -170, 170, 170];
const ANV_CBOX_LOW = [0, -80, 180, 80];
const ANV_CBOX_FIN = [-10, -190, 210, 190];
const ANV_CBOX_UP = [-20, -300, 170, 220];
const ANV_CB_GAP = 86;
// o Fragmento da Meia-Volta: armado (estoura no corpo do rival) só durante o golpe (gerente, ann-extra.js)
const ANV_FK_MINE = 3;

// salta por cima do rival num arco: de f0 a f1, até `gap` do outro lado; na chegada vira para ele
function anvVault(M, F, O, f, f0, f1, gap, peak) {
  if (f < f0 || f > f1) return;
  if (f === f0 || F.anvVf !== f - 1) {
    F.anvVx0 = F.x;
    const Q = anvFoe(O);
    F.anvVtx = clamp(Q.x + anvSide(Q.x - F.x, F.face) * gap, -anvLim(), anvLim());
  }
  F.anvVf = f;
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  anvGoTo(F, lerp(F.anvVx0, F.anvVtx, Ease.sine(u)), -peak * 4 * u * (1 - u));
  if (f === f1) F.face = anvSide(anvFoe(O).x - F.x, -F.face);
}
// vira estilhaços e reaparece a `gap` do rival, do outro lado (na parede, fica do lado de cá); vira para ele
function anvBlink(M, F, O, gap) {
  const Q = anvFoe(O), lim = anvLim(), side = anvSide(Q.x - F.x, F.face), x0 = F.x;
  let x = Q.x + side * gap;
  if (Math.abs(x) > lim) x = Q.x - side * gap;
  F.x = clamp(x, -lim, lim); F.vx = 0;
  F.face = anvSide(Q.x - F.x, -F.face);
  emit(M, 'anvBlink', F, { x0, x1: F.x });
}
// arrasta o rival pelo chão até x (a Garra o leva): base no fim do quadro anterior, igual nos dois slots
function anvDrag(O, x, k) {
  const Q = anvFoe(O);
  O.x = lerp(Q.x, clamp(x, -anvLim(), anvLim()), k); O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (O.y > -4 && O.anim !== 'anvPulled') playAnim(O, 'anvPulled');
}
// desce a Ann até o chão em (x) entre f0 e f1 (fim dos combos aéreos)
function anvDescend(F, f, f0, f1, x) {
  if (f < f0 || f > f1) return;
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  anvGoTo(F, lerp(F.x, x, 0.35), lerp(F.y, 0, Ease.sine(u)));
}

Object.assign(ANV_DEF.poses, anvPoses({
  // ---------- etapas 2 ----------
  anvStab2: { hip: [24, -78], ln: 24, hd: -12, hF: [-14, 24], hB: [64, -8], fF: [56, 0], fB: [-30, -4], aux: 0.5, glow: 0.5 },
  anvLowClaw2: { hip: [16, -48], ln: 42, hd: -12, hF: [-8, 32], hB: [60, 46], fF: [50, 0], fB: [-34, 0], aux: 0.5, glow: 0.4 },
  anvIcicle2: { hip: [6, -96], ln: -12, hd: -20, hF: [26, -62], hB: [12, -60], fF: [22, 0], fB: [-20, -6], aux: 0.3, glow: 1 },
  anvPullBack: { hip: [-10, -84], ln: -12, hd: 4, hF: [6, -4], hB: [-20, 20], fF: [24, 0], fB: [-34, 0], aux: 1, glow: 0.6 },
  anvKick2: { hip: [6, -86], ln: -18, hd: 4, hF: [-18, -6], hB: [30, -16], fF: [-24, 0], fB: [84, -58], glow: 0.4 },
  anvSkate2: { hip: [14, -84], ln: -14, hd: 4, hF: [-22, -20], hB: [30, -24], fF: [-26, 0], fB: [88, -34], glow: 0.5 },
  anvSweep: { hip: [10, -40], ln: 34, hd: -10, hF: [30, 30], hB: [-28, 16], fF: [96, -8], fB: [-28, 0], glow: 0.5 },
  anvSweep2: { hip: [10, -40], ln: 34, hd: -10, hF: [-20, 30], hB: [30, 16], fF: [-28, 0], fB: [96, -8], glow: 0.5 },
  anvMoon2: { hip: [4, -96], ln: -30, hd: 10, hF: [-20, -30], hB: [16, -30], fF: [-20, 0], fB: [30, -118], glow: 1 },
  anvRev2: { hip: [8, -86], ln: -22, hd: 8, hF: [-16, -18], hB: [24, -20], fF: [94, -46], fB: [-22, 0], glow: 0.6 },
  // ---------- combos ----------
  // a Garra: a palma bate no chão e chama a Garra sob o rival
  anvFloorPalmW: { hip: [-6, -80], ln: 8, hd: -2, hF: [24, -40], hB: [-20, 20], fF: [26, 0], fB: [-32, 0], aux: 1, glow: 0.5 },
  anvFloorPalm: { hip: [6, -48], ln: 46, hd: -14, hF: [50, 56], hB: [-16, 26], fF: [40, 0], fB: [-38, 0], aux: 1, glow: 1 },
  // conduz a Garra com a mão estendida, garras abertas
  anvConduct: { hip: [4, -82], ln: 6, hd: -10, hF: [62, -24], hB: [-24, 20], fF: [30, 0], fB: [-30, 0], aux: 1, glow: 0.8 },
  // o voo no salto e a cravada de cima
  anvRiseUp: { hip: [0, -92], ln: 20, hd: -16, hF: [30, -50], hB: [-20, -36], fF: [10, -46], fB: [-20, -30], aux: 0.6, glow: 0.6 },
  anvFlyKick: { hip: [0, -92], ln: -30, hd: 6, hF: [10, -24], hB: [-30, -30], fF: [88, -62], fB: [56, -40], glow: 1 },
  anvAxeUp: { hip: [-4, -88], ln: -10, hd: 4, hF: [30, -10], hB: [-30, -6], fF: [30, -124], fB: [-24, 0], glow: 0.4 },
  anvAxeDown: { hip: [10, -74], ln: 20, hd: 8, hF: [36, -4], hB: [-30, -10], fF: [70, -10], fB: [-30, 0], glow: 1 },
  anvRiseKickW: { hip: [0, -92], ln: 10, hd: -6, hF: [26, -20], hB: [-26, -10], fF: [10, -44], fB: [-14, -30], glow: 0.3 },
  anvRiseKickA: { hip: [0, -92], ln: -24, hd: -10, hF: [16, -16], hB: [-30, 10], fF: [70, -74], fB: [-10, -20], glow: 0.6 },
  anvRiseKickB: { hip: [0, -92], ln: -24, hd: -10, hF: [-20, -20], hB: [26, 10], fF: [-10, -20], fB: [70, -74], glow: 0.6 },
  anvAirStomp: { hip: [0, -90], ln: 14, hd: 10, hF: [30, -40], hB: [-30, -36], fF: [30, 4], fB: [-20, -30], glow: 1 },
  // o vulto de estilhaços (some e volta)
  anvShardOut: { hip: [0, -80], ln: 10, hd: -6, hF: [30, -10], hB: [-24, 14], fF: [22, 0], fB: [-26, 0], aux: 0.6, glow: 1, vis: 0 },
  anvKneeVault: { hip: [0, -90], ln: 20, hd: 4, hF: [24, -34], hB: [-26, -30], fF: [40, -50], fB: [-16, -30], glow: 0.4 },
  anvHeelDrop: { hip: [0, -90], ln: -14, hd: 8, hF: [20, -40], hB: [-26, -30], fF: [60, -20], fB: [-10, -40], glow: 0.7 },
}));

Object.assign(MOVES.ann, {
  // ================= etapas 2 =================
  LF2: {
    name: 'Segunda Estocada', s: 6, a: 3, r: 15,
    anim: [[0, 'anvStab'], [2, { p: 'anvJabW', gh: 0.3 }, 'o'], [6, { p: 'anvStab2', gh: 0.7 }, 'snap'], [9, { p: 'anvStab2', gh: 0.3 }], [16, { p: 'anvJabEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 560], [7, 200], [10, 0]],
    hits: [{ f: 6, n: 3, seg: ANV_ARM_B, pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [220, 0], stop: 5, h: 'mid', fx: 'anvIce', sfx: 'anvCut' }],
    ev: [[2, 'anvGlideFx'], [6, 'anvSlashFx']],
  },
  LD2: {
    name: 'Garra Rasa', s: 6, a: 3, r: 15,
    anim: [[0, 'anvLowClaw'], [2, { p: 'anvLowClawW', gh: 0.2 }, 'o'], [6, { p: 'anvLowClaw2', gh: 0.6 }, 'snap'], [9, 'anvLowClaw2'], [16, 'anvLowClawW', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [7, 0]],
    hits: [{ f: 6, n: 3, seg: ANV_ARM_B, pad: 20, dmg: 28, stun: 21, bstun: 11, kb: [180, 0], stop: 5, h: 'low', fx: 'anvIce', sfx: 'anvCut' }],
    ev: [[6, 'anvSlashFx']],
  },
  LU2: {
    name: 'Pingente Duplo', s: 7, a: 4, r: 18,
    anim: [[0, 'anvIcicle'], [3, { p: 'anvCrownW', gh: 0.2 }, 'o'], [7, { p: 'anvIcicle2', gh: 0.7 }, 'snap'], [11, 'anvIcicle2'], [18, { p: 'anvCrownTop', gh: 0 }, 'o'], [29, 'ready', 'sine']],
    hits: [{ f: 7, n: 4, box: [-10, -270, 120, 180], dmg: 30, stun: 24, bstun: 12, kb: [40, -720], akb: [40, -760], stop: 6, h: 'mid', fx: 'anvSpike', sfx: 'anvSpike' }],
    ev: [[7, 'anvIcicleFx']],
    jc: true,
  },
  LB2: {
    name: 'Revés que Puxa', s: 6, a: 4, r: 16,
    anim: [[0, 'anvBackhand'], [2, { p: 'anvBackhand', hF: [70, -16], gh: 0.2 }, 'o'], [6, { p: 'anvPullBack', gh: 0.6 }, 'snap'], [10, 'anvPullBack'], [17, 'anvSlashEnd', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [4, -200], [9, 0]],
    hits: [{ f: 6, n: 4, box: [0, -170, 150, 170], dmg: 30, stun: 22, bstun: 11, kb: [0, 0], pullTo: 70, stop: 5, h: 'mid', fx: 'anvIce', sfx: 'anvCut' }],
    ev: [[6, 'anvClawFx']],
  },
  K2: {
    name: 'Calcanhar Duplo', s: 6, a: 4, r: 15,
    anim: [[0, 'anvKick'], [2, { p: 'anvKickW', gh: 0.2 }, 'o'], [6, { p: 'anvKick2', gh: 0.8 }, 'snap'], [10, 'anvKick2'], [16, { p: 'anvKickEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 4, seg: ANV_HEEL_HIP, pad: 22, dmg: 40, stun: 22, bstun: 12, kb: [320, 0], stop: 6, h: 'mid', fx: 'anvKick', sfx: 'anvKick' }],
    ev: [[6, 'anvKickFx']],
  },
  KF2: {
    name: 'Patinação', s: 7, a: 4, r: 16,
    anim: [[0, 'anvGlideKick'], [3, { p: 'anvGlideKickW', gh: 0.3 }, 'o'], [7, { p: 'anvSkate2', gh: 0.8 }, 'snap'], [11, 'anvSkate2'], [17, { p: 'anvKickEnd', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 620], [9, 200], [12, 0]],
    hits: [{ f: 7, n: 4, seg: ANV_HEEL_HIP, pad: 22, dmg: 40, stun: 22, bstun: 12, kb: [360, 0], stop: 6, h: 'mid', fx: 'anvKick', sfx: 'anvKick' }],
    ev: [[2, 'anvSkateFx'], [7, 'anvKickFx']],
  },
  KD2: {
    name: 'Rasteira de Gelo', s: 6, a: 4, r: 16,
    anim: [[0, 'anvStomp'], [2, { p: 'anvLowClawW', gh: 0.2 }, 'o'], [6, { p: 'anvSweep2', gh: 0.8 }, 'snap'], [10, 'anvSweep2'], [17, 'anvLowClawW', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [7, 0]],
    hits: [{ f: 6, n: 4, seg: ANV_HEEL_HIP, pad: 22, dmg: 38, stun: 22, bstun: 12, kb: [220, 0], stop: 6, h: 'low', fx: 'anvKick', sfx: 'anvKick' }],
    ev: [[6, 'anvFrostFx']],
  },
  KU2: {
    name: 'Meia-Lua Alta', s: 7, a: 4, r: 19,
    anim: [[0, 'anvMoon'], [3, { p: 'anvMoonW', gh: 0.2 }, 'o'], [7, { p: 'anvMoon2', gh: 0.9 }, 'snap'], [11, 'anvMoon2'], [19, { p: 'anvKickEnd', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    hits: [{ f: 7, n: 4, seg: ANV_HEEL_HIP, pad: 24, dmg: 40, stun: 32, bstun: 12, kb: [40, -1000], akb: [40, -1000], stop: 7, h: 'mid', fx: 'anvKick', sfx: 'anvKick' }],
    ev: [[7, 'anvMoonFx']],
    jc: true,
  },
  KB2: {
    name: 'Coice Reverso', s: 7, a: 4, r: 17,
    anim: [[0, 'anvRev'], [3, { p: 'anvRevW', gh: 0.2 }, 'o'], [7, { p: 'anvRev2', gh: 0.8 }, 'snap'], [11, 'anvRev2'], [18, { p: 'anvKickEnd', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [8, 0]],
    hits: [{ f: 7, n: 4, seg: ANV_LEG_HIP, pad: 24, dmg: 42, stun: 24, bstun: 13, kb: [480, 0], stop: 7, h: 'mid', fx: 'anvKick', sfx: 'anvKick' }],
    ev: [[7, 'anvKickFx']],
  },

  // ================= combos fluidos de leve =================
  // sinfonia de geada: quatro talhos alternados e a lâmina que puxa do chão e lança
  LC: {
    name: 'Sinfonia de Geada', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'anvJab'], [1, { p: 'anvSlashW', gh: 0.2 }, 'o'], [3, { p: 'anvSlash', gh: 0.6 }, 'snap'], [6, { p: 'anvJabW', gh: 0.2 }, 'o'],
      [8, { p: 'anvJab', gh: 0.6 }, 'snap'], [11, { p: 'anvSlashW', gh: 0.2 }, 'o'], [13, { p: 'anvSlash', gh: 0.6 }, 'snap'],
      [16, { p: 'anvJabW', gh: 0.2 }, 'o'], [18, { p: 'anvStab', gh: 0.7 }, 'snap'], [21, { p: 'anvBladeW', gh: 0.3 }, 'o'],
      [25, { p: 'anvBlade', gh: 1 }, 'snap'], [31, 'anvBlade'], [40, { p: 'anvBladeEnd', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 200], [20, 140], [22, 0]],
    hits: [
      { f: 3, n: 3, box: ANV_CBOX, dmg: 20, stun: 30, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'anvIce', sfx: 'anvCut' },
      { f: 8, n: 3, box: ANV_CBOX, dmg: 20, stun: 30, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'anvIce', sfx: 'anvCut' },
      { f: 13, n: 3, box: ANV_CBOX, dmg: 20, stun: 30, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'anvIce', sfx: 'anvCut' },
      { f: 18, n: 3, box: ANV_CBOX, dmg: 20, stun: 30, bstun: 10, kb: [30, 0], stop: 5, h: 'mid', fx: 'anvIce', sfx: 'anvCut' },
      { f: 25, n: 4, box: ANV_CBOX_UP, dmg: 36, stun: 36, bstun: 16, kb: [480, -880], akb: [460, -900], stop: 10, h: 'mid', fx: 'anvHeavy', sfx: 'anvHeavy', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[3, 'anvSlashFx'], [8, 'anvClawFx'], [13, 'anvSlashFx'], [18, 'anvClawFx'], [21, 'anvFrostFx'], [25, 'anvBladeFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, anvFoe(O), ANV_CB_GAP, 520);
      if (f >= 4 && f <= 24 && anvPin(M, F, O, f, 4, 24, 'hitMid')) anvCarryAhead(F, O, ANV_CB_GAP, 0.4);
    },
    cancel: ['X'], cw: [29, 45],
  },
  // trilha da garra: a estocada, a palma no chão chama a Garra sob o rival, ela o arrasta à frente com dois rasgos; Ann
  // vira estilhaços e emerge nela, atrás dele, para o arremesso contra a parede
  LCF: {
    name: 'Trilha da Garra', s: 3, a: 43, r: 22, multi: true,
    anim: [
      [0, 'anvStab'], [1, { p: 'anvJabW', gh: 0.2 }, 'o'], [3, { p: 'anvStab', gh: 0.6 }, 'snap'], [6, { p: 'anvFloorPalmW', gh: 0.3 }, 'o'],
      [10, { p: 'anvFloorPalm', gh: 0.8 }, 'snap'], [14, 'anvFloorPalm'], [18, { p: 'anvConduct', gh: 0.3 }, 'o'], [28, 'anvConduct'],
      [31, { p: 'anvShardOut', gh: 0.8 }, 'o'], [36, { p: 'anvShardOut', gh: 0.8 }], [37, { p: 'anvPalmW', gh: 0.6 }, 'snap'],
      [42, { p: 'anvPalm', gh: 1 }, 'snap'], [48, 'anvPalm'], [56, { p: 'anvPalmEnd', gh: 0 }, 'o'], [68, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [5, 0], [40, 0], [41, 520], [45, 0]],
    hits: [
      { f: 3, n: 3, box: ANV_CBOX, dmg: 22, stun: 34, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'anvIce', sfx: 'anvCut' },
      { f: 12, n: 3, box: [20, -150, 200, 150], dmg: 24, stun: 36, bstun: 12, kb: [0, 0], stop: 5, h: 'low', fx: 'anvClaw', sfx: 'anvClaw' },
      { f: 20, n: 3, box: [20, -150, 340, 150], dmg: 20, stun: 36, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'anvClaw', sfx: 'anvClaw' },
      { f: 28, n: 3, box: [20, -150, 400, 150], dmg: 20, stun: 36, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'anvClaw', sfx: 'anvClaw' },
      { f: 42, n: 4, box: ANV_CBOX_FIN, dmg: 40, stun: 36, bstun: 16, kb: [960, -300], akb: [940, -320], wb: true, stop: 10, h: 'mid', fx: 'anvSpike', sfx: 'anvHeavy', big: 2 },
    ],
    noPush: [4, 41],
    ev: [[3, 'anvClawFx'], [10, 'anvGarraFx'], [31, 'anvShardOutFx'], [37, 'anvEmergeFx'], [42, 'anvPalmFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, anvFoe(O), ANV_CB_GAP, 520);
      if (!anvCanHold(F, O)) return;
      if (f >= 4 && f <= 11) { anvPin(M, F, O, f, 4, 11, 'hitMid'); return; }
      // a Garra arrasta: 6,5 u por quadro, como a Garra Errante
      if (f === 12) F.anvTrail0 = anvFoe(O).x;
      if (f >= 12 && f <= 34) anvDrag(O, F.anvTrail0 + F.face * ANV_GARRA_V * DT * (f - 12), 0.7);
      if (f >= 35 && f <= 41) anvPin(M, F, O, f, 35, 41, 'hitMid');
      if (f === 36) anvBlink(M, F, O, -ANV_CB_GAP);
    },
    cancel: ['X'], cw: [46, 62],
  },
  // grilhão selado: a palma congela o chão e prende os pés, três espinhos rasteiros e o pisão que crava
  LCD: {
    name: 'Grilhão Selado', s: 3, a: 26, r: 24, multi: true,
    anim: [
      [0, 'anvLowClaw'], [1, { p: 'anvShackleW', gh: 0.2 }, 'o'], [3, { p: 'anvShackle', gh: 0.6 }, 'snap'], [7, { p: 'anvLowClawW', gh: 0.2 }, 'o'],
      [9, { p: 'anvLowClaw', gh: 0.6 }, 'snap'], [12, { p: 'anvLowClawW', gh: 0.2 }, 'o'], [14, { p: 'anvLowClaw2', gh: 0.6 }, 'snap'],
      [17, { p: 'anvLowClawW', gh: 0.2 }, 'o'], [19, { p: 'anvLowClaw', gh: 0.6 }, 'snap'], [22, { p: 'anvStompW', gh: 0.3 }, 'o'],
      [26, { p: 'anvStomp', gh: 1 }, 'snap'], [32, 'anvStomp'], [40, { p: 'anvStompW', gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 180], [6, 0]],
    hits: [
      { f: 3, n: 3, box: ANV_CBOX_LOW, dmg: 26, stun: 34, bstun: 12, kb: [20, 0], stop: 5, h: 'low', fx: 'anvRoot', sfx: 'anvRoot', anvRoot: 40 },
      { f: 9, n: 3, box: ANV_CBOX_LOW, dmg: 22, stun: 30, bstun: 10, kb: [20, 0], stop: 4, h: 'low', fx: 'anvSpike', sfx: 'anvSpike' },
      { f: 14, n: 3, box: ANV_CBOX_LOW, dmg: 22, stun: 30, bstun: 10, kb: [20, 0], stop: 4, h: 'low', fx: 'anvSpike', sfx: 'anvSpike' },
      { f: 19, n: 3, box: ANV_CBOX_LOW, dmg: 22, stun: 30, bstun: 10, kb: [20, 0], stop: 5, h: 'low', fx: 'anvSpike', sfx: 'anvSpike' },
      { f: 26, n: 4, box: ANV_CBOX_FIN, dmg: 32, stun: 36, bstun: 16, kb: [120, 900], akb: [120, 950], kd: true, gb: true, stop: 10, h: 'mid', fx: 'anvHeavy', sfx: 'anvHeavy', big: 2 },
    ],
    noPush: [4, 25],
    ev: [[3, 'anvShackleFx'], [9, 'anvStompFx'], [14, 'anvStompFx'], [19, 'anvStompFx'], [26, 'anvTombFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, anvFoe(O), ANV_CB_GAP, 520);
      if (f >= 4 && f <= 25 && anvPin(M, F, O, f, 4, 25, 'anvRooted')) anvCarryAhead(F, O, ANV_CB_GAP, 0.3);
    },
    cancel: ['X'], cw: [30, 46],
  },
  // ascensão do trono: a palma sobe, a coluna de gelo negro ergue o rival, Ann sobe atrás, o leque no alto e a cravada
  LCU: {
    name: 'Ascensão do Trono', s: 3, a: 37, r: 22, multi: true,
    anim: [
      [0, 'anvIcicle'], [1, { p: 'anvIcicleW', gh: 0.2 }, 'o'], [3, { p: 'anvIcicle', gh: 0.6 }, 'snap'], [6, { p: 'anvThroneW', gh: 0.3 }, 'o'],
      [9, { p: 'anvThrone', gh: 0.9 }, 'snap'], [13, 'anvThrone'], [15, { p: 'anvRiseUp', gh: 0.6 }, 'o'], [22, { p: 'anvAirFan', gh: 0.8 }, 'snap'],
      [26, { p: 'anvAirHammerW', gh: 0.3 }, 'o'], [32, { p: 'anvAirHammer', gh: 1 }, 'snap'], [38, 'anvAirHammer'],
      [46, { p: 'anvLand', gh: 0 }, 'o'], [62, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: ANV_CBOX, dmg: 22, stun: 34, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'anvIce', sfx: 'anvCut' },
      { f: 9, n: 3, box: ANV_CBOX_UP, dmg: 30, stun: 40, bstun: 12, kb: [20, -700], akb: [20, -700], stop: 6, h: 'mid', fx: 'anvSpike', sfx: 'anvSpike' },
      { f: 22, n: 3, box: [-30, -150, 200, 200], dmg: 24, stun: 40, bstun: 10, kb: [20, -200], akb: [20, -200], stop: 5, h: 'mid', fx: 'anvIce', sfx: 'anvCut' },
      { f: 32, n: 4, box: [-40, -120, 220, 220], dmg: 50, stun: 36, bstun: 16, kb: [100, 1000], akb: [100, 1000], gb: true, stop: 10, h: 'high', fx: 'anvHeavy', sfx: 'anvHeavy', big: 2 },
    ],
    noPush: [4, 40],
    ev: [[3, 'anvIcicleFx'], [9, 'anvThroneFx'], [15, 'anvGlideFx'], [22, 'anvFanFx'], [32, 'anvBlockFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, anvFoe(O), ANV_CB_GAP, 520);
      if (f >= 4 && f <= 8) anvPin(M, F, O, f, 4, 8, 'hitMid');
      if (f === 9) { F.anvLx0 = anvFoe(O).x; F.anvAx0 = F.x; }
      const held = anvCanHold(F, O);
      // a coluna ergue o rival até 230 u; Ann sobe atrás, à frente dele
      if (held && f >= 10 && f <= 31) {
        const u = Math.min(1, (f - 9) / 12);
        anvHoldAt(O, F.anvLx0, -230 * Ease.sine(u) - (f > 21 ? 8 * (f - 21) : 0), 0.6, 'airHit');
      }
      if (f >= 14 && f <= 31) {
        const u = Math.min(1, (f - 13) / 10);
        anvGoTo(F, lerp(F.anvAx0, (held ? F.anvLx0 : F.x) - F.face * 70, Ease.sine(u)), -260 * Ease.sine(u) + (f > 23 ? 6 * (f - 23) : 0));
      }
      anvDescend(F, f, 34, 44, F.x);
    },
    cancel: ['X'], cw: [36, 54],
  },
  // passo do espectro: o revés, a garra, Ann vira estilhaços, reaparece atrás do rival, dois talhos e a palma que o
  // manda embora para o lado de onde ela veio
  LCB: {
    name: 'Passo do Espectro', s: 3, a: 34, r: 22, multi: true,
    anim: [
      [0, 'anvBackhand'], [1, { p: 'anvBackhandW', gh: 0.2 }, 'o'], [3, { p: 'anvBackhand', gh: 0.6 }, 'snap'], [6, { p: 'anvSlashW', gh: 0.2 }, 'o'],
      [8, { p: 'anvSlash', gh: 0.6 }, 'snap'], [11, { p: 'anvShardOut', gh: 0.9 }, 'o'], [17, { p: 'anvShardOut', gh: 0.9 }],
      [18, { p: 'anvJabW', gh: 0.6 }, 'snap'], [20, { p: 'anvJab', gh: 0.6 }, 'snap'], [24, { p: 'anvLowClawW', gh: 0.2 }, 'o'],
      [26, { p: 'anvLowClaw', gh: 0.6 }, 'snap'], [29, { p: 'anvPalmW', gh: 0.3 }, 'o'], [33, { p: 'anvPalm', gh: 1 }, 'snap'],
      [39, 'anvPalm'], [47, { p: 'anvPalmEnd', gh: 0 }, 'o'], [59, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 200], [6, 0], [31, 0], [32, 480], [36, 0]],
    hits: [
      { f: 3, n: 3, box: ANV_CBOX, dmg: 24, stun: 34, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'anvIce', sfx: 'anvCut' },
      { f: 8, n: 3, box: ANV_CBOX, dmg: 20, stun: 34, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'anvIce', sfx: 'anvCut' },
      { f: 20, n: 3, box: ANV_CBOX, dmg: 20, stun: 34, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'anvIce', sfx: 'anvCut' },
      { f: 26, n: 3, box: ANV_CBOX_LOW, dmg: 20, stun: 34, bstun: 10, kb: [20, 0], stop: 5, h: 'low', fx: 'anvIce', sfx: 'anvCut' },
      { f: 33, n: 4, box: ANV_CBOX_FIN, dmg: 40, stun: 36, bstun: 16, kb: [980, -320], akb: [960, -340], wb: true, stop: 10, h: 'mid', fx: 'anvSpike', sfx: 'anvHeavy', big: 2 },
    ],
    noPush: [4, 32],
    ev: [[3, 'anvClawFx'], [8, 'anvSlashFx'], [11, 'anvShardOutFx'], [18, 'anvEmergeFx'], [20, 'anvClawFx'], [26, 'anvSlashFx'], [33, 'anvPalmFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, anvFoe(O), ANV_CB_GAP, 520);
      if (!anvCanHold(F, O)) return;
      if (f >= 4 && f <= 32) anvPin(M, F, O, f, 4, 32, 'hitMid');
      if (f >= 4 && f <= 10) anvCarryAhead(F, O, ANV_CB_GAP, 0.4);
      if (f === 18) anvBlink(M, F, O, ANV_CB_GAP);
    },
    cancel: ['X'], cw: [37, 53],
  },

  // ================= combos fluidos de chute =================
  // aríete de gelo: três chutes; um Fragmento brota do chão à frente e o último chute o manda como aríete
  KC: {
    name: 'Aríete de Gelo', s: 3, a: 31, r: 22, multi: true, anvRam: true,
    anim: [
      [0, 'anvKick'], [1, { p: 'anvKickW', gh: 0.2 }, 'o'], [3, { p: 'anvKick', gh: 0.7 }, 'snap'], [6, { p: 'anvKickW', gh: 0.2 }, 'o'],
      [9, { p: 'anvKick2', gh: 0.7 }, 'snap'], [12, { p: 'anvRevW', gh: 0.2 }, 'o'], [15, { p: 'anvRev2', gh: 0.7 }, 'snap'],
      [19, { p: 'anvStompW', gh: 0.2 }, 'o'], [21, { p: 'anvStomp', gh: 0.6 }, 'snap'], [25, { p: 'anvKickW', gh: 0.3 }, 'o'],
      [30, { p: 'anvKick', gh: 1 }, 'snap'], [36, 'anvKick'], [44, { p: 'anvKickEnd', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 220], [17, 120], [19, 0]],
    hits: [
      { f: 3, n: 3, box: ANV_CBOX, dmg: 26, stun: 34, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'anvKick', sfx: 'anvKick' },
      { f: 9, n: 3, box: ANV_CBOX, dmg: 26, stun: 34, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'anvKick', sfx: 'anvKick' },
      { f: 15, n: 3, box: ANV_CBOX, dmg: 26, stun: 40, bstun: 10, kb: [30, 0], stop: 5, h: 'mid', fx: 'anvKick', sfx: 'anvKick' },
      { f: 30, n: 4, box: [0, -170, 190, 150], dmg: 40, stun: 36, bstun: 16, kb: [700, -260], akb: [680, -320], stop: 10, h: 'mid', fx: 'anvHeavy', sfx: 'anvHeavy', big: 2 },
    ],
    noPush: [4, 29],
    ev: [[3, 'anvKickFx'], [9, 'anvKickFx'], [15, 'anvKickFx'], [21, 'anvStompFx'], [30, 'anvKickFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, anvFoe(O), ANV_CB_GAP + 24, 520);
      // o Fragmento brota entre os dois e sobe até a altura do quadril
      if (f === 21 && (F.hitMask & 1)) anvFragSpawn(M, F, F.x + F.face * 48, -20, 0, -700, F.face * 4, 'combo');
      if (f >= 4 && f <= 29 && anvPin(M, F, O, f, 4, 29, 'hitMid')) anvCarryAhead(F, O, ANV_CB_GAP + 24, 0.4);
    },
    cancel: ['X'], cw: [34, 50],
  },
  // avalanche negra: patinação, dois chutes deslizados e a voadora que leva à parede
  KCF: {
    name: 'Avalanche Negra', s: 3, a: 25, r: 22, multi: true,
    anim: [
      [0, 'anvGlideKick'], [1, { p: 'anvGlideKickW', gh: 0.3 }, 'o'], [3, { p: 'anvGlideKick', gh: 0.7 }, 'snap'], [6, { p: 'anvGlideKickW', gh: 0.3 }, 'o'],
      [9, { p: 'anvSkate2', gh: 0.7 }, 'snap'], [12, { p: 'anvGlideKickW', gh: 0.3 }, 'o'], [15, { p: 'anvGlideKick', gh: 0.7 }, 'snap'],
      [18, { p: 'anvCrouch', gh: 0.3 }, 'o'], [21, { p: 'anvRiseUp', gh: 0.6 }, 'o'], [24, { p: 'anvFlyKick', gh: 1 }, 'snap'],
      [30, 'anvFlyKick'], [37, { p: 'anvLand', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 360], [17, 300], [18, 0]],
    hits: [
      { f: 3, n: 3, box: ANV_CBOX, dmg: 30, stun: 34, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'anvKick', sfx: 'anvKick' },
      { f: 9, n: 3, box: ANV_CBOX, dmg: 30, stun: 34, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'anvKick', sfx: 'anvKick' },
      { f: 15, n: 3, box: ANV_CBOX, dmg: 30, stun: 36, bstun: 10, kb: [30, 0], stop: 5, h: 'mid', fx: 'anvKick', sfx: 'anvKick' },
      { f: 24, n: 4, box: [-10, -230, 220, 220], dmg: 48, stun: 36, bstun: 16, kb: [980, -280], akb: [960, -320], wb: true, stop: 10, h: 'mid', fx: 'anvHeavy', sfx: 'anvHeavy', big: 2 },
    ],
    noPush: [4, 23],
    ev: [[1, 'anvSkateFx'], [3, 'anvKickFx'], [9, 'anvKickFx'], [15, 'anvKickFx'], [21, 'anvGlideFx'], [24, 'anvKickFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, anvFoe(O), ANV_CB_GAP, 560);
      if (f >= 4 && f <= 23 && anvPin(M, F, O, f, 4, 23, 'hitMid')) anvCarryAhead(F, O, ANV_CB_GAP, 0.4);
      // a voadora: salto baixo e longo
      if (f >= 20 && f <= 32) {
        if (f === 20) F.anvLx0 = F.x;
        const u = (f - 19) / 13;
        anvGoTo(F, F.anvLx0 + F.face * 120 * Ease.sine(u), -110 * 4 * u * (1 - u));
      }
    },
    cancel: ['X'], cw: [28, 42],
  },
  // sepultura rasa: duas rasteiras e o machado de calcanhar que sela o rival numa lápide de gelo
  KCD: {
    name: 'Sepultura Rasa', s: 3, a: 23, r: 22, multi: true,
    anim: [
      [0, 'anvStomp'], [1, { p: 'anvLowClawW', gh: 0.2 }, 'o'], [3, { p: 'anvSweep', gh: 0.8 }, 'snap'], [6, { p: 'anvLowClawW', gh: 0.2 }, 'o'],
      [9, { p: 'anvSweep2', gh: 0.8 }, 'snap'], [12, { p: 'anvKickW', gh: 0.2 }, 'o'], [16, { p: 'anvAxeUp', gh: 0.6 }, 'o'],
      [19, { p: 'anvAxeDown', gh: 1 }, 'snap'], [25, 'anvAxeDown'], [34, { p: 'anvStompW', gh: 0 }, 'o'], [48, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 200], [11, 0]],
    hits: [
      { f: 3, n: 3, box: ANV_CBOX_LOW, dmg: 30, stun: 34, bstun: 10, kb: [30, 0], stop: 4, h: 'low', fx: 'anvKick', sfx: 'anvKick' },
      { f: 9, n: 3, box: ANV_CBOX_LOW, dmg: 30, stun: 38, bstun: 10, kb: [30, 0], stop: 5, h: 'low', fx: 'anvKick', sfx: 'anvKick' },
      { f: 19, n: 4, box: ANV_CBOX_FIN, dmg: 72, stun: 36, bstun: 16, kb: [80, 950], akb: [80, 1000], kd: true, gb: true, stop: 10, h: 'high', fx: 'anvTomb', sfx: 'anvTomb', big: 2 },
    ],
    noPush: [4, 18],
    ev: [[3, 'anvFrostFx'], [9, 'anvFrostFx'], [16, 'anvGlideFx'], [19, 'anvTombFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, anvFoe(O), ANV_CB_GAP, 520);
      if (f >= 4 && f <= 18 && anvPin(M, F, O, f, 4, 18, 'hitLow')) anvCarryAhead(F, O, ANV_CB_GAP, 0.3);
    },
    cancel: ['X'], cw: [27, 41],
  },
  // coluna sem fim: a meia-lua ergue, dois chutes sobem atrás do rival e o pisão de cima crava
  KCU: {
    name: 'Coluna Sem Fim', s: 3, a: 27, r: 20, multi: true,
    anim: [
      [0, 'anvMoon'], [1, { p: 'anvMoonW', gh: 0.2 }, 'o'], [3, { p: 'anvMoon', gh: 0.9 }, 'snap'], [7, { p: 'anvRiseUp', gh: 0.5 }, 'o'],
      [10, { p: 'anvRiseKickW', gh: 0.2 }, 'o'], [12, { p: 'anvRiseKickA', gh: 0.7 }, 'snap'], [15, { p: 'anvRiseKickW', gh: 0.2 }, 'o'],
      [18, { p: 'anvRiseKickB', gh: 0.7 }, 'snap'], [21, { p: 'anvAirHeelW', gh: 0.3 }, 'o'], [26, { p: 'anvAirStomp', gh: 1 }, 'snap'],
      [31, 'anvAirStomp'], [38, { p: 'anvLand', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: ANV_CBOX_UP, dmg: 26, stun: 40, bstun: 10, kb: [20, -800], akb: [20, -800], stop: 5, h: 'mid', fx: 'anvKick', sfx: 'anvKick' },
      { f: 12, n: 3, box: [-20, -160, 190, 200], dmg: 24, stun: 40, bstun: 10, kb: [20, -200], akb: [20, -200], stop: 4, h: 'mid', fx: 'anvKick', sfx: 'anvKick' },
      { f: 18, n: 3, box: [-20, -160, 190, 200], dmg: 24, stun: 40, bstun: 10, kb: [20, -200], akb: [20, -200], stop: 5, h: 'mid', fx: 'anvKick', sfx: 'anvKick' },
      { f: 26, n: 4, box: [-40, -100, 220, 220], dmg: 42, stun: 36, bstun: 16, kb: [100, 1000], akb: [100, 1000], gb: true, stop: 10, h: 'high', fx: 'anvHeavy', sfx: 'anvHeavy', big: 2 },
    ],
    noPush: [4, 34],
    ev: [[3, 'anvMoonFx'], [7, 'anvGlideFx'], [12, 'anvKickFx'], [18, 'anvKickFx'], [26, 'anvBlockFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, anvFoe(O), ANV_CB_GAP, 520);
      if (f === 4) { F.anvLx0 = anvFoe(O).x; F.anvAx0 = F.x; }
      const held = anvCanHold(F, O);
      if (held && f >= 4 && f <= 25) {
        const u = Math.min(1, (f - 3) / 14);
        anvHoldAt(O, F.anvLx0, -220 * Ease.sine(u) - (f > 17 ? 10 * (f - 17) : 0), 0.6, 'airHit');
      }
      if (f >= 7 && f <= 26) {
        const u = Math.min(1, (f - 6) / 12);
        anvGoTo(F, lerp(F.anvAx0, (held ? F.anvLx0 : F.x) - F.face * 66, Ease.sine(u)), -250 * Ease.sine(u) + (f > 18 ? 4 * (f - 18) : 0));
      }
      anvDescend(F, f, 28, 38, F.x);
    },
    cancel: ['X'], cw: [30, 44],
  },
  // meia-volta glacial: o calcanhar, o pisão faz um Fragmento subir do chão, Ann passa por cima do rival com o calcanhar
  // descendo e o coice o joga contra o Fragmento que caiu atrás dele (o Fragmento armado estoura no corpo)
  KCB: {
    name: 'Meia-Volta Glacial', s: 3, a: 34, r: 22, multi: true,
    anim: [
      [0, 'anvRev'], [1, { p: 'anvRevW', gh: 0.2 }, 'o'], [3, { p: 'anvRev', gh: 0.7 }, 'snap'], [6, { p: 'anvStompW', gh: 0.2 }, 'o'],
      [8, { p: 'anvStomp', gh: 0.6 }, 'snap'], [10, { p: 'anvCrouch', gh: 0.3 }, 'o'], [13, { p: 'anvKneeVault', gh: 0.6 }, 'o'],
      [16, { p: 'anvHeelDrop', gh: 0.8 }, 'snap'], [21, { p: 'anvLand', gh: 0.3 }, 'o'], [24, { p: 'anvRevW', gh: 0.3 }, 'o'],
      [28, { p: 'anvRev2', gh: 1 }, 'snap'], [34, 'anvRev2'], [44, { p: 'anvKickEnd', gh: 0 }, 'o'], [59, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: ANV_CBOX, dmg: 28, stun: 34, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'anvKick', sfx: 'anvKick' },
      { f: 16, n: 3, box: [-60, -150, 160, 220], dmg: 22, stun: 40, bstun: 10, kb: [0, 0], stop: 5, h: 'high', fx: 'anvKick', sfx: 'anvKick' },
      { f: 28, n: 4, box: ANV_CBOX_FIN, dmg: 48, stun: 36, bstun: 16, kb: [760, -300], akb: [740, -340], stop: 10, h: 'mid', fx: 'anvHeavy', sfx: 'anvHeavy', big: 2 },
    ],
    noPush: [4, 27],
    ev: [[3, 'anvKickFx'], [8, 'anvStompFx'], [13, 'anvGlideFx'], [16, 'anvKickFx'], [28, 'anvKickFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, anvFoe(O), ANV_CB_GAP, 520);
      // o Fragmento sobe no pé dela, quase reto, e cai onde ela estava (atrás do rival depois da passagem)
      if (f === 8 && (F.hitMask & 1)) {
        const i = anvFragSpawn(M, F, F.x + F.face * 18, -24, -F.face * 50, -720, F.face * 9, 'combo');
        if (i >= 0) F.anvFk[i] = ANV_FK_MINE;
      }
      if (!anvCanHold(F, O)) return;
      if (f >= 4 && f <= 27) anvPin(M, F, O, f, 4, 27, 'hitMid');
      anvVault(M, F, O, f, 11, 21, ANV_CB_GAP, 150);
    },
    cancel: ['X'], cw: [32, 48],
  },
});
