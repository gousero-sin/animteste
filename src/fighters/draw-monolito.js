// Monge Feiticeiro da Gravidade: desenho do corpo, das peças e o HUD.
// O mesmo monge do Monge da Gravidade (o corpo é desenhado como o dele: tronco de barril na túnica cinza-chumbo cruzada,
// mangas presas por faixas amaranto, faixa amaranto, saia pesada com os sete pesos, pés enfaixados, rosto largo, coque
// alto com aro de ferro e grampo), com as peças do feiticeiro:
//  - o MALA DE PEDRA: contas de basalto e três CONTAS-MESTRAS de arenito com o glifo 磐; a que está no palco (numa laje)
//    falta no fio;
//  - o SINETE de pedra na ponta solta (uma estela pequena com o glifo);
//  - dois TALISMÃS de papel na frente da faixa, com glifos amaranto;
//  - MARCAS de glifo nos antebraços, que acendem quando ele conjura;
//  - a AURA de seixos em órbita na cintura (os de trás atrás do corpo, os da frente na frente);
//  - a PEDRA DA PALMA, que flutua sobre a mão da frente com um anel de peso embaixo;
//  - nas costas, o selo 垂 dentro de um anel de feitiço.
// Contorno de tinta em tudo e fio de luz nas peças escuras: lê em fundo claro e escuro, a 100% e a 30%.
// HUD: as três contas-mestras (cheias no mala, vazias quando viraram laje) e a balança do peso do rival.
'use strict';

function mltFill(ctx, pts, fill, edge, w = 1.8) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function mltSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
const mltMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function mltGlow(ctx, p, r, a, rgb = MLT_GLOW_RGB) {
  if (a < 0.02 || !(r > 0) || !mltFinite(p)) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.15, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${Math.min(1, 0.55 * a)})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// faixa afinada ao longo de uma polilinha
function mltRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = mltSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// o tubo de um osso: contorno de tinta por baixo, a cor por cima e o fio de luz de um lado
function mltTube(ctx, pts, w, fill, hi) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = MLT_INK; ctx.lineWidth = w + 3.2; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = fill; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
  if (hi) {
    const a = pts[0], b = pts[pts.length - 1], sd = mltSide(a, b, w * 0.3);
    ctx.strokeStyle = hi; ctx.lineWidth = 1.4;
    poly(ctx, pts.map(p => [p[0] - sd[0], p[1] - sd[1]])); ctx.stroke();
  }
}
const mltClothOf = (view, kind) => (view.cloths || []).find(c => c.cfg.mlt === kind);
// uma pedra irregular (seixo, conta lascada): polígono de raio r com o fio de luz em cima
function mltRock(ctx, x, y, r, ang, fill, hi, seed = 1) {
  const pts = [];
  for (let i = 0; i < 7; i++) {
    const a = ang + i / 7 * TAU, k = 0.78 + 0.22 * Math.abs(Math.sin(seed * 12.9898 + i * 78.233));
    pts.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]);
  }
  mltFill(ctx, pts, fill, MLT_INK, Math.max(1, r * 0.22));
  if (hi) { ctx.strokeStyle = hi; ctx.lineWidth = Math.max(0.8, r * 0.14); poly(ctx, [pts[4], pts[5], pts[6]]); ctx.stroke(); }
}

// ---------- perna: coxa na calça, canela e pé enfaixados ----------
function mltLeg(ctx, S, knee, foot, s, back, G) {
  const hip = S.hip;
  mltTube(ctx, [hip, knee], 24 * s, back ? G.robeShade : G.robe, back ? null : G.robeHi);
  const shin = [mltMix(knee, foot, 0.04), mltMix(knee, foot, 0.9)];
  mltTube(ctx, shin, 17 * s, back ? G.wrapShade : G.wrap, null);
  const sd = mltSide(shin[0], shin[1], 8.5 * s);
  ctx.strokeStyle = back ? 'rgba(12,11,16,0.45)' : 'rgba(110,96,74,0.75)'; ctx.lineWidth = 1.2;
  for (let k = 1; k < 6; k++) {
    const p = mltMix(shin[0], shin[1], k / 6), q = mltMix(shin[0], shin[1], k / 6 + 0.08);
    poly(ctx, [[p[0] - sd[0], p[1] - sd[1]], [q[0] + sd[0], q[1] + sd[1]]]); ctx.stroke();
  }
  const f = Math.sign(S.face) || 1, up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  mltFill(ctx, [[-9, -12], [-11, -2], [-6, 1], [17, 1], [21, -3], [16, -8], [6, -12]], back ? G.wrapShade : G.wrap, MLT_INK, 1.8);
  ctx.strokeStyle = 'rgba(110,96,74,0.7)'; ctx.lineWidth = 1;
  poly(ctx, [[-2, -11], [4, 0]]); ctx.stroke(); poly(ctx, [[6, -11], [11, 0]]); ctx.stroke();
  ctx.restore();
}

// ---------- a saia pesada: pano até abaixo do joelho, sete pesos na barra ----------
function mltSkirt(ctx, view, S, fr, G) {
  const s = S.R.s, cl = mltClothOf(view, 'skirt');
  let outline, hem;
  if (cl && cl.ready) {
    const sx = view.shakeX || 0, n = cl.cols;
    outline = catmullPts(cl.outline(sx), 2);
    hem = []; for (let c = 0; c < n; c++) hem.push([cl.x[cl.idx(c, cl.rows - 1)] + sx, cl.y[cl.idx(c, cl.rows - 1)]]);
  } else {
    const tw = S.R.tw, h0 = mltAt(S, fr, -2 * s, -tw * 0.62), h1 = mltAt(S, fr, -2 * s, tw * 0.62);
    hem = [[h0[0] - 6 * s, Math.min(-4, h0[1] + 44 * s)], [h1[0] + 6 * s, Math.min(-4, h1[1] + 44 * s)]];
    outline = [h0, h1, hem[1], hem[0]];
  }
  if (outline.length < 3 || !outline.every(mltFinite)) return;
  mltFill(ctx, outline, G.robe, null);
  ctx.save(); poly(ctx, outline); ctx.closePath(); ctx.clip();
  const back = mltAt(S, fr, 0, -S.R.tw * 1.2), g = ctx.createLinearGradient(back[0], back[1], S.hip[0] + fr.nx * 40, S.hip[1]);
  g.addColorStop(0, 'rgba(20,19,26,0.55)'); g.addColorStop(0.6, 'rgba(20,19,26,0)');
  ctx.fillStyle = g; ctx.fillRect(Math.min(back[0], S.hip[0]) - 120, S.hip[1] - 40, 240, 200);
  if (cl && cl.ready) {
    ctx.strokeStyle = G.robeShade; ctx.lineWidth = 2;
    for (let c = 1; c < cl.cols - 1; c++) { poly(ctx, catmullPts(cl.column(c, view.shakeX || 0), 2)); ctx.stroke(); }
  }
  ctx.strokeStyle = G.robeShade; ctx.lineWidth = 7 * s; poly(ctx, catmullPts(hem, 2)); ctx.stroke();
  ctx.restore();
  mltFill(ctx, outline, null, MLT_INK, 2);
  ctx.strokeStyle = G.robeHi; ctx.lineWidth = 1.2; poly(ctx, outline.slice(0, Math.ceil(outline.length * 0.35))); ctx.stroke();
  const H = catmullPts(hem, 4), last = H.length - 1;
  for (let i = 0; i < 7; i++) {
    const p = H[Math.round((i + 0.5) / 7 * last)];
    if (!p) continue;
    ctx.fillStyle = G.lead; circle(ctx, p[0], p[1] - 1, 3.6 * s); ctx.fill();
    ctx.strokeStyle = MLT_INK; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.fillStyle = G.leadHi; circle(ctx, p[0] - 1 * s, p[1] - 2.4 * s, 1.1 * s); ctx.fill();
  }
}

// ---------- o tronco de barril e a túnica cruzada ----------
function mltTorso(ctx, S, fr, G) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.08, at = (a, b) => mltAt(S, fr, a, b);
  const body = [at(T * 1.02, -tw * 0.46), at(T * 0.9, -tw * 0.68), at(T * 0.55, -tw * 0.7), at(T * 0.2, -tw * 0.66), at(-4 * s, -tw * 0.62),
    at(-4 * s, tw * 0.64), at(T * 0.22, tw * 0.72), at(T * 0.58, tw * 0.74), at(T * 0.88, tw * 0.62), at(T * 1.02, tw * 0.36)];
  mltFill(ctx, body, G.robe, null);
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  mltFill(ctx, [at(T * 1.1, -tw * 0.9), at(T * 1.1, -tw * 0.18), at(-8 * s, -tw * 0.12), at(-8 * s, -tw * 0.9)], G.robeShade, null);
  mltFill(ctx, [at(T * 1.04, tw * 0.02), at(T * 1.04, tw * 0.5), at(T * 0.62, tw * 0.3)], G.skin, null);
  ctx.strokeStyle = G.skinShade; ctx.lineWidth = 1; poly(ctx, [at(T * 0.94, tw * 0.3), at(T * 0.78, tw * 0.3)]); ctx.stroke();
  const c0 = at(T * 1.06, -tw * 0.06), c1 = at(T * 0.62, tw * 0.3), c2 = at(T * 0.08, tw * 0.74);
  const k0 = at(T * 1.06, tw * 0.56), k1 = at(T * 0.55, tw * 0.22), k2 = at(T * 0.08, -tw * 0.2);
  ctx.lineCap = 'round';
  ctx.strokeStyle = MLT_INK; ctx.lineWidth = 9.5 * s; poly(ctx, [k0, k1, k2]); ctx.stroke();
  ctx.strokeStyle = G.robeShade; ctx.lineWidth = 6.5 * s; poly(ctx, [k0, k1, k2]); ctx.stroke();
  ctx.strokeStyle = MLT_INK; ctx.lineWidth = 10.5 * s; poly(ctx, [c0, c1, c2]); ctx.stroke();
  ctx.strokeStyle = G.robeHi; ctx.lineWidth = 7.5 * s; poly(ctx, [c0, c1, c2]); ctx.stroke();
  // a gola do feiticeiro: uma linha de pontos amaranto bordada na gola clara (o anel de feitiço repetido)
  ctx.fillStyle = MLT_AMA;
  for (let i = 1; i < 6; i++) { const p = i < 3 ? mltMix(c0, c1, i / 3) : mltMix(c1, c2, (i - 2) / 4); circle(ctx, p[0], p[1], 1.4 * s); ctx.fill(); }
  ctx.strokeStyle = 'rgba(12,11,16,0.4)'; ctx.lineWidth = 1.3;
  poly(ctx, [at(T * 0.42, -tw * 0.2), at(T * 0.3, tw * 0.1), at(T * 0.36, tw * 0.5)]); ctx.stroke();
  poly(ctx, [at(T * 0.6, -tw * 0.4), at(T * 0.5, -tw * 0.1)]); ctx.stroke();
  // o selo 垂 no anel de feitiço, bordado nas costas da túnica (de lado, é a parte das costas que aparece)
  const sc = at(T * 0.66, -tw * 0.52), sr = 9 * s;
  ctx.strokeStyle = G.sash; ctx.lineWidth = 1.4; circle(ctx, sc[0], sc[1], sr); ctx.stroke();
  for (let i = 0; i < 8; i++) { const a8 = i / 8 * TAU; poly(ctx, [[sc[0] + Math.cos(a8) * sr, sc[1] + Math.sin(a8) * sr], [sc[0] + Math.cos(a8) * (sr + 3 * s), sc[1] + Math.sin(a8) * (sr + 3 * s)]]); ctx.stroke(); }
  ctx.fillStyle = G.sash; ctx.font = `bold ${Math.round(12 * s)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('垂', sc[0], sc[1] + 0.5);
  ctx.restore();
  mltFill(ctx, body, null, MLT_INK, 2.2);
  ctx.strokeStyle = G.robeHi; ctx.lineWidth = 1.4;
  poly(ctx, [at(T * 1.0, tw * 0.4), at(T * 0.88, tw * 0.6), at(T * 0.58, tw * 0.72)]); ctx.stroke();
}
// a faixa de cintura amaranto, larga, com o nó na frente
function mltBelt(ctx, S, fr, G) {
  const s = S.R.s, tw = S.R.tw * 1.08, at = (a, b) => mltAt(S, fr, a, b);
  const band = [at(16 * s, -tw * 0.66), at(16 * s, tw * 0.68), at(-6 * s, tw * 0.66), at(-6 * s, -tw * 0.64)];
  mltFill(ctx, band, G.sash, MLT_INK, 1.8);
  ctx.strokeStyle = G.sashShade; ctx.lineWidth = 2; poly(ctx, [at(4 * s, -tw * 0.64), at(4 * s, tw * 0.66)]); ctx.stroke();
  ctx.strokeStyle = G.sashHi; ctx.lineWidth = 1.2; poly(ctx, [at(14 * s, -tw * 0.5), at(14 * s, tw * 0.6)]); ctx.stroke();
  const knot = at(4 * s, tw * 0.62);
  mltFill(ctx, [knot, at(-16 * s, tw * 0.86), at(-22 * s, tw * 0.7)], G.sash, MLT_INK, 1.4);
  mltFill(ctx, [knot, at(-12 * s, tw * 1.0), at(-20 * s, tw * 0.94)], G.sashShade, MLT_INK, 1.2);
  ctx.fillStyle = G.sash; circle(ctx, knot[0], knot[1], 5 * s); ctx.fill();
  ctx.strokeStyle = MLT_INK; ctx.lineWidth = 1.4; circle(ctx, knot[0], knot[1], 5 * s); ctx.stroke();
}

// ---------- o mala de pedra ----------
function mltBasalt(ctx, x, y, r, G, clack, i) {
  mltRock(ctx, x, y, r, i * 0.7, G.basalt, G.basaltHi, i + 1);
  if (clack > 0.2) { ctx.strokeStyle = `rgba(${MLT_GLOW_RGB},${0.5 * clack})`; ctx.lineWidth = 1.2; circle(ctx, x, y, r + 1.5); ctx.stroke(); }
}
// a conta-mestra: arenito lavrado, o glifo 磐 em relevo; acende quando ele conjura
function mltMaster(ctx, x, y, r, G, lit, ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = G.sand; circle(ctx, 0, 0, r); ctx.fill();
  ctx.strokeStyle = MLT_INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = G.sandShade; ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0.3, 2.6); ctx.arc(0, r * 0.1, r * 0.7, 2.6, 0.3, true); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = G.sandHi; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, r * 0.74, -2.6, -1.3); ctx.stroke();
  ctx.fillStyle = lit > 0.1 ? `rgba(255,${Math.round(150 + 80 * (1 - lit))},${Math.round(200 + 30 * (1 - lit))},${0.6 + 0.4 * lit})` : 'rgba(92,72,48,0.85)';
  ctx.font = `bold ${Math.round(r * 1.25)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('磐', 0, r * 0.06);
  ctx.restore();
  if (lit > 0.1) mltGlow(ctx, [x, y], r * 2.4, lit * 0.6);
}
function mltMalaChest(ctx, ex, s, G) {
  if (!ex || !ex.mala.ready) return;
  const P = ex.mala.pts;
  if (!P.every(mltFinite)) return;
  ctx.strokeStyle = MLT_INK; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; poly(ctx, catmullPts(P.map(p => [p[0], p[1]]), 2)); ctx.stroke();
  ctx.strokeStyle = 'rgba(194,51,122,0.7)'; ctx.lineWidth = 1; poly(ctx, catmullPts(P.map(p => [p[0], p[1]]), 2)); ctx.stroke();
  const lit = clamp(Math.max(ex.heat, ex.cast), 0, 1);
  for (let i = 0; i < P.length; i++) {
    const m = MLT_MASTER_IDX.indexOf(i);
    if (m >= 0) {
      // a conta-mestra que virou laje falta no fio: só o nó e a marca vazia
      if (m < ex.out) { ctx.strokeStyle = `rgba(${MLT_AMA_RGB},0.8)`; ctx.lineWidth = 1.4; ctx.setLineDash([2, 2]); circle(ctx, P[i][0], P[i][1], MLT_MASTER_R * s * 0.8); ctx.stroke(); ctx.setLineDash([]); continue; }
      mltMaster(ctx, P[i][0], P[i][1], MLT_MASTER_R * s, G, Math.max(0.25, lit), 0);
    } else mltBasalt(ctx, P[i][0], P[i][1], MLT_BEAD_R * s * (i === 0 || i === P.length - 1 ? 0.8 : 1), G, ex.clack, i);
  }
}
// ---------- a ponta solta e o sinete de pedra ----------
function mltSealShape(ctx, x, y, ang, s, G, lit) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  ctx.strokeStyle = MLT_INK; ctx.lineWidth = 3.6; circle(ctx, 0, 3, 3.6); ctx.stroke();
  ctx.strokeStyle = G.brass; ctx.lineWidth = 2; circle(ctx, 0, 3, 3.6); ctx.stroke();
  // a estela pequena: topo arredondado, base reta
  const st = [[-9, 8], [-9, 34], [9, 34], [9, 8], [6, 5], [0, 4], [-6, 5]];
  mltFill(ctx, st, G.stone, MLT_INK, 2.2);
  mltFill(ctx, [[3, 7], [9, 8], [9, 34], [3, 34]], G.stoneShade, null);
  ctx.strokeStyle = G.stoneHi; ctx.lineWidth = 1.2; poly(ctx, [[-8, 32], [-8, 9], [-4, 6]]); ctx.stroke();
  ctx.fillStyle = lit > 0.1 ? `rgba(255,150,210,${0.6 + 0.4 * lit})` : MLT_AMA_DEEP;
  ctx.font = 'bold 12px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('磐', -1, 21);
  ctx.restore();
}
function mltTailDraw(ctx, ex, s, G) {
  if (!ex || !ex.tail.ready) return;
  const P = ex.tail.pts;
  if (!P.every(mltFinite)) return;
  const pts = catmullPts(P.map(p => [p[0], p[1]]), 2);
  ctx.lineCap = 'round';
  ctx.strokeStyle = MLT_INK; ctx.lineWidth = 3.6; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = '#5a5866'; ctx.lineWidth = 1.8; poly(ctx, pts); ctx.stroke();
  for (let i = 1; i < P.length - 1; i++) mltBasalt(ctx, P[i][0], P[i][1], MLT_BEAD_R * s * 0.6, G, ex.clack, i + 20);
  const tip = P[P.length - 1];
  mltSealShape(ctx, tip[0], tip[1], ex.sealA, s, G, clamp(Math.max(ex.heat, ex.cast), 0, 1));
}

// ---------- os talismãs de papel ----------
function mltTalismans(ctx, ex, s, G) {
  if (!ex) return;
  for (let i = 0; i < 2; i++) {
    const r = ex.tali[i];
    if (!r.ready || !r.pts.every(mltFinite)) continue;
    const pts = catmullPts(r.pts.map(p => [p[0], p[1]]), 2), rb = mltRibbon(pts, 13 * s, 12 * s, 0.6 * s);
    mltFill(ctx, rb.outline, i ? G.paperShade : G.paper, MLT_INK, 1.4);
    // a faixa amaranto no topo e o glifo no meio (peso e leveza)
    const top = pts[0], mid = pts[Math.floor(pts.length * 0.55)];
    ctx.fillStyle = MLT_AMA; circle(ctx, top[0], top[1] + 2 * s, 2.4 * s); ctx.fill();
    if (mid) {
      ctx.save(); ctx.translate(mid[0], mid[1]);
      const a = Math.atan2(pts[pts.length - 1][1] - pts[0][1], pts[pts.length - 1][0] - pts[0][0]) - Math.PI / 2;
      ctx.rotate(a);
      ctx.fillStyle = `rgba(${MLT_AMA_RGB},0.95)`; ctx.font = `bold ${Math.round(11 * s)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(i ? '軽' : '重', 0, 0);
      ctx.restore();
    }
    if (ex.cast > 0.3) mltGlow(ctx, mid || top, 14 * s, ex.cast * 0.5);
  }
}

// ---------- braço: manga larga, faixa amaranto, antebraço com as marcas de glifo e a palma ----------
function mltArm(ctx, sh, el, hand, s, back, G, ex) {
  const robe = back ? G.robeShade : G.robe, skin = back ? G.skinShade : G.skin;
  const cuff = mltMix(el, hand, 0.32);
  mltTube(ctx, [sh, el, cuff], 22 * s, robe, back ? null : G.robeHi);
  mltTube(ctx, [cuff, hand], 15 * s, skin, null);
  const bd = mltSide(el, hand, 9.5 * s), b0 = mltMix(el, hand, 0.3), b1 = mltMix(el, hand, 0.42);
  mltFill(ctx, [[b0[0] + bd[0], b0[1] + bd[1]], [b1[0] + bd[0], b1[1] + bd[1]], [b1[0] - bd[0], b1[1] - bd[1]], [b0[0] - bd[0], b0[1] - bd[1]]], back ? G.sashShade : G.sash, MLT_INK, 1.3);
  // as marcas de glifo no antebraço: três traços e um anel; acendem quando ele conjura
  const lit = ex ? clamp(Math.max(ex.heat, ex.cast), 0, 1) : 0, sd = mltSide(el, hand, 4 * s);
  ctx.strokeStyle = lit > 0.15 ? `rgba(255,${Math.round(120 + 90 * lit)},${Math.round(190 + 50 * lit)},${0.6 + 0.4 * lit})` : `rgba(${MLT_AMA_RGB},${back ? 0.45 : 0.75})`;
  ctx.lineWidth = 1.3 * s;
  for (const u of [0.52, 0.62, 0.72]) { const p = mltMix(el, hand, u); poly(ctx, [[p[0] - sd[0], p[1] - sd[1]], [p[0] + sd[0] * 0.4, p[1] + sd[1] * 0.4]]); ctx.stroke(); }
  const ring = mltMix(el, hand, 0.84); circle(ctx, ring[0], ring[1], 2.6 * s); ctx.stroke();
  if (!back && lit > 0.3) mltGlow(ctx, mltMix(el, hand, 0.65), 16 * s, lit * 0.7);
  // a palma larga
  const hx = hand[0] - el[0], hy = hand[1] - el[1], hl = Math.hypot(hx, hy) || 1, ang = Math.atan2(hy, hx);
  ctx.save(); ctx.translate(hand[0] + hx / hl * 4 * s, hand[1] + hy / hl * 4 * s); ctx.rotate(ang);
  ctx.beginPath(); ctx.ellipse(2 * s, 0, 9 * s, 6.4 * s, 0, 0, TAU); ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = G.skinLine; ctx.lineWidth = 1.7; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-2 * s, -5.6 * s, 3.8 * s, 2.4 * s, -0.6, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(43,26,16,0.5)'; ctx.lineWidth = 1;
  for (const k of [-2, 1.4]) { poly(ctx, [[5 * s, k * s], [10.5 * s, k * s]]); ctx.stroke(); }
  ctx.restore();
}
function mltSleeve(ctx, view, cl, s, G, back) {
  if (!cl || !cl.ready) return;
  const sx = view.shakeX || 0, out = catmullPts(cl.outline(sx), 2);
  if (out.length < 3 || !out.every(mltFinite)) return;
  mltFill(ctx, out, back ? G.robeShade : G.robe, MLT_INK, 1.8);
  ctx.strokeStyle = back ? 'rgba(12,11,16,0.5)' : G.robeShade; ctx.lineWidth = 1.6;
  poly(ctx, catmullPts(cl.column(1, sx), 2)); ctx.stroke();
  if (!back) { ctx.strokeStyle = G.robeHi; ctx.lineWidth = 1.1; poly(ctx, catmullPts(cl.column(0, sx), 2)); ctx.stroke(); }
}

// ---------- a cabeça: larga, sem barba, sobrancelhas grossas, olhos quase fechados e o coque alto ----------
function mltHead(ctx, S, ex, G) {
  const hr = S.R.hr, c = S.head, f = Math.sign(S.face) || 1, s = S.R.s;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f, at = (a, b) => [c[0] + ux * a * hr + nx * b * hr, c[1] + uy * a * hr + ny * b * hr];
  mltTube(ctx, [S.neck, mltMix(S.neck, c, 0.55)], 15 * s, G.skinShade, null);
  const face = [at(0.95, -0.2), at(0.92, 0.55), at(0.5, 1.08), at(-0.15, 1.12), at(-0.62, 0.92), at(-0.92, 0.4), at(-0.95, -0.4), at(-0.5, -1.02), at(0.4, -1.02)];
  mltFill(ctx, catmullPts(face.concat([face[0]]), 3), G.skin, G.skinLine, 2.3);
  mltFill(ctx, [at(0.8, -0.98), at(-0.6, -1.0), at(-0.8, -0.5), at(0.1, -0.45)], 'rgba(138,97,70,0.55)', null);
  const ear = at(0.05, -0.32);
  ctx.fillStyle = G.skinShade; ctx.beginPath(); ctx.ellipse(ear[0], ear[1], hr * 0.2, hr * 0.28, Math.atan2(uy, ux), 0, TAU); ctx.fill();
  ctx.strokeStyle = G.skinLine; ctx.lineWidth = 1.3; ctx.stroke();
  mltFill(ctx, [at(0.72, 0.72), at(1.05, 0.2), at(1.02, -0.5), at(0.6, -1.04), at(-0.1, -1.04), at(0.1, -0.5), at(0.5, -0.2), at(0.62, 0.4)], G.hair, null);
  const bun = at(1.32, -0.18), br = hr * 0.44;
  ctx.fillStyle = G.hair; circle(ctx, bun[0], bun[1], br); ctx.fill();
  ctx.strokeStyle = MLT_INK; ctx.lineWidth = 1.8; circle(ctx, bun[0], bun[1], br); ctx.stroke();
  ctx.strokeStyle = G.hairHi; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(bun[0], bun[1], br * 0.68, -2.6, -1.2); ctx.stroke();
  const ring0 = at(1.0, -0.36), ring1 = at(1.0, 0.04);
  ctx.strokeStyle = MLT_INK; ctx.lineWidth = 6 * s; poly(ctx, [ring0, ring1]); ctx.stroke();
  ctx.strokeStyle = G.iron; ctx.lineWidth = 4 * s; poly(ctx, [ring0, ring1]); ctx.stroke();
  ctx.strokeStyle = G.ironHi; ctx.lineWidth = 1; poly(ctx, [ring0, ring1]); ctx.stroke();
  const pin0 = at(1.42, -0.95), pin1 = at(1.2, 0.62);
  ctx.strokeStyle = MLT_INK; ctx.lineWidth = 3.6 * s; poly(ctx, [pin0, pin1]); ctx.stroke();
  ctx.strokeStyle = G.brass; ctx.lineWidth = 2 * s; poly(ctx, [pin0, pin1]); ctx.stroke();
  ctx.fillStyle = G.brassHi; circle(ctx, pin1[0], pin1[1], 2.2 * s); ctx.fill();
  ctx.strokeStyle = G.skinLine; ctx.lineWidth = 1.6; poly(ctx, [at(0.1, 1.06), at(-0.12, 1.22), at(-0.26, 1.08)]); ctx.stroke();
  // o feiticeiro: a marca do peso na testa (um anel com o ponto), que acende ao conjurar
  const mark = at(0.62, 0.66), lit = ex ? clamp(Math.max(ex.heat, ex.cast), 0, 1) : 0;
  ctx.strokeStyle = lit > 0.15 ? `rgba(255,170,220,${0.6 + 0.4 * lit})` : `rgba(${MLT_AMA_RGB},0.85)`; ctx.lineWidth = 1.3;
  circle(ctx, mark[0], mark[1], hr * 0.13); ctx.stroke();
  ctx.fillStyle = ctx.strokeStyle; circle(ctx, mark[0], mark[1], hr * 0.04); ctx.fill();
  if (lit > 0.3) mltGlow(ctx, mark, hr * 0.7, lit * 0.6);
  const open = Math.max(clamp(S.P[PX.aux], 0, 1), ex ? clamp(ex.eye / 20, 0, 1) : 0);
  const brow0 = at(0.38, 0.42), brow1 = at(0.36, 0.95);
  ctx.strokeStyle = G.hair; ctx.lineWidth = 3.6 * s; ctx.lineCap = 'round'; poly(ctx, [brow0, brow1]); ctx.stroke();
  const eye = at(0.14, 0.72);
  if (open > 0.4) {
    ctx.fillStyle = '#f2ece0'; ctx.beginPath(); ctx.ellipse(eye[0], eye[1], hr * 0.15, hr * 0.1 * open, Math.atan2(ny, nx), 0, TAU); ctx.fill();
    ctx.fillStyle = lit > 0.3 ? MLT_AMA : MLT_INK; circle(ctx, eye[0] + nx * hr * 0.05, eye[1] + ny * hr * 0.05, hr * 0.06); ctx.fill();
    if (ex && ex.eye > 0) mltGlow(ctx, eye, hr * 0.6, ex.eye / 40);
  } else {
    ctx.strokeStyle = MLT_INK; ctx.lineWidth = 1.8; poly(ctx, [at(0.16, 0.56), at(0.1, 0.72), at(0.14, 0.88)]); ctx.stroke();
  }
  ctx.strokeStyle = G.skinLine; ctx.lineWidth = 1.5; poly(ctx, [at(-0.48, 0.66), at(-0.46, 0.96)]); ctx.stroke();
}

// ---------- a aba da kasaya com o selo 垂 num anel de feitiço, e as pontas da faixa ----------
function mltKasaya(ctx, view, S, G, ex) {
  const cl = mltClothOf(view, 'kasaya');
  if (!cl || !cl.ready) return;
  const sx = view.shakeX || 0, out = catmullPts(cl.outline(sx), 2);
  if (out.length < 3 || !out.every(mltFinite)) return;
  mltFill(ctx, out, G.robeShade, MLT_INK, 2);
  const n = cl.cols, hem = []; for (let c = 0; c < n; c++) hem.push([cl.x[cl.idx(c, cl.rows - 1)] + sx, cl.y[cl.idx(c, cl.rows - 1)]]);
  ctx.save(); poly(ctx, out); ctx.closePath(); ctx.clip();
  ctx.strokeStyle = G.sash; ctx.lineWidth = 6 * S.R.s; poly(ctx, catmullPts(hem, 2)); ctx.stroke();
  // o selo vai na parte da aba que fica mais para trás (de lado, o meio dela some atrás do tronco)
  const f = Math.sign(S.face) || 1;
  let cb = 0; for (let c = 1; c < n; c++) if ((cl.x[cl.idx(c, 0)] - cl.x[cl.idx(cb, 0)]) * f < 0) cb = c;
  const mid = cl.column((n - 1) >> 1, sx), out2 = cl.column(cb, sx), mi = Math.floor(mid.length * 0.55), m = mid[mi] && out2[mi] ? mltMix(mid[mi], out2[mi], 0.55) : null;
  if (m && mltFinite(m)) {
    const R = 13 * S.R.s, lit = ex ? clamp(Math.max(ex.heat, ex.cast), 0, 1) : 0;
    ctx.strokeStyle = lit > 0.2 ? `rgba(255,150,210,${0.7 + 0.3 * lit})` : G.sash; ctx.lineWidth = 1.6;
    circle(ctx, m[0], m[1], R); ctx.stroke();
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + (ex ? ex.t : 0) * 0.004; poly(ctx, [[m[0] + Math.cos(a) * R, m[1] + Math.sin(a) * R], [m[0] + Math.cos(a) * (R + 4 * S.R.s), m[1] + Math.sin(a) * (R + 4 * S.R.s)]]); ctx.stroke(); }
    ctx.fillStyle = G.sash; ctx.font = `bold ${Math.round(16 * S.R.s)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('垂', m[0], m[1]);
  }
  ctx.restore();
  ctx.strokeStyle = G.robeHi; ctx.lineWidth = 1.1; poly(ctx, catmullPts(cl.column(0, sx), 2)); ctx.stroke();
}
function mltSashTails(ctx, view, G, s) {
  const cl = mltClothOf(view, 'sash');
  if (!cl || !cl.ready) return;
  const sx = view.shakeX || 0;
  for (let c = 0; c < cl.cols; c++) {
    const col = catmullPts(cl.column(c, sx), 2);
    if (col.length < 2 || !col.every(mltFinite)) continue;
    const rb = mltRibbon(col, 8 * s, 6 * s, 1.5 * s);
    mltFill(ctx, rb.outline, c ? G.sashShade : G.sash, MLT_INK, 1.5);
    const e = col[col.length - 1];
    ctx.strokeStyle = G.sashShade; ctx.lineWidth = 1.2; poly(ctx, [e, [e[0] + 2, e[1] + 6 * s]]); ctx.stroke();
  }
}

// ---------- a aura de seixos (back: os de trás; front: os da frente) e a pedra da palma ----------
const MLT_AURA_OFF = new Set(['ko', 'koDown', 'down', 'getup']);
function mltAura(ctx, ex, s, G, front) {
  if (!ex || !ex.aura.ready || !mltFinite(ex.auraC) || (ex.F && MLT_AURA_OFF.has(ex.F.st))) return;
  // a órbita: a metade de trás atrás do corpo, a da frente na frente (tinta e fio amaranto)
  const c = ex.auraC, R = ex.aura.radius * ex.aura.spread, fl = ex.aura.flat, lit = clamp(Math.max(ex.heat, ex.cast), 0, 1);
  const a0 = front ? 0 : Math.PI, a1 = front ? Math.PI : TAU;
  ctx.strokeStyle = `rgba(12,11,16,${front ? 0.45 : 0.3})`; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.ellipse(c[0], c[1], R, R * fl, 0, a0, a1); ctx.stroke();
  ctx.strokeStyle = `rgba(${MLT_AMA_RGB},${(front ? 0.75 : 0.45) + 0.25 * lit})`; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(c[0], c[1], R, R * fl, 0, a0, a1); ctx.stroke();
  for (const q of ex.aura.items) {
    if ((q.depth >= 0) !== front || !Number.isFinite(q.x) || !Number.isFinite(q.y)) continue;
    const r = (4.6 + (q.i % 3) * 1.4) * s * (front ? 1 : 0.85);
    if (ex.cast > 0.25) { ctx.strokeStyle = `rgba(${MLT_GLOW_RGB},${0.35 * ex.cast})`; ctx.lineWidth = r * 0.8; poly(ctx, [[q.x - q.vx * 0.02, q.y - q.vy * 0.02], [q.x, q.y]]); ctx.stroke(); }
    if (q.i % 4 === 0) mltRock(ctx, q.x, q.y, r * 1.15, q.a, G.sand, G.sandHi, q.i + 3);
    else mltRock(ctx, q.x, q.y, r, q.a, front ? G.basalt : '#2a292e', front ? G.basaltHi : null, q.i + 3);
  }
}
const MLT_STONE_HIDE = new Set(['hitstun', 'juggle', 'down', 'ko', 'koDown', 'getup', 'tech', 'grabbed', 'cineVictim', 'gbreak']);
function mltPalmStone(ctx, S, ex, s, G) {
  if (!ex || !ex.stoneOk || !ex.F || MLT_STONE_HIDE.has(ex.F.st)) return;
  const p = ex.stone, held = !!S.sigil, lit = clamp(Math.max(ex.heat, ex.cast), 0, 1);
  if (!mltFinite(p)) return;
  // o anel de peso embaixo (o ar que a segura) e a pedra
  const r = (held ? 12 : 10) * s;
  ctx.strokeStyle = `rgba(${MLT_AMA_RGB},${0.55 + 0.4 * lit})`; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(p[0], p[1] + r * 1.5, r * 1.3, r * 0.35, 0, 0, TAU); ctx.stroke();
  mltGlow(ctx, p, r * 3, 0.3 + lit * 0.5);
  // os grãos que giram em volta dela (o peso que ela tem)
  for (let i = 0; i < 5; i++) { const a = ex.t * 0.09 + i / 5 * TAU; ctx.fillStyle = i % 2 ? 'rgba(242,236,224,0.9)' : `rgba(${MLT_AMA_RGB},0.9)`; circle(ctx, p[0] + Math.cos(a) * r * 1.7, p[1] + Math.sin(a) * r * 0.6, 1.5 * s); ctx.fill(); }
  mltRock(ctx, p[0], p[1], r, ex.t * 0.02, G.basalt, G.basaltHi, 9);
  ctx.strokeStyle = `rgba(${MLT_AMA_RGB},${0.6 + 0.4 * lit})`; ctx.lineWidth = 1; circle(ctx, p[0], p[1], r * 0.35); ctx.stroke();
}

// ---------- HUD: as três contas-mestras e a balança do peso do rival ----------
function mltHudBead(ctx, x, y, r, full, G) {
  if (full) mltMaster(ctx, x, y, r, G, 0.2, 0);
  else { ctx.strokeStyle = `rgba(${MLT_AMA_RGB},0.9)`; ctx.lineWidth = 1.4; ctx.setLineDash([2, 2]); circle(ctx, x, y, r); ctx.stroke(); ctx.setLineDash([]); }
}
// a balança: o travessão pende para a pena (LEVE, sobe o prato da pedra) ou para a pedra (PESADO)
function mltHudScale(ctx, x, y, K, pol, k, t) {
  const tilt = pol * 0.42 * clamp(k, 0.25, 1) + (pol ? Math.sin(t * 0.2) * 0.03 : 0), L = 15 * K, c = Math.cos(tilt), sn = Math.sin(tilt);
  const pA = [x - c * L, y - sn * L], pB = [x + c * L, y + sn * L];
  ctx.strokeStyle = MLT_INK; ctx.lineWidth = 4 * K; poly(ctx, [[x, y], [x, y + 14 * K]]); ctx.stroke(); poly(ctx, [pA, pB]); ctx.stroke();
  ctx.strokeStyle = '#d2a64a'; ctx.lineWidth = 2 * K; poly(ctx, [[x, y], [x, y + 14 * K]]); ctx.stroke(); poly(ctx, [pA, pB]); ctx.stroke();
  for (const [p, kind] of [[pA, 'pena'], [pB, 'pedra']]) {
    ctx.strokeStyle = 'rgba(210,166,74,0.9)'; ctx.lineWidth = 1 * K;
    poly(ctx, [p, [p[0] - 5 * K, p[1] + 8 * K]]); ctx.stroke(); poly(ctx, [p, [p[0] + 5 * K, p[1] + 8 * K]]); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(p[0], p[1] + 8.5 * K, 6 * K, 1.6 * K, 0, 0, TAU); ctx.stroke();
    if (kind === 'pena') {
      ctx.strokeStyle = pol === MLT_LEVE ? '#f2ece0' : 'rgba(242,236,224,0.45)'; ctx.lineWidth = 1.4 * K;
      ctx.beginPath(); ctx.moveTo(p[0] - 4 * K, p[1] + 7 * K); ctx.quadraticCurveTo(p[0], p[1] - 2 * K, p[0] + 4 * K, p[1] + 1 * K); ctx.stroke();
    } else {
      ctx.fillStyle = pol === MLT_PESADO ? MLT_AMA : 'rgba(141,132,120,0.6)'; circle(ctx, p[0], p[1] + 5 * K, 3.2 * K); ctx.fill();
    }
  }
  ctx.fillStyle = '#d2a64a'; circle(ctx, x, y, 2 * K); ctx.fill();
}
function mltHudLabel(M, F, O) {
  if (!O || O.mltPeso === undefined) return null;
  if (O.mltQuedaT > 0) return { text: 'QUEDA!', color: '#ff4fa0' };
  const out = M && M.projectiles ? M.projectiles.filter(P => !P.dead && (P.type === 'mltLaje' || P.type === 'mltLajeP') && P.o && P.o.by === F.slot).length : 0;
  const tail = out ? ' · LAJES ' + out : '';
  if (O.mltPeso === MLT_LEVE) return { text: 'LEVE' + tail, color: '#e9f2ff' };
  if (O.mltPeso === MLT_PESADO) return { text: 'PESADO' + tail, color: '#ff8cc8' };
  return { text: 'PESO' + tail, color: '#d9d2c3' };
}
Object.assign(MLT_DEF.look, {
  attach: mltAttach,
  hudLabel: mltHudLabel,
  hudDraw(ctx, M, F, B) {
    const O = M && M.fighters ? M.fighters[1 - F.slot] : null;
    if (!O || O.mltPeso === undefined) return;
    const K = B.K, left = B.side === 0, G = MLT_DEF.look.mlt, t = M.frame || 0;
    const out = M.projectiles ? Math.min(3, M.projectiles.filter(P => !P.dead && (P.type === 'mltLaje' || P.type === 'mltLajeP') && P.o && P.o.by === F.slot).length) : 0;
    const w = Math.min(B.w * 0.62, 190 * K), iy = B.y + B.h + 13 * K;
    const x0 = left ? B.x + 4 * K : B.x + B.w - 4 * K, dir = left ? 1 : -1;
    // a moldura escura de leitura
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(left ? x0 - 4 * K : x0 - w - 4 * K, iy - 12 * K, w + 8 * K, 25 * K);
    // as três contas-mestras
    for (let i = 0; i < 3; i++) mltHudBead(ctx, x0 + dir * (10 + i * 19) * K, iy, 7 * K, i >= out, G);
    // a balança e a barra do tempo do peso
    const sx = x0 + dir * 80 * K;
    mltHudScale(ctx, sx, iy - 5 * K, K, O.mltPeso || 0, O.mltPesoMax ? O.mltPesoT / O.mltPesoMax : 0, t);
    const bx = left ? sx + 22 * K : sx - 22 * K - (w - 104 * K), bw = w - 104 * K, h = 6 * K;
    ctx.fillStyle = 'rgba(217,210,195,0.14)'; ctx.fillRect(bx, iy - h / 2, bw, h);
    if (O.mltPeso && O.mltPesoMax) {
      const fw = bw * clamp(O.mltPesoT / O.mltPesoMax, 0, 1);
      ctx.fillStyle = O.mltPeso === MLT_LEVE ? '#dfe9f7' : MLT_AMA;
      ctx.fillRect(left ? bx : bx + bw - fw, iy - h / 2, fw, h);
    }
    if (O.mltQuedaCD > 0) { ctx.fillStyle = 'rgba(255,79,160,0.5)'; ctx.fillRect(bx, iy + h / 2 + 1 * K, bw * O.mltQuedaCD / 150, 2 * K); }
  },
  // atrás do corpo: a aba da kasaya com o selo, as pontas da faixa e os seixos de trás
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], G = MLT_DEF.look.mlt, s = S.R.s, ex = view.extra;
    ctx.save(); ctx.globalAlpha = vis;
    mltAura(ctx, ex, s, G, false);
    mltKasaya(ctx, view, S, G, ex);
    mltSashTails(ctx, view, G, s);
    ctx.restore();
  },
  // o corpo: braço e manga de trás, pernas, saia, tronco, faixa, talismãs, o mala no peito e a cabeça
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, G = MLT_DEF.look.mlt, fr = mltFrame(S);
    ctx.save(); ctx.globalAlpha = vis;
    mltSleeve(ctx, view, mltClothOf(view, 'sleeveB'), s, G, true);
    mltArm(ctx, S.sh, S.eB, S.hB, s, true, G, ex);
    mltLeg(ctx, S, S.kB, S.fB, s, true, G);
    mltLeg(ctx, S, S.kF, S.fF, s, false, G);
    mltSkirt(ctx, view, S, fr, G);
    mltTorso(ctx, S, fr, G);
    mltBelt(ctx, S, fr, G);
    mltTalismans(ctx, ex, s, G);
    mltMalaChest(ctx, ex, s, G);
    mltHead(ctx, S, ex, G);
    ctx.restore();
  },
  // na frente: a pedra da palma, o braço e a manga da frente, a ponta solta com o sinete e os seixos da frente
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, G = MLT_DEF.look.mlt;
    ctx.save(); ctx.globalAlpha = vis;
    mltArm(ctx, S.sh, S.eF, S.hF, s, false, G, ex);
    mltSleeve(ctx, view, mltClothOf(view, 'sleeveF'), s, G, false);
    mltPalmStone(ctx, S, ex, s, G);
    mltTailDraw(ctx, ex, s, G);
    mltAura(ctx, ex, s, G, true);
    ctx.restore();
  },
});
