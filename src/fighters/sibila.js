// Sibila, o Oráculo dos Hábitos (id sibila, prefixo sbl) · Fenômenos · MOTOR 5.0 (MoveGo). Uma mulher alta e ereta que
// nunca viu o futuro: ela presta atenção. Meia-máscara com três lentes de latão que giram e focam no rival, cabelo curto
// cortado em ângulos, casaco comprido de um ombro só, petróleo por fora e forrado de páginas anotadas por dentro, e um
// leque de oito cartas de papel que orbita a mão de trás, uma para cada ação que alguém sabe fazer numa luta.
//
// O CADERNO é a mecânica (moves/sibila.js): um modelo de n-gramas com esquecimento sobre as ações que o rival COMEÇA.
// A carta prevista flutua sobre a cabeça dele, à vista dos dois. ↓ especial sela a carta; acertar rende Leitura, errar
// rasga a carta.
//
// Canais da pose com uso próprio (nenhum mexe no esqueleto): aux = as cartas alinhadas em régua na mão da frente; nk = a
// carta presa entre os dedos da mão da frente; cl = quanto as lentes crescem; bl = quanto o casaco se abre.
// Desenho em draw-sibila*.js, efeitos em fx/sibila*.js, sons em audio/sfx-sibila.js. O cadastro em CHAR_DEFS fica no fim
// de moves/sibila-extra.js.
'use strict';

// limites de membro em unidades de pose (sem escala): coxa + canela e o alcance do ombro
const SBL_LEG_MAX = 88, SBL_ARM_MAX = 64;
function sblFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, SBL_LEG_MAX * SBL_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > SBL_LEG_MAX) q[f] = [q.hip[0] + dx / d * SBL_LEG_MAX, q.hip[1] + dy / d * SBL_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > SBL_ARM_MAX) q[h] = [q[h][0] / d * SBL_ARM_MAX, q[h][1] / d * SBL_ARM_MAX];
  }
  return q;
}
// toda pose declara todos os canais próprios: nada vaza para a pose seguinte
const SBL_POSE_BASE = { glow: 0, rot: 0, gh: 0, turn: 0, sq: 1, aux: 0, nk: 1, cl: 0, bl: 0 };
function sblPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = sblFit(Object.assign({}, SBL_POSE_BASE, lib[k]));
  return out;
}

const SBL_DEF = {
  id: 'sibila',
  name: 'Sibila, o Oráculo dos Hábitos',
  short: 'SIBILA',
  glyph: '卜',
  engine: 5,
  desc: 'Anota cada ação que o rival começa e mostra, sobre a cabeça dele, a carta do que vem depois. Selar a carta certa rende uma Leitura e uma guarda; errar rasga a carta. Quem se repete perde. Quem surpreende vence.',
  stats: {
    hp: 950, walkF: 235, walkB: 215, run: 540,
    dashV: 880, dashF: 16, dashInv: [2, 8], bdashV: 850, bdashF: 17, bdashInv: [1, 9],
    jumpV: 1320, jump2V: 1060, jumpX: 310, airAccel: 2200, airMax: 340, jumpPre: 3,
    gravity: 3400, fallMax: 1550, maxJumps: 2, weight: 0.93,
    airDashes: 1, airDashV: 800, airDashF: 14, wallJumpX: 570,
  },
  rig: { scale: 1.02, lw: 10.5, tw: 14, hr: 18.5 },
  // a carta prevista flutua sobre a cabeça do rival: folga de câmera em cima
  cameraHeadroom: 250,
  look: {
    accent: '#c43e7b', ghost: '#eadfc6', tint: '#12343b', glowRGB: '196,62,123',
    smear: 0.55, smearRGB: '234,223,198',
    sbl: {
      coat: '#12343b', coatDeep: '#0a2128', coatHi: '#2b5f69', fold: '#0e2a31', trim: '#b8693d',
      paper: '#eadfc6', paperDeep: '#c9b893', paperShade: '#a8946c', pencil: '#6a5d4a',
      copper: '#b8693d', copperDeep: '#6f3a1f', copperHi: '#eaa673',
      magenta: '#c43e7b', magentaDeep: '#7c2049', magentaHi: '#f07fb0',
      skin: '#dcae8c', skinShade: '#a87558', skinHi: '#f3cfb0', lip: '#8e2f4f',
      hair: '#1c1420', hairHi: '#53405c', vest: '#efe6d2', vestShade: '#c7b896',
      boot: '#181a22', bootHi: '#3e4656', trouser: '#1b2b36', trouserHi: '#35505e', ink: '#0b1417', lens: '#9fd8d2',
    },
  },
  poses: sblPoses({
    // guarda do oráculo: ereta, um pé à frente do outro, a carta erguida entre dois dedos na altura do queixo e a outra
    // mão baixa atrás das costas, com o leque girando em volta
    ready: { hip: [-2, -87], ln: -3, hd: 5, hF: [38, -8], hB: [-30, 30], fF: [22, 0], fB: [-22, 0] },
    // em guarda: a carta na frente do rosto e o antebraço de trás cruzado
    guard: { hip: [-8, -81], ln: -6, hd: 8, hF: [30, -30], hB: [26, 0], fF: [30, 0], fB: [-32, 0], bl: 0.1 },
    run: { hip: [10, -82], ln: 20, hd: -10, hF: [30, 18], hB: [-46, 6], fF: [30, 0], fB: [-34, -10] },
    sblReady: { hip: [-2, -87], ln: -1, hd: 3, hF: [40, -4], hB: [-28, 32], fF: [24, 0], fB: [-22, 0] },
    // alerta (o rival perto): baixa um dedo de altura e aproxima a carta das lentes
    sblAlert: { hip: [-6, -82], ln: -6, hd: 10, hF: [32, -24], hB: [-34, 20], fF: [30, 0], fB: [-28, 0], cl: 0.35 },
    // ---- locomoção ----
    sblCrouch: { hip: [-2, -56], ln: 20, hd: -4, hF: [34, 14], hB: [-36, 18], fF: [30, 0], fB: [-28, 0] },
    sblRise: { hip: [0, -94], ln: -6, hd: -8, hF: [26, -44], hB: [-40, 14], fF: [8, -12], fB: [-10, -42], bl: 0.2 },
    sblApex: { hip: [0, -92], ln: 4, hd: 4, hF: [40, -14], hB: [-44, -4], fF: [18, -40], fB: [-16, -20], bl: 0.45 },
    // o segundo pulo: a página que vira — gira de costas e volta, o casaco aberto mostra o forro
    sblLeaf: { hip: [0, -98], ln: 6, hd: 0, hF: [48, -26], hB: [-48, -22], fF: [12, -44], fB: [-8, -60], bl: 0.9 },
    sblFall: { hip: [0, -92], ln: 4, hd: 6, hF: [40, -26], hB: [-42, -20], fF: [16, -10], fB: [-14, -26], bl: 0.35 },
    sblLand: { hip: [2, -58], ln: 20, hd: -2, hF: [38, 12], hB: [-44, 6], fF: [34, 0], fB: [-32, 0] },
    sblBrake: { hip: [-16, -66], ln: -16, hd: 10, hF: [46, -6], hB: [-32, 8], fF: [50, 0], fB: [-20, 0] },
    sblDash: { hip: [16, -74], ln: 30, hd: -16, hF: [26, 20], hB: [-54, 6], fF: [46, 0], fB: [-54, -8] },
    sblHop: { hip: [-14, -86], ln: -16, hd: 10, hF: [44, -10], hB: [-26, 18], fF: [26, -18], fB: [-22, -26], bl: 0.3 },
    sblAirDash: { hip: [0, -90], ln: 34, hd: -18, hF: [44, 0], hB: [-50, 0], fF: [-14, -30], fB: [-44, -22] },
    sblWall: { hip: [-14, -80], ln: -8, hd: 10, hF: [36, -14], hB: [-32, -20], fF: [10, -36], fB: [-34, -8] },
    sblWallKick: { hip: [8, -88], ln: 26, hd: -12, hF: [-12, 18], hB: [-44, 0], fF: [18, -44], fB: [-44, -8], bl: 0.4 },
    // ---- apanhando: a máscara vai para trás e as cartas abrem ----
    sblHitHi: { hip: [-10, -83], ln: -24, hd: -26, hF: [30, 8], hB: [-40, -6], fF: [30, 0], fB: [-40, 0], nk: 0 },
    sblHitMid: { hip: [-12, -72], ln: 36, hd: 20, hF: [26, 26], hB: [-18, 34], fF: [30, 0], fB: [-40, 0], nk: 0 },
    sblHitLow: { hip: [-6, -62], ln: 28, hd: -8, hF: [40, 14], hB: [-34, 6], fF: [16, -12], fB: [-42, 0], nk: 0 },
    // ---- cenas ----
    // sentada numa cadeira que não existe, as cartas em régua diante dela
    sblSeat: { hip: [-6, -56], ln: 2, hd: 14, hF: [36, 14], hB: [14, 26], fF: [40, 0], fB: [22, 0], aux: 1, nk: 0 },
    sblSeatFlip: { hip: [-6, -56], ln: -2, hd: 4, hF: [46, -10], hB: [14, 26], fF: [40, 0], fB: [22, 0], aux: 0.3, cl: 0.6 },
    sblStand: { hip: [0, -88], ln: -4, hd: 0, hF: [30, -20], hB: [-24, 28], fF: [12, 0], fB: [-12, 0], bl: 0.3 },
    // vitória: mostra a carta (é a que o rival ia fazer) e a vira
    sblShow: { hip: [0, -88], ln: -5, hd: 2, hF: [54, -30], hB: [-22, 30], fF: [14, 0], fB: [-12, 0], cl: 0.5 },
    sblTuck: { hip: [0, -88], ln: 2, hd: 14, hF: [16, 6], hB: [-22, 30], fF: [14, 0], fB: [-12, 0] },
    // derrota no tempo: a carta escorrega da mão e ela olha para ela no chão
    sblDrop: { hip: [-2, -82], ln: 14, hd: 26, hF: [26, 40], hB: [-12, 44], fF: [16, 0], fB: [-14, 0], nk: 0 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'sblCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'sblCrouch'], [4, 'sblRise', 'o'], [16, 'sblApex', 'sine'], [26, 'sblFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'sblCrouch'], [4, { p: 'sblRise', ln: -16 }, 'o'], [16, { p: 'sblApex', ln: -8 }, 'sine'], [26, 'sblFall', 'sine']], blend: 1 },
    jump2: { k: [[0, { p: 'sblRise', gh: 0.3 }], [4, { p: 'sblLeaf', turn: 0.5, gh: 0.5 }, 'o'], [9, { p: 'sblLeaf', turn: 1.3 }, 'sine'], [14, { p: 'sblApex', turn: 2 }, 'o'], [15, { p: 'sblApex', turn: 0 }, 'h'], [26, 'sblFall', 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'sblRise', ln: -10, gh: 0.3 }], [4, { p: 'sblLeaf', ln: -14, turn: -0.5, gh: 0.5 }, 'o'], [9, { p: 'sblLeaf', ln: -10, turn: -1.3 }, 'sine'], [14, { p: 'sblApex', turn: -2 }, 'o'], [15, { p: 'sblApex', turn: 0 }, 'h'], [26, 'sblFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'sblFall'], [14, { p: 'sblFall', hd: 9, bl: 0.5 }, 'sine']], blend: 5 },
    land: { k: [[0, { p: 'sblLand', sq: 0.9 }], [4, { p: 'sblLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'sblDash', gh: 0.7 }, 'o'], [11, { p: 'sblDash', gh: 0.4 }], [16, 'ready', 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'sblHop', gh: 0.4 }, 'o'], [12, { p: 'sblHop', gh: 0.2 }], [17, 'ready', 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'sblAirDash', gh: 0.9 }], [11, { p: 'sblAirDash', gh: 0.4 }], [15, 'sblFall', 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'sblHop', gh: 0.7 }], [3, { p: 'sblHop', ln: -24, gh: 0.7 }, 'o'], [11, { p: 'sblHop', gh: 0.3 }], [15, 'sblFall', 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'sblWall', sq: 0.95 }], [4, 'sblWall', 'o'], [30, { p: 'sblWall', hd: 14 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'sblWall'], [2, 'sblWallKick', 'snap'], [8, { p: 'sblFall', ln: 14 }, 'o'], [18, 'sblFall', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'sblBrake', sq: 0.96 }], [5, { p: 'sblBrake', hip: [-18, -62] }, 'o'], [10, 'sblReady', 'sine'], [16, 'ready', 'sine']], blend: 2 },
    // gestos soltos: gira a lente do meio com dois dedos; vira a carta entre os dedos, frente e verso; anota no ar com a
    // quina da carta e guarda
    'fid.sblLens': {
      k: [[0, 'ready'], [10, { p: 'ready', hF: [26, -48], hd: 10 }, 'o'], [18, { p: 'ready', hF: [30, -52], hd: 7, cl: 0.7 }, 'sine'], [26, { p: 'ready', hF: [25, -46], hd: 11, cl: 0.2 }, 'sine'], [34, { p: 'ready', hF: [30, -52], hd: 6, cl: 0.7 }, 'sine'], [50, 'ready', 'sine']],
      blend: 3,
    },
    'fid.sblFlip': {
      k: [[0, 'ready'], [8, { p: 'ready', hF: [44, -22], hd: 0 }, 'o'], [14, { p: 'ready', hF: [48, -16], hd: 4, nk: 0.1 }, 'sine'], [20, { p: 'ready', hF: [44, -22], nk: 1 }, 'sine'], [28, { p: 'ready', hF: [48, -16], nk: 0.1 }, 'sine'], [34, { p: 'ready', hF: [42, -18], nk: 1 }, 'sine'], [48, 'ready', 'sine']],
      blend: 3,
    },
    'fid.sblNote': {
      k: [[0, 'ready'], [8, { p: 'ready', hF: [46, -10], hB: [16, 10], hd: 14 }, 'o'], [13, { p: 'ready', hF: [52, -14], hB: [18, 8], hd: 14 }, 's'], [18, { p: 'ready', hF: [44, -6], hB: [18, 8], hd: 15 }, 's'], [23, { p: 'ready', hF: [54, -8], hB: [18, 8], hd: 13 }, 's'], [30, { p: 'ready', hF: [30, 8], hB: [8, 18], hd: 4 }, 'sine'], [46, 'ready', 'sine']],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'sblHitHi', hd: -12 }], [3, 'sblHitHi', 'o'], [9, { p: 'sblHitHi', hd: -18 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'sblHitMid', ln: 20 }], [3, 'sblHitMid', 'o'], [9, { p: 'sblHitMid', hd: 12 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'sblHitLow'], [3, { p: 'sblHitLow', hip: [-8, -56], ln: 34 }, 'o'], [9, 'sblHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: já estava sentada quando o rival chegou, com as cartas em régua. Vira uma, olha para ele por cima dela,
    // levanta sem pressa e a carta fica entre os dedos
    intro: {
      k: [[0, 'sblSeat'], [34, { p: 'sblSeat', hd: 18 }, 'sine'], [46, 'sblSeatFlip', 'o'], [52, { p: 'sblSeatFlip', nk: 0.1 }, 'sine'], [58, { p: 'sblSeatFlip', hd: 0, nk: 1 }, 'sine'], [80, { p: 'sblSeatFlip', hd: -2, cl: 0.9 }, 'sine'],
        [104, 'sblStand', 'io'], [120, { p: 'sblStand', bl: 0.1 }, 'sine'], [142, 'ready', 'sine']],
      blend: 1,
    },
    victory: {
      k: [[0, 'ready'], [14, { p: 'sblShow', nk: 0.1 }, 'o'], [24, { p: 'sblShow', nk: 1 }, 'sine'], [64, { p: 'sblShow', hd: -2 }, 'sine'], [82, { p: 'sblTuck', nk: 0.6 }, 'io'], [92, { p: 'sblTuck', nk: 0 }, 'sine'], [124, { p: 'sblStand', nk: 0, hd: 6 }, 'sine']],
      blend: 4,
    },
    timeLose: { k: [[0, 'ready'], [12, { p: 'sblReady', nk: 0, hd: 10 }, 'o'], [32, 'sblDrop', 'sine']], blend: 4 },
  },
};

// reações do rival nos golpes dela (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // a carta de baixo sai e o castelo cai: os pés vão para a frente e o corpo senta no ar
  sblUnder: { k: [[0, { p: 'hitLow', ln: 10 }], [4, { p: 'flyBack', rot: -20, ln: -24, fF: [52, -40], fB: [40, -28] }, 'o'], [14, { p: 'flyBack', rot: -64 }, 'sine']], blend: 1, hold: 14 },
  // fechado dentro do casaco como uma folha: os braços colam e o peito é empurrado
  sblPressed: { k: [[0, { p: 'hitFwd', ln: -10, hF: [16, 24], hB: [6, 28] }], [4, { p: 'hitFwd', ln: -34, hd: -22, hF: [22, 16], hB: [12, 22] }, 'o'], [12, { p: 'hitFwd', ln: -18 }, 'sine']], blend: 1, hold: 12 },
});

// parada: quase não respira; o que mexe é a cabeça, que segue devagar, e os dedos com a carta
SBL_DEF.look.idleFn = (out, t) => {
  out[PX.ln] += Math.sin(t * 1.1) * 0.7;
  out[PX.hd] += Math.sin(t * 0.6 + 0.4) * 1.8;
  out[PX['hip.1']] += Math.sin(t * 2.2) * 0.6;
  out[PX['hF.1']] += Math.sin(t * 2.2 + 0.7) * 1.1;
  out[PX['hF.0']] += Math.sin(t * 0.9) * 0.9;
  out[PX['hB.1']] += Math.sin(t * 1.3 + 1) * 1.2;
};
