// Magnus, o Soberano do Magnetismo (MOTOR 4.5 "Kinesis").
// Inspirado no arquétipo clássico do mestre do magnetismo: armadura carmesim e violeta profundo,
// elmo metálico chifrudo com olhos acesos na sombra, mechas prateadas na nuca e longa capa carmesim
// em duas camadas físicas. Controla estilhaços de aço em órbita (0..3 cargas) e objetos reais do cenário!
'use strict';

const MGN_LEG_MAX = 89, MGN_ARM_MAX = 64;

function mgnFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, MGN_LEG_MAX * MGN_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > MGN_LEG_MAX) q[f] = [q.hip[0] + dx / d * MGN_LEG_MAX, q.hip[1] + dy / d * MGN_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > MGN_ARM_MAX) q[h] = [q[h][0] / d * MGN_ARM_MAX, q[h][1] / d * MGN_ARM_MAX];
  }
  return q;
}

// Normaliza todos os canais extras e o ponto magnético `sigil` (pl/pa/aux) para zero vazamento entre poses:
//   aux = 0 orbe/anel polar na palma, 1 lâmina de aço magnetizado, 2 arco ferromagnético,
//         3 cúpula de Escudo Polar, 4 vórtice / singularidade polar.
function mgnPoses(lib) {
  const out = {};
  for (const k in lib) {
    out[k] = mgnFit(Object.assign({ glow: 0, rot: 0, aux: 0, nk: 0, pl: 0, pa: 0 }, lib[k]));
  }
  return out;
}

const MGN_DEF = CHAR_DEFS.magnus = {
  id: 'magnus',
  name: 'Magnus',
  short: 'MAGNUS',
  glyph: '磁',
  engine: 4.5,
  desc: 'Soberano do magnetismo. Arranca e levita metais do cenário ou estilhaços de aço (até 3), dispara lanças ferromagnéticas, reflete projéteis no Escudo Polar e esmaga o rival no Colapso Magnético.',
  stats: {
    hp: 910, walkF: 258, walkB: 228, run: 620,
    dashV: 1020, dashF: 15, dashInv: [2, 8], bdashV: 920, bdashF: 17, bdashInv: [1, 10],
    jumpV: 1320, jump2V: 1100, jumpX: 345, airAccel: 2450, airMax: 370, jumpPre: 3,
    gravity: 3150, fallMax: 1480, maxJumps: 2, weight: 1.15,
    airDashes: 1, airDashV: 990, airDashF: 14, airDashInv: [1, 6], wallJumpX: 640,
    glide: { g: 0.24, fall: 160 },
  },
  rig: { scale: 1.04, lw: 13, tw: 16, hr: 20, weapon: 'sigil' },
  look: {
    accent: '#c81d42', ghost: '#e48cff', tint: '#3b1544', glowRGB: '214,77,255',
    smear: 0.92, smearRGB: '214,77,255', pumpArms: false,
    mgn: {
      ink: '#110c16', crimson: '#a81934', crimsonHi: '#db2b4d', crimsonSh: '#5e0b1c',
      plum: '#3b1544', plumHi: '#622773', plumSh: '#1d0a24',
      steel: '#7d869c', steelHi: '#cbd5eb', steelSh: '#393f4f',
      silver: '#e8ecf7', mag: '#d64dff', magHi: '#f7d4ff', eye: '#f2c2ff',
    },
    // Longa capa carmesim de duas camadas físicas (forro violeta profundo + manto carmesim)
    cloth: [
      { type: 'cape', mgn: 'capeInner', cols: 6, rows: 11, w: 84, len: 158, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.02, flare: 0.72, wind: 68, lift: 0.28, grav: 1280, back: 10, layer: 'back', seed: 61 },
      { type: 'cape', mgn: 'capeOuter', cols: 7, rows: 13, w: 98, len: 174, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.03, flare: 0.86, wind: 76, lift: 0.34, grav: 1200, back: 12, layer: 'back', seed: 79 },
    ],
  },
  poses: mgnPoses({
    // Guarda régia: postura ereta, mão da frente erguida manipulando o campo polar, mão de trás pronta
    ready: { hip: [-2, -90], ln: -4, hd: -2, hF: [42, -24], hB: [-34, 8], fF: [26, 0], fB: [-26, 0], pl: 24, pa: -70, aux: 0, glow: 0.2 },
    guard: { hip: [-8, -84], ln: -6, hd: 2, hF: [40, -28], hB: [24, -12], fF: [30, 0], fB: [-32, 0], pl: 36, pa: -6, aux: 3, glow: 0.55 },
    run: { hip: [10, -86], ln: 20, hd: -8, hF: [34, -8], hB: [-36, 16], fF: [22, -4], fB: [-26, -12], pl: 18, pa: -28, aux: 0, glow: 0.3 },
    // Posturas moduladas pelo estado magnético (draw-magnus-motion.js)
    mgnChargedPose: { hip: [-2, -92], ln: -6, hd: -4, hF: [46, -32], hB: [-38, -6], fF: [26, 0], fB: [-26, 0], pl: 28, pa: -76, aux: 0, glow: 0.5 },
    mgnAlert: { hip: [-4, -86], ln: 2, hd: -2, hF: [46, -18], hB: [-28, 12], fF: [30, 0], fB: [-30, 0], pl: 26, pa: -42, aux: 1, glow: 0.35 },
    // Locomoção e voo/levitação magnética
    mgnCrouch: { hip: [-4, -58], ln: 18, hd: 2, hF: [34, 8], hB: [-10, 24], fF: [30, 0], fB: [-30, 0] },
    mgnRise: { hip: [0, -94], ln: -8, hd: -10, hF: [38, -42], hB: [-34, -18], fF: [14, -30], fB: [-16, -14], pl: 22, pa: -84, aux: 0, glow: 0.4 },
    mgnApex: { hip: [0, -94], ln: -2, hd: 2, hF: [46, -26], hB: [-42, -20], fF: [16, -24], fB: [-16, -16], pl: 24, pa: -60, aux: 0, glow: 0.35 },
    mgnFall: { hip: [0, -92], ln: 2, hd: 6, hF: [42, -16], hB: [-38, -14], fF: [16, -14], fB: [-18, -6], glow: 0.25 },
    mgnTuck: { hip: [0, -90], ln: 16, hd: 6, hF: [28, -4], hB: [-24, 14], fF: [22, -40], fB: [0, -34], glow: 0.45 },
    mgnLand: { hip: [-2, -62], ln: 14, hd: 4, hF: [38, 2], hB: [-24, 18], fF: [34, 0], fB: [-34, 0] },
    mgnBrake: { hip: [-14, -74], ln: -12, hd: 4, hF: [42, -10], hB: [-30, 14], fF: [44, 0], fB: [-24, 0], pl: 24, pa: -14, aux: 3, glow: 0.35 },
    mgnDash: { hip: [14, -84], ln: 24, hd: -10, hF: [26, -4], hB: [-44, 12], fF: [22, -14], fB: [-36, -20], glow: 0.55 },
    mgnHop: { hip: [-12, -88], ln: -14, hd: 2, hF: [48, -22], hB: [-18, 6], fF: [22, -14], fB: [-24, -22], pl: 32, pa: -10, aux: 3, glow: 0.5 },
    mgnAirDash: { hip: [0, -92], ln: 26, hd: -12, hF: [42, -8], hB: [-46, 10], fF: [-10, -28], fB: [-38, -20], glow: 0.65 },
    mgnAirDashB: { hip: [0, -92], ln: -18, hd: 6, hF: [48, -14], hB: [-10, 8], fF: [26, -18], fB: [-10, -32], pl: 32, pa: 0, aux: 3, glow: 0.55 },
    mgnWall: { hip: [-14, -76], ln: -8, hd: 6, hF: [36, -18], hB: [-34, -26], fF: [12, -32], fB: [-32, -8] },
    mgnWallKick: { hip: [8, -88], ln: 24, hd: -10, hF: [44, -18], hB: [-44, 4], fF: [16, -42], fB: [-42, -10], glow: 0.45 },
    // Levitação magnética (glide): paira ereto com os braços abertos e capa esvoaçando!
    mgnGlide: { hip: [0, -96], ln: -4, hd: 4, hF: [52, -26], hB: [-50, -24], fF: [10, -14], fB: [-12, -8], pl: 28, pa: -64, aux: 0, glow: 0.55 },
    // Reações de dano
    mgnHitHi: { hip: [-10, -86], ln: -20, hd: -24, hF: [26, 12], hB: [-34, 4], fF: [26, 0], fB: [-32, 0] },
    mgnHitMid: { hip: [-14, -74], ln: 32, hd: 16, hF: [18, 28], hB: [-18, 28], fF: [28, 0], fB: [-36, 0] },
    mgnHitLow: { hip: [-6, -64], ln: 24, hd: -6, hF: [30, 18], hB: [-28, 12], fF: [18, -12], fB: [-36, 0] },
    // Entrada e vitória: flutua descendo com os braços abertos, concentra metal e fecha o punho soberano
    mgnHoverHigh: { hip: [0, -122], ln: -6, hd: 8, hF: [50, -28], hB: [-48, -28], fF: [10, -26], fB: [-12, -20], pl: 30, pa: -80, aux: 4, glow: 0.85 },
    mgnHoverOpen: { hip: [0, -104], ln: -10, hd: -12, hF: [56, -44], hB: [-54, -42], fF: [16, -12], fB: [-18, -10], pl: 34, pa: -86, aux: 4, glow: 1 },
    mgnClench: { hip: [-2, -92], ln: -4, hd: -4, hF: [38, -26], hB: [-32, -12], fF: [26, 0], fB: [-26, 0], pl: 26, pa: -76, aux: 0, glow: 0.9 },
    mgnDominion: { hip: [0, -96], ln: -8, hd: -14, hF: [46, -54], hB: [-44, -46], fF: [24, 0], fB: [-26, 0], pl: 34, pa: -90, aux: 4, glow: 1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'mgnCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'mgnCrouch'], [4, 'mgnRise', 'o'], [13, 'mgnApex', 'sine'], [21, 'mgnFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'mgnCrouch'], [4, { p: 'mgnRise', ln: -14 }, 'o'], [13, 'mgnApex', 'sine'], [21, 'mgnFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'mgnFall'], [15, { p: 'mgnFall', hd: 8, fB: [-20, -4] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'mgnGlide', gh: 0.5 }], [4, { p: 'mgnRise', gh: 0.7 }, 'o'], [14, { p: 'mgnApex', gh: 0.3 }, 'sine'], [22, 'mgnFall', 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'mgnGlide', ln: -10, gh: 0.5 }], [4, { p: 'mgnRise', ln: -14, gh: 0.7 }, 'o'], [14, 'mgnApex', 'sine'], [22, 'mgnFall', 'sine']], blend: 1 },
    land: { k: [[0, { p: 'mgnLand', sq: 0.9 }], [4, { p: 'mgnLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'mgnDash', gh: 1 }, 'o'], [11, { p: 'mgnDash', gh: 0.75 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'mgnHop', gh: 0.85 }, 'o'], [12, { p: 'mgnHop', gh: 0.4 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'mgnAirDash', gh: 1 }], [3, { p: 'mgnAirDash', gh: 0.95 }, 'o'], [11, { p: 'mgnAirDash', gh: 0.55 }], [14, { p: 'mgnFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'mgnAirDashB', gh: 0.9 }], [3, { p: 'mgnAirDashB', gh: 0.85, ln: -22 }, 'o'], [11, { p: 'mgnAirDashB', gh: 0.45 }], [14, { p: 'mgnFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'mgnWall', sq: 0.94 }], [4, { p: 'mgnWall', sq: 1 }, 'o'], [30, { p: 'mgnWall', hd: 10 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'mgnWall'], [2, 'mgnWallKick', 'snap'], [7, { p: 'mgnTuck', rot: -130 }, 'o'], [14, { p: 'mgnTuck', rot: -320 }], [20, { p: 'mgnFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'mgnBrake', sq: 0.94 }], [6, { p: 'mgnBrake', hip: [-16, -72], sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 2 },
    airRecover: { k: [[0, { p: 'mgnTuck', rot: 0 }], [12, { p: 'mgnTuck', rot: -360 }, 'o2'], [20, { p: 'mgnFall', rot: -360 }, 'sine']], blend: 1 },
    glide: { k: [[0, 'mgnGlide'], [18, { p: 'mgnGlide', hip: [0, -100], hF: [54, -22], hB: [-52, -20] }, 'sine'], [36, 'mgnGlide', 'sine']], loop: true, blend: 5 },
    // Gestos ociosos (fidgets)
    'fid.mgnOrbit': {
      k: [
        [0, 'ready'],
        [10, { p: 'ready', hF: [46, -34], hB: [-26, -10], pl: 32, pa: -86, aux: 0, glow: 0.6, hd: -6 }, 'o'],
        [22, { p: 'ready', hF: [40, -18], hB: [-34, 4], pl: 28, pa: -52, aux: 1, glow: 0.45, hd: 2 }, 'sine'],
        [36, 'ready', 'sine'],
      ],
      blend: 3,
    },
    'fid.mgnHelm': {
      k: [
        [0, 'ready'],
        [10, { p: 'ready', hB: [18, -48], ln: -6, hd: -4, glow: 0.35 }, 'o'],
        [22, { p: 'ready', hB: [22, -46], ln: -6, hd: 4, glow: 0.3 }, 'sine'],
        [38, 'ready', 'sine'],
      ],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'mgnHitHi', hd: -14 }], [3, 'mgnHitHi', 'o'], [9, { p: 'mgnHitHi', hd: -20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'mgnHitMid', ln: 20 }], [3, 'mgnHitMid', 'o'], [9, { p: 'mgnHitMid', hd: 14 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'mgnHitLow'], [3, { p: 'mgnHitLow', hip: [-8, -58], ln: 30 }, 'o'], [9, 'mgnHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // Entrada: desce levitando em campo polar, abre os braços e fecha o punho sobre o aço
    intro: {
      k: [
        [0, 'mgnHoverHigh'], [32, { p: 'mgnHoverHigh', hip: [0, -116], hd: 12 }, 'sine'],
        [62, 'mgnHoverOpen', 'o'], [90, 'mgnClench', 'snap'], [114, { p: 'mgnClench', glow: 0.5 }, 'sine'], [134, 'ready', 'sine'],
      ],
      blend: 2,
    },
    // Vitória: ergue-se em domínio magnético com os braços abertos e punho cerrado
    victory: {
      k: [
        [0, 'ready'], [18, 'mgnClench', 'o'], [44, 'mgnHoverOpen', 'o'],
        [78, 'mgnDominion', 'sine'], [116, { p: 'mgnHoverHigh', hip: [0, -112] }, 'sine'], [148, 'mgnDominion', 'sine'],
      ],
      blend: 3,
    },
  },
};

// Reações genéricas do oponente capturado pelo campo magnético de Magnus
Object.assign(GENERIC_ANIMS, {
  mgnHeld: {
    k: [
      [0, { hip: [0, -90], ln: -6, hd: -14, hF: [36, -28], hB: [-36, -26], fF: [12, -16], fB: [-12, -10] }],
      [8, { hip: [0, -96], ln: 8, hd: 18, hF: [46, -34], hB: [-44, -30], fF: [8, -22], fB: [-10, -14] }, 'o'],
      [18, { hip: [0, -92], ln: -4, hd: -10, hF: [38, -24], hB: [-38, -22], fF: [12, -18], fB: [-12, -12] }, 'sine'],
      [34, { hip: [0, -96], ln: 6, hd: 14, hF: [44, -32], hB: [-42, -28], fF: [10, -20], fB: [-10, -14] }, 'sine'],
    ],
    loop: true, len: 34, blend: 2,
  },
  mgnCrushed: {
    k: [
      [0, { hip: [0, -84], ln: 26, hd: 18, hF: [12, 22], hB: [-12, 22], fF: [10, -18], fB: [-10, -18], sq: 0.86 }],
      [6, { hip: [0, -80], ln: 34, hd: 24, hF: [6, 26], hB: [-6, 26], fF: [6, -12], fB: [-6, -12], sq: 0.78 }, 'o'],
      [16, { hip: [0, -84], ln: 28, hd: 20, hF: [10, 22], hB: [-10, 22], fF: [8, -16], fB: [-8, -16], sq: 0.84 }, 'sine'],
    ],
    loop: true, len: 16, blend: 2,
  },
});

// Passo soberano: caminhada altiva; na corrida desliza rente ao chão como se flutuasse
MGN_DEF.look.gait = {
  walk: {
    fn(out, ph, dir) {
      const s = Math.sin(ph * TAU * 2), c = Math.cos(ph * TAU * 2);
      out[PX['hip.1']] -= Math.abs(s) * 2.0;
      out[PX.ln] += s * 1.1 + 1.8 * dir;
      out[PX.hd] -= s * 1.2;
      out[PX['hF.0']] += c * 4.5 * dir; out[PX['hF.1']] += s * 2.8;
      out[PX['hB.0']] -= c * 6.5 * dir; out[PX['hB.1']] -= s * 2.5;
    },
  },
  run: {
    fn(out, ph) {
      const s = Math.sin(ph * TAU * 3), c = Math.cos(ph * TAU * 3);
      out[PX['hip.1']] -= 4.2 + Math.abs(s) * 2.8;
      out[PX.ln] += s * 1.6;
      out[PX.hd] -= s * 1.8;
      out[PX['hF.0']] += c * 8; out[PX['hF.1']] -= s * 3.5;
      out[PX['hB.0']] -= c * 12; out[PX['hB.1']] += s * 5;
    },
  },
};

// Postura viva: leve flutuação no pulso do campo magnético e respiração calma
MGN_DEF.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 1.7) * 2.2;
  out[PX.ln] += Math.sin(t * 0.9 + 0.5) * 1.2;
  out[PX['hF.0']] += Math.sin(t * 1.3) * 2.4;
  out[PX['hF.1']] += Math.sin(t * 1.7 + 0.9) * 3.2;
  out[PX['hB.0']] += Math.sin(t * 1.0 + 1.5) * 2.2;
  out[PX['hB.1']] += Math.sin(t * 1.5 + 2.1) * 2.6;
  out[PX.hd] += Math.sin(t * 0.65) * 1.5;
  out[PX.glow] = Math.max(out[PX.glow], 0.22 + Math.sin(t * 1.6) * 0.1);
};
