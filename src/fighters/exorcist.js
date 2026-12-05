// Monge Exorcista (MOTOR 4.5, porte dos nove clássicos). O noviço de uns 19 anos da Ordem do Templo Nevado que herdou o
// cesto e o bastão do mestre, os dois grandes demais para ele: comprido e fino, o TENGAI (colmeia de palha clara) cobre a
// cabeça inteira e o rosto nunca aparece; o SHAKUJŌ de seis argolas é mais alto que ele. Túnica roxo-ameixa cruzada,
// mangas presas por faixas, faixa de cintura ouro com a FIEIRA DE TALISMÃS, mala no pulso de trás, vajra de bronze atrás
// do quadril, pés enfaixados em sandálias de palha e o selo 封 nas costas. Postura de passo suspenso (base de gato): o
// peso na perna de trás, o pé da frente só na ponta, o tronco de três quartos e o cesto inclinado para baixo.
// No rig a arma é `spear` com desenho próprio (look.drawSpear, draw-exorcist-rig.js): o motor só desenha o shakujō
// genérico e liga as argolas e o tilintar dele quando a arma se chama `shakujo`, e aqui as seis argolas são peças
// próprias (o medidor). `tip` fica nas argolas e `butt` na ponteira de ferro. Canal `aux`: 0 nada na mão de trás,
// 1 um papel entre dois dedos, 2 o vajra, 3 o tengai na mão (combo do Cesto), 4 a fieira esticada (combo do Varal).
// Mecânica (moves/exorcist.js): o RITO DA ALMA PREGADA. Desenho em draw-exorcist.js e draw-exorcist-rig.js; movimento em
// draw-exorcist-motion.js; efeitos em fx/exorcist*.js; sons em audio/sfx-exorcist.js. O cadastro em CHAR_DEFS acontece no
// fim de moves/exorcist-combos.js, com o kit inteiro pronto.
'use strict';

// toda pose declara arma, brilho, giro, fantasma e o que vai na mão de trás: senão o ajuste de uma chave vaza para as
// seguintes. Os membros passam pelo limite comum (ppFitLimbs, de limb-fit.js)
const XRC_POSE0 = { glow: 0, rot: 0, aux: 0, gh: 0, turn: 0, sq: 1, tint: 0, vis: 1, zap: 0, bz: 0, spear: 1, sa: -90, sg: 126, sb: -1, sF: 1, sB: 1, kF: -1, kB: -1 };
function xrcPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({}, XRC_POSE0, lib[k]));
  return out;
}

const XRC_DEF = {
  id: 'exorcist',
  name: 'Monge Exorcista',
  short: 'EXORCISTA',
  glyph: '封',
  engine: 4.5,
  desc: 'Cola talismãs no chão e no rival. Selado, o rival perde os especiais, e um golpe de arrancar tira a alma dele, que fica pregada no papel mais próximo. Ele corre para buscá-la; o monge a toca com as argolas e a ata com outro talismã. Argolas acesas pagam o Corpo de Luz (↓ + pesado).',
  stats: {
    hp: 930, walkF: 262, walkB: 236, run: 620,
    dashV: 980, dashF: 15, dashInv: [2, 9], bdashV: 900, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1300, jump2V: 1040, jumpX: 340, airAccel: 2500, airMax: 360, jumpPre: 4,
    gravity: 3100, fallMax: 1500, maxJumps: 2, weight: 0.92,
    airDashes: 1, airDashV: 980, airDashF: 14, airDashInv: [1, 6], wallJumpX: 620,
  },
  rig: { scale: 1.04, lw: 12, tw: 15, hr: 21, weapon: 'spear', spearLen: 176, staffMass: 0.6 },
  look: {
    accent: '#e3b341', ghost: '#efe4c4', tint: '#8a5cc4', glowRGB: '255,225,150', smearRGB: '226,150,44', smear: 0.55,
    pumpArms: false,
    xrc: {
      robe: '#2b1c3d', robeDark: '#1a1026', robeHi: '#46305f', gold: '#e3b341', goldDark: '#8a6a1c', goldHi: '#fff0b8',
      straw: '#b48e4f', strawHi: '#dcbd7c', weave: '#4a3216', paper: '#efe4c4', paperDark: '#cbbd96', vermilion: '#c8372d',
      iron: '#2a2a31', ironHi: '#5a5a66', bronze: '#b98a2c', bronzeHi: '#e8c46a', bandage: '#e6dfcf', bandageDark: '#b8b0a0',
      skin: '#c9a27e', ink: '#0e0a14', wood: '#5b3a1e', woodHi: '#8a5f33', bead: '#6e2a1e', tassel: '#b5262a', light: '#fff6d8',
    },
    // pano com física (todo desenhado por draw-exorcist.js: as cores daqui ficam transparentes): a saia da túnica atrás das
    // pernas, a aba curta das costas com o selo, as duas mangas soltas abaixo das faixas e as pontas da faixa de cintura
    cloth: [
      { type: 'waist', xrc: 'saia', cols: 6, rows: 6, w: 40, len: 70, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 200, lift: 0.5, flare: 0.5, grav: 1100, layer: 'back', seed: 7 },
      { type: 'cape', xrc: 'aba', cols: 4, rows: 5, w: 34, len: 58, back: 4, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 160, lift: 0.4, flare: 0.3, grav: 1200, layer: 'back', seed: 13 },
      { type: 'strip', xrc: 'mangaB', bone: ['sh', 'eB'], at: 0.82, cols: 3, rows: 5, w: 16, len: 30, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 80, lift: 0.2, flare: 0.2, grav: 1000, layer: 'back', seed: 19 },
      { type: 'strip', xrc: 'mangaF', bone: ['sh', 'eF'], at: 0.82, cols: 3, rows: 5, w: 16, len: 30, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 80, lift: 0.2, flare: 0.2, grav: 1000, layer: 'back', seed: 29 },
      { type: 'strip', xrc: 'faixa', bone: ['hip', 'neck'], at: 0.14, cols: 2, rows: 6, w: 10, len: 60, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 160, lift: 0.4, flare: 0.1, grav: 900, layer: 'back', seed: 37 },
    ],
  },
  poses: xrcPoses({
    // passo suspenso: o peso na perna de trás, o pé da frente só na ponta; o bastão de pé, a ponteira apoiada no chão
    // (a mão da frente a 128 do chão e a pega a 128 da ponteira); a mão de trás em meia prece diante do peito
    ready: { hip: [-8, -80], ln: 4, hd: 12, hF: [30, 4], hB: [16, -10], fF: [24, -4], fB: [-26, 0], sa: -90, sg: 128 },
    xrcReady: { hip: [-8, -80], ln: 4, hd: 12, hF: [30, 4], hB: [16, -10], fF: [24, -4], fB: [-26, 0], sa: -90, sg: 128 },
    // defesa: o bastão atravessado na diagonal, as duas mãos nele; o cesto baixa
    guard: { hip: [-12, -76], ln: -4, hd: 16, hF: [26, -22], hB: [22, 2], fF: [28, 0], fB: [-30, 0], sa: -64, sg: 120, sb: 66 },
    // alerta: a ponteira sai do chão, o bastão deita atravessado na frente do corpo, um papel entre dois dedos, o cesto sobe
    xrcAlert: { hip: [-8, -82], ln: 2, hd: 2, hF: [30, -2], hB: [26, -22], fF: [26, -2], fB: [-26, 0], sa: -14, sg: 96, aux: 1 },
    // Corpo de Luz: a haste nua atravessada atrás das costas, a outra mão aberta de palma para o rival
    xrcLuzReady: { hip: [-6, -82], ln: -2, hd: 4, hF: [-24, 10], hB: [42, -20], fF: [24, 0], fB: [-28, 0], sa: 200, sg: 40, glow: 0.6 },
    // corrida: passada comprida, a mão de trás segura o cesto, o bastão deitado atrás
    run: { hip: [8, -78], ln: 20, hd: -4, hF: [-14, 32], hB: [-4, -40], fF: [24, 0], fB: [-24, 0], sa: 172, sg: 34 },
    // ---- locomoção ----
    xrcCrouch: { hip: [-4, -60], ln: 18, hd: 16, hF: [32, 20], hB: [10, -38], fF: [22, 0], fB: [-24, 0], sa: -84, sg: 90 },
    // sobe empurrando o chão com a ponteira, joelhos no peito, mão no cesto
    xrcRise: { hip: [0, -90], ln: 10, hd: 8, hF: [26, 30], hB: [-2, -44], fF: [18, -46], fB: [-6, -40], sa: -80, sg: 150 },
    // o ápice: o bastão atravessado acima da cabeça nas duas mãos, como equilibrista
    xrcApex: { hip: [0, -90], ln: 0, hd: -2, hF: [28, -56], hB: [-22, -54], fF: [20, -22], fB: [-16, -10], sa: 0, sg: 112, sb: 62 },
    // a queda: o bastão de pé por baixo dele, preso pela cabeça de argolas; a mão de trás segura o cesto que sobe
    xrcFall: { hip: [0, -92], ln: 4, hd: -8, hF: [22, 30], hB: [6, -46], fF: [14, -10], fB: [-12, -2], sa: -88, sg: 148 },
    // segundo pulo: pisa num papel que cola no ar (o desenho põe o papel sob o pé de trás)
    xrcStepAir: { hip: [0, -86], ln: 8, hd: 10, hF: [28, 18], hB: [8, -40], fF: [22, -44], fB: [-10, 0], sa: -70, sg: 120 },
    xrcLand: { hip: [-6, -60], ln: 14, hd: 14, hF: [30, 20], hB: [14, -6], fF: [22, 0], fB: [-26, 0], sa: -88, sg: 88 },
    // freada: crava a ponteira à frente e gira em volta do bastão
    xrcBrake: { hip: [6, -74], ln: 16, hd: 20, hF: [42, 6], hB: [18, -24], fF: [34, 0], fB: [-20, 0], sa: -86, sg: 118 },
    xrcDash: { hip: [12, -72], ln: 30, hd: -6, hF: [-18, 34], hB: [-6, -42], fF: [44, -6], fB: [-48, -8], sa: 174, sg: 46 },
    xrcHop: { hip: [-10, -86], ln: -14, hd: 12, hF: [30, -6], hB: [18, -20], fF: [26, -14], fB: [-22, -24], sa: -70, sg: 120 },
    xrcAirDash: { hip: [0, -88], ln: 30, hd: -8, hF: [-20, 30], hB: [-8, -42], fF: [24, -36], fB: [-42, -20], sa: 176, sg: 46 },
    xrcWall: { hip: [-14, -74], ln: -10, hd: 10, hF: [28, -24], hB: [-30, -26], fF: [12, -34], fB: [-34, -8], sa: -110, sg: 110 },
    xrcWallKick: { hip: [8, -86], ln: 26, hd: -6, hF: [-18, 28], hB: [-40, 4], fF: [16, -44], fB: [-44, -10], sa: 170, sg: 50 },
    xrcTuck: { hip: [0, -88], ln: 24, hd: 12, hF: [24, 18], hB: [10, -30], fF: [22, -48], fB: [2, -40], sa: -40, sg: 100 },
    // ---- apanhando: o cesto salta e a mão de trás vai nele ----
    xrcHitHi: { hip: [-10, -84], ln: -22, hd: -20, hF: [34, -10], hB: [6, -50], fF: [22, 0], fB: [-28, 0], sa: -70, sg: 120 },
    xrcHitMid: { hip: [-12, -72], ln: 34, hd: 26, hF: [22, 16], hB: [8, 30], fF: [20, 0], fB: [-30, 0], sa: -112, sg: 92 },
    xrcHitLow: { hip: [-6, -66], ln: 24, hd: 6, hF: [34, -10], hB: [-24, 16], fF: [12, -14], fB: [-30, 0], sa: -80, sg: 110 },
    // ---- cenas ----
    // passo de procissão: de pé, o bastão ao lado
    xrcStand: { hip: [0, -86], ln: 0, hd: 10, hF: [24, 8], hB: [14, -6], fF: [10, 0], fB: [-10, 0], sa: -90, sg: 130 },
    // a reverência: o cesto grande pende à frente; a ponteira fica no chão
    xrcBow: { hip: [-6, -78], ln: 40, hd: 26, hF: [36, 20], hB: [18, 10], fF: [20, 0], fB: [-16, 0], sa: -92, sg: 102 },
    // vitória: ajoelha (o joelho de trás no chão), a mão de trás cola um papel, a ponteira bate
    xrcKneelW: { hip: [-6, -60], ln: 18, hd: 18, hF: [38, 14], hB: [20, 4], fF: [28, 0], fB: [-36, 0], sa: -90, sg: 104 },
    xrcKneel: { hip: [-8, -44], ln: 22, hd: 24, hF: [40, 6], hB: [30, 24], fF: [30, 0], fB: [-50, 0], sa: -90, sg: 94, aux: 1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'xrcCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'xrcCrouch'], [4, 'xrcRise', 'o'], [20, 'xrcFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'xrcCrouch'], [4, { p: 'xrcRise', ln: -10 }, 'o'], [20, 'xrcFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'xrcFall'], [14, { p: 'xrcFall', hd: -2, fB: [-14, -6] }, 'sine']], blend: 5 },
    // segundo pulo: sem mortal; pisa no papel que cola no ar e sobe de novo
    jump2: { k: [[0, { p: 'xrcStepAir', sq: 0.94 }], [3, { p: 'xrcStepAir', sq: 1 }, 'o'], [9, 'xrcRise', 'o'], [22, 'xrcFall', 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'xrcStepAir', ln: -6, sq: 0.94 }], [3, { p: 'xrcStepAir', ln: -6, sq: 1 }, 'o'], [9, { p: 'xrcRise', ln: -10 }, 'o'], [22, 'xrcFall', 'sine']], blend: 1 },
    land: { k: [[0, { p: 'xrcLand', sq: 0.9 }], [4, { p: 'xrcLand', sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'xrcDash', gh: 0.9 }, 'o'], [11, { p: 'xrcDash', gh: 0.6 }], [15, 'ready', 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'xrcHop', gh: 0.7 }, 'o'], [12, { p: 'xrcHop', gh: 0.3 }], [18, 'ready', 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'xrcAirDash', gh: 1 }], [3, { p: 'xrcAirDash', gh: 1 }, 'o'], [11, { p: 'xrcAirDash', gh: 0.5 }], [14, 'xrcFall', 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'xrcHop', gh: 0.9 }], [3, { p: 'xrcHop', gh: 0.9, ln: -24 }, 'o'], [11, { p: 'xrcHop', gh: 0.5 }], [14, 'xrcFall', 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'xrcWall', sq: 0.94 }], [4, { p: 'xrcWall', sq: 1 }, 'o'], [30, { p: 'xrcWall', hd: 16 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'xrcWall'], [2, 'xrcWallKick', 'snap'], [7, { p: 'xrcTuck', rot: -130 }, 'o'], [14, { p: 'xrcTuck', rot: -320 }], [20, { p: 'xrcFall', rot: -360 }, 'sine']], blend: 1 },
    // freada: crava a ponteira e gira um quarto de volta em torno do bastão; o cesto cai sobre a fresta e volta
    brake: { k: [[0, { p: 'xrcBrake', sq: 0.95 }], [4, { p: 'xrcBrake', turn: 0.22, hd: 28, sq: 1 }, 'o'], [8, { p: 'xrcBrake', hd: 14 }, 'sine'], [10, 'ready', 'sine']], blend: 2 },
    airRecover: { k: [[0, { p: 'xrcTuck', rot: 0 }], [12, { p: 'xrcTuck', rot: -360 }, 'o2'], [20, { p: 'xrcFall', rot: -360 }, 'sine']], blend: 1 },
    hitHigh: { k: [[0, { p: 'xrcHitHi', hd: -12 }], [3, 'xrcHitHi', 'o'], [9, { p: 'xrcHitHi', hd: -16 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'xrcHitMid', ln: 22 }], [3, 'xrcHitMid', 'o'], [9, { p: 'xrcHitMid', hd: 20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'xrcHitLow'], [3, { p: 'xrcHitLow', hip: [-8, -60], ln: 30 }, 'o'], [9, 'xrcHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // gestos soltos (camada aditiva sobre a guarda): o cesto escorrega e ele o endireita com dois dedos; o polegar conta os
    // papéis da fieira; sacode o bastão junto do cesto e escuta as argolas
    'fid.xrcCesto': {
      k: [[0, 'ready'], [10, { p: 'ready', hd: 26 }, 'o'], [16, { p: 'ready', hd: 28, hB: [20, -38] }, 'o'], [24, { p: 'ready', hd: 8, hB: [22, -44] }, 'snap'], [34, { p: 'ready', hd: 10, hB: [18, -22] }, 'sine'], [44, 'ready', 'sine']],
      blend: 3,
    },
    'fid.xrcContar': {
      k: [[0, 'ready'], [8, { p: 'ready', hB: [12, 34], hd: 22 }, 'o'], [16, { p: 'ready', hB: [6, 40], hd: 24 }, 'sine'], [24, { p: 'ready', hB: [-2, 40], hd: 24 }, 'sine'], [32, { p: 'ready', hB: [-10, 38], hd: 22 }, 'sine'], [44, 'ready', 'sine']],
      blend: 3,
    },
    'fid.xrcOuvir': {
      k: [[0, 'ready'], [8, { p: 'ready', hF: [28, -16], hd: 4, ln: 2 }, 'o'], [12, { p: 'ready', hF: [30, -20], hd: -4 }, 'snap'], [16, { p: 'ready', hF: [26, -16] }, 'snap'], [20, { p: 'ready', hF: [30, -20] }, 'snap'],
        [34, { p: 'ready', hF: [28, -16], hd: -8 }, 'sine'], [48, 'ready', 'sine']],
      blend: 3,
    },
    // entrada: um talismã vem no vento e cola no chão (efeito); ele vem a passo de procissão, pára no papel e faz a
    // reverência; o cesto cai sobre a fresta (aparelho) e ele endireita
    intro: {
      k: [
        [0, { p: 'xrcStand', fF: [18, -12] }], [10, { p: 'xrcStand', fF: [14, 0] }, 'sine'], [20, { p: 'xrcStand', fB: [-8, -12] }, 'sine'], [30, { p: 'xrcStand', fB: [-12, 0] }, 'sine'],
        [40, { p: 'xrcStand', fF: [16, -10] }, 'sine'], [50, 'xrcStand', 'sine'], [64, 'xrcBow', 'o'], [92, { p: 'xrcBow', hd: 34 }, 'sine'], [110, 'xrcStand', 'o'], [132, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: ajoelha, cola um papel no chão, bate a ponteira e as seis argolas ficam em pé, caladas (aparelho)
    victory: {
      k: [[0, 'ready'], [12, 'xrcKneelW', 'o'], [24, 'xrcKneel', 'o'], [40, { p: 'xrcKneel', hB: [42, 50] }, 'o'], [52, { p: 'xrcKneel', hB: [30, 24], hF: [38, -10], sg: 78 }, 'o'],
        [58, { p: 'xrcKneel', hB: [30, 24] }, 'snap'], [100, { p: 'xrcKneel', hB: [30, 24], hd: 32 }, 'sine']],
      blend: 4,
    },
  },
};

// reações do rival na mecânica, nos combos e no supremo (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // a alma arrancada: o peito sai para a frente como puxado por um gancho, a cabeça vai para trás; depois fica oco, curvado
  xrcOco: {
    k: [[0, { p: 'hit', hip: [6, -86], ln: -30, hd: -34, hF: [-30, 20], hB: [-40, 10], fF: [16, 0], fB: [-20, 0] }], [6, { p: 'hit', hip: [4, -84], ln: -38, hd: -40, hF: [-34, 24], hB: [-44, 14] }, 'snap'],
      [16, { p: 'dizzy', hip: [-2, -78], ln: 30, hd: 30, hF: [10, 54], hB: [-6, 56] }, 'o'], [30, { p: 'dizzy', hip: [-2, -80], ln: 24, hd: 26, hF: [12, 52], hB: [-4, 54] }, 'sine']],
    blend: 1, hold: 16,
  },
  // o cesto na cabeça: às cegas, os braços tateando à frente, o corpo girando devagar
  xrcCesto: {
    k: [[0, { p: 'stagger', hip: [0, -86], ln: -8, hd: -10, hF: [50, -20], hB: [44, -4], fF: [14, 0], fB: [-14, 0] }], [8, { p: 'stagger', hip: [0, -88], ln: -4, hd: -16, hF: [44, -34], hB: [50, -14], fF: [20, -10], fB: [-10, 0] }, 'sine'],
      [16, { p: 'stagger', hip: [0, -86], ln: -10, hd: -8, hF: [52, -14], hB: [40, -24], fF: [10, 0], fB: [-18, -8] }, 'sine']],
    loop: true, len: 16, blend: 2,
  },
  // atado pelos quatro papéis: de pé, braços abertos, os pés juntos, erguido um nada
  xrcBound: {
    k: [[0, { p: 'stand', hip: [0, -92], ln: -4, hd: -8, hF: [50, -30], hB: [-46, -32], fF: [6, -4], fB: [-6, -4] }], [16, { p: 'stand', hip: [0, -94], ln: -2, hd: -12, hF: [52, -34], hB: [-48, -36], fF: [6, -6], fB: [-6, -6] }, 'sine'],
      [32, { p: 'stand', hip: [0, -92], ln: -4, hd: -8, hF: [50, -30], hB: [-46, -32], fF: [6, -4], fB: [-6, -4] }, 'sine']],
    loop: true, len: 32, blend: 3,
  },
});

// parado: quase imóvel (é um noviço contendo o peso do cesto); o cesto balança um nada e a mão de trás conta as contas
XRC_DEF.look.idleFn = (out, t) => {
  out[PX.hd] += Math.sin(t * 0.7) * 1.4;
  out[PX['hB.0']] += Math.sin(t * 1.9 + 1) * 0.9;
  out[PX['hB.1']] += Math.sin(t * 1.3) * 0.8;
};
