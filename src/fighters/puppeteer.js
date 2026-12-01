// Mestre das Marionetes (MOTOR 4.5, porte dos nove clássicos). Um titereiro de teatro ambulante e o boneco LASCA: dois
// corpos tocados com uma mão só. Alto e estreito, de cartola e máscara de porcelana com a lágrima dourada; fraque curto
// de duas caudas de andorinha, colete listrado, luvas brancas e, nas costas, a CAIXA-TEATRO (um palquinho com cortina
// vermelha) de onde o Lasca sai na entrada. O Lasca é o oposto: baixo, redondo, de gorro pontudo vermelho com guizo.
// No rig a arma é `puppet`: com o boneco NA MÃO, os canais `pl`/`pa` da pose põem o Lasca em relação à mão da frente (a
// junta `puppet` acerta) e `aux` escolhe a pose dele (0 pendurado, 1 toc, 2 toc de revés, 3 tamancada, 4 cabeçada,
// 5 braços ao alto, 6 tamanco baixo, 7 abraço, 8 dois tamancos, 9 estrela). Com o boneco NO PALCO ele é a entidade
// PROJ.mrnDoll e o mestre só rege (moves/puppeteer.js).
// Mecânica (moves/puppeteer.js): o FIO AFINADO. Desenho em draw-puppeteer.js e draw-puppeteer-rig.js; movimento em
// draw-puppeteer-motion.js; efeitos em fx/puppeteer*.js; sons em audio/sfx-puppeteer.js. O cadastro em CHAR_DEFS acontece
// no fim de moves/puppeteer-combos.js, com o kit inteiro pronto.
'use strict';

// toda pose declara brilho, giro, pose do boneco (aux) e o boneco na mão (pl/pa): senão o ajuste de uma chave vaza para
// as seguintes. Os membros passam pelo limite comum (ppFitLimbs, de limb-fit.js)
function mrnPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({ glow: 0, rot: 0, aux: 0, pl: 0, pa: 90 }, lib[k]));
  return out;
}

const MRN_DEF = {
  id: 'puppeteer',
  name: 'Mestre das Marionetes',
  short: 'MARIONETE',
  glyph: '傀',
  engine: 4.5,
  desc: 'Dois corpos, um fio. Leve e pesado são do boneco; chute é do mestre. Solto no palco, o Lasca golpeia do lugar dele. Perto, o fio sobra e ele demora; longe, o fio afina e ele responde na hora e racha a guarda de quem ficou no meio. Quem acerta o boneco afinado corta o fio.',
  stats: {
    hp: 1000, walkF: 250, walkB: 230, run: 590,
    dashV: 1000, dashF: 15, dashInv: [2, 9], bdashV: 920, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1300, jump2V: 1040, jumpX: 340, airAccel: 2500, airMax: 360, jumpPre: 4,
    gravity: 3200, fallMax: 1500, maxJumps: 2, weight: 0.9,
    airDashes: 1, airDashV: 980, airDashF: 14, airDashInv: [1, 6], wallJumpX: 620,
  },
  rig: { scale: 1.0, lw: 13, tw: 15, hr: 20, weapon: 'puppet' },
  look: {
    accent: '#b48cff', ghost: '#d8c8ff', tint: '#6b4fb3', glowRGB: '255,222,130', smearRGB: '215,190,255', smear: 0.7,
    pumpArms: false,
    mrn: {
      coat: '#1d1030', coatHi: '#3a2468', lapel: '#8d6cff', gold: '#e6c15a', goldHi: '#fff0b0', glove: '#f3eef8', porcelain: '#f6f1ee',
      box: '#6b4423', boxHi: '#9a6a3a', boxDark: '#3d2612', curtain: '#b3261e', curtainDark: '#6f120e', ink: '#1a0f24',
      wood: '#d2a877', woodHi: '#f0d2a6', joint: '#8c5a33', woodLine: '#4a2c14', cap: '#c8402f', capDark: '#7d2015',
    },
    // pano: as duas caudas de andorinha do fraque e a cortina da caixa-teatro (o desenho de cada um é do draw-puppeteer.js)
    cloth: [
      { type: 'strip', mrn: 'tailB', bone: ['hip', 'neck'], at: 0.06, cols: 2, rows: 7, w: 20, len: 78, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 210, lift: 0.5, flare: 0.5, grav: 620, layer: 'back', seed: 11 },
      { type: 'strip', mrn: 'tailF', bone: ['hip', 'neck'], at: 0.02, cols: 2, rows: 7, w: 20, len: 78, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 230, lift: 0.55, flare: 0.5, grav: 600, layer: 'back', seed: 17 },
      { type: 'strip', mrn: 'curtain', bone: ['neck', 'hip'], at: 0.12, cols: 2, rows: 3, w: 30, len: 34, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 120, lift: 0.3, flare: 0.2, grav: 900, layer: 'back', seed: 23 },
    ],
  },
  poses: mrnPoses({
    // ereto, calcanhares quase juntos, a cruzeta acima do ombro, a mão de trás aberta
    ready: { hip: [-4, -86], ln: -3, hd: 2, hF: [52, -34], hB: [-20, 30], fF: [12, 0], fB: [-14, 0] },
    // defesa: recolhe a cruzeta ao peito e o cotovelo de trás fecha a guarda
    guard: { hip: [-6, -82], ln: -4, hd: 6, hF: [30, -30], hB: [26, -10], fF: [22, 0], fB: [-24, 0] },
    // corre de passadas longas, o tronco a 18°, a cruzeta erguida atrás (o boneco vem como pipa)
    run: { hip: [8, -80], ln: 18, hd: -8, hF: [-12, -61], hB: [30, 14], fF: [24, 0], fB: [-24, 0] },
    // ---- posturas do Fio Afinado (o perfil 4.5 mistura sobre a guarda) ----
    mrnReady: { hip: [-4, -86], ln: -3, hd: 2, hF: [52, -34], hB: [-20, 30], fF: [12, 0], fB: [-14, 0] },
    // regendo: o braço da cruzeta aponta para o boneco (o gancho do perfil gira a mão), a de trás marca o compasso
    mrnRege: { hip: [-4, -86], ln: -4, hd: 0, hF: [46, -34], hB: [-26, 6], fF: [14, 0], fB: [-16, 0] },
    // Agudo: tronco para trás, as duas mãos na cruz, o queixo erguido de quem escuta a nota
    mrnPuxa: { hip: [-10, -84], ln: -14, hd: -10, hF: [34, -40], hB: [22, -30], fF: [20, 0], fB: [-22, 0], glow: 0.5 },
    // fio cortado: os ombros caem, a cruzeta pende, a mão de trás estendida para o boneco
    mrnOrfao: { hip: [2, -82], ln: 12, hd: 14, hF: [14, 40], hB: [36, -4], fF: [16, 0], fB: [-16, 0] },
    // alerta: recolhe a cruzeta ao peito e ergue o boneco à frente da máscara
    mrnAlert: { hip: [-8, -84], ln: -6, hd: 4, hF: [22, -38], hB: [18, -14], fF: [18, 0], fB: [-20, 0] },
    // ---- locomoção ----
    mrnCrouch: { hip: [-2, -58], ln: 14, hd: 2, hF: [26, -30], hB: [-14, 38], fF: [14, 0], fB: [-14, 0] },
    // sobe de joelhos juntos, a cruzeta para cima
    mrnRise: { hip: [0, -92], ln: -2, hd: -8, hF: [14, -60], hB: [-18, 14], fF: [10, -34], fB: [2, -30] },
    // o alto do salto: sentado no ar de pernas cruzadas, a mão na cartola
    mrnApex: { hip: [0, -90], ln: 6, hd: 4, hF: [26, -40], hB: [6, -62], fF: [30, -40], fB: [-16, -46] },
    // cai com as caudas para cima; a mão de trás segura a cartola que sobe
    mrnFall: { hip: [0, -92], ln: 2, hd: 6, hF: [30, -34], hB: [4, -62], fF: [12, -12], fB: [-10, -4] },
    mrnTuck: { hip: [0, -88], ln: 22, hd: 10, hF: [24, -20], hB: [14, 24], fF: [22, -46], fB: [4, -40] },
    mrnLand: { hip: [-4, -58], ln: 12, hd: 4, hF: [30, -30], hB: [-16, 38], fF: [16, 0], fB: [-18, 0] },
    // freada: calcanhares juntos, meia reverência, a mão na aba da cartola
    mrnBrake: { hip: [-8, -80], ln: 20, hd: 12, hF: [34, -24], hB: [16, -58], fF: [8, 0], fB: [-4, 0] },
    mrnDash: { hip: [12, -72], ln: 30, hd: -12, hF: [-22, -40], hB: [-40, 16], fF: [44, -6], fB: [-48, -8] },
    mrnHop: { hip: [-10, -86], ln: -14, hd: 6, hF: [34, -36], hB: [-20, 20], fF: [24, -16], fB: [-20, -24] },
    mrnAirDash: { hip: [0, -88], ln: 28, hd: -12, hF: [-20, -44], hB: [-42, 12], fF: [22, -34], fB: [-42, -20] },
    mrnWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [28, -30], hB: [-32, -30], fF: [12, -34], fB: [-34, -8] },
    mrnWallKick: { hip: [8, -86], ln: 26, hd: -12, hF: [-20, -30], hB: [-44, 6], fF: [16, -44], fB: [-44, -10] },
    // ---- apanhando: a cartola quase cai, a mão de trás vai nela ----
    mrnHitHi: { hip: [-10, -84], ln: -22, hd: -26, hF: [34, -20], hB: [2, -60], fF: [22, 0], fB: [-28, 0] },
    mrnHitMid: { hip: [-12, -72], ln: 34, hd: 20, hF: [20, 10], hB: [6, 32], fF: [20, 0], fB: [-30, 0] },
    mrnHitLow: { hip: [-6, -66], ln: 24, hd: -6, hF: [36, -16], hB: [-28, 14], fF: [12, -14], fB: [-30, 0] },
    // ---- cenas ----
    mrnStand: { hip: [0, -88], ln: 0, hd: 0, hF: [10, 58], hB: [-8, 58], fF: [8, 0], fB: [-8, 0] },
    // reverência de palco: um pé à frente, a mão de trás abre para a plateia
    mrnBow: { hip: [-6, -78], ln: 38, hd: 20, hF: [30, 20], hB: [-36, -20], fF: [26, 0], fB: [-14, 0] },
    mrnBowDeep: { hip: [-10, -68], ln: 62, hd: 28, hF: [34, 30], hB: [-40, -34], fF: [30, 0], fB: [-14, 0] },
    // a mão de trás vai à caixa-teatro (abre a cortina)
    mrnBoxOpen: { hip: [-2, -86], ln: 6, hd: -10, hF: [24, -20], hB: [-30, -34], fF: [10, 0], fB: [-12, 0] },
    // tira a cartola (a mão de trás a segura à frente do peito)
    mrnHatOff: { hip: [-4, -80], ln: 26, hd: 16, hF: [26, -10], hB: [40, 4], fF: [20, 0], fB: [-14, 0] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'mrnCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'mrnCrouch'], [4, 'mrnRise', 'o'], [20, 'mrnFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'mrnCrouch'], [4, { p: 'mrnRise', ln: -14 }, 'o'], [20, 'mrnFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'mrnFall'], [14, { p: 'mrnFall', hd: 10, fB: [-12, -8] }, 'sine']], blend: 5 },
    // segundo pulo: uma pirueta de bailarino, joelhos juntos
    jump2: { k: [[0, { p: 'mrnTuck', gh: 0.4 }], [4, { p: 'mrnTuck', rot: 120 }, 'i2'], [12, { p: 'mrnTuck', rot: 330 }, 'o2'], [19, { p: 'mrnFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'mrnTuck', gh: 0.4 }], [4, { p: 'mrnTuck', rot: -120 }, 'i2'], [12, { p: 'mrnTuck', rot: -330 }, 'o2'], [19, { p: 'mrnFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'mrnLand', sq: 0.9 }], [4, { p: 'mrnLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'mrnDash', gh: 0.9 }, 'o'], [11, { p: 'mrnDash', gh: 0.6 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'mrnHop', gh: 0.7 }, 'o'], [12, { p: 'mrnHop', gh: 0.3 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'mrnAirDash', gh: 1 }], [3, { p: 'mrnAirDash', gh: 1 }, 'o'], [11, { p: 'mrnAirDash', gh: 0.5 }], [14, { p: 'mrnFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'mrnHop', gh: 0.9 }], [3, { p: 'mrnHop', gh: 0.9, ln: -26 }, 'o'], [11, { p: 'mrnHop', gh: 0.5 }], [14, { p: 'mrnFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'mrnWall', sq: 0.94 }], [4, { p: 'mrnWall', sq: 1 }, 'o'], [30, { p: 'mrnWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'mrnWall'], [2, 'mrnWallKick', 'snap'], [7, { p: 'mrnTuck', rot: -130 }, 'o'], [14, { p: 'mrnTuck', rot: -320 }], [20, { p: 'mrnFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'mrnBrake', sq: 0.95 }], [5, { p: 'mrnBrake', ln: 26, sq: 1 }, 'o'], [10, 'ready', 'sine']], blend: 2 },
    airRecover: { k: [[0, { p: 'mrnTuck', rot: 0 }], [12, { p: 'mrnTuck', rot: -360 }, 'o2'], [20, { p: 'mrnFall', rot: -360 }, 'sine']], blend: 1 },
    hitHigh: { k: [[0, { p: 'mrnHitHi', hd: -12 }], [3, 'mrnHitHi', 'o'], [9, { p: 'mrnHitHi', hd: -18 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'mrnHitMid', ln: 20 }], [3, 'mrnHitMid', 'o'], [9, { p: 'mrnHitMid', hd: 14 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'mrnHitLow'], [3, { p: 'mrnHitLow', hip: [-8, -60], ln: 30 }, 'o'], [9, 'mrnHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // gestos soltos (camada aditiva sobre a guarda): beliscar o fio e escutar; tocar a aba da cartola (o boneco imita com o
    // gorro 6 quadros depois); desembaraçar (a cruzeta dá uma volta e o boneco gira no fio)
    'fid.mrnAfina': {
      k: [[0, 'ready'], [8, { p: 'ready', hB: [22, -40], hd: -6 }, 'o'], [14, { p: 'ready', hB: [26, -44], hd: -14, ln: -6 }, 'snap'], [30, { p: 'ready', hB: [26, -44], hd: -16, ln: -6 }, 'sine'],
        [38, { p: 'ready', hB: [10, -10], hd: -4 }, 'o'], [50, 'ready', 'sine']],
      blend: 3,
    },
    'fid.mrnCartola': {
      k: [[0, 'ready'], [7, { p: 'ready', hB: [10, -58], hd: 6 }, 'o'], [12, { p: 'ready', hB: [14, -62], hd: 12, ln: 4 }, 'snap'], [22, { p: 'ready', hB: [12, -60], hd: 8 }, 'sine'], [34, 'ready', 'sine']],
      blend: 3,
    },
    'fid.mrnDesembaraca': {
      k: [[0, 'ready'], [6, { p: 'ready', hF: [34, -54] }, 'o'], [12, { p: 'ready', hF: [22, -58] }, 'sine'], [18, { p: 'ready', hF: [18, -44] }, 'sine'], [24, { p: 'ready', hF: [30, -40] }, 'sine'], [34, 'ready', 'sine']],
      blend: 3,
    },
    // entrada: chega de costas para a plateia, a mão de trás abre a cortina da caixa-teatro, o Lasca desce pelo fio até a
    // mão (aparelho: draw-puppeteer-rig.js lê F.anim e F.af) e os dois fazem a primeira reverência
    intro: {
      k: [
        [0, { p: 'mrnStand', turn: 1 }], [16, { p: 'mrnStand', turn: 1, hd: -8 }, 'sine'], [30, { p: 'mrnBoxOpen', turn: 0.5 }, 'o'], [44, { p: 'mrnBoxOpen', turn: 0, hB: [-34, -40] }, 'sine'],
        [62, { p: 'mrnBoxOpen', hF: [20, -58], hd: -16 }, 'o'], [84, { p: 'ready', hF: [30, -50] }, 'sine'], [100, 'mrnBow', 'o'], [122, { p: 'mrnBow', hd: 26 }, 'sine'], [140, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: reverência dupla (ele fundo, tirando a cartola; o Lasca imita com o gorro)
    victory: {
      k: [[0, 'ready'], [12, { p: 'mrnRege', hF: [40, -56] }, 'o'], [26, 'mrnHatOff', 'o'], [40, 'mrnBowDeep', 'sine'], [70, { p: 'mrnBowDeep', hd: 34 }, 'sine'], [90, 'mrnBow', 'o'], [110, { p: 'mrnBow', hd: 12 }, 'sine']],
      blend: 4,
    },
  },
};

// reações do rival nos combos e no supremo (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // atado pelos cinco fios (cabeça, pulsos e joelhos), erguido um palmo: pende mole, a cabeça caída
  mrnStrung: {
    k: [[0, { p: 'dizzy', hip: [0, -92], hd: 26, hF: [34, -30], hB: [-30, -34], fF: [10, -8], fB: [-10, -4] }], [16, { p: 'dizzy', hip: [0, -94], hd: 20, hF: [36, -36], hB: [-32, -28], fF: [12, -12], fB: [-8, -6] }, 'sine'],
      [32, { p: 'dizzy', hip: [0, -92], hd: 26, hF: [34, -30], hB: [-30, -34], fF: [10, -8], fB: [-10, -4] }, 'sine']],
    loop: true, len: 32, blend: 3,
  },
  // as cinco figuras da dança forçada: reverência, pirueta, soco na própria cara, espacate e marcha contra a coluna
  mrnDanceBow: { k: [[0, { p: 'stand', hip: [0, -90] }], [6, { p: 'hitFwd', hip: [0, -78], ln: 64, hd: 30, hF: [30, 40], hB: [-40, -20] }, 'snap'], [18, { p: 'hitFwd', hip: [0, -78], ln: 58, hd: 24, hF: [30, 40], hB: [-40, -20] }, 'sine']], blend: 2 },
  mrnDanceSpin: { k: [[0, { p: 'stand', hip: [0, -94], hF: [10, -62], hB: [-6, -60], turn: 0 }], [16, { p: 'stand', hip: [0, -96], hF: [10, -62], hB: [-6, -60], turn: 4 }, 'io']], blend: 2 },
  mrnDancePunch: { k: [[0, { p: 'stand', hip: [0, -90], hF: [40, 10] }], [5, { p: 'hit', hip: [-4, -88], hF: [8, -40], ln: -18, hd: -30 }, 'snap'], [16, { p: 'hit', hip: [-4, -88], hF: [10, -36], ln: -12, hd: -22 }, 'sine']], blend: 2 },
  mrnDanceSplit: { k: [[0, { p: 'stand', hip: [0, -90] }], [6, { p: 'stand', hip: [0, -22], ln: 0, hd: 20, hF: [30, -50], hB: [-30, -50], fF: [84, 0], fB: [-84, 0] }, 'snap'], [18, { p: 'stand', hip: [0, -24], hd: 26, hF: [32, -46], hB: [-32, -46], fF: [84, 0], fB: [-84, 0] }, 'sine']], blend: 2 },
  mrnDanceMarch: {
    k: [[0, { p: 'stand', hip: [0, -90], fF: [30, -40], hF: [-20, 30], hB: [30, -20] }], [6, { p: 'stand', hip: [0, -90], fB: [20, -40], fF: [0, 0], hF: [30, -20], hB: [-20, 30] }, 'snap'],
      [12, { p: 'stand', hip: [0, -90], fF: [30, -40], fB: [-10, 0], hF: [-20, 30], hB: [30, -20] }, 'snap'], [18, { p: 'hitFwd', hip: [10, -84], ln: 30, sq: 0.9 }, 'snap']],
    blend: 2,
  },
  // puxado pelo Lasca de um lado para o outro e batido no chão
  mrnYanked: { k: [[0, { p: 'flyBack', rot: 0 }], [8, { p: 'lie', sq: 0.84, rot: 0 }, 'i2'], [14, { p: 'lie', sq: 1 }, 'o']], blend: 1 },
  // os fios cortados um a um: cada corte solta um membro, e ele desaba como madeira
  mrnUnstrung: {
    k: [[0, { p: 'dizzy', hip: [0, -92], hF: [34, -30], hB: [-30, -34], fF: [10, -8], fB: [-10, -4] }], [5, { p: 'dizzy', hip: [0, -92], hF: [14, 50], hB: [-30, -34] }, 'snap'], [10, { p: 'dizzy', hip: [0, -90], hF: [14, 50], hB: [-10, 52] }, 'snap'],
      [15, { p: 'dizzy', hip: [-4, -84], hd: 34, ln: 12 }, 'snap'], [20, { p: 'kneel', hip: [-6, -60], hd: 40 }, 'snap']],
    blend: 1,
  },
  // sentado no chão de pernas juntas (Cama de Gato)
  mrnSat: { k: [[0, { p: 'kneel', hip: [-10, -30], ln: -10, hd: 10, hF: [20, 36], hB: [-20, 36], fF: [50, 0], fB: [46, 0], sq: 0.9 }], [5, { p: 'kneel', hip: [-10, -28], ln: -14, hd: 14, hF: [20, 36], hB: [-20, 36], fF: [50, 0], fB: [46, 0], sq: 1 }, 'o']], blend: 2 },
});

// parado: mal se mexe, para o boneco não balançar. O pulso da cruzeta faz um oito miúdo e a cabeça inclina como quem
// avalia a plateia
MRN_DEF.look.idleFn = (out, t) => {
  out[PX['hF.0']] += Math.sin(t * 1.3) * 1.6;
  out[PX['hF.1']] += Math.sin(t * 2.6 + 0.6) * 1.1;
  out[PX['hB.1']] += Math.sin(t * 1.1 + 2) * 1.2;
  out[PX.hd] += Math.sin(t * 0.8) * 1.8;
};
