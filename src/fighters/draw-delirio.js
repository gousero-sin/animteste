// Delírio: desenho do corpo — camisola listrada, corpete, mangas de sino, pernas, mãos (canal aux: garra), o termômetro
// do peito (o líquido sobe com a Febre), as mechas e as quatro formas, que nascem da carne (draw-delirio-rig.js).
'use strict';

const DLR_C = DLR_DEF.look.dlr;

function dlrDFill(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function dlrDSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// faixa ao longo de uma polilinha; a largura é um número inicial e final ou uma função de k (0 a 1)
function dlrDRibbon(pts, w0, w1) {
  const n = pts.length, L = [], R = [], wf = typeof w0 === 'function' ? w0 : k => lerp(w0, w1, k);
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], nn = dlrDSide(a, b, wf(n > 1 ? i / (n - 1) : 0) / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// a polilinha até a fração g do comprimento (a forma que cresce)
function dlrDCut(pts, g) {
  if (g >= 1) return pts;
  let tot = 0;
  for (let i = 1; i < pts.length; i++) tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let want = tot * Math.max(0.02, g);
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (l >= want) { out.push(dlrDMix(pts[i - 1], pts[i], want / (l || 1))); break; }
    want -= l; out.push(pts[i]);
  }
  return out.length > 1 ? out : [pts[0], dlrDMix(pts[0], pts[1], 0.05)];
}
function dlrDGlow(ctx, p, r, a, rgb = DLR_VIOLET_RGB) {
  if (a < 0.02 || !p || !(r > 0)) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.1, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.5 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// o fio de luz violeta por dentro do contorno (lê nos palcos escuros; acende no Delírio)
function dlrDThread(ctx, pts, a, w = 1.2) {
  if (a < 0.03) return;
  ctx.strokeStyle = `rgba(${DLR_VIOLET_RGB},${a})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  poly(ctx, pts); ctx.stroke();
}
// as listras vinho que correm por um pano: para cada listra, uma linha entre duas bordas (A e B, polilinhas de mesmo
// tamanho) na fração t, ondulando com o tempo
function dlrDStripes(ctx, A, B, ts, w, ph, amp) {
  ctx.strokeStyle = DLR_C.wine; ctx.lineWidth = w; ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
  const n = Math.min(A.length, B.length);
  ts.forEach((t0, k) => {
    const pts = [];
    for (let i = 0; i < n; i++) pts.push(dlrDMix(A[i], B[i], clamp(t0 + Math.sin(i * 0.9 + ph + k * 1.3) * amp, 0.02, 0.98)));
    poly(ctx, pts); ctx.stroke();
  });
}
// a carne borbulhando: bolhas que incham e estouram em volta de p (k: força da transição)
function dlrDBubbles(ctx, p, r, k, seed, t, col) {
  if (k < 0.03 || !p) return;
  const rr = rng(seed);
  for (let i = 0; i < 7; i++) {
    const a = rr() * TAU, d = r * (0.3 + rr() * 0.8), ph = rr() * TAU, sz = r * (0.18 + rr() * 0.22) * (0.6 + 0.5 * Math.sin(t * 0.5 + ph)) * k;
    if (sz < 0.6) continue;
    const x = p[0] + Math.cos(a) * d, y = p[1] + Math.sin(a) * d;
    ctx.fillStyle = col; ctx.strokeStyle = DLR_INK; ctx.lineWidth = 1.2;
    circle(ctx, x, y, sz); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,236,0.8)'; circle(ctx, x - sz * 0.3, y - sz * 0.35, sz * 0.28); ctx.fill();
  }
}

// ---------- tronco, gola, pescoço ----------
function dlrDTorso(ctx, S, fr, ex) {
  const s = S.R.s, fa = fr.fa, W = w => w * s * fa;
  const prof = [[-0.08, 10.8], [0.15, 9.4], [0.36, 8.8], [0.6, 9.8], [0.8, 10.4], [0.93, 9.6], [1.03, 6.4]];
  const front = prof.map(([u, w]) => dlrDAt(S, fr, u, W(w) + (u > 0.55 && u < 0.88 ? 1.0 * s * fa : 0)));
  const back = prof.map(([u, w]) => dlrDAt(S, fr, u, -W(w)));
  const out = front.concat(back.slice().reverse());
  dlrDFill(ctx, out, DLR_C.cream, null);
  ctx.save(); poly(ctx, out); ctx.closePath(); ctx.clip();
  // as listras correm do ombro à cintura e ondulam (a seda derrete)
  const ph = ex.t * 0.05, cols = [];
  for (let k = -3; k <= 3; k++) {
    const pts = [];
    for (let j = 0; j <= 8; j++) { const u = -0.12 + j * 0.15; pts.push(dlrDAt(S, fr, u, (k * 3.5 + Math.sin(u * 5.5 + ph + k * 0.9) * 1.1) * s * fa)); }
    cols.push(pts);
  }
  ctx.strokeStyle = DLR_C.wine; ctx.lineWidth = 2.5 * s; ctx.lineCap = 'butt';
  for (let k = 0; k < cols.length; k += 2) { poly(ctx, cols[k]); ctx.stroke(); }
  // a sombra do lado de trás e sob o peito (a luz vem de cima e da frente)
  dlrDFill(ctx, back.concat(prof.slice().reverse().map(([u, w]) => dlrDAt(S, fr, u, -W(w) * 0.35))), 'rgba(75,17,49,0.28)', null);
  dlrDFill(ctx, [dlrDAt(S, fr, 0.55, W(12)), dlrDAt(S, fr, 0.62, W(2)), dlrDAt(S, fr, 0.5, -W(4)), dlrDAt(S, fr, 0.46, W(12))], 'rgba(75,17,49,0.18)', null);
  ctx.restore();
  dlrDFill(ctx, out, null, DLR_INK, 2.4);
  dlrDThread(ctx, back.slice(1, -1), 0.25 + ex.del * 0.5);
  // a carreira de botões de madrepérola da camisola
  for (const u of [0.38, 0.56, 0.74]) { const b = dlrDAt(S, fr, u, W(6.2)); ctx.fillStyle = DLR_C.glass; ctx.strokeStyle = DLR_INK; ctx.lineWidth = 1; circle(ctx, b[0], b[1], 1.5 * s); ctx.fill(); ctx.stroke(); }
}
// a gola de babado (onda creme) com a fita vinho e o laço caído
function dlrDCollar(ctx, S, fr, ex) {
  const s = S.R.s, fa = fr.fa;
  const band = [];
  for (let i = 0; i <= 8; i++) { const v = -1 + i / 4; band.push(dlrDAt(S, fr, 0.97 + (1 - v * v) * 0.05, v * 8.5 * s * fa)); }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = DLR_INK; ctx.lineWidth = 6.5 * s; poly(ctx, band); ctx.stroke();
  ctx.strokeStyle = DLR_C.cream; ctx.lineWidth = 4.2 * s; ctx.stroke();
  for (let i = 0; i < band.length - 1; i++) {
    const m = dlrDMix(band[i], band[i + 1], 0.5), d = dlrDSide(band[i], band[i + 1], -2.6 * s);
    ctx.fillStyle = DLR_C.cream; ctx.strokeStyle = DLR_INK; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(m[0] + d[0], m[1] + d[1], 2.3 * s, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.strokeStyle = DLR_C.wine; ctx.lineWidth = 1.8 * s; poly(ctx, band.slice(1, -1)); ctx.stroke();
  // o laço torto na frente, uma ponta mais comprida que a outra
  const k = dlrDAt(S, fr, 0.95, 7 * s * fa), sw = Math.sin(ex.t * 0.07) * 1.5 * s;
  dlrDFill(ctx, [k, [k[0] - 6 * s, k[1] - 4 * s], [k[0] - 5 * s, k[1] + 3 * s]], DLR_C.wine, DLR_INK, 1.2);
  dlrDFill(ctx, [k, [k[0] + 6 * s, k[1] - 3 * s], [k[0] + 5 * s, k[1] + 4 * s]], DLR_C.wine, DLR_INK, 1.2);
  ctx.strokeStyle = DLR_C.wine; ctx.lineWidth = 1.6 * s;
  poly(ctx, [k, [k[0] - 2 * s + sw, k[1] + 10 * s]]); ctx.stroke(); poly(ctx, [k, [k[0] + 3 * s + sw, k[1] + 6 * s]]); ctx.stroke();
}
function dlrDNeck(ctx, S, s) {
  const nb = dlrDMix(S.neck, S.hip, 0.06), nt = dlrDMix(S.neck, S.head, 0.55);
  ctx.lineCap = 'round'; ctx.strokeStyle = DLR_INK; ctx.lineWidth = 10.5 * s; poly(ctx, [nb, nt]); ctx.stroke();
  ctx.strokeStyle = DLR_C.skinShade; ctx.lineWidth = 7.2 * s; ctx.stroke();
}

// ---------- braços e mãos ----------
// os dedos: [nó (lado da palma, em R.s), comprimento, abertura, torto]. Longos e finos; na garra abrem e entortam.
const DLR_FINGERS = [[-2.8, 8.0, -0.3, 0.25], [-0.9, 9.0, -0.1, -0.2], [1.0, 8.4, 0.1, 0.3], [2.8, 6.6, 0.32, -0.15]];
function dlrDHand(ctx, el, hd, s, o) {
  const dx = hd[0] - el[0], dy = hd[1] - el[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const f = o.f || 1, nx = -uy * f, ny = ux * f;
  const P = (a, b) => [hd[0] + (ux * a + nx * b) * s, hd[1] + (uy * a + ny * b) * s];
  const k = clamp(o.claw, 0, 1), curl = 0.55 * (1 - k) + 0.08, spread = 0.5 + 0.9 * k;
  const skin = o.back ? DLR_C.skinShade : DLR_C.skin;
  const fingers = DLR_FINGERS.map(([b0, len, sp, tw]) => {
    let a = sp * spread + curl * 0.5 + tw * k * 0.6;
    const m = [8 + Math.cos(a) * len * 0.55, b0 + Math.sin(a) * len * 0.55];
    a += curl * 1.0 - tw * k * 1.1;
    const t = [m[0] + Math.cos(a) * len * 0.45, m[1] + Math.sin(a) * len * 0.45];
    return [P(8, b0), P(m[0], m[1]), P(t[0], t[1])];
  });
  const ta = -1.0 - 0.4 * k + curl * 0.4, tm = [2.4 + Math.cos(ta) * 3.4, -3 + Math.sin(ta) * 3.4];
  const tt = [tm[0] + Math.cos(ta + 0.5 * curl + 0.2) * 3.2, tm[1] + Math.sin(ta + 0.5 * curl + 0.2) * 3.2];
  const thumb = [P(2.4, -2.8), P(tm[0], tm[1]), P(tt[0], tt[1])];
  const palm = [P(0, -3.4), P(6, -4.2), P(8.8, -2.2), P(9, 1.8), P(8, 4.0), P(4.4, 4.4), P(0.2, 3.4)];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const finger = g => {
    ctx.strokeStyle = DLR_INK; ctx.lineWidth = 4 * s; poly(ctx, g); ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = 2.5 * s; ctx.stroke();
    if (!o.back) { ctx.strokeStyle = 'rgba(158,106,114,0.7)'; ctx.lineWidth = 0.7 * s; const m = g[1]; poly(ctx, [dlrDMix(m, g[0], 0.15), dlrDMix(m, g[2], 0.15)]); ctx.stroke(); }
  };
  for (let i = fingers.length - 1; i >= 0; i--) finger(fingers[i]);
  dlrDFill(ctx, palm, skin, DLR_INK, 2.2);
  if (!o.back) {
    ctx.strokeStyle = 'rgba(158,106,114,0.55)'; ctx.lineWidth = 0.9 * s;
    poly(ctx, [P(7, -3.4), P(7.6, 0), P(7.2, 3.4)]); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,232,0.7)'; ctx.lineWidth = 1 * s; poly(ctx, [P(1, -2.6), P(6, -3.4)]); ctx.stroke();
  }
  finger(thumb);
  // as unhas rosadas (na garra, compridas e pontudas)
  for (const g of fingers.concat([thumb])) {
    const tip = g[2], mid = g[1], ddx = tip[0] - mid[0], ddy = tip[1] - mid[1], dl = Math.hypot(ddx, ddy) || 1, vx = ddx / dl, vy = ddy / dl;
    const ln = (1.6 + 4 * k) * s, w = 1.1 * s;
    dlrDFill(ctx, [[tip[0] - vy * w, tip[1] + vx * w], [tip[0] + vx * ln, tip[1] + vy * ln], [tip[0] + vy * w, tip[1] - vx * w]], o.back ? DLR_C.skinDeep : DLR_C.nail, DLR_INK, 0.9);
  }
}
// a manga: do ombro ao ponto em que o sino abre (p), creme listrado, e o sino que pende da corrente
function dlrDSleeveTube(ctx, sh, el, p, s, back, ex) {
  const pts = [sh, dlrDMix(sh, el, 0.5), el, p], rib = dlrDRibbon(pts, k => (15 + 3 * k) * s);
  dlrDFill(ctx, rib.outline, back ? DLR_C.creamShade : DLR_C.cream, null);
  ctx.save(); poly(ctx, rib.outline); ctx.closePath(); ctx.clip();
  dlrDStripes(ctx, rib.L, rib.R, [0.2, 0.72], 2.4 * s, ex.t * 0.05, 0.08);
  if (!back) dlrDFill(ctx, rib.R.concat(rib.R.map((q, i) => dlrDMix(q, rib.L[i], 0.3)).reverse()), 'rgba(75,17,49,0.2)', null);
  ctx.restore();
  dlrDFill(ctx, rib.outline, null, DLR_INK, 2.2);
  ctx.strokeStyle = back ? 'rgba(75,17,49,0.5)' : 'rgba(75,17,49,0.45)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  poly(ctx, [dlrDMix(el, sh, 0.2), el, dlrDMix(el, p, 0.4)]); ctx.stroke();
}
function dlrDBell(ctx, ch, s, back, ex) {
  if (!ch.ready) return;
  const P = ch.pts(), pts = catmullPts(P, 2), rib = dlrDRibbon(pts, k => (15 + 10 * Math.sqrt(k)) * s);
  dlrDFill(ctx, rib.outline, back ? DLR_C.creamShade : DLR_C.cream, null);
  ctx.save(); poly(ctx, rib.outline); ctx.closePath(); ctx.clip();
  dlrDStripes(ctx, rib.L, rib.R, [0.18, 0.5, 0.82], 2.4 * s, ex.t * 0.05 + 1, 0.06);
  dlrDFill(ctx, rib.L.concat(rib.L.map((q, i) => dlrDMix(q, rib.R[i], 0.35)).reverse()), 'rgba(75,17,49,0.22)', null);
  ctx.restore();
  dlrDFill(ctx, rib.outline, null, DLR_INK, 2);
  // a boca do sino: a barra vinho e o forro escuro
  const a = rib.L[rib.L.length - 1], b = rib.R[rib.R.length - 1];
  ctx.strokeStyle = DLR_INK; ctx.lineWidth = 4.4 * s; poly(ctx, [a, b]); ctx.stroke();
  ctx.strokeStyle = back ? DLR_C.wineDeep : DLR_C.wine; ctx.lineWidth = 2.8 * s; ctx.stroke();
  dlrDThread(ctx, rib.R, 0.18 + ex.del * 0.4, 1);
}
// o antebraço de pele (da boca do sino ao pulso) e a mão
function dlrDForearm(ctx, el, hd, s, o) {
  const a = dlrDMix(el, hd, 0.3), rib = dlrDRibbon([a, dlrDMix(el, hd, 0.5), dlrDMix(el, hd, 0.75), hd], k => (10.6 - 4 * k + 1.2 * Math.sin(k * Math.PI)) * s);
  dlrDFill(ctx, rib.outline, o.back ? DLR_C.skinShade : DLR_C.skin, DLR_INK, 2);
  if (!o.back) { ctx.strokeStyle = 'rgba(158,106,114,0.5)'; ctx.lineWidth = 1.4 * s; poly(ctx, rib.R); ctx.stroke(); }
}
function dlrDArm(ctx, sh, el, hd, s, o, ex, slv) {
  const p = dlrDMix(el, hd, 0.42);
  dlrDForearm(ctx, el, hd, s, o);
  dlrDSleeveTube(ctx, sh, el, p, s, o.back, ex);
  dlrDBell(ctx, slv, s, o.back, ex);
  dlrDHand(ctx, el, hd, s, o);
  if (o.glow > 0.05) dlrDGlow(ctx, hd, (16 + 20 * o.glow) * s, o.glow, DLR_FEVER_RGB);
}

// ---------- pernas e pés descalços ----------
// meia largura ao longo da perna (quadril, coxa, joelho, panturrilha, tornozelo): na frente e atrás
const DLR_LEG_F = [7.2, 8, 7.2, 5.9, 5.9, 5, 4.5, 3.9, 3.7], DLR_LEG_B = [7.2, 7.4, 6.3, 5, 4.7, 7.1, 6.7, 4.4, 3.7];
const dlrDLegW = (T, k) => { const x = clamp(k, 0, 1) * 8, i = Math.min(7, x | 0); return lerp(T[i], T[i + 1], x - i); };
function dlrDLeg(ctx, S, k, ft, s, back, ex) {
  const hip = S.hip, f = Math.sign(S.face) || 1, skin = back ? DLR_C.skinShade : DLR_C.skin, deep = back ? DLR_C.skinDeep : DLR_C.skinShade;
  const pts = catmullPts([hip, dlrDMix(hip, k, 0.5), k, dlrDMix(k, ft, 0.5), ft], 4), n = pts.length - 1, A = [], B = [];
  pts.forEach((p, i) => {
    const u = dlrDSide(pts[Math.max(0, i - 1)], pts[Math.min(n, i + 1)], -f * s), wf = dlrDLegW(DLR_LEG_F, i / n), wb = dlrDLegW(DLR_LEG_B, i / n);
    A.push([p[0] + u[0] * wf, p[1] + u[1] * wf]); B.push([p[0] - u[0] * wb, p[1] - u[1] * wb]);
  });
  const at = (i, u) => dlrDMix(B[i], A[i], u), m = n >> 1;
  dlrDFill(ctx, A.concat(B.slice().reverse()), skin, DLR_INK, 2.2);
  // a sombra de trás engrossa na coxa e na panturrilha; a luz corre pela canela; o joelho tem rótula
  dlrDFill(ctx, B.slice(1).concat(B.slice(1).map((q, i) => at(i + 1, 0.2 + 0.16 * Math.abs(Math.sin((i + 1) / n * TAU)))).reverse()), deep, null);
  ctx.lineCap = 'round'; ctx.lineWidth = 1.3 * s;
  if (!back) { ctx.strokeStyle = DLR_C.skinLit; poly(ctx, A.slice(m + 2, -2).map((q, i) => at(m + 2 + i, 0.82))); ctx.stroke(); }
  ctx.strokeStyle = DLR_C.skinDeep; poly(ctx, [at(m - 1, 0.62), at(m, 0.56), at(m + 1, 0.7), at(m + 1, 0.9)]); ctx.stroke();
  // as veias da febre sobem do tornozelo com o termômetro
  const up = Math.round((n - 1) * clamp(ex.fever, 0, 1));
  if (up > 1) dlrDThread(ctx, pts.slice(n - up, n).map((q, i) => at(n - up + i, 0.46 + 0.12 * Math.sin(i * 1.9 + ex.t * 0.06))), (back ? 0.3 : 0.55) + ex.del * 0.3, 1.2);
  // o pé deita no chão e acompanha a canela quando sobe: calcanhar, tornozelo, dedos e a sola mais escura
  const a = Math.atan2(ft[1] - k[1], ft[0] - k[0]) - f * Math.PI / 2;
  ctx.save(); ctx.translate(ft[0], ft[1]); ctx.rotate(Math.atan2(Math.sin(a), Math.cos(a)) * clamp((-ft[1] - 3) / 12, 0, 1)); ctx.scale(f * s, s);
  dlrDFill(ctx, [[-4.2, -7.5], [-6.6, -3.4], [-5.4, 0.8], [15, 1], [18, -0.6], [17.4, -3], [11, -5], [4, -8]], skin, DLR_INK, 2);
  dlrDFill(ctx, [[-5.8, -1.4], [3, -1.8], [15, -0.8], [15, 0.8], [-5.2, 0.6]], deep, null);
  ctx.strokeStyle = DLR_INK; ctx.lineWidth = 0.9;
  for (const x of [11.4, 13.6, 15.6]) { poly(ctx, [[x, -3], [x + 0.5, 0]]); ctx.stroke(); }
  ctx.fillStyle = back ? DLR_C.skinDeep : DLR_C.nail; circle(ctx, 16.6, -1.7, 1.1); ctx.fill();
  if (!back) { ctx.fillStyle = DLR_C.skinLit; circle(ctx, -0.6, -5.4, 1.2); ctx.fill(); }
  ctx.restore();
}

// ---------- a camisola ----------
function dlrDGownCols(flap) {
  const cols = [];
  for (let c = 0; c < DLR_SK_COLS; c++) { const C = []; for (let r = 0; r < DLR_SK_ROWS; r++) C.push(flap.at(c, r)); cols.push(catmullPts(C, 2)); }
  return cols;
}
// o avesso da camisola inteira, atrás das pernas (aparece quando as abas abrem)
const dlrS0 = ex => (ex.S ? ex.S.R.s : 1);
function dlrDGownLining(ctx, ex) {
  const F0 = ex.gown[0], F1 = ex.gown[1];
  if (!F0.ready || !F1.ready) return;
  const a = dlrDGownCols(F0), b = dlrDGownCols(F1), last = DLR_SK_COLS - 1;
  const out = a[last].concat(b[last].slice().reverse());
  dlrDFill(ctx, out, DLR_C.creamShade, null);
  ctx.save(); poly(ctx, out); ctx.closePath(); ctx.clip();
  dlrDStripes(ctx, a[last], b[last], [0.12, 0.3, 0.48, 0.66, 0.84], 2.6 * dlrS0(ex), ex.t * 0.05 + 3, 0.04);
  dlrDFill(ctx, out, 'rgba(75,17,49,0.3)', null);
  ctx.restore();
  dlrDFill(ctx, out, null, DLR_INK, 2);
}
// uma aba: os painéis (alternando o tom), as listras que descem ondulando, a sombra das dobras, o babado da barra
function dlrDGownFlap(ctx, flap, back, ex, s) {
  if (!flap.ready) return;
  const cols = dlrDGownCols(flap), last = DLR_SK_COLS - 1, hem = cols.map(C => C[C.length - 1]);
  const out = cols[0].concat(hem.slice(1, last), cols[last].slice().reverse());
  dlrDFill(ctx, out, back ? DLR_C.creamShade : DLR_C.cream, null);
  ctx.save(); poly(ctx, out); ctx.closePath(); ctx.clip();
  for (let c = 0; c < last; c++) dlrDStripes(ctx, cols[c], cols[c + 1], [0.3, 0.8], 2.8 * s, ex.t * 0.05 + c * 2.1, 0.1);
  for (let c = 1; c <= last; c++) {
    const shade = cols[c].map((p, i) => dlrDMix(p, cols[c - 1][Math.min(i, cols[c - 1].length - 1)], 0.32));
    dlrDFill(ctx, cols[c].concat(shade.slice().reverse()), back ? 'rgba(75,17,49,0.3)' : 'rgba(75,17,49,0.2)', null);
  }
  ctx.restore();
  for (let c = 1; c < last; c++) { ctx.strokeStyle = 'rgba(255,250,236,0.55)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; poly(ctx, cols[c].slice(2)); ctx.stroke(); }
  dlrDFill(ctx, out, null, DLR_INK, 2.4);
  dlrDThread(ctx, cols[last].slice(1), (back ? 0.12 : 0.22) + ex.del * 0.4, 1);
  // a barra vinho e o babado de ondas
  ctx.strokeStyle = DLR_INK; ctx.lineWidth = 5 * s; poly(ctx, hem); ctx.stroke();
  ctx.strokeStyle = back ? DLR_C.wineDeep : DLR_C.wine; ctx.lineWidth = 3.2 * s; ctx.stroke();
  for (let c = 1; c <= last; c++) for (const u of [0.25, 0.75]) {
    const p = dlrDMix(hem[c - 1], hem[c], u);
    if (p[1] > -1.5) continue;
    ctx.fillStyle = back ? DLR_C.creamShade : DLR_C.cream; ctx.strokeStyle = DLR_INK; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(p[0], p[1] + 1.4 * s, 2.4 * s, 0, Math.PI); ctx.fill(); ctx.stroke();
  }
}
function dlrDGown(ctx, ex, back, s) {
  dlrDGownFlap(ctx, ex.gown[1], true, ex, s);
  dlrDGownFlap(ctx, ex.gown[0], back, ex, s);
}

// ---------- mechas, fita e termômetro ----------
function dlrDHairLock(ctx, ch, s, ex, k) {
  if (!ch.ready) return;
  const P = ch.pts(), pts = catmullPts(P, 2), n = pts.length;
  const rib = dlrDRibbon(pts, kk => (8.5 - 5.5 * kk) * s);
  dlrDFill(ctx, rib.outline, DLR_C.hair, DLR_INK, 2);
  ctx.strokeStyle = DLR_C.hairMid; ctx.lineWidth = 1.4 * s; ctx.lineCap = 'round';
  poly(ctx, pts.slice(0, Math.ceil(n * 0.75)).map((p, i) => dlrDMix(p, rib.L[i], 0.45))); ctx.stroke();
  ctx.strokeStyle = DLR_C.hairHi; ctx.lineWidth = 0.9 * s; poly(ctx, pts.slice(1, Math.ceil(n * 0.4))); ctx.stroke();
  // a ponta vira fumaça magenta: o fio clareia e se desfaz em baforadas que sobem
  const a = pts[Math.floor(n * 0.55)], b = pts[n - 1];
  const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
  g.addColorStop(0, `rgba(${DLR_SMOKE_RGB},0)`); g.addColorStop(1, `rgba(${DLR_SMOKE_RGB},0.85)`);
  ctx.fillStyle = g; poly(ctx, rib.L.slice(Math.floor(n * 0.55)).concat(rib.R.slice(Math.floor(n * 0.55)).reverse())); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 4; i++) {
    const ph = (ex.t * 0.025 + i * 0.25 + k * 0.37) % 1, r = (2.5 + ph * 6) * s * (1 + ex.del * 0.5);
    const x = b[0] + Math.sin(ph * 6 + k + i) * 5 * s, y = b[1] - ph * 18 * s;
    ctx.fillStyle = `rgba(${DLR_SMOKE_RGB},${0.55 * (1 - ph)})`; circle(ctx, x, y, r); ctx.fill();
  }
}
function dlrDThermo(ctx, ex, s) {
  const ch = ex.ribbon;
  if (!ch.ready) return;
  const P = ch.pts(), e = P[P.length - 1], q = P[P.length - 2];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = DLR_INK; ctx.lineWidth = 3.4 * s; poly(ctx, catmullPts(P, 2)); ctx.stroke();
  ctx.strokeStyle = DLR_C.ribbon; ctx.lineWidth = 2 * s; ctx.stroke();
  const dl = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1, ux = (e[0] - q[0]) / dl, uy = (e[1] - q[1]) / dl, nx = -uy, ny = ux, z = 0.95 * s;
  const A = (a, b) => [e[0] + (ux * a + nx * b) * z, e[1] + (uy * a + ny * b) * z];
  // a tampa, o tubo de vidro e o bulbo
  dlrDFill(ctx, [A(-1, -2.6), A(3, -2.6), A(3, 2.6), A(-1, 2.6)], DLR_C.wineHi, DLR_INK, 1.2);
  const tube = [A(3, -2.8), A(22, -2.8), A(22, 2.8), A(3, 2.8)], bulb = A(25.5, 0);
  dlrDFill(ctx, tube, 'rgba(232,246,255,0.9)', DLR_INK, 1.6);
  ctx.fillStyle = 'rgba(232,246,255,0.9)'; ctx.strokeStyle = DLR_INK; ctx.lineWidth = 1.6; circle(ctx, bulb[0], bulb[1], 4.6 * z); ctx.fill(); ctx.stroke();
  // o líquido: vermelho de febre, violeta no Delírio, fervendo
  const col = ex.del > 0.5 ? DLR_C.violet : DLR_C.fever, lv = 21.5 - 18 * clamp(ex.fever + ex.del, 0, 1);
  ctx.fillStyle = col; circle(ctx, bulb[0], bulb[1], 3.3 * z); ctx.fill();
  dlrDFill(ctx, [A(lv, -1.3), A(24, -1.3), A(24, 1.3), A(lv, 1.3)], col, null);
  if (ex.del > 0.3 || ex.fever > 0.75) for (let i = 0; i < 3; i++) { const u = (ex.t * 0.06 + i / 3) % 1, b = A(lerp(24, lv, u), Math.sin(u * 9 + i) * 0.8); ctx.fillStyle = 'rgba(255,240,240,0.8)'; circle(ctx, b[0], b[1], 0.8 * z); ctx.fill(); }
  ctx.strokeStyle = 'rgba(20,10,20,0.55)'; ctx.lineWidth = 0.8;
  for (let i = 0; i < 4; i++) { const t0 = A(6 + i * 4, 2.8), t1 = A(6 + i * 4, 1.4); poly(ctx, [t0, t1]); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1; poly(ctx, [A(5, -1.9), A(19, -1.9)]); ctx.stroke();
  dlrDGlow(ctx, bulb, (10 + 14 * ex.fever) * s, 0.25 + ex.fever * 0.5 + ex.del * 0.4, ex.del > 0.5 ? DLR_VIOLET_RGB : DLR_FEVER_RGB);
}

// ---------- as formas ----------
// o TENTÁCULO: o antebraço de pele afina e vira lilás; ventosas por baixo, o dorso mais escuro, a ponta enrolada
function dlrDTentacle(ctx, pts0, g, s, ex, big) {
  if (!pts0 || pts0.length < 2) return;
  const pts = catmullPts(dlrDCut(pts0, g), 3), n = pts.length, K = big ? 1.2 : 1;
  const rib = dlrDRibbon(pts, k => (13.5 - 10.5 * Math.pow(k, 0.8)) * s * K);
  dlrDFill(ctx, rib.outline, DLR_C.lilac, null);
  // o dorso: a faixa escura de cima e as manchas
  dlrDFill(ctx, rib.R.concat(rib.R.map((q, i) => dlrDMix(q, rib.L[i], 0.38)).reverse()), DLR_C.lilacDeep, null);
  ctx.fillStyle = 'rgba(75,17,49,0.35)';
  for (let i = 3; i < n - 3; i += 4) { const p = dlrDMix(rib.R[i], rib.L[i], 0.22); circle(ctx, p[0], p[1], (2 - i / n) * s * K); ctx.fill(); }
  // a pele do braço que vira tentáculo (continuidade: a cor de pele desbota no primeiro elo)
  const a = pts[0], b = pts[Math.min(n - 1, 6)], gr = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
  gr.addColorStop(0, DLR_C.skin); gr.addColorStop(0.55, DLR_C.skin); gr.addColorStop(1, 'rgba(236,201,189,0)');
  ctx.fillStyle = gr; poly(ctx, rib.L.slice(0, 7).concat(rib.R.slice(0, 7).reverse())); ctx.closePath(); ctx.fill();
  // as ventosas em fila do lado de baixo
  for (let i = 4; i < n - 2; i += 3) {
    const p = dlrDMix(rib.L[i], rib.R[i], 0.2), r = (3.4 - 2.6 * i / n) * s * K;
    if (r < 0.8) continue;
    ctx.fillStyle = '#f2c6e8'; ctx.strokeStyle = DLR_C.lilacDeep; ctx.lineWidth = 1.1; circle(ctx, p[0], p[1], r); ctx.fill(); ctx.stroke();
    ctx.fillStyle = DLR_C.lilacDeep; circle(ctx, p[0], p[1], r * 0.38); ctx.fill();
  }
  dlrDFill(ctx, rib.outline, null, DLR_INK, 2.2);
  const hl = rib.L.slice(2, -3).map((q, i) => dlrDMix(q, rib.R[i + 2], 0.08));
  if (hl.length > 1) { ctx.strokeStyle = 'rgba(255,240,250,0.55)'; ctx.lineWidth = 1.1; poly(ctx, hl); ctx.stroke(); }
  dlrDThread(ctx, rib.R, 0.2 + ex.del * 0.5, 1);
  // a carne borbulha na frente do que cresce
  if (g < 1) dlrDBubbles(ctx, pts[n - 1], 9 * s, 1 - g, ex.arm.seed, ex.t, DLR_C.lilac);
}
// a PINÇA: o antebraço incha em casca coral de gomos; a palma da pinça, o dedo fixo e o móvel (abre e fecha)
function dlrDPincer(ctx, e, h, g, s, open, ex, f, big) {
  const dx = h[0] - e[0], dy = h[1] - e[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy * f, ny = ux * f;
  const k = Math.max(0.05, g) * (big ? 1.18 : 1) * s;
  const P = (a, b) => [e[0] + (ux * a + nx * b) * k, e[1] + (uy * a + ny * b) * k];
  // os gomos do antebraço (do cotovelo para fora, cada um mais largo)
  for (let i = 0; i < 3; i++) {
    const a0 = 2 + i * 9, w0 = 7 + i * 1.8, w1 = 8 + i * 1.8;
    dlrDFill(ctx, [P(a0, -w0), P(a0 + 10, -w1), P(a0 + 10, w1), P(a0, w0)], i % 2 ? DLR_C.coralDeep : DLR_C.coral, DLR_INK, 2);
    ctx.strokeStyle = DLR_C.coralHi; ctx.lineWidth = 1.2; poly(ctx, [P(a0 + 1, -w0 + 1.6), P(a0 + 9, -w1 + 1.6)]); ctx.stroke();
  }
  // a palma: casca inchada com tubérculos
  const palm = [P(30, -12), P(40, -16), P(52, -14), P(58, -6), P(58, 6), P(50, 13), P(38, 14), P(30, 11)];
  dlrDFill(ctx, palm, DLR_C.coral, DLR_INK, 2.4);
  dlrDFill(ctx, [P(32, -10), P(42, -14), P(52, -12), P(46, -6), P(34, -5)], DLR_C.coralHi, null);
  ctx.fillStyle = DLR_C.coralDeep;
  for (const [a, b] of [[36, 4], [44, 8], [50, 2], [42, -2]]) { const q = P(a, b); circle(ctx, q[0], q[1], 1.3 * k); ctx.fill(); }
  // o dedo fixo (de cima) e o móvel (de baixo), com dentes por dentro
  const op = clamp(open, 0, 0.8), piv = [55, 4], rot = (a, b, t) => [piv[0] + (a - piv[0]) * Math.cos(t) - (b - piv[1]) * Math.sin(t), piv[1] + (a - piv[0]) * Math.sin(t) + (b - piv[1]) * Math.cos(t)];
  const fixed = [P(54, -12), P(66, -13), P(78, -9), P(86, -2), P(80, -1), P(70, -3), P(58, -2)];
  const mv = [[56, 4], [68, 6], [80, 5], [88, 0], [86, 7], [74, 12], [58, 12]].map(([a, b]) => P(...rot(a, b, op * 0.9)));
  dlrDFill(ctx, mv, DLR_C.coralDeep, DLR_INK, 2.2);
  dlrDFill(ctx, fixed, DLR_C.coral, DLR_INK, 2.2);
  ctx.fillStyle = DLR_C.cream;
  for (const a of [64, 72]) { const q = P(a, -3.2); dlrDFill(ctx, [q, P(a + 2, -0.6), P(a + 4, -2.8)], DLR_C.cream, DLR_INK, 0.8); }
  ctx.strokeStyle = DLR_C.coralHi; ctx.lineWidth = 1.2; poly(ctx, [P(58, -10), P(76, -8)]); ctx.stroke();
  dlrDThread(ctx, palm.slice(3, 7), 0.2 + ex.del * 0.5, 1);
  if (g < 1) dlrDBubbles(ctx, P(36, 0), 16 * s, 1 - g, ex.arm.seed, ex.t, DLR_C.coral);
}
// as ASAS de mariposa: anterior pontuda com o olho, posterior redonda com cauda; abrem com a mola (ex.wing)
const DLR_FORE = [[0, 0], [12, -9], [30, -15], [48, -15], [60, -9], [62, -2], [54, 5], [36, 9], [16, 7]];
const DLR_HIND = [[2, 3], [14, 10], [28, 16], [38, 24], [40, 34], [33, 32], [24, 26], [10, 15]];
function dlrDWing(ctx, root, open, g, s, f, far, ex) {
  const th = lerp(-Math.PI / 2 - 0.25, -Math.PI + 0.42, clamp(open, -0.1, 1.1)), ang = f > 0 ? th : Math.PI - th;
  const chord = (0.5 + 0.5 * clamp(open, 0, 1)) * (far ? 0.82 : 1), k = Math.max(0.05, g) * s * (far ? 1.2 : 1.4);
  ctx.save(); ctx.translate(root[0], root[1]); ctx.rotate(ang); ctx.scale(k, -f * k * chord);
  const lw = 1 / k;
  dlrDFill(ctx, DLR_HIND, far ? DLR_C.mothDeep : DLR_C.moth, DLR_INK, 2.2 * lw);
  dlrDFill(ctx, DLR_FORE, far ? DLR_C.mothDeep : DLR_C.moth, DLR_INK, 2.2 * lw);
  if (!far) {
    // as nervuras, a faixa escura da ponta e o pó em pontinhos
    ctx.save(); poly(ctx, DLR_FORE); ctx.closePath(); ctx.clip();
    dlrDFill(ctx, [[46, -20], [66, -12], [66, 8], [52, 8], [56, -4]], DLR_C.mothDeep, null);
    ctx.restore();
    ctx.strokeStyle = 'rgba(139,108,88,0.8)'; ctx.lineWidth = 1 * lw; ctx.lineCap = 'round';
    for (const [x, y] of [[44, -13], [50, -4], [40, 6]]) { ctx.beginPath(); ctx.moveTo(2, 0); ctx.quadraticCurveTo(x * 0.5, y * 0.4, x, y); ctx.stroke(); }
    for (const [x, y] of [[30, 22], [36, 30]]) { ctx.beginPath(); ctx.moveTo(4, 4); ctx.quadraticCurveTo(x * 0.5, y * 0.4, x, y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(122,35,80,0.35)'; for (let i = 0; i < 8; i++) circle(ctx, 10 + (i * 37 % 36), -6 + (i * 23 % 13), 0.9), ctx.fill();
    // o olho desenhado: anel âmbar, íris ciano que acende no Delírio, pupila e brilho
    const ey = [34, -3], blink = ex.del > 0.3 ? 1 : 0.6;
    ctx.fillStyle = DLR_C.amber; circle(ctx, ey[0], ey[1], 6.4); ctx.fill(); ctx.strokeStyle = DLR_INK; ctx.lineWidth = 1.2 * lw; ctx.stroke();
    ctx.fillStyle = DLR_C.mothEye; circle(ctx, ey[0], ey[1], 4.2 * blink + 1); ctx.fill();
    ctx.fillStyle = DLR_INK; circle(ctx, ey[0] + 0.6, ey[1], 2); ctx.fill();
    ctx.fillStyle = '#fff'; circle(ctx, ey[0] - 1.2, ey[1] - 1.4, 0.9); ctx.fill();
    ctx.fillStyle = 'rgba(122,35,80,0.55)'; circle(ctx, 28, 22, 3.4); ctx.fill();
  }
  ctx.restore();
  if (!far && ex.del > 0.2) dlrDGlow(ctx, root, 40 * s, ex.del * 0.4);
}
function dlrDWings(ctx, S, fr, ex, sl, alpha) {
  const draw = (form, g) => {
    if (form !== DLR_ASAS) return;
    const s = S.R.s, root = dlrDAt(S, fr, 0.8, -6 * s * fr.fa);
    dlrDWing(ctx, [root[0] - fr.f * 2 * s, root[1] - 3 * s], ex.wing * 0.92 - 0.06, g, s, fr.f, true, ex);
    dlrDWing(ctx, root, ex.wing, g, s, fr.f, false, ex);
    if (g < 1) dlrDBubbles(ctx, root, 12 * s, 1 - g, sl.seed, ex.t, DLR_C.moth);
  };
  ctx.save(); ctx.globalAlpha *= alpha;
  if (sl.m > 0) { ctx.save(); ctx.globalAlpha *= sl.m; draw(sl.old, sl.m); ctx.restore(); }
  draw(sl.form, sl.g);
  ctx.restore();
}
// a CAUDA de escamas: do sacro, grossa na base, a barriga clara, escamas em leque e a ponta de fumaça
function dlrDTail(ctx, pts0, g, s, ex, seed) {
  if (!pts0 || pts0.length < 2) return;
  const pts = catmullPts(dlrDCut(pts0, g), 3), n = pts.length;
  const rib = dlrDRibbon(pts, k => (17 - 13 * k) * s);
  dlrDFill(ctx, rib.outline, DLR_C.scale, null);
  dlrDFill(ctx, rib.L.concat(rib.L.map((q, i) => dlrDMix(q, rib.R[i], 0.3)).reverse()), DLR_C.scaleHi, null);
  ctx.strokeStyle = 'rgba(20,10,20,0.45)'; ctx.lineWidth = 1;
  for (let i = 2; i < n - 2; i += 2) {
    const a = rib.R[i], b = rib.L[i], m = dlrDMix(a, b, 0.5), d = dlrDSide(a, b, -3 * (1 - i / n) * s);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0] + d[0], m[1] + d[1], b[0], b[1]); ctx.stroke();
  }
  dlrDFill(ctx, rib.outline, null, DLR_INK, 2.2);
  dlrDThread(ctx, rib.R, 0.2 + ex.del * 0.5, 1);
  const e = pts[n - 1];
  for (let i = 0; i < 3; i++) { const ph = (ex.t * 0.03 + i / 3) % 1; ctx.fillStyle = `rgba(${DLR_SMOKE_RGB},${0.5 * (1 - ph)})`; circle(ctx, e[0] + Math.sin(ph * 5 + i) * 4 * s, e[1] - ph * 14 * s, (2 + ph * 5) * s); ctx.fill(); }
  if (g < 1) dlrDBubbles(ctx, e, 10 * s, 1 - g, seed, ex.t, DLR_C.scaleHi);
}
function dlrDTailSlot(ctx, ex, s) {
  const sl = ex.back;
  if (sl.m > 0 && sl.old === DLR_CAUDA) { ctx.save(); ctx.globalAlpha *= sl.m; dlrDTail(ctx, ex.tailPts, sl.m, s, ex, sl.seed); ctx.restore(); }
  if (sl.form === DLR_CAUDA) dlrDTail(ctx, ex.tailPts, sl.g, s, ex, sl.seed);
}
// o braço da frente: humano, tentáculo ou pinça (e a forma velha derretendo por cima, sumindo)
function dlrDFrontArm(ctx, S, ex, F, s, f) {
  const sl = ex.arm, e = ex.armE || S.eF, h = ex.armH || S.hF, aux = S.P[PX.aux], big = aux > 1.5;
  const human = !sl.form || sl.g < 0.35;
  const formOf = (form, g) => {
    if (form === DLR_TENT) dlrDTentacle(ctx, ex.tentPts, g, s, ex, big);
    else if (form === DLR_PINCA) dlrDPincer(ctx, e, h, g, s, dlrDPincerOpen(F, ex, aux), ex, f, big);
  };
  if (human) dlrDForearm(ctx, e, h, s, { back: false, f });
  if (sl.m > 0 && sl.old) { ctx.save(); ctx.globalAlpha *= sl.m; formOf(sl.old, sl.m); ctx.restore(); }
  if (sl.form) formOf(sl.form, sl.g);
  const p = sl.form && sl.g >= 0.35 ? dlrDMix(e, h, 0.12) : dlrDMix(e, h, 0.42);
  dlrDSleeveTube(ctx, S.sh, e, p, s, false, ex);
  dlrDBell(ctx, ex.sleeve[0], s, false, ex);
  if (human) dlrDHand(ctx, e, h, s, { back: false, claw: clamp(aux, 0, 1), f });
  const glow = ex.glow;
  if (glow > 0.05) dlrDGlow(ctx, sl.form === DLR_TENT && ex.tentPts ? ex.tentPts[ex.tentPts.length - 1] : h, (16 + 22 * glow) * s, glow, DLR_FEVER_RGB);
}
// a pinça abre no preparo, fecha no ativo e estala sozinha na guarda
function dlrDPincerOpen(F, ex, aux) {
  if (F.st === 'attack' && typeof moveOf === 'function') {
    const mv = moveOf(F);
    if (mv) return F.mf < mv.s ? 0.7 : F.mf < mv.s + mv.a ? 0.04 : 0.3;
  }
  const clack = ex.t % 140 < 8 ? 0 : 0.22 + 0.1 * Math.sin(ex.t * 0.05);
  return Math.max(clack, clamp(aux, 0, 1) * 0.6);
}
// o halo de leitura: tinta larga atrás do corpo; no Delírio, a borda violeta
function dlrDHalo(ctx, S, ex, vis) {
  const R = S.R, w = 7 * R.s;
  ctx.save(); ctx.globalAlpha = 0.32 * vis; ctx.strokeStyle = DLR_INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  strokeLine(ctx, [S.sh, S.eB, S.hB], R.lw + w); strokeLine(ctx, [S.hip, S.neck], R.tw + w * 1.8);
  ctx.restore();
  if (ex.del > 0.05 || ex.fever > 0.6) dlrDGlow(ctx, dlrDMix(S.hip, S.neck, 0.5), 90 * R.s, Math.max(ex.del, (ex.fever - 0.6) * 1.2) * 0.6, ex.del > 0.3 ? DLR_VIOLET_RGB : DLR_FEVER_RGB);
}

Object.assign(DLR_DEF.look, {
  attach: dlrLookAttach,
  // atrás do corpo: o halo, as asas, a cauda e o avesso da camisola
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra;
    if (!ex || !ex.F) return;
    const s = S.R.s, fr = dlrDFrame(S), back = dlrDBack(S);
    dlrDHalo(ctx, S, ex, vis);
    ctx.save(); ctx.globalAlpha = vis;
    if (!back) { dlrDWings(ctx, S, fr, ex, ex.back, 1); dlrDTailSlot(ctx, ex, s); }
    dlrDGownLining(ctx, ex);
    ctx.restore();
  },
  // o corpo: o braço de trás, as pernas, a camisola, as mechas atrás do tronco, o tronco, a gola, o termômetro e a cabeça
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, F = ex && ex.F;
    if (!ex || !F) return;
    const s = S.R.s, fr = dlrDFrame(S), f = fr.f, back = dlrDBack(S);
    ctx.save(); ctx.globalAlpha = vis;
    dlrDArm(ctx, S.sh, S.eB, S.hB, s, { back: true, claw: 0, glow: 0, f }, ex, ex.sleeve[1]);
    dlrDLeg(ctx, S, S.kB, S.fB, s, true, ex);
    dlrDLeg(ctx, S, S.kF, S.fF, s, false, ex);
    dlrDGown(ctx, ex, back, s);
    if (!back) ex.hair.forEach((h, k) => dlrDHairLock(ctx, h, s, ex, k));
    dlrDTorso(ctx, S, fr, ex);
    dlrDCollar(ctx, S, fr, ex);
    dlrDNeck(ctx, S, s);
    if (!back) dlrDThermo(ctx, ex, s);
    dlrDHead(ctx, S, ex, back);
    if (back) {
      ex.hair.forEach((h, k) => dlrDHairLock(ctx, h, s, ex, k));
      dlrDWings(ctx, S, fr, ex, ex.back, 1); dlrDTailSlot(ctx, ex, s);
    }
    ctx.restore();
  },
  // na frente: o braço da frente (humano, tentáculo ou pinça) com a manga de sino por cima
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, F = ex && ex.F;
    if (!ex || !F) return;
    const s = S.R.s, f = Math.sign(S.face) || 1;
    ctx.save(); ctx.globalAlpha = vis;
    dlrDFrontArm(ctx, S, ex, F, s, f);
    ctx.restore();
  },
});
