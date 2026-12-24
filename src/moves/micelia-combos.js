// Micélia — os dez combos fluidos (o terceiro tempo de cada sequência, depois da etapa 2). Cada um são três tempos, com
// o rival seguro entre os acertos (a posição é a do fim do quadro anterior: igual nos dois slots):
// Leve: parado Três Estações (palma, dorso e as duas palmas que brotam juntas · empurra); → Corrida do Fio (dedo no
// peito, corrida curta com o ombro e os dez dedos em leque · parede); ↓ Folha Podre (toca o pulso, desce com ele de
// joelhos e as duas palmas fazem o chão brotar · derruba); ↑ Colheita (a mão entra por baixo, arranca pela raiz e ergue ·
// lança); ← Véu da Noiva (envolve no véu, dá a volta por trás pelo chão e solta de costas · troca de lado).
// Chute: parado Dança da Roda (dois passos do anel de fadas em volta dele e o calcanhar que crava · derruba); → Marcha do
// Bosque (dois passos que empurram e a batida de quadril · parede); ↓ Rastro de Raiz (canela, canela e o giro ajoelhado ·
// derruba); ↑ Salto do Esporo (joelho, a subida de chapéu aberto e o calcanhar que desce · quica); ← Volta do Anel (o pé
// empurra, ela plana por cima e a saia de prateleiras bate de costas · troca de lado).
'use strict';

// caixas dos acertos dos combos (x à frente, y para cima negativo): meio do corpo, baixo, alto e o final largo
const MCL_CB = [2, -150, 114, 122];
const MCL_CB_LOW = [6, -62, 122, 62];
const MCL_CB_HIGH = [0, -230, 116, 196];
const MCL_CB_FIN = [-4, -160, 134, 140];

Object.assign(MCL_DEF.poses, mclPoses({
  // as duas palmas juntas, pulsos colados, abrindo como um chapéu
  mclTwinW: { hip: [-8, -70], ln: 4, hd: 6, hF: [16, 6], hB: [12, 10], fF: [34, 0], fB: [-40, 0], aux: 0, pl: 0.6 },
  mclTwin: { hip: [18, -72], ln: 24, hd: -10, hF: [58, -22], hB: [56, -4], fF: [60, 0], fB: [-34, -4], aux: 1, pl: -0.4 },
  // o ombro da corrida
  mclRushW: { hip: [-10, -62], ln: 26, hd: -6, hF: [10, 26], hB: [-26, 16], fF: [34, 0], fB: [-46, 0] },
  mclRush: { hip: [22, -66], ln: 34, hd: -12, hF: [6, 30], hB: [-34, 14], fF: [62, 0], fB: [-38, -10] },
  // os dez dedos em leque
  mclFanW: { hip: [-4, -74], ln: -6, hd: 4, hF: [2, -20], hB: [-4, -12], fF: [38, 0], fB: [-38, 0], aux: 0 },
  mclFan: { hip: [18, -72], ln: 22, hd: -10, hF: [60, -26], hB: [62, 6], fF: [60, 0], fB: [-34, -4], aux: 1 },
  // o pulso e a descida
  mclWrist: { hip: [6, -70], ln: 16, hd: -4, hF: [56, 4], hB: [22, 14], fF: [44, 0], fB: [-36, 0] },
  mclKneelPull: { hip: [0, -40], ln: 24, hd: 4, hF: [44, 26], hB: [20, 32], fF: [44, 0], fB: [-32, -4], pl: 0.4 },
  mclRotW: { hip: [-2, -46], ln: 8, hd: -4, hF: [26, -34], hB: [12, -36], fF: [42, 0], fB: [-32, -2], aux: 0.6 },
  mclRot: { hip: [6, -34], ln: 46, hd: 2, hF: [50, 34], hB: [38, 38], fF: [44, 0], fB: [-34, -4], aux: 0, pl: 1 },
  // a colheita: a mão entra por baixo, puxa e ergue com as duas
  mclDig: { hip: [6, -50], ln: 38, hd: -4, hF: [54, 30], hB: [-10, 24], fF: [46, 0], fB: [-38, 0], pl: 0.6 },
  mclUproot: { hip: [-2, -64], ln: 8, hd: 2, hF: [44, 18], hB: [38, 24], fF: [44, 0], fB: [-40, 0] },
  mclHarvest: { hip: [4, -92], ln: -10, hd: -22, hF: [32, -56], hB: [20, -58], fF: [36, 0], fB: [-28, -4], aux: 1, pl: -0.8 },
  // o véu que envolve, a volta e a soltura de costas
  mclWrapW: { hip: [-6, -76], ln: -10, hd: 4, hF: [30, -44], hB: [-14, -34], fF: [32, 0], fB: [-36, 0] },
  mclWrap: { hip: [8, -72], ln: 20, hd: -4, hF: [52, 10], hB: [48, -16], fF: [46, 0], fB: [-34, 0] },
  mclGlideBy: { hip: [4, -68], ln: 14, hd: -8, hF: [-24, -10], hB: [-40, 0], fF: [32, 0], fB: [-36, -6], aux: 0.6 },
  mclUnveil: { hip: [10, -76], ln: 14, hd: -8, hF: [60, -18], hB: [-46, -20], fF: [50, 0], fB: [-36, 0], aux: 1, pl: -0.5 },
  // a roda: passos cruzados, os braços em arco
  mclRingStepA: { hip: [6, -80], ln: -10, hd: 6, hF: [34, -28], hB: [-38, -18], fF: [80, -26], fB: [-20, 0], aux: 0.6 },
  mclRingStepB: { hip: [10, -80], ln: -6, hd: 2, hF: [-24, -26], hB: [40, -20], fF: [-10, 0], fB: [84, -34], aux: 0.6 },
  mclAxeUp: { hip: [0, -86], ln: -14, hd: 6, hF: [36, -30], hB: [-38, -22], fF: [32, -122], fB: [-22, 0], aux: 1 },
  mclAxeDown: { hip: [10, -60], ln: 24, hd: -4, hF: [38, 8], hB: [-32, 12], fF: [62, 0], fB: [-32, 0], aux: 0 },
  // a marcha: a sola empurra o joelho, a outra o quadril
  mclMarchA: { hip: [12, -78], ln: -8, hd: 0, hF: [26, 16], hB: [-30, 16], fF: [84, -34], fB: [-28, 0], aux: 0.5 },
  mclMarchB: { hip: [16, -78], ln: -10, hd: 0, hF: [28, 14], hB: [-30, 14], fF: [-18, 0], fB: [88, -44], aux: 0.5 },
  // o giro ajoelhado
  mclShin: { hip: [4, -56], ln: 14, hd: -4, hF: [32, 18], hB: [-26, 20], fF: [84, -10], fB: [-32, 0] },
  mclShinB: { hip: [8, -56], ln: 16, hd: -4, hF: [34, 16], hB: [-24, 22], fF: [-14, 0], fB: [86, -10] },
  mclSpinKneel: { hip: [0, -36], ln: 26, hd: 0, hF: [30, 26], hB: [-28, 22], fF: [-8, 0], fB: [-44, 0], turn: 0.5 },
  mclSweepB: { hip: [6, -32], ln: 34, hd: -8, hF: [20, 38], hB: [-24, 34], fF: [-36, 0], fB: [102, -4], turn: 0, aux: 0.6 },
  // o salto do esporo
  mclFloatUp: { hip: [0, -96], ln: 6, hd: -10, hF: [44, -28], hB: [-42, -26], fF: [36, -92], fB: [-14, -28], aux: 1 },
  mclFloatDown: { hip: [6, -90], ln: 26, hd: 6, hF: [36, -4], hB: [-36, -8], fF: [58, -20], fB: [-20, -36], aux: 0, pl: 0.8 },
  // a volta por cima: plana encolhida, de chapéu aberto
  mclVault: { hip: [0, -98], ln: 16, hd: 4, hF: [38, -34], hB: [-34, -36], fF: [14, -46], fB: [-16, -40], aux: 1 },
  mclVaultLand: { hip: [2, -60], ln: 18, hd: 2, hF: [34, 14], hB: [-30, 18], fF: [34, 0], fB: [-34, 0], aux: 0.4 },
}));

Object.assign(MOVES.micelia, {
  LC: {
    name: 'Três Estações', s: 6, a: 27, r: 16, multi: true,
    anim: [
      [0, 'mclBackEnd'], [3, { p: 'mclTouchW', gh: 0.2 }, 'o'], [6, { p: 'mclTouch', gh: 0.5 }, 'snap'], [10, 'mclTouchEnd', 'o'],
      [14, { p: 'mclBackW', gh: 0.2 }, 'o'], [17, { p: 'mclBack', gh: 0.5 }, 'snap'], [20, 'mclBackEnd', 'o'],
      [25, { p: 'mclTwinW', gh: 0.2 }, 'o'], [29, { p: 'mclTwin', gh: 1 }, 'snap'], [34, 'mclTwin'], [41, { p: 'mclTouchEnd', gh: 0 }, 'o'], [49, 'ready', 'sine'],
    ],
    vel: [[0, 0], [3, 240], [7, 0], [14, 180], [18, 0], [26, 380], [31, 0]],
    hits: [
      { f: 6, n: 3, box: MCL_CB, dmg: 30, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'mclPalm', sfx: 'mclPalm' },
      { f: 17, n: 3, box: MCL_CB, dmg: 30, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'mclPalm', sfx: 'mclPalm' },
      { f: 29, n: 4, box: MCL_CB_FIN, dmg: 56, stun: 30, bstun: 16, kb: [760, -160], akb: [760, -300], stop: 10, h: 'mid', fx: 'mclCap', sfx: 'mclPalmHeavy', big: 2 },
    ],
    noPush: [4, 28],
    ev: [[6, 'mclPalmFx'], [17, 'mclPalmFx'], [29, 'mclTwinFx']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) mclChase(F, O, 78, 480);
      if (mclPin(F, O, f, 4, 28, 'hitMid')) mclCarry(F, O, 80, 0.4);
    },
    cancel: ['X'], cw: [33, 45],
  },
  LCF: {
    name: 'Corrida do Fio', s: 6, a: 28, r: 16, multi: true,
    anim: [
      [0, 'mclHypha2'], [3, { p: 'mclHyphaW', gh: 0.2 }, 'o'], [6, { p: 'mclHypha', gh: 0.5 }, 'snap'], [10, 'mclHyphaEnd', 'o'],
      [14, { p: 'mclRushW', gh: 0.2 }, 'o'], [18, { p: 'mclRush', gh: 1 }, 'snap'], [22, 'mclRush'],
      [26, { p: 'mclFanW', gh: 0.2 }, 'o'], [30, { p: 'mclFan', gh: 1 }, 'snap'], [36, 'mclFan'], [42, { p: 'mclHyphaEnd', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [3, 260], [7, 0], [15, 520], [20, 0], [27, 280], [31, 0]],
    hits: [
      { f: 6, n: 3, box: MCL_CB, dmg: 28, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'mclThread', sfx: 'mclThread' },
      { f: 18, n: 3, box: MCL_CB, dmg: 32, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'mclCap', sfx: 'mclSkirt' },
      { f: 30, n: 4, box: MCL_CB_FIN, dmg: 62, stun: 34, bstun: 16, kb: [1000, -260], akb: [1000, -300], wb: true, stop: 10, h: 'mid', fx: 'mclThread', sfx: 'mclFanBlast', big: 2 },
    ],
    noPush: [4, 29],
    ev: [[6, 'mclHyphaFx'], [15, 'mclGlideFx'], [30, 'mclFanFx']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) mclChase(F, O, 80, 520);
      if (mclPin(F, O, f, 4, 29, 'hitMid')) mclCarry(F, O, 82, 0.4);
    },
    cancel: ['X'], cw: [34, 46],
  },
  LCD: {
    name: 'Folha Podre', s: 6, a: 29, r: 17, multi: true,
    anim: [
      [0, 'mclCrawl2'], [3, { p: 'mclTouchW', gh: 0.2 }, 'o'], [6, { p: 'mclWrist', gh: 0.4 }, 'snap'], [10, 'mclWrist'],
      [18, { p: 'mclKneelPull', gh: 0.5 }, 'i2'], [22, 'mclKneelPull'],
      [27, { p: 'mclRotW', gh: 0.3 }, 'o'], [31, { p: 'mclRot', gh: 1, sq: 0.95 }, 'snap'], [37, { p: 'mclRot', sq: 1 }], [44, { p: 'mclCrawlW', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [3, 220], [7, 0], [14, -60], [19, 0]],
    hits: [
      { f: 6, n: 3, box: MCL_CB, dmg: 28, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'mclPalm', sfx: 'mclPalm' },
      { f: 18, n: 3, box: MCL_CB_LOW, dmg: 30, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'low', fx: 'mclRootHit', sfx: 'mclThread' },
      { f: 31, n: 4, box: MCL_CB_LOW, dmg: 58, stun: 30, bstun: 16, kb: [320, 0], akb: [320, -200], kd: true, stop: 9, h: 'low', fx: 'mclSpore', sfx: 'mclSprout', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[6, 'mclPalmFx'], [18, 'mclCrawlFx'], [31, 'mclRotFx']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) mclChase(F, O, 78, 480);
      if (mclPin(F, O, f, 4, 30, f < 14 ? 'hitMid' : 'hitLow')) mclCarry(F, O, 78, 0.4);
    },
    cancel: ['X'], cw: [35, 47],
  },
  LCU: {
    name: 'Colheita', s: 6, a: 28, r: 18, multi: true,
    anim: [
      [0, 'mclBudUp2'], [3, { p: 'mclCrawlW', gh: 0.2 }, 'o'], [6, { p: 'mclDig', gh: 0.5 }, 'snap'], [11, 'mclDig'],
      [18, { p: 'mclUproot', gh: 0.6 }, 'snap'], [24, { p: 'mclUproot', hip: [-4, -58], ln: 14 }, 'sine'],
      [30, { p: 'mclHarvest', gh: 1 }, 'snap'], [36, 'mclHarvest'], [44, { p: 'mclHarvest', hF: [36, -30], aux: 0.4, gh: 0 }, 'sine'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [3, 260], [7, 0], [14, -80], [19, 0], [28, 160], [31, 0]],
    hits: [
      { f: 6, n: 3, box: MCL_CB_LOW, dmg: 30, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'mclRootHit', sfx: 'mclPalm' },
      { f: 18, n: 3, box: MCL_CB, dmg: 34, stun: 30, bstun: 10, kb: [-20, 0], stop: 5, h: 'mid', fx: 'mclThread', sfx: 'mclUproot' },
      { f: 30, n: 4, box: MCL_CB_HIGH, dmg: 58, stun: 34, bstun: 16, kb: [100, -1120], akb: [100, -1080], stop: 10, h: 'mid', fx: 'mclCap', sfx: 'mclPalmHeavy', big: 2 },
    ],
    noPush: [4, 29],
    ev: [[6, 'mclCrawlFx'], [18, 'mclUprootFx'], [30, 'mclStemFx']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) mclChase(F, O, 76, 480);
      if (mclPin(F, O, f, 4, 29, f < 16 ? 'hitLow' : 'hitHigh')) mclCarry(F, O, 76, 0.4);
    },
    cancel: ['X'], cw: [34, 48],
  },
  LCB: {
    name: 'Véu da Noiva', s: 6, a: 30, r: 16, multi: true,
    anim: [
      [0, 'mclVeilPull'], [3, { p: 'mclVeilW', gh: 0.2 }, 'o'], [6, { p: 'mclVeil', gh: 0.5 }, 'snap'], [10, 'mclWrapW', 'o'],
      [16, { p: 'mclWrap', gh: 0.5 }, 'snap'], [19, { p: 'mclGlideBy', gh: 0.4 }, 'o'], [27, { p: 'mclGlideBy', ln: 18, gh: 0.4 }, 'sine'],
      [30, { p: 'mclVeilW', gh: 0.2 }, 'o'], [33, { p: 'mclUnveil', gh: 1 }, 'snap'], [38, 'mclUnveil'], [44, { p: 'mclVeilEnd', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, -160], [8, 0], [14, 160], [18, 0]],
    hits: [
      { f: 6, n: 3, box: MCL_CB, dmg: 28, stun: 30, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'mclVeil', sfx: 'mclVeil' },
      { f: 16, n: 3, box: MCL_CB, dmg: 30, stun: 34, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'mclVeil', sfx: 'mclVeil' },
      { f: 33, n: 3, box: MCL_CB_FIN, dmg: 60, stun: 30, bstun: 16, kb: [820, -180], akb: [820, -300], stop: 10, h: 'mid', fx: 'mclVeil', sfx: 'mclVeilBig', big: 2 },
    ],
    noPush: [4, 32],
    ev: [[6, 'mclVeilFx'], [16, 'mclWrapFx'], [33, 'mclUnveilFx']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) mclChase(F, O, 74, 480);
      if (!mclCanHold(F, O)) return;
      mclPin(F, O, f, 4, 32, 'hitMid');
      if (f < 18) mclCarry(F, O, 76, 0.4);
      mclRound(M, F, O, f, 18, 29, 74, 0);
    },
    cancel: ['X'], cw: [36, 48],
  },
  KC: {
    name: 'Dança da Roda', s: 7, a: 28, r: 16, multi: true,
    anim: [
      [0, 'mclHeelB'], [3, { p: 'mclFootW', gh: 0.2 }, 'o'], [7, { p: 'mclRingStepA', gh: 0.5 }, 'snap'], [11, { p: 'mclRingW', gh: 0.1 }, 'o'],
      [15, { p: 'mclTurnW', turn: 0.4, gh: 0.3 }, 'o'], [18, { p: 'mclRingStepB', turn: 0, gh: 0.5 }, 'snap'], [22, { p: 'mclRingStepB', fB: [56, -14] }, 'o'],
      [26, { p: 'mclAxeUp', gh: 0.6 }, 'o'], [30, { p: 'mclAxeDown', gh: 1, sq: 0.94 }, 'snap'], [35, { p: 'mclAxeDown', sq: 1 }], [42, { p: 'mclLand', gh: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    vel: [[0, 0], [3, 260], [8, 0], [15, 220], [19, 0], [26, 160], [31, 0]],
    hits: [
      { f: 7, n: 3, box: MCL_CB, dmg: 32, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'mclRootHit', sfx: 'mclKick' },
      { f: 18, n: 3, box: MCL_CB, dmg: 32, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'mclRootHit', sfx: 'mclKick' },
      { f: 30, n: 4, box: MCL_CB_FIN, dmg: 66, stun: 30, bstun: 16, kb: [320, 0], akb: [320, -200], kd: true, stop: 11, h: 'mid', fx: 'mclCap', sfx: 'mclStomp', big: 2 },
    ],
    noPush: [4, 29],
    ev: [[7, 'mclFairyFx'], [18, 'mclFootFx'], [30, 'mclStompFx']],
    script(M, F, O, f) {
      if (f <= 4 && !(F.hitMask & 1)) mclChase(F, O, 84, 520);
      if (mclPin(F, O, f, 4, 29, 'hitMid')) mclCarry(F, O, 86, 0.4);
    },
    cancel: ['X'], cw: [34, 46],
  },
  KCF: {
    name: 'Marcha do Bosque', s: 7, a: 29, r: 18, multi: true,
    anim: [
      [0, 'mclLong2'], [3, { p: 'mclLongW', gh: 0.2 }, 'o'], [7, { p: 'mclMarchA', gh: 0.6 }, 'snap'], [11, 'mclLongEnd', 'o'],
      [15, { p: 'mclLongW', gh: 0.2 }, 'o'], [19, { p: 'mclMarchB', gh: 0.6 }, 'snap'], [23, 'mclLongEnd', 'o'],
      [27, { p: 'mclHipW', gh: 0.3 }, 'o'], [31, { p: 'mclHip', gh: 1 }, 'snap'], [37, 'mclHip'], [45, { p: 'mclHipEnd', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    vel: [[0, 0], [3, 360], [8, 0], [15, 360], [20, 0], [27, 0], [29, 620], [34, 80], [37, 0]],
    hits: [
      { f: 7, n: 3, box: MCL_CB, dmg: 34, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'mclRootHit', sfx: 'mclKick' },
      { f: 19, n: 3, box: MCL_CB, dmg: 36, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'mclRootHit', sfx: 'mclKick' },
      { f: 31, n: 5, box: MCL_CB_FIN, dmg: 68, stun: 34, bstun: 16, kb: [1040, -260], akb: [1040, -300], wb: true, stop: 11, h: 'mid', fx: 'mclEdge', sfx: 'mclWoodHeavy', big: 2 },
    ],
    noPush: [4, 36],
    ev: [[7, 'mclFootFx'], [19, 'mclFootFx'], [28, 'mclGlideFx'], [31, 'mclSkirtFx']],
    script(M, F, O, f) {
      if (f <= 4 && !(F.hitMask & 1)) mclChase(F, O, 86, 520);
      if (mclPin(F, O, f, 4, 30, 'hitMid')) mclCarry(F, O, 88, 0.4);
    },
    cancel: ['X'], cw: [37, 49],
  },
  KCD: {
    name: 'Rastro de Raiz', s: 7, a: 28, r: 18, multi: true,
    anim: [
      [0, { p: 'mclReap', fF: [-20, 0], fB: [98, -4] }], [3, { p: 'mclCrawlW', gh: 0.2 }, 'o'], [7, { p: 'mclShin', gh: 0.5 }, 'snap'], [11, 'mclCrawlW', 'o'],
      [15, { p: 'mclReapW', gh: 0.2 }, 'o'], [19, { p: 'mclShinB', gh: 0.6 }, 'snap'], [23, 'mclShinB'],
      [27, { p: 'mclSpinKneel', gh: 0.4 }, 'o'], [31, { p: 'mclSweepB', gh: 1 }, 'snap'], [36, 'mclSweepB'], [44, { p: 'mclReapW', gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 0], [3, 220], [8, 0], [16, 160], [20, 0], [28, 200], [32, 0]],
    hits: [
      { f: 7, n: 3, box: MCL_CB_LOW, dmg: 32, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'low', fx: 'mclRootHit', sfx: 'mclSweep' },
      { f: 19, n: 3, box: MCL_CB_LOW, dmg: 34, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'low', fx: 'mclRootHit', sfx: 'mclSweep' },
      { f: 31, n: 4, box: MCL_CB_LOW, dmg: 66, stun: 30, bstun: 16, kb: [360, 0], akb: [360, -200], kd: true, stop: 10, h: 'low', fx: 'mclNet', sfx: 'mclSweepHeavy', big: 2 },
    ],
    noPush: [4, 30],
    ev: [[7, 'mclSweepFx'], [19, 'mclSweepFx'], [31, 'mclTrailFx']],
    script(M, F, O, f) {
      if (f <= 4 && !(F.hitMask & 1)) mclChase(F, O, 84, 480);
      if (mclPin(F, O, f, 4, 30, 'hitLow')) mclCarry(F, O, 86, 0.4);
    },
    cancel: ['X'], cw: [35, 48],
  },
  KCU: {
    name: 'Salto do Esporo', s: 7, a: 30, r: 18, multi: true,
    anim: [
      [0, 'mclKneeStem'], [3, { p: 'mclCrouch', gh: 0.2 }, 'o'], [7, { p: 'mclKneeStem', gh: 0.6 }, 'snap'], [11, 'mclRingEnd', 'o'],
      [15, { p: 'mclRingW', gh: 0.2 }, 'o'], [19, { p: 'mclRing', gh: 0.8 }, 'snap'], [24, { p: 'mclFloatUp', gh: 0.4 }, 'o'],
      [30, { p: 'mclFloatUp', gh: 0.5 }, 'sine'], [32, { p: 'mclFloatDown', gh: 1 }, 'snap'], [37, 'mclFloatDown'], [43, { p: 'mclLand', gh: 0, sq: 0.92 }, 'i2'], [47, { p: 'mclLand', sq: 1 }, 'o'], [55, 'ready', 'sine'],
    ],
    vel: [[0, 0], [3, 240], [8, 0], [15, 160], [20, 0]],
    hits: [
      { f: 7, n: 3, box: MCL_CB, dmg: 34, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'mclCap', sfx: 'mclKick' },
      { f: 19, n: 3, box: MCL_CB_HIGH, dmg: 38, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'mclEdge', sfx: 'mclSkirt' },
      { f: 32, n: 4, box: MCL_CB_FIN, dmg: 68, stun: 30, bstun: 16, kb: [180, 600], akb: [180, 900], kd: true, gb: true, stop: 11, h: 'high', fx: 'mclCap', sfx: 'mclStomp', big: 2 },
    ],
    noPush: [4, 36],
    ev: [[7, 'mclFootFx'], [19, 'mclRingFx'], [24, 'mclFloatFx'], [32, 'mclStompFx']],
    script(M, F, O, f) {
      if (f <= 4 && !(F.hitMask & 1)) mclChase(F, O, 80, 480);
      // sobe de chapéu aberto (de 21 a 31) e desce com o calcanhar (de 32 a 40)
      if (f >= 21 && f <= 40) {
        const ty = f <= 31 ? -84 * Ease.sine((f - 20) / 11) : -84 * (1 - Ease.sine((f - 31) / 9));
        F.vy = (Math.min(0, ty) - F.y) / DT - statsOf(F).gravity * F.grav * DT;
      }
      if (mclPin(F, O, f, 4, 31, f < 16 ? 'hitMid' : 'hitHigh')) mclCarry(F, O, 82, 0.4);
    },
    cancel: ['X'], cw: [38, 50],
  },
  KCB: {
    name: 'Volta do Anel', s: 7, a: 30, r: 18, multi: true,
    anim: [
      [0, 'mclHipEnd'], [3, { p: 'mclFootW', gh: 0.2 }, 'o'], [7, { p: 'mclMarchA', gh: 0.5 }, 'snap'], [11, 'mclFootEnd', 'o'],
      [14, { p: 'mclFootW', gh: 0.2 }, 'o'], [17, { p: 'mclHeelB', gh: 0.5 }, 'snap'],
      [20, { p: 'mclCrouch', gh: 0.3 }, 'o'], [24, { p: 'mclVault', gh: 0.7 }, 'o'], [29, { p: 'mclVaultLand', gh: 0.3 }, 'i2'],
      [31, { p: 'mclTurnW', turn: 0.6, gh: 0.2 }, 'o'], [34, { p: 'mclTurn', turn: 1, gh: 1 }, 'snap'], [38, { p: 'mclTurn', turn: 1 }], [45, { p: 'mclTurnEnd', turn: 1.6, gh: 0 }, 'o'],
      [54, { p: 'ready', turn: 2 }, 'sine'], [55, { p: 'ready', turn: 0 }, 'h'],
    ],
    vel: [[0, 0], [3, 200], [8, 0], [14, 140], [18, 0]],
    hits: [
      { f: 7, n: 3, box: MCL_CB, dmg: 34, stun: 30, bstun: 10, kb: [30, 0], stop: 5, h: 'mid', fx: 'mclRootHit', sfx: 'mclKick' },
      { f: 17, n: 3, box: MCL_CB, dmg: 36, stun: 34, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'mclRootHit', sfx: 'mclKick' },
      { f: 34, n: 3, box: MCL_CB_FIN, dmg: 70, stun: 30, bstun: 16, kb: [900, -220], akb: [900, -300], stop: 11, h: 'mid', fx: 'mclEdge', sfx: 'mclWoodHeavy', big: 2 },
    ],
    noPush: [4, 33],
    ev: [[7, 'mclFootFx'], [17, 'mclFootFx'], [20, 'mclFloatFx'], [34, 'mclSkirtFx']],
    script(M, F, O, f) {
      if (f <= 4 && !(F.hitMask & 1)) mclChase(F, O, 80, 480);
      if (!mclCanHold(F, O)) return;
      mclPin(F, O, f, 4, 33, 'hitMid');
      if (f < 20) mclCarry(F, O, 82, 0.4);
      mclRound(M, F, O, f, 20, 30, 74, 136);
    },
    cancel: ['X'], cw: [38, 50],
  },
});
