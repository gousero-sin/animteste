// Magnus — arte vetorial em canvas: armadura carmesim e violeta profundo, elmo metálico chifrudo com
// olhos acesos na sombra, mechas prateadas na nuca, longa capa carmesim em 2 camadas físicas,
// lâminas de aço magnetizadas em órbita, Escudo Polar, foco magnético na mão e HUD de cargas/props.
// Seguro no boneco Puppet (env.M === null, sem leitura de input).
'use strict';

function mgnFill(ctx, pts, fill, edge, w = 1.8) {
  poly(ctx, pts);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}

function mgnSide(a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  return [-dy / L * w, dx / L * w];
}

const mgnMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

function mgnLimb(a, b, wa, wb) {
  const n0 = mgnSide(a, b, wa), n1 = mgnSide(a, b, wb);
  return [
    [a[0] + n0[0], a[1] + n0[1]],
    [b[0] + n1[0], b[1] + n1[1]],
    [b[0] - n1[0], b[1] - n1[1]],
    [a[0] - n0[0], a[1] - n0[1]],
  ];
}

function mgnGlow(ctx, x, y, r, rgb, a) {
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

function mgnClothOf(view, kind) {
  return (view.cloths || []).find(c => c.cfg && c.cfg.mgn === kind);
}

// ---------- capa longa carmesim em duas camadas físicas (forro violeta + manto carmesim) ----------
function mgnDrawCape(ctx, view, cl, s, vis, outer) {
  if (!cl || !cl.ready) return;
  const sx = view.shakeX || 0;
  const left = cl.column(0, sx), right = cl.column(cl.cols - 1, sx), mid = cl.column((cl.cols - 1) >> 1, sx);
  if (left.length < 2 || right.length < 2) return;
  const A = catmullPts(left, 2), B = catmullPts(right, 2), C = catmullPts(mid, 2);
  const n = Math.min(A.length, B.length, C.length);
  const outline = A.slice(0, n).concat(B.slice(0, n).reverse());
  const top = mgnMix(A[0], B[0], 0.5), bot = C[n - 1];

  ctx.save();
  ctx.globalAlpha = vis;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const g = ctx.createLinearGradient(top[0], top[1], bot[0], bot[1]);
  if (outer) {
    g.addColorStop(0, MGN_CRIMSON_HI);
    g.addColorStop(0.55, MGN_CRIMSON);
    g.addColorStop(1, MGN_CRIMSON_SH);
  } else {
    g.addColorStop(0, MGN_PLUM_HI);
    g.addColorStop(0.6, MGN_PLUM);
    g.addColorStop(1, MGN_PLUM_SH);
  }
  mgnFill(ctx, outline, g, MGN_INK, 2.3);

  // Dobras verticais e barra violeta-metálica no manto externo
  if (outer && n > 3) {
    ctx.strokeStyle = 'rgba(255,140,170,0.28)';
    ctx.lineWidth = 1.6 * s;
    const foldL = A.slice(1, n - 1).map((p, i) => mgnMix(p, C[i + 1], 0.48));
    poly(ctx, foldL); ctx.stroke();
    ctx.strokeStyle = 'rgba(28,8,20,0.42)';
    ctx.lineWidth = 1.8 * s;
    const foldR = B.slice(1, n - 1).map((p, i) => mgnMix(p, C[i + 1], 0.42));
    poly(ctx, foldR); ctx.stroke();
    // Barra inferior com filete violeta e prateado
    ctx.strokeStyle = MGN_PLUM_HI;
    ctx.lineWidth = 4.2 * s;
    poly(ctx, [A[n - 1], C[n - 1], B[n - 1]]);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(214,77,255,0.45)';
    ctx.lineWidth = 1.4 * s;
    poly(ctx, [A[n - 1], C[n - 1], B[n - 1]]);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- pernas: malha carmesim + botas altas de armadura violeta/aço ----------
function mgnLeg(ctx, hip, knee, foot, s, f, R, back) {
  const w0 = R.lw * 0.66, w1 = R.lw * 0.56, w2 = R.lw * 0.48;
  const thighCol = back ? MGN_CRIMSON_SH : MGN_CRIMSON;
  const bootCol = back ? MGN_PLUM_SH : MGN_PLUM;
  const trimCol = back ? MGN_STEEL_SH : MGN_STEEL_HI;

  mgnFill(ctx, mgnLimb(hip, knee, w0, w1), thighCol, MGN_INK, 2.0);
  ctx.fillStyle = thighCol;
  circle(ctx, knee[0], knee[1], w1 * 0.94);
  ctx.fill();

  // Canela: bota alta de armadura violeta com faixa metálica no joelho
  const bootTop = mgnMix(hip, knee, 0.88);
  mgnFill(ctx, mgnLimb(knee, foot, w1 * 1.06, w2 * 1.02), bootCol, MGN_INK, 2.1);
  // Joelheira angular prateada
  const kn = mgnSide(knee, foot, w1 * 1.15);
  mgnFill(ctx, [
    [bootTop[0] + kn[0] * 0.8, bootTop[1] + kn[1] * 0.8],
    [knee[0] + kn[0] * 1.08, knee[1] + kn[1] * 1.08],
    [mgnMix(knee, foot, 0.24)[0], mgnMix(knee, foot, 0.24)[1]],
    [knee[0] - kn[0] * 1.08, knee[1] - kn[1] * 1.08],
    [bootTop[0] - kn[0] * 0.8, bootTop[1] - kn[1] * 0.8],
  ], back ? MGN_PLUM : MGN_PLUM_HI, MGN_INK, 1.7);

  if (!back) {
    const hi = mgnSide(knee, foot, w1 * 0.46);
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 1.5 * s;
    poly(ctx, [[mgnMix(knee, foot, 0.18)[0] + hi[0], mgnMix(knee, foot, 0.18)[1] + hi[1]], [mgnMix(knee, foot, 0.84)[0] + hi[0], mgnMix(knee, foot, 0.84)[1] + hi[1]]]);
    ctx.stroke();
  }

  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1));
  ctx.rotate(up);
  ctx.scale(f * s, s);
  mgnFill(ctx, [[-8, -11], [-9, 1], [19, 1], [21, -4], [12, -10], [4, -11]], bootCol, MGN_INK, 1.9);
  mgnFill(ctx, [[7, -9], [19, -5], [21, -1], [18, 1], [6, 1]], back ? MGN_STEEL_SH : MGN_STEEL, MGN_INK, 1.3);
  ctx.restore();
}

// ---------- tronco: traje blindado carmesim + peitoral/ombreiras violeta e fecho metálico da capa ----------
function mgnTorso(ctx, S, fr, glow) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.1, ka = fr.fa;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];

  // Base carmesim atlética do traje
  const suit = [
    at(T * 1.02, -tw * 0.62), at(T * 0.84, -tw * 0.86), at(T * 0.42, -tw * 0.64), at(0, -tw * 0.6),
    at(0, tw * 0.6), at(T * 0.44, tw * 0.68), at(T * 0.86, tw * 0.82), at(T * 1.02, tw * 0.56),
  ];
  mgnFill(ctx, suit, MGN_CRIMSON, MGN_INK, 2.2);

  // Placas blindadas de peitoral e costelas em violeta escuro com friso metálico
  const chest = [
    at(T * 0.96, -tw * 0.58), at(T * 0.98, tw * 0.64), at(T * 0.56, tw * 0.72),
    at(T * 0.4, tw * 0.14), at(T * 0.58, -tw * 0.64),
  ];
  mgnFill(ctx, chest, MGN_PLUM, MGN_INK, 2.0);
  // Luz lateral no peitoral
  mgnFill(ctx, [at(T * 0.92, tw * 0.16), at(T * 0.94, tw * 0.56), at(T * 0.58, tw * 0.62), at(T * 0.52, tw * 0.22)], MGN_PLUM_HI, null);

  // V invertido prateado/violeta no peito (emblema polar)
  ctx.strokeStyle = glow > 0.4 ? MGN_MAG_HI : MGN_STEEL_HI;
  ctx.lineWidth = 2.0 * s;
  poly(ctx, [at(T * 0.82, -tw * 0.44), at(T * 0.56, tw * 0.14), at(T * 0.84, tw * 0.56)]);
  ctx.stroke();

  // Cinturão blindado violeta-escuro com fivela hexagonal de aço
  const belt = [at(11 * s, -tw * 0.68), at(11 * s, tw * 0.7), at(-5 * s, tw * 0.68), at(-5 * s, -tw * 0.66)];
  mgnFill(ctx, belt, MGN_PLUM_SH, MGN_INK, 2.0);
  const bk = at(3 * s, tw * 0.36);
  mgnFill(ctx, [
    [bk[0] - 5 * s, bk[1] - 4 * s], [bk[0], bk[1] - 6.5 * s], [bk[0] + 5 * s, bk[1] - 4 * s],
    [bk[0] + 5 * s, bk[1] + 4 * s], [bk[0], bk[1] + 6.5 * s], [bk[0] - 5 * s, bk[1] + 4 * s],
  ], MGN_STEEL_HI, MGN_INK, 1.5);
  if (glow > 0.25) mgnGlow(ctx, bk[0], bk[1], 14 * s, MGN_MAG_RGB, glow * 0.5);

  // Gola alta e fecho duplo metálico da capa carmesim nos ombros
  const collar = [at(T * 1.06, -tw * 0.66), at(T * 1.18, -tw * 0.44), at(T * 1.02, tw * 0.58), at(T * 0.9, tw * 0.46), at(T * 0.92, -tw * 0.52)];
  mgnFill(ctx, collar, MGN_CRIMSON_HI, MGN_INK, 1.9);
  for (const off of [-0.34, 0.34]) {
    const cl = at(T * 0.96, tw * off);
    ctx.fillStyle = MGN_INK; circle(ctx, cl[0], cl[1], 4.4 * s); ctx.fill();
    ctx.fillStyle = MGN_STEEL_HI; circle(ctx, cl[0], cl[1], 2.9 * s); ctx.fill();
    ctx.fillStyle = MGN_MAG; circle(ctx, cl[0], cl[1], 1.3 * s); ctx.fill();
  }
}

// ---------- braços: ombreira blindada violeta + manga carmesim + manopla metálica ----------
function mgnArm(ctx, sh, el, hand, s, f, R, back, glow) {
  const w0 = R.lw * 0.58, w1 = R.lw * 0.48, w2 = R.lw * 0.44;
  const sleeve = back ? MGN_CRIMSON_SH : MGN_CRIMSON;
  const gaunt = back ? MGN_PLUM_SH : MGN_PLUM;
  const steel = back ? MGN_STEEL_SH : MGN_STEEL_HI;

  mgnFill(ctx, mgnLimb(sh, el, w0, w1), sleeve, MGN_INK, 2.0);
  // Ombreira esculpida violeta-escuro com borda metálica
  const a = Math.atan2(el[1] - sh[1], el[0] - sh[0]);
  ctx.save();
  ctx.translate(sh[0], sh[1]);
  ctx.rotate(a);
  mgnFill(ctx, [[-6 * s, -9.5 * s], [16 * s, -8.5 * s], [20 * s, 0], [14 * s, 8.5 * s], [-6 * s, 8.5 * s]], back ? MGN_PLUM_SH : MGN_PLUM_HI, MGN_INK, 1.8);
  ctx.strokeStyle = steel; ctx.lineWidth = 1.4 * s;
  poly(ctx, [[-3 * s, -6.5 * s], [13 * s, -5.5 * s], [16 * s, 0]]);
  ctx.stroke();
  ctx.restore();

  // Antebraço: manopla metálica violeta-aço com anéis magnéticos
  const wrist = mgnMix(el, hand, 0.85);
  mgnFill(ctx, mgnLimb(el, wrist, w1 * 1.1, w2 * 1.08), gaunt, MGN_INK, 2.1);
  const band = mgnMix(el, wrist, 0.42), bn = mgnSide(el, wrist, w1 * 1.1);
  ctx.strokeStyle = glow > 0.35 ? MGN_MAG_HI : steel;
  ctx.lineWidth = 2.2 * s;
  poly(ctx, [[band[0] + bn[0], band[1] + bn[1]], [band[0] - bn[0], band[1] - bn[1]]]);
  ctx.stroke();

  // Mão em manopla articulada
  const ha = Math.atan2(hand[1] - el[1], hand[0] - el[0]);
  ctx.save();
  ctx.translate(hand[0], hand[1]);
  ctx.rotate(ha);
  ctx.scale(s, s * f);
  mgnFill(ctx, [[-3, -6.5], [8, -7], [11, -2], [11, 5], [5, 7], [-3, 6]], back ? MGN_PLUM_SH : MGN_PLUM_HI, MGN_INK, 1.8);
  ctx.restore();
  if (!back && glow > 0.3) mgnGlow(ctx, hand[0], hand[1], (14 + glow * 14) * s, MGN_MAG_RGB, glow * 0.55);
}

// ---------- mechas prateadas na nuca (PhysRope) ----------
function mgnDrawHair(ctx, ex, s, vis) {
  if (!ex || !ex.hair.ready) return;
  const pts = ex.hair.pts;
  ctx.save();
  ctx.globalAlpha = vis;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = MGN_INK; ctx.lineWidth = 8.4 * s;
  poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = MGN_SILVER; ctx.lineWidth = 5.4 * s;
  poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8 * s;
  poly(ctx, pts.slice(0, -1)); ctx.stroke();
  ctx.restore();
}

// ---------- cabeça: icônico elmo metálico carmesim e violeta com chifres/borda facial e olhos acesos na sombra ----------
function mgnHead(ctx, S, ex) {
  const hr = S.R.hr, c = S.head, f = Math.sign(S.face) || 1, s = S.R.s;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1;
  ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  const at = (a, b) => [c[0] + ux * a * hr + nx * b * hr, c[1] + uy * a * hr + ny * b * hr];

  // Pescoço blindado
  ctx.strokeStyle = MGN_INK; ctx.lineWidth = 10.5 * s; ctx.lineCap = 'round';
  poly(ctx, [S.neck, mgnMix(S.neck, c, 0.58)]); ctx.stroke();
  ctx.strokeStyle = MGN_PLUM; ctx.lineWidth = 7 * s;
  poly(ctx, [S.neck, mgnMix(S.neck, c, 0.58)]); ctx.stroke();

  // Sombra profunda do rosto sob o elmo
  ctx.fillStyle = MGN_INK; circle(ctx, c[0], c[1], hr + 2.0); ctx.fill();
  ctx.fillStyle = '#18111e'; circle(ctx, c[0], c[1], hr * 0.96); ctx.fill();

  // Mandíbula levemente iluminada na base do rosto
  mgnFill(ctx, [at(-0.28, 0.2), at(-0.24, 0.88), at(-0.82, 0.64), at(-0.88, 0.08)], '#a88782', MGN_INK, 1.2);
  ctx.strokeStyle = MGN_INK; ctx.lineWidth = 1.3 * s;
  poly(ctx, [at(-0.56, 0.45), at(-0.54, 0.78)]); ctx.stroke();

  // Olho brilhante violeta-claro dentro da sombra do elmo!
  const glow = ex ? Math.max(0.45, ex.glowW, ex.chargeW) : 0.6;
  const eye = at(0.06, 0.58);
  mgnFill(ctx, [
    [eye[0] - nx * hr * 0.2, eye[1] - ny * hr * 0.2],
    [eye[0] + ux * hr * 0.13, eye[1] + uy * hr * 0.13],
    [eye[0] + nx * hr * 0.24, eye[1] + ny * hr * 0.24],
    [eye[0] - ux * hr * 0.06, eye[1] - ny * hr * 0.06],
  ], MGN_EYE, null);
  mgnGlow(ctx, eye[0] + nx * hr * 0.05, eye[1] + ny * hr * 0.05, 11 * s, MGN_MAG_RGB, 0.55 + glow * 0.4);

  // Cúpula principal do ELMO CARMESIM esculpido (cobre nuca, topo, têmporas e bochechas)
  const dome = [
    at(0.32, 0.94), at(0.76, 0.74), at(1.08, 0.22), at(1.08, -0.42),
    at(0.78, -0.96), at(0.08, -1.12), at(-0.78, -0.98), at(-0.92, -0.34),
    at(-0.76, 0.34), at(-0.24, 0.36), at(-0.04, 0.14), at(0.3, 0.24),
  ];
  mgnFill(ctx, dome, MGN_CRIMSON, MGN_INK, 2.2);

  // Crista/friso central violeta-escuro + guarda-bochecha marcante (estilo Magneto!)
  const trim = [
    at(0.28, 0.98), at(0.48, 0.88), at(0.58, 0.34), at(0.96, 0.36),
    at(1.12, 0.08), at(0.74, -0.14), at(0.24, 0.08), at(-0.14, 0.28),
    at(-0.68, 0.46), at(-0.84, 0.24), at(-0.42, 0.12), at(0.08, -0.02),
  ];
  mgnFill(ctx, trim, MGN_PLUM, MGN_INK, 1.8);

  // Chifres/barbatanas metálicas laterais apontando para cima-trás (silhueta inconfundível!)
  const hornFront = [at(0.42, 0.52), at(1.26, 0.74), at(1.44, 0.46), at(0.78, 0.22)];
  mgnFill(ctx, hornFront, MGN_CRIMSON_HI, MGN_INK, 1.8);
  const hornBack = [at(0.52, -0.12), at(1.38, -0.34), at(1.16, -0.56), at(0.54, -0.44)];
  mgnFill(ctx, hornBack, MGN_PLUM_HI, MGN_INK, 1.8);

  // Brilho especular prateado no topo do elmo
  ctx.strokeStyle = 'rgba(255,215,235,0.62)';
  ctx.lineWidth = 1.6 * s;
  poly(ctx, [at(0.92, 0.34), at(0.96, -0.18), at(0.72, -0.68)]);
  ctx.stroke();
}

// ---------- lâminas/placas de aço magnetizadas em órbita (OrbitSwarm) ----------
function mgnDrawShards(ctx, ex, front, s, vis) {
  if (!ex || !ex.shards.ready) return;
  const count = Math.round(clamp(ex.shardsW, 0, MGN_SHARD_N));
  ctx.save();
  ctx.globalAlpha = vis;
  // Partículas sutis de fluxo polar
  if (ex.dust.ready) {
    for (let i = 0; i < ex.dust.items.length; i++) {
      const q = ex.dust.items[i];
      if ((q.depth >= 0) !== front) continue;
      const a = (0.32 + ex.glowW * 0.45) * (front ? 1 : 0.6);
      ctx.fillStyle = i % 2 ? `rgba(${MGN_MAG_RGB},${a})` : `rgba(${MGN_CRIM_RGB},${a})`;
      circle(ctx, q.x, q.y, 2.2 * q.sz * s);
      ctx.fill();
    }
  }
  // Lâminas de aço magnetizadas (visíveis de 0 a 3 conforme F.mgnShards)
  for (let i = 0; i < count; i++) {
    const q = ex.shards.items[i];
    if (!q || (q.depth >= 0) !== front) continue;
    const sc = (0.85 + (q.depth + 1) * 0.14) * s;
    const ang = ex.t * 0.06 + i * 2.1;
    ctx.save();
    ctx.translate(q.x, q.y);
    ctx.rotate(ang);
    ctx.scale(sc, sc);
    mgnGlow(ctx, 0, 0, 18, MGN_MAG_RGB, 0.35 + ex.chargeW * 0.45);
    mgnFill(ctx, [[-15, 0], [-4, -5.5], [17, 0], [-4, 5.5]], MGN_STEEL_HI, MGN_INK, 1.9);
    mgnFill(ctx, [[-10, 0], [-2, -2.5], [12, 0], [-2, 2.5]], MGN_MAG_HI, null);
    ctx.restore();
  }
  ctx.restore();
}

// ---------- Escudo de Campo Polar (SB ativo) ----------
function mgnDrawShield(ctx, S, ex, t) {
  if (!ex || ex.shieldW < 0.03) return;
  const s = S.R.s, cx = lerp(S.hip[0], S.neck[0], 0.48), cy = lerp(S.hip[1], S.neck[1], 0.48) - 8 * s;
  const r = (92 + Math.sin(t * 9) * 4) * ex.shieldW * s;
  ctx.save();
  ctx.globalAlpha = ex.shieldW * 0.9;
  const g = ctx.createRadialGradient(cx, cy, r * 0.25, cx, cy, r);
  g.addColorStop(0, 'rgba(214,77,255,0.06)');
  g.addColorStop(0.72, 'rgba(214,77,255,0.22)');
  g.addColorStop(1, 'rgba(219,43,77,0.48)');
  ctx.fillStyle = g;
  circle(ctx, cx, cy, r);
  ctx.fill();

  // Malha hexagonal / meridianos magnéticos girando na cúpula
  ctx.strokeStyle = MGN_MAG_HI;
  ctx.lineWidth = 2.4 * s;
  circle(ctx, cx, cy, r);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(219,43,77,0.85)';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.52, r * 0.96, Math.sin(t * 2.5) * 0.25, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.96, r * 0.36, -0.2 + Math.cos(t * 2.2) * 0.15, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

// ---------- foco magnético na mão (`sigil` controlado por pl/pa/aux) ----------
function mgnDrawSigil(ctx, S, ex, env) {
  if (!ex || ex.sAlpha < 0.04 || !S.sigil) return;
  const [x, y] = S.sigil, s = S.R.s, t = (env && env.time) || (ex.t / 60);
  const f = Math.sign(S.face) || 1, aux = ex.aux || 0;
  ctx.save();
  ctx.globalAlpha = ex.sAlpha * S.P[PX.vis];

  if (aux === 1) {
    // Lâmina/Estaca de aço magnetizado projetada na mão
    const ang = Math.atan2(y - S.hF[1], x - S.hF[0]);
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.scale(s, s);
    mgnGlow(ctx, 10, 0, 28, MGN_MAG_RGB, 0.55);
    mgnFill(ctx, [[-18, -5], [6, -9], [46, 0], [6, 9], [-18, 5]], MGN_STEEL_HI, MGN_INK, 2.2);
    mgnFill(ctx, [[-8, -2], [36, 0], [-8, 2]], MGN_MAG_HI, null);
  } else if (aux === 2) {
    // Arco / feixe ferromagnético
    mgnGlow(ctx, x, y, 32 * s, MGN_CRIM_RGB, 0.65);
    ctx.strokeStyle = MGN_MAG_HI; ctx.lineWidth = 2.6 * s;
    ctx.beginPath(); ctx.arc(x, y, 18 * s, t * 4, t * 4 + Math.PI * 1.4); ctx.stroke();
    ctx.strokeStyle = MGN_CRIMSON_HI; ctx.lineWidth = 2.0 * s;
    ctx.beginPath(); ctx.arc(x, y, 11 * s, -t * 5, -t * 5 + Math.PI * 1.3); ctx.stroke();
  } else if (aux === 3) {
    // Disco de deflexão polar à frente da mão
    ctx.translate(x, y);
    ctx.scale(f * s, s);
    mgnGlow(ctx, 0, 0, 34, MGN_MAG_RGB, 0.6);
    ctx.fillStyle = 'rgba(214,77,255,0.22)';
    ctx.strokeStyle = MGN_MAG_HI; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, 0, 12, 34, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = MGN_CRIMSON_HI; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, 0, 6, 22, 0, 0, TAU); ctx.stroke();
  } else if (aux === 4) {
    // Vórtice / singularidade polar intensa
    mgnGlow(ctx, x, y, 42 * s, MGN_MAG_RGB, 0.8);
    ctx.fillStyle = MGN_INK; circle(ctx, x, y, 12 * s); ctx.fill();
    ctx.strokeStyle = MGN_MAG_HI; ctx.lineWidth = 2.5 * s;
    circle(ctx, x, y, (16 + Math.sin(t * 14) * 3) * s); ctx.stroke();
    ctx.strokeStyle = MGN_CRIMSON_HI; ctx.lineWidth = 2.0 * s;
    ctx.beginPath(); ctx.ellipse(x, y, 26 * s, 9 * s, t * 3, 0, TAU); ctx.stroke();
  } else {
    // Anéis polares clássicos na palma
    mgnGlow(ctx, x, y, (18 + ex.chargeW * 16) * s, MGN_MAG_RGB, 0.45 + ex.chargeW * 0.45);
    ctx.strokeStyle = MGN_MAG_HI; ctx.lineWidth = 1.8 * s;
    ctx.beginPath(); ctx.ellipse(x, y, 12 * s, 6 * s, t * 2.4, 0, TAU); ctx.stroke();
    ctx.strokeStyle = MGN_CRIMSON_HI; ctx.lineWidth = 1.4 * s;
    ctx.beginPath(); ctx.ellipse(x, y, 8 * s, 12 * s, -t * 2.0, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#ffffff'; circle(ctx, x, y, 2.8 * s); ctx.fill();
  }
  ctx.restore();
}

// ---------- ligação ao lutador e HUD de cargas magnéticas + objeto levitado ----------
const MGN_DRAW = {
  attach: mgnAttach,

  hudLabel(M, F) {
    if (F.mgnShards === undefined) return null;
    const held = (typeof propsHeldBy === 'function' && M) ? propsHeldBy(M, F.slot).length : 0;
    if (F.mgnShield) return { text: 'ESCUDO POLAR', color: MGN_MAG_HI };
    if (held > 0) return { text: held > 1 ? `LEVITANDO ${held} OBJETOS` : 'OBJETO LEVITADO', color: '#ff7aa8' };
    return { text: `AÇO ${F.mgnShards}/${MGN_SHARD_N}`, color: F.mgnShards >= MGN_SHARD_N ? MGN_MAG_HI : MGN_STEEL_HI };
  },

  hudDraw(ctx, M, F, B) {
    if (F.mgnShards === undefined) return;
    const K = B.K, left = B.side === 0, dir = left ? 1 : -1;
    const held = (typeof propsHeldBy === 'function' && M) ? propsHeldBy(M, F.slot) : [];
    const cy = B.y + B.h + 14 * K;
    const w = 132 * K + (held.length > 0 ? 48 * K : 0);
    const boxX = left ? B.x : B.x + B.w - w;

    ctx.save();
    ctx.fillStyle = 'rgba(14,9,20,0.84)';
    ctx.fillRect(boxX - 2 * K, cy - 10 * K, w + 4 * K, 20 * K);
    ctx.strokeStyle = held.length > 0 ? MGN_CRIMSON_HI : 'rgba(214,77,255,0.45)';
    ctx.lineWidth = 1.2 * K;
    ctx.strokeRect(boxX - 2 * K, cy - 10 * K, w + 4 * K, 20 * K);

    // 3 diamantes/lâminas de carga de aço magnetizado
    const startX = left ? B.x + 18 * K : B.x + B.w - 18 * K;
    for (let i = 0; i < MGN_SHARD_N; i++) {
      const cx = startX + dir * i * 34 * K;
      const lit = i < (F.mgnShards || 0);
      const pts = [[cx - 12 * K, cy], [cx, cy - 6.5 * K], [cx + 12 * K, cy], [cx, cy + 6.5 * K]];
      mgnFill(ctx, pts, lit ? MGN_STEEL_HI : 'rgba(255,255,255,0.08)', lit ? MGN_MAG_HI : 'rgba(255,255,255,0.22)', 1.4 * K);
      if (lit) {
        ctx.fillStyle = MGN_MAG;
        circle(ctx, cx, cy, 2.5 * K);
        ctx.fill();
      }
    }

    // Indicador de Stage Prop levitado em órbita!
    if (held.length > 0) {
      const px = startX + dir * (MGN_SHARD_N * 34 + 14) * K;
      const pulse = 0.7 + 0.3 * Math.sin(((M && M.frame) || 0) * 0.25);
      ctx.fillStyle = `rgba(219,43,77,${pulse})`;
      ctx.strokeStyle = MGN_MAG_HI;
      ctx.lineWidth = 1.6 * K;
      ctx.beginPath();
      ctx.arc(px, cy, 7 * K, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.font = `700 ${Math.round(10 * K)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(String(held.length), px, cy + 0.5 * K);
    }
    ctx.restore();
  },

  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s;
    mgnDrawCape(ctx, view, mgnClothOf(view, 'capeOuter'), s, vis, true);
    mgnDrawCape(ctx, view, mgnClothOf(view, 'capeInner'), s, vis, false);
    mgnDrawHair(ctx, ex, s, vis);
    mgnDrawShards(ctx, ex, false, s, vis);
  },

  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, R = S.R;
    const f = Math.sign(S.face) || 1, fr = mgnFrame(S);
    const glow = clamp(S.P[PX.glow], 0, 1);
    ctx.save();
    ctx.globalAlpha = vis;
    mgnArm(ctx, S.sh, S.eB, S.hB, s, f, R, true, glow * 0.8);
    mgnLeg(ctx, S.hip, S.kB, S.fB, s, f, R, true);
    mgnTorso(ctx, S, fr, glow);
    mgnLeg(ctx, S.hip, S.kF, S.fF, s, f, R, false);
    mgnHead(ctx, S, ex);
    ctx.restore();
  },

  drawFront(ctx, S, view, env) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, R = S.R;
    const f = Math.sign(S.face) || 1, glow = clamp(S.P[PX.glow], 0, 1);
    const t = (env && env.time) || (ex ? ex.t / 60 : 0);
    ctx.save();
    ctx.globalAlpha = vis;
    mgnArm(ctx, S.sh, S.eF, S.hF, s, f, R, false, glow);
    mgnDrawShards(ctx, ex, true, s, vis);
    mgnDrawShield(ctx, S, ex, t);
    ctx.restore();
    mgnDrawSigil(ctx, S, ex, env);
  },
};

Object.assign(MGN_DEF.look, MGN_DRAW);
if (typeof CHAR_DRAW !== 'undefined') CHAR_DRAW.magnus = MGN_DRAW;
