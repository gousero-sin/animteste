// Zé Bunda — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido é uma briga de
// feira em três tempos, com a pose de um golpe emendando na do seguinte (ficha §9). Nenhum ganha armadura nem causa
// tontura de parede: essas duas regras são só da Disparada.
// Leve: parado Fuça a Fuça (zebunda-plus.js); → Fila da Feira (cotovelo, passo de ombro, barrigada · parede); ↓ Raiz de
// Baixo (tapa na cintura, focinho no chão, torrão sob o pé · quique); ↑ Presas de Festa (punho por baixo, joelho, salto
// de queixo erguido · lança); ← Troco Errado (tira o braço, gira o quadril por baixo do rival e acerta de costas — do
// outro lado).
// Chute: parado Casco Duplo (dois pisões e a joelhada que sacode a crina); → Carrinho de Mão (as mãos no chão, o balanço
// e a patada de dois pés · parede); ↓ Poça de Lama (varre, escorrega e senta no chão · derruba); ↑ Salto do Leitão
// (joelho, casco estendido, barrigada descendo · quique); ← Porta dos Fundos (finge recuar, rola por baixo e solta o
// coice duplo do outro lado).
'use strict';

Object.assign(ZBN_DEF.poses, zbnPoses({
  // ---------- etapas 2 ----------
  zbnStep2: { hip: [30, -68], ln: 22, hd: -10, hF: [-20, 12], hB: [26, 2], fF: [76, 0], fB: [-34, -8] },
  zbnLow2: { hip: [18, -40], ln: 50, hd: 4, hF: [-12, 34], hB: [50, 44], fF: [66, 0], fB: [-46, 0], aux: 0.4 },
  zbnParty2: { hip: [4, -90], ln: -10, hd: -16, hF: [30, -20], hB: [-22, -4], fF: [44, -56], fB: [-16, -18], glow: 0.6 },
  zbnTurn2: { hip: [10, -72], ln: 20, hd: -8, hF: [-16, 14], hB: [56, -6], fF: [50, 0], fB: [-36, -4] },
  zbnStomp2: { hip: [10, -82], ln: -14, hd: 2, hF: [24, -14], hB: [-30, 6], fF: [-14, 0], fB: [88, -40] },
  zbnHands2: { hip: [20, -60], ln: 70, hd: -30, hF: [44, 56], hB: [30, 58], fF: [-4, -30], fB: [-50, -10] },
  zbnSlide2: { hip: [14, -34], ln: 30, hd: -6, hF: [34, 30], hB: [-28, 18], fF: [-26, 0], fB: [96, -12] },
  zbnHoofUp2: { hip: [4, -86], ln: -20, hd: -2, hF: [28, -18], hB: [-34, 4], fF: [34, -40], fB: [80, -70] },
  zbnFake2: { hip: [-24, -72], ln: -8, hd: 10, hF: [30, -14], hB: [-20, -8], fF: [10, 0], fB: [-56, 0] },
  // ---------- leve → : fila da feira ----------
  zbnQueueW: { hip: [-6, -72], ln: 10, hd: -4, hF: [24, 10], hB: [20, 14], fF: [40, 0], fB: [-46, 0] },
  zbnQueueBelly: { hip: [34, -70], ln: -22, hd: 10, hF: [-10, -24], hB: [-30, -20], fF: [70, 0], fB: [-20, -6], glow: 1 },
  // ---------- leve ↓ : raiz de baixo ----------
  zbnWaist: { hip: [12, -56], ln: 40, hd: -6, hF: [56, 18], hB: [-6, 26], fF: [56, 0], fB: [-42, 0] },
  zbnRoot: { hip: [16, -40], ln: 66, hd: 30, hF: [44, 52], hB: [22, 54], fF: [56, 0], fB: [-42, 0], aux: 0.8 },
  zbnClodKick: { hip: [8, -76], ln: -6, hd: -14, hF: [34, -10], hB: [-30, 0], fF: [70, -40], fB: [-30, 0], glow: 0.9 },
  // ---------- leve ↑ : presas de festa ----------
  zbnPartyFist: { hip: [10, -60], ln: 30, hd: -10, hF: [50, -6], hB: [-20, 20], fF: [52, 0], fB: [-40, 0] },
  zbnChinJump: { hip: [6, -96], ln: -18, hd: -40, hF: [30, -40], hB: [-30, -30], fF: [26, -36], fB: [-12, -22], glow: 1 },
  // ---------- leve ← : troco errado ----------
  zbnWithdraw: { hip: [-12, -72], ln: 4, hd: 6, hF: [-6, 20], hB: [-28, 12], fF: [36, 0], fB: [-50, 0] },
  zbnHipSpin: { hip: [0, -54], ln: 40, hd: 20, hF: [20, 40], hB: [-14, 40], fF: [34, 0], fB: [-36, 0], turn: 0.5 },
  zbnBackBump: { hip: [-18, -66], ln: 44, hd: 24, hF: [30, 30], hB: [16, 36], fF: [30, 0], fB: [-40, 0], turn: 1, glow: 1 },
  // ---------- chute parado : casco duplo ----------
  zbnStompA: { hip: [10, -82], ln: -14, hd: 0, hF: [28, -14], hB: [-34, 2], fF: [80, -26], fB: [-26, 0] },
  zbnStompB: { hip: [10, -82], ln: -14, hd: 0, hF: [-20, -6], hB: [30, -14], fF: [-26, 0], fB: [80, -26] },
  zbnShakeKnee: { hip: [12, -88], ln: -4, hd: -22, hF: [36, -26], hB: [-30, -10], fF: [50, -66], fB: [-24, 0], glow: 1 },
  // ---------- chute → : carrinho de mão ----------
  zbnBarrowW: { hip: [6, -58], ln: 60, hd: -16, hF: [48, 46], hB: [30, 50], fF: [10, 0], fB: [-40, 0] },
  zbnBarrowSwing: { hip: [-6, -84], ln: 110, hd: -60, hF: [38, 70], hB: [24, 70], fF: [-60, -80], fB: [-70, -70] },
  zbnBarrowKick: { hip: [10, -86], ln: 120, hd: -66, hF: [34, 76], hB: [20, 76], fF: [70, -110], fB: [56, -116], glow: 1 },
  // ---------- chute ↓ : poça de lama ----------
  zbnMudSweep: { hip: [8, -36], ln: 34, hd: -10, hF: [34, 30], hB: [-30, 14], fF: [100, -4], fB: [-28, 0] },
  zbnMudSkid: { hip: [26, -40], ln: -10, hd: 10, hF: [40, 10], hB: [-24, 8], fF: [80, -6], fB: [36, -2], glow: 0.6 },
  zbnMudSit: { hip: [30, -26], ln: -16, hd: 18, hF: [50, 20], hB: [-12, 24], fF: [86, -4], fB: [62, -2], glow: 1 },
  // ---------- chute ↑ : salto do leitão ----------
  zbnPigKnee: { hip: [4, -92], ln: 0, hd: -14, hF: [30, -24], hB: [-28, -8], fF: [40, -60], fB: [-16, -24], glow: 0.5 },
  zbnPigHoof: { hip: [0, -92], ln: -24, hd: -6, hF: [26, -30], hB: [-32, -14], fF: [86, -40], fB: [-10, -30], glow: 0.7 },
  zbnPigBelly: { hip: [0, -84], ln: 50, hd: -10, hF: [50, 10], hB: [-30, -30], fF: [-20, -40], fB: [-40, -30], glow: 1 },
  // ---------- chute ← : porta dos fundos ----------
  zbnFakeOut: { hip: [-26, -74], ln: -12, hd: 14, hF: [34, -20], hB: [-24, -12], fF: [10, 0], fB: [-60, 0] },
  zbnRollUnder: { hip: [0, -40], ln: 80, hd: 40, hF: [30, 40], hB: [10, 44], fF: [20, -30], fB: [-10, -36], rot: 0 },
  zbnHandsPlant: { hip: [-8, -66], ln: 78, hd: 30, hF: [54, 60], hB: [40, 62], fF: [-10, -20], fB: [-26, -10], turn: 1 },
  zbnDoubleBuck: { hip: [-4, -78], ln: 90, hd: 36, hF: [52, 60], hB: [40, 62], fF: [-74, -66], fB: [-90, -54], turn: 1, glow: 1 },
}));

const ZBN_BOX_TALL = [-30, -320, 210, 320];

Object.assign(MOVES.zebunda, {
  // ================= leve → =================
  LF2: {
    name: 'Passo de Ombro', s: 6, a: 3, r: 15,
    anim: [[0, 'zbnElbow'], [2, { p: 'zbnElbowW', gh: 0.3 }, 'o'], [6, { p: 'zbnStep2', gh: 0.7 }, 'snap'], [9, { p: 'zbnStep2', gh: 0.3 }], [16, { p: 'zbnElbowEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 620], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: ZBN_BODY, pad: 26, dmg: 30, stun: 21, bstun: 11, kb: [160, 0], stop: 5, h: 'mid', fx: 'zbnShove', sfx: 'zbnShove' }],
    ev: [[2, 'zbnPushFx'], [6, 'zbnShoveFx']],
  },
  // fila da feira: cotovelo, passo de ombro carregando o rival e o empurrão de barriga que arremessa (parede)
  LCF: {
    name: 'Fila da Feira', s: 3, a: 36, r: 24, multi: true,
    anim: [
      [0, 'zbnStep2'], [1, { p: 'zbnElbowW', gh: 0.2 }, 'o'], [3, { p: 'zbnElbow', gh: 0.7 }, 'snap'], [8, { p: 'zbnQueueW', gh: 0.2 }, 'o'], [14, { p: 'zbnStep2', gh: 0.7 }, 'snap'],
      [19, { p: 'zbnStep2', hip: [36, -66] }, 'sine'], [24, { p: 'zbnQueueW', gh: 0.4 }, 'o'], [30, { p: 'zbnQueueBelly', gh: 1, sq: 0.96 }, 'snap'], [36, { p: 'zbnQueueBelly', sq: 1 }],
      [46, { p: 'zbnElbowEnd', gh: 0 }, 'o'], [63, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 300], [12, 420], [22, 300], [26, 0], [29, 520], [33, 0]],
    hits: [
      { f: 3, n: 3, box: ZBN_BOX, dmg: 32, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'zbnSlap', sfx: 'zbnSlap' },
      { f: 14, n: 3, box: ZBN_BOX, dmg: 34, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'zbnShove', sfx: 'zbnShove' },
      { f: 30, n: 4, box: ZBN_BOX_FIN, dmg: 58, stun: 36, bstun: 16, kb: [940, -300], akb: [940, -320], wb: true, stop: 10, h: 'mid', fx: 'zbnBelly', sfx: 'zbnBelly', big: 2 },
    ],
    noPush: [4, 29],
    ev: [[3, 'zbnPunchFx'], [14, 'zbnShoveFx'], [24, 'zbnHuffFx'], [30, 'zbnBellyFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, zbnFoe(O), 84, 520);
      if (!zbnCanHold(F, O)) return;
      if (f >= 4 && f <= 29) { zbnPin(M, F, O, f, 4, 29, 'hitMid'); zbnCarryAhead(F, O, 86, 0.4); }
    },
    cancel: ['X'], cw: [34, 56],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Focinho Rasteiro', s: 6, a: 3, r: 15,
    anim: [[0, 'zbnShin'], [3, { p: 'zbnShinW', gh: 0.3 }, 'o'], [6, { p: 'zbnLow2', gh: 0.7 }, 'snap'], [9, 'zbnLow2'], [16, { p: 'zbnShinW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [7, 0]],
    hits: [{ f: 6, n: 3, seg: [ZBN_ARM_B, ZBN_HEAD], pad: 24, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 5, h: 'low', fx: 'zbnSnout', sfx: 'zbnSnout' }],
    ev: [[6, 'zbnDustFx']],
  },
  // raiz de baixo: o tapa na cintura, o focinho que fuça o chão aos pés do rival e o torrão que sobe chutado (quique)
  LCD: {
    name: 'Raiz de Baixo', s: 3, a: 36, r: 24, multi: true,
    anim: [
      [0, 'zbnLow2'], [1, { p: 'zbnShinW', gh: 0.3 }, 'o'], [3, { p: 'zbnWaist', gh: 0.7 }, 'snap'], [8, { p: 'zbnShinW', gh: 0.2 }, 'o'], [14, { p: 'zbnRoot', gh: 0.7 }, 'snap'],
      [20, { p: 'zbnRoot', hd: 40 }, 'sine'], [26, { p: 'zbnKickW', gh: 0.4 }, 'o'], [30, { p: 'zbnClodKick', gh: 1 }, 'snap'], [36, 'zbnClodKick'], [46, { p: 'zbnKickEnd', gh: 0 }, 'o'], [63, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 320], [12, 220], [16, 0], [28, 200], [31, 0]],
    hits: [
      { f: 3, n: 3, box: ZBN_BOX_LOW, dmg: 30, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'zbnSlap', sfx: 'zbnSlap' },
      { f: 14, n: 3, box: ZBN_BOX_LOW, dmg: 32, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'low', fx: 'zbnDirt', sfx: 'zbnSnout' },
      { f: 30, n: 4, box: [0, -210, 190, 210], dmg: 58, stun: 36, bstun: 16, kb: [260, -540], akb: [260, -560], gb: true, stop: 10, h: 'mid', fx: 'zbnQuake', sfx: 'zbnQuake', big: 2 },
    ],
    noPush: [2, 29],
    ev: [[3, 'zbnPunchFx'], [14, 'zbnRootFx'], [30, 'zbnClodFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, zbnFoe(O), 72, 520);
      if (!zbnCanHold(F, O)) return;
      if (f >= 4 && f <= 29) { zbnPin(M, F, O, f, 4, 29, f < 12 ? 'hitMid' : 'hitLow'); zbnCarryAhead(F, O, 74, 0.4); }
    },
    cancel: ['X'], cw: [34, 56],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Joelho de Festa', s: 6, a: 4, r: 15,
    anim: [[0, 'zbnNose'], [2, { p: 'zbnKneeW', gh: 0.2 }, 'o'], [6, { p: 'zbnParty2', gh: 0.7 }, 'snap'], [10, 'zbnParty2'], [16, { p: 'zbnKneeW', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 4, seg: [ZBN_KNEE, ZBN_LEG], pad: 26, dmg: 30, stun: 22, bstun: 11, kb: [140, 0], akb: [100, -520], stop: 5, h: 'mid', fx: 'zbnHoof', sfx: 'zbnHoof' }],
    ev: [[6, 'zbnHoofFx']],
  },
  // presas de festa: o punho por baixo, o joelho que ergue e o salto de queixo para cima com as presas (lança alto)
  LCU: {
    name: 'Presas de Festa', s: 3, a: 38, r: 24, multi: true,
    anim: [
      [0, 'zbnParty2'], [1, { p: 'zbnShinW', gh: 0.2 }, 'o'], [3, { p: 'zbnPartyFist', gh: 0.7 }, 'snap'], [8, { p: 'zbnKneeW', gh: 0.2 }, 'o'], [14, { p: 'zbnKnee', gh: 0.8 }, 'snap'],
      [20, { p: 'zbnKnee', fF: [40, -40] }, 'sine'], [26, { p: 'zbnTuskW', gh: 0.4 }, 'o'], [32, { p: 'zbnChinJump', gh: 1 }, 'snap'], [38, 'zbnChinJump'], [50, { p: 'zbnFall', gh: 0 }, 'sine'], [65, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 300], [16, 200], [20, 0]],
    hits: [
      { f: 3, n: 3, box: ZBN_BOX, dmg: 30, stun: 30, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'zbnSlap', sfx: 'zbnSlap' },
      { f: 14, n: 3, box: ZBN_BOX, dmg: 34, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'zbnHoof', sfx: 'zbnHoof' },
      { f: 32, n: 4, box: ZBN_BOX_TALL, dmg: 62, stun: 36, bstun: 16, kb: [180, -1180], akb: [180, -1120], stop: 10, h: 'mid', fx: 'zbnGore', sfx: 'zbnTusk', big: 2 },
    ],
    noPush: [4, 31],
    ev: [[3, 'zbnPunchFx'], [14, 'zbnHoofFx'], [26, 'zbnHuffFx'], [32, 'zbnTuskFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, zbnFoe(O), 72, 520);
      if (f >= 30 && f <= 38) zbnGoTo(F, F.x + F.face * 2, -70 * Math.sin(Math.PI * (f - 29) / 10));
      if (!zbnCanHold(F, O)) return;
      if (f >= 4 && f <= 31) {
        if (f < 15) zbnPin(M, F, O, f, 4, 14, 'hitMid');
        else zbnHoldAt(O, F.x + F.face * 76, -60, 0.5, 'airHit');
      }
    },
    cancel: ['X'], cw: [38, 58],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Meia-Volta', s: 6, a: 3, r: 16,
    anim: [[0, 'zbnBackSlap'], [3, { p: 'zbnHookW', gh: 0.3 }, 'o'], [6, { p: 'zbnTurn2', gh: 0.7 }, 'snap'], [9, 'zbnTurn2'], [16, { p: 'zbnHookEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 80], [8, 0]],
    hits: [{ f: 6, n: 3, seg: ZBN_ARM_B, pad: 24, dmg: 30, stun: 22, bstun: 12, kb: [160, 0], stop: 5, h: 'mid', fx: 'zbnSlap', sfx: 'zbnSlap' }],
    ev: [[6, 'zbnPunchFx']],
  },
  // troco errado: tira o braço, gira o quadril por baixo do rival e, do outro lado, acerta com as costas (a bunda
  // inteira) e o manda para o lado de onde veio
  LCB: {
    name: 'Troco Errado', s: 3, a: 36, r: 24, multi: true,
    anim: [
      [0, 'zbnTurn2'], [1, { p: 'zbnWithdraw', gh: 0.3 }, 'o'], [3, { p: 'zbnBackSlap', gh: 0.7 }, 'snap'], [8, { p: 'zbnWithdraw', gh: 0.2 }, 'o'], [13, { p: 'zbnHipSpin', gh: 0.7 }, 'o'],
      [17, { p: 'zbnHipSpin', turn: 1 }, 'sine'], [22, { p: 'zbnBackBump', gh: 0.5 }, 'o'], [26, { p: 'zbnWithdraw', turn: 1, gh: 0.3 }, 'o'], [30, { p: 'zbnBackBump', gh: 1, sq: 0.95 }, 'snap'],
      [36, { p: 'zbnBackBump', sq: 1 }], [46, { p: 'zbnWithdraw', turn: 0.5, gh: 0 }, 'o'], [63, { p: 'ready', turn: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 280], [5, 0]],
    hits: [
      { f: 3, n: 3, box: ZBN_BOX, dmg: 30, stun: 32, bstun: 10, kb: [-40, 0], stop: 4, h: 'mid', fx: 'zbnSlap', sfx: 'zbnSlap' },
      { f: 17, n: 3, box: [-120, -160, 240, 160], dmg: 32, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'zbnShove', sfx: 'zbnShove' },
      { f: 30, n: 4, box: ZBN_BOX_FIN, dmg: 60, stun: 36, bstun: 16, kb: [920, -300], akb: [920, -320], wb: true, stop: 10, h: 'mid', fx: 'zbnRump', sfx: 'zbnRump', big: 2 },
    ],
    noPush: [4, 29],
    ev: [[3, 'zbnPunchFx'], [13, 'zbnSpinFx'], [30, 'zbnRumpFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, zbnFoe(O), 84, 520);
      if (!zbnCanHold(F, O)) return;
      if (f >= 4 && f <= 29) zbnPin(M, F, O, f, 4, 29, 'hitMid');
      zbnVault(M, F, O, f, 10, 22, 76, 40);
    },
    cancel: ['X'], cw: [34, 56],
  },

  // ================= chute parado =================
  K2: {
    name: 'Segundo Pisão', s: 6, a: 4, r: 15,
    anim: [[0, 'zbnKick'], [3, { p: 'zbnKickW', gh: 0.2 }, 'o'], [6, { p: 'zbnStomp2', gh: 0.6 }, 'snap'], [10, 'zbnStomp2'], [16, { p: 'zbnKickEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 4, seg: ZBN_HEEL, pad: 24, dmg: 40, stun: 22, bstun: 12, kb: [200, 0], stop: 6, h: 'mid', fx: 'zbnHoof', sfx: 'zbnHoof' }],
    ev: [[6, 'zbnHoofFx']],
  },
  // casco duplo: dois pisões alternados batendo o pé de apoio e a joelhada que sacode a crina inteira
  KC: {
    name: 'Casco Duplo', s: 3, a: 38, r: 24, multi: true,
    anim: [
      [0, 'zbnStomp2'], [1, { p: 'zbnKickW', gh: 0.2 }, 'o'], [3, { p: 'zbnStompA', gh: 0.7 }, 'snap'], [8, { p: 'zbnKickW', gh: 0.2 }, 'o'], [14, { p: 'zbnStompB', gh: 0.7 }, 'snap'],
      [20, { p: 'zbnKneeW', gh: 0.3 }, 'o'], [26, { p: 'zbnKneeW', hip: [-8, -72] }, 'sine'], [32, { p: 'zbnShakeKnee', gh: 1, sq: 0.96 }, 'snap'], [38, { p: 'zbnShakeKnee', sq: 1 }],
      [48, { p: 'zbnKickEnd', gh: 0 }, 'o'], [65, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 260], [16, 200], [22, 0], [30, 300], [34, 0]],
    hits: [
      { f: 3, n: 3, box: ZBN_BOX, dmg: 38, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'zbnHoof', sfx: 'zbnHoof' },
      { f: 14, n: 3, box: ZBN_BOX, dmg: 38, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'zbnHoof', sfx: 'zbnHoof' },
      { f: 32, n: 4, box: ZBN_BOX_FIN, dmg: 56, stun: 36, bstun: 16, kb: [820, -320], akb: [820, -340], stop: 10, h: 'mid', fx: 'zbnHeavy', sfx: 'zbnHeavy', big: 2 },
    ],
    noPush: [4, 31],
    ev: [[3, 'zbnHoofFx'], [14, 'zbnHoofFx'], [26, 'zbnHuffFx'], [32, 'zbnManeFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, zbnFoe(O), 84, 520);
      if (!zbnCanHold(F, O)) return;
      if (f >= 4 && f <= 31) { zbnPin(M, F, O, f, 4, 31, 'hitMid'); zbnCarryAhead(F, O, 86, 0.4); }
    },
    cancel: ['X'], cw: [36, 58],
  },

  // ================= chute → =================
  KF2: {
    name: 'Mãos no Chão', s: 7, a: 4, r: 16,
    anim: [[0, 'zbnStompKick'], [3, { p: 'zbnBarrowW', gh: 0.2 }, 'o'], [7, { p: 'zbnHands2', gh: 0.6 }, 'snap'], [11, 'zbnHands2'], [18, { p: 'zbnBarrowW', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 520], [8, 200], [11, 0]],
    hits: [{ f: 7, n: 4, seg: [ZBN_HEAD, ZBN_ARM_F], pad: 30, dmg: 42, stun: 22, bstun: 12, kb: [220, 0], stop: 6, h: 'mid', fx: 'zbnShove', sfx: 'zbnShove' }],
    ev: [[3, 'zbnPushFx'], [7, 'zbnShoveFx']],
  },
  // carrinho de mão: as mãos no chão, o corpo balança por cima delas e os dois cascos estouram à frente (parede)
  KCF: {
    name: 'Carrinho de Mão', s: 3, a: 40, r: 24, multi: true,
    anim: [
      [0, 'zbnHands2'], [1, { p: 'zbnBarrowW', gh: 0.2 }, 'o'], [3, { p: 'zbnHands2', gh: 0.7 }, 'snap'], [9, { p: 'zbnBarrowW', gh: 0.3 }, 'o'], [15, { p: 'zbnBarrowSwing', gh: 0.6 }, 'o'],
      [20, { p: 'zbnBarrowSwing', hip: [-10, -90] }, 'sine'], [27, { p: 'zbnBarrowW', gh: 0.4 }, 'o'], [34, { p: 'zbnBarrowKick', gh: 1 }, 'snap'], [40, 'zbnBarrowKick'],
      [50, { p: 'zbnCrouch', gh: 0 }, 'o'], [67, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 480], [14, 300], [18, 0], [32, 520], [36, 0]],
    hits: [
      { f: 3, n: 3, box: ZBN_BOX, dmg: 40, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'zbnShove', sfx: 'zbnShove' },
      { f: 17, n: 3, box: [-20, -220, 200, 220], dmg: 40, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'zbnHoof', sfx: 'zbnHoof' },
      { f: 34, n: 4, box: [-10, -220, 220, 220], dmg: 60, stun: 36, bstun: 16, kb: [960, -320], akb: [960, -340], wb: true, stop: 10, h: 'mid', fx: 'zbnKick2', sfx: 'zbnBuck', big: 2 },
    ],
    noPush: [4, 33],
    ev: [[3, 'zbnShoveFx'], [15, 'zbnSwingFx'], [34, 'zbnBuckFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, zbnFoe(O), 86, 560);
      if (!zbnCanHold(F, O)) return;
      if (f >= 4 && f <= 33) { zbnPin(M, F, O, f, 4, 33, 'hitMid'); zbnCarryAhead(F, O, 92, 0.5); }
    },
    cancel: ['X'], cw: [40, 60],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Varrida Escorregada', s: 6, a: 4, r: 16,
    anim: [[0, 'zbnSweep'], [3, { p: 'zbnSweepW', gh: 0.2 }, 'o'], [6, { p: 'zbnSlide2', gh: 0.6 }, 'snap'], [10, 'zbnSlide2'], [17, { p: 'zbnSweepW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 440], [7, 0]],
    hits: [{ f: 6, n: 4, seg: [['kB', 'fB']], pad: 32, dmg: 38, stun: 22, bstun: 12, kb: [240, 0], akb: [200, -320], stop: 6, h: 'low', fx: 'zbnMud', sfx: 'zbnSweep' }],
    ev: [[6, 'zbnMudFx']],
  },
  // poça de lama: varre o pé, escorrega por baixo levando o rival e termina sentado no chão (derruba)
  KCD: {
    name: 'Poça de Lama', s: 3, a: 38, r: 26, multi: true,
    anim: [
      [0, 'zbnSlide2'], [1, { p: 'zbnSweepW', gh: 0.2 }, 'o'], [3, { p: 'zbnMudSweep', gh: 0.7 }, 'snap'], [9, { p: 'zbnSweepW', gh: 0.2 }, 'o'], [15, { p: 'zbnMudSkid', gh: 0.7 }, 'snap'],
      [22, { p: 'zbnMudSkid', hip: [30, -38] }, 'sine'], [28, { p: 'zbnMudSkid', gh: 0.4 }, 'o'], [32, { p: 'zbnMudSit', gh: 1, sq: 0.9 }, 'snap'], [38, { p: 'zbnMudSit', sq: 1 }],
      [50, { p: 'zbnFlopUp', gh: 0 }, 'o'], [67, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 320], [13, 560], [22, 380], [30, 160], [33, 0]],
    hits: [
      { f: 3, n: 3, box: ZBN_BOX_LOW, dmg: 38, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'zbnMud', sfx: 'zbnSweep' },
      { f: 15, n: 3, box: ZBN_BOX_LOW, dmg: 40, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'low', fx: 'zbnMud', sfx: 'zbnSkid' },
      { f: 32, n: 4, box: [-20, -150, 200, 150], dmg: 56, stun: 36, bstun: 16, kb: [520, 0], akb: [500, -420], kd: true, stop: 10, h: 'mid', fx: 'zbnSplash', sfx: 'zbnSplash', big: 2 },
    ],
    noPush: [2, 31],
    ev: [[3, 'zbnMudFx'], [15, 'zbnSkidFx'], [32, 'zbnSplashFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, zbnFoe(O), 76, 520);
      if (!zbnCanHold(F, O)) return;
      if (f >= 4 && f <= 31) { zbnPin(M, F, O, f, 4, 31, 'hitLow'); zbnCarryAhead(F, O, 80, 0.45); }
    },
    cancel: ['X'], cw: [36, 60],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Casco Estendido', s: 6, a: 4, r: 16,
    anim: [[0, 'zbnKnee'], [2, { p: 'zbnKneeW', gh: 0.2 }, 'o'], [6, { p: 'zbnHoofUp2', gh: 0.7 }, 'snap'], [10, 'zbnHoofUp2'], [16, { p: 'zbnKneeW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 4, seg: ZBN_HEEL, pad: 26, dmg: 40, stun: 22, bstun: 12, kb: [200, 0], akb: [140, -540], stop: 6, h: 'mid', fx: 'zbnHoof', sfx: 'zbnHoof' }],
    ev: [[6, 'zbnHoofFx']],
  },
  // salto do leitão: sobe de joelho levando o rival, estende o casco lá em cima e desce de barriga em cima dele (quique)
  KCU: {
    name: 'Salto do Leitão', s: 3, a: 42, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'zbnHoofUp2'], [1, { p: 'zbnKneeW', gh: 0.2 }, 'o'], [3, { p: 'zbnPigKnee', gh: 0.7 }, 'snap'], [9, { p: 'zbnPigKnee', hip: [4, -94] }, 'sine'], [15, { p: 'zbnPigHoof', gh: 0.8 }, 'snap'],
      [22, 'zbnPigHoof'], [28, { p: 'zbnBellyW', gh: 0.4 }, 'o'], [34, { p: 'zbnPigBelly', gh: 1 }, 'snap'], [40, 'zbnPigBelly'], [52, { p: 'zbnFall', gh: 0 }, 'sine'], [67, 'zbnFall'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -200, 170, 200], dmg: 40, stun: 32, bstun: 10, kb: [20, -500], akb: [20, -500], stop: 4, h: 'mid', fx: 'zbnHoof', sfx: 'zbnHoof' },
      { f: 15, n: 3, box: ZBN_BOX_TALL, dmg: 42, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'zbnHoof', sfx: 'zbnHoof' },
      { f: 34, n: 4, box: [-60, -150, 250, 300], dmg: 60, stun: 36, bstun: 16, kb: [100, 1000], akb: [100, 1000], gb: true, stop: 10, h: 'high', fx: 'zbnBelly', sfx: 'zbnBelly', big: 2 },
    ],
    noPush: [4, 33],
    ev: [[3, 'zbnHoofFx'], [15, 'zbnHoofFx'], [28, 'zbnHuffFx'], [34, 'zbnBellyFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, zbnFoe(O), 70, 520);
      if (f === 4) { F.zbnCy0 = F.y; F.zbnCx0 = F.x; }
      if (f >= 4 && f <= 33) zbnGoTo(F, F.zbnCx0 + F.face * (f - 4) * 1.2, lerp(F.zbnCy0, -200, Ease.o(Math.min(1, (f - 3) / 16))));
      if (f >= 35) F.vy = Math.max(F.vy, 900);
      if (!zbnCanHold(F, O) || f > 33) return;
      if (f >= 4) zbnHoldAt(O, F.x + F.face * 74, F.y - 84, 0.6, 'airHit');
    },
    cancel: ['X'], cw: [40, 58],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Recuo Fingido', s: 7, a: 4, r: 16,
    anim: [[0, { p: 'zbnHeel', turn: 1 }], [3, { p: 'zbnFake2', turn: 0.4, gh: 0.3 }, 'o'], [7, { p: 'zbnStompKick', turn: 0, gh: 0.7 }, 'snap'], [11, 'zbnStompKick'], [18, { p: 'zbnKickEnd', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, -200], [3, 380], [8, 80], [10, 0]],
    hits: [{ f: 7, n: 4, seg: ZBN_LEG_HIP, pad: 26, dmg: 40, stun: 24, bstun: 15, kb: [200, 0], stop: 6, h: 'mid', fx: 'zbnHoof', sfx: 'zbnHoof' }],
    ev: [[7, 'zbnHoofFx']],
  },
  // porta dos fundos: finge que vai embora, rola por baixo do rival, planta as mãos do outro lado e solta o coice duplo
  KCB: {
    name: 'Porta dos Fundos', s: 3, a: 42, r: 24, multi: true,
    anim: [
      [0, 'zbnStompKick'], [1, { p: 'zbnFakeOut', gh: 0.2 }, 'o'], [3, { p: 'zbnStompA', gh: 0.6 }, 'snap'], [8, { p: 'zbnFakeOut', gh: 0.3 }, 'o'], [12, { p: 'zbnRollUnder', rot: 0, gh: 0.5 }, 'o'],
      [20, { p: 'zbnRollUnder', rot: 360, gh: 0.6 }, 'l'], [22, { p: 'zbnStompB', rot: 0, gh: 0.7 }, 'snap'], [27, { p: 'zbnHandsPlant', gh: 0.5 }, 'o'], [34, { p: 'zbnDoubleBuck', gh: 1 }, 'snap'],
      [40, 'zbnDoubleBuck'], [50, { p: 'zbnHandsPlant', turn: 0.5, gh: 0 }, 'o'], [69, { p: 'ready', turn: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 260], [5, 0]],
    hits: [
      { f: 3, n: 3, box: ZBN_BOX, dmg: 38, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'zbnHoof', sfx: 'zbnHoof' },
      { f: 22, n: 3, box: [-120, -170, 240, 170], dmg: 40, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'zbnHoof', sfx: 'zbnHoof' },
      { f: 34, n: 4, box: ZBN_BOX_FIN, dmg: 60, stun: 36, bstun: 16, kb: [980, -320], akb: [980, -340], wb: true, stop: 10, h: 'mid', fx: 'zbnKick2', sfx: 'zbnBuck', big: 2 },
    ],
    noPush: [4, 33],
    ev: [[3, 'zbnHoofFx'], [12, 'zbnRollFx'], [22, 'zbnHoofFx'], [34, 'zbnBuckFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, zbnFoe(O), 80, 520);
      if (!zbnCanHold(F, O)) return;
      if (f >= 4 && f <= 33) zbnPin(M, F, O, f, 4, 33, f < 12 ? 'hitMid' : 'hitLow');
      zbnVault(M, F, O, f, 11, 21, 78, 24);
    },
    cancel: ['X'], cw: [40, 60],
  },
});
