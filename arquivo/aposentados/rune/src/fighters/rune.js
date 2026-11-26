// Lutador Rúnico: pugilista arcano de curta distância, com inscrições ligadas ao corpo físico 3.0.
'use strict';

// Desenha uma inscrição geométrica num referencial local, sem depender da orientação da tela.
function drawBodyRune(ctx, x, y, ux, uy, size, shape, face) {
  const nx = -uy * face, ny = ux * face;
  const at = (u, v) => [x + (nx * u + ux * v) * size, y + (ny * u + uy * v) * size];
  const line = (a, b) => { ctx.moveTo(...at(a[0], a[1])); ctx.lineTo(...at(b[0], b[1])); };
  ctx.beginPath();
  line([0, -1], [0, 1]);
  if (shape === 0) {
    line([0, -0.8], [0.55, -0.2]); line([0.55, -0.2], [0, 0.25]);
    line([0, 0.25], [-0.5, 0.85]);
  } else if (shape === 1) {
    line([-0.55, -0.3], [0.55, 0.3]); line([-0.55, 0.3], [0.55, -0.3]);
  } else {
    line([0, -0.85], [0.6, -0.2]); line([0.6, -0.2], [0, 0.35]);
    line([0, 0.35], [-0.6, -0.2]); line([-0.6, -0.2], [0, -0.85]);
  }
  ctx.stroke();
}

// O arco segmentado é construído em coordenadas físicas, inclusive ao inverter o lutador.
function drawRuneArc(ctx, x, y, r, a0, a1, face) {
  ctx.beginPath();
  for (let i = 0; i <= 12; i++) {
    const a = lerp(a0, a1, i / 12), px = x + face * Math.cos(a) * r, py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

// Dois círculos de escrita orbitam atrás do corpo, sem depender do giro ou da posição da câmera.
function drawRuneHalo(ctx, S, view) {
  const s = S.R.s, t = view.t / 60, glow = S.P[PX.glow], face = Math.sign(S.face) || 1;
  const x = lerp(S.hip[0], S.neck[0], 0.53), y = lerp(S.hip[1], S.neck[1], 0.53);
  const r = (43 + Math.min(1, glow) * 7) * s;
  ctx.save();
  ctx.globalAlpha = S.P[PX.vis] * (0.48 + Math.min(1, glow) * 0.28);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1aa69b'; ctx.lineWidth = 5 * s;
  for (let i = 0; i < 4; i++) {
    const a = t * 0.35 + i * TAU / 4;
    drawRuneArc(ctx, x, y, r, a + 0.16, a + TAU / 4 - 0.18, face);
  }
  ctx.strokeStyle = '#a1fff0'; ctx.lineWidth = 1.2 * s;
  for (let i = 0; i < 4; i++) {
    const a = t * 0.35 + i * TAU / 4;
    drawRuneArc(ctx, x, y, r, a + 0.16, a + TAU / 4 - 0.18, face);
  }
  ctx.strokeStyle = '#d9ac61'; ctx.lineWidth = 1.5 * s;
  for (let i = 0; i < 4; i++) {
    const a = -t * 0.24 + i * TAU / 4;
    drawRuneArc(ctx, x, y, r * 0.79, a + 0.2, a + TAU / 4 - 0.2, face);
  }
  ctx.strokeStyle = '#f6d596'; ctx.lineWidth = 1.6 * s;
  for (let i = 0; i < 6; i++) {
    const a = -t * 0.28 + i * TAU / 6;
    const ux = face * Math.cos(a), uy = Math.sin(a);
    const px = x + ux * r * 1.12, py = y + uy * r * 1.12;
    drawBodyRune(ctx, px, py, ux, uy, 3.5 * s, i % 3, face);
    ctx.beginPath(); ctx.moveTo(x + ux * r * 0.86, y + uy * r * 0.86); ctx.lineTo(x + ux * r * 0.94, y + uy * r * 0.94); ctx.stroke();
  }
  ctx.restore();
}

// Colete, cinturão e braçadeiras são calculados a partir das juntas físicas do motor 3.0.
function drawRuneClothes(ctx, S) {
  const s = S.R.s, hip = S.hip, neck = S.neck, face = Math.sign(S.face) || 1;
  const dx = neck[0] - hip[0], dy = neck[1] - hip[1], d = Math.hypot(dx, dy) || 1;
  const ux = dx / d, uy = dy / d, nx = -uy * face, ny = ux * face;
  const point = (t, side) => [hip[0] + dx * t + nx * side * s, hip[1] + dy * t + ny * side * s];
  const path = points => { ctx.beginPath(); ctx.moveTo(...points[0]); for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]); ctx.closePath(); };
  const line = (a, b) => { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); };

  ctx.save(); ctx.globalAlpha = S.P[PX.vis]; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // Colete assimétrico e gola dourada, com recortes que deixam os braços visíveis.
  ctx.fillStyle = '#103d42'; ctx.strokeStyle = '#d8aa55'; ctx.lineWidth = 2 * s;
  path([point(0.03, -16), point(0.91, -19), point(1.01, -5), point(0.84, 1), point(1.01, 13), point(0.88, 17), point(0.03, 16)]);
  ctx.fill(); ctx.stroke();
  // Ombreira de couro, rebites e bainha escalonada distinguem o perfil em movimento.
  ctx.fillStyle = '#235f5b'; ctx.strokeStyle = '#efc774'; ctx.lineWidth = 1.8 * s;
  path([point(0.83, -20), point(1.03, -15), point(0.93, -4), point(0.7, -8)]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d5ac61';
  for (const t of [0.16, 0.27, 0.38]) {
    const p = point(t, -12); ctx.beginPath(); ctx.arc(p[0], p[1], 1.4 * s, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = '#286b68'; ctx.lineWidth = 5 * s;
  line(point(0.81, -12), point(0.13, 9));
  ctx.strokeStyle = '#f1c773'; ctx.lineWidth = 1.5 * s;
  line(point(0.81, -12), point(0.13, 9));
  ctx.strokeStyle = '#dbaf5e'; ctx.lineWidth = 4 * s;
  line(point(0.12, -15), point(0.12, 15));
  // Selo no peito e inscrições nas duas manoplas.
  const chest = point(0.58, 3);
  ctx.fillStyle = '#102b31'; ctx.strokeStyle = '#f0c977'; ctx.lineWidth = 1.7 * s;
  ctx.beginPath(); ctx.arc(chest[0], chest[1], 8.5 * s, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#8ef9e2'; ctx.lineWidth = 1.5 * s;
  drawBodyRune(ctx, chest[0], chest[1], ux, uy, 4.5 * s, 2, face);
  for (const [elbow, hand] of [[S.eB, S.hB], [S.eF, S.hF]]) {
    const ax = hand[0] - elbow[0], ay = hand[1] - elbow[1], len = Math.hypot(ax, ay) || 1;
    const fx = ax / len, fy = ay / len;
    const start = [elbow[0] + ax * 0.38, elbow[1] + ay * 0.38];
    const end = [elbow[0] + ax * 0.85, elbow[1] + ay * 0.85];
    ctx.strokeStyle = '#183d3f'; ctx.lineWidth = 14 * s; line(start, end);
    ctx.strokeStyle = '#d5a95d'; ctx.lineWidth = 2.3 * s; line(start, end);
    const perpendicular = [-fy * face, fx * face];
    for (const p of [start, end]) {
      ctx.strokeStyle = '#dfb968'; ctx.lineWidth = 2 * s;
      line([p[0] - perpendicular[0] * 6 * s, p[1] - perpendicular[1] * 6 * s], [p[0] + perpendicular[0] * 6 * s, p[1] + perpendicular[1] * 6 * s]);
    }
    const mx = lerp(start[0], end[0], 0.55), my = lerp(start[1], end[1], 0.55);
    ctx.strokeStyle = '#7cf3dd'; ctx.lineWidth = 1.6 * s;
    drawBodyRune(ctx, mx, my, fx, fy, 5 * s, 0, face);
    ctx.strokeStyle = '#9ffff0'; ctx.lineWidth = 1.2 * s;
    ctx.beginPath(); ctx.arc(hand[0], hand[1], (5 + Math.min(1, S.P[PX.glow]) * 2) * s, 0, TAU); ctx.stroke();
  }
  // A marca da testa acompanha a posição e a inclinação do tronco.
  const markX = S.head[0] + ux * 3 * s, markY = S.head[1] + uy * 3 * s;
  ctx.strokeStyle = '#f4d389'; ctx.lineWidth = 1.6 * s;
  drawBodyRune(ctx, markX, markY, ux, uy, 4 * s, 1, face);
  ctx.restore();
}

CHAR_DEFS.rune = {
  id: 'rune',
  engine: 3,
  name: 'Lutador Rúnico',
  short: 'RÚNICO',
  glyph: 'ᚱ',
  desc: 'Marca o inimigo com runas (até 3) e as detona com ↓ especial.',
  stats: {
    hp: 1060, walkF: 292, walkB: 232, run: 670,
    dashV: 1060, dashF: 16, dashInv: [2, 9], bdashV: 910, bdashF: 18, bdashInv: [1, 10],
    jumpV: 1370, jump2V: 1130, jumpX: 340, airAccel: 2600, airMax: 370, jumpPre: 3,
    gravity: 3300, fallMax: 1640, maxJumps: 2, weight: 1.02,
    airDashes: 1, airDashV: 1030, airDashF: 14, wallJumpX: 660,
  },
  rig: { scale: 1, lw: 16, tw: 19, hr: 22, weapon: null },
  look: {
    accent: '#46d8c7', ghost: '#82f4e3', tint: '#64ead6', glowRGB: '80,235,210',
    smearRGB: '93,240,216', pumpArms: true,
    drawBack: drawRuneHalo, drawFront: drawRuneClothes,
    idleFn(out, t) {
      const breath = Math.sin(t * TAU / 1.7);
      out[PX.glow] = 0.26 + breath * 0.11;
      out[PX['hF.1']] -= breath * 2.2;
      out[PX['hB.0']] -= breath * 1.8;
      out[PX.hd] += breath * 1.2;
    },
    gait: {
      walk: { fn(out, ph, dir) {
        const step = Math.sin(ph * TAU);
        out[PX.ln] += step * 3 * dir;
        out[PX['hF.0']] += step * 5; out[PX['hB.0']] -= step * 4;
        out[PX.glow] = 0.24 + (1 + step) * 0.05;
      } },
      run: { fn(out, ph, dir) {
        const step = Math.sin(ph * TAU);
        out[PX.ln] += step * 2.5 * dir;
        out[PX.hd] -= step * 2;
        out[PX.glow] = 0.3 + (1 + step) * 0.08;
      } },
    },
    acc: { type: 'headband', color: '#b6853f', tails: [{ n: 9, len: 55, w0: 6, w1: 2 }, { n: 7, len: 42, w0: 4, w1: 1.5, off: 3 }] },
    cloth: [
      { type: 'waist', cols: 4, rows: 7, w: 35, len: 56, color: '#123e42', edge: '#d6aa5b', line: 'rgba(91,225,205,0.45)', flare: 0.35, wind: 220, layer: 'back' },
      { type: 'strip', bone: ['hip', 'neck'], at: 0.1, cols: 2, rows: 8, w: 10, len: 79, color: '#319e92', edge: '#d9bd78', wind: 300, layer: 'back' },
      { type: 'strip', bone: ['hip', 'neck'], at: 0.08, cols: 2, rows: 6, w: 8, len: 48, color: '#225e59', edge: '#d9bd78', wind: 180, layer: 'front' },
    ],
  },
  poses: {
    ready: { hip: [-5, -76], ln: 8, hd: -3, hF: [46, -25], hB: [4, -7], fF: [40, 0], fB: [-38, 0], glow: 0.18 },
    guard: { hip: [-8, -72], ln: -4, hd: 5, hF: [35, -38], hB: [24, -20], fF: [40, 0], fB: [-38, 0], glow: 0.32 },
    run: { hip: [8, -79], ln: 27, hd: -7, hF: [-26, 24], hB: [38, 2] },
  },
  anims: {
    intro: {
      k: [[0, { p: 'kneel', hip: [-10, -48], ln: 35, hd: 18, hF: [20, 32], hB: [16, 38], glow: 0.1 }],
        [18, { p: 'kneel', hip: [-12, -44], ln: 46, hF: [28, 42], hB: [14, 45], glow: 0.25 }, 'i'],
        [40, { p: 'kneel', ln: 10, hd: -8, hF: [44, -36], hB: [14, -10], glow: 0.85 }, 'o'],
        [62, { p: 'stand', ln: -5, hF: [56, -42], hB: [-40, -24], glow: 1 }, 'back'],
        [87, { p: 'stand', ln: 3, hF: [42, -30], hB: [-30, -14], glow: 0.82 }, 'sine'],
        [107, { p: 'ready', ln: 15, hF: [54, -28], gh: 0.25, glow: 0.55 }, 'o'],
        [130, { p: 'ready', gh: 0 }, 'sine']], blend: 1,
    },
    victory: {
      k: [[0, 'ready'], [12, { p: 'ready', hip: [-10, -70], ln: -7, hF: [16, -6], hB: [-5, 14], glow: 0.45 }, 'i'],
        [30, { p: 'stand', ln: 5, hF: [46, -25], hB: [-26, -10], glow: 0.9 }, 'o'],
        [50, { p: 'stand', ln: -3, hd: -10, hF: [12, -62], hB: [4, 18], glow: 1 }, 'back'],
        [80, { p: 'stand', ln: 1, hd: -5, hF: [12, -56], hB: [4, 16], glow: 0.58 }, 'sine']], blend: 4,
    },
    dash: {
      k: [[0, 'ready'], [3, { p: 'run', hip: [12, -72], ln: 38, hF: [14, -20], gh: 1, glow: 0.8 }, 'o'],
        [7, { hip: [17, -73], ln: 42, hF: [24, -26], hB: [-30, 34], gh: 0.95 }, 'o'],
        [11, { hip: [10, -75], ln: 31, hF: [32, -20], hB: [-20, 28], gh: 0.7 }, 'sine'],
        [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2,
    },
    backdash: {
      k: [[0, 'ready'], [3, { p: 'hopBack', hF: [32, -30], gh: 0.8, glow: 0.6 }, 'o'],
        [12, { gh: 0.5 }], [19, { p: 'ready', gh: 0 }, 'sine']], blend: 2,
    },
    land: { k: [[0, { p: 'land', sq: 0.86, glow: 0.45 }], [3, { sq: 0.97 }], [10, { p: 'ready', sq: 1 }, 'sine']], blend: 1 },
  },
};
