// Zé Bunda — golpes de direção (as aberturas das sequências), os aéreos de ↓ e o combo fluido neutro (Fuça a Fuça).
'use strict';

const ZBN_BOX = [0, -170, 160, 170];
const ZBN_BOX_LOW = [0, -84, 172, 84];
const ZBN_BOX_FIN = [-10, -190, 200, 190];

Object.assign(ZBN_DEF.poses, zbnPoses({
  // cotovelada de fila: dá o passo e entra de cotovelo, como quem fura a fila do pastel
  zbnElbowW: { hip: [-10, -74], ln: 6, hd: -4, hF: [10, -2], hB: [16, 14], fF: [34, 0], fB: [-46, 0] },
  zbnElbow: { hip: [22, -70], ln: 26, hd: -10, hF: [34, -18], hB: [-12, 22], fF: [66, 0], fB: [-34, -6] },
  zbnElbowEnd: { hip: [18, -72], ln: 20, hd: -8, hF: [40, -6], hB: [-10, 20], fF: [62, 0], fB: [-36, 0] },
  // focinhada alta: o focinho sobe numa cabeçada curta, as orelhas para trás
  zbnNoseW: { hip: [-6, -66], ln: 30, hd: 14, hF: [30, 18], hB: [14, 24], fF: [40, 0], fB: [-42, 0] },
  zbnNose: { hip: [12, -82], ln: 18, hd: -30, hF: [28, 10], hB: [6, 20], fF: [50, 0], fB: [-36, -6], glow: 0.5 },
  // soco na canela: abaixa com o punho rente ao chão
  zbnShinW: { hip: [-6, -56], ln: 30, hd: -4, hF: [24, 22], hB: [10, 30], fF: [40, 0], fB: [-44, 0] },
  zbnShin: { hip: [10, -46], ln: 44, hd: -14, hF: [58, 40], hB: [-8, 30], fF: [56, 0], fB: [-40, 0] },
  // tapa de recuo: meio passo para trás e volta com as costas da mão
  zbnBackStep: { hip: [-20, -74], ln: 0, hd: 4, hF: [24, -4], hB: [-24, -10], fF: [24, 0], fB: [-50, 0] },
  zbnBackSlap: { hip: [8, -72], ln: 18, hd: -8, hF: [10, 16], hB: [60, -16], fF: [46, 0], fB: [-40, 0] },
  // casco avante: o chute que anda, a sola inteira na barriga do rival
  zbnStompKickW: { hip: [-6, -80], ln: 2, hd: -4, hF: [30, -6], hB: [-20, 10], fF: [22, -40], fB: [-34, 0] },
  zbnStompKick: { hip: [12, -80], ln: -18, hd: 2, hF: [24, -16], hB: [-34, 4], fF: [90, -34], fB: [-24, 0] },
  // joelhada erguida: sobe o joelho na altura do peito
  zbnKneeW: { hip: [-4, -76], ln: 10, hd: -4, hF: [30, -6], hB: [-22, 10], fF: [30, 0], fB: [-36, 0] },
  zbnKnee: { hip: [14, -84], ln: -6, hd: -6, hF: [34, -20], hB: [-30, -6], fF: [52, -60], fB: [-26, 0], glow: 0.4 },
  // coice curto: meio giro e um casco só para trás
  zbnHeelW: { hip: [-4, -72], ln: 20, hd: 4, hF: [32, 12], hB: [10, 22], fF: [30, 0], fB: [-36, 0], turn: 0.4 },
  zbnHeel: { hip: [4, -76], ln: 40, hd: 10, hF: [30, 30], hB: [18, 36], fF: [22, 0], fB: [-94, -40], turn: 1 },
  // no ar ↓
  zbnRoofW: { hip: [0, -90], ln: -8, hd: 0, hF: [24, -18], hB: [-10, -48], fF: [22, -38], fB: [-10, -24] },
  zbnRoof: { hip: [0, -86], ln: 36, hd: -10, hF: [26, 12], hB: [34, 30], fF: [20, -40], fB: [-14, -20] },
  zbnClogW: { hip: [0, -92], ln: -4, hd: -4, hF: [28, -30], hB: [-24, -26], fF: [16, -50], fB: [-8, -46] },
  zbnClog: { hip: [0, -90], ln: -12, hd: 8, hF: [30, -36], hB: [-28, -32], fF: [18, 8], fB: [-6, 6], glow: 0.7 },
  zbnPlowW: { hip: [0, -90], ln: 8, hd: -6, hF: [28, -22], hB: [-26, -6], fF: [20, -54], fB: [-12, -36] },
  zbnPlow: { hip: [0, -88], ln: -14, hd: 4, hF: [24, -22], hB: [-30, -6], fF: [64, -4], fB: [-14, -40] },
  // fuça a fuça: os dois tapas e a cabeçada de orelhas para trás
  zbnHeadW: { hip: [-10, -70], ln: 6, hd: 22, hF: [26, 12], hB: [18, 20], fF: [38, 0], fB: [-48, 0], glow: 0.5 },
  zbnHeadbutt: { hip: [22, -70], ln: 40, hd: -6, hF: [20, 22], hB: [-12, 24], fF: [62, 0], fB: [-38, -4], glow: 1, aux: 0.3 },
}));

Object.assign(MOVES.zebunda, {
  LF: {
    name: 'Cotovelada de Fila', s: 6, a: 3, r: 14,
    anim: [[0, 'ready'], [3, 'zbnElbowW', 'o'], [6, { p: 'zbnElbow', gh: 0.5 }, 'snap'], [9, { p: 'zbnElbow', gh: 0.2 }], [14, { p: 'zbnElbowEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 560], [7, 200], [10, 0]],
    hits: [{ f: 6, n: 3, seg: ['sh', 'eF', 'hF'], pad: 22, dmg: 34, stun: 19, bstun: 11, kb: [180, 0], stop: 5, h: 'mid', fx: 'zbnSlap', sfx: 'zbnSlap' }],
    ev: [[2, 'zbnPushFx'], [6, 'zbnPunchFx']],
  },
  LU: {
    name: 'Focinhada Alta', s: 5, a: 4, r: 14,
    anim: [[0, 'ready'], [2, 'zbnNoseW', 'o'], [5, { p: 'zbnNose', gh: 0.6 }, 'snap'], [9, 'zbnNose'], [14, { p: 'zbnNose', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [6, 0]],
    hits: [{ f: 5, n: 4, box: [14, -186, 96, 96], dmg: 32, stun: 21, bstun: 11, kb: [160, 0], akb: [120, -560], stop: 5, h: 'mid', fx: 'zbnSnout', sfx: 'zbnSnout' }],
    ev: [[5, 'zbnSnoutFx']],
  },
  LD: {
    name: 'Soco na Canela', s: 5, a: 3, r: 13,
    anim: [[0, 'ready'], [2, 'zbnShinW', 'o'], [5, { p: 'zbnShin', gh: 0.5 }, 'snap'], [8, 'zbnShin'], [14, 'zbnShinW', 'sine'], [21, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [6, 0]],
    hits: [{ f: 5, n: 3, seg: ['sh', 'eF', 'hF'], pad: 22, dmg: 30, stun: 18, bstun: 11, kb: [160, 0], stop: 5, h: 'low', fx: 'zbnSlap', sfx: 'zbnSlap' }],
    ev: [[5, 'zbnDustFx']],
  },
  LB: {
    name: 'Tapa de Recuo', s: 6, a: 3, r: 15,
    anim: [[0, 'ready'], [3, 'zbnBackStep', 'o'], [6, { p: 'zbnBackSlap', gh: 0.6 }, 'snap'], [9, 'zbnBackSlap'], [15, { p: 'zbnBackStep', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, -220], [3, 380], [6, 60], [8, -260], [14, 0]],
    hits: [{ f: 6, n: 3, seg: ['sh', 'eB', 'hB'], pad: 24, dmg: 34, stun: 20, bstun: 12, kb: [200, 0], stop: 5, h: 'mid', fx: 'zbnSlap', sfx: 'zbnSlap' }],
    ev: [[6, 'zbnPunchFx']],
  },
  KF: {
    name: 'Casco Avante', s: 8, a: 4, r: 16,
    anim: [[0, 'ready'], [4, 'zbnStompKickW', 'o'], [8, { p: 'zbnStompKick', gh: 0.6 }, 'snap'], [12, { p: 'zbnStompKick', gh: 0.2 }], [19, { p: 'zbnKickEnd', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 160], [5, 560], [11, 200], [14, 0]],
    hits: [{ f: 8, n: 4, seg: ZBN_LEG_HIP, pad: 22, dmg: 54, stun: 22, bstun: 14, kb: [380, 0], stop: 7, h: 'mid', fx: 'zbnHoof', sfx: 'zbnHoof', big: 1 }],
    ev: [[4, 'zbnPushFx'], [8, 'zbnHoofFx']],
  },
  KU: {
    name: 'Joelhada Erguida', s: 7, a: 5, r: 16,
    anim: [[0, 'ready'], [3, 'zbnKneeW', 'o'], [7, { p: 'zbnKnee', gh: 0.6 }, 'snap'], [12, 'zbnKnee'], [18, { p: 'zbnKneeW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 520], [8, 200], [11, 0]],
    hits: [{ f: 7, n: 5, seg: [ZBN_KNEE, ZBN_LEG], pad: 26, dmg: 50, stun: 22, bstun: 13, kb: [180, 0], akb: [140, -520], stop: 6, h: 'mid', fx: 'zbnHoof', sfx: 'zbnHoof' }],
    ev: [[3, 'zbnDustFx'], [7, 'zbnHoofFx']],
  },
  KB: {
    name: 'Coice Curto', s: 8, a: 4, r: 16,
    anim: [[0, 'ready'], [4, { p: 'zbnHeelW', gh: 0.2 }, 'i2'], [8, { p: 'zbnHeel', gh: 0.6 }, 'snap'], [12, { p: 'zbnHeel', gh: 0.2 }], [19, { p: 'ready', turn: 0.3, gh: 0 }, 'o'], [28, { p: 'ready', turn: 0 }, 'sine']],
    vel: [[0, 0], [3, 450], [8, 250], [11, 0]],
    hits: [{ f: 8, n: 4, seg: ZBN_HEEL, pad: 24, dmg: 52, stun: 22, bstun: 14, kb: [380, 0], stop: 7, h: 'mid', fx: 'zbnHoof', sfx: 'zbnBuck' }],
    ev: [[8, 'zbnHoofFx']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Cotovelo de Telhado', s: 6, a: 5, r: 12, air: true, landLag: 5,
    anim: [[0, 'zbnFall'], [3, 'zbnRoofW', 'o'], [6, { p: 'zbnRoof', gh: 0.5 }, 'snap'], [11, 'zbnRoof'], [23, 'zbnFall', 'sine']],
    hits: [{ f: 6, n: 5, seg: ZBN_ARM_B, pad: 24, dmg: 38, stun: 18, kb: [150, -100], akb: [150, 320], stop: 5, h: 'high', fx: 'zbnSlap', sfx: 'zbnSlap' }],
    ev: [[6, 'zbnPunchFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [6, 17],
  },
  // pisão de tamanco: os dois cascos juntos para baixo, crava
  JHD: {
    name: 'Pisão de Tamanco', s: 10, a: 8, r: 14, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'zbnFall'], [4, { p: 'zbnClogW', gh: 0.3 }, 'o'], [10, { p: 'zbnClog', gh: 0.9 }, 'snap'], [18, { p: 'zbnClog', gh: 0.5 }], [32, { p: 'zbnFall', gh: 0 }, 'sine']],
    impulse: [[10, 1200, 80]],
    hits: [{ f: 10, n: 8, seg: [['hip', 'kF', 'fF'], ['hip', 'kB', 'fB']], pad: 26, dmg: 64, stun: 22, bstun: 14, kb: [220, 0], akb: [160, 800], gb: true, stop: 8, h: 'high', fx: 'zbnHeavy', sfx: 'zbnClog', big: 1, chip: 4 }],
    ev: [[4, 'zbnHuffFx'], [10, 'zbnClogFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'zbnThudFx', o: {}, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Calcanhar de Lavrador', s: 7, a: 6, r: 13, air: true, landLag: 6,
    anim: [[0, 'zbnFall'], [3, 'zbnPlowW', 'o'], [7, { p: 'zbnPlow', gh: 0.7 }, 'snap'], [13, { p: 'zbnPlow', gh: 0.4 }], [26, { p: 'zbnFall', gh: 0 }, 'sine']],
    impulse: [[7, 600, 360]],
    hits: [{ f: 7, n: 6, seg: ZBN_LEG_HIP, pad: 24, dmg: 48, stun: 20, kb: [300, 0], akb: [260, 380], stop: 6, h: 'high', fx: 'zbnHoof', sfx: 'zbnHoof' }],
    ev: [[7, 'zbnHoofFx']],
    cancel: ['JH', 'JS'], cw: [7, 19],
  },
  // ---------- combo neutro ----------
  // fuça a fuça: dois tapas curtos e a cabeçada de orelhas para trás
  LC: {
    name: 'Fuça a Fuça', s: 3, a: 32, r: 22, multi: true,
    anim: [
      [0, 'zbnHookEnd'], [1, { p: 'zbnJabW', gh: 0.2 }, 'o'], [3, { p: 'zbnJab', gh: 0.6 }, 'snap'], [7, { p: 'zbnHookW', gh: 0.2 }, 'o'], [13, { p: 'zbnHook', gh: 0.6 }, 'snap'],
      [17, { p: 'zbnHeadW', gh: 0.4 }, 'o'], [22, { p: 'zbnHeadW', hd: 30 }, 'sine'], [24, { p: 'zbnHeadbutt', gh: 1 }, 'snap'], [30, 'zbnHeadbutt'],
      [40, { p: 'zbnJabEnd', gh: 0 }, 'o'], [57, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 300], [14, 200], [20, 0], [23, 420], [27, 0]],
    hits: [
      { f: 3, n: 3, box: ZBN_BOX, dmg: 30, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'zbnSlap', sfx: 'zbnSlap' },
      { f: 13, n: 3, box: ZBN_BOX, dmg: 30, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'zbnSlap', sfx: 'zbnSlap' },
      { f: 24, n: 4, box: ZBN_BOX_FIN, dmg: 58, stun: 36, bstun: 16, kb: [740, -300], akb: [740, -320], kd: true, stop: 10, h: 'mid', fx: 'zbnGore', sfx: 'zbnHeadbutt', big: 2 },
    ],
    noPush: [4, 25],
    ev: [[3, 'zbnPunchFx'], [13, 'zbnPunchFx'], [17, 'zbnHuffFx'], [24, 'zbnHeadbuttFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, zbnFoe(O), 84, 520);
      if (!zbnCanHold(F, O)) return;
      if (f >= 4 && f <= 23) { zbnPin(M, F, O, f, 4, 23, 'hitMid'); zbnCarryAhead(F, O, 86, 0.4); }
    },
    cancel: ['X'], cw: [28, 50],
  },
});
