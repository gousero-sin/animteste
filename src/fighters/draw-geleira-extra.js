// Geleira, o Monge Feiticeiro do Gelo: o desenho das peças penduradas — o manto curto de lã de iaque com a borda de
// pele, a saia, a ponta da faixa branco-gelo, as orelheiras com os cordões e as borlas, os quatro pingentes e o hálito
// (copiados e adaptados de draw-ice-extra.js, prefixo glr), a mala de contas de CRISTAL com o guru de gelo e a BORLA
// cobalto do pomo do espelho. A física é de draw-geleira-rig.js; o corpo, de draw-geleira.js.
'use strict';

const glrClothOf = (view, kind) => (view && view.cloths ? view.cloths.find(c => c.cfg.glr === kind) : null);
// o manto que pende das costas até o quadril: lã pesada, a borda de pele crua com geada e o fio de luz na beira
function glrDrawMantle(ctx, view, S, L, s) {
  const cl = glrClothOf(view, 'manto');
  if (!cl || !cl.ready) return;
  const sx = view.shakeX || 0, out = catmullPts(cl.outline(sx), 2);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  glrFill(ctx, out, L.cape, GLR_INK, 2);
  ctx.save(); poly(ctx, out); ctx.closePath(); ctx.clip();
  // as dobras da lã (colunas do meio) e a sombra do lado de dentro
  ctx.strokeStyle = 'rgba(18,14,11,0.45)'; ctx.lineWidth = 2.2;
  for (let c = 1; c < cl.cols - 1; c++) { poly(ctx, catmullPts(cl.column(c, sx), 2)); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(106,90,70,0.6)'; ctx.lineWidth = 1;
  for (let c = 1; c < cl.cols; c++) { const col = cl.column(c, sx).map(p => [p[0] - 3 * s, p[1]]); poly(ctx, catmullPts(col, 2)); ctx.stroke(); }
  ctx.restore();
  // a barra de pele: rolo grosso na borda de baixo, recortado, com pontos de geada
  const bar = [];
  for (let c = 0; c < cl.cols; c++) bar.push([cl.x[cl.idx(c, cl.rows - 1)] + sx, cl.y[cl.idx(c, cl.rows - 1)]]);
  const hem = catmullPts(bar, 3);
  ctx.strokeStyle = GLR_INK; ctx.lineWidth = 9 * s; poly(ctx, hem); ctx.stroke();
  ctx.strokeStyle = L.fur; ctx.lineWidth = 6.6 * s; poly(ctx, hem); ctx.stroke();
  ctx.strokeStyle = L.furShade; ctx.lineWidth = 1.1;
  for (let i = 1; i < hem.length - 1; i += 2) { const p = hem[i]; poly(ctx, [[p[0] - 2 * s, p[1] - 3 * s], [p[0] + 1.5 * s, p[1] + 3 * s]]); ctx.stroke(); }
  ctx.fillStyle = `rgba(${GLR_SNOW_RGB},0.9)`;
  for (let i = 0; i < hem.length; i += 3) { circle(ctx, hem[i][0], hem[i][1] - 2 * s, 1.3 * s); ctx.fill(); }
  // a beira de fora com o fio de luz azul-gelo (lê o manto escuro no palco escuro)
  const edge = catmullPts(cl.column(0, sx), 2);
  ctx.strokeStyle = `rgba(${GLR_ICE_RGB},0.5)`; ctx.lineWidth = 1.3; poly(ctx, edge); ctx.stroke();
}
// a saia da túnica: a lã crua que pende da cintura, com as pregas, a barra mais escura e a tinta
function glrDrawSkirt(ctx, view, S, L, s) {
  const cl = glrClothOf(view, 'saia');
  if (!cl || !cl.ready) return;
  const sx = view.shakeX || 0, out = catmullPts(cl.outline(sx), 2);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  glrFill(ctx, out, L.robe, GLR_INK, 1.8);
  ctx.save(); poly(ctx, out); ctx.closePath(); ctx.clip();
  ctx.strokeStyle = 'rgba(18,14,11,0.5)'; ctx.lineWidth = 2;
  for (let c = 1; c < cl.cols - 1; c++) { poly(ctx, catmullPts(cl.column(c, sx), 2)); ctx.stroke(); }
  ctx.strokeStyle = L.robeHi; ctx.lineWidth = 1.2; poly(ctx, catmullPts(cl.column(0, sx), 2)); ctx.stroke();
  const bar = [];
  for (let c = 0; c < cl.cols; c++) bar.push([cl.x[cl.idx(c, cl.rows - 1)] + sx, cl.y[cl.idx(c, cl.rows - 1)]]);
  ctx.strokeStyle = L.robeShade; ctx.lineWidth = 7 * s; poly(ctx, catmullPts(bar, 2)); ctx.stroke();
  ctx.restore();
}
// a ponta da faixa: tira branco-gelo com a borda cobalto, pendurada nas costas (o nó é atrás, longe das pernas). O pano
// tem o comprimento da ficha (70); o desenho mostra os 60% de cima, que inteira ela lia como listra na perna de trás
function glrDrawSashTail(ctx, view, S, L, s) {
  const cl = glrClothOf(view, 'faixa');
  if (!cl || !cl.ready) return;
  const T = glrTorsoFrame(S), sx = view.shakeX || 0, i0 = cl.idx(0, 0);
  const knot = [S.hip[0] + T.ux * 6 * s - T.nx * S.R.tw * 0.62, S.hip[1] + T.uy * 6 * s - T.ny * S.R.tw * 0.62];
  const dx = knot[0] - cl.x[i0] - sx, dy = knot[1] - cl.y[i0], mv = p => [p[0] + dx, Math.min(-2, p[1] + dy)];
  const vis = Math.max(2, Math.round(cl.rows * 0.6));
  const A = catmullPts(cl.column(0, sx).slice(0, vis).map(mv), 2), B = catmullPts(cl.column(cl.cols - 1, sx).slice(0, vis).map(mv), 2);
  if (A.length < 2 || B.length < 2) return;
  const mid = A.map((p, i) => glrMix(p, B[Math.min(i, B.length - 1)], 0.5)), rb = glrRibbon(mid, 8 * s, 6 * s);
  glrFill(ctx, rb.outline, L.sash, GLR_INK, 1.5);
  ctx.strokeStyle = L.cobalt; ctx.lineWidth = 1.2 * s;
  poly(ctx, rb.L.map((p, i) => glrMix(p, rb.R[i], 0.16))); ctx.stroke();
  poly(ctx, rb.R.map((p, i) => glrMix(p, rb.L[i], 0.16))); ctx.stroke();
  // a franja da ponta
  const end = mid[mid.length - 1], pv = mid[mid.length - 2] || end, ex = end[0] - pv[0], ey = end[1] - pv[1], d = Math.hypot(ex, ey) || 1;
  ctx.strokeStyle = L.sash; ctx.lineWidth = 1.2;
  for (let k = -2; k <= 2; k++) { const o = glrSide(pv, end, k * 1.4 * s); poly(ctx, [[end[0] + o[0], end[1] + o[1]], [end[0] + o[0] + ex / d * 5 * s, end[1] + o[1] + ey / d * 5 * s]]); ctx.stroke(); }
  // o nó de trás
  ctx.fillStyle = L.sash; circle(ctx, knot[0], knot[1], 3.6 * s); ctx.fill(); ctx.strokeStyle = GLR_INK; ctx.lineWidth = 1.2; circle(ctx, knot[0], knot[1], 3.6 * s); ctx.stroke();
}
// a orelheira: aba de pele de iaque (por fora o pelo escuro, por dentro a pele crua), presa na altura da orelha
function glrDrawEarflap(ctx, view, S, ex, L, s, back) {
  const cl = glrClothOf(view, back ? 'orelhaB' : 'orelhaF');
  if (!cl || !cl.ready) return;
  const H = glrHeadFrame(S), ear = glrEarPoint(H, back), sx = view.shakeX || 0;
  const i0 = cl.idx(0, 0), dx = ear[0] - cl.x[i0] - sx, dy = ear[1] - cl.y[i0];
  const col = cl.column(0, sx).map(p => [p[0] + dx, Math.min(-2, p[1] + dy)]);
  col[0] = [ear[0] + H.ux * 6 * s, ear[1] + H.uy * 6 * s];
  const pts = catmullPts(col, 2), rb = glrRibbon(pts, 11 * s, 7 * s, 1.5 * s);
  glrFill(ctx, rb.outline, back ? '#1d1814' : L.hatHi, GLR_INK, 1.8);
  // a pele crua do forro aparece na beira da frente
  ctx.strokeStyle = back ? L.furShade : L.fur; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
  poly(ctx, rb.R.slice(1)); ctx.stroke();
  ctx.strokeStyle = 'rgba(64,54,44,0.9)'; ctx.lineWidth = 1;
  for (let i = 1; i < pts.length - 1; i += 2) { poly(ctx, [glrMix(rb.L[i], rb.R[i], 0.2), glrMix(rb.L[i + 1] || rb.L[i], rb.R[i + 1] || rb.R[i], 0.6)]); ctx.stroke(); }
  if (!back) { ctx.strokeStyle = `rgba(${GLR_ICE_RGB},0.45)`; ctx.lineWidth = 1; poly(ctx, rb.L); ctx.stroke(); }
}
// o cordão de lã que pende da ponta da orelheira, com a borla cobalto na ponta
function glrDrawCord(ctx, rope, L, s) {
  if (!rope || !rope.ready) return;
  const pts = catmullPts(rope.pts.map(p => [p[0], p[1]]), 2);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = GLR_INK; ctx.lineWidth = 3.6 * s; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = L.fur; ctx.lineWidth = 1.8 * s; poly(ctx, pts); ctx.stroke();
  const a = pts[pts.length - 2], b = pts[pts.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  const tas = [[b[0] - uy * 3 * s, b[1] + ux * 3 * s], [b[0] + ux * 11 * s - uy * 5 * s, b[1] + uy * 11 * s + ux * 5 * s], [b[0] + ux * 12 * s + uy * 5 * s, b[1] + uy * 12 * s - ux * 5 * s], [b[0] + uy * 3 * s, b[1] - ux * 3 * s]];
  glrFill(ctx, tas, L.cobalt, GLR_INK, 1.3);
  ctx.strokeStyle = 'rgba(234,246,255,0.7)'; ctx.lineWidth = 0.9;
  for (const k of [-0.5, 0, 0.5]) poly(ctx, [[b[0] + ux * 3 * s, b[1] + uy * 3 * s], [b[0] + ux * 11 * s + uy * k * 8 * s, b[1] + uy * 11 * s - ux * k * 8 * s]]), ctx.stroke();
  ctx.strokeStyle = L.sash; ctx.lineWidth = 2 * s; poly(ctx, [[b[0] - uy * 3.4 * s, b[1] + ux * 3.4 * s], [b[0] + uy * 3.4 * s, b[1] - ux * 3.4 * s]]); ctx.stroke();
}
// os pingentes de gelo: lascas afinando até a ponta, com o brilho de vidro
function glrDrawPingentes(ctx, ex, S, L, s) {
  if (!ex) return;
  for (let i = 0; i < ex.pingentes.length; i++) {
    const r = ex.pingentes[i];
    if (!r.ready) continue;
    const P = r.pts, root = P[0], tip = P[P.length - 1], mid = P[1];
    const w = glrSide(root, tip, 3.2 * s * GLR_PINGENTES[i][1]);
    const shape = [[root[0] + w[0], root[1] + w[1]], [mid[0] + w[0] * 0.5, mid[1] + w[1] * 0.5], tip, [mid[0] - w[0] * 0.5, mid[1] - w[1] * 0.5], [root[0] - w[0], root[1] - w[1]]];
    glrFill(ctx, shape, 'rgba(159,230,255,0.82)', '#2a4a66', 1.1);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1; poly(ctx, [glrMix(root, mid, 0.2), glrMix(mid, tip, 0.5)]); ctx.stroke();
    // a cintilação do vidro na ponta (gira com o relógio da vista)
    const k = 0.5 + 0.5 * Math.sin(ex.t * 0.11 + i * 1.7);
    if (k > 0.6) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(234,250,255,${(k - 0.6) * 2})`; ctx.lineWidth = 1;
      poly(ctx, [[tip[0] - 3 * s, tip[1]], [tip[0] + 3 * s, tip[1]]]); ctx.stroke(); poly(ctx, [[tip[0], tip[1] - 3 * s], [tip[0], tip[1] + 3 * s]]); ctx.stroke();
      ctx.restore();
    }
  }
}
// a mala: contas de cristal ao longo das duas cordas (27 no total) e o guru de gelo transparente
function glrDrawMala(ctx, ex, S, L, s, back) {
  if (!ex || !ex.malaA.ready || !ex.malaB.ready) return;
  const rope = back ? ex.malaA : ex.malaB, n = back ? 13 : 14, pts = catmullPts(rope.pts.map(p => [p[0], p[1]]), 3);
  ctx.strokeStyle = 'rgba(18,14,11,0.7)'; ctx.lineWidth = 1; poly(ctx, pts); ctx.stroke();
  const at = u => { const f = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)); return glrMix(pts[i], pts[i + 1], f - i); };
  for (let k = 0; k < n; k++) {
    const p = at((k + 0.5) / n);
    ctx.fillStyle = back ? 'rgba(150,205,228,0.9)' : 'rgba(214,246,255,0.95)'; circle(ctx, p[0], p[1], 2.5 * s); ctx.fill();
    ctx.strokeStyle = GLR_INK; ctx.lineWidth = 0.8; circle(ctx, p[0], p[1], 2.5 * s); ctx.stroke();
    if (!back) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; circle(ctx, p[0] - 0.8 * s, p[1] - 0.8 * s, 0.8 * s); ctx.fill(); }
  }
  if (back) return;
  // o guru: a conta grande de gelo, transparente, com a borla pequena embaixo
  const g = ex.guru;
  ctx.strokeStyle = L.cobalt; ctx.lineWidth = 1.6 * s; ctx.lineCap = 'round';
  for (const k of [-1, 0, 1]) poly(ctx, [[g[0], g[1] + 3 * s], [g[0] + k * 2.4 * s, g[1] + 11 * s]]), ctx.stroke();
  ctx.fillStyle = 'rgba(159,230,255,0.55)'; circle(ctx, g[0], g[1], 4.4 * s); ctx.fill();
  ctx.strokeStyle = '#2a4a66'; ctx.lineWidth = 1.2; circle(ctx, g[0], g[1], 4.4 * s); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; circle(ctx, g[0] - 1.5 * s, g[1] - 1.6 * s, 1.3 * s); ctx.fill();
}
// o hálito: nuvens de vapor que saem da boca, crescem e somem (a física e a semente estão no aparelho)
function glrDrawBreath(ctx, ex, s) {
  if (!ex || !ex.puffs.length) return;
  ctx.save();
  for (const p of ex.puffs) {
    const k = p.age / p.life, r = p.r * (1 + k * 2.4), a = 0.42 * (1 - k) * Math.min(1, p.age * 8);
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    g.addColorStop(0, `rgba(240,248,252,${a})`); g.addColorStop(1, 'rgba(240,248,252,0)');
    ctx.fillStyle = g; circle(ctx, p.x, p.y, r); ctx.fill();
    ctx.fillStyle = `rgba(240,248,252,${a * 0.8})`; circle(ctx, p.x + r * 0.5, p.y - r * 0.2, r * 0.45); ctx.fill();
  }
  ctx.restore();
  void s;
}

// a borla do espelho: o cordão cobalto que pende do pomo e a franja na ponta
function glrDrawBorla(ctx, ex, L, s) {
  if (!ex || !ex.borla.ready) return;
  const pts = catmullPts(ex.borla.pts.map(p => [p[0], p[1]]), 2);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = GLR_INK; ctx.lineWidth = 3.2 * s; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = L.cobalt; ctx.lineWidth = 1.7 * s; poly(ctx, pts); ctx.stroke();
  const a = pts[pts.length - 2], b = pts[pts.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  // o nó de cristal e a franja
  ctx.fillStyle = 'rgba(205,240,252,0.95)'; circle(ctx, b[0], b[1], 2.6 * s); ctx.fill(); ctx.strokeStyle = GLR_INK; ctx.lineWidth = 1; circle(ctx, b[0], b[1], 2.6 * s); ctx.stroke();
  ctx.strokeStyle = L.cobalt; ctx.lineWidth = 1.1;
  for (const k of [-0.6, -0.2, 0.2, 0.6]) poly(ctx, [[b[0] + ux * 2 * s, b[1] + uy * 2 * s], [b[0] + ux * 9 * s + uy * k * 7 * s, b[1] + uy * 9 * s - ux * k * 7 * s]]), ctx.stroke();
}
