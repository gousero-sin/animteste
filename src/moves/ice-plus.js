// Monge do Gelo — golpes por direção, aéreos de ↓ e o combo neutro. Golpes de trabalho: a pá empurra, raspa, vira e
// bate; o velho não avisa (quase sem antecipação) e segura a pose depois do golpe.
//   → leve   Passo de Pá          um passo e a lâmina vai de frente
//   ↑ leve   Borda que Sobe       a borda de ferro sobe rente ao corpo: lança curto
//   ↓ leve   Raspar o Pé          a lâmina raspa a canela (raspa: enche a pá)
//   ← leve   Volta de Cabo        o T bate e ele já recua puxando a pá
//   → chute  Joelho do Velho      o joelho ossudo entra com o corpo atrás
//   ↑ chute  Chute do Beiral      salta e chuta para cima: lança
//   ← chute  Coice Curvado        pá debaixo do braço, coice para trás com o tronco quase no chão
//   no ar ↓  Borda Descendente · Martelo de Cabo (o T desce como martelo, quica) · Pisão de Neve (pisão que quica)
//   LC       Três Pazadas         três pazadas de trabalho; na terceira o corpo torce e despeja o rival com a neve
'use strict';

Object.assign(MGL_DEF.poses, mglPoses({
  mglPassoW: { hip: [-8, -70], ln: 18, hd: -14, hF: [16, 30], hB: [-6, 30], fF: [30, 0], fB: [-36, 0], sa: 8, sg: 80, sb: 18 },
  mglPasso: { hip: [26, -64], ln: 30, hd: -24, hF: [50, 26], hB: [26, 30], fF: [66, 0], fB: [-32, -6], sa: 4, sg: 46, sb: 12, aux: 0.6 },
  mglPassoEnd: { hip: [22, -66], ln: 26, hd: -20, hF: [44, 28], hB: [20, 30], fF: [62, 0], fB: [-32, 0], sa: 8, sg: 54, sb: 12 },
  // borda que sobe: a lâmina de lado sobe rente ao corpo
  mglBordaW: { hip: [-4, -56], ln: 30, hd: -12, hF: [30, 48], hB: [6, 46], fF: [34, 0], fB: [-38, 0], sa: 50, sg: 70, sb: 14 },
  mglBorda: { hip: [10, -82], ln: 4, hd: -24, hF: [44, -20], hB: [18, -10], fF: [42, 0], fB: [-30, -6], sa: -48, sg: 60, sb: 12, aux: 0.6 },
  mglBordaTop: { hip: [6, -88], ln: -8, hd: -28, hF: [32, -38], hB: [10, -28], fF: [40, 0], fB: [-28, -10], sa: -74, sg: 60, sb: 12 },
  // raspar o pé: agacha e a lâmina raspa rente
  mglRaspW: { hip: [-6, -56], ln: 30, hd: -14, hF: [20, 46], hB: [-2, 44], fF: [32, 0], fB: [-40, 0], sa: 22, sg: 80, sb: 16 },
  mglRasp: { hip: [12, -44], ln: 42, hd: -26, hF: [48, 40], hB: [24, 42], fF: [56, 0], fB: [-44, 0], sa: 18, sg: 48, sb: 12, aux: 1 },
  // volta de cabo
  mglVoltaW: { hip: [-6, -70], ln: 16, hd: -14, hF: [16, 24], hB: [-6, 26], fF: [30, 0], fB: [-36, 0], sa: 166, sg: 28, sb: 18 },
  mglVolta: { hip: [12, -68], ln: 24, hd: -22, hF: [46, 4], hB: [24, 8], fF: [48, 0], fB: [-32, -4], sa: 174, sg: 34, sb: 20 },
  mglVoltaBack: { hip: [-18, -70], ln: 10, hd: -8, hF: [26, 34], hB: [2, 32], fF: [24, 0], fB: [-48, 0], sa: 40, sg: 66, sb: 14 },
  // joelho do velho
  mglJoelhoW: { hip: [-6, -80], ln: 12, hd: -12, hF: [24, 20], hB: [2, 22], fF: [30, -10], fB: [-28, 0], sa: 60, sg: 50, sb: 10 },
  mglJoelho: { hip: [18, -86], ln: -2, hd: -14, hF: [30, 10], hB: [6, 16], fF: [58, -36], fB: [-22, 0], sa: 70, sg: 44, sb: 10 },
  mglJoelhoEnd: { hip: [16, -82], ln: 6, hd: -14, hF: [28, 14], hB: [4, 18], fF: [46, -18], fB: [-24, 0], sa: 64, sg: 48, sb: 10 },
  // chute do beiral
  mglBeiralKW: { hip: [-4, -56], ln: 26, hd: -12, hF: [26, 34], hB: [2, 32], fF: [32, 0], fB: [-38, 0], sa: 40, sg: 60, sb: 12 },
  mglBeiralK: { hip: [8, -96], ln: -10, hd: -22, hF: [10, 30], hB: [-12, 24], fF: [40, -110], fB: [-8, -4], sa: 160, sg: 30, sb: 0, sbw: 0 },
  mglBeiralKTop: { hip: [4, -98], ln: -16, hd: -26, hF: [6, 30], hB: [-14, 22], fF: [26, -86], fB: [-12, -24], sa: 164, sg: 30, sb: 0, sbw: 0 },
  // coice curvado (de costas sob turn 1: o pé de trás aponta para o oponente); a pá debaixo do braço
  mglCoiceW: { hip: [-4, -78], ln: 30, hd: 6, hF: [-2, 40], hB: [10, 30], fF: [30, 0], fB: [-20, -30], sa: 170, sg: 34, sb: 0, sbw: 0 },
  mglCoice: { hip: [6, -78], ln: 62, hd: 20, hF: [10, 46], hB: [-6, 44], fF: [24, 0], fB: [-104, -50], sa: 176, sg: 34, sb: 0, sbw: 0 },
  // no ar ↓
  mglBDescW: { hip: [0, -90], ln: -6, hd: -4, hF: [16, -30], hB: [0, -22], fF: [22, -40], fB: [-12, -22], sa: -30, sg: 60, sb: 10 },
  mglBDesc: { hip: [0, -88], ln: 30, hd: -16, hF: [40, 40], hB: [18, 38], fF: [24, -36], fB: [-14, -16], sa: 70, sg: 46, sb: 10 },
  mglMartW: { hip: [0, -94], ln: -24, hd: 10, hF: [8, -50], hB: [-8, -44], fF: [16, -40], fB: [-16, -30], sa: -100, sg: 96, sb: 76 },
  mglMart: { hip: [0, -80], ln: 50, hd: -16, hF: [44, 34], hB: [24, 36], fF: [-40, -40], fB: [-54, -30], sa: 100, sg: 100, sb: 80, glow: 0.4 },
  mglPisaoW: { hip: [0, -92], ln: 6, hd: -6, hF: [16, 30], hB: [-4, 26], fF: [20, -54], fB: [-12, -36], sa: 160, sg: 30, sb: 0, sbw: 0 },
  mglPisao: { hip: [0, -90], ln: -10, hd: 2, hF: [12, 30], hB: [-10, 24], fF: [58, -6], fB: [-14, -40], sa: 164, sg: 30, sb: 0, sbw: 0 },
  // três pazadas: de cima pela frente, de baixo voltando e o corpo inteiro torcido na terceira
  mglPaz1W: { hip: [-6, -74], ln: 4, hd: -12, hF: [8, -30], hB: [-10, -20], fF: [30, 0], fB: [-34, 0], sa: -130, sg: 62, sb: 12 },
  mglPaz1: { hip: [14, -62], ln: 36, hd: -24, hF: [46, 32], hB: [20, 30], fF: [52, 0], fB: [-34, -2], sa: 24, sg: 74, sb: 16, aux: 1 },
  mglPaz2W: { hip: [8, -58], ln: 40, hd: -22, hF: [40, 48], hB: [14, 46], fF: [48, 0], fB: [-36, 0], sa: 60, sg: 70, sb: 14 },
  mglPaz2: { hip: [10, -78], ln: 4, hd: -26, hF: [42, -26], hB: [18, -16], fF: [50, 0], fB: [-32, -6], sa: -40, sg: 62, sb: 12, aux: 1 },
  mglPaz3W: { hip: [-10, -72], ln: -14, hd: -6, hF: [-4, -36], hB: [-20, -26], fF: [40, 0], fB: [-40, 0], sa: -160, sg: 64, sb: 12, turn: 0.35 },
  mglPaz3: { hip: [22, -56], ln: 44, hd: -28, hF: [52, 30], hB: [26, 32], fF: [62, 0], fB: [-36, -6], sa: 26, sg: 78, sb: 16, aux: 1, glow: 0.8 },
}));

Object.assign(MOVES.ice, {
  LF: {
    name: 'Passo de Pá', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'mglPassoW', 'o'], [6, { p: 'mglPasso', gh: 0.5 }, 'snap'], [9, { p: 'mglPasso', gh: 0.2 }], [15, { p: 'mglPassoEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 3, seg: MGL_SEG_PA, pad: 22, dmg: 34, stun: 19, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'mglHit', sfx: 'mglScrape' }],
    ev: [[3, 'mglStepFx'], [6, 'mglSnowPuff']],
  },
  LU: {
    name: 'Borda que Sobe', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'mglBordaW', 'o'], [6, { p: 'mglBorda', gh: 0.5 }, 'snap'], [9, { p: 'mglBordaTop', gh: 0.4 }], [14, { p: 'mglBordaTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 4, seg: MGL_SEG_PA, pad: 24, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'mglHit', sfx: 'mglTok' }],
    ev: [[6, 'mglSnowUp']],
  },
  LD: {
    name: 'Raspar o Pé', s: 6, a: 3, r: 13, mglRaspa: true,
    anim: [[0, 'ready'], [3, 'mglRaspW', 'o'], [6, { p: 'mglRasp', gh: 0.5 }, 'snap'], [9, 'mglRasp'], [15, 'mglRaspW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [7, 0]],
    hits: [{ f: 6, n: 3, seg: MGL_SEG_PA, pad: 22, dmg: 32, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'mglHit', sfx: 'mglScrape' }],
    ev: [[6, 'mglScrapeLine']],
  },
  LB: {
    name: 'Volta de Cabo', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'mglVoltaW', 'o'], [5, { p: 'mglVolta', gh: 0.5 }, 'snap'], [9, { p: 'mglVolta', gh: 0.2 }], [14, { p: 'mglVoltaBack', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [5, 100], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: MGL_SEG_T, pad: 22, dmg: 32, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'mglHit', sfx: 'mglTok' }],
    ev: [[5, 'mglTokFx'], [9, 'mglStepFx']],
  },
  KF: {
    name: 'Joelho do Velho', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'mglJoelhoW', 'o'], [7, { p: 'mglJoelho', gh: 0.6 }, 'snap'], [13, { p: 'mglJoelho', gh: 0.2 }], [21, { p: 'mglJoelhoEnd', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 120], [6, 600], [12, 200], [16, 0]],
    hits: [{ f: 7, n: 6, seg: ['hip', 'kF'], pad: 26, dmg: 56, stun: 24, bstun: 14, kb: [540, 0], stop: 6, h: 'mid', fx: 'mglHit', sfx: 'mglTok', big: 1 }],
    ev: [[3, 'mglStepFx'], [7, 'mglKickFx']],
  },
  KU: {
    name: 'Chute do Beiral', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'mglBeiralKW', 'o'], [8, { p: 'mglBeiralK', gh: 0.6 }, 'snap'], [12, { p: 'mglBeiralKTop', gh: 0.3 }], [20, { p: 'mglFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -740, 60]],
    hits: [{ f: 8, n: 5, seg: MGL_SEG_LEG, pad: 24, dmg: 54, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'mglHit', sfx: 'mglStraw', big: 1 }],
    ev: [[4, 'mglStepFx'], [8, 'mglKickFx']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice Curvado', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'mglCoiceW', turn: 0.5 }, 'i2'], [9, { p: 'mglCoice', turn: 1, gh: 0.6 }, 'snap'], [14, { p: 'mglCoice', turn: 1.1, gh: 0.2 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 140], [9, 40], [11, 0]],
    hits: [{ f: 9, n: 5, seg: MGL_SEG_COICE, pad: 24, dmg: 58, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'mid', fx: 'mglHit', sfx: 'mglStraw', big: 1 }],
    ev: [[9, 'mglKickFx']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Borda Descendente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'mglFall'], [3, 'mglBDescW', 'o'], [5, { p: 'mglBDesc', gh: 0.4 }, 'snap'], [9, 'mglBDesc'], [20, 'mglFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: MGL_SEG_PA, pad: 22, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'mglHit', sfx: 'mglTok' }],
    ev: [[5, 'mglTokFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // martelo de cabo: segura a pá pela lâmina e o T desce como martelo; quica quem está embaixo
  JHD: {
    name: 'Martelo de Cabo', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'mglFall'], [5, { p: 'mglMartW', gh: 0.3 }, 'o'], [8, { p: 'mglMart', gh: 0.9 }, 'snap'], [22, { p: 'mglMart', gh: 0.4 }], [34, { p: 'mglFall', gh: 0 }, 'sine']],
    impulse: [[8, 1450, 110]],
    hits: [{ f: 8, n: 14, seg: [['hF', 'mid', 'tip'], ['hip', 'kF']], pad: 28, dmg: 62, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'mglBig', sfx: 'mglKnock', big: 1 }],
    ev: [[5, 'mglLoadFx'], [8, 'mglTokFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'mglQuakeFx', o: { r: 80 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão de Neve', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'mglFall'], [4, { p: 'mglPisaoW' }, 'o'], [6, { p: 'mglPisao', gh: 0.6 }, 'snap'], [22, { p: 'mglPisao', gh: 0.3 }], [32, 'mglFall', 'sine']],
    impulse: [[6, 1100, 820]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: MGL_SEG_PE, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'mglHit', sfx: 'mglStraw' }],
    ev: [[6, 'mglKickFx']],
  },
  // ---------- combo fluido neutro: Três Pazadas ----------
  // esquerda, direita, esquerda: cada pazada joga um arco de neve; na terceira o corpo torce inteiro e despeja o rival
  LC: {
    name: 'Três Pazadas', s: 3, a: 22, r: 24, multi: true,
    anim: [
      [0, 'mglT'], [1, { p: 'mglPaz1W', gh: 0.2 }, 'o'], [3, { p: 'mglPaz1', gh: 0.7 }, 'snap'], [7, 'mglPaz1'],
      [9, { p: 'mglPaz2W', gh: 0.3 }, 'o'], [12, { p: 'mglPaz2', gh: 0.8 }, 'snap'], [15, 'mglPaz2'],
      [18, { p: 'mglPaz3W', gh: 0.5 }, 'o'], [22, { p: 'mglPaz3', gh: 1 }, 'snap'], [28, { p: 'mglPaz3', gh: 0.4 }], [37, { p: 'mglPazEnd', gh: 0 }, 'o'], [49, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: MGL_SEG_PA, pad: 26, dmg: 24, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'mglHit', sfx: 'mglScrape' },
      { f: 12, n: 3, seg: MGL_SEG_PA, pad: 26, dmg: 26, stun: 26, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'mglHit', sfx: 'mglScrape' },
      { f: 22, n: 4, box: [10, -170, 180, 170], dmg: 66, stun: 36, bstun: 16, kb: [860, -340], akb: [860, -360], wb: true, stop: 10, h: 'mid', fx: 'mglBig', sfx: 'mglCrunch', big: 2 },
    ],
    ev: [[3, 'mglSnowArc'], [12, 'mglSnowArc'], [18, 'mglLoadFx'], [22, 'mglDumpFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 92, 560);
      if (!mglCanHold(F, O)) return;
      mglPin(M, F, O, f, 4, 21, 'hitMid');
      if (f >= 4 && f <= 19) chaseTo(F, O, 92, 260);
      if (f >= 20 && f <= 23) F.vx = F.face * 220;
    },
    cancel: ['X'], cw: [26, 45],
  },
});
