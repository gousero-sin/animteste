// Geleira, o Monge Feiticeiro do Gelo (MOTOR 4.5, Ordem dos Monges do Templo Nevado): variante feiticeira do `ice`, o
// mesmo velho com o ESPELHO DE GEADA no lugar da pá (ficha em docs/magos/ficha-geleira.md). Mecânica em moves/geleira.js;
// desenho em draw-geleira*.js; efeitos em fx/geleira*.js; sons em audio/sfx-geleira.js; cadastro no fim de geleira-combos.js.
'use strict';

// limites de membro (pose em unidades do rig, antes da escala): perna de 92, braço de 66
const GLR_LEG_MAX = 87, GLR_ARM_MAX = 62;
// o espelho na mão da frente (arma longa do rig): ângulo do cabo para o disco, a pega da mão (do pomo até ela) e a mão
// de trás solta (feiticeiro: uma mão no espelho, a outra no mudra)
const GLR_ESPELHO = { spear: 1, sa: -70, sg: 8, sb: 0, sbw: 0 };
function glrFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, GLR_LEG_MAX * GLR_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > GLR_LEG_MAX) q[f] = [q.hip[0] + dx / d * GLR_LEG_MAX, q.hip[1] + dy / d * GLR_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > GLR_ARM_MAX) q[h] = [q[h][0] / d * GLR_ARM_MAX, q[h][1] / d * GLR_ARM_MAX];
  }
  return q;
}
// toda pose declara brilho, giro, mudra (aux), meia-volta e o espelho inteiro: nenhum canal vaza de uma pose para a
// seguinte
function glrPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = glrFit(Object.assign({ glow: 0, rot: 0, aux: 0, turn: 0 }, GLR_ESPELHO, lib[k]));
  return out;
}

const GLR_DEF = {
  id: 'geleira',
  name: 'Monge Feiticeiro do Gelo',
  short: 'GELEIRA',
  glyph: '鏡',
  engine: 4.5,
  desc: 'Ergue espelhos de geada no palco e dispara raios de frio que ricocheteiam neles: cada reflexão gela mais (dano e lentidão) e, na terceira, o rival cristaliza. Os espelhos seguram os projéteis do rival e racham com os golpes dele.',
  stats: {
    // hp 900: com a lente e a geada acumulada, 1000 dava 61% e 63% (níveis 4 e 8); 900 dá 49,7 a 52,6% (N = 6, duas sementes)
    hp: 900, walkF: 252, walkB: 215, run: 620,
    dashV: 940, dashF: 15, dashInv: [2, 8], bdashV: 820, bdashF: 16, bdashInv: [1, 9],
    jumpV: 1180, jump2V: 980, jumpX: 300, airAccel: 2200, airMax: 320, jumpPre: 3,
    gravity: 3400, fallMax: 1650, maxJumps: 2, weight: 1.0,
    airDashes: 0, wallJumpX: 600,
  },
  rig: { scale: 0.9, lw: 14, tw: 17, hr: 20, weapon: 'spear', spearLen: 52 },
  look: {
    accent: '#9ff0ff', ghost: '#d6f4fb', tint: '#9fe6ff', glowRGB: '120,225,255',
    smear: 0.9, smearRGB: '110,200,250',
    glr: {
      robe: '#3a3128', robeShade: '#221c16', robeHi: '#54483b', cape: '#4a3d30', fur: '#cfc3ad', furShade: '#9c917e',
      hat: '#2a231d', hatHi: '#40362c', sash: '#eaf6ff', cobalt: '#2f6fd0', ink: '#120e0b',
      skin: '#c69a72', skinShade: '#9a7253', skinHi: '#dfb791', cheek: '#c4524a', brow: '#eef6fa', straw: '#c9a860', wrap: '#d9d0bd',
      // o espelho: aro de bronze escuro, o vidro de gelo, o cabo de bambu e o cordão
      frame: '#5e4a30', frameHi: '#a8875a', glass: '#cdeef8', glassDeep: '#4f97c4', shaft: '#6a6238', shaftHi: '#8f8650',
      // os talismãs: papel de arroz, a tinta e o carimbo
      paper: '#efe6cf', paperShade: '#cdbf9e', seal: '#b3322b', rune: '#7fe3ff',
    },
    // o pano: a saia da túnica, o manto curto de lã de iaque, a ponta da faixa e as duas orelheiras (o mesmo corte do
    // Monge do Gelo). O desenho de todos é de draw-geleira-extra.js (o motor só move o pano)
    cloth: [
      { type: 'waist', glr: 'saia', cols: 4, rows: 6, w: 44, len: 50, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.05, wind: 90, lift: 0.25, flare: 0.5, grav: 2100, layer: 'back', seed: 61 },
      { type: 'cape', glr: 'manto', cols: 4, rows: 5, w: 46, len: 62, back: 5, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 40, lift: 0.12, flare: 0.45, grav: 2300, layer: 'back', seed: 63 },
      { type: 'strip', glr: 'faixa', bone: ['hip', 'neck'], at: 0.12, cols: 2, rows: 8, w: 9, len: 70, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 210, lift: 0.5, flare: 0.3, grav: 1100, layer: 'back', seed: 67 },
      { type: 'strip', glr: 'orelhaB', bone: ['neck', 'head'], at: 0.95, cols: 2, rows: 4, w: 10, len: 26, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 50, lift: 0.1, flare: 0.3, grav: 2400, layer: 'back', seed: 71 },
      { type: 'strip', glr: 'orelhaF', bone: ['neck', 'head'], at: 0.95, cols: 2, rows: 4, w: 10, len: 26, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 50, lift: 0.1, flare: 0.3, grav: 2400, layer: 'back', seed: 73 },
    ],
  },
  poses: glrPoses({
    // guarda: corcunda firme, o espelho erguido à frente na altura do rosto (como lanterna) e o mudra atrás da cabeça
    ready: { hip: [-4, -72], ln: 22, hd: -18, hF: [32, 4], hB: [16, -4], fF: [30, 0], fB: [-30, 0], sa: -68, aux: 1 },
    // defendendo: o disco de pé diante do rosto, como um escudo de gelo; a mão de trás espalmada atrás dele
    guard: { hip: [-8, -70], ln: 14, hd: -10, hF: [24, -14], hB: [14, -4], fF: [28, 0], fB: [-34, 0], sa: -92, sg: 4, glow: 0.3 },
    // trote curvado, o espelho baixo junto ao peito
    run: { hip: [10, -70], ln: 34, hd: -26, hF: [28, 18], hB: [-26, 10], fF: [24, 0], fB: [-26, -10], sa: -20 },
    // ---- posturas do perfil 4.5 ----
    // parado e sozinho: as duas mãos no cabo junto à barriga, o espelho virado para cima (medita no reflexo)
    glrReady: { hip: [-8, -76], ln: 26, hd: 14, hF: [20, 34], hB: [14, 36], fF: [14, 0], fB: [-24, 0], sa: -40, sg: 6, sb: 2, sbw: 1 },
    // alerta: o espelho sobe à altura dos olhos, virado para o rival; o mudra vem à frente do peito
    glrAlert: { hip: [-2, -68], ln: 16, hd: -16, hF: [40, -6], hB: [20, -12], fF: [32, 0], fB: [-32, 0], sa: -84, glow: 0.25, aux: 1 },
    // andando: o espelho balança baixo ao lado do corpo, a mão de trás no mudra
    glrWalk: { hip: [0, -72], ln: 22, hd: -16, hF: [12, 44], hB: [14, 0], fF: [24, 0], fB: [-24, 0], sa: 70, aux: 1 },
    // ---- locomoção ----
    glrCrouch: { hip: [0, -52], ln: 30, hd: -16, hF: [32, 20], hB: [-14, 14], fF: [28, 0], fB: [-28, 0], sa: -40 },
    // subindo: o espelho contra o peito, os joelhos no peito
    glrRise: { hip: [0, -90], ln: 12, hd: -12, hF: [16, 12], hB: [-18, -20], fF: [24, -46], fB: [4, -40], sa: -100, aux: 1 },
    // no alto: os braços abertos, o espelho virado para baixo (procura o rival no reflexo)
    glrApex: { hip: [0, -90], ln: 16, hd: -2, hF: [40, 8], hB: [-30, -22], fF: [20, -40], fB: [-6, -30], sa: 60, aux: 1 },
    // caindo: pés juntos, o espelho por cima da cabeça segurando o gorro
    glrFall: { hip: [0, -92], ln: 8, hd: -4, hF: [10, -40], hB: [-24, -10], fF: [10, -8], fB: [2, -4], sa: -120 },
    glrLand: { hip: [4, -50], ln: 32, hd: -18, hF: [36, 28], hB: [-16, 20], fF: [32, 0], fB: [-32, 0], sa: -30 },
    // freada: o espelho baixa à frente e a geada risca o chão
    glrBrake: { hip: [-14, -60], ln: -6, hd: 0, hF: [40, 30], hB: [-26, -10], fF: [44, 0], fB: [-30, 0], sa: 40, glow: 0.2 },
    glrDash: { hip: [12, -62], ln: 40, hd: -30, hF: [42, 10], hB: [-30, -4], fF: [40, 0], fB: [-46, -10], sa: -10, aux: 1 },
    glrHop: { hip: [-12, -82], ln: 4, hd: -6, hF: [26, 6], hB: [-24, -20], fF: [22, -20], fB: [-26, -26], sa: -80 },
    glrWall: { hip: [-14, -74], ln: -6, hd: 6, hF: [26, -6], hB: [-30, -24], fF: [12, -34], fB: [-34, -8], sa: -110 },
    glrWallKick: { hip: [8, -86], ln: 30, hd: -14, hF: [20, 20], hB: [-36, 6], fF: [16, -44], fB: [-44, -10], sa: 30 },
    // ---- apanhando: o espelho voa para o lado, a mão de trás solta o mudra ----
    glrHitHi: { hip: [-10, -76], ln: -14, hd: -24, hF: [30, 30], hB: [-30, 0], fF: [26, 0], fB: [-34, 0], sa: 120 },
    glrHitMid: { hip: [-12, -62], ln: 40, hd: 20, hF: [30, 40], hB: [-8, 40], fF: [28, 0], fB: [-38, 0], sa: 100 },
    glrHitLow: { hip: [-6, -58], ln: 30, hd: -6, hF: [34, 34], hB: [-10, 36], fF: [14, -12], fB: [-36, 0], sa: 80 },
    // ---- cenas ----
    glrStand: { hip: [0, -80], ln: 14, hd: -6, hF: [22, 24], hB: [-8, 30], fF: [12, 0], fB: [-14, 0], sa: -50 },
    // a reverência: as duas mãos no cabo diante do peito, o tronco desce
    glrBow: { hip: [-6, -76], ln: 46, hd: 22, hF: [26, 26], hB: [22, 28], fF: [12, 0], fB: [-16, 0], sa: -60, sg: 6, sb: 2, sbw: 1 },
    // bafeja no espelho (o disco junto à boca) e o limpa na manga
    glrBafo: { hip: [-2, -78], ln: 20, hd: 8, hF: [14, -14], hB: [-10, 20], fF: [14, 0], fB: [-18, 0], sa: -120, sg: 6 },
    glrLimpa: { hip: [-2, -78], ln: 24, hd: 18, hF: [20, 6], hB: [22, 4], fF: [14, 0], fB: [-18, 0], sa: -150, sg: 6 },
    // olha o reflexo: o espelho diante do rosto, a cabeça inclinada
    glrMira: { hip: [-4, -80], ln: 16, hd: -24, hF: [30, -24], hB: [-12, 26], fF: [14, 0], fB: [-18, 0], sa: -110, glow: 0.4 },
    // ergue o espelho ao céu (entrada e vitória)
    glrCeu: { hip: [-2, -84], ln: -6, hd: -30, hF: [14, -56], hB: [-24, -20], fF: [16, 0], fB: [-18, 0], sa: -96, glow: 1, aux: 1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'glrCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'glrCrouch'], [4, 'glrRise', 'o'], [22, 'glrFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'glrCrouch'], [4, { p: 'glrRise', ln: -6 }, 'o'], [22, 'glrFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'glrFall'], [14, { p: 'glrFall', hd: 2, fB: [0, -2] }, 'sine']], blend: 5 },
    // segundo pulo: pisa num floco de geada no ar (a cambalhota curta de velho, o espelho rente ao corpo)
    jump2: { k: [[0, { p: 'glrApex', gh: 0.3, glow: 0.5 }], [5, { p: 'glrRise', rot: 110 }, 'i2'], [12, { p: 'glrRise', rot: 290 }, 'o2'], [20, { p: 'glrFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'glrApex', gh: 0.3, glow: 0.5 }], [5, { p: 'glrRise', rot: -110 }, 'i2'], [12, { p: 'glrRise', rot: -290 }, 'o2'], [20, { p: 'glrFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'glrLand', sq: 0.84 }], [4, { p: 'glrLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'glrDash', gh: 0.8 }, 'o'], [11, { p: 'glrDash', gh: 0.5 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'glrHop', gh: 0.4 }, 'o'], [12, { p: 'glrHop', gh: 0.2, hip: [-12, -78] }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'glrWall', sq: 0.94 }], [4, { p: 'glrWall', sq: 1 }, 'o'], [30, { p: 'glrWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'glrWall'], [2, 'glrWallKick', 'snap'], [8, { p: 'glrRise', rot: -150 }, 'o'], [14, { p: 'glrRise', rot: -330 }], [20, { p: 'glrFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'glrBrake', sq: 0.94 }], [5, { p: 'glrBrake', hip: [-18, -56], sq: 1 }, 'o'], [11, 'glrAlert', 'sine'], [17, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda): bafejar no espelho e limpar na manga, olhar o reflexo e ajeitar o
    // gorro, girar o espelho na mão (os cristais acompanham) e a tosse de vapor
    'fid.glrBafo': {
      k: [[0, 'ready'], [8, { p: 'glrBafo', aux: 0 }, 'o'], [18, { p: 'glrBafo', hd: 12, aux: 0 }, 'sine'], [24, { p: 'glrLimpa', aux: 0 }, 'o'], [28, { p: 'glrLimpa', hB: [26, 0], aux: 0 }, 'sine'],
        [32, { p: 'glrLimpa', hB: [18, 8], aux: 0 }, 'sine'], [36, { p: 'glrLimpa', hB: [26, 0], aux: 0 }, 'sine'], [48, 'ready', 'sine']],
      blend: 3,
    },
    'fid.glrReflexo': {
      k: [[0, 'ready'], [8, { p: 'glrMira', hB: [6, -44] }, 'o'], [14, { p: 'glrMira', hB: [8, -40], hd: -18 }, 'snap'], [20, { p: 'glrMira', hB: [6, -44] }, 'o'], [30, { p: 'glrMira', hB: [-10, 20] }, 'sine'], [42, 'ready', 'sine']],
      blend: 3,
    },
    'fid.glrGiro': {
      k: [[0, 'ready'], [6, { p: 'ready', sa: -160, glow: 0.4 }, 'o'], [12, { p: 'ready', sa: 20, glow: 0.6 }, 'l'], [18, { p: 'ready', sa: 200, glow: 0.4 }, 'l'], [26, { p: 'ready', sa: 292, glow: 0 }, 'o']],
      blend: 3,
    },
    'fid.glrTosse': {
      k: [[0, 'ready'], [5, { p: 'ready', ln: 34, hd: 6, hB: [16, -18], aux: 0 }, 'snap'], [9, { p: 'ready', ln: 26, hd: -8, hB: [14, -16], aux: 0 }, 'o'], [13, { p: 'ready', ln: 34, hd: 6, hB: [16, -18], aux: 0 }, 'snap'],
        [18, { p: 'ready', ln: 24, hB: [12, -10], aux: 0 }, 'o'], [32, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: o espelho voa para o lado e volta; o gorro pula numa mola (draw-geleira-motion.js)
    hitHigh: { k: [[0, { p: 'glrHitHi', hd: -14 }], [3, 'glrHitHi', 'o'], [9, { p: 'glrHitHi', hd: -20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'glrHitMid', ln: 26 }], [3, 'glrHitMid', 'o'], [9, { p: 'glrHitMid', hd: 14 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'glrHitLow'], [3, { p: 'glrHitLow', hip: [-8, -52], ln: 36 }, 'o'], [9, 'glrHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: bafeja no espelho, limpa na manga, ergue-o ao céu (os cristais nascem em volta) e faz a reverência
    intro: {
      k: [
        [0, 'glrStand'], [12, 'glrBafo', 'o'], [26, { p: 'glrBafo', hd: 12 }, 'sine'], [34, 'glrLimpa', 'o'], [40, { p: 'glrLimpa', hB: [26, 0] }, 'sine'], [46, { p: 'glrLimpa', hB: [18, 8] }, 'sine'],
        [52, { p: 'glrLimpa', hB: [26, 0] }, 'sine'], [64, 'glrMira', 'o'], [76, 'glrCeu', 'o'], [84, { p: 'glrCeu', glow: 1 }, 'snap'], [100, { p: 'glrCeu', glow: 0.6 }, 'sine'],
        [112, 'glrBow', 'o'], [126, { p: 'glrBow', hd: 26 }, 'sine'], [138, 'ready', 'o'],
      ],
      blend: 1,
    },
    // vitória: olha o próprio reflexo, ajeita o gorro com a mão de trás, ergue o espelho e se curva
    victory: {
      k: [[0, 'ready'], [12, 'glrMira', 'o'], [20, { p: 'glrMira', hB: [6, -44] }, 'o'], [26, { p: 'glrMira', hB: [8, -40] }, 'snap'], [34, { p: 'glrMira', hB: [-10, 20] }, 'sine'],
        [48, 'glrCeu', 'o'], [56, { p: 'glrCeu', glow: 1 }, 'snap'], [74, 'glrBow', 'o'], [100, { p: 'glrBow', hd: 26 }, 'sine']],
      blend: 4,
    },
  },
};

// reações do rival na mecânica e nos combos do Monge Feiticeiro do Gelo (valem para o elenco inteiro; só poses da
// biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // cristalizado: os braços erguidos contra o raio, o corpo encolhido (a vista congela a pose no estado frozen)
  glrCristal: {
    k: [[0, { p: 'stand', hip: [0, -80], ln: -4, hd: -10, hF: [34, -30], hB: [26, -20], fF: [14, 0], fB: [-14, 0], sq: 0.96 }],
      [3, { p: 'stand', hip: [0, -80], ln: -6, hd: -12, hF: [36, -34], hB: [28, -24], fF: [14, 0], fB: [-14, 0], sq: 1 }, 'o']],
    blend: 1,
  },
  // jogado pelo redemoinho da nevasca: dá a volta no ar (Abraço da Nevasca)
  glrRodopio: {
    k: [[0, { p: 'flyBack', rot: 0, ln: 10 }], [8, { p: 'flyBack', rot: 170, ln: 20, hd: 16 }, 'o'], [18, { p: 'flyBack', rot: 300 }, 'sine'], [40, { p: 'flyBack', rot: 360 }]],
    blend: 1,
  },
  // as pernas presas nas raízes de gelo: o tronco se debate (Raízes de Gelo)
  glrRaiz: {
    k: [[0, { p: 'stand', hip: [0, -84], ln: -10, hd: 12, hF: [30, -10], hB: [-30, -6], fF: [8, 0], fB: [-8, 0] }],
      [4, { p: 'stand', hip: [-2, -84], ln: 14, hd: -8, hF: [-24, 10], hB: [32, -4], fF: [8, 0], fB: [-8, 0] }, 'o'],
      [8, { p: 'stand', hip: [2, -84], ln: -12, hd: 14, hF: [30, -14], hB: [-30, -10], fF: [8, 0], fB: [-8, 0] }, 'o']],
    loop: true, len: 8, blend: 1,
  },
  // preso no alto pela geada, braços e pernas abertos (Céu de Estalactites)
  glrSuspenso: {
    k: [[0, { p: 'flyBack', rot: 0, ln: -20, hd: 20, hF: [30, -40], hB: [-30, -40], fF: [24, -6], fB: [-24, -6] }],
      [6, { p: 'flyBack', rot: 0, ln: -24, hd: 24, hF: [34, -44], hB: [-34, -44], fF: [26, -4], fB: [-26, -4] }, 'sine']],
    blend: 2,
  },
  // degelo: o corpo estala e sacode as lascas
  glrDegelo: {
    k: [[0, { p: 'stand', hip: [0, -78], ln: 8, hd: 10, hF: [20, 6], hB: [16, 4] }], [3, { p: 'stand', hip: [-2, -80], ln: -8, hd: -6, hF: [30, -20], hB: [-26, -16] }, 'snap'],
      [6, { p: 'stand', hip: [2, -80], ln: 10, hd: 8, hF: [-10, -18], hB: [24, -20] }, 'snap'], [10, 'ready', 'sine']],
    blend: 1,
  },
});

// parado: a respiração curta de velho, o espelho que oscila na mão e o calcanhar de trás que arrasta de leve
GLR_DEF.look.idleFn = (out, t) => {
  const b = Math.sin(t * 1.65);
  out[PX.ln] += b * 1.4;
  out[PX.hd] -= Math.sin(t * 1.65 - 0.8) * 2;
  out[PX['hip.1']] += Math.max(0, b) * 1.2;
  out[PX['hF.1']] += Math.sin(t * 3.3 + 0.4) * 0.8;
  out[PX.sa] += Math.sin(t * 0.9) * 4;
  out[PX['fB.0']] += Math.sin(t * 0.55) * 1.2;
};
