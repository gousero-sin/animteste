// Tiamara, a Voz do Leviatã — golpes por direção, Cauda (↓ pesado), Volta de Manga (← pesado), aéreos de ↓ e o combo
// neutro. Os de corpo são fracos de propósito (15% abaixo da tabela): quem bate de verdade é a serpente.
//   → leve   Passo de Reza          passo curto e a ponta do cajado à frente, como quem abre caminho numa procissão
//   ↑ leve   Conchas ao Alto        o chocalho sobe em arco por cima da cabeça: lança
//   ↓ leve   Batida no Chão         a ponta do cajado bate rente ao chão, na canela dele
//   ← leve   Meia-Volta             o cajado gira por trás e ela já recua
//   ↓ pesado Cauda                  ela varre o chão com o cajado e a cauda da serpente varre 200 para cada lado do ponto DELA
//   ← pesado Volta de Manga         giro de cajado com as mangas abertas; o contra-giro traz o rival para 90
//   → chute  Chute de Sandália      empurrão com a sola, a túnica abre
//   ↑ chute  Joelho que Sobe        o joelho sobe com o corpo todo: lança
//   ← chute  Calcanhar de Volta     meia volta e o calcanhar fecha
//   no ar ↓  Ponta que Desce · Queda de Cajado (o cajado fincado como estaca, quica) · Pisão de Sandália (diagonal, quica no alvo)
//   LC       Três Chamadas          três batidas de cajado; a cada uma, um anel do corpo da serpente rompe o chão sob o rival
'use strict';

Object.assign(CHAR_DEFS.levi.poses, lvtPoses({
  // passo de reza
  lvtStepW: { hip: [-8, -66], ln: 4, hd: 6, hF: [10, 12], hB: [6, 2], fF: [16, 0], fB: [-26, 0], sa: -30, sg: 80 },
  lvtStep: { hip: [24, -62], ln: 18, hd: -4, hF: [46, -4], hB: [10, 6], fF: [54, 0], fB: [-22, -6], sa: -4, sg: 54, glow: 0.3 },
  lvtStepEnd: { hip: [20, -64], ln: 14, hd: 0, hF: [38, 4], hB: [8, 6], fF: [50, 0], fB: [-22, 0], sa: -16, sg: 62 },
  // conchas ao alto
  lvtUpW: { hip: [-4, -56], ln: 20, hd: 8, hF: [24, 28], hB: [-4, 18], fF: [20, 0], fB: [-24, 0], sa: 50, sg: 50 },
  lvtUp: { hip: [8, -76], ln: 0, hd: -14, hF: [34, -24], hB: [-12, 4], fF: [30, 0], fB: [-20, -6], sa: -50, sg: 44, glow: 0.5 },
  lvtUpTop: { hip: [4, -82], ln: -10, hd: -20, hF: [20, -50], hB: [-16, -4], fF: [28, 0], fB: [-18, -8], sa: -104, sg: 50 },
  // batida no chão
  lvtLowW: { hip: [-6, -60], ln: 10, hd: 4, hF: [16, -6], hB: [4, 10], fF: [20, 0], fB: [-24, 0], sa: -40, sg: 80 },
  lvtLow: { hip: [16, -48], ln: 32, hd: 0, hF: [40, 22], hB: [-12, 18], fF: [44, 0], fB: [-26, 0], sa: 34, sg: 46, glow: 0.2 },
  // meia-volta: o cajado passa por trás e a ponta bate na frente; ela já sai recuando
  lvtTurnW: { hip: [-4, -68], ln: -4, hd: 4, hF: [-14, 0], hB: [12, 8], fF: [18, 0], fB: [-22, 0], sa: 190, sg: 60 },
  lvtTurn: { hip: [10, -66], ln: 14, hd: -2, hF: [44, -4], hB: [-12, 10], fF: [34, 0], fB: [-20, 0], sa: 6, sg: 54, glow: 0.3 },
  lvtTurnBack: { hip: [-14, -68], ln: -8, hd: 6, hF: [22, 10], hB: [-24, -6], fF: [14, 0], fB: [-36, -6], sa: -70, sg: 90 },
  // a cauda chamada: ela varre o chão com o cajado, de um lado para o outro
  lvtSwayW: { hip: [-8, -58], ln: 14, hd: 6, hF: [-10, 26], hB: [20, 10], fF: [18, 0], fB: [-26, 0], sa: 150, sg: 48 },
  lvtSway: { hip: [10, -54], ln: 22, hd: 2, hF: [40, 30], hB: [-20, 4], fF: [30, 0], fB: [-24, 0], sa: 30, sg: 50, glow: 1 },
  // volta de manga (meia volta: x invertido sob turn 1)
  lvtSpinW: { hip: [-6, -68], ln: 4, hd: 4, hF: [30, -10], hB: [-24, 10], fF: [20, 0], fB: [-24, 0], sa: -150, sg: 70, sb: 40, sbw: 1 },
  lvtSpin: { hip: [4, -70], ln: -14, hd: -4, hF: [-34, -24], hB: [-40, -6], fF: [22, 0], fB: [-26, 0], sa: 190, sg: 60, glow: 0.6 },
  lvtSpinEnd: { hip: [6, -68], ln: 8, hd: 2, hF: [32, 0], hB: [-22, 10], fF: [24, 0], fB: [-24, 0], sa: -60, sg: 90 },
  // chute de sandália
  lvtPushW: { hip: [-8, -70], ln: -6, hd: 6, hF: [20, 16], hB: [4, 8], fF: [16, -30], fB: [-20, 0], sa: -94, sg: 96 },
  lvtPush: { hip: [0, -70], ln: -20, hd: 6, hF: [16, 20], hB: [-24, 4], fF: [84, -36], fB: [-22, 0], sa: -100, sg: 96, glow: 0.2 },
  lvtPushEnd: { hip: [8, -68], ln: -6, hd: 4, hF: [20, 20], hB: [-16, 8], fF: [54, -12], fB: [-22, 0], sa: -92, sg: 96 },
  // joelho que sobe
  lvtRiseW: { hip: [-4, -56], ln: 18, hd: 6, hF: [26, 24], hB: [-6, 18], fF: [20, 0], fB: [-24, 0], sa: -86, sg: 72 },
  lvtRiseKnee: { hip: [8, -92], ln: -4, hd: -14, hF: [28, -20], hB: [-24, -6], fF: [32, -58], fB: [-10, -4], sa: -96, sg: 70, glow: 0.4 },
  lvtRiseTop: { hip: [4, -94], ln: -12, hd: -20, hF: [20, -34], hB: [-26, -12], fF: [22, -62], fB: [-14, -24], sa: -104, sg: 70 },
  // calcanhar de volta (de costas sob turn 1: o pé de trás aponta para o rival)
  lvtHeelW: { hip: [-4, -82], ln: -4, hd: 2, hF: [20, 8], hB: [-24, 6], fF: [24, -36], fB: [-24, 0], sa: -90, sg: 92 },
  lvtHeel: { hip: [6, -84], ln: 24, hd: 10, hF: [16, 24], hB: [-4, 24], fF: [20, 0], fB: [-94, -66], sa: -60, sg: 80, glow: 0.3 },
  // no ar ↓
  lvtAirTipW: { hip: [0, -90], ln: -6, hd: 2, hF: [18, -30], hB: [-20, -6], fF: [16, -40], fB: [-12, -24], sa: -120, sg: 60 },
  lvtAirTip: { hip: [0, -86], ln: 24, hd: -10, hF: [36, 24], hB: [-24, 4], fF: [18, -36], fB: [-12, -16], sa: 70, sg: 46, glow: 0.3 },
  lvtPogoW: { hip: [0, -92], ln: -10, hd: 10, hF: [16, -36], hB: [-6, -40], fF: [14, -40], fB: [-12, -28], sa: -100, sg: 70, sb: 34, sbw: 1 },
  lvtPogo: { hip: [0, -96], ln: 8, hd: 14, hF: [12, 16], hB: [2, 8], fF: [14, -34], fB: [-10, -30], sa: 92, sg: 30, sb: 10, sbw: 1, glow: 0.6 },
  lvtStompW: { hip: [0, -90], ln: 6, hd: 2, hF: [24, -20], hB: [-22, -6], fF: [18, -54], fB: [-12, -36], sa: -100, sg: 84 },
  lvtStomp: { hip: [0, -88], ln: -10, hd: 6, hF: [22, -18], hB: [-26, -4], fF: [52, -6], fB: [-12, -40], sa: -110, sg: 84, glow: 0.3 },
}));

Object.assign(MOVES.levi, {
  LF: {
    name: 'Passo de Reza', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'lvtStepW', 'o'], [6, { p: 'lvtStep', gh: 0.5 }, 'snap'], [9, { p: 'lvtStep', gh: 0.2 }], [15, { p: 'lvtStepEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 3, seg: LVT_STAFF, pad: 18, dmg: 29, stun: 19, bstun: 11, kb: [210, 0], stop: 4, h: 'mid', fx: 'lvtTap', sfx: 'lvtTap' }],
    ev: [[3, 'lvtStepFx'], [6, 'lvtTapFx']],
  },
  LU: {
    name: 'Conchas ao Alto', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'lvtUpW', 'o'], [6, { p: 'lvtUp', gh: 0.6 }, 'snap'], [9, { p: 'lvtUpTop', gh: 0.4 }], [14, { p: 'lvtUpTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [7, 0]],
    hits: [{ f: 6, n: 4, seg: [LVT_STAFF, LVT_HAND], pad: 22, dmg: 29, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'lvtShell', sfx: 'lvtRattle' }],
    ev: [[6, 'lvtArcFx']],
  },
  LD: {
    name: 'Batida no Chão', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'lvtLowW', 'o'], [6, { p: 'lvtLow', gh: 0.5 }, 'snap'], [9, 'lvtLow'], [15, 'lvtLowW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: LVT_STAFF, pad: 20, dmg: 27, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'lvtSplash', sfx: 'lvtTap' }],
    ev: [[6, 'lvtFloorFx']],
  },
  LB: {
    name: 'Meia-Volta', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'lvtTurnW', 'o'], [5, { p: 'lvtTurn', gh: 0.6 }, 'snap'], [9, { p: 'lvtTurn', gh: 0.2 }], [14, { p: 'lvtTurnBack', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [5, 120], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: LVT_STAFF, pad: 18, dmg: 27, stun: 18, bstun: 12, kb: [270, 0], stop: 4, h: 'high', fx: 'lvtTap', sfx: 'lvtTap' }],
    ev: [[2, 'lvtShake'], [9, 'lvtArcFx']],
  },
  // a cauda: ela varre o chão com o cajado e a cauda da serpente varre o ponto DELA (não o da Tiamara)
  HD: {
    name: 'Cauda', s: 14, a: 4, r: 20,
    desc: 'Ela varre o chão com o cajado e a cauda da serpente rompe o chão no ponto onde a serpente está: varre 200 para cada lado, baixo, e quica quem pega.',
    anim: [[0, 'ready'], [6, { p: 'lvtSwayW', gh: 0.2 }, 'o'], [11, { p: 'lvtSwayW', hip: [-10, -56] }, 'sine'], [14, { p: 'lvtSway', gh: 0.7 }, 'snap'], [18, 'lvtSway'], [28, { p: 'lvtSway', glow: 0.3 }, 'o'], [38, 'ready', 'sine']],
    proj: [[14, 'lvtTail']],
    ev: [[6, 'lvtShake'], [14, 'lvtCallFx']],
    cancel: ['X'], cw: [14, 30],
  },
  // volta de manga: meia volta, o cajado passa por cima e as mangas abrem; o contra-giro traz o rival
  HB: {
    name: 'Volta de Manga', s: 15, a: 5, r: 18,
    anim: [
      [0, 'ready'], [6, { p: 'lvtSpinW', turn: 0, gh: 0.2 }, 'o'], [11, { p: 'lvtSpin', turn: 0.7, gh: 0.5 }, 'i2'], [15, { p: 'lvtSpin', turn: 1, gh: 1 }, 'snap'],
      [20, { p: 'lvtSpin', turn: 1.2, gh: 0.4 }], [27, { p: 'lvtSpinEnd', turn: 2 }, 'o'], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 140], [16, 60], [20, 0]],
    hits: [{ f: 15, n: 5, box: [10, -190, 210, 170], dmg: 60, stun: 28, bstun: 16, kb: [0, 0], pullTo: 90, stop: 9, h: 'mid', fx: 'lvtShell', sfx: 'lvtRattle', big: 1, chip: 3 }],
    ev: [[6, 'lvtShake'], [11, 'lvtSleeveFx']],
  },
  KF: {
    name: 'Chute de Sandália', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'lvtPushW', 'o'], [7, { p: 'lvtPush', gh: 0.6 }, 'snap'], [13, { p: 'lvtPush', gh: 0.3 }], [21, { p: 'lvtPushEnd', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 120], [6, 560], [12, 200], [16, 0]],
    hits: [{ f: 7, n: 6, seg: LVT_LEG_HIP, pad: 20, dmg: 48, stun: 24, bstun: 14, kb: [540, 0], stop: 6, h: 'mid', fx: 'lvtTap', sfx: 'lvtWake', big: 1 }],
    ev: [[3, 'lvtStepFx'], [7, 'lvtRobeFx']],
  },
  KU: {
    name: 'Joelho que Sobe', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'lvtRiseW', 'o'], [8, { p: 'lvtRiseKnee', gh: 0.6 }, 'snap'], [12, { p: 'lvtRiseTop', gh: 0.3 }], [20, { p: 'lvtFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [8, 60]],
    impulse: [[8, -760, 60]],
    hits: [{ f: 8, n: 5, seg: LVT_LEG_HIP, pad: 24, dmg: 46, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'lvtTap', sfx: 'lvtWake', big: 1 }],
    ev: [[4, 'lvtScrape'], [8, 'lvtLiftFx']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Calcanhar de Volta', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'lvtHeelW', turn: 0.5 }, 'i2'], [9, { p: 'lvtHeel', turn: 1, gh: 0.6 }, 'snap'], [14, { p: 'lvtHeel', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 180], [9, 40], [11, 0]],
    hits: [{ f: 9, n: 5, seg: LVT_HEEL_HIP, pad: 22, dmg: 49, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'lvtTap', sfx: 'lvtWake', big: 1 }],
    ev: [[9, 'lvtRobeFx']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Ponta que Desce', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'lvtFall'], [3, 'lvtAirTipW', 'o'], [5, { p: 'lvtAirTip', gh: 0.5 }, 'snap'], [9, 'lvtAirTip'], [20, 'lvtFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: LVT_STAFF, pad: 18, dmg: 29, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'lvtTap', sfx: 'lvtTap' }],
    ev: [[5, 'lvtTapFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // o cajado fincado para baixo como estaca: desce reto e a ponta crava; no pouso, a água sobe em coroa
  JHD: {
    name: 'Queda de Cajado', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'lvtFall'], [5, { p: 'lvtPogoW', gh: 0.3 }, 'o'], [8, { p: 'lvtPogo', gh: 0.9 }, 'snap'], [22, { p: 'lvtPogo', gh: 0.5 }], [34, { p: 'lvtFall', gh: 0 }, 'sine']],
    impulse: [[8, 1600, 60]],
    hits: [{ f: 8, n: 14, seg: [['hF', 'tip'], ['hip', 'kF', 'fF']], pad: 22, dmg: 52, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'lvtShell', sfx: 'lvtStaff', big: 1 }],
    ev: [[5, 'lvtShake'], [8, 'lvtDropFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'lvtCrownFx', o: { r: 80 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão de Sandália', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'lvtFall'], [4, { p: 'lvtStompW' }, 'o'], [6, { p: 'lvtStomp', gh: 0.6 }, 'snap'], [22, { p: 'lvtStomp', gh: 0.3 }], [32, 'lvtFall', 'sine']],
    impulse: [[6, 1100, 820]],
    hitBounce: [240, 760],
    hits: [{ f: 6, n: 16, seg: LVT_LEG, pad: 20, dmg: 39, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'lvtTap', sfx: 'lvtTap' }],
    ev: [[6, 'lvtRobeFx']],
  },
  // ---------- combo fluido neutro: Três Chamadas ----------
  // três batidas de cajado; a cada uma um anel do corpo da serpente rompe o chão sob o rival; na última ela ergue a mão
  // e o corpo inteiro sai do chão, jogando-o longe
  LC: {
    name: 'Três Chamadas', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'lvtRattle'], [1, { p: 'lvtStampW', gh: 0.2 }, 'o'], [3, { p: 'lvtStamp', gh: 0.6 }, 'snap'], [6, 'lvtStamp'],
      [9, { p: 'lvtStampW', hip: [2, -70] }, 'o'], [12, { p: 'lvtStamp', hip: [12, -60], gh: 0.6 }, 'snap'], [15, { p: 'lvtStamp', hip: [12, -60] }],
      [18, { p: 'lvtStampW', hip: [10, -70] }, 'o'], [21, { p: 'lvtStamp', hip: [20, -58], gh: 0.7 }, 'snap'], [24, { p: 'lvtStamp', hip: [20, -58] }],
      [27, { p: 'lvtCrouch', gh: 0.3 }, 'o'], [31, { p: 'lvtCall', gh: 1, glow: 1 }, 'snap'], [38, 'lvtCall'], [46, { p: 'lvtReady', glow: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [30, -230, 230, 230], dmg: 18, stun: 26, bstun: 9, kb: [30, 0], stop: 3, h: 'mid', fx: 'lvtCoil', sfx: 'lvtTail' },
      { f: 12, n: 3, box: [30, -240, 230, 240], dmg: 22, stun: 26, bstun: 9, kb: [0, 0], stop: 4, h: 'mid', fx: 'lvtCoil', sfx: 'lvtTail' },
      { f: 21, n: 3, box: [30, -250, 230, 250], dmg: 24, stun: 28, bstun: 10, kb: [0, -260], akb: [0, -300], stop: 4, h: 'mid', fx: 'lvtCoil', sfx: 'lvtTail' },
      { f: 31, n: 4, box: [20, -320, 260, 320], dmg: 58, stun: 36, bstun: 16, kb: [780, -460], akb: [780, -480], wb: true, stop: 10, h: 'mid', fx: 'lvtBite', sfx: 'lvtBite', big: 2 },
    ],
    noPush: [4, 34],
    ev: [[3, 'lvtRingFx'], [12, 'lvtRingFx'], [21, 'lvtRingFx'], [27, 'lvtShake'], [31, 'lvtEruptFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 90, 520);
      if (f === 9 || f === 18) F.vx = F.face * 300;
      lvtPin(M, F, O, f, 4, 30, f < 21 ? 'hitMid' : 'airHit');
      if (f >= 22 && f <= 30 && lvtCanHold(F, O)) lvtHoldAt(O, O.x, -70, 0.3, 'airHit');
    },
    cancel: ['X'], cw: [35, 50],
  },
});
