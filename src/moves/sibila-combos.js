// Sibila, o Oráculo dos Hábitos — as sequências de três tempos: as nove etapas 2 e os nove fins além dos Três Acertos (que
// estão em moves/sibila-plus.js). Cada fim segura o rival com o histórico do quadro anterior (simétrico nos slots) e
// conta uma frase diferente: a linha pautada, o castelo, a espiral, a troca atrás do casaco, o giro inteiro, os dois pés
// no peito, a errata em xis, o mortal e o coice de costas.
'use strict';

// passa para o outro lado do rival entre f0 e f1, a `gap` dele, com `peak` de altura (0 = rente, atrás do casaco)
function sblCross(M, F, O, f, f0, f1, gap, peak, turn) {
  if (f < f0 || f > f1) return;
  if (f === f0) {
    const Q = sblFoe(O);
    F.sblVx = F.x; F.sblVt = clamp(Q.x + sblSide(Q.x - F.x, F.face) * gap, -sblLim(), sblLim());
    emit(M, 'mvfx', F, { name: 'sblCrossFx', o: { x0: F.sblVx, x1: F.sblVt, peak }, mv: F.mv });
  }
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  sblGoTo(F, lerp(F.sblVx, F.sblVt, Ease.sine(u)), -peak * 4 * u * (1 - u));
  if (f === f1 && turn) F.face = sblSide(sblFoe(O).x - F.x, -F.face);
}

Object.assign(SBL_DEF.poses, sblPoses({
  // ---------- etapas 2 ----------
  sblSecond: { hip: [22, -80], ln: 18, hd: -8, hF: [-6, 22], hB: [63, -10], fF: [58, 0], fB: [-32, -4], bl: 0.2 },
  sblScrawl: { hip: [6, -56], ln: 26, hd: -2, hF: [-10, 40], hB: [54, 30], fF: [48, 0], fB: [-36, 0] },
  sblElbowUp: { hip: [14, -90], ln: -10, hd: -14, hF: [30, -52], hB: [-34, 16], fF: [42, 0], fB: [-28, -4], bl: 0.3 },
  sblShuffleX: { hip: [4, -80], ln: 8, hd: 0, hF: [44, 2], hB: [46, -18], fF: [38, 0], fB: [-34, 0] },
  sblShuffleOut: { hip: [-10, -83], ln: -8, hd: 8, hF: [26, -6], hB: [16, 6], fF: [28, 0], fB: [-40, 0], bl: 0.2 },
  sblCounter: { hip: [4, -88], ln: -26, hd: 18, hF: [-18, 14], hB: [34, -6], fF: [-20, 0], fB: [86, -92], bl: 0.4 },
  sblToe: { hip: [10, -84], ln: -14, hd: 8, hF: [26, 6], hB: [-38, 8], fF: [84, -64], fB: [-20, 0], bl: 0.2 },
  sblComma: { hip: [2, -50], ln: 10, hd: 4, hF: [28, 8], hB: [-30, 40], fF: [-22, 0], fB: [80, -6], bl: 0.4 },
  sblAcute: { hip: [0, -92], ln: -30, hd: 10, hF: [20, 14], hB: [-46, -4], fF: [46, -138], fB: [-12, 0], bl: 0.5 },
  sblHug: { hip: [8, -82], ln: -8, hd: 4, hF: [32, -4], hB: [-34, 10], fF: [74, -44], fB: [-24, 0] },
  // ---------- fins ----------
  // linha corrida: passadas rentes, a carta na frente como quem risca uma linha reta
  sblLineRun: { hip: [22, -76], ln: 26, hd: -14, hF: [62, 2], hB: [-52, 4], fF: [52, -6], fB: [-46, -10], bl: 0.6 },
  sblLineRun2: { hip: [24, -78], ln: 26, hd: -14, hF: [62, 2], hB: [-52, 4], fF: [-40, -14], fB: [56, -4], bl: 0.6 },
  // castelo de cartas: agachada, põe uma de cada lado; depois tira a de baixo
  sblCastleA: { hip: [6, -52], ln: 28, hd: 0, hF: [56, 24], hB: [-28, 30], fF: [40, 0], fB: [-34, 0], cl: 0.4 },
  sblCastleB: { hip: [8, -52], ln: 28, hd: 4, hF: [30, 30], hB: [58, 20], fF: [42, 0], fB: [-34, 0], cl: 0.6 },
  sblCastleC: { hip: [-16, -54], ln: -4, hd: 10, hF: [16, 34], hB: [-34, 10], fF: [34, 0], fB: [-46, 0], bl: 0.3 },
  // carta no alto: gira subindo e a mão termina apontando para cima
  sblSpiral: { hip: [0, -98], ln: 4, hd: -8, hF: [44, -40], hB: [-46, 4], fF: [10, -50], fB: [-8, -30], bl: 1 },
  sblSpiralTop: { hip: [0, -98], ln: -14, hd: -22, hF: [20, -61], hB: [-34, 26], fF: [14, -20], fB: [-10, -40], bl: 0.8 },
  // página trocada: envolve o rival no casaco, passa e corta de volta
  sblWrap: { hip: [16, -78], ln: 18, hd: -4, hF: [60, -18], hB: [44, -30], fF: [44, -4], fB: [-34, 0], bl: 1 },
  sblUnwrap: { hip: [10, -78], ln: 16, hd: -6, hF: [63, -4], hB: [-52, -12], fF: [48, 0], fB: [-36, 0], bl: 1 },
  // caso encerrado
  sblKneeUp: { hip: [12, -92], ln: -6, hd: -4, hF: [34, 4], hB: [-34, 6], fF: [40, -66], fB: [-14, 0], bl: 0.2 },
  sblCaseSpin: { hip: [6, -86], ln: 4, hd: 0, hF: [20, 6], hB: [-20, 6], fF: [14, -20], fB: [-10, 0], bl: 1 },
  // exclamação: deitada no ar, os dois pés no peito
  sblExclaim: { hip: [0, -118], ln: -70, hd: 40, hF: [-10, 40], hB: [-40, 26], fF: [86, -112], fB: [80, -96], bl: 1 },
  sblExclaimW: { hip: [-4, -104], ln: -20, hd: 14, hF: [30, 0], hB: [-34, 6], fF: [30, -92], fB: [22, -80], bl: 0.5 },
  // errata: o xis dos dois calcanhares e o machado
  sblErrA: { hip: [2, -88], ln: -18, hd: 12, hF: [20, 6], hB: [-40, 2], fF: [80, -96], fB: [-14, 0], bl: 0.4 },
  sblErrB: { hip: [4, -84], ln: -8, hd: 8, hF: [-20, 10], hB: [34, 0], fF: [-18, 0], fB: [80, -52], bl: 0.4 },
  sblAxeUp: { hip: [-4, -91], ln: -26, hd: 8, hF: [22, 12], hB: [-44, 0], fF: [40, -142], fB: [-14, 0], bl: 0.6 },
  sblAxe: { hip: [16, -78], ln: 14, hd: 0, hF: [26, 18], hB: [-46, -10], fF: [76, -8], fB: [-30, 0], bl: 0.9 },
  // fecho de latão: mortal para trás com os dois pés
  sblClaspW: { hip: [-4, -58], ln: 14, hd: -10, hF: [34, 20], hB: [-34, 24], fF: [24, 0], fB: [-18, 0] },
  sblClasp: { hip: [0, -104], ln: -20, hd: 0, hF: [30, -50], hB: [14, -56], fF: [50, -120], fB: [40, -104], bl: 1 },
  // fora do texto: de costas para ele, o coice reto para trás
  sblOutW: { hip: [6, -80], ln: 14, hd: -4, hF: [32, 8], hB: [-28, 16], fF: [18, -34], fB: [-14, 0], bl: 0.4 },
  sblOut: { hip: [10, -82], ln: 44, hd: -34, hF: [44, 14], hB: [-10, 28], fF: [-80, -88], fB: [14, 0], bl: 0.9 },
}));

const SBL_CARD_HIT = { stop: 4, h: 'mid', fx: 'sblCut', sfx: 'sblCard' };
const SBL_HEEL_HIT = { stop: 4, h: 'mid', fx: 'sblHeel', sfx: 'sblHeel' };
// os dois primeiros acertos de um fim: param o rival no lugar
const sblTap = (f, dmg, kind, o) => Object.assign({ f, n: 3, box: SBL_BOX, dmg, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -10] }, kind, o);

Object.assign(MOVES.sibila, {
  // ================= leve → : a linha pautada =================
  LF2: {
    name: 'Segunda Linha', s: 6, a: 3, r: 12,
    anim: [[0, 'sblRev'], [3, { p: 'sblTwoW', gh: 0.2 }, 'o'], [6, { p: 'sblSecond', gh: 0.5 }, 'snap'], [9, 'sblSecond'], [15, 'sblJabEnd', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [2, 610], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SBL_ARM_B, pad: 28, dmg: 32, stun: 23, bstun: 14, kb: [200, 0], stop: 5, h: 'mid', fx: 'sblCut', sfx: 'sblCard' }],
    ev: [[3, 'sblStepFx'], [6, 'sblCutBFx']],
  },
  LCF: {
    name: 'Linha Corrida', s: 3, a: 26, r: 24, multi: true,
    anim: [
      [0, 'sblSecond'], [1, { p: 'sblFoldW', gh: 0.2 }, 'o'], [3, { p: 'sblLineRun', gh: 0.7 }, 'snap'], [8, { p: 'sblLineRun2', gh: 0.7 }, 'sine'], [13, { p: 'sblLineRun', gh: 0.7 }, 'sine'], [18, { p: 'sblLineRun2', gh: 0.7 }, 'sine'],
      [22, { p: 'sblFoldW', gh: 0.4 }, 'o'], [25, { p: 'sblFold', gh: 1 }, 'snap'], [32, 'sblFold'], [41, 'sblFoldEnd', 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 420], [19, 400], [22, 120], [24, 420], [28, 0]],
    hits: [
      sblTap(3, 26, SBL_CARD_HIT), sblTap(13, 26, SBL_CARD_HIT, { sfx: 'sblPencil' }),
      { f: 25, n: 4, box: [-10, -190, 260, 190], dmg: 54, stun: 36, bstun: 16, kb: [980, -240], akb: [980, -280], wb: true, stop: 10, h: 'mid', fx: 'sblRulerBig', sfx: 'sblRulerBig', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'sblLinesFx'], [22, 'sblAlignFx'], [25, 'sblRulerFx']],
    script: sblFin(4, 24, SBL_GAP, 'hitMid'),
    cancel: ['X'], cw: [31, 50],
  },
  // ================= leve ↓ : o castelo =================
  LD2: {
    name: 'Rasura', s: 6, a: 3, r: 12,
    anim: [[0, 'sblCorner'], [3, { p: 'sblCornerW', gh: 0.2 }, 'o'], [6, { p: 'sblScrawl', gh: 0.5 }, 'snap'], [9, 'sblScrawl'], [15, 'sblCornerW', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [2, 380], [6, 0]],
    hits: [{ f: 6, n: 3, seg: SBL_ARM_B, pad: 30, dmg: 30, stun: 22, bstun: 13, kb: [140, 0], stop: 5, h: 'low', fx: 'sblLow', sfx: 'sblPencil' }],
    ev: [[3, 'sblStepFx'], [6, 'sblCornerBFx']],
  },
  LCD: {
    name: 'Castelo de Cartas', s: 3, a: 26, r: 24, multi: true,
    anim: [
      [0, 'sblScrawl'], [1, { p: 'sblCornerW', gh: 0.2 }, 'o'], [3, { p: 'sblCastleA', gh: 0.6 }, 'snap'], [8, 'sblCastleA'], [12, { p: 'sblCastleB', gh: 0.6 }, 'snap'], [18, { p: 'sblCastleB', hd: 8 }, 'sine'],
      [22, { p: 'sblCastleA', hF: [60, 20] }, 'o'], [25, { p: 'sblCastleC', gh: 1 }, 'snap'], [33, 'sblCastleC'], [42, 'sblCornerW', 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 240], [5, 0], [24, -160], [28, 0]],
    hits: [
      sblTap(3, 24, SBL_CARD_HIT, { box: SBL_BOX_LOW, h: 'low', fx: 'sblLow' }), sblTap(12, 24, SBL_CARD_HIT, { box: SBL_BOX_LOW, h: 'low', fx: 'sblLow' }),
      { f: 25, n: 4, box: [-10, -110, 220, 110], dmg: 54, stun: 36, bstun: 16, kb: [260, 0], akb: [240, -240], kd: true, stop: 10, h: 'low', fx: 'sblCastle', sfx: 'sblCollapse', big: 2, react: 'sblUnder' },
    ],
    noPush: [4, 26],
    ev: [[3, 'sblCastleAFx'], [12, 'sblCastleBFx'], [25, 'sblCastleCFx']],
    script: sblFin(4, 24, SBL_GAP + 6, 'hitLow'),
    cancel: ['X'], cw: [31, 50],
  },
  // ================= leve ↑ : a espiral =================
  LU2: {
    name: 'Grifo', s: 6, a: 4, r: 13,
    anim: [[0, 'sblLine'], [3, { p: 'sblLineW', gh: 0.2 }, 'o'], [6, { p: 'sblElbowUp', gh: 0.5 }, 'snap'], [10, 'sblElbowUp'], [16, 'sblJabEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 580], [7, 0]],
    // o cotovelo leva o corpo: a caixa cobre do quadril ao queixo e um passo à frente
    hits: [{ f: 6, n: 4, box: [6, -185, 92, 130], dmg: 32, stun: 23, bstun: 14, kb: [120, 0], akb: [80, -400], stop: 5, h: 'mid', fx: 'sblUp', sfx: 'sblSlash' }],
    ev: [[3, 'sblStepFx'], [6, 'sblUnderFx']],
  },
  LCU: {
    name: 'Carta no Alto', s: 3, a: 26, r: 24, multi: true,
    anim: [
      [0, 'sblElbowUp'], [1, { p: 'sblLineW', gh: 0.2 }, 'o'], [3, { p: 'sblLine', gh: 0.6 }, 'snap'], [6, { p: 'sblCrouch', gh: 0.2 }, 'o'], [9, { p: 'sblSpiral', turn: 0.5, gh: 0.7 }, 'o'], [14, { p: 'sblSpiral', turn: 2, gh: 0.7 }, 'l'],
      [19, { p: 'sblSpiral', turn: 3.5, gh: 0.7 }, 'l'], [22, { p: 'sblSpiral', turn: 4, hF: [30, 10], gh: 0.4 }, 'o'], [23, { p: 'sblSpiral', turn: 0, hF: [30, 10] }, 'h'], [25, { p: 'sblSpiralTop', gh: 1 }, 'snap'],
      [32, 'sblSpiralTop'], [40, 'sblFall', 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 240], [5, 0]],
    hits: [
      sblTap(3, 24, SBL_CARD_HIT), sblTap(14, 24, SBL_CARD_HIT, { box: [-120, -260, 240, 260] }),
      { f: 25, n: 4, box: [-60, -330, 220, 330], dmg: 54, stun: 40, bstun: 16, kb: [100, -1120], akb: [100, -1100], stop: 10, h: 'mid', fx: 'sblUpBig', sfx: 'sblSlashBig', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'sblUnderFx'], [8, 'sblSpiralFx'], [25, 'sblTopFx']],
    // ela sobe girando e ele sobe com ela, um palmo à frente
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, sblFoe(O), SBL_GAP, 520);
      if (!sblCanHold(F, O) || f < 4 || f > 24) return;
      if (f < 8) { sblPin(M, F, O, f, 4, 7, 'hitMid'); sblCarry(F, O, SBL_GAP, 0.4); return; }
      const u = Ease.sine((f - 7) / 17), y = -92 * u;
      sblGoTo(F, F.x, y);
      sblHoldAt(O, F.x + F.face * (SBL_GAP - 18 * u), y - 34 * u, 0.5, 'airHit');
    },
    cancel: ['X'], cw: [31, 50],
  },
  // ================= leve ← : a troca atrás do casaco =================
  LB2: {
    name: 'Corte do Baralho', s: 6, a: 4, r: 13,
    anim: [[0, 'sblPull'], [3, { p: 'sblPullW', gh: 0.2 }, 'o'], [6, { p: 'sblShuffleX', gh: 0.5 }, 'snap'], [10, { p: 'sblShuffleOut', gh: 0.3 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 510], [6, 0], [8, -200], [12, 0]],
    hits: [{ f: 6, n: 4, box: [10, -165, 100, 90], dmg: 32, stun: 22, bstun: 14, kb: [-160, 0], stop: 5, h: 'mid', fx: 'sblCut', sfx: 'sblShuffle' }],
    ev: [[3, 'sblStepFx'], [6, 'sblPullFx']],
  },
  LCB: {
    name: 'Página Trocada', s: 3, a: 28, r: 24, multi: true,
    anim: [
      [0, 'sblShuffleOut'], [1, { p: 'sblCoverW', gh: 0.2 }, 'o'], [3, { p: 'sblWrap', gh: 0.6 }, 'snap'], [8, { p: 'sblWrap', gh: 0.4 }, 'sine'], [13, { p: 'sblPageTurn', gh: 0.8 }, 'sine'], [18, { p: 'sblCoverW', gh: 0.6 }, 'sine'],
      [23, { p: 'sblEraseW', gh: 0.3 }, 'o'], [27, { p: 'sblUnwrap', gh: 1 }, 'snap'], [34, 'sblUnwrap'], [43, 'sblFlickEnd', 'o'], [55, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 260], [5, 0], [25, 0], [26, 300], [29, 0]],
    hits: [
      sblTap(3, 24, SBL_CARD_HIT, { fx: 'sblPage', sfx: 'sblPageHit' }), sblTap(14, 26, SBL_CARD_HIT, { box: [-140, -190, 280, 190] }),
      { f: 27, n: 4, box: SBL_BOX_FIN, dmg: 54, stun: 36, bstun: 16, kb: [880, -280], akb: [880, -320], stop: 10, h: 'mid', fx: 'sblSwap', sfx: 'sblSlashBig', big: 2 },
    ],
    noPush: [4, 28],
    ev: [[1, 'sblOpenFx'], [3, 'sblWrapFx'], [27, 'sblUnwrapFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, sblFoe(O), SBL_GAP - 20, 520);
      if (!sblCanHold(F, O)) return;
      sblPin(M, F, O, f, 4, 26, 'hitMid');
      sblCross(M, F, O, f, 6, 20, SBL_GAP, 0, true);
    },
    cancel: ['X'], cw: [33, 52],
  },
  // ================= chute parado : o giro inteiro =================
  K2: {
    name: 'Contratempo', s: 7, a: 4, r: 12,
    anim: [[0, 'sblKick'], [3, { p: 'sblCaseSpin', gh: 0.2 }, 'o'], [7, { p: 'sblCounter', gh: 0.5 }, 'snap'], [11, 'sblCounter'], [16, 'sblKickEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 480], [7, 0]],
    hits: [{ f: 7, n: 4, seg: SBL_LEG_B, pad: 30, dmg: 44, stun: 23, bstun: 15, kb: [300, 0], stop: 6, h: 'mid', fx: 'sblHeel', sfx: 'sblHeel' }],
    ev: [[3, 'sblStepFx'], [7, 'sblFootBFx']],
  },
  KC: {
    name: 'Caso Encerrado', s: 3, a: 24, r: 24, multi: true,
    anim: [
      [0, 'sblCounter'], [1, { p: 'sblCaretW', gh: 0.2 }, 'o'], [3, { p: 'sblKneeUp', gh: 0.6 }, 'snap'], [7, { p: 'sblCaseSpin', turn: 0.5, gh: 0.4 }, 'o'], [12, { p: 'sblCaseSpin', turn: 1.6, gh: 0.7 }, 'l'],
      [16, { p: 'sblDashW', turn: 2, gh: 0.3 }, 'o'], [17, { p: 'sblDashW', turn: 0 }, 'h'], [20, { p: 'sblDashW', hip: [-10, -85] }, 'sine'], [23, { p: 'sblDashK', gh: 1 }, 'snap'], [30, 'sblDashK'], [39, 'sblKickEnd', 'o'], [51, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 280], [14, 180], [20, 0], [22, 360], [26, 0]],
    hits: [
      sblTap(3, 26, SBL_HEEL_HIT), sblTap(12, 26, SBL_CARD_HIT, { fx: 'sblPage', sfx: 'sblPageHit' }),
      { f: 23, n: 4, box: SBL_BOX_FIN, dmg: 52, stun: 36, bstun: 16, kb: [840, -280], akb: [840, -320], stop: 10, h: 'mid', fx: 'sblHeelBig', sfx: 'sblHeelBig', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[3, 'sblFootFx'], [7, 'sblCaseFx'], [23, 'sblCloseFx']],
    script: sblFin(4, 22, SBL_GAP, 'hitMid'),
    cancel: ['X'], cw: [29, 48],
  },
  // ================= chute → : os dois pés =================
  KF2: {
    name: 'Reticências', s: 8, a: 4, r: 14,
    anim: [[0, 'sblDashK'], [2, { p: 'sblToe', hip: [4, -84], fF: [66, -50] }, 'o'], [4, { p: 'sblKickW', gh: 0.2 }, 'o'], [6, { p: 'sblToe', fF: [74, -58] }, 'o'], [8, { p: 'sblToe', gh: 0.6 }, 'snap'], [12, 'sblToe'], [19, 'sblKickEnd', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 420], [8, 0]],
    hits: [{ f: 8, n: 4, seg: SBL_LEG, pad: 32, dmg: 46, stun: 23, bstun: 15, kb: [280, 0], stop: 6, h: 'mid', fx: 'sblHeel', sfx: 'sblHeel' }],
    ev: [[2, 'sblDotsFx'], [8, 'sblFootFx']],
  },
  KCF: {
    name: 'Exclamação', s: 3, a: 28, r: 26, multi: true,
    anim: [
      [0, 'sblToe'], [1, { p: 'sblKickW', gh: 0.2 }, 'o'], [3, { p: 'sblToe', gh: 0.6 }, 'snap'], [7, { p: 'sblCaseSpin', gh: 0.3 }, 'o'], [11, { p: 'sblCounter', gh: 0.6 }, 'snap'], [16, { p: 'sblCrouch', gh: 0.2 }, 'o'],
      [22, { p: 'sblExclaimW', gh: 0.6 }, 'o'], [27, { p: 'sblExclaim', gh: 1 }, 'snap'], [34, 'sblExclaim'], [44, 'sblLand', 'io'], [57, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 280], [14, 200], [18, 0], [25, 420], [30, 0]],
    hits: [
      sblTap(3, 26, SBL_HEEL_HIT), sblTap(11, 26, SBL_HEEL_HIT),
      { f: 27, n: 4, box: [-10, -230, 230, 230], dmg: 56, stun: 36, bstun: 16, kb: [1000, -260], akb: [1000, -300], wb: true, stop: 10, h: 'mid', fx: 'sblHeelBig', sfx: 'sblHeelBig', big: 2 },
    ],
    noPush: [4, 28],
    ev: [[3, 'sblFootFx'], [11, 'sblFootBFx'], [18, 'sblCoatFx'], [27, 'sblExclaimFx']],
    script: sblFin(4, 26, SBL_GAP, 'hitMid'),
    cancel: ['X'], cw: [33, 54],
  },
  // ================= chute ↓ : a errata =================
  KD2: {
    name: 'Vírgula', s: 8, a: 5, r: 14,
    anim: [[0, 'sblMargin'], [3, { p: 'sblMarginW', gh: 0.2 }, 'o'], [8, { p: 'sblComma', gh: 0.5 }, 'snap'], [13, 'sblComma'], [20, 'sblMarginW', 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 420], [8, 0]],
    hits: [{ f: 8, n: 5, seg: SBL_LEG_B, pad: 30, dmg: 42, stun: 23, bstun: 14, kb: [160, 0], stop: 6, h: 'low', fx: 'sblLow', sfx: 'sblHeel' }],
    ev: [[3, 'sblStepFx'], [8, 'sblMarginFx']],
  },
  KCD: {
    name: 'Errata', s: 3, a: 26, r: 26, multi: true,
    anim: [
      [0, 'sblComma'], [1, { p: 'sblKickW', gh: 0.2 }, 'o'], [3, { p: 'sblErrA', gh: 0.7 }, 'snap'], [7, { p: 'sblCaseSpin', gh: 0.3 }, 'o'], [11, { p: 'sblErrB', gh: 0.7 }, 'snap'], [16, { p: 'sblKickW', gh: 0.2 }, 'o'],
      [21, { p: 'sblAxeUp', gh: 0.6 }, 'o'], [23, { p: 'sblAxeUp', hip: [-6, -92] }, 'sine'], [25, { p: 'sblAxe', gh: 1 }, 'snap'], [33, 'sblAxe'], [43, 'sblKickEnd', 'o'], [55, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 260], [14, 160], [20, 0], [24, 200], [27, 0]],
    hits: [
      sblTap(3, 24, SBL_HEEL_HIT, { fx: 'sblScratch' }), sblTap(11, 24, SBL_HEEL_HIT, { fx: 'sblScratch' }),
      { f: 25, n: 4, box: [-10, -210, 200, 210], dmg: 54, stun: 36, bstun: 16, kb: [180, 700], akb: [160, 860], gb: true, stop: 10, h: 'high', fx: 'sblHeelBig', sfx: 'sblHeelBig', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'sblErrAFx'], [11, 'sblErrBFx'], [20, 'sblCoatFx'], [25, 'sblAxeFx']],
    script: sblFin(4, 24, SBL_GAP, 'hitMid'),
    cancel: ['X'], cw: [31, 52],
  },
  // ================= chute ↑ : o fecho =================
  KU2: {
    name: 'Acento Agudo', s: 8, a: 5, r: 16,
    anim: [[0, 'sblCaret'], [3, { p: 'sblCaretW', gh: 0.2 }, 'o'], [8, { p: 'sblAcute', gh: 0.6 }, 'snap'], [13, 'sblAcute'], [20, 'sblKickEnd', 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [2, 480], [8, 0]],
    hits: [{ f: 8, n: 5, seg: SBL_LEG, pad: 34, dmg: 46, stun: 25, bstun: 15, kb: [100, 0], akb: [80, -420], stop: 6, h: 'mid', fx: 'sblUp', sfx: 'sblHeel' }],
    ev: [[3, 'sblStepFx'], [8, 'sblFootFx']],
  },
  KCU: {
    name: 'Fecho de Latão', s: 3, a: 26, r: 28, multi: true,
    anim: [
      [0, 'sblAcute'], [1, { p: 'sblCaretW', gh: 0.2 }, 'o'], [3, { p: 'sblKneeUp', gh: 0.6 }, 'snap'], [7, { p: 'sblCaretW', gh: 0.2 }, 'o'], [12, { p: 'sblCaret', gh: 0.6 }, 'snap'], [17, { p: 'sblClaspW', gh: 0.2 }, 'o'], [20, { p: 'sblClaspW', sq: 0.95 }, 'sine'],
      [24, { p: 'sblClasp', rot: -50, gh: 1 }, 'snap'], [32, { p: 'sblClasp', rot: -200, gh: 0.7 }, 'l'], [39, { p: 'sblRise', rot: -360, gh: 0.3 }, 'o'], [40, { p: 'sblRise', rot: 0 }, 'h'], [46, 'sblLand', 'o'], [57, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 260], [14, 160], [18, 0], [24, -160], [40, 0]],
    hits: [
      sblTap(3, 24, SBL_HEEL_HIT), sblTap(12, 26, SBL_HEEL_HIT, { fx: 'sblUp' }),
      { f: 24, n: 5, box: [-20, -310, 210, 310], dmg: 54, stun: 40, bstun: 16, kb: [140, -1100], akb: [140, -1080], stop: 10, h: 'mid', fx: 'sblClasp', sfx: 'sblClasp', big: 2 },
    ],
    noPush: [4, 24],
    ev: [[3, 'sblFootFx'], [12, 'sblFootFx'], [18, 'sblStepFx'], [24, 'sblClaspFx']],
    script(M, F, O, f) {
      if (f === 23) F.vy = -760;
      sblFinKcu(M, F, O, f);
    },
    cancel: ['X'], cw: [40, 54],
  },
  // ================= chute ← : o coice de costas =================
  KB2: {
    name: 'Parêntese', s: 8, a: 4, r: 14,
    anim: [[0, 'sblHalfIn'], [4, { p: 'sblKickW', gh: 0.2 }, 'o'], [8, { p: 'sblHug', gh: 0.5 }, 'snap'], [12, { p: 'sblHug', fF: [52, -30] }, 'o'], [19, 'sblKickEnd', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 580], [8, 0]],
    hits: [{ f: 8, n: 4, seg: SBL_LEG, pad: 32, dmg: 44, stun: 24, bstun: 15, kb: [-130, 0], stop: 6, h: 'low', fx: 'sblHeel', sfx: 'sblHeel' }],
    ev: [[4, 'sblStepFx'], [8, 'sblParenFx']],
  },
  KCB: {
    name: 'Fora do Texto', s: 3, a: 28, r: 26, multi: true,
    anim: [
      [0, 'sblHug'], [1, { p: 'sblKickW', gh: 0.2 }, 'o'], [3, { p: 'sblKick', gh: 0.6 }, 'snap'], [6, { p: 'sblCrouch', gh: 0.2 }, 'o'], [9, { p: 'sblRise', gh: 0.7 }, 'o'], [14, { p: 'sblTable', gh: 0.8 }, 'sine'], [19, { p: 'sblLand', gh: 0.2 }, 'o'],
      [23, { p: 'sblOutW', gh: 0.3 }, 'o'], [27, { p: 'sblOut', gh: 1 }, 'snap'], [35, 'sblOut'], [44, 'sblOutW', 'o'], [57, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 260], [5, 0], [25, 0], [26, -240], [29, 0]],
    hits: [
      sblTap(3, 24, SBL_HEEL_HIT), sblTap(14, 26, SBL_HEEL_HIT, { box: [-130, -120, 260, 270], h: 'high' }),
      { f: 27, n: 4, box: [-240, -200, 260, 200], dmg: 56, stun: 36, bstun: 16, kb: [1020, -260], akb: [1020, -300], stop: 10, h: 'mid', fx: 'sblHeelBig', sfx: 'sblHeelBig', big: 2 },
    ],
    noPush: [4, 28],
    ev: [[3, 'sblFootFx'], [6, 'sblStepFx'], [27, 'sblOutFx']],
    // passa por cima, cai de costas para ele e não se vira
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, sblFoe(O), SBL_GAP, 520);
      if (!sblCanHold(F, O)) return;
      sblPin(M, F, O, f, 4, 26, 'hitMid');
      sblCross(M, F, O, f, 8, 20, 88, 175, false);
    },
    cancel: ['X'], cw: [33, 54],
  },
});
const sblFinKcu = sblFin(4, 23, SBL_GAP, 'hitMid');
