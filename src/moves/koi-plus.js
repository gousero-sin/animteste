// Koi, a Carpa que Sobe a Cachoeira — golpes por direção, Cabeçada de Fundo (↓ pesado), Volta do Cardume (← pesado),
// aéreos de ↓ e o combo neutro. Tudo em arcos de nado: nenhuma mão anda em linha reta.
//   → leve   Braçada             braçada de crawl avançando · Dourada: o salto d'água bate mais uma vez, mais longe
//   ↑ leve   Barbatana Alta      a mão sobe de fio como barbatana dorsal: lança curto
//   ↓ leve   Toque de Bigode     deita na frente e os dedos tocam a canela como os bigodes da carpa
//   ← leve   Volta na Água       o dorso da mão bate e ele já desliza para trás numa volta
//   ↓ pesado Cabeçada de Fundo   abaixa até o fundo e sobe de cabeça: levanta o rival
//   ← pesado Volta do Cardume    gira com as duas carpas: o contra-giro traz o rival para 90
//   → chute  Chute de Cauda      gira e a perna bate de lado como a cauda · Dourada: o salto d'água
//   ↑ chute  Joelho de Salto     salta com o joelho: lança
//   ← chute  Coice de Escama     vira de costas e o calcanhar sai como coice
//   no ar ↓  Gota Reta · Queda de Barriga (a barriga cai inteira, quica) · Pisão de Cauda (pisão em diagonal que quica)
//   LC       Três Braçadas       três golpes nadando no lugar, cada um mais fundo; no último a carpa clara passa pelo braço
'use strict';

Object.assign(KOI_DEF.poses, koiPoses({
  // braçada (crawl): o braço sai por cima e entra na frente
  koiCrawlW: { hip: [-8, -70], ln: 8, hd: -8, hF: [-12, -52], hB: [24, 14], fF: [32, 0], fB: [-44, 0], aux: 0.4 },
  koiCrawl: { hip: [30, -62], ln: 34, hd: -18, hF: [60, 2], hB: [-40, 10], fF: [74, 0], fB: [-36, -8], aux: 1 },
  koiCrawlEnd: { hip: [24, -64], ln: 26, hd: -14, hF: [40, 22], hB: [-34, 12], fF: [70, 0], fB: [-36, 0], aux: 0.5 },
  // barbatana alta: a mão sobe de fio, de baixo para cima, na frente do peito
  koiFinUpW: { hip: [-4, -58], ln: 24, hd: -8, hF: [14, 40], hB: [-30, 20], fF: [36, 0], fB: [-40, 0], aux: 0.3 },
  koiFinUp: { hip: [10, -82], ln: 6, hd: -16, hF: [52, -26], hB: [-30, 12], fF: [42, 0], fB: [-32, -6], aux: 1 },
  koiFinTop: { hip: [6, -90], ln: -10, hd: -24, hF: [26, -58], hB: [-32, 4], fF: [40, 0], fB: [-26, -14], aux: 0.6 },
  // toque de bigode: deita na frente, os dedos esticados rente ao chão
  koiBarbelW: { hip: [-6, -56], ln: 28, hd: -8, hF: [-8, 30], hB: [24, 10], fF: [36, 0], fB: [-42, 0], aux: 0.3 },
  koiBarbel: { hip: [16, -44], ln: 46, hd: -16, hF: [44, 44], hB: [-30, 8], fF: [64, 0], fB: [-46, 0], aux: 0.8, pl: 22, pa: 30 },
  // volta na água
  koiTurnW: { hip: [-6, -70], ln: 4, hd: -6, hF: [-14, -6], hB: [24, 4], fF: [34, 0], fB: [-40, 0], aux: 0.3 },
  koiTurn: { hip: [14, -70], ln: 18, hd: -10, hF: [58, -14], hB: [-30, 12], fF: [50, 0], fB: [-34, -4], aux: 1 },
  koiTurnBack: { hip: [-18, -72], ln: -8, hd: 2, hF: [30, -2], hB: [-36, -12], fF: [24, 0], fB: [-50, -8], aux: 0.6 },
  // cabeçada de fundo: desce até o fundo e sobe de cabeça
  koiDeepHeadW: { hip: [-4, -40], ln: 50, hd: 10, hF: [30, 44], hB: [-20, 40], fF: [36, 0], fB: [-44, 0], aux: 0.4 },
  koiDeepHead: { hip: [30, -88], ln: 14, hd: -30, hF: [40, -36], hB: [-30, -10], fF: [52, 0], fB: [-20, -8], glow: 0.8, aux: 1 },
  // volta do cardume (meia volta: x invertido sob turn 1)
  koiSchoolW: { hip: [-6, -72], ln: 8, hd: -6, hF: [30, -12], hB: [-20, 10], fF: [34, 0], fB: [-40, 0], aux: 0.4 },
  koiSchool: { hip: [4, -76], ln: -16, hd: -6, hF: [-40, -20], hB: [-44, 4], fF: [38, 0], fB: [-42, 0], glow: 0.7, aux: 1 },
  koiSchoolEnd: { hip: [8, -74], ln: 10, hd: -8, hF: [36, -6], hB: [-28, 10], fF: [40, 0], fB: [-40, 0], aux: 0.4 },
  // chute de cauda: gira e a perna bate de lado
  koiTailKickW: { hip: [-8, -80], ln: 14, hd: -4, hF: [24, 6], hB: [-30, 0], fF: [24, -30], fB: [-24, 0], aux: 0.4 },
  koiTailKick: { hip: [8, -82], ln: -26, hd: 2, hF: [12, 10], hB: [-40, -6], fF: [92, -50], fB: [-30, 0], aux: 1 },
  koiTailKickEnd: { hip: [14, -80], ln: -8, hd: -6, hF: [24, 10], hB: [-34, 8], fF: [62, -16], fB: [-32, 0], aux: 0.5 },
  // joelho de salto
  koiLeapKneeW: { hip: [-4, -58], ln: 24, hd: -8, hF: [30, 20], hB: [-30, 16], fF: [34, 0], fB: [-40, 0], aux: 0.3 },
  koiLeapKnee: { hip: [10, -96], ln: -4, hd: -20, hF: [40, -30], hB: [-30, -6], fF: [32, -58], fB: [-10, -4], aux: 1 },
  koiLeapKneeTop: { hip: [4, -98], ln: -14, hd: -24, hF: [24, -50], hB: [-30, -14], fF: [24, -62], fB: [-14, -24], aux: 0.6 },
  // coice de escama (de costas sob turn 1: o pé de trás aponta para o oponente)
  koiMuleW: { hip: [-4, -82], ln: 20, hd: 4, hF: [24, 10], hB: [-30, 6], fF: [30, 0], fB: [-20, -30], aux: 0.3 },
  koiMule: { hip: [6, -84], ln: 40, hd: 14, hF: [22, 30], hB: [-4, 32], fF: [26, 0], fB: [-100, -64], aux: 1 },
  // no ar ↓
  koiDropW: { hip: [0, -90], ln: -6, hd: -2, hF: [20, -40], hB: [-28, 0], fF: [22, -40], fB: [-12, -22], aux: 0.3 },
  koiDrop: { hip: [0, -88], ln: 30, hd: -14, hF: [46, 38], hB: [-30, 0], fF: [24, -36], fB: [-14, -16], aux: 1 },
  koiBellyW: { hip: [0, -94], ln: -24, hd: 14, hF: [30, -46], hB: [-24, -42], fF: [16, -40], fB: [-16, -30], aux: 0.5 },
  koiBelly: { hip: [0, -78], ln: 84, hd: -18, hF: [52, 14], hB: [-30, 24], fF: [-58, -40], fB: [-70, -30], glow: 0.6, aux: 1 },
  koiStompW: { hip: [0, -92], ln: 6, hd: -6, hF: [28, -24], hB: [-26, -6], fF: [20, -54], fB: [-12, -36], aux: 0.3 },
  koiStomp: { hip: [0, -90], ln: -10, hd: 4, hF: [24, -20], hB: [-30, -6], fF: [56, -6], fB: [-14, -40], aux: 0.8 },
  // três braçadas: o braço da frente por cima, o de trás por cima, e os dois juntos no fundo (peito)
  koiStrokeAW: { hip: [-4, -74], ln: 6, hd: -8, hF: [-10, -56], hB: [24, 16], fF: [34, 0], fB: [-40, 0], aux: 0.4 },
  koiStrokeA: { hip: [14, -70], ln: 24, hd: -12, hF: [58, 10], hB: [-26, 20], fF: [50, 0], fB: [-36, -4], aux: 1 },
  koiStrokeBW: { hip: [6, -72], ln: 14, hd: -10, hF: [40, 20], hB: [-14, -56], fF: [48, 0], fB: [-36, 0], aux: 0.5 },
  koiStrokeB: { hip: [18, -68], ln: 28, hd: -14, hF: [-14, 22], hB: [56, 8], fF: [54, 0], fB: [-36, -4], aux: 1 },
  koiDeepW: { hip: [-6, -62], ln: 4, hd: -10, hF: [10, -58], hB: [-4, -56], fF: [44, 0], fB: [-40, 0], aux: 0.6, glow: 0.5 },
  koiDeep: { hip: [22, -58], ln: 40, hd: -18, hF: [60, 6], hB: [54, 16], fF: [70, 0], fB: [-40, -4], glow: 1, aux: 1, pl: 60, pa: 0 },
}));

Object.assign(MOVES.koi, {
  LF: {
    name: 'Braçada', s: 6, a: 3, r: 13, lateHits: 6,
    anim: [[0, 'ready'], [3, 'koiCrawlW', 'o'], [6, { p: 'koiCrawl', gh: 0.6 }, 'snap'], [9, { p: 'koiCrawl', gh: 0.3 }], [15, { p: 'koiCrawlEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 600], [8, 220], [11, 0]],
    hits: [
      { f: 6, n: 3, seg: KOI_HAND, pad: 20, dmg: 34, stun: 19, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'koiSlap', sfx: 'koiSlap' },
      { f: 11, n: 3, box: [36, -150, 110 + KOI_LEAP_REACH, 110], dmg: KOI_LEAP_DMG, stun: 20, bstun: 8, kb: [180, 0], stop: 3, h: 'mid', fx: 'koiLeapHit', sfx: 'koiSplash', koiForm: 1 },
    ],
    ev: [[3, 'koiRunStart'], [6, 'koiStrokeFx'], [11, 'koiLeapFx']],
  },
  LU: {
    name: 'Barbatana Alta', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'koiFinUpW', 'o'], [6, { p: 'koiFinUp', gh: 0.6 }, 'snap'], [9, { p: 'koiFinTop', gh: 0.5 }], [14, { p: 'koiFinTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 210], [7, 0]],
    hits: [{ f: 6, n: 4, seg: KOI_HAND, pad: 22, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'koiSlap', sfx: 'koiSlap' }],
    ev: [[6, 'koiStrokeFx']],
  },
  LD: {
    name: 'Toque de Bigode', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'koiBarbelW', 'o'], [6, { p: 'koiBarbel', gh: 0.6 }, 'snap'], [9, 'koiBarbel'], [15, 'koiBarbelW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: [KOI_HAND, KOI_WATER], pad: 22, dmg: 32, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'koiSlap', sfx: 'koiSlap' }],
    ev: [[6, 'koiBarbelFx']],
  },
  LB: {
    name: 'Volta na Água', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'koiTurnW', 'o'], [5, { p: 'koiTurn', gh: 0.7 }, 'snap'], [9, { p: 'koiTurn', gh: 0.3 }], [14, { p: 'koiTurnBack', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [5, 120], [6, -80], [9, -440], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: KOI_HAND, pad: 20, dmg: 32, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'koiSlap', sfx: 'koiSlap' }],
    ev: [[9, 'koiStrokeFx']],
  },
  // cabeçada de fundo: desce até o fundo e sobe de cabeça — levanta o rival
  HD: {
    name: 'Cabeçada de Fundo', s: 12, a: 5, r: 22,
    desc: 'Abaixa até rente ao chão como a carpa que toca o fundo e sobe de cabeça: levanta o rival para o alto.',
    anim: [[0, 'ready'], [5, { p: 'koiDeepHeadW', gh: 0.2 }, 'o'], [10, { p: 'koiDeepHeadW', hip: [0, -38] }], [12, { p: 'koiDeepHead', gh: 1 }, 'snap'], [17, 'koiDeepHead'], [26, { p: 'koiFall', gh: 0 }, 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [6, 200], [10, 460], [13, 200], [15, 0]],
    hits: [{ f: 12, n: 5, seg: [KOI_HEAD, KOI_HAND], pad: 28, dmg: 66, stun: 30, bstun: 15, kb: [90, -1020], akb: [90, -1040], stop: 8, h: 'low', fx: 'koiHeavy', sfx: 'koiHeavy', big: 1, chip: 3 }],
    ev: [[5, 'koiFloorTouch'], [12, 'koiGeyserFx']],
    jc: true, cancel: ['S', 'X'], cw: [12, 28],
  },
  // volta do cardume: meia volta com as duas carpas; o contra-giro traz o rival para perto
  HB: {
    name: 'Volta do Cardume', s: 15, a: 5, r: 18,
    anim: [
      [0, 'ready'], [6, { p: 'koiSchoolW', turn: 0, gh: 0.2 }, 'o'], [11, { p: 'koiSchool', turn: 0.7, gh: 0.5 }, 'i2'], [15, { p: 'koiSchool', turn: 1, gh: 1 }, 'snap'],
      [20, { p: 'koiSchool', turn: 1.2, gh: 0.4 }], [27, { p: 'koiSchoolEnd', turn: 2 }, 'o'], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 140], [16, 60], [20, 0]],
    hits: [{ f: 15, n: 5, box: [10, -200, 230, 170], dmg: 72, stun: 28, bstun: 16, kb: [0, 0], pullTo: 90, stop: 9, h: 'mid', fx: 'koiTail', sfx: 'koiTail', big: 1, chip: 3 }],
    ev: [[11, 'koiSchoolFx']],
  },
  KF: {
    name: 'Chute de Cauda', s: 7, a: 6, r: 17, lateHits: 5,
    anim: [[0, 'ready'], [3, 'koiTailKickW', 'o'], [7, { p: 'koiTailKick', gh: 0.7 }, 'snap'], [13, { p: 'koiTailKick', gh: 0.3 }], [21, { p: 'koiTailKickEnd', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 120], [6, 620], [12, 220], [16, 0]],
    hits: [
      { f: 7, n: 6, seg: KOI_LEG_HIP, pad: 22, dmg: 56, stun: 24, bstun: 14, kb: [540, 0], stop: 6, h: 'mid', fx: 'koiTail', sfx: 'koiTail', big: 1 },
      { f: 14, n: 3, box: [40, -150, 120 + KOI_LEAP_REACH, 120], dmg: KOI_LEAP_DMG, stun: 22, bstun: 8, kb: [260, 0], stop: 3, h: 'mid', fx: 'koiLeapHit', sfx: 'koiSplash', koiForm: 1 },
    ],
    ev: [[3, 'koiRunStart'], [7, 'koiKickArc'], [14, 'koiLeapFx']],
  },
  KU: {
    name: 'Joelho de Salto', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'koiLeapKneeW', 'o'], [8, { p: 'koiLeapKnee', gh: 0.7 }, 'snap'], [12, { p: 'koiLeapKneeTop', gh: 0.4 }], [20, { p: 'koiFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [8, 60]],
    impulse: [[8, -760, 60]],
    hits: [{ f: 8, n: 5, seg: KOI_LEG_HIP, pad: 24, dmg: 54, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'koiTail', sfx: 'koiTail', big: 1 }],
    ev: [[4, 'koiFloorTouch'], [8, 'koiTailUpFx']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice de Escama', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'koiMuleW', turn: 0.5 }, 'i2'], [9, { p: 'koiMule', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'koiMule', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 160], [9, 40], [11, 0]],
    hits: [{ f: 9, n: 5, seg: KOI_HEEL_HIP, pad: 22, dmg: 58, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'koiScale', sfx: 'koiTail', big: 1 }],
    ev: [[9, 'koiScaleFx']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Gota Reta', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'koiFall'], [3, 'koiDropW', 'o'], [5, { p: 'koiDrop', gh: 0.5 }, 'snap'], [9, 'koiDrop'], [20, 'koiFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: KOI_HAND, pad: 22, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'koiSlap', sfx: 'koiSlap' }],
    ev: [[5, 'koiStrokeFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // queda de barriga: a carpa cai de barriga, inteira; quica quem está embaixo
  JHD: {
    name: 'Queda de Barriga', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'koiFall'], [5, { p: 'koiBellyW', gh: 0.3 }, 'o'], [8, { p: 'koiBelly', gh: 1 }, 'snap'], [22, { p: 'koiBelly', gh: 0.5 }], [34, { p: 'koiFall', gh: 0 }, 'sine']],
    impulse: [[8, 1550, 120]],
    hits: [{ f: 8, n: 14, box: [-60, -110, 170, 120], dmg: 62, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'koiHeavy', sfx: 'koiHeavy', big: 1 }],
    ev: [[5, 'koiFinFx'], [8, 'koiPlungeFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'koiBellyFx', o: { r: 90 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão de Cauda', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'koiFall'], [4, { p: 'koiStompW' }, 'o'], [6, { p: 'koiStomp', gh: 0.7 }, 'snap'], [22, { p: 'koiStomp', gh: 0.4 }], [32, 'koiFall', 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: KOI_LEG, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'koiTail', sfx: 'koiTail' }],
    ev: [[6, 'koiKickArc']],
  },
  // ---------- combo fluido neutro: Três Braçadas ----------
  // nadando no lugar: o braço da frente por cima, o de trás por cima e os dois juntos no fundo — a carpa clara atravessa
  // o braço no último e a água estoura no rival
  LC: {
    name: 'Três Braçadas', s: 3, a: 22, r: 24, multi: true,
    anim: [
      [0, 'koiBack'], [1, { p: 'koiStrokeAW', gh: 0.2 }, 'o'], [3, { p: 'koiStrokeA', gh: 0.7 }, 'snap'], [6, 'koiStrokeA'],
      [8, { p: 'koiStrokeBW', gh: 0.3 }, 'o'], [11, { p: 'koiStrokeB', gh: 0.8 }, 'snap'], [14, 'koiStrokeB'],
      [17, { p: 'koiDeepW', gh: 0.5 }, 'o'], [21, { p: 'koiDeep', gh: 1 }, 'snap'], [27, { p: 'koiDeep', gh: 0.4 }], [36, { p: 'koiSlapEnd', gh: 0 }, 'o'], [48, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: KOI_HAND, pad: 24, dmg: 24, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'koiSlap', sfx: 'koiSlap' },
      { f: 11, n: 3, seg: KOI_ELB, pad: 24, dmg: 26, stun: 26, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'koiSlap', sfx: 'koiSlap' },
      { f: 21, n: 4, box: [10, -170, 170, 170], dmg: 66, stun: 36, bstun: 16, kb: [860, -340], akb: [860, -360], wb: true, stop: 10, h: 'mid', fx: 'koiCarpBurst', sfx: 'koiHeavy', big: 2 },
    ],
    ev: [[3, 'koiStrokeFx'], [11, 'koiStrokeFx'], [17, 'koiCarpCall'], [21, 'koiCarpThrough']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 78, 560);
      if (!koiCanHold(F, O)) return;
      koiPin(M, F, O, f, 4, 20, 'hitMid');
      if (f >= 4 && f <= 18) chaseTo(F, O, 70, 260);
      if (f >= 19 && f <= 22) F.vx = F.face * 220;
    },
    cancel: ['X'], cw: [25, 44],
  },
});
