// Monge Feiticeiro da Névoa — golpes por direção, aéreos de ↓ e o combo neutro. O turíbulo na corrente e a fumaça que
// fica no rastro dele.
//   → leve   Passo de Fumaça         desliza rente e o turíbulo pica a canela
//   ↑ leve   Palma de Incenso        a palma do selo sobe por dentro da fumaça: lança curto
//   ↓ leve   Brasa no Tornozelo      o turíbulo pica o tornozelo, rente ao chão
//   ← leve   Volta da Corrente       a corrente gira na mão, o turíbulo bate de lado e ele escorre para trás
//   → chute  Pé que Atravessa        avança rente através da própria fumaça
//   ↑ chute  Chute da Garça          o pé sobe como asa: lança
//   ← chute  Calcanhar Velado        vira de costas dentro da fumaça e o calcanhar volta
//   no ar ↓  Brasa Vertical · Turíbulo em Queda (crava, quica, deixa névoa onde pousa) · Pisão de Garça (desce em
//            diagonal)
//   LC       Mãos do Incenso         três brasas e a mão gigante que sobe do chão e esbofeteia
'use strict';

Object.assign(CRR_DEF.poses, crrPoses({
  crrSlideW: { hip: [-6, -74], ln: -6, hd: 10, hF: [10, 20], hB: [18, 8], fF: [28, 0], fB: [-34, 0], pl: 30, pa: 140 },
  crrSlide: { hip: [30, -64], ln: 16, hd: 4, hF: [52, 12], hB: [-26, 12], fF: [74, 0], fB: [-36, -4], pl: 50, pa: 24, aux: 0.5 },
  crrSlideEnd: { hip: [26, -66], ln: 12, hd: 6, hF: [42, 18], hB: [-22, 14], fF: [70, 0], fB: [-36, 0], pl: 40, pa: 50 },
  crrRisePalmW: { hip: [-2, -58], ln: 22, hd: 10, hF: [20, 30], hB: [16, 40], fF: [32, 0], fB: [-34, 0] },
  crrRisePalm: { hip: [10, -84], ln: 0, hd: -12, hF: [14, 22], hB: [50, -36], fF: [40, 0], fB: [-30, -6], aux: 0.6, glow: 0.8 },
  crrRisePalmTop: { hip: [6, -90], ln: -10, hd: -18, hF: [12, 18], hB: [30, -54], fF: [38, 0], fB: [-26, -12], glow: 0.4 },
  crrAnkleW: { hip: [-4, -60], ln: 18, hd: 12, hF: [16, 24], hB: [20, 14], fF: [34, 0], fB: [-38, 0], pl: 30, pa: 150 },
  crrAnkle: { hip: [14, -52], ln: 32, hd: 4, hF: [46, 30], hB: [-20, 16], fF: [58, 0], fB: [-40, 0], pl: 46, pa: 50, aux: 0.4 },
  crrWhirlW: { hip: [-4, -78], ln: -6, hd: 8, hF: [16, -6], hB: [18, 6], fF: [30, 0], fB: [-30, 0], pl: 60, pa: -150 },
  crrWhirl: { hip: [14, -74], ln: 12, hd: 4, hF: [44, -6], hB: [-20, 12], fF: [46, 0], fB: [-30, 0], pl: 76, pa: 4, aux: 0.6 },
  crrWhirlBack: { hip: [-18, -76], ln: -10, hd: 10, hF: [24, 8], hB: [-26, 8], fF: [22, 0], fB: [-48, -6], pl: 56, pa: 110 },
  crrPassKickW: { hip: [-8, -78], ln: 4, hd: 10, hF: [14, 24], hB: [16, 6], fF: [24, -22], fB: [-26, 0] },
  crrPassKick: { hip: [14, -76], ln: -14, hd: 10, hF: [2, 26], hB: [12, 2], fF: [92, -30], fB: [-24, 0], aux: 0.4 },
  crrPassKickEnd: { hip: [18, -76], ln: -6, hd: 10, hF: [8, 24], hB: [14, 8], fF: [62, -10], fB: [-26, 0] },
  crrWingKickW: { hip: [-4, -60], ln: 18, hd: 10, hF: [16, 26], hB: [22, 12], fF: [30, 0], fB: [-34, 0] },
  crrWingKick: { hip: [8, -90], ln: -22, hd: -6, hF: [-6, 16], hB: [-40, -20], fF: [54, -126], fB: [-14, 0], glow: 0.4 },
  crrWingKickTop: { hip: [2, -92], ln: -26, hd: -10, hF: [-8, 14], hB: [-42, -26], fF: [24, -150], fB: [-14, -4] },
  crrMuleW: { hip: [-4, -82], ln: 18, hd: 6, hF: [14, 26], hB: [-28, 6], fF: [30, 0], fB: [-20, -30] },
  crrMule: { hip: [6, -84], ln: 36, hd: 14, hF: [8, 30], hB: [-8, 32], fF: [26, 0], fB: [-100, -62], aux: 0.6 },
  crrDownFlickW: { hip: [0, -94], ln: -4, hd: 6, hF: [16, -30], hB: [-24, 4], fF: [18, -40], fB: [-12, -22], pl: 40, pa: -100 },
  crrDownFlick: { hip: [0, -90], ln: 14, hd: 14, hF: [28, 36], hB: [-24, 0], fF: [20, -36], fB: [-14, -16], pl: 56, pa: 84, aux: 0.4 },
  crrDropW: { hip: [0, -96], ln: -16, hd: 6, hF: [6, -50], hB: [-6, -40], fF: [16, -40], fB: [-12, -26], pl: 50, pa: -100, aux: 0.6 },
  crrDrop: { hip: [0, -92], ln: 10, hd: 16, hF: [18, 40], hB: [10, 26], fF: [14, -40], fB: [-12, -30], pl: 70, pa: 88, aux: 1, glow: 0.5 },
  crrStompW: { hip: [0, -94], ln: 6, hd: 6, hF: [20, -22], hB: [-24, -6], fF: [18, -56], fB: [-12, -36] },
  crrStomp: { hip: [0, -90], ln: -12, hd: 8, hF: [16, -16], hB: [-28, -6], fF: [52, -4], fB: [-14, -40], aux: 0.4 },
  // mãos do incenso: três brasas curtas e a palma do selo que chama a mão do chão
  crrEmberA: { hip: [12, -76], ln: 4, hd: 6, hF: [40, -4], hB: [10, 6], fF: [44, 0], fB: [-28, 0], pl: 50, pa: -10, aux: 0.4 },
  crrEmberB: { hip: [14, -76], ln: 6, hd: 4, hF: [44, 4], hB: [12, 8], fF: [46, 0], fB: [-28, 0], pl: 50, pa: 18, aux: 0.4 },
  crrEmberW: { hip: [8, -78], ln: 0, hd: 8, hF: [26, 10], hB: [12, 6], fF: [42, 0], fB: [-28, 0], pl: 34, pa: 110 },
  crrGiantCall: { hip: [6, -80], ln: -8, hd: -6, hF: [20, -10], hB: [46, -46], fF: [44, 0], fB: [-30, 0], pl: 30, pa: -80, aux: 1, glow: 1 },
}));

Object.assign(MOVES.cerracao, {
  LF: {
    name: 'Passo de Fumaça', s: 7, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'crrSlideW', 'o'], [7, { p: 'crrSlide', gh: 0.7 }, 'snap'], [10, { p: 'crrSlide', gh: 0.3 }], [14, { p: 'crrSlideEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 620], [8, 240], [11, 0]],
    hits: [{ f: 7, n: 3, seg: CRR_CENSER, pad: 20, dmg: 36, stun: 19, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'crrEmber', sfx: 'crrClink' }],
    ev: [[3, 'crrSmokeStep'], [7, 'crrCenserFx']],
  },
  LU: {
    name: 'Palma de Incenso', s: 7, a: 3, r: 16,
    anim: [[0, 'ready'], [4, 'crrRisePalmW', 'o'], [7, { p: 'crrRisePalm', gh: 0.6 }, 'snap'], [10, { p: 'crrRisePalmTop', gh: 0.4 }], [16, { p: 'crrRisePalmTop', gh: 0 }], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [8, 0]],
    hits: [{ f: 7, n: 3, seg: CRR_PALM_B, pad: 24, dmg: 38, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'crrSmoke', sfx: 'crrExhale' }],
    ev: [[7, 'crrPalmFx']],
  },
  LD: {
    name: 'Brasa no Tornozelo', s: 5, a: 2, r: 10,
    anim: [[0, 'ready'], [3, 'crrAnkleW', 'o'], [5, { p: 'crrAnkle', gh: 0.6 }, 'snap'], [7, 'crrAnkle'], [11, 'crrAnkleW', 'o'], [17, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [6, 0]],
    hits: [{ f: 5, n: 2, seg: CRR_CENSER, pad: 22, dmg: 30, stun: 18, bstun: 11, kb: [160, 0], stop: 4, h: 'low', fx: 'crrEmber', sfx: 'crrClink' }],
    ev: [[5, 'crrCenserFx']],
  },
  LB: {
    name: 'Volta da Corrente', s: 8, a: 3, r: 14,
    anim: [[0, 'ready'], [4, 'crrWhirlW', 'o'], [8, { p: 'crrWhirl', gh: 0.8 }, 'snap'], [11, { p: 'crrWhirl', gh: 0.3 }], [16, { p: 'crrWhirlBack', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 100], [9, -60], [12, -440], [16, -120], [19, 0]],
    hits: [{ f: 8, n: 3, seg: [CRR_CENSER, CRR_HAND], pad: 22, dmg: 38, stun: 19, bstun: 12, kb: [280, 0], stop: 5, h: 'mid', fx: 'crrEmber', sfx: 'crrChain' }],
    ev: [[4, 'crrArcFx']],
  },
  // incensar o chão e a mão que puxa ficam em cerracao-special.js (HD, HB)
  KF: {
    name: 'Pé que Atravessa', s: 9, a: 3, r: 15,
    anim: [[0, 'ready'], [4, 'crrPassKickW', 'o'], [9, { p: 'crrPassKick', gh: 0.7 }, 'snap'], [12, { p: 'crrPassKick', gh: 0.3 }], [18, { p: 'crrPassKickEnd', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [7, 600], [12, 200], [15, 0]],
    hits: [{ f: 9, n: 3, seg: CRR_LEG_HIP, pad: 22, dmg: 50, stun: 22, bstun: 14, kb: [520, 0], stop: 6, h: 'mid', fx: 'crrWisp', sfx: 'crrKickHit', big: 1 }],
    ev: [[3, 'crrSmokeStep'], [9, 'crrKickArc']],
  },
  KU: {
    name: 'Chute da Garça', s: 8, a: 3, r: 18,
    anim: [[0, 'ready'], [4, 'crrWingKickW', 'o'], [8, { p: 'crrWingKick', gh: 0.7 }, 'snap'], [11, { p: 'crrWingKickTop', gh: 0.4 }], [18, { p: 'crrWingKickTop', gh: 0 }], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 60], [10, 0]],
    hits: [{ f: 8, n: 3, seg: CRR_LEG_HIP, pad: 24, dmg: 52, stun: 30, kb: [60, -1100], akb: [60, -1060], stop: 6, h: 'high', fx: 'crrFeather', sfx: 'crrWing', big: 1 }],
    ev: [[4, 'crrFloorFx'], [8, 'crrWingFx']],
    jc: true, cw: [8, 24],
  },
  KB: {
    name: 'Calcanhar Velado', s: 10, a: 3, r: 18,
    anim: [[0, 'ready'], [5, { p: 'crrMuleW', turn: 0.5 }, 'i2'], [10, { p: 'crrMule', turn: 1, gh: 0.7 }, 'snap'], [13, { p: 'crrMule', turn: 1.1, gh: 0.3 }], [20, { p: 'ready', turn: 2, gh: 0 }, 'o'], [31, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 150], [10, 40], [12, 0]],
    hits: [{ f: 10, n: 3, seg: CRR_HEEL_HIP, pad: 22, dmg: 56, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'mid', fx: 'crrWisp', sfx: 'crrKickHit', big: 1 }],
    ev: [[5, 'crrSmokeStep'], [10, 'crrKickArc']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Brasa Vertical', s: 6, a: 3, r: 11, air: true, landLag: 5,
    anim: [[0, 'crrFall'], [3, 'crrDownFlickW', 'o'], [6, { p: 'crrDownFlick', gh: 0.5 }, 'snap'], [9, 'crrDownFlick'], [20, 'crrFall', 'sine']],
    hits: [{ f: 6, n: 3, seg: CRR_CENSER, pad: 22, dmg: 36, stun: 18, kb: [140, -100], akb: [140, 320], stop: 4, h: 'high', fx: 'crrEmber', sfx: 'crrClink' }],
    ev: [[6, 'crrCenserFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [6, 16],
  },
  // turíbulo em queda: crava de cima, quica quem está embaixo; onde ele pousa, a fumaça assenta num banco ralo
  JHD: {
    name: 'Turíbulo em Queda', s: 10, a: 4, r: 12, air: true, landEnds: true, landLag: 12, lateHits: 14,
    anim: [[0, 'crrFall'], [5, { p: 'crrDropW', gh: 0.3 }, 'o'], [10, { p: 'crrDrop', gh: 1 }, 'snap'], [24, { p: 'crrDrop', gh: 0.5 }], [26, { p: 'crrFall', gh: 0 }, 'sine']],
    impulse: [[10, 1500, 80]],
    hits: [{ f: 10, n: 16, seg: [CRR_CENSER, CRR_HAND], pad: 26, dmg: 60, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1080], gb: true, stop: 8, h: 'high', fx: 'crrHeavy', sfx: 'crrSwing', big: 1 }],
    ev: [[5, 'crrChainFx'], [10, 'crrArcFx']],
    onLand(M, F) {
      crrAddFog(M, F, F.x + F.face * 30, CRR_PUFF_NEW, CRR_PUFF_W, 'JHD');
      emit(M, 'mvfx', F, { name: 'crrDropLand', o: {}, mv: 'JHD' });
    },
  },
  JKD: {
    name: 'Pisão de Garça', s: 8, a: 4, r: 12, air: true, landEnds: true, landLag: 8, lateHits: 12,
    anim: [[0, 'crrFall'], [4, { p: 'crrStompW' }, 'o'], [8, { p: 'crrStomp', gh: 0.7 }, 'snap'], [22, { p: 'crrStomp', gh: 0.4 }]],
    impulse: [[8, 1150, 820]],
    hitBounce: [240, 760],
    hits: [{ f: 8, n: 16, seg: CRR_LEG, pad: 22, dmg: 52, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'crrFeather', sfx: 'crrKickHit' }],
    ev: [[8, 'crrKickArc']],
  },
  // ---------- combo fluido neutro: Mãos do Incenso ----------
  // três brasas do turíbulo na cara; a palma do selo sobe e, do chão na frente dele, sobe uma mão de névoa do tamanho
  // de um homem que esbofeteia o rival de baixo para cima
  LC: {
    name: 'Mãos do Incenso', s: 3, a: 25, r: 22, multi: true,
    anim: [
      [0, 'crrFlick2'], [1, { p: 'crrEmberW', gh: 0.2 }, 'o'], [3, { p: 'crrEmberA', gh: 0.5 }, 'snap'], [5, 'crrEmberW', 'o'], [7, { p: 'crrEmberB', gh: 0.5 }, 'snap'], [9, 'crrEmberW', 'o'],
      [11, { p: 'crrEmberA', gh: 0.6 }, 'snap'], [15, { p: 'crrSummonW', gh: 0.3 }, 'o'], [21, { p: 'crrSummonW', hd: 12 }, 'sine'], [24, { p: 'crrGiantCall', gh: 0.8 }, 'snap'],
      [32, 'crrGiantCall'], [40, { p: 'crrSummon', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: CRR_CENSER, pad: 22, dmg: 16, stun: 28, bstun: 9, kb: [30, 0], stop: 2, h: 'mid', fx: 'crrEmber', sfx: 'crrClink' },
      { f: 7, n: 2, seg: CRR_CENSER, pad: 22, dmg: 16, stun: 28, bstun: 9, kb: [0, 0], stop: 2, h: 'mid', fx: 'crrEmber', sfx: 'crrClink' },
      { f: 11, n: 2, seg: CRR_CENSER, pad: 22, dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 2, h: 'mid', fx: 'crrEmber', sfx: 'crrClink' },
      { f: 24, n: 4, box: [30, -240, 170, 240], dmg: 62, stun: 40, bstun: 16, kb: [180, -880], akb: [180, -900], stop: 10, h: 'mid', fx: 'crrGiantHit', sfx: 'crrGrasp', big: 2, crrFin: 1 },
    ],
    noPush: [4, 26],
    ev: [[3, 'crrCenserFx'], [7, 'crrCenserFx'], [11, 'crrCenserFx'], [15, 'crrSigilFx'], [20, 'crrGiantHandFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) crrChase(F, O, 80, 560);
      if (!crrCanHold(F, O)) return;
      crrPin(M, F, O, f, 4, 23, 'hitMid');
      if (f >= 4 && f <= 22) crrChase(F, O, 84, 240);
    },
    cancel: ['X'], cw: [27, 46],
  },
});
