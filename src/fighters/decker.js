// Leva das Mergies — Detetive Decker (MOTOR 4.5 "Kinesis").
// Detetive de Homicídios à paisana com jaqueta curta, jeans, coldre no cinto e cabelo preso baixo.
// `pl` e `pa` posicionam a ponta de `sigil`. `aux` equipa a mão da frente e `nk` a mão de trás.
// 0 mão livre, 1 pistola, 2 bastão, 3 distintivo, 4 algemas, 5 lanterna.
'use strict';

const DCK_LEG_MAX = 86, DCK_ARM_MAX = 62;

function dckFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, DCK_LEG_MAX * DCK_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > DCK_LEG_MAX) q[f] = [q.hip[0] + dx / d * DCK_LEG_MAX, q.hip[1] + dy / d * DCK_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > DCK_ARM_MAX) q[h] = [q[h][0] / d * DCK_ARM_MAX, q[h][1] / d * DCK_ARM_MAX];
  }
  return q;
}

function dckPoses(lib) {
  const out = {};
  for (const k in lib) {
    out[k] = dckFit(Object.assign({ glow: 0, rot: 0, pl: 0, pa: 0, aux: 0, nk: 0 }, lib[k]));
  }
  return out;
}

// Reações genéricas do suspeito: algemado (pulsos presos à frente tentando soltar) e ofuscado pelo strobe tático
Object.assign(GENERIC_ANIMS, {
  dckCuffed: {
    k: [
      [0, { hip: [-2, -74], ln: 14, hd: 10, hF: [22, 16], hB: [18, 18], fF: [18, 0], fB: [-18, 0] }],
      [6, { hip: [-6, -72], ln: 20, hd: 16, hF: [20, 22], hB: [16, 22], fF: [20, 0], fB: [-20, 0] }, 'o'],
      [14, { hip: [-2, -76], ln: 8, hd: 6, hF: [24, 14], hB: [20, 14], fF: [18, 0], fB: [-18, 0] }, 'sine'],
      [22, { hip: [-6, -72], ln: 18, hd: 14, hF: [20, 20], hB: [16, 20], fF: [20, 0], fB: [-20, 0] }, 'sine'],
    ],
    loop: true, len: 22, blend: 2,
  },
  dckBlind: {
    k: [
      [0, { hip: [-8, -76], ln: -14, hd: -18, hF: [20, -34], hB: [12, -32], fF: [24, 0], fB: [-24, 0] }],
      [8, { hip: [-10, -74], ln: -18, hd: -22, hF: [18, -36], hB: [10, -34], fF: [26, 0], fB: [-26, 0] }, 'o'],
      [18, { hip: [-6, -76], ln: -10, hd: -12, hF: [22, -30], hB: [14, -28], fF: [22, 0], fB: [-22, 0] }, 'sine'],
    ],
    blend: 2,
  },
  dckPinned: {
    k: [
      [0, { p: 'lie', sq: 0.9 }],
      [5, { p: 'lie', sq: 1, hd: 8 }, 'o'],
      [14, { p: 'lie', hd: 4 }, 'sine'],
    ],
    blend: 2,
  },
});

CHAR_DEFS.decker = {
  id: 'decker',
  name: 'Detetive Decker',
  short: 'DECKER',
  glyph: '警',
  engine: 4.5,
  desc: 'Chloe Decker, detetive de Homicídios do LAPD. Golpes e aparos revelam aberturas. Perto de Samael, ela reúne pistas passivamente e atravessa a armadura dele a partir de 50 pontos de leitura. Use ← + especial para recarregar os seis tiros de serviço.',
  stats: {
    hp: 980, walkF: 292, walkB: 250, run: 690,
    dashV: 1120, dashF: 14, dashInv: [2, 8], bdashV: 980, bdashF: 16, bdashInv: [1, 10],
    jumpV: 1320, jump2V: 1060, jumpX: 360, airAccel: 2600, airMax: 390, jumpPre: 4,
    gravity: 3400, fallMax: 1580, maxJumps: 2, weight: 0.96,
    airDashes: 1, airDashV: 1020, airDashF: 14, airDashInv: [1, 6], wallJumpX: 660,
  },
  rig: { scale: 1, weapon: 'sigil', lw: 13.5, tw: 16.5, hr: 19.5 },
  look: {
    accent: '#2b8cff', ghost: '#a6d2ff', tint: '#e6b83c', glowRGB: '70,165,255',
    pumpArms: true,
    smear: 0.95, smearRGB: '72,162,255',
    skin: { base: '#e9c1a8', shade: '#ad7964', hi: '#f9d9c1', line: '#151218' },
    // Barras curtas da jaqueta acompanham a cintura sem encobrir o coldre.
    cloth: [
      { type: 'strip', dck: 'jacketB', bone: ['hip', 'neck'], at: 0.08, cols: 3, rows: 4, w: 15, len: 18, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 52, lift: 0.08, flare: 0.15, grav: 1950, layer: 'back', seed: 17 },
      { type: 'strip', dck: 'jacketF', bone: ['hip', 'kF'], at: 0.08, cols: 3, rows: 4, w: 14, len: 15, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 46, lift: 0.09, flare: 0.14, grav: 2000, layer: 'front', seed: 29 },
    ],
  },
  poses: dckPoses({
    // Guarda tática de detetive: postura firme e atlética, mão da frente em guarda CQC pronta e outra junto ao coldre
    ready: { hip: [-2, -82], ln: 6, hd: -2, hF: [28, 8], hB: [6, 18], fF: [30, 0], fB: [-28, 0], aux: 0, nk: 0 },
    guard: { hip: [-6, -78], ln: 4, hd: 4, hF: [30, -14], hB: [22, 0], fF: [34, 0], fB: [-34, 0], aux: 0, nk: 0 },
    run: { hip: [10, -78], ln: 24, hd: -8, hF: [18, 22], hB: [-20, 22], fF: [24, 0], fB: [-26, -10], aux: 0, nk: 0 },
    // Postura de alerta. Ao ler o caso, firma a base e mantém as mãos livres.
    dckAlert: { hip: [-4, -80], ln: 8, hd: -4, hF: [32, -4], hB: [10, 14], fF: [34, 0], fB: [-30, 0], aux: 0, nk: 0 },
    dckExposedReady: { hip: [-5, -80], ln: 8, hd: -5, hF: [30, -12], hB: [5, 22], fF: [33, 0], fB: [-31, 0] },
    // Locomoção
    dckCrouch: { hip: [-2, -54], ln: 22, hd: -4, hF: [28, 22], hB: [8, 28], fF: [34, 0], fB: [-32, 0] },
    dckRise: { hip: [0, -92], ln: 4, hd: -10, hF: [24, -14], hB: [-18, 8], fF: [20, -32], fB: [-10, -14] },
    dckApex: { hip: [0, -90], ln: 10, hd: -2, hF: [28, -2], hB: [-14, 12], fF: [24, -40], fB: [-8, -30] },
    dckFall: { hip: [0, -90], ln: 8, hd: 4, hF: [28, 10], hB: [-20, 16], fF: [22, -12], fB: [-16, -4] },
    dckTuck: { hip: [0, -86], ln: 24, hd: 8, hF: [22, 16], hB: [10, 22], fF: [24, -46], fB: [4, -38] },
    dckLand: { hip: [2, -54], ln: 24, hd: -2, hF: [32, 22], hB: [8, 28], fF: [38, 0], fB: [-38, 0] },
    dckBrake: { hip: [-14, -66], ln: -10, hd: 6, hF: [34, 4], hB: [-22, 14], fF: [46, 0], fB: [-26, 0] },
    dckDash: { hip: [14, -66], ln: 32, hd: -12, hF: [34, 12], hB: [-24, 18], fF: [46, -4], fB: [-48, -8] },
    dckHop: { hip: [-10, -86], ln: -12, hd: 4, hF: [28, 4], hB: [-18, 16], fF: [24, -18], fB: [-22, -26] },
    dckAirDash: { hip: [0, -88], ln: 34, hd: -14, hF: [40, 4], hB: [-28, 12], fF: [-14, -36], fB: [-42, -24] },
    dckWall: { hip: [-14, -74], ln: -8, hd: 8, hF: [28, 4], hB: [-28, -24], fF: [12, -34], fB: [-34, -8] },
    dckWallKick: { hip: [8, -86], ln: 28, hd: -10, hF: [32, 8], hB: [-30, 6], fF: [18, -42], fB: [-42, -10] },
    // Reações de dano
    dckHitHi: { hip: [-10, -80], ln: -22, hd: -26, hF: [24, 18], hB: [-28, 10], fF: [28, 0], fB: [-32, 0] },
    dckHitMid: { hip: [-14, -70], ln: 34, hd: 18, hF: [16, 32], hB: [-16, 30], fF: [28, 0], fB: [-36, 0] },
    dckHitLow: { hip: [-6, -58], ln: 28, hd: -8, hF: [32, 22], hB: [-24, 14], fF: [18, -12], fB: [-36, 0] },
    // Cenas (entrada, vitória, fidgets)
    dckStand: { hip: [-2, -84], ln: 2, hd: 2, hF: [14, 34], hB: [-8, 36], fF: [18, 0], fB: [-18, 0] },
    dckBadgeShow: { hip: [-2, -84], ln: 2, hd: -4, hF: [42, -16], hB: [-6, 26], fF: [24, 0], fB: [-22, 0], aux: 3, pl: 18, pa: -6, glow: 0.7 },
    dckRackSlide: { hip: [-2, -82], ln: 8, hd: 4, hF: [34, -6], hB: [28, -10], fF: [28, 0], fB: [-26, 0], aux: 1, pl: 24, pa: 0, glow: 0.3 },
    dckCuffSnap: { hip: [-2, -84], ln: 4, hd: -2, hF: [38, -12], hB: [18, 12], fF: [26, 0], fB: [-24, 0], aux: 4, pl: 18, pa: 0, glow: 0.45 },
    dckHolster: { hip: [-2, -84], ln: 2, hd: -6, hF: [10, 12], hB: [-10, 32], fF: [20, 0], fB: [-20, 0], aux: 1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'dckCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'dckCrouch'], [4, 'dckRise', 'o'], [14, 'dckApex', 'sine'], [22, 'dckFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'dckCrouch'], [4, { p: 'dckRise', ln: -12 }, 'o'], [14, 'dckApex', 'sine'], [22, 'dckFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'dckFall'], [16, { p: 'dckFall', hd: 6, fB: [-18, -2] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'dckTuck', gh: 0.4 }], [5, { p: 'dckTuck', rot: 120 }, 'i2'], [12, { p: 'dckTuck', rot: 320 }, 'o2'], [19, { p: 'dckFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'dckTuck', gh: 0.4 }], [5, { p: 'dckTuck', rot: -120 }, 'i2'], [12, { p: 'dckTuck', rot: -320 }, 'o2'], [19, { p: 'dckFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'dckLand', sq: 0.88 }], [4, { p: 'dckLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'dckDash', gh: 0.9 }, 'o'], [10, { p: 'dckDash', gh: 0.6 }], [14, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'dckHop', gh: 0.7 }, 'o'], [12, { p: 'dckHop', gh: 0.35 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'dckAirDash', gh: 1 }], [3, { p: 'dckAirDash', gh: 0.9 }, 'o'], [10, { p: 'dckAirDash', gh: 0.5 }], [14, { p: 'dckFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'dckWall', sq: 0.94 }], [4, { p: 'dckWall', sq: 1 }, 'o'], [30, { p: 'dckWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'dckWall'], [2, 'dckWallKick', 'snap'], [7, { p: 'dckTuck', rot: -140 }, 'o'], [13, { p: 'dckTuck', rot: -320 }], [19, { p: 'dckFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'dckBrake', sq: 0.94 }], [6, { p: 'dckBrake', hip: [-16, -64], sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 2 },
    // Gestos de descanso (fidgets)
    'fid.dckBadge': {
      k: [
        [0, 'ready'],
        [10, 'dckBadgeShow', 'o'],
        [24, { p: 'dckBadgeShow', hd: -2, glow: 0.9 }, 'sine'],
        [38, 'ready', 'sine'],
      ],
      blend: 3,
    },
    'fid.dckCheckMag': {
      k: [
        [0, 'ready'],
        [9, 'dckRackSlide', 'o'],
        [16, { p: 'dckRackSlide', hB: [18, -12], hd: 6 }, 'snap'],
        [24, { p: 'dckRackSlide', hB: [28, -8], hd: 2 }, 'o'],
        [38, 'ready', 'sine'],
      ],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'dckHitHi', hd: -14 }], [3, 'dckHitHi', 'o'], [9, { p: 'dckHitHi', hd: -20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'dckHitMid', ln: 22 }], [3, 'dckHitMid', 'o'], [9, { p: 'dckHitMid', hd: 14 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'dckHitLow'], [3, { p: 'dckHitLow', hip: [-8, -54], ln: 34 }, 'o'], [9, 'dckHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // Entrada: abre o distintivo LAPD dourado, puxa o ferrolho da pistola de serviço e assume a guarda
    intro: {
      k: [
        [0, 'dckStand'], [16, { p: 'dckStand', hd: -4 }, 'sine'],
        [30, 'dckBadgeShow', 'o'], [56, { p: 'dckBadgeShow', glow: 1 }, 'sine'],
        [72, 'dckRackSlide', 'o'], [82, { p: 'dckRackSlide', hB: [16, -12], glow: 0.6 }, 'snap'],
        [94, { p: 'dckRackSlide', hB: [30, -8] }, 'o'], [118, 'ready', 'sine'],
      ],
      blend: 2,
    },
    // Vitória: guarda a pistola no coldre, gira as algemas e exibe o distintivo com postura serena
    victory: {
      k: [
        [0, 'ready'], [14, 'dckHolster', 'o'], [30, 'dckCuffSnap', 'o'],
        [48, { p: 'dckCuffSnap', hF: [42, -18], glow: 0.7 }, 'snap'],
        [68, 'dckBadgeShow', 'io'], [104, { p: 'dckBadgeShow', hd: -6, glow: 0.85 }, 'sine'],
      ],
      blend: 3,
    },
  },
};

// Respiração vigilante de detetive: ombros calmos e leitura constante do alvo
CHAR_DEFS.decker.look.idleFn = (out, t) => {
  const b = Math.sin(t * 2.05);
  out[PX.ln] += b * 1.1;
  out[PX.hd] -= Math.sin(t * 2.05 - 0.6) * 1.3;
  out[PX['hip.1']] += Math.sin(t * 2.05 + 0.4) * 1.0;
  out[PX['hF.1']] += Math.sin(t * 2.05 + 0.8) * 1.6;
};
