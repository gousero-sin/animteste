// Geleira, o Monge Feiticeiro do Gelo — golpes por direção, aéreos de ↓ e o combo neutro. Golpe de corpo existe (é
// monge), mas sempre com a geada junto: o disco toca e a geada estala, a agulha nasce dele, a couraça cobre o braço.
//   → leve   Passo de Geada       um passo e o disco toca o peito: a geada estala
//   ↑ leve   Agulha de Gelo       uma agulha nasce do disco para cima: lança curto
//   ↓ leve   Geada Rasteira       o disco toca o chão e a geada corre rente (baixo)
//   ← leve   Couraça de Geada     placas de geada cobrem o braço (armadura 2–9) e ele recua batendo com o dorso
//   → chute  Joelho de Granizo    o joelho entra com o granizo estalando
//   ↑ chute  Chute do Pingente    salta e chuta para cima, deixando um rastro de pingentes: lança
//   ← chute  Coice de Geada       de costas, o coice com a geada no calcanhar
//   no ar ↓  Palma Descendente · Martelo de Gelo (a geada forma a cabeça de um martelo no disco, quica) · Pisão de Granizo
//   LC       Três Reflexos        três clarões do espelho e um raio curto à queima-roupa
'use strict';

// corre até ficar a `gap` do rival (a posição dele do fim do quadro anterior: igual nos dois slots)
function glrChase(F, O, gap, maxV) {
  const q = glrFoe(O), d = (q.x - F.x) * F.face - gap;
  F.vx = F.face * clamp(d * 14, -maxV * 0.3, maxV);
}

Object.assign(GLR_DEF.poses, glrPoses({
  glrPassoW: { hip: [-8, -70], ln: 18, hd: -14, hF: [16, 14], hB: [-16, -22], fF: [30, 0], fB: [-36, 0], sa: -30, aux: 1 },
  glrPasso: { hip: [26, -64], ln: 30, hd: -24, hF: [50, 4], hB: [-20, -18], fF: [66, 0], fB: [-32, -6], sa: -8, glow: 0.6, aux: 1 },
  glrPassoEnd: { hip: [22, -66], ln: 26, hd: -20, hF: [44, 8], hB: [-18, -20], fF: [62, 0], fB: [-32, 0], sa: -16, aux: 1 },
  // agulha de gelo: o disco vem de baixo e a agulha nasce dele para o alto
  glrAgulhaW: { hip: [-4, -56], ln: 30, hd: -12, hF: [26, 30], hB: [-16, -6], fF: [34, 0], fB: [-38, 0], sa: 40, aux: 1 },
  glrAgulha: { hip: [10, -82], ln: 4, hd: -24, hF: [40, -30], hB: [-20, -28], fF: [42, 0], fB: [-30, -6], sa: -84, glow: 0.8, aux: 1 },
  glrAgulhaTop: { hip: [6, -88], ln: -8, hd: -28, hF: [30, -46], hB: [-22, -32], fF: [40, 0], fB: [-28, -10], sa: -94, glow: 0.4, aux: 1 },
  // geada rasteira: agacha e o disco toca o chão
  glrGeadaW: { hip: [-6, -56], ln: 30, hd: -14, hF: [22, 34], hB: [-16, -6], fF: [32, 0], fB: [-40, 0], sa: 60, aux: 1 },
  glrGeada: { hip: [12, -44], ln: 42, hd: -26, hF: [48, 40], hB: [-20, -14], fF: [56, 0], fB: [-44, 0], sa: 88, glow: 0.8, aux: 1 },
  // couraça de geada: o espelho de escudo, o dorso da mão bate e ele recua
  glrCouracaW: { hip: [-10, -72], ln: 12, hd: -10, hF: [20, -6], hB: [-20, -20], fF: [28, 0], fB: [-36, 0], sa: -90, glow: 0.6 },
  glrCouraca: { hip: [8, -70], ln: 22, hd: -18, hF: [46, 0], hB: [-24, -16], fF: [46, 0], fB: [-32, 0], sa: -40, glow: 1, aux: 1 },
  glrCouracaBack: { hip: [-18, -70], ln: 10, hd: -8, hF: [26, 10], hB: [-20, -20], fF: [24, 0], fB: [-48, 0], sa: -70, aux: 1 },
  // joelho de granizo
  glrJoelhoW: { hip: [-6, -80], ln: 12, hd: -12, hF: [24, 6], hB: [-20, -20], fF: [30, -10], fB: [-28, 0], sa: -70, aux: 1 },
  glrJoelho: { hip: [18, -86], ln: -2, hd: -14, hF: [30, 0], hB: [-24, -18], fF: [58, -36], fB: [-22, 0], sa: -60, glow: 0.4, aux: 1 },
  glrJoelhoEnd: { hip: [16, -82], ln: 6, hd: -14, hF: [28, 4], hB: [-22, -18], fF: [46, -18], fB: [-24, 0], sa: -64, aux: 1 },
  // chute do pingente
  glrPingKW: { hip: [-4, -56], ln: 26, hd: -12, hF: [26, 20], hB: [-18, -10], fF: [32, 0], fB: [-38, 0], sa: -30 },
  glrPingK: { hip: [8, -96], ln: -10, hd: -22, hF: [12, 10], hB: [-24, -10], fF: [40, -110], fB: [-8, -4], sa: -110, glow: 0.6 },
  glrPingKTop: { hip: [4, -98], ln: -16, hd: -26, hF: [8, 8], hB: [-24, -12], fF: [26, -86], fB: [-12, -24], sa: -120, glow: 0.3 },
  // coice de geada (de costas sob turn 1: o pé de trás aponta para o oponente)
  glrCoiceW: { hip: [-4, -78], ln: 30, hd: 6, hF: [16, 10], hB: [-14, -10], fF: [30, 0], fB: [-20, -30], sa: -80 },
  glrCoice: { hip: [6, -78], ln: 62, hd: 20, hF: [20, 20], hB: [-10, 4], fF: [24, 0], fB: [-104, -50], sa: -60, glow: 0.5 },
  // no ar ↓
  glrJPalmaW: { hip: [0, -90], ln: -6, hd: -4, hF: [16, -30], hB: [-18, -22], fF: [22, -40], fB: [-12, -22], sa: -110 },
  glrJPalma: { hip: [0, -88], ln: 30, hd: -16, hF: [40, 36], hB: [-22, -14], fF: [24, -36], fB: [-14, -16], sa: 70, glow: 0.5, aux: 1 },
  glrMartW: { hip: [0, -94], ln: -24, hd: 10, hF: [8, -50], hB: [-4, -46], fF: [16, -40], fB: [-16, -30], sa: -100, sg: 6, sb: 2, sbw: 1, glow: 0.6 },
  glrMart: { hip: [0, -80], ln: 50, hd: -16, hF: [44, 34], hB: [34, 30], fF: [-40, -40], fB: [-54, -30], sa: 90, sg: 6, sb: 2, sbw: 1, glow: 1 },
  glrPisaoW: { hip: [0, -92], ln: 6, hd: -6, hF: [16, 10], hB: [-18, -18], fF: [20, -54], fB: [-12, -36], sa: -90, aux: 1 },
  glrPisao: { hip: [0, -90], ln: -10, hd: 2, hF: [14, 6], hB: [-22, -18], fF: [58, -6], fB: [-14, -40], sa: -100, glow: 0.4, aux: 1 },
  // três reflexos: o espelho vira três vezes (cada clarão de geada) e o raio curto sai à queima-roupa
  glrRef1: { hip: [8, -70], ln: 22, hd: -20, hF: [44, -14], hB: [-22, -24], fF: [46, 0], fB: [-32, 0], sa: -40, glow: 1, aux: 1 },
  glrRef2: { hip: [10, -64], ln: 30, hd: -22, hF: [46, 20], hB: [-20, -16], fF: [48, 0], fB: [-34, 0], sa: 34, glow: 1, aux: 1 },
  glrRef3: { hip: [6, -78], ln: 10, hd: -26, hF: [36, -36], hB: [-24, -30], fF: [44, 0], fB: [-30, -4], sa: -86, glow: 1, aux: 1 },
  glrRefW: { hip: [-8, -70], ln: 16, hd: -14, hF: [16, 4], hB: [8, 2], fF: [34, 0], fB: [-38, 0], sa: -30, glow: 0.8, aux: 1 },
}));

Object.assign(MOVES.geleira, {
  LF: {
    name: 'Passo de Geada', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'glrPassoW', 'o'], [6, { p: 'glrPasso', gh: 0.5 }, 'snap'], [9, { p: 'glrPasso', gh: 0.2 }], [15, { p: 'glrPassoEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 3, box: [30, -142, 184, 72], dmg: 36, stun: 19, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'glrToque', sfx: 'glrToque' }],
    ev: [[3, 'glrPassoFx'], [6, 'glrToqueFx']],
  },
  LU: {
    name: 'Agulha de Gelo', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'glrAgulhaW', 'o'], [6, { p: 'glrAgulha', gh: 0.5 }, 'snap'], [9, { p: 'glrAgulhaTop', gh: 0.4 }], [14, { p: 'glrAgulhaTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 4, box: [14, -250, 86, 180], dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'glrPingente', sfx: 'glrTilin' }],
    ev: [[6, 'glrAgulhaFx']],
  },
  LD: {
    name: 'Geada Rasteira', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'glrGeadaW', 'o'], [6, { p: 'glrGeada', gh: 0.5 }, 'snap'], [9, 'glrGeada'], [15, 'glrGeadaW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, box: [30, -56, 180, 56], dmg: 32, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'glrToque', sfx: 'glrRaspa' }],
    ev: [[6, 'glrGeadaChaoFx']],
  },
  // couraça de geada: a armadura segura um golpe (do 2º ao 9º quadro) e o dorso da mão bate
  LB: {
    name: 'Couraça de Geada', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'glrCouracaW', 'o'], [6, { p: 'glrCouraca', gh: 0.5 }, 'snap'], [10, { p: 'glrCouraca', gh: 0.2 }], [15, { p: 'glrCouracaBack', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 80], [6, 260], [8, 0], [10, -420], [15, -120], [18, 0]],
    armor: [2, 9],
    hits: [{ f: 6, n: 4, box: [20, -150, 156, 84], dmg: 32, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'glrToque', sfx: 'glrTilin' }],
    ev: [[2, 'glrCouracaFx'], [6, 'glrToqueFx']],
  },
  KF: {
    name: 'Joelho de Granizo', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'glrJoelhoW', 'o'], [7, { p: 'glrJoelho', gh: 0.6 }, 'snap'], [13, { p: 'glrJoelho', gh: 0.2 }], [21, { p: 'glrJoelhoEnd', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 120], [6, 600], [12, 200], [16, 0]],
    hits: [{ f: 7, n: 6, seg: ['hip', 'kF'], pad: 32, dmg: 56, stun: 24, bstun: 14, kb: [540, 0], stop: 6, h: 'mid', fx: 'glrGranizo', sfx: 'glrSandalia', big: 1 }],
    ev: [[3, 'glrPassoFx'], [7, 'glrGranizoFx']],
  },
  KU: {
    name: 'Chute do Pingente', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'glrPingKW', 'o'], [8, { p: 'glrPingK', gh: 0.6 }, 'snap'], [12, { p: 'glrPingKTop', gh: 0.3 }], [20, { p: 'glrFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 80]],
    impulse: [[8, -740, 80]],
    hits: [{ f: 8, n: 5, seg: GLR_SEG_LEG, pad: 30, dmg: 54, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'glrPingente', sfx: 'glrSandalia', big: 1 }],
    ev: [[4, 'glrPassoFx'], [8, 'glrRastroPingenteFx']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice de Geada', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'glrCoiceW', turn: 0.5 }, 'i2'], [9, { p: 'glrCoice', turn: 1, gh: 0.6 }, 'snap'], [14, { p: 'glrCoice', turn: 1.1, gh: 0.2 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 140], [9, 40], [11, 0]],
    hits: [{ f: 9, n: 5, seg: GLR_SEG_COICE, pad: 24, dmg: 58, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'mid', fx: 'glrChute', sfx: 'glrSandalia', big: 1 }],
    ev: [[9, 'glrChuteFx']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Palma Descendente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'glrFall'], [3, 'glrJPalmaW', 'o'], [5, { p: 'glrJPalma', gh: 0.4 }, 'snap'], [9, 'glrJPalma'], [20, 'glrFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: GLR_SEG_ESP, pad: 22, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'glrToque', sfx: 'glrToque' }],
    ev: [[5, 'glrToqueFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // martelo de gelo: a geada forma a cabeça de um martelo em volta do disco, que desce com as duas mãos; quica
  JHD: {
    name: 'Martelo de Gelo', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'glrFall'], [5, { p: 'glrMartW', gh: 0.3 }, 'o'], [8, { p: 'glrMart', gh: 0.9 }, 'snap'], [22, { p: 'glrMart', gh: 0.4 }], [34, { p: 'glrFall', gh: 0 }, 'sine']],
    impulse: [[8, 1450, 110]],
    hits: [{ f: 8, n: 14, seg: [['hF', 'mid', 'tip'], ['hip', 'kF']], pad: 30, dmg: 62, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'glrLancaHit', sfx: 'glrRacha', big: 1 }],
    ev: [[5, 'glrCarregaFx'], [8, 'glrMarteloFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'glrTremorFx', o: { r: 80 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão de Granizo', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'glrFall'], [4, { p: 'glrPisaoW' }, 'o'], [6, { p: 'glrPisao', gh: 0.6 }, 'snap'], [22, { p: 'glrPisao', gh: 0.3 }], [32, 'glrFall', 'sine']],
    impulse: [[6, 1100, 820]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: GLR_SEG_PE, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'glrGranizo', sfx: 'glrSandalia' }],
    ev: [[6, 'glrGranizoFx']],
  },
  // ---------- combo fluido neutro: Três Reflexos ----------
  // o espelho vira três vezes (cada clarão de geada estala no rival) e o raio curto sai à queima-roupa
  LC: {
    name: 'Três Reflexos', s: 3, a: 22, r: 24, multi: true,
    anim: [
      [0, 'glrLasca'], [1, { p: 'glrRefW', gh: 0.2 }, 'o'], [3, { p: 'glrRef1', gh: 0.6 }, 'snap'], [7, 'glrRef1'],
      [9, { p: 'glrRef2', gh: 0.6 }, 'snap'], [13, 'glrRef2'], [15, { p: 'glrRef3', gh: 0.6 }, 'snap'], [18, 'glrRef3'],
      [20, { p: 'glrRaioW', gh: 0.4 }, 'o'], [22, { p: 'glrRaioP', gh: 1 }, 'snap'], [28, { p: 'glrRaioP', gh: 0.4 }], [37, { p: 'glrRaioEnd', gh: 0 }, 'o'], [49, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [20, -170, 130, 140], dmg: 22, stun: 26, bstun: 9, kb: [30, 0], stop: 3, h: 'mid', fx: 'glrClarao', sfx: 'glrReflexo' },
      { f: 9, n: 3, box: [20, -150, 130, 140], dmg: 24, stun: 26, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'glrClarao', sfx: 'glrReflexo' },
      { f: 15, n: 3, box: [20, -190, 130, 150], dmg: 24, stun: 26, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'glrClarao', sfx: 'glrReflexo' },
      { f: 22, n: 4, box: [20, -160, 240, 120], dmg: 46, stun: 36, bstun: 16, kb: [860, -340], akb: [860, -360], wb: true, stop: 10, h: 'mid', fx: 'glrRaioFrio', sfx: 'glrRaio', big: 2 },
    ],
    ev: [[3, 'glrClaraoFx'], [9, 'glrClaraoFx'], [15, 'glrClaraoFx'], [20, 'glrCarregaFx'], [22, 'glrRaioCurtoFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) glrChase(F, O, 92, 560);
      if (!glrCanHold(F, O)) return;
      if (f >= 4 && f <= 21) { glrPin(M, F, 'hitMid', { solta: f === 21 }); glrChase(F, O, 96, 260); }
    },
    cancel: ['X'], cw: [26, 45],
  },
});
