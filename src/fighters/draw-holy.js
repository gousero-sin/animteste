// Holy: o corpo em 2D. Anjo de porcelana: pele de louça com rachaduras escuras, cabelo entalhado em ouro velho, rosto fino de
// estátua com os olhos fechados. SEIS ASAS de penas em lâmina (louça, fio de ouro no gume, contorno grosso de tinta): duas
// fecham sobre os olhos como viseira, duas abertas nas costas, duas cobrem as pernas como saia. Faixa de pano cor de vazio
// atravessada no peito, com o VÃO redondo à mostra, grevas e braçadeiras de ouro, mãos de cinco dedos.
// Ordem: asa de lá, asa de cá (drawBack) → braço de trás, pernas, saia, tronco, vão, cabeça, viseira (drawBody) → braço da
// frente, mão e pena-lâmina (drawFront). Asa em golpe para a frente passa a ser desenhada na frente do tronco.
// As molas das asas estão em draw-holy-rig.js; as rodas e a auréola em 3D, em src/fx/holy-extra.js.
'use strict';

const BH_C = BH_DEF.look.bh;
const BH_NEAR = { a: BH_C.por, b: BH_C.porMid, hi: BH_C.porHi, rim: BH_C.gold, rib: BH_C.goldDeep }, BH_FAR = { a: BH_C.far, b: BH_C.farDeep, hi: '#cfc1a8', rim: '#a37c30', rib: '#5b3d18' };

function bhShape(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function bhSoftPath(ctx, pts) {
  const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(pts[n - 1], pts[0]);
  ctx.beginPath(); ctx.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) { const q = m(pts[i], pts[(i + 1) % n]); ctx.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); }
  ctx.closePath();
}
function bhSoft(ctx, pts, fill, edge, w = 2) {
  bhSoftPath(ctx, pts);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function bhLine(ctx, pts, color, w) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; poly(ctx, pts); ctx.stroke(); }
function bhCurve(ctx, a, c, b, color, w) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]); ctx.stroke(); }
const bhMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
function bhBand(pts, ws) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = ws[i] / 2;
    L.push([pts[i][0] - dy / d * w, pts[i][1] + dx / d * w]); R.push([pts[i][0] + dy / d * w, pts[i][1] - dx / d * w]);
  }
  return { L, R, out: L.concat(R.slice().reverse()) };
}

// ---------- penas ----------
// uma pena em lâmina: raiz estreita, ombro largo, ponta seca. q = de que lado está o gume (o fio de ouro)
function bhFeather(ctx, x, y, a, L, w, q, tone, ink = 2) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, q);
  ctx.beginPath(); ctx.moveTo(0, -w * 0.2);
  ctx.quadraticCurveTo(L * 0.3, -w * 0.66, L * 0.74, -w * 0.46); ctx.lineTo(L, w * 0.06); ctx.lineTo(L * 0.9, w * 0.2);
  ctx.quadraticCurveTo(L * 0.5, w * 0.62, 0, w * 0.24); ctx.closePath();
  ctx.fillStyle = tone.a; ctx.fill();
  // o lado de baixo, na sombra, e o fio de ouro no gume
  ctx.save(); ctx.clip();
  ctx.fillStyle = tone.b; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L * 0.96, w * 0.08); ctx.lineTo(L * 0.8, w); ctx.lineTo(0, w); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = tone.rim; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(L * 0.2, -w * 0.52); ctx.quadraticCurveTo(L * 0.4, -w * 0.62, L * 0.74, -w * 0.46); ctx.lineTo(L, w * 0.06); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = BH_C.ink; ctx.lineWidth = ink; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(0, -w * 0.2); ctx.quadraticCurveTo(L * 0.3, -w * 0.66, L * 0.74, -w * 0.46); ctx.lineTo(L, w * 0.06); ctx.lineTo(L * 0.9, w * 0.2); ctx.quadraticCurveTo(L * 0.5, w * 0.62, 0, w * 0.24); ctx.stroke();
  ctx.strokeStyle = tone.rib; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(L * 0.1, 0); ctx.lineTo(L * 0.86, w * 0.03); ctx.stroke();
  ctx.restore();
}
// asa aberta: braço dobrado, rêmiges em leque, coberteiras e a chapa de ouro do ombro.
// deg = direção do braço no referencial do rosto; side = +1 as penas caem para trás dele, −1 para a frente
function bhWing(ctx, r, f, deg, side, spread, L, tone, drag) {
  const dir = d => { const a = d * DEG; return [Math.cos(a) * f, -Math.sin(a)]; }, ang = d => Math.atan2(-Math.sin(d * DEG), Math.cos(d * DEG) * f);
  const arm = L * 0.36, d0 = dir(deg - side * 20), e = [r[0] + d0[0] * arm * 0.52, r[1] + d0[1] * arm * 0.52], d1 = dir(deg + side * 10), w = [e[0] + d1[0] * arm * 0.62, e[1] + d1[1] * arm * 0.62];
  const at = u => (u < 0.5 ? bhMix(r, e, u * 2) : bhMix(e, w, u * 2 - 1)), q = side * f, N = 8;
  for (let i = N - 1; i >= 0; i--) {
    const u = i / (N - 1), p = at(1 - Math.max(0, u - 0.28) * 1.2), a = deg + side * (-4 + (16 + 118 * spread) * u ** 0.92) - drag * u * 0.6;
    bhFeather(ctx, p[0], p[1], ang(a), L * (0.76 - 0.36 * u * u - (i === 0 ? 0.05 : 0)), 17 - u * 2, q, tone, 2.1);
  }
  for (let i = 4; i >= 0; i--) {
    const u = i / 4, p = at(0.98 - u * 0.72), a = deg + side * (-2 + (24 + 84 * spread) * u) - drag * u * 0.3;
    bhFeather(ctx, p[0], p[1], ang(a), L * (0.36 - 0.07 * u), 13.5, q, tone, 1.8);
  }
  const b = bhBand([r, e, w, bhMix(w, [w[0] + d1[0], w[1] + d1[1]], 7)], [13, 14, 10, 4]);
  bhShape(ctx, b.out, tone.rim, BH_C.ink, 2.2);
  bhLine(ctx, [bhMix(r, e, 0.3), e, bhMix(e, w, 0.7)], tone === BH_NEAR ? BH_C.goldHi : '#c49a4a', 2);
  ctx.fillStyle = tone.a; circle(ctx, e[0], e[1], 4.4); ctx.fill(); ctx.strokeStyle = BH_C.ink; ctx.lineWidth = 1.7; ctx.stroke();
}
// a saia: penas compridas presas no quadril, que seguem as coxas e abrem em roda
function bhSkirt(ctx, S, fr, w, near) {
  const f = fr.f, g = k => Math.atan2((k[0] - S.hip[0]) * f, k[1] - S.hip[1]), kf = g(S.kF), kb = g(S.kB), lo = Math.min(kf, kb), hi = Math.max(kf, kb), tilt = w.v.d * DEG, fl = 0.1 + w.v.ds * 0.52;
  // a de cá cobre o quadril e a perna de trás; a de lá aparece por baixo, à frente
  const a0 = near ? lo - fl : lo + (hi - lo) * 0.3 - fl * 0.2, a1 = near ? lo + (hi - lo) * 0.62 + fl * 0.35 : hi + fl, N = 6, tone = near ? BH_NEAR : BH_FAR;
  for (let row = 0; row < 2; row++) for (let k = 0; k < N - row; k++) {
    // de fora para dentro: a do meio por cima
    const i = near ? k : N - row - 1 - k, u = i / (N - 1 - row), a = lerp(a0, a1, u) + tilt - w.q.d * DEG * 1.6 * (row ? 0.4 : 1), L = (row ? 40 : 76 - Math.abs(u - 0.45) * 18) * (near ? 1 : 0.95), tw = S.R.tw;
    const r = bhAt(S, fr, 5 - row * 0.5, lerp(-tw * 0.66, tw * 0.56, u));
    bhFeather(ctx, r[0], r[1], Math.atan2(Math.cos(a), Math.sin(a) * f), L, row ? 14 : 16.5, (u < 0.5 ? 1 : -1) * f, tone, 2);
  }
}

// ---------- pernas ----------
function bhLeg(ctx, S, knee, foot, back) {
  const f = Math.sign(S.face) || 1, a = back ? BH_C.far : BH_C.por, shade = back ? BH_C.farDeep : BH_C.porMid, ank = bhMix(knee, foot, 0.93);
  const pts = [S.hip, bhMix(S.hip, knee, 0.45), knee, bhMix(knee, ank, 0.36), ank], b = bhBand(pts, [21, 19, 13, 14.5, 8]);
  bhShape(ctx, b.out, a, BH_C.ink, 2.2);
  ctx.save(); poly(ctx, b.out); ctx.closePath(); ctx.clip();
  const sd = f > 0 ? b.L : b.R; bhLine(ctx, sd, shade, 9);
  if (!back) { bhLine(ctx, [bhMix(S.hip, knee, 0.62), bhMix(S.hip, knee, 0.8), [knee[0] + 3 * f, knee[1] - 4]], BH_C.crack, 1.1); }
  ctx.restore();
  // greva de ouro: chapa da canela, joelheira redonda, frisos
  const sh = bhMix(knee, ank, 0.12), s2 = bhMix(knee, ank, 0.96), g = bhBand([sh, bhMix(knee, ank, 0.45), s2], [15.5, 15, 10.5]), gold = back ? BH_FAR.rim : BH_C.gold;
  bhShape(ctx, g.out, gold, BH_C.ink, 2);
  ctx.save(); poly(ctx, g.out); ctx.closePath(); ctx.clip(); bhLine(ctx, f > 0 ? g.L : g.R, back ? BH_FAR.rib : BH_C.goldDeep, 7); if (!back) bhLine(ctx, (f > 0 ? g.R : g.L).map(p => [p[0] - 3.4 * f, p[1]]), BH_C.goldHi, 2);
  for (const u of [0.3, 0.62]) { const p = bhMix(sh, s2, u), dx = s2[0] - sh[0], dy = s2[1] - sh[1], d = Math.hypot(dx, dy) || 1; bhLine(ctx, [[p[0] - dy / d * 9, p[1] + dx / d * 9], [p[0] + dy / d * 9, p[1] - dx / d * 9]], BH_C.ink, 1.2); }
  ctx.restore();
  ctx.fillStyle = gold; circle(ctx, knee[0], knee[1], 7.2); ctx.fill(); ctx.strokeStyle = BH_C.ink; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = back ? BH_FAR.rib : BH_C.iris; ctx.beginPath(); ctx.ellipse(knee[0], knee[1], 3.6, 1.9, 0, 0, TAU); ctx.fill();
  // pé de mármore descalço, com sandália de tira
  const an = Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - Math.PI / 2, tilt = clamp(an * f, -1.9, 1.9) * f;
  ctx.save(); ctx.translate(foot[0], foot[1]); ctx.rotate(tilt); ctx.scale(f, 1);
  bhSoft(ctx, [[-9, -11], [-11, -1], [-8, 4], [4, 4], [18, 5], [24, 1], [21, -5], [10, -9], [4, -13]], a, BH_C.ink, 2.1);
  bhShape(ctx, [[-10, 2], [23, 2], [22, 6.4], [-9, 6.4]], gold, BH_C.ink, 1.6);
  bhLine(ctx, [[2, -10], [10, 2]], gold, 3.4); bhLine(ctx, [[9, -8], [12, 2]], gold, 2.4);
  if (!back) { bhLine(ctx, [[17.6, -3.4], [19, 0.4]], BH_C.crack, 1); bhLine(ctx, [[20.6, -2.6], [21.8, 0.4]], BH_C.crack, 1); }
  ctx.restore();
}

// ---------- panos ----------
function bhTab(ctx, t, back) {
  const P = t.p; if (!P) return;
  const pts = P.map(p => [p[0], p[1]]), b = bhBand(pts, pts.map((_, i) => 13 + i * 1.7));
  bhShape(ctx, b.out, back ? BH_C.clothDeep : BH_C.cloth, BH_C.ink, 2.2);
  ctx.save(); poly(ctx, b.out); ctx.closePath(); ctx.clip();
  bhLine(ctx, b.L.map((p, i) => bhMix(p, b.R[i], 0.24)), back ? BH_C.cloth : BH_C.clothHi, 2.4); bhLine(ctx, b.L.map((p, i) => bhMix(p, b.R[i], 0.66)), BH_C.clothDeep, 3);
  const n = pts.length - 1; bhLine(ctx, [bhMix(b.L[n - 1], b.L[n], 0.6), bhMix(b.R[n - 1], b.R[n], 0.6)], back ? BH_FAR.rim : BH_C.gold, 4);
  ctx.restore();
  bhLine(ctx, [b.L[n], b.R[n]], BH_C.ink, 2.2);
}

// ---------- tronco ----------
const bhHoleAt = (S, fr) => bhAt(S, fr, fr.T * 0.56, S.R.tw * 0.16);
function bhTorso(ctx, S, fr, view) {
  const T = fr.T, tw = S.R.tw, at = (a, b) => bhAt(S, fr, a, b);
  const body = [at(T * 1.04, -tw * 0.42), at(T * 0.92, -tw * 0.86), at(T * 0.68, -tw * 0.9), at(T * 0.34, -tw * 0.56), at(0, -tw * 0.66), at(-7, -tw * 0.3), at(-7, tw * 0.4), at(2, tw * 0.6), at(T * 0.28, tw * 0.5), at(T * 0.5, tw * 0.84), at(T * 0.7, tw * 1.0), at(T * 0.9, tw * 0.72), at(T * 1.04, tw * 0.3)];
  bhSoft(ctx, body, BH_C.por, BH_C.ink, 2.6);
  ctx.save(); bhSoftPath(ctx, body); ctx.clip();
  // volume: costas na sombra, costelas, ventre e a linha do peito entalhada
  bhShape(ctx, [at(T * 1.1, -tw * 1.2), at(T * 1.1, -tw * 0.42), at(T * 0.6, -tw * 0.36), at(T * 0.3, -tw * 0.2), at(-9, -tw * 0.2), at(-9, -tw * 1.2)], BH_C.porMid, null);
  bhCurve(ctx, at(T * 0.44, tw * 0.86), at(T * 0.36, tw * 0.3), at(T * 0.42, -tw * 0.2), BH_C.porDeep, 1.7);
  bhCurve(ctx, at(T * 0.34, tw * 0.5), at(T * 0.28, tw * 0.2), at(T * 0.32, -tw * 0.1), BH_C.porDeep, 1.3);
  bhCurve(ctx, at(T * 0.24, tw * 0.34), at(T * 0.14, tw * 0.24), at(T * 0.06, tw * 0.3), BH_C.porDeep, 1.3);
  // a faixa cor de vazio, atravessada do ombro ao quadril
  const sash = [at(T * 1.1, -tw * 0.62), at(T * 1.1, tw * 0.02), at(T * 0.78, -tw * 0.22), at(T * 0.5, -tw * 0.3), at(T * 0.26, tw * 0.1), at(T * 0.12, tw * 0.7), at(-4, tw * 0.8), at(-4, -tw * 0.9), at(T * 0.4, -tw * 1.0)];
  bhShape(ctx, sash, BH_C.cloth, BH_C.ink, 1.8);
  for (const k of [0.2, 0.44, 0.68]) bhCurve(ctx, at(T * (1 - k * 0.1), -tw * (0.1 + k * 0.7)), at(T * 0.5, -tw * (0.42 + k * 0.5)), at(T * 0.12, tw * (0.4 - k * 1.2)), k === 0.44 ? BH_C.clothHi : BH_C.clothDeep, k === 0.44 ? 2 : 2.4);
  bhLine(ctx, [at(T * 1.1, tw * 0.02), at(T * 0.78, -tw * 0.22), at(T * 0.5, -tw * 0.3), at(T * 0.26, tw * 0.1), at(T * 0.12, tw * 0.7)], BH_C.gold, 3); bhLine(ctx, [at(T * 1.1, tw * 0.06), at(T * 0.78, -tw * 0.18), at(T * 0.5, -tw * 0.26), at(T * 0.27, tw * 0.13)], BH_C.goldHi, 1);
  bhLine(ctx, [at(T * 0.94, tw * 0.42), at(T * 0.82, tw * 0.74)], BH_C.porHi, 3);
  // rachaduras que saem do vão
  const c = bhHoleAt(S, fr), cr = (a, l, k) => { const p = [c[0] + Math.cos(a) * 9, c[1] + Math.sin(a) * 9], q = [c[0] + Math.cos(a + k) * (9 + l * 0.5), c[1] + Math.sin(a + k) * (9 + l * 0.5)], e = [c[0] + Math.cos(a - k * 0.4) * (9 + l), c[1] + Math.sin(a - k * 0.4) * (9 + l)]; bhLine(ctx, [p, q, e], BH_C.crack, 1.3); };
  for (const [a, l, k] of [[-1.2, 15, 0.3], [-0.3, 9, -0.4], [0.9, 13, 0.3], [2.1, 10, -0.3]]) cr(fr.f > 0 ? a : Math.PI - a, l, k);
  ctx.restore();
  // cinto de ouro com um olho fechado no fecho
  const bl = bhBand([at(3, -tw * 0.74), at(1, 0), at(3, tw * 0.68)], [8.4, 9.4, 8.4]);
  bhShape(ctx, bl.out, BH_C.gold, BH_C.ink, 2); bhLine(ctx, [at(5, -tw * 0.6), at(3.4, 0), at(5, tw * 0.56)], BH_C.goldHi, 1.4);
  const bk = at(1.5, tw * 0.28); ctx.fillStyle = BH_C.goldDeep; ctx.beginPath(); ctx.ellipse(bk[0], bk[1], 6.6, 5, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = BH_C.ink; ctx.lineWidth = 1.6; ctx.stroke(); bhCurve(ctx, [bk[0] - 4, bk[1]], [bk[0], bk[1] + 3], [bk[0] + 4, bk[1]], BH_C.goldHi, 1.4);
  bhHole(ctx, S, fr, view);
}
// o vão: borda de louça quebrada, preto de verdade, o anel de luz que cai para dentro
function bhHole(ctx, S, fr, view) {
  const c = bhHoleAt(S, fr), t = (view.t || 0) * 0.05, g = S.P[PX.glow] || 0, r = 9.4 + g * 1.6, fa = fr.fa, a = Math.atan2(fr.uy, fr.ux) + Math.PI / 2;
  ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(a); ctx.scale(fa, 1);
  ctx.fillStyle = BH_C.ink; ctx.beginPath();
  for (let i = 0; i <= 12; i++) { const q = i / 12 * TAU, k = r + 3.4 + (i % 3 === 1 ? 1.7 : i % 2 ? 0.4 : 0); ctx.lineTo(Math.cos(q) * k, Math.sin(q) * k); }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = BH_C.porDeep; circle(ctx, 0, 0, r + 1.9); ctx.fill();
  ctx.fillStyle = BH_C.void; circle(ctx, 0, 0, r); ctx.fill();
  ctx.lineCap = 'round';
  for (const [k, w, col, l] of [[0.84, 2.3, BH_C.disk, 2.2], [0.62, 1.5, BH_C.diskHi, 1.5], [0.4, 1, BH_C.disk, 2.6]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(0, 0, r * k, r * k, 0, t / k, t / k + l); ctx.stroke(); }
  ctx.restore();
}

// ---------- braços, mãos e pena ----------
// kind 0 aberta, 1 segurando a pena-lâmina, 3 bênção (indicador e médio erguidos)
function bhHand(ctx, e, h, f, kind, back) {
  const skin = back ? BH_C.far : BH_C.por, an = Math.atan2(h[1] - e[1], h[0] - e[0]), sg = Math.cos(an) * f >= 0 ? f : -f;
  ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(an); ctx.scale(1, sg);
  const finger = (pts, w) => { bhLine(ctx, pts, BH_C.ink, w + 2.7); bhLine(ctx, pts, skin, w); };
  const set = kind === 1 ? [[[4, -3.4], [10, -4], [10.6, 0.6]], [[5, -1], [11.4, -1], [11, 3.4]], [[5, 1.6], [10.6, 2.2], [9.2, 6]], [[4, 4], [8.4, 5], [6.6, 8]]]
    : kind === 3 ? [[[4, -3.4], [11, -5.2], [18.5, -6]], [[5, -1], [12, -1.8], [20, -2]], [[5, 1.6], [10, 2.8], [8.4, 6.2]], [[4, 4], [8, 5.6], [6, 8.4]]]
      : [[[4, -3.8], [10.4, -6.2], [16, -6.4]], [[5, -1.2], [12.4, -2.2], [18.6, -1.4]], [[5, 1.6], [12, 1.8], [17.4, 3]], [[4, 4], [9.8, 5.6], [13.8, 7.6]]];
  if (kind === 1) bhBlade(ctx, back);
  for (const c of set) finger(c, 3.3);
  bhSoft(ctx, [[-5, -5.2], [4, -6.2], [8, -3], [8, 4], [3, 6.6], [-5, 4.8]], skin, BH_C.ink, 1.9);
  finger(kind === 1 ? [[1, -4.6], [6, -7.4], [10.6, -4.2]] : [[0, -4.6], [4, -9.4], [8.6, -11.4]], 3.3);
  ctx.fillStyle = skin; circle(ctx, 2.2, 0, 4); ctx.fill();
  if (!back) { bhLine(ctx, [[-1, 1.8], [3, 0.6], [5, 2.6]], BH_C.crack, 1); bhLine(ctx, [[-1, -3], [4, -3.8]], BH_C.porHi, 1.3); }
  ctx.restore();
}
// a pena-lâmina que sai do pulso: comprida, com o gume de ouro
function bhBlade(ctx, back) {
  const tone = back ? BH_FAR : BH_NEAR;
  bhFeather(ctx, 2, 1, 0.05, 62, 15, 1, tone, 2.2);
  bhFeather(ctx, -4, -4, -0.2, 26, 10, 1, tone, 1.7); bhFeather(ctx, -4, 5, 0.26, 24, 10, -1, tone, 1.7);
}
function bhArm(ctx, S, e, h, kind, back) {
  const f = Math.sign(S.face) || 1, sh = S.sh, a = back ? BH_C.far : BH_C.por, sd = back ? BH_C.farDeep : BH_C.porMid;
  const u = bhBand([bhMix(sh, e, -0.06), bhMix(sh, e, 0.4), e], [16, 15, 11.5]), l = bhBand([e, bhMix(e, h, 0.4), h], [12, 12.6, 7.6]);
  bhShape(ctx, u.out, a, BH_C.ink, 2.2); bhShape(ctx, l.out, a, BH_C.ink, 2.2);
  ctx.save(); poly(ctx, u.out); ctx.closePath(); ctx.clip(); bhLine(ctx, f > 0 ? u.L : u.R, sd, 6); ctx.restore();
  ctx.fillStyle = a; circle(ctx, e[0], e[1], 5); ctx.fill();
  if (!back) bhLine(ctx, [bhMix(sh, e, 0.62), [bhMix(sh, e, 0.72)[0] + 3, bhMix(sh, e, 0.72)[1] - 2], bhMix(sh, e, 0.9)], BH_C.crack, 1.1);
  bhHand(ctx, e, h, f, kind, back);
  // braçadeira de ouro com três penas curtas
  const g0 = bhMix(e, h, 0.3), g1 = bhMix(e, h, 0.86), g = bhBand([g0, bhMix(e, h, 0.55), g1], [14.5, 14, 10.4]), gold = back ? BH_FAR.rim : BH_C.gold, an = Math.atan2(h[1] - e[1], h[0] - e[0]);
  for (const k of [2, 1, 0]) { const p = bhMix(g0, g1, 0.12 + k * 0.3); bhFeather(ctx, p[0], p[1], an + Math.PI - 0.5 * (Math.cos(an) * f >= 0 ? f : -f) * -1, 17 - k * 2, 8, 1, back ? BH_FAR : BH_NEAR, 1.5); }
  bhShape(ctx, g.out, gold, BH_C.ink, 2);
  bhLine(ctx, [bhMix(g.R[0], g.L[0], 0.3), bhMix(g.R[2], g.L[2], 0.3)], back ? '#c49a4a' : BH_C.goldHi, 1.7); bhLine(ctx, [g.L[1], g.R[1]], BH_C.ink, 1.2);
  // ombreira: chapa redonda de louça e ouro
  const c = bhMix(sh, e, 0.05);
  // três penas curtas descem pelo braço, presas por uma concha de ouro
  const da = Math.atan2(e[1] - sh[1], e[0] - sh[0]), tn = back ? BH_FAR : BH_NEAR;
  for (const [k, L] of [[-0.5, 17], [0.5, 17], [0, 21]]) bhFeather(ctx, c[0], c[1], da + k, L, 11, k < 0 ? 1 : -1, tn, 1.7);
  ctx.fillStyle = gold; circle(ctx, c[0], c[1], 7); ctx.fill(); ctx.strokeStyle = BH_C.ink; ctx.lineWidth = 2; ctx.stroke();
  bhCurve(ctx, [c[0] - 4, c[1] + 0.5], [c[0], c[1] + 3.4], [c[0] + 4, c[1] + 0.5], back ? BH_FAR.rib : BH_C.goldDeep, 1.5);
  if (!back) bhCurve(ctx, [c[0] - 4, c[1] - 2], [c[0] - 0.5, c[1] - 5.6], [c[0] + 3.6, c[1] - 2.6], BH_C.goldHi, 1.6);
}

// ---------- cabeça ----------
const BH_PAIN = new Set(['hitstun', 'juggle', 'gbreak', 'cineVictim', 'ko', 'koDown', 'down', 'parried', 'knockdown']);
function bhMood(view) {
  const F = view.extra && view.extra.F, st = F ? F.st : 'idle';
  if (st === 'ko' || st === 'koDown' || st === 'down') return 'out';
  if (BH_PAIN.has(st)) return 'pain';
  if (F && st === 'attack' && F.mv) { const m = moveOf(F); if (m && F.mf >= m.s - 2 && F.mf <= m.s + m.a + 4) return m.big || m.super || m.special || (m.hits || []).some(h => h.big) ? 'wrath' : 'cut'; }
  return st === 'cine' ? 'wrath' : 'calm';
}
function bhHead(ctx, S, view) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.72, Math.abs(S.face)), hr = S.R.hr, ex = view.extra, mood = bhMood(view), open = ex ? ex.open : 0;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1]; const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f, INK = BH_C.ink, lw = v => v / hr;
  const nk = bhBand([bhMix(S.neck, S.head, -0.26), bhMix(S.neck, S.head, 0.55)], [14, 11]);
  bhShape(ctx, nk.out, BH_C.porMid, INK, 2); bhLine(ctx, [bhMix(nk.L[0], nk.R[0], 0.1), bhMix(nk.L[0], nk.R[0], 0.9)], BH_C.gold, 3.4);
  ctx.fillStyle = BH_C.goldDeep; circle(ctx, S.head[0], S.head[1], hr); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.save(); ctx.transform(nx * fa * hr, ny * fa * hr, -ux * hr, -uy * hr, S.head[0], S.head[1]);
  // cabelo entalhado: a massa da nuca, em mechas de estátua
  bhSoft(ctx, [[0.3, -1.12], [-0.4, -1.2], [-0.98, -0.8], [-1.22, -0.1], [-1.12, 0.62], [-1.3, 1.12], [-0.86, 1.06], [-0.62, 1.3], [-0.36, 0.92], [0.02, 0.5], [0.2, -0.4]], BH_C.gold, INK, lw(2.6));
  // rosto de perfil: testa alta e reta, nariz fino, lábio curto, queixo delicado
  const jaw = mood === 'wrath' ? 0.1 : mood === 'pain' ? 0.07 : 0;
  const face = [[-0.42, -0.86], [0.34, -1.0], [0.76, -0.74], [0.86, -0.34], [0.84, -0.12], [1.02, 0.12], [1.22, 0.36], [1.0, 0.44], [0.93, 0.5], [1.03, 0.6], [0.96, 0.68], [1.01, 0.78 + jaw], [0.9, 0.88 + jaw], [0.88, 1.08 + jaw], [0.6, 1.2 + jaw], [0.16, 0.98 + jaw * 0.6], [-0.28, 0.62], [-0.5, 0]];
  bhSoft(ctx, face, BH_C.por, INK, lw(2.5));
  ctx.save(); bhSoftPath(ctx, face); ctx.clip();
  bhShape(ctx, [[-0.5, 0.2], [0.06, 0.62], [0.42, 0.98 + jaw], [0.74, 1.06 + jaw], [0.6, 1.4], [-0.7, 1.3]], BH_C.porMid, null);
  bhSoft(ctx, [[0.46, -0.24], [0.8, -0.28], [0.86, -0.04], [0.6, 0.06]], BH_C.porMid, null);
  bhShape(ctx, [[0.9, 0.42], [1.2, 0.38], [1.0, 0.52]], BH_C.porMid, null);
  bhLine(ctx, [[0.44, -0.72], [0.62, -0.62]], BH_C.porHi, lw(3.6)); bhLine(ctx, [[0.42, 0.26], [0.6, 0.34]], BH_C.porHi, lw(3));
  // as rachaduras: uma desce da testa pela face, com uma lasca faltando que mostra o vazio
  bhLine(ctx, [[0.16, -0.92], [0.3, -0.62], [0.2, -0.36], [0.36, -0.14], [0.26, 0.16], [0.44, 0.44], [0.32, 0.72], [0.46, 1.0]], BH_C.crack, lw(1.8));
  bhLine(ctx, [[0.2, -0.36], [0.02, -0.26]], BH_C.crack, lw(1.2)); bhLine(ctx, [[0.44, 0.44], [0.62, 0.5]], BH_C.crack, lw(1.2)); bhLine(ctx, [[0.26, 0.16], [0.06, 0.26]], BH_C.crack, lw(1.2));
  bhShape(ctx, [[0.26, 0.14], [0.42, 0.24], [0.4, 0.46], [0.22, 0.4]], BH_C.void, BH_C.gold, lw(1.3));
  ctx.restore();
  bhLine(ctx, [[0.98, 0.34], [1.05, 0.38]], INK, lw(1.3));
  // olho
  const O = open;
  if (mood === 'out') { bhCurve(ctx, [0.5, -0.02], [0.66, -0.1], [0.84, -0.02], INK, lw(2.4)); } else if (O > 0.25 && mood !== 'pain') {
    const h = 0.17 * O;
    ctx.fillStyle = BH_C.void; ctx.beginPath(); ctx.moveTo(0.46, -0.04); ctx.quadraticCurveTo(0.64, -0.06 - h * 1.7, 0.88, -0.1); ctx.quadraticCurveTo(0.72, -0.02 + h, 0.46, -0.04); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw(2.2); ctx.stroke();
    ctx.fillStyle = BH_C.iris; ctx.beginPath(); ctx.ellipse(0.7, -0.07, 0.1, 0.13 * O, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; circle(ctx, 0.71, -0.08, 0.05); ctx.fill();
  } else {
    // fechado: pálpebra grande de estátua, cílio longo
    bhCurve(ctx, [0.44, -0.06], [0.64, mood === 'pain' ? -0.06 : 0.1], [0.88, -0.08], INK, lw(2.5)); bhLine(ctx, [[0.48, 0], [0.38, 0.06]], INK, lw(1.7)); bhLine(ctx, [[0.58, 0.03], [0.52, 0.12]], INK, lw(1.5));
    bhCurve(ctx, [0.48, -0.2], [0.66, -0.26], [0.84, -0.2], BH_C.porDeep, lw(1.5));
  }
  const brow = mood === 'wrath' || mood === 'cut' ? [[0.4, -0.42], [0.62, -0.38], [0.86, -0.24]] : mood === 'pain' ? [[0.4, -0.32], [0.62, -0.42], [0.84, -0.44]] : [[0.38, -0.36], [0.6, -0.46], [0.86, -0.34]];
  bhLine(ctx, brow, BH_C.goldDeep, lw(2.8));
  // boca
  if (mood === 'wrath' || mood === 'pain') bhSoft(ctx, [[1.0, 0.63], [0.78, 0.62], [0.7, 0.7], [0.82, 0.82 + jaw * 0.5], [0.98, 0.78 + jaw * 0.6]], BH_C.void, INK, lw(1.6));
  else bhLine(ctx, [[0.98, 0.69], [0.84, 0.7], [0.74, 0.66]], INK, lw(1.8));
  bhLine(ctx, [[0.88, 0.94 + jaw], [0.78, 0.92 + jaw]], BH_C.porDeep, lw(1.4));
  // franja e mechas da frente, orelha
  bhSoft(ctx, [[0.66, -0.98], [0.62, -0.72], [0.3, -0.6], [0.1, -0.3], [0.16, 0.06], [0.0, 0.42], [0.06, 0.84], [-0.24, 1.0], [-0.42, 0.6], [-0.74, 0.3], [-0.9, -0.3], [-0.62, -0.96], [0.1, -1.24]], BH_C.gold, INK, lw(2.4));
  for (const [a, c, b] of [[[0.46, -0.92], [-0.1, -0.86], [-0.34, -0.3]], [[0.18, -0.6], [-0.22, -0.4], [-0.3, 0.3]], [[-0.2, -1.04], [-0.76, -0.6], [-0.66, 0.1]], [[-0.02, 0], [-0.2, 0.3], [-0.12, 0.76]]]) bhCurve(ctx, a, c, b, BH_C.goldDeep, lw(1.9));
  for (const [a, c, b] of [[[0.34, -1.0], [-0.24, -0.98], [-0.5, -0.5]], [[0.06, -0.42], [-0.1, -0.2], [-0.12, 0.22]]]) bhCurve(ctx, a, c, b, BH_C.goldHi, lw(2.3));
  // diadema fino com uma gota de azul
  bhCurve(ctx, [0.74, -0.8], [0.1, -0.72], [-0.62, -0.62], INK, lw(4.4)); bhCurve(ctx, [0.74, -0.8], [0.1, -0.72], [-0.62, -0.62], BH_C.goldHi, lw(2.2));
  ctx.restore();
}
// as asas do rosto: raiz atrás da orelha; fechadas, as penas deitam sobre os olhos; abertas, sobem como crista
function bhHood(ctx, S, w, near) {
  const f = Math.sign(S.face) || 1, hr = S.R.hr, u = w.v.u, tone = near ? BH_NEAR : BH_FAR;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1]; const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f, P = (x, y) => [S.head[0] + (nx * x - ux * y) * hr, S.head[1] + (ny * x - uy * y) * hr], r = near ? P(-0.5, 0.02) : P(-0.2, -0.3);
  const base = Math.atan2(ny, nx), n = 5;
  for (let i = n - 1; i >= 0; i--) {
    const k = i / (n - 1), shut = -0.06 - k * 0.98, op = -2.0 - k * 0.8, a = lerp(op, shut, clamp(u, 0, 1)) - w.q.u * (1 + k) * 1.6 + (near ? 0 : -0.12);
    const L = hr * (near ? lerp(2.1, 1.66, u) : 1.8) * (1 - k * 0.12) * (i === 0 ? 0.95 : 1);
    bhFeather(ctx, r[0], r[1], base + a * f, L, hr * 0.62, f, tone, 2);
  }
  if (!near) return;
  ctx.fillStyle = BH_C.gold; circle(ctx, r[0], r[1], hr * 0.27); ctx.fill(); ctx.strokeStyle = BH_C.ink; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = BH_C.goldHi; circle(ctx, r[0] - 1.4, r[1] - 1.6, hr * 0.09); ctx.fill();
}

const bhGone = view => { const F = view.extra && view.extra.F; return F && F.st === 'attack' && F.mv === 'KCB' && F.mf >= 15 && F.mf < 39 ? clamp(F.mf < 25 ? 1 - (F.mf - 15) / 4 : (F.mf - 34) / 4, 0, 1) : 1; };
// some dentro do próprio vão (Eclipse)
function bhShrink(ctx, S, fr, k) { if (k >= 1) return; const c = bhHoleAt(S, fr); ctx.translate(c[0], c[1]); ctx.scale(Math.max(0.001, k), Math.max(0.001, k)); ctx.translate(-c[0], -c[1]); }

Object.assign(BH_DEF.look, {
  attach: bhLookAttach,
  drawBack(ctx, S, view) {
    const ex = view.extra; if (!ex) return;
    const fr = bhFrameOf(S), w = ex.w, r = bhAt(S, fr, fr.T * 0.86, -S.R.tw * 0.5), r2 = bhAt(S, fr, fr.T * 0.86, S.R.tw * 0.1);
    ctx.save(); bhShrink(ctx, S, fr, bhGone(view));
    if (typeof bhWheels2D === 'function') bhWheels2D(ctx, S, view, false);
    bhWing(ctx, r2, fr.f, w.v.f, -1, w.v.s * 0.9, 118 * w.v.l, BH_FAR, -w.q.f);
    if (w.v.b >= 72) bhWing(ctx, r, fr.f, w.v.b, 1, w.v.s, 140 * w.v.l, BH_NEAR, w.q.b);
    bhTab(ctx, ex.tabs[1], true);
    bhSkirt(ctx, S, fr, w, false);
    ctx.restore();
  },
  drawBody(ctx, S, view) {
    const ex = view.extra, fr = bhFrameOf(S), aux = S.P[PX.aux], w = ex && ex.w;
    ctx.save(); bhShrink(ctx, S, fr, bhGone(view));
    bhArm(ctx, S, S.eB, S.hB, aux > 1.5 && aux < 2.5 ? 1 : 0, true);
    bhLeg(ctx, S, S.kB, S.fB, true);
    if (ex) bhTab(ctx, ex.tabs[0], false);
    bhLeg(ctx, S, S.kF, S.fF, false);
    if (w) bhSkirt(ctx, S, fr, w, true);
    if (w) bhHood(ctx, S, w, false);
    bhTorso(ctx, S, fr, view);
    bhHead(ctx, S, view);
    if (w) { bhHood(ctx, S, w, true); if (w.v.b < 72) bhWing(ctx, bhAt(S, fr, fr.T * 0.84, -S.R.tw * 0.2), fr.f, w.v.b, -1, w.v.s, 140 * w.v.l, BH_NEAR, -w.q.b); }
    ctx.restore();
  },
  drawFront(ctx, S, view) {
    const aux = S.P[PX.aux], fr = bhFrameOf(S);
    ctx.save(); bhShrink(ctx, S, fr, bhGone(view));
    bhArm(ctx, S, S.eF, S.hF, aux > 2.5 ? 3 : aux > 0.5 ? 1 : 0, false);
    if (typeof bhWheels2D === 'function') bhWheels2D(ctx, S, view, true);
    ctx.restore();
  },
});
