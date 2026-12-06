// Constantino (refeito do zero no MOTOR 4.5, prefixo trq): o ocultista de beco que vence na conversa. Sobretudo bege até
// o meio da canela, aberto, de gola levantada; terno escuro, camisa branca aberta, gravata torta, tufo loiro, cigarro
// aceso. Traços próprios: o caderninho de recibos e o isqueiro de latão com o 咒. Atrás dele, três fantasmas sem rosto.
// Arma do rig `sigil` (pl/pa: a brasa que risca). Mãos aux (frente) e nk (trás): 0 solta, 1 punho, 2 cigarro, 3 isqueiro,
// 4 sal, 5 frasco, 6 palma, 7 bolso, 8 caderninho. O cadastro em CHAR_DEFS fica no fim de moves/constantino-combos.js.
'use strict';

// toda pose declara as mãos, a brasa, o brilho, o giro e o fantasma (nada vaza de uma pose para a seguinte); os membros
// passam pelo limite comum (ppFitLimbs, de limb-fit.js)
const TRQ_POSE0 = { glow: 0, rot: 0, aux: 0, nk: 0, gh: 0, turn: 0, sq: 1, tint: 0, vis: 1, zap: 0, bz: 0, pl: 0, pa: -40, sF: 1, sB: 1, kF: -1, kB: -1 };
function trqPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({}, TRQ_POSE0, lib[k]));
  return out;
}

const TRQ_DEF = {
  id: 'constantino',
  name: 'Constantino',
  short: 'CONSTANTINO',
  glyph: '咒',
  engine: 4.5,
  desc: 'Cada especial é uma palavra em latim: IGNIS, SAL, FUMUS e AQUA dizem com o quê; VADE, SURGE e RETRO, para onde. Duas seguidas são outro feitiço. Falar queima o cigarro.',
  stats: {
    hp: 1060, walkF: 252, walkB: 240, run: 640,
    dashV: 1040, dashF: 15, dashInv: [2, 9], bdashV: 960, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1290, jump2V: 1030, jumpX: 340, airAccel: 2500, airMax: 360, jumpPre: 4,
    gravity: 3320, fallMax: 1580, maxJumps: 2, weight: 0.98,
    airDashes: 1, airDashV: 1000, airDashF: 14, airDashInv: [1, 6], wallJumpX: 630,
  },
  rig: { scale: 1.03, weapon: 'sigil', lw: 14, tw: 17, hr: 20 },
  look: {
    accent: '#e6dfcc', ghost: '#d8c597', tint: '#b39b6c', glowRGB: '255,138,42', smearRGB: '196,170,120', smear: 0.6,
    pumpArms: false,
    trq: {
      coat: '#b39b6c', coatDark: '#8a7450', coatDeep: '#5c4b30', coatHi: '#d8c597',
      suit: '#2a2b31', suitDark: '#18181d', suitHi: '#4a4a55', shirt: '#e9e4d6', shirtDark: '#bdb6a4', tie: '#5e1420', tieHi: '#8a2a36',
      hair: '#d8b75a', hairDark: '#9d7f34', skin: '#e3c3a0', skinDark: '#b8936e', stubble: 'rgba(90,70,52,0.35)',
      brass: '#b58a3c', brassHi: '#e8c46a', ember: '#ff8a2a', emberHi: '#ffe0a0', ink: '#15110c',
      chalk: '#f3d27b', chalkCore: '#fff6d8', ash: '#6b5d4a', salt: '#f4f1ea', saltShade: '#a9b3bd', water: '#cfe8f2',
      smoke: '#a39a88', smokeHi: '#cfc6b4', ghostRGB: '200,214,226', shoe: '#3a2a1c', shoeHi: '#6a5236', paper: '#efe8d4',
    },
    // o sobretudo em três peças de pano, todas desenhadas por draw-constantino.js (as cores daqui ficam transparentes):
    // as costas (até o meio da canela, barra desfiada) e as duas abas da frente, presas logo abaixo do quadril
    cloth: [
      { type: 'cape', trq: 'costas', cols: 5, rows: 9, w: 42, len: 132, back: 7, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.05, wind: 220, lift: 0.35, flare: 0.3, grav: 1900, layer: 'back', seed: 31 },
      { type: 'strip', trq: 'abaB', bone: ['hip', 'kB'], at: 0.05, cols: 3, rows: 6, w: 30, len: 86, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.04, wind: 120, lift: 0.25, flare: 0.25, grav: 1900, layer: 'back', seed: 7 },
      { type: 'strip', trq: 'abaF', bone: ['hip', 'kF'], at: 0.05, cols: 3, rows: 6, w: 28, len: 84, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.04, wind: 100, lift: 0.25, flare: 0.25, grav: 1900, layer: 'front', seed: 13 },
    ],
  },
  poses: trqPoses({
    // parado: curvado e de lado, a mão de trás no bolso do sobretudo, a da frente com o cigarro junto da boca
    // (o quadril fica atrás, sobre o pé de trás: curvado sem pôr a cabeça na frente do corpo — a caixa de dano da postura)
    ready: { hip: [-18, -84], ln: 12, hd: 16, hF: [26, -4], hB: [2, 54], fF: [20, 0], fB: [-22, 0], aux: 2, nk: 7, pl: 10, pa: -55 },
    trqReady: { hip: [-18, -84], ln: 12, hd: 16, hF: [26, -4], hB: [2, 54], fF: [20, 0], fB: [-22, 0], aux: 2, nk: 7, pl: 10, pa: -55 },
    // defesa: os dois antebraços na frente da cara, o queixo enfiado na gola
    guard: { hip: [-10, -80], ln: 10, hd: 22, hF: [26, -26], hB: [22, -8], fF: [22, 0], fB: [-26, 0], aux: 1, nk: 1 },
    // alerta: a mão sai do bolso com o isqueiro, o cigarro baixa
    trqAlert: { hip: [-8, -84], ln: 8, hd: 8, hF: [22, -10], hB: [26, 6], fF: [22, 0], fB: [-24, 0], aux: 2, nk: 3, pl: 10, pa: -30 },
    // corrida: a mão de trás segura a gola, a da frente bombeia
    run: { hip: [8, -80], ln: 22, hd: 2, hF: [-12, 34], hB: [12, -30], fF: [24, 0], fB: [-24, 0], aux: 1, nk: 1 },
    // ---- locomoção ----
    trqCrouch: { hip: [-4, -62], ln: 20, hd: 16, hF: [24, 10], hB: [8, 30], fF: [22, 0], fB: [-24, 0], aux: 2, nk: 7, pl: 10, pa: -40 },
    // sobe com a mão no cigarro (o pano fecha e chicoteia para baixo no aparelho)
    trqRise: { hip: [0, -90], ln: 8, hd: 8, hF: [16, -22], hB: [-6, 34], fF: [18, -40], fB: [-8, -30], aux: 2, nk: 0, pl: 10, pa: -70 },
    trqApex: { hip: [0, -90], ln: 2, hd: 4, hF: [20, -18], hB: [-22, 22], fF: [22, -26], fB: [-14, -16], aux: 2, nk: 0, pl: 10, pa: -60 },
    // cai segurando a gola com as duas mãos
    trqFall: { hip: [0, -92], ln: 6, hd: -2, hF: [12, -28], hB: [14, -30], fF: [16, -12], fB: [-12, -4], aux: 1, nk: 1 },
    // segundo pulo: chuta o ar e a fumaça vira um anel sob o sapato (o efeito desenha)
    trqStepAir: { hip: [0, -86], ln: 10, hd: 10, hF: [18, -20], hB: [-14, 26], fF: [22, -44], fB: [-10, 0], aux: 2, nk: 0, pl: 10, pa: -60 },
    trqLand: { hip: [-6, -62], ln: 16, hd: 14, hF: [24, 8], hB: [10, 26], fF: [24, 0], fB: [-26, 0], aux: 2, nk: 0, pl: 10, pa: -40 },
    // freada: escorrega no sapato gasto, o braço de trás abre e o cigarro vai seguro junto do peito
    trqBrake: { hip: [-14, -70], ln: -8, hd: 10, hF: [16, -14], hB: [-34, 6], fF: [48, 0], fB: [-24, 0], aux: 2, nk: 0, pl: 10, pa: -60 },
    trqDash: { hip: [12, -74], ln: 30, hd: 0, hF: [-16, 30], hB: [10, -28], fF: [44, -6], fB: [-48, -8], aux: 1, nk: 1 },
    trqHop: { hip: [-10, -86], ln: -14, hd: 12, hF: [24, -18], hB: [-26, 16], fF: [26, -14], fB: [-22, -24], aux: 2, nk: 0, pl: 10, pa: -60 },
    trqAirDash: { hip: [0, -88], ln: 30, hd: -6, hF: [-18, 30], hB: [12, -28], fF: [24, -36], fB: [-42, -20], aux: 1, nk: 1 },
    trqWall: { hip: [-14, -74], ln: -10, hd: 10, hF: [26, -24], hB: [-30, -24], fF: [12, -34], fB: [-34, -8], aux: 2, nk: 0, pl: 10, pa: -60 },
    trqWallKick: { hip: [8, -86], ln: 26, hd: -6, hF: [-16, 28], hB: [-38, 6], fF: [16, -44], fB: [-44, -10], aux: 1, nk: 0 },
    trqTuck: { hip: [0, -88], ln: 24, hd: 12, hF: [22, 16], hB: [10, -28], fF: [22, -48], fB: [2, -40], aux: 1, nk: 1 },
    // ---- apanhando: o cigarro pula da boca e a mão de trás vai na gola ----
    trqHitHi: { hip: [-10, -84], ln: -22, hd: -22, hF: [30, -8], hB: [6, -46], fF: [22, 0], fB: [-28, 0], aux: 0, nk: 6 },
    trqHitMid: { hip: [-12, -72], ln: 34, hd: 26, hF: [22, 18], hB: [10, 30], fF: [20, 0], fB: [-30, 0], aux: 0, nk: 0 },
    trqHitLow: { hip: [-6, -66], ln: 24, hd: 8, hF: [32, -8], hB: [-24, 16], fF: [12, -14], fB: [-30, 0], aux: 0, nk: 0 },
    // ---- cenas ----
    // as mãos em concha diante da boca: a da frente com o isqueiro, a de trás fazendo concha
    trqConcha: { hip: [-4, -86], ln: 14, hd: 26, hF: [16, -26], hB: [22, -24], fF: [16, 0], fB: [-16, 0], aux: 3, nk: 6 },
    trqTraga: { hip: [-4, -86], ln: 4, hd: -10, hF: [14, -26], hB: [2, 54], fF: [16, 0], fB: [-16, 0], aux: 2, nk: 7, pl: 10, pa: -100 },
    trqStand: { hip: [0, -86], ln: 6, hd: 10, hF: [18, 40], hB: [4, 54], fF: [12, 0], fB: [-12, 0], aux: 0, nk: 7 },
    // o caderninho aberto na mão de trás, a da frente anota com o toco de lápis
    trqAnota: { hip: [-4, -84], ln: 16, hd: 28, hF: [24, 4], hB: [22, 0], fF: [16, 0], fB: [-18, 0], aux: 0, nk: 8 },
    // dois dedos por cima do ombro, sem olhar
    trqTchau: { hip: [-2, -86], ln: 6, hd: 8, hF: [18, -22], hB: [-10, -40], fF: [14, 0], fB: [-16, 0], aux: 2, nk: 6, pl: 10, pa: -80, turn: 0.15 },
    // KO no chão: o cigarro cai e fumega (o efeito acende)
    trqKoLie: { hip: [0, -16], ln: -86, hd: -8, hF: [-50, -10], hB: [-40, 20], fF: [44, -4], fB: [36, 0], aux: 0, nk: 0 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'trqCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'trqCrouch'], [4, 'trqRise', 'o'], [20, 'trqFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'trqCrouch'], [4, { p: 'trqRise', ln: -10 }, 'o'], [20, 'trqFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'trqFall'], [14, { p: 'trqFall', hd: 0, fB: [-14, -6] }, 'sine']], blend: 5 },
    // segundo pulo: sem mortal (ele não é atleta); chuta o ar e sobe torto
    jump2: { k: [[0, { p: 'trqStepAir', sq: 0.94 }], [3, { p: 'trqStepAir', sq: 1 }, 'o'], [9, 'trqRise', 'o'], [22, 'trqFall', 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'trqStepAir', ln: -6, sq: 0.94 }], [3, { p: 'trqStepAir', ln: -6, sq: 1 }, 'o'], [9, { p: 'trqRise', ln: -10 }, 'o'], [22, 'trqFall', 'sine']], blend: 1 },
    land: { k: [[0, { p: 'trqLand', sq: 0.9 }], [4, { p: 'trqLand', sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'trqDash', gh: 0.8 }, 'o'], [11, { p: 'trqDash', gh: 0.5 }], [15, 'ready', 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'trqHop', gh: 0.6 }, 'o'], [12, { p: 'trqHop', gh: 0.3 }], [18, 'ready', 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'trqAirDash', gh: 0.9 }], [3, { p: 'trqAirDash', gh: 0.9 }, 'o'], [11, { p: 'trqAirDash', gh: 0.4 }], [14, 'trqFall', 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'trqHop', gh: 0.8 }], [3, { p: 'trqHop', gh: 0.8, ln: -24 }, 'o'], [11, { p: 'trqHop', gh: 0.4 }], [14, 'trqFall', 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'trqWall', sq: 0.94 }], [4, { p: 'trqWall', sq: 1 }, 'o'], [30, { p: 'trqWall', hd: 16 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'trqWall'], [2, 'trqWallKick', 'snap'], [7, { p: 'trqTuck', rot: -120 }, 'o'], [14, { p: 'trqTuck', rot: -300 }], [20, { p: 'trqFall', rot: -360 }, 'sine']], blend: 1 },
    // freada: o sapato escorrega, ele quase perde o cigarro e o segura junto do peito
    brake: { k: [[0, { p: 'trqBrake', sq: 0.95 }], [4, { p: 'trqBrake', hd: 18, sq: 1 }, 'o'], [8, { p: 'trqBrake', hd: 12, hB: [-20, 14] }, 'sine'], [10, 'ready', 'sine']], blend: 2 },
    airRecover: { k: [[0, { p: 'trqTuck', rot: 0 }], [12, { p: 'trqTuck', rot: -360 }, 'o2'], [20, { p: 'trqFall', rot: -360 }, 'sine']], blend: 1 },
    hitHigh: { k: [[0, { p: 'trqHitHi', hd: -14 }], [3, 'trqHitHi', 'o'], [9, { p: 'trqHitHi', hd: -16 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'trqHitMid', ln: 24 }], [3, 'trqHitMid', 'o'], [9, { p: 'trqHitMid', hd: 20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'trqHitLow'], [3, { p: 'trqHitLow', hip: [-8, -60], ln: 30 }, 'o'], [9, 'trqHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // gestos soltos (camada aditiva sobre a guarda): traga e solta a fumaça; tosse; abre e fecha a tampa do isqueiro;
    // anota no caderninho; olha por cima do ombro os três fantasmas
    'fid.trqTraga': {
      k: [[0, 'ready'], [8, { p: 'ready', hF: [14, -28], hd: 6 }, 'o'], [20, { p: 'ready', hF: [14, -28], hd: -6 }, 'sine'], [30, { p: 'ready', hF: [24, -6], hd: -12 }, 'o'], [46, { p: 'ready', hd: 4 }, 'sine'], [56, 'ready', 'sine']],
      blend: 3,
    },
    'fid.trqTosse': {
      k: [[0, 'ready'], [6, { p: 'ready', ln: 26, hd: 30, hB: [14, -6] }, 'o'], [10, { p: 'ready', ln: 14, hd: 18, hB: [14, -6] }, 'snap'], [14, { p: 'ready', ln: 28, hd: 32, hB: [14, -6] }, 'o'], [18, { p: 'ready', ln: 16, hd: 20, hB: [14, -6] }, 'snap'],
        [24, { p: 'ready', ln: 26, hd: 28, hB: [14, -6] }, 'o'], [40, 'ready', 'sine']],
      blend: 3,
    },
    'fid.trqTampa': {
      k: [[0, 'ready'], [8, { p: 'ready', hB: [22, 14], nk: 3 }, 'o'], [12, { p: 'ready', hB: [22, 10], nk: 3 }, 'snap'], [20, { p: 'ready', hB: [22, 14], nk: 3 }, 'sine'], [24, { p: 'ready', hB: [22, 10], nk: 3 }, 'snap'],
        [32, { p: 'ready', hB: [22, 14], nk: 3 }, 'sine'], [44, 'ready', 'sine']],
      blend: 3,
    },
    'fid.trqRecibo': {
      k: [[0, 'ready'], [10, { p: 'ready', hB: [22, 2], nk: 8, hd: 26 }, 'o'], [18, { p: 'ready', hB: [22, 2], nk: 8, hF: [22, 4], aux: 0, hd: 28 }, 'o'], [24, { p: 'ready', hB: [22, 2], nk: 8, hF: [26, 2], aux: 0, hd: 28 }, 'sine'],
        [30, { p: 'ready', hB: [22, 2], nk: 8, hF: [20, 6], aux: 0, hd: 28 }, 'sine'], [36, { p: 'ready', hB: [22, 2], nk: 8, hF: [26, 2], aux: 0, hd: 28 }, 'sine'], [48, 'ready', 'sine']],
      blend: 3,
    },
    'fid.trqOmbro': {
      k: [[0, 'ready'], [12, { p: 'ready', hd: -8, ln: 4, turn: 0.18 }, 'o'], [40, { p: 'ready', hd: -10, ln: 2, turn: 0.22 }, 'sine'], [56, { p: 'ready', hd: 4, turn: 0 }, 'sine'], [64, 'ready', 'sine']],
      blend: 3,
    },
    // entrada: sai da neblina com as mãos em concha diante da boca; a tampa estala, ele acende, traga e solta a fumaça
    // (os fantasmas somem com ela: o aparelho)
    intro: {
      k: [
        [0, { p: 'trqConcha', fF: [14, -8] }], [12, { p: 'trqConcha', fF: [14, 0] }, 'sine'], [24, { p: 'trqConcha', fB: [-8, -10] }, 'sine'], [36, { p: 'trqConcha', fB: [-14, 0] }, 'sine'],
        [52, 'trqConcha', 'sine'], [56, { p: 'trqConcha', hF: [18, -22] }, 'snap'], [64, { p: 'trqConcha', hd: 30 }, 'o'], [78, { p: 'trqTraga', aux: 2 }, 'o'], [100, { p: 'trqTraga', hd: -14 }, 'sine'],
        [116, { p: 'ready', hd: 4 }, 'o'], [132, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: anota o rival no caderninho, acende um cigarro na bituca do outro e dá tchau com dois dedos por cima do ombro
    victory: {
      k: [[0, 'ready'], [14, 'trqAnota', 'o'], [22, { p: 'trqAnota', hF: [28, 0] }, 'sine'], [30, { p: 'trqAnota', hF: [20, 6] }, 'sine'], [38, { p: 'trqAnota', hF: [28, 2] }, 'sine'],
        [52, { p: 'trqConcha', aux: 2, nk: 2 }, 'o'], [70, { p: 'trqConcha', aux: 2, nk: 2, hd: 22 }, 'sine'], [84, 'trqTraga', 'o'], [98, 'trqTchau', 'o'], [130, { p: 'trqTchau', hd: 12 }, 'sine']],
      blend: 4,
    },
    // nocaute: cai de costas de qualquer jeito; o cigarro sai voando (o efeito o deixa fumegando no chão)
    ko: { k: [[0, { p: 'trqHitHi', ln: -30 }], [8, { p: 'flyBack', aux: 0, nk: 0 }, 'o'], [30, { p: 'flyBack', rot: -60 }], [70, { p: 'flyBack', rot: -120 }]], blend: 1 },
  },
};

// reações do rival à mecânica, aos combos e ao supremo (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // Recibo Trocado: de pé, tonto, olhando a palma que brilha em giz (o aperto de mão)
  trqXPreso: {
    k: [[0, { p: 'stand', hip: [0, -86], ln: 10, hd: 24, hF: [36, -6], hB: [-6, 46], fF: [14, 0], fB: [-16, 0] }],
      [20, { p: 'stand', hip: [0, -86], ln: 14, hd: 30, hF: [30, -12], hB: [-4, 48], fF: [14, 0], fB: [-16, 0] }, 'sine'],
      [40, { p: 'stand', hip: [0, -86], ln: 10, hd: 24, hF: [36, -6], hB: [-6, 46], fF: [14, 0], fB: [-16, 0] }, 'sine']],
    loop: true, len: 40, blend: 3,
  },
  // Sal até os Joelhos: os pés presos no sal, o tronco tentando arrancar
  trqSalgado: {
    k: [[0, { p: 'hit', hip: [-2, -72], ln: 16, hd: 12, hF: [26, 20], hB: [-18, 22], fF: [16, 0], fB: [-16, 0] }],
      [6, { p: 'hit', hip: [-4, -80], ln: -12, hd: -16, hF: [32, -22], hB: [-30, -14], fF: [16, 0], fB: [-16, 0] }, 'o'],
      [16, { p: 'hit', hip: [0, -70], ln: 22, hd: 10, hF: [24, 26], hB: [-18, 28], fF: [16, 0], fB: [-16, 0] }, 'sine'],
      [28, { p: 'hit', hip: [-4, -78], ln: -10, hd: -14, hF: [32, -20], hB: [-30, -12], fF: [16, 0], fB: [-16, 0] }, 'sine'],
      [44, { p: 'hit', hip: [-2, -74], ln: 12, hd: 8, hF: [24, 18], hB: [-20, 20], fF: [16, 0], fB: [-16, 0] }, 'sine']],
    blend: 2,
  },
  // Anel na Gola: as mãos no pescoço, as pernas soltas no ar
  trqGola: {
    k: [[0, { p: 'hit', hip: [0, -86], ln: -12, hd: -22, hF: [12, -36], hB: [-8, -34], fF: [12, -6], fB: [-12, -2] }],
      [8, { p: 'hit', hip: [0, -88], ln: -6, hd: -28, hF: [8, -42], hB: [-6, -40], fF: [20, -16], fB: [-16, 4] }, 'o'],
      [18, { p: 'hit', hip: [0, -88], ln: -16, hd: -22, hF: [12, -38], hB: [-10, -36], fF: [-4, 4], fB: [12, -14] }, 'sine'],
      [30, { p: 'hit', hip: [0, -88], ln: -6, hd: -30, hF: [8, -40], hB: [-8, -42], fF: [18, -12], fB: [-14, 2] }, 'sine']],
    blend: 2,
  },
  // Respingo na Nuca: a mão na nuca, cambaleando para a frente
  trqTonto: {
    k: [[0, { p: 'stagger', hip: [8, -80], ln: 30, hd: 24, hF: [30, 10], hB: [-4, -40], fF: [24, 0], fB: [-20, 0] }],
      [10, { p: 'stagger', hip: [14, -78], ln: 26, hd: 30, hF: [36, 16], hB: [-2, -42], fF: [34, -10], fB: [-14, 0] }, 'sine'],
      [22, { p: 'stagger', hip: [20, -80], ln: 22, hd: 22, hF: [40, 6], hB: [-4, -40], fF: [30, 0], fB: [-6, -10] }, 'sine'],
      [34, { p: 'stagger', hip: [10, -82], ln: 28, hd: 28, hF: [32, 14], hB: [-2, -42], fF: [28, 0], fB: [-18, 0] }, 'sine']],
    loop: true, len: 34, blend: 2,
  },
  // Sal nos Olhos: esfrega os olhos com as duas mãos
  trqCego: {
    k: [[0, { p: 'hit', hip: [-6, -80], ln: 18, hd: 18, hF: [14, -30], hB: [10, -32], fF: [18, 0], fB: [-20, 0] }],
      [6, { p: 'hit', hip: [-8, -80], ln: 22, hd: 24, hF: [18, -26], hB: [6, -34], fF: [18, 0], fB: [-20, 0] }, 'sine'],
      [12, { p: 'hit', hip: [-6, -80], ln: 16, hd: 18, hF: [10, -32], hB: [14, -28], fF: [18, 0], fB: [-20, 0] }, 'sine'],
      [18, { p: 'hit', hip: [-8, -80], ln: 22, hd: 24, hF: [18, -26], hB: [6, -34], fF: [18, 0], fB: [-20, 0] }, 'sine']],
    loop: true, len: 18, blend: 2,
  },
  // Mão Leve: apalpa os bolsos, assustado
  trqApalpa: {
    k: [[0, { p: 'stand', hip: [0, -86], ln: 14, hd: 26, hF: [10, 52], hB: [-6, 52], fF: [14, 0], fB: [-14, 0] }],
      [4, { p: 'stand', hip: [0, -86], ln: 16, hd: 30, hF: [14, 44], hB: [-2, 56], fF: [14, 0], fB: [-14, 0] }, 'snap'],
      [8, { p: 'stand', hip: [0, -86], ln: 16, hd: 28, hF: [8, 56], hB: [-8, 46], fF: [14, 0], fB: [-14, 0] }, 'snap'],
      [14, { p: 'stand', hip: [0, -86], ln: 8, hd: -6, hF: [16, 40], hB: [-4, 50], fF: [14, 0], fB: [-14, 0] }, 'o']],
    blend: 1,
  },
  // Pisão no Pé: pula num pé só segurando o outro
  trqUmPe: {
    k: [[0, { p: 'hit', hip: [0, -92], ln: 20, hd: 20, hF: [18, 34], hB: [-6, 44], fF: [10, -36], fB: [-4, 0] }],
      [4, { p: 'hit', hip: [0, -100], ln: 14, hd: 14, hF: [16, 30], hB: [-4, 40], fF: [12, -40], fB: [-4, -10] }, 'o'],
      [8, { p: 'hit', hip: [0, -90], ln: 22, hd: 22, hF: [18, 34], hB: [-6, 44], fF: [10, -36], fB: [-4, 0] }, 'sine'],
      [12, { p: 'hit', hip: [0, -98], ln: 16, hd: 16, hF: [16, 30], hB: [-4, 40], fF: [12, -40], fB: [-4, -8] }, 'o']],
    loop: true, len: 12, blend: 1,
  },
  // Tropeço dos Mortos: tropeça nos fantasmas e cai para a frente, os braços abertos
  trqTropeco: {
    k: [[0, { p: 'hitFwd', hip: [10, -78], ln: 40, hd: 20, hF: [40, 10], hB: [30, 24], fF: [-10, -20], fB: [-30, 0] }],
      [8, { p: 'hitFwd', hip: [20, -66], ln: 60, hd: 18, hF: [56, 16], hB: [50, 30], fF: [-20, -30], fB: [-40, -10] }, 'o'],
      [16, { p: 'hitFwd', hip: [24, -60], ln: 70, hd: 10, hF: [60, 30], hB: [54, 40], fF: [-26, -24], fB: [-46, -14] }, 'sine']],
    blend: 1,
  },
});

// parado: curvado, o peso trocando de perna devagar; a mão do cigarro sobe e desce um nada
TRQ_DEF.look.idleFn = (out, t) => {
  out[PX.hd] += Math.sin(t * 0.6) * 1.6;
  out[PX['hF.0']] += Math.sin(t * 1.1 + 0.6) * 1.2;
  out[PX['hF.1']] += Math.sin(t * 0.8) * 1.6;
  out[PX.ln] += Math.sin(t * 0.45) * 0.8;
};
