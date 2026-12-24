// Sibila, o Oráculo dos Hábitos — as direções do leve e do chute, os aéreos de ↓ e o combo neutro Três Acertos. As etapas
// 2 e os outros nove fins ficam em moves/sibila-combos.js.
'use strict';

// caixas dos combos: o rival segurado de pé a um passo
const SBL_BOX = [0, -175, 172, 175];
const SBL_BOX_LOW = [0, -95, 176, 95];
const SBL_BOX_FIN = [-10, -195, 230, 195];
const SBL_GAP = 86;

// a sequência de pé: persegue no começo, depois segura o rival a um passo até o fecho
function sblFin(f0, f1, gap, anim) {
  return function (M, F, O, f) {
    if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, sblFoe(O), gap, 520);
    if (!sblCanHold(F, O) || f < f0 || f > f1) return;
    sblPin(M, F, O, f, f0, f1, anim); sblCarry(F, O, gap, 0.4);
  };
}

Object.assign(SBL_DEF.poses, sblPoses({
  // passo anotado: o pé da frente avança e o revés da carta vai de dentro para fora
  sblRevW: { hip: [-2, -84], ln: 6, hd: 2, hF: [-14, 0], hB: [-34, 20], fF: [30, -8], fB: [-28, 0] },
  sblRev: { hip: [18, -80], ln: 12, hd: -6, hF: [62, -18], hB: [-46, 10], fF: [54, 0], fB: [-32, 0], bl: 0.2 },
  // sublinhar: risca de baixo até o queixo com a carta deitada
  sblLineW: { hip: [-4, -72], ln: 16, hd: -4, hF: [30, 44], hB: [-32, 14], fF: [32, 0], fB: [-30, 0] },
  sblLine: { hip: [8, -89], ln: -6, hd: -12, hF: [46, -44], hB: [-34, 24], fF: [36, 0], fB: [-28, 0], bl: 0.2 },
  // nota de canto: agacha e corta a canela
  sblCornerW: { hip: [-6, -62], ln: 18, hd: 0, hF: [10, 22], hB: [-38, 10], fF: [30, 0], fB: [-32, 0] },
  sblCorner: { hip: [12, -54], ln: 30, hd: -4, hF: [56, 28], hB: [-44, 0], fF: [54, 0], fB: [-36, 0] },
  // folha de volta: a mão passa por trás do pescoço dele e volta
  sblPullW: { hip: [8, -82], ln: 12, hd: -2, hF: [58, -30], hB: [-34, 16], fF: [40, 0], fB: [-28, 0] },
  sblPull: { hip: [-8, -84], ln: -8, hd: 8, hF: [40, -16], hB: [-38, 14], fF: [30, 0], fB: [-36, 0], bl: 0.3 },
  // travessão: chute lateral longo, o corpo quase deitado, o braço de trás contrapesa
  sblDashW: { hip: [-4, -86], ln: -6, hd: 4, hF: [28, -6], hB: [-30, 14], fF: [10, -48], fB: [-18, 0] },
  sblDashK: { hip: [6, -86], ln: -44, hd: 32, hF: [10, -12], hB: [-44, -14], fF: [92, -92], fB: [-8, 0], bl: 0.5 },
  // circunflexo: o joelho sobe e o bico abre o ângulo
  sblCaretW: { hip: [-2, -78], ln: 8, hd: -2, hF: [30, 0], hB: [-32, 14], fF: [24, -20], fB: [-24, 0] },
  sblCaret: { hip: [0, -90], ln: -24, hd: 6, hF: [24, 12], hB: [-44, 0], fF: [58, -120], fB: [-12, 0], bl: 0.4 },
  // meia página: meio giro e o gancho da perna que puxa para ela
  sblHalfW: { hip: [0, -84], ln: 4, hd: 0, hF: [22, 4], hB: [-24, 8], fF: [12, -10], fB: [-20, 0], bl: 0.6 },
  sblHalf: { hip: [-4, -86], ln: -26, hd: 18, hF: [22, 2], hB: [-42, 0], fF: [78, -104], fB: [-16, 0], bl: 0.6 },
  sblHalfIn: { hip: [-6, -84], ln: -12, hd: 8, hF: [28, 0], hB: [-34, 12], fF: [36, -60], fB: [-18, 0], bl: 0.3 },
  // ---- aéreos de ↓ ----
  sblGapW: { hip: [0, -92], ln: 4, hd: 4, hF: [16, -30], hB: [-34, -4], fF: [18, -42], fB: [-14, -34] },
  sblGapCut: { hip: [0, -88], ln: 34, hd: 2, hF: [30, 54], hB: [-46, -4], fF: [-6, -42], fB: [-34, -44], bl: 0.5 },
  sblFallStampW: { hip: [0, -94], ln: -12, hd: 8, hF: [4, -62], hB: [-38, -10], fF: [16, -44], fB: [-16, -36], bl: 0.6 },
  sblFallStamp: { hip: [0, -86], ln: 40, hd: -2, hF: [40, 48], hB: [-50, -24], fF: [-12, -44], fB: [-40, -50], bl: 1 },
  sblSemiW: { hip: [0, -94], ln: -4, hd: 6, hF: [32, -22], hB: [-34, -14], fF: [10, -60], fB: [-12, -40] },
  sblSemi: { hip: [0, -90], ln: 2, hd: 10, hF: [38, -26], hB: [-40, -24], fF: [22, -2], fB: [-8, -46], bl: 0.6 },
}));

Object.assign(MOVES.sibila, {
  LF: {
    name: 'Passo Anotado', s: 6, a: 4, r: 11,
    anim: [[0, 'ready'], [3, 'sblRevW', 'o'], [6, { p: 'sblRev', gh: 0.4 }, 'snap'], [10, 'sblRev'], [15, 'sblJabEnd', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [8, 0]],
    hits: [{ f: 6, n: 4, seg: SBL_ARM_F, pad: 26, dmg: 32, stun: 21, bstun: 14, kb: [220, 0], stop: 5, h: 'mid', fx: 'sblCut', sfx: 'sblCard' }],
    ev: [[3, 'sblStepFx'], [6, 'sblCutFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 18],
  },
  LU: {
    name: 'Sublinhar', s: 7, a: 4, r: 12,
    anim: [[0, 'ready'], [3, 'sblLineW', 'o'], [7, { p: 'sblLine', gh: 0.5 }, 'snap'], [11, 'sblLine'], [16, 'sblJabEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 420], [7, 0]],
    hits: [{ f: 7, n: 4, seg: SBL_ARM_F, pad: 28, dmg: 32, stun: 23, bstun: 14, kb: [120, 0], akb: [80, -420], stop: 5, h: 'mid', fx: 'sblUp', sfx: 'sblPencil' }],
    ev: [[3, 'sblStepFx'], [7, 'sblUnderFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [7, 19],
  },
  LD: {
    name: 'Nota de Canto', s: 6, a: 4, r: 10,
    anim: [[0, 'ready'], [3, 'sblCornerW', 'o'], [6, { p: 'sblCorner', gh: 0.5 }, 'snap'], [10, 'sblCorner'], [15, 'sblCornerW', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 350], [6, 0]],
    hits: [{ f: 6, n: 4, seg: SBL_ARM_F, pad: 26, dmg: 28, stun: 20, bstun: 13, kb: [160, 0], stop: 5, h: 'low', fx: 'sblLow', sfx: 'sblCard' }],
    ev: [[3, 'sblStepFx'], [6, 'sblCornerFx']],
    cancel: ['H', 'HF', 'K', 'S', 'X'], cw: [6, 17],
  },
  LB: {
    name: 'Folha de Volta', s: 7, a: 4, r: 11,
    anim: [[0, 'ready'], [4, 'sblPullW', 'o'], [7, { p: 'sblPullW', gh: 0.4 }], [9, { p: 'sblPull', gh: 0.5 }, 'snap'], [13, 'sblPull'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 450], [6, 0], [9, -220], [13, 0]],
    hits: [{ f: 7, n: 4, seg: SBL_ARM_F, pad: 30, dmg: 32, stun: 22, bstun: 14, kb: [-160, 0], stop: 5, h: 'mid', fx: 'sblCut', sfx: 'sblCard' }],
    ev: [[4, 'sblStepFx'], [7, 'sblPullFx']],
    cancel: ['H', 'HF', 'K', 'S', 'X'], cw: [7, 18],
  },
  KF: {
    name: 'Travessão', s: 9, a: 4, r: 13,
    anim: [[0, 'ready'], [5, 'sblDashW', 'o'], [9, { p: 'sblDashK', gh: 0.6 }, 'snap'], [13, 'sblDashK'], [19, 'sblKickEnd', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 580], [9, 130], [11, 0]],
    hits: [{ f: 9, n: 4, seg: SBL_LEG, pad: 30, dmg: 48, stun: 23, bstun: 16, kb: [500, 0], stop: 7, h: 'mid', fx: 'sblHeel', sfx: 'sblHeel' }],
    ev: [[5, 'sblStepFx'], [9, 'sblFootFx']],
    cancel: ['H', 'HF', 'S', 'X'], cw: [9, 21],
  },
  KU: {
    name: 'Circunflexo', s: 9, a: 5, r: 15,
    anim: [[0, 'ready'], [4, 'sblCaretW', 'o'], [9, { p: 'sblCaret', gh: 0.6 }, 'snap'], [14, 'sblCaret'], [21, 'sblKickEnd', 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 420], [8, 0]],
    hits: [{ f: 9, n: 5, seg: SBL_LEG, pad: 32, dmg: 48, stun: 33, bstun: 15, kb: [60, -960], akb: [60, -940], stop: 7, h: 'mid', fx: 'sblUp', sfx: 'sblHeel', jp: 0 }],
    ev: [[4, 'sblStepFx'], [9, 'sblFootFx']],
    jc: true, cancel: ['S', 'X'], cw: [9, 24],
  },
  KB: {
    name: 'Meia Página', s: 9, a: 5, r: 14,
    anim: [[0, 'ready'], [4, { p: 'sblHalfW', turn: 0.6 }, 'o'], [7, { p: 'sblHalfW', turn: 1.6 }, 'sine'], [9, { p: 'sblHalf', turn: 2, gh: 0.6 }, 'snap'], [10, { p: 'sblHalf', turn: 0 }, 'h'], [14, { p: 'sblHalfIn', gh: 0.2 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 380], [9, 0], [11, -140], [15, 0]],
    hits: [{ f: 9, n: 5, seg: SBL_LEG, pad: 30, dmg: 46, stun: 24, bstun: 15, kb: [-170, 0], stop: 7, h: 'high', fx: 'sblHeel', sfx: 'sblHeel' }],
    ev: [[4, 'sblPageFx'], [9, 'sblFootFx']],
    cancel: ['H', 'S', 'X'], cw: [9, 23],
  },
  // ---------- aéreos de ↓ ----------
  JLD: {
    name: 'Entrelinha', s: 6, a: 5, r: 11, air: true, landLag: 5,
    anim: [[0, 'sblFall'], [3, 'sblGapW', 'o'], [6, { p: 'sblGapCut', gh: 0.5 }, 'snap'], [11, 'sblGapCut'], [22, 'sblFall', 'sine']],
    hits: [{ f: 6, n: 5, seg: SBL_ARM_F, pad: 28, dmg: 30, stun: 18, kb: [150, -100], akb: [130, 360], stop: 5, h: 'high', fx: 'sblLow', sfx: 'sblCard' }],
    ev: [[6, 'sblCutFx']],
    cancel: ['JHD', 'JKD', 'JSD'], cw: [6, 17],
  },
  JHD: {
    name: 'Carimbo em Queda', s: 9, a: 20, r: 14, air: true, landEnds: true, landLag: 11,
    anim: [[0, 'sblFall'], [5, { p: 'sblFallStampW', gh: 0.3 }, 'o'], [9, { p: 'sblFallStamp', gh: 1 }, 'snap'], [29, { p: 'sblFallStamp', gh: 0.5 }], [34, 'sblLand', 'o'], [43, 'ready', 'sine']],
    impulse: [[9, 1300, 200]],
    hits: [{ f: 9, n: 20, seg: SBL_ARM_F, pad: 30, dmg: 58, stun: 22, bstun: 14, kb: [220, 0], akb: [120, 840], gb: true, stop: 8, h: 'high', fx: 'sblStampHit', sfx: 'sblStamp', big: 1 }],
    ev: [[5, 'sblCoatFx'], [9, 'sblDiveFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'sblStampLandFx', mv: 'JHD' }); },
  },
  JKD: {
    name: 'Ponto e Vírgula', s: 7, a: 12, r: 12, air: true, landLag: 6, hitBounce: [180, 780],
    anim: [[0, 'sblFall'], [3, 'sblSemiW', 'o'], [7, { p: 'sblSemi', gh: 0.6 }, 'snap'], [19, { p: 'sblSemi', gh: 0.3 }], [31, 'sblFall', 'sine']],
    impulse: [[7, 560, 150]],
    hits: [{ f: 7, n: 12, seg: SBL_LEG, pad: 26, dmg: 44, stun: 20, kb: [180, 0], akb: [160, 420], stop: 6, h: 'high', fx: 'sblHeel', sfx: 'sblHeel' }],
    ev: [[7, 'sblFootFx']],
  },
  // ---------- três acertos: o fim do leve parado ----------
  // carta alta, carta média e o carimbo no peito
  LC: {
    name: 'Três Acertos', s: 3, a: 24, r: 24, multi: true,
    anim: [
      [0, 'sblTwo'], [1, { p: 'sblJabW', gh: 0.2 }, 'o'], [3, { p: 'sblJab', hF: [58, -26], gh: 0.6 }, 'snap'], [7, { p: 'sblTwoW', gh: 0.2 }, 'o'], [12, { p: 'sblTwo', hB: [62, 2], gh: 0.7 }, 'snap'],
      [16, { p: 'sblStampW', gh: 0.3 }, 'o'], [21, { p: 'sblStampW', hip: [-8, -89] }, 'sine'], [23, { p: 'sblStamp', gh: 1 }, 'snap'], [30, 'sblStamp'], [39, 'sblStampEnd', 'o'], [51, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 280], [14, 220], [20, 0], [22, 360], [26, 0]],
    hits: [
      { f: 3, n: 3, box: SBL_BOX, dmg: 26, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'sblCut', sfx: 'sblCard' },
      { f: 12, n: 3, box: SBL_BOX, dmg: 26, stun: 28, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'sblCut', sfx: 'sblCard' },
      { f: 23, n: 4, box: SBL_BOX_FIN, dmg: 52, stun: 36, bstun: 16, kb: [820, -260], akb: [820, -300], stop: 10, h: 'mid', fx: 'sblStampBig', sfx: 'sblStampBig', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[3, 'sblCutFx'], [12, 'sblCutBFx'], [16, 'sblCoatFx'], [23, 'sblThreeFx']],
    script: sblFin(4, 22, SBL_GAP, 'hitMid'),
    cancel: ['X'], cw: [29, 48],
  },
});
