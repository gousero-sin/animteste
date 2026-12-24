// Tiamara, a Mãe das Cinco Cabeças (MOTOR 5.0, MoveGo + 3DMatrix). Tiamara nunca domou o Leviatã. Ela o pariu. As cinco
// cabeças saem das costas dela quando alguém levanta a voz, e cada uma puxou um defeito da mãe. Matriarca larga e imponente,
// queixo alto, sem pressa e sem cajado: mãos nuas com garras de coral, coroa de cracas, vestido de escamas aberto dos lados
// com cauda de barbatana. Ficha: docs/3dmatrix/ficha-levi.md.
// A mecânica (a NINHADA) está em src/moves/levi.js; a hidra 3D em src/fx/levi.js e src/fighters/draw-levi-extra.js; pano e
// cabelo em draw-levi-rig.js; desenho em draw-levi.js; perfil de movimento em draw-levi-motion.js.
// O cadastro em CHAR_DEFS é a última linha de src/moves/levi-extra.js.
'use strict';

const LVT_LEG_MAX = 88, LVT_ARM_MAX = 64;
// pé com y perto de 0 fica no chão e o quadril desce até alcançar; os outros só são trazidos para o alcance da perna
function lvtFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || Math.abs(q[f][1]) > 2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, LVT_LEG_MAX * LVT_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.sqrt(dx * dx + dy * dy);
      if (d > LVT_LEG_MAX) q[f] = [q.hip[0] + dx / d * LVT_LEG_MAX, q.hip[1] + dy / d * LVT_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.sqrt(q[h][0] * q[h][0] + q[h][1] * q[h][1]);
    if (d > LVT_ARM_MAX) q[h] = [q[h][0] / d * LVT_ARM_MAX, q[h][1] / d * LVT_ARM_MAX];
  }
  return q;
}
// toda pose declara as mãos (aux: 0 aberta e solta, 1 garra, 2 dedo apontado), o giro e o brilho
function lvtPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = lvtFit(Object.assign({ aux: 0, rot: 0, glow: 0 }, lib[k]));
  return out;
}

const LVT_DEF = {
  id: 'levi',
  name: 'Tiamara, a Mãe das Cinco Cabeças',
  short: 'TIAMARA',
  glyph: '蛟',
  engine: 5,
  desc: 'Cada especial acorda uma das cinco cabeças da hidra. Até três ficam acordadas nas costas dela, e a cada final de combo que acerta a próxima da fila morde junto, vinda de outra profundidade.',
  stats: {
    hp: 980, walkF: 230, walkB: 205, run: 550,
    dashV: 880, dashF: 16, dashInv: [2, 7], bdashV: 820, bdashF: 17, bdashInv: [1, 8],
    jumpV: 1260, jump2V: 1040, jumpX: 290, airAccel: 1950, airMax: 300, jumpPre: 4,
    gravity: 3350, fallMax: 1650, maxJumps: 2, weight: 1.02,
    airDashes: 0, airDashV: 780, airDashF: 14, wallJumpX: 580,
  },
  rig: { scale: 1, lw: 17, tw: 27, hr: 21 },
  look: {
    accent: '#1F8F86', ghost: '#cfeee6', tint: '#0f5f63', glowRGB: '150,240,220',
    smear: 0.6, smearRGB: '190,245,232',
    lvt: {
      ink: '#0B1118', skin: '#8FB7A6', skinDeep: '#57837A', skinHi: '#CDE7D6', lip: '#7A2F3E', lipHi: '#B45460',
      scale: '#12555C', scaleDeep: '#0A2F39', scaleHi: '#2FA79A', belly: '#D9E7C9', trim: '#E9D9A6', trimDeep: '#A98A4C',
      fin: '#E4573D', finDeep: '#8E2B26', finHi: '#FFA07A', coral: '#E4573D', coralHi: '#FFB08E', coralDeep: '#93302A',
      hair: '#16382F', hairDeep: '#0B201D', hairHi: '#4F8F63', gold: '#F2C24B', goldHi: '#FFF0B0', shell: '#D8CDB6', shellDeep: '#8C7F6B',
      tattoo: '#1E6F77', gill: '#A23C46',
    },
    cloth: [],
  },
  poses: lvtPoses({
    // matriarca: peso atrás, queixo alto, uma mão na cintura e a outra aberta à frente, como quem espera explicação
    ready: { hip: [-4, -84], ln: -3, hd: -7, hF: [34, 16], hB: [-10, 34], fF: [20, 0], fB: [-22, 0] },
    guard: { hip: [-10, -78], ln: 4, hd: 4, hF: [26, -26], hB: [30, -8], fF: [22, 0], fB: [-26, 0], aux: 1 },
    run: { hip: [8, -80], ln: 20, hd: -12, hF: [-18, 30], hB: [30, 14], fF: [34, -18], fB: [-40, -26] },
    lvtAlert: { hip: [-6, -80], ln: 8, hd: -6, hF: [36, 2], hB: [-20, 26], fF: [24, 0], fB: [-26, 0], aux: 1 },
    lvtWalkA: { hip: [0, -84], ln: 1, hd: -7, hF: [30, 24], hB: [-14, 34], fF: [26, 0], fB: [-24, -4] },
    lvtWalkB: { hip: [0, -86], ln: 0, hd: -7, hF: [36, 14], hB: [-8, 36], fF: [2, 0], fB: [2, -14] },
    lvtWalkC: { hip: [0, -84], ln: 1, hd: -7, hF: [34, 20], hB: [-12, 34], fF: [-24, -4], fB: [26, 0] },
    lvtWalkD: { hip: [0, -86], ln: 0, hd: -7, hF: [30, 26], hB: [-8, 36], fF: [2, -14], fB: [2, 0] },
    lvtCrouch: { hip: [-4, -54], ln: 22, hd: -8, hF: [28, 24], hB: [-22, 24], fF: [22, 0], fB: [-24, 0] },
    lvtRise: { hip: [0, -92], ln: -4, hd: -14, hF: [22, 40], hB: [-26, 38], fF: [6, -10], fB: [-14, -26] },
    lvtApex: { hip: [0, -92], ln: 8, hd: 2, hF: [46, 6], hB: [-44, 4], fF: [22, -40], fB: [-16, -28] },
    lvtFall: { hip: [0, -92], ln: 4, hd: 12, hF: [50, -8], hB: [-48, -12], fF: [12, -12], fB: [-14, -24] },
    lvtLand: { hip: [0, -56], ln: 20, hd: -4, hF: [40, 16], hB: [-34, 18], fF: [26, 0], fB: [-26, 0] },
    lvtBrake: { hip: [-16, -76], ln: -14, hd: 6, hF: [40, -6], hB: [-22, 14], fF: [32, 0], fB: [-26, 0] },
    lvtDash: { hip: [16, -68], ln: 30, hd: -18, hF: [24, 24], hB: [-40, 18], fF: [38, -4], fB: [-54, -20], aux: 1 },
    lvtHop: { hip: [-14, -80], ln: -14, hd: 4, hF: [38, -4], hB: [16, 14], fF: [28, -18], fB: [-20, -10], aux: 1 },
    lvtWall: { hip: [-12, -90], ln: -8, hd: 10, hF: [28, 4], hB: [-32, -22], fF: [8, -34], fB: [-24, -20] },
    lvtHitHi: { hip: [-12, -78], ln: -24, hd: -28, hF: [36, 6], hB: [-36, -4], fF: [22, 0], fB: [-28, 0] },
    lvtHitMid: { hip: [-18, -76], ln: 34, hd: 20, hF: [26, 34], hB: [4, 38], fF: [18, 0], fB: [-32, 0] },
    lvtHitLow: { hip: [-6, -62], ln: 28, hd: -10, hF: [38, 14], hB: [-26, 16], fF: [-8, 0], fB: [-36, 0] },
    // cenas
    lvtSea: { hip: [0, -30], ln: 10, hd: 20, hF: [26, 36], hB: [-24, 36], fF: [20, 20], fB: [-20, 20] },
    lvtHush: { hip: [-4, -84], ln: -2, hd: -4, hF: [18, -44], hB: [-10, 34], fF: [20, 0], fB: [-22, 0], aux: 2 },
    lvtPet: { hip: [-6, -84], ln: -8, hd: -12, hF: [30, 18], hB: [-34, -46], fF: [18, 0], fB: [-24, 0] },
    lvtCount: { hip: [-4, -84], ln: 0, hd: -2, hF: [36, -20], hB: [-10, 34], fF: [20, 0], fB: [-22, 0], aux: 2 },
    lvtHair: { hip: [-6, -84], ln: -4, hd: -14, hF: [4, -50], hB: [-12, 34], fF: [22, 0], fB: [-22, 0] },
    lvtOpen: { hip: [-2, -86], ln: -10, hd: -14, hF: [54, -22], hB: [-54, -22], fF: [22, 0], fB: [-24, 0], aux: 1 },
    lvtThrone: { hip: [-10, -58], ln: -10, hd: -8, hF: [34, 22], hB: [-30, 20], fF: [30, 0], fB: [16, 0] },
    lvtSad: { hip: [-6, -78], ln: 18, hd: 24, hF: [18, 40], hB: [-8, 42], fF: [14, 0], fB: [-20, 0] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'lvtCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'lvtCrouch'], [4, 'lvtRise', 'o'], [19, 'lvtApex', 'sine'], [27, 'lvtFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'lvtCrouch'], [4, { p: 'lvtRise', ln: -14 }, 'o'], [19, { p: 'lvtApex', ln: -6 }, 'sine'], [27, 'lvtFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'lvtFall'], [14, { p: 'lvtFall', hF: [54, -20], hB: [-52, -22] }, 'sine']], blend: 5 },
    land: { k: [[0, { p: 'lvtLand', sq: 0.92 }], [3, { p: 'lvtLand', sq: 1 }, 'o'], [11, 'ready', 'sine']], blend: 1 },
    walk: { k: [[0, 'lvtWalkA'], [9, 'lvtWalkB', 'sine'], [18, 'lvtWalkC', 'sine'], [27, 'lvtWalkD', 'sine'], [36, 'lvtWalkA', 'sine']], loop: true, len: 36, blend: 5 },
    dash: { k: [[0, 'ready'], [3, { p: 'lvtDash', gh: 0.7 }, 'o'], [11, { p: 'lvtDash', gh: 0.5 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'lvtHop', gh: 0.4 }, 'o'], [12, { p: 'lvtHop', gh: 0.2 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'lvtFall', gh: 0.6 }], [14, { p: 'lvtFall', gh: 0 }, 'sine']], blend: 2 },
    airdashB: { k: [[0, { p: 'lvtHop', gh: 0.6 }], [14, { p: 'lvtFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'lvtWall', sq: 0.95 }], [4, { p: 'lvtWall', sq: 1 }, 'o'], [30, { p: 'lvtWall', hd: 16 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'lvtWall'], [2, { p: 'lvtDash', ln: 24 }, 'snap'], [9, 'lvtApex', 'o'], [18, 'lvtFall', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'lvtBrake', sq: 0.96 }], [5, { p: 'lvtBrake', hip: [-18, -72], sq: 1 }, 'o'], [10, 'lvtAlert', 'sine'], [15, 'ready', 'sine']], blend: 2 },
    // gestos: pede silêncio às cabeças; conta até três no dedo; joga o cabelo; coça o queixo de uma delas
    'fid.lvtHush': { k: [[0, 'ready'], [12, 'lvtHush', 'o'], [34, { p: 'lvtHush', hd: -8 }, 'sine'], [48, 'ready', 'sine']], blend: 3 },
    'fid.lvtCount': { k: [[0, 'ready'], [10, 'lvtCount', 'o'], [18, { p: 'lvtCount', hF: [40, -26] }, 'snap'], [26, { p: 'lvtCount', hF: [36, -18] }, 'sine'], [32, { p: 'lvtCount', hF: [42, -28] }, 'snap'], [50, 'ready', 'sine']], blend: 3 },
    'fid.lvtHair': { k: [[0, 'ready'], [12, 'lvtHair', 'o'], [20, { p: 'lvtHair', hF: [-22, -44], hd: -22 }, 'snap'], [32, { p: 'lvtHair', hF: [-28, -20], hd: -10 }, 'sine'], [46, 'ready', 'sine']], blend: 3 },
    'fid.lvtPet': { k: [[0, 'ready'], [14, 'lvtPet', 'o'], [24, { p: 'lvtPet', hB: [-38, -38] }, 'sine'], [34, 'lvtPet', 'sine'], [44, { p: 'lvtPet', hB: [-38, -38] }, 'sine'], [60, 'ready', 'sine']], blend: 4 },
    hitHigh: { k: [[0, { p: 'lvtHitHi', hd: -14 }], [3, 'lvtHitHi', 'o'], [9, { p: 'lvtHitHi', hd: -20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'lvtHitMid', ln: 20 }], [3, 'lvtHitMid', 'o'], [9, { p: 'lvtHitMid', hd: 14 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'lvtHitLow'], [3, { p: 'lvtHitLow', hip: [-8, -58], ln: 34 }, 'o'], [9, 'lvtHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: sobe de dentro de uma poça, de costas retas; as cinco acordam ao mesmo tempo e ela manda calar
    intro: {
      k: [[0, 'lvtSea'], [30, { p: 'lvtSea', hip: [0, -46], hd: 12 }, 'sine'], [56, { p: 'lvtCrouch', hip: [0, -70], ln: 6, hd: -2 }, 'sine'], [70, 'lvtOpen', 'o'], [96, { p: 'lvtOpen', hd: -10 }, 'sine'],
        [108, 'lvtHush', 'snap'], [132, { p: 'lvtHush', hd: -8 }, 'sine'], [148, 'ready', 'sine']],
      blend: 1,
    },
    // vitória: senta no próprio pescoço da hidra como num trono e faz carinho num focinho
    victory: {
      k: [[0, 'ready'], [14, 'lvtOpen', 'o'], [34, { p: 'lvtOpen', hd: -18, glow: 0.4 }, 'sine'], [50, 'lvtThrone', 'o'], [66, { p: 'lvtThrone', hB: [-34, -34], hd: -12 }, 'sine'], [82, { p: 'lvtThrone', hB: [-40, -26], hd: -10 }, 'sine'],
        [98, { p: 'lvtThrone', hB: [-34, -34], hd: -12 }, 'sine'], [120, { p: 'lvtThrone', hB: [-40, -26], hd: -10 }, 'sine']],
      blend: 3,
    },
    timeLose: { k: [[0, 'ready'], [26, 'lvtSad', 'sine'], [60, { p: 'lvtSad', hd: 30 }, 'sine']], blend: 4 },
  },
};

// parada: respira fundo e devagar; a mão da frente abre e fecha como quem conta até dez
LVT_DEF.look.idleFn = (out, t) => {
  const b = Math.sin(t * 1.35);
  out[PX['hip.1']] += b * 1.8; out[PX.ln] += b * 0.8; out[PX.hd] -= b * 1.4;
  out[PX['hF.0']] += Math.sin(t * 0.9) * 2.2; out[PX['hF.1']] += b * 2.6;
  out[PX['hB.1']] += b * 1.4;
};
