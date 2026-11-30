// Carcereiro do Inferno — sequências: as nove etapas 2 e os outros nove combos fluidos (a Revista está em
// infernal-plus.js). Cada combo fluido tem uma peça que só ele tem; só a Revista e o Gancho de Açougue fecham o grilhão.
//   → leve ×3  Fila do Pátio      gancho na gola, três passos com o rival à frente (um soco de manilha nas costas a cada
//                                 passo) e a bota o manda até o fim da corrente
//   ↓ leve ×3  Bola no Pé         dois ganchos nos tornozelos; a bola rola por cima dos pés do rival (ele pula num pé só) e
//                                 volta por trás tirando as duas pernas
//   ↑ leve ×3  Mão sobre Mão      gancho que lança; fisga o rival no ar e recolhe em três trancos, três degraus para baixo;
//                                 no último a bola sobe de encontro
//   ← leve ×3  Troca de Guarda    dá a volta ANDANDO por trás do rival com a corrente atravessada no peito dele; a corrente
//                                 o roda como pião e a bola entra nas costas
//   chute ×3   Chute na Grade     quatro botas; a cada uma, uma grade de ferro frio pisca atrás do rival; a quarta entorta
//   → chute ×3 Leva para a Cela   bota no estômago, gancho no tornozelo; vira as costas e sai andando com o rival de costas
//                                 no chão; pára, gira a corrente por cima do ombro e o planta do outro lado
//   ↓ chute ×3 Pisa na Corrente   dois chutes baixos; deita a corrente sob o rival e pisa a ponta: três pisões, três saltos
//   ↑ chute ×3 Gancho de Açougue  joelho que lança; o gancho morde uma argola no ar, o rival balança pendurado e leva a bota
//                                 na volta do pêndulo. PRENDE
//   ← chute ×3 Conta as Chaves    calcanhar de costas; três tapas de molho, uma chave por tapa, e o aro inteiro para fechar
'use strict';

Object.assign(CRC_DEF.poses, crcPoses({
  // etapas 2
  crcElbow: { hip: [20, -72], ln: 26, hd: 2, hF: [44, -4], hB: [56, 4], fF: [60, 0], fB: [-38, -2] },
  crcLinkLow: { hip: [10, -46], ln: 38, hd: 0, hF: [56, 44], hB: [-10, 42], fF: [60, 0], fB: [-40, 0], cl: 80, ca: 8 },
  crcClimbW: { hip: [0, -84], ln: 6, hd: -4, hF: [30, -40], hB: [16, -20], fF: [18, -30], fB: [-10, -12], cl: 50, ca: -70 },
  crcClimb: { hip: [0, -90], ln: 14, hd: -8, hF: [50, -30], hB: [-20, 10], fF: [22, -40], fB: [-12, -20], cl: 60, ca: -40 },
  crcBring: { hip: [-14, -72], ln: -8, hd: 8, hF: [20, 6], hB: [-24, 30], fF: [40, 0], fB: [-46, 0], cl: 40, ca: 10 },
  crcBoot2W: { hip: [-6, -84], ln: -4, hd: 10, hF: [26, 20], hB: [-16, 30], fF: [-10, 0], fB: [26, -46] },
  crcBoot2: { hip: [-4, -84], ln: -20, hd: 14, hF: [22, 16], hB: [-20, 28], fF: [-12, 0], fB: [86, -62] },
  crcRamW: { hip: [-10, -72], ln: 14, hd: 4, hF: [20, 10], hB: [-20, 20], fF: [30, 0], fB: [-44, 0] },
  crcRam: { hip: [24, -66], ln: 40, hd: -10, hF: [8, 30], hB: [-30, 24], fF: [62, 0], fB: [-50, -4] },
  crcKneeCuff: { hip: [10, -90], ln: 8, hd: -4, hF: [20, 20], hB: [54, -14], fF: [44, -46], fB: [-14, -6] },
  crcHeelBall: { hip: [-4, -76], ln: 20, hd: 0, hF: [10, 24], hB: [48, 26], fF: [36, 0], fB: [-40, 0], bl: 90, ba: 30 },
  // combos fluidos
  crcMarchA: { hip: [6, -80], ln: 8, hd: 2, hF: [50, -26], hB: [-10, 6], fF: [40, 0], fB: [-30, 0], cl: 26, ca: -30 },
  crcMarchB: { hip: [10, -78], ln: 14, hd: 2, hF: [48, -24], hB: [50, -2], fF: [-20, 0], fB: [36, 0], cl: 26, ca: -30 },
  crcRollW: { hip: [-4, -56], ln: 24, hd: 6, hF: [28, 30], hB: [30, 40], fF: [36, 0], fB: [-40, 0], bl: 60, ba: 30 },
  crcRoll: { hip: [8, -52], ln: 32, hd: 2, hF: [26, 34], hB: [56, 44], fF: [50, 0], fB: [-40, 0], bl: 150, ba: 8 },
  crcRollBack: { hip: [-18, -64], ln: -12, hd: 10, hF: [30, 10], hB: [-10, 30], fF: [44, 0], fB: [-44, 0], bl: 70, ba: 20, glow: 0.5 },
  crcReelUp: { hip: [-4, -80], ln: -8, hd: -14, hF: [40, -46], hB: [20, -30], fF: [38, 0], fB: [-38, 0], cl: 120, ca: -64 },
  crcReelDown: { hip: [-8, -68], ln: 6, hd: -8, hF: [26, 0], hB: [38, -40], fF: [38, 0], fB: [-42, 0], cl: 110, ca: -50 },
  crcBallRise: { hip: [8, -84], ln: -8, hd: -14, hF: [20, 20], hB: [40, -52], fF: [34, 0], fB: [-24, 0], bl: 100, ba: -70, glow: 0.6 },
  crcWalkA: { hip: [4, -82], ln: 10, hd: 4, hF: [44, -10], hB: [-20, 10], fF: [30, 0], fB: [-26, 0], cl: 60, ca: 4 },
  crcWalkB: { hip: [4, -80], ln: 10, hd: 4, hF: [40, -6], hB: [-24, 14], fF: [-22, 0], fB: [30, 0], cl: 60, ca: 8 },
  crcBallBack: { hip: [16, -70], ln: 26, hd: -2, hF: [10, 26], hB: [54, 4], fF: [56, 0], fB: [-44, 0], bl: 88, ba: 0, glow: 0.6 },
  crcDragW: { hip: [-6, -80], ln: 4, hd: 4, hF: [-34, 30], hB: [-10, 30], fF: [26, 0], fB: [-26, 0] },
  crcDragA: { hip: [0, -80], ln: 16, hd: 6, hF: [-40, 34], hB: [14, 20], fF: [30, 0], fB: [-28, 0] },
  crcDragB: { hip: [0, -78], ln: 16, hd: 6, hF: [-42, 36], hB: [10, 24], fF: [-24, 0], fB: [30, 0] },
  crcOverW: { hip: [-8, -74], ln: -14, hd: -10, hF: [-30, -46], hB: [-36, -30], fF: [34, 0], fB: [-40, 0] },
  crcOver: { hip: [10, -62], ln: 34, hd: 8, hF: [46, 40], hB: [36, 34], fF: [50, 0], fB: [-44, 0], glow: 0.6 },
  crcLay: { hip: [0, -50], ln: 34, hd: 4, hF: [50, 46], hB: [10, 40], fF: [46, 0], fB: [-40, 0], cl: 90, ca: 4 },
  crcPressW: { hip: [-10, -86], ln: 0, hd: 8, hF: [26, 10], hB: [-18, 20], fF: [30, -46], fB: [-16, 0] },
  crcPress: { hip: [2, -70], ln: 14, hd: 12, hF: [28, 30], hB: [-20, 30], fF: [34, 0], fB: [-30, 0] },
  crcRingUp: { hip: [0, -84], ln: -10, hd: -16, hF: [34, -54], hB: [-20, 20], fF: [34, 0], fB: [-34, 0], cl: 130, ca: -80 },
  crcSlapW: { hip: [-2, -78], ln: 6, hd: 2, hF: [10, -30], hB: [-18, 34], fF: [36, 0], fB: [-38, 0] },
  crcSlapA: { hip: [10, -76], ln: 18, hd: 0, hF: [56, -28], hB: [-20, 34], fF: [46, 0], fB: [-38, 0] },
  crcSlapB: { hip: [6, -76], ln: 10, hd: 2, hF: [50, -44], hB: [-20, 34], fF: [44, 0], fB: [-38, 0] },
  crcRingHit: { hip: [18, -72], ln: 26, hd: -4, hF: [60, -20], hB: [-24, 30], fF: [56, 0], fB: [-42, 0], glow: 0.8 },
}));

// altura de uma tabela [[quadro, y], ...] (os degraus da Mão sobre Mão, os saltos da Pisa na Corrente)
function crcStepAt(table, f) {
  if (f <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    if (f <= table[i][0]) { const [f0, y0] = table[i - 1], [f1, y1] = table[i]; return lerp(y0, y1, Ease.o((f - f0) / Math.max(1, f1 - f0))); }
  }
  return table[table.length - 1][1];
}
// o lado para onde o carcereiro dá a volta (o lado de lá do rival; na parede, fica do lado de cá)
function crcFarSide(F, O, gap) {
  const side = sgn(O.x - F.x) || F.face, x = O.x + side * gap;
  return Math.abs(x) > crcLim() ? O.x - side * gap : x;
}
const CRC_REEL_STEPS = [[10, -250], [16, -250], [20, -190], [25, -190], [29, -130], [34, -130], [38, -90]];
const CRC_SEESAW = [[18, -6], [21, -70], [26, -6], [28, -6], [31, -90], [36, -6], [38, -6], [41, -110], [46, -30]];

Object.assign(MOVES.infernal, {
  // ---------- → leve ----------
  LF2: {
    name: 'Segundo Empurrão', s: 6, a: 3, r: 14,
    anim: [[0, 'crcShove'], [3, { p: 'crcShoveW', gh: 0.2 }, 'o'], [6, { p: 'crcElbow', gh: 0.6 }, 'snap'], [9, 'crcElbow'], [15, 'crcShoveEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 480], [7, 140], [9, 0]],
    hits: [{ f: 6, n: 3, seg: [CRC_CUFF, CRC_FIST], pad: 22, dmg: 30, stun: 24, bstun: 12, kb: [260, 0], stop: 4, h: 'mid', fx: 'crcIron', sfx: 'crcRattle' }],
    ev: [[6, 'crcCuffFx']],
  },
  LCF: {
    name: 'Fila do Pátio', s: 3, a: 38, r: 24, multi: true,
    anim: [
      [0, 'crcElbow'], [1, { p: 'crcCollarW', gh: 0.2 }, 'o'], [3, { p: 'crcMarchA', gh: 0.5 }, 'snap'],
      [8, 'crcMarchA'], [11, { p: 'crcMarchB', gh: 0.4 }, 'snap'], [16, 'crcMarchA', 'sine'], [19, { p: 'crcMarchB', gh: 0.4 }, 'snap'], [24, 'crcMarchA', 'sine'], [27, { p: 'crcMarchB', gh: 0.4 }, 'snap'],
      [32, 'crcDoorW', 'o'], [36, { p: 'crcDoor', gh: 1 }, 'snap'], [42, 'crcDoor'], [51, { p: 'crcDoorW', gh: 0 }, 'o'], [65, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: CRC_HOOK, pad: 24, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'high', fx: 'crcIron', sfx: 'crcHook' },
      { f: 11, n: 2, box: [10, -180, 130, 150], dmg: 18, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'crcIron', sfx: 'crcRattle' },
      { f: 19, n: 2, box: [10, -180, 130, 150], dmg: 18, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'crcIron', sfx: 'crcRattle' },
      { f: 27, n: 2, box: [10, -180, 130, 150], dmg: 18, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'crcIron', sfx: 'crcRattle' },
      { f: 36, n: 4, box: [10, -170, 150, 170], dmg: 56, stun: 36, bstun: 16, kb: [940, -160], akb: [940, -260], wb: true, stop: 10, h: 'mid', fx: 'crcBoot', sfx: 'crcBoot', big: 2 },
    ],
    ev: [[3, 'crcHookFx'], [11, 'crcStepFx'], [19, 'crcStepFx'], [27, 'crcStepFx'], [36, 'crcBootFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 100, 560);
      if (!crcCanHold(F, O)) return;
      // em fila: ele anda e o rival vai à frente, na ponta do gancho
      if (f >= 4 && f <= 35) {
        F.vx = f >= 8 && f <= 30 ? F.face * 240 : 0;
        if (Math.abs(F.x + F.face * 110) > crcLim()) F.vx = 0;
        crcPinTo(F, O, F.x + F.face * 92, -6, 0.6, 'hitHigh');
        if (f === 35) O.noPush = 0;
      }
    },
    cancel: ['X'], cw: [40, 58],
  },
  // ---------- ↓ leve ----------
  LD2: {
    name: 'Elo no Calcanhar', s: 5, a: 3, r: 12,
    anim: [[0, 'crcHeel'], [2, { p: 'crcHeelW', gh: 0.2 }, 'o'], [5, { p: 'crcLinkLow', gh: 0.5 }, 'snap'], [8, 'crcLinkLow'], [13, 'crcHeelW', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 0]],
    hits: [{ f: 5, n: 3, seg: CRC_HOOK, pad: 18, dmg: 28, stun: 22, bstun: 11, kb: [150, 0], stop: 4, h: 'low', fx: 'crcIron', sfx: 'crcChain' }],
    ev: [[5, 'crcChainFloor']],
  },
  LCD: {
    name: 'Bola no Pé', s: 3, a: 33, r: 24, multi: true,
    anim: [
      [0, 'crcLinkLow'], [1, { p: 'crcHeelW', gh: 0.2 }, 'o'], [3, { p: 'crcHeel', gh: 0.5 }, 'snap'], [6, 'crcHeelW', 'o'], [9, { p: 'crcLinkLow', gh: 0.5 }, 'snap'], [12, 'crcLinkLow'],
      // rola a bola por cima dos pés do rival e puxa a corrente: ela volta por trás
      [15, 'crcRollW', 'o'], [19, { p: 'crcRoll', gh: 0.5 }, 'snap'], [27, 'crcRoll'], [31, { p: 'crcRollBack', gh: 0.9 }, 'snap'], [37, 'crcRollBack'], [46, { p: 'crcReady', hB: [-10, 34] }, 'o'], [60, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: CRC_HOOK, pad: 20, dmg: 20, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'low', fx: 'crcIron', sfx: 'crcHook' },
      { f: 9, n: 3, seg: CRC_HOOK, pad: 20, dmg: 20, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'low', fx: 'crcIron', sfx: 'crcHook' },
      { f: 20, n: 3, box: [20, -70, 190, 70], dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'crcBall', sfx: 'crcBallDrag' },
      { f: 32, n: 4, box: [10, -90, 210, 90], dmg: 60, stun: 36, bstun: 16, kb: [-60, -560], akb: [-60, -420], gb: true, kd: true, stop: 10, h: 'low', fx: 'crcBall', sfx: 'crcBall', big: 2 },
    ],
    ev: [[3, 'crcHookFx'], [9, 'crcHookFx'], [19, 'crcRollFx'], [31, 'crcRollBackFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 104, 520);
      if (!crcCanHold(F, O)) return;
      crcStay(M, F, O, f, 4, 31, f >= 20 ? 'crcHop' : 'hitLow');
      if (f >= 4 && f <= 14) chaseTo(F, O, 100, 220);
    },
    cancel: ['X'], cw: [36, 54],
  },
  // ---------- ↑ leve ----------
  LU2: {
    name: 'Sobe pela Corrente', s: 6, a: 4, r: 18, landEnds: true, landLag: 7,
    anim: [[0, 'crcChin'], [2, { p: 'crcCrouch', gh: 0.2 }, 'o'], [4, { p: 'crcClimbW', gh: 0.5 }, 'o'], [6, { p: 'crcClimb', gh: 0.8 }, 'snap'], [10, { p: 'crcClimb', gh: 0.3 }], [20, { p: 'crcFall', gh: 0 }, 'sine'], [28, 'crcFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -760, 420);
      if (f >= 3 && f <= 9) chaseTo(F, O, 70, 480);
    },
    hits: [{ f: 6, n: 4, seg: CRC_HOOK, pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [60, -740], akb: [50, -760], stop: 4, h: 'high', fx: 'crcIron', sfx: 'crcHook' }],
    ev: [[3, 'crcStepFx'], [6, 'crcHookFx']],
  },
  LCU: {
    name: 'Mão sobre Mão', s: 3, a: 38, r: 24, multi: true,
    anim: [
      [0, 'crcClimb'], [1, { p: 'crcChinW', gh: 0.2 }, 'o'], [3, { p: 'crcChin', gh: 0.7 }, 'snap'], [7, 'crcChin'], [10, { p: 'crcReelUp', gh: 0.5 }, 'snap'], [16, 'crcReelUp'],
      // três trancos: mão sobre mão, o rival desce três degraus
      [19, { p: 'crcReelDown', gh: 0.5 }, 'snap'], [24, { p: 'crcReelUp', cl: 100 }, 'sine'], [28, { p: 'crcReelDown', cl: 90, gh: 0.5 }, 'snap'], [33, { p: 'crcReelUp', cl: 80 }, 'sine'], [37, { p: 'crcReelDown', cl: 70, gh: 0.5 }, 'snap'],
      // a bola sobe de encontro
      [38, 'crcUpW', 'o'], [41, { p: 'crcBallRise', gh: 1 }, 'snap'], [47, 'crcBallRise'], [56, { p: 'crcApex', gh: 0 }, 'o'], [65, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 4, seg: CRC_HOOK, pad: 24, dmg: 24, stun: 34, bstun: 10, kb: [30, -960], akb: [30, -700], stop: 4, h: 'high', fx: 'crcIron', sfx: 'crcHook', jp: 0 },
      { f: 19, n: 2, box: [20, -420, 200, 430], dmg: 16, stun: 30, kb: [0, 0], akb: [0, 0], stop: 4, h: 'mid', fx: 'crcIron', sfx: 'crcXHaul', jp: 0 },
      { f: 28, n: 2, box: [20, -420, 200, 430], dmg: 16, stun: 30, kb: [0, 0], akb: [0, 0], stop: 4, h: 'mid', fx: 'crcIron', sfx: 'crcXHaul', jp: 0 },
      { f: 37, n: 2, box: [20, -420, 200, 430], dmg: 16, stun: 30, kb: [0, 0], akb: [0, 0], stop: 4, h: 'mid', fx: 'crcIron', sfx: 'crcXHaul', jp: 0 },
      { f: 41, n: 4, box: [10, -330, 200, 330], dmg: 56, stun: 36, bstun: 16, kb: [520, -900], akb: [520, -900], stop: 10, h: 'mid', fx: 'crcBall', sfx: 'crcBall', big: 2 },
    ],
    ev: [[3, 'crcHookFx'], [10, 'crcSkyFx'], [19, 'crcHaulFx'], [28, 'crcHaulFx'], [37, 'crcHaulFx'], [41, 'crcBallFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 520);
      if (!crcCanHold(F, O)) return;
      // fisgado pelo cinto: desce três degraus, um por tranco
      if (f >= 10 && f <= 40) { crcPinTo(F, O, F.x + F.face * 112, crcStepAt(CRC_REEL_STEPS, f), 0.5, 'airHit'); if (f === 40) O.noPush = 0; }
    },
    cancel: ['X'], cw: [45, 60],
  },
  // ---------- ← leve ----------
  LB2: {
    name: 'Traz para Perto', s: 7, a: 3, r: 16,
    anim: [[0, 'crcCollar'], [3, { p: 'crcCollarW', gh: 0.2 }, 'o'], [7, { p: 'crcBring', gh: 0.6 }, 'snap'], [10, 'crcBring'], [17, { p: 'crcCollar', cl: 30 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [6, 0], [7, -200], [11, 0]],
    hits: [{ f: 7, n: 3, seg: CRC_HOOK, pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [0, 0], pullTo: 60, stop: 4, h: 'mid', fx: 'crcIron', sfx: 'crcHook' }],
    ev: [[7, 'crcHookFx']],
  },
  LCB: {
    name: 'Troca de Guarda', s: 3, a: 33, r: 24, multi: true,
    anim: [
      [0, 'crcBring'], [1, { p: 'crcCollarW', gh: 0.2 }, 'o'], [3, { p: 'crcWalkA', gh: 0.4 }, 'snap'],
      // dá a volta andando, a corrente atravessada no peito do rival
      [7, 'crcWalkB', 'sine'], [11, 'crcWalkA', 'sine'], [15, 'crcWalkB', 'sine'], [19, { p: 'crcWalkA', turn: 1 }, 'sine'], [23, { p: 'crcYank', turn: 1, gh: 0.6 }, 'snap'],
      [27, { p: 'crcRibW', turn: 1, gh: 0.3 }, 'o'], [32, { p: 'crcBallBack', turn: 1, gh: 1 }, 'snap'], [38, { p: 'crcBallBack', turn: 1 }], [47, { p: 'crcRibEnd', turn: 1, gh: 0 }, 'o'], [60, { p: 'ready', turn: 1 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: CRC_HOOK, pad: 24, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'crcIron', sfx: 'crcHook' },
      { f: 12, n: 3, box: [-150, -200, 300, 200], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'crcIron', sfx: 'crcChain' },
      { f: 23, n: 3, box: [-150, -200, 300, 200], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'crcIron', sfx: 'crcRattle' },
      { f: 32, n: 4, box: [-210, -200, 420, 200], dmg: 62, stun: 36, bstun: 16, kb: [900, -240], akb: [900, -280], wb: true, stop: 10, h: 'mid', fx: 'crcBall', sfx: 'crcBall', big: 2 },
    ],
    noPush: [4, 31],
    ev: [[3, 'crcHookFx'], [7, 'crcStepFx'], [15, 'crcStepFx'], [23, 'crcSpinTopFx'], [32, 'crcBallFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 520);
      if (!crcCanHold(F, O)) return;
      crcStay(M, F, O, f, 4, 31, f >= 22 ? 'crcSpin' : 'hitMid');
      // a volta: anda até o outro lado (sem sumir) e só então vira
      if (f === 5) F.crcGoX = crcFarSide(F, O, 96);
      if (f >= 6 && f <= 21) { F.vx = clamp((F.crcGoX - F.x) / Math.max(1, 21 - f + 1), -16, 16) / DT; }
      if (f === 22) { F.vx = 0; crcFaceO(F, O); }
      if (f >= 30 && f <= 33) F.vx = F.face * 140;
    },
    cancel: ['X'], cw: [36, 54],
  },
  // ---------- chute ----------
  K2: {
    name: 'Bota Dupla', s: 7, a: 3, r: 15,
    anim: [[0, 'crcBoot'], [3, { p: 'crcBoot2W', gh: 0.2 }, 'o'], [7, { p: 'crcBoot2', gh: 0.6 }, 'snap'], [10, 'crcBoot2'], [16, { p: 'crcBoot2W', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 380], [7, 100], [9, 0]],
    hits: [{ f: 7, n: 3, seg: CRC_HEEL, pad: 22, dmg: 40, stun: 24, bstun: 13, kb: [300, 0], stop: 5, h: 'mid', fx: 'crcBoot', sfx: 'crcBoot' }],
    ev: [[7, 'crcBootFx']],
  },
  KC: {
    name: 'Chute na Grade', s: 3, a: 30, r: 26, multi: true,
    anim: [
      [0, 'crcBoot2'], [1, { p: 'crcBootW', gh: 0.2 }, 'o'], [3, { p: 'crcBoot', gh: 0.6 }, 'snap'], [6, 'crcBootW', 'o'],
      [9, { p: 'crcBoot2W', gh: 0.2 }, 'o'], [11, { p: 'crcBoot2', gh: 0.6 }, 'snap'], [14, 'crcBoot2W', 'o'],
      [17, { p: 'crcBootW', gh: 0.2 }, 'o'], [19, { p: 'crcBoot', hip: [-4, -86], gh: 0.7 }, 'snap'], [22, 'crcBootW', 'o'],
      [26, { p: 'crcDoorW', gh: 0.4 }, 'o'], [30, { p: 'crcDoor', gh: 1 }, 'snap'], [36, 'crcDoor'], [45, { p: 'crcDoorW', gh: 0 }, 'o'], [59, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: CRC_LEG_HIP, pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'crcBars', sfx: 'crcBoot' },
      { f: 11, n: 3, seg: CRC_HEEL, pad: 24, dmg: 24, stun: 28, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'crcBars', sfx: 'crcBoot' },
      { f: 19, n: 3, seg: CRC_LEG_HIP, pad: 24, dmg: 26, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'high', fx: 'crcBars', sfx: 'crcBoot' },
      { f: 30, n: 3, box: [10, -170, 160, 170], dmg: 62, stun: 36, bstun: 16, kb: [940, -180], akb: [940, -280], wb: true, stop: 10, h: 'mid', fx: 'crcBarsBent', sfx: 'crcGate', big: 2 },
    ],
    ev: [[3, 'crcBootFx'], [11, 'crcBootFx'], [19, 'crcBootFx'], [30, 'crcBootFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 520);
      if (!crcCanHold(F, O)) return;
      crcStay(M, F, O, f, 4, 29, 'hitMid');
      if (f >= 4 && f <= 27) chaseTo(F, O, 96, 240);
      if (f >= 28 && f <= 31) F.vx = F.face * 180;
    },
    cancel: ['X'], cw: [33, 54],
  },
  // ---------- → chute ----------
  KF2: {
    name: 'Arromba', s: 8, a: 4, r: 17,
    anim: [[0, 'crcDoor'], [4, { p: 'crcRamW', gh: 0.2 }, 'o'], [8, { p: 'crcRam', gh: 0.8 }, 'snap'], [12, 'crcRam'], [19, 'crcChargeEnd', 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 620], [9, 200], [12, 0]],
    hits: [{ f: 8, n: 4, seg: [['neck', 'head'], ['neck', 'sh', 'eF']], pad: 26, dmg: 42, stun: 26, bstun: 14, kb: [380, 0], stop: 6, h: 'mid', fx: 'crcBoot', sfx: 'crcGate' }],
    ev: [[4, 'crcStepFx']],
  },
  KCF: {
    name: 'Leva para a Cela', s: 3, a: 52, r: 24, multi: true,
    anim: [
      [0, 'crcRam'], [1, { p: 'crcBootW', gh: 0.2 }, 'o'], [3, { p: 'crcBoot', gh: 0.6 }, 'snap'], [6, 'crcHeelW', 'o'], [9, { p: 'crcHeel', gh: 0.5 }, 'snap'],
      // vira as costas e sai andando: lento e inevitável
      [13, { p: 'crcDragW', turn: 1 }, 'sine'], [18, { p: 'crcDragA', turn: 1 }, 'sine'], [24, { p: 'crcDragB', turn: 1 }, 'sine'], [30, { p: 'crcDragA', turn: 1 }, 'sine'], [36, { p: 'crcDragB', turn: 1 }, 'sine'],
      // pára, gira a corrente por cima do ombro e o planta
      [42, { p: 'crcOverW', turn: 1, gh: 0.4 }, 'o'], [47, { p: 'crcOverW', turn: 1, hip: [-10, -76] }], [52, { p: 'crcOver', turn: 1, gh: 1, sq: 0.92 }, 'snap'], [58, { p: 'crcOver', turn: 1, sq: 1 }], [67, { p: 'crcCrouch', turn: 1, gh: 0 }, 'o'], [79, { p: 'ready', turn: 1 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: CRC_LEG_HIP, pad: 24, dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'crcBoot', sfx: 'crcBoot' },
      { f: 9, n: 3, seg: CRC_HOOK, pad: 22, dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'crcIron', sfx: 'crcHook' },
      { f: 24, n: 2, box: [-40, -120, 240, 120], dmg: 12, stun: 30, kb: [0, 0], akb: [0, 0], stop: 2, h: 'low', fx: 'crcDrag', sfx: 'crcBallDrag', jp: 0 },
      { f: 36, n: 2, box: [-40, -120, 240, 120], dmg: 12, stun: 30, kb: [0, 0], akb: [0, 0], stop: 2, h: 'low', fx: 'crcDrag', sfx: 'crcBallDrag', jp: 0 },
      { f: 52, n: 3, box: [-240, -330, 480, 330], dmg: 64, stun: 36, bstun: 16, kb: [120, 900], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'crcBall', sfx: 'crcAnchor', big: 2 },
    ],
    noPush: [10, 52],
    ev: [[3, 'crcBootFx'], [9, 'crcHookFx'], [18, 'crcStepFx'], [24, 'crcStepFx'], [30, 'crcStepFx'], [36, 'crcStepFx'], [52, 'crcPlantFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 520);
      if (!crcCanHold(F, O)) return;
      if (f >= 4 && f <= 12) crcStay(M, F, O, f, 4, 12, 'hitLow');
      // de costas no chão, fisgado pelo tornozelo, 120 de caminho
      if (f >= 13 && f <= 41) {
        const back = -F.face, room = Math.abs(F.x + back * 12) < crcLim();
        F.vx = f >= 16 && f <= 39 && room ? back * 300 : 0;
        crcPinTo(F, O, F.x + F.face * 84, -6, 0.5, 'crcDragged');
      }
      // por cima do ombro: o rival faz o arco e cai do outro lado
      if (f >= 42 && f <= 52) {
        const u = clamp((f - 42) / 10, 0, 1), side = Math.abs(F.x - F.face * 96) < crcLim() ? -1 : 1;
        crcPinTo(F, O, F.x + F.face * lerp(84, side * 96, Ease.sine(u)), -6 - Math.sin(Math.PI * u) * 230, 0.8, 'airHit');
        if (f === 52) { O.noPush = 0; crcFaceO(F, O); }
      }
    },
    cancel: ['X'], cw: [56, 74],
  },
  // ---------- ↓ chute ----------
  KD2: {
    name: 'Corrente Rasteira', s: 7, a: 4, r: 17,
    anim: [[0, 'crcAnkle'], [3, { p: 'crcAnkleW', gh: 0.2 }, 'o'], [7, { p: 'crcLinkLow', cl: 120, gh: 0.7 }, 'snap'], [11, { p: 'crcLinkLow', cl: 110, ca: -10 }], [18, 'crcAnkleW', 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [7, 60], [9, 0]],
    hits: [{ f: 7, n: 4, seg: CRC_HOOKC, pad: 24, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'crcIron', sfx: 'crcChain' }],
    ev: [[7, 'crcChainFloor']],
  },
  KCD: {
    name: 'Pisa na Corrente', s: 3, a: 40, r: 24, multi: true,
    anim: [
      [0, 'crcLinkLow'], [1, { p: 'crcAnkleW', gh: 0.2 }, 'o'], [3, { p: 'crcHeel', cl: 30, gh: 0.5 }, 'snap'], [6, 'crcAnkleW', 'o'], [9, { p: 'crcAnkle', cl: 70, gh: 0.5 }, 'snap'],
      // deita a corrente por baixo do rival e pisa a ponta: gangorra
      [13, 'crcLay', 'o'], [16, { p: 'crcPressW', gh: 0.3 }, 'o'], [19, { p: 'crcPress', sq: 0.94, gh: 0.6 }, 'snap'], [24, 'crcPressW', 'o'], [29, { p: 'crcPress', sq: 0.94, gh: 0.6 }, 'snap'], [34, { p: 'crcPressW', hip: [-10, -90] }, 'o'],
      [39, { p: 'crcPress', sq: 0.9, gh: 1 }, 'snap'], [46, { p: 'crcPress', sq: 1 }], [55, 'crcCrouch', 'o'], [67, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: CRC_HOOK, pad: 22, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'crcBoot', sfx: 'crcBoot' },
      { f: 9, n: 3, seg: CRC_HOOK, pad: 22, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'crcIron', sfx: 'crcChain' },
      { f: 19, n: 2, box: [10, -200, 220, 210], dmg: 16, stun: 30, kb: [0, 0], akb: [0, 0], stop: 3, h: 'low', fx: 'crcSeesaw', sfx: 'crcChain', jp: 0 },
      { f: 29, n: 2, box: [10, -220, 220, 230], dmg: 16, stun: 30, kb: [0, 0], akb: [0, 0], stop: 3, h: 'low', fx: 'crcSeesaw', sfx: 'crcChain', jp: 0 },
      { f: 39, n: 3, box: [10, -240, 220, 250], dmg: 60, stun: 36, bstun: 16, kb: [120, -420], akb: [120, 900], gb: true, kd: true, stop: 10, h: 'low', fx: 'crcSeesaw', sfx: 'crcBall', big: 2 },
    ],
    ev: [[3, 'crcBootFx'], [9, 'crcChainFloor'], [13, 'crcLayFx'], [19, 'crcStompFx'], [29, 'crcStompFx'], [39, 'crcStompFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 100, 520);
      if (!crcCanHold(F, O)) return;
      if (f >= 4 && f <= 17) crcStay(M, F, O, f, 4, 17, 'hitLow');
      // a gangorra: cada pisão levanta o rival um palmo a mais
      if (f >= 18 && f <= 40) { crcPinTo(F, O, O.x, crcStepAt(CRC_SEESAW, f), 0.7, 'airHit'); if (f === 40) O.noPush = 0; }
    },
    cancel: ['X'], cw: [44, 60],
  },
  // ---------- ↑ chute ----------
  KU2: {
    name: 'Joelho e Manilha', s: 7, a: 3, r: 18, landEnds: true, landLag: 7,
    anim: [[0, 'crcKnee'], [2, { p: 'crcCrouch', gh: 0.2 }, 'o'], [4, { p: 'crcKneeW', hip: [0, -88], gh: 0.5 }, 'o'], [7, { p: 'crcKneeCuff', gh: 0.8 }, 'snap'], [10, { p: 'crcKneeCuff', gh: 0.3 }], [20, { p: 'crcFall', gh: 0 }, 'sine'], [28, 'crcFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 9) chaseTo(F, O, 60, 480);
    },
    hits: [{ f: 7, n: 3, seg: [CRC_KNEE, CRC_CUFF], pad: 26, dmg: 40, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 5, h: 'high', fx: 'crcBoot', sfx: 'crcRattle' }],
    ev: [[3, 'crcStepFx']],
  },
  KCU: {
    name: 'Gancho de Açougue', s: 3, a: 40, r: 24, multi: true,
    anim: [
      [0, 'crcKneeCuff'], [1, { p: 'crcKneeW', gh: 0.2 }, 'o'], [3, { p: 'crcKnee', gh: 0.7 }, 'snap'], [7, 'crcKnee'],
      // o gancho sobe e morde a argola; o rival balança pendurado, ida e volta
      [10, { p: 'crcRingUp', gh: 0.6 }, 'snap'], [18, { p: 'crcRingUp', hF: [30, -56] }, 'sine'], [28, { p: 'crcRingUp', hF: [38, -52] }, 'sine'],
      [33, { p: 'crcDoorW', gh: 0.4 }, 'o'], [38, { p: 'crcDoor', hip: [0, -86], fF: [90, -96], gh: 1 }, 'snap'], [44, { p: 'crcDoor', hip: [0, -86], fF: [90, -96] }], [53, { p: 'crcDoorW', gh: 0 }, 'o'], [67, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 4, seg: [CRC_KNEE, CRC_FIST], pad: 24, dmg: 26, stun: 34, bstun: 10, kb: [30, -900], akb: [30, -640], stop: 4, h: 'high', fx: 'crcBoot', sfx: 'crcBoot', jp: 0 },
      { f: 12, n: 2, box: [0, -420, 220, 430], dmg: 20, stun: 30, kb: [0, 0], akb: [0, 0], stop: 5, h: 'mid', fx: 'crcIron', sfx: 'crcHang', jp: 0 },
      { f: 24, n: 2, box: [0, -420, 240, 430], dmg: 18, stun: 30, kb: [0, 0], akb: [0, 0], stop: 3, h: 'mid', fx: 'crcIron', sfx: 'crcRattle', jp: 0 },
      { f: 38, n: 4, box: [10, -330, 210, 330], dmg: 62, stun: 38, bstun: 16, kb: [520, -420], akb: [520, -420], stop: 10, h: 'mid', fx: 'crcBoot', sfx: 'crcBoot', big: 2, bind: CRC_BIND_T, crcBind: true },
    ],
    ev: [[3, 'crcBootFx'], [10, 'crcButcherFx'], [38, 'crcBootFx'], [39, 'crcClickFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 90, 520);
      if (!crcCanHold(F, O)) return;
      // pendurado na argola (120 à frente, no alto): um pêndulo, ida e volta
      if (f >= 10 && f <= 37) {
        const u = clamp((f - 12) / 24, 0, 1), sw = Math.sin(u * Math.PI * 2) * 54;
        crcPinTo(F, O, F.x + F.face * (124 + sw), -150 + Math.abs(sw) * 0.4, 0.55, 'crcHeld');
        if (f === 37) O.noPush = 0;
      }
    },
    cancel: ['X'], cw: [42, 60],
  },
  // ---------- ← chute ----------
  KB2: {
    name: 'Calcanhar e Bola', s: 9, a: 4, r: 19,
    anim: [[0, { p: 'crcBackKick', turn: 1 }], [4, { p: 'crcBackKickW', turn: 1.6, gh: 0.2 }, 'o'], [9, { p: 'crcHeelBall', turn: 2, gh: 0.7 }, 'snap'], [13, { p: 'crcHeelBall', turn: 2 }], [22, { p: 'crcRibEnd', turn: 2 }, 'o'], [32, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 260], [9, 0]],
    hits: [{ f: 9, n: 4, seg: CRC_BALL, pad: 24, dmg: 40, stun: 26, bstun: 13, kb: [0, 0], pullTo: 84, stop: 6, h: 'mid', fx: 'crcBall', sfx: 'crcBall' }],
    ev: [[9, 'crcBallFx']],
  },
  KCB: {
    name: 'Conta as Chaves', s: 3, a: 36, r: 24, multi: true,
    anim: [
      [0, { p: 'crcHeelBall', turn: 2 }], [1, { p: 'crcBackKickW', turn: 2.5, gh: 0.2 }, 'o'], [3, { p: 'crcBackKick', turn: 3, gh: 0.7 }, 'snap'], [7, { p: 'crcBackKickW', turn: 3.6 }, 'o'],
      // solta o molho do cinto e bate com ele: tlim, tlim, tlim
      [11, { p: 'crcSlapW', turn: 4 }, 'o'], [14, { p: 'crcSlapA', turn: 4, gh: 0.5 }, 'snap'], [17, { p: 'crcSlapW', turn: 4 }, 'o'], [20, { p: 'crcSlapB', turn: 4, gh: 0.5 }, 'snap'], [23, { p: 'crcSlapW', turn: 4 }, 'o'],
      [26, { p: 'crcSlapA', turn: 4, gh: 0.5 }, 'snap'], [30, { p: 'crcSlapW', turn: 4, hip: [-8, -78] }, 'o'], [35, { p: 'crcRingHit', turn: 4, gh: 1 }, 'snap'], [41, { p: 'crcRingHit', turn: 4 }], [50, { p: 'crcShoveEnd', turn: 4, gh: 0 }, 'o'], [63, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [10, -150, 130, 110], dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'crcBoot', sfx: 'crcBoot' },
      { f: 14, n: 2, box: [10, -200, 140, 160], dmg: 18, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'high', fx: 'crcKeyHit', sfx: 'crcKeys' },
      { f: 20, n: 2, box: [10, -200, 140, 160], dmg: 18, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'high', fx: 'crcKeyHit', sfx: 'crcKeys' },
      { f: 26, n: 2, box: [10, -200, 140, 160], dmg: 18, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'high', fx: 'crcKeyHit', sfx: 'crcKeys' },
      { f: 35, n: 4, box: [10, -200, 160, 180], dmg: 58, stun: 36, bstun: 16, kb: [900, -260], akb: [900, -300], wb: true, stop: 10, h: 'high', fx: 'crcKeyRing', sfx: 'crcKeys', big: 2 },
    ],
    ev: [[3, 'crcBootFx'], [11, 'crcKeysOut'], [35, 'crcKeysSwing']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 92, 520);
      if (!crcCanHold(F, O)) return;
      crcStay(M, F, O, f, 4, 34, f >= 12 ? 'crcSlap' : 'hitMid');
      if (f >= 4 && f <= 32) chaseTo(F, O, 88, 240);
      if (f >= 33 && f <= 36) F.vx = F.face * 160;
    },
    cancel: ['X'], cw: [39, 56],
  },
});
