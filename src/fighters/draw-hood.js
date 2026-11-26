// Chapeuzinho Verde: desenho do corpo e das peças (artes 1, 2 e 7 do guia). Capuz pontudo de veludo verde-profundo com
// meias-luas prata no aro, que vira a capa em sino até o tornozelo; cachos castanhos escapando dos dois lados do capuz,
// trança curta com contas e uma folha, brincos de meia-lua; olhos esmeralda (partículas na íris com cinco fragmentos, a
// segunda íris do eclipse na Herdeira); túnica musgo de decote amarrado e bordado dourado, barra recortada em folhas;
// cinto de couro com a bolsa, o raminho de lavanda e os três frascos; braçadeiras de couro; legging escura e botas altas
// de cadarço. Na mão da frente, a magia (folha, trepadeira, crescente, círculo rúnico ou lírio dourado: o `aux` da pose).
// Contorno de tinta #0b1a10 em tudo e o fio de luz prata #cfe8d4 no aro do capuz e na barra da capa: lê em fundo claro e
// escuro. A Amora, o halo do eclipse e o HUD ficam em draw-hood-extra.js.
'use strict';

const chvMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function chvSideV(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
function chvShape(ctx, pts, fill, edge, w = 1.8) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
// faixa afinada ao longo de uma polilinha; devolve os dois lados e o contorno
function chvBand(pts, w0, w1, bulge = 0) {
  const n = pts.length;
  return chvBandW(pts, pts.map((_, i) => { const k = n > 1 ? i / (n - 1) : 0; return lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k); }));
}
// meia-lua (prata) desenhada num ponto, virada para `a`
function chvCrescent(ctx, x, y, r, a, fill, edge) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI * 0.5, Math.PI * 0.5, false); ctx.arc(r * 0.45, 0, r * 0.8, Math.PI * 0.5, -Math.PI * 0.5, true); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 0.9; ctx.stroke(); }
  ctx.restore();
}
function chvGlowAt(ctx, p, r, a, rgb) {
  if (a < 0.02 || !p) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.15, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.45 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
const chvCloth = (view, kind) => (view.cloths || []).find(c => c.cfg.chv === kind);
const chvPal = () => HOOD_DEF.look.hood;

// ---------- a capa em sino ----------
// o ponto (coluna, fileira) do pano já com o deslocamento do desenho (sobe um pouco, treme ao apanhar)
function chvCapeAt(cl, ex, S, sx) {
  return (c, r) => { const i = cl.idx(c, r), o = chvCapeOffset(ex, S, r / (cl.rows - 1), c); return [cl.x[i] + sx + o[0], Math.min(-1, cl.y[i] + o[1])]; };
}
// a capa abre em sino em volta das pernas: o veludo atrás de tudo, o avesso musgo na abertura da frente e na barra,
// as dobras, as meias-luas prata a cada ~22 u na barra e o fio de luz
function chvCape(ctx, view, ex, S, s, vis) {
  const cl = chvCloth(view, 'cape');
  if (!cl || !cl.ready) return;
  const K = chvPal(), sx = view.shakeX || 0, heir = ex ? ex.heirW : 0, at = chvCapeAt(cl, ex, S, sx), R = cl.rows, C = cl.cols;
  const col = c => Array.from({ length: R }, (_, r) => at(c, r));
  const raw = [...col(0)];
  for (let c = 1; c < C; c++) raw.push(at(c, R - 1));
  for (let r = R - 2; r >= 0; r--) raw.push(at(C - 1, r));
  const out = catmullPts(raw, 2), f = Math.sign(S.face) || 1;
  ctx.save(); ctx.globalAlpha = vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const top = at(0, 0), bot = at(0, R - 1);
  const g = ctx.createLinearGradient(top[0], top[1], bot[0], bot[1]);
  g.addColorStop(0, heir > 0.5 ? '#0d3a22' : K.velvet); g.addColorStop(0.55, heir > 0.5 ? '#082414' : K.velvetLo); g.addColorStop(1, K.velvetDeep);
  poly(ctx, out); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip();
  // o avesso: na barra (o sino abre) e na borda da frente, que é aberta
  const hem = Array.from({ length: C }, (_, c) => at(c, R - 1)), hemS = catmullPts(hem, 3), band = chvBand(hemS, 16 * s, 16 * s);
  chvShape(ctx, band.outline, K.lining, null);
  const fc = (at(C - 1, R - 1)[0] - at(0, R - 1)[0]) * f >= 0 ? C - 1 : 0, edge = catmullPts(col(fc).slice(2), 2);
  chvShape(ctx, chvBand(edge, 4 * s, 18 * s).outline, K.liningLo, null);
  ctx.strokeStyle = `rgba(${CHV_GOLD_RGB},0.35)`; ctx.lineWidth = 1; poly(ctx, edge.map(p => [p[0] - f * 5 * s, p[1]])); ctx.stroke();
  // as dobras (fundo escuro e o veludo que pega luz)
  for (let c = 1; c < C - 1; c++) {
    const cc = catmullPts(col(c), 2);
    ctx.strokeStyle = 'rgba(2,10,5,0.55)'; ctx.lineWidth = 3.2; poly(ctx, cc); ctx.stroke();
    ctx.strokeStyle = `rgba(80,150,100,${0.22 + 0.1 * (c % 2)})`; ctx.lineWidth = 1.4; poly(ctx, cc.map(p => [p[0] + 3, p[1]])); ctx.stroke();
  }
  // na Herdeira, as fases da lua bordadas nas costas
  if (heir > 0.05) {
    const mid = col(Math.floor(C / 2));
    for (let i = 0; i < 4; i++) { const p = mid[3 + i * 2]; if (!p) continue; ctx.globalAlpha = vis * heir; ctx.fillStyle = K.silver; circle(ctx, p[0], p[1], 4 * s); ctx.fill(); ctx.fillStyle = K.velvetDeep; circle(ctx, p[0] + (i - 1.5) * 2.2 * s, p[1], 3.6 * s); ctx.fill(); }
    ctx.globalAlpha = vis;
  }
  ctx.restore();
  // bordado prata: meias-luas a cada ~22 u (fases da lua na Herdeira)
  let acc = 0;
  for (let i = 1; i < hemS.length; i++) {
    const a = hemS[i - 1], b = hemS[i];
    acc += Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (acc < 22 * s) continue;
    acc = 0;
    const n = chvSideV(a, b, 1), p = [b[0] - n[0] * 8 * s, b[1] - n[1] * 8 * s], ang = Math.atan2(n[1], n[0]);
    if (heir > 0.5) { ctx.fillStyle = K.silver; circle(ctx, p[0], p[1], 3.4 * s); ctx.fill(); ctx.fillStyle = K.velvetDeep; circle(ctx, p[0] + Math.cos(i) * 2.4 * s, p[1], 3 * s); ctx.fill(); }
    else chvCrescent(ctx, p[0], p[1], 3.6 * s, ang, K.silver, null);
  }
  ctx.strokeStyle = K.silverLo; ctx.lineWidth = 1.2; poly(ctx, band.L.map((p, i) => [p[0], p[1] - 2 + Math.sin(i * 1.3) * 1.5])); ctx.stroke();
  // contorno de tinta e o fio de luz prata na barra e na borda de trás (separa do palco escuro)
  poly(ctx, out); ctx.closePath(); ctx.strokeStyle = CHV_INK; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = CHV_LIGHT; ctx.lineWidth = 2 * s; poly(ctx, hemS.map(p => [p[0], p[1] - 1.5])); ctx.stroke();
  ctx.strokeStyle = `rgba(${CHV_LIGHT_RGB},0.55)`; ctx.lineWidth = 1.2; poly(ctx, catmullPts(col(fc === 0 ? C - 1 : 0), 2)); ctx.stroke();
  ctx.restore();
}
// o painel da frente da capa, que cai do ombro da frente; abre para trás nos chutes
function chvDrape(ctx, S, ex, s, vis) {
  const K = chvPal(), Tf = chvTorsoFrame(S), open = ex ? ex.drape || 0 : 0, sw = ex ? ex.sway || 0 : 0;
  if (open < 0.12) return;
  const top = chvTorsoAt(S, Tf, Tf.T * 0.96, -S.R.tw * 0.45);
  const mid = chvTorsoAt(S, Tf, Tf.T * 0.35 - open * 10, -S.R.tw * (1.05 + open * 1.4) + sw * 10);
  const end = [lerp(S.hip[0] - Tf.f * 20 * s, S.hip[0] - Tf.f * 64 * s, open) + sw * 18, lerp(S.hip[1] + 62 * s, S.hip[1] + 18 * s, open)];
  const pts = catmullPts([top, mid, end], 4), band = chvBand(pts, 7 * s, 15 * s, 2 * s);
  ctx.save(); ctx.globalAlpha = vis; ctx.lineJoin = 'round';
  chvShape(ctx, band.outline, K.velvet, CHV_INK, 2);
  chvShape(ctx, chvBand(pts.slice(2), 4 * s, 9 * s).outline.map(p => [p[0] - Tf.f * 3, p[1]]), K.lining, null);
  ctx.strokeStyle = K.silver; ctx.lineWidth = 1.4; poly(ctx, band.R); ctx.stroke();
  for (let i = 3; i < band.R.length; i += 4) chvCrescent(ctx, band.R[i][0], band.R[i][1], 2.6 * s, Math.atan2(band.R[i][1] - band.L[i][1], band.R[i][0] - band.L[i][0]), K.silver, null);
  ctx.strokeStyle = CHV_LIGHT; ctx.lineWidth = 1.6 * s; poly(ctx, [band.L[band.L.length - 1], band.R[band.R.length - 1]]); ctx.stroke();
  ctx.restore();
}

// ---------- cachos e trança ----------
// faixa com largura por ponto (a borda de um cacho ondula)
function chvBandW(pts, ws) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], nn = chvSideV(a, b, ws[i] / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// um cacho: a linha central serpenteia (duas ondas e meia, mais largas na ponta), a largura afina até a ponta com a borda
// ondulada, e a ponta enrola numa espiral pequena. Devolve a faixa e a linha central (para os fios de luz)
function chvCurlShape(r, s, w0, ph) {
  if (!r.ready) return null;
  const base = catmullPts(r.pts.map(p => [p[0], p[1]]), 3), n = base.length;
  if (n < 4) return null;
  const acc = [0];
  for (let i = 1; i < n; i++) acc.push(acc[i - 1] + Math.hypot(base[i][0] - base[i - 1][0], base[i][1] - base[i - 1][1]));
  const tot = acc[n - 1] || 1, c = [], ws = [];
  for (let i = 0; i < n; i++) {
    const a = base[Math.max(0, i - 1)], b = base[Math.min(n - 1, i + 1)], nn = chvSideV(a, b, 1), u = acc[i] / tot;
    const o = Math.sin(u * Math.PI * 5 + ph) * (1.5 + 5 * u) * s;
    c.push([base[i][0] + nn[0] * o, base[i][1] + nn[1] * o]);
    ws.push(Math.max(2.4 * s, w0 * s * (1 - 0.8 * Math.pow(u, 1.3)) * (1 + 0.16 * Math.sin(u * Math.PI * 7 + ph * 1.3))));
  }
  // a espiral da ponta: pouco mais de uma volta, fechando
  const t = c[n - 1], p = c[n - 2], dl = Math.hypot(t[0] - p[0], t[1] - p[1]) || 1, d = [(t[0] - p[0]) / dl, (t[1] - p[1]) / dl];
  const side = Math.sin(ph) >= 0 ? 1 : -1, q = [-d[1] * side, d[0] * side], rad = 4.6 * s, ctr = [t[0] + q[0] * rad, t[1] + q[1] * rad];
  let th = Math.atan2(t[1] - ctr[1], t[0] - ctr[0]);
  const dir = (Math.cos(th + 0.3) - Math.cos(th)) * d[0] + (Math.sin(th + 0.3) - Math.sin(th)) * d[1] > 0 ? 1 : -1;
  for (let k = 1; k <= 7; k++) { th += dir * 0.95; const rr = rad * (1 - k * 0.09); c.push([ctr[0] + Math.cos(th) * rr, ctr[1] + Math.sin(th) * rr]); ws.push(2.4 * s * (1 - k * 0.08)); }
  return { c, n, band: chvBandW(c, ws) };
}
// os cachos de um lado são UMA massa de cabelo: o contorno de tinta de todos juntos, o castanho por cima (os cachos se
// fundem num volume só, como na arte), a sombra entre as mechas e os fios de luz em S
function chvCurls(ctx, ex, s, vis, front) {
  if (!ex) return;
  const K = chvPal(), L = [];
  ex.curls.forEach((r, i) => { if (!!CHV_CURL_ROOT[i][2] === front) { const c = chvCurlShape(r, s, front ? 13 - (i % 3) * 1.5 : 17 - (i % 3) * 1.5, i * 1.7 + 0.6); if (c) L.push(c); } });
  if (!L.length) return;
  ctx.save(); ctx.globalAlpha = vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const c of L) chvShape(ctx, c.band.outline, CHV_INK, CHV_INK, 3);
  for (const c of L) chvShape(ctx, c.band.outline, front ? K.hairHi : '#4a2812', null);
  // a sombra entre as mechas: o lado de dentro de cada cacho
  ctx.strokeStyle = front ? 'rgba(46,24,12,0.75)' : 'rgba(23,11,5,0.75)'; ctx.lineWidth = 2.2 * s;
  for (const c of L) { poly(ctx, c.band.R.slice(1, c.n).map((p, i) => chvMix(p, c.c[i + 1], 0.35))); ctx.stroke(); }
  // fios de luz em S, só no meio do comprimento
  ctx.strokeStyle = front ? 'rgba(214,160,100,0.9)' : 'rgba(160,108,62,0.75)'; ctx.lineWidth = 1.2;
  for (const c of L) { const a = Math.floor(c.n * 0.08), b = Math.ceil(c.n * 0.72); poly(ctx, c.band.L.slice(a, b).map((p, i) => chvMix(p, c.c[a + i], 0.45))); ctx.stroke(); }
  ctx.restore();
}
function chvBraid(ctx, ex, s, vis) {
  if (!ex || !ex.braid.ready) return;
  const K = chvPal(), P = ex.braid.pts;
  ctx.save(); ctx.globalAlpha = vis;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], m = chvMix(a, b, 0.5), n = chvSideV(a, b, 3.4 * s);
    for (const sg of [-1, 1]) chvShape(ctx, [[a[0] + n[0] * sg * 0.3, a[1] + n[1] * sg * 0.3], [m[0] + n[0] * sg, m[1] + n[1] * sg], [b[0] - n[0] * sg * 0.3, b[1] - n[1] * sg * 0.3], [m[0] - n[0] * sg * 0.2, m[1] - n[1] * sg * 0.2]], sg > 0 ? K.hair : K.hairHi, CHV_INK, 1);
  }
  // três contas (madeira, prata, âmbar) e a folha na ponta
  [[1, '#7a5230'], [2, K.silver], [3, '#d39a3a']].forEach(([i, c]) => { const p = P[i]; ctx.fillStyle = c; circle(ctx, p[0], p[1], 2.6 * s); ctx.fill(); ctx.strokeStyle = CHV_INK; ctx.lineWidth = 1; ctx.stroke(); });
  const t = P[P.length - 1], a = P[P.length - 2], ang = Math.atan2(t[1] - a[1], t[0] - a[0]);
  chvLeafShape(ctx, t[0], t[1], 9 * s, ang, '#5fa83e', CHV_INK);
  ctx.restore();
}
// uma folha com nervura (a da trança, as do bordado, as dos efeitos)
function chvLeafShape(ctx, x, y, L, ang, fill, edge, vein = '#c7a24c') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * 0.5, -L * 0.42, L, 0); ctx.quadraticCurveTo(L * 0.5, L * 0.42, 0, 0); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 1; ctx.stroke(); }
  if (vein) { ctx.strokeStyle = vein; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(L * 0.1, 0); ctx.lineTo(L * 0.85, 0); ctx.stroke(); }
  ctx.restore();
}

// ---------- pernas: legging e botas altas de cadarço ----------
function chvLeg(ctx, S, knee, foot, s, back) {
  const K = chvPal(), hip = S.hip;
  const thigh = chvBand([hip, chvMix(hip, knee, 0.5), knee], 15 * s, 11 * s, 2 * s);
  chvShape(ctx, thigh.outline, back ? '#2a1e14' : K.legging, CHV_INK, 1.6);
  if (!back) { ctx.strokeStyle = K.leggingHi; ctx.lineWidth = 1.2; poly(ctx, thigh.L.slice(0, 2)); ctx.stroke(); }
  // a bota: do joelho ao pé, com o punho dobrado em cima
  const cuffA = chvMix(knee, foot, -0.06), ank = chvMix(knee, foot, 0.94);
  const boot = chvBand([cuffA, chvMix(knee, foot, 0.5), ank], 14 * s, 11 * s, 1.5 * s);
  chvShape(ctx, boot.outline, back ? K.bootLo : K.boot, CHV_INK, 1.8);
  // o cadarço cruzado e os ilhoses
  ctx.strokeStyle = back ? '#7a6248' : '#cdb48a'; ctx.lineWidth = 1;
  const n = boot.L.length;
  for (let i = 0; i < 5; i++) {
    const u = 0.15 + i * 0.16, p = chvMix(cuffA, ank, u), q = chvMix(cuffA, ank, u + 0.08), w = chvSideV(cuffA, ank, 4.2 * s);
    poly(ctx, [[p[0] + w[0], p[1] + w[1]], [q[0] - w[0], q[1] - w[1]]]); ctx.stroke();
    poly(ctx, [[p[0] - w[0], p[1] - w[1]], [q[0] + w[0], q[1] + w[1]]]); ctx.stroke();
  }
  void n;
  const cw = chvSideV(cuffA, ank, 8 * s), cb = chvMix(cuffA, ank, 0.12);
  chvShape(ctx, [[cuffA[0] + cw[0], cuffA[1] + cw[1]], [cuffA[0] - cw[0], cuffA[1] - cw[1]], [cb[0] - cw[0] * 1.1, cb[1] - cw[1] * 1.1], [cb[0] + cw[0] * 1.1, cb[1] + cw[1] * 1.1]], back ? K.bootLo : K.bootHi, CHV_INK, 1.4);
  if (!back) { ctx.fillStyle = K.silver; circle(ctx, cb[0] + cw[0] * 0.7, cb[1] + cw[1] * 0.7, 1.4 * s); ctx.fill(); }
  // o pé: sola, bico arredondado, salto
  const f = Math.sign(S.face) || 1, up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save(); ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  chvShape(ctx, [[-8, -12], [-9, 0], [-3, 1], [15, 1], [19, -3], [14, -8], [5, -11]], back ? K.bootLo : K.boot, CHV_INK, 1.6);
  ctx.fillStyle = '#1a0f07'; ctx.fillRect(-9, -2, 28, 3);
  ctx.restore();
}

// ---------- tronco: túnica, decote amarrado, bordado, cinto, bolsa, lavanda ----------
function chvTorso(ctx, S, ex, s) {
  const K = chvPal(), Tf = chvTorsoFrame(S), T = Tf.T, tw = S.R.tw * 1.35;
  const at = (a, b) => chvTorsoAt(S, Tf, a, b);
  const body = [at(T * 1.0, -tw * 0.45), at(T * 0.82, -tw * 0.62), at(T * 0.4, -tw * 0.55), at(-10 * s, -tw * 0.66),
    at(-10 * s, tw * 0.66), at(T * 0.42, tw * 0.5), at(T * 0.8, tw * 0.66), at(T * 1.0, tw * 0.4)];
  chvShape(ctx, body, K.tunic, null);
  chvShape(ctx, [at(T * 0.98, -tw * 0.45), at(T * 0.82, -tw * 0.62), at(T * 0.4, -tw * 0.55), at(-10 * s, -tw * 0.66), at(-10 * s, -tw * 0.2), at(T * 0.9, -tw * 0.15)], K.tunicLo, null);
  // o decote em V com a pele e o cordão dourado cruzado
  const v0 = at(T * 1.0, tw * 0.08), v1 = at(T * 0.66, tw * 0.42), v2 = at(T * 1.0, tw * 0.5);
  chvShape(ctx, [v0, v1, v2], K.skin, null);
  ctx.strokeStyle = K.gold; ctx.lineWidth = 1.1;
  for (let i = 0; i < 3; i++) { const u = 0.25 + i * 0.25, a = chvMix(v0, v1, u), b = chvMix(v2, v1, u + 0.1); poly(ctx, [a, b]); ctx.stroke(); }
  // bordado dourado: ramos de folhas descendo do ombro
  ctx.strokeStyle = `rgba(199,162,76,0.85)`; ctx.lineWidth = 1;
  const br = [at(T * 0.95, tw * 0.6), at(T * 0.7, tw * 0.62), at(T * 0.45, tw * 0.5), at(T * 0.2, tw * 0.55)];
  poly(ctx, br); ctx.stroke();
  for (let i = 1; i < br.length; i++) chvLeafShape(ctx, br[i][0], br[i][1], 6 * s, Math.atan2(Tf.ny, Tf.nx) - 0.6 + i * 0.2, 'rgba(199,162,76,0.7)', null, null);
  chvShape(ctx, body, null, CHV_INK, 1.8);
  // o cinto de couro, a fivela e a bolsa no quadril de trás
  const belt = [at(16 * s, -tw * 0.7), at(16 * s, tw * 0.7), at(5 * s, tw * 0.7), at(5 * s, -tw * 0.7)];
  chvShape(ctx, belt, K.leather, CHV_INK, 1.4);
  ctx.strokeStyle = K.leatherHi; ctx.lineWidth = 0.9; poly(ctx, [at(13 * s, -tw * 0.66), at(13 * s, tw * 0.66)]); ctx.stroke();
  const bk = at(10.5 * s, tw * 0.42), bu = 5 * s;
  ctx.strokeStyle = K.goldHi; ctx.lineWidth = 1.8; ctx.strokeRect(bk[0] - bu / 2, bk[1] - bu / 2, bu, bu);
  const pb = at(4 * s, -tw * 0.62), pw = 13 * s, ph = 12 * s;
  chvShape(ctx, [[pb[0] - pw * 0.5, pb[1]], [pb[0] + pw * 0.5, pb[1]], [pb[0] + pw * 0.45, pb[1] + ph], [pb[0] - pw * 0.45, pb[1] + ph]], K.leather, CHV_INK, 1.4);
  chvShape(ctx, [[pb[0] - pw * 0.55, pb[1] - 1], [pb[0] + pw * 0.55, pb[1] - 1], [pb[0] + pw * 0.4, pb[1] + ph * 0.45], [pb[0] - pw * 0.4, pb[1] + ph * 0.45]], K.leatherHi, CHV_INK, 1.1);
  chvLeafShape(ctx, pb[0] - 2 * s, pb[1] + ph * 0.25, 6 * s, -0.4, '#8fae5a', null, null);
  // o raminho de lavanda que balança com o arrasto
  const sw = ex ? (ex.sway || 0) : 0, lr = at(6 * s, -tw * 0.1), lt = [lr[0] - Tf.f * 6 * s + sw * 14, lr[1] + 26 * s];
  ctx.strokeStyle = '#6a7a3a'; ctx.lineWidth = 1.2; poly(ctx, [lr, lt]); ctx.stroke();
  ctx.fillStyle = K.lavender;
  for (let i = 0; i < 5; i++) { const p = chvMix(lr, lt, 0.45 + i * 0.12); circle(ctx, p[0] + (i % 2 ? 1.5 : -1.5) * s, p[1], 1.7 * s); ctx.fill(); }
}
// a barra recortada da túnica: cinco pontas em folha com bordado dourado
function chvHem(ctx, view, s, vis) {
  const cl = chvCloth(view, 'hem');
  if (!cl || !cl.ready) return;
  const K = chvPal(), sx = view.shakeX || 0;
  ctx.save(); ctx.globalAlpha = vis; ctx.lineJoin = 'round';
  const tops = [], tips = [];
  for (let c = 0; c < cl.cols; c++) { tops.push([cl.x[cl.idx(c, 0)] + sx, cl.y[cl.idx(c, 0)]]); tips.push([cl.x[cl.idx(c, cl.rows - 1)] + sx, cl.y[cl.idx(c, cl.rows - 1)]]); }
  const out = [...tops];
  for (let c = cl.cols - 1; c >= 0; c--) {
    const t = tips[c], nb = tips[Math.max(0, c - 1)], na = tips[Math.min(cl.cols - 1, c + 1)];
    out.push(chvMix(t, na, 0.42).map((v, i) => v - (i ? 7 * s : 0)), t, chvMix(t, nb, 0.42).map((v, i) => v - (i ? 7 * s : 0)));
  }
  chvShape(ctx, out, K.tunic, CHV_INK, 1.7);
  // o bordado dourado: um fio que acompanha a barra recortada, por dentro, e uma folhinha em cada ponta
  const inner = out.slice(cl.cols).map(p => [p[0], p[1] - 5 * s]);
  ctx.strokeStyle = 'rgba(199,162,76,0.9)'; ctx.lineWidth = 1; poly(ctx, inner); ctx.stroke();
  for (let c = 0; c < cl.cols; c++) {
    const t = tips[c], p = cl.column(c, sx)[cl.rows - 2];
    chvLeafShape(ctx, lerp(p[0], t[0], 0.4), lerp(p[1], t[1], 0.4) - 2 * s, 5 * s, Math.atan2(t[1] - p[1], t[0] - p[0]), 'rgba(199,162,76,0.75)', null, null);
  }
  ctx.restore();
}

// ---------- braços: manga bufante, braçadeira de couro e a mão aberta ----------
function chvArm(ctx, sh, el, hand, s, back, look) {
  const K = look.hood;
  const sl = chvBand([sh, chvMix(sh, el, 0.6), el, chvMix(el, hand, 0.18)], 13 * s, 12 * s, 5 * s);
  chvShape(ctx, sl.outline, back ? K.tunicLo : K.tunicHi, CHV_INK, 1.6);
  if (!back) { ctx.strokeStyle = 'rgba(30,36,12,0.5)'; ctx.lineWidth = 1; poly(ctx, sl.R.slice(1, 3)); ctx.stroke(); }
  const bA = chvMix(el, hand, 0.16), bB = chvMix(el, hand, 0.84), br = chvBand([bA, bB], 9.5 * s, 7.6 * s);
  chvShape(ctx, br.outline, back ? K.leatherLo : K.leather, CHV_INK, 1.4);
  ctx.strokeStyle = back ? 'rgba(199,162,76,0.4)' : K.gold; ctx.lineWidth = 0.9;
  for (let i = 1; i < 4; i++) { const p = chvMix(bA, bB, i / 4), w = chvSideV(bA, bB, 4 * s); poly(ctx, [[p[0] + w[0], p[1] + w[1]], [p[0] - w[0], p[1] - w[1]]]); ctx.stroke(); }
  // a mão: palma aberta, dedos finos
  const ang = Math.atan2(hand[1] - el[1], hand[0] - el[0]);
  ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(ang);
  ctx.beginPath(); ctx.ellipse(3 * s, 0, 6.4 * s, 4.2 * s, 0, 0, TAU); ctx.fillStyle = back ? K.skinLo : K.skin; ctx.fill(); ctx.strokeStyle = CHV_INK; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.strokeStyle = CHV_INK; ctx.lineWidth = 1.6 * s; ctx.lineCap = 'round';
  for (const a of [-0.45, -0.15, 0.15, 0.4]) { ctx.beginPath(); ctx.moveTo(7 * s, a * 6 * s); ctx.lineTo(13 * s, a * 9 * s - 1.5 * s); ctx.stroke(); }
  ctx.strokeStyle = back ? K.skinLo : K.skin; ctx.lineWidth = 1.1 * s;
  for (const a of [-0.45, -0.15, 0.15, 0.4]) { ctx.beginPath(); ctx.moveTo(7 * s, a * 6 * s); ctx.lineTo(12.6 * s, a * 9 * s - 1.5 * s); ctx.stroke(); }
  ctx.restore();
}

// ---------- cabeça: rosto, olhos esmeralda, sardas, cabelo, brinco e o capuz pontudo ----------
function chvHead(ctx, S, ex, F, s) {
  const K = chvPal(), H = chvHeadFrame(S), hr = H.hr, c = H.c, at = (a, b) => chvHeadAt(H, a, b);
  const back = ex ? ex.hoodBack : 0, eye = ex ? ex.bloomEye : 0, heir = ex ? ex.heirW : 0;
  // pescoço
  ctx.strokeStyle = CHV_INK; ctx.lineWidth = 9 * s; ctx.lineCap = 'round'; poly(ctx, [S.neck, chvMix(S.neck, c, 0.6)]); ctx.stroke();
  ctx.strokeStyle = K.skinLo; ctx.lineWidth = 6.4 * s; poly(ctx, [S.neck, chvMix(S.neck, c, 0.6)]); ctx.stroke();
  // o cabelo de trás (a massa escura que sai do capuz)
  chvShape(ctx, [at(0.6, -0.9), at(-0.2, -1.25), at(-1.3, -1.05), at(-1.9, -0.5), at(-1.4, 0.1), at(-0.6, -0.1)], K.hairLo, CHV_INK, 1.2);
  // rosto: oval jovem com queixo suave
  chvShape(ctx, [at(0.95, 0.1), at(0.85, 0.62), at(0.45, 0.96), at(-0.1, 1.02), at(-0.55, 0.86), at(-0.86, 0.45), at(-0.95, -0.1), at(-0.5, -0.8), at(0.4, -0.85)], K.skin, CHV_INK, 1.8);
  ctx.fillStyle = K.skinHi; ctx.beginPath(); const ch = at(0.15, 0.55); ctx.ellipse(ch[0], ch[1], hr * 0.18, hr * 0.12, 0, 0, TAU); ctx.fill();
  // bochecha corada e sardas
  const blush = at(-0.25, 0.62);
  ctx.fillStyle = 'rgba(207,138,116,0.45)'; ctx.beginPath(); ctx.ellipse(blush[0], blush[1], hr * 0.2, hr * 0.12, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = K.freckle;
  for (const [a, b] of [[0.05, 0.72], [-0.02, 0.85], [0.1, 0.9], [-0.1, 0.66], [0.0, 0.58]]) { const p = at(a, b); circle(ctx, p[0], p[1], 0.7 * s); ctx.fill(); }
  // o olho: amêndoa, íris esmeralda com brilho; partículas na íris com cinco fragmentos; a segunda íris do eclipse
  const e = at(0.18, 0.66), ew = hr * 0.26, eh = hr * 0.15;
  ctx.save(); ctx.translate(e[0], e[1]); ctx.rotate(Math.atan2(H.ny, H.nx));
  ctx.beginPath(); ctx.ellipse(0, 0, ew, eh, 0, 0, TAU); ctx.fillStyle = '#f4efe2'; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = K.iris; circle(ctx, ew * 0.25, 0, eh * 1.05); ctx.fill();
  ctx.fillStyle = '#0d2a16'; circle(ctx, ew * 0.32, 0, eh * 0.5); ctx.fill();
  ctx.fillStyle = '#ffffff'; circle(ctx, ew * 0.42, -eh * 0.35, eh * 0.28); ctx.fill();
  if (eye > 0.05) { ctx.fillStyle = `rgba(255,236,150,${0.9 * eye})`; for (let i = 0; i < 4; i++) { const a = (ex.t * 0.12 + i * 1.6); circle(ctx, ew * 0.25 + Math.cos(a) * eh * 0.7, Math.sin(a) * eh * 0.7, 0.8 * s); ctx.fill(); } }
  ctx.restore();
  if (heir > 0.05) { ctx.strokeStyle = `rgba(${CHV_EMERALD_RGB},${0.9 * heir})`; ctx.lineWidth = 1.2; circle(ctx, ew * 0.25, 0, eh * 1.45); ctx.stroke(); }
  ctx.strokeStyle = CHV_INK; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 0, ew, eh, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(ew * 0.9, -eh * 0.6); ctx.lineTo(ew * 1.25, -eh * 1.1); ctx.stroke();
  ctx.restore();
  if (eye > 0.3) chvGlowAt(ctx, e, hr * 0.5, eye * 0.5, CHV_EMERALD_RGB);
  // sobrancelha, nariz e boca
  ctx.strokeStyle = K.hair; ctx.lineWidth = 1.6; poly(ctx, [at(0.42, 0.42), at(0.47, 0.82)]); ctx.stroke();
  ctx.strokeStyle = CHV_INK; ctx.lineWidth = 1.2; poly(ctx, [at(0.12, 0.98), at(-0.05, 1.1), at(-0.14, 1.0)]); ctx.stroke();
  ctx.strokeStyle = '#9b4a3c'; ctx.lineWidth = 1.4; poly(ctx, [at(-0.42, 0.9), at(-0.45, 0.78)]); ctx.stroke();
  // franja ondulada saindo do capuz sobre a testa e a orelha
  chvShape(ctx, [at(0.95, 0.65), at(0.72, 0.38), at(0.82, 0.05), at(0.55, -0.4), at(0.2, -0.65), at(-0.3, -0.75), at(-0.5, -0.45), at(-0.1, -0.2), at(0.35, 0.05), at(0.55, 0.3)], K.hair, CHV_INK, 1.3);
  ctx.strokeStyle = K.hairHi; ctx.lineWidth = 1.1; poly(ctx, [at(0.8, 0.3), at(0.6, -0.1), at(0.3, -0.4)]); ctx.stroke();
  chvHood(ctx, S, H, at, back, s, K, heir);
  chvSideHair(ctx, H, at, back, s, K, ex ? ex.t : 0);
}
// o capuz: veludo pontudo que cobre o alto e a nuca, aberto na frente; o aro prata com meias-luas e o fio de luz
function chvHood(ctx, S, H, at, back, s, K, heir) {
  // o aro passa ATRÁS do rosto (da nuca do queixo à testa) e faz uma aba sobre a sobrancelha; apanhando, o capuz cai
  // para trás (o aro recua e a ponta desce)
  const b = back * 0.5;
  const rim = [at(-1.05, 0.02 - b * 0.3), at(-0.55, 0.2 - b * 0.5), at(0.1, 0.3 - b * 0.7), at(0.7, 0.5 - b), at(1.12, 0.74 - b), at(1.32, 0.56 - b)];
  const outer = [at(1.58, 0.15 - b), at(1.55, -0.55 - b * 0.6), at(1.2, -1.3 - b * 0.4), at(0.75 - back * 0.4, -2.15), at(0.1, -1.7), at(-0.6, -1.55), at(-1.25, -1.2), at(-1.45, -0.45)];
  const rs = catmullPts(rim, 3), shape = [...rs, ...catmullPts(outer, 2)];
  chvShape(ctx, shape, heir > 0.5 ? '#0d3a22' : K.velvet, CHV_INK, 2.2);
  // o avesso musgo junto do aro (uma faixa do lado de dentro, nunca sobre o rosto)
  const inner = rs.map(p => [p[0] - H.nx * 6 * s, p[1] - H.ny * 6 * s]);
  chvShape(ctx, [...rs, ...inner.slice().reverse()], K.lining, null);
  // o veludo pega luz no alto e escurece na dobra da nuca
  ctx.strokeStyle = 'rgba(80,160,104,0.55)'; ctx.lineWidth = 2.2; poly(ctx, catmullPts([at(1.42, 0.0), at(1.3, -0.7), at(0.95, -1.5)], 3)); ctx.stroke();
  ctx.strokeStyle = 'rgba(2,10,5,0.6)'; ctx.lineWidth = 2; poly(ctx, catmullPts([at(0.25, -0.6), at(-0.3, -1.1), at(-1.0, -0.9)], 3)); ctx.stroke();
  // aro prata com meias-luas e o fio de luz por fora
  ctx.strokeStyle = K.silver; ctx.lineWidth = 2 * s; poly(ctx, rs); ctx.stroke();
  for (let i = 2; i < rs.length - 1; i += 3) chvCrescent(ctx, rs[i][0] - H.nx * 3.5 * s, rs[i][1] - H.ny * 3.5 * s, 2.2 * s, Math.atan2(H.ny, H.nx) + Math.PI, '#ffffff', null);
  ctx.strokeStyle = CHV_LIGHT; ctx.lineWidth = 2 * s; poly(ctx, catmullPts(outer.slice(0, 4), 2)); ctx.stroke();
  // a gola de veludo nos ombros (o capuz vira capa)
  const Tf = chvTorsoFrame(S), sh = chvTorsoAt(S, Tf, Tf.T * 0.9, 0);
  chvShape(ctx, [at(-1.05, 0.05), at(-1.45, -0.6), [sh[0] - Tf.nx * 15 * s, sh[1] - Tf.ny * 15 * s], [sh[0] - Tf.nx * 2 * s, sh[1] - Tf.ny * 2 * s]], K.velvet, CHV_INK, 1.8);
  ctx.strokeStyle = K.silver; ctx.lineWidth = 1.4; poly(ctx, [at(-1.05, 0.05), [sh[0] - Tf.nx * 2 * s, sh[1] - Tf.ny * 2 * s]]); ctx.stroke();
}
// o cabelo do lado do rosto, entre o aro e a bochecha (fica por cima do avesso), e o brinco de meia-lua
function chvSideHair(ctx, H, at, back, s, K, t) {
  const b = back * 0.5;
  chvShape(ctx, catmullPts([at(1.05, 0.62 - b), at(0.55, 0.5 - b * 0.8), at(0.05, 0.42 - b * 0.6), at(-0.55, 0.34 - b * 0.4), at(-1.15, 0.24), at(-1.3, 0.02),
    at(-0.6, 0.06), at(0.1, 0.14 - b * 0.6), at(0.8, 0.3 - b)], 2), K.hairHi, CHV_INK, 1.2);
  ctx.strokeStyle = 'rgba(140,90,50,0.8)'; ctx.lineWidth = 1; poly(ctx, catmullPts([at(0.75, 0.42 - b), at(0.1, 0.3 - b * 0.6), at(-0.7, 0.2)], 3)); ctx.stroke();
  ctx.strokeStyle = 'rgba(23,11,5,0.7)'; poly(ctx, catmullPts([at(0.4, 0.25 - b), at(-0.3, 0.2), at(-1.0, 0.12)], 3)); ctx.stroke();
  const ear = at(-0.62, 0.3);
  ctx.strokeStyle = K.silverLo; ctx.lineWidth = 0.9; poly(ctx, [ear, [ear[0], ear[1] + 4 * s]]); ctx.stroke();
  chvCrescent(ctx, ear[0], ear[1] + 7 * s, 3 * s, Math.PI * 0.5 + Math.sin(t * 0.08) * 0.3, K.silver, CHV_INK);
}

// ---------- o medalhão de meia-lua, os frascos e a magia na palma ----------
function chvMedallion(ctx, ex, F, s, env) {
  if (!ex || !ex.medal.ready) return;
  const K = chvPal(), P = ex.medal.pts, p = P[P.length - 1];
  ctx.strokeStyle = K.silverLo; ctx.lineWidth = 1.2; poly(ctx, P); ctx.stroke();
  ctx.strokeStyle = CHV_INK; ctx.lineWidth = 0.6; poly(ctx, P); ctx.stroke();
  const unst = ex.unstable, jit = unst > 0.1 ? Math.sin(ex.t * 1.3) * 1.2 * unst : 0;
  chvCrescent(ctx, p[0] + jit, p[1] + 4 * s, 6.5 * s, -Math.PI * 0.5, K.silver, CHV_INK);
  chvCrescent(ctx, p[0] + jit + 0.8, p[1] + 4 * s, 4.2 * s, -Math.PI * 0.5, '#f7f9f0', null);
  // as luas negras cravadas no aro
  const lost = (F && F.chvLost) || 0;
  for (let i = 0; i < lost; i++) { ctx.fillStyle = '#05080a'; circle(ctx, p[0] - 3 * s + i * 6 * s, p[1] + 9 * s, 1.8 * s); ctx.fill(); ctx.strokeStyle = `rgba(${CHV_EMERALD_RGB},0.9)`; ctx.lineWidth = 0.8; ctx.stroke(); }
  // cinco fragmentos: cinco pontinhos dourados giram em volta (raio 18); o medalhão abre em lírio
  const frag = env && env.M ? (F.chvFrag || 0) : 0;
  if (frag >= 5) {
    for (let i = 0; i < 5; i++) { const a = ex.fragSpin + i * TAU / 5; ctx.fillStyle = '#f0d98c'; circle(ctx, p[0] + Math.cos(a) * 18 * s, p[1] + 4 * s + Math.sin(a) * 9 * s, 1.8 * s); ctx.fill(); }
    chvGlowAt(ctx, [p[0], p[1] + 4 * s], 16 * s, 0.8, CHV_GOLD_RGB);
  }
  if (unst > 0.1) chvGlowAt(ctx, [p[0], p[1] + 4 * s], 12 * s, unst * (0.5 + 0.5 * Math.sin(ex.t * 0.5)), '255,90,90');
}
function chvVials(ctx, ex, F, s, env) {
  if (!ex) return;
  const K = chvPal(), fam = [['SN', 'JS'], ['SD', 'HD', 'JSD'], ['SB', 'SU', 'SF']], base = [72, 250, 360];
  ex.vials.forEach((r, i) => {
    if (!r.ready) return;
    const P = r.pts, a = P[1], b = P[2], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2;
    // o nível é a recarga da família (cheio = pronto)
    let lvl = 1;
    if (env && env.M && F.cd) for (const id of fam[i]) { const v = F.cd[id] || 0; if (v > 0) lvl = Math.min(lvl, 1 - v / (base[i] * (1 + 0.15 * (F.chvLost || 0)))); }
    ctx.save(); ctx.translate(b[0], b[1]); ctx.rotate(ang);
    ctx.strokeStyle = K.leather; ctx.lineWidth = 1; poly(ctx, [[0, -10 * s], [0, -5 * s]]); ctx.stroke();
    const w = 4.6 * s, h = 10 * s;
    ctx.fillStyle = 'rgba(220,240,230,0.35)'; ctx.fillRect(-w / 2, -5 * s, w, h);
    ctx.fillStyle = K.vial[i]; ctx.fillRect(-w / 2, -5 * s + h * (1 - clamp(lvl, 0, 1)), w, h * clamp(lvl, 0, 1));
    ctx.strokeStyle = CHV_INK; ctx.lineWidth = 1.1; ctx.strokeRect(-w / 2, -5 * s, w, h);
    ctx.fillStyle = '#7a5230'; ctx.fillRect(-w * 0.35, -7 * s, w * 0.7, 2.4 * s);
    for (let k = 0; k < ((F && F.chvLost) || 0); k++) { ctx.strokeStyle = '#05080a'; ctx.lineWidth = 1; poly(ctx, [[-w / 2, -1 * s + k * 3 * s], [w / 2, -3 * s + k * 3 * s]]); ctx.stroke(); }
    ctx.restore();
  });
}
// a magia na palma: 0 chama de folhas, 1 trepadeira, 2 crescente, 3 círculo rúnico, 4 lírio dourado
function chvSigil(ctx, S, ex, s) {
  const K = chvPal(), heat = clamp(S.P[PX.glow], 0, 1), aux = Math.round(clamp(S.P[PX.aux], 0, 4)), t = ex ? ex.t : 0;
  const p = S.sigil || [S.hF[0], S.hF[1] - 12 * s];
  if (heat < 0.05 && !S.sigil) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (aux === 0) {
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + Math.sin(t * 0.1 + i) * 0.5 + (i - 2) * 0.35, L = (9 + i % 3 * 3) * s * (0.7 + heat * 0.6); chvLeafShape(ctx, p[0], p[1], L, a, i % 2 ? '#4fd27a' : '#2fb860', CHV_INK, '#d8ffd8'); }
  } else if (aux === 1) {
    ctx.strokeStyle = '#2f8a3c'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(S.hF[0], S.hF[1]); ctx.quadraticCurveTo((S.hF[0] + p[0]) / 2 + Math.sin(t * 0.2) * 8, (S.hF[1] + p[1]) / 2 - 10, p[0], p[1]); ctx.stroke();
    ctx.strokeStyle = '#7fe08a'; ctx.lineWidth = 1.2 * s; ctx.stroke();
    chvLeafShape(ctx, p[0], p[1], 8 * s, -1, '#4fd27a', CHV_INK);
  } else if (aux === 2) {
    const dx = p[0] - S.hF[0], dy = p[1] - S.hF[1], ang = Math.atan2(dy, dx), L = Math.hypot(dx, dy);
    ctx.save(); ctx.translate(S.hF[0], S.hF[1]); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(4, -2); ctx.quadraticCurveTo(L * 0.6, -14 * s, L + 6, 0); ctx.quadraticCurveTo(L * 0.6, -4 * s, 4, 2); ctx.closePath();
    ctx.fillStyle = '#bff5cf'; ctx.fill(); ctx.strokeStyle = '#1f6a3a'; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(8, -1); ctx.quadraticCurveTo(L * 0.6, -9 * s, L, -1); ctx.stroke();
    ctx.restore();
  } else if (aux === 3) {
    const r = (10 + heat * 10) * s;
    ctx.strokeStyle = '#1f6a3a'; ctx.lineWidth = 3; circle(ctx, p[0], p[1], r); ctx.stroke();
    ctx.strokeStyle = '#9ff0b8'; ctx.lineWidth = 1.6; circle(ctx, p[0], p[1], r); ctx.stroke(); circle(ctx, p[0], p[1], r * 0.62); ctx.stroke();
    for (let i = 0; i < 6; i++) { const a = t * 0.05 + i * TAU / 6; chvCrescent(ctx, p[0] + Math.cos(a) * r * 0.82, p[1] + Math.sin(a) * r * 0.82, 1.8 * s, a, '#e8fff0', null); }
  } else {
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.45; chvLeafShape(ctx, p[0], p[1], 9 * s, a, i % 2 ? K.lily : '#f0d98c', K.goldLo, null); }
    ctx.fillStyle = K.goldHi; circle(ctx, p[0], p[1], 2 * s); ctx.fill();
  }
  ctx.restore();
  chvGlowAt(ctx, p, (16 + heat * 16) * s, 0.35 + heat * 0.5, aux === 4 ? CHV_GOLD_RGB : CHV_EMERALD_RGB);
}
// o lírio dourado na palma de trás quando está parada (o retrato do guia)
function chvBackLily(ctx, S, F, s, ex) {
  if (!F || !['idle', 'walk', 'block', 'land'].includes(F.st)) return;
  const K = chvPal(), d = Math.hypot(S.hB[0] - S.eB[0], S.hB[1] - S.eB[1]) || 1, t = ex ? ex.t : 0;
  const p = [S.hB[0] + (S.hB[0] - S.eB[0]) / d * 9 * s, S.hB[1] + (S.hB[1] - S.eB[1]) / d * 9 * s - 9 * s];
  for (let i = 0; i < 5; i++) chvLeafShape(ctx, p[0], p[1], 7 * s, -Math.PI / 2 + (i - 2) * 0.5 + Math.sin(t * 0.05) * 0.1, i % 2 ? K.lily : '#f0d98c', K.goldLo, null);
  chvGlowAt(ctx, p, 14 * s, 0.4, CHV_GOLD_RGB);
}

Object.assign(HOOD_DEF.look, {
  attach: chvAttach,
  // atrás do corpo: o halo do eclipse, a capa, os cachos de trás, o eco e a Amora
  drawBack(ctx, S, view, env) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s;
    if (typeof chvHeirHalo === 'function') chvHeirHalo(ctx, S, ex, s, vis);
    if (typeof chvDrawDome === 'function') chvDrawDome(ctx, ex, env, false);
    chvCape(ctx, view, ex, S, s, vis);
    chvDrape(ctx, S, ex, s, vis);
    chvCurls(ctx, ex, s, vis, false);
    // o eco de lembrança: atrás das pernas dela, na frente da capa (fx/hood.js)
    if (typeof chvDrawEchoes === 'function' && env && env.M && ex && ex.F) chvDrawEchoes(ctx, ex.F, env.M);
    if (typeof chvDrawCat === 'function') chvDrawCat(ctx, ex, s, vis, env);
  },
  // o corpo: braço de trás, perna de trás, túnica, barra, perna da frente, frascos, cabeça e medalhão
  drawBody(ctx, S, view, env) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, F = ex ? ex.F : null, look = HOOD_DEF.look;
    ctx.save(); ctx.globalAlpha = vis; ctx.lineJoin = 'round';
    chvArm(ctx, S.sh, S.eB, S.hB, s, true, look);
    chvBackLily(ctx, S, F, s, ex);
    chvLeg(ctx, S, S.kB, S.fB, s, true);
    chvTorso(ctx, S, ex, s);
    chvLeg(ctx, S, S.kF, S.fF, s, false);
    chvHem(ctx, view, s, 1);
    chvVials(ctx, ex, F || {}, s, env);
    chvHead(ctx, S, ex, F, s);
    chvMedallion(ctx, ex, F || {}, s, env);
    ctx.restore();
  },
  // na frente: o braço da frente, os cachos e a trança do lado do rosto e a magia na palma
  drawFront(ctx, S, view, env) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, look = HOOD_DEF.look;
    ctx.save(); ctx.globalAlpha = vis; ctx.lineJoin = 'round';
    chvArm(ctx, S.sh, S.eF, S.hF, s, false, look);
    chvCurls(ctx, ex, s, 1, true);
    chvBraid(ctx, ex, s, 1);
    chvSigil(ctx, S, ex, s);
    ctx.restore();
    if (typeof chvDrawDome === 'function') chvDrawDome(ctx, ex, env, true);
    if (typeof chvDrawMarks === 'function') chvDrawMarks(ctx, ex, env);
  },
});
