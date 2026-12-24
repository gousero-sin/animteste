// Micélia — golpes com direção (leve e chute para → ↑ ↓ ←) e a etapa 2 de cada sequência. O corpo que cresce devagar e
// chega antes: os dedos que se alongam em fio, o broto que abre no queixo, a palma que rasteja na terra, o véu que recua
// e chicoteia; a passada rente, o anel da saia, a volta de costas com a barra de prateleiras. Na etapa 2, o outro lado do
// corpo completa o que o primeiro começou. Os combos fluidos estão em micelia-combos.js.
'use strict';

Object.assign(MCL_DEF.poses, mclPoses({
  // dedos de hifa: o corpo fica, o braço vai longe com os fios (o desenho alonga os dedos)
  mclHyphaW: { hip: [-10, -76], ln: -6, hd: 4, hF: [6, -22], hB: [10, 18], fF: [30, 0], fB: [-40, 0], aux: 0 },
  mclHypha: { hip: [8, -74], ln: 20, hd: -8, hF: [64, -8], hB: [-30, 16], fF: [50, 0], fB: [-36, 0], aux: 0.8 },
  mclHypha2: { hip: [14, -72], ln: 26, hd: -10, hF: [8, 22], hB: [64, -4], fF: [54, 0], fB: [-34, -4], aux: 0.8 },
  mclHyphaEnd: { hip: [4, -76], ln: 10, hd: -4, hF: [44, 2], hB: [-20, 22], fF: [44, 0], fB: [-34, 0] },
  // broto de dedos: a mão fechada sobe colada ao corpo e abre no queixo
  mclBudUpW: { hip: [-4, -60], ln: 20, hd: 6, hF: [16, 30], hB: [-16, 26], fF: [34, 0], fB: [-34, 0], aux: 0, pl: 0.5 },
  mclBudUp: { hip: [6, -88], ln: -2, hd: -14, hF: [40, -48], hB: [-24, 24], fF: [36, 0], fB: [-28, -2], aux: 0.9 },
  mclBudUp2: { hip: [10, -88], ln: 4, hd: -16, hF: [-10, 26], hB: [44, -46], fF: [40, 0], fB: [-28, -4], aux: 0.9 },
  // toque no húmus: um joelho desce e a palma rasteja pela terra
  mclCrawlW: { hip: [-6, -48], ln: 30, hd: 0, hF: [20, 32], hB: [-20, 28], fF: [34, 0], fB: [-38, 0], pl: 0.4 },
  mclCrawl: { hip: [6, -40], ln: 50, hd: -14, hF: [58, 24], hB: [-20, 30], fF: [46, 0], fB: [-40, -4], pl: 0.6 },
  mclCrawl2: { hip: [10, -40], ln: 54, hd: -14, hF: [6, 40], hB: [58, 22], fF: [48, 0], fB: [-38, -4], pl: 0.6 },
  // véu que recua: gira o tronco para trás e a borda do véu estala à frente
  mclVeilW: { hip: [-6, -76], ln: 12, hd: 2, hF: [-10, 14], hB: [16, -20], fF: [30, 0], fB: [-36, 0] },
  mclVeil: { hip: [-10, -76], ln: -12, hd: 6, hF: [58, -28], hB: [-30, 14], fF: [28, 0], fB: [-52, 0], aux: 0.7, pl: -0.4 },
  mclVeilEnd: { hip: [-14, -76], ln: -4, hd: 4, hF: [38, -6], hB: [-22, 22], fF: [28, 0], fB: [-48, 0] },
  mclVeilPull: { hip: [-8, -70], ln: -14, hd: 8, hF: [18, 8], hB: [42, -4], fF: [40, 0], fB: [-42, 0], aux: 0.5 },
  // passada rente: o pé quase no chão, o corpo baixo e a saia que vem atrás
  mclLongW: { hip: [-10, -72], ln: 12, hd: -2, hF: [26, 12], hB: [-26, 14], fF: [14, -14], fB: [-40, 0] },
  mclLong: { hip: [16, -68], ln: -10, hd: 2, hF: [30, 0], hB: [-40, 2], fF: [96, -26], fB: [-34, 0], aux: 0.6 },
  mclLong2: { hip: [20, -70], ln: -12, hd: 2, hF: [34, 6], hB: [-36, -4], fF: [-20, 0], fB: [98, -34], aux: 0.6 },
  mclLongEnd: { hip: [16, -72], ln: 2, hd: 0, hF: [30, 10], hB: [-30, 14], fF: [64, -8], fB: [-30, 0] },
  // anel da saia: o pé sobe por fora em arco, os braços abrem para o outro lado
  mclRingW: { hip: [-4, -78], ln: 10, hd: -2, hF: [30, 14], hB: [-14, 22], fF: [10, -26], fB: [-30, 0] },
  mclRing: { hip: [4, -84], ln: -22, hd: 8, hF: [-6, -34], hB: [-46, -12], fF: [64, -104], fB: [-22, 0], aux: 1 },
  mclRingEnd: { hip: [6, -80], ln: -8, hd: 4, hF: [24, 0], hB: [-34, 6], fF: [58, -34], fB: [-24, 0] },
  mclKneeStem: { hip: [6, -90], ln: 0, hd: -6, hF: [18, 32], hB: [-20, 30], fF: [36, -66], fB: [-20, 0], aux: 0.6 },
  // volta da saia: com o giro em 1 o corpo está de costas e espelhado: o pé que vai para trás na pose chega à frente
  mclTurnW: { hip: [-4, -70], ln: 18, hd: 6, hF: [12, 24], hB: [-8, 28], fF: [18, 0], fB: [-30, 0] },
  mclTurn: { hip: [-6, -74], ln: 24, hd: 10, hF: [32, 6], hB: [18, 16], fF: [-88, -40], fB: [26, 0], aux: 1 },
  mclTurnEnd: { hip: [-4, -76], ln: 6, hd: 4, hF: [28, 12], hB: [-20, 20], fF: [-40, -10], fB: [28, 0] },
  mclHeelB: { hip: [12, -80], ln: -16, hd: 4, hF: [28, 2], hB: [-36, 8], fF: [-16, 0], fB: [88, -42], aux: 0.6 },
}));

Object.assign(MOVES.micelia, {
  // ================= leve com direção =================
  LF: {
    name: 'Dedos de Hifa', s: 8, a: 3, r: 13,
    anim: [[0, 'ready'], [4, 'mclHyphaW', 'o'], [8, { p: 'mclHypha', gh: 0.4 }, 'snap'], [11, 'mclHypha'], [16, 'mclHyphaEnd', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [5, 0], [8, 420], [11, 0]],
    hits: [{ f: 8, n: 3, box: [14, -146, 142, 56], dmg: 40, stun: 20, bstun: 12, kb: [200, 0], stop: 5, h: 'mid', fx: 'mclThread', sfx: 'mclThread' }],
    ev: [[4, 'mclPushFx'], [8, 'mclHyphaFx']],
    cancel: ['S', 'X'], cw: [8, 19],
  },
  LU: {
    name: 'Broto de Dedos', s: 6, a: 4, r: 13,
    anim: [[0, 'ready'], [3, 'mclBudUpW', 'o'], [6, { p: 'mclBudUp', gh: 0.5 }, 'snap'], [10, 'mclBudUp'], [15, { p: 'mclTouchEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 4, seg: MCL_ARM_F, pad: 20, dmg: 36, stun: 20, bstun: 11, kb: [150, 0], akb: [130, -420], stop: 5, h: 'mid', fx: 'mclPalm', sfx: 'mclPop' }],
    ev: [[6, 'mclBudFx']],
    cancel: ['S', 'X'], cw: [6, 18],
  },
  LD: {
    name: 'Toque no Húmus', s: 6, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'mclCrawlW', 'o'], [6, { p: 'mclCrawl', gh: 0.4 }, 'snap'], [9, 'mclCrawl'], [13, 'mclCrawlW', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 100], [7, 0]],
    hits: [{ f: 6, n: 3, box: [8, -58, 108, 58], dmg: 32, stun: 18, bstun: 11, kb: [170, 0], stop: 5, h: 'low', fx: 'mclRootHit', sfx: 'mclPalm' }],
    ev: [[6, 'mclCrawlFx']],
    cancel: ['S', 'X'], cw: [6, 16],
  },
  LB: {
    name: 'Véu que Recua', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'mclVeilW', 'o'], [7, { p: 'mclVeil', gh: 0.4 }, 'snap'], [10, 'mclVeil'], [15, 'mclVeilEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [7, 0], [8, -680], [12, -240], [14, 0]],
    hits: [{ f: 7, n: 3, box: [0, -160, 124, 92], dmg: 38, stun: 20, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'mclVeil', sfx: 'mclVeil' }],
    ev: [[7, 'mclVeilFx']],
    cancel: ['S', 'X'], cw: [7, 19],
  },
  // ================= chute com direção =================
  KF: {
    name: 'Passada Rente', s: 9, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'mclLongW', 'o'], [9, { p: 'mclLong', gh: 0.5 }, 'snap'], [13, 'mclLong'], [18, { p: 'mclLongEnd', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [4, 520], [9, 80], [11, 0]],
    hits: [{ f: 9, n: 4, seg: MCL_LEG_HIP_F, pad: 26, dmg: 56, stun: 21, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'mclRootHit', sfx: 'mclKick' }],
    ev: [[4, 'mclPushFx'], [9, 'mclFootFx']],
    cancel: ['S', 'X'], cw: [9, 20],
  },
  KU: {
    name: 'Anel da Saia', s: 8, a: 5, r: 15,
    anim: [[0, 'ready'], [4, 'mclRingW', 'o'], [8, { p: 'mclRing', gh: 0.6 }, 'snap'], [13, 'mclRing'], [18, { p: 'mclRingEnd', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 380], [8, 0]],
    hits: [{ f: 8, n: 5, seg: MCL_LEG_HIP_F, pad: 24, dmg: 54, stun: 22, bstun: 13, kb: [170, 0], akb: [140, -460], stop: 6, h: 'mid', fx: 'mclEdge', sfx: 'mclSkirt' }],
    ev: [[8, 'mclRingFx']],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  KB: {
    name: 'Volta da Saia', s: 10, a: 3, r: 16,
    anim: [[0, 'ready'], [5, { p: 'mclTurnW', turn: 0.6 }, 'o'], [10, { p: 'mclTurn', turn: 1, gh: 0.6 }, 'snap'], [13, { p: 'mclTurn', turn: 1 }], [20, { p: 'mclTurnEnd', turn: 1.6, gh: 0 }, 'o'], [28, { p: 'ready', turn: 2 }, 'sine'], [29, { p: 'ready', turn: 0 }, 'h']],
    vel: [[0, 0], [5, 220], [10, 360], [13, 0]],
    hits: [{ f: 10, n: 3, seg: MCL_LEG_HIP_F, pad: 30, dmg: 60, stun: 22, bstun: 14, kb: [560, 0], stop: 8, h: 'mid', fx: 'mclEdge', sfx: 'mclWood', big: 1 }],
    ev: [[5, 'mclPushFx'], [10, 'mclSkirtFx']],
    cancel: ['S', 'X'], cw: [10, 22],
  },
  // ================= etapa 2 =================
  LF2: {
    name: 'Segunda Hifa', s: 5, a: 3, r: 12,
    anim: [[0, 'mclHypha'], [2, { p: 'mclHyphaW', gh: 0.2 }, 'o'], [5, { p: 'mclHypha2', gh: 0.4 }, 'snap'], [8, 'mclHypha2'], [12, 'mclHyphaEnd', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [6, 0]],
    hits: [{ f: 5, n: 3, box: [8, -146, 140, 60], dmg: 30, stun: 22, bstun: 12, kb: [170, 0], stop: 5, h: 'mid', fx: 'mclThread', sfx: 'mclThread' }],
    ev: [[5, 'mclHyphaFx']],
  },
  LU2: {
    name: 'Broto Dobrado', s: 5, a: 3, r: 12,
    anim: [[0, 'mclBudUp'], [2, { p: 'mclBudUpW', gh: 0.2 }, 'o'], [5, { p: 'mclBudUp2', gh: 0.5 }, 'snap'], [8, 'mclBudUp2'], [12, { p: 'mclTouchEnd', gh: 0 }, 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [6, 0]],
    hits: [{ f: 5, n: 3, seg: MCL_ARM_B, pad: 22, dmg: 30, stun: 22, bstun: 12, kb: [140, 0], akb: [120, -360], stop: 5, h: 'mid', fx: 'mclPalm', sfx: 'mclPop' }],
    ev: [[5, 'mclBudFx']],
  },
  LD2: {
    name: 'Húmus Revirado', s: 5, a: 3, r: 12,
    anim: [[0, 'mclCrawl'], [2, { p: 'mclCrawlW', gh: 0.2 }, 'o'], [5, { p: 'mclCrawl2', gh: 0.4 }, 'snap'], [8, 'mclCrawl2'], [12, 'mclCrawlW', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [6, 0]],
    hits: [{ f: 5, n: 3, box: [8, -62, 112, 62], dmg: 28, stun: 22, bstun: 11, kb: [150, 0], stop: 5, h: 'low', fx: 'mclRootHit', sfx: 'mclPalm' }],
    ev: [[5, 'mclCrawlFx']],
  },
  LB2: {
    name: 'Véu que Puxa', s: 6, a: 3, r: 12,
    anim: [[0, 'mclVeilEnd'], [3, { p: 'mclVeil', gh: 0.2 }, 'o'], [6, { p: 'mclVeilPull', gh: 0.5 }, 'snap'], [9, 'mclVeilPull'], [13, 'mclVeilEnd', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [7, 0]],
    hits: [{ f: 6, n: 3, box: [0, -156, 128, 104], dmg: 30, stun: 22, bstun: 12, kb: [-70, 0], stop: 5, h: 'mid', fx: 'mclVeil', sfx: 'mclVeil' }],
    ev: [[6, 'mclVeilFx']],
  },
  K2: {
    name: 'Calcanhar de Raiz', s: 6, a: 3, r: 13,
    anim: [[0, 'mclFoot'], [3, { p: 'mclFootW', gh: 0.2 }, 'o'], [6, { p: 'mclHeelB', gh: 0.5 }, 'snap'], [9, 'mclHeelB'], [14, { p: 'mclFootEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 3, seg: MCL_LEG_HIP_B, pad: 20, dmg: 38, stun: 22, bstun: 12, kb: [210, 0], stop: 6, h: 'mid', fx: 'mclRootHit', sfx: 'mclKick' }],
    ev: [[6, 'mclFootFx']],
  },
  KF2: {
    name: 'Passada Dobrada', s: 7, a: 3, r: 13,
    anim: [[0, 'mclLong'], [3, { p: 'mclLongW', gh: 0.2 }, 'o'], [7, { p: 'mclLong2', gh: 0.5 }, 'snap'], [10, 'mclLong2'], [15, { p: 'mclLongEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 420], [8, 0]],
    hits: [{ f: 7, n: 3, seg: MCL_LEG_HIP_B, pad: 22, dmg: 40, stun: 22, bstun: 12, kb: [200, 0], stop: 6, h: 'mid', fx: 'mclRootHit', sfx: 'mclKick' }],
    ev: [[7, 'mclFootFx']],
  },
  KD2: {
    name: 'Segunda Ceifa', s: 7, a: 3, r: 13,
    anim: [[0, 'mclReap'], [3, { p: 'mclReapW', gh: 0.2 }, 'o'], [7, { p: 'mclReap', fF: [-20, 0], fB: [98, -4], gh: 0.5 }, 'snap'], [10, { p: 'mclReap', fF: [-20, 0], fB: [98, -4] }], [15, 'mclReapW', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [7, 0]],
    hits: [{ f: 7, n: 3, seg: MCL_LEG_HIP_B, pad: 22, dmg: 36, stun: 22, bstun: 12, kb: [160, 0], stop: 6, h: 'low', fx: 'mclRootHit', sfx: 'mclSweep' }],
    ev: [[7, 'mclSweepFx']],
  },
  KU2: {
    name: 'Joelho de Estipe', s: 6, a: 3, r: 13,
    anim: [[0, 'mclRing'], [3, { p: 'mclRingW', gh: 0.2 }, 'o'], [6, { p: 'mclKneeStem', gh: 0.6 }, 'snap'], [9, 'mclKneeStem'], [14, { p: 'mclRingEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [7, 0]],
    hits: [{ f: 6, n: 3, seg: MCL_KNEE_F, pad: 28, dmg: 40, stun: 22, bstun: 12, kb: [140, 0], akb: [120, -380], stop: 6, h: 'mid', fx: 'mclCap', sfx: 'mclKick' }],
    ev: [[6, 'mclFootFx']],
  },
  KB2: {
    name: 'Barra da Saia', s: 7, a: 3, r: 13,
    anim: [[0, { p: 'mclTurnEnd', turn: 0 }], [3, { p: 'mclHipW', gh: 0.2 }, 'o'], [7, { p: 'mclHip', gh: 0.5 }, 'snap'], [10, 'mclHip'], [15, { p: 'mclHipEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [8, 0]],
    hits: [{ f: 7, n: 3, box: [0, -120, 112, 112], dmg: 40, stun: 22, bstun: 12, kb: [180, 0], stop: 6, h: 'mid', fx: 'mclEdge', sfx: 'mclWood' }],
    ev: [[7, 'mclSkirtFx']],
  },
});
