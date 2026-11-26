// Samael / Lucifer Morningstar. Em Lux, um anfitrião em terno escuro com asas que se manifestam em combate.
// O Rosto do Diabo externaliza sua autoimagem. Além da Criação retoma a travessia ao Vazio dos quadrinhos.
// No rig, pl/pa posicionam o sigilo e nk abre ou recolhe as asas.
'use strict';

const SML_LEG_MAX = 88, SML_ARM_MAX = 63;

function smlFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, SML_LEG_MAX * SML_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > SML_LEG_MAX) q[f] = [q.hip[0] + dx / d * SML_LEG_MAX, q.hip[1] + dy / d * SML_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > SML_ARM_MAX) q[h] = [q[h][0] / d * SML_ARM_MAX, q[h][1] / d * SML_ARM_MAX];
  }
  return q;
}

// Toda pose normaliza os canais extras para zero vazamento entre quadros
function smlPoses(lib) {
  const out = {};
  for (const k in lib) {
    out[k] = smlFit(Object.assign({ glow: 0, rot: 0, pl: 0, pa: 0, aux: 0, nk: 0 }, lib[k]));
  }
  return out;
}

// Animações genéricas sofridas pelo rival nos golpes/cinemática de Samael e Lúcifer
Object.assign(GENERIC_ANIMS, {
  smlHeld: {
    k: [
      [0, { hip: [0, -86], ln: -8, hd: -14, hF: [36, -28], hB: [-36, -24], fF: [12, -12], fB: [-12, -8] }],
      [8, { hip: [0, -92], ln: 4, hd: 16, hF: [46, -38], hB: [-46, -34], fF: [8, -16], fB: [-8, -10] }, 'o'],
      [36, { hip: [0, -90], ln: 8, hd: 22, hF: [42, -30], hB: [-42, -26], fF: [8, -12], fB: [-8, -8] }, 'sine'],
    ],
    blend: 2,
  },
  smlKneel: {
    k: [
      [0, { hip: [-2, -62], ln: 24, hd: 16, hF: [24, 20], hB: [-14, 24], fF: [22, 0], fB: [-26, 0] }],
      [10, { hip: [-2, -52], ln: 34, hd: 26, hF: [28, 30], hB: [-18, 28], fF: [24, 0], fB: [-28, 0] }, 'o'],
      [30, { hip: [-2, -54], ln: 30, hd: 22, hF: [26, 26], hB: [-16, 26], fF: [24, 0], fB: [-28, 0] }, 'sine'],
    ],
    blend: 2,
  },
});

CHAR_DEFS.samael = {
  id: 'samael',
  name: 'Samael',
  short: 'SAMAEL',
  glyph: '✦',
  engine: 4.5,
  desc: 'Lucifer Morningstar, anfitrião do Lux. Usa as asas para voar e o Mojo para expor desejos. O primeiro Supremo revela o Rosto do Diabo. Com seis chamas, abre uma passagem Além da Criação.',
  stats: {
    hp: 890, walkF: 266, walkB: 236, run: 650,
    dashV: 1050, dashF: 15, dashInv: [2, 8], bdashV: 940, bdashF: 17, bdashInv: [1, 10],
    jumpV: 1350, jump2V: 1140, jumpX: 350, airAccel: 2550, airMax: 385, jumpPre: 3,
    gravity: 3150, fallMax: 1500, maxJumps: 2, weight: 0.96,
    airDashes: 1, airDashV: 1020, airDashF: 14, airDashInv: [1, 6], wallJumpX: 650,
    glide: { g: 0.2, fall: 140 },
  },
  rig: { scale: 1.06, weapon: 'sigil', lw: 11, tw: 14, hr: 20 },
  look: {
    accent: '#f5d26a', ghost: '#fff4cf', tint: '#d41b2c', glowRGB: '255,224,132', smearRGB: '255,244,210',
    smear: 0.72, pumpArms: false,
    // Abas curtas da jaqueta com movimento físico.
    cloth: [
      { type: 'strip', sml: 'tailB', bone: ['hip', 'neck'], at: 0.04, cols: 3, rows: 7, w: 20, len: 27, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 42, lift: 0.14, flare: 0.45, grav: 1580, back: 8, layer: 'back', seed: 61 },
      { type: 'strip', sml: 'tailF', bone: ['hip', 'neck'], at: 0.04, cols: 3, rows: 7, w: 18, len: 25, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 36, lift: 0.14, flare: 0.4, grav: 1620, back: 4, layer: 'back', seed: 67 },
    ],
  },
  poses: smlPoses({
    // Guarda descontraída, com a mão traseira junto ao bolso.
    ready: { hip: [-2, -88], ln: -4, hd: -2, hF: [29, 5], hB: [-17, 27], fF: [21, 0], fB: [-22, 0], pl: 0, pa: -86, aux: 0, nk: 0 },
    guard: { hip: [-8, -84], ln: -6, hd: 4, hF: [38, -26], hB: [24, -8], fF: [28, 0], fB: [-32, 0], pl: 34, pa: -8, aux: 3, nk: 2, glow: 0.45 },
    run: { hip: [10, -82], ln: 20, hd: -10, hF: [32, 6], hB: [-34, 22], fF: [22, 0], fB: [-24, -6], pl: 16, pa: -36, aux: 0, nk: 0 },
    // Postura modulada na Forma Lúcifer (mais imponente e predadora) e em alerta
    smlDemonReady: { hip: [-2, -86], ln: 6, hd: -8, hF: [46, -14], hB: [-34, 14], fF: [30, 0], fB: [-30, 0], pl: 0, pa: -64, aux: 0, nk: 0, glow: 0.2 },
    smlAlert: { hip: [-4, -86], ln: -2, hd: -4, hF: [46, -26], hB: [-28, 16], fF: [30, 0], fB: [-28, 0], pl: 28, pa: -76, aux: 0, nk: 0.5 },
    // Locomoção
    smlCrouch: { hip: [-4, -58], ln: 20, hd: 4, hF: [34, 8], hB: [-12, 24], fF: [32, 0], fB: [-30, 0], nk: 0 },
    smlRise: { hip: [0, -94], ln: -8, hd: -12, hF: [34, -40], hB: [-32, -14], fF: [14, -34], fB: [-14, -12], nk: 1 },
    smlApex: { hip: [0, -92], ln: -2, hd: -4, hF: [42, -26], hB: [-38, -18], fF: [18, -36], fB: [-14, -22], nk: 1 },
    smlFall: { hip: [0, -90], ln: 4, hd: 6, hF: [40, -18], hB: [-36, -16], fF: [16, -16], fB: [-16, -6], nk: 0.6 },
    smlDoubleWing: { hip: [0, -96], ln: -10, hd: -14, hF: [46, -32], hB: [-44, -28], fF: [14, -32], fB: [-16, -14], nk: 1, glow: 0.75 },
    smlGlide: { hip: [0, -94], ln: 2, hd: 2, hF: [48, -22], hB: [-46, -22], fF: [12, -16], fB: [-16, -8], nk: 1, glow: 0.45 },
    smlLand: { hip: [-2, -58], ln: 18, hd: 4, hF: [38, 6], hB: [-20, 24], fF: [36, 0], fB: [-34, 0], nk: 0.4 },
    smlBrake: { hip: [-14, -72], ln: -12, hd: 6, hF: [44, -14], hB: [-28, 16], fF: [44, 0], fB: [-26, 0], nk: 1 },
    smlDash: { hip: [16, -78], ln: 24, hd: -10, hF: [14, 18], hB: [-42, 12], fF: [26, -8], fB: [-36, -14], nk: 1, glow: 0.55 },
    smlHop: { hip: [-12, -86], ln: -14, hd: 4, hF: [44, -18], hB: [-16, 12], fF: [24, -12], fB: [-24, -20], pl: 32, pa: -6, aux: 3, nk: 1, glow: 0.4 },
    smlAirDash: { hip: [0, -88], ln: 24, hd: -12, hF: [16, 18], hB: [-46, 12], fF: [10, -26], fB: [-36, -18], nk: 1, glow: 0.6 },
    smlAirDashB: { hip: [0, -88], ln: -18, hd: 8, hF: [44, -12], hB: [8, 8], fF: [28, -18], fB: [-10, -34], pl: 28, pa: 0, aux: 3, nk: 1, glow: 0.45 },
    smlWall: { hip: [-14, -76], ln: -8, hd: 8, hF: [34, -16], hB: [-34, -28], fF: [12, -32], fB: [-32, -8], nk: 0.5 },
    smlWallKick: { hip: [8, -86], ln: 22, hd: -10, hF: [44, -16], hB: [-44, 2], fF: [16, -40], fB: [-42, -10], nk: 1 },
    smlTuck: { hip: [0, -88], ln: 20, hd: 10, hF: [26, 8], hB: [12, 20], fF: [20, -44], fB: [2, -38], nk: 0 },
    // Reações de dano
    smlHitHi: { hip: [-10, -82], ln: -22, hd: -24, hF: [26, 14], hB: [-34, 6], fF: [26, 0], fB: [-34, 0], nk: 0 },
    smlHitMid: { hip: [-14, -70], ln: 34, hd: 18, hF: [18, 30], hB: [-18, 28], fF: [28, 0], fB: [-36, 0], nk: 0 },
    smlHitLow: { hip: [-6, -60], ln: 26, hd: -6, hF: [32, 20], hB: [-28, 12], fF: [18, -12], fB: [-36, 0], nk: 0 },
    // Entrada e vitória: reverência aristocrática de gala -> abre as asas brancas enormes em glória
    smlBow: { hip: [-3, -87], ln: -3, hd: -7, hF: [10, 20], hB: [-14, 28], fF: [22, 0], fB: [-21, 0], nk: 0 },
    smlAscend: { hip: [-2, -92], ln: -6, hd: -10, hF: [48, -32], hB: [-44, -28], fF: [24, 0], fB: [-26, 0], pl: 28, pa: -86, aux: 0, nk: 1, glow: 0.8 },
    smlSpread: { hip: [-2, -96], ln: -10, hd: -18, hF: [52, -48], hB: [-50, -46], fF: [24, 0], fB: [-26, 0], pl: 34, pa: -90, aux: 0, nk: 1, glow: 1 },
    smlCrown: { hip: [-2, -90], ln: -4, hd: -4, hF: [34, -44], hB: [-26, 20], fF: [24, 0], fB: [-26, 0], pl: 28, pa: -88, aux: 0, nk: 1, glow: 0.85 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'smlCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'smlCrouch'], [4, 'smlRise', 'o'], [14, 'smlApex', 'sine'], [22, 'smlFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'smlCrouch'], [4, { p: 'smlRise', ln: -16 }, 'o'], [14, 'smlApex', 'sine'], [22, 'smlFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'smlFall'], [16, { p: 'smlFall', hd: 8, fB: [-18, -4] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'smlDoubleWing', gh: 0.5 }], [4, { p: 'smlDoubleWing', gh: 0.8 }, 'o'], [13, { p: 'smlRise', gh: 0.3 }, 'sine'], [22, 'smlFall', 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'smlDoubleWing', ln: -12, gh: 0.5 }], [4, { p: 'smlDoubleWing', ln: -16, gh: 0.8 }, 'o'], [13, { p: 'smlRise', ln: -14, gh: 0.3 }, 'sine'], [22, 'smlFall', 'sine']], blend: 1 },
    land: { k: [[0, { p: 'smlLand', sq: 0.9 }], [4, { p: 'smlLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'smlDash', gh: 1 }, 'o'], [11, { p: 'smlDash', gh: 0.75 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'smlHop', gh: 0.85 }, 'o'], [12, { p: 'smlHop', gh: 0.4 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'smlAirDash', gh: 1 }], [3, { p: 'smlAirDash', gh: 0.95 }, 'o'], [11, { p: 'smlAirDash', gh: 0.55 }], [15, { p: 'smlFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'smlAirDashB', gh: 0.9 }], [3, { p: 'smlAirDashB', gh: 0.9, ln: -22 }, 'o'], [11, { p: 'smlAirDashB', gh: 0.5 }], [15, { p: 'smlFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'smlWall', sq: 0.94 }], [4, { p: 'smlWall', sq: 1 }, 'o'], [30, { p: 'smlWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'smlWall'], [2, 'smlWallKick', 'snap'], [7, { p: 'smlTuck', rot: -130 }, 'o'], [14, { p: 'smlTuck', rot: -320 }], [20, { p: 'smlFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'smlBrake', sq: 0.94 }], [7, { p: 'smlBrake', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 2 },
    airRecover: { k: [[0, { p: 'smlTuck', rot: 0 }], [12, { p: 'smlTuck', rot: -360 }, 'o2'], [20, { p: 'smlFall', rot: -360 }, 'sine']], blend: 1 },
    glide: {
      k: [
        [0, 'smlGlide'],
        [18, { p: 'smlGlide', hip: [0, -98], hF: [52, -16], hB: [-50, -16], fF: [12, -12] }, 'sine'],
        [36, 'smlGlide', 'sine'],
      ],
      loop: true, blend: 6,
    },
    // Gestos aristocráticos em idle: ajeita as abotoaduras de ouro ou estala os dedos acendendo a Estrela da Manhã
    'fid.smlCuff': {
      k: [
        [0, 'ready'],
        [10, { p: 'ready', hF: [24, 4], hB: [18, 8], hd: 8, ln: 4, pl: 0 }, 'o'],
        [22, { p: 'ready', hF: [28, 2], hB: [20, 6], hd: 6, ln: 2, pl: 0 }, 'sine'],
        [34, 'ready', 'sine'],
      ],
      blend: 3,
    },
    'fid.smlSnap': {
      k: [
        [0, 'ready'],
        [10, { p: 'ready', hF: [46, -34], hd: -6, pl: 28, pa: -88, glow: 0.55 }, 'o'],
        [15, { p: 'ready', hF: [50, -38], hd: -8, pl: 32, pa: -88, nk: 0.6, glow: 1 }, 'snap'],
        [28, { p: 'ready', hF: [44, -26], hd: -4, pl: 26, pa: -86, glow: 0.5 }, 'sine'],
        [38, 'ready', 'sine'],
      ],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'smlHitHi', hd: -14 }], [3, 'smlHitHi', 'o'], [9, { p: 'smlHitHi', hd: -22 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'smlHitMid', ln: 22 }], [3, 'smlHitMid', 'o'], [9, { p: 'smlHitMid', hd: 16 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'smlHitLow'], [3, { p: 'smlHitLow', hip: [-8, -54], ln: 32 }, 'o'], [9, 'smlHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // Entrada: ajeita o paletó antes de revelar as asas.
    intro: {
      k: [
        [0, 'smlBow'], [32, { p: 'smlBow', hd: 22 }, 'sine'], [60, 'smlAscend', 'o'],
        [86, 'smlSpread', 'o'], [114, 'smlCrown', 'sine'], [136, { p: 'ready', glow: 0.3 }, 'sine'],
      ],
      blend: 2,
    },
    // Vitória: volta à postura do anfitrião e se despede com as asas abertas.
    victory: {
      k: [
        [0, 'ready'], [14, 'smlBow', 'o'], [38, 'smlAscend', 'o'],
        [68, 'smlSpread', 'o'], [104, 'smlCrown', 'sine'], [138, { p: 'smlSpread', hd: -14 }, 'sine'],
      ],
      blend: 3,
    },
  },
};

// Caminhar nobre e fluido, sem pressa; corrida deslizando baixo com as asas empurrando o ar
CHAR_DEFS.samael.look.gait = {
  walk: {
    fn(out, ph, dir) {
      const s = Math.sin(ph * TAU * 2), c = Math.cos(ph * TAU * 2);
      out[PX['hip.1']] -= Math.abs(s) * 2.0;
      out[PX.ln] += s * 1.1 + 1.8 * dir;
      out[PX.hd] -= s * 1.2;
      out[PX['hF.0']] += c * 4.2 * dir; out[PX['hF.1']] += s * 2.8;
      out[PX['hB.0']] -= c * 5.0 * dir; out[PX['hB.1']] -= s * 2.2;
    },
  },
  run: {
    fn(out, ph) {
      const s = Math.sin(ph * TAU * 3), c = Math.cos(ph * TAU * 3);
      out[PX['hip.1']] -= Math.abs(s) * 4.2;
      out[PX.ln] += s * 1.8;
      out[PX.hd] -= s * 1.8;
      out[PX['hF.0']] += c * 8; out[PX['hF.1']] -= s * 3.5;
      out[PX['hB.0']] -= c * 12; out[PX['hB.1']] += s * 5;
    },
  },
};

// Postura viva: respiração serena de anjo aristocrata, a Estrela da Manhã pulsa suavemente na mão
CHAR_DEFS.samael.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 1.55) * 1.9;
  out[PX.ln] += Math.sin(t * 0.85 + 0.5) * 1.1;
  out[PX['hF.0']] += Math.sin(t * 1.15) * 2.2;
  out[PX['hF.1']] += Math.sin(t * 1.55 + 0.7) * 3.0;
  out[PX['hB.0']] += Math.sin(t * 0.9 + 1.2) * 1.6;
  out[PX['hB.1']] += Math.sin(t * 1.25 + 1.8) * 1.8;
  out[PX.hd] += Math.sin(t * 0.6) * 1.4;
  out[PX.glow] = Math.max(out[PX.glow], 0.24 + Math.sin(t * 1.5) * 0.1);
};
