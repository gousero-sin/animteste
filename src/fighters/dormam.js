// Domínio da Dimensão Negra — Dormam, o Soberano da Dimensão Negra (MOTOR 4.5 "Kinesis").
// Entidade cósmica colossal envolta em armadura de obsidiana-índigo com ombreiras pontiagudas, gola alta serrilhada,
// manto dimensional roxo-real esfarrapado e cabeça inteiramente formada por chamas cósmicas magenta-violeta a branco
// incandescente cruzadas por faixas faciais negras verticais e olhos flamejantes.
// No rig a arma é `sigil`: `pl` (distância) e `pa` (ângulo) posicionam o foco arcano a partir da mão da frente;
// `aux` escolhe o construto: 0 orbe Faltine, 1 lâmina planar, 2 garra/mão espectral, 3 escudo hexagonal, 4 feixe de fenda.
'use strict';

const DRM_LEG_MAX = 90, DRM_ARM_MAX = 66;
function drmFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, DRM_LEG_MAX * DRM_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > DRM_LEG_MAX) q[f] = [q.hip[0] + dx / d * DRM_LEG_MAX, q.hip[1] + dy / d * DRM_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > DRM_ARM_MAX) q[h] = [q[h][0] / d * DRM_ARM_MAX, q[h][1] / d * DRM_ARM_MAX];
  }
  return q;
}

// Normaliza todos os canais extras para zero vazamento entre poses e animações
function drmPoses(lib) {
  const out = {};
  for (const k in lib) {
    out[k] = drmFit(Object.assign({ glow: 0, rot: 0, aux: 0, nk: 0, pl: 0, pa: 0 }, lib[k]));
  }
  return out;
}

// Reações genéricas do oponente capturado pelas fendas e mãos espectrais da Dimensão Negra
Object.assign(GENERIC_ANIMS, {
  drmHeld: {
    k: [
      [0, { hip: [0, -88], ln: -10, hd: -16, hF: [34, -22], hB: [-34, -20], fF: [12, -12], fB: [-12, -6] }],
      [8, { hip: [0, -94], ln: -16, hd: -24, hF: [42, -32], hB: [-42, -28], fF: [8, -18], fB: [-10, -10] }, 'o'],
      [20, { hip: [0, -90], ln: -6, hd: -14, hF: [36, -18], hB: [-36, -16], fF: [10, -12], fB: [-10, -6] }, 'sine'],
      [36, { hip: [0, -94], ln: -14, hd: -22, hF: [40, -30], hB: [-40, -26], fF: [8, -16], fB: [-10, -8] }, 'sine'],
    ],
    loop: true, len: 36, blend: 1,
  },
  drmCrushed: {
    k: [
      [0, { hip: [0, -76], ln: 24, hd: 16, hF: [14, 18], hB: [-14, 20], fF: [16, -4], fB: [-16, -2] }],
      [6, { hip: [0, -68], ln: 34, hd: 24, hF: [10, 26], hB: [-10, 28], fF: [14, -2], fB: [-14, 0] }, 'o'],
      [18, { hip: [0, -74], ln: 26, hd: 18, hF: [14, 20], hB: [-14, 22], fF: [16, -4], fB: [-16, -2] }, 'sine'],
    ],
    blend: 1,
  },
});

const DRM_DEF = {
  id: 'dormam',
  name: 'Dormam',
  short: 'DORMAM',
  glyph: '闇',
  engine: 4.5,
  desc: 'Soberano da Dimensão Negra. Rasga Fendas Espaciais (↓+Esp) que ecoam a Chama Faltine (Esp) e ampliam seus feitiços; ↓+Pesado detona todas as fendas em colapso planar e ←+Esp absorve projéteis gerando Poder Dimensional.',
  stats: {
    hp: 960, walkF: 248, walkB: 218, run: 590,
    dashV: 1020, dashF: 15, dashInv: [2, 9], bdashV: 920, bdashF: 17, bdashInv: [1, 10],
    jumpV: 1320, jump2V: 1100, jumpX: 335, airAccel: 2480, airMax: 370, jumpPre: 4,
    gravity: 3180, fallMax: 1480, maxJumps: 2, weight: 1.25,
    airDashes: 1, airDashV: 1000, airDashF: 14, airDashInv: [1, 7], wallJumpX: 620,
    glide: { g: 0.25, fall: 165 },
  },
  rig: { scale: 1.12, lw: 16, tw: 20, hr: 21, weapon: 'sigil' },
  look: {
    accent: '#e838ff', ghost: '#f4b8ff', tint: '#4b0d7a', glowRGB: '232,56,255',
    smear: 0.92, smearRGB: '232,56,255', pumpArms: false,
    drm: {
      ink: '#090410', armor: '#1b102c', armorSh: '#0e071a', armorHi: '#3d2563',
      trim: '#7d3ad4', trimHi: '#cf8aff', mag: '#e838ff', magHi: '#ffa6ff',
      magDeep: '#6c1099', core: '#fff5ff', eye: '#ffe966', void: '#06020b',
      cloak: '#2e0f57', cloakEdge: '#120424',
    },
    // Manto esfarrapado roxo-real & negro do vazio + estola frontal de guerra planar
    cloth: [
      { type: 'cape', drm: 'cloak', cols: 7, rows: 12, w: 104, len: 176, color: '#2b0e52', edge: '#110421', line: 'rgba(232,56,255,0.22)', sheen: 'rgba(207,138,255,0.34)', tatter: 0.24, flare: 0.85, wind: 85, lift: 0.34, grav: 1280, back: 10, layer: 'back', seed: 61 },
      { type: 'strip', drm: 'tabardB', bone: ['hip', 'neck'], at: 0.05, cols: 3, rows: 6, w: 20, len: 68, color: '#1a0833', edge: '#7d3ad4', line: 'rgba(232,56,255,0.25)', tatter: 0.18, wind: 60, lift: 0.2, flare: 0.42, grav: 1650, layer: 'back', seed: 67 },
      { type: 'strip', drm: 'tabardF', bone: ['hip', 'kF'], at: 0.14, cols: 3, rows: 6, w: 18, len: 62, color: '#2b0e52', edge: '#e838ff', line: 'rgba(255,166,255,0.3)', tatter: 0.15, wind: 50, lift: 0.16, flare: 0.35, grav: 1720, layer: 'front', seed: 71 },
    ],
  },
  poses: drmPoses({
    // Guarda soberana: postura imponente e ereta, mão da frente erguida com chama Faltine acesa, mão traseira aberta em comando
    ready: { hip: [-2, -88], ln: -4, hd: -2, hF: [40, -18], hB: [-34, 8], fF: [28, 0], fB: [-28, 0], pl: 24, pa: -76, aux: 0, glow: 0.3 },
    guard: { hip: [-8, -82], ln: -6, hd: 4, hF: [42, -26], hB: [28, -10], fF: [32, 0], fB: [-34, 0], pl: 38, pa: -6, aux: 3, glow: 0.65 },
    run: { hip: [10, -84], ln: 20, hd: -10, hF: [30, 8], hB: [-38, 16], fF: [22, -4], fB: [-24, -8], pl: 18, pa: -30, aux: 0, glow: 0.35 },
    // Posturas moduladas pelo Poder Dimensional (draw-dormam-motion.js)
    drmDominion: { hip: [-2, -92], ln: -8, hd: -6, hF: [46, -28], hB: [-40, -8], fF: [26, 0], fB: [-26, 0], pl: 30, pa: -82, aux: 0, glow: 0.75 },
    drmAlert: { hip: [-6, -84], ln: 2, hd: -4, hF: [44, -14], hB: [-26, 12], fF: [34, 0], fB: [-32, 0], pl: 28, pa: -40, aux: 2, glow: 0.45 },
    // Locomoção & levitação espacial
    drmCrouch: { hip: [-4, -56], ln: 20, hd: 2, hF: [34, 14], hB: [-10, 26], fF: [34, 0], fB: [-34, 0], pl: 16, pa: 10, aux: 0 },
    drmRise: { hip: [0, -94], ln: -8, hd: -12, hF: [38, -40], hB: [-34, -16], fF: [16, -34], fB: [-14, -14], glow: 0.35 },
    drmApex: { hip: [0, -94], ln: 4, hd: -2, hF: [42, -22], hB: [-38, -12], fF: [18, -40], fB: [-10, -28], glow: 0.3 },
    drmFall: { hip: [0, -92], ln: 2, hd: 6, hF: [42, -12], hB: [-38, -10], fF: [14, -18], fB: [-16, -6], glow: 0.25 },
    drmTuck: { hip: [0, -88], ln: 18, hd: 8, hF: [28, 6], hB: [-18, 16], fF: [20, -44], fB: [0, -36] },
    drmLand: { hip: [-2, -56], ln: 20, hd: 4, hF: [38, 12], hB: [-22, 22], fF: [38, 0], fB: [-36, 0] },
    drmBrake: { hip: [-14, -72], ln: -12, hd: 6, hF: [42, -8], hB: [-28, 14], fF: [48, 0], fB: [-26, 0] },
    drmDash: { hip: [16, -80], ln: 24, hd: -10, hF: [16, 14], hB: [-44, 10], fF: [26, -12], fB: [-38, -18], glow: 0.7 },
    drmHop: { hip: [-12, -88], ln: -14, hd: 4, hF: [46, -16], hB: [-16, 10], fF: [22, -16], fB: [-24, -24], pl: 32, pa: -6, aux: 3, glow: 0.55 },
    drmAirDash: { hip: [0, -90], ln: 26, hd: -12, hF: [24, 8], hB: [-46, 12], fF: [-10, -30], fB: [-38, -22], glow: 0.75 },
    drmWall: { hip: [-14, -76], ln: -10, hd: 8, hF: [34, -14], hB: [-34, -26], fF: [14, -34], fB: [-32, -8] },
    drmWallKick: { hip: [8, -88], ln: 24, hd: -12, hF: [44, -16], hB: [-44, 4], fF: [18, -42], fB: [-42, -10] },
    // Levitação espacial (glide): braços abertos comandando a gravidade, capa flamejando
    drmGlide: { hip: [0, -96], ln: -4, hd: 2, hF: [52, -26], hB: [-50, -24], fF: [10, -24], fB: [-10, -14], pl: 24, pa: -80, aux: 0, glow: 0.65 },
    // Reações de dano
    drmHitHi: { hip: [-10, -84], ln: -22, hd: -24, hF: [26, 14], hB: [-34, 6], fF: [28, 0], fB: [-34, 0] },
    drmHitMid: { hip: [-14, -72], ln: 34, hd: 16, hF: [18, 30], hB: [-18, 28], fF: [30, 0], fB: [-36, 0] },
    drmHitLow: { hip: [-6, -62], ln: 26, hd: -8, hF: [32, 18], hB: [-28, 12], fF: [18, -12], fB: [-38, 0] },
    // Entrada & Vitória: emerge de uma fenda dimensional, acende a coroa de fogo cósmico e estende o domínio
    drmIntroFold: { hip: [0, -68], ln: 14, hd: 16, hF: [18, 10], hB: [-18, 12], fF: [16, 0], fB: [-18, 0], glow: 0.5 },
    drmIntroRise: { hip: [0, -94], ln: -6, hd: -8, hF: [44, -26], hB: [-44, -24], fF: [18, -12], fB: [-18, -10], pl: 26, pa: -86, aux: 0, glow: 0.9 },
    drmIntroCrown: { hip: [-2, -96], ln: -12, hd: -18, hF: [54, -46], hB: [-52, -44], fF: [26, 0], fB: [-26, 0], pl: 36, pa: -90, aux: 4, glow: 1 },
    drmVicThrone: { hip: [-2, -94], ln: -6, hd: -6, hF: [46, -34], hB: [-32, 6], fF: [24, 0], fB: [-26, 0], pl: 30, pa: -84, aux: 2, glow: 0.9 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'drmCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'drmCrouch'], [4, 'drmRise', 'o'], [14, 'drmApex', 'sine'], [22, 'drmFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'drmCrouch'], [4, { p: 'drmRise', ln: -14 }, 'o'], [14, 'drmApex', 'sine'], [22, 'drmFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'drmFall'], [16, { p: 'drmFall', hd: 8, fB: [-20, -4] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'drmGlide', gh: 0.6 }], [5, { p: 'drmRise', glow: 0.85, gh: 0.7 }, 'o'], [15, 'drmApex', 'sine'], [23, 'drmFall', 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'drmGlide', ln: -10, gh: 0.6 }], [5, { p: 'drmRise', ln: -16, glow: 0.85, gh: 0.7 }, 'o'], [15, 'drmApex', 'sine'], [23, 'drmFall', 'sine']], blend: 1 },
    land: { k: [[0, { p: 'drmLand', sq: 0.9 }], [5, { p: 'drmLand', sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'drmDash', gh: 1 }, 'o'], [11, { p: 'drmDash', gh: 0.7 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'drmHop', gh: 0.8 }, 'o'], [12, { p: 'drmHop', gh: 0.4 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'drmAirDash', gh: 1 }], [3, { p: 'drmAirDash', gh: 0.9 }, 'o'], [11, { p: 'drmAirDash', gh: 0.5 }], [15, { p: 'drmFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'drmWall', sq: 0.94 }], [4, { p: 'drmWall', sq: 1 }, 'o'], [30, { p: 'drmWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'drmWall'], [2, 'drmWallKick', 'snap'], [7, { p: 'drmTuck', rot: -140 }, 'o'], [13, { p: 'drmTuck', rot: -320 }], [19, { p: 'drmFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'drmBrake', sq: 0.94 }], [6, { p: 'drmBrake', hip: [-16, -70], sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 2 },
    glide: {
      k: [
        [0, 'drmGlide'],
        [20, { p: 'drmGlide', hip: [0, -100], hF: [54, -32], hB: [-52, -30], fF: [12, -28] }, 'sine'],
        [40, 'drmGlide', 'sine'],
      ],
      loop: true, blend: 6,
    },
    // Gestos ociosos (camada aditiva sobre 'ready')
    'fid.drmCrown': {
      k: [
        [0, 'ready'],
        [10, { p: 'ready', ln: -8, hd: -10, hF: [42, -38], pl: 32, pa: -86, aux: 0, glow: 0.8 }, 'o'],
        [24, { p: 'ready', ln: -10, hd: -12, hF: [46, -42], pl: 36, pa: -90, aux: 2, glow: 0.9 }, 'sine'],
        [40, 'ready', 'sine'],
      ],
      blend: 3,
    },
    'fid.drmWarp': {
      k: [
        [0, 'ready'],
        [12, { p: 'ready', hF: [48, -12], hB: [-36, -18], pl: 28, pa: -22, aux: 1, glow: 0.7 }, 'o'],
        [26, { p: 'ready', hF: [36, -24], hB: [-26, 4], pl: 26, pa: -76, aux: 0, glow: 0.5 }, 'sine'],
        [40, 'ready', 'sine'],
      ],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'drmHitHi', hd: -14 }], [3, 'drmHitHi', 'o'], [9, { p: 'drmHitHi', hd: -20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'drmHitMid', ln: 22 }], [3, 'drmHitMid', 'o'], [9, { p: 'drmHitMid', hd: 14 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'drmHitLow'], [3, { p: 'drmHitLow', hip: [-8, -56], ln: 32 }, 'o'], [9, 'drmHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    intro: {
      k: [
        [0, 'drmIntroFold'], [24, { p: 'drmIntroFold', hd: 22, glow: 0.7 }, 'sine'],
        [52, { p: 'drmIntroRise', gh: 0.5 }, 'o'], [78, { p: 'drmIntroCrown', gh: 0.8 }, 'snap'],
        [104, { p: 'drmIntroCrown', hd: -14, glow: 0.85 }, 'sine'], [134, 'ready', 'sine'],
      ],
      blend: 2,
    },
    victory: {
      k: [
        [0, 'ready'], [18, 'drmIntroRise', 'o'], [44, { p: 'drmIntroCrown', glow: 1 }, 'o'],
        [80, { p: 'drmVicThrone', hip: [-2, -98], glow: 0.95 }, 'sine'],
        [124, { p: 'drmVicThrone', hip: [-2, -94], hd: -10, glow: 0.85 }, 'sine'],
      ],
      blend: 3,
    },
  },
};

// Passo majestoso de soberano planar: desliza com pouco balanço vertical e a chama Faltine erguida
DRM_DEF.look.gait = {
  walk: {
    fn(out, ph, dir) {
      const s = Math.sin(ph * TAU * 2), c = Math.cos(ph * TAU * 2);
      out[PX['hip.1']] -= Math.abs(s) * 2.0;
      out[PX.ln] += s * 1.1 + 1.8 * dir;
      out[PX.hd] -= s * 1.2;
      out[PX['hF.0']] += c * 4.5 * dir; out[PX['hF.1']] += s * 2.8;
      out[PX['hB.0']] -= c * 5.5 * dir; out[PX['hB.1']] -= s * 2.5;
    },
  },
  run: {
    fn(out, ph) {
      const s = Math.sin(ph * TAU * 3), c = Math.cos(ph * TAU * 3);
      out[PX['hip.1']] -= Math.abs(s) * 4.0;
      out[PX.ln] += s * 1.6;
      out[PX.hd] -= s * 1.8;
      out[PX['hF.0']] += c * 8; out[PX['hF.1']] -= s * 3.5;
      out[PX['hB.0']] -= c * 11; out[PX['hB.1']] += s * 5;
    },
  },
};

// Respiração cósmica: leve levitação nos quadris e orbe Faltine pulsando na palma
DRM_DEF.look.idleFn = (out, t) => {
  const b = Math.sin(t * 1.6);
  out[PX['hip.1']] += b * 2.0;
  out[PX.ln] += Math.sin(t * 0.9 + 0.5) * 1.2;
  out[PX.hd] += Math.sin(t * 0.6) * 1.4;
  out[PX['hF.0']] += Math.sin(t * 1.2) * 2.4;
  out[PX['hF.1']] += Math.sin(t * 1.6 + 0.8) * 3.2;
  out[PX['hB.1']] += Math.sin(t * 1.3 + 1.9) * 2.4;
  out[PX.glow] = Math.max(out[PX.glow], 0.28 + Math.sin(t * 1.8) * 0.1);
};

CHAR_DEFS.dormam = DRM_DEF;
