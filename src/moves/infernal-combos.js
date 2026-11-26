// Carcereiro do Inferno — sequências de leve e de chute por direção (etapa 2 e combo fluido de cada direção).
// Cada combo fluido usa a corrente de um jeito próprio. Leve: parado é o oito do carrasco (a corrente desenha um
// oito no ar, fisga e traz o oponente até a bola, à queima-roupa, e ele voa preso); → o gancho fisga e ele sai
// correndo com o oponente na ponta, até plantar os pés e chicotear; ↓ a corrente arranca as canelas, ele pisa em
// quem caiu e a bola desce do alto; ↑ ele sobe pela corrente, as duas giram em hélice e a bola crava; ← o gancho
// fica preso no pescoço e ele passa por cima como um pêndulo. Chute: parado é a ciranda, com as correntes abertas
// girando; → ele lança o gancho e voa pela corrente, duas vezes, com as botas à frente; ↓ pisa na corrente, e o
// oponente sobe e desce como um ioiô até o machado de calcanhar; ↑ a corrente segura o oponente no ar e o traz de
// volta para cada chute; ← rola por cima enrolando a corrente, estica do outro lado e manda embora.
'use strict';

Object.assign(CHAR_DEFS.infernal.poses, ifPoses({
  // o gancho fisga o pescoço do oponente por cima e puxa de volta
  jCHookPull: { hip: [10, -76], ln: 14, hd: -4, hF: [62, -26], hB: [-10, 24], fF: [52, 0], fB: [-44, 0], cl: 120, ca: 30 },
  // chute alto para a frente (perna esticada para o alto)
  jCKickUp: { hip: [-6, -96], ln: -30, hd: -6, hF: [30, -20], hB: [-16, 16], fF: [70, -116], fB: [-10, 0] },
  // no ar: gancho para cima, hélice das duas correntes e a bola que crava
  jCAirUp: { hip: [0, -88], ln: -4, hd: -12, hF: [46, -36], hB: [-16, 10], fF: [24, -40], fB: [-12, -18], cl: 130, ca: -50 },
  jCAirWheel: { hip: [0, -88], ln: 6, hd: -6, hF: [44, -14], hB: [40, -20], fF: [26, -42], fB: [-14, -24], cl: 120, bl: 110, glow: 0.6 },
  jCAirSmash: { hip: [0, -88], ln: 30, hd: 16, hF: [24, 24], hB: [52, 28], fF: [10, -40], fB: [-20, -26], bl: 100, ba: 70, glow: 0.8 },
  // pêndulo: o gancho preso no alto à frente e o corpo passando por cima do oponente
  jCVaultW: { hip: [8, -70], ln: 26, hd: -4, hF: [40, -40], hB: [30, -10], fF: [44, 0], fB: [-40, 0], cl: 90, ca: -70 },
  jCVaultTop: { hip: [-24, -92], ln: 34, hd: 16, hF: [-10, 44], hB: [-16, 30], fF: [-34, -44], fB: [-52, -24], cl: 62, ca: 90, glow: 0.6 },
  // chutes da bota pesada (as correntes soltas balançam)
  jCSwitchKick: { hip: [8, -86], ln: -26, hd: 10, hF: [6, 18], hB: [-14, 22], fF: [10, 0], fB: [98, -74] },
  jCRoundKick: { hip: [6, -86], ln: -24, hd: 8, hF: [4, 14], hB: [-14, 20], fF: [96, -96], fB: [-10, 0] },
  jCVaultKickW: { hip: [6, -70], ln: 24, hd: -4, hF: [44, -6], hB: [-12, 22], fF: [36, 0], fB: [-40, -10], cl: 160, ca: 24 },
  jCFlyKick: { hip: [16, -110], ln: -40, hd: 14, hF: [-18, 8], hB: [-26, -12], fF: [112, -96], fB: [86, -82], cl: 110, ca: 176, bl: 90, ba: 190, glow: 0.6 },
  jCScoopW: { hip: [-2, -52], ln: 24, hd: 2, hF: [30, 22], hB: [4, 30], fF: [30, 0], fB: [-36, 0] },
  jCScoopKick: { hip: [6, -60], ln: 20, hd: -12, hF: [34, 24], hB: [-4, 28], fF: [82, -58], fB: [-42, 0] },
  jCAxeUp: { hip: [6, -92], ln: -18, hd: -8, hF: [24, -40], hB: [-10, -30], fF: [56, -178], fB: [-10, -30] },
  jCAxeDown: { hip: [12, -86], ln: 22, hd: 10, hF: [24, -20], hB: [-8, -10], fF: [84, -28], fB: [-14, -36], glow: 0.8 },
  jCAirKickUp: { hip: [0, -88], ln: -28, hd: -14, hF: [14, -30], hB: [-16, -20], fF: [54, -156], fB: [-8, -40] },
  jCScissorA: { hip: [0, -88], ln: -20, hd: -8, hF: [18, -40], hB: [-10, -30], fF: [80, -132], fB: [-24, -30] },
  jCScissorB: { hip: [0, -88], ln: -24, hd: -8, hF: [18, -40], hB: [-10, -30], fF: [-10, -40], fB: [76, -140] },
  // pausa no ar com as duas correntes abertas e o chute duplo que lança
  jCSpread: { hip: [0, -86], ln: 2, hd: 8, hF: [40, -30], hB: [-36, -26], fF: [18, -34], fB: [-14, -36], cl: 110, ca: -40, bl: 90, ba: -140, glow: 1 },
  jCDoubleKick: { hip: [0, -84], ln: -40, hd: -16, hF: [24, -34], hB: [-20, -8], fF: [84, -160], fB: [66, -150], glow: 1 },
  jCHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [14, 18], hB: [-8, 22], fF: [22, 0], fB: [-106, -96] },
  jCStompDown: { hip: [0, -88], ln: 6, hd: 12, hF: [26, -34], hB: [-14, -20], fF: [16, 10], fB: [-12, 4] },
}));

// oito do carrasco
Object.assign(CHAR_DEFS.infernal.poses, ifPoses({
  jeEightHi: { hip: [8, -76], ln: 14, hd: -4, hF: [58, -30], hB: [-16, 26], fF: [50, 0], fB: [-44, 0], cl: 142, ca: -18 },
  jeEightLo: { hip: [12, -68], ln: 24, hd: 0, hF: [62, 14], hB: [-10, 30], fF: [54, 0], fB: [-46, 0], cl: 142, ca: 14 },
  jeEightOver: { hip: [-6, -80], ln: -6, hd: 2, hF: [20, -48], hB: [12, 26], fF: [40, 0], fB: [-44, 0], cl: 90, ca: -130 },
  jeEightUnder: { hip: [-6, -66], ln: 16, hd: 2, hF: [10, 26], hB: [16, 26], fF: [42, 0], fB: [-44, 0], cl: 90, ca: 150 },
  // as duas mãos trazem a corrente para o peito: o corpo inteiro faz força para trás
  jeReel: { hip: [-18, -74], ln: -20, hd: 8, hF: [30, -6], hB: [12, 4], fF: [52, 0], fB: [-52, 0], cl: 96, ca: 0 },
  // a bola à queima-roupa: sobe da cintura, com o quadril entrando
  jeGutW: { hip: [-8, -60], ln: 18, hd: 2, hF: [36, 4], hB: [-30, 34], fF: [44, 0], fB: [-46, 0], bl: 46, ba: 130, glow: 1 },
  jeGut: { hip: [20, -82], ln: 10, hd: -10, hF: [24, 10], hB: [66, -36], fF: [62, 0], fB: [-46, 0], bl: 92, ba: -34, glow: 1 },
  // marcha: correndo com o oponente na ponta da corrente, passada de um lado e de outro
  jeHaulA: { hip: [18, -72], ln: 28, hd: -8, hF: [66, -12], hB: [44, -2], fF: [62, -8], fB: [-46, -2], cl: 112, ca: -4 },
  jeHaulB: { hip: [18, -78], ln: 28, hd: -8, hF: [64, -16], hB: [46, -6], fF: [-34, -4], fB: [62, -10], cl: 112, ca: -8 },
  // plantar os pés: o corpo vai para trás antes do chicote
  jePlant: { hip: [-22, -66], ln: -16, hd: 6, hF: [-20, -34], hB: [18, 22], fF: [62, 0], fB: [-60, 0], cl: 90, ca: 200, glow: 1 },
  // o oponente arrancado pelas canelas: as duas mãos puxam para baixo e para trás
  jeShinPull: { hip: [-14, -58], ln: 10, hd: 6, hF: [28, 24], hB: [8, 34], fF: [50, 0], fB: [-52, 0], cl: 96, ca: 24 },
  // pisão em quem caiu
  jeTreadW: { hip: [8, -92], ln: -6, hd: 8, hF: [24, 14], hB: [-20, 18], fF: [70, -56], fB: [-30, 0], bl: 40, ba: -120 },
  jeTread: { hip: [24, -76], ln: 16, hd: 14, hF: [22, 22], hB: [-18, 26], fF: [84, 0], fB: [-34, 0], bl: 40, ba: 170 },
  // subindo pela corrente: o gancho lá em cima e as mãos trazendo o corpo
  jeClimb: { hip: [0, -86], ln: -6, hd: -14, hF: [26, -60], hB: [20, -24], fF: [16, -30], fB: [-14, -48], cl: 84, ca: -78 },
  // pêndulo: as duas mãos na corrente, as pernas passando por cima
  jePend: { hip: [-6, -92], ln: -30, hd: -4, hF: [52, -6], hB: [34, 2], fF: [60, -76], fB: [34, -60], cl: 68, ca: 26, glow: 0.6 },
  // ciranda: braços abertos e as duas correntes para fora, girando com o corpo
  jeWhirl: { hip: [4, -84], ln: -10, hd: 6, hF: [56, -14], hB: [-52, -12], fF: [30, -46], fB: [-10, 0], cl: 126, bl: 106 },
  jeWhirlK: { hip: [8, -86], ln: -24, hd: 8, hF: [50, -22], hB: [-52, -20], fF: [96, -82], fB: [-10, 0], cl: 126, bl: 106 },
  jeWhirlB: { hip: [6, -86], ln: 26, hd: 10, hF: [46, 4], hB: [-46, 8], fF: [24, 0], fB: [-102, -84], cl: 126, bl: 106 },
  // voo: o gancho vai à frente e as mãos puxam, com as botas por baixo da corrente
  jeCast: { hip: [14, -70], ln: 22, hd: -6, hF: [66, -22], hB: [-22, 22], fF: [56, 0], fB: [-50, 0], cl: 150, ca: -2 },
  jeRebound: { hip: [-4, -92], ln: -18, hd: 6, hF: [40, -14], hB: [-30, 2], fF: [10, -48], fB: [-20, -30], cl: 100, ca: 10, glow: 0.6 },
  // pisa a corrente: o pé desce e a corrente vai do pé até o oponente
  jeChainStompW: { hip: [-2, -92], ln: -6, hd: 6, hF: [44, -16], hB: [-16, 18], fF: [40, -66], fB: [-22, 0], cl: 112, ca: -10 },
  jeChainStomp: { hip: [14, -58], ln: 30, hd: 14, hF: [66, 8], hB: [-10, 30], fF: [66, 0], fB: [-42, 0], cl: 96, ca: 34, glow: 0.7 },
  // no ar: chute para cima segurando a corrente (ioiô)
  jeYoKickA: { hip: [0, -88], ln: -22, hd: -8, hF: [52, -6], hB: [-12, -24], fF: [80, -130], fB: [-24, -30], cl: 80, ca: -20 },
  jeYoKickB: { hip: [0, -88], ln: -26, hd: -8, hF: [52, 0], hB: [-14, -24], fF: [-10, -40], fB: [78, -138], cl: 80, ca: -16 },
  jeYoPull: { hip: [0, -86], ln: 14, hd: 8, hF: [40, 22], hB: [-18, -14], fF: [24, -46], fB: [4, -40], cl: 74, ca: 62 },
  // enrola: de cabeça para baixo, a corrente passa em volta do pescoço dele; do outro lado, estica
  jeWrapTaut: { hip: [-16, -70], ln: -18, hd: 8, hF: [28, -14], hB: [12, -2], fF: [50, 0], fB: [-50, 0], cl: 88, ca: -10, glow: 0.8 },
}));

const IC_FEET = [IF_LEG, ['kB', 'fB']];
const IC_HEEL = ['kB', 'fB'];
const IF_FLIGHT_GAP = 100, IF_FLIGHT_V = 1400, IF_REBOUND_V = 380;   // os dois voos do → chute
const IF_DRAG_LOW = [[9, -8], [29, -8]], IF_DRAG_DX = 122;   // arrancado pelas canelas: arrastado rente ao chão

// pêndulo na corrente por cima do oponente (quadros f0..f0+n-1, altura h): aterrissa do outro lado,
// a `gap` dele, e vira para ele; encurralado na parede, volta do mesmo lado
function chainVault(M, F, O, f, f0, n, h, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = ARENA.half - ARENA.wallPad;
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = O.x - side * gap;
    F.chainArc = { x0: F.x, x1 };
  }
  const V = F.chainArc;
  if (!V || f < f0 || f >= f0 + n) return;
  const u = (f - f0 + 1) / n;
  const g = statsOf(F).gravity * F.grav;
  F.vx = (lerp(V.x0, V.x1, Ease.sine(u)) - F.x) / DT;
  F.vy = (-h * 4 * u * (1 - u) - F.y) / DT - g * DT;
  if (f === f0 + n - 1) { F.face = sgn(O.x - V.x1) || F.face; F.chainArc = null; }
}

Object.assign(MOVES.infernal, {
  // ---------- leve → : avanço ----------
  // o gancho estala de novo, deslizando atrás do empurrão
  LF2: {
    name: 'Gancho do Caminho', s: 6, a: 3, r: 15,
    anim: [[0, 'jPStep'], [2, { p: 'jPStepW', gh: 0.3 }, 'o'], [6, { p: 'jPStep', hip: [26, -62], hF: [74, -4], gh: 0.8 }, 'snap'], [9, { p: 'jPStep', gh: 0.3 }], [16, { p: 'jPStep', hip: [14, -68], cl: 110, ca: 30, gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: IF_HOOK, pad: 16, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'hellChain', sfx: 'chainHit' }],
    ev: [[2, 'emberStep']],
  },
  // marcha dos condenados: gancho, bola, gancho, bola avançando e o chicote em brasa que arremessa
  // o gancho estala, a bola soca andando, o gancho fisga e ele dispara com o oponente na ponta da corrente:
  // planta os pés e o chicote em brasa manda embora
  LCF: {
    name: 'Marcha dos Condenados', s: 4, a: 28, r: 18, multi: true,
    anim: [
      [0, 'jPStep'], [2, { p: 'jLashW', gh: 0.2 }, 'o'], [4, { p: 'jLash', gh: 0.7 }, 'snap'],
      [7, { p: 'jBallW', gh: 0.2 }, 'o'], [10, { p: 'jBall', gh: 0.7 }, 'snap'],
      [12, { p: 'jPBackhandW', gh: 0.2 }, 'o'], [14, { p: 'jeCast', gh: 0.8 }, 'snap'],
      [17, { p: 'jeHaulA', gh: 0.6 }, 'o'], [20, { p: 'jeHaulB', gh: 0.7 }], [23, { p: 'jeHaulA', gh: 0.7 }], [25, { p: 'jeHaulB', gh: 0.6 }],
      [28, { p: 'jePlant', gh: 0.3 }, 'o'], [32, { p: 'jWhip', gh: 1 }, 'snap'], [38, { p: 'jWhip', gh: 0.5 }], [42, { p: 'jWhip', hip: [18, -68], cl: 150, ca: 40, gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 180], [11, 180], [14, 60], [16, 820], [26, 820], [28, 120], [30, 0], [32, 260], [36, 0]],
    script(M, F, O, f) { ifGrip(M, F, O, f, 14, 30, 0.5); },
    hits: [
      { f: 4, n: 2, seg: IF_HOOK, pad: 16, dmg: 18, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'mid', fx: 'hellChain', sfx: 'chainHit' },
      { f: 10, n: 2, seg: IF_BALL, pad: 18, dmg: 18, stun: 18, bstun: 9, kb: [110, 0], stop: 3, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 14, n: 3, seg: IF_HOOK, pad: 20, dmg: 18, stun: 34, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'hellChain', sfx: 'chainHit' },
      { f: 22, n: 3, seg: IF_HOOK, pad: 24, dmg: 16, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'hell', sfx: 'K', ifNoLink: true },
      { f: 32, n: 5, seg: IF_HOOK, pad: 20, dmg: 58, stun: 34, bstun: 16, kb: [1100, -220], akb: [1100, -260], wb: true, stop: 10, h: 'mid', fx: 'hellHuge', sfx: 'H', big: 2 },
    ],
    ev: [[14, 'ifTug'], [16, 'emberStep'], [20, 'emberStep'], [25, 'emberStep'], [28, 'chainTrail'], [32, 'ifFinish']],
    cancel: ['X'], cw: [33, 44],
  },

  // ---------- leve ↓ : rasteira ----------
  // o gancho sobe por cima e desce estalando nas canelas de novo
  LD2: {
    name: 'Corrente nas Canelas', s: 6, a: 3, r: 15,
    anim: [[0, 'jPLow'], [3, { p: 'jPLowW', cl: 80, ca: -110, gh: 0.3 }, 'o'], [6, { p: 'jPLow', ca: 20, gh: 0.8 }, 'snap'], [9, { p: 'jPLow', gh: 0.3 }], [16, { p: 'jPLow', hip: [0, -52], cl: 100, ca: 60, gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: IF_HOOK, pad: 15, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'hellChain', sfx: 'chainHit' }],
    ev: [[4, 'chainTrail']],
  },
  // corrente nas canelas, bola subindo, bota para o alto e a bola de ferro do alto que crava o
  // oponente no chão em brasa (quica)
  // a corrente pega as canelas, as mãos arrancam os pés dele do chão e o arrastam deitado; o pé pisa no peito e a
  // bola de ferro sobe bem alto e desce no mesmo lugar, abrindo o chão (quica)
  LCD: {
    name: 'Âncora no Chão', s: 4, a: 28, r: 20, multi: true,
    anim: [
      [0, 'jPLow'], [2, { p: 'jPLowW', gh: 0.2 }, 'o'], [4, { p: 'jPLow', gh: 0.8 }, 'snap'],
      [7, { p: 'jeShinPull', gh: 0.3 }, 'o'], [9, { p: 'jeShinPull', hip: [-20, -54], gh: 0.8 }, 'snap'],
      [13, { p: 'jeTreadW', gh: 0.2 }, 'o'], [16, { p: 'jeTread', gh: 0.8 }, 'snap'],
      [20, { p: 'jSlamW', hip: [-2, -92], bl: 96, ba: -116, glow: 1, gh: 0.2 }, 'o'], [26, { p: 'jSlamW', hip: [-8, -100], hB: [-4, -74], bl: 118, ba: -128, glow: 1 }],
      [30, { p: 'jSlam', bl: 136, ba: 26, gh: 1, glow: 1 }, 'snap'], [36, { p: 'jSlam', gh: 0.2 }], [42, { p: 'jSlam', hip: [10, -60] }], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 200], [6, 0], [13, 0], [15, 320], [18, 0], [28, 0], [30, 160], [32, 0]],
    script(M, F, O, f) { ifYoYo(M, F, O, f, 9, 29, IF_DRAG_LOW, IF_DRAG_DX, 0.36, 'ifHeldLow'); },
    hits: [
      { f: 4, n: 2, seg: IF_HOOK, pad: 15, dmg: 20, stun: 22, bstun: 9, kb: [40, 0], stop: 3, h: 'low', fx: 'hellChain', sfx: 'chainHit' },
      { f: 9, n: 3, seg: IF_HOOK, pad: 20, dmg: 18, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'hellChain', sfx: 'chainHit' },
      { f: 16, n: 3, seg: [IF_LEG, IF_HOOK], pad: 26, dmg: 24, stun: 34, bstun: 10, kb: [0, 0], stop: 5, h: 'low', fx: 'hell', sfx: 'K' },
      { f: 30, n: 4, seg: IF_BALL, pad: 26, dmg: 58, stun: 34, bstun: 16, kb: [120, 950], akb: [120, 950], kd: true, gb: true, stop: 10, h: 'high', fx: 'hellHuge', sfx: 'H', big: 2 },
    ],
    ev: [[9, 'ifTug'], [16, 'ifStomp'], [20, 'chainTrail'], [30, 'ifQuake'], [30, 'ifFinishSlam']],
    cancel: ['X'], cw: [31, 44],
  },

  // ---------- leve ↑ : lançador ----------
  // salta atrás do lançado e o gancho estala para cima
  LU2: {
    name: 'Salto da Corrente', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'jPUpHigh'], [2, { p: 'jCrouch', gh: 0.2 }, 'o'], [4, { p: 'jCAirUp', gh: 0.6 }, 'o'], [7, { p: 'jCAirUp', hF: [50, -32], ca: -60, gh: 0.8 }, 'snap'], [11, { p: 'jCAirUp', gh: 0.3 }], [20, { p: 'jFall', gh: 0 }, 'sine'], [30, 'jFall']],
    // salto curto atrás do lançado; no ar o carcereiro alcança o oponente (golpe de chão sofre atrito)
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: IF_HOOK, pad: 18, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'hellChain', sfx: 'chainHit' }],
    ev: [[3, 'emberStep']],
  },
  // no ar as duas correntes giram como uma hélice (três golpes subindo junto) e a bola de ferro desce
  // cravando o oponente no chão (quica)
  // o gancho prende lá em cima e ele sobe pela própria corrente; as duas correntes giram como hélice em volta do
  // oponente e a bola de ferro desce com as duas mãos, cravando no chão (quica)
  LCU: {
    name: 'Hélice do Inferno', s: 3, a: 25, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'jCAirUp'], [3, { p: 'jeClimb', gh: 0.6 }, 'snap'], [6, { p: 'jeClimb', hip: [0, -90], hF: [22, -44], gh: 0.5 }, 'o'],
      [8, { p: 'jCAirWheel', ca: -170, ba: 10, gh: 0.4 }, 'o'],
      [11, { ca: -360, ba: -180 }, 'l'], [15, { ca: -540, ba: -360, fF: [30, -40] }, 'l'], [19, { ca: -720, ba: -540 }, 'l'],
      [22, { p: 'jPlungeW', hip: [0, -96], glow: 1, gh: 0.2 }, 'o'], [25, { p: 'jCAirSmash', gh: 1, rot: 12 }, 'snap'],
      [31, { p: 'jCAirSmash', gh: 0.6, rot: 20 }], [44, { p: 'jFall', rot: 0, gh: 0 }, 'sine'],
    ],
    impulse: [[2, -860, 60], [25, 1300, 100]],
    script(M, F, O, f) { ifGrip(M, F, O, f, 3, 7, 0.4) || ifYoYo(M, F, O, f, 8, 24, [[8, -140], [18, -150], [22, -40], [24, 60]], 64, 0.6); },
    hits: [
      { f: 3, n: 3, seg: IF_HOOK, pad: 26, dmg: 20, stun: 28, kb: [30, -420], akb: [30, -460], stop: 3, h: 'mid', fx: 'hellChain', sfx: 'chainHit' },
      { f: 11, n: 3, seg: [IF_HOOKC, IF_BALLC], pad: 26, dmg: 20, stun: 26, kb: [30, -420], akb: [30, -460], stop: 3, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 17, n: 3, seg: [IF_HOOKC, IF_BALLC], pad: 26, dmg: 20, stun: 28, kb: [30, -420], akb: [30, -420], stop: 3, h: 'mid', fx: 'hellChain', sfx: 'chainHit' },
      { f: 25, n: 6, seg: IF_BALL, pad: 26, dmg: 60, stun: 34, kb: [140, 1000], akb: [140, 1050], gb: true, stop: 10, h: 'high', fx: 'hellHuge', sfx: 'H', big: 2 },
    ],
    ev: [[3, 'ifTug'], [8, 'chainTrail'], [22, 'chainTrail'], [25, 'ifFinishSlam']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'ifQuake', o: {}, mv: 'LCU' }); },
    cancel: ['X'], cw: [26, 36],
  },

  // ---------- leve ← : contra-giro ----------
  // gira o corpo e o gancho desce por cima do pescoço do oponente, puxando-o de volta
  LB2: {
    name: 'Fisgada', s: 8, a: 4, r: 17,
    anim: [[0, 'jPHopBack'], [2, { p: 'jPBackhandW', turn: 0.15 }, 'o'], [5, { p: 'jPBackhand', turn: 0.85, gh: 0.6 }, 'i2'], [8, { p: 'jCHookPull', turn: 2, gh: 0.8 }, 'o'], [11, { p: 'jCHookPull', turn: 2, gh: 0.3 }], [15, { p: 'jSYank', turn: 2, gh: 0.5 }, 'o'], [29, { p: 'ready', turn: 2, gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0]],
    hits: [{ f: 8, n: 4, seg: IF_HOOK, pad: 18, dmg: 30, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'hellChain', sfx: 'chainHit' }],
    ev: [[3, 'chainTrail']],
  },
  // gancho no estômago, pêndulo na corrente por cima do oponente, pouso do outro lado e a bola de
  // ferro que o arremessa para o lado oposto
  // o gancho prende no pescoço e fica: ele corre, sai do chão e passa por cima pendurado na corrente, como um
  // pêndulo; pousa do outro lado e a bola de ferro arremessa para o lado oposto
  LCB: {
    name: 'Pêndulo do Abismo', s: 3, a: 29, r: 16, multi: true,
    anim: [
      [0, 'jCHookPull'], [3, { p: 'jLash', gh: 0.8 }, 'snap'],
      [6, { p: 'jCVaultW', gh: 0.3 }, 'o'], [11, { p: 'jePend', gh: 0.9 }, 'o'], [15, { p: 'jCVaultTop', hip: [-10, -96], gh: 0.7 }, 'o'], [18, { p: 'jCVaultTop', gh: 0.4 }],
      [21, { p: 'jTuck', gh: 0.2 }, 'o'], [23, { p: 'jLand', gh: 0 }, 'o'],
      [26, { p: 'jBallW', glow: 1, gh: 0.2 }, 'o'], [29, { p: 'jBall', bl: 140, ba: -4, glow: 1, gh: 1 }, 'snap'],
      [35, { p: 'jBall', gh: 0.5 }], [48, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 120], [5, 0], [24, 0], [27, 220], [31, 0]],
    noPush: [4, 24],
    script(M, F, O, f) { chainVault(M, F, O, f, 6, 17, 188, 92); ifStay(M, F, O, f, 4, 24, -60); },
    hits: [
      { f: 3, n: 2, seg: IF_HOOK, pad: 18, dmg: 24, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'hellChain', sfx: 'chainHit' },
      { f: 11, n: 5, seg: [IF_HOOK, IF_LEG], pad: 24, dmg: 28, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -300], stop: 4, h: 'high', fx: 'hellBig', sfx: 'H' },
      { f: 29, n: 4, seg: IF_BALL, pad: 20, dmg: 62, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'hellHuge', sfx: 'H', big: 2 },
    ],
    ev: [[3, 'ifPinSwing'], [6, 'chainSwing'], [27, 'chainTrail'], [29, 'ifFinishBall']],
    cancel: ['X'], cw: [30, 42],
  },

  // ---------- chute parado ----------
  // troca a perna e solta a bota de trás, entrando
  K2: {
    name: 'Bota Trocada', s: 7, a: 4, r: 17,
    anim: [[0, 'jKick'], [3, { p: 'jKickW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'jCSwitchKick', gh: 0.7 }, 'snap'], [11, { p: 'jCSwitchKick', gh: 0.3 }], [18, { p: 'jKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: IC_HEEL, pad: 20, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'hell', sfx: 'K' }],
  },
  // três chutes girando com as correntes voando em volta e o voo com as duas botas (quica na parede)
  // o corpo gira no calcanhar com as duas correntes abertas: elas giram junto, em volta dele, a cada chute; na
  // última volta ele sai do chão e fecha com as duas botas (quica na parede)
  KC: {
    name: 'Ciranda de Ferro', s: 4, a: 28, r: 20, multi: true,
    anim: [
      [0, 'jCSwitchKick'], [3, { p: 'jeWhirl', turn: 0, ca: -30, ba: 200 }, 'o'], [6, { p: 'jeWhirlK', turn: 0, ca: -10, ba: 190, gh: 0.7 }, 'snap'], [9, { p: 'jeWhirl', turn: 0.5, ca: 90, ba: 270, gh: 0.3 }, 'i2'],
      [12, { p: 'jeWhirlB', turn: 1, ca: 170, ba: 350, gh: 0.7 }, 'snap'], [15, { p: 'jeWhirl', turn: 1.5, ca: 270, ba: 450 }, 'i2'], [18, { p: 'jeWhirlK', turn: 2, ca: 350, ba: 530, gh: 0.7 }, 'snap'],
      [22, { p: 'jTuck', turn: 2.7, hip: [0, -110], glow: 1, cl: 120, ca: 460, bl: 100, ba: 640 }, 'o'], [26, { p: 'jCFlyKick', turn: 4, gh: 1 }, 'snap'], [32, { p: 'jCFlyKick', turn: 4, gh: 0.4 }],
      [40, { p: 'jLand', turn: 4 }, 'o'], [52, { p: 'ready', turn: 4 }, 'sine'],
    ],
    vel: [[0, 0], [2, 220], [8, 120], [20, 80], [22, 0], [25, 260], [30, 0]],
    impulse: [[22, -520]],
    hits: [
      { f: 6, n: 3, seg: IF_LEG, pad: 20, dmg: 25, stun: 22, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 12, n: 3, seg: IC_HEEL, pad: 20, dmg: 25, stun: 22, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 18, n: 3, seg: IF_LEG, pad: 20, dmg: 25, stun: 26, bstun: 10, kb: [110, 0], stop: 4, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 26, n: 5, seg: IC_FEET, pad: 22, dmg: 60, stun: 34, bstun: 16, kb: [900, -560], akb: [900, -560], wb: true, stop: 10, h: 'mid', fx: 'hellHuge', sfx: 'K', big: 2 },
    ],
    ev: [[4, 'chainTrail'], [12, 'chainSwing'], [22, 'chainTrail'], [26, 'ifFinish']],
    cancel: ['X'], cw: [27, 44],
  },

  // ---------- chute → : avanço ----------
  // o gancho crava à frente e a corrente puxa o carcereiro num voo com as duas botas
  KF2: {
    name: 'Voo Acorrentado', s: 7, a: 5, r: 18,
    anim: [[0, 'jPSideKick'], [3, { p: 'jCVaultKickW', gh: 0.3 }, 'o'], [7, { p: 'jCFlyKick', gh: 0.8 }, 'snap'], [12, { p: 'jCFlyKick', gh: 0.3 }], [19, { p: 'jLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: IC_FEET, pad: 22, dmg: 42, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'hell', sfx: 'K' }],
    ev: [[3, 'emberStep']],
  },
  // bota frontal, bota lateral, calcanhar girando e o voo puxado pela corrente que arremessa
  // bota e joelho entrando; o gancho crava e a corrente puxa: ele voa até o oponente com as duas botas, quica no peito
  // dele, recolhe no ar, lança de novo e o segundo voo arremessa
  KCF: {
    name: 'Voo Acorrentado', s: 4, a: 28, r: 20, multi: true,
    anim: [
      [0, 'jCFlyKick'], [2, { p: 'jKickW', gh: 0.2 }, 'o'], [5, { p: 'jKick', gh: 0.7 }, 'snap'],
      [8, { p: 'jeCast', gh: 0.5 }, 'o'], [12, { p: 'jeCast', hip: [10, -72] }], [14, { p: 'jCVaultKickW', cl: 130, ca: -4, gh: 0.6 }, 'o'], [17, { p: 'jCFlyKick', cl: 70, ca: -6, bl: 0, gh: 1, glow: 1 }, 'snap'],
      [21, { p: 'jeRebound', gh: 0.4 }, 'o'], [25, { p: 'jeRebound', hip: [-6, -94] }],
      [27, { p: 'jeCast', hip: [10, -84], fF: [50, -14], fB: [-40, -14], gh: 0.6 }, 'o'], [30, { p: 'jCFlyKick', cl: 70, ca: -6, bl: 0, glow: 1, gh: 1 }, 'snap'],
      [36, { p: 'jCFlyKick', cl: 70, ca: -6, bl: 0, gh: 0.4 }], [42, { p: 'jLand', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 180], [7, 0]],
    impulse: [[14, -240], [20, -260], [27, -200]],
    script(M, F, O, f) {
      ifStay(M, F, O, f, 9, 29, -40);
      if ((f >= 14 && f <= 19) || (f >= 27 && f <= 33)) chaseTo(F, O, IF_FLIGHT_GAP, IF_FLIGHT_V);
      else if (f >= 20 && f <= 25) F.vx = -F.face * IF_REBOUND_V;
      else if (f === 26 || f === 34) F.vx = 0;
    },
    hits: [
      { f: 5, n: 3, seg: IF_LEG, pad: 20, dmg: 24, stun: 22, bstun: 10, kb: [80, 0], stop: 4, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 9, n: 3, seg: IF_HOOK, pad: 22, dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'hellChain', sfx: 'chainHit' },
      { f: 17, n: 3, seg: IC_FEET, pad: 28, dmg: 30, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'hellBig', sfx: 'K' },
      { f: 30, n: 6, seg: IC_FEET, pad: 26, dmg: 62, stun: 34, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'hellHuge', sfx: 'K', big: 2 },
    ],
    ev: [[9, 'ifPinMid'], [15, 'ifReel'], [21, 'chainSwing'], [27, 'ifPinShort'], [28, 'ifReel'], [30, 'ifFinish']],
    cancel: ['X'], cw: [31, 44],
  },

  // ---------- chute ↓ : rasteira ----------
  // agachado, a bota sobe como pá e levanta de novo quem a rasteira derrubou
  KD2: {
    name: 'Pá de Brasa', s: 5, a: 4, r: 17,
    anim: [[0, 'jSweep'], [2, { p: 'jCScoopW', gh: 0.2 }, 'o'], [5, { p: 'jCScoopKick', gh: 0.8 }, 'snap'], [9, { p: 'jCScoopKick', gh: 0.3 }], [16, { p: 'jCScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: IF_LEG, pad: 22, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'hell', sfx: 'K' }],
  },
  // três pás mantendo o oponente no ar e o machado de calcanhar em brasa que crava
  // a bota levanta, o pé pisa a corrente e o oponente desce de volta para a próxima bota: um ioiô preso no chão, duas
  // vezes; na terceira ele sobe de verdade e o machado de calcanhar em brasa crava
  KCD: {
    name: 'Pisa-Corrente', s: 4, a: 26, r: 20, multi: true,
    anim: [
      [0, 'jCScoopKick'], [2, { p: 'jCScoopW', gh: 0.2 }, 'o'], [4, { p: 'jCScoopKick', fF: [96, -54], cl: 110, ca: -30, gh: 0.8 }, 'snap'],
      [7, { p: 'jeChainStompW', gh: 0.2 }, 'o'], [9, { p: 'jeChainStomp', gh: 0.8 }, 'snap'],
      [11, { p: 'jCScoopW', cl: 90, ca: 10 }, 'o'], [13, { p: 'jCScoopKick', fF: [90, -84], cl: 110, ca: -40, gh: 0.8 }, 'snap'],
      [15, { p: 'jeChainStompW', gh: 0.2 }, 'o'], [17, { p: 'jeChainStomp', gh: 0.8 }, 'snap'],
      [20, { p: 'jCrouch', gh: 0 }, 'o'], [23, { p: 'jCAxeUp', glow: 1, gh: 0.3 }, 'o'],
      [28, { p: 'jCAxeDown', glow: 1, gh: 1 }, 'snap'], [34, { p: 'jCAxeDown', gh: 0.5 }], [40, { p: 'jLand', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 200], [6, 40], [20, 40], [22, 160], [28, 60], [30, 0]],
    impulse: [[22, -780]],
    script(M, F, O, f) { ifYoYo(M, F, O, f, 4, 26, [[4, -70], [8, -130], [10, -14], [12, -30], [16, -150], [18, -14], [21, -40], [26, -60]], 118); },
    hits: [
      { f: 4, n: 3, seg: IF_LEG, pad: 26, dmg: 22, stun: 30, bstun: 10, kb: [20, -300], akb: [20, -300], stop: 4, h: 'low', fx: 'hell', sfx: 'K' },
      { f: 9, n: 2, seg: IF_HOOK, pad: 30, dmg: 16, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'hellChain', sfx: 'chainHit' },
      { f: 13, n: 3, seg: IF_LEG, pad: 30, dmg: 22, stun: 30, bstun: 10, kb: [20, -300], akb: [20, -300], stop: 4, h: 'low', fx: 'hell', sfx: 'K' },
      { f: 17, n: 2, seg: IF_HOOK, pad: 30, dmg: 16, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'hellChain', sfx: 'chainHit' },
      { f: 28, n: 6, seg: IF_LEG, pad: 28, dmg: 62, stun: 34, bstun: 16, kb: [120, 1000], akb: [120, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'hellHuge', sfx: 'K', big: 2 },
    ],
    ev: [[9, 'ifStomp'], [17, 'ifStomp'], [22, 'emberStep'], [28, 'ifQuake'], [28, 'ifFinishAxe']],
    cancel: ['X'], cw: [29, 42],
  },

  // ---------- chute ↑ : lançador ----------
  // pula e sobe atrás do lançado com a bota para cima
  KU2: {
    name: 'Subida do Carcereiro', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'jPCrescent'], [2, { p: 'jTuck', gh: 0.3 }, 'o'], [6, { p: 'jCAirKickUp', gh: 0.8 }, 'snap'], [10, { p: 'jCAirKickUp', gh: 0.3 }], [18, { p: 'jFall', gh: 0 }, 'o'], [28, 'jFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: IF_LEG, pad: 24, dmg: 40, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'hell', sfx: 'K' }],
    ev: [[2, 'emberStep']],
  },
  // três chutes em tesoura subindo, as correntes abertas por um instante e o chute duplo que lança alto
  // no ar, com o gancho preso nele: o chute manda para cima e a corrente o traz de volta para a próxima tesoura,
  // duas vezes; as correntes abrem por um instante e o chute duplo lança de verdade
  KCU: {
    name: 'Ioiô do Inferno', s: 3, a: 25, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'jCAirKickUp'], [2, { p: 'jTuck', gh: 0.3 }, 'o'],
      [4, { p: 'jeYoKickA', gh: 0.8 }, 'snap'], [8, { p: 'jeYoPull', gh: 0.3 }, 'o'],
      [10, { p: 'jeYoKickB', gh: 0.8 }, 'snap'], [14, { p: 'jeYoPull', gh: 0.3 }, 'o'],
      [16, { p: 'jeYoKickA', fF: [76, -146], gh: 0.8 }, 'snap'], [19, { p: 'jCSpread', gh: 0.2 }, 'o'], [21, { p: 'jCSpread', hd: 12 }],
      [24, { p: 'jCDoubleKick', gh: 1, rot: 4 }, 'snap'], [30, { p: 'jCDoubleKick', gh: 0.5, rot: -24 }],
      [44, { p: 'jFall', rot: 0, gh: 0 }, 'sine'],
    ],
    impulse: [[2, -700, 40], [12, -620, 20]],
    script(M, F, O, f) { ifYoYo(M, F, O, f, 4, 22, [[4, -130], [7, -230], [10, -130], [13, -240], [16, -140], [19, -210], [22, -190]], 62, 0.6); },
    hits: [
      { f: 4, n: 3, seg: IC_FEET, pad: 28, dmg: 24, stun: 28, kb: [30, -480], akb: [30, -500], stop: 3, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 10, n: 3, seg: IC_FEET, pad: 28, dmg: 24, stun: 28, kb: [30, -480], akb: [30, -500], stop: 3, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 16, n: 3, seg: IC_FEET, pad: 28, dmg: 24, stun: 32, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 24, n: 5, seg: IC_FEET, pad: 28, dmg: 58, stun: 36, kb: [260, -1200], akb: [260, -1200], stop: 10, h: 'mid', fx: 'hellHuge', sfx: 'K', big: 2 },
    ],
    ev: [[4, 'ifPinLong'], [8, 'chainSwing'], [14, 'chainSwing'], [19, 'hellBurst'], [24, 'ifFinish']],
    cancel: ['X'], cw: [25, 36],
  },

  // ---------- chute ← : contra-giro ----------
  // dispara girando e fisga o oponente com o calcanhar, trazendo-o de volta
  KB2: {
    name: 'Calcanhar Fisgador', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'jPBackKick', turn: 2 }], [3, { p: 'jPChamber', turn: 2.5, gh: 0.4 }, 'i2'], [6, { p: 'jCHookKick', turn: 3, gh: 0.9 }, 'snap'], [10, { p: 'jCHookKick', turn: 3.15, gh: 0.3 }], [17, { p: 'ready', turn: 4, gh: 0 }, 'o'], [28, { p: 'ready', turn: 4 }, 'sine']],
    vel: [[0, 0], [2, 960], [7, 360], [10, 0]],
    hits: [{ f: 6, n: 4, seg: IC_HEEL, pad: 22, dmg: 40, stun: 26, bstun: 13, kb: [0, 0], akb: [0, -300], pullTo: 80, stop: 5, h: 'high', fx: 'hell', sfx: 'K' }],
    ev: [[2, 'chainTrail']],
  },
  // bota que prende, mortal por cima do oponente (as duas botas na cabeça dele no alto), coice do outro
  // lado e o voo puxado pela corrente que arremessa para o lado oposto
  // bota que prende; ele rola por cima enrolando a corrente no pescoço dele (as botas na cabeça no alto), pousa do
  // outro lado e estica: o tranco traz o oponente para o coice, e o voo com as duas botas manda embora
  KCB: {
    name: 'Roda do Condenado', s: 3, a: 38, r: 14, multi: true,
    anim: [
      [0, 'jCHookKick'], [3, { p: 'jKick', gh: 0.7 }, 'snap'], [6, { p: 'jCrouch', gh: 0.2 }, 'o'],
      [9, { p: 'jTuck', gh: 0.5 }, 'o'], [13, { p: 'jCStompDown', gh: 1 }, 'snap'], [16, { p: 'jCStompDown', gh: 0.4 }],
      [18, { p: 'jTuck', rot: 180 }, 'o'], [21, { p: 'jTuck', rot: 330 }], [23, { p: 'jLand', rot: 360, gh: 0 }, 'o'],
      [25, { p: 'jeWrapTaut', rot: 360, gh: 0.7 }, 'o'], [28, { p: 'jPBackKick', rot: 360, turn: 1, gh: 0.8 }, 'snap'], [31, { p: 'ready', rot: 360, turn: 2 }, 'o'],
      [33, { p: 'jCVaultKickW', rot: 360, turn: 2, glow: 1 }, 'o'], [36, { p: 'jCFlyKick', rot: 360, turn: 2, gh: 1 }, 'snap'],
      [42, { p: 'jCFlyKick', rot: 360, turn: 2, gh: 0.4 }], [55, { p: 'ready', rot: 360, turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 140], [5, 0], [25, 0], [28, 100], [32, 0], [35, 900], [40, 300], [43, 0]],
    impulse: [[35, -380]],
    noPush: [6, 24],
    script(M, F, O, f) { chainVault(M, F, O, f, 7, 15, 190, 86); ifStay(M, F, O, f, 3, 24, -40); },
    hits: [
      { f: 3, n: 3, seg: IF_LEG, pad: 20, dmg: 24, stun: 46, bstun: 12, kb: [0, 0], akb: [0, -560], stop: 4, h: 'mid', fx: 'hell', sfx: 'K' },
      { f: 13, n: 4, seg: IC_FEET, pad: 26, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -320], stop: 4, h: 'high', fx: 'hell', sfx: 'K' },
      { f: 28, n: 3, seg: IC_HEEL, pad: 24, dmg: 26, stun: 26, bstun: 10, kb: [120, 0], akb: [120, -520], stop: 4, h: 'high', fx: 'hell', sfx: 'K' },
      { f: 36, n: 5, seg: IC_FEET, pad: 22, dmg: 58, stun: 34, bstun: 16, kb: [1000, -240], akb: [1000, -260], wb: true, stop: 10, h: 'mid', fx: 'hellHuge', sfx: 'K', big: 2 },
    ],
    ev: [[6, 'emberStep'], [13, 'ifPinLong'], [25, 'ifTug'], [34, 'chainTrail'], [36, 'ifFinish']],
    cancel: ['X'], cw: [37, 50],
  },
});
