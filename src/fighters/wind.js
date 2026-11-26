// Monge do Vento (MOTOR 4.5, versão final) — o monge-marinheiro da Ordem do Templo Nevado. Antes do templo foi gajeiro de
// junco e ainda lê o vento como quem governa uma vela: não mexe no corpo do rival, ESCOLHE PARA ONDE O VENTO SOPRA E
// VELEJA NELE. O mais alto da Ordem: ombros em V, braços longos de quem puxa escota, cintura fina, pernas secas; base de
// marinheiro, de lado e larga, e o tronco sempre inclinado para dentro do vento. Cabeça raspada, rosto curtido de sol, o
// traço de 風 em açafrão na testa. Túnica da Ordem em breu quente, faixa de cintura açafrão, mala de madeira escura, pés
// enfaixados e o selo 風 nas costas. Nas costas, o MASTRO de bambu com a verga em T; da ponta da verga sai o cordão de
// bandeiras de oração com o sino de vento na ponta livre. Na mão da frente, o TESSEN: leque de guerra todo de ferro (a
// junta `sigil` é a ponta; o canal `aux` o abre, 0 fechado, 1 aberto em 150°).
// Mecânica (moves/wind.js): RUMO DO VENTO — a Vela nele, o Contravento nos projéteis, a Virada e o Vento Cruzado.
// Desenho em draw-wind.js e draw-wind-rig.js; perfil de movimento em draw-wind-motion.js; efeitos em fx/wind*.js; sons
// em audio/sfx-wind.js. O cadastro em CHAR_DEFS acontece no fim de moves/wind-combos.js, com o kit inteiro pronto.
'use strict';

// limites de membro (o corpo em cadeia gira membro esticado demais em pausas longas)
const VNT_LEG_MAX = 88, VNT_ARM_MAX = 64;
// o tessen fechado: um bastão de ferro de 56 u (52 na pose, vezes a escala 1,08)
const VNT_FAN_LEN = 52;
function vntFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, VNT_LEG_MAX * VNT_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > VNT_LEG_MAX) q[f] = [q.hip[0] + dx / d * VNT_LEG_MAX, q.hip[1] + dy / d * VNT_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > VNT_ARM_MAX) q[h] = [q[h][0] / d * VNT_ARM_MAX, q[h][1] / d * VNT_ARM_MAX];
  }
  return q;
}
// toda pose declara brilho, giro, abertura do tessen (aux) e o tessen na mão (pl/pa): nenhum canal vaza de uma pose para
// a seguinte, e a ponta do tessen existe em toda pose (os acertos de leque usam a junta `sigil`)
function vntPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = vntFit(Object.assign({ glow: 0, rot: 0, aux: 0, pl: VNT_FAN_LEN, pa: -50 }, lib[k]));
  return out;
}

const VNT_DEF = {
  id: 'wind',
  name: 'Monge do Vento',
  short: 'VENTO',
  glyph: '風',
  engine: 4.5,
  desc: 'Ele escolhe para onde o vento sopra. Cada golpe que acerta empurra para um lado: a favor soma Força, contra vira o vento (com Força 5 ou mais, Vento Cruzado). A favor do vento ele corre e avança mais; contra o vento, todo projétil emperra.',
  stats: {
    // 980 na ficha; 1030 depois da medida de equilíbrio (nível normal, elenco inteiro, 784 partidas: 45% → 48%)
    hp: 1030, walkF: 280, walkB: 245, run: 680,
    dashV: 940, dashF: 16, dashInv: [2, 8], bdashV: 880, bdashF: 16, bdashInv: [1, 9],
    jumpV: 1280, jump2V: 1040, jumpX: 330, airAccel: 2400, airMax: 370, jumpPre: 3,
    gravity: 2900, fallMax: 1450, maxJumps: 2, weight: 0.95,
    airDashes: 1, airDashV: 960, airDashF: 15, wallJumpX: 620,
  },
  rig: { scale: 1.08, lw: 13, tw: 19, hr: 19, weapon: 'sigil' },
  // folga da câmera acima dele no ar (padrão 225): o mastro de 168 u, a verga e o cordão de bandeiras passam da cabeça
  // uns 150 u; sem isso a câmera do pulo duplo corta o mastro e o sino. No chão vale o padrão (src/engine/camera.js)
  cameraHeadroom: 330,
  look: {
    accent: '#ec8a1f', ghost: '#fff1df', tint: '#b8641a', glowRGB: '255,190,110',
    smear: 1, smearRGB: '236,138,31',
    vnt: {
      robe: '#2a231e', fold: '#3d332b', robeHi: '#5a4a3c', ink: '#0d0f12', sash: '#ec8a1f', sashDeep: '#a35a16', sashHi: '#ffc276',
      iron: '#3a3f46', ironHi: '#6b737d', ironDeep: '#1d2025', bronze: '#b07a3a', bronzeHi: '#e2b06a', bamboo: '#8a7448', bambooHi: '#b89c64', bambooDeep: '#5c4c2c',
      skin: '#a87a58', skinShade: '#7c573d', skinHi: '#c99a74', wrap: '#d9cdb4', wrapShade: '#a89a7e', bead: '#3b2516', beadHi: '#6d4a30',
      flags: ['#3f6fb0', '#efede4', '#c0463a', '#4f9a64', '#d8b34a'], paper: '#f3ead2',
    },
    // as mangas largas da túnica (enchem como vela nos golpes de VNT_SAIL) e as duas pontas da faixa açafrão. O pano é a
    // física; o desenho (cor, dobra, contorno de tinta, fio de luz) é do draw-wind.js. `wind` pequeno: o vento do palco
    // não entra, só o rumo dele (aplicado pelo aparelho, draw-wind-rig.js)
    cloth: [
      { type: 'strip', vnt: 'sleeveB', bone: ['sh', 'eB'], at: 0.42, cols: 3, rows: 5, w: 40, len: 60, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 60, lift: 0.3, flare: 1.6, grav: 620, layer: 'back', seed: 51 },
      { type: 'strip', vnt: 'sashA', bone: ['hip', 'neck'], at: 0.08, cols: 2, rows: 6, w: 16, len: 64, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 90, lift: 0.5, flare: 1.1, grav: 380, layer: 'back', seed: 53 },
      { type: 'strip', vnt: 'sashB', bone: ['hip', 'neck'], at: 0.12, cols: 2, rows: 6, w: 14, len: 52, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 110, lift: 0.5, flare: 1.1, grav: 360, layer: 'back', seed: 57 },
      { type: 'strip', vnt: 'sleeveF', bone: ['sh', 'eF'], at: 0.42, cols: 3, rows: 5, w: 40, len: 60, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 60, lift: 0.3, flare: 1.6, grav: 620, layer: 'front', seed: 59 },
    ],
  },
  poses: vntPoses({
    // base de marinheiro: de lado, larga, o peso na perna de trás; o tessen fechado de pé na frente do peito
    ready: { hip: [-4, -80], ln: 6, hd: -4, hF: [36, -10], hB: [6, 24], fF: [42, 0], fB: [-44, 0], pa: -58 },
    // guarda: o tessen meio aberto na frente do rosto, como escudo
    guard: { hip: [-8, -76], ln: 2, hd: 2, hF: [30, -34], hB: [20, -6], fF: [40, 0], fB: [-46, 0], pa: -86, aux: 0.55 },
    // corre como quem desce o convés: o corpo baixo, o tessen fechado atrás como leme
    run: { hip: [12, -78], ln: 30, hd: -16, hF: [-18, 26], hB: [-38, 12], fF: [30, 0], fB: [-34, -12], pa: 160 },
    vntReady: { hip: [-4, -80], ln: 8, hd: -6, hF: [38, -8], hB: [4, 26], fF: [44, 0], fB: [-46, 0], pa: -52 },
    // alerta: afunda na base, o tessen meio aberto como escudo
    vntAlert: { hip: [-8, -70], ln: 10, hd: -6, hF: [34, -24], hB: [16, -4], fF: [46, 0], fB: [-50, 0], pa: -74, aux: 0.5 },
    vntGuard: { hip: [-8, -74], ln: 4, hd: 2, hF: [30, -36], hB: [22, -8], fF: [42, 0], fB: [-48, 0], pa: -90, aux: 0.7 },
    // ---- locomoção ----
    vntCrouch: { hip: [-2, -52], ln: 24, hd: -8, hF: [36, 22], hB: [-18, 30], fF: [36, 0], fB: [-36, 0], pa: -20 },
    // sobe de mangas para trás, o tessen no peito
    vntRise: { hip: [0, -92], ln: -4, hd: -10, hF: [14, -8], hB: [-36, 6], fF: [16, -30], fB: [-14, -12], pa: -100 },
    // ápice: lótus no ar, as mãos em prece com o tessen fechado entre elas (só pose)
    vntApex: { hip: [0, -92], ln: 2, hd: 6, hF: [14, -26], hB: [12, -24], fF: [8, -34], fB: [-10, -30], pa: -92 },
    // cai de tessen aberto acima da cabeça, como quem segura a vela
    vntFall: { hip: [0, -90], ln: 6, hd: -6, hF: [14, -58], hB: [-30, -18], fF: [20, -20], fB: [-18, -6], pa: -96, aux: 1 },
    vntTuck: { hip: [0, -88], ln: 22, hd: 8, hF: [26, 10], hB: [12, 18], fF: [24, -46], fB: [2, -40], pa: 10 },
    vntLand: { hip: [2, -60], ln: 20, hd: -8, hF: [38, 8], hB: [-32, 14], fF: [36, 0], fB: [-38, 0], pa: -20 },
    // freada: o tessen abre de lado como leme, as mangas cheias para a frente
    vntBrake: { hip: [-16, -64], ln: -14, hd: 8, hF: [44, 6], hB: [36, -12], fF: [52, 0], fB: [-26, 0], pa: 70, aux: 1 },
    // dash: o tessen fechado na frente como a proa
    vntDash: { hip: [16, -66], ln: 34, hd: -18, hF: [46, -4], hB: [-44, -6], fF: [40, 0], fB: [-58, -12], pa: 0 },
    vntHop: { hip: [-14, -84], ln: -14, hd: 4, hF: [30, -12], hB: [-30, 10], fF: [20, -22], fB: [-28, -28], pa: -64, aux: 0.6 },
    vntAirDash: { hip: [0, -88], ln: 44, hd: -24, hF: [48, -8], hB: [-46, -14], fF: [-18, -36], fB: [-44, -26], pa: 0 },
    vntWall: { hip: [-14, -76], ln: -8, hd: 6, hF: [30, -2], hB: [-30, -26], fF: [12, -34], fB: [-34, -8], pa: -40 },
    vntWallKick: { hip: [8, -86], ln: 34, hd: -14, hF: [-24, 12], hB: [-40, 2], fF: [16, -44], fB: [-44, -10], pa: 150 },
    // ancorado: o tessen cravado no chão na frente, o corpo firme como mastro
    vntAnchor: { hip: [0, -62], ln: 14, hd: 2, hF: [24, 58], hB: [20, 30], fF: [48, 0], fB: [-52, 0], pa: 90, glow: 0.3 },
    // cumprimento: as mãos juntas, o tessen fechado de pé entre elas
    vntBow: { hip: [0, -88], ln: 16, hd: 14, hF: [22, -16], hB: [20, -14], fF: [14, 0], fB: [-14, 0], pa: -90 },
    // ---- apanhando: as mangas chicoteiam, o cordão dá um tranco ----
    vntHitHi: { hip: [-10, -82], ln: -22, hd: -28, hF: [28, 20], hB: [-42, 4], fF: [32, 0], fB: [-38, 0], pa: 60 },
    vntHitMid: { hip: [-14, -68], ln: 40, hd: 22, hF: [12, 40], hB: [-12, 38], fF: [30, 0], fB: [-42, 0], pa: 100 },
    vntHitLow: { hip: [-6, -60], ln: 30, hd: -10, hF: [40, 18], hB: [-34, 8], fF: [16, -14], fB: [-42, 0], pa: 40 },
    // ---- cenas ----
    // de costas (o selo 風 à mostra), puxando o cordão como uma escota
    vntHaul: { hip: [0, -84], ln: -8, hd: -10, hF: [20, -48], hB: [6, -36], fF: [24, 0], fB: [-24, 0], pa: -120, turn: 1 },
    vntHaul2: { hip: [0, -82], ln: 4, hd: -2, hF: [26, -20], hB: [10, -8], fF: [24, 0], fB: [-24, 0], pa: -60, turn: 1 },
    vntStand: { hip: [0, -88], ln: 4, hd: -4, hF: [14, 50], hB: [-10, 54], fF: [16, 0], fB: [-16, 0], pa: 90 },
    vntOpen: { hip: [-2, -84], ln: 6, hd: -6, hF: [46, -24], hB: [-10, 22], fF: [36, 0], fB: [-36, 0], pa: -40, aux: 1, glow: 0.4 },
    // vitória: de costas, o tessen cravado no chão
    vntPlant: { hip: [0, -84], ln: 10, hd: 6, hF: [20, 56], hB: [16, 40], fF: [24, 0], fB: [-24, 0], pa: 90, turn: 1 },
    vntLook: { hip: [0, -88], ln: -6, hd: -22, hF: [18, 52], hB: [12, 44], fF: [24, 0], fB: [-24, 0], pa: 90, turn: 1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'vntCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'vntCrouch'], [4, 'vntRise', 'o'], [20, 'vntFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'vntCrouch'], [4, { p: 'vntRise', ln: -12 }, 'o'], [20, 'vntFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'vntFall'], [14, { p: 'vntFall', hd: 2, fB: [-20, -2] }, 'sine']], blend: 5 },
    // segundo pulo: uma cambalhota curta, o tessen fechado junto do peito
    jump2: { k: [[0, { p: 'vntRise', gh: 0.4 }], [5, { p: 'vntTuck', rot: 140 }, 'i2'], [11, { p: 'vntTuck', rot: 300 }, 'o2'], [18, { p: 'vntFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'vntRise', gh: 0.4 }], [5, { p: 'vntTuck', rot: -140 }, 'i2'], [11, { p: 'vntTuck', rot: -300 }, 'o2'], [18, { p: 'vntFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'vntLand', sq: 0.88 }], [4, { p: 'vntLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'vntDash', gh: 0.9 }, 'o'], [11, { p: 'vntDash', gh: 0.6 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'vntHop', gh: 0.5, aux: 1 }, 'o'], [11, { p: 'vntHop', gh: 0.2 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'vntAirDash', gh: 1 }], [3, { p: 'vntAirDash', gh: 1 }, 'o'], [11, { p: 'vntAirDash', gh: 0.5 }], [15, { p: 'vntFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'vntWall', sq: 0.94 }], [4, { p: 'vntWall', sq: 1 }, 'o'], [30, { p: 'vntWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'vntWall'], [2, 'vntWallKick', 'snap'], [6, { p: 'vntTuck', rot: -140 }, 'o'], [12, { p: 'vntTuck', rot: -330 }], [18, { p: 'vntFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'vntBrake', sq: 0.94 }], [5, { p: 'vntBrake', hip: [-18, -60], sq: 1 }, 'o'], [10, { p: 'vntReady' }, 'sine'], [16, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda): molha o dedo e o ergue ao vento; abre e fecha o tessen num estalo de
    // ferro; segura o sino que balança atrás do ombro e o solta
    'fid.vntWet': {
      k: [[0, 'ready'], [8, { p: 'ready', hB: [26, -30], hd: 2 }, 'o'], [14, { p: 'ready', hB: [22, -26], hd: 6 }, 'sine'], [22, { p: 'ready', hB: [8, -60], hd: -16 }, 'o'],
        [46, { p: 'ready', hB: [10, -62], hd: -20 }, 'sine'], [58, 'ready', 'sine']],
      blend: 3,
    },
    'fid.vntFan': {
      k: [[0, 'ready'], [6, { p: 'ready', hF: [40, -18], pa: -30 }, 'o'], [9, { p: 'ready', hF: [44, -16], pa: -20, aux: 1 }, 'snap'], [18, { p: 'ready', hF: [42, -16], pa: -24, aux: 1 }, 'sine'],
        [21, { p: 'ready', hF: [38, -12], pa: -54, aux: 0 }, 'snap'], [32, 'ready', 'sine']],
      blend: 3,
    },
    'fid.vntBell': {
      k: [[0, 'ready'], [10, { p: 'ready', hB: [-26, -54], hd: 10, ln: 2 }, 'o'], [26, { p: 'ready', hB: [-30, -58], hd: 14 }, 'sine'], [34, { p: 'ready', hB: [-20, -40], hd: 4 }, 'o'], [46, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: a cabeça vai primeiro, as mangas chicoteiam e o cordão dá um tranco (draw-wind-rig.js)
    hitHigh: { k: [[0, { p: 'vntHitHi', hd: -14 }], [3, { p: 'vntHitHi' }, 'o'], [9, { p: 'vntHitHi', hd: -20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'vntHitMid', ln: 24 }], [3, 'vntHitMid', 'o'], [9, { p: 'vntHitMid', hd: 16 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'vntHitLow'], [3, { p: 'vntHitLow', hip: [-8, -54], ln: 36 }, 'o'], [9, 'vntHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: chega de costas puxando o cordão como uma escota; o sino toca, o cordão sai para o lado, ele se vira e
    // abre o tessen
    intro: {
      k: [
        [0, { p: 'vntHaul', hip: [-90, -84] }], [14, { p: 'vntHaul2', hip: [-60, -82] }, 'o'], [24, { p: 'vntHaul', hip: [-40, -84] }, 'sine'], [38, { p: 'vntHaul2', hip: [-18, -82] }, 'o'],
        [48, { p: 'vntHaul', hip: [-6, -84] }, 'sine'], [60, { p: 'vntHaul2', hip: [0, -82] }, 'o'], [72, { p: 'vntStand', turn: 1 }, 'sine'],
        [88, { p: 'vntStand', turn: 0.5 }, 'i2'], [96, { p: 'vntReady', turn: 0 }, 'o'], [102, { p: 'vntOpen', gh: 0.6 }, 'snap'],
        [116, { p: 'vntOpen', gh: 0 }, 'sine'], [124, { p: 'vntBow', aux: 0 }, 'o'], [140, { p: 'vntBow', hd: 18 }, 'sine'], [150, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: de costas (o selo à mostra), crava o tessen; o sino se solta e sai voando da tela
    victory: {
      k: [[0, 'ready'], [10, { p: 'vntStand', turn: 0.5 }, 'o'], [22, { p: 'vntPlant', turn: 1, sq: 0.94 }, 'snap'], [30, { p: 'vntPlant', turn: 1, sq: 1 }, 'o'],
        [54, { p: 'vntLook', turn: 1 }, 'sine'], [90, { p: 'vntLook', turn: 1, hd: -26 }, 'sine'], [120, { p: 'vntPlant', turn: 1 }, 'sine']],
      blend: 4,
    },
  },
};

// reações do rival nos golpes do Monge do Vento (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // Vento Cruzado: volta e meia no lugar em 14 quadros e volta à guarda
  vntSpun: {
    k: [[0, { p: 'hitFwd', turn: 0 }], [5, { p: 'hit', turn: 0.6, hd: -14 }, 'o'], [10, { p: 'hitFwd', turn: 1.4, ln: 20 }, 'l'], [14, { p: 'hitFwd', turn: 2 }, 'o'], [15, { p: 'hitFwd', turn: 0 }, 'h']],
    blend: 1, hold: 14,
  },
  // preso no fio de vento da Pipa: o corpo solto, os braços para cima, balançando
  vntKite: {
    k: [[0, { p: 'flyBack', rot: 0, ln: 10, hd: -12, hF: [20, -54], hB: [-10, -50] }], [8, { p: 'flyBack', rot: 0, ln: -8, hd: -4, hF: [30, -40], hB: [-20, -56] }, 'sine'],
      [16, { p: 'flyBack', rot: 0, ln: 10, hd: -12, hF: [20, -54], hB: [-10, -50] }, 'sine']],
    loop: true, len: 16, blend: 2,
  },
  // deitado no ar sobre a folha de ar da Lâmina Rasa
  vntFloat: { k: [[0, { p: 'lie', sq: 0.95 }], [6, { p: 'lie', sq: 1, hd: -8 }, 'o'], [12, { p: 'lie', hd: -4 }, 'sine']], blend: 2 },
});

// parado: o balanço de quem está num convés — o tronco ondula devagar, a mão do tessen acompanha, o calcanhar de trás
// sobe e desce
VNT_DEF.look.idleFn = (out, t) => {
  const w = Math.sin(t * 1.7);
  out[PX.ln] += w * 1.8;
  out[PX.hd] -= Math.sin(t * 1.7 - 0.8) * 1.6;
  out[PX['hip.0']] += Math.sin(t * 1.7 + 0.5) * 1.4;
  out[PX['hF.1']] += Math.sin(t * 3.4 + 0.3) * 1.6;
  out[PX['hB.1']] += Math.sin(t * 3.4 + 1.9) * 1.2;
  out[PX['fB.1']] -= Math.max(0, Math.sin(t * 0.85)) * 2;
};
