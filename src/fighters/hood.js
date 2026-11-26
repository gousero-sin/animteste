// Chapeuzinho Verde, a Herdeira da Lua Esmeralda (MOTOR 4.5, versão final). Personagem original do autor: o guia dela
// (out/final45/hood-guia/) é a lei. Bruxa lunar de 17 anos, frágil de corpo e forte de magia: capuz pontudo de veludo que
// vira capa em sino até o tornozelo, cachos castanhos escapando do capuz, trança curta com contas e uma folha, túnica
// musgo de barra recortada em folhas, cinto com três frascos, botas altas de cadarço, o medalhão de meia-lua da avó e a
// gata Amora no calcanhar.
// Mecânica (moves/hood.js): O AMOR QUE O TEMPO NÃO APAGA — cada proteção faz nascer um eco de lembrança atrás dela; o
// rival tenta despedaçá-lo e ela o defende com o corpo. Os ecos que sobrevivem viram fragmentos; com cinco, a Floração ou
// a Oferenda à Árvore Primordial (a Herdeira do Eclipse, ao preço de uma lua negra).
// Desenho em draw-hood*.js; efeitos em fx/hood*.js; sons em audio/sfx-hood.js. O cadastro em CHAR_DEFS acontece no fim
// de moves/hood-combos.js, com o kit inteiro pronto.
'use strict';

// limites de membro: ela é esguia (pernas longas, braços finos); nenhuma pose estica além disto
const CHV_LEG_MAX = 86, CHV_ARM_MAX = 60;
function chvFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, CHV_LEG_MAX * CHV_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > CHV_LEG_MAX) q[f] = [q.hip[0] + dx / d * CHV_LEG_MAX, q.hip[1] + dy / d * CHV_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > CHV_ARM_MAX) q[h] = [q[h][0] / d * CHV_ARM_MAX, q[h][1] / d * CHV_ARM_MAX];
  }
  return q;
}
// toda pose declara brilho, giro, forma do feitiço (aux), o ponto do feitiço (pl/pa), rastro, amassar e meia-volta:
// assim nenhum ajuste de uma chave vaza para a seguinte
function chvPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = chvFit(Object.assign({ glow: 0, rot: 0, aux: 0, pl: 0, pa: 0, gh: 0, sq: 1, turn: 0 }, lib[k]));
  return out;
}

const HOOD_DEF = {
  id: 'hood',
  name: 'Chapeuzinho Verde',
  short: 'CHAPEUZINHO',
  glyph: '月',
  engine: 4.5,
  desc: 'Bruxa lunar e a gata Amora. Bloquear, aparar, a Custódia, as Raízes e a cura fazem nascer ecos de lembrança atrás dela; o rival tenta despedaçá-los. Cinco que sobrevivem: a Floração do próximo feitiço ou a Oferenda à Árvore (Herdeira do Eclipse, ao preço de uma lua negra).',
  stats: {
    hp: 770, walkF: 276, // ficha: 830; 770 na integração (IA x elenco inteiro, nível normal: 61–67% com 830, 58% com 770)
    walkB: 240, run: 660,
    dashV: 1060, dashF: 15, dashInv: [2, 9], bdashV: 960, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1380, jump2V: 1140, jumpX: 360, airAccel: 2600, airMax: 385, jumpPre: 3,
    gravity: 3150, fallMax: 1500, maxJumps: 2, weight: 0.9,
    airDashes: 1, airDashV: 1020, airDashF: 14, airDashInv: [1, 7], wallJumpX: 640,
  },
  rig: { scale: 0.98, weapon: 'sigil', lw: 11, tw: 13, hr: 19 },
  look: {
    accent: '#3fe07a', ghost: '#cfe8d4', tint: '#0b2a18', glowRGB: '120,240,160', smearRGB: '214,186,104',
    smear: 0.6, pumpArms: false,
    // paleta do guia (escura para fundo claro; contorno de tinta e fio de luz prata nas peças escuras)
    hood: {
      ink: '#0b1a10', light: '#cfe8d4',
      velvet: '#15502e', velvetHi: '#24703f', velvetLo: '#0b2a18', velvetDeep: '#05160c', lining: '#24482a', liningLo: '#16301b',
      silver: '#dfe6d2', silverLo: '#8f9a84', tunic: '#3f4c1e', tunicHi: '#5e6e2c', tunicLo: '#283212',
      gold: '#c7a24c', goldHi: '#f0d98c', goldLo: '#7d6226', leather: '#4a2e18', leatherHi: '#7a5230', leatherLo: '#2a190b',
      boot: '#3e2614', bootHi: '#6b4527', bootLo: '#1f1309', legging: '#3a2a1c', leggingHi: '#544030',
      hair: '#2e180c', hairHi: '#5e3518', hairLo: '#170b05', skin: '#d9a982', skinLo: '#b07f5c', skinHi: '#efc7a4', blush: '#cf8a74',
      iris: '#39e07a', irisHi: '#b6ffd2', freckle: '#9a6440', lily: '#f6e6b4', lilyHi: '#fff8de',
      cat: '#141018', catHi: '#2c2434', catEye: '#ffb43a', catRim: '#ffcf7a',
      vial: ['#4fd27a', '#e3a43a', '#d2453a'], lavender: '#9b86d6',
    },
    // a capa em sino: o pano é a física, o desenho (veludo, avesso, meias-luas na barra, fio de luz) é do draw-hood.js.
    // A barra recortada da túnica: cinco pontas em folha
    cloth: [
      { type: 'cape', chv: 'cape', cols: 6, rows: 12, w: 64, len: 136, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', flare: 1.25, wind: 40, lift: 0.1, grav: 1650, back: 8, layer: 'back', seed: 31 },
      { type: 'waist', chv: 'hem', cols: 5, rows: 5, w: 40, len: 50, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.22, flare: 0.6, wind: 50, lift: 0.3, grav: 1500, layer: 'back', seed: 21 },
    ],
  },
  poses: chvPoses({
    // ereta e curiosa, o peso no pé de trás, as duas palmas abertas (folha verde na da frente, lírio dourado na de trás)
    ready: { hip: [-4, -84], ln: -2, hd: -6, hF: [40, 8], hB: [-26, 26], fF: [20, 0], fB: [-16, 0], pl: 24, pa: -84 },
    // bloqueando: recolhe o corpo e a palma ergue o luar; a cabeça olha de relance para trás (o eco)
    guard: { hip: [-10, -80], ln: -10, hd: 12, hF: [38, -28], hB: [14, -10], fF: [26, 0], fB: [-30, 0], pl: 30, pa: -8, aux: 3, glow: 0.4 },
    run: { hip: [10, -82], ln: 18, hd: -8, hF: [20, 22], hB: [-38, 8], fF: [22, 0], fB: [-22, 0] },
    chvReady: { hip: [-4, -84], ln: -2, hd: -6, hF: [40, 8], hB: [-26, 26], fF: [20, 0], fB: [-16, 0], pl: 24, pa: -84 },
    chvGuard: { hip: [-10, -80], ln: -10, hd: 12, hF: [38, -28], hB: [14, -10], fF: [26, 0], fB: [-30, 0], pl: 30, pa: -8, aux: 3, glow: 0.4 },
    // alerta: a palma de folha à frente, a outra mão no medalhão
    chvAlert: { hip: [-6, -82], ln: 2, hd: -6, hF: [44, -14], hB: [8, -20], fF: [22, 0], fB: [-22, 0], pl: 24, pa: -40, glow: 0.3 },
    // ---- locomoção ----
    chvCrouch: { hip: [-2, -60], ln: 16, hd: 4, hF: [26, 30], hB: [-22, 30], fF: [26, 0], fB: [-24, 0] },
    // subindo: a capa fecha, a mão de trás segura o capuz
    chvRise: { hip: [0, -92], ln: -4, hd: -14, hF: [34, -12], hB: [2, -54], fF: [22, -40], fB: [-16, -8] },
    // no alto: a capa abre em sino, os braços abertos
    chvApex: { hip: [0, -90], ln: 0, hd: -6, hF: [48, -24], hB: [-44, -26], fF: [16, -26], fB: [-14, -14] },
    // caindo: segura o capuz com a mão da frente, a de trás abre para o equilíbrio
    chvFall: { hip: [0, -90], ln: 4, hd: 6, hF: [10, -50], hB: [-42, -8], fF: [14, -18], fB: [-12, -4] },
    // pulo duplo: pisa numa folha que aparece no ar
    chvLeafStep: { hip: [0, -92], ln: -6, hd: -12, hF: [30, -50], hB: [-36, -38], fF: [16, -6], fB: [-20, -42], glow: 0.6 },
    chvLand: { hip: [-4, -60], ln: 14, hd: 4, hF: [44, -4], hB: [-40, 2], fF: [30, 0], fB: [-32, 0] },
    // freada: o calcanhar arrasta e a capa passa à frente
    chvBrake: { hip: [-16, -66], ln: -16, hd: 6, hF: [40, -12], hB: [-36, 8], fF: [46, 0], fB: [-26, 0] },
    // dash: desliza baixo já meio em folhas
    chvDash: { hip: [14, -74], ln: 24, hd: -10, hF: [18, 26], hB: [-46, 2], fF: [34, -6], fB: [-40, -18], glow: 0.4, aux: 1 },
    chvHop: { hip: [-10, -86], ln: -16, hd: 6, hF: [44, -18], hB: [-30, 10], fF: [20, -14], fB: [-24, -24], pl: 30, pa: -6, aux: 3, glow: 0.3 },
    chvAirDash: { hip: [0, -86], ln: 26, hd: -12, hF: [12, 24], hB: [-46, 8], fF: [12, -28], fB: [-36, -18], glow: 0.4, aux: 1 },
    chvAirDashB: { hip: [0, -86], ln: -20, hd: 8, hF: [44, -12], hB: [-6, 6], fF: [28, -20], fB: [-8, -36], glow: 0.3 },
    chvWall: { hip: [-14, -72], ln: -10, hd: 8, hF: [34, -14], hB: [-34, -28], fF: [12, -32], fB: [-32, -8] },
    chvWallKick: { hip: [8, -84], ln: 24, hd: -12, hF: [44, -14], hB: [-44, 2], fF: [16, -42], fB: [-42, -10] },
    // ---- apanhando: encolhe, o capuz cai para trás (o desenho lê o hd) ----
    chvHitHi: { hip: [-12, -80], ln: -26, hd: -30, hF: [22, -10], hB: [-30, 6], fF: [26, 0], fB: [-34, 0] },
    chvHitMid: { hip: [-14, -66], ln: 40, hd: 24, hF: [10, 34], hB: [-6, 30], fF: [28, 0], fB: [-38, 0] },
    chvHitLow: { hip: [-6, -58], ln: 30, hd: -8, hF: [34, 22], hB: [-30, 12], fF: [16, -14], fB: [-38, 0] },
    // ---- cenas ----
    chvStand: { hip: [0, -86], ln: 0, hd: -4, hF: [14, 50], hB: [-10, 52], fF: [14, 0], fB: [-14, 0] },
    // ajoelhada (Florescer, vitória): um joelho no chão, as palmas abertas sobre a terra
    chvKneel: { hip: [-6, -40], ln: 18, hd: 10, hF: [36, 30], hB: [-4, 34], fF: [26, 0], fB: [-36, -4], glow: 0.5, aux: 4 },
    // a Oferenda: ajoelhada, as duas mãos erguem o medalhão
    chvOffer: { hip: [-6, -42], ln: -4, hd: -18, hF: [16, -50], hB: [8, -50], fF: [26, 0], fB: [-36, -4], glow: 0.8 },
    // a palma aberta da Custódia
    chvWard: { hip: [-6, -82], ln: -6, hd: -4, hF: [46, -24], hB: [-20, 10], fF: [24, 0], fB: [-24, 0], pl: 26, pa: -10, aux: 3, glow: 0.9 },
    // vitória: o medalhão no peito
    chvHeart: { hip: [-6, -40], ln: 10, hd: 16, hF: [8, -14], hB: [4, -10], fF: [26, 0], fB: [-36, -4], glow: 0.3 },
    // abre as palmas (entrada): folha verde e lírio dourado
    chvOpen: { hip: [0, -84], ln: -4, hd: -10, hF: [46, -6], hB: [-42, -6], fF: [16, 0], fB: [-16, 0], pl: 22, pa: -86, glow: 0.6 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'chvCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'chvCrouch'], [4, 'chvRise', 'o'], [20, 'chvFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'chvCrouch'], [4, { p: 'chvRise', ln: -14 }, 'o'], [20, 'chvFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'chvFall'], [14, { p: 'chvFall', hd: 2, fB: [-18, -2] }, 'sine']], blend: 5 },
    // pulo duplo: pisa numa folha no ar e a capa abre em sino num giro leve
    jump2: { k: [[0, { p: 'chvLeafStep', gh: 0.4 }], [6, { p: 'chvApex', rot: 40 }, 'o'], [14, { p: 'chvApex', rot: 300 }, 'sine'], [22, { p: 'chvFall', rot: 360 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'chvLeafStep', gh: 0.4 }], [6, { p: 'chvApex', rot: -40 }, 'o'], [14, { p: 'chvApex', rot: -300 }, 'sine'], [22, { p: 'chvFall', rot: -360 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'chvLand', sq: 0.86 }], [4, { p: 'chvLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'chvDash', gh: 1 }, 'o'], [10, { p: 'chvDash', gh: 0.7 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'chvHop', gh: 0.4 }, 'o'], [12, { p: 'chvHop', gh: 0.2 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'chvAirDash', gh: 1 }], [3, { p: 'chvAirDash', gh: 1 }, 'o'], [11, { p: 'chvAirDash', gh: 0.5 }], [15, { p: 'chvFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'chvAirDashB', gh: 0.8 }], [3, { p: 'chvAirDashB', ln: -26, gh: 0.8 }, 'o'], [11, { p: 'chvAirDashB', gh: 0.4 }], [16, { p: 'chvFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'chvWall', sq: 0.94 }], [4, { p: 'chvWall', sq: 1 }, 'o'], [30, { p: 'chvWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'chvWall'], [2, 'chvWallKick', 'snap'], [8, { p: 'chvApex', rot: -160 }, 'o'], [14, { p: 'chvApex', rot: -320 }], [20, { p: 'chvFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'chvBrake', sq: 0.94 }], [5, { p: 'chvBrake', hip: [-18, -62], sq: 1 }, 'o'], [11, 'chvReady', 'sine'], [16, 'ready', 'sine']], blend: 2 },
    block: { k: [[0, 'chvGuard']], blend: 3 },
    // gestos soltos (camada aditiva sobre a guarda): olhar o medalhão, enrolar um cacho, afagar a Amora, jogar a trança
    'fid.chvMedal': {
      k: [[0, 'ready'], [8, { p: 'ready', hB: [10, -22], hd: 14 }, 'o'], [22, { p: 'ready', hB: [12, -24], hd: 18 }, 'sine'], [34, { p: 'ready', hB: [10, -20], hd: 10 }, 'sine'], [46, 'ready', 'sine']],
      blend: 3,
    },
    'fid.chvCurl': {
      k: [[0, 'ready'], [7, { p: 'ready', hB: [0, -46], hd: 6 }, 'o'], [13, { p: 'ready', hB: [4, -42], hd: 8 }, 'sine'], [19, { p: 'ready', hB: [-2, -46], hd: 6 }, 'sine'], [25, { p: 'ready', hB: [4, -42] }, 'sine'], [38, 'ready', 'sine']],
      blend: 3,
    },
    'fid.chvAmora': {
      k: [[0, 'ready'], [10, { p: 'ready', hip: [-8, -60], ln: 30, hd: 16, hB: [-30, 40] }, 'o'], [22, { p: 'ready', hip: [-8, -60], ln: 30, hd: 18, hB: [-40, 44] }, 'sine'],
        [32, { p: 'ready', hip: [-8, -60], ln: 30, hd: 14, hB: [-26, 42] }, 'sine'], [46, 'ready', 'sine']],
      blend: 3,
    },
    'fid.chvBraid': {
      k: [[0, 'ready'], [6, { p: 'ready', hB: [8, -40], hd: -4 }, 'o'], [10, { p: 'ready', hB: [-26, -34], hd: -12 }, 'snap'], [16, { p: 'ready', hB: [-26, -10], hd: -8 }, 'o'], [28, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: encolhe e o capuz cai para trás um instante; a Amora se esconde na capa (aparelho)
    hitHigh: { k: [[0, { p: 'chvHitHi', hd: -16 }], [3, 'chvHitHi', 'o'], [9, { p: 'chvHitHi', hd: -22 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'chvHitMid', ln: 22 }], [3, 'chvHitMid', 'o'], [9, { p: 'chvHitMid', hd: 18 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'chvHitLow'], [3, { p: 'chvHitLow', hip: [-8, -52], ln: 36 }, 'o'], [9, 'chvHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: vem andando com a Amora ao lado (o aparelho anda a gata), para, e abre as palmas: folha e lírio
    intro: {
      k: [
        [0, { p: 'run', hip: [-160, -84], ln: 6, hF: [16, 30], hB: [-20, 30] }], [10, { p: 'run', hip: [-120, -82], ln: 4, fF: [-10, 0], fB: [22, 0] }, 'sine'],
        [20, { p: 'run', hip: [-80, -84], ln: 4, fF: [24, 0], fB: [-16, 0] }, 'sine'], [30, { p: 'run', hip: [-40, -82], ln: 4, fF: [-8, 0], fB: [22, 0] }, 'sine'],
        [42, { p: 'chvStand', hip: [0, -86] }, 'o'], [58, { p: 'chvStand', hd: 18, hB: [-20, 40] }, 'sine'], [72, 'chvStand', 'sine'],
        [86, { p: 'chvOpen', glow: 0.2 }, 'o'], [100, 'chvOpen', 'sine'], [118, 'chvReady', 'o'], [132, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: ajoelha com o medalhão no peito, a Amora encostada na perna e as treze luas no céu (efeito)
    victory: {
      k: [[0, 'ready'], [12, { p: 'chvStand', hd: -10 }, 'o'], [30, 'chvKneel', 'o'], [44, 'chvHeart', 'o'], [80, { p: 'chvHeart', hd: 22 }, 'sine'], [120, 'chvHeart', 'sine']],
      blend: 4,
    },
  },
};

// reação do rival preso pelas raízes do juramento (vale para o elenco inteiro; só usa poses da biblioteca comum): os pés
// não saem do chão, o tronco puxa para cima e os braços se debatem
Object.assign(GENERIC_ANIMS, {
  chvRooted: {
    k: [[0, { hip: [-2, -74], ln: 10, hd: 8, hF: [24, 8], hB: [-20, 10], fF: [16, 0], fB: [-16, 0] }],
      [8, { hip: [-2, -80], ln: -8, hd: -14, hF: [28, -18], hB: [-26, -12], fF: [16, 0], fB: [-16, 0] }, 'o'],
      [20, { hip: [-2, -76], ln: 8, hd: 6, hF: [22, 6], hB: [-22, 4], fF: [16, 0], fB: [-16, 0] }, 'sine'],
      [40, { hip: [-2, -80], ln: -6, hd: -10, hF: [26, -14], hB: [-26, -8], fF: [16, 0], fB: [-16, 0] }, 'sine']],
    loop: true, len: 40, blend: 2,
  },
  // perdido no anel da Raposa Branca: de costas, a cabeça procura o caminho
  chvLost: {
    k: [[0, { hip: [0, -84], ln: 6, hd: 16, hF: [20, 10], hB: [-20, 14], fF: [14, 0], fB: [-14, 0] }],
      [10, { hip: [0, -84], ln: 2, hd: -14, hF: [16, -6], hB: [-24, 6], fF: [14, 0], fB: [-14, 0] }, 'sine'],
      [20, { hip: [0, -84], ln: 6, hd: 16, hF: [20, 10], hB: [-20, 14], fF: [14, 0], fB: [-14, 0] }, 'sine']],
    loop: true, len: 20, blend: 2,
  },
});

// parada, respira com o peso no pé de trás; a palma da frente sobe e desce devagar, como quem segura uma chama
HOOD_DEF.look.idleFn = (out, t) => {
  const w = Math.sin(t * 1.9);
  out[PX.ln] += w * 1.4;
  out[PX.hd] -= Math.sin(t * 1.9 - 0.7) * 1.8;
  out[PX['hip.0']] -= Math.max(0, Math.sin(t * 0.8)) * 1.6;
  out[PX['hF.1']] += Math.sin(t * 2.6 + 0.4) * 2.2;
  out[PX['hB.1']] += Math.sin(t * 2.2 + 1.7) * 1.6;
  out[PX['fF.1']] -= Math.max(0, Math.sin(t * 0.8 + 1.2)) * 1.4;
};
