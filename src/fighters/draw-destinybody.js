// Desenho de Destiny (parte 2): o corpo por cima do esqueleto (pernas com caneleira de ouro, saiote plissado com avental, túnica,
// colar largo de contas, ombreiras em asa, braços com braçadeira e luva), as formas do feitiço na mão, as fitas do cinto
// e a balança. Também liga o desenho ao lutador (`look.attach`, `look.draw*`) e monta a HUD das ankhs e dos stacks.
'use strict';

const dtnMid = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
function dtnOff(a, b, t, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  return [lerp(a[0], b[0], t) - dy / L * w, lerp(a[1], b[1], t) + dx / L * w];
}
function dtnBodyFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;
  return { f, fa, ux, uy, L, nx: -uy * f, ny: ux * f };
}

// ---------- pernas ----------
function drawDtnLeg(ctx, hip, k, ft, s, pal, back, f) {
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const leg = back ? pal.legLo : pal.leg;
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 17 * s; poly(ctx, [hip, k]); ctx.stroke();
  ctx.strokeStyle = leg; ctx.lineWidth = 15 * s; poly(ctx, [hip, k]); ctx.stroke();
  ctx.strokeStyle = leg; ctx.lineWidth = 13 * s; poly(ctx, [k, ft]); ctx.stroke();
  if (!back) { ctx.strokeStyle = pal.legHi; ctx.lineWidth = 2.2 * s; poly(ctx, [dtnOff(hip, k, 0.15, -4.5 * s), dtnOff(hip, k, 0.9, -4.5 * s)]); ctx.stroke(); }
  // caneleira de ouro, com duas faixas e uma ankh gravada
  const A = dtnOff(k, ft, 0.1, -8 * s), B = dtnOff(k, ft, 0.92, -6.4 * s), C = dtnOff(k, ft, 0.92, 6.4 * s), D = dtnOff(k, ft, 0.1, 8 * s);
  const g = ctx.createLinearGradient(A[0], A[1], D[0], D[1]);
  g.addColorStop(0, back ? pal.metalLo : pal.metalHi); g.addColorStop(0.55, back ? pal.metalLo : pal.metal); g.addColorStop(1, pal.metalLo);
  ctx.fillStyle = g; ctx.strokeStyle = pal.line; ctx.lineWidth = 1.5;
  poly(ctx, [A, B, C, D]); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = pal.stripe; ctx.lineWidth = 2.6 * s;
  for (const t of [0.26, 0.8]) { poly(ctx, [dtnOff(k, ft, t, -7 * s), dtnOff(k, ft, t, 7 * s)]); ctx.stroke(); }
  if (!back) { const q = dtnMid(k, ft, 0.53); drawDtnAnkh(ctx, q[0], q[1], 5.5 * s, Math.atan2(ft[1] - k[1], ft[0] - k[0]) - Math.PI / 2, pal.stripe, pal.line); }
  // a joelheira
  ctx.fillStyle = back ? pal.metalLo : pal.metal; ctx.strokeStyle = pal.line; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(k[0], k[1], 7.6 * s, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = pal.metalHi; ctx.beginPath(); ctx.arc(k[0] - 1.6 * s, k[1] - 1.8 * s, 2.6 * s, 0, TAU); ctx.fill();
  // a sandália: ponta curva e sola grossa
  const dir = Math.abs(ft[0] - k[0]) > 40 * s ? Math.sign(ft[0] - k[0]) : f;
  const toe = [ft[0] + dir * 18 * s, ft[1] + 2 * s], heel = [ft[0] - dir * 8 * s, ft[1] + 3 * s];
  ctx.fillStyle = back ? pal.metalLo : pal.metal; ctx.strokeStyle = pal.line; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(heel[0], heel[1]); ctx.lineTo(ft[0] - dir * 7 * s, ft[1] - 8 * s); ctx.quadraticCurveTo(ft[0] + dir * 8 * s, ft[1] - 9 * s, toe[0] + dir * 3 * s, toe[1] - 7 * s); ctx.lineTo(toe[0], toe[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// ---------- saiote e cinto ----------
function drawDtnKilt(ctx, S, pal, t) {
  const F = dtnBodyFrame(S), s = S.R.s, tw = S.R.tw, hip = S.hip;
  const top = [hip[0] + F.ux * 10 * s, hip[1] + F.uy * 10 * s], kL = dtnMid(hip, S.kF, 0.72), kR = dtnMid(hip, S.kB, 0.72);
  const hwT = tw * 0.84 * Math.max(0.5, F.fa);
  const a = [top[0] + F.nx * hwT, top[1] + F.ny * hwT], b = [top[0] - F.nx * hwT, top[1] - F.ny * hwT];
  const pts = [a, [kL[0] + F.f * 10 * s, kL[1]], [(kL[0] + kR[0]) / 2, Math.max(kL[1], kR[1]) + 5 * s], [kR[0] - F.f * 10 * s, kR[1]], b];
  ctx.save();
  ctx.lineJoin = 'round';
  const g = ctx.createLinearGradient(top[0], top[1], (kL[0] + kR[0]) / 2, kL[1]);
  g.addColorStop(0, pal.kilt); g.addColorStop(1, pal.kiltLo);
  ctx.fillStyle = g; ctx.strokeStyle = pal.line; ctx.lineWidth = 1.6;
  poly(ctx, pts); ctx.closePath(); ctx.fill(); ctx.stroke();
  // as pregas
  ctx.strokeStyle = pal.metalLo; ctx.lineWidth = 1;
  for (let i = 1; i < 8; i++) {
    const u = i / 8, p0 = dtnMid(a, b, u), p1 = u < 0.5 ? dtnMid(pts[1], pts[2], u * 2) : dtnMid(pts[2], pts[3], (u - 0.5) * 2);
    poly(ctx, [p0, p1]); ctx.stroke();
  }
  // o avental da frente: tira de ouro com listras, balançando um pouco
  const aw = 8.5 * s, ap0 = [top[0] + F.nx * 6 * s, top[1] + F.ny * 6 * s], sway = Math.sin(t * 2.2) * 2 * s;
  const ap1 = [dtnMid(kL, kR, 0.24)[0] + F.f * 8 * s + sway, Math.max(kL[1], kR[1]) + 9 * s];
  const q = [dtnOff(ap0, ap1, 0, -aw * 0.8), dtnOff(ap0, ap1, 1, -aw * 1.15), dtnOff(ap0, ap1, 1, aw * 1.15), dtnOff(ap0, ap1, 0, aw * 0.8)];
  ctx.fillStyle = pal.metal; ctx.strokeStyle = pal.line; ctx.lineWidth = 1.5;
  poly(ctx, q); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = pal.stripe; ctx.lineWidth = 2.4 * s;
  for (const u of [0.28, 0.5, 0.72, 0.92]) { poly(ctx, [dtnOff(ap0, ap1, u, -aw), dtnOff(ap0, ap1, u, aw)]); ctx.stroke(); }
  // o cinto, largo, com o escaravelho no meio
  ctx.lineCap = 'butt';
  ctx.strokeStyle = pal.line; ctx.lineWidth = 12 * s; poly(ctx, [a, b]); ctx.stroke();
  ctx.strokeStyle = pal.metal; ctx.lineWidth = 9.5 * s; poly(ctx, [a, b]); ctx.stroke();
  ctx.strokeStyle = pal.stripe; ctx.lineWidth = 2.4 * s; poly(ctx, [a, b]); ctx.stroke();
  const c = [top[0] + F.nx * 5 * s, top[1] + F.ny * 5 * s];
  ctx.fillStyle = pal.stripeHi; ctx.strokeStyle = pal.line; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(c[0], c[1], 7.5 * s, 6 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = pal.metalHi; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(c[0], c[1] - 5 * s); ctx.lineTo(c[0], c[1] + 5 * s); ctx.stroke();
  ctx.restore();
}

// ---------- túnica, colar e ombreiras ----------
function drawDtnTorso(ctx, S, pal, heat, t) {
  const F = dtnBodyFrame(S), s = S.R.s, hip = S.hip, neck = S.neck, w = S.R.tw * 0.82 * Math.max(0.55, F.fa);
  const low = [hip[0] + F.ux * 10 * s, hip[1] + F.uy * 10 * s], up = [neck[0] - F.ux * 2 * s, neck[1] - F.uy * 2 * s];
  const pts = [[low[0] + F.nx * w * 0.96, low[1] + F.ny * w * 0.96], [lerp(low[0], up[0], 0.6) + F.nx * w * 1.08, lerp(low[1], up[1], 0.6) + F.ny * w * 1.08], [up[0] + F.nx * w * 0.95, up[1] + F.ny * w * 0.95], [up[0] - F.nx * w * 1.05, up[1] - F.ny * w * 1.05], [low[0] - F.nx * w, low[1] - F.ny * w]];
  ctx.save();
  ctx.lineJoin = 'round';
  const a = pts[1], b = pts[3], g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
  g.addColorStop(0, pal.tunicHi); g.addColorStop(0.5, pal.tunic); g.addColorStop(1, pal.tunicLo);
  ctx.fillStyle = g; ctx.strokeStyle = pal.line; ctx.lineWidth = 1.8;
  poly(ctx, pts); ctx.closePath(); ctx.fill(); ctx.stroke();
  // a ankh do peito, que acende com o feitiço
  const c = dtnMid(low, up, 0.44), rot = Math.atan2(F.uy, F.ux) + Math.PI / 2, shine = 0.6 + heat * 0.4;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], 30 * s);
  gl.addColorStop(0, `rgba(${pal.rgb},${0.18 + heat * 0.3})`); gl.addColorStop(1, `rgba(${pal.rgb},0)`);
  ctx.fillStyle = gl; circle(ctx, c[0], c[1], 30 * s); ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 0.75 + shine * 0.25;
  drawDtnAnkhPal(ctx, c[0] + F.nx * 2 * s, c[1] + F.ny * 2 * s, 14 * s, rot, pal);
  ctx.globalAlpha = 1;
  // o colar largo: arcos de contas sobre o peito
  const nk = [neck[0] - F.ux * 4 * s, neck[1] - F.uy * 4 * s], ang = Math.atan2(F.uy, F.ux), start = ang + Math.PI / 2 + 0.05, end = ang - Math.PI / 2 - 0.05 + TAU;
  const rings = [[23, 6.5, pal.line], [22.4, 4.8, pal.metal], [17, 4.6, pal.stripeHi], [12, 4.4, pal.metalHi]];
  ctx.lineCap = 'butt';
  for (const [r, lw, col] of rings) { ctx.strokeStyle = col; ctx.lineWidth = lw * s; ctx.beginPath(); ctx.arc(nk[0], nk[1], r * s, start, end); ctx.stroke(); }
  ctx.fillStyle = pal.line;
  for (let i = 0; i <= 12; i++) {
    const u = start + (end - start) * (i / 12);
    ctx.beginPath(); ctx.arc(nk[0] + Math.cos(u) * 22.4 * s, nk[1] + Math.sin(u) * 22.4 * s, 0.9 * s, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(nk[0] + Math.cos(u) * 17 * s, nk[1] + Math.sin(u) * 17 * s, 0.7 * s, 0, TAU); ctx.fill();
  }
  ctx.restore();
  void t;
}
// a ombreira: três lâminas curtas de ouro que descem pelo braço, sem cobrir o peito
function drawDtnPauldron(ctx, sh, e, s, pal, back) {
  const a = Math.atan2(e[1] - sh[1], e[0] - sh[0]);
  ctx.save();
  ctx.translate(sh[0], sh[1]); ctx.rotate(a);
  ctx.lineJoin = 'round'; ctx.strokeStyle = pal.line; ctx.lineWidth = 1.3;
  for (let i = 2; i >= 0; i--) {
    const L = (24 - i * 5) * s, W = (10 - i * 0.9) * s;
    ctx.fillStyle = i === 2 ? pal.metalLo : i === 1 ? (back ? pal.metalLo : pal.metal) : (back ? pal.metal : pal.metal);
    ctx.beginPath(); ctx.moveTo(-5 * s, -W); ctx.quadraticCurveTo(L * 0.7, -W * 1.05, L, -W * 0.1); ctx.quadraticCurveTo(L * 0.9, W * 0.9, L * 0.3, W * 0.9); ctx.lineTo(-5 * s, W * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = pal.stripeHi;
  ctx.beginPath(); ctx.arc(0, 0, 2.6 * s, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// ---------- braços ----------
function drawDtnArm(ctx, sh, e, h, s, pal, heat, back) {
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const sleeve = back ? pal.tunicLo : pal.tunic;
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 14.5 * s; poly(ctx, [sh, e]); ctx.stroke();
  ctx.strokeStyle = sleeve; ctx.lineWidth = 13 * s; poly(ctx, [sh, e]); ctx.stroke();
  ctx.strokeStyle = back ? pal.legLo : pal.leg; ctx.lineWidth = 11 * s; poly(ctx, [e, h]); ctx.stroke();
  // a braçadeira de ouro com listras
  const A = dtnOff(e, h, 0.14, -7.4 * s), B = dtnOff(e, h, 0.86, -5.8 * s), C = dtnOff(e, h, 0.86, 5.8 * s), D = dtnOff(e, h, 0.14, 7.4 * s);
  const g = ctx.createLinearGradient(A[0], A[1], D[0], D[1]);
  g.addColorStop(0, back ? pal.metalLo : pal.metalHi); g.addColorStop(0.6, back ? pal.metalLo : pal.metal); g.addColorStop(1, pal.metalLo);
  ctx.fillStyle = g; ctx.strokeStyle = pal.line; ctx.lineWidth = 1.3;
  poly(ctx, [A, B, C, D]); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = pal.stripe; ctx.lineWidth = 2.2 * s;
  for (const t of [0.3, 0.5, 0.7]) { poly(ctx, [dtnOff(e, h, t, -6.2 * s), dtnOff(e, h, t, 6.2 * s)]); ctx.stroke(); }
  // a luva: palma e dedos, que abrem quando ele conjura
  const dx = h[0] - e[0], dy = h[1] - e[1], L = Math.hypot(dx, dy) || 1, ax = dx / L, ay = dy / L, open = 0.3 + heat * 0.7;
  ctx.fillStyle = back ? pal.metalLo : pal.metal; ctx.strokeStyle = pal.line; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(h[0], h[1], 6 * s, 0, TAU); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i - 1.5) * 0.3 * (0.4 + open), c = Math.cos(a), sn = Math.sin(a), q = [h[0] + (ax * c - ay * sn) * 10 * s, h[1] + (ax * sn + ay * c) * 10 * s];
    ctx.strokeStyle = pal.line; ctx.lineWidth = 3.6 * s; poly(ctx, [h, q]); ctx.stroke();
    ctx.strokeStyle = back ? pal.metalLo : pal.metalHi; ctx.lineWidth = 2.1 * s; poly(ctx, [h, q]); ctx.stroke();
  }
  ctx.restore();
}

// ---------- as formas do feitiço ----------
function dtnDrawPalm(ctx, b, s, t, heat, pal) {
  const size = (11 + heat * 7) * s, y = b[1] + Math.sin(t * 2.4) * 2.4 * s;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(b[0], y, 0, b[0], y, size * 2.6);
  g.addColorStop(0, `rgba(${pal.rgb},${0.34 + heat * 0.36})`); g.addColorStop(1, `rgba(${pal.rgb},0)`);
  ctx.fillStyle = g; circle(ctx, b[0], y, size * 2.6); ctx.fill();
  ctx.restore();
  drawDtnAnkhPal(ctx, b[0], y, size, Math.sin(t * 1.3) * 0.2, pal);
}
// a ankh monumental: a própria clava dele. A haste vai da mão ao ponto do feitiço e a alça fica na ponta
function dtnDrawMonument(ctx, a, b, s, t, heat, pal) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  if (L < 18) { dtnDrawPalm(ctx, b, s, t, heat, pal); return; }
  const rot = Math.atan2(dy, dx) + Math.PI / 2, half = L * 0.62, c = [lerp(a[0], b[0], 0.56), lerp(a[1], b[1], 0.56)];
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const R = half * 1.5, g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], R);
  g.addColorStop(0, `rgba(${pal.rgb},${0.18 + heat * 0.3})`); g.addColorStop(1, `rgba(${pal.rgb},0)`);
  ctx.fillStyle = g; circle(ctx, c[0], c[1], R); ctx.fill();
  ctx.restore();
  drawDtnAnkh(ctx, c[0], c[1], half, rot, pal.ankh, pal.ankhInk, pal.ankhHi);
  // os hieróglifos gravados na haste
  ctx.fillStyle = pal.ankhInk;
  for (let i = 0; i < 5; i++) {
    const u = 0.08 + i * 0.09, q = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(rot); ctx.fillRect(-half * 0.08, -1, half * 0.16, 2); ctx.restore();
  }
}
// a serpente de areia: corpo ondulado, escamas e o capelo na ponta
function dtnDrawSerpent(ctx, a, b, s, t, heat, pal) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.max(10, Math.round(L / 9)), pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, wv = Math.sin(u * 8 - t * 9) * (6 + 12 * Math.sin(u * Math.PI)) * s;
    pts.push([lerp(a[0], b[0], u) + nx * wv, lerp(a[1], b[1], u) + ny * wv]);
  }
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, col] of [[15, pal.ankhInk], [11, pal.ankhLo], [6, pal.ankh], [1.6, pal.ankhHi]]) { ctx.strokeStyle = col; ctx.lineWidth = w * s; poly(ctx, pts); ctx.stroke(); }
  ctx.fillStyle = pal.ankhInk;
  for (let i = 1; i < n; i += 2) { const q = pts[i]; ctx.beginPath(); ctx.arc(q[0], q[1], 1.4 * s, 0, TAU); ctx.fill(); }
  // capelo aberto da cobra
  const e = pts[n], d = pts[n - 2], ang = Math.atan2(e[1] - d[1], e[0] - d[0]);
  ctx.translate(e[0], e[1]); ctx.rotate(ang);
  ctx.fillStyle = pal.ankh; ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-16 * s, -5 * s); ctx.quadraticCurveTo(-6 * s, -20 * s, 8 * s, -7 * s); ctx.lineTo(18 * s, 0); ctx.lineTo(8 * s, 7 * s); ctx.quadraticCurveTo(-6 * s, 20 * s, -16 * s, 5 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = pal.eye; ctx.beginPath(); ctx.arc(8 * s, -2.6 * s, 2 * s, 0, TAU); ctx.fill();
  ctx.restore();
  void heat;
}
function drawDtnSunDisc(ctx, x, y, R, t, pal, ring = true) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const h = ctx.createRadialGradient(x, y, R * 0.5, x, y, R * 2);
  h.addColorStop(0, `rgba(${pal.rgb},0.5)`); h.addColorStop(1, `rgba(${pal.rgb},0)`);
  ctx.fillStyle = h; circle(ctx, x, y, R * 2); ctx.fill();
  ctx.restore();
  const g = ctx.createRadialGradient(x - R * 0.25, y - R * 0.3, R * 0.1, x, y, R);
  g.addColorStop(0, pal.ankhHi); g.addColorStop(0.55, pal.ankh); g.addColorStop(1, pal.ankhLo);
  ctx.fillStyle = g; ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = Math.max(2, R * 0.06);
  circle(ctx, x, y, R); ctx.fill(); ctx.stroke();
  if (!ring) return;
  // raios que giram e a ankh no meio
  ctx.fillStyle = pal.ankhHi; ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = 1.4;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU + t * 0.6, r0 = R * 1.06, r1 = R * (i % 2 ? 1.28 : 1.42), w = 0.1;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a - w) * r0, y + Math.sin(a - w) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.lineTo(x + Math.cos(a + w) * r0, y + Math.sin(a + w) * r0); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  drawDtnAnkh(ctx, x, y, R * 0.62, 0, pal.ankhInk, pal.ankhInk);
}
// a lança de sol: faixa cônica em camadas, com a ankh na ponta
function dtnDrawLance(ctx, a, b, s, t, heat, pal) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  if (L < 40) { dtnDrawPalm(ctx, b, s, t, heat, pal); return; }
  const nx = -dy / L, ny = dx / L, w0 = 7 * s, w1 = (15 + Math.sin(t * 24) * 2) * s;
  const strip = (k, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(a[0] + nx * w0 * k, a[1] + ny * w0 * k); ctx.lineTo(b[0] + nx * w1 * k, b[1] + ny * w1 * k); ctx.lineTo(b[0] - nx * w1 * k, b[1] - ny * w1 * k); ctx.lineTo(a[0] - nx * w0 * k, a[1] - ny * w0 * k); ctx.closePath(); ctx.fill(); };
  strip(1.25, pal.ankhInk); strip(1, pal.ankhLo); strip(0.68, pal.ankh); strip(0.3, pal.ankhHi);
  drawDtnSunDisc(ctx, b[0], b[1], 18 * s, t, pal);
}
function drawDtnSigil(ctx, S, ex, env) {
  if (!S.sigil || ex.sAlpha < 0.03) return;
  const pal = dtnPal(ex.redK), t = env.time, s = S.R.s, heat = ex.heat, a = S.hF, b = S.sigil;
  ctx.save();
  ctx.globalAlpha = ex.sAlpha * S.P[PX.vis];
  if (ex.aux === 1) dtnDrawSerpent(ctx, a, b, s, t, heat, pal);
  else if (ex.aux === 2) dtnDrawMonument(ctx, a, b, s, t, heat, pal);
  else if (ex.aux === 3) drawDtnSunDisc(ctx, b[0], b[1], (20 + heat * 14) * s, t, pal);
  else if (ex.aux === 4) dtnDrawLance(ctx, a, b, s, t, heat, pal);
  else dtnDrawPalm(ctx, b, s, t, heat, pal);
  ctx.restore();
}

// ---------- fitas do cinto, sangue das mãos ----------
function drawDtnTassels(ctx, ex, pal) {
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const R of ex.ropes) {
    if (!R.ready) continue;
    const pts = catmullPts(R.pts, 2);
    ctx.strokeStyle = pal.line; ctx.lineWidth = 6; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = pal.metal; ctx.lineWidth = 3.6; poly(ctx, pts); ctx.stroke();
    const e = R.pts[R.n - 1], d = R.pts[R.n - 2];
    drawDtnAnkhPal(ctx, e[0], e[1] + 8, 11, Math.atan2(e[1] - d[1], e[0] - d[0]) - Math.PI / 2, pal);
  }
  ctx.restore();
}
function drawDtnBlood(ctx, ex, pal) {
  if (ex.redK < 0.5) return;
  ctx.save();
  ctx.globalAlpha = (ex.redK - 0.5) * 2;
  ctx.lineCap = 'round';
  for (const R of ex.blood) {
    if (!R.ready) continue;
    ctx.strokeStyle = '#3a0408'; ctx.lineWidth = 4; poly(ctx, R.pts); ctx.stroke();
    ctx.strokeStyle = pal.ankh; ctx.lineWidth = 2.2; poly(ctx, R.pts); ctx.stroke();
    const e = R.pts[R.n - 1];
    ctx.fillStyle = pal.ankh; ctx.beginPath(); ctx.ellipse(e[0], e[1] + 3, 2.8, 4.4, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ---------- a Balança de Maat ----------
function drawDtnScale(ctx, ex, S, t) {
  const k = Ease.back(clamp(ex.scale, 0, 1)), pal = dtnPal(ex.redK), f = Math.sign(S.face) || 1, x = S.hip[0] + f * 70, base = S.hip[1] + 80, H = 196 * k, top = base - H, tilt = Math.sin(t * 2) * 0.05 + ex.scaleHit * 0.36;
  if (k < 0.04) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, ex.scale * 1.6);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // a haste
  for (const [w, col] of [[11, pal.line], [7, pal.metal], [2, pal.metalHi]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, top); ctx.stroke(); }
  // a base
  ctx.fillStyle = pal.metal; ctx.strokeStyle = pal.line; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 36 * k, base); ctx.lineTo(x + 36 * k, base); ctx.lineTo(x + 12 * k, base - 22 * k); ctx.lineTo(x - 12 * k, base - 22 * k); ctx.closePath(); ctx.fill(); ctx.stroke();
  // o travessão e os pratos
  const W = 82 * k, c = Math.cos(tilt), s = Math.sin(tilt), L = [x - c * W, top - s * W], R = [x + c * W, top + s * W];
  for (const [w, col] of [[9, pal.line], [5, pal.metal]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.lineTo(R[0], R[1]); ctx.stroke(); }
  const pan = (p, h, kind) => {
    const py = p[1] + h * k;
    ctx.strokeStyle = pal.line; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] - 22 * k, py); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + 22 * k, py); ctx.stroke();
    ctx.fillStyle = pal.metal; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(p[0] - 28 * k, py); ctx.quadraticCurveTo(p[0], py + 20 * k, p[0] + 28 * k, py); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (kind) drawDtnHeart(ctx, p[0], py - 8 * k, 13 * k, pal); else drawDtnFeather(ctx, p[0], py - 12 * k, 18 * k, pal);
  };
  pan(L, 52, 0); pan(R, 52, 1);
  // o escudo de energia à frente
  ctx.globalAlpha = 0.24 + ex.scaleHit * 0.4;
  ctx.strokeStyle = pal.ankh; ctx.lineWidth = 3 + ex.scaleHit * 4;
  ctx.beginPath(); ctx.ellipse(S.hip[0], S.hip[1] - 20, 110 * k, 130 * k, 0, 0, TAU); ctx.stroke();
  ctx.restore();
}
function drawDtnHeart(ctx, x, y, r, pal, beat = 1) {
  const s = r * beat;
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, s); ctx.bezierCurveTo(-s * 1.5, s * 0.1, -s * 1.1, -s, -s * 0.2, -s * 0.72); ctx.lineTo(-s * 0.1, -s * 1.1); ctx.lineTo(s * 0.26, -s * 1.12); ctx.lineTo(s * 0.24, -s * 0.7); ctx.bezierCurveTo(s * 1.2, -s * 0.9, s * 1.4, s * 0.2, 0, s); ctx.closePath();
  ctx.fillStyle = pal.u > 0.5 ? '#b70f24' : '#a51a22'; ctx.strokeStyle = '#2a0408'; ctx.lineWidth = Math.max(1.4, r * 0.12); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ff8a7a'; ctx.lineWidth = Math.max(1, r * 0.08); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-s * 0.6, -s * 0.2); ctx.quadraticCurveTo(-s * 0.3, -s * 0.5, -s * 0.05, -s * 0.2); ctx.stroke();
  ctx.restore();
}
function drawDtnFeather(ctx, x, y, r, pal) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(0.25);
  ctx.fillStyle = pal.kilt; ctx.strokeStyle = pal.line; ctx.lineWidth = Math.max(1.1, r * 0.09);
  ctx.beginPath(); ctx.moveTo(0, r); ctx.quadraticCurveTo(r * 0.7, 0, r * 0.2, -r); ctx.quadraticCurveTo(-r * 0.6, -r * 0.5, -r * 0.34, r * 0.3); ctx.quadraticCurveTo(-r * 0.2, r * 0.7, 0, r); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, r * 1.1); ctx.quadraticCurveTo(r * 0.1, 0, r * 0.14, -r * 0.8); ctx.stroke();
  ctx.restore();
}

// ---------- ligação com o lutador ----------
Object.assign(CHAR_DEFS.destiny.look, {
  attach(view) { return new DtnRig(view); },
  // o estado dele, ao lado do medidor
  hudLabel(M, F) {
    if (F.dtnAnkh === undefined) return null;
    if (F.dtnRedT > 0) {
      if (F.dtnStacks >= DTN_STACK_MAX && !F.dtnEndPending) return { text: 'FÚRIA DOS DEUSES PRONTA!', color: '#ffd46a' };
      return { text: `LADO VERMELHO ${Math.ceil(F.dtnRedT / 60)}s`, color: '#ff6a6a' };
    }
    if (F.dtnPriceT > 0) return { text: 'O PREÇO DO SANGUE', color: '#b7a59a' };
    return { text: `ANKHS ${F.dtnAnkh}/${DTN_ANKH_MAX}`, color: '#ffe39a' };
  },
  // a fileira de ankhs (ouro) ou de stacks (sangue), acima do rótulo do medidor, e, na forma, a tira do tempo que resta
  hudDraw(ctx, M, F, B) {
    if (F.dtnAnkh === undefined) return;
    const K = B.K, red = F.dtnRedT > 0, n = red ? F.dtnStacks : F.dtnAnkh, max = red ? DTN_STACK_MAX : DTN_ANKH_MAX, pal = dtnPal(red ? 1 : 0), size = 13 * K, gap = 32 * K, y = B.y - 56 * K;
    const totalW = gap * max + 8 * K, bx = B.side === 0 ? B.x - 4 * K : B.x + B.w - totalW + 4 * K;
    ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(bx, y - 16 * K, totalW, 32 * K);
    for (let i = 0; i < max; i++) {
      const x = B.side === 0 ? B.x + gap * (i + 0.5) : B.x + B.w - gap * (i + 0.5);
      if (i < n) drawDtnAnkhPal(ctx, x, y, size, 0, pal);
      else drawDtnAnkh(ctx, x, y, size, 0, 'rgba(255,255,255,0.1)', 'rgba(255,255,255,0.22)');
    }
    if (red) {
      const fw = B.w * clamp(F.dtnRedT / DTN_RED_LIFE, 0, 1), h = 7 * K, ty = B.y + B.h + 7 * K;
      ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(B.x - 3 * K, ty - 3 * K, B.w + 6 * K, h + 6 * K);
      ctx.fillStyle = '#e61c34';
      if (B.side === 0) ctx.fillRect(B.x, ty, fw, h); else ctx.fillRect(B.x + B.w - fw, ty, fw, h);
    }
  },
  // atrás do corpo: a capa bordada (sobre o pano físico), as ankhs de trás e a balança
  drawBack(ctx, S, view, env) {
    const ex = view.extra, vis = S.P[PX.vis];
    if (!ex || !ex.F) return;
    drawDtnCape(ctx, ex, S, view.shakeX || 0, vis);
    ctx.save();
    ctx.globalAlpha = vis;
    drawDtnOrbit(ctx, ex, dtnPal(ex.redK), false);
    drawDtnTassels(ctx, ex, dtnPal(ex.redK));
    ctx.restore();
    if (ex.scale > 0.02) drawDtnScale(ctx, ex, S, env.time);
  },
  // sobre o corpo: pernas, braço de trás, saiote, túnica, ombreira de trás e o elmo
  drawBody(ctx, S, view, env) {
    const s = S.R.s, f = Math.sign(S.face) || 1, ex = view.extra, pal = dtnPal(ex ? ex.redK : 0), heat = clamp(S.P[PX.glow], 0, 1), t = env.time;
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    drawDtnLeg(ctx, S.hip, S.kB, S.fB, s, pal, true, f);
    drawDtnPauldron(ctx, S.sh, S.eB, s, pal, true);
    drawDtnArm(ctx, S.sh, S.eB, S.hB, s, pal, heat * 0.8, true);
    drawDtnLeg(ctx, S.hip, S.kF, S.fF, s, pal, false, f);
    drawDtnKilt(ctx, S, pal, t);
    drawDtnTorso(ctx, S, pal, heat, t);
    drawDtnHelm(ctx, S, ex, t);
    ctx.restore();
  },
  // na frente: o braço da frente com a ombreira, as ankhs da frente, o sangue e o feitiço
  drawFront(ctx, S, view, env) {
    const ex = view.extra, pal = dtnPal(ex ? ex.redK : 0), heat = clamp(S.P[PX.glow], 0, 1);
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    drawDtnArm(ctx, S.sh, S.eF, S.hF, S.R.s, pal, heat, false);
    drawDtnPauldron(ctx, S.sh, S.eF, S.R.s, pal, false);
    if (ex && ex.F) { drawDtnOrbit(ctx, ex, pal, true); drawDtnBlood(ctx, ex, pal); }
    ctx.restore();
    if (ex && ex.F) drawDtnSigil(ctx, S, ex, env);
  },
});
