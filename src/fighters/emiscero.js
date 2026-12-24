// Emiscero, o Olho do Furacão (motor 5.0 + 3DMatrix). Ele não chama a tempestade: é a parte calma do meio, e tudo em volta
// é o que ele deixou de sentir. Colosso sereno de ombros largos, tronco nu com uma espiral de cicatriz clara que gira
// devagar em volta do OLHO ABERTO NO PEITO; saiote de tiras pesadas de couro e bronze que sopram para o lado do furacão;
// manto de nuvem num ombro só; cabelo branco comprido e barba curta. Luta de palmas em círculo: mão aberta, passo que
// contorna, golpe sem pressa. O rosto não muda; quem se mexe é o ar.
// Mecânica (o furacão, as pedras em órbita, o vento, a volta): moves/emiscero.js. Especiais, supremo e IA:
// moves/emiscero-special.js. Direções e etapa 2: moves/emiscero-plus.js. Combos: moves/emiscero-combos.js.
// Corpo: draw-emiscero*.js. O furacão 3D: fx/emiscero.js. Sons: audio/sfx-emiscero.js. Ficha: docs/3dmatrix/ficha-emiscero.md.
'use strict';

// limites de membro (pernas: coxa + canela da pose; braços: o alcance do ombro)
const EMS_LEG_MAX = 90, EMS_ARM_MAX = 66;
function emsFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, EMS_LEG_MAX * EMS_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > EMS_LEG_MAX) q[f] = [q.hip[0] + dx / d * EMS_LEG_MAX, q.hip[1] + dy / d * EMS_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > EMS_ARM_MAX) q[h] = [q[h][0] / d * EMS_ARM_MAX, q[h][1] / d * EMS_ARM_MAX];
  }
  return q;
}
// canais próprios: glow = a cicatriz e os olhos clareiam; aux = o olho do peito abre além do normal (0 a 1); zap = a mão
// fecha (0 palma aberta, 1 punho). Toda pose declara os três e o giro: nenhum canal vaza de uma pose para a seguinte
function emsPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = emsFit(Object.assign({ glow: 0, zap: 0, aux: 0, rot: 0 }, lib[k]));
  return out;
}

const EMS_DEF = {
  id: 'emiscero',
  name: 'Emiscero, o Olho do Furacão',
  short: 'EMISCERO',
  glyph: '霆',
  engine: 5,
  desc: 'A parte calma do meio da tempestade. Solta um furacão de verdade no palco, faz ele crescer a cada golpe e manda as pedras em órbita, por trás e pela frente, trabalharem por ele.',
  stats: {
    hp: 1040, walkF: 228, walkB: 200, run: 560,
    dashV: 930, dashF: 16, dashInv: [2, 8], bdashV: 830, bdashF: 17, bdashInv: [1, 9],
    jumpV: 1320, jump2V: 1120, jumpX: 300, airAccel: 1950, airMax: 315, jumpPre: 4,
    gravity: 3400, fallMax: 1650, maxJumps: 2, weight: 1.12,
    airDashes: 1, airDashV: 780, airDashF: 14, wallJumpX: 560,
  },
  rig: { scale: 1.07, lw: 18, tw: 28, hr: 20 },
  look: {
    accent: '#dce9f2', ghost: '#dce9f2', tint: '#3a4a5c', glowRGB: '127,212,255',
    smear: 0.7, smearRGB: '220,233,242',
    bloodless: '#7fd4ff',   // sangue de luz: o impacto solta claridade, não sangue, e o nocaute não deixa poça
    ems: {
      ink: '#0b1016', skin: '#5e7c93', skinDeep: '#3e566a', skinHi: '#86a5ba', scar: '#dce9f2', light: '#7fd4ff',
      bronze: '#b07a3c', bronzeHi: '#dcab66', bronzeDeep: '#6d4620', leather: '#4a3226', leatherHi: '#735040', leatherDeep: '#2c1d17',
      cloud: '#3b4a60', cloudDeep: '#26303f', cloudHi: '#66799a', hair: '#eef4f7', hairDeep: '#a9bccb', hairMid: '#cfdde6',
      wind: '#dce9f2', bolt: '#ffe9a8', iris: '#f0c65a', eyeWhite: '#f3f7f8', rope: '#8a6a48',
    },
    cloth: [],   // o manto, o cabelo e o saiote são um aparelho próprio (draw-emiscero-rig.js)
  },
  poses: emsPoses({
    // a guarda: base larga, a palma da frente à altura do peito, a de trás no ventre; a cabeça um pouco baixa
    ready: { hip: [-4, -82], ln: 1, hd: 5, hF: [52, 10], hB: [20, 40], fF: [42, 0], fB: [-42, 0] },
    guard: { hip: [-8, -78], ln: -2, hd: 10, hF: [34, -28], hB: [30, -6], fF: [38, 0], fB: [-44, 0] },
    run: { hip: [12, -80], ln: 24, hd: -10, hF: [26, 20], hB: [-34, 22], fF: [32, 0], fB: [-36, -10] },
    emsAlert: { hip: [-8, -76], ln: 6, hd: 2, hF: [48, -14], hB: [26, 20], fF: [46, 0], fB: [-46, 0], glow: 0.3 },
    // ---- locomoção ----
    emsCrouch: { hip: [-2, -58], ln: 18, hd: -4, hF: [34, 24], hB: [-14, 30], fF: [40, 0], fB: [-40, 0] },
    emsRise: { hip: [0, -94], ln: 0, hd: -8, hF: [26, 28], hB: [-28, 26], fF: [16, -22], fB: [-14, -6] },
    emsApex: { hip: [0, -92], ln: 6, hd: 4, hF: [42, -8], hB: [-38, -4], fF: [24, -34], fB: [-14, -24] },
    emsFall: { hip: [0, -92], ln: 4, hd: 8, hF: [42, -26], hB: [-40, -22], fF: [22, -12], fB: [-20, -4] },
    emsLand: { hip: [2, -58], ln: 20, hd: 0, hF: [44, 20], hB: [-30, 24], fF: [44, 0], fB: [-44, 0] },
    emsBrake: { hip: [-18, -64], ln: -12, hd: 10, hF: [48, -2], hB: [-26, 4], fF: [56, 0], fB: [-24, 0] },
    emsDash: { hip: [16, -70], ln: 32, hd: -14, hF: [-20, 34], hB: [-44, 20], fF: [46, 0], fB: [-56, -10], glow: 0.4 },
    emsHop: { hip: [-14, -86], ln: -10, hd: 8, hF: [40, -8], hB: [12, 20], fF: [22, -20], fB: [-26, -26] },
    emsAirDash: { hip: [0, -90], ln: 36, hd: -16, hF: [-24, 30], hB: [-46, 14], fF: [-6, -34], fB: [-38, -22], glow: 0.5 },
    emsWall: { hip: [-14, -78], ln: -6, hd: 8, hF: [32, -4], hB: [-30, -26], fF: [12, -34], fB: [-34, -8] },
    emsWallKick: { hip: [8, -88], ln: 30, hd: -12, hF: [-20, 12], hB: [-40, 2], fF: [16, -42], fB: [-44, -10], glow: 0.3 },
    // ---- apanhando: o corpo cede, o rosto não ----
    emsHitHi: { hip: [-10, -82], ln: -20, hd: -16, hF: [30, 20], hB: [-34, 14], fF: [36, 0], fB: [-42, 0], aux: 0.5 },
    emsHitMid: { hip: [-14, -70], ln: 30, hd: 16, hF: [18, 40], hB: [-6, 40], fF: [34, 0], fB: [-44, 0], aux: 0.6 },
    emsHitLow: { hip: [-6, -62], ln: 24, hd: -4, hF: [40, 22], hB: [-28, 20], fF: [18, -12], fB: [-42, 0] },
    // ---- cenas ----
    emsAsleep: { hip: [0, -92], ln: 8, hd: 22, hF: [14, 58], hB: [2, 60], fF: [12, -4], fB: [-10, 0] },          // flutua de cabeça baixa
    emsArms: { hip: [0, -86], ln: -4, hd: -8, hF: [58, -18], hB: [-56, -16], fF: [32, 0], fB: [-32, 0], glow: 0.8, aux: 1 },
    emsPray: { hip: [-2, -84], ln: 2, hd: 10, hF: [30, 2], hB: [28, 8], fF: [34, 0], fB: [-36, 0], glow: 0.3 },
    emsBack: { hip: [0, -88], ln: 2, hd: 12, hF: [-10, 44], hB: [-20, 40], fF: [16, 0], fB: [-18, 0] },            // as mãos nas costas
    emsLook: { hip: [0, -88], ln: -2, hd: -14, hF: [20, 46], hB: [-12, 50], fF: [18, 0], fB: [-20, 0], glow: 0.4 },
    emsKneel: { hip: [4, -46], ln: 30, hd: 26, hF: [34, 44], hB: [18, 48], fF: [34, 0], fB: [-36, 0] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'emsCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'emsCrouch'], [4, 'emsRise', 'o'], [14, 'emsApex', 'sine'], [24, 'emsFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'emsCrouch'], [4, { p: 'emsRise', ln: -12 }, 'o'], [22, 'emsFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'emsFall'], [14, { p: 'emsFall', hd: 12, fB: [-18, 0], hF: [46, -32], hB: [-44, -28] }, 'sine']], blend: 5 },
    land: { k: [[0, { p: 'emsLand', sq: 0.87 }], [4, { p: 'emsLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'emsDash', gh: 0.8 }, 'o'], [10, { p: 'emsDash', gh: 0.5 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'emsHop', gh: 0.5 }, 'o'], [11, { p: 'emsHop', gh: 0.2 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'emsAirDash', gh: 0.9 }], [11, { p: 'emsAirDash', gh: 0.5 }], [15, { p: 'emsFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'emsHop', gh: 0.8 }], [3, { p: 'emsHop', ln: -24, gh: 0.8 }, 'o'], [11, { p: 'emsHop', gh: 0.4 }], [15, { p: 'emsFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'emsWall', sq: 0.94 }], [4, { p: 'emsWall', sq: 1 }, 'o'], [30, { p: 'emsWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'emsWall'], [2, 'emsWallKick', 'snap'], [8, { p: 'emsFall', ln: 14 }, 'o'], [18, 'emsFall', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'emsBrake', sq: 0.94 }], [5, { p: 'emsBrake', hip: [-20, -60], sq: 1 }, 'o'], [16, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva): a palma mede o vento; a mão toca o olho do peito e ele pisca; olha o próprio furacão
    'fid.emsPalm': {
      k: [[0, 'ready'], [14, { p: 'ready', hF: [50, -18], hd: 0 }, 'sine'], [30, { p: 'ready', hF: [44, -24], hd: -4, glow: 0.4 }, 'sine'], [46, { p: 'ready', hF: [52, -12] }, 'sine'], [64, 'ready', 'sine']],
      blend: 3,
    },
    'fid.emsTouch': {
      k: [[0, 'ready'], [16, { p: 'ready', hB: [22, 16], hd: 14, aux: 0 }, 'sine'], [26, { p: 'ready', hB: [20, 14], hd: 16, aux: 1, glow: 0.5 }, 'sine'], [44, { p: 'ready', hB: [22, 18], hd: 12, aux: 0.3 }, 'sine'], [62, 'ready', 'sine']],
      blend: 3,
    },
    'fid.emsSigh': {
      k: [[0, 'ready'], [18, { p: 'ready', ln: -3, hip: [-4, -84], hd: -8 }, 'sine'], [40, { p: 'ready', ln: 7, hip: [-5, -79], hd: 16, hF: [42, 12], hB: [20, 40] }, 'sine'], [66, 'ready', 'sine']],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'emsHitHi', hd: -6 }], [3, 'emsHitHi', 'o'], [9, { p: 'emsHitHi', hd: -10 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'emsHitMid', ln: 18 }], [3, 'emsHitMid', 'o'], [9, { p: 'emsHitMid', hd: 12 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'emsHitLow'], [3, { p: 'emsHitLow', hip: [-8, -56], ln: 30 }, 'o'], [9, 'emsHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: já está ali, de cabeça baixa, a um palmo do chão, com o redemoinho em volta; pousa, o olho do peito abre, e só
    // então ele levanta o rosto
    intro: {
      k: [
        [0, { p: 'emsAsleep', hip: [0, -112], fF: [10, -26], fB: [-10, -20] }], [30, { p: 'emsAsleep', hip: [0, -116], fF: [11, -30], fB: [-10, -24] }, 'sine'],
        [56, { p: 'emsAsleep', sq: 0.98 }, 'i2'], [66, { p: 'emsAsleep', hip: [0, -86], sq: 1 }, 'o'], [84, { p: 'emsArms', hF: [40, 34], hB: [-38, 34], hd: 14, aux: 1, glow: 0.5 }, 'sine'],
        [104, 'emsArms', 'sine'], [120, { p: 'emsArms', hd: 0, aux: 0.6 }, 'sine'], [142, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: junta as palmas, o vento para, as mãos vão às costas e ele olha para cima, sozinho
    victory: {
      k: [[0, 'ready'], [20, { p: 'emsPray', aux: 0.6 }, 'sine'], [48, { p: 'emsPray', hd: 14, aux: 0 }, 'sine'], [76, 'emsBack', 'sine'], [110, { p: 'emsBack', hd: -12, glow: 0.5 }, 'sine'], [150, { p: 'emsBack', hd: -14, glow: 0.3 }, 'sine']],
      blend: 5,
    },
    timeLose: { k: [[0, 'ready'], [26, { p: 'emsKneel', hd: 30 }, 'sine']], blend: 4 },
  },
};

// reações do rival no vento (valem para o elenco inteiro: só poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // levado pelo furacão: largado, braços e pernas abertos, balança com a volta
  emsCarried: {
    k: [[0, { p: 'flyBack', rot: -20, ln: -16, hd: -22, hF: [46, -34], hB: [-36, -44], fF: [30, -20], fB: [-20, 2] }],
      [12, { p: 'flyBack', rot: 24, ln: 12, hd: 14, hF: [30, -50], hB: [-46, -20], fF: [18, -6], fB: [-32, -24] }, 'sine'],
      [24, { p: 'flyBack', rot: -26, ln: -20, hd: -26, hF: [50, -20], hB: [-28, -52], fF: [34, -28], fB: [-14, 0] }, 'sine'],
      [36, { p: 'flyBack', rot: 20, ln: 10, hd: 12, hF: [28, -52], hB: [-48, -16], fF: [16, -4], fB: [-34, -26] }, 'sine'],
      [48, { p: 'flyBack', rot: -20, ln: -16, hd: -22, hF: [46, -34], hB: [-36, -44], fF: [30, -20], fB: [-20, 2] }, 'sine']],
    blend: 3, loop: true, len: 48,
  },
  // suspenso no olho: sem peso, o corpo estica devagar
  emsAdrift: {
    k: [[0, { p: 'flyBack', rot: -8, ln: -6, hd: -10, hF: [30, 20], hB: [-28, 16], fF: [16, -6], fB: [-14, 2] }], [40, { p: 'flyBack', rot: -14, ln: -10, hd: -18, hF: [38, 4], hB: [-36, 0], fF: [20, -12], fB: [-18, -4] }, 'sine'],
      [80, { p: 'flyBack', rot: -8, ln: -6, hd: -10, hF: [30, 20], hB: [-28, 16], fF: [16, -6], fB: [-14, 2] }, 'sine']],
    blend: 6, loop: true, len: 80,
  },
});

// parado: respiração longa; a palma da frente desce e sobe como quem sente o ar; a cabeça pesa um pouco mais na descida
EMS_DEF.look.idleFn = (out, t) => {
  const b = Math.sin(t * 0.95);
  out[PX.ln] += b * 1.0;
  out[PX.hd] -= Math.sin(t * 0.95 - 0.7) * 1.8;
  out[PX['hip.1']] += b * 1.1;
  out[PX['hF.1']] += Math.sin(t * 0.95 - 0.9) * 3.2;
  out[PX['hF.0']] += Math.cos(t * 0.95 - 0.9) * 1.6;
  out[PX['hB.1']] += Math.sin(t * 0.95 + 1.6) * 2.4;
};
