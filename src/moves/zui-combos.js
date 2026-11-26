// Velho do Jarro — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido tem uma peça e uma
// coreografia de bêbado própria, e todos terminam abertos para o Tombo que Continua (TB) quando ele está bêbado.
// Leve: → Ladeira Abaixo (tropeça para a frente empurrando com o ombro e cai de cabeça nele); ↓ Poça de Vinho (entorna a cabaça,
// escorrega, gira no chão chutando os tornozelos e crava a cabaça no chão); ↑ Brinde ao Céu (sobe com ele, taças no ar e a cabaça
// de cima para baixo); ← Abraço de Bêbado (agarra o ombro como velho amigo, dá a volta por trás e empurra do outro lado).
// Chute: parado Pés de Palha (a sandália voa do pé e volta a bater); → Carroça Desgovernada (rola de lado como barril chutando);
// ↓ Tombo do Vaso (cai de costas e chuta de bicicleta do chão, tesoura no fim); ↑ Cegonha Tonta (pula num pé só e machado no
// fim); ← Jumento de Zhang (coice de costas, passa por baixo e coice duplo do outro lado).
'use strict';

Object.assign(CHAR_DEFS.zui.poses, jarPoses({
  // etapas 2
  jarStep2W: { hip: [-6, -74], ln: 4, hd: 6, hF: [10, 4], hB: [-22, -14], fF: [36, 0], fB: [-44, 0], aux: 1, nk: 1 },
  jarStep2: { hip: [24, -68], ln: 32, hd: 0, hF: [-8, 10], hB: [62, -12], fF: [66, 0], fB: [-44, 0], aux: 1, nk: 5 },
  jarKnee2W: { hip: [-6, -58], ln: 26, hd: 6, hF: [14, 18], hB: [-14, 8], fF: [40, 0], fB: [-46, 0], aux: 1, nk: 1 },
  jarKnee2: { hip: [14, -48], ln: 36, hd: -6, hF: [-6, 24], hB: [62, 26], fF: [60, 0], fB: [-52, 0], aux: 1, nk: 1 },
  jarToast2: { hip: [0, -90], ln: -10, hd: -18, hF: [36, -42], hB: [-20, 8], fF: [24, -34], fB: [-14, -16], aux: 1, nk: 1 },
  jarCordBackW: { hip: [-6, -80], ln: -2, hd: 4, hF: [26, -14], hB: [-14, 12], fF: [30, 0], fB: [-44, 0], aux: 4, pl: 40, pa: 10, nk: 1 },
  jarCordBack: { hip: [-4, -78], ln: 10, hd: 0, hF: [60, -14], hB: [-22, 18], fF: [36, 0], fB: [-46, 0], aux: 4, pl: 116, pa: -2, nk: 5, glow: 0.8 },
  jarReel2: { hip: [-18, -78], ln: -8, hd: 6, hF: [22, 2], hB: [-20, 18], fF: [28, 0], fB: [-50, 0], aux: 4, pl: 70, pa: 4, nk: 5, glow: 0.6 },
  jarSwitch: { hip: [8, -86], ln: -26, hd: 10, hF: [8, -10], hB: [-30, 4], fF: [10, 0], fB: [96, -70], aux: 1, nk: 1 },
  jarFly2W: { hip: [8, -70], ln: 24, hd: -4, hF: [26, -4], hB: [-30, 8], fF: [36, 0], fB: [-40, -10], aux: 1, nk: 5 },
  jarFly2: { hip: [22, -100], ln: 30, hd: 16, hF: [50, 10], hB: [-20, -24], fF: [100, -60], fB: [-20, -40], aux: 5, nk: 5 },
  jarScoopW: { hip: [-2, -52], ln: 24, hd: 2, hF: [30, 18], hB: [-18, 20], fF: [30, 0], fB: [-36, 0], aux: 5, nk: 1 },
  jarScoop: { hip: [6, -60], ln: 20, hd: -12, hF: [32, 18], hB: [-22, 14], fF: [82, -56], fB: [-42, 0], aux: 5, nk: 5 },
  jarAirUp: { hip: [0, -88], ln: -28, hd: -14, hF: [12, -32], hB: [-22, -24], fF: [54, -152], fB: [-8, -40], aux: 5, nk: 5 },
  jarHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [14, 12], hB: [-14, 18], fF: [22, 0], fB: [-104, -92], aux: 5, nk: 5 },

  // ---------- leve →: Ladeira Abaixo ----------
  jarSlopeA: { hip: [22, -70], ln: 40, hd: 6, hF: [40, 6], hB: [-36, -20], fF: [60, -4], fB: [-40, 0], aux: 5, nk: 0, glow: 0.6 },
  jarSlopeB: { hip: [16, -76], ln: 18, hd: -14, hF: [58, -46], hB: [-44, -40], fF: [30, -16], fB: [-46, 0], aux: 0, nk: 0, glow: 0.4 },
  jarSlopeC: { hip: [26, -68], ln: 44, hd: 10, hF: [-14, 22], hB: [56, -4], fF: [64, 0], fB: [-36, -6], aux: 0, nk: 5, glow: 0.7 },
  jarSlopeD: { hip: [20, -74], ln: 30, hd: 26, hF: [36, 30], hB: [-30, 10], fF: [44, 0], fB: [-50, -4], aux: 1, nk: 1, glow: 0.8 },
  jarSlopeHeadW: { hip: [-10, -80], ln: -20, hd: -24, hF: [20, -30], hB: [-30, -24], fF: [32, 0], fB: [-46, 0], aux: 5, nk: 5, glow: 1 },
  jarSlopeHead: { hip: [40, -60], ln: 70, hd: 4, hF: [66, 30], hB: [40, 40], fF: [34, -10], fB: [-46, -26], aux: 5, nk: 5, glow: 1 },

  // ---------- leve ↓: Poça de Vinho ----------
  jarPour: { hip: [4, -74], ln: 26, hd: 18, hF: [50, 6], hB: [-10, 20], fF: [44, 0], fB: [-36, 0], aux: 3, nk: 1, glow: 0.5 },
  jarSlip: { hip: [6, -36], ln: -40, hd: 14, hF: [24, 6], hB: [-40, 30], fF: [96, -14], fB: [40, -30], aux: 3, nk: 5, glow: 0.8 },
  jarSpinA: { hip: [0, -40], ln: 50, hd: 4, hF: [26, 34], hB: [-6, 36], fF: [92, -10], fB: [-60, -24], aux: 5, nk: 5, glow: 0.8 },
  jarSpinB: { hip: [0, -42], ln: 46, hd: 4, hF: [30, 32], hB: [-4, 34], fF: [-60, -20], fB: [96, -8], aux: 5, nk: 5, glow: 0.9 },
  jarKneelGourd: { hip: [-6, -60], ln: -6, hd: -16, hF: [14, -56], hB: [-20, 10], fF: [40, 0], fB: [-30, -2], aux: 4, pl: 110, pa: -110, nk: 5, glow: 1 },
  jarGroundSmash: { hip: [16, -46], ln: 44, hd: 12, hF: [56, 24], hB: [-20, 30], fF: [46, 0], fB: [-40, 0], aux: 4, pl: 104, pa: 54, nk: 5, glow: 1 },

  // ---------- leve ↑: Brinde ao Céu ----------
  jarSkyOn: { hip: [0, -92], ln: -8, hd: -18, hF: [40, -50], hB: [-22, 6], fF: [24, -34], fB: [-12, -16], aux: 1, nk: 1, glow: 0.8 },
  jarSkyA: { hip: [0, -88], ln: 8, hd: -6, hF: [58, -20], hB: [-30, -10], fF: [20, -40], fB: [-16, -18], aux: 1, nk: 1, glow: 0.9 },
  jarSkyB: { hip: [0, -88], ln: -6, hd: -14, hF: [-10, -10], hB: [56, -32], fF: [26, -34], fB: [-12, -20], aux: 1, nk: 1, glow: 0.9 },
  jarSkyGourdW: { hip: [0, -92], ln: -18, hd: -16, hF: [10, -60], hB: [-24, -10], fF: [20, -30], fB: [-14, -14], aux: 4, pl: 110, pa: -104, nk: 5, glow: 1 },
  jarSkySmash: { hip: [0, -90], ln: 26, hd: 16, hF: [50, 30], hB: [-20, 20], fF: [14, -36], fB: [-16, -24], aux: 4, pl: 118, pa: 74, nk: 5, glow: 1 },

  // ---------- leve ←: Abraço de Bêbado ----------
  jarHugOn: { hip: [10, -78], ln: 12, hd: 6, hF: [56, -36], hB: [10, 16], fF: [46, 0], fB: [-36, 0], aux: 5, nk: 3, glow: 0.6 },
  jarHugWalk: { hip: [8, -80], ln: 8, hd: 4, hF: [48, -40], hB: [-12, 16], fF: [30, -12], fB: [-24, 0], aux: 5, nk: 3, gh: 0.5 },
  jarHugElbow: { hip: [18, -76], ln: 26, hd: 6, hF: [28, -4], hB: [-16, 16], fF: [54, 0], fB: [-38, 0], aux: 2, nk: 3, glow: 0.8 },
  jarHugShoveW: { hip: [-12, -76], ln: -10, hd: 6, hF: [8, -12], hB: [6, -2], fF: [30, 0], fB: [-48, 0], aux: 5, nk: 5, glow: 1 },
  jarHugShove: { hip: [30, -68], ln: 28, hd: -6, hF: [64, -16], hB: [60, 0], fF: [74, 0], fB: [-52, 0], aux: 5, nk: 5, glow: 1 },

  // ---------- chute parado: Pés de Palha ----------
  jarKcA: { hip: [2, -84], ln: -10, hd: 8, hF: [30, -24], hB: [-30, -10], fF: [86, -30], fB: [-20, 0], aux: 1, nk: 1, glow: 0.6 },
  jarKcB: { hip: [6, -82], ln: -18, hd: 6, hF: [-20, 0], hB: [28, -26], fF: [4, 0], fB: [92, -48], aux: 1, nk: 1, glow: 0.8 },
  jarKcFling: { hip: [8, -86], ln: -30, hd: 14, hF: [12, -20], hB: [-34, 0], fF: [84, -96], fB: [-12, 0], aux: 5, nk: 1, glow: 0.9 },
  jarKcHeel: { hip: [8, -86], ln: 24, hd: 10, hF: [18, 20], hB: [-6, 24], fF: [22, 0], fB: [-98, -64], aux: 5, nk: 5, glow: 0.9, turn: 1 },
  jarKcJumpW: { hip: [-6, -60], ln: 24, hd: 6, hF: [30, 10], hB: [-24, 10], fF: [36, 0], fB: [-38, 0], aux: 1, nk: 1, glow: 1 },
  jarKcDouble: { hip: [10, -110], ln: -40, hd: 18, hF: [-18, -10], hB: [-34, -20], fF: [108, -94], fB: [94, -80], aux: 5, nk: 5, glow: 1 },

  // ---------- chute →: Carroça Desgovernada ----------
  jarCartA: { hip: [10, -76], ln: 60, hd: 10, hF: [40, 50], hB: [10, 50], fF: [-30, -80], fB: [60, -50], aux: 5, nk: 5, glow: 0.7 },
  jarCartB: { hip: [10, -78], ln: 20, hd: 0, hF: [36, 20], hB: [-30, 20], fF: [94, -40], fB: [-50, -30], aux: 5, nk: 5, glow: 0.8 },
  jarCartTuck: { hip: [10, -80], ln: 30, hd: 16, hF: [24, 26], hB: [14, 28], fF: [24, -50], fB: [4, -44], aux: 2, nk: 2, glow: 0.7 },
  jarCartFly: { hip: [24, -110], ln: -40, hd: 16, hF: [-20, 0], hB: [-34, -12], fF: [112, -94], fB: [-30, -60], aux: 5, nk: 5, glow: 1 },
  jarCartLand: { hip: [10, -48], ln: 26, hd: 8, hF: [34, 32], hB: [-22, 28], fF: [42, 0], fB: [-44, 0], aux: 5, nk: 5 },

  // ---------- chute ↓: Tombo do Vaso ----------
  jarBackFall: { hip: [-10, -30], ln: -50, hd: 14, hF: [20, 30], hB: [-30, 36], fF: [86, -14], fB: [56, -30], aux: 5, nk: 5, glow: 0.6 },
  jarBikeA: { hip: [-14, -26], ln: -62, hd: 16, hF: [6, 34], hB: [-40, 30], fF: [70, -90], fB: [30, -44], aux: 5, nk: 5, glow: 0.8 },
  jarBikeB: { hip: [-14, -26], ln: -62, hd: 16, hF: [6, 34], hB: [-40, 30], fF: [30, -46], fB: [74, -96], aux: 5, nk: 5, glow: 0.8 },
  jarScissorW: { hip: [-16, -28], ln: -64, hd: 18, hF: [4, 34], hB: [-40, 30], fF: [60, -100], fB: [10, -20], aux: 5, nk: 5, glow: 1 },
  jarScissor: { hip: [-6, -24], ln: -40, hd: 12, hF: [16, 34], hB: [-40, 30], fF: [96, -6], fB: [76, -62], aux: 5, nk: 5, glow: 1 },
  jarRollUp: { hip: [0, -50], ln: 34, hd: 10, hF: [30, 30], hB: [-20, 30], fF: [36, 0], fB: [-36, 0], aux: 1, nk: 1 },

  // ---------- chute ↑: Cegonha Tonta ----------
  jarCraneOn: { hip: [0, -92], ln: -12, hd: -10, hF: [44, -40], hB: [-44, -30], fF: [70, -110], fB: [-6, 0], aux: 1, nk: 1, glow: 0.8 },
  jarCraneHop: { hip: [0, -90], ln: 4, hd: 0, hF: [40, -44], hB: [-46, -36], fF: [24, -50], fB: [-6, -10], aux: 1, nk: 1, glow: 0.8 },
  jarCraneKick: { hip: [0, -90], ln: -20, hd: -8, hF: [36, -46], hB: [-44, -40], fF: [94, -70], fB: [-6, -8], aux: 1, nk: 1, glow: 0.9 },
  jarCraneAxeW: { hip: [0, -92], ln: -26, hd: -14, hF: [30, -40], hB: [-34, -30], fF: [52, -158], fB: [-8, -34], aux: 5, nk: 5, glow: 1 },
  jarCraneAxe: { hip: [4, -84], ln: 26, hd: 12, hF: [22, -8], hB: [-20, 0], fF: [88, -24], fB: [-14, -30], aux: 5, nk: 5, glow: 1 },

  // ---------- chute ←: Jumento de Zhang ----------
  jarDonkeyA: { hip: [8, -84], ln: 30, hd: 14, hF: [20, 26], hB: [-4, 30], fF: [24, 0], fB: [-98, -64], aux: 5, nk: 5, turn: 1, glow: 0.7 },
  jarDonkeyDuck: { hip: [10, -46], ln: 50, hd: 10, hF: [40, 40], hB: [20, 44], fF: [40, 0], fB: [-30, 0], aux: 5, nk: 5, turn: 0.5, gh: 0.7 },
  jarDonkeyB: { hip: [8, -82], ln: 36, hd: 16, hF: [24, 30], hB: [0, 32], fF: [24, 0], fB: [-96, -86], aux: 5, nk: 5, turn: 1, glow: 0.9 },
  jarDonkeyDoubleW: { hip: [0, -56], ln: 56, hd: 16, hF: [40, 50], hB: [26, 50], fF: [20, -10], fB: [-6, -10], aux: 5, nk: 5, turn: 1, glow: 1 },
  jarDonkeyDouble: { hip: [6, -60], ln: 74, hd: 20, hF: [50, 56], hB: [36, 56], fF: [-96, -84], fB: [-110, -60], aux: 5, nk: 5, turn: 1, glow: 1 },
  // ---------- o tombo que continua ----------
  jarTumbleW: { hip: [18, -74], ln: 40, hd: -10, hF: [50, -24], hB: [-40, -30], fF: [44, -8], fB: [-48, 0], aux: 5, nk: 5 },
  jarTumble: { hip: [50, -40], ln: 76, hd: -16, hF: [80, 10], hB: [64, 0], fF: [8, -10], fB: [-36, -26], aux: 5, nk: 5, gh: 0.6 },
}));

// atravessa o oponente rente ao chão até ficar a `gap` do outro lado (encurralado na parede, fica do lado de cá)
function jarPassThrough(M, F, O, f, f0, n, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = jarLim();
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = F.x;
    F.jarPass = { x0: F.x, x1 };
  }
  const V = F.jarPass;
  if (!V || f < f0 || f >= f0 + n) return;
  F.vx = (lerp(V.x0, V.x1, Ease.i2((f - f0 + 1) / n)) - F.x) / DT;
  if (f === f0 + n - 1) F.jarPass = null;
}
const jarFaceOpp = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };
// o fim de cada combo fluido abre a porta para o tombo, quando ele está bêbado: qualquer leve ou chute vira TB
const JAR_TB_CHAIN = { L1: 'TB', LF: 'TB', LD: 'TB', LU: 'TB', LB: 'TB', K: 'TB', KF: 'TB', KD: 'TB', KU: 'TB', KB: 'TB' };

Object.assign(MOVES.zui, {
  // ---------- leve → ----------
  LF2: {
    name: 'Segundo Passo Trôpego', s: 6, a: 3, r: 15,
    anim: [[0, 'jarStep'], [2, { p: 'jarStep2W', gh: 0.3 }, 'o'], [6, { p: 'jarStep2', gh: 0.8 }, 'snap'], [9, { p: 'jarStep2', gh: 0.3 }], [16, { p: 'jarStep2', hB: [46, 6], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: JAR_BACK, pad: 18, dmg: 28, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'jarCupHit', sfx: 'jarSlap' }],
    ev: [[2, 'jarStagger']],
  },
  // ladeira abaixo: ombro, tropeço, ombro, a cabeça balança; no fim ele cai de cabeça e barriga em cima dele
  LCF: {
    name: 'Ladeira Abaixo', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'jarStep2'], [1, { p: 'jarSlopeA', gh: 0.2 }, 'o'], [3, { p: 'jarSlopeA', gh: 0.7 }, 'snap'], [7, 'jarSlopeB', 'sine'], [10, { p: 'jarSlopeC', gh: 0.6 }, 'snap'], [14, 'jarSlopeB', 'sine'],
      [17, { p: 'jarSlopeA', gh: 0.6 }, 'snap'], [21, 'jarSlopeB', 'sine'], [24, { p: 'jarSlopeD', gh: 0.6 }, 'snap'], [28, { p: 'jarSlopeHeadW', gh: 0.2 }, 'o'], [31, { p: 'jarSlopeHeadW', hip: [-14, -82] }],
      [33, { p: 'jarSlopeHead', gh: 1 }, 'snap'], [38, 'jarSlopeHead'], [46, { p: 'jarPushUp', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 220], [4, 260], [24, 260], [27, 0], [31, 0], [32, 520], [36, 140], [38, 0]],
    hits: [
      { f: 3, n: 3, seg: [JAR_PALM, JAR_BODY], pad: 24, dmg: 16, stun: 24, bstun: 9, kb: [70, 0], stop: 3, h: 'mid', fx: 'jarThud', sfx: 'jarThud' },
      { f: 10, n: 2, seg: [JAR_BACK, JAR_BODY], pad: 24, dmg: 16, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'jarThud', sfx: 'jarThud' },
      { f: 17, n: 2, seg: [JAR_PALM, JAR_BODY], pad: 24, dmg: 18, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'jarThud', sfx: 'jarThud' },
      { f: 24, n: 2, seg: [JAR_PALM, JAR_BODY], pad: 26, dmg: 20, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'jarCupHit', sfx: 'jarSlap' },
      { f: 33, n: 4, seg: [JAR_BODY, JAR_PALM], pad: 28, dmg: 56, stun: 36, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'jarHuge', sfx: 'jarHeadbutt', big: 2 },
    ],
    ev: [[3, 'jarSlopeFx'], [10, 'jarStagger'], [17, 'jarStagger'], [33, 'jarHeadbuttFx']],
    script(M, F, O, f) { jarGrip(M, F, O, f, 3, 28, { joint: 'hF', dx: 34, k: 0.55, ground: true, anim: 'jarDizzy' }); },
    cancel: ['X', 'TB'], cw: [34, 52],
  },

  // ---------- leve ↓ ----------
  LD2: {
    name: 'Outra no Joelho', s: 6, a: 3, r: 15,
    anim: [[0, 'jarKnee'], [3, { p: 'jarKnee2W', gh: 0.3 }, 'o'], [6, { p: 'jarKnee2', gh: 0.8 }, 'snap'], [9, { p: 'jarKnee2', gh: 0.3 }], [16, { p: 'jarKnee2W', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: JAR_BACK, pad: 18, dmg: 26, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'jarCupHit', sfx: 'jarSlap' }],
  },
  // poça de vinho: entorna a cabaça, escorrega na poça varrendo, gira no chão duas vezes e crava a cabaça
  LCD: {
    name: 'Poça de Vinho', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'jarKnee2'], [1, { p: 'jarPour', gh: 0.2 }, 'o'], [3, { p: 'jarSlip', gh: 0.8 }, 'snap'], [7, 'jarSlip'],
      [10, { p: 'jarSpinA', gh: 0.8 }, 'snap'], [13, { p: 'jarSpinB', gh: 0.4 }, 'sine'], [17, { p: 'jarSpinA', gh: 0.8 }, 'snap'], [21, { p: 'jarSpinB', gh: 0.3 }, 'sine'],
      [27, { p: 'jarKneelGourd', gh: 0.3 }, 'o'], [31, { p: 'jarKneelGourd', pa: -80 }], [33, { p: 'jarGroundSmash', gh: 1 }, 'snap'], [39, 'jarGroundSmash'], [50, { p: 'jarRollUp', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [5, 60], [8, 0]],
    hits: [
      { f: 3, n: 4, seg: JAR_LEG_HIP, pad: 24, dmg: 16, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'low', fx: 'jarSandal', sfx: 'jarSplash' },
      { f: 10, n: 2, seg: [JAR_LEG, JAR_HEEL], pad: 26, dmg: 20, stun: 26, bstun: 9, kb: [10, 0], stop: 4, h: 'low', fx: 'jarSandal', sfx: 'jarSandal' },
      { f: 17, n: 2, seg: [JAR_LEG, JAR_HEEL], pad: 26, dmg: 22, stun: 28, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'jarSandal', sfx: 'jarSandal' },
      { f: 33, n: 4, seg: JAR_CORD, pad: 30, dmg: 62, stun: 36, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'jarHuge', sfx: 'jarGourdHuge', big: 2 },
    ],
    ev: [[1, 'jarPourFx'], [3, 'jarSlipFx'], [10, 'jarSpinFx'], [17, 'jarSpinFx'], [27, 'jarWhirl'], [33, 'jarGroundSmashFx']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 70, 720);
      jarGrip(M, F, O, f, 4, 32, { joint: 'fF', dx: 30, k: 0.36, ground: true, anim: 'jarDizzy' });
    },
    cancel: ['X', 'TB'], cw: [34, 54],
  },

  // ---------- leve ↑ ----------
  LU2: {
    name: 'Segundo Brinde', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'jarToastTop'], [2, { p: 'jarCrouch', gh: 0.2 }, 'o'], [4, { p: 'jarTuck', gh: 0.6 }, 'o'], [7, { p: 'jarToast2', gh: 0.8 }, 'snap'], [11, { p: 'jarToast2', gh: 0.3 }], [20, { p: 'jarFall', gh: 0 }, 'sine'], [30, 'jarFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: JAR_PALM, pad: 24, dmg: 28, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'jarCupHit', sfx: 'jarClink' }],
    ev: [[3, 'jarDust']],
  },
  // brinde ao céu: sobe com ele, duas taças no ar e a cabaça desce de cima, cravando
  LCU: {
    name: 'Brinde ao Céu', s: 3, a: 24, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'jarToast2'], [1, { p: 'jarSkyOn', hF: [30, -20] }, 'o'], [3, { p: 'jarSkyOn', gh: 0.7 }, 'snap'], [7, 'jarSkyOn'],
      [9, { p: 'jarSkyA', gh: 0.7 }, 'snap'], [12, 'jarSkyA'], [14, { p: 'jarSkyB', gh: 0.7 }, 'snap'], [17, 'jarSkyB'],
      [19, { p: 'jarSkyGourdW', gh: 0.3 }, 'o'], [22, { p: 'jarSkyGourdW', pa: -80 }], [24, { p: 'jarSkySmash', gh: 1 }, 'snap'], [29, 'jarSkySmash'], [37, { p: 'jarFall', gh: 0 }, 'o'], [51, 'jarFall', 'sine'],
    ],
    impulse: [[1, -640, 40], [14, -420, 30], [26, 900, 40]],
    hits: [
      { f: 3, n: 3, seg: JAR_PALM, pad: 28, dmg: 18, stun: 28, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'jarCupHit', sfx: 'jarClink' },
      { f: 9, n: 2, seg: [JAR_PALM, JAR_BACK], pad: 26, dmg: 20, stun: 28, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'jarCupHit', sfx: 'jarClink' },
      { f: 14, n: 2, seg: [JAR_PALM, JAR_BACK], pad: 26, dmg: 22, stun: 28, kb: [30, -460], akb: [30, -460], stop: 3, h: 'mid', fx: 'jarCupHit', sfx: 'jarClink' },
      { f: 24, n: 4, seg: [JAR_CORD, JAR_PALM], pad: 30, dmg: 62, stun: 36, kb: [80, 950], akb: [80, 1150], gb: true, stop: 10, h: 'high', fx: 'jarHuge', sfx: 'jarGourdHuge', big: 2 },
    ],
    ev: [[3, 'jarMoonRise'], [19, 'jarWhirl'], [24, 'jarSkySmashFx']],
    script(M, F, O, f) { jarGrip(M, F, O, f, 4, 22, { joint: 'hF', dy: 50, dx: 30, k: 0.42 }); },
    cancel: ['X'], cw: [25, 38],
  },

  // ---------- leve ← ----------
  LB2: {
    name: 'Cordão de Volta', s: 8, a: 4, r: 17,
    anim: [[0, 'jarHicJolt'], [3, { p: 'jarCordBackW', gh: 0.2 }, 'o'], [8, { p: 'jarCordBack', gh: 0.8 }, 'snap'], [11, { p: 'jarCordBack', gh: 0.3 }], [16, { p: 'jarReel2', gh: 0.5 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0], [14, -120], [18, 0]],
    hits: [{ f: 8, n: 4, seg: JAR_CORD, pad: 22, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'jarGourdHit', sfx: 'jarGourdBonk' }],
    ev: [[3, 'jarWhirl'], [8, 'jarCordArc']],
  },
  // abraço de bêbado: agarra o ombro como velho amigo, dá a volta por trás dele, cotovela e empurra do outro lado
  LCB: {
    name: 'Abraço de Bêbado', s: 3, a: 30, r: 24, multi: true,
    anim: [
      [0, 'jarReel2'], [1, { p: 'jarHicW', gh: 0.2 }, 'o'], [3, { p: 'jarHugOn', gh: 0.7 }, 'snap'], [7, { p: 'jarHugWalk' }, 'sine'], [11, { p: 'jarHugWalk', turn: 0.5 }, 'sine'], [14, { p: 'jarHugWalk', turn: 0.5 }],
      [16, { p: 'jarHugOn', turn: 0, gh: 0.4 }, 'o'], [19, { p: 'jarHugElbow', gh: 0.9 }, 'snap'], [23, 'jarHugElbow'],
      [27, { p: 'jarHugShoveW', gh: 0.2 }, 'o'], [30, { p: 'jarHugShoveW', hip: [-16, -74] }], [32, { p: 'jarHugShove', gh: 1 }, 'snap'], [38, 'jarHugShove'], [46, { p: 'jarHugShove', hip: [18, -74], gh: 0 }, 'o'], [57, 'ready', 'sine'],
    ],
    vel: [[0, 0], [31, 0], [32, 300], [36, 0]],
    noPush: [4, 24],
    script(M, F, O, f) {
      if (f === 14) { crossUp(M, F, O, 72); emit(M, 'mvfx', F, { name: 'jarHugSwap', o: {}, mv: 'LCB' }); }
      if (f >= 4 && f <= 30 && (F.hitMask & 1) && JAR_HELD_ST.has(O.st) && O.hp > 0) {
        O.vx = 0; O.stunT = Math.max(O.stunT, O.sf + 8);
        if (O.y >= -2 && O.anim !== 'jarHugged') playAnim(O, 'jarHugged');
      }
    },
    hits: [
      { f: 3, n: 3, seg: JAR_PALM, pad: 22, dmg: 18, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'high', fx: 'jarCupHit', sfx: 'jarSlap' },
      { f: 19, n: 3, seg: JAR_PALM, pad: 26, dmg: 28, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'high', fx: 'jarThud', sfx: 'jarThud' },
      { f: 32, n: 4, seg: JAR_PALM, pad: 28, dmg: 70, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'jarHuge', sfx: 'jarThud', big: 2 },
    ],
    ev: [[3, 'jarHugFx'], [27, 'jarStagger'], [32, 'jarShoveFx']],
    cancel: ['X', 'TB'], cw: [33, 50],
  },

  // ---------- chute parado ----------
  K2: {
    name: 'Outra Sandália', s: 7, a: 4, r: 17,
    anim: [[0, 'jarKick'], [3, { p: 'jarKickW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'jarSwitch', gh: 0.7 }, 'snap'], [11, { p: 'jarSwitch', gh: 0.3 }], [18, { p: 'jarKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: JAR_HEEL, pad: 22, dmg: 38, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal' }],
  },
  // pés de palha: chute, troca, o chute que solta a sandália (ela voa e volta a bater), o calcanhar e o salto com os dois pés
  KC: {
    name: 'Pés de Palha', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, 'jarSwitch'], [1, { p: 'jarKickW', gh: 0.2 }, 'o'], [3, { p: 'jarKcA', gh: 0.7 }, 'snap'], [5, { p: 'jarChamber', gh: 0.2 }, 'o'],
      [8, { p: 'jarKcB', gh: 0.7 }, 'snap'], [10, { p: 'jarChamber' }, 'o'],
      [13, { p: 'jarKcFling', gh: 0.8 }, 'snap'], [18, 'jarKcFling'], [20, { p: 'jarChamber', turn: 0.5 }, 'o'], [23, { p: 'jarKcHeel', gh: 0.8 }, 'snap'], [25, 'jarKcHeel'],
      [29, { p: 'jarKcJumpW', turn: 2, gh: 0.2 }, 'o'], [31, { p: 'jarKcJumpW', turn: 2, hip: [-8, -56] }], [33, { p: 'jarKcDouble', turn: 2, gh: 1 }, 'snap'], [38, { p: 'jarKcDouble', turn: 2 }], [46, { p: 'jarLand', turn: 2, gh: 0 }, 'o'], [54, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [1, 200], [8, 110], [10, 0], [11, 160], [14, 0], [21, 80], [24, 0], [31, 0], [32, 420], [36, 100], [38, 0]],
    hits: [
      { f: 3, n: 2, seg: JAR_LEG, pad: 22, dmg: 20, stun: 22, bstun: 10, kb: [90, 0], stop: 3, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal' },
      { f: 8, n: 2, seg: JAR_HEEL, pad: 24, dmg: 22, stun: 24, bstun: 10, kb: [80, 0], stop: 4, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal' },
      { f: 13, n: 3, seg: JAR_LEG_HIP, pad: 26, dmg: 22, stun: 30, bstun: 10, kb: [10, 0], stop: 5, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal' },
      { f: 23, n: 2, seg: JAR_HEEL, pad: 26, dmg: 26, stun: 28, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'jarSandal', sfx: 'jarSandalBonk' },
      { f: 33, n: 4, seg: [JAR_LEG, JAR_HEEL], pad: 26, dmg: 54, stun: 36, bstun: 16, kb: [900, -380], akb: [900, -400], wb: true, stop: 10, h: 'mid', fx: 'jarHuge', sfx: 'jarSandal', big: 2 },
    ],
    ev: [[3, 'jarFootArc'], [13, 'jarSandalFly'], [23, 'jarFootArc'], [33, 'jarDoubleKickFx']],
    script(M, F, O, f) {
      if (f >= 13 && f <= 32 && (F.hitMask & 1) && O.st === 'hitstun' && O.y >= -2) {
        O.vx = 0; O.stunT = Math.max(O.stunT, O.sf + 8);
        if (O.anim !== 'jarDizzy') playAnim(O, 'jarDizzy');
      }
    },
    cancel: ['X', 'TB'], cw: [34, 48],
  },

  // ---------- chute → ----------
  KF2: {
    name: 'Tombo para a Frente', s: 7, a: 5, r: 18,
    anim: [[0, 'jarTipKick'], [3, { p: 'jarFly2W', gh: 0.3 }, 'o'], [7, { p: 'jarFly2', gh: 0.8 }, 'snap'], [12, { p: 'jarFly2', gh: 0.3 }], [19, { p: 'jarLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: [JAR_LEG, JAR_HEEL], pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal' }],
    ev: [[3, 'jarStagger']],
  },
  // carroça desgovernada: rola de lado como barril, as pernas batendo a cada volta, e sai voando com a sola na frente
  KCF: {
    name: 'Carroça Desgovernada', s: 3, a: 27, r: 28, multi: true,
    anim: [
      [0, 'jarFly2'], [1, { p: 'jarCartTuck', rot: 0, gh: 0.3 }, 'o'], [3, { p: 'jarCartA', rot: 90, gh: 0.8 }, 'snap'], [6, { p: 'jarCartTuck', rot: 180 }, 'l'],
      [10, { p: 'jarCartB', rot: 360, gh: 0.8 }, 'l'], [13, { p: 'jarCartTuck', rot: 450 }, 'l'], [17, { p: 'jarCartA', rot: 450 + 180, gh: 0.8 }, 'l'],
      [21, { p: 'jarCartB', rot: 720, gh: 0.3 }, 'o'], [25, { p: 'jarKcJumpW', rot: 720 }], [28, { p: 'jarCartFly', rot: 720, gh: 1 }, 'snap'], [34, { p: 'jarCartFly', rot: 720, gh: 0.4 }], [42, { p: 'jarCartLand', rot: 720, gh: 0 }, 'o'], [58, { p: 'ready', rot: 720 }, 'sine'],
    ],
    vel: [[0, 0], [1, 300], [13, 280], [14, 140], [17, 260], [20, 60], [25, 0], [27, 960], [33, 600], [37, 0]],
    impulse: [[27, -480]],
    hits: [
      { f: 3, n: 2, seg: [JAR_LEG, JAR_HEEL], pad: 24, dmg: 22, stun: 22, bstun: 10, kb: [120, 0], stop: 4, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal' },
      { f: 10, n: 3, seg: [JAR_LEG, JAR_HEEL, JAR_BODY], pad: 26, dmg: 24, stun: 24, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal' },
      { f: 17, n: 2, seg: [JAR_LEG, JAR_HEEL, JAR_BODY], pad: 26, dmg: 22, stun: 26, bstun: 10, kb: [240, 0], stop: 4, h: 'mid', fx: 'jarThud', sfx: 'jarThud' },
      { f: 28, n: 4, seg: [JAR_LEG, JAR_HEEL], pad: 26, dmg: 66, stun: 36, bstun: 16, kb: [1100, -260], akb: [1100, -280], wb: true, stop: 10, h: 'mid', fx: 'jarHuge', sfx: 'jarSandalBonk', big: 2 },
    ],
    ev: [[1, 'jarCartFx'], [10, 'jarDust'], [17, 'jarDust'], [28, 'jarDoubleKickFx']],
    cancel: ['X', 'TB'], cw: [29, 44],
  },

  // ---------- chute ↓ ----------
  KD2: {
    name: 'Rasteira que Rola', s: 5, a: 4, r: 17,
    anim: [[0, 'jarLow'], [2, { p: 'jarScoopW', gh: 0.2 }, 'o'], [5, { p: 'jarScoop', gh: 0.8 }, 'snap'], [9, { p: 'jarScoop', gh: 0.3 }], [16, { p: 'jarScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: JAR_LEG, pad: 24, dmg: 36, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'jarSandal', sfx: 'jarSandal' }],
  },
  // tombo do vaso: cai de costas varrendo, pedala no ar duas vezes de baixo para cima e fecha a tesoura
  KCD: {
    name: 'Tombo do Vaso', s: 3, a: 28, r: 28, multi: true,
    anim: [
      [0, 'jarScoop'], [1, { p: 'jarLowW', gh: 0.2 }, 'o'], [3, { p: 'jarBackFall', gh: 0.8 }, 'snap'], [7, 'jarBackFall'],
      [10, { p: 'jarBikeA', gh: 0.7 }, 'snap'], [13, { p: 'jarBikeB', gh: 0.5 }, 'sine'], [16, { p: 'jarBikeA', gh: 0.7 }, 'snap'], [19, { p: 'jarBikeB', gh: 0.5 }, 'sine'],
      [24, { p: 'jarScissorW', gh: 0.3 }, 'o'], [29, { p: 'jarScissorW', fF: [64, -106] }], [31, { p: 'jarScissor', gh: 1 }, 'snap'], [37, 'jarScissor'], [47, { p: 'jarRollUp', gh: 0 }, 'o'], [59, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [4, 0]],
    hits: [
      { f: 3, n: 4, seg: [JAR_LEG, JAR_HEEL], pad: 26, dmg: 22, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'jarSandal', sfx: 'jarSandal' },
      { f: 10, n: 2, seg: [JAR_LEG, JAR_HEEL], pad: 26, dmg: 24, stun: 28, bstun: 10, kb: [10, 0], stop: 4, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal' },
      { f: 16, n: 2, seg: [JAR_LEG, JAR_HEEL], pad: 26, dmg: 26, stun: 30, bstun: 10, kb: [10, 0], stop: 4, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal' },
      { f: 31, n: 4, seg: [JAR_LEG, JAR_HEEL], pad: 28, dmg: 64, stun: 34, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'low', fx: 'jarHuge', sfx: 'jarThud', big: 2 },
    ],
    ev: [[1, 'jarVaseFx'], [3, 'jarFlopFx'], [10, 'jarFootArc'], [16, 'jarFootArc'], [31, 'jarScissorFx']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 76, 720);
      jarGrip(M, F, O, f, 4, 30, { joint: 'fF', dx: 30, k: 0.34, ground: true, anim: 'jarDizzy' });
    },
    cancel: ['X', 'TB'], cw: [32, 48],
  },

  // ---------- chute ↑ ----------
  KU2: {
    name: 'Cambalhota', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'jarToeTop'], [2, { p: 'jarTuck', gh: 0.3 }, 'o'], [6, { p: 'jarAirUp', gh: 0.8 }, 'snap'], [10, { p: 'jarAirUp', gh: 0.3 }], [18, { p: 'jarFall', gh: 0 }, 'o'], [28, 'jarFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: JAR_LEG, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal' }],
    ev: [[2, 'jarDust']],
  },
  // cegonha tonta: a perna dobrada como asa de garça, pulos num pé só chutando para cima e o machado no fim
  KCU: {
    name: 'Cegonha Tonta', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'jarAirUp'], [1, { p: 'jarCraneHop', hF: [34, -20] }, 'o'], [3, { p: 'jarCraneOn', gh: 0.7 }, 'snap'], [8, 'jarCraneHop'],
      [10, { p: 'jarCraneKick', gh: 0.7 }, 'snap'], [14, 'jarCraneHop', 'o'], [17, { p: 'jarCraneKick', gh: 0.7, hd: -14 }, 'snap'], [21, { p: 'jarCraneHop', gh: 0.2 }, 'o'],
      [25, { p: 'jarCraneAxeW', gh: 0.4 }, 'o'], [28, { p: 'jarCraneAxeW', hip: [0, -96] }], [30, { p: 'jarCraneAxe', gh: 1 }, 'snap'], [36, 'jarCraneAxe'], [44, { p: 'jarFall', gh: 0 }, 'o'], [52, 'jarFall', 'sine'],
    ],
    impulse: [[1, -700, 30], [10, -420, 10], [17, -360, 10], [24, -300, 0], [32, 900, 0]],
    hits: [
      { f: 3, n: 3, seg: JAR_LEG, pad: 30, dmg: 22, stun: 28, kb: [20, -460], akb: [20, -460], stop: 3, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal' },
      { f: 10, n: 2, seg: JAR_LEG, pad: 26, dmg: 26, stun: 28, kb: [10, -420], akb: [10, -420], stop: 4, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal' },
      { f: 17, n: 2, seg: JAR_LEG, pad: 26, dmg: 28, stun: 28, kb: [10, -400], akb: [10, -400], stop: 4, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal' },
      { f: 30, n: 4, seg: JAR_LEG, pad: 28, dmg: 62, stun: 36, kb: [80, 950], akb: [80, 1150], gb: true, stop: 10, h: 'high', fx: 'jarHuge', sfx: 'jarThud', big: 2 },
    ],
    ev: [[3, 'jarCraneFx'], [10, 'jarFootArc'], [17, 'jarFootArc'], [30, 'jarAxeFx']],
    script(M, F, O, f) { jarGrip(M, F, O, f, 4, 29, { joint: 'fF', dy: 30, dx: 20, k: 0.5 }); },
    cancel: ['X'], cw: [31, 44],
  },

  // ---------- chute ← ----------
  KB2: {
    name: 'Calcanhar Torto', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'jarChamber', turn: 2.5 }, 'i2'], [8, { p: 'jarHookKick', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'jarHookKick', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 640], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: JAR_HEEL, pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal' }],
  },
  // jumento de Zhang: coice de costas, passa por baixo dele de quatro e, do outro lado, o coice duplo
  KCB: {
    name: 'Jumento de Zhang', s: 3, a: 28, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [2, { p: 'jarChamber', turn: 0.6, gh: 0.2 }, 'i2'], [5, { p: 'jarDonkeyA', gh: 0.9 }, 'snap'], [8, { p: 'jarDonkeyDuck', gh: 0.7 }, 'o'], [12, { p: 'jarDonkeyDuck' }],
      [15, { p: 'jarDonkeyDuck', turn: 0.5 }], [18, { p: 'jarDonkeyB', gh: 0.8 }, 'snap'], [21, 'jarDonkeyB'],
      [25, { p: 'jarDonkeyDoubleW', gh: 0.3 }, 'o'], [29, 'jarDonkeyDoubleW'], [31, { p: 'jarDonkeyDouble', gh: 1 }, 'snap'], [36, 'jarDonkeyDouble'], [44, { p: 'ready', turn: 2, gh: 0 }, 'o'], [57, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [30, 0], [31, 240], [35, 0]],
    noPush: [6, 17],
    script(M, F, O, f) {
      jarPassThrough(M, F, O, f, 8, 7, 80);
      if (f === 15) jarFaceOpp(F, O);
      if (f >= 6 && f <= 30 && (F.hitMask & 1) && JAR_HELD_ST.has(O.st) && O.hp > 0 && O.y >= -2) {
        O.vx = 0; O.stunT = Math.max(O.stunT, O.sf + 8);
        if (O.anim !== 'jarDizzy') playAnim(O, 'jarDizzy');
      }
    },
    hits: [
      { f: 5, n: 3, seg: JAR_HEEL_HIP, pad: 24, dmg: 26, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal' },
      { f: 18, n: 3, seg: JAR_HEEL_HIP, pad: 28, dmg: 30, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal' },
      { f: 31, n: 4, seg: [JAR_HEEL_HIP, JAR_LEG_HIP], pad: 30, dmg: 74, stun: 34, bstun: 16, kb: [1020, -280], akb: [1020, -300], wb: true, stop: 10, h: 'mid', fx: 'jarHuge', sfx: 'jarDonkey', big: 2 },
    ],
    ev: [[5, 'jarFootArc'], [8, 'jarDust'], [31, 'jarDonkeyKickFx']],
    cancel: ['X', 'TB'], cw: [32, 48],
  },

  // bêbado: o fim do combo não para — ele tropeça atrás de quem voou e cai por cima
  TB: {
    name: 'Tombo que Continua', s: 7, a: 6, r: 28, hidden: true, jarMin: JAR_DRUNK, groundOnly: true,
    anim: [[0, { p: 'jarTumbleW', gh: 0.4 }, 'o'], [7, { p: 'jarTumble', gh: 1 }, 'snap'], [13, { p: 'jarFlat', gh: 0.3 }, 'o'], [26, { p: 'jarFlat', hd: -24 }, 'sine'], [33, 'jarPushUp', 'o'], [41, 'ready', 'sine']],
    hits: [{ f: 7, n: 6, seg: [JAR_BODY, JAR_PALM], pad: 30, dmg: 38, stun: 26, bstun: 12, kb: [320, -260], akb: [300, 500], kd: true, stop: 8, h: 'low', fx: 'jarThud', sfx: 'jarFlop', big: 1 }],
    script(M, F, O, f) { if (f <= 8) chaseTo(F, O, 56, 1100); },
    ev: [[0, 'jarTumbleFx'], [7, 'jarFlopFx']],
    cancel: ['X'], cw: [7, 20],
  },
});

// os combos fluidos do chão terminam abertos para o tombo (só sai bêbado: canStart confere)
for (const id of ['LC', 'LCF', 'LCD', 'LCB', 'KC', 'KCF', 'KCD', 'KCB']) MOVES.zui[id].chain = JAR_TB_CHAIN;
