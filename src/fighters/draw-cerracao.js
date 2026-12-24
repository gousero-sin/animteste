// Monge Feiticeiro da Névoa — desenho do corpo. É o corpo do Monge da Névoa (copiado e adaptado, nunca chamado do
// original): túnica cruzada de ardósia com o selo 霧 nas costas, faixa anil na cintura, calça larga até as canelas
// enfaixadas, pés enfaixados, mangas largas presas no antebraço por faixas anil, cabelo prata até a cintura que desfia em
// névoa, véu de gaze do nariz ao queixo e a mala de 18 contas. Do feiticeiro: as MARCAS nos antebraços (três traços de
// selo que acendem em anil quando ele conjura), o SELO no peito (no lugar da brasa do calor), os TRÊS OFUDAS presos na
// faixa atrás do quadril (no lugar da chaleira) e a mala que acende com a névoa do palco.
// Contorno de tinta escura e fio de luz anil em tudo que é escuro: lê no templo claro e no palco escuro. O turíbulo, os
// bancos de névoa e o HUD ficam em draw-cerracao-extra.js; o aparelho físico em draw-cerracao-rig.js.
'use strict';

function crrFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
// forma escura com fio de luz anil por dentro da borda e contorno de tinta por fora
function crrDark(ctx, pts, fill, lit = 0.5, ink = 1.9) {
  poly(ctx, pts); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = `rgba(${CRR_ANIL_RGB},${lit})`; ctx.lineWidth = 3.2; ctx.stroke();
  ctx.restore();
  poly(ctx, pts); ctx.closePath();
  ctx.strokeStyle = CRR_INK; ctx.lineWidth = ink; ctx.stroke();
}
function crrSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
const crrMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// faixa afinada ao longo de uma polilinha, devolve o contorno
function crrRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = crrSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// brilho macio (aditivo)
function crrGlow(ctx, p, r, a, rgb) {
  if (a < 0.02 || r <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.15, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.55 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// fiapo de névoa: três bolinhas translúcidas que sobem e se abrem
function crrWisp(ctx, x, y, r, a, t, rgb = CRR_MIST_RGB) {
  if (a < 0.02) return;
  for (let i = 0; i < 3; i++) {
    const u = ((t * 0.02 + i / 3) % 1);
    ctx.fillStyle = `rgba(${rgb},${a * (1 - u) * 0.5})`;
    circle(ctx, x + Math.sin(t * 0.05 + i * 2) * r * 0.6, y - u * r * 2.2, r * (0.5 + u * 0.8)); ctx.fill();
  }
}
const crrCloth = (view, kind) => (view.cloths || []).find(c => c.cfg.crr === kind);

// ---------- pernas: calça larga de ardósia até a canela, a canela e o pé enfaixados ----------
function crrLeg(ctx, S, knee, foot, s, back, look) {
  const N = look.crr, hip = S.hip, cuff = crrMix(knee, foot, 0.4), ank = crrMix(knee, foot, 0.92);
  const rb = crrRibbon([hip, crrMix(hip, knee, 0.5), knee, cuff], 24 * s, 19 * s, 6 * s);
  crrDark(ctx, rb.outline, back ? N.robeShade : N.robe, back ? 0.25 : 0.5);
  ctx.strokeStyle = back ? 'rgba(0,0,0,0.4)' : N.robeHi; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  const a = rb.L[2], b = rb.R[2], m = crrMix(a, b, 0.5);
  ctx.beginPath(); ctx.moveTo(lerp(a[0], m[0], 0.3), lerp(a[1], m[1], 0.3)); ctx.quadraticCurveTo(m[0], m[1] + 5 * s, lerp(b[0], m[0], 0.3), lerp(b[1], m[1], 0.3)); ctx.stroke();
  // a canela enfaixada
  const sh = crrSide(cuff, ank, 6 * s);
  const shin = [[cuff[0] + sh[0], cuff[1] + sh[1]], [ank[0] + sh[0] * 0.8, ank[1] + sh[1] * 0.8], [ank[0] - sh[0] * 0.8, ank[1] - sh[1] * 0.8], [cuff[0] - sh[0], cuff[1] - sh[1]]];
  crrFill(ctx, shin, back ? N.wrapShade : N.wrap, CRR_INK, 1.5);
  ctx.strokeStyle = back ? 'rgba(13,16,19,0.45)' : 'rgba(13,16,19,0.35)'; ctx.lineWidth = 1;
  for (let k = 1; k < 5; k++) {
    const p = crrMix(cuff, ank, k / 5), q = crrMix(cuff, ank, k / 5 + 0.08);
    poly(ctx, [[p[0] + sh[0] * 0.9, p[1] + sh[1] * 0.9], [q[0] - sh[0] * 0.9, q[1] - sh[1] * 0.9]]); ctx.stroke();
  }
  ctx.strokeStyle = CRR_INK; ctx.lineWidth = 3 * s; poly(ctx, [[cuff[0] + sh[0] * 1.6, cuff[1] + sh[1] * 1.6], [cuff[0] - sh[0] * 1.6, cuff[1] - sh[1] * 1.6]]); ctx.stroke();
  // o pé enfaixado (achatado, peso no calcanhar)
  const f = Math.sign(S.face) || 1, up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  crrFill(ctx, [[-8, -11], [-10, -3], [-5, 0], [15, 1], [19, -3], [14, -7], [3, -10]], back ? N.wrapShade : N.wrap, CRR_INK, 1.6);
  ctx.strokeStyle = 'rgba(13,16,19,0.35)'; ctx.lineWidth = 0.9;
  poly(ctx, [[-2, -9], [4, 0]]); ctx.stroke(); poly(ctx, [[5, -8], [10, 0]]); ctx.stroke();
  ctx.restore();
}

// ---------- tronco: túnica cruzada, o selo no peito, faixa anil, saia da túnica ----------
function crrTorso(ctx, S, fr, look, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.25, N = look.crr, at = (a, b) => crrTorsoAt(S, fr, a, b);
  const kF = crrMix(S.hip, S.kF, 0.62), kB = crrMix(S.hip, S.kB, 0.62), mid = crrMix(kF, kB, 0.5);
  const skirt = [at(4 * s, -tw * 0.66), at(4 * s, tw * 0.62), [kF[0] + fr.nx * 12 * s, kF[1] + fr.ny * 12 * s], [mid[0], mid[1] + 6 * s], [kB[0] - fr.nx * 12 * s, kB[1] - fr.ny * 12 * s]];
  crrDark(ctx, skirt, N.robe, 0.45);
  ctx.strokeStyle = 'rgba(54,65,75,0.9)'; ctx.lineWidth = 1.1;
  poly(ctx, [at(0, tw * 0.1), [lerp(mid[0], kF[0], 0.4), lerp(mid[1], kF[1], 0.4) + 4 * s]]); ctx.stroke();
  const body = [at(T * 1.0, -tw * 0.42), at(T * 0.84, -tw * 0.6), at(T * 0.45, -tw * 0.55), at(T * 0.1, -tw * 0.58), at(-2 * s, -tw * 0.62),
    at(-2 * s, tw * 0.58), at(T * 0.2, tw * 0.5), at(T * 0.6, tw * 0.56), at(T * 0.86, tw * 0.52), at(T * 1.0, tw * 0.34)];
  crrDark(ctx, body, N.robe, 0.5, 2);
  crrFill(ctx, [at(T * 0.95, -tw * 0.42), at(T * 0.84, -tw * 0.6), at(T * 0.45, -tw * 0.55), at(T * 0.1, -tw * 0.58), at(T * 0.1, -tw * 0.32), at(T * 0.86, -tw * 0.3)], N.robeShade, null);
  // a abertura cruzada e o selo de dois traços no peito, que acende quando ele conjura
  const v = [at(T * 0.98, tw * 0.3), at(T * 0.98, -tw * 0.06), at(T * 0.5, tw * 0.3)];
  crrFill(ctx, v, look.skin.shade, null);
  const plex = at(T * 0.7, tw * 0.2), glow = ex ? ex.glow : 0;
  crrGlow(ctx, plex, (10 + glow * 18) * s, 0.25 + glow * 0.9, CRR_MARK_RGB);
  ctx.strokeStyle = glow > 0.3 ? '#eef2ff' : `rgba(${CRR_MARK_RGB},0.85)`; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  poly(ctx, [at(T * 0.78, tw * 0.14), at(T * 0.62, tw * 0.26)]); ctx.stroke();
  poly(ctx, [at(T * 0.74, tw * 0.28), at(T * 0.64, tw * 0.12)]); ctx.stroke();
  // as golas cruzadas (a da frente por cima)
  const lapA = [at(T * 1.02, tw * 0.36), at(T * 0.48, tw * 0.34), at(T * 0.42, tw * 0.18), at(T * 0.96, tw * 0.22)];
  const lapB = [at(T * 1.02, -tw * 0.12), at(T * 0.94, -tw * 0.02), at(T * 0.44, tw * 0.38), at(T * 0.4, tw * 0.24)];
  crrDark(ctx, lapA, N.robeHi, 0.4, 1.4);
  crrDark(ctx, lapB, N.robe, 0.7, 1.6);
  // o selo 霧 nas costas (aparece mais quando ele vira de costas); acende com as marcas
  const turnK = clamp(1 - Math.abs(S.face), 0, 1), sc = at(T * 0.62, -tw * 0.36), sr = (7 + turnK * 5) * s;
  ctx.fillStyle = `rgba(74,104,176,${0.55 + turnK * 0.3})`; circle(ctx, sc[0], sc[1], sr); ctx.fill();
  ctx.strokeStyle = CRR_ANIL; ctx.lineWidth = 1.2; circle(ctx, sc[0], sc[1], sr); ctx.stroke();
  if (glow > 0.2) crrGlow(ctx, sc, sr * 2.2, glow * 0.7, CRR_MARK_RGB);
  ctx.save(); ctx.translate(sc[0], sc[1]); ctx.rotate(Math.atan2(fr.uy, fr.ux) + Math.PI / 2);
  ctx.fillStyle = '#e8ecfa'; ctx.font = `700 ${Math.round(sr * 1.5)}px "Noto Serif JP", serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('霧', 0, 0.5);
  ctx.restore();
  // a faixa anil na cintura, com o nó na frente e as duas pontas
  const band = [at(12 * s, -tw * 0.66), at(12 * s, tw * 0.62), at(-6 * s, tw * 0.6), at(-6 * s, -tw * 0.64)];
  crrFill(ctx, band, N.sash, CRR_INK, 1.7);
  ctx.strokeStyle = N.sashDeep; ctx.lineWidth = 1.2; poly(ctx, [at(3 * s, -tw * 0.64), at(3 * s, tw * 0.6)]); ctx.stroke();
  const knot = at(3 * s, tw * 0.6);
  crrFill(ctx, [knot, at(-16 * s, tw * 0.74), at(-22 * s, tw * 0.58)], N.sash, CRR_INK, 1.2);
  crrFill(ctx, [knot, at(-12 * s, tw * 0.9), at(-20 * s, tw * 0.82)], N.sashDeep, CRR_INK, 1.2);
  ctx.fillStyle = N.sash; circle(ctx, knot[0], knot[1], 4 * s); ctx.fill(); ctx.strokeStyle = CRR_INK; ctx.lineWidth = 1.3; ctx.stroke();
}

// ---------- braço: manga larga, faixa anil, as marcas de selo no antebraço, a mão ----------
function crrArm(ctx, view, sh, el, hand, s, back, look, ex, sleeve, band) {
  const N = look.crr, sk = look.skin, glow = ex ? ex.glow : 0;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = sk.line; ctx.lineWidth = 9.5 * s; poly(ctx, [el, hand]); ctx.stroke();
  ctx.strokeStyle = back ? sk.shade : sk.base; ctx.lineWidth = 6.8 * s; poly(ctx, [el, hand]); ctx.stroke();
  // as marcas: três traços de selo no antebraço, entre a faixa e o punho
  const m0 = crrMix(el, hand, 0.52), m1 = crrMix(el, hand, 0.86), w = crrSide(m0, m1, 2.4 * s);
  if (glow > 0.15) { crrGlow(ctx, crrMix(m0, m1, 0.5), 16 * s, glow * (back ? 0.5 : 0.9), CRR_MARK_RGB); }
  ctx.strokeStyle = glow > 0.4 ? '#eef2ff' : `rgba(52,70,130,${back ? 0.55 : 0.8})`; ctx.lineWidth = 1.3;
  for (let k = 0; k < 3; k++) {
    const p = crrMix(m0, m1, 0.15 + k * 0.32);
    poly(ctx, [[p[0] + w[0], p[1] + w[1]], [p[0] - w[0] * 0.6 + (m1[0] - m0[0]) * 0.08, p[1] - w[1] * 0.6 + (m1[1] - m0[1]) * 0.08]]); ctx.stroke();
  }
  // a manga
  ctx.strokeStyle = CRR_INK; ctx.lineWidth = 17 * s; poly(ctx, [sh, el]); ctx.stroke();
  ctx.strokeStyle = back ? N.robeShade : N.robe; ctx.lineWidth = 14 * s; poly(ctx, [sh, el]); ctx.stroke();
  ctx.strokeStyle = `rgba(${CRR_ANIL_RGB},${back ? 0.2 : 0.42})`; ctx.lineWidth = 1.4; poly(ctx, [crrMix(sh, el, 0.15), el]); ctx.stroke();
  if (sleeve && sleeve.ready) crrSleeveCloth(ctx, sleeve, el, s, back, N);
  // a faixa anil que prende a manga
  const b0 = crrMix(el, hand, 0.28), b1 = crrMix(el, hand, 0.45), ww = crrSide(b0, b1, 6 * s);
  crrFill(ctx, [[b0[0] + ww[0], b0[1] + ww[1]], [b1[0] + ww[0], b1[1] + ww[1]], [b1[0] - ww[0], b1[1] - ww[1]], [b0[0] - ww[0], b0[1] - ww[1]]], back ? N.sashDeep : N.sash, CRR_INK, 1.3);
  if (band && band.ready) {
    ctx.strokeStyle = CRR_INK; ctx.lineWidth = 4.4 * s; poly(ctx, band.pts); ctx.stroke();
    ctx.strokeStyle = back ? N.sashDeep : N.sash; ctx.lineWidth = 2.6 * s; poly(ctx, band.pts); ctx.stroke();
  }
  // a mão: a da frente fecha na corrente; a de trás faz o selo de dois dedos
  const hx = hand[0] - el[0], hy = hand[1] - el[1], hl = Math.hypot(hx, hy) || 1, ang = Math.atan2(hy, hx);
  ctx.save(); ctx.translate(hand[0] + hx / hl * 2 * s, hand[1] + hy / hl * 2 * s); ctx.rotate(ang);
  ctx.fillStyle = back ? sk.shade : sk.base; ctx.strokeStyle = sk.line; ctx.lineWidth = 1.4;
  if (back) {
    ctx.beginPath(); ctx.ellipse(0.5 * s, 0, 5.5 * s, 4.2 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
    // dois dedos esticados (indicador e médio), o resto fechado
    ctx.beginPath(); ctx.ellipse(7 * s, -1.4 * s, 4.2 * s, 1.5 * s, -0.08, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(7 * s, 1.4 * s, 4 * s, 1.4 * s, 0.08, 0, TAU); ctx.fill(); ctx.stroke();
    if (glow > 0.3) crrGlow(ctx, [10 * s, 0], 9 * s, glow, CRR_MARK_RGB);
  } else {
    ctx.beginPath(); ctx.ellipse(1 * s, 0, 6 * s, 4.6 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-1.2 * s, -3.6 * s, 3 * s, 1.9 * s, -0.6, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
  void view;
}
function crrSleeveCloth(ctx, cl, el, s, back, N) {
  const cols = cl.cols, rows = cl.rows, L = [], R = [];
  for (let r = 0; r < rows; r++) { const a = cl.idx(0, r), b = cl.idx(cols - 1, r); L.push([cl.x[a], cl.y[a]]); R.push([cl.x[b], cl.y[b]]); }
  crrDark(ctx, [el].concat(L, R.slice().reverse()), back ? N.robeShade : N.robe, back ? 0.22 : 0.45, 1.6);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1;
  const mid = []; for (let r = 1; r < rows; r++) { const i = cl.idx(Math.floor(cols / 2), r); mid.push([cl.x[i], cl.y[i]]); }
  if (mid.length > 1) { poly(ctx, mid); ctx.stroke(); }
  ctx.strokeStyle = `rgba(${CRR_ANIL_RGB},${back ? 0.3 : 0.6})`; ctx.lineWidth = 2 * s;
  poly(ctx, [L[rows - 1], R[rows - 1]]); ctx.stroke();
}

// ---------- cabelo prata comprido (as pontas desfiam em névoa) ----------
function crrHairStrands(ctx, ex, s, vis, look, front) {
  if (!ex) return;
  const N = look.crr;
  for (let k = 0; k < CRR_HAIR_N; k++) {
    if ((k >= CRR_HAIR_N - 2) !== front) continue;
    const rope = ex.hair[k];
    if (!rope.ready) continue;
    const fan = clamp(ex.hairFan || 0, 0, 1), f = ex.S ? Math.sign(ex.S.face) || 1 : 1, u = k / (CRR_HAIR_N - 1);
    const th = fan * f * (0.12 + 0.8 * (1 - u)), c = Math.cos(th), sn = Math.sin(th), r0 = rope.pts[0];
    const raw = fan > 0.02 ? rope.pts.map(p => { const dx = p[0] - r0[0], dy = p[1] - r0[1]; return [r0[0] + dx * c - dy * sn, r0[1] + dx * sn + dy * c]; }) : rope.pts.map(p => [p[0], p[1]]);
    // a mecha é sólida só na metade de cima; o resto desfia em névoa (fio claro que afina e fiapos em pontos)
    const pts = catmullPts(raw, 2), n = pts.length, solid = Math.max(2, Math.round(n * (0.5 - 0.2 * fan)));
    const body = pts.slice(0, solid + 1), rb = crrRibbon(body, (7 - (k % 3)) * s, 2.6 * s, 1.2 * s);
    ctx.globalAlpha = vis;
    crrFill(ctx, rb.outline, k % 2 ? N.hair : N.hairShade, CRR_INK, 1.3);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1; poly(ctx, body.slice(1, Math.ceil(solid * 0.7))); ctx.stroke();
    ctx.lineCap = 'round';
    for (let i = solid; i < n - 1; i++) {
      const v = (i - solid) / Math.max(1, n - 1 - solid);
      ctx.strokeStyle = `rgba(${CRR_SILVER_RGB},${vis * 0.8 * (1 - v)})`; ctx.lineWidth = (2.8 - 2.2 * v) * s;
      poly(ctx, [pts[i], pts[i + 1]]); ctx.stroke();
      // os pontos de névoa que a mecha solta (contorno fino para ler no templo claro)
      const q = pts[i], rr = (2.6 - 1.4 * v) * s;
      if (i % 2 === 0) {
        ctx.fillStyle = `rgba(${CRR_SILVER_RGB},${vis * 0.85 * (1 - v)})`; circle(ctx, q[0] + Math.sin(ex.t * 0.06 + i + k) * 3, q[1], rr); ctx.fill();
        ctx.strokeStyle = `rgba(13,16,19,${vis * 0.35 * (1 - v)})`; ctx.lineWidth = 0.8; ctx.stroke();
      }
      crrWisp(ctx, q[0], q[1], 4.6 * s, vis * (1 - v) * 0.9, ex.t + k * 13 + i * 7, CRR_SILVER_RGB);
    }
  }
  ctx.globalAlpha = 1;
}

// ---------- a cabeça: o mesmo rosto calmo, o véu de gaze; o olho acende em anil quando ele conjura ----------
function crrHead(ctx, S, view, ex, look) {
  const H = crrHeadFrame(S), c = S.head, hr = H.r, sk = look.skin, N = look.crr, s = S.R.s, at = (a, b) => crrHeadAt(H, a, b);
  ctx.strokeStyle = sk.line; ctx.lineWidth = 9 * s; ctx.lineCap = 'round'; poly(ctx, [S.neck, crrMix(S.neck, c, 0.6)]); ctx.stroke();
  ctx.strokeStyle = sk.shade; ctx.lineWidth = 6 * s; poly(ctx, [S.neck, crrMix(S.neck, c, 0.6)]); ctx.stroke();
  ctx.fillStyle = sk.base; circle(ctx, c[0], c[1], hr); ctx.fill();
  ctx.strokeStyle = sk.line; ctx.lineWidth = 2.2; circle(ctx, c[0], c[1], hr); ctx.stroke();
  const hair = [at(0.3, 0.98), at(0.82, 0.62), at(1.12, 0.08), at(0.98, -0.56), at(0.4, -1.04), at(-0.4, -1.06), at(-1.0, -0.82), at(-0.7, -0.42), at(-0.1, -0.3), at(0.42, 0.1), at(0.62, 0.62)];
  crrFill(ctx, hair, N.hair, CRR_INK, 1.6);
  ctx.strokeStyle = 'rgba(142,152,158,0.9)'; ctx.lineWidth = 1.1;
  for (const k of [-0.6, -0.2, 0.2]) { poly(ctx, [at(0.95, k + 0.4), at(0.2, k - 0.5), at(-0.6, k - 0.62)]); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.2; poly(ctx, [at(0.92, 0.4), at(1.02, -0.1), at(0.82, -0.5)]); ctx.stroke();
  ctx.strokeStyle = N.hairShade; ctx.lineWidth = 2; ctx.lineCap = 'round'; poly(ctx, [at(0.42, 0.42), at(0.36, 0.82)]); ctx.stroke();
  const eye = at(0.18, 0.62);
  ctx.strokeStyle = CRR_INK; ctx.lineWidth = 1.8; poly(ctx, [[eye[0] - H.nx * hr * 0.16, eye[1] - H.ny * hr * 0.16], [eye[0] + H.nx * hr * 0.2 - H.ux * 1, eye[1] + H.ny * hr * 0.2 - H.uy * 1]]); ctx.stroke();
  const glowE = ex ? ex.glow * 0.8 + ex.fog * 0.2 : 0.2;
  ctx.fillStyle = CRR_ANIL; circle(ctx, eye[0] + H.nx * hr * 0.06 - H.ux * 1.2, eye[1] + H.ny * hr * 0.06 - H.uy * 1.2, 1.4 * s); ctx.fill();
  if (glowE > 0.3) crrGlow(ctx, eye, 8 * s, glowE, CRR_MARK_RGB);
  // o véu de gaze: cai solto do nariz até abaixo do queixo, a barra segue o pano físico
  const veil = crrCloth(view, 'veil');
  const top0 = at(0.1, 1.06), top1 = at(0.16, 0.42);
  let hem0 = at(-1.18, 1.16), hem1 = at(-1.0, 0.36), sway = 0;
  if (veil && veil.ready) {
    const r = veil.rows - 1, a = veil.idx(0, r), b = veil.idx(veil.cols - 1, r);
    const mx = (veil.x[a] + veil.x[b]) / 2 - c[0], my = (veil.y[a] + veil.y[b]) / 2 - c[1];
    if (Number.isFinite(mx) && Number.isFinite(my)) {
      const dx = clamp(mx * 0.3, -7, 7), dy = clamp(my * 0.15 - 6, -5, 8);
      hem0 = [hem0[0] + dx, hem0[1] + dy]; hem1 = [hem1[0] + dx * 0.6, hem1[1] + dy * 0.6]; sway = dx;
    }
  }
  const t = ex ? ex.t : 0, wave = [];
  for (let i = 0; i <= 6; i++) {
    const u = i / 6, p = crrMix(hem1, hem0, u), w = Math.sin(t * 0.09 + u * 7 + sway * 0.2) * 1.8 * s + (i % 2 ? 2.2 * s : 0);
    wave.push([p[0] - H.ux * w, p[1] - H.uy * w]);
  }
  ctx.save();
  crrFill(ctx, [top0, top1, ...wave], `rgba(${N.gauzeRGB},0.64)`, null, 0);
  ctx.strokeStyle = 'rgba(13,16,19,0.55)'; ctx.lineWidth = 1.1; poly(ctx, [top1, top0]); ctx.stroke();
  ctx.strokeStyle = `rgba(${CRR_ANIL_RGB},0.75)`; ctx.lineWidth = 1; poly(ctx, [top0, ...wave.slice().reverse(), top1]); ctx.stroke();
  ctx.strokeStyle = 'rgba(150,162,190,0.45)'; ctx.lineWidth = 0.8;
  for (const u of [0.28, 0.55, 0.8]) { poly(ctx, [crrMix(top1, top0, u), wave[Math.round(u * 6)]]); ctx.stroke(); }
  ctx.restore();
  // a respiração no véu: com a fumaça grossa do turíbulo, a névoa sai por baixo da gaze
  if (ex && ex.aux > 0.3) crrWisp(ctx, hem0[0] + H.nx * 4, hem0[1], 5 * s, ex.aux * 0.7, ex.t);
}

// ---------- a mala: as contas acendem com a névoa do palco ----------
function crrMala(ctx, ex, s, vis, F) {
  if (!ex || !ex.mala.ready) return;
  const pts = ex.mala.pts, n = pts.length, lit = Math.round(clamp(crrFogOf(F) / CRR_FOG_FULL, 0, 1) * n);
  ctx.globalAlpha = vis;
  ctx.strokeStyle = 'rgba(42,32,22,0.9)'; ctx.lineWidth = 1.2; poly(ctx, pts); ctx.stroke();
  for (let i = 0; i < n; i++) {
    const rank = Math.abs(i - (n - 1) / 2) * 2, on = rank < lit, flash = ex.beadLit > 0 && rank < ex.beadLit * 2;
    const p = pts[i], r = 2.8 * s;
    ctx.fillStyle = on ? '#d6defa' : '#4a5476';
    circle(ctx, p[0], p[1], r); ctx.fill();
    ctx.strokeStyle = CRR_INK; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.fillStyle = on ? 'rgba(255,255,255,0.95)' : 'rgba(200,210,240,0.5)'; circle(ctx, p[0] - r * 0.3, p[1] - r * 0.3, r * 0.35); ctx.fill();
    if (on && (flash || ex.glow > 0.4)) crrGlow(ctx, p, 8 * s, flash ? 1 : ex.glow * 0.6, CRR_MARK_RGB);
  }
  const m = pts[Math.floor(n / 2)];
  crrFill(ctx, [m, [m[0] - 4 * s, m[1] + 13 * s], [m[0] + 4 * s, m[1] + 13 * s]], '#7f93cf', CRR_INK, 1.1);
  ctx.globalAlpha = 1;
}

// ---------- os três ofudas atrás do quadril: papel creme, o carimbo vermelho e o 霧 em tinta ao longo da tira ----------
function crrTalismans(ctx, ex, s, vis, look) {
  if (!ex) return;
  const N = look.crr;
  ctx.globalAlpha = vis;
  for (let i = 0; i < ex.tali.length; i++) {
    const r = ex.tali[i];
    if (!r.ready) continue;
    const pts = r.pts, n = pts.length, rb = crrRibbon(pts, 11 * s, 12 * s, 0.6 * s);
    // a cordinha que prende o papel na faixa
    ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 1.2; poly(ctx, [pts[0], crrMix(pts[0], pts[1], 0.5)]); ctx.stroke();
    crrFill(ctx, rb.outline, i === 1 ? N.paperShade : N.paper, CRR_INK, 1.3);
    // a borda de cima e a de baixo em tinta (a moldura do talismã)
    const a0 = crrMix(pts[0], pts[1], 0.55), z = pts[n - 1], zb = pts[n - 2];
    const w0 = crrSide(pts[0], pts[1], 4.4 * s), w1 = crrSide(zb, z, 4.8 * s);
    ctx.strokeStyle = N.paperInk; ctx.lineWidth = 1.1;
    poly(ctx, [[a0[0] + w0[0], a0[1] + w0[1]], [a0[0] - w0[0], a0[1] - w0[1]]]); ctx.stroke();
    const b0 = crrMix(zb, z, 0.6); poly(ctx, [[b0[0] + w1[0], b0[1] + w1[1]], [b0[0] - w1[0], b0[1] - w1[1]]]); ctx.stroke();
    // o 霧 escrito ao longo da tira, de cima para baixo, e o carimbo vermelho embaixo dele
    const c = crrMix(pts[1], pts[2], 0.55), ang = Math.atan2(pts[2][1] - pts[1][1], pts[2][0] - pts[1][0]) - Math.PI / 2;
    ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(ang);
    ctx.fillStyle = N.paperInk; ctx.font = `700 ${Math.max(6, Math.round(10 * s))}px "Noto Serif JP", serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('霧', 0, 0);
    ctx.restore();
    const st = crrMix(pts[2], pts[3], 0.6);
    ctx.fillStyle = N.seal; ctx.fillRect(st[0] - 2.6 * s, st[1] - 2.6 * s, 5.2 * s, 5.2 * s);
    if (ex.glow > 0.3) crrGlow(ctx, crrMix(pts[1], pts[n - 1], 0.5), 14 * s, ex.glow * 0.6, CRR_MARK_RGB);
  }
  ctx.globalAlpha = 1;
}

// ---------- o corpo inteiro (sem o turíbulo, que é de draw-cerracao-extra.js) ----------
function crrDrawBodyBack(ctx, S, view, look) {
  const ex = view.extra, s = S.R.s, vis = S.P[PX.vis];
  if (vis < 0.02) return;
  crrHairStrands(ctx, ex, s, vis, look, false);
  crrTalismans(ctx, ex, s, vis, look);
}
function crrDrawBodyMain(ctx, S, view, look, F) {
  const ex = view.extra, s = S.R.s, fr = crrFrame(S), vis = S.P[PX.vis];
  if (vis < 0.02) return;
  ctx.save(); ctx.globalAlpha = vis;
  crrArm(ctx, view, S.sh, S.eB, S.hB, s, true, look, ex, crrCloth(view, 'sleeveB'), ex ? ex.bandB : null);
  crrLeg(ctx, S, S.kB, S.fB, s, true, look);
  crrLeg(ctx, S, S.kF, S.fF, s, false, look);
  crrTorso(ctx, S, fr, look, ex);
  crrMala(ctx, ex, s, 1, F);
  crrHead(ctx, S, view, ex, look);
  crrHairStrands(ctx, ex, s, 1, look, true);
  ctx.restore();
}
function crrDrawArmFront(ctx, S, view, look) {
  const ex = view.extra, s = S.R.s, vis = S.P[PX.vis];
  if (vis < 0.02) return;
  ctx.save(); ctx.globalAlpha = vis;
  crrArm(ctx, view, S.sh, S.eF, S.hF, s, false, look, ex, crrCloth(view, 'sleeveF'), ex ? ex.bandF : null);
  ctx.restore();
}
