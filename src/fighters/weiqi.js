// Qiu espera o outro jogador escolher uma saída. O branco do cânhamo, o azul de tinta e o cobre
// oxidado repetem o contraste do tabuleiro sem confundir a manga com uma das pedras do piso.
'use strict';

function wqiPose(hip, ln, hd, hF, hB, fF, fB, extra = {}) {
  return { rot: 0, sq: 1, turn: 0, glow: 0, aux: 0, gh: 0, hip, ln, hd, hF, hB, fF, fB, ...extra };
}

const WQI_DEF = {
  id: 'weiqi',
  name: 'Qiu, o Mestre do Cerco',
  short: 'QIU',
  glyph: '围',
  engine: 5,
  desc: 'Marca duas interseções no piso. Quem ocupa um ponto pode tomar a pedra. Fechar o Cerco ameaça a faixa inteira enquanto ainda houver uma peça de cada lado.',
  stats: {
    hp: 970, weight: 0.96, walkF: 235, walkB: 200, run: 550,
    dashV: 850, dashF: 16, dashInv: [2, 8], bdashV: 780, bdashF: 16, bdashInv: [2, 8],
    jumpV: 1320, jump2V: 1080, jumpX: 310, airAccel: 1880, airMax: 325, jumpPre: 4,
    gravity: 3400, fallMax: 1600, maxJumps: 2,
    airDashes: 1, airDashV: 735, airDashF: 14, wallJumpX: 535,
  },
  rig: { scale: 1.02, lw: 12, tw: 22, hr: 20 },
  cameraHeadroom: 220,
  look: {
    accent: '#d59053', tint: '#1b3448', ghost: '#efe1c6', glowRGB: '255,211,152',
    smear: 0.5, smearRGB: '176,180,161',
    wqi: {
      ink: '#111923', pitch: '#0e1321', indigo: '#17283c', blue: '#304d68', sky: '#a8c3be',
      linen: '#f3e3c4', shade: '#baa98b', silk: '#fff5d9',
      copper: '#d59053', bronze: '#8e4d2e', gold: '#f9d297',
      skin: '#b38166', skinHi: '#e0b292', skinLow: '#754c46',
      hair: '#899395', hairHi: '#e7eded', hairLow: '#4b5866',
      cord: '#9c362f', seal: '#b94c3f',
    },
  },
  poses: {
    ready: wqiPose([-6, -79], 2, -5, [35, -14], [9, 35], [35, 0], [-39, 0], { aux: 0.86 }),
    guard: wqiPose([-13, -71], -5, 13, [34, -18], [22, -6], [37, 0], [-43, 0], { aux: 0.22 }),
    run: wqiPose([10, -78], 24, -14, [36, -1], [-37, 26], [32, -4], [-37, -12], { aux: 0.54 }),
    wqiAlert: wqiPose([-13, -76], -3, -9, [43, -19], [16, 26], [42, 0], [-39, 0], { aux: 0.9 }),
    wqiBend: wqiPose([-12, -57], 24, 7, [31, 13], [4, 42], [42, 0], [-34, 0]),
    wqiRise: wqiPose([-2, -88], -8, -9, [32, -27], [-28, 34], [24, -36], [-25, -17], { aux: 0.5 }),
    wqiFloat: wqiPose([0, -83], 14, 2, [38, -1], [-22, 21], [35, -43], [-20, -38], { aux: 0.68 }),
    // o segundo pulo: pisa num ponto invisível do tabuleiro, a sola da frente estica para baixo, o joelho de trás sobe
    wqiTuck: wqiPose([0, -88], 18, 6, [26, -18], [-30, -4], [20, -46], [-14, -40], { aux: 0.6 }),
    wqiAirStep: wqiPose([2, -96], -10, -8, [42, -40], [-44, -2], [10, -4], [-22, -58], { aux: 0.75 }),
    wqiFall: wqiPose([2, -90], 8, 8, [31, 6], [-44, 9], [23, -12], [-27, -4], { aux: 0.44 }),
    wqiLand: wqiPose([-2, -56], 26, 4, [39, 27], [-35, 28], [39, 0], [-42, 0]),
    wqiBrake: wqiPose([-15, -66], -16, 13, [52, 8], [-29, 10], [57, 0], [-32, 0]),
    wqiRush: wqiPose([13, -73], 27, -11, [30, -3], [-35, 38], [47, 0], [-40, -6], { aux: 0.48 }),
    wqiRetreat: wqiPose([-21, -83], -17, 10, [45, -3], [2, 37], [22, -13], [-49, -10], { aux: 0.53 }),
    wqiWall: wqiPose([-12, -79], -8, 14, [33, 16], [-35, -17], [15, -35], [-36, -14]),
    wqiWallLeap: wqiPose([12, -88], 26, -13, [-19, 26], [-37, 14], [30, -33], [-43, -15]),
    wqiHatTip: wqiPose([-3, -89], 5, 20, [19, -37], [6, 40], [16, 0], [-21, 0]),
    wqiDrawLine: wqiPose([-17, -71], 19, 17, [30, 16], [-16, 43], [68, -3], [-33, 0], { aux: 0.45 }),
    wqiInvite: wqiPose([2, -85], 8, -8, [46, 5], [-10, 37], [26, 0], [-29, 0], { aux: 1 }),
    wqiStudy: wqiPose([-9, -88], -6, 9, [15, -21], [8, 39], [18, 0], [-23, 0], { aux: 0.76 }),
    wqiBow: wqiPose([-5, -70], 37, 19, [20, 36], [12, 37], [19, 0], [-29, 0], { aux: 0.6 }),
    wqiHeadHit: wqiPose([-10, -81], -24, -31, [27, 1], [-34, 23], [25, 0], [-42, 0], { aux: 0.15 }),
    wqiChestHit: wqiPose([-15, -67], 33, 17, [22, 48], [-17, 37], [27, 0], [-43, 0]),
    wqiLowHit: wqiPose([-8, -62], 27, 13, [43, 28], [-28, 21], [19, -14], [-42, 0]),
    wqiKneel: wqiPose([-10, -43], 22, 22, [35, 49], [-20, 43], [30, 0], [-46, -3]),
    wqiFloor: wqiPose([-8, -18], -91, -11, [-12, -9], [18, 20], [61, -4], [40, -15], { rot: -5 }),
  },
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'wqiBend', 'o']], blend: 2 },
    jump: { k: [[0, 'wqiBend'], [5, 'wqiRise', 'o'], [15, 'wqiFloat', 'sine'], [28, 'wqiFall', 'sine']], blend: 1 },
    jump2: { k: [[0, 'wqiTuck'], [4, 'wqiAirStep', 'o'], [13, { p: 'wqiAirStep', ln: 6 }, 'sine'], [22, 'wqiFloat', 'sine'], [32, 'wqiFall', 'sine']], blend: 2 },
    jump2b: { k: [[0, 'wqiTuck'], [4, { p: 'wqiAirStep', ln: -18, hip: [-6, -96] }, 'o'], [16, { p: 'wqiRetreat' }, 'sine'], [28, 'wqiFall', 'sine']], blend: 2 },
    jumpB: { k: [[0, 'wqiBend'], [6, { p: 'wqiRise', ln: -22, fB: [-46, -26] }, 'o'], [18, 'wqiFloat', 'sine']], blend: 2 },
    fall: { k: [[0, 'wqiFloat'], [12, 'wqiFall', 'sine']], blend: 5 },
    land: { k: [[0, { p: 'wqiLand', sq: 0.91 }], [4, 'wqiLand', 'o'], [10, 'wqiBend', 'sine'], [15, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [4, { p: 'wqiRush', gh: 0.6 }, 'o'], [11, { p: 'wqiRush', hd: -15, gh: 0.32 }], [16, 'ready', 'sine']], blend: 2 },
    backdash: { k: [[0, 'ready'], [3, { p: 'wqiRetreat', gh: 0.42 }, 'snap'], [9, 'wqiRetreat', 'o'], [16, 'ready', 'sine']], blend: 2 },
    airdash: { k: [[0, 'wqiFloat'], [4, { p: 'wqiRush', fF: [12, -32], fB: [-38, -19], gh: 0.72 }, 'o'], [14, 'wqiFall', 'sine']], blend: 2 },
    airdashB: { k: [[0, 'wqiFloat'], [3, { p: 'wqiRetreat', gh: 0.62 }, 'o'], [14, 'wqiFall', 'sine']], blend: 2 },
    wallSlide: { k: [[0, 'wqiWall'], [20, { p: 'wqiWall', hd: 7, fF: [20, -25] }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'wqiWall'], [3, 'wqiWallLeap', 'snap'], [12, 'wqiFloat', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'wqiBrake', sq: 0.96 }], [5, { p: 'wqiBrake', hip: [-19, -65] }, 'o'], [14, 'ready', 'sine']], blend: 2 },
    block: { k: [[0, 'guard'], [5, { p: 'guard', hF: [39, -20], hB: [27, -12] }, 'sine']], blend: 2 },
    hitHigh: { k: [[0, { p: 'wqiHeadHit', hd: -18 }], [3, 'wqiHeadHit', 'o'], [14, 'ready', 'sine']], blend: 1, hold: 8 },
    hitMid: { k: [[0, { p: 'wqiChestHit', ln: 20 }], [4, 'wqiChestHit', 'o'], [17, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'wqiLowHit'], [4, { p: 'wqiLowHit', hip: [-11, -57], fF: [23, -20] }, 'o'], [17, 'ready', 'sine']], blend: 1, hold: 8 },
    ko: { k: [[0, 'wqiHeadHit'], [8, { p: 'wqiHeadHit', rot: -32 }, 'o'], [24, 'wqiFloor', 'sine']], blend: 2 },
    koDown: { k: [[0, 'wqiFloor'], [8, { p: 'wqiFloor', hF: [-16, -6], hd: -15 }, 'sine']], blend: 2 },
    down: { k: [[0, 'wqiFloor'], [12, 'wqiFloor']], blend: 2 },
    getup: { k: [[0, 'wqiFloor'], [6, 'wqiKneel', 'o'], [13, 'wqiBend', 'sine'], [22, 'ready', 'sine']], blend: 2 },
    intro: { k: [[0, 'wqiStudy'], [23, 'wqiHatTip', 'sine'], [51, 'wqiBow', 'sine'], [66, 'wqiDrawLine', 'o'],
      [94, { p: 'wqiDrawLine', fF: [16, -2], ln: 10 }, 'sine'], [113, 'wqiInvite', 'o'], [143, 'ready', 'sine']], blend: 2 },
    victory: { k: [[0, 'ready'], [20, 'wqiStudy', 'sine'], [41, 'wqiBow', 'sine'], [58, 'wqiInvite', 'o'],
      [90, { p: 'wqiInvite', hF: [54, 1], glow: 0.28 }, 'sine'], [135, 'wqiInvite', 'sine']], blend: 3 },
    timeLose: { k: [[0, 'ready'], [30, 'wqiKneel', 'sine'], [52, { p: 'wqiKneel', hd: 38 }, 'sine']], blend: 4 },
    'fid.wqiRoll': { k: [[0, 'ready'], [10, 'wqiStudy', 'o'], [23, { p: 'wqiStudy', hF: [20, -24], aux: 1 }, 'sine'], [44, 'ready', 'sine']], blend: 3 },
    'fid.wqiLid': { k: [[0, 'ready'], [13, { p: 'ready', hB: [-14, 46], hd: 11 }, 'sine'], [23, { p: 'ready', hB: [-17, 36] }, 'snap'], [40, 'ready', 'sine']], blend: 4 },
  },
  cameraPoints(F) { return (F.wqiStones || []).map(stone => [stone.x, 0]); },
};

// reações do rival nos golpes do Qiu (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // a pedra tomada pelo pulso: as duas paredes apertam; cotovelos colados, ombros sobem, joelhos fecham
  wqiCercado: { k: [[0, { p: 'hitLow', ln: 18, hd: 16 }], [3, { p: 'hitFwd', ln: 8, hd: 26, hF: [8, -18], hB: [-6, -14], fF: [10, 0], fB: [-10, 0], sq: 0.92 }, 'o'],
    [10, { p: 'hitFwd', ln: 12, hd: 20, hF: [12, -10], hB: [-4, -8], fF: [12, 0], fB: [-12, 0] }, 'sine'], [18, 'ready', 'sine']], blend: 1, hold: 10 },
  // atari: no tabuleiro do supremo o rival olha para os dois lados e não acha saída
  wqiAtari: { k: [[0, { p: 'hit', ln: -6, hd: -18, hF: [18, -40], hB: [4, -44] }], [8, { p: 'guardX', ln: -2, hd: 18, hF: [22, -34], hB: [18, -22] }, 'sine'],
    [16, { p: 'guardX', ln: -4, hd: -16, hF: [26, -30], hB: [10, -30] }, 'sine'], [24, { p: 'guardX', ln: 0, hd: 10 }, 'sine'], [32, { p: 'hit', ln: -6, hd: -18, hF: [18, -40], hB: [4, -44] }, 'sine']], loop: true, len: 32, blend: 2 },
  // tomado: a última pedra cai e o rival sai do tabuleiro como uma peça capturada, encolhido
  wqiTomado: { k: [[0, { p: 'flyBack', ln: 20, hd: 30, hF: [14, -20], hB: [2, -16], fF: [20, -34], fB: [-4, -40] }], [6, { p: 'flyBack', rot: -40, ln: 30, hd: 34, hF: [10, -14], hB: [0, -10], fF: [26, -44], fB: [4, -48] }, 'o'],
    [16, { p: 'flyBack', rot: -80 }, 'sine']], blend: 1, hold: 16 },
});

// parado: o velho respira devagar e conta as pedras com o polegar; a cabeça acompanha atrasada e a manga larga pesa
WQI_DEF.look.idleFn = (out, t) => {
  out[PX.ln] += Math.sin(t * 0.8) * 1.2;
  out[PX.hd] += Math.sin(t * 0.8 - 0.9) * 1.5 + Math.max(0, Math.sin(t * 0.27)) * 2.2;
  out[PX['hip.1']] += Math.sin(t * 1.6) * 0.8;
  out[PX['hF.0']] += Math.sin(t * 3.1) * 0.6 * Math.max(0, Math.sin(t * 0.45));
  out[PX['hF.1']] += Math.sin(t * 1.6 + 0.4) * 1;
  out[PX['hB.1']] += Math.sin(t * 0.8 + 1.2) * 1.4;
};
