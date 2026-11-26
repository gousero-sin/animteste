// Smeu — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido tem uma peça própria do
// mundo dele (desenhada em fx/smeu-combo.js), uma coreografia de espírito e ao menos uma mordida da lanterna (`bite`).
// Leve: → Ponte Vermelha (uma ponte arqueada nasce sob ele enquanto avança e ele desce mordendo do alto dela); ↓ Lodo do Rio
// (lama preta do rio e mãos de sombra puxam as canelas); ↑ Lanternas que Sobem (lanternas de lótus erguem o oponente e ele
// crava de cima); ← Porta de Papel (uma porta de correr surge entre os dois; ele a atravessa e sai do outro lado).
// Chute: parado Redemoinho de Notas (o manto vira um redemoinho de papel-moeda); → Balsa de Lanternas (desliza numa balsa
// pequena e chuta de cima dela); ↓ Ficha de Madeira (a ficha da casa de banhos gira rente e desce de cima); ↑ Revoada que Bica
// (pássaros de papel bicam e erguem); ← Vapor do Banho (some no vapor quente e reaparece do outro lado).
'use strict';

Object.assign(CHAR_DEFS.smeu.poses, smuPoses({
  // etapas 2
  smuGlide2W: { hip: [-6, -74], ln: 4, hd: 8, hF: [8, 4], hB: [-22, -14], fF: [36, 0], fB: [-42, 0], nk: 2 },
  smuGlide2: { hip: [22, -68], ln: 28, hd: 0, hF: [-10, 10], hB: [62, -10], fF: [62, 0], fB: [-40, 0], nk: 2 },
  smuLow2W: { hip: [-6, -58], ln: 26, hd: 6, hF: [14, 16], hB: [-14, 6], fF: [40, 0], fB: [-46, 0], nk: 0 },
  smuLow2: { hip: [14, -48], ln: 34, hd: -6, hF: [-6, 24], hB: [62, 26], fF: [60, 0], fB: [-52, 0], nk: 2 },
  smuUp2: { hip: [0, -90], ln: 4, hd: -12, hF: [52, -16], hB: [-20, 8], fF: [24, -34], fB: [-14, -16], aux: 2, pl: 22, pa: -46 },
  smuHook2W: { hip: [-6, -80], ln: -2, hd: 4, hF: [26, -12], hB: [-14, 12], fF: [30, 0], fB: [-44, 0], aux: 2, pl: 18, pa: 0 },
  smuHook2: { hip: [-4, -78], ln: 10, hd: 0, hF: [60, -14], hB: [-22, 18], fF: [36, 0], fB: [-46, 0], aux: 2, pl: 26, pa: 30, glow: 0.6 },
  smuReel: { hip: [-18, -80], ln: -8, hd: 6, hF: [24, 2], hB: [-20, 18], fF: [28, 0], fB: [-50, 0], aux: 2, pl: 22, pa: 70 },
  smuSwitch: { hip: [8, -86], ln: -26, hd: 12, hF: [8, 6], hB: [-30, 2], fF: [10, 0], fB: [96, -52] },
  smuFly2W: { hip: [8, -72], ln: 22, hd: -4, hF: [24, 0], hB: [-30, 8], fF: [36, 0], fB: [-40, -10] },
  smuFly2: { hip: [22, -104], ln: -36, hd: 14, hF: [-14, 0], hB: [-30, -14], fF: [104, -88], fB: [80, -76] },
  smuScoopW: { hip: [-2, -54], ln: 24, hd: 2, hF: [30, 18], hB: [-18, 20], fF: [30, 0], fB: [-36, 0] },
  smuScoop: { hip: [6, -62], ln: 20, hd: -12, hF: [32, 18], hB: [-22, 14], fF: [82, -56], fB: [-42, 0] },
  smuAirUp: { hip: [0, -88], ln: -28, hd: -14, hF: [12, -32], hB: [-22, -24], fF: [54, -150], fB: [-8, -40] },
  smuHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [14, 12], hB: [-14, 18], fF: [22, 0], fB: [-104, -88] },

  // ---------- leve →: Ponte Vermelha ----------
  smuBridgeOn: { hip: [16, -80], ln: 22, hd: 2, hF: [50, -8], hB: [-30, 2], fF: [40, 0], fB: [-30, 0], aux: 3, nk: 0, glow: 0.6 },
  smuBridgeSlapA: { hip: [20, -82], ln: 24, hd: 4, hF: [60, -14], hB: [-26, 8], fF: [44, 0], fB: [-28, 0], aux: 3, nk: 0, pl: 14, pa: 0, glow: 0.8 },
  smuBridgeSlapB: { hip: [18, -84], ln: 20, hd: 8, hF: [-12, 12], hB: [60, -18], fF: [42, 0], fB: [-30, 0], aux: 0, nk: 3, glow: 0.8 },
  smuBridgeBite: { hip: [20, -84], ln: 30, hd: 14, hF: [44, 10], hB: [-10, 16], fF: [44, 0], fB: [-28, 0], aux: 2, nk: 2, bl: 0, cl: 18, ca: 8, glow: 1 },
  smuBridgeTop: { hip: [0, -94], ln: -14, hd: -20, hF: [40, -44], hB: [-38, -40], fF: [16, -18], fB: [-18, -6], aux: 2, nk: 2, bl: 0.9, glow: 1 },
  smuBridgeDrop: { hip: [26, -76], ln: 36, hd: 18, hF: [62, 4], hB: [44, 14], fF: [52, 0], fB: [-36, 0], aux: 3, nk: 3, bl: 0, cl: 30, ca: 6, glow: 1 },

  // ---------- leve ↓: Lodo do Rio ----------
  smuMudOn: { hip: [10, -54], ln: 40, hd: 10, hF: [58, 30], hB: [-20, 10], fF: [48, 0], fB: [-42, 0], aux: 3, pl: 16, pa: 70, glow: 0.8 },
  smuMudPress: { hip: [6, -48], ln: 50, hd: 16, hF: [52, 42], hB: [24, 40], fF: [44, 0], fB: [-44, 0], aux: 3, nk: 3, glow: 1 },
  smuMudBite: { hip: [16, -60], ln: 44, hd: 24, hF: [40, 34], hB: [8, 36], fF: [48, 0], fB: [-40, 0], aux: 2, nk: 2, bl: 0, cl: 16, ca: 30, glow: 1 },
  smuMudRise: { hip: [0, -94], ln: -12, hd: -18, hF: [38, -40], hB: [-30, -44], fF: [24, 0], fB: [-30, 0], aux: 2, nk: 2, bl: 1, glow: 1 },
  smuMudSlam: { hip: [16, -40], ln: 58, hd: 22, hF: [56, 46], hB: [34, 50], fF: [46, 0], fB: [-46, 0], aux: 3, nk: 3, bl: 0, cl: 26, ca: 40, glow: 1 },

  // ---------- leve ↑: Lanternas que Sobem ----------
  smuLiftOn: { hip: [0, -90], ln: -6, hd: -12, hF: [40, -40], hB: [-22, -8], fF: [22, -34], fB: [-12, -16], aux: 2, pl: 20, pa: -60, glow: 0.8 },
  smuLiftA: { hip: [0, -88], ln: 8, hd: -8, hF: [54, -22], hB: [-26, -14], fF: [18, -38], fB: [-16, -18], aux: 3, pl: 18, pa: 20, glow: 0.9 },
  smuLiftBite: { hip: [0, -88], ln: 22, hd: 10, hF: [40, -6], hB: [-24, -10], fF: [24, -32], fB: [-12, -22], aux: 2, nk: 2, bl: 0, cl: 18, ca: -20, glow: 1 },
  smuLiftW: { hip: [0, -94], ln: -18, hd: -14, hF: [14, -58], hB: [-10, -56], fF: [18, -30], fB: [-14, -12], aux: 2, nk: 2, bl: 0.8, glow: 1 },
  smuLiftDunk: { hip: [0, -86], ln: 38, hd: 16, hF: [52, 34], hB: [40, 40], fF: [12, -36], fB: [-22, -20], aux: 3, nk: 3, bl: 0, cl: 20, ca: 50, glow: 1 },

  // ---------- leve ←: Porta de Papel ----------
  smuDoorCall: { hip: [-6, -82], ln: 2, hd: 6, hF: [58, -18], hB: [-26, -30], fF: [32, 0], fB: [-44, 0], aux: 3, nk: 0, glow: 1 },
  smuDoorSlide: { hip: [4, -80], ln: 12, hd: 10, hF: [-30, -10], hB: [40, -16], fF: [34, 0], fB: [-36, 0], aux: 3, nk: 3, glow: 0.8 },
  smuDoorPass: { hip: [8, -76], ln: 24, hd: 14, hF: [30, 16], hB: [-16, 24], fF: [30, -6], fB: [-36, -4], aux: 0, gh: 0.8, vis: 0.35 },
  smuDoorBite: { hip: [16, -80], ln: 30, hd: 14, hF: [42, 8], hB: [-8, 20], fF: [44, 0], fB: [-30, 0], aux: 2, nk: 2, bl: 0, cl: 20, ca: 6, glow: 0.9 },
  smuDoorShoveW: { hip: [-12, -76], ln: -10, hd: 6, hF: [6, -12], hB: [2, -2], fF: [30, 0], fB: [-48, 0], aux: 3, nk: 3, glow: 1 },
  smuDoorShove: { hip: [30, -70], ln: 28, hd: -4, hF: [62, -14], hB: [58, 2], fF: [74, 0], fB: [-52, 0], aux: 3, nk: 3, pl: 18, pa: -4, glow: 1 },

  // ---------- chute parado: Redemoinho de Notas ----------
  smuWhirlA: { hip: [2, -84], ln: 8, hd: 8, hF: [40, -12], hB: [-36, -14], fF: [30, 0], fB: [-26, 0], aux: 0, nk: 0, glow: 0.6 },
  smuWhirlB: { hip: [4, -82], ln: 14, hd: 10, hF: [-30, 4], hB: [36, -16], fF: [28, 0], fB: [-30, 0], aux: 0, nk: 0, glow: 0.8 },
  smuWhirlKick: { hip: [8, -86], ln: -16, hd: 10, hF: [34, -4], hB: [-30, -4], fF: [90, -58], fB: [-10, 0], glow: 0.9 },
  smuWhirlBite: { hip: [10, -84], ln: 26, hd: 14, hF: [30, 8], hB: [-30, 2], fF: [36, 0], fB: [-28, 0], aux: 2, nk: 2, bl: 0, cl: 18, ca: 4, glow: 1 },
  smuWhirlW: { hip: [-10, -88], ln: -12, hd: 6, hF: [24, -12], hB: [-22, -4], fF: [24, -56], fB: [-20, 0], aux: 1, nk: 1, glow: 1 },
  smuWhirlOut: { hip: [14, -90], ln: -34, hd: 12, hF: [-8, 12], hB: [-30, 2], fF: [106, -82], fB: [-16, -2], glow: 1 },

  // ---------- chute →: Balsa de Lanternas ----------
  smuRaftOn: { hip: [10, -92], ln: 8, hd: -2, hF: [40, -16], hB: [-36, -10], fF: [30, -20], fB: [-28, -18], glow: 0.5 },
  smuRaftKick: { hip: [14, -92], ln: -18, hd: 6, hF: [14, -10], hB: [-36, -14], fF: [102, -54], fB: [-26, -18] },
  smuRaftKnee: { hip: [16, -92], ln: 10, hd: 2, hF: [48, -16], hB: [-30, -14], fF: [56, -58], fB: [-26, -20] },
  smuRaftBite: { hip: [18, -90], ln: 28, hd: 12, hF: [40, 6], hB: [-24, -6], fF: [44, -22], fB: [-30, -18], aux: 2, nk: 2, bl: 0, cl: 18, ca: 6, glow: 1 },
  smuRaftCrouch: { hip: [6, -70], ln: 26, hd: -4, hF: [-20, 10], hB: [-34, 14], fF: [34, -16], fB: [-40, -14], glow: 0.7 },
  smuRaftFly: { hip: [20, -110], ln: -44, hd: 16, hF: [-22, 0], hB: [-34, -12], fF: [110, -94], fB: [88, -78], glow: 1 },
  smuRaftLand: { hip: [10, -48], ln: 24, hd: 6, hF: [32, 34], hB: [-22, 28], fF: [42, 0], fB: [-44, 0], aux: 3, nk: 3 },

  // ---------- chute ↓: Ficha de Madeira ----------
  smuTokenOn: { hip: [8, -60], ln: 26, hd: 10, hF: [40, 38], hB: [-22, 14], fF: [52, 0], fB: [-40, 0], aux: 4, glow: 0.8 },
  smuTokenSweepA: { hip: [-2, -64], ln: 6, hd: 8, hF: [26, 12], hB: [-30, 6], fF: [94, -10], fB: [-30, 0] },
  smuTokenSweepB: { hip: [-2, -60], ln: 8, hd: 8, hF: [26, 12], hB: [-30, 6], fF: [20, 0], fB: [90, -12] },
  smuTokenBite: { hip: [12, -64], ln: 40, hd: 24, hF: [36, 30], hB: [-12, 26], fF: [44, 0], fB: [-36, 0], aux: 2, nk: 2, bl: 0, cl: 16, ca: 30, glow: 1 },
  smuTokenAxeW: { hip: [-4, -92], ln: -24, hd: -6, hF: [30, -18], hB: [-36, -16], fF: [70, -146], fB: [-14, 0], glow: 1 },
  smuTokenAxe: { hip: [10, -68], ln: 26, hd: 12, hF: [14, 8], hB: [-18, 12], fF: [92, -14], fB: [-30, 0], glow: 1 },

  // ---------- chute ↑: Revoada que Bica ----------
  smuPeckOn: { hip: [2, -86], ln: 2, hd: -10, hF: [46, -34], hB: [-24, -16], fF: [28, -24], fB: [-16, -6], aux: 4, glow: 0.8 },
  smuPeckA: { hip: [0, -88], ln: -18, hd: -6, hF: [14, -22], hB: [-30, -18], fF: [84, -82], fB: [-12, -30], glow: 0.9 },
  smuPeckBite: { hip: [0, -88], ln: 20, hd: 6, hF: [36, -10], hB: [-26, -12], fF: [20, -34], fB: [-14, -22], aux: 2, nk: 2, bl: 0, cl: 20, ca: -26, glow: 1 },
  smuPeckAxeW: { hip: [0, -92], ln: -26, hd: -14, hF: [30, -30], hB: [-34, -26], fF: [56, -154], fB: [-8, -36], glow: 1 },
  smuPeckAxe: { hip: [4, -84], ln: 24, hd: 12, hF: [22, -4], hB: [-20, 2], fF: [86, -26], fB: [-14, -30], glow: 1 },

  // ---------- chute ←: Vapor do Banho ----------
  smuSteamW: { hip: [-4, -60], ln: 26, hd: 6, hF: [24, 28], hB: [-28, 30], fF: [46, 0], fB: [-38, 0], glow: 0.6 },
  smuSteamHeel: { hip: [6, -56], ln: 18, hd: 8, hF: [30, 26], hB: [-24, 22], fF: [96, -6], fB: [-32, 0] },
  smuSteamGone: { hip: [4, -74], ln: 20, hd: 16, hF: [20, 20], hB: [-12, 24], fF: [20, 0], fB: [-20, 0], vis: 0.08, gh: 0.6 },
  smuSteamBite: { hip: [14, -82], ln: 28, hd: 12, hF: [40, 8], hB: [-10, 16], fF: [40, 0], fB: [-28, 0], aux: 2, nk: 2, bl: 0, cl: 20, ca: 4, glow: 1, vis: 1 },
  smuSteamBack: { hip: [6, -88], ln: 26, hd: 10, hF: [18, 18], hB: [-6, 24], fF: [22, 0], fB: [-102, -78], glow: 1 },
}));

// atravessa o oponente rente ao chão até ficar a `gap` do outro lado, sem virar (encurralado na parede, fica do lado de cá)
function smuPassThrough(M, F, O, f, f0, n, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = smuLim();
    let x1 = O.x + side * gap * sizeOf(F);
    if (Math.abs(x1) > lim - 4) x1 = F.x;
    F.smuPass = { x0: F.x, x1 };
  }
  const V = F.smuPass;
  if (!V || f < f0 || f >= f0 + n) return;
  F.vx = (lerp(V.x0, V.x1, Ease.i2((f - f0 + 1) / n)) - F.x) / DT;
  if (f === f0 + n - 1) F.smuPass = null;
}
const smuFaceOpp = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

Object.assign(MOVES.smeu, {
  // ---------- leve → ----------
  LF2: {
    name: 'Segundo Deslize', s: 6, a: 3, r: 15,
    anim: [[0, 'smuGlideHit'], [2, { p: 'smuGlide2W', gh: 0.3 }, 'o'], [6, { p: 'smuGlide2', gh: 0.8 }, 'snap'], [9, { p: 'smuGlide2', gh: 0.3 }], [16, { p: 'smuGlide2', hB: [46, 6], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 660], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: SMU_BACKH, pad: 18, dmg: 28, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'smuSlap', sfx: 'smuSlap' }],
    ev: [[2, 'smuGlideFx']],
  },
  // ponte vermelha: a ponte arqueada nasce sob ele; tapas na subida, mordida no alto, e ele desce mordendo do outro lado do arco
  LCF: {
    name: 'Ponte Vermelha', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'smuGlide2'], [1, { p: 'smuBridgeOn', gh: 0.4 }, 'o'], [3, { p: 'smuBridgeSlapA', gh: 0.7 }, 'snap'], [7, 'smuBridgeOn', 'sine'],
      [10, { p: 'smuBridgeSlapB', gh: 0.7 }, 'snap'], [14, 'smuBridgeOn', 'sine'], [17, { p: 'smuBridgeBite', gh: 0.6 }, 'snap'], [21, 'smuBridgeOn', 'sine'],
      [24, { p: 'smuBridgeSlapA', gh: 0.7 }, 'snap'], [27, { p: 'smuBridgeTop', gh: 0.3 }, 'o'], [31, { p: 'smuBridgeTop', hip: [-4, -96] }], [33, { p: 'smuBridgeDrop', gh: 1 }, 'snap'], [38, 'smuBridgeDrop'], [46, { p: 'smuReachEnd', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 220], [4, 300], [24, 300], [28, 0], [31, 0], [32, 460], [36, 120], [38, 0]],
    hits: [
      { f: 3, n: 3, seg: SMU_HAND, pad: 22, dmg: 16, stun: 24, bstun: 9, kb: [70, 0], stop: 3, h: 'mid', fx: 'smuSlap', sfx: 'smuSlap' },
      { f: 10, n: 2, seg: SMU_BACKH, pad: 22, dmg: 16, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'smuSlap', sfx: 'smuSlap' },
      { f: 17, n: 2, seg: SMU_MAW, pad: 32, dmg: 18, stun: 24, bstun: 9, kb: [60, 0], stop: 4, h: 'high', fx: 'smuBite', sfx: 'smuBite', bite: true },
      { f: 24, n: 2, seg: SMU_HAND, pad: 24, dmg: 20, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'smuSlap', sfx: 'smuSlap' },
      { f: 33, n: 4, seg: [SMU_MAW, SMU_HAND], pad: 30, dmg: 56, stun: 36, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'smuLanternFlash', sfx: 'smuBiteBig', big: 2, bite: true },
    ],
    ev: [[1, 'smuBridgeRise'], [33, 'smuBridgeDrop']],
    script(M, F, O, f) { smuGrip(M, F, O, f, 3, 28, { joint: 'hip', dx: 66, k: 0.55, ground: true }); },
    cancel: ['X'], cw: [34, 52],
  },

  // ---------- leve ↓ ----------
  LD2: {
    name: 'Lodo nas Canelas', s: 6, a: 3, r: 15,
    anim: [[0, 'smuLow'], [3, { p: 'smuLow2W', gh: 0.3 }, 'o'], [6, { p: 'smuLow2', gh: 0.8 }, 'snap'], [9, { p: 'smuLow2', gh: 0.3 }], [16, { p: 'smuLow2W', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SMU_BACKH, pad: 18, dmg: 26, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'smuSmoke', sfx: 'smuPoke' }],
    ev: [[6, 'smuMudSplash']],
  },
  // lodo do rio: a mão afunda no chão, a lama preta corre até ele e mãos de sombra agarram as canelas; duas mordidas e ele
  // crava de cima
  LCD: {
    name: 'Lodo do Rio', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'smuLow2'], [1, { p: 'smuLowW', gh: 0.2 }, 'o'], [3, { p: 'smuMudOn', gh: 0.7 }, 'snap'], [8, { p: 'smuMudPress', gh: 0.2 }, 'sine'],
      [12, { p: 'smuMudPress', hip: [8, -44] }, 'snap'], [15, 'smuMudOn', 'sine'], [18, { p: 'smuMudBite', gh: 0.7 }, 'snap'], [22, 'smuMudOn', 'sine'],
      [27, { p: 'smuMudRise', gh: 0.3 }, 'o'], [31, { p: 'smuMudRise', hip: [0, -98] }], [33, { p: 'smuMudSlam', gh: 1 }, 'snap'], [39, 'smuMudSlam'], [50, { p: 'smuCrouch', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 240], [5, 40], [8, 0]],
    hits: [
      { f: 3, n: 4, seg: SMU_HAND, pad: 22, dmg: 16, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'low', fx: 'smuSmoke', sfx: 'smuPoke' },
      { f: 12, n: 2, box: [20, -150, 180, 150], dmg: 20, stun: 26, bstun: 9, kb: [10, 0], stop: 4, h: 'low', fx: 'smuMud', sfx: 'smuMudHit' },
      { f: 18, n: 2, seg: SMU_MAW, pad: 34, dmg: 22, stun: 28, bstun: 10, kb: [10, 0], stop: 4, h: 'mid', fx: 'smuBite', sfx: 'smuBite', bite: true },
      { f: 33, n: 4, box: [10, -200, 210, 200], dmg: 62, stun: 36, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'smuMudGeyser', sfx: 'smuMudBig', big: 2 },
    ],
    ev: [[3, 'smuMudHands'], [27, 'smuMouthTear'], [33, 'smuMudSlamFx']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 70 * sizeOf(F), 720);
      smuGrip(M, F, O, f, 4, 32, { joint: 'hip', dx: 74, k: 0.36, ground: true, anim: 'smuMired' });
    },
    cancel: ['X'], cw: [34, 54],
  },

  // ---------- leve ↑ ----------
  LU2: {
    name: 'Atrás da Lanterna', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'smuRiseClawTop'], [2, { p: 'smuCrouch', gh: 0.2 }, 'o'], [4, { p: 'smuTuck', gh: 0.6 }, 'o'], [7, { p: 'smuUp2', gh: 0.8 }, 'snap'], [11, { p: 'smuUp2', gh: 0.3 }], [20, { p: 'smuFall', gh: 0 }, 'sine'], [30, 'smuFall']],
    script(M, F, O, f) {
      // o pulo acompanha o tamanho: grande, a mão já fica alta (pula menos); pequeno, pula mais
      if (f === 3) leapAfter(F, O, -780 / sizeOf(F), 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64 * sizeOf(F), 520);
    },
    hits: [{ f: 7, n: 4, seg: SMU_HAND, pad: 22, dmg: 28, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'smuPoke', sfx: 'smuPoke' }],
    ev: [[3, 'smuGlideFx']],
  },
  // lanternas que sobem: lanternas de lótus acendem sob ele e o erguem; tapa, mordida, e do alto ele crava com o manto
  LCU: {
    name: 'Lanternas que Sobem', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'smuUp2'], [1, { p: 'smuLiftOn', pl: 10 }, 'o'], [3, { p: 'smuLiftOn', gh: 0.7 }, 'snap'], [7, 'smuLiftOn'],
      [9, { p: 'smuLiftA', gh: 0.7 }, 'snap'], [12, 'smuLiftA'], [14, { p: 'smuLiftBite', gh: 0.7 }, 'snap'], [18, 'smuLiftBite'],
      [21, { p: 'smuLiftW', gh: 0.3 }, 'o'], [27, { p: 'smuLiftW', hip: [0, -96] }], [30, { p: 'smuLiftDunk', gh: 1 }, 'snap'], [36, 'smuLiftDunk'], [44, { p: 'smuFall', gh: 0 }, 'o'], [52, 'smuFall', 'sine'],
    ],
    impulse: [[1, -700, 30], [9, -420, 10], [14, -380, 10], [22, -300, 0], [31, 900, 0]],
    hits: [
      { f: 3, n: 3, seg: SMU_HAND, pad: 28, dmg: 18, stun: 28, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'smuPoke', sfx: 'smuPoke' },
      { f: 9, n: 2, seg: SMU_HAND, pad: 26, dmg: 20, stun: 28, kb: [10, -440], akb: [10, -440], stop: 3, h: 'mid', fx: 'smuLotusHit', sfx: 'smuRiver' },
      { f: 14, n: 2, seg: SMU_MAW, pad: 32, dmg: 22, stun: 28, kb: [10, -400], akb: [10, -400], stop: 4, h: 'mid', fx: 'smuBite', sfx: 'smuBite', bite: true },
      { f: 30, n: 4, seg: [SMU_HAND, SMU_BACKH, SMU_MAW], pad: 30, dmg: 62, stun: 36, kb: [80, 950], akb: [80, 1150], gb: true, stop: 10, h: 'high', fx: 'smuLotusBurst', sfx: 'smuClap', big: 2 },
    ],
    ev: [[3, 'smuLanternsRise'], [30, 'smuLanternsBurst']],
    script(M, F, O, f) { smuGrip(M, F, O, f, 4, 29, { joint: 'hF', dy: 60, dx: 26, k: 0.5, anim: 'smuLifted' }); },
    cancel: ['X'], cw: [31, 44],
  },

  // ---------- leve ← ----------
  LB2: {
    name: 'Mão que Puxa', s: 8, a: 4, r: 17,
    anim: [[0, 'smuDrift'], [3, { p: 'smuHook2W', gh: 0.2 }, 'o'], [8, { p: 'smuHook2', gh: 0.8 }, 'snap'], [11, { p: 'smuHook2', gh: 0.3 }], [16, { p: 'smuReel', gh: 0.5 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 430], [8, 140], [10, 0], [14, -120], [18, 0]],
    hits: [{ f: 8, n: 4, seg: SMU_HAND, pad: 24, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'smuPoke', sfx: 'smuPoke' }],
    ev: [[8, 'smuFingerTrail']],
  },
  // porta de papel: uma porta de correr sobe entre os dois; ele a abre, atravessa e sai do outro lado; morde e fecha a porta
  // nele de costas para a parede
  LCB: {
    name: 'Porta de Papel', s: 3, a: 30, r: 24, multi: true,
    anim: [
      [0, 'smuReel'], [1, { p: 'smuPatW', gh: 0.2 }, 'o'], [3, { p: 'smuDoorCall', gh: 0.7 }, 'snap'], [6, { p: 'smuDoorSlide' }, 'o'], [9, { p: 'smuDoorPass' }, 'o'], [14, { p: 'smuDoorPass' }],
      [16, { p: 'smuForm', vis: 1, gh: 0.5 }, 'o'], [19, { p: 'smuDoorBite', gh: 0.9 }, 'snap'], [23, 'smuDoorBite'],
      [27, { p: 'smuDoorShoveW', gh: 0.2 }, 'o'], [30, { p: 'smuDoorShoveW', hip: [-16, -74] }], [32, { p: 'smuDoorShove', gh: 1 }, 'snap'], [38, 'smuDoorShove'], [46, { p: 'smuReachEnd', gh: 0 }, 'o'], [57, 'ready', 'sine'],
    ],
    vel: [[0, 0], [31, 0], [32, 300], [36, 0]],
    noPush: [4, 24],
    inv: [6, 15],
    script(M, F, O, f) {
      if (f === 14) { crossUp(M, F, O, 72 * sizeOf(F)); emit(M, 'mvfx', F, { name: 'smuDoorOut', o: {}, mv: 'LCB' }); }
      if (F.hitMask & 1) O.vx = 0;
    },
    hits: [
      { f: 3, n: 3, seg: SMU_ARM, pad: 22, dmg: 18, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'high', fx: 'smuSlap', sfx: 'smuDoor' },
      { f: 19, n: 3, seg: SMU_MAW, pad: 34, dmg: 28, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'high', fx: 'smuBite', sfx: 'smuBite', bite: true },
      { f: 32, n: 4, seg: SMU_HAND, pad: 28, dmg: 70, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'smuPaperBurst', sfx: 'smuDoorSlam', big: 2 },
    ],
    ev: [[3, 'smuDoorRise'], [27, 'smuGatherSmoke'], [32, 'smuDoorBreak']],
    cancel: ['X'], cw: [33, 50],
  },

  // ---------- chute parado ----------
  K2: {
    name: 'Outra Canela', s: 7, a: 4, r: 17,
    anim: [[0, 'smuKick'], [3, { p: 'smuKickW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'smuSwitch', gh: 0.7 }, 'snap'], [11, { p: 'smuSwitch', gh: 0.3 }], [18, { p: 'smuKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: SMU_HEEL, pad: 22, dmg: 38, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'smuSmoke', sfx: 'smuKick' }],
    ev: [[7, 'smuLegSmoke']],
  },
  // redemoinho de notas: ele gira no lugar, o manto abre num redemoinho de papel-moeda; chutes de fumaça a cada volta, a
  // lanterna morde no meio do giro e o redemoinho estoura
  KC: {
    name: 'Redemoinho de Notas', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, 'smuSwitch'], [1, { p: 'smuWhirlA', turn: 0.3, gh: 0.2 }, 'o'], [3, { p: 'smuWhirlB', turn: 1, gh: 0.7 }, 'snap'], [5, { p: 'smuWhirlA', turn: 1.6 }, 'o'],
      [8, { p: 'smuWhirlKick', turn: 2, gh: 0.7 }, 'snap'], [10, { p: 'smuWhirlA', turn: 2.4 }, 'o'],
      [13, { p: 'smuWhirlB', turn: 3, gh: 0.7 }, 'snap'], [18, { p: 'smuWhirlA', turn: 3.6 }], [20, { p: 'smuWhirlA', turn: 4 }, 'o'], [23, { p: 'smuWhirlBite', turn: 4, gh: 0.8 }, 'snap'], [25, 'smuWhirlBite'],
      [29, { p: 'smuWhirlW', turn: 4.5, gh: 0.2 }, 'o'], [31, { p: 'smuWhirlW', turn: 5, hip: [-14, -86] }], [33, { p: 'smuWhirlOut', turn: 6, gh: 1 }, 'snap'], [38, { p: 'smuWhirlOut', turn: 6 }], [46, { p: 'smuKickW', turn: 6, gh: 0 }, 'o'], [54, { p: 'ready', turn: 6 }, 'sine'],
    ],
    vel: [[0, 0], [1, 200], [8, 110], [10, 0], [11, 160], [14, 0], [21, 80], [24, 0], [31, 0], [32, 420], [36, 100], [38, 0]],
    hits: [
      { f: 3, n: 2, box: [-10, -180, 176, 180], dmg: 20, stun: 22, bstun: 10, kb: [90, 0], stop: 3, h: 'mid', fx: 'smuMoneyHit', sfx: 'smuPaperSweep' },
      { f: 8, n: 2, seg: SMU_LEG_HIP, pad: 24, dmg: 22, stun: 24, bstun: 10, kb: [80, 0], stop: 4, h: 'mid', fx: 'smuSmoke', sfx: 'smuKick' },
      { f: 13, n: 3, box: [-10, -180, 176, 180], dmg: 22, stun: 30, bstun: 10, kb: [10, 0], stop: 5, h: 'mid', fx: 'smuMoneyHit', sfx: 'smuPaperSweep' },
      { f: 23, n: 2, seg: SMU_MAW, pad: 34, dmg: 24, stun: 28, bstun: 10, kb: [30, 0], stop: 4, h: 'high', fx: 'smuBite', sfx: 'smuBite', bite: true },
      { f: 33, n: 4, box: [-6, -200, 230, 200], dmg: 56, stun: 36, bstun: 16, kb: [900, -380], akb: [900, -400], wb: true, stop: 10, h: 'mid', fx: 'smuNoteStorm', sfx: 'smuWhirlBurst', big: 2 },
    ],
    ev: [[3, 'smuWhirlOn'], [33, 'smuWhirlBurst']],
    script(M, F, O, f) { smuHoldStand(F, O, f, 4, 32, 'hitMid'); },
    cancel: ['X'], cw: [34, 48],
  },

  // ---------- chute → ----------
  KF2: {
    name: 'Passo Largo de Névoa', s: 7, a: 5, r: 18,
    anim: [[0, 'smuMist'], [3, { p: 'smuFly2W', gh: 0.3 }, 'o'], [7, { p: 'smuFly2', gh: 0.8 }, 'snap'], [12, { p: 'smuFly2', gh: 0.3 }], [19, { p: 'smuLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: [SMU_LEG, SMU_HEEL], pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'smuSmoke', sfx: 'smuKick' }],
    ev: [[3, 'smuGlideFx']],
  },
  // balsa de lanternas: uma balsa pequena de lanternas de lótus nasce sob os pés; ele desliza nela chutando, morde, e salta da
  // balsa numa voadora
  KCF: {
    name: 'Balsa de Lanternas', s: 3, a: 27, r: 28, multi: true,
    anim: [
      [0, 'smuFly2'], [1, { p: 'smuRaftOn', gh: 0.2 }, 'o'], [3, { p: 'smuRaftKick', gh: 0.7 }, 'snap'], [6, { p: 'smuRaftOn', gh: 0.2 }, 'o'],
      [9, { p: 'smuRaftKnee', gh: 0.7 }, 'snap'], [12, 'smuRaftKnee'], [14, { p: 'smuRaftOn', gh: 0.2 }, 'o'], [17, { p: 'smuRaftBite', gh: 0.7 }, 'snap'],
      [21, { p: 'smuRaftCrouch', gh: 0.2 }, 'o'], [25, { p: 'smuRaftCrouch', hip: [2, -66] }], [28, { p: 'smuRaftFly', gh: 1 }, 'snap'], [34, { p: 'smuRaftFly', gh: 0.4 }], [42, { p: 'smuRaftLand', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 300], [13, 280], [14, 120], [17, 240], [20, 60], [25, 0], [27, 980], [33, 600], [37, 0]],
    impulse: [[27, -480]],
    hits: [
      { f: 3, n: 2, seg: SMU_LEG_HIP, pad: 22, dmg: 22, stun: 22, bstun: 10, kb: [120, 0], stop: 4, h: 'mid', fx: 'smuSmoke', sfx: 'smuKick' },
      { f: 9, n: 3, seg: ['hip', 'kF'], pad: 26, dmg: 24, stun: 24, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'smuSmoke', sfx: 'smuKick' },
      { f: 17, n: 2, seg: SMU_MAW, pad: 34, dmg: 22, stun: 26, bstun: 10, kb: [240, 0], stop: 4, h: 'high', fx: 'smuBite', sfx: 'smuBite', bite: true },
      { f: 28, n: 4, seg: [SMU_LEG, SMU_HEEL], pad: 26, dmg: 68, stun: 36, bstun: 16, kb: [1100, -260], akb: [1100, -280], wb: true, stop: 10, h: 'mid', fx: 'smuWaterBurst', sfx: 'smuRaftRam', big: 2 },
    ],
    ev: [[1, 'smuRaftOn'], [28, 'smuRaftRam']],
    cancel: ['X'], cw: [29, 44],
  },

  // ---------- chute ↓ ----------
  KD2: {
    name: 'Pá de Fumaça', s: 5, a: 4, r: 17,
    anim: [[0, 'smuSweep'], [2, { p: 'smuScoopW', gh: 0.2 }, 'o'], [5, { p: 'smuScoop', gh: 0.8 }, 'snap'], [9, { p: 'smuScoop', gh: 0.3 }], [16, { p: 'smuScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: SMU_LEG, pad: 24, dmg: 36, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'smuSmoke', sfx: 'smuKick' }],
    ev: [[5, 'smuLegSmokeUp']],
  },
  // ficha de madeira: a ficha da casa de banhos sobe girando nas canelas dele, duas varridas, a mordida e a ficha desce de
  // cima junto com o calcanhar
  KCD: {
    name: 'Ficha de Madeira', s: 3, a: 28, r: 28, multi: true,
    anim: [
      [0, 'smuScoop'], [1, { p: 'smuSweepW', gh: 0.2 }, 'o'], [3, { p: 'smuTokenOn', gh: 0.8 }, 'snap'], [8, 'smuTokenOn'],
      [11, { p: 'smuKickW' }, 'o'], [13, { p: 'smuTokenSweepA', gh: 0.7 }, 'snap'], [16, { p: 'smuSweepW' }, 'o'], [19, { p: 'smuTokenBite', gh: 0.7 }, 'snap'],
      [23, { p: 'smuKickW', gh: 0.2 }, 'o'], [27, { p: 'smuTokenAxeW', gh: 0.4 }, 'o'], [29, { p: 'smuTokenAxeW', hip: [-4, -94] }], [31, { p: 'smuTokenAxe', gh: 1 }, 'snap'], [37, 'smuTokenAxe'], [47, { p: 'smuCrouch', gh: 0 }, 'o'], [59, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [4, 0], [11, 80], [14, 0]],
    hits: [
      { f: 3, n: 4, box: [10, -190, 176, 190], dmg: 24, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'smuToken', sfx: 'smuToken' },
      { f: 13, n: 2, seg: SMU_LEG, pad: 24, dmg: 26, stun: 28, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'smuSmoke', sfx: 'smuKick' },
      { f: 19, n: 2, seg: SMU_MAW, pad: 34, dmg: 24, stun: 30, bstun: 10, kb: [10, 0], stop: 4, h: 'mid', fx: 'smuBite', sfx: 'smuBite', bite: true },
      { f: 31, n: 4, seg: SMU_LEG, pad: 30, dmg: 64, stun: 34, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'smuTokenHuge', sfx: 'smuTokenSlam', big: 2 },
    ],
    ev: [[3, 'smuTokenRise'], [31, 'smuTokenSlam']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 76 * sizeOf(F), 720);
      smuGrip(M, F, O, f, 4, 30, { joint: 'hip', dx: 78, k: 0.34, ground: true, anim: 'hitLow' });
    },
    cancel: ['X'], cw: [32, 48],
  },

  // ---------- chute ↑ ----------
  KU2: {
    name: 'Degrau de Fumaça', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'smuUpKickTop'], [2, { p: 'smuTuck', gh: 0.3 }, 'o'], [6, { p: 'smuAirUp', gh: 0.8 }, 'snap'], [10, { p: 'smuAirUp', gh: 0.3 }], [18, { p: 'smuFall', gh: 0 }, 'o'], [28, 'smuFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150 / sizeOf(F), 260); },
    hits: [{ f: 6, n: 4, seg: SMU_LEG, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'smuSmoke', sfx: 'smuKick' }],
    ev: [[2, 'smuLegSmokeUp']],
  },
  // revoada que bica: pássaros de papel recortado sobem em volta dele bicando; um chute, a mordida e o calcanhar crava
  KCU: {
    name: 'Revoada que Bica', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'smuAirUp'], [1, { p: 'smuPeckOn', hF: [34, -12] }, 'o'], [3, { p: 'smuPeckOn', gh: 0.7 }, 'snap'], [8, { p: 'smuPeckOn' }],
      [10, { p: 'smuPeckA', gh: 0.7 }, 'snap'], [14, { p: 'smuPeckOn' }, 'o'], [17, { p: 'smuPeckBite', gh: 0.7 }, 'snap'], [21, { p: 'smuPeckOn', gh: 0.2 }, 'o'],
      [25, { p: 'smuPeckAxeW', gh: 0.4 }, 'o'], [28, { p: 'smuPeckAxeW', hip: [0, -96] }], [30, { p: 'smuPeckAxe', gh: 1 }, 'snap'], [36, { p: 'smuPeckAxe' }], [44, { p: 'smuFall', gh: 0 }, 'o'], [52, { p: 'smuFall' }, 'sine'],
    ],
    impulse: [[1, -700, 30], [10, -420, 10], [17, -360, 10], [24, -300, 0], [32, 900, 0]],
    hits: [
      { f: 3, n: 3, box: [-30, -210, 196, 210], dmg: 22, stun: 28, kb: [20, -460], akb: [20, -460], stop: 3, h: 'mid', fx: 'smuBirdHit', sfx: 'smuBirds' },
      { f: 10, n: 2, seg: SMU_LEG, pad: 26, dmg: 26, stun: 28, kb: [10, -420], akb: [10, -420], stop: 4, h: 'mid', fx: 'smuSmoke', sfx: 'smuKick' },
      { f: 17, n: 2, seg: SMU_MAW, pad: 34, dmg: 24, stun: 28, kb: [10, -400], akb: [10, -400], stop: 4, h: 'mid', fx: 'smuBite', sfx: 'smuBite', bite: true },
      { f: 30, n: 4, seg: SMU_LEG, pad: 28, dmg: 62, stun: 36, kb: [80, 950], akb: [80, 1150], gb: true, stop: 10, h: 'high', fx: 'smuBirdStorm', sfx: 'smuBirdsBig', big: 2 },
    ],
    ev: [[3, 'smuPeckFlock'], [30, 'smuPeckDrop']],
    script(M, F, O, f) { smuGrip(M, F, O, f, 4, 29, { joint: 'hF', dy: 124, dx: 30, k: 0.5, anim: 'smuLifted' }); },
    cancel: ['X'], cw: [31, 44],
  },

  // ---------- chute ← ----------
  KB2: {
    name: 'Gancho do Véu', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'smuSpinW', turn: 2.5 }, 'i2'], [8, { p: 'smuHookKick', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'smuHookKick', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 640], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: SMU_HEEL, pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'smuSmoke', sfx: 'smuKick' }],
    ev: [[3, 'smuVeilTwirl']],
  },
  // vapor do banho: o calcanhar rente solta o vapor quente; ele some dentro dele e reaparece do outro lado, morde e o coice o
  // manda embora do novo lado
  KCB: {
    name: 'Vapor do Banho', s: 3, a: 28, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [2, { p: 'smuSteamW', gh: 0.2 }, 'o'], [5, { p: 'smuSteamHeel', gh: 0.9 }, 'snap'], [9, { p: 'smuSteamGone', gh: 0.4 }, 'o'], [14, 'smuSteamGone'],
      [16, { p: 'smuForm', vis: 1, gh: 0.5 }, 'o'], [19, { p: 'smuSteamBite', gh: 0.8 }, 'snap'], [22, 'smuSteamBite'],
      [25, { p: 'smuSpinW', turn: 0.5 }, 'i2'], [31, { p: 'smuSteamBack', turn: 1, gh: 1 }, 'snap'], [36, { p: 'smuSteamBack', turn: 1.15, gh: 0.3 }], [44, { p: 'ready', turn: 2, gh: 0 }, 'o'], [57, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [30, 0], [31, 240], [35, 0]],
    noPush: [3, 18], inv: [8, 15],
    script(M, F, O, f) {
      smuPassThrough(M, F, O, f, 7, 7, 78);
      if (f === 14) smuFaceOpp(F, O);
      if (f >= 6 && f <= 30 && (F.hitMask & 1) && SMU_HELD_ST.has(O.st) && O.hp > 0 && O.y > -4) { O.vx = 0; O.stunT = Math.max(O.stunT, O.sf + 8); }
    },
    hits: [
      { f: 5, n: 4, seg: SMU_LEG_HIP, pad: 24, dmg: 24, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'low', fx: 'smuSteamHit', sfx: 'smuSteam' },
      { f: 19, n: 3, seg: SMU_MAW, pad: 34, dmg: 26, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'high', fx: 'smuBite', sfx: 'smuBite', bite: true },
      { f: 31, n: 4, seg: SMU_HEEL_HIP, pad: 30, dmg: 76, stun: 34, bstun: 16, kb: [1020, -280], akb: [1020, -300], wb: true, stop: 10, h: 'mid', fx: 'smuSteamBlast', sfx: 'smuSteamBurst', big: 2 },
    ],
    ev: [[5, 'smuSteamOn'], [31, 'smuSteamBurst']],
    cancel: ['X'], cw: [32, 48],
  },
});
