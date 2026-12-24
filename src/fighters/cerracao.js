// Monge Feiticeiro da Névoa (id cerracao, nome curto CERRAÇÃO), variante feiticeira do Monge da Névoa (nevoa), da Ordem
// do Templo Nevado (aba MONGES). É o MESMO monge: rosto, idade, corpo em S, cabelo prata até a cintura, véu de gaze, a
// túnica cruzada de ardósia com o selo 霧 nas costas, as mangas largas presas por faixas anil, a faixa anil na cintura, a
// mala de 18 contas e os pés enfaixados (desenho copiado e adaptado em draw-cerracao*.js, nunca chamado do original).
// Outra disciplina: largou a sombrinha e a chaleira e pegou o TURÍBULO, um incensário de bronze numa corrente que exala
// névoa. Ele põe a névoa no palco (os BANCOS, mecânica em moves/cerracao.js) e luta de dentro dela: mãos, serpentes e
// garças de névoa nascem dos bancos; ele se desfaz num banco e reaparece em outro ponto da névoa.
// Peças de feiticeiro: os três talismãs (ofudas) presos na faixa atrás do quadril, as marcas nos antebraços que acendem
// quando ele conjura (`glow`) e a mala, que passa a acender com a névoa do palco.
// O turíbulo é a arma `sigil` do rig: `pl` é o comprimento da corrente esticada e `pa` o ângulo (0 frente, 90 baixo); com
// `pl` 0 a corrente pende só na física (draw-cerracao-rig.js). `aux` é a fumaça que o turíbulo solta (0 a 1).
// O cadastro em CHAR_DEFS acontece no fim de moves/cerracao-extra.js, com o kit inteiro pronto.
'use strict';

// limites de membro (o corpo em cadeia gira membro esticado demais em pausas longas)
const CRR_LEG_MAX = 86, CRR_ARM_MAX = 62;
function crrFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, CRR_LEG_MAX * CRR_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > CRR_LEG_MAX) q[f] = [q.hip[0] + dx / d * CRR_LEG_MAX, q.hip[1] + dy / d * CRR_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > CRR_ARM_MAX) q[h] = [q[h][0] / d * CRR_ARM_MAX, q[h][1] / d * CRR_ARM_MAX];
  }
  return q;
}
// toda pose declara brilho (as marcas), giro, fumaça do turíbulo (aux), a corrente (pl/pa), rastro, visibilidade, amassar
// e o giro vertical: senão o ajuste de uma chave vaza para as seguintes
const CRR_POSE_BASE = { glow: 0, rot: 0, aux: 0, pl: 0, pa: 90, gh: 0, vis: 1, sq: 1, turn: 0 };
function crrPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = crrFit(Object.assign({}, CRR_POSE_BASE, lib[k]));
  return out;
}

const CRR_DEF = {
  id: 'cerracao',
  name: 'Monge Feiticeiro da Névoa',
  short: 'CERRAÇÃO',
  glyph: '霧',
  engine: 4.5,
  desc: 'Põe a névoa no palco: até três bancos (↓ + especial exala, ↓ + pesado incensa em volta). Mãos, serpentes e garças nascem da névoa; dentro dela ele se desfaz e reaparece (← + especial). O rival num banco denso fica Perdido: não se vira sozinho e não defende o que vem pelas costas. Vento e fogo do rival dispersam a névoa.',
  stats: {
    hp: 880, walkF: 270, walkB: 240, run: 640,
    dashV: 1000, dashF: 14, dashInv: [2, 8], bdashV: 880, bdashF: 15, bdashInv: [1, 9],
    jumpV: 1300, jump2V: 1040, jumpX: 330, airAccel: 2400, airMax: 370, jumpPre: 3,
    gravity: 3000, fallMax: 1480, maxJumps: 2, weight: 0.9,
    airDashes: 1, airDashV: 980, airDashF: 14, wallJumpX: 640,
  },
  rig: { scale: 1, lw: 13, tw: 16, hr: 20, weapon: 'sigil' },
  look: {
    accent: '#8fa2e6', ghost: '#b8c4ee', tint: '#7f93cf', glowRGB: '190,202,245',
    smear: 0.8, smearRGB: '120,134,186',
    crr: {
      robe: '#1c2329', robeShade: '#11161a', robeHi: '#36414b', ink: '#0d1013', sash: '#7f93cf', sashDeep: '#4d5f9c',
      bronze: '#6b4f2a', bronzeHi: '#c99a52', bronzeDeep: '#3a2a16', chain: '#3d3326', chainHi: '#8c7650',
      ember: '#ffb46a', emberRGB: '255,180,106', mark: '#a9b8f2', markRGB: '169,184,242',
      paper: '#e9e1cc', paperShade: '#b9ad92', paperInk: '#24304f', seal: '#a8372e',
      hair: '#cfd6da', hairShade: '#8e989e', hairRGB: '207,214,218', gauze: '#dfe4ea', gauzeRGB: '223,228,234',
      wrap: '#c9c2b4', wrapShade: '#8a8478', glyph: '#8fa2e6', mist: '186,198,232', fog: '128,142,182', fogDeep: '86,98,134',
    },
    skin: { base: '#cbb39a', shade: '#a08870', hi: '#e2cdb6', line: '#2a1d14' },
    // véu de gaze (do nariz ao queixo) e as duas mangas largas, como no Monge da Névoa: o pano é a física; o desenho é
    // do draw-cerracao.js
    cloth: [
      { type: 'strip', crr: 'sleeveB', bone: ['sh', 'eB'], at: 0.85, cols: 3, rows: 5, w: 24, len: 34, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 120, lift: 0.3, flare: 1.5, grav: 600, layer: 'back', seed: 71 },
      { type: 'strip', crr: 'veil', bone: ['head', 'neck'], at: 0.12, cols: 2, rows: 4, w: 16, len: 30, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.2, wind: 220, lift: 0.5, flare: 1.2, grav: 380, layer: 'front', seed: 73 },
      { type: 'strip', crr: 'sleeveF', bone: ['sh', 'eF'], at: 0.85, cols: 3, rows: 5, w: 24, len: 34, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 120, lift: 0.3, flare: 1.5, grav: 600, layer: 'front', seed: 79 },
    ],
  },
  poses: crrPoses({
    // o S do monge: quadril solto à frente, ombros para trás, a cabeça baixa. A mão da frente segura a corrente na altura
    // do peito e o turíbulo pende diante dele, fumegando; a de trás faz o selo de dois dedos diante do peito
    ready: { hip: [8, -80], ln: -8, hd: 12, hF: [24, 22], hB: [12, 4], fF: [30, 0], fB: [-24, 0] },
    crrReady: { hip: [8, -80], ln: -8, hd: 12, hF: [24, 22], hB: [12, 4], fF: [30, 0], fB: [-24, 0] },
    // guarda: o turíbulo na corrente curta, adiante e baixo, e a fumaça engrossa como um biombo
    guard: { hip: [-2, -76], ln: -2, hd: 6, hF: [30, 4], hB: [20, -4], fF: [32, 0], fB: [-30, 0], pl: 34, pa: 70, aux: 0.7 },
    // corre deslizando: o turíbulo arrasta atrás na corrente, a mão do selo junto ao peito
    run: { hip: [10, -76], ln: 10, hd: 4, hF: [-20, 24], hB: [14, 8], fF: [26, 0], fB: [-30, -12] },
    // alerta: o turíbulo erguido de lado, a fumaça abre
    crrAlert: { hip: [2, -76], ln: -4, hd: 8, hF: [26, 0], hB: [18, -2], fF: [32, 0], fB: [-28, 0], pl: 30, pa: 110, aux: 0.5 },
    // ---- locomoção e ar ----
    crrCrouch: { hip: [2, -54], ln: 14, hd: 10, hF: [22, 30], hB: [16, 14], fF: [30, 0], fB: [-28, 0] },
    // subindo: esticado, a mão do turíbulo para cima e a corrente solta atrás
    crrRise: { hip: [0, -94], ln: -4, hd: -6, hF: [10, -50], hB: [-14, 26], fF: [6, -6], fB: [-6, -2] },
    // no alto: deitado em S, o cabelo em leque, a corrente em arco
    crrApex: { hip: [0, -90], ln: 26, hd: -12, hF: [34, -8], hB: [-30, -4], fF: [-14, -40], fB: [-34, -24] },
    // caindo: o corpo em gota, o turíbulo pende abaixo dele
    crrFall: { hip: [0, -96], ln: 0, hd: -2, hF: [14, 34], hB: [-8, 30], fF: [4, -16], fB: [-4, -14] },
    crrTuck: { hip: [0, -92], ln: 26, hd: 10, hF: [20, 18], hB: [10, 22], fF: [20, -48], fB: [0, -42] },
    crrLand: { hip: [4, -54], ln: 18, hd: 10, hF: [30, 24], hB: [-20, 22], fF: [32, 0], fB: [-32, 0] },
    // freada: desliza, o turíbulo segue em frente e a corrente estica
    crrBrake: { hip: [-12, -66], ln: -14, hd: 8, hF: [40, 18], hB: [-30, 4], fF: [46, 0], fB: [-26, 0], pl: 44, pa: 20 },
    crrDash: { hip: [14, -66], ln: 30, hd: -6, hF: [-20, 24], hB: [-30, 10], fF: [36, 0], fB: [-50, -12] },
    crrHop: { hip: [-12, -84], ln: -14, hd: 6, hF: [24, -2], hB: [-20, 12], fF: [22, -20], fB: [-26, -28] },
    crrAirDash: { hip: [0, -88], ln: 40, hd: -10, hF: [-24, 20], hB: [-36, 4], fF: [-22, -36], fB: [-44, -26] },
    // ---- reações próprias ----
    crrHitHi: { hip: [-10, -80], ln: -22, hd: -26, hF: [24, 18], hB: [-30, 6], fF: [30, 0], fB: [-34, 0] },
    crrHitMid: { hip: [-14, -66], ln: 34, hd: 22, hF: [14, 36], hB: [-10, 40], fF: [30, 0], fB: [-38, 0] },
    crrHitLow: { hip: [-6, -58], ln: 26, hd: -8, hF: [34, 18], hB: [-30, 10], fF: [16, -14], fB: [-38, 0] },
    // ---- assinaturas ----
    // conjurando: as duas palmas abertas para a frente, o turíbulo erguido na corrente curta, as marcas acesas
    crrCast: { hip: [4, -80], ln: -6, hd: 4, hF: [34, -14], hB: [46, -6], fF: [32, 0], fB: [-28, 0], pl: 30, pa: -60, aux: 1, glow: 1 },
    crrCastW: { hip: [-4, -78], ln: -10, hd: 8, hF: [14, 10], hB: [8, 0], fF: [30, 0], fB: [-28, 0], pl: 26, pa: 130, aux: 0.6, glow: 0.5 },
    // o selo no chão: agachado, a palma de trás no chão, o turíbulo pousado
    crrSealFloor: { hip: [2, -48], ln: 30, hd: 14, hF: [30, 28], hB: [40, 52], fF: [32, 0], fB: [-34, 0], pl: 30, pa: 80, aux: 1, glow: 1 },
    // desfeito: o corpo some de pé, encolhido, a corrente junto
    crrVanish: { hip: [0, -84], ln: 6, hd: 16, hF: [10, 26], hB: [8, 10], fF: [12, 0], fB: [-10, 0], aux: 1 },
    // sentado (vitória, Incensar), o turíbulo no colo
    crrMeditate: { hip: [0, -34], ln: 0, hd: 8, hF: [20, 30], hB: [12, 26], fF: [28, -6], fB: [-22, -4], pl: 18, pa: 60, aux: 1, glow: 0.6 },
    crrStand: { hip: [4, -86], ln: -4, hd: 8, hF: [22, 26], hB: [10, 30], fF: [16, 0], fB: [-14, 0] },
    // o turíbulo erguido acima da cabeça (vitória, supremo): a corrente curta, a fumaça descendo
    crrRaise: { hip: [2, -86], ln: -10, hd: -6, hF: [14, -58], hB: [24, -4], fF: [22, 0], fB: [-20, 0], pl: 26, pa: 80, aux: 1, glow: 0.8 },
    // passando a ponta do talismã nos dedos (entrada, gesto)
    crrTalismanPose: { hip: [6, -84], ln: -6, hd: 18, hF: [22, 24], hB: [-16, 30], fF: [20, 0], fB: [-18, 0] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'crrCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'crrCrouch'], [4, 'crrRise', 'o'], [20, 'crrFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'crrCrouch'], [4, { p: 'crrRise', ln: -12 }, 'o'], [20, 'crrFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'crrFall'], [14, { p: 'crrFall', hd: 4, fB: [-6, -10] }, 'sine']], blend: 5 },
    // segundo pulo: uma volta lenta, o turíbulo descreve um círculo de fumaça
    jump2: { k: [[0, { p: 'crrApex', gh: 0.4 }], [6, { p: 'crrTuck', rot: 140, aux: 0.6 }, 'i2'], [12, { p: 'crrTuck', rot: 300, aux: 0.6 }, 'o2'], [18, { p: 'crrFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'crrApex', gh: 0.4 }], [6, { p: 'crrTuck', rot: -140, aux: 0.6 }, 'i2'], [12, { p: 'crrTuck', rot: -300, aux: 0.6 }, 'o2'], [18, { p: 'crrFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'crrLand', sq: 0.82 }], [4, { p: 'crrLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'crrDash', gh: 1 }, 'o'], [10, { p: 'crrDash', gh: 0.7 }], [14, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'crrHop', gh: 0.6 }, 'o'], [11, { p: 'crrHop', gh: 0.2 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'crrAirDash', gh: 1 }], [3, { p: 'crrAirDash', gh: 1 }, 'o'], [11, { p: 'crrAirDash', gh: 0.5 }], [15, { p: 'crrFall', gh: 0 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'crrBrake', sq: 0.94 }], [5, { p: 'crrBrake', hip: [-16, -62], sq: 1 }, 'o'], [11, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda)
    // balança o turíbulo devagar: a corrente estica para a frente e volta, a fumaça sai em anéis
    'fid.crrSwing': {
      k: [[0, 'ready'], [8, { p: 'ready', hF: [30, 18], pl: 34, pa: 40, aux: 0.6 }, 'o'], [18, { p: 'ready', hF: [20, 20], pl: 34, pa: 140, aux: 0.8 }, 'sine'],
        [28, { p: 'ready', hF: [30, 18], pl: 34, pa: 40, aux: 0.6 }, 'sine'], [40, 'ready', 'sine']],
      blend: 3,
    },
    // passa as contas da mala: a mão do selo desce conta a conta
    'fid.crrBeads': {
      k: [[0, 'ready'], [8, { p: 'ready', hB: [10, 10], hd: 18 }, 'o'], [16, { p: 'ready', hB: [12, 16], hd: 20 }, 'sine'], [24, { p: 'ready', hB: [12, 22], hd: 20 }, 'sine'],
        [32, { p: 'ready', hB: [12, 28], hd: 18 }, 'sine'], [44, 'ready', 'sine']],
      blend: 3,
    },
    // toca o talismã atrás do quadril e ele acende; as marcas do braço respondem
    'fid.crrTalisman': {
      k: [[0, 'ready'], [8, { p: 'ready', hB: [-18, 34], hd: 16, ln: -4 }, 'o'], [14, { p: 'ready', hB: [-20, 38], hd: 20, glow: 0.7 }, 'sine'], [22, { p: 'ready', hB: [-14, 32], hd: 18, glow: 0.5 }, 'sine'],
        [34, 'ready', 'sine']],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'crrHitHi', hd: -12 }], [3, 'crrHitHi', 'o'], [9, { p: 'crrHitHi', hd: -18 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'crrHitMid', ln: 22 }], [3, 'crrHitMid', 'o'], [9, { p: 'crrHitMid', hd: 16 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'crrHitLow'], [3, { p: 'crrHitLow', hip: [-8, -52], ln: 32 }, 'o'], [9, 'crrHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: um banco de névoa rola até o ponto dele e ele se condensa de dentro dela, já de turíbulo na mão; ergue o
    // turíbulo, a fumaça desce, e passa o talismã
    intro: {
      k: [
        [0, { p: 'crrVanish', hip: [0, -60], vis: 0 }], [30, { p: 'crrVanish', vis: 0 }], [46, { p: 'crrVanish', vis: 0.5, gh: 1 }, 'o'],
        [60, { p: 'crrStand', vis: 1, gh: 0.5 }, 'sine'], [72, { p: 'crrRaise', gh: 0 }, 'o'], [92, { p: 'crrRaise', hd: -2 }, 'sine'],
        [104, 'crrTalismanPose', 'o'], [116, { p: 'crrTalismanPose', hB: [-18, 34], glow: 0.6 }, 'sine'], [124, 'crrReady', 'o'], [136, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: ergue o turíbulo e senta; a névoa gira em volta e escreve o 霧 (fx/cerracao.js)
    victory: {
      k: [[0, 'ready'], [12, { p: 'crrRaise', aux: 0.6 }, 'o'], [30, { p: 'crrRaise', aux: 1 }, 'sine'], [56, { p: 'crrMeditate', aux: 1 }, 'o'], [80, { p: 'crrMeditate', hd: 14 }, 'sine'],
        [110, { p: 'crrMeditate', hd: 8 }, 'sine']],
      blend: 4,
    },
  },
};

// reações do rival (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // agarrado por mãos de névoa: braços presos junto ao corpo, os pés procurando o chão
  crrSeized: {
    k: [[0, { p: 'hit', ln: -6, hd: -10, hF: [10, 30], hB: [6, 32] }], [4, { p: 'hit', ln: -12, hd: -16, hF: [6, 26], hB: [2, 30] }, 'o'], [10, { p: 'hit', ln: -8, hd: -12, hF: [10, 28], hB: [8, 30] }, 'sine'],
      [16, { p: 'hit', ln: -12, hd: -16, hF: [6, 26], hB: [2, 30] }, 'sine']],
    loop: true, len: 16, blend: 2,
  },
  // apertado pela serpente: dobrado, os braços colados
  crrCoiled: {
    k: [[0, { p: 'hitFwd', ln: 14, hF: [8, 20], hB: [4, 22] }], [4, { p: 'hitFwd', ln: 20, hd: 10, hF: [6, 16], hB: [2, 18], sq: 0.94 }, 'o'], [9, { p: 'hitFwd', ln: 16, hF: [8, 20], hB: [4, 22], sq: 1 }, 'sine'],
      [14, { p: 'hitFwd', ln: 20, hd: 10, hF: [6, 16], hB: [2, 18], sq: 0.95 }, 'sine']],
    loop: true, len: 14, blend: 2,
  },
  // os tornozelos presos (Raízes de Névoa): tropeça para a frente, os braços abertos
  crrAnkles: {
    k: [[0, { p: 'hitFwd', ln: 24, hF: [40, -10], hB: [-20, -20] }], [4, { p: 'hitFwd', ln: 32, hd: 12, hF: [46, 4], hB: [-26, -10] }, 'o'], [10, { p: 'hitFwd', ln: 28, hF: [40, -6], hB: [-22, -16] }, 'sine']],
    blend: 1, hold: 10,
  },
});

// parado na névoa: a respiração longa ondula o S, a mão do selo pulsa e o turíbulo balança devagar (física)
CRR_DEF.look.idleFn = (out, t) => {
  const w = Math.sin(t * 1.5);
  out[PX.ln] -= w * 1.8;
  out[PX['hip.0']] += Math.sin(t * 1.5 + Math.PI) * 1.6;
  out[PX.hd] += Math.sin(t * 1.5 - 0.8) * 1.6;
  out[PX['hB.1']] += Math.sin(t * 2.2 + 0.6) * 1.4;
  out[PX['hF.0']] += Math.cos(t * 1.1) * 1.4;
};
