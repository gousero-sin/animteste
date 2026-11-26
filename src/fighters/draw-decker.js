// Detetive Decker à paisana. Desenho do corpo, da roupa e do HUD de leitura e munição.
// Seguro para o boneco Puppet da seleção/grimório (env.M === null, sem ler entradas sem F.ib).
'use strict';

function dckFill(ctx, pts, fill, edge, w = 1.7) {
  poly(ctx, pts);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}

function dckSide(a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  return [-dy / L * w, dx / L * w];
}

const dckMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

function dckLimb(a, b, wa, wb) {
  const n0 = dckSide(a, b, wa), n1 = dckSide(a, b, wb);
  return [
    [a[0] + n0[0], a[1] + n0[1]],
    [b[0] + n1[0], b[1] + n1[1]],
    [b[0] - n1[0], b[1] - n1[1]],
    [a[0] - n0[0], a[1] - n0[1]],
  ];
}

function dckRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = dckSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]);
    R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}

function dckGlow(ctx, x, y, r, rgb, a) {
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

// ---------- jeans escuro e botas de cano baixo ----------
function dckLeg(ctx, hip, knee, foot, s, f, R, back) {
  const w0 = R.lw * 0.64, w1 = R.lw * 0.52, w2 = R.lw * 0.44;
  const bootTop = dckMix(knee, foot, 0.78);
  const pantsCol = back ? DCK_PANTS_SH : DCK_PANTS;
  dckFill(ctx, dckLimb(hip, knee, w0, w1), pantsCol, DCK_INK, 2.0);
  ctx.fillStyle = pantsCol;
  circle(ctx, knee[0], knee[1], w1 * 0.92);
  ctx.fill();
  if (!back) {
    // Costura externa do jeans.
    const n = dckSide(hip, knee, w0 * 0.35);
    ctx.strokeStyle = DCK_PANTS_HI;
    ctx.lineWidth = 1.3;
    poly(ctx, [
      [lerp(hip[0], knee[0], 0.18) + n[0], lerp(hip[1], knee[1], 0.18) + n[1]],
      [lerp(hip[0], knee[0], 0.88) + n[0], lerp(hip[1], knee[1], 0.88) + n[1]],
    ]);
    ctx.stroke();
  }
  dckFill(ctx, dckLimb(knee, bootTop, w1 * 0.94, w2), pantsCol, DCK_INK, 1.9);
  // Botas de couro com salto baixo e costura lateral.
  const bootCol = back ? '#0d0c10' : DCK_BOOT_COL;
  dckFill(ctx, dckLimb(bootTop, foot, w2 * 1.12, w2 * 0.98), bootCol, DCK_INK, 2.0);
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1));
  ctx.rotate(up);
  ctx.scale(f * s, s);
  dckFill(ctx, [[-8, -10], [-9, 1], [-2, 1], [1, -1], [18, -1], [21, -4], [14, -7], [4, -10]], bootCol, DCK_INK, 1.8);
  ctx.fillStyle = DCK_BOOT_HI;
  ctx.fillRect(0, -1.3, 18, 1.3);
  ctx.strokeStyle = DCK_BOOT_HI;
  ctx.lineWidth = 1.2;
  poly(ctx, [[6, -7], [15, -4]]);
  ctx.stroke();
  ctx.restore();
}

// ---------- barras físicas da jaqueta ----------
function dckClothOf(view, kind) {
  return (view.cloths || []).find(c => c.cfg && c.cfg.dck === kind);
}

function dckJacketHem(ctx, view, cl, s, vis, front) {
  if (!cl || !cl.ready) return;
  const sx = view.shakeX || 0;
  const raw = cl.column((cl.cols - 1) >> 1, sx);
  if (raw.length < 2) return;
  const mid = catmullPts(raw, 2), n = mid.length;
  if (n < 3) return;
  const rb = dckRibbon(mid, (front ? 10 : 13) * s, (front ? 13 : 14) * s);
  const root = mid[0], tip = mid[n - 1];
  ctx.save();
  ctx.globalAlpha = vis;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const g = ctx.createLinearGradient(root[0], root[1], tip[0], tip[1]);
  if (front) {
    g.addColorStop(0, DCK_JACKET);
    g.addColorStop(1, DCK_JACKET_SH);
  } else {
    g.addColorStop(0, DCK_JACKET_SH);
    g.addColorStop(1, '#0c111b');
  }
  dckFill(ctx, rb.outline, g, DCK_INK, 2.0);
  if (front && n > 3) {
    ctx.strokeStyle = DCK_JACKET_HI;
    ctx.lineWidth = 1.2 * s;
    const edgeL = rb.L.map((p, i) => dckMix(p, rb.R[i], 0.16));
    poly(ctx, edgeL.slice(1, -1));
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- jaqueta casual com zíper, camiseta clara e coldre no cinto ----------
function dckTorso(ctx, S, fr, gearF, gearB) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.08, ka = fr.fa;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];

  dckFill(ctx, [
    at(T * 0.96, -tw * 0.64), at(T * 0.84, -tw * 0.83), at(T * 0.46, -tw * 0.73),
    at(3 * s, -tw * 0.72), at(3 * s, tw * 0.71), at(T * 0.8, tw * 0.77), at(T * 0.97, tw * 0.42),
  ], DCK_JACKET, DCK_INK, 2.0);
  dckFill(ctx, [
    at(T * 0.94, -tw * 0.57), at(T * 0.82, -tw * 0.79), at(T * 0.45, -tw * 0.69),
    at(4 * s, -tw * 0.69), at(4 * s, -tw * 0.28), at(T * 0.45, -tw * 0.4),
  ], DCK_JACKET_SH, null);

  const zipTop = at(T * 0.92, -tw * 0.06), zipEnd = at(7 * s, tw * 0.13);
  dckFill(ctx, [
    zipTop, at(T * 0.84, tw * 0.22), at(T * 0.94, tw * 0.48),
    at(7 * s, tw * 0.49), zipEnd,
  ], DCK_BLOUSE, DCK_INK, 1.4);
  ctx.strokeStyle = DCK_BLOUSE_SH; ctx.lineWidth = 1.5 * s;
  poly(ctx, [at(T * 0.83, tw * 0.17), at(T * 0.8, tw * 0.3), at(T * 0.86, tw * 0.43)]); ctx.stroke();
  ctx.strokeStyle = DCK_JACKET_HI; ctx.lineWidth = 1.2 * s;
  poly(ctx, [zipTop, zipEnd]); ctx.stroke();

  // Gola curta, bolso inclinado e o cursor metálico do zíper.
  dckFill(ctx, [zipTop, at(T * 1.02, -tw * 0.49), at(T * 0.79, -tw * 0.26), at(T * 0.84, -tw * 0.01)], DCK_JACKET_SH, DCK_INK, 1.2);
  ctx.strokeStyle = DCK_INK; ctx.lineWidth = 2.7 * s;
  poly(ctx, [at(T * 0.33, -tw * 0.67), at(T * 0.24, -tw * 0.25)]); ctx.stroke();
  ctx.strokeStyle = DCK_STEEL; ctx.lineWidth = 1.2 * s;
  poly(ctx, [at(T * 0.34, -tw * 0.61), at(T * 0.26, -tw * 0.31)]); ctx.stroke();
  ctx.fillStyle = DCK_STEEL_HI;
  circle(ctx, zipEnd[0], zipEnd[1], 1.35 * s); ctx.fill();

  dckFill(ctx, [at(6 * s, -tw * 0.74), at(6 * s, tw * 0.7), at(-1 * s, tw * 0.68), at(-1 * s, -tw * 0.72)], DCK_LEATHER, DCK_INK, 1.8);
  if (gearF !== 1 && gearB !== 1) {
    dckFill(ctx, [at(9 * s, -tw * 0.94), at(9 * s, -tw * 0.42), at(2 * s, -tw * 0.4), at(-3 * s, -tw * 0.77)], DCK_STEEL_DARK, DCK_INK, 1.3);
  }
  dckFill(ctx, [at(4 * s, -tw * 0.95), at(4 * s, -tw * 0.41), at(-14 * s, -tw * 0.48), at(-16 * s, -tw * 0.71), at(-9 * s, -tw * 0.95)], DCK_LEATHER_SH, DCK_INK, 1.5);
  ctx.strokeStyle = DCK_LEATHER_HI; ctx.lineWidth = 1.2 * s;
  poly(ctx, [at(1 * s, -tw * 0.89), at(-11 * s, -tw * 0.71)]); ctx.stroke();

  // Distintivo preso na parte da frente do cinto.
  dckFill(ctx, [at(8 * s, tw * 0.33), at(8 * s, tw * 0.68), at(1 * s, tw * 0.66), at(-4 * s, tw * 0.51), at(1 * s, tw * 0.35)], DCK_GOLD, DCK_INK, 1.5);
  ctx.fillStyle = DCK_GOLD_HI;
  const bdg = at(4 * s, tw * 0.51);
  circle(ctx, bdg[0], bdg[1], 1.4 * s); ctx.fill();
}

// ---------- mangas da jaqueta e equipamentos nas mãos ----------
function dckArm(ctx, sh, el, hand, gear, s, f, R, back, look, glow, flash) {
  const w0 = R.lw * 0.56, w1 = R.lw * 0.48, w2 = R.lw * 0.42;
  const sleeveCol = back ? DCK_JACKET_SH : DCK_JACKET;
  const cuff = dckMix(el, hand, 0.82);
  dckFill(ctx, dckLimb(sh, el, w0, w1), sleeveCol, DCK_INK, 2.0);
  ctx.fillStyle = sleeveCol;
  circle(ctx, sh[0], sh[1], w0 * 0.94); ctx.fill();
  circle(ctx, el[0], el[1], w1 * 0.92); ctx.fill();
  dckFill(ctx, dckLimb(el, cuff, w1 * 0.98, w2 * 1.02), sleeveCol, DCK_INK, 2.0);
  dckFill(ctx, dckLimb(cuff, dckMix(el, hand, 0.94), w2 * 1.04, w2 * 0.92), DCK_JACKET_SH, DCK_INK, 1.4);
  if (!back) {
    const n = dckSide(sh, el, w0 * 0.42);
    ctx.strokeStyle = DCK_JACKET_HI; ctx.lineWidth = 1.2;
    poly(ctx, [[sh[0] + n[0], sh[1] + n[1]], [el[0] + n[0], el[1] + n[1]]]); ctx.stroke();
  }
  dckDrawGearHand(ctx, el, hand, gear, s, f, look, glow, flash);
}

// ---------- rabo de cavalo loiro dinâmico (PhysRope de 8 nós) ----------
function dckDrawPonytail(ctx, ex, s, vis) {
  if (!ex || !ex.pony.ready) return;
  const pts = catmullPts(ex.pony.pts.map(p => [p[0], p[1]]), 2), n = pts.length;
  if (n < 3) return;
  ctx.save();
  ctx.globalAlpha = vis;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const rb = dckRibbon(pts, 9 * s, 2.4 * s, 4.4 * s);
  const g = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[n - 1][0], pts[n - 1][1]);
  g.addColorStop(0, DCK_HAIR_SH);
  g.addColorStop(0.45, DCK_HAIR);
  g.addColorStop(1, DCK_HAIR_HI);
  dckFill(ctx, rb.outline, g, DCK_INK, 1.9);
  // Fios iluminados acompanhando a curvatura do rabo de cavalo
  ctx.strokeStyle = DCK_HAIR_HI; ctx.lineWidth = 1.5 * s;
  poly(ctx, pts.slice(1, Math.max(2, n - 2)));
  ctx.stroke();
  // Prendedor escuro na raiz
  const r0 = pts[0];
  ctx.fillStyle = DCK_JACKET_SH; ctx.strokeStyle = DCK_INK; ctx.lineWidth = 1.4 * s;
  circle(ctx, r0[0], r0[1], 4.2 * s); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// ---------- cabeça: rosto determinado, cabelos loiros repartidos e olhar azul-aço de detetive ----------
function dckHead(ctx, S, look) {
  const hr = S.R.hr, c = S.head, f = Math.sign(S.face) || 1, sk = look.skin, s = S.R.s;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1;
  ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  const at = (a, b) => [c[0] + ux * a * hr + nx * b * hr, c[1] + uy * a * hr + ny * b * hr];

  // Pescoço esguio
  ctx.strokeStyle = DCK_INK; ctx.lineWidth = 8.8 * s; ctx.lineCap = 'round';
  poly(ctx, [S.neck, dckMix(S.neck, c, 0.58)]); ctx.stroke();
  ctx.strokeStyle = sk.shade; ctx.lineWidth = 5.8 * s;
  poly(ctx, [S.neck, dckMix(S.neck, c, 0.58)]); ctx.stroke();

  // Cabeça em perfil com mandíbula, nariz e orelha visíveis.
  ctx.lineJoin = 'round';
  dckFill(ctx, [at(0.88, -0.5), at(0.98, 0.19), at(0.67, 0.7), at(0.25, 0.79), at(-0.13, 1.02),
    at(-0.22, 0.8), at(-0.55, 0.76), at(-0.79, 0.47), at(-0.77, 0.02), at(-0.56, -0.55), at(0.05, -0.85)], sk.base, DCK_INK, 2.1);
  dckFill(ctx, [at(0.15, -0.69), at(0.02, -0.28), at(-0.45, -0.02), at(-0.74, 0.43),
    at(-0.77, 0.02), at(-0.56, -0.52), at(-0.19, -0.71)], sk.shade, null);

  // Linha da raiz repartida e mechas reunidas junto à nuca.
  dckFill(ctx, [at(0.49, 0.77), at(0.91, 0.61), at(1.08, 0.17), at(1.03, -0.37), at(0.73, -0.78),
    at(0.19, -0.98), at(-0.49, -0.86), at(-0.65, -0.62), at(-0.32, -0.45),
    at(0.13, -0.25), at(0.39, 0.15), at(0.52, 0.56)], DCK_HAIR, DCK_INK, 1.8);
  dckFill(ctx, [at(0.81, -0.6), at(0.43, -0.63), at(-0.13, -0.54), at(-0.49, -0.64),
    at(-0.39, -0.81), at(0.17, -0.92), at(0.6, -0.76)], DCK_HAIR_SH, null);
  ctx.strokeStyle = DCK_HAIR_HI; ctx.lineWidth = 2.4 * s;
  poly(ctx, [at(0.9, 0.3), at(0.84, -0.12), at(0.54, -0.57), at(0.12, -0.77)]); ctx.stroke();
  ctx.lineWidth = 1.3 * s;
  poly(ctx, [at(0.65, 0.49), at(0.56, 0.07), at(0.24, -0.37), at(-0.16, -0.59)]); ctx.stroke();

  const ear = at(-0.14, -0.35);
  ctx.fillStyle = sk.base; ctx.strokeStyle = sk.shade; ctx.lineWidth = 1.2 * s;
  circle(ctx, ear[0], ear[1], 2.9 * s); ctx.fill(); ctx.stroke();
  const stud = at(-0.25, -0.32);
  ctx.fillStyle = DCK_STEEL_HI;
  circle(ctx, stud[0], stud[1], 0.95 * s); ctx.fill();

  const eye = at(0.14, 0.56);
  dckFill(ctx, [
    [eye[0] - nx * hr * 0.16, eye[1] - ny * hr * 0.16],
    [eye[0] + ux * hr * 0.09, eye[1] + uy * hr * 0.09],
    [eye[0] + nx * hr * 0.24, eye[1] + ny * hr * 0.24],
    [eye[0] - ux * hr * 0.07, eye[1] - ny * hr * 0.07],
  ], DCK_INK, null);
  ctx.fillStyle = '#9cb7c0';
  circle(ctx, eye[0] + nx * hr * 0.05, eye[1] + ny * hr * 0.05, 1.4 * s);
  ctx.fill();

  // Sobrancelha expressiva e boca séria
  ctx.strokeStyle = DCK_HAIR_SH; ctx.lineWidth = 1.9 * s;
  poly(ctx, [at(0.3, 0.29), at(0.25, 0.73)]); ctx.stroke();
  ctx.strokeStyle = DCK_INK; ctx.lineWidth = 1.3 * s;
  poly(ctx, [at(-0.43, 0.52), at(-0.4, 0.76)]); ctx.stroke();
}

// ---------- HUD de leitura do caso e munição ----------
const DCK_LOOK_HOOKS = {
  attach: dckAttach,

  hudLabel(M, F) {
    if (F.dckVuln === undefined) return null;
    if (F.dckSamaelOpen) return { text: 'SAMAEL VULNERÁVEL', color: DCK_GOLD_HI };
    if (F.dckExposed > 0) return { text: 'CASO EXPOSTO', color: DCK_GOLD_HI };
    const v = Math.floor(F.dckVuln || 0);
    if (v >= DCK_OPENING) return { text: `ABERTURA ${v}%`, color: DCK_BLUE_HI };
    return { text: `PISTAS ${v}%`, color: '#b4c2d8' };
  },

  hudDraw(ctx, M, F, B) {
    if (F.dckVuln === undefined) return;
    const K = B.K, left = B.side === 0, dir = left ? 1 : -1;
    const w = Math.min(B.w * 0.64, 192 * K), h = 8 * K;
    const cy = B.y + B.h + 13 * K;
    const ammo = clamp(F.dckAmmo ?? DCK_AMMO_MAX, 0, DCK_AMMO_MAX);
    const vuln = clamp(F.dckVuln || 0, 0, DCK_VULN_MAX);
    const exp = F.dckExposed > 0;
    const frame = (M && M.frame) || 0;

    ctx.save();
    // Fundo escuro tático
    const totalW = w + 58 * K;
    const boxX = left ? B.x : B.x + B.w - totalW;
    ctx.fillStyle = 'rgba(10,14,22,0.84)';
    ctx.fillRect(boxX - 2 * K, cy - 10 * K, totalW + 4 * K, 20 * K);

    // 1) 6 cartuchos dourados (munição da pistola de serviço)
    const pipStart = left ? B.x + 5 * K : B.x + B.w - 5 * K;
    for (let i = 0; i < DCK_AMMO_MAX; i++) {
      const px = pipStart + dir * (i * 8.2 * K);
      const loaded = i < ammo;
      ctx.fillStyle = DCK_INK;
      ctx.fillRect(px - 2.6 * K, cy - 6.2 * K, 5.2 * K, 12.4 * K);
      if (loaded) {
        // Estojo de latão + ogiva dourada
        ctx.fillStyle = DCK_GOLD;
        ctx.fillRect(px - 1.8 * K, cy - 1.6 * K, 3.6 * K, 6.8 * K);
        ctx.fillStyle = DCK_GOLD_HI;
        ctx.beginPath();
        ctx.moveTo(px - 1.8 * K, cy - 1.6 * K);
        ctx.lineTo(px, cy - 5.4 * K);
        ctx.lineTo(px + 1.8 * K, cy - 1.6 * K);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = '#252c3b';
        ctx.fillRect(px - 1.6 * K, cy - 4.5 * K, 3.2 * K, 9.2 * K);
      }
    }

    // 2) Barra de leitura do suspeito.
    const x0 = left ? B.x + 56 * K : B.x + B.w - 56 * K;
    const barPts = [
      [x0, cy - h * 0.55],
      [x0 + dir * w * 0.92, cy - h * 0.55],
      [x0 + dir * w, cy],
      [x0 + dir * w * 0.92, cy + h * 0.55],
      [x0, cy + h * 0.55],
    ];
    dckFill(ctx, barPts, '#161d2b', DCK_INK, 1.4 * K);

    const frac = exp ? clamp(F.dckExposed / DCK_EXPOSED_DUR, 0, 1) : vuln / DCK_VULN_MAX;
    if (frac > 0.005) {
      ctx.save();
      poly(ctx, barPts);
      ctx.closePath();
      ctx.clip();
      const fw = w * frac;
      const g = ctx.createLinearGradient(x0, cy, x0 + dir * Math.max(8 * K, fw), cy);
      if (exp) {
        const pulse = 0.5 + 0.5 * Math.sin(frame * 0.25);
        g.addColorStop(0, DCK_BLUE);
        g.addColorStop(0.55, DCK_GOLD);
        g.addColorStop(1, pulse > 0.5 ? '#ffffff' : DCK_GOLD_HI);
      } else if (vuln >= DCK_OPENING) {
        g.addColorStop(0, '#1e5bb8');
        g.addColorStop(1, DCK_BLUE_HI);
      } else {
        g.addColorStop(0, '#3a4a66');
        g.addColorStop(1, '#7ea2cf');
      }
      ctx.fillStyle = g;
      ctx.fillRect(left ? x0 : x0 - fw, cy - h, fw, h * 2);
      ctx.restore();
    }

    // Marca de 50%, quando passa a explorar as aberturas encontradas.
    if (!exp) {
      const mx = x0 + dir * w * DCK_OPENING / DCK_VULN_MAX;
      ctx.fillStyle = 'rgba(255,240,168,0.85)';
      ctx.fillRect(mx - 0.7 * K, cy - h * 0.75, 1.4 * K, h * 1.5);
    }
    ctx.restore();
  },

  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s;
    dckJacketHem(ctx, view, dckClothOf(view, 'jacketB'), s, vis, false);
    dckDrawPonytail(ctx, ex, s, vis);
  },

  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], s = S.R.s, R = S.R;
    const f = Math.sign(S.face) || 1, fr = dckFrame(S), look = CHAR_DEFS.decker.look;
    const gearF = Math.round(S.P[PX.aux]), gearB = Math.round(S.P[PX.nk]), glow = clamp(S.P[PX.glow], 0, 1);
    ctx.save();
    ctx.globalAlpha = vis;
    dckArm(ctx, S.sh, S.eB, S.hB, gearB, s, f, R, true, look, glow, 0);
    dckLeg(ctx, S.hip, S.kB, S.fB, s, f, R, true);
    dckTorso(ctx, S, fr, gearF, gearB);
    dckLeg(ctx, S.hip, S.kF, S.fF, s, f, R, false);
    ctx.restore();
    dckJacketHem(ctx, view, dckClothOf(view, 'jacketF'), s, vis, true);
    ctx.save();
    ctx.globalAlpha = vis;
    dckHead(ctx, S, look);
    ctx.restore();
  },

  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, R = S.R;
    const f = Math.sign(S.face) || 1, look = CHAR_DEFS.decker.look;
    const gearF = Math.round(S.P[PX.aux]), glow = clamp(S.P[PX.glow], 0, 1);
    const flash = ex ? clamp(ex.muzzleT / 6, 0, 1) : 0;
    ctx.save();
    ctx.globalAlpha = vis;
    dckArm(ctx, S.sh, S.eF, S.hF, gearF, s, f, R, false, look, glow, flash);
    ctx.restore();
  },
};

Object.assign(CHAR_DEFS.decker.look, DCK_LOOK_HOOKS);
if (typeof CHAR_DRAW !== 'undefined') CHAR_DRAW.decker = CHAR_DEFS.decker.look;
