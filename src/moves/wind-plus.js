// Monge do Vento — golpes por direção, aéreos de ↓ e o combo neutro. Tudo em arcos largos de escota: o tessen desenha
// meias-luas, o quadril vem depois. O sopro de cada um (empurra, puxa, ergue) está no campo `vnt` ou sai do empurrão.
//   → leve   Passo de Rajada     avança de ponta com o tessen fechado (a Vela soma) · empurra
//   ↑ leve   Manga que Sobe      a manga larga sobe de fio e levanta · ergue
//   ↓ leve   Tessen Rente        o tessen fechado rente ao chão, na canela · empurra
//   ← leve   Volta de Manga      meia volta: a manga enrola e puxa · puxa
//   → chute  Calcanhar de Barlavento   o calcanhar gira avançando (a Vela soma) · empurra
//   ↑ chute  Joelho de Mastro    o joelho sobe reto como o mastro: lança · ergue
//   ← chute  Coice de Sotavento  de costas, o coice · empurra
//   no ar ↓  Pluma de Ferro · Tessen Cortante (desce cortando, quica) · Pisão de Rajada (pisão em diagonal que quica)
//   LC       Três Aberturas      três toques do tessen, cada um abrindo mais; no último as lâminas batem e o ar estala
'use strict';

Object.assign(VNT_DEF.poses, vntPoses({
  // passo de rajada: o corpo inteiro vai de ponta, como quem pula de uma verga para a outra
  vntStepW: { hip: [-8, -72], ln: 10, hd: -8, hF: [20, -6], hB: [16, 14], fF: [32, 0], fB: [-46, 0], pa: -20 },
  vntStep: { hip: [30, -64], ln: 32, hd: -16, hF: [62, -4], hB: [-40, 6], fF: [76, 0], fB: [-36, -8], pa: -4 },
  vntStepEnd: { hip: [24, -66], ln: 24, hd: -12, hF: [46, 14], hB: [-34, 10], fF: [72, 0], fB: [-36, 0], pa: 20 },
  // manga que sobe: a mão de trás varre de baixo para cima e a manga cheia vai junto
  vntSleeveUpW: { hip: [-4, -60], ln: 22, hd: -8, hF: [30, 10], hB: [-14, 40], fF: [38, 0], fB: [-40, 0], pa: -10 },
  vntSleeveUp: { hip: [10, -84], ln: 2, hd: -16, hF: [26, -6], hB: [50, -38], fF: [42, 0], fB: [-32, -6], pa: -40 },
  vntSleeveTop: { hip: [6, -90], ln: -10, hd: -22, hF: [24, -8], hB: [28, -60], fF: [40, 0], fB: [-26, -12], pa: -60 },
  // tessen rente: deita o corpo e o tessen fechado corre rente ao convés
  vntLowW: { hip: [-6, -54], ln: 26, hd: -8, hF: [-6, 30], hB: [24, 10], fF: [38, 0], fB: [-44, 0], pa: 120 },
  vntLow: { hip: [16, -42], ln: 44, hd: -16, hF: [56, 42], hB: [-30, 6], fF: [66, 0], fB: [-46, 0], pa: 12 },
  // volta de manga: meia volta, a manga de trás enrola o rival e o corpo desliza para trás
  vntWrapW: { hip: [-6, -74], ln: 4, hd: -6, hF: [16, -6], hB: [34, -16], fF: [34, 0], fB: [-42, 0], pa: -60 },
  vntWrap: { hip: [12, -72], ln: 16, hd: -10, hF: [-20, 4], hB: [60, -20], fF: [48, 0], fB: [-36, -4], pa: 100, aux: 0.4 },
  vntWrapBack: { hip: [-18, -74], ln: -8, hd: 2, hF: [30, -4], hB: [-36, -10], fF: [24, 0], fB: [-52, -8], pa: -40 },
  // calcanhar de barlavento: gira e o calcanhar de trás chega de lado
  vntHeelW: { hip: [-8, -82], ln: 14, hd: -4, hF: [26, 4], hB: [-30, 0], fF: [24, -28], fB: [-26, 0], pa: -40 },
  vntHeel: { hip: [8, -84], ln: -26, hd: 2, hF: [14, 8], hB: [-40, -6], fF: [94, -52], fB: [-30, 0], pa: -60, aux: 0.5 },
  vntHeelEnd: { hip: [14, -80], ln: -8, hd: -6, hF: [24, 8], hB: [-34, 6], fF: [62, -16], fB: [-32, 0], pa: -40 },
  // joelho de mastro: o corpo inteiro reto, o joelho sobe como o mastro
  vntMastW: { hip: [-4, -58], ln: 24, hd: -8, hF: [30, 18], hB: [-30, 14], fF: [36, 0], fB: [-40, 0], pa: 20 },
  vntMast: { hip: [10, -98], ln: -6, hd: -20, hF: [36, -40], hB: [-30, -10], fF: [30, -58], fB: [-8, -4], pa: -100, aux: 0.4 },
  vntMastTop: { hip: [4, -98], ln: -14, hd: -24, hF: [24, -56], hB: [-30, -16], fF: [24, -60], fB: [-12, -24], pa: -110 },
  // coice de sotavento: de costas (sob turn 1), o pé de trás aponta para o oponente
  vntMuleW: { hip: [-4, -82], ln: 20, hd: 4, hF: [24, 8], hB: [-30, 6], fF: [30, 0], fB: [-20, -30], pa: 30 },
  vntMule: { hip: [6, -84], ln: 42, hd: 14, hF: [22, 30], hB: [-4, 34], fF: [26, 0], fB: [-102, -62], pa: 90 },
  // no ar ↓
  vntFeatherW: { hip: [0, -90], ln: -6, hd: -2, hF: [20, -40], hB: [-28, 0], fF: [22, -40], fB: [-12, -22], pa: -90 },
  vntFeather: { hip: [0, -88], ln: 30, hd: -14, hF: [44, 34], hB: [-30, 0], fF: [24, -36], fB: [-14, -16], pa: 60, aux: 0.5 },
  vntSliceW: { hip: [0, -94], ln: -24, hd: 14, hF: [10, -58], hB: [-24, -40], fF: [16, -40], fB: [-16, -30], pa: -130, aux: 1 },
  vntSlice: { hip: [0, -82], ln: 60, hd: -18, hF: [54, 22], hB: [-30, 20], fF: [-46, -40], fB: [-60, -30], pa: 50, aux: 1, glow: 0.6 },
  vntStompW: { hip: [0, -92], ln: 6, hd: -6, hF: [28, -24], hB: [-26, -6], fF: [20, -54], fB: [-12, -36], pa: -60 },
  vntStomp: { hip: [0, -90], ln: -10, hd: 4, hF: [24, -22], hB: [-30, -6], fF: [58, -6], fB: [-14, -40], pa: -70 },
  // três aberturas: o tessen abre um terço, dois terços, inteiro
  vntOpenAW: { hip: [-6, -76], ln: 4, hd: -6, hF: [18, -18], hB: [12, 16], fF: [38, 0], fB: [-44, 0], pa: -60, aux: 0 },
  vntOpenA: { hip: [12, -72], ln: 18, hd: -10, hF: [58, -10], hB: [-24, 18], fF: [52, 0], fB: [-38, -2], pa: -10, aux: 0.33 },
  vntOpenBW: { hip: [6, -74], ln: 10, hd: -8, hF: [24, -30], hB: [-20, 16], fF: [48, 0], fB: [-38, 0], pa: -100, aux: 0.33 },
  vntOpenB: { hip: [16, -70], ln: 22, hd: -12, hF: [60, -2], hB: [-28, 16], fF: [56, 0], fB: [-38, -4], pa: 20, aux: 0.66 },
  vntOpenCW: { hip: [-4, -74], ln: 0, hd: -6, hF: [8, -40], hB: [-16, 10], fF: [46, 0], fB: [-42, 0], pa: -150, aux: 0.66, glow: 0.4 },
  vntOpenC: { hip: [22, -68], ln: 26, hd: -12, hF: [62, -8], hB: [-34, 12], fF: [62, 0], fB: [-40, -6], pa: 0, aux: 1, glow: 1 },
}));

Object.assign(MOVES.wind, {
  LF: {
    name: 'Passo de Rajada', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'vntStepW', 'o'], [6, { p: 'vntStep', gh: 0.6 }, 'snap'], [9, { p: 'vntStep', gh: 0.3 }], [15, { p: 'vntStepEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 3, seg: VNT_ARM, pad: 18, dmg: 34, stun: 19, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'vntTap', sfx: 'vntSnap' }],
    ev: [[3, 'vntSailFx'], [6, 'vntTapFx']],
  },
  LU: {
    name: 'Manga que Sobe', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'vntSleeveUpW', 'o'], [6, { p: 'vntSleeveUp', gh: 0.6 }, 'snap'], [9, { p: 'vntSleeveTop', gh: 0.5 }], [14, { p: 'vntSleeveTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 4, seg: VNT_SLEEVE, pad: 24, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'vntSleeve', sfx: 'vntSail', vnt: 'up' }],
    ev: [[6, 'vntSleeveFx']],
  },
  LD: {
    name: 'Tessen Rente', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'vntLowW', 'o'], [6, { p: 'vntLow', gh: 0.6 }, 'snap'], [9, 'vntLow'], [15, 'vntLowW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: VNT_ARM, pad: 20, dmg: 32, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'vntTap', sfx: 'vntSnap' }],
    ev: [[6, 'vntFloorFx']],
  },
  // volta de manga: a manga enrola e puxa; ele já desliza para trás
  LB: {
    name: 'Volta de Manga', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'vntWrapW', 'o'], [5, { p: 'vntWrap', gh: 0.7 }, 'snap'], [9, { p: 'vntWrap', gh: 0.3 }], [14, { p: 'vntWrapBack', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [5, 100], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: VNT_SLEEVE, pad: 24, dmg: 32, stun: 20, bstun: 12, kb: [-160, 0], stop: 4, h: 'high', fx: 'vntPull', sfx: 'vntSail' }],
    ev: [[5, 'vntPullFx']],
  },
  KF: {
    name: 'Calcanhar de Barlavento', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'vntHeelW', 'o'], [7, { p: 'vntHeel', gh: 0.7 }, 'snap'], [13, { p: 'vntHeel', gh: 0.3 }], [21, { p: 'vntHeelEnd', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 120], [6, 600], [12, 220], [16, 0]],
    hits: [{ f: 7, n: 6, seg: VNT_LEG_HIP, pad: 22, dmg: 56, stun: 24, bstun: 14, kb: [520, 0], stop: 6, h: 'mid', fx: 'vntKick', sfx: 'vntGust', big: 1 }],
    ev: [[3, 'vntSailFx'], [7, 'vntKickArc']],
  },
  KU: {
    name: 'Joelho de Mastro', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'vntMastW', 'o'], [8, { p: 'vntMast', gh: 0.7 }, 'snap'], [12, { p: 'vntMastTop', gh: 0.4 }], [20, { p: 'vntFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -760, 60]],
    hits: [{ f: 8, n: 5, seg: VNT_LEG_HIP, pad: 24, dmg: 54, stun: 30, kb: [70, -1100], akb: [70, -1060], stop: 6, h: 'mid', fx: 'vntUp', sfx: 'vntGust', big: 1, vnt: 'up' }],
    ev: [[4, 'vntFloorFx'], [8, 'vntCrescentFx']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice de Sotavento', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'vntMuleW', turn: 0.5 }, 'i2'], [9, { p: 'vntMule', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'vntMule', turn: 1.1, gh: 0.3 }], [21, { p: 'ready', turn: 0.4, gh: 0 }, 'o'], [33, { p: 'ready', turn: 0 }, 'sine']],
    vel: [[0, 0], [4, 160], [9, 40], [11, 0]],
    hits: [{ f: 9, n: 5, seg: VNT_HEEL_HIP, pad: 22, dmg: 58, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'vntKick', sfx: 'vntGust', big: 1 }],
    ev: [[9, 'vntKickArc']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Pluma de Ferro', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'vntFall'], [3, 'vntFeatherW', 'o'], [5, { p: 'vntFeather', gh: 0.5 }, 'snap'], [9, 'vntFeather'], [20, 'vntFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: VNT_ARM, pad: 22, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'vntTap', sfx: 'vntSnap' }],
    ev: [[5, 'vntTapFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // tessen cortante: o leque aberto desce cortando na diagonal; quica quem está embaixo
  JHD: {
    name: 'Tessen Cortante', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'vntFall'], [5, { p: 'vntSliceW', gh: 0.3 }, 'o'], [8, { p: 'vntSlice', gh: 1 }, 'snap'], [22, { p: 'vntSlice', gh: 0.5 }], [34, { p: 'vntFall', gh: 0 }, 'sine']],
    impulse: [[8, 1500, 160]],
    hits: [{ f: 8, n: 14, seg: VNT_ARM, pad: 28, dmg: 60, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1080], gb: true, stop: 8, h: 'high', fx: 'vntHeavy', sfx: 'vntHeavy', big: 1 }],
    ev: [[5, 'vntFanOpenFx'], [8, 'vntDropFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'vntGroundFx', o: { r: 90 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão de Rajada', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'vntFall'], [4, { p: 'vntStompW' }, 'o'], [6, { p: 'vntStomp', gh: 0.7 }, 'snap'], [22, { p: 'vntStomp', gh: 0.4 }], [32, 'vntFall', 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: VNT_LEG, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'vntKick', sfx: 'vntGust' }],
    ev: [[6, 'vntKickArc']],
  },
  // ---------- combo fluido neutro: Três Aberturas ----------
  // três toques do tessen, cada um abrindo mais (um terço, dois terços, inteiro); no último as lâminas de ferro batem umas
  // nas outras e soltam um tapa de ar que dobra o rival — empurra
  LC: {
    name: 'Três Aberturas', s: 3, a: 22, r: 24, multi: true,
    anim: [
      [0, 'vntSleeve'], [1, { p: 'vntOpenAW', gh: 0.2 }, 'o'], [3, { p: 'vntOpenA', gh: 0.7 }, 'snap'], [6, 'vntOpenA'],
      [8, { p: 'vntOpenBW', gh: 0.3 }, 'o'], [11, { p: 'vntOpenB', gh: 0.8 }, 'snap'], [14, 'vntOpenB'],
      [17, { p: 'vntOpenCW', gh: 0.5 }, 'o'], [21, { p: 'vntOpenC', gh: 1 }, 'snap'], [27, { p: 'vntOpenC', gh: 0.4 }], [36, { p: 'vntGustEnd', gh: 0 }, 'o'], [48, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: VNT_ARM, pad: 22, dmg: 24, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'vntTap', sfx: 'vntSnap' },
      { f: 11, n: 3, seg: VNT_ARM, pad: 24, dmg: 26, stun: 26, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'vntTap', sfx: 'vntFan' },
      { f: 21, n: 4, box: [10, -180, 180, 180], dmg: 68, stun: 36, bstun: 16, kb: [860, -340], akb: [860, -360], wb: true, stop: 10, h: 'mid', fx: 'vntClap', sfx: 'vntHeavy', big: 2 },
    ],
    ev: [[3, 'vntTapFx'], [11, 'vntTapFx'], [17, 'vntFanOpenFx'], [21, 'vntClapFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!vntCanHold(F, O)) return;
      vntPin(M, F, O, f, 4, 20, 'hitMid');
      if (f >= 4 && f <= 18) chaseTo(F, O, 76, 260);
      if (f >= 19 && f <= 22) F.vx = F.face * 200;
    },
    cancel: ['X'], cw: [25, 44],
  },
});
