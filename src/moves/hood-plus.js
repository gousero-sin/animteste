// Chapeuzinho Verde — golpes por direção, aéreos de ↓ e o combo neutro. As fontes são as artes do guia: as pedras de
// meia-lua da trilha (→ leve), os vagalumes (↑ leve), os cogumelos (↓ leve), o capuz (← leve), as botas de cadarço
// (chutes) e, no ar, a pena de coruja, a meia-lua e a bota no musgo.
//   → leve   Pedra da Trilha      pisa uma pedra de meia-lua que acende e bate duas vezes com a palma
//   ↑ leve   Vagalumes            os vagalumes sobem da palma
//   ↓ leve   Toque de Cogumelo    agacha e toca a canela: um cogumelo brota (baixo)
//   ← leve   Volta do Capuz       gira o capuz e bate de lado
//   → chute  Bota no Riacho       passo largo e a bota sai reta
//   ↑ chute  Calcanhar à Lua      o calcanhar sobe e lança
//   ← chute  Coice de Bota        de costas, a bota sai como coice
//   no ar ↓  Pena de Coruja · Meia-Lua ao Chão (cai com a meia-lua, quica) · Bota no Musgo (pisão que quica)
//   LC       Receita da Avó       três ervas, a colher no caldeirão e a bolha verde que estoura
'use strict';

Object.assign(HOOD_DEF.poses, chvPoses({
  // pedra da trilha: o passo à frente e a palma
  chvStoneW: { hip: [-6, -80], ln: 4, hd: -6, hF: [16, 4], hB: [-24, 18], fF: [20, -14], fB: [-24, 0], pl: 10, pa: -60 },
  chvStone: { hip: [24, -76], ln: 22, hd: -10, hF: [56, -6], hB: [-36, 10], fF: [60, 0], fB: [-26, -4], pl: 26, pa: 0, aux: 2, glow: 0.6 },
  chvStone2: { hip: [30, -76], ln: 22, hd: -10, hF: [-4, 14], hB: [56, -10], fF: [64, 0], fB: [-26, -4], glow: 0.6, aux: 4 },
  // vagalumes: a palma sobe aberta, de baixo para cima
  chvFlyW: { hip: [-4, -62], ln: 20, hd: -4, hF: [24, 30], hB: [-26, 20], fF: [32, 0], fB: [-34, 0], pl: 10, pa: 80, aux: 0 },
  chvFly: { hip: [8, -86], ln: -6, hd: -20, hF: [42, -42], hB: [-28, 4], fF: [36, 0], fB: [-24, -6], pl: 30, pa: -80, aux: 0, glow: 0.8 },
  // cogumelo: agacha e toca a canela do rival
  chvShroomW: { hip: [-6, -56], ln: 24, hd: -6, hF: [-4, 30], hB: [22, 12], fF: [34, 0], fB: [-38, 0] },
  chvShroom: { hip: [16, -44], ln: 42, hd: -14, hF: [50, 40], hB: [-28, 10], fF: [58, 0], fB: [-44, 0], pl: 14, pa: 60, aux: 1, glow: 0.4 },
  chvShroom2: { hip: [18, -44], ln: 42, hd: -14, hF: [-18, 28], hB: [48, 42], fF: [60, 0], fB: [-44, 0], glow: 0.4 },
  // volta do capuz: gira o corpo e o capuz bate
  chvTurnW: { hip: [-6, -80], ln: 4, hd: -6, hF: [-12, -6], hB: [24, 4], fF: [24, 0], fB: [-26, 0] },
  chvTurn: { hip: [14, -80], ln: 18, hd: -16, hF: [54, -14], hB: [-30, 12], fF: [40, 0], fB: [-26, -4], glow: 0.4 },
  chvTurnBack: { hip: [-18, -80], ln: -8, hd: 4, hF: [30, -4], hB: [-34, -12], fF: [16, 0], fB: [-40, -8] },
  // bota no riacho: passo largo e a bota reta
  chvStepKickW: { hip: [-8, -80], ln: 12, hd: -4, hF: [26, 6], hB: [-30, 0], fF: [24, -28], fB: [-22, 0] },
  chvStepKick: { hip: [12, -84], ln: -18, hd: 0, hF: [22, 4], hB: [-38, -4], fF: [86, -40], fB: [-26, 0] },
  chvStepKick2: { hip: [18, -84], ln: -18, hd: 0, hF: [-20, 4], hB: [30, -8], fF: [-24, 0], fB: [86, -48] },
  // calcanhar à lua: o calcanhar sobe por cima
  chvHeelUpW: { hip: [-4, -58], ln: 22, hd: -6, hF: [30, 22], hB: [-30, 16], fF: [34, 0], fB: [-38, 0] },
  chvHeelUp: { hip: [10, -92], ln: -16, hd: -18, hF: [40, -34], hB: [-30, -6], fF: [56, -132], fB: [-10, 0], glow: 0.4 },
  chvHeelTop: { hip: [6, -94], ln: -20, hd: -22, hF: [30, -46], hB: [-30, -18], fF: [30, -150], fB: [-14, -6] },
  chvHeelUp2: { hip: [0, -94], ln: -24, hd: -12, hF: [10, -20], hB: [-30, 10], fF: [-10, -20], fB: [62, -90] },
  // coice de bota (de costas sob turn 1: o pé de trás aponta para o rival)
  chvMuleW: { hip: [-4, -82], ln: 18, hd: 4, hF: [24, 10], hB: [-30, 6], fF: [30, 0], fB: [-20, -30] },
  chvMule: { hip: [6, -84], ln: 36, hd: 12, hF: [22, 30], hB: [-4, 32], fF: [26, 0], fB: [-96, -60] },
  chvMule2: { hip: [6, -88], ln: 28, hd: 10, hF: [14, 12], hB: [-14, 18], fF: [24, 0], fB: [-96, -76] },
  // no ar ↓
  chvFeatherW: { hip: [0, -90], ln: -6, hd: -2, hF: [20, -40], hB: [-28, 0], fF: [22, -40], fB: [-12, -22], pl: 10, pa: -80 },
  chvFeather: { hip: [0, -88], ln: 26, hd: -14, hF: [44, 34], hB: [-30, 0], fF: [24, -36], fB: [-14, -16], pl: 26, pa: 60, glow: 0.6 },
  chvMoonDropW: { hip: [0, -94], ln: -22, hd: 12, hF: [28, -46], hB: [-24, -40], fF: [16, -40], fB: [-16, -30], pl: 16, pa: -90, aux: 2 },
  chvMoonDrop: { hip: [0, -84], ln: 44, hd: -18, hF: [52, 26], hB: [-26, 24], fF: [-30, -40], fB: [-44, -26], pl: 46, pa: 70, aux: 2, glow: 1 },
  chvStompW: { hip: [0, -92], ln: 6, hd: -6, hF: [28, -24], hB: [-26, -6], fF: [20, -54], fB: [-12, -36] },
  chvStomp: { hip: [0, -90], ln: -10, hd: 4, hF: [24, -20], hB: [-30, -6], fF: [56, -6], fB: [-14, -40] },
  // receita da avó: as ervas jogadas por uma mão de cada vez, a colher no caldeirão e a bolha
  chvHerbA: { hip: [10, -80], ln: 12, hd: -8, hF: [54, -16], hB: [-26, 14], fF: [40, 0], fB: [-22, -2], pl: 20, pa: -30, aux: 4, glow: 0.5 },
  chvHerbB: { hip: [12, -80], ln: 14, hd: -8, hF: [-6, 16], hB: [54, -14], fF: [42, 0], fB: [-22, -2], glow: 0.5 },
  chvStir: { hip: [4, -76], ln: 18, hd: 6, hF: [40, 16], hB: [30, 20], fF: [36, 0], fB: [-26, 0], pl: 18, pa: 90, aux: 0, glow: 0.6 },
  chvStir2: { hip: [4, -76], ln: 18, hd: 6, hF: [26, 26], hB: [40, 12], fF: [36, 0], fB: [-26, 0], pl: 18, pa: 90, aux: 0, glow: 0.8 },
  chvPop: { hip: [16, -80], ln: 10, hd: -12, hF: [56, -20], hB: [46, -26], fF: [46, 0], fB: [-26, -2], pl: 40, pa: -20, aux: 0, glow: 1 },
}));

Object.assign(MOVES.hood, {
  LF: {
    name: 'Pedra da Trilha', s: 6, a: 7, r: 12,
    anim: [[0, 'ready'], [3, 'chvStoneW', 'o'], [6, { p: 'chvStone', gh: 0.5 }, 'snap'], [8, 'chvStone'], [10, { p: 'chvStone2', gh: 0.4 }, 'snap'], [13, 'chvStone2'], [18, 'chvPalmEnd', 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 520], [8, 200], [12, 0]],
    hits: [
      { f: 6, n: 3, seg: [CHV_HAND, CHV_SPELL], pad: 20, dmg: 16, stun: 20, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'chvMoon', sfx: 'chvLeaf' },
      { f: 10, n: 3, seg: CHV_BACKH, pad: 22, dmg: 16, stun: 20, bstun: 11, kb: [180, 0], stop: 4, h: 'mid', fx: 'chvLily', sfx: 'chvLily' },
    ],
    ev: [[3, 'chvStoneFx'], [6, 'chvBladeFx']],
  },
  LU: {
    name: 'Vagalumes', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'chvFlyW', 'o'], [6, { p: 'chvFly', gh: 0.5 }, 'snap'], [10, 'chvFly'], [14, { p: 'chvFly', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [7, 0]],
    hits: [{ f: 6, n: 4, seg: [CHV_HAND, CHV_SPELL], pad: 22, dmg: 26, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -620], stop: 4, h: 'high', fx: 'chvStar', sfx: 'chvLeaf' }],
    ev: [[6, 'chvFirefly']],
  },
  LD: {
    name: 'Toque de Cogumelo', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'chvShroomW', 'o'], [6, { p: 'chvShroom', gh: 0.5 }, 'snap'], [9, 'chvShroom'], [15, 'chvShroomW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [7, 0]],
    hits: [{ f: 6, n: 3, seg: [CHV_HAND, CHV_SPELL], pad: 22, dmg: 24, stun: 18, bstun: 11, kb: [150, 0], stop: 4, h: 'low', fx: 'chvLeaf', sfx: 'chvLeaf' }],
    ev: [[6, 'chvShroomFx']],
  },
  LB: {
    name: 'Volta do Capuz', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'chvTurnW', 'o'], [5, { p: 'chvTurn', gh: 0.6 }, 'snap'], [9, { p: 'chvTurn', gh: 0.2 }], [14, { p: 'chvTurnBack', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [5, 100], [6, -80], [9, -420], [14, -100], [17, 0]],
    hits: [{ f: 5, n: 4, seg: CHV_HAND, pad: 22, dmg: 28, stun: 18, bstun: 12, kb: [260, 0], stop: 4, h: 'high', fx: 'chvLeaf', sfx: 'chvLeaf' }],
    ev: [[5, 'chvCapeSwirl']],
  },
  KF: {
    name: 'Bota no Riacho', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'chvStepKickW', 'o'], [7, { p: 'chvStepKick', gh: 0.6 }, 'snap'], [13, { p: 'chvStepKick', gh: 0.2 }], [21, { p: 'chvBootEnd', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 120], [6, 560], [12, 200], [16, 0]],
    hits: [{ f: 7, n: 6, seg: CHV_LEG_HIP, pad: 20, dmg: 36, stun: 24, bstun: 14, kb: [460, 0], stop: 6, h: 'mid', fx: 'chvLeaf', sfx: 'chvBoot', big: 1 }],
    ev: [[3, 'chvStoneFx'], [7, 'chvBootArc']],
  },
  KU: {
    name: 'Calcanhar à Lua', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'chvHeelUpW', 'o'], [8, { p: 'chvHeelUp', gh: 0.6 }, 'snap'], [12, { p: 'chvHeelTop', gh: 0.3 }], [20, { p: 'chvFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [8, 60]],
    impulse: [[8, -700, 60]],
    hits: [{ f: 8, n: 5, seg: CHV_LEG_HIP, pad: 22, dmg: 38, stun: 30, kb: [60, -1080], akb: [60, -1040], stop: 6, h: 'mid', fx: 'chvMoon', sfx: 'chvBoot', big: 1 }],
    ev: [[4, 'chvGroundTouch'], [8, 'chvHeelMoon']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice de Bota', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'chvMuleW', turn: 0.5 }, 'i2'], [9, { p: 'chvMule', turn: 1, gh: 0.6 }, 'snap'], [14, { p: 'chvMule', turn: 1.15, gh: 0.2 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 150], [9, 40], [11, 0]],
    hits: [{ f: 9, n: 5, seg: CHV_HEEL_HIP, pad: 22, dmg: 42, stun: 24, bstun: 15, kb: [360, 0], stop: 6, h: 'high', fx: 'chvLeaf', sfx: 'chvBoot', big: 1 }],
    ev: [[5, 'chvCapeSwirl'], [9, 'chvBootArc']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Pena de Coruja', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'chvFall'], [3, 'chvFeatherW', 'o'], [5, { p: 'chvFeather', gh: 0.5 }, 'snap'], [9, 'chvFeather'], [20, 'chvFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: [CHV_HAND, CHV_SPELL], pad: 22, dmg: 26, stun: 18, kb: [140, -100], akb: [140, 300], stop: 4, h: 'high', fx: 'chvLeaf', sfx: 'chvLeaf' }],
    ev: [[5, 'chvFeatherFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JHD: {
    name: 'Meia-Lua ao Chão', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'chvFall'], [5, { p: 'chvMoonDropW', gh: 0.3 }, 'o'], [8, { p: 'chvMoonDrop', gh: 1 }, 'snap'], [22, { p: 'chvMoonDrop', gh: 0.5 }], [34, { p: 'chvFall', gh: 0 }, 'sine']],
    impulse: [[8, 1500, 120]],
    hits: [{ f: 8, n: 14, seg: [CHV_HAND, CHV_SPELL], pad: 26, dmg: 40, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1050], gb: true, stop: 8, h: 'high', fx: 'chvMoon', sfx: 'chvBlade', big: 1 }],
    ev: [[5, 'chvMoonGather'], [8, 'chvBladeFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'chvLandRing', o: { r: 80 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Bota no Musgo', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'chvFall'], [4, { p: 'chvStompW' }, 'o'], [6, { p: 'chvStomp', gh: 0.6 }, 'snap'], [22, { p: 'chvStomp', gh: 0.3 }], [32, 'chvFall', 'sine']],
    impulse: [[6, 1100, 820]],
    hitBounce: [240, 760],
    hits: [{ f: 6, n: 16, seg: CHV_LEG, pad: 22, dmg: 34, stun: 22, bstun: 14, kb: [280, -160], akb: [240, 600], stop: 5, h: 'high', fx: 'chvLeaf', sfx: 'chvBoot' }],
    ev: [[6, 'chvBootArc']],
  },
  // ---------- combo fluido neutro: Receita da Avó ----------
  // três ervas jogadas (lavanda, folha, lírio), a colher que mexe o ar como caldeirão e a bolha verde que estoura nele
  LC: {
    name: 'Receita da Avó', s: 3, a: 22, r: 24, multi: true,
    anim: [
      [0, 'chvLilyHit'], [1, { p: 'chvHerbB', gh: 0.2 }, 'o'], [3, { p: 'chvHerbA', gh: 0.6 }, 'snap'], [6, 'chvHerbA'],
      [8, { p: 'chvHerbA', hF: [20, 4] }, 'o'], [9, { p: 'chvHerbB', gh: 0.6 }, 'snap'], [12, 'chvHerbB'],
      [14, { p: 'chvHerbA', gh: 0.6, aux: 4 }, 'snap'], [16, { p: 'chvStir', gh: 0.3 }, 'o'], [19, 'chvStir2', 'sine'], [22, 'chvStir', 'sine'],
      [25, { p: 'chvPop', gh: 1 }, 'snap'], [31, { p: 'chvPop', gh: 0.4 }], [38, { p: 'chvPalmEnd', gh: 0 }, 'o'], [49, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [10, -170, 140, 170], dmg: 16, stun: 26, bstun: 9, kb: [30, 0], stop: 3, h: 'mid', fx: 'chvHerb', sfx: 'chvLeaf' },
      { f: 9, n: 3, box: [10, -170, 140, 170], dmg: 16, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'chvHerb', sfx: 'chvLeaf' },
      { f: 15, n: 3, box: [10, -170, 140, 170], dmg: 18, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'chvLily', sfx: 'chvLily' },
      { f: 25, n: 4, box: [0, -190, 180, 190], dmg: 42, stun: 34, bstun: 16, kb: [380, 0], stop: 10, h: 'mid', fx: 'chvBubble', sfx: 'chvBloom', big: 2, chvMark: 1 },
    ],
    noPush: [3, 26],
    ev: [[3, 'chvHerbThrow', { herb: 0 }], [9, 'chvHerbThrow', { herb: 1 }], [14, 'chvHerbThrow', { herb: 2 }], [16, 'chvCauldron'], [25, 'chvBubblePop']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!chvCanHold(F, O)) return;
      chvPin(M, F, O, f, 4, 24, 'hitMid');
      if (f >= 4 && f <= 24) chaseTo(F, O, 84, 260);
    },
    cancel: ['X'], cw: [27, 46],
  },
});
