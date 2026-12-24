// Bento, o Barqueiro das Duas Margens (id bento, prefixo bnt) · Travessia · motor 5.0 — golpes de direção e aéreos de ↓.
// Leve: → Proa Curta (passo curto e jab), ↑ Gancho de Amarra (o pulso sobe por baixo), ↓ Mão Rasa (a mão baixa,
// agachado), ← Cotovelo de Ré (recua a cintura e cotovela). Chute: → Chute de Prancha (lateral com passada), ↑ Joelho
// de Mastro (o joelho que sobe), ← Coice de Âncora (gira e solta o calcanhar). No ar ↓: Cotovelo de Popa, Âncora
// Solta (mergulha com o cabo nas duas mãos) e Pisão de Balsa (os dois pés). Nenhum deles mexe na ponta do remo: em
// todos o remo vai em pé na mão (a pá para cima em Pá, para baixo em Cabo) e o acerto é do corpo.
'use strict';

Object.assign(BNT_DEF.poses, bntPoses({
  // proa curta
  bntProaW: { hip: [-2, -76], ln: 6, hd: -2, hF: [16, 4], hB: [-8, 18], fF: [40, 0], fB: [-38, 0], sa: -94 },
  bntProa: { hip: [14, -72], ln: 18, hd: -10, hF: [44, -10], hB: [26, 10], fF: [66, 0], fB: [-30, 0], sa: -100 },
  bntProaEnd: { hip: [16, -74], ln: 12, hd: -4, hF: [42, -2], hB: [14, 14], fF: [56, 0], fB: [-32, 0], sa: -88 },
  // gancho de amarra
  bntHookW: { hip: [-2, -62], ln: 16, hd: -2, hF: [26, 30], hB: [-2, 26], fF: [40, 0], fB: [-38, 0], sa: -82 },
  bntHook: { hip: [6, -84], ln: -4, hd: -14, hF: [50, -38], hB: [10, 6], fF: [42, 0], fB: [-36, 0], sa: -104 },
  bntHookTop: { hip: [4, -86], ln: -8, hd: -16, hF: [38, -52], hB: [8, 2], fF: [40, 0], fB: [-36, 0], sa: -108 },
  // mão rasa
  bntLowW: { hip: [-4, -48], ln: 22, hd: -4, hF: [22, 30], hB: [0, 34], fF: [36, 0], fB: [-40, 0], sa: -100 },
  bntLow: { hip: [4, -42], ln: 34, hd: -14, hF: [40, 34], hB: [20, 30], fF: [52, 0], fB: [-38, 0], sa: -110 },
  // cotovelo de ré: o quadril recua e o cotovelo de trás sai em arco
  bntReW: { hip: [-12, -74], ln: -6, hd: 4, hF: [22, -4], hB: [-34, -4], fF: [30, 0], fB: [-46, 0], sa: -88, sb: -1 },
  bntRe: { hip: [-4, -72], ln: 16, hd: -8, hF: [20, 2], hB: [36, -22], fF: [40, 0], fB: [-44, 0], sa: -96, sb: -1 },
  bntReEnd: { hip: [-10, -74], ln: 6, hd: -2, hF: [24, 2], hB: [12, -6], fF: [34, 0], fB: [-46, 0], sa: -90, sb: -1 },
  // chute de prancha
  bntPlankW: { hip: [-10, -80], ln: -10, hd: 6, hF: [20, -6], hB: [-10, 12], fF: [14, -44], fB: [-30, 0], sa: -88 },
  bntPlank: { hip: [10, -84], ln: -22, hd: 8, hF: [12, -10], hB: [-16, 8], fF: [90, -52], fB: [-20, 0], sa: -108 },
  bntPlankEnd: { hip: [8, -80], ln: -8, hd: 4, hF: [22, -2], hB: [-8, 12], fF: [56, -20], fB: [-24, 0], sa: -96 },
  // joelho de mastro
  bntMastW: { hip: [-4, -70], ln: 10, hd: -2, hF: [24, 6], hB: [-6, 18], fF: [30, 0], fB: [-36, 0], sa: -92 },
  bntMast: { hip: [8, -94], ln: -12, hd: -12, hF: [18, -16], hB: [-10, 8], fF: [32, -58], fB: [-22, 0], sa: -104 },
  bntMastTop: { hip: [6, -96], ln: -14, hd: -14, hF: [16, -20], hB: [-12, 6], fF: [40, -62], fB: [-22, 0], sa: -106 },
  // coice de âncora: de costas, o calcanhar de trás
  bntMuleW: { hip: [4, -82], ln: 24, hd: 4, hF: [18, 14], hB: [-12, 22], fF: [26, 0], fB: [-18, -28], sa: -88 },
  bntMule: { hip: [10, -86], ln: 34, hd: 14, hF: [12, 18], hB: [-14, 24], fF: [26, 0], fB: [-98, -64], sa: -84 },
  // no ar ↓
  bntDropElbowW: { hip: [0, -90], ln: -10, hd: 6, hF: [20, -14], hB: [-24, -20], fF: [22, -34], fB: [-12, -20], sa: -96, sb: -1 },
  bntDropElbow: { hip: [0, -86], ln: 30, hd: -6, hF: [16, 4], hB: [22, 26], fF: [24, -36], fB: [-14, -24], sa: -92, sb: -1 },
  bntAnchorW: { hip: [0, -92], ln: -14, hd: 10, hF: [18, -50], hB: [4, -36], fF: [18, -40], fB: [-12, -24], sa: -100, sg: 68, sb: 24, aux: 0.3 },
  bntAnchor: { hip: [0, -84], ln: 40, hd: -10, hF: [30, 40], hB: [30, 52], fF: [-14, -40], fB: [-30, -26], sa: -78, sg: 68, sb: 24, aux: 0.7 },
  bntStompAirW: { hip: [0, -94], ln: -6, hd: 4, hF: [24, -10], hB: [-8, 8], fF: [16, -50], fB: [-6, -46], sa: -96 },
  bntStompAir: { hip: [0, -92], ln: 6, hd: 8, hF: [26, -6], hB: [-8, 10], fF: [50, -10], fB: [30, -4], sa: -92 },
}));

Object.assign(MOVES.bento, {
  LF: {
    name: 'Proa Curta', s: 6, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'bntProaW', 'o'], [6, { p: 'bntProa', gh: 0.5 }, 'snap'], [9, { p: 'bntProa', gh: 0.2 }], [13, { p: 'bntProaEnd', gh: 0 }, 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 160], [10, 0]],
    hits: [{ f: 6, n: 3, seg: BNT_ARM_F, pad: 18, dmg: 36, stun: 19, bstun: 11, kb: [220, 0], stop: 5, h: 'mid', fx: 'bntFistHit', sfx: 'bntFist' }],
    ev: [[2, 'bntStepFx'], [6, 'bntPunchFx']],
  },
  LU: {
    name: 'Gancho de Amarra', s: 6, a: 4, r: 12,
    anim: [[0, 'ready'], [3, 'bntHookW', 'o'], [6, { p: 'bntHook', gh: 0.5 }, 'snap'], [10, { p: 'bntHookTop', gh: 0.3 }], [13, { p: 'bntHookTop', gh: 0 }], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [7, 0]],
    hits: [{ f: 6, n: 4, seg: BNT_ARM_F, pad: 24, dmg: 34, stun: 22, bstun: 11, kb: [140, 0], akb: [80, -560], stop: 5, h: 'high', fx: 'bntFistHit', sfx: 'bntFist' }],
    ev: [[6, 'bntPunchFx']],
  },
  LD: {
    name: 'Mão Rasa', s: 5, a: 3, r: 10,
    anim: [[0, 'ready'], [2, 'bntLowW', 'o'], [5, { p: 'bntLow', gh: 0.5 }, 'o'], [8, { p: 'bntLow' }], [12, 'bntLowW', 'sine'], [18, 'ready', 'sine']],
    vel: [[0, 0], [2, 160], [6, 0]],
    hits: [{ f: 5, n: 3, seg: BNT_ARM_F, pad: 20, dmg: 30, stun: 18, bstun: 11, kb: [170, 0], stop: 5, h: 'low', fx: 'bntFistHit', sfx: 'bntFist' }],
    ev: [[5, 'bntStepFx']],
  },
  LB: {
    name: 'Cotovelo de Ré', s: 6, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'bntReW', 'o'], [6, { p: 'bntRe', gh: 0.6 }, 'snap'], [9, { p: 'bntRe', gh: 0.2 }], [13, { p: 'bntReEnd', gh: 0 }, 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 280], [6, 60], [8, -160], [13, 0]],
    hits: [{ f: 6, n: 3, seg: BNT_ARM_B, pad: 22, dmg: 34, stun: 20, bstun: 12, kb: [200, 0], stop: 5, h: 'mid', fx: 'bntFistHit', sfx: 'bntFist' }],
    ev: [[6, 'bntPunchFx']],
  },
  KF: {
    name: 'Chute de Prancha', s: 9, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'bntPlankW', 'o'], [9, { p: 'bntPlank', gh: 0.6 }, 'snap'], [13, { p: 'bntPlank', gh: 0.2 }], [19, { p: 'bntPlankEnd', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [6, 380], [11, 120], [14, 0]],
    hits: [{ f: 9, n: 4, seg: BNT_LEG_HIP, pad: 22, dmg: 54, stun: 24, bstun: 14, kb: [380, 0], stop: 7, h: 'mid', fx: 'bntKickHit', sfx: 'bntKick', big: 1 }],
    ev: [[4, 'bntStepFx'], [9, 'bntKickFx']],
  },
  KU: {
    name: 'Joelho de Mastro', s: 8, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'bntMastW', 'o'], [8, { p: 'bntMast', gh: 0.6 }, 'o'], [12, { p: 'bntMastTop', gh: 0.3 }], [18, { p: 'bntMastW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [8, 40], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [BNT_KNEE, BNT_LEG], pad: 24, dmg: 50, stun: 28, bstun: 13, kb: [160, -380], akb: [120, -620], stop: 7, h: 'mid', fx: 'bntKickHit', sfx: 'bntKick', big: 1 }],
    ev: [[4, 'bntStepFx'], [8, 'bntKickFx']],
  },
  KB: {
    name: 'Coice de Âncora', s: 9, a: 4, r: 15,
    anim: [[0, 'ready'], [4, { p: 'bntMuleW', turn: 0.5, aux: 0.5 }, 'i2'], [9, { p: 'bntMule', turn: 1, gh: 0.6, aux: 0.9 }, 'snap'], [13, { p: 'bntMule', turn: 1.1, gh: 0.2, aux: 0.6 }], [19, { p: 'ready', turn: 0.4, gh: 0, aux: 0.2 }, 'o'], [28, { p: 'ready', turn: 0, aux: 0 }, 'sine']],
    vel: [[0, 0], [4, 150], [9, 40], [11, 0]],
    hits: [{ f: 9, n: 4, seg: BNT_HEEL, pad: 22, dmg: 52, stun: 24, bstun: 15, kb: [360, 0], stop: 7, h: 'mid', fx: 'bntKickHit', sfx: 'bntKick', big: 1 }],
    ev: [[4, 'bntCoatFx'], [9, 'bntKickFx']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Cotovelo de Popa', s: 6, a: 5, r: 12, air: true, landLag: 5,
    anim: [[0, { p: 'bntFall' }], [3, 'bntDropElbowW', 'o'], [6, { p: 'bntDropElbow', gh: 0.5 }, 'snap'], [11, { p: 'bntDropElbow' }], [23, 'bntFall', 'sine']],
    hits: [{ f: 6, n: 5, seg: BNT_ARM_B, pad: 22, dmg: 38, stun: 18, kb: [150, -100], akb: [150, 320], stop: 5, h: 'high', fx: 'bntFistHit', sfx: 'bntFist' }],
    ev: [[6, 'bntPunchFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [6, 17],
  },
  JHD: {
    name: 'Âncora Solta', s: 10, a: 6, r: 18, air: true, landLag: 10,
    anim: [[0, { p: 'bntFall' }], [5, { p: 'bntAnchorW', gh: 0.3 }, 'o'], [10, { p: 'bntAnchor', gh: 0.9 }, 'snap'], [16, { p: 'bntAnchor', gh: 0.5 }], [34, { p: 'bntFall', gh: 0 }, 'sine']],
    impulse: [[10, 1100, 160]],
    hits: [{ f: 10, n: 6, seg: [BNT_SHAFT, BNT_ARM_F], pad: 26, dmg: 60, stun: 22, bstun: 14, kb: [160, -300], akb: [140, 720], gb: true, stop: 8, h: 'high', fx: 'bntWoodHit', sfx: 'bntTap', big: 1, chip: 4 }],
    ev: [[5, 'bntCoatFx'], [10, 'bntPushFx']],
  },
  JKD: {
    name: 'Pisão de Balsa', s: 7, a: 6, r: 14, air: true, landLag: 8,
    anim: [[0, { p: 'bntFall' }], [3, 'bntStompAirW', 'o'], [7, { p: 'bntStompAir', gh: 0.7 }, 'snap'], [13, { p: 'bntStompAir', gh: 0.4 }], [27, { p: 'bntFall', gh: 0 }, 'sine']],
    impulse: [[7, 900, 360]],
    hitBounce: [200, 680],
    hits: [{ f: 7, n: 6, seg: [BNT_LEG_HIP, BNT_HEEL_LOW], pad: 24, dmg: 50, stun: 22, kb: [300, 0], akb: [260, 380], stop: 6, h: 'high', fx: 'bntKickHit', sfx: 'bntKick' }],
    ev: [[7, 'bntKickFx']],
  },
});
