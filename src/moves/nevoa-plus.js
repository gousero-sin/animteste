// Monge da Névoa — golpes por direção, aéreos de ↓ e o combo neutro. Tudo como água: o corpo escorre, a ponta pinga.
//   → leve   Passo que Escorre        desliza rente e a ponta pica a canela da frente
//   ↑ leve   Palma que Evapora        a palma sobe de baixo como vapor: lança curto
//   ↓ leve   Respingo no Tornozelo    a ponta da sombrinha pinga no tornozelo
//   ← leve   Volta da Copa            a sombrinha fechada gira na mão e a haste bate de lado
//   → chute  Chute de Maré Baixa      avança rente, o pé enfaixado como onda que entra na areia
//   ↑ chute  Chute de Bruma           o pé sobe por dentro de um sopro de bruma: lança
//   ← chute  Calcanhar de Remanso     vira de costas e o calcanhar volta como água de remanso
//   no ar ↓  Pingo Vertical · Bica Curta (a ponta desce, quica no chão) · Pisão de Chuva Grossa (desce em diagonal)
//   LC       Goteira                  três pingos de dedos e a copa aberta como tigela que despeja no rival
'use strict';

Object.assign(NVO_DEF.poses, nvoPoses({
  // passo que escorre: o corpo escorrega para a frente e a ponta pica baixo
  nvoSlideW: { hip: [-6, -74], ln: -6, hd: 10, hF: [8, 16], hB: [22, 26], fF: [28, 0], fB: [-34, 0], sa: 20, sg: 42 },
  nvoSlide: { hip: [30, -64], ln: 16, hd: 4, hF: [54, 10], hB: [-30, 14], fF: [74, 0], fB: [-36, -4], sa: 18, sg: 20 },
  nvoSlideEnd: { hip: [26, -66], ln: 12, hd: 6, hF: [42, 16], hB: [-26, 18], fF: [70, 0], fB: [-36, 0], sa: 30, sg: 28 },
  // palma que evapora: sobe de baixo, de fio, a mão de trás aberta
  nvoRisePalmW: { hip: [-2, -58], ln: 22, hd: 10, hF: [-4, 20], hB: [16, 40], fF: [32, 0], fB: [-34, 0], sa: -130 },
  nvoRisePalm: { hip: [10, -84], ln: 0, hd: -12, hF: [-6, 14], hB: [50, -36], fF: [40, 0], fB: [-30, -6], sa: -126, glow: 0.4 },
  nvoRisePalmTop: { hip: [6, -90], ln: -10, hd: -18, hF: [-8, 10], hB: [30, -54], fF: [38, 0], fB: [-26, -12], sa: -126 },
  // respingo no tornozelo: abaixa e a ponta pinga rente ao chão
  nvoAnkleW: { hip: [-4, -60], ln: 18, hd: 12, hF: [14, 22], hB: [20, 30], fF: [34, 0], fB: [-38, 0], sa: 40, sg: 44 },
  nvoAnkle: { hip: [14, -52], ln: 32, hd: 4, hF: [48, 30], hB: [-24, 20], fF: [58, 0], fB: [-40, 0], sa: 38, sg: 18 },
  // volta da copa: a sombrinha gira na mão e a haste bate de lado; ele escorre para trás
  nvoTwirlW: { hip: [-4, -78], ln: -6, hd: 8, hF: [16, -6], hB: [20, 26], fF: [30, 0], fB: [-30, 0], sa: -160, sg: 56 },
  nvoTwirl: { hip: [14, -74], ln: 12, hd: 4, hF: [44, -6], hB: [-24, 22], fF: [46, 0], fB: [-30, 0], sa: 10, sg: 56 },
  nvoTwirlBack: { hip: [-18, -76], ln: -10, hd: 10, hF: [24, 8], hB: [-30, 10], fF: [22, 0], fB: [-48, -6], sa: 100, sg: 54 },
  // chute de maré baixa: rente, o pé chega de lado
  nvoTideKickW: { hip: [-8, -78], ln: 4, hd: 10, hF: [-4, 18], hB: [20, 22], fF: [24, -22], fB: [-26, 0] },
  nvoTideKick: { hip: [14, -76], ln: -14, hd: 10, hF: [-10, 22], hB: [16, 10], fF: [92, -30], fB: [-24, 0] },
  nvoTideKickEnd: { hip: [18, -76], ln: -6, hd: 10, hF: [-6, 20], hB: [18, 18], fF: [62, -10], fB: [-26, 0] },
  // chute de bruma: o pé sobe reto, alto
  nvoMistKickW: { hip: [-4, -60], ln: 18, hd: 10, hF: [-2, 20], hB: [26, 24], fF: [30, 0], fB: [-34, 0] },
  nvoMistKick: { hip: [6, -90], ln: -22, hd: -6, hF: [-14, 10], hB: [-30, 0], fF: [44, -130], fB: [-14, 0], glow: 0.3 },
  nvoMistKickTop: { hip: [2, -92], ln: -26, hd: -10, hF: [-14, 8], hB: [-30, -4], fF: [24, -150], fB: [-14, -4] },
  // calcanhar de remanso (de costas sob turn 1: o pé de trás aponta para o oponente)
  nvoMuleW: { hip: [-4, -82], ln: 18, hd: 6, hF: [-6, 20], hB: [-28, 6], fF: [30, 0], fB: [-20, -30] },
  nvoMule: { hip: [6, -84], ln: 36, hd: 14, hF: [-4, 28], hB: [-8, 32], fF: [26, 0], fB: [-100, -62] },
  // no ar ↓
  nvoDownTipW: { hip: [0, -94], ln: -4, hd: 6, hF: [16, -30], hB: [-24, 4], fF: [18, -40], fB: [-12, -22], sa: -100, sg: 40 },
  nvoDownTip: { hip: [0, -90], ln: 14, hd: 14, hF: [30, 40], hB: [-24, 0], fF: [20, -36], fB: [-14, -16], sa: 80, sg: 16 },
  nvoGutterW: { hip: [0, -96], ln: -16, hd: 6, hF: [10, -50], hB: [-6, -44], fF: [16, -40], fB: [-12, -26], sa: -96, sg: 44, sb: 70 },
  nvoGutter: { hip: [0, -92], ln: 10, hd: 16, hF: [18, 44], hB: [10, 30], fF: [14, -40], fB: [-12, -30], sa: 88, sg: 30, sb: 60, glow: 0.4 },
  nvoStompW: { hip: [0, -94], ln: 6, hd: 6, hF: [20, -26], hB: [-24, -6], fF: [18, -56], fB: [-12, -36] },
  nvoStomp: { hip: [0, -90], ln: -12, hd: 8, hF: [16, -20], hB: [-28, -6], fF: [52, -4], fB: [-14, -40] },
  // goteira: três pingos de dedos; a copa de boca para cima como tigela e o despejo
  nvoFlickA: { hip: [12, -76], ln: 4, hd: 6, hF: [-2, 18], hB: [50, -28], fF: [44, 0], fB: [-28, 0], sa: -120 },
  nvoFlickB: { hip: [14, -76], ln: 6, hd: 4, hF: [-2, 18], hB: [54, -20], fF: [46, 0], fB: [-28, 0], sa: -120 },
  nvoFlickW: { hip: [8, -78], ln: 0, hd: 8, hF: [-2, 18], hB: [30, -14], fF: [42, 0], fB: [-28, 0], sa: -120 },
  nvoBowlW: { hip: [6, -82], ln: -4, hd: 4, hF: [30, -48], hB: [20, 10], fF: [42, 0], fB: [-30, 0], sa: 84, sg: 10, aux: 1 },
  nvoBowl: { hip: [10, -84], ln: -6, hd: 2, hF: [40, -54], hB: [24, -8], fF: [44, 0], fB: [-30, 0], sa: 70, sg: 10, aux: 1 },
  nvoBowlPour: { hip: [14, -82], ln: 6, hd: 8, hF: [44, -48], hB: [30, -20], fF: [46, 0], fB: [-30, 0], sa: 18, sg: 10, aux: 1, glow: 0.4 },
}));

Object.assign(MOVES.nevoa, {
  LF: {
    name: 'Passo que Escorre', s: 7, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'nvoSlideW', 'o'], [7, { p: 'nvoSlide', gh: 0.7 }, 'snap'], [10, { p: 'nvoSlide', gh: 0.3 }], [14, { p: 'nvoSlideEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 620], [8, 240], [11, 0]],
    hits: [{ f: 7, n: 3, seg: NVO_TIP, pad: 20, dmg: 36, stun: 19, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'nvoTap', sfx: 'nvoTap' }],
    ev: [[3, 'nvoSlideFx'], [7, 'nvoTipFx']],
  },
  LU: {
    name: 'Palma que Evapora', s: 7, a: 3, r: 16,
    anim: [[0, 'ready'], [4, 'nvoRisePalmW', 'o'], [7, { p: 'nvoRisePalm', gh: 0.6 }, 'snap'], [10, { p: 'nvoRisePalmTop', gh: 0.4 }], [16, { p: 'nvoRisePalmTop', gh: 0 }], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [8, 0]],
    hits: [{ f: 7, n: 3, seg: NVO_PALM_B, pad: 24, dmg: 38, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'nvoSteam', sfx: 'nvoHiss' }],
    ev: [[7, 'nvoSteamPuff']],
  },
  LD: {
    name: 'Respingo no Tornozelo', s: 5, a: 2, r: 10,
    anim: [[0, 'ready'], [3, 'nvoAnkleW', 'o'], [5, { p: 'nvoAnkle', gh: 0.6 }, 'snap'], [7, 'nvoAnkle'], [11, 'nvoAnkleW', 'o'], [17, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [6, 0]],
    hits: [{ f: 5, n: 2, seg: NVO_TIP, pad: 22, dmg: 30, stun: 18, bstun: 11, kb: [160, 0], stop: 4, h: 'low', fx: 'nvoTap', sfx: 'nvoTap' }],
    ev: [[5, 'nvoAnkleFx']],
  },
  LB: {
    name: 'Volta da Copa', s: 8, a: 3, r: 14,
    anim: [[0, 'ready'], [4, 'nvoTwirlW', 'o'], [8, { p: 'nvoTwirl', gh: 0.8 }, 'snap'], [11, { p: 'nvoTwirl', gh: 0.3 }], [16, { p: 'nvoTwirlBack', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 100], [9, -60], [12, -440], [16, -120], [19, 0]],
    hits: [{ f: 8, n: 3, seg: [NVO_HASTE, NVO_HAND], pad: 22, dmg: 38, stun: 19, bstun: 12, kb: [280, 0], stop: 5, h: 'mid', fx: 'nvoSplash', sfx: 'nvoStaff' }],
    ev: [[4, 'nvoTwirlFx']],
  },
  // fogo interior e água mole ficam em nevoa-special.js (HD, HB)
  KF: {
    name: 'Chute de Maré Baixa', s: 9, a: 3, r: 15,
    anim: [[0, 'ready'], [4, 'nvoTideKickW', 'o'], [9, { p: 'nvoTideKick', gh: 0.7 }, 'snap'], [12, { p: 'nvoTideKick', gh: 0.3 }], [18, { p: 'nvoTideKickEnd', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [7, 600], [12, 200], [15, 0]],
    hits: [{ f: 9, n: 3, seg: NVO_LEG_HIP, pad: 22, dmg: 50, stun: 22, bstun: 14, kb: [520, 0], stop: 6, h: 'mid', fx: 'nvoSplash', sfx: 'nvoKickHit', big: 1 }],
    ev: [[3, 'nvoSlideFx'], [9, 'nvoKickArc']],
  },
  KU: {
    name: 'Chute de Bruma', s: 8, a: 3, r: 18,
    anim: [[0, 'ready'], [4, 'nvoMistKickW', 'o'], [8, { p: 'nvoMistKick', gh: 0.7 }, 'snap'], [11, { p: 'nvoMistKickTop', gh: 0.4 }], [18, { p: 'nvoMistKickTop', gh: 0 }], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [8, 40], [10, 0]],
    hits: [{ f: 8, n: 3, seg: NVO_LEG_HIP, pad: 24, dmg: 52, stun: 30, kb: [60, -1100], akb: [60, -1060], stop: 6, h: 'high', fx: 'nvoSteam', sfx: 'nvoKickHit', big: 1 }],
    ev: [[4, 'nvoFloorTouch'], [8, 'nvoSteamPuff']],
    jc: true, cw: [8, 24],
  },
  KB: {
    name: 'Calcanhar de Remanso', s: 10, a: 3, r: 18,
    anim: [[0, 'ready'], [5, { p: 'nvoMuleW', turn: 0.5 }, 'i2'], [10, { p: 'nvoMule', turn: 1, gh: 0.7 }, 'snap'], [13, { p: 'nvoMule', turn: 1.1, gh: 0.3 }], [20, { p: 'ready', turn: 2, gh: 0 }, 'o'], [31, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 150], [10, 40], [12, 0]],
    hits: [{ f: 10, n: 3, seg: NVO_HEEL_HIP, pad: 22, dmg: 56, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'mid', fx: 'nvoSplash', sfx: 'nvoKickHit', big: 1 }],
    ev: [[10, 'nvoKickArc']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Pingo Vertical', s: 6, a: 3, r: 11, air: true, landLag: 5,
    anim: [[0, 'nvoFall'], [3, 'nvoDownTipW', 'o'], [6, { p: 'nvoDownTip', gh: 0.5 }, 'snap'], [9, 'nvoDownTip'], [20, 'nvoFall', 'sine']],
    hits: [{ f: 6, n: 3, seg: NVO_TIP, pad: 22, dmg: 36, stun: 18, kb: [140, -100], akb: [140, 320], stop: 4, h: 'high', fx: 'nvoTap', sfx: 'nvoTap' }],
    ev: [[6, 'nvoTipFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [6, 16],
  },
  // bica curta: a ponta desce como água de calha e quica quem está embaixo
  JHD: {
    name: 'Bica Curta', s: 10, a: 4, r: 12, air: true, landEnds: true, landLag: 12, lateHits: 14,
    anim: [[0, 'nvoFall'], [5, { p: 'nvoGutterW', gh: 0.3 }, 'o'], [10, { p: 'nvoGutter', gh: 1 }, 'snap'], [24, { p: 'nvoGutter', gh: 0.5 }], [26, { p: 'nvoFall', gh: 0 }, 'sine']],
    impulse: [[10, 1500, 80]],
    hits: [{ f: 10, n: 16, seg: [NVO_HASTE, NVO_HAND], pad: 26, dmg: 62, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1080], gb: true, stop: 8, h: 'high', fx: 'nvoHeavy', sfx: 'nvoGutter', big: 1 }],
    ev: [[5, 'nvoShakeFx'], [10, 'nvoGutterFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'nvoGutterLand', o: { r: 80 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão de Chuva Grossa', s: 8, a: 4, r: 12, air: true, landEnds: true, landLag: 8, lateHits: 12,
    anim: [[0, 'nvoFall'], [4, { p: 'nvoStompW' }, 'o'], [8, { p: 'nvoStomp', gh: 0.7 }, 'snap'], [22, { p: 'nvoStomp', gh: 0.4 }]],
    impulse: [[8, 1150, 820]],
    hitBounce: [240, 760],
    hits: [{ f: 8, n: 16, seg: NVO_LEG, pad: 22, dmg: 54, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'nvoSplash', sfx: 'nvoKickHit' }],
    ev: [[8, 'nvoKickArc']],
  },
  // ---------- combo fluido neutro: Goteira ----------
  // três pingos de dedos na cara; a copa aberta vira tigela de boca para cima na altura do rival, inclina e despeja nele a
  // água que juntou: ele dobra de joelhos
  LC: {
    name: 'Goteira', s: 3, a: 25, r: 22, multi: true,
    anim: [
      [0, 'nvoPoke2'], [1, { p: 'nvoFlickW', gh: 0.2 }, 'o'], [3, { p: 'nvoFlickA', gh: 0.5 }, 'snap'], [5, 'nvoFlickW', 'o'], [7, { p: 'nvoFlickB', gh: 0.5 }, 'snap'], [9, 'nvoFlickW', 'o'],
      [11, { p: 'nvoFlickA', gh: 0.6 }, 'snap'], [14, { p: 'nvoBowlW', gh: 0.3 }, 'o'], [20, { p: 'nvoBowl', gh: 0.2 }, 'sine'], [24, { p: 'nvoBowlPour', gh: 0.8 }, 'snap'],
      [30, { p: 'nvoBowlPour', sa: 6 }], [38, { p: 'nvoShakeEnd', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: NVO_PALM_B, pad: 24, dmg: 16, stun: 28, bstun: 9, kb: [30, 0], stop: 2, h: 'mid', fx: 'nvoTap', sfx: 'nvoDrip' },
      { f: 7, n: 2, seg: NVO_PALM_B, pad: 24, dmg: 16, stun: 28, bstun: 9, kb: [0, 0], stop: 2, h: 'mid', fx: 'nvoTap', sfx: 'nvoDrip' },
      { f: 11, n: 2, seg: NVO_PALM_B, pad: 24, dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 2, h: 'mid', fx: 'nvoTap', sfx: 'nvoDrip' },
      { f: 24, n: 4, box: [20, -230, 170, 230], dmg: 62, stun: 40, bstun: 16, kb: [220, 0], stop: 10, h: 'mid', fx: 'nvoPourHit', sfx: 'nvoGutter', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'nvoFlickFx'], [7, 'nvoFlickFx'], [11, 'nvoFlickFx'], [14, 'nvoBowlFx'], [24, 'nvoBowlPourFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 76, 560);
      if (!nvoCanHold(F, O)) return;
      nvoPin(M, F, O, f, 4, 26, 'hitMid');
      if (f >= 4 && f <= 22) chaseTo(F, O, 78, 240);
      // despejou: o rival dobra de joelhos debaixo da água
      if (f >= 25 && f <= 27 && (F.hitMask & 8) && O.st === 'hitstun' && O.anim !== 'nvoDrench') playAnim(O, 'nvoDrench');
    },
    cancel: ['X'], cw: [27, 46],
  },
});
