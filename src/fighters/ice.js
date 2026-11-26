// Monge do Gelo (MOTOR 4.5, Ordem dos Monges do Templo Nevado). O velho que limpa a neve do pátio com uma pá de
// madeira: todos acham que ele só trabalha, e ele é o mais forte da Ordem. O mais baixo dos monges, magro de nós e
// corcunda de verdade (o tronco nunca fica a prumo), com o gorro alto de pele de iaque, orelheiras com cordões e quatro
// pingentes de gelo pendurados na aba; túnica da Ordem cruzada no peito com a faixa branco-gelo, manto curto de lã de
// iaque aberto em V na frente, mala de contas de geada e pés enfaixados em sandálias de palha. A pá nunca sai da mão.
// Mecânica (moves/ice.js): PEDRA E PÁ — junta neve na pá, congela o rival num Bloco que desliza e joga com ele.
// Desenho em draw-ice.js e draw-ice-rig.js; perfil de movimento em draw-ice-motion.js; efeitos em fx/ice*.js; sons em
// audio/sfx-ice.js. O cadastro em CHAR_DEFS acontece no fim de moves/ice-combos.js, com o kit inteiro pronto.
'use strict';

// limites de membro (pose em unidades do rig, antes da escala): perna de 92, braço de 66
const MGL_LEG_MAX = 87, MGL_ARM_MAX = 62;
// a pá: o ângulo, a pega da mão da frente (do T até ela), a da mão de trás e se a mão de trás segura o cabo
const MGL_PA = { spear: 1, sa: 30, sg: 58, sb: 6, sbw: 1 };
function mglFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, MGL_LEG_MAX * MGL_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > MGL_LEG_MAX) q[f] = [q.hip[0] + dx / d * MGL_LEG_MAX, q.hip[1] + dy / d * MGL_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > MGL_ARM_MAX) q[h] = [q[h][0] / d * MGL_ARM_MAX, q[h][1] / d * MGL_ARM_MAX];
  }
  return q;
}
// toda pose declara brilho, giro, aux (a neve que voa da lâmina), meia-volta e a pá inteira: nenhum canal vaza de uma
// pose para a seguinte
function mglPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = mglFit(Object.assign({ glow: 0, rot: 0, aux: 0, turn: 0 }, MGL_PA, lib[k]));
  return out;
}

const MGL_DEF = {
  id: 'ice',
  name: 'Monge do Gelo',
  short: 'GELO',
  glyph: '冰',
  engine: 4.5,
  desc: 'Junta neve na pá e congela o rival num bloco que desliza: tacada, raspar à frente para ele não parar, parede que devolve e, na terceira racha, estilhaço.',
  stats: {
    // hp 880 (a ficha previa 980; o acabamento pôs 1080 com a IA antiga, que quase não usava a Pedra e Pá). Com a IA
    // nova (pá cheia, Blocos e tacadas), 1080 dava uns 66% de vitória no nível normal, 900 dava 53,5% e 880 dá 52,5%
    // (laço IA x elenco, três bases de semente, 4704 partidas)
    hp: 880, walkF: 250, walkB: 215, run: 600,
    dashV: 900, dashF: 15, dashInv: [2, 8], bdashV: 820, bdashF: 16, bdashInv: [1, 9],
    jumpV: 1180, jump2V: 980, jumpX: 300, airAccel: 2200, airMax: 320, jumpPre: 3,
    gravity: 3500, fallMax: 1700, maxJumps: 2, weight: 1.05,
    airDashes: 0, wallJumpX: 600,
  },
  rig: { scale: 0.9, lw: 14, tw: 17, hr: 20, weapon: 'spear', spearLen: 124 },
  look: {
    accent: '#a8e8ff', ghost: '#cfe9f5', tint: '#9fe6ff', glowRGB: '140,215,255',
    smear: 0.9, smearRGB: '90,170,240',
    mgl: {
      robe: '#3a3128', robeShade: '#221c16', robeHi: '#54483b', cape: '#4a3d30', fur: '#cfc3ad', furShade: '#9c917e',
      hat: '#2a231d', hatHi: '#40362c', sash: '#eaf6ff', cobalt: '#2f6fd0', shaft: '#6a6238', shaftHi: '#8f8650',
      blade: '#4b3a28', bladeHi: '#6b5538', iron: '#9aa4ad', snow: '#f2f8fc', ice: '#9fe6ff', ink: '#120e0b',
      skin: '#c69a72', skinShade: '#9a7253', skinHi: '#dfb791', cheek: '#c4524a', brow: '#eef6fa', straw: '#c9a860', wrap: '#d9d0bd',
    },
    // o pano: a saia da túnica, o manto curto de lã de iaque (pesado, quase sem vento, aberto em V na frente), a ponta da
    // faixa e as duas orelheiras do gorro. O desenho de todos eles é de draw-ice-extra.js (o motor só move o pano)
    cloth: [
      { type: 'waist', mgl: 'saia', cols: 4, rows: 6, w: 44, len: 50, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.05, wind: 90, lift: 0.25, flare: 0.5, grav: 2100, layer: 'back', seed: 41 },
      { type: 'cape', mgl: 'manto', cols: 4, rows: 5, w: 46, len: 62, back: 5, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 40, lift: 0.12, flare: 0.45, grav: 2300, layer: 'back', seed: 43 },
      { type: 'strip', mgl: 'faixa', bone: ['hip', 'neck'], at: 0.12, cols: 2, rows: 8, w: 9, len: 70, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 210, lift: 0.5, flare: 0.3, grav: 1100, layer: 'back', seed: 47 },
      { type: 'strip', mgl: 'orelhaB', bone: ['neck', 'head'], at: 0.95, cols: 2, rows: 4, w: 10, len: 26, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 50, lift: 0.1, flare: 0.3, grav: 2400, layer: 'back', seed: 53 },
      { type: 'strip', mgl: 'orelhaF', bone: ['neck', 'head'], at: 0.95, cols: 2, rows: 4, w: 10, len: 26, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 50, lift: 0.1, flare: 0.3, grav: 2400, layer: 'back', seed: 59 },
    ],
  },
  poses: mglPoses({
    // guarda: corcunda firme, a pá em diagonal com a lâmina baixa à frente, as duas mãos no cabo
    ready: { hip: [-4, -72], ln: 22, hd: -20, hF: [30, 22], hB: [2, 20], fF: [30, 0], fB: [-30, 0] },
    // defendendo: a lâmina em pé na frente do rosto, como um escudo de madeira
    guard: { hip: [-8, -70], ln: 16, hd: -12, hF: [26, -4], hB: [6, 6], fF: [28, 0], fB: [-34, 0], sa: -84, sg: 70, sb: 20 },
    // trote curvado, a pá em riste
    run: { hip: [10, -70], ln: 34, hd: -26, hF: [34, 20], hB: [6, 24], fF: [24, 0], fB: [-26, -10], sa: 6, sg: 72, sb: 16 },
    // ---- posturas do perfil 4.5 ----
    // parado: apoiado na pá fincada, as mãos no T e o queixo nelas
    mglReady: { hip: [-10, -76], ln: 26, hd: -2, hF: [26, -6], hB: [24, -4], fF: [12, 0], fB: [-26, 0], sa: 90, sg: 2, sb: 0 },
    // alerta: a corcunda sobe e a lâmina desce rente ao chão a 30°
    mglAlert: { hip: [-2, -68], ln: 18, hd: -16, hF: [26, 54], hB: [-6, 44], fF: [32, 0], fB: [-32, 0], sa: 30, sg: 74, sb: 12 },
    // andando: a lâmina arrasta atrás, presa só pela mão da frente
    mglWalk: { hip: [0, -72], ln: 22, hd: -18, hF: [-6, 52], hB: [16, 30], fF: [24, 0], fB: [-24, 0], sa: 150, sg: 30, sb: 0, sbw: 0 },
    // raspando à frente do Bloco: a lâmina rente, empurrando a neve
    mglScrape: { hip: [6, -64], ln: 34, hd: -26, hF: [30, 52], hB: [8, 46], fF: [30, 0], fB: [-34, -4], sa: 12, sg: 84, sb: 18, aux: 1 },
    // ---- locomoção ----
    mglCrouch: { hip: [0, -52], ln: 30, hd: -16, hF: [34, 30], hB: [8, 26], fF: [28, 0], fB: [-28, 0] },
    // subindo: a pá debaixo do braço, os joelhos no peito
    mglRise: { hip: [0, -90], ln: 12, hd: -12, hF: [-2, 40], hB: [12, 30], fF: [24, -46], fB: [4, -40], sa: 174, sg: 40, sb: 0, sbw: 0 },
    // no alto: abraçado à pá na horizontal, a outra mão segurando o gorro
    mglApex: { hip: [0, -90], ln: 16, hd: -8, hF: [30, 12], hB: [6, -48], fF: [20, -40], fB: [-6, -30], sa: 2, sg: 70, sb: 0, sbw: 0 },
    // caindo: pés juntos, a pá atravessada nas costas
    mglFall: { hip: [0, -92], ln: 8, hd: -2, hF: [-8, -22], hB: [22, 30], fF: [10, -8], fB: [2, -4], sa: 140, sg: 26, sb: 0, sbw: 0 },
    mglLand: { hip: [4, -50], ln: 32, hd: -18, hF: [34, 40], hB: [6, 36], fF: [32, 0], fB: [-32, 0], sa: 48, sg: 54 },
    // freada: crava a borda da lâmina à frente e escorrega um palmo
    mglBrake: { hip: [-14, -60], ln: -6, hd: 0, hF: [40, 40], hB: [16, 30], fF: [44, 0], fB: [-30, 0], sa: 66, sg: 52, sb: 10 },
    mglDash: { hip: [12, -62], ln: 40, hd: -30, hF: [40, 26], hB: [12, 30], fF: [40, 0], fB: [-46, -10], sa: 8, sg: 70, sb: 14 },
    mglHop: { hip: [-12, -82], ln: 4, hd: -6, hF: [22, 30], hB: [0, 26], fF: [22, -20], fB: [-26, -26], sa: 60, sg: 60, sb: 8 },
    mglWall: { hip: [-14, -74], ln: -6, hd: 6, hF: [26, 6], hB: [-30, -24], fF: [12, -34], fB: [-34, -8], sa: 120, sg: 30, sb: 0, sbw: 0 },
    mglWallKick: { hip: [8, -86], ln: 30, hd: -14, hF: [-20, 20], hB: [-36, 6], fF: [16, -44], fB: [-44, -10], sa: 170, sg: 30, sb: 0, sbw: 0 },
    // ---- apanhando: cambaleia e escora na lâmina ----
    mglHitHi: { hip: [-10, -76], ln: -14, hd: -24, hF: [30, 44], hB: [-30, 0], fF: [26, 0], fB: [-34, 0], sa: 82, sg: 30, sb: 0, sbw: 0 },
    mglHitMid: { hip: [-12, -62], ln: 40, hd: 20, hF: [30, 48], hB: [-8, 40], fF: [28, 0], fB: [-38, 0], sa: 86, sg: 18, sb: 0, sbw: 0 },
    mglHitLow: { hip: [-6, -58], ln: 30, hd: -6, hF: [34, 42], hB: [-10, 36], fF: [14, -12], fB: [-36, 0], sa: 80, sg: 24, sb: 0, sbw: 0 },
    // ---- cenas ----
    mglStand: { hip: [0, -80], ln: 14, hd: -6, hF: [24, -2], hB: [22, 0], fF: [12, 0], fB: [-14, 0], sa: 90, sg: 2, sb: 0 },
    // a reverência: o tronco desce sobre a pá fincada
    mglBow: { hip: [-6, -76], ln: 46, hd: 22, hF: [24, 28], hB: [22, 30], fF: [12, 0], fB: [-16, 0], sa: 90, sg: 46, sb: 44 },
    // uma pazada de trabalho (a entrada): pá cheia jogada para trás por cima do ombro
    mglShovelIn: { hip: [6, -60], ln: 40, hd: -20, hF: [40, 50], hB: [12, 44], fF: [34, 0], fB: [-36, 0], sa: 22, sg: 80, sb: 20 },
    mglShovelOut: { hip: [-8, -78], ln: -10, hd: -8, hF: [-4, -40], hB: [-18, -30], fF: [26, 0], fB: [-34, 0], sa: -150, sg: 66, sb: 12, aux: 1 },
    // de cócoras juntando os cacos (vitória)
    mglPile: { hip: [4, -40], ln: 42, hd: 14, hF: [40, 50], hB: [26, 52], fF: [24, 0], fB: [-24, 0], sa: 160, sg: 10, sb: 0, sbw: 0 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'mglCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'mglCrouch'], [4, 'mglRise', 'o'], [22, 'mglFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'mglCrouch'], [4, { p: 'mglRise', ln: -6 }, 'o'], [22, 'mglFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'mglFall'], [14, { p: 'mglFall', hd: 4, fB: [0, -2] }, 'sine']], blend: 5 },
    // segundo pulo: uma cambalhota curta de velho, a pá rente ao corpo
    jump2: { k: [[0, { p: 'mglApex', gh: 0.3 }], [5, { p: 'mglRise', rot: 110 }, 'i2'], [12, { p: 'mglRise', rot: 290 }, 'o2'], [20, { p: 'mglFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'mglApex', gh: 0.3 }], [5, { p: 'mglRise', rot: -110 }, 'i2'], [12, { p: 'mglRise', rot: -290 }, 'o2'], [20, { p: 'mglFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'mglLand', sq: 0.84 }], [4, { p: 'mglLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'mglDash', gh: 0.8 }, 'o'], [11, { p: 'mglDash', gh: 0.5 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'mglHop', gh: 0.4 }, 'o'], [12, { p: 'mglHop', gh: 0.2, hip: [-12, -78] }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'mglWall', sq: 0.94 }], [4, { p: 'mglWall', sq: 1 }, 'o'], [30, { p: 'mglWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'mglWall'], [2, 'mglWallKick', 'snap'], [8, { p: 'mglRise', rot: -150 }, 'o'], [14, { p: 'mglRise', rot: -330 }], [20, { p: 'mglFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'mglBrake', sq: 0.94 }], [5, { p: 'mglBrake', hip: [-18, -56], sq: 1 }, 'o'], [11, 'mglAlert', 'sine'], [17, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda): jogar para trás a neve dos pés, bater a neve do gorro, soprar nas
    // mãos e tossir com vapor
    'fid.mglPazinha': {
      k: [[0, 'ready'], [6, { p: 'ready', hF: [30, 44], sa: 24, ln: 30 }, 'o'], [10, { p: 'ready', hF: [10, 6], sa: -110, sg: 60, aux: 1 }, 'snap'], [16, { p: 'ready', hF: [16, 10], sa: -80, aux: 0.4 }, 'o'], [30, 'ready', 'sine']],
      blend: 3,
    },
    'fid.mglGorro': {
      k: [[0, 'ready'], [7, { p: 'ready', hB: [4, -46], sbw: 0, hd: -26 }, 'o'], [10, { p: 'ready', hB: [8, -40], sbw: 0, hd: -18 }, 'snap'], [13, { p: 'ready', hB: [4, -48], sbw: 0, hd: -26 }, 'o'],
        [16, { p: 'ready', hB: [8, -40], sbw: 0, hd: -18 }, 'snap'], [28, 'ready', 'sine']],
      blend: 3,
    },
    'fid.mglMaos': {
      k: [[0, 'ready'], [8, { p: 'ready', hB: [18, -24], sbw: 0, hd: -4, ln: 26 }, 'o'], [20, { p: 'ready', hB: [20, -26], sbw: 0, hd: 0, ln: 28 }, 'sine'], [26, { p: 'ready', hB: [14, -20], sbw: 0 }, 'sine'], [40, 'ready', 'sine']],
      blend: 3,
    },
    'fid.mglTosse': {
      k: [[0, 'ready'], [5, { p: 'ready', ln: 34, hd: 6, hB: [16, -18], sbw: 0 }, 'snap'], [9, { p: 'ready', ln: 26, hd: -8, hB: [14, -16], sbw: 0 }, 'o'], [13, { p: 'ready', ln: 34, hd: 6, hB: [16, -18], sbw: 0 }, 'snap'],
        [18, { p: 'ready', ln: 24, hB: [12, -10], sbw: 0 }, 'o'], [32, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: escora na lâmina; o gorro pula e volta (mola em draw-ice-motion.js)
    hitHigh: { k: [[0, { p: 'mglHitHi', hd: -14 }], [3, 'mglHitHi', 'o'], [9, { p: 'mglHitHi', hd: -20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'mglHitMid', ln: 26 }], [3, 'mglHitMid', 'o'], [9, { p: 'mglHitMid', hd: 14 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'mglHitLow'], [3, { p: 'mglHitLow', hip: [-8, -52], ln: 36 }, 'o'], [9, 'mglHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: três pazadas de trabalho no centro do palco, bate o cabo no chão e faz a reverência
    intro: {
      k: [
        [0, 'mglStand'], [10, 'mglShovelIn', 'o'], [18, 'mglShovelOut', 'snap'], [28, 'mglShovelIn', 'o'], [36, 'mglShovelOut', 'snap'],
        [46, 'mglShovelIn', 'o'], [54, 'mglShovelOut', 'snap'], [66, { p: 'mglStand', hF: [24, -16], sg: 14 }, 'o'], [72, 'mglStand', 'snap'],
        [86, 'mglBow', 'o'], [108, { p: 'mglBow', hd: 26 }, 'sine'], [120, 'mglReady', 'o'], [132, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: junta os cacos num montinho com a pá e se curva
    victory: {
      k: [[0, 'ready'], [12, 'mglPile', 'o'], [22, { p: 'mglPile', hF: [52, 44], sa: 176 }, 'sine'], [32, 'mglPile', 'sine'], [42, { p: 'mglPile', hF: [52, 44], sa: 176 }, 'sine'],
        [56, 'mglStand', 'o'], [72, 'mglBow', 'o'], [100, { p: 'mglBow', hd: 26 }, 'sine']],
      blend: 4,
    },
  },
};

// reações do rival na mecânica e nos combos do Monge do Gelo (valem para o elenco inteiro; só poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // preso no Bloco: encolhido, braços cruzados contra o frio, tremendo de leve
  mglPreso: {
    k: [[0, { p: 'stand', hip: [0, -74], ln: 12, hd: 18, hF: [18, 12], hB: [14, 6], fF: [10, 0], fB: [-10, 0], sq: 0.94 }],
      [4, { p: 'stand', hip: [0, -72], ln: 14, hd: 20, hF: [16, 14], hB: [12, 8], fF: [10, 0], fB: [-10, 0], sq: 1 }, 'o'],
      [12, { p: 'stand', hip: [1, -72], ln: 13, hd: 18, hF: [17, 12], hB: [13, 7], fF: [10, 0], fB: [-10, 0] }, 'sine']],
    loop: true, len: 12, blend: 1,
  },
  // jogado por cima do ombro como uma pazada de neve: meia-volta no ar
  mglFlipped: {
    k: [[0, { p: 'flyBack', rot: 0, ln: 20 }], [8, { p: 'flyBack', rot: -150, ln: 30, hd: 20 }, 'o'], [18, { p: 'flyBack', rot: -260 }, 'sine'], [40, { p: 'flyBack', rot: -300 }]],
    blend: 1,
  },
  // deitado de lado na altura do joelho, em cima da lâmina (Telha Virada)
  mglScooped: { k: [[0, { p: 'lie', sq: 0.94 }], [4, { p: 'lie', sq: 1, hd: -8 }, 'o'], [12, { p: 'lie', hd: -4, fF: [62, -18] }, 'sine']], blend: 2 },
  // sentado na lâmina, empurrado (Caminho Limpo)
  mglSentado: {
    k: [[0, { p: 'stand', hip: [0, -34], ln: -18, hd: 14, hF: [-24, 34], hB: [-30, 30], fF: [44, -22], fB: [36, -14] }],
      [5, { p: 'stand', hip: [0, -36], ln: -24, hd: 20, hF: [-28, 26], hB: [-34, 22], fF: [50, -30], fB: [40, -20] }, 'o']],
    blend: 2,
  },
  // degelo: sacode a neve dos ombros
  mglDegelo: {
    k: [[0, { p: 'stand', hip: [0, -78], ln: 8, hd: 10, hF: [20, 6], hB: [16, 4] }], [3, { p: 'stand', hip: [-2, -80], ln: -8, hd: -6, hF: [30, -20], hB: [-26, -16] }, 'snap'],
      [6, { p: 'stand', hip: [2, -80], ln: 10, hd: 8, hF: [-10, -18], hB: [24, -20] }, 'snap'], [9, { p: 'stand', hip: [0, -80], ln: -6, hd: -4, hF: [30, -16], hB: [-24, -14] }, 'snap'],
      [13, 'ready', 'sine']],
    blend: 1,
  },
});

// parado: a respiração curta de velho, o queixo assentando nas mãos e o calcanhar de trás que arrasta de leve
MGL_DEF.look.idleFn = (out, t) => {
  const b = Math.sin(t * 1.65);
  out[PX.ln] += b * 1.4;
  out[PX.hd] -= Math.sin(t * 1.65 - 0.8) * 2;
  out[PX['hip.1']] += Math.max(0, b) * 1.2;
  out[PX['hF.1']] += Math.sin(t * 3.3 + 0.4) * 0.8;
  out[PX['fB.0']] += Math.sin(t * 0.55) * 1.2;
};
