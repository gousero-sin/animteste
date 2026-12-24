// Pujithy, o Eremita — as direções do leve e do chute, os aéreos de ↓ e o combo neutro Três Batidas. As etapas 2 e os
// outros nove fins ficam em moves/pujithy-combos.js.
'use strict';

// caixas dos combos: o rival segurado de pé a um passo (o cajado alcança mais no golpe de fecho)
const PJT_BOX = [0, -170, 170, 170];
const PJT_BOX_LOW = [0, -90, 175, 90];
const PJT_BOX_FIN = [-10, -190, 230, 190];
const PJT_HOLD_GAP = 84;

Object.assign(PJT_DEF.poses, pjtPoses({
  // primeiro degrau: o pé da frente sobe um degrau e o nó da mão de trás sai por cima
  pjtStepUpW: { hip: [-2, -84], ln: 2, hd: 4, hF: [30, 22], hB: [6, -6], fF: [26, -14], fB: [-30, 0] },
  pjtStepUp: { hip: [16, -92], ln: 14, hd: -6, hF: [26, 26], hB: [64, -16], fF: [46, -10], fB: [-26, 0] },
  // palma por baixo: a palma aberta sobe rente ao queixo do rival
  pjtUpPalmW: { hip: [-4, -74], ln: 12, hd: 2, hF: [32, 26], hB: [20, 48], fF: [34, 0], fB: [-32, 0] },
  pjtUpPalm: { hip: [8, -90], ln: -2, hd: -14, hF: [26, 26], hB: [50, -40], fF: [40, 0], fB: [-30, -4] },
  // pulso desviado: o cabo varre rente ao chão (a base do cajado vai na frente)
  pjtLowW: { hip: [-6, -66], ln: 18, hd: 2, hF: [26, 32], hB: [8, 36], fF: [34, 0], fB: [-36, 0], sa: -120, sg: 70 },
  pjtLow: { hip: [10, -58], ln: 28, hd: -4, hF: [52, 30], hB: [26, 40], fF: [52, 0], fB: [-38, 0], sa: 166, sg: 120, sb: 150 },
  // mão retirada: o revés recuando, a mão de trás volta riscando
  pjtBackW: { hip: [6, -84], ln: 12, hd: 0, hF: [30, 22], hB: [8, -16], fF: [36, 0], fB: [-28, 0] },
  pjtBack: { hip: [4, -84], ln: 8, hd: 2, hF: [30, 22], hB: [62, -12], fF: [38, 0], fB: [-36, 0] },
  pjtBackOut: { hip: [-16, -84], ln: -6, hd: 6, hF: [30, 22], hB: [20, 6], fF: [24, 0], fB: [-44, 0] },
  // cajado fincado: o cajado crava na frente e ele chuta apoiado nele
  pjtPlantW: { hip: [-2, -84], ln: 8, hd: 4, hF: [44, 6], hB: [24, 12], fF: [30, 0], fB: [-30, 0], sa: -70, sg: 120, sb: 90 },
  pjtPlantKick: { hip: [-4, -96], ln: -12, hd: 6, hF: [40, -6], hB: [24, 2], fF: [96, -60], fB: [-20, -8], sa: -76, sg: 128, sb: 104 },
  // joelho curto: o joelho sobe junto e curto
  pjtKneeW: { hip: [-4, -82], ln: 2, hd: 4, hF: [30, 22], hB: [0, 34], fF: [28, 0], fB: [-30, 0] },
  pjtKnee: { hip: [10, -94], ln: -8, hd: -8, hF: [30, 18], hB: [-22, 14], fF: [38, -64], fB: [-20, 0] },
  // perna recolhida: recua o corpo com o joelho da frente dobrado junto ao peito e devolve a sola reta
  pjtCoilW: { hip: [-16, -88], ln: -6, hd: 6, hF: [30, 18], hB: [6, 30], fF: [6, -44], fB: [-34, 0] },
  pjtCoil: { hip: [-8, -88], ln: -18, hd: 8, hF: [30, 14], hB: [-14, 22], fF: [92, -58], fB: [-34, 0] },
  // ---- aéreos de ↓ ----
  pjtAirElbowW: { hip: [0, -92], ln: -8, hd: 4, hF: [28, -6], hB: [8, -40], fF: [20, -36], fB: [-12, -22] },
  pjtAirElbow: { hip: [0, -88], ln: 24, hd: 4, hF: [30, 4], hB: [26, 34], fF: [20, -30], fB: [-14, -18] },
  pjtPlumbW: { hip: [0, -94], ln: -4, hd: 6, hF: [16, -34], hB: [8, -18], fF: [14, -34], fB: [-12, -22], sa: -94, sg: 70, sb: 40 },
  pjtPlumb: { hip: [0, -98], ln: 8, hd: 12, hF: [22, 30], hB: [12, 12], fF: [10, -44], fB: [-10, -36], sa: 66, sg: 60, sb: 40 },
  pjtPlumbLand: { hip: [2, -56], ln: 20, hd: 12, hF: [28, 36], hB: [16, 26], fF: [36, 0], fB: [-34, 0], sa: 70, sg: 60, sb: 40 },
  pjtHeronW: { hip: [0, -92], ln: -6, hd: 2, hF: [30, -6], hB: [-20, 10], fF: [8, -46], fB: [-16, -24] },
  pjtHeron: { hip: [0, -90], ln: 6, hd: 6, hF: [32, -10], hB: [-24, -4], fF: [24, 18], fB: [-10, -36] },
  // ---- três batidas: nó dos dedos, palma e a base do cajado no peito ----
  pjtButtW: { hip: [-10, -82], ln: -4, hd: 4, hF: [14, 16], hB: [2, 20], fF: [32, 0], fB: [-38, 0], sa: 176, sg: 70, sb: 110 },
  pjtButt: { hip: [24, -76], ln: 22, hd: -6, hF: [56, 0], hB: [34, 6], fF: [70, 0], fB: [-40, -4], sa: 180, sg: 92, sb: 132 },
}));

Object.assign(MOVES.pujithy, {
  LF: {
    name: 'Primeiro Degrau', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'pjtStepUpW', 'o'], [7, { p: 'pjtStepUp', gh: 0.4 }, 'snap'], [10, 'pjtStepUp'], [15, 'pjtJabEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 380], [8, 0]],
    hits: [{ f: 7, n: 3, seg: PJT_ARM_B, pad: 20, dmg: 34, stun: 20, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'pjtKnuckle', sfx: 'pjtKnuckle' }],
    ev: [[3, 'pjtStepFx'], [7, 'pjtHandFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [7, 18],
  },
  LU: {
    name: 'Palma por Baixo', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'pjtUpPalmW', 'o'], [6, { p: 'pjtUpPalm', gh: 0.5 }, 'snap'], [10, 'pjtUpPalm'], [16, 'pjtJabEnd', 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [6, 0]],
    hits: [{ f: 6, n: 4, seg: PJT_ARM_B, pad: 22, dmg: 32, stun: 22, bstun: 12, kb: [120, 0], akb: [80, -420], stop: 5, h: 'mid', fx: 'pjtPalm', sfx: 'pjtPalm' }],
    ev: [[3, 'pjtDustFx'], [6, 'pjtHandFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 18],
  },
  LD: {
    name: 'Pulso Desviado', s: 6, a: 3, r: 14,
    anim: [[0, 'ready'], [3, 'pjtLowW', 'o'], [6, { p: 'pjtLow', gh: 0.5 }, 'snap'], [9, 'pjtLow'], [15, 'pjtLowW', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 200], [6, 0]],
    hits: [{ f: 6, n: 3, seg: ['hF', 'butt'], pad: 18, dmg: 30, stun: 19, bstun: 11, kb: [160, 0], stop: 5, h: 'low', fx: 'pjtSweep', sfx: 'pjtWood' }],
    ev: [[3, 'pjtDustFx'], [6, 'pjtLeafFx']],
    cancel: ['H', 'HF', 'K', 'S', 'X'], cw: [6, 17],
  },
  LB: {
    name: 'Mão Retirada', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'pjtBackW', 'o'], [6, { p: 'pjtBack', gh: 0.5 }, 'snap'], [10, 'pjtBack'], [16, 'pjtBackOut', 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 200], [6, 0], [9, -260], [14, 0]],
    hits: [{ f: 6, n: 4, seg: PJT_ARM_B, pad: 22, dmg: 32, stun: 21, bstun: 12, kb: [-160, 0], stop: 5, h: 'mid', fx: 'pjtKnuckle', sfx: 'pjtKnuckle' }],
    ev: [[3, 'pjtStepFx'], [6, 'pjtHandFx']],
    cancel: ['H', 'HF', 'K', 'S', 'X'], cw: [6, 18],
  },
  KF: {
    name: 'Cajado Fincado', s: 9, a: 5, r: 16,
    anim: [[0, 'ready'], [4, { p: 'pjtPlantW', gh: 0.2 }, 'o'], [9, { p: 'pjtPlantKick', gh: 0.6 }, 'snap'], [14, 'pjtPlantKick'], [21, { p: 'pjtPlantW', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [9, 60], [11, 0]],
    hits: [{ f: 9, n: 5, seg: PJT_LEG, pad: 24, dmg: 52, stun: 22, bstun: 14, kb: [520, 0], stop: 7, h: 'mid', fx: 'pjtKick', sfx: 'pjtSandal' }],
    ev: [[4, 'pjtPlantFx'], [9, 'pjtFootFx']],
    cancel: ['H', 'HF', 'S', 'X'], cw: [9, 21],
  },
  KU: {
    name: 'Joelho Curto', s: 8, a: 5, r: 20,
    anim: [[0, 'ready'], [4, 'pjtKneeW', 'o'], [8, { p: 'pjtKnee', gh: 0.5 }, 'snap'], [13, 'pjtKnee'], [20, { p: 'pjtKickEnd', gh: 0 }, 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [8, 40], [10, 0]],
    hits: [{ f: 8, n: 5, seg: PJT_KNEE, pad: 26, dmg: 50, stun: 32, bstun: 13, kb: [60, -960], akb: [60, -940], stop: 7, h: 'mid', fx: 'pjtUp', sfx: 'pjtSandal', jp: 0 }],
    ev: [[4, 'pjtStepFx'], [8, 'pjtFootFx']],
    jc: true, cancel: ['S', 'X'], cw: [8, 24],
  },
  KB: {
    name: 'Perna Recolhida', s: 10, a: 5, r: 19,
    anim: [[0, 'ready'], [5, 'pjtCoilW', 'o'], [10, { p: 'pjtCoil', gh: 0.6 }, 'snap'], [15, 'pjtCoil'], [23, { p: 'pjtCoilW', gh: 0 }, 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [3, -200], [8, 0], [10, 220], [13, 0]],
    hits: [{ f: 10, n: 5, seg: PJT_LEG, pad: 24, dmg: 52, stun: 24, bstun: 14, kb: [300, 0], stop: 7, h: 'mid', fx: 'pjtKick', sfx: 'pjtSandal' }],
    ev: [[5, 'pjtStepFx'], [10, 'pjtFootFx']],
    cancel: ['H', 'S', 'X'], cw: [10, 24],
  },
  // ---------- aéreos de ↓ ----------
  JLD: {
    name: 'Cotovelo de Pedra', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'pjtFall'], [3, 'pjtAirElbowW', 'o'], [5, { p: 'pjtAirElbow', gh: 0.5 }, 'snap'], [9, { p: 'pjtAirElbow', gh: 0.2 }], [20, { p: 'pjtFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, j: ['eB', 'hB'], pad: 26, dmg: 32, stun: 18, kb: [160, -100], akb: [140, 380], stop: 5, h: 'high', fx: 'pjtKnuckle', sfx: 'pjtKnuckle' }],
    ev: [[5, 'pjtHandFx']],
    cancel: ['JHD', 'JKD', 'JSD'], cw: [5, 16],
  },
  // prumo do cajado: o cedro em pé embaixo dele, cai reto como um fio de prumo
  JHD: {
    name: 'Prumo do Cajado', s: 8, a: 28, r: 12, air: true, landEnds: true, landLag: 10,
    anim: [[0, 'pjtFall'], [4, { p: 'pjtPlumbW', gh: 0.3 }, 'o'], [8, { p: 'pjtPlumb', gh: 1 }, 'snap'], [36, { p: 'pjtPlumb', gh: 0.6 }], [41, { p: 'pjtPlumbLand', gh: 0 }, 'o'], [48, 'ready', 'sine']],
    impulse: [[8, 1700, 140]],
    hits: [{ f: 8, n: 28, seg: PJT_STAFF, pad: 22, dmg: 56, stun: 22, bstun: 14, kb: [160, 0], akb: [80, 860], gb: true, stop: 8, h: 'high', fx: 'pjtStaffBig', sfx: 'pjtWoodHeavy', big: 1 }],
    ev: [[4, 'pjtLiftFx'], [8, 'pjtDiveFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'pjtPlumbFx', mv: 'JHD' }); },
  },
  // pisada da garça: um pé recolhido, o outro pisa e quica no rival
  JKD: {
    name: 'Pisada da Garça', s: 6, a: 14, r: 10, air: true, landLag: 6, hitBounce: [220, 760],
    anim: [[0, 'pjtFall'], [3, 'pjtHeronW', 'o'], [6, { p: 'pjtHeron', gh: 0.6 }, 'snap'], [20, { p: 'pjtHeron', gh: 0.3 }], [30, { p: 'pjtFall', gh: 0 }, 'sine']],
    impulse: [[6, 520, 160]],
    hits: [{ f: 6, n: 14, seg: PJT_LEG, pad: 24, dmg: 44, stun: 20, kb: [180, 0], akb: [160, 420], stop: 6, h: 'high', fx: 'pjtKick', sfx: 'pjtSandal' }],
    ev: [[6, 'pjtFootFx']],
  },
  // ---------- três batidas: o fim do leve parado ----------
  LC: {
    name: 'Três Batidas', s: 3, a: 24, r: 24, multi: true,
    anim: [
      [0, 'pjtPalm'], [1, { p: 'pjtJabW', gh: 0.2 }, 'o'], [3, { p: 'pjtJab', gh: 0.6 }, 'snap'], [7, { p: 'pjtPalmW', gh: 0.2 }, 'o'], [12, { p: 'pjtPalm', gh: 0.7 }, 'snap'],
      [16, { p: 'pjtButtW', gh: 0.3 }, 'o'], [21, { p: 'pjtButtW', hip: [-14, -80] }, 'sine'], [23, { p: 'pjtButt', gh: 1 }, 'snap'], [30, 'pjtButt'], [39, { p: 'pjtThrustEnd', gh: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 280], [14, 220], [20, 0], [22, 360], [26, 0]],
    hits: [
      { f: 3, n: 3, box: PJT_BOX, dmg: 24, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'pjtKnuckle', sfx: 'pjtKnuckle' },
      { f: 12, n: 3, box: PJT_BOX, dmg: 24, stun: 28, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'pjtPalm', sfx: 'pjtPalm' },
      { f: 23, n: 4, box: PJT_BOX_FIN, dmg: 52, stun: 36, bstun: 16, kb: [820, -260], akb: [820, -300], stop: 10, h: 'mid', fx: 'pjtStar', sfx: 'pjtWoodHeavy', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[3, 'pjtHandFx'], [12, 'pjtHandFx'], [16, 'pjtDrawFx'], [23, 'pjtButtFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, pjtFoe(O), PJT_HOLD_GAP, 520);
      if (!pjtCanHold(F, O)) return;
      if (f >= 4 && f <= 22) { pjtPin(M, F, O, f, 4, 22, 'hitMid'); pjtCarryAhead(F, O, PJT_HOLD_GAP, 0.4); }
    },
    cancel: ['X'], cw: [29, 48],
  },
});
