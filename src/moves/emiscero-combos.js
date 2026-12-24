// Emiscero — os dez combos fluidos. O tema é o contorno: em vez de martelar, ele dá a volta no rival ou dá a volta com o
// rival. LCU, LCB, KCU e KCB levam o rival em profundidade em volta do corpo dele (emsLeva, F.mxZ); no KC quem contorna, por
// trás e pela frente, é ele. Nenhum deles é a volta do furacão: não há pedradas e não gastam o "uma vez por combo".
'use strict';

Object.assign(EMS_DEF.poses, emsPoses({
  emsWheelA: { hip: [8, -78], ln: 10, hd: 0, hF: [60, -30], hB: [-18, 26], fF: [48, 0], fB: [-46, 0] },
  emsWheelB: { hip: [12, -76], ln: 16, hd: -2, hF: [40, 26], hB: [60, -6], fF: [50, 0], fB: [-48, 0] },
  emsWheelW: { hip: [-12, -76], ln: -8, hd: 8, hF: [16, 6], hB: [8, 18], fF: [36, 0], fB: [-52, 0], glow: 0.4, aux: 0.4 },
  emsWheelC: { hip: [26, -72], ln: 24, hd: -8, hF: [64, -20], hB: [60, 16], fF: [62, 0], fB: [-52, 0], glow: 0.9, aux: 0.7 },
  emsNapeA: { hip: [2, -80], ln: 2, hd: 8, hF: [44, -44], hB: [30, -50], fF: [44, 0], fB: [-42, 0], glow: 0.3 },
  emsNapeB: { hip: [-8, -84], ln: -16, hd: 16, hF: [6, -64], hB: [-14, -62], fF: [40, 0], fB: [-46, 0], glow: 0.5 },
  emsNapeC: { hip: [16, -58], ln: 44, hd: -10, hF: [54, 40], hB: [40, 50], fF: [54, 0], fB: [-50, 0], glow: 0.9 },
  emsSpinArms: { hip: [0, -84], ln: -4, hd: -8, hF: [54, -36], hB: [-52, -32], fF: [30, 0], fB: [-30, 0], glow: 0.6, aux: 0.5 },
  emsPassA: { hip: [-6, -76], ln: 6, hd: 2, hF: [54, 10], hB: [30, 24], fF: [44, 0], fB: [-48, 0], glow: 0.4 },
  emsPassB: { hip: [0, -78], ln: 0, hd: 12, hF: [10, 34], hB: [-10, 38], fF: [34, 0], fB: [-36, 0], glow: 0.6, aux: 0.6 },
  emsPassC: { hip: [-8, -76], ln: -8, hd: -4, hF: [-20, 20], hB: [-60, -4], fF: [44, 0], fB: [-48, 0], glow: 0.8 },
  emsLeapSideW: { hip: [-10, -72], ln: 14, hd: 0, hF: [30, 14], hB: [-24, 12], fF: [30, 0], fB: [-46, 0] },
  emsLeapSide: { hip: [6, -100], ln: -52, hd: 30, hF: [8, 26], hB: [-46, -14], fF: [94, -96], fB: [-2, -60], glow: 0.8 },
  emsStampW: { hip: [-4, -90], ln: -8, hd: 10, hF: [34, -24], hB: [-34, -20], fF: [34, -74], fB: [-14, 0] },
  emsStamp: { hip: [10, -72], ln: 16, hd: 0, hF: [46, 14], hB: [-44, 12], fF: [50, -2], fB: [-38, 0] },
  emsStampBig: { hip: [10, -60], ln: 24, hd: 6, hF: [54, 10], hB: [-54, 8], fF: [54, 0], fB: [-42, 0], glow: 1, aux: 1 },
  emsClimbA: { hip: [2, -90], ln: 0, hd: -10, hF: [40, -40], hB: [-34, 8], fF: [34, -40], fB: [-12, 0], glow: 0.4 },
  emsClimbB: { hip: [0, -90], ln: 4, hd: -10, hF: [-24, 8], hB: [44, -36], fF: [2, 0], fB: [30, -42], glow: 0.5 },
  emsSpikeW: { hip: [0, -92], ln: -20, hd: 8, hF: [24, -58], hB: [-34, -44], fF: [42, -110], fB: [-16, -24], glow: 0.7 },
  emsSpike: { hip: [0, -88], ln: 22, hd: 0, hF: [-20, -30], hB: [-54, -20], fF: [66, -10], fB: [-30, -40], glow: 1 },
}));

const EMS_CBOX = [-10, -186, 172, 160], EMS_CLOW = [-10, -76, 172, 76], EMS_CFIN = [-10, -200, 196, 184], EMS_CALL = [-160, -330, 320, 330];
const emsCut = (f, box, dmg, o) => Object.assign({ f, n: 3, box, dmg, stun: 32, bstun: 14, kb: [40, 0], stop: 6, h: 'mid', fx: 'emsPalm', sfx: 'emsPalm' }, o);
const emsKick = (f, box, dmg, o) => emsCut(f, box, dmg, Object.assign({ fx: 'emsSole', sfx: 'emsSole', stop: 7 }, o));
const emsEnd = (f, box, dmg, kb, o) => Object.assign({ f, n: 4, box, dmg, stun: 34, bstun: 18, kb, stop: 11, h: 'mid', fx: 'emsGale', sfx: 'emsHeavy', big: 2 }, o);

// segura o rival de pé, a dx dele, enquanto o combo está pegando (escreve só com o histórico: igual nos dois slots)
const emsCanHold = (F, O) => (F.hitMask & 1) && EMS_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
const emsFloat = O => (O.slot === 1 ? -statsOf(O).gravity * O.grav * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT : 0);
function emsHold(F, O, dx, k) {
  if (!emsCanHold(F, O)) return false;
  const Q = emsFoe(O), l = emsLim();
  O.x = Q.x + (clamp(F.x + F.face * dx, -l, l) - Q.x) * k; O.vx = 0; O.noPush = 1; O.stunT = Math.max(O.stunT, O.sf + 8);
  if (O.st === 'juggle') { O.y = Math.min(pisoY(O) - 3, Q.y + (-24 - Q.y) * k); O.vy = emsFloat(O); }
  return true;
}
const emsKeep = (F, O, f, f0, f1, dx, k) => { if (f < f0 || f > f1) return; emsHold(F, O, dx, k || 0.35); if (f === f1) O.noPush = 0; };
// trava o rival onde ele está (quem anda em volta é o Emiscero)
function emsPin(F, O) {
  if (!emsCanHold(F, O)) return false;
  const Q = emsFoe(O);
  O.x = Q.x; O.vx = 0; O.noPush = 1; O.stunT = Math.max(O.stunT, O.sf + 8);
  if (O.st === 'juggle') { O.y = Math.min(pisoY(O) - 3, Q.y); O.vy = emsFloat(O); }
  return true;
}
// anda em círculo em volta do rival de f0 a f1 (z = 1 pela frente, -1 por trás) até o outro lado, já virado para ele
function emsCircle(F, O, f, f0, f1, r, z) {
  if (f < f0 || f > f1) return;
  const Q = emsFoe(O), l = emsLim();
  if (f === f0 || F.emsCf !== f - 1) { F.emsCx = Q.x; F.emsCs = emsSign(F.x - Q.x, -F.face); }
  F.emsCf = f;
  let end = F.emsCx - F.emsCs * r;
  if (end > l || end < -l) end = F.emsCx + F.emsCs * r;          // encostado na parede: volta para o mesmo lado
  const u = (f - f0 + 1) / (f1 - f0 + 1), w = 0.5 - 0.5 * mgCos(MG_PI * u), from = F.emsCx + F.emsCs * r;
  emsGo(F, from + (end - from) * w, 0);
  F.mxZ = z * r * 0.9 * mgSin(MG_PI * u);
  if (f === f1) { F.mxZ = 0; F.face = emsSign(F.emsCx - end, -F.face); }
}

Object.assign(MOVES.emiscero, {
  // ================= de soco =================
  LC: {
    name: 'Roda Mansa', multi: true, s: 6, a: 27, r: 19,
    anim: [[0, 'emsTurn'], [3, 'emsCurtW', 'o'], [6, { p: 'emsWheelA', gh: 0.3 }, 'snap'], [11, 'emsWheelA'], [16, { p: 'emsWheelB', gh: 0.4 }, 'snap'], [20, 'emsWheelB'], [25, 'emsWheelW', 'o'], [29, { p: 'emsWheelC', gh: 0.8 }, 'snap'], [36, 'emsWheelC'], [52, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 240], [7, 0], [26, 0], [27, 460], [31, 0]],
    hits: [emsCut(6, EMS_CBOX, 31), emsCut(16, EMS_CBOX, 33), emsEnd(29, EMS_CFIN, 58, [580, 0])],
    ev: [[6, 'emsCircleFx', { k: 0 }], [16, 'emsCircleFx', { k: 1 }], [29, 'emsCircleFx', { k: 2 }]], cancel: ['X'], cw: [29, 41],
    script(M, F, O, f) { emsKeep(F, O, f, 7, 28, 104); },
  },
  LCF: {
    name: 'Frente Fria', multi: true, s: 7, a: 33, r: 20,
    anim: [[0, 'emsTwo'], [4, 'emsPushW', 'o'], [7, { p: 'emsPalm', gh: 0.5 }, 'snap'], [13, 'emsPalm'], [20, { p: 'emsTurn', gh: 0.5 }, 'snap'], [26, 'emsTurn'], [31, 'emsWheelW', 'o'], [36, { p: 'emsWheelC', gh: 1 }, 'snap'], [43, 'emsWheelC'], [60, { p: 'ready', gh: 0 }, 'sine']],
    hits: [emsCut(7, EMS_CBOX, 32), emsCut(20, EMS_CBOX, 34), emsEnd(36, EMS_CFIN, 60, [880, -120], { wb: true })],
    ev: [[7, 'emsFrontFx', { k: 0 }], [20, 'emsFrontFx', { k: 1 }], [36, 'emsFrontFx', { k: 2 }]], cancel: ['X'], cw: [36, 48],
    script(M, F, O, f) {
      F.vx = F.face * (f < 4 ? 0 : f < 9 ? 480 : f < 16 ? 260 : f < 22 ? 480 : f < 32 ? 200 : f < 38 ? 600 : 0);
      emsKeep(F, O, f, 8, 35, 102, 0.6);
    },
  },
  LCD: {
    name: 'Baixa Pressão', multi: true, s: 7, a: 32, r: 22,
    anim: [[0, 'emsReap'], [4, 'emsLiftW', 'o'], [7, { p: 'emsNapeA', gh: 0.3 }, 'snap'], [15, 'emsNapeB', 'sine'], [22, { p: 'emsNapeB', ln: -20 }, 'sine'], [28, { p: 'emsNapeB', ln: -8 }, 'i2'], [33, { p: 'emsNapeC', gh: 0.8, sq: 0.94 }, 'snap'], [41, { p: 'emsNapeC', sq: 1 }], [61, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 240], [8, 0]],
    hits: [emsCut(7, EMS_CBOX, 30, { kb: [20, -260], akb: [20, -260], stun: 46 }), emsCut(20, EMS_CALL, 30, { kb: [0, -200], akb: [0, -200], stun: 46 }), emsEnd(33, EMS_CALL, 60, [170, 760], { akb: [170, 760], gb: true, kd: true })],
    ev: [[7, 'emsLiftFx', { x: 80, k: 1 }], [20, 'emsNapeFx'], [33, 'emsPressFx', { x: 96, big: 1 }]], cancel: ['X'], cw: [33, 45],
    // sobe pela frente, passa atrás da nuca e volta por cima até o chão
    script(M, F, O, f) { if (f === 8) emsLeva(M, F, O, 9, 32, [[96, -40, 0], [60, -130, -50], [-20, -190, -84], [40, -200, 20], [100, -90, 30], [96, -20, 0]]); },
  },
  LCU: {
    name: 'Corrente Ascendente', multi: true, s: 7, a: 40, r: 22,
    anim: [[0, 'emsRoof'], [4, 'emsLiftW', 'o'], [7, { p: 'emsLift', gh: 0.4 }, 'snap'], [16, 'emsSpinArms', 'sine'], [24, { p: 'emsSpinArms', turn: 1 }, 'sine'], [32, { p: 'emsSpinArms', turn: 2 }, 'sine'], [38, { p: 'emsTearW', turn: 2 }, 'o'], [43, { p: 'emsTear', gh: 0.8, turn: 2 }, 'snap'], [50, 'emsTear'], [69, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 280], [8, 0]],
    hits: [emsCut(7, [0, -240, 160, 210], 31, { kb: [30, -420], akb: [30, -420], stun: 60 }), emsCut(25, EMS_CALL, 30, { kb: [0, -240], akb: [0, -240], stun: 60 }), emsEnd(43, [-120, -400, 280, 380], 59, [90, -1080], { akb: [80, -1040] })],
    ev: [[7, 'emsLiftFx', { x: 72, big: 1 }], [14, 'emsSpiralFx'], [25, 'emsNapeFx'], [43, 'emsTearFx', { big: 1 }]], cancel: ['X'], cw: [43, 56], jc: true,
    script(M, F, O, f) { if (f === 8) emsLeva(M, F, O, 9, 42, [[98, -30, 0], [40, -52, -84], [-70, -76, -60], [-90, -100, 30], [10, -126, 96], [92, -150, 30], [70, -176, 0]]); },
  },
  LCB: {
    name: 'Meia-Volta', multi: true, s: 7, a: 33, r: 21,
    anim: [[0, 'emsDoor'], [4, 'emsCurtW', 'o'], [7, { p: 'emsPassA', gh: 0.3 }, 'snap'], [15, { p: 'emsPassB', turn: 0.4 }, 'sine'], [22, { p: 'emsPassB', turn: 0.8, hF: [-30, 26] }, 'sine'], [29, { p: 'emsPassC', turn: 1 }, 'o'], [30, { p: 'emsWheelW', turn: 0 }, 'h'], [36, { p: 'emsPush', gh: 0.8, glow: 0.8 }, 'snap'], [43, { p: 'emsPush', glow: 0.4 }], [61, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 220], [8, 0]],
    hits: [emsCut(7, EMS_CBOX, 32, { kb: [20, -200], akb: [20, -240], stun: 50 }), emsCut(18, EMS_CALL, 32, { kb: [0, -160], akb: [0, -200], stun: 50 }), emsEnd(36, EMS_CFIN, 60, [540, -160], { akb: [520, -360] })],
    ev: [[7, 'emsPalmFx', { x: 108, y: -130, k: 2 }], [18, 'emsPassFx'], [36, 'emsPalmFx', { x: 124, y: -126, big: 2 }]], cancel: ['X'], cw: [36, 48],
    // o rival passa pela frente da câmera e cai do outro lado; no quadro 30 ele se vira
    script(M, F, O, f) {
      if (f === 8) emsLeva(M, F, O, 9, 34, [[100, -30, 0], [74, -52, 76], [0, -64, 112], [-74, -52, 76], [-108, -26, 0]]);
      if (f === 30 && F.confirmed) F.face = -F.face;
    },
  },
  // ================= de chute =================
  KC: {
    name: 'Três Passos no Círculo', multi: true, s: 8, a: 40, r: 20,
    anim: [[0, 'emsKnee'], [4, 'emsSoleW', 'o'], [8, { p: 'emsSole', gh: 0.3 }, 'snap'], [12, 'emsPassA', 'sine'], [18, { p: 'emsPassA', hF: [30, 4] }, 'sine'], [21, 'emsSoleW', 'o'], [24, { p: 'emsSole', gh: 0.4 }, 'snap'], [28, 'emsPassA', 'sine'], [35, { p: 'emsPassA', hF: [30, 4] }, 'sine'], [39, { p: 'emsSideW', glow: 0.5 }, 'o'], [43, { p: 'emsSide', gh: 0.9, glow: 0.8 }, 'snap'], [50, 'emsSide'], [68, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [4, 240], [9, 0]], noPush: [9, 40],
    hits: [emsKick(8, EMS_CBOX, 36), emsKick(24, EMS_CBOX, 38), emsEnd(43, EMS_CFIN, 64, [620, 0], { fx: 'emsSole' })],
    ev: [[8, 'emsSoleFx', { x: 116, y: -86 }], [12, 'emsRingFx'], [24, 'emsSoleFx', { x: 116, y: -86, k: 1 }], [30, 'emsRingFx', { k: 1 }], [43, 'emsSoleFx', { x: 126, y: -96, big: 2 }]], cancel: ['X'], cw: [43, 55],
    // bate, contorna por trás, bate nas costas, volta pela frente e fecha
    script(M, F, O, f) {
      if (f > 8 && f < 43) emsPin(F, O);
      if (f === 42) O.noPush = 0;
      if (!F.confirmed) return;
      emsCircle(F, O, f, 11, 21, 104, -1);
      emsCircle(F, O, f, 27, 39, 104, 1);
    },
  },
  KCF: {
    name: 'Vento de Través', multi: true, s: 8, a: 34, r: 23,
    anim: [[0, 'emsSideLow'], [4, 'emsSoleW', 'o'], [8, { p: 'emsSole', gh: 0.5 }, 'snap'], [14, { p: 'emsSideW', fF: [20, -6], fB: [-6, -36] }, 'o'], [20, { p: 'emsSideLow', gh: 0.5 }, 'snap'], [26, 'emsSideLow'], [31, 'emsLeapSideW', 'o'], [37, { p: 'emsLeapSide', gh: 1 }, 'snap'], [44, 'emsLeapSide'], [50, 'emsLand', 'i2'], [65, { p: 'ready', gh: 0 }, 'sine']],
    hits: [emsKick(8, EMS_CBOX, 38), emsKick(20, EMS_CBOX, 40), emsEnd(37, [-10, -240, 200, 220], 64, [900, -160], { wb: true, fx: 'emsSole' })],
    ev: [[8, 'emsSoleFx', { x: 116, y: -86 }], [20, 'emsSoleFx', { x: 124, y: -54, k: 1 }], [33, 'emsStepFx'], [37, 'emsFrontFx', { k: 2, y: -110 }]], cancel: ['X'], cw: [37, 50],
    script(M, F, O, f) {
      F.vx = F.face * (f < 5 ? 0 : f < 10 ? 520 : f < 16 ? 220 : f < 22 ? 520 : f < 32 ? 160 : f < 41 ? 640 : f < 48 ? 200 : 0);
      if (f === 33 && F.y >= pisoY(F)) F.vy = -430;
      emsKeep(F, O, f, 9, 36, 104, 0.6);
    },
  },
  KCD: {
    name: 'Olho no Chão', multi: true, s: 7, a: 35, r: 23,
    anim: [[0, 'emsReapBack'], [4, { p: 'emsStampW', fF: [30, -46] }, 'o'], [7, { p: 'emsStamp', gh: 0.3 }, 'snap'], [13, { p: 'emsStampW', fF: [32, -56] }, 'o'], [19, { p: 'emsStamp', gh: 0.4 }, 'snap'], [25, 'emsStampW', 'o'], [32, { p: 'emsStampW', hip: [-6, -92], glow: 0.7 }, 'sine'], [37, { p: 'emsStampBig', gh: 0.7, sq: 0.92 }, 'snap'], [45, { p: 'emsStampBig', sq: 1 }], [65, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [4, 260], [8, 0], [14, 0], [16, 180], [20, 0]],
    hits: [emsKick(7, EMS_CLOW, 34, { h: 'low' }), emsKick(19, EMS_CLOW, 36, { h: 'low' }), emsEnd(37, [-150, -120, 320, 120], 66, [170, 0], { kd: true, h: 'low' })],
    ev: [[7, 'emsPressFx', { x: 70, s: 0.6 }], [19, 'emsPressFx', { x: 74, s: 0.75 }], [37, 'emsGroundEyeFx', { x: 78 }]], cancel: ['X'], cw: [37, 49],
    script(M, F, O, f) { emsKeep(F, O, f, 8, 36, 98); },
  },
  KCU: {
    name: 'Escada de Vento', multi: true, s: 8, a: 42, r: 24, landEnds: true, landLag: 10,
    anim: [[0, 'emsAxe'], [4, 'emsHeelW', 'o'], [8, { p: 'emsHeel', gh: 0.4 }, 'snap'], [14, 'emsClimbA', 'o'], [21, 'emsClimbB', 'o'], [28, 'emsClimbA', 'o'], [35, 'emsClimbB', 'o'], [41, 'emsSpikeW', 'o'], [46, { p: 'emsSpike', gh: 0.9 }, 'snap'], [54, 'emsSpike'], [74, { p: 'emsFall', gh: 0 }, 'sine']],
    vel: [[0, 0], [4, 220], [9, 0], [12, 0]],
    hits: [emsKick(8, [0, -260, 150, 230], 34, { kb: [30, -430], akb: [30, -430], stun: 70 }), emsKick(27, EMS_CALL, 34, { kb: [0, -220], akb: [0, -220], stun: 60 }), emsEnd(46, [-60, -230, 240, 240], 68, [160, 1050], { akb: [160, 1050], gb: true, fx: 'emsSole' })],
    ev: [[8, 'emsLiftFx', { x: 60, big: 1 }], [14, 'emsCloudStepFx', { x: 34 }], [21, 'emsCloudStepFx', { x: 24 }], [28, 'emsCloudStepFx', { x: 34 }], [35, 'emsCloudStepFx', { x: 24 }], [46, 'emsFallFx', { big: 1 }]], cancel: ['X'], cw: [46, 60],
    // quatro degraus de ar; o rival sobe em volta dele, por trás e pela frente, até a altura do pé
    script(M, F, O, f) {
      if (!F.confirmed) return;
      if (f === 9) { emsLeva(M, F, O, 10, 45, [[96, -40, 0], [20, -50, -92], [-84, -40, -30], [-60, -30, 70], [40, -30, 92], [100, -30, 10], [92, -20, 0]]); F.emsStep = F.x; }
      if (f >= 11 && f <= 45) { const n = mgClamp((f - 11) / 7, 0, 4.2), i = Math.floor(n), u = n - i, up = i + (u < 0.45 ? u / 0.45 : 1); emsGo(F, F.emsStep, -38 * Math.min(4.6, up)); }
    },
  },
  KCB: {
    name: 'Por Trás da Cortina', multi: true, s: 7, a: 37, r: 22,
    anim: [[0, 'emsSpinHeel'], [4, 'emsMuleW', 'o'], [7, { p: 'emsKnee', gh: 0.3 }, 'snap'], [14, 'emsPassA', 'sine'], [21, { p: 'emsPassB', hB: [-40, 16] }, 'sine'], [28, { p: 'emsPassC', hd: 14 }, 'sine'], [34, 'emsMuleW', 'o'], [40, { p: 'emsMule', gh: 0.9, glow: 0.8, turn: 1 }, 'snap'], [47, { p: 'emsMule', turn: 1 }], [48, { p: 'emsPassA', turn: 0 }, 'h'], [66, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 260], [8, 0]],
    hits: [emsKick(7, EMS_CBOX, 36, { kb: [20, -220], akb: [20, -240], stun: 56 }), emsKick(22, EMS_CALL, 38, { kb: [0, -160], akb: [0, -200], stun: 50 }), emsEnd(40, [-190, -200, 200, 184], 66, [640, -160], { akb: [600, -380], fx: 'emsSole' })],
    ev: [[7, 'emsSoleFx', { x: 82, y: -108 }], [22, 'emsPassFx', { k: 1 }], [40, 'emsSoleFx', { x: -124, y: -88, big: 2 }]], cancel: ['X'], cw: [40, 47],
    // o rival some por trás dele e reaparece do outro lado; o coice pega sem que ele se vire. Só depois ele olha
    script(M, F, O, f) {
      if (f === 8) emsLeva(M, F, O, 9, 39, [[98, -30, 0], [80, -44, -70], [10, -52, -118], [-70, -44, -76], [-112, -28, 0]]);
      if (f === 48 && F.confirmed) F.face = -F.face;
    },
  },
});
