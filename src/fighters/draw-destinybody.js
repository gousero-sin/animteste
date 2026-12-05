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
  dtnGlow(ctx, c[0], c[1], 30 * s, pal.u > 0.5, 0.18 + heat * 0.3, 'halo');   // a aura da ankh do peito (sprite em cache)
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
// (a luz delas — dtnGlow, dtnLight, drawDtnAnkhLit, os gradientes de cache — está em src/fx/destiny-extra.js)
// a ankh na palma: metal com o reflexo correndo, luz em camadas e a centelha de quatro pontas que pisca quando ele aquece
function dtnDrawPalm(ctx, b, s, t, heat, pal) {
  const size = (11 + heat * 7) * s, y = b[1] + Math.sin(t * 2.4) * 2.4 * s, red = pal.u > 0.5;
  dtnLight(ctx, b[0], y, size * (2.4 + heat * 1.2), red, 0.5 + heat * 0.45);
  drawDtnAnkhLit(ctx, b[0], y, size, Math.sin(t * 1.3) * 0.2, pal, 0.25 + heat * 0.6, Math.sin(t * 1.6) * 0.7);
  if (heat > 0.2) dtnGlint(ctx, b[0] + size * 0.12, y - size * 0.52, size * (1.1 + heat * 0.9), red, (heat - 0.2) * (0.7 + 0.3 * Math.sin(t * 6)), t * 0.7);
}
// a ankh monumental: a própria clava dele. A haste vai da mão ao ponto do feitiço e a alça fica na ponta. Metal de verdade
// (o reflexo passa pela peça), e os sinais gravados na haste acendem da mão para a ponta conforme ele aquece
function dtnDrawMonument(ctx, a, b, s, t, heat, pal) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  if (L < 18) { dtnDrawPalm(ctx, b, s, t, heat, pal); return; }
  const rot = Math.atan2(dy, dx) + Math.PI / 2, half = L * 0.62, c = [lerp(a[0], b[0], 0.56), lerp(a[1], b[1], 0.56)], red = pal.u > 0.5;
  dtnGlow(ctx, c[0], c[1], half * 1.2, red, 0.12 + heat * 0.22, 'deep');
  dtnGlow(ctx, lerp(a[0], b[0], 0.86), lerp(a[1], b[1], 0.86), half * 0.5, red, heat * 0.4, 'halo');
  drawDtnAnkhLit(ctx, c[0], c[1], half, rot, pal, heat * 0.75, ((t * 0.8) % 2.6) - 1.3);
  // os sinais gravados na haste
  const gs = Math.max(2.2, half * 0.075);
  for (let i = 0; i < 4; i++) {
    const u = 0.12 + i * 0.1, q = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], lit = clamp(heat * 4.5 - i, 0, 1);
    ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(rot);
    if (lit > 0.05) dtnGlyphLit(ctx, i + 2, 0, 0, gs, pal, 1, lit);
    else dtnGlyphW(ctx, i + 2, 0, 0, gs, pal.ankhInk, Math.max(1, gs * 0.24));
    ctx.restore();
  }
}
// a serpente de areia (de sangue, no vermelho): corpo que afina da cabeça para a mão, escamas em faixas, a barriga mais
// escura, o brilho correndo no dorso e os grãos que se soltam do corpo (gotas, no sangue). O capelo aberto na ponta
const DTN_SERP_L = new Float32Array(160), DTN_SERP_R = new Float32Array(160);   // rascunho das bordas (sem alocar por quadro)
function dtnDrawSerpent(ctx, a, b, s, t, heat, pal) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.min(70, Math.max(10, Math.round(L / 9))), pts = [], red = pal.u > 0.5;
  for (let i = 0; i <= n; i++) {
    const u = i / n, wv = Math.sin(u * 8 - t * 9) * (6 + 12 * Math.sin(u * Math.PI)) * s;
    pts.push([lerp(a[0], b[0], u) + nx * wv, lerp(a[1], b[1], u) + ny * wv]);
  }
  // as bordas do corpo: largura cresce da mão para a cabeça
  for (let i = 0; i <= n; i++) {
    const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n, i + 1)], tx = q[0] - p[0], ty = q[1] - p[1], tl = Math.hypot(tx, ty) || 1, w = (2.6 + 5.4 * Math.pow(i / n, 0.7)) * s;
    DTN_SERP_L[i * 2] = pts[i][0] - ty / tl * w; DTN_SERP_L[i * 2 + 1] = pts[i][1] + tx / tl * w;
    DTN_SERP_R[i * 2] = pts[i][0] + ty / tl * w; DTN_SERP_R[i * 2 + 1] = pts[i][1] - tx / tl * w;
  }
  const body = () => { ctx.beginPath(); ctx.moveTo(DTN_SERP_L[0], DTN_SERP_L[1]); for (let i = 1; i <= n; i++) ctx.lineTo(DTN_SERP_L[i * 2], DTN_SERP_L[i * 2 + 1]); for (let i = n; i >= 0; i--) ctx.lineTo(DTN_SERP_R[i * 2], DTN_SERP_R[i * 2 + 1]); ctx.closePath(); };
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (heat > 0.1) for (let i = 2; i < n; i += 4) dtnGlow(ctx, pts[i][0], pts[i][1], 16 * s, red, heat * 0.28, 'halo');
  body(); ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = 3.2 * s; ctx.stroke();
  ctx.fillStyle = red ? '#7d0a18' : pal.ankhLo; ctx.fill();
  // o dorso claro e a barriga escura
  ctx.strokeStyle = pal.ankh; ctx.lineWidth = 3.6 * s; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = red ? '#ffb3a6' : pal.ankhHi; ctx.lineWidth = 1.3 * s;
  ctx.save(); ctx.translate(-nx * 2 * s, -ny * 2 * s); poly(ctx, pts); ctx.stroke(); ctx.restore();
  // as escamas: faixas curtas de tinta atravessando o corpo
  ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = 1.2 * s;
  ctx.beginPath();
  for (let i = 2; i < n - 1; i += 2) { ctx.moveTo(DTN_SERP_L[i * 2], DTN_SERP_L[i * 2 + 1]); ctx.lineTo(lerp(DTN_SERP_L[i * 2], DTN_SERP_R[i * 2], 0.42), lerp(DTN_SERP_L[i * 2 + 1], DTN_SERP_R[i * 2 + 1], 0.42)); }
  ctx.stroke();
  // grãos que se soltam do corpo e caem para trás (no sangue, gotas que pingam)
  ctx.fillStyle = red ? '#c4122a' : '#f0cf88';
  for (let i = 0; i < 12; i++) {
    const ph = (t * (red ? 1.3 : 1.9) + i * 0.618) % 1, idx = Math.min(n, Math.floor((i * 0.31 % 1) * n)), p = pts[idx], fall = red ? ph * ph * 34 : ph * 16;
    ctx.globalAlpha = (1 - ph) * 0.9;
    ctx.beginPath(); ctx.arc(p[0] - dx / L * ph * 10, p[1] + fall + (red ? 4 : 0) * s, (red ? 1.8 : 1.3) * s * (1 - ph * 0.4), 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // capelo aberto da cobra
  const e = pts[n], d = pts[n - 2], ang = Math.atan2(e[1] - d[1], e[0] - d[0]);
  ctx.translate(e[0], e[1]); ctx.rotate(ang);
  ctx.fillStyle = pal.ankh; ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-16 * s, -5 * s); ctx.quadraticCurveTo(-6 * s, -20 * s, 8 * s, -7 * s); ctx.lineTo(18 * s, 0); ctx.lineTo(8 * s, 7 * s); ctx.quadraticCurveTo(-6 * s, 20 * s, -16 * s, 5 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = red ? '#ffb3a6' : pal.ankhHi; ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.moveTo(-12 * s, -6 * s); ctx.quadraticCurveTo(-5 * s, -15 * s, 6 * s, -7 * s); ctx.stroke();
  ctx.fillStyle = pal.eye; ctx.beginPath(); ctx.arc(8 * s, -2.6 * s, 2 * s, 0, TAU); ctx.fill();
  dtnGlow(ctx, 8 * s, -2.6 * s, 9 * s, red, 0.6 + heat * 0.3, 'core');
  ctx.restore();
}
// o disco solar: coroa de raios em cache girando em dois sentidos, a luz em camadas, o disco com o miolo quase branco
// fora do centro e a borda âmbar, raios finos de tinta (a leitura do sol egípcio) e a ankh em relevo no meio
function drawDtnSunDisc(ctx, x, y, R, t, pal, ring = true) {
  const red = pal.u > 0.5;
  if (ring) {
    dtnRaysAt(ctx, x, y, R * 2.7, t * 0.22, red, 0.75);
    dtnRaysAt(ctx, x, y, R * 2.05, -t * 0.37 + 0.17, red, 0.5);
  }
  dtnGlow(ctx, x, y, R * 2.1, red, 0.55, 'deep');
  dtnGlow(ctx, x, y, R * 1.45, red, 0.6, 'halo');
  if (ring) {
    ctx.fillStyle = pal.ankhHi; ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = Math.max(1, R * 0.025); ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU + t * 0.6, r0 = R * 1.02, r1 = R * (i % 2 ? 1.24 : 1.42), w = 0.055;
      ctx.moveTo(x + Math.cos(a - w) * r0, y + Math.sin(a - w) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.lineTo(x + Math.cos(a + w) * r0, y + Math.sin(a + w) * r0); ctx.closePath();
    }
    ctx.stroke(); ctx.fill();
  }
  ctx.save();
  ctx.translate(x, y); ctx.scale(R, R);
  ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU);
  ctx.fillStyle = dtnSunGrad(ctx, pal); ctx.fill();
  ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = Math.max(1.6, R * 0.045) / R; ctx.stroke();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = red ? 'rgba(255,170,150,0.75)' : 'rgba(255,250,214,0.85)'; ctx.lineWidth = Math.max(1, R * 0.05) / R;
  ctx.beginPath(); ctx.arc(0, 0, 0.9, -2.75, -0.95); ctx.stroke();
  ctx.restore();
  if (!ring) return;
  drawDtnAnkh(ctx, x, y, R * 0.6, 0, pal.ankhLo, pal.ankhInk, pal.ankhHi);
}
// a lança de sol: um feixe de luz (gradiente de cache, aditivo), o corpo de ouro com tinta fina, o miolo branco, pulsos de
// luz correndo da mão para a ponta e o sol na ponta. Nada passa do ponto do feitiço, que é onde o golpe alcança
function dtnDrawLance(ctx, a, b, s, t, heat, pal) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  if (L < 40) { dtnDrawPalm(ctx, b, s, t, heat, pal); return; }
  const red = pal.u > 0.5, w0 = 7 * s, w1 = (15 + Math.sin(t * 24) * 2) * s, W = w1 * 2.4;
  ctx.save();
  ctx.translate(a[0], a[1]); ctx.rotate(Math.atan2(dy, dx));
  const taper = (k0, k1) => { ctx.beginPath(); ctx.moveTo(0, -k0); ctx.lineTo(L, -k1); ctx.lineTo(L, k1); ctx.lineTo(0, k0); ctx.closePath(); };
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.scale(1, W); taper(w0 * 2.4 / W, 1);
  ctx.fillStyle = dtnBeamGrad(ctx, red); ctx.fill();
  ctx.restore();
  taper(w0 * 0.7, w1 * 0.7);
  ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = pal.ankh; ctx.fill();
  ctx.globalCompositeOperation = 'lighter';
  taper(w0 * 0.24, w1 * 0.28); ctx.fillStyle = dtnLitOf(red).hot; ctx.fill();
  for (let i = 0; i < 3; i++) { const u = (t * 2.2 + i / 3) % 1; dtnGlow(ctx, u * L, 0, lerp(w0, w1, u) * 1.8, red, 0.7 * Math.sin(u * Math.PI), 'core'); }
  ctx.restore();
  dtnHeat(ctx, lerp(a[0], b[0], 0.6), Math.min(a[1], b[1]) - w1, L * 0.5, 50, t, heat, red);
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
// os fios de sangue das mãos: grossos na mão e afinando, com o brilho úmido por cima, e a gota da ponta que incha e pesa
function drawDtnBlood(ctx, ex, pal) {
  if (ex.redK < 0.5) return;
  ctx.save();
  ctx.globalAlpha = (ex.redK - 0.5) * 2;
  ctx.lineCap = 'round';
  const t = ex.t / 60;
  ex.blood.forEach((R, k) => {
    if (!R.ready) return;
    const P = R.pts, n = R.n;
    for (let i = 0; i < n - 1; i++) {
      const w = lerp(4.4, 1.8, i / (n - 2));
      ctx.strokeStyle = '#2a0306'; ctx.lineWidth = w + 1.8; poly(ctx, [P[i], P[i + 1]]); ctx.stroke();
    }
    for (let i = 0; i < n - 1; i++) {
      const w = lerp(4.4, 1.8, i / (n - 2));
      ctx.strokeStyle = pal.ankh; ctx.lineWidth = w; poly(ctx, [P[i], P[i + 1]]); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,190,178,0.8)'; ctx.lineWidth = 0.9;
    ctx.save(); ctx.translate(-0.8, -0.6); poly(ctx, P.slice(0, n - 1)); ctx.stroke(); ctx.restore();
    // a gota: incha devagar e, quando pesa, alonga (a queda é a partícula do frame.destiny)
    const e = P[n - 1], ph = (t * 1.25 + k * 0.45) % 1, r = 2.2 + ph * 2.2, st = 1.2 + ph * ph * 0.9;
    ctx.fillStyle = '#2a0306'; ctx.beginPath(); ctx.ellipse(e[0], e[1] + r * st * 0.8, r + 0.9, r * st + 0.9, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = pal.ankh; ctx.beginPath(); ctx.ellipse(e[0], e[1] + r * st * 0.8, r, r * st, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd6cc'; ctx.beginPath(); ctx.arc(e[0] - r * 0.35, e[1] + r * st * 0.45, r * 0.3, 0, TAU); ctx.fill();
  });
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
  // o escudo de energia à frente: banda de luz suave e um fio claro, que acendem quando a balança pesa um golpe
  const red = pal.u > 0.5, lit = dtnLitOf(red);
  ctx.globalAlpha = Math.min(1, ex.scale * 1.6);
  dtnPool(ctx, x, 70 * k, red, 0.5 + ex.scaleHit * 0.5);
  ctx.globalCompositeOperation = 'lighter';
  ctx.beginPath(); ctx.ellipse(S.hip[0], S.hip[1] - 20, 110 * k, 130 * k, 0, 0, TAU);
  ctx.strokeStyle = `rgba(${lit.halo},${0.16 + ex.scaleHit * 0.3})`; ctx.lineWidth = 12 + ex.scaleHit * 14; ctx.stroke();
  ctx.strokeStyle = `rgba(${lit.core},${0.3 + ex.scaleHit * 0.6})`; ctx.lineWidth = 1.6 + ex.scaleHit * 2; ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 0.2 + ex.scaleHit * 0.4;
  ctx.strokeStyle = pal.ankh; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(S.hip[0], S.hip[1] - 20, 110 * k + 3, 130 * k + 3, 0, 0, TAU); ctx.stroke();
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
