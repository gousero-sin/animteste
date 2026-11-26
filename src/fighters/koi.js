// The Ocean Dawn — Koi, a Carpa que Sobe a Cachoeira (MOTOR 4.5). A carpa da lenda, que nada contra a correnteza até
// virar dragão. Porte médio, torso nu pintado de escamas kohaku nos ombros e nas costas (branco com manchas vermelhas e
// um toque de preto), calça larga presa na canela, mangas soltas dos ombros e a faixa da cintura em forma de nadadeiras
// (três tiras de pano com física), o cabelo num rabo alto que lembra uma cauda e a mancha vermelha tancho na testa.
// Duas carpas d'água (uma clara, uma escura) nadam em volta dele; na forma Dragão nasce o corpo d'água atrás.
// Mecânica (moves/koi.js): a SUBIDA — ele fica mais forte enquanto insiste em avançar e perde a forma quando cede.
// Desenho em draw-koi.js e draw-koi-rig.js; perfil de movimento em draw-koi-motion.js; efeitos em fx/koi*.js; sons em
// audio/sfx-koi.js. O cadastro em CHAR_DEFS acontece no fim de moves/koi-combos.js, com o kit inteiro pronto.
'use strict';

// limites de membro (o corpo em cadeia gira membro esticado demais em pausas longas)
const KOI_LEG_MAX = 86, KOI_ARM_MAX = 62;
function koiFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, KOI_LEG_MAX * KOI_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > KOI_LEG_MAX) q[f] = [q.hip[0] + dx / d * KOI_LEG_MAX, q.hip[1] + dy / d * KOI_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > KOI_ARM_MAX) q[h] = [q[h][0] / d * KOI_ARM_MAX, q[h][1] / d * KOI_ARM_MAX];
  }
  return q;
}
// toda pose declara brilho (glow), giro (rot), leque das nadadeiras (aux) e o arco d'água (pl/pa): senão o ajuste de uma
// chave vaza para as seguintes
function koiPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = koiFit(Object.assign({ glow: 0, rot: 0, aux: 0, pl: 0, pa: 0 }, lib[k]));
  return out;
}

const KOI_DEF = {
  id: 'koi',
  name: 'Koi, a Carpa que Sobe a Cachoeira',
  short: 'KOI',
  glyph: '鯉',
  engine: 4.5,
  desc: 'Nunca recua: avançar e acertar faz a Subida crescer, de Carpa a Carpa Dourada e ao Dragão. Andar para trás, recuar e ir ao chão o fazem descer.',
  stats: {
    hp: 950, walkF: 285, walkB: 245, run: 660,
    dashV: 1040, dashF: 14, dashInv: [2, 8], bdashV: 900, bdashF: 15, bdashInv: [1, 9],
    jumpV: 1320, jump2V: 1060, jumpX: 340, airAccel: 2500, airMax: 380, jumpPre: 3,
    gravity: 3300, fallMax: 1500, maxJumps: 2, weight: 0.95,
    airDashes: 1, airDashV: 1000, airDashF: 14, wallJumpX: 650,
  },
  rig: { scale: 1, lw: 13, tw: 16, hr: 20, weapon: 'sigil' },
  look: {
    accent: '#d8402c', ghost: '#9fd6ec', tint: '#5fb6d9', glowRGB: '242,182,60',
    smear: 1.1, smearRGB: '95,182,217',
    koi: { white: '#f4f1ea', red: '#d8402c', redDeep: '#9e2618', black: '#141416', water: '#5fb6d9', waterHi: '#d6f1fb', waterDeep: '#2a6f93', gold: '#f2b63c', goldHi: '#ffe39a' },
    skin: { base: '#c99a74', shade: '#9c7053', hi: '#e2b896', line: '#2a1810' },
    pants: { base: '#252b3e', shade: '#171b28', hi: '#3d4664', line: '#0b0c12', cord: '#d8402c' },
    // três tiras de pano leves: as duas mangas soltas dos ombros e a faixa da cintura em forma de nadadeira. O pano é a
    // física; o desenho em forma de nadadeira (raios, borda translúcida, mancha kohaku) é do draw-koi.js
    cloth: [
      { type: 'strip', koi: 'sleeveB', bone: ['sh', 'eB'], at: 0.3, cols: 3, rows: 6, w: 40, len: 82, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 150, lift: 0.4, flare: 1.7, grav: 500, layer: 'back', seed: 31 },
      { type: 'strip', koi: 'sash', bone: ['hip', 'neck'], at: 0.1, cols: 3, rows: 7, w: 44, len: 116, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 240, lift: 0.45, flare: 2.2, grav: 430, layer: 'back', seed: 37 },
      { type: 'strip', koi: 'sleeveF', bone: ['sh', 'eF'], at: 0.3, cols: 3, rows: 6, w: 40, len: 82, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 150, lift: 0.4, flare: 1.7, grav: 500, layer: 'front', seed: 43 },
    ],
  },
  poses: koiPoses({
    // peso na ponta dos pés, sempre inclinado para a frente; a mão da frente baixa e aberta como nadadeira
    ready: { hip: [6, -76], ln: 16, hd: -10, hF: [34, 4], hB: [12, 20], fF: [36, 0], fB: [-34, -5] },
    guard: { hip: [-2, -72], ln: 8, hd: -2, hF: [28, -26], hB: [20, -6], fF: [36, 0], fB: [-36, 0] },
    // corre como quem nada: os braços para trás, o corpo deitado
    run: { hip: [14, -74], ln: 32, hd: -18, hF: [-26, 22], hB: [-40, 4], fF: [26, 0], fB: [-30, -12] },
    // ---- posturas de cada forma (o perfil 4.5 mistura sobre a guarda conforme a forma) ----
    koiReady: { hip: [6, -76], ln: 18, hd: -12, hF: [36, 8], hB: [10, 24], fF: [36, 0], fB: [-34, -6] },
    // Carpa Dourada: o peito aberto, os braços como nadadeiras peitorais
    koiGold: { hip: [4, -80], ln: 4, hd: -14, hF: [44, -4], hB: [-34, -6], fF: [38, 0], fB: [-36, -4], glow: 0.4, aux: 0.6 },
    // Dragão: braços como garras, baixo e largo
    koiDragon: { hip: [6, -68], ln: 26, hd: -16, hF: [46, -24], hB: [30, -34], fF: [42, 0], fB: [-42, -6], glow: 0.8, aux: 1 },
    // recuando: encolhido (quem vê sabe que ele está perdendo)
    koiShrink: { hip: [-10, -66], ln: 2, hd: 10, hF: [18, -12], hB: [12, 2], fF: [30, 0], fB: [-30, 0] },
    koiAlert: { hip: [4, -70], ln: 20, hd: -12, hF: [38, -18], hB: [16, -6], fF: [38, 0], fB: [-36, -6], aux: 0.4 },
    // ---- locomoção ----
    koiCrouch: { hip: [0, -50], ln: 26, hd: -10, hF: [30, 26], hB: [-20, 30], fF: [32, 0], fB: [-32, 0] },
    // sobe como quem sai da água: os braços para cima, juntos
    koiRise: { hip: [0, -92], ln: 4, hd: -14, hF: [20, -50], hB: [-6, -48], fF: [18, -34], fB: [-12, -14] },
    // o alto do salto: o corpo em arco, como a carpa no ar
    koiApex: { hip: [0, -90], ln: 22, hd: 6, hF: [30, 6], hB: [-24, 4], fF: [20, -46], fB: [-4, -40] },
    koiFall: { hip: [0, -90], ln: 14, hd: -6, hF: [40, -16], hB: [-36, -10], fF: [22, -16], fB: [-20, -6] },
    koiTuck: { hip: [0, -88], ln: 24, hd: 8, hF: [24, 14], hB: [12, 20], fF: [24, -48], fB: [2, -40] },
    koiLand: { hip: [4, -50], ln: 30, hd: -10, hF: [38, 26], hB: [-34, 18], fF: [34, 0], fB: [-36, 0] },
    koiBrake: { hip: [-14, -62], ln: -14, hd: 8, hF: [42, -10], hB: [-38, 4], fF: [50, 0], fB: [-24, 0], aux: 0.5 },
    // dash: mergulho de golfinho, os dois braços na frente
    koiDash: { hip: [16, -60], ln: 46, hd: -22, hF: [46, -6], hB: [40, 6], fF: [40, 0], fB: [-56, -14] },
    koiHop: { hip: [-12, -86], ln: -10, hd: 2, hF: [30, -4], hB: [-24, 10], fF: [22, -22], fB: [-26, -30] },
    koiAirDash: { hip: [0, -88], ln: 56, hd: -28, hF: [48, -10], hB: [42, 0], fF: [-20, -40], fB: [-46, -30] },
    koiWall: { hip: [-14, -74], ln: -8, hd: 6, hF: [30, 4], hB: [-30, -24], fF: [12, -34], fB: [-34, -8] },
    koiWallKick: { hip: [8, -86], ln: 34, hd: -14, hF: [-24, 14], hB: [-40, 4], fF: [16, -44], fB: [-44, -10] },
    // ---- apanhando: a cabeça vai primeiro, o rabo de cabelo vem atrás ----
    koiHitHi: { hip: [-10, -80], ln: -24, hd: -30, hF: [30, 22], hB: [-40, 2], fF: [30, 0], fB: [-36, 0], aux: 0.6 },
    koiHitMid: { hip: [-14, -66], ln: 42, hd: 22, hF: [12, 42], hB: [-12, 40], fF: [30, 0], fB: [-40, 0], aux: 0.6 },
    koiHitLow: { hip: [-6, -58], ln: 32, hd: -10, hF: [40, 20], hB: [-34, 10], fF: [16, -14], fB: [-40, 0], aux: 0.4 },
    // ---- cenas ----
    koiStand: { hip: [0, -86], ln: 4, hd: -4, hF: [12, 56], hB: [-10, 56], fF: [14, 0], fB: [-14, 0] },
    // o salto da carpa: corpo em arco, cabeça na frente
    koiLeap: { hip: [0, -90], ln: 40, hd: -20, hF: [40, -30], hB: [30, -20], fF: [-30, -44], fB: [-44, -30], aux: 1 },
    koiDive: { hip: [0, -86], ln: 76, hd: -30, hF: [52, -20], hB: [46, -10], fF: [-56, -46], fB: [-68, -34], aux: 0.7 },
    // punho na palma (vitória e entrada)
    koiBow: { hip: [0, -84], ln: 14, hd: 12, hF: [24, -16], hB: [20, -14], fF: [14, 0], fB: [-14, 0] },
    // o Dragão que sobe (vitória): os braços abertos para o alto
    koiAscend: { hip: [0, -92], ln: -10, hd: -24, hF: [30, -56], hB: [-28, -52], fF: [16, 0], fB: [-16, 0], glow: 1, aux: 1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'koiCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'koiCrouch'], [4, 'koiRise', 'o'], [20, 'koiFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'koiCrouch'], [4, { p: 'koiRise', ln: -12 }, 'o'], [20, 'koiFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'koiFall'], [14, { p: 'koiFall', hd: 4, fB: [-20, -2] }, 'sine']], blend: 5 },
    // segundo pulo: a carpa vira no ar, o corpo em arco (meia volta para trás e assenta)
    jump2: { k: [[0, { p: 'koiApex', gh: 0.4 }], [5, { p: 'koiLeap', rot: 120 }, 'i2'], [11, { p: 'koiTuck', rot: 300 }, 'o2'], [18, { p: 'koiFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'koiApex', gh: 0.4 }], [5, { p: 'koiLeap', rot: -120 }, 'i2'], [11, { p: 'koiTuck', rot: -300 }, 'o2'], [18, { p: 'koiFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'koiLand', sq: 0.84 }], [4, { p: 'koiLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'koiDash', gh: 1, aux: 0.8 }, 'o'], [10, { p: 'koiDash', gh: 0.7 }], [14, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'koiHop', gh: 0.5 }, 'o'], [11, { p: 'koiShrink', gh: 0.2 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'koiAirDash', gh: 1 }], [3, { p: 'koiAirDash', gh: 1, aux: 1 }, 'o'], [11, { p: 'koiAirDash', gh: 0.5 }], [15, { p: 'koiFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'koiWall', sq: 0.94 }], [4, { p: 'koiWall', sq: 1 }, 'o'], [30, { p: 'koiWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'koiWall'], [2, 'koiWallKick', 'snap'], [6, { p: 'koiTuck', rot: -140 }, 'o'], [12, { p: 'koiTuck', rot: -330 }], [18, { p: 'koiFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'koiBrake', sq: 0.94 }], [5, { p: 'koiBrake', hip: [-18, -58], sq: 1 }, 'o'], [10, { p: 'koiReady' }, 'sine'], [16, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda): sacudir a água da manga e afagar a carpa clara que passa pela mão
    'fid.koiFlick': {
      k: [[0, 'ready'], [5, { p: 'ready', hF: [20, -30], aux: 0.6 }, 'o'], [8, { p: 'ready', hF: [44, 10], aux: 1 }, 'snap'], [11, { p: 'ready', hF: [24, -20] }, 'o'],
        [14, { p: 'ready', hF: [46, 12], aux: 1 }, 'snap'], [18, { p: 'ready', hF: [30, 0], aux: 0.3 }, 'o'], [30, 'ready', 'sine']],
      blend: 3,
    },
    'fid.koiCarp': {
      k: [[0, 'ready'], [8, { p: 'ready', hF: [44, -10], hd: -4 }, 'o'], [16, { p: 'ready', hF: [48, -16], hd: 4 }, 'sine'], [24, { p: 'ready', hF: [30, -20], hd: 8, ln: 10 }, 'sine'],
        [32, { p: 'ready', hF: [20, -8], hd: 2 }, 'sine'], [42, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: a cabeça vai primeiro, o rabo de cabelo e as mangas chicoteiam (draw-koi-rig.js)
    hitHigh: { k: [[0, { p: 'koiHitHi', hd: -14 }], [3, { p: 'koiHitHi' }, 'o'], [9, { p: 'koiHitHi', hd: -20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'koiHitMid', ln: 24 }], [3, 'koiHitMid', 'o'], [9, { p: 'koiHitMid', hd: 16 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'koiHitLow'], [3, { p: 'koiHitLow', hip: [-8, -52], ln: 38 }, 'o'], [9, 'koiHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: salta de baixo como a carpa que pula a queda-d'água, cai de pé, sacode as mangas e faz o cumprimento
    intro: {
      k: [
        [0, { p: 'koiCrouch', hip: [-170, -30], ln: 60, vis: 0.2 }], [10, { p: 'koiLeap', hip: [-150, -120], rot: -50, vis: 1, gh: 1 }, 'o'],
        [24, { p: 'koiLeap', hip: [-80, -300], rot: 0, gh: 1, aux: 1 }, 'sine'], [36, { p: 'koiDive', hip: [-24, -170], rot: 50, gh: 0.8 }, 'sine'],
        [44, { p: 'koiLand', sq: 0.8, rot: 0, gh: 0.4 }, 'snap'], [52, { p: 'koiLand', sq: 1, gh: 0 }, 'o'],
        [64, { p: 'koiStand', hF: [40, 6], aux: 1 }, 'sine'], [68, { p: 'koiStand', hF: [20, -24] }, 'snap'], [72, { p: 'koiStand', hF: [44, 12], aux: 1 }, 'snap'],
        [84, 'koiBow', 'o'], [106, { p: 'koiBow', hd: 16 }, 'sine'], [120, 'koiReady', 'o'], [132, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: o Dragão sobe (os braços abertos para o alto, as carpas em volta) e ele termina no cumprimento
    victory: {
      k: [[0, 'ready'], [10, 'koiCrouch', 'o'], [24, 'koiAscend', 'o'], [44, { p: 'koiAscend', hd: -30, hF: [34, -60] }, 'sine'], [60, 'koiAscend', 'sine'],
        [74, 'koiBow', 'o'], [100, { p: 'koiBow', hd: 18 }, 'sine']],
      blend: 4,
    },
  },
};

// reações do rival nos combos do Koi (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // levado para cima dentro do jato d'água: o corpo reto, os braços se debatendo para o alto
  koiSwept: {
    k: [[0, { p: 'flyBack', rot: 0, ln: -6, hd: -16, hF: [24, -52], hB: [-14, -48] }], [7, { p: 'flyBack', rot: 0, ln: 8, hd: -8, hF: [36, -36], hB: [-24, -56] }, 'sine'],
      [14, { p: 'flyBack', rot: 0, ln: -6, hd: -16, hF: [24, -52], hB: [-14, -48] }, 'sine']],
    loop: true, len: 14, blend: 2,
  },
  // preso deitado no fundo (o Koi de pé em cima dele)
  koiPinned: { k: [[0, { p: 'lie', sq: 0.9 }], [4, { p: 'lie', sq: 1 }, 'o'], [12, { p: 'lie', hd: -10 }, 'sine']], blend: 2 },
});

// parado na corrente: o corpo ondula como peixe parado contra a água (tronco, cabeça e mãos em fases diferentes) e o
// calcanhar de trás sobe e desce
KOI_DEF.look.idleFn = (out, t) => {
  const w = Math.sin(t * 2.3);
  out[PX.ln] += w * 2.2;
  out[PX.hd] -= Math.sin(t * 2.3 - 0.9) * 2.6;
  out[PX['hip.0']] += Math.sin(t * 2.3 + 0.7) * 1.6;
  out[PX['hF.1']] += Math.sin(t * 4.6 + 0.4) * 2.8;
  out[PX['hF.0']] += Math.cos(t * 2.3) * 1.8;
  out[PX['hB.1']] += Math.sin(t * 4.6 + 2) * 2;
  out[PX['fB.1']] -= Math.max(0, Math.sin(t * 1.15)) * 2.4;
};
