// Domínio da Dimensão Negra — Dormam: arte sob medida do corpo, cabeça em chamas Faltine com faixas faciais negras,
// armadura de obsidiana com ombreiras pontiagudas, gola alta serrilhada, Fendas Espaciais no palco, feitiços `sigil` e HUD.
// Seguro tanto em partida quanto no boneco Puppet da seleção/grimório (env.M === null).
'use strict';

function drmFill(ctx, pts, fill, edge, w = 1.8) {
  poly(ctx, pts);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}

function drmSide(a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  return [-dy / L * w, dx / L * w];
}

const drmMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

function drmLimb(a, b, wa, wb) {
  const n0 = drmSide(a, b, wa), n1 = drmSide(a, b, wb);
  return [
    [a[0] + n0[0], a[1] + n0[1]],
    [b[0] + n1[0], b[1] + n1[1]],
    [b[0] - n1[0], b[1] - n1[1]],
    [a[0] - n0[0], a[1] - n0[1]],
  ];
}

function drmGlow(ctx, x, y, r, rgb, a) {
  if (a < 0.02 || r <= 0.5) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${clamp(a, 0, 1)})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  circle(ctx, x, y, r);
  ctx.fill();
  ctx.restore();
}

// ---------- Fendas Espaciais da Dimensão Negra ativas no palco (F.drmRifts) ----------
function drmDrawRifts(ctx, ex, env) {
  if (!env || !env.M || !ex || !ex.F || !ex.F.drmRifts || !ex.F.drmRifts.length) return;
  const rifts = ex.F.drmRifts;
  const t = (env.time || 0) + ex.t * 0.015;
  ctx.save();
  for (let i = 0; i < rifts.length; i++) {
    const rf = rifts[i];
    const lifeK = clamp(rf.life / Math.max(1, rf.maxLife || 420), 0, 1);
    const fadeIn = clamp((rf.maxLife - rf.life) / 10, 0, 1);
    const fadeOut = clamp(rf.life / 24, 0, 1);
    const vis = Math.min(fadeIn, fadeOut);
    if (vis < 0.02) continue;
    const pulse = 1 + (rf.pulse || 0) * 0.35 + Math.sin(t * 5.2 + i * 2.1) * 0.07;
    const rx = rf.x, ry = rf.y, R = 36 * pulse;

    ctx.save();
    ctx.globalAlpha = vis;
    drmGlow(ctx, rx, ry, R * 2.5, DRM_MAG_RGB, 0.38 + (rf.pulse || 0) * 0.35);

    // Fratura externa em cristal violeta-magenta girando
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(t * (i % 2 ? -1.4 : 1.4));
    const outer = [];
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * TAU;
      const rad = (k % 2 ? R * 1.18 : R * 0.72) * (1 + Math.sin(t * 7 + k) * 0.08);
      outer.push([Math.cos(a) * rad * 0.82, Math.sin(a) * rad * 1.32]);
    }
    drmFill(ctx, outer, DRM_MAG_DEEP, DRM_MAG_HI, 2.2);

    // Núcleo abissal rasgado da Dimensão Negra
    const inner = [];
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * TAU - t * 2.1;
      const rad = k % 2 ? R * 0.62 : R * 0.36;
      inner.push([Math.cos(a) * rad * 0.75, Math.sin(a) * rad * 1.25]);
    }
    drmFill(ctx, inner, DRM_VOID, DRM_MAG, 1.8);

    // Linhas geométricas arcanas internas
    ctx.strokeStyle = DRM_CORE;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -R * 0.85); ctx.lineTo(0, R * 0.85);
    ctx.moveTo(-R * 0.42, 0); ctx.lineTo(R * 0.42, 0);
    ctx.stroke();
    ctx.restore();

    // Arco de duração restante ao redor da Fenda
    ctx.strokeStyle = DRM_INK;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(rx, ry, R * 1.28, -Math.PI / 2, -Math.PI / 2 + TAU * lifeK);
    ctx.stroke();
    ctx.strokeStyle = DRM_MAG_HI;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(rx, ry, R * 1.28, -Math.PI / 2, -Math.PI / 2 + TAU * lifeK);
    ctx.stroke();

    // Cubos fraturados flutuantes orbitando a Fenda
    for (let c = 0; c < 3; c++) {
      const ca = t * 2.6 + c * (TAU / 3) + i;
      const cx = rx + Math.cos(ca) * (R * 1.45), cy = ry + Math.sin(ca) * (R * 0.75);
      const sz = 5.5 + (c % 2) * 2;
      drmFill(ctx, [[cx, cy - sz], [cx + sz, cy], [cx, cy + sz], [cx - sz, cy]], DRM_MAG, DRM_INK, 1.4);
    }
    ctx.restore();
  }
  ctx.restore();
}

// ---------- Fragmentos geométricos/runas da Dimensão Negra em órbita (OrbitSwarm) ----------
function drmDrawShards(ctx, ex, front, s, vis) {
  if (!ex || !ex.shards.ready) return;
  const power = Math.max(ex.powerW, ex.riftW, ex.glowW * 0.55);
  ctx.save();
  ctx.globalAlpha = vis;
  for (let i = 0; i < ex.shards.items.length; i++) {
    const q = ex.shards.items[i];
    if ((q.depth >= 0) !== front) continue;
    const ang = ex.t * 0.055 * (i % 2 ? 1 : -1) + i * 1.2;
    const r = (5.4 + power * 2.6) * q.sz * s;
    const a = (front ? 0.92 : 0.65) * (0.55 + power * 0.45);
    ctx.save();
    ctx.translate(q.x, q.y);
    ctx.rotate(ang);
    ctx.globalAlpha = vis * a;
    if (q.kind === 0) {
      // Cubo dimensional facetado
      drmFill(ctx, [[-r, -r * 0.6], [0, -r * 1.2], [r, -r * 0.6], [r, r * 0.6], [0, r * 1.2], [-r, r * 0.6]], DRM_ARMOR_HI, DRM_INK, 1.5);
      ctx.strokeStyle = DRM_MAG_HI;
      ctx.lineWidth = 1.2 * s;
      poly(ctx, [[0, -r * 1.1], [0, 0], [r * 0.9, -r * 0.55]]); ctx.stroke();
      poly(ctx, [[0, 0], [-r * 0.9, -r * 0.55]]); ctx.stroke();
    } else if (q.kind === 1) {
      // Prisma losangular aceso
      drmFill(ctx, [[0, -r * 1.45], [r * 0.85, 0], [0, r * 1.45], [-r * 0.85, 0]], DRM_MAG, DRM_INK, 1.4);
      ctx.fillStyle = DRM_CORE;
      circle(ctx, 0, 0, r * 0.34);
      ctx.fill();
    } else {
      // Anel rúnico hexagonal
      const hex = [];
      for (let k = 0; k < 6; k++) hex.push([Math.cos(k / 6 * TAU) * r, Math.sin(k / 6 * TAU) * r]);
      drmFill(ctx, hex, DRM_VOID, DRM_MAG, 1.6);
      ctx.fillStyle = DRM_MAG_HI;
      circle(ctx, 0, 0, r * 0.32);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

// ---------- Pernas: grevas de obsidiana-índigo com joelheiras pontiagudas e veios magenta ----------
function drmLeg(ctx, hip, knee, foot, s, f, R, back, pow) {
  const w0 = R.lw * 0.72, w1 = R.lw * 0.58, w2 = R.lw * 0.52;
  const armorCol = back ? DRM_ARMOR_SH : DRM_ARMOR;
  const edgeCol = back ? DRM_TRIM : DRM_TRIM_HI;

  drmFill(ctx, drmLimb(hip, knee, w0, w1), armorCol, DRM_INK, 2.3);
  drmFill(ctx, drmLimb(knee, foot, w1 * 0.98, w2 * 1.04), armorCol, DRM_INK, 2.3);

  // Linha energética geométrica descendo pela greva
  if (!back) {
    const n = drmSide(knee, foot, w1 * 0.38);
    ctx.strokeStyle = pow > 0.3 ? DRM_MAG : edgeCol;
    ctx.lineWidth = 1.7 * s;
    poly(ctx, [
      [lerp(knee[0], foot[0], 0.14) + n[0], lerp(knee[1], foot[1], 0.14) + n[1]],
      [lerp(knee[0], foot[0], 0.86) + n[0], lerp(knee[1], foot[1], 0.86) + n[1]],
    ]);
    ctx.stroke();
  }

  // Joelheira pontiaguda de senhor da guerra
  const ka = Math.atan2(foot[1] - hip[1], foot[0] - hip[0]);
  ctx.save();
  ctx.translate(knee[0], knee[1]);
  ctx.rotate(ka - Math.PI / 2);
  ctx.scale(f * s, s);
  drmFill(ctx, [[-8, -6], [10, -10], [16, -2], [9, 8], [-7, 6]], back ? DRM_ARMOR : DRM_ARMOR_HI, DRM_INK, 1.9);
  ctx.fillStyle = DRM_MAG;
  circle(ctx, 5, -1, 2.1);
  ctx.fill();
  ctx.restore();

  // Bota blindada de obsidiana com ponta afiada
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1));
  ctx.rotate(up);
  ctx.scale(f * s, s);
  drmFill(ctx, [[-10, -12], [-11, 1], [23, 1], [25, -4], [15, -10], [4, -12]], armorCol, DRM_INK, 2.1);
  ctx.strokeStyle = edgeCol;
  ctx.lineWidth = 1.6;
  poly(ctx, [[3, -9], [16, -6], [22, -2]]);
  ctx.stroke();
  ctx.restore();
}

// ---------- Tronco: armadura de obsidiana, linhas magenta, gola alta pontiaguda e ombreiras colossais ----------
function drmTorso(ctx, S, fr, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.15, ka = fr.fa;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];
  const pow = ex ? Math.max(ex.powerW, ex.glowW * 0.6) : 0.4;

  // GOLA ALTA SERRILHADA (emoldura a cabeça em chamas por trás!)
  const collar = [
    at(T * 0.9, -tw * 0.92),
    at(T * 1.56, -tw * 1.24),
    at(T * 1.46, -tw * 0.72),
    at(T * 1.68, -tw * 0.34),
    at(T * 1.42, 0),
    at(T * 1.62, tw * 0.44),
    at(T * 1.42, tw * 0.82),
    at(T * 0.9, tw * 0.76),
  ];
  drmFill(ctx, collar, DRM_ARMOR_SH, DRM_INK, 2.4);
  ctx.strokeStyle = DRM_TRIM_HI;
  ctx.lineWidth = 1.8 * s;
  poly(ctx, [at(T * 1.52, -tw * 1.16), at(T * 1.42, -tw * 0.7), at(T * 1.62, -tw * 0.34), at(T * 1.38, 0), at(T * 1.56, tw * 0.44)]);
  ctx.stroke();

  // Peitoral blindado de obsidiana-índigo em V imponente
  const chest = [
    at(T * 1.04, -tw * 0.86),
    at(T * 0.76, -tw * 0.96),
    at(T * 0.34, -tw * 0.64),
    at(-4 * s, -tw * 0.56),
    at(-4 * s, tw * 0.58),
    at(T * 0.36, tw * 0.68),
    at(T * 0.78, tw * 0.94),
    at(T * 1.04, tw * 0.82),
  ];
  const cg = ctx.createLinearGradient(S.neck[0], S.neck[1], S.hip[0], S.hip[1]);
  cg.addColorStop(0, DRM_ARMOR_HI);
  cg.addColorStop(0.5, DRM_ARMOR);
  cg.addColorStop(1, DRM_ARMOR_SH);
  drmFill(ctx, chest, cg, DRM_INK, 2.5);

  // Linhas geométricas de energia magenta gravadas no peitoral
  ctx.strokeStyle = mixHex(DRM_TRIM, DRM_MAG, 0.55 + pow * 0.45);
  ctx.lineWidth = 2.2 * s;
  poly(ctx, [at(T * 0.92, -tw * 0.65), at(T * 0.58, 0), at(T * 0.92, tw * 0.64)]);
  ctx.stroke();
  poly(ctx, [at(T * 0.58, 0), at(T * 0.14, 0)]);
  ctx.stroke();
  poly(ctx, [at(T * 0.46, -tw * 0.5), at(T * 0.32, 0), at(T * 0.46, tw * 0.52)]);
  ctx.stroke();

  // Núcleo planar brilhante no centro do peito
  const coreP = at(T * 0.62, tw * 0.08);
  drmFill(ctx, [
    at(T * 0.72, tw * 0.08),
    at(T * 0.62, tw * 0.3),
    at(T * 0.52, tw * 0.08),
    at(T * 0.62, -tw * 0.14),
  ], DRM_MAG, DRM_INK, 1.6);
  ctx.fillStyle = DRM_CORE;
  circle(ctx, coreP[0], coreP[1], (2.8 + pow * 1.8) * s);
  ctx.fill();
  if (pow > 0.2) drmGlow(ctx, coreP[0], coreP[1], (18 + pow * 14) * s, DRM_MAG_RGB, 0.35 + pow * 0.4);

  // Cinturão de guerra planar com placas angulares
  drmFill(ctx, [
    at(10 * s, -tw * 0.7), at(10 * s, tw * 0.72), at(-6 * s, tw * 0.76), at(-12 * s, tw * 0.1), at(-6 * s, -tw * 0.72),
  ], DRM_ARMOR_SH, DRM_INK, 2.1);
  drmFill(ctx, [at(8 * s, tw * 0.12), at(2 * s, tw * 0.42), at(-6 * s, tw * 0.12), at(2 * s, -tw * 0.18)], DRM_TRIM, DRM_INK, 1.6);

  // OMBREIRAS COLOSSAIS PONTIAGUDAS (jagged spiked pauldrons)
  for (const side of [-1, 1]) {
    const pld = [
      at(T * 1.02, side * tw * 0.52),
      at(T * 1.24, side * tw * 1.15),
      at(T * 1.08, side * tw * 1.48),
      at(T * 0.86, side * tw * 1.38),
      at(T * 0.74, side * tw * 0.94),
      at(T * 0.84, side * tw * 0.54),
    ];
    drmFill(ctx, pld, side > 0 ? DRM_ARMOR_HI : DRM_ARMOR, DRM_INK, 2.4);
    ctx.strokeStyle = DRM_MAG_HI;
    ctx.lineWidth = 1.7 * s;
    poly(ctx, [at(T * 1.02, side * tw * 0.64), at(T * 1.16, side * tw * 1.14), at(T * 1.02, side * tw * 1.36)]);
    ctx.stroke();
  }
}

// ---------- Braços & Manoplas blindadas crepitando com fogo da Dimensão Negra ----------
function drmArm(ctx, sh, el, hand, s, f, R, back, ex) {
  const w0 = R.lw * 0.6, w1 = R.lw * 0.52, w2 = R.lw * 0.54;
  const colA = back ? DRM_ARMOR_SH : DRM_ARMOR;
  const colG = back ? DRM_ARMOR : DRM_ARMOR_HI;
  const pow = ex ? Math.max(ex.powerW, ex.glowW) : 0.4;

  drmFill(ctx, drmLimb(sh, el, w0, w1), colA, DRM_INK, 2.2);
  ctx.fillStyle = colA;
  circle(ctx, el[0], el[1], w1 * 0.92);
  ctx.fill();

  // Manopla blindada com punho pontiagudo
  const wrist = drmMix(el, hand, 0.85);
  drmFill(ctx, drmLimb(el, wrist, w1 * 1.14, w2 * 1.16), colG, DRM_INK, 2.3);
  const rim = drmSide(el, hand, w1 * 1.15);
  ctx.strokeStyle = DRM_MAG;
  ctx.lineWidth = 1.8 * s;
  poly(ctx, [[el[0] + rim[0] * 0.75, el[1] + rim[1] * 0.75], [wrist[0] + rim[0] * 0.55, wrist[1] + rim[1] * 0.55]]);
  ctx.stroke();

  // Garras / mão blindada crepitando com energia Faltine
  const ha = Math.atan2(hand[1] - el[1], hand[0] - el[0]);
  ctx.save();
  ctx.translate(hand[0], hand[1]);
  ctx.rotate(ha);
  ctx.scale(s, s * f);
  drmFill(ctx, [[-4, -7.5], [8, -8.5], [14, -4], [12, 0], [14, 4.5], [7, 8], [-4, 7]], back ? DRM_ARMOR_SH : DRM_ARMOR_HI, DRM_INK, 1.9);
  ctx.fillStyle = DRM_MAG_HI;
  circle(ctx, 6, 0, 2.6 + pow * 1.4);
  ctx.fill();
  ctx.restore();

  if (!back || pow > 0.35) {
    drmGlow(ctx, hand[0], hand[1], (15 + pow * 14) * s, DRM_MAG_RGB, 0.28 + pow * 0.42);
  }
}

// ---------- CABEÇA EM CHAMAS CÓSMICAS FALTINE + FAIXAS FACIAIS NEGRAS + OLHOS FLAMEJANTES ----------
function drmHead(ctx, S, ex) {
  const hr = S.R.hr, c = S.head, f = Math.sign(S.face) || 1, s = S.R.s;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1;
  ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  const at = (a, b) => [c[0] + ux * a * hr + nx * b * hr, c[1] + uy * a * hr + ny * b * hr];
  const ph = ex ? ex.flamePhase : 0;
  const pow = ex ? Math.max(ex.powerW, ex.glowW * 0.8) : 0.45;
  const w1 = Math.sin(ph * 1.7) * 0.14, w2 = Math.cos(ph * 2.3) * 0.16, w3 = Math.sin(ph * 3.1 + 1.2) * 0.12;

  // Pescoço de obsidiana sombria
  ctx.strokeStyle = DRM_INK; ctx.lineWidth = 11 * s; ctx.lineCap = 'round';
  poly(ctx, [S.neck, drmMix(S.neck, c, 0.55)]); ctx.stroke();
  ctx.strokeStyle = DRM_ARMOR_SH; ctx.lineWidth = 7.5 * s;
  poly(ctx, [S.neck, drmMix(S.neck, c, 0.55)]); ctx.stroke();

  // Halo cósmico da cabeça flamejante
  drmGlow(ctx, c[0] + ux * hr * 0.35, c[1] + uy * hr * 0.35, hr * (2.6 + pow * 0.7), DRM_MAG_RGB, 0.45 + pow * 0.35);

  // 1) COROA DE CHAMAS EXTERNA (roxo-magenta rugindo para o alto!)
  const outerFlame = [
    at(-0.98, -0.78), at(-0.4, -1.16), at(0.28, -1.26),
    at(1.15 + w1, -1.12), at(1.72 + w2, -0.72), at(1.32, -0.44),
    at(2.35 + pow * 0.45 + w3, -0.05 + w1 * 0.5),
    at(1.46, 0.34), at(1.88 + w1, 0.72), at(1.16 + w2, 0.96),
    at(0.45, 1.18), at(-0.35, 1.14), at(-0.96, 0.84), at(-1.14, 0.05),
  ];
  const fg = ctx.createRadialGradient(c[0], c[1], hr * 0.15, c[0] + ux * hr * 0.6, c[1] + uy * hr * 0.6, hr * 2.2);
  fg.addColorStop(0, DRM_CORE);
  fg.addColorStop(0.42, DRM_MAG);
  fg.addColorStop(0.85, DRM_MAG_DEEP);
  fg.addColorStop(1, '#310454');
  drmFill(ctx, outerFlame, fg, DRM_INK, 2.3);

  // 2) CHAMA INTERMEDIÁRIA BRILHANTE (magenta -> rosa incandescente)
  const midFlame = [
    at(-0.88, -0.68), at(0.0, -0.96), at(0.85, -0.84),
    at(1.56 + w2, -0.35), at(1.18, 0.02), at(1.78 + w1, 0.32),
    at(0.95, 0.88), at(0.0, 0.98), at(-0.86, 0.74), at(-1.02, 0.04),
  ];
  drmFill(ctx, midFlame, DRM_MAG, null);

  // 3) NÚCLEO INCANDESCENTE DO ROSTO (branco-lilás ardente)
  const coreFace = [
    at(-0.74, -0.52), at(0.18, -0.74), at(0.86, -0.44),
    at(1.18 + w3, 0.04), at(0.82, 0.66), at(0.04, 0.84), at(-0.74, 0.58), at(-0.86, 0.04),
  ];
  const cg = ctx.createRadialGradient(c[0] + nx * hr * 0.25, c[1] + ny * hr * 0.25, hr * 0.1, c[0], c[1], hr * 1.15);
  cg.addColorStop(0, DRM_CORE);
  cg.addColorStop(0.6, DRM_MAG_HI);
  cg.addColorStop(1, DRM_MAG);
  drmFill(ctx, coreFace, cg, null);

  // 4) INCONFUNDÍVEIS FAIXAS FACIAIS NEGRAS VERTICAIS DE DORMAMMU!
  ctx.save();
  ctx.strokeStyle = DRM_INK;
  ctx.lineCap = 'round';
  const bands = [
    [-0.58, 2.5], [-0.26, 2.8], [0.08, 3.0], [0.42, 2.7], [0.72, 2.3],
  ];
  for (const [bx, lw] of bands) {
    ctx.lineWidth = lw * s;
    poly(ctx, [
      at(0.86 - Math.abs(bx) * 0.25, bx - 0.06),
      at(0.32, bx + 0.04),
      at(-0.22, bx + 0.05),
      at(-0.78 + Math.abs(bx) * 0.2, bx - 0.04),
    ]);
    ctx.stroke();
  }
  ctx.restore();

  // 5) OLHOS FEROZES FLAMEJANTES (amarelo-violeta incandescente sobre órbitas negras)
  const drawEye = (eyA, eyB, sz) => {
    const p = at(eyA, eyB);
    drmFill(ctx, [
      [p[0] - nx * hr * 0.24 * sz + ux * hr * 0.14 * sz, p[1] - ny * hr * 0.24 * sz + uy * hr * 0.14 * sz],
      [p[0] + nx * hr * 0.24 * sz + ux * hr * 0.03 * sz, p[1] + ny * hr * 0.24 * sz + uy * hr * 0.03 * sz],
      [p[0] + nx * hr * 0.16 * sz - ux * hr * 0.14 * sz, p[1] + ny * hr * 0.16 * sz - uy * hr * 0.14 * sz],
      [p[0] - nx * hr * 0.18 * sz - ux * hr * 0.06 * sz, p[1] - ny * hr * 0.18 * sz - uy * hr * 0.06 * sz],
    ], DRM_INK, null);
    drmFill(ctx, [
      [p[0] - nx * hr * 0.18 * sz + ux * hr * 0.09 * sz, p[1] - ny * hr * 0.18 * sz + uy * hr * 0.09 * sz],
      [p[0] + nx * hr * 0.2 * sz + ux * hr * 0.01 * sz, p[1] + ny * hr * 0.2 * sz + uy * hr * 0.01 * sz],
      [p[0] + nx * hr * 0.11 * sz - ux * hr * 0.08 * sz, p[1] + ny * hr * 0.11 * sz - uy * hr * 0.08 * sz],
      [p[0] - nx * hr * 0.12 * sz - ux * hr * 0.03 * sz, p[1] - ny * hr * 0.12 * sz - uy * hr * 0.03 * sz],
    ], DRM_EYE, null);
    ctx.fillStyle = '#ffffff';
    circle(ctx, p[0] + nx * hr * 0.02, p[1] + ny * hr * 0.02, 1.5 * sz * s);
    ctx.fill();
  };
  drawEye(0.12, 0.22, 1.0);
  drawEye(0.14, 0.64, 0.85);
}

// ---------- Feitiços e construtos da Dimensão Negra na junta `S.sigil` ----------
function drmDrawSigil(ctx, S, ex, env) {
  if (!ex || !S.sigil || ex.sAlpha < 0.04) return;
  const [sx, sy] = S.sigil, [hx, hy] = S.hF;
  const s = S.R.s, t = (env && env.time) || ex.t / 60;
  const a = ex.sAlpha * S.P[PX.vis];
  const aux = ex.aux || 0;
  const pow = Math.max(ex.powerW, ex.glowW);
  const ang = Math.atan2(sy - hy, sx - hx);

  ctx.save();
  ctx.globalAlpha = a;
  if (aux === 0) {
    // 0: Orbe Faltine de chamas cósmicas + anel rúnico hexagonal
    const R = (13 + pow * 8) * s;
    drmGlow(ctx, sx, sy, R * 2.5, DRM_MAG_RGB, 0.55);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(t * 2.8);
    const hex = [];
    for (let i = 0; i < 6; i++) hex.push([Math.cos(i / 6 * TAU) * R * 1.28, Math.sin(i / 6 * TAU) * R * 1.28]);
    drmFill(ctx, hex, null, DRM_MAG_HI, 1.8 * s);
    ctx.restore();
    ctx.fillStyle = DRM_INK; circle(ctx, sx, sy, R * 0.96); ctx.fill();
    ctx.fillStyle = DRM_MAG; circle(ctx, sx, sy, R * 0.8); ctx.fill();
    ctx.fillStyle = DRM_CORE; circle(ctx, sx, sy, R * 0.42); ctx.fill();
  } else if (aux === 1) {
    // 1: Lâmina Planar fraturada saindo da mão até `S.sigil`
    const L = Math.max(46 * s, Math.hypot(sx - hx, sy - hy));
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(ang);
    drmGlow(ctx, L * 0.55, 0, L * 0.65, DRM_MAG_RGB, 0.48);
    drmFill(ctx, [
      [0, -4 * s], [L * 0.25, -13 * s], [L * 0.78, -9 * s], [L * 1.12, 0],
      [L * 0.78, 9 * s], [L * 0.25, 13 * s], [0, 4 * s],
    ], DRM_MAG, DRM_INK, 2.4);
    drmFill(ctx, [[L * 0.12, 0], [L * 0.72, -3.5 * s], [L * 1.0, 0], [L * 0.72, 3.5 * s]], DRM_CORE, null);
    ctx.restore();
  } else if (aux === 2) {
    // 2: Garra / Mão Espectral Colossal da Dimensão Negra
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(ang);
    const R = (24 + pow * 10) * s;
    drmGlow(ctx, 0, 0, R * 2.1, DRM_MAG_RGB, 0.52);
    drmFill(ctx, [
      [-R * 0.8, -R * 0.55], [0, -R * 0.85], [R * 1.15, -R * 0.95], [R * 0.45, -R * 0.35],
      [R * 1.35, -R * 0.15], [R * 0.45, R * 0.1], [R * 1.2, R * 0.65], [R * 0.2, R * 0.55],
      [-R * 0.75, R * 0.6],
    ], DRM_MAG_DEEP, DRM_MAG_HI, 2.2);
    ctx.fillStyle = DRM_CORE;
    circle(ctx, -R * 0.12, 0, R * 0.28);
    ctx.fill();
    ctx.restore();
  } else if (aux === 3) {
    // 3: Escudo Hexagonal de Compressão Planar
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(t * 1.6);
    const R = (30 + ex.shieldW * 16) * s;
    drmGlow(ctx, 0, 0, R * 1.9, DRM_MAG_RGB, 0.45 + ex.shieldW * 0.35);
    const hex = [];
    for (let i = 0; i < 6; i++) hex.push([Math.cos(i / 6 * TAU) * R, Math.sin(i / 6 * TAU) * R]);
    drmFill(ctx, hex, 'rgba(108,16,153,0.42)', DRM_MAG_HI, 2.8 * s);
    const hexIn = hex.map(p => [p[0] * 0.62, p[1] * 0.62]);
    drmFill(ctx, hexIn, 'rgba(232,56,255,0.28)', DRM_CORE, 1.6 * s);
    ctx.restore();
  } else {
    // 4: Foco de Fenda / Raio do Abismo
    const L = Math.max(40 * s, Math.hypot(sx - hx, sy - hy));
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(ang);
    drmGlow(ctx, L, 0, 42 * s, DRM_MAG_RGB, 0.65);
    drmFill(ctx, [[0, -6 * s], [L, -14 * s], [L + 18 * s, 0], [L, 14 * s], [0, 6 * s]], DRM_MAG, DRM_INK, 2.0);
    drmFill(ctx, [[4 * s, -2.5 * s], [L + 10 * s, 0], [4 * s, 2.5 * s]], DRM_CORE, null);
    ctx.restore();
  }
  ctx.restore();
}

// ---------- Registro visual e HUD em DRM_DEF.look (CHAR_DEFS.dormam.look) ----------
Object.assign(DRM_DEF.look, {
  attach: drmAttach,

  hudLabel(M, F) {
    if (F.drmPower === undefined) return null;
    const rn = (F.drmRifts && F.drmRifts.length) || 0;
    const pw = Math.round(F.drmPower || 0);
    if (rn >= 2 && pw >= 3) return { text: 'DOMÍNIO MÁXIMO', color: DRM_EYE };
    if (rn > 0) return { text: `FENDAS ×${rn} · PODER ${pw}`, color: DRM_MAG_HI };
    if (pw > 0) return { text: `PODER ${pw}/3`, color: DRM_TRIM_HI };
    return { text: 'DIMENSÃO NEGRA', color: '#b48fd9' };
  },

  hudDraw(ctx, M, F, B) {
    if (F.drmPower === undefined) return;
    const K = B.K, left = B.side === 0, dir = left ? 1 : -1;
    const w = Math.min(B.w * 0.62, 184 * K);
    const cy = B.y + B.h + 13 * K;
    const boxX = left ? B.x : B.x + B.w - w;
    const rifts = F.drmRifts || [];
    const pw = clamp(Math.round(F.drmPower || 0), 0, 3);
    const pulse = 0.5 + 0.5 * Math.sin(((M && M.frame) || 0) * 0.18);

    ctx.save();
    // Moldura obsidiana da barra da Dimensão Negra
    ctx.fillStyle = 'rgba(10,5,18,0.86)';
    ctx.strokeStyle = DRM_TRIM;
    ctx.lineWidth = 1.3 * K;
    ctx.fillRect(boxX - 2 * K, cy - 10 * K, w + 4 * K, 20 * K);
    ctx.strokeRect(boxX - 2 * K, cy - 10 * K, w + 4 * K, 20 * K);

    // 2 Losangos de Fendas Espaciais (com barra de vida da fenda)
    for (let i = 0; i < 2; i++) {
      const rx = (left ? boxX + 14 * K : boxX + w - 14 * K) + dir * i * 32 * K;
      const rf = rifts[i];
      const sz = 7.2 * K;
      const pts = [[rx, cy - sz], [rx + sz * 0.85, cy], [rx, cy + sz], [rx - sz * 0.85, cy]];
      drmFill(ctx, pts, rf ? DRM_MAG : '#1a0f29', rf ? DRM_CORE : DRM_TRIM, 1.5 * K);
      if (rf) {
        const frac = clamp(rf.life / Math.max(1, rf.maxLife || 420), 0, 1);
        ctx.fillStyle = DRM_CORE;
        circle(ctx, rx, cy, (2.2 + pulse * 0.9) * K);
        ctx.fill();
        // Barrinha vertical/inferior de duração da Fenda
        const bw = 20 * K;
        ctx.fillStyle = 'rgba(9,4,16,0.9)';
        ctx.fillRect(rx - bw / 2, cy + 7.5 * K, bw, 2.5 * K);
        ctx.fillStyle = DRM_MAG_HI;
        ctx.fillRect(rx - bw / 2, cy + 7.5 * K, bw * frac, 2.5 * K);
      }
    }

    // 3 Orbes de Poder Dimensional (0..3)
    for (let i = 0; i < 3; i++) {
      const ox = (left ? boxX + 86 * K : boxX + w - 86 * K) + dir * i * 24 * K;
      const on = i < pw;
      ctx.fillStyle = DRM_INK;
      circle(ctx, ox, cy, 6.4 * K);
      ctx.fill();
      ctx.fillStyle = on ? (pw >= 3 ? DRM_EYE : DRM_MAG) : '#211333';
      circle(ctx, ox, cy, 4.9 * K);
      ctx.fill();
      if (on) {
        ctx.fillStyle = DRM_CORE;
        circle(ctx, ox, cy, (2.1 + pulse * 0.6) * K);
        ctx.fill();
      } else {
        ctx.strokeStyle = DRM_TRIM;
        ctx.lineWidth = 1.1 * K;
        circle(ctx, ox, cy, 4.9 * K);
        ctx.stroke();
      }
    }

    // Indicador sutil de recarga passiva das Fendas
    if (rifts.length > 0 && pw < 3) {
      const ch = clamp((F.drmChargeT || 0) / 180, 0, 1);
      const bx = left ? boxX + 148 * K : boxX + w - 178 * K;
      ctx.fillStyle = '#1d1030';
      ctx.fillRect(bx, cy - 3 * K, 30 * K, 6 * K);
      ctx.fillStyle = DRM_MAG_HI;
      ctx.fillRect(bx, cy - 3 * K, 30 * K * ch, 6 * K);
    }
    ctx.restore();
  },

  drawBack(ctx, S, view, env) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s;
    drmDrawRifts(ctx, ex, env);
    drmDrawShards(ctx, ex, false, s, vis);
  },

  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, R = S.R;
    const f = Math.sign(S.face) || 1, fr = drmFrame(S);
    const pow = ex ? ex.powerW : 0.4;
    ctx.save();
    ctx.globalAlpha = vis;
    drmArm(ctx, S.sh, S.eB, S.hB, s, f, R, true, ex);
    drmLeg(ctx, S.hip, S.kB, S.fB, s, f, R, true, pow);
    drmTorso(ctx, S, fr, ex);
    drmLeg(ctx, S.hip, S.kF, S.fF, s, f, R, false, pow);
    drmHead(ctx, S, ex);
    ctx.restore();
  },

  drawFront(ctx, S, view, env) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, R = S.R;
    const f = Math.sign(S.face) || 1;
    ctx.save();
    ctx.globalAlpha = vis;
    drmArm(ctx, S.sh, S.eF, S.hF, s, f, R, false, ex);
    drmDrawSigil(ctx, S, ex, env);
    drmDrawShards(ctx, ex, true, s, vis);
    ctx.restore();
  },
});

if (typeof CHAR_DRAW !== 'undefined') CHAR_DRAW.dormam = DRM_DEF.look;
