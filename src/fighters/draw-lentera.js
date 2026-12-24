// Lentera, o Mestre das Sombras: desenho do corpo e da roupa. Magro e de costas curvadas, rosto de velho contador de
// histórias em perfil esculpido (nariz comprido, malar alto, bigode fino e barbicha brancos, brinco de latão), turbante
// baixo de pano açafrão dobrado com a ponta solta, casaco índigo curto e aberto sobre o peito nu, faixa, sarongue até a
// canela com barra de triângulos e a fenda por onde a perna sai. Toda borda virada para a lamparina ganha um fio de
// luz (ltrDLit): a luz do desenho é a mesma da regra. O boneco de couro está em draw-lentera-extra.js.
'use strict';

const LTR_C = LTR_COLORS;

function ltrDFill(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function ltrDLine(ctx, pts, color, w) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; poly(ctx, pts); ctx.stroke(); }
// curva fechada macia pelos pontos (quadráticas pelos meios): pele, turbante e couro sem quinas
function ltrDSoft(ctx, pts, fill, edge, w = 2) {
  const n = pts.length, m = ltrVMix(pts[n - 1], pts[0], 0.5);
  ctx.beginPath(); ctx.moveTo(m[0], m[1]);
  for (let i = 0; i < n; i++) { const p = pts[i], q = ltrVMix(p, pts[(i + 1) % n], 0.5); ctx.quadraticCurveTo(p[0], p[1], q[0], q[1]); }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function ltrDCurve(ctx, a, c, b, color, w) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]); ctx.stroke();
}
// fita pelos pontos, com a largura de cada ponta e um bojo no meio
function ltrDRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = (lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k)) / 2, [ux, uy] = ltrVUnit(a, b);
    L.push([pts[i][0] - uy * w, pts[i][1] + ux * w]); R.push([pts[i][0] + uy * w, pts[i][1] - ux * w]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// o fio de luz: só as arestas do contorno que olham para a chama
function ltrDLit(ctx, pts, ex, a = 0.8, w = 1.6) {
  const L = ex && ex.lamp, g = ex ? ex.glow : 0;
  if (!L || g < 0.04) return;
  let cx = 0, cy = 0;
  for (const p of pts) { cx += p[0]; cy += p[1]; }
  cx /= pts.length; cy /= pts.length;
  const [lx, ly, d] = ltrVUnit([cx, cy], [L.x, L.y]), near = clamp(1.25 - d / 900, 0.35, 1);
  ctx.strokeStyle = L.pale ? `rgba(191,224,255,${a * g * near})` : `rgba(255,217,138,${a * g * near})`;
  ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  let on = false;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    let nx = q[1] - p[1], ny = p[0] - q[0];
    const mx = (p[0] + q[0]) / 2 - cx, my = (p[1] + q[1]) / 2 - cy;
    if (nx * mx + ny * my < 0) { nx = -nx; ny = -ny; }
    const k = (nx * lx + ny * ly) / (Math.hypot(nx, ny) || 1);
    if (k < 0.42) { on = false; continue; }
    // a linha entra um pouco para dentro do contorno de tinta
    const inn = v => [v[0] + (cx - v[0]) * 0.09, v[1] + (cy - v[1]) * 0.09], a0 = inn(p), b0 = inn(q);
    if (!on) ctx.moveTo(a0[0], a0[1]);
    ctx.lineTo(b0[0], b0[1]); on = true;
  }
  ctx.stroke();
}

// ---------- pernas ----------
function ltrDLeg(ctx, S, ex, knee, foot, back) {
  const s = S.R.s, f = Math.sign(S.face) || 1, skin = back ? LTR_C.skinDeep : LTR_C.skin;
  const ank = ltrVMix(knee, foot, 0.9), calf = ltrVMix(knee, ank, 0.34), hip = S.hip;
  const th = ltrDRibbon([hip, ltrVMix(hip, knee, 0.5), knee], 21 * s, 14 * s, 2 * s);
  ltrDFill(ctx, th.outline, skin, LTR_INK, 2);
  // a canela: a barriga da perna cai para trás do osso
  const [ux, uy] = ltrVUnit(knee, ank), bx = uy * f, by = -ux * f, bk = [calf[0] - bx * 2.6 * s, calf[1] - by * 2.6 * s];
  const sh = ltrDRibbon([knee, bk, ltrVMix(knee, ank, 0.7), ank], 14 * s, 8.5 * s, 3 * s);
  ltrDFill(ctx, sh.outline, skin, LTR_INK, 2);
  ltrDLine(ctx, [ltrVMix(knee, ank, 0.2), ltrVMix(knee, ank, 0.75)], back ? 'rgba(13,15,26,0.25)' : 'rgba(208,144,92,0.75)', 1.6 * s);
  if (!back) ltrDLit(ctx, sh.outline, ex, 0.75);
  // o joelho ossudo
  ctx.strokeStyle = 'rgba(70,34,18,0.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(knee[0], knee[1], 4.4 * s, f > 0 ? -1 : Math.PI - 0.9, f > 0 ? 0.9 : Math.PI + 1); ctx.stroke();
  // o pé descalço: calcanhar, peito, dedos
  const air = foot[1] < -5, [dx, dy] = air ? [ux * 0.5 + f * 0.86, uy * 0.5 + (Math.abs(ux) > 0.8 ? -0.7 : 0.1)] : [f, 0], q = Math.hypot(dx, dy) || 1, tx = dx / q, ty = dy / q;
  const px = -ty * f, py = tx * f, base = air ? foot : [foot[0], Math.min(foot[1], 0)];
  const at = (a, b) => [base[0] + tx * a * s + px * b * s, base[1] + ty * a * s + py * b * s];
  const pf = [at(-8, -1), at(-7, -8), at(-3, -13), at(4, -12), at(12, -7), at(20, -4.5), at(22, -1.5), at(19, 0), at(8, -0.5), at(0, 0)];
  ltrDSoft(ctx, pf, skin, LTR_INK, 1.9);
  for (const k of [14, 17]) ltrDLine(ctx, [at(k + 1, -4.6), at(k + 2.4, -1)], 'rgba(60,28,16,0.75)', 1.1);
  if (!back) ltrDLit(ctx, pf, ex, 0.6, 1.3);
  // a argola de latão no tornozelo
  const r0 = ltrVMix(knee, ank, 0.9), w = 5.4 * s;
  ltrDLine(ctx, [[r0[0] - uy * w, r0[1] + ux * w], [r0[0] + uy * w, r0[1] - ux * w]], LTR_INK, 5 * s);
  ltrDLine(ctx, [[r0[0] - uy * w, r0[1] + ux * w], [r0[0] + uy * w, r0[1] - ux * w]], back ? LTR_C.brassDeep : LTR_C.brass, 2.8 * s);
}

// ---------- mãos ----------
const LTR_OPEN_MV = new Set(['H', 'SF', 'LU', 'L1', 'JLD', 'LD']);
// um dedo de duas falanges, com o contorno de tinta por baixo
function ltrDFinger(ctx, a, ang, len, curl, w, skin) {
  const m = [a[0] + Math.cos(ang) * len * 0.55, a[1] + Math.sin(ang) * len * 0.55], e = [m[0] + Math.cos(ang + curl) * len * 0.5, m[1] + Math.sin(ang + curl) * len * 0.5];
  ltrDLine(ctx, [a, m, e], LTR_INK, w + 2.2); ltrDLine(ctx, [a, m, e], skin, w);
}
// spread 1 = mão aberta (a palma na tela), 0 = punho; grip = fechada em volta das varetas
function ltrDHand(ctx, S, e, h, back, spread, grip) {
  const s = S.R.s, f = Math.sign(S.face) || 1, [ux, uy] = ltrVUnit(e, h), ang = Math.atan2(uy, ux), skin = back ? '#8a5231' : LTR_C.skin;
  const c = [h[0] + ux * 1.5 * s, h[1] + uy * 1.5 * s];
  if (grip) {
    ctx.fillStyle = skin; circle(ctx, c[0], c[1], 6.4 * s); ctx.fill(); ctx.strokeStyle = LTR_INK; ctx.lineWidth = 1.8; ctx.stroke();
    const V = ltrVTip(S), px = -V.dy, py = V.dx;
    for (let i = 0; i < 4; i++) {
      const k = (i - 1.5) * 3.1 * s, o = [c[0] + V.dx * k, c[1] + V.dy * k];
      const q = [[o[0] - px * 4.6 * s, o[1] - py * 4.6 * s], [o[0] + px * 4.4 * s, o[1] + py * 4.4 * s]];
      ltrDLine(ctx, q, LTR_INK, 4.2 * s); ltrDLine(ctx, q, skin, 2.5 * s);
    }
    return;
  }
  if (spread < 0.2) {
    const pts = [[-4, -6], [4, -7], [9, -4], [9.5, 3], [5, 7], [-4, 6]].map(([a, b]) => [c[0] + (ux * a - uy * b) * s, c[1] + (uy * a + ux * b) * s]);
    ltrDSoft(ctx, pts, skin, LTR_INK, 1.9);
    for (const b of [-3, 0.4, 3.6]) ltrDLine(ctx, [[c[0] + (ux * 3 - uy * b) * s, c[1] + (uy * 3 + ux * b) * s], [c[0] + (ux * 7.6 - uy * b) * s, c[1] + (uy * 7.6 + ux * b) * s]], 'rgba(60,28,16,0.8)', 1.2);
    ltrDFinger(ctx, [c[0] - uy * -4 * f * s, c[1] + ux * -4 * f * s], ang + 0.25 * f, 9 * s, 0.9 * f, 3 * s, skin);
    return;
  }
  // a palma e os cinco dedos compridos de manipulador
  for (let i = 0; i < 4; i++) {
    const k = (i - 1.5) * (0.2 + spread * 0.16), off = (i - 1.5) * 2.7 * s, len = (11.5 - Math.abs(i - 1.4) * 1.5) * s;
    ltrDFinger(ctx, [c[0] + ux * 3.4 * s - uy * off, c[1] + uy * 3.4 * s + ux * off], ang + k, len, (1 - spread) * 0.9 * f, 2.7 * s, skin);
  }
  ltrDFinger(ctx, [c[0] + uy * 3.4 * f * s, c[1] - ux * 3.4 * f * s], ang - (0.75 + spread * 0.35) * f, 9.4 * s, 0.35 * f, 3 * s, skin);
  ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(c[0], c[1], 6.4 * s, 5.6 * s, ang, 0, TAU); ctx.fill();
  ctx.strokeStyle = LTR_INK; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(c[0], c[1], 6.4 * s, 5.6 * s, ang, Math.PI * 0.55, Math.PI * 1.45); ctx.stroke();
}
function ltrDArm(ctx, S, ex, e, h, back) {
  const s = S.R.s, sh = S.sh, skin = back ? '#8a5231' : LTR_C.skin, F = ex && ex.F;
  // o antebraço seco, com o osso marcado
  const wr = ltrVMix(e, h, 0.94), fa = ltrDRibbon([e, ltrVMix(e, wr, 0.35), wr], 11.5 * s, 7.6 * s, 1.6 * s);
  ltrDFill(ctx, fa.outline, skin, LTR_INK, 2);
  if (!back) { ltrDLine(ctx, [ltrVMix(e, wr, 0.3), ltrVMix(e, wr, 0.85)], 'rgba(70,34,18,0.45)', 1.2); ltrDLit(ctx, fa.outline, ex, 0.8); }
  // a manga larga do casaco até depois do cotovelo, com a boca aberta e o forro açafrão
  const m = ltrVMix(e, h, 0.26), sl = ltrDRibbon([sh, ltrVMix(sh, e, 0.5), e, m], 17 * s, 19 * s, 1.5 * s);
  ltrDFill(ctx, sl.outline, back ? LTR_C.indigoDeep : LTR_C.indigo, LTR_INK, 2);
  const eL = sl.L[3], eR = sl.R[3];
  ltrDLine(ctx, [eL, eR], LTR_INK, 5.4 * s); ltrDLine(ctx, [eL, eR], back ? LTR_C.saffronDeep : LTR_C.saffron, 3.2 * s);
  if (!back) {
    ltrDLine(ctx, [ltrVMix(sl.L[1], sl.R[1], 0.35), ltrVMix(sl.L[2], sl.R[2], 0.6)], 'rgba(13,15,26,0.6)', 1.4);
    ltrDLine(ctx, [ltrVMix(sl.L[2], sl.R[2], 0.25), ltrVMix(sl.L[3], sl.R[3], 0.4)], 'rgba(13,15,26,0.5)', 1.2);
    ltrDLit(ctx, sl.outline, ex, 0.85, 1.8);
  }
  // a pulseira fina e a mão
  const [ux, uy] = ltrVUnit(e, h), b = ltrVMix(e, h, 0.84), w = 4.8 * s;
  ltrDLine(ctx, [[b[0] - uy * w, b[1] + ux * w], [b[0] + uy * w, b[1] - ux * w]], LTR_INK, 4 * s);
  ltrDLine(ctx, [[b[0] - uy * w, b[1] + ux * w], [b[0] + uy * w, b[1] - ux * w]], LTR_C.brass, 2.2 * s);
  const atk = F && F.st === 'attack';
  ltrDHand(ctx, S, e, h, back, atk ? (LTR_OPEN_MV.has(F.mv) ? 1 : 0) : 0.45, back || (ex && ex.aux > 0.3));
}

// ---------- tronco: peito nu, casaco aberto, colar, faixa ----------
function ltrDTorsoPts(S, fr) {
  const s = S.R.s, T = fr.T, at = (a, b) => ltrVAt(S, fr, a, b);
  // as costas curvadas: a corcunda fica acima do meio, atrás do ombro
  return [at(T + 1 * s, -5 * s), at(T - 6 * s, -14 * s), at(T - 18 * s, -18.5 * s), at(T * 0.42, -15.5 * s), at(5 * s, -13 * s), at(-4 * s, -14.5 * s), at(-4 * s, 12 * s), at(8 * s, 10.5 * s), at(T * 0.45, 9.5 * s), at(T - 14 * s, 13 * s), at(T - 4 * s, 10 * s), at(T + 1 * s, 5 * s)];
}
function ltrDTorso(ctx, S, ex, fr) {
  const s = S.R.s, T = fr.T, at = (a, b) => ltrVAt(S, fr, a, b), pts = ltrDTorsoPts(S, fr);
  ltrDSoft(ctx, pts, LTR_C.skin, LTR_INK, 2.4);
  // costelas e clavícula no peito magro
  for (let i = 0; i < 4; i++) ltrDCurve(ctx, at(T - (17 + i * 6) * s, 1 * s), at(T - (20 + i * 6) * s, 7 * s), at(T - (17.5 + i * 6) * s, (11.6 - i * 0.5) * s), 'rgba(84,42,22,0.55)', 1.2);
  ltrDCurve(ctx, at(T - 5 * s, 0), at(T - 8 * s, 5 * s), at(T - 6 * s, 10 * s), 'rgba(208,144,92,0.9)', 1.6);
  // o casaco: do pescoço às costas, com a aba da frente aberta
  const front = [at(T + 1 * s, 3 * s), at(T - 12 * s, 6 * s), at(T * 0.5, 3.5 * s), at(8 * s, 3 * s), at(-9 * s, 6 * s)];
  const coat = [at(T + 2.5 * s, -5 * s), at(T - 5 * s, -15 * s), at(T - 18 * s, -20 * s), at(T * 0.42, -17 * s), at(4 * s, -15 * s), at(-10 * s, -18 * s), at(-12 * s, -6 * s)].concat(front.slice().reverse());
  ltrDFill(ctx, coat, LTR_C.indigo, LTR_INK, 2.2);
  // sombra do lado oposto, pregas que caem do ombro e a barra
  ltrDFill(ctx, [at(T - 5 * s, -14 * s), at(T - 18 * s, -19 * s), at(T * 0.42, -16 * s), at(4 * s, -14 * s), at(-9 * s, -17 * s), at(-10 * s, -9 * s), at(T * 0.4, -9 * s), at(T - 14 * s, -11 * s)], 'rgba(10,12,24,0.45)', null);
  ltrDCurve(ctx, at(T - 8 * s, -2 * s), at(T * 0.5, -7 * s), at(-6 * s, -5 * s), 'rgba(13,15,26,0.7)', 1.5);
  ltrDCurve(ctx, at(T - 16 * s, 1 * s), at(T * 0.45, -2 * s), at(-7 * s, 1 * s), 'rgba(80,96,150,0.55)', 1.3);
  ltrDLine(ctx, [at(-8.5 * s, -17 * s), at(-10 * s, -6 * s), at(-7.6 * s, 5.4 * s)], LTR_C.saffron, 2.4 * s);
  // a lapela dobrada mostra o forro
  ltrDLine(ctx, front, LTR_INK, 5.6 * s); ltrDLine(ctx, front, LTR_C.saffron, 3.4 * s);
  ltrDLine(ctx, front.map(p => [p[0] + fr.nx * 0.9 * s, p[1] + fr.ny * 0.9 * s]), 'rgba(255,217,138,0.6)', 0.9);
  ltrDLit(ctx, coat, ex, 0.9, 2);
  // o colar de contas com a argola de osso
  for (let i = 0; i <= 6; i++) {
    const k = i / 6, p = at(T - (2 + Math.sin(k * Math.PI) * 17) * s, lerp(-1, 10.5, k) * s);
    ctx.fillStyle = i === 3 ? LTR_C.horn : LTR_C.saffronDeep; circle(ctx, p[0], p[1], (i === 3 ? 3 : 1.9) * s); ctx.fill(); ctx.strokeStyle = LTR_INK; ctx.lineWidth = 0.9; ctx.stroke();
  }
}
function ltrDSash(ctx, S, ex, fr) {
  const s = S.R.s, at = (a, b) => ltrVAt(S, fr, a, b);
  for (const [i, R] of ex.sash.entries()) {
    const rb = ltrDRibbon(R.pts, 5 * s, 9 * s);
    ltrDFill(ctx, rb.outline, i ? LTR_C.saffronDeep : LTR_C.saffron, LTR_INK, 1.5);
    const e = R.pts[R.n - 1], p = R.pts[R.n - 2], q = ltrVMix(e, p, 0.3), [ux, uy] = ltrVUnit(p, e);
    ltrDLine(ctx, [[q[0] - uy * 4 * s, q[1] + ux * 4 * s], [q[0] + uy * 4 * s, q[1] - ux * 4 * s]], LTR_C.flame, 1.3 * s);
  }
  const b = [at(3 * s, -13.6 * s), at(13 * s, -13.2 * s), at(12.4 * s, 10.6 * s), at(3 * s, 12 * s)];
  ltrDFill(ctx, b, LTR_C.saffron, LTR_INK, 1.8);
  for (const k of [0.36, 0.7]) ltrDLine(ctx, [ltrVMix(b[0], b[1], k), ltrVMix(b[3], b[2], k)], 'rgba(90,44,12,0.7)', 1.2);
  const kn = at(8 * s, 9.6 * s);
  ltrDSoft(ctx, [[-4, -4], [4, -5], [6, 1], [2, 5], [-4, 4]].map(([x, y]) => [kn[0] + x * s, kn[1] + y * s]), LTR_C.saffron, LTR_INK, 1.5);
  ltrDLit(ctx, b, ex, 0.8);
}

// ---------- sarongue ----------
// a linha da fenda: entre as duas abas, rente à coxa da frente
function ltrDSlit(ex) { return ex.panels[0].pts.map((p, i) => ltrVMix(p, ex.panels[1].pts[i], 0.44 - i * 0.03)); }
function ltrDSkirt(ctx, S, ex, front) {
  const s = S.R.s, slit = ltrDSlit(ex), edge = ex.panels[front ? 0 : 1].pts;
  const pts = edge.concat(slit.slice().reverse());
  ltrDFill(ctx, pts, front ? LTR_C.indigo : '#191e37', LTR_INK, 2.1);
  // a trama do tecido: losangos miúdos que seguem o pano
  for (let i = 0; i < 2; i++) for (const k of front ? [0.3, 0.72] : [0.2, 0.5, 0.8]) {
    const c = ltrVMix(ltrVMix(edge[i], slit[i], k), ltrVMix(edge[i + 1], slit[i + 1], k), 0.62), d = 2.5 * s;
    ltrDFill(ctx, [[c[0], c[1] - d * 1.3], [c[0] + d, c[1]], [c[0], c[1] + d * 1.3], [c[0] - d, c[1]]], front ? 'rgba(201,118,43,0.75)' : 'rgba(201,118,43,0.45)', null);
  }
  // pregas
  for (const k of front ? [0.5] : [0.34, 0.66]) ltrDLine(ctx, edge.map((p, i) => ltrVMix(p, slit[i], k)), 'rgba(10,12,24,0.55)', 1.4);
  // a barra: faixa açafrão com triângulos de tinta entre dois fios
  const a = edge[3], b = slit[3], a1 = ltrVMix(edge[3], edge[2], 0.52), b1 = ltrVMix(slit[3], slit[2], 0.52);
  ltrDFill(ctx, [a, b, b1, a1], front ? LTR_C.saffron : LTR_C.saffronDeep, LTR_INK, 1.4);
  const n = front ? 4 : 5;
  for (let i = 0; i < n; i++) {
    const p = ltrVMix(a, b, i / n), q = ltrVMix(a, b, (i + 1) / n), t = ltrVMix(ltrVMix(a1, b1, (i + 0.5) / n), ltrVMix(a, b, (i + 0.5) / n), 0.22);
    ltrDFill(ctx, [p, q, t], front ? LTR_C.indigoDeep : LTR_C.ink, null);
  }
  ltrDLine(ctx, [ltrVMix(a1, a, 0.06), ltrVMix(b1, b, 0.06)], front ? LTR_C.flame : 'rgba(255,217,138,0.4)', 1.2);
  ltrDLit(ctx, pts, ex, front ? 0.8 : 0.45);
}

// ---------- cabeça ----------
const LTR_FACE = [[0.6, 0.86], [0.26, 0.96], [0.1, 0.85], [-0.08, 1.06], [-0.27, 1.34], [-0.36, 1.12], [-0.37, 0.95], [-0.47, 1.0], [-0.53, 0.9], [-0.61, 0.96], [-0.74, 0.84], [-0.96, 0.88], [-1.04, 0.62], [-0.88, 0.2], [-0.6, -0.16], [-0.5, -0.6], [-0.06, -0.92], [0.5, -0.86]];
function ltrDFace(ctx, S, ex, H, ko) {
  const r = S.R.hr, s = S.R.s, E = ex.face, at = (a, b) => H.at(a * r, b * r);
  const shp = LTR_FACE.map(([a, b]) => at(a - (a < -0.5 ? E.mouth * 0.09 : 0), b));
  poly(ctx, shp); ctx.closePath(); ctx.fillStyle = LTR_C.skin; ctx.fill(); ctx.strokeStyle = LTR_INK; ctx.lineWidth = 2.3; ctx.lineJoin = 'round'; ctx.stroke();
  // volumes: a cova do rosto, o malar e o lado do nariz
  ltrDSoft(ctx, [at(-0.16, 0.22), at(-0.3, 0.6), at(-0.62, 0.62), at(-0.86, 0.3), at(-0.5, -0.2)], 'rgba(90,44,22,0.55)', null);
  ltrDSoft(ctx, [at(0, 0.3), at(-0.06, 0.74), at(-0.22, 0.72), at(-0.2, 0.3)], 'rgba(214,150,98,0.85)', null);
  ltrDCurve(ctx, at(0.08, 0.86), at(-0.16, 0.96), at(-0.28, 0.98), 'rgba(90,44,22,0.7)', 1.2);
  ltrDCurve(ctx, at(-0.24, 0.88), at(-0.4, 0.74), at(-0.62, 0.74), 'rgba(70,32,16,0.75)', 1.3);
  // orelha comprida com a argola
  ltrDSoft(ctx, [at(0.14, -0.34), at(0.1, -0.1), at(-0.22, -0.12), at(-0.44, -0.26), at(-0.3, -0.42)], LTR_C.skinLit, LTR_INK, 1.5);
  const er = at(-0.56, -0.24); ctx.strokeStyle = LTR_INK; ctx.lineWidth = 3.4 * s; circle(ctx, er[0] - ex.beard.x * 0.2, er[1], 3.2 * s); ctx.stroke(); ctx.strokeStyle = LTR_C.brass; ctx.lineWidth = 1.8 * s; ctx.stroke();
  // o olho
  const e = at(0.06, 0.62), ang = Math.atan2(H.uy, H.ux) + Math.PI / 2;
  if (ko) { ltrDLine(ctx, [at(0.16, 0.5), at(-0.04, 0.74)], LTR_INK, 2); ltrDLine(ctx, [at(-0.04, 0.5), at(0.16, 0.74)], LTR_INK, 2); }
  else if (E.blink || (ex.F && ex.F.anim === 'victory')) ltrDCurve(ctx, at(0.02, 0.42), at(0.12, 0.62), at(0.02, 0.8), LTR_INK, 2);
  else {
    ctx.fillStyle = '#f8efdb'; ctx.beginPath(); ctx.ellipse(e[0], e[1], 4.4 * s, 2.9 * s, ang, 0, TAU); ctx.fill(); ctx.strokeStyle = LTR_INK; ctx.lineWidth = 1.4; ctx.stroke();
    const p = at(0.06, 0.7); ctx.fillStyle = LTR_INK; circle(ctx, p[0], p[1], 1.9 * s); ctx.fill();
    if (ex.glow > 0.1) { const g = at(0.1, 0.67); ctx.fillStyle = ex.lamp && ex.lamp.pale ? LTR_C.pale : LTR_C.flame; circle(ctx, g[0], g[1], 0.8 * s); ctx.fill(); }
    ltrDCurve(ctx, at(0.13, 0.4), at(0.22, 0.62), at(0.12, 0.86), LTR_INK, 2);
  }
  // pés de galinha e a olheira
  ltrDCurve(ctx, at(0.08, 0.34), at(0.12, 0.24), at(0.2, 0.18), 'rgba(80,38,20,0.7)', 1); ltrDCurve(ctx, at(0, 0.34), at(-0.02, 0.24), at(-0.02, 0.16), 'rgba(80,38,20,0.7)', 1);
  ltrDCurve(ctx, at(-0.1, 0.46), at(-0.15, 0.62), at(-0.1, 0.76), 'rgba(80,38,20,0.6)', 1.1);
  // sobrancelha branca de pontas compridas
  const br = E.brow * 0.09;
  const bw = [at(0.26 + br * 0.4, 0.28), at(0.42 + Math.max(0, br), 0.56), at(0.27 + br, 0.98), at(0.22 + br, 0.94), at(0.29 + br * 0.6, 0.6)];
  ltrDFill(ctx, bw, LTR_C.cloth, LTR_INK, 1.2);
  // a boca: aberta mostra o escuro e os dentes de cima
  if (E.mouth > 0.12) {
    const o = E.mouth * 0.17;
    ltrDSoft(ctx, [at(-0.47, 0.94), at(-0.46, 0.6), at(-0.52 - o, 0.62), at(-0.56 - o, 0.9)], '#3a1016', LTR_INK, 1.2);
    ltrDLine(ctx, [at(-0.485, 0.66), at(-0.49, 0.88)], '#f3ead6', 1.7 * s);
  } else ltrDCurve(ctx, at(-0.52, 0.95), at(-0.54, 0.74), at(-0.47, 0.56), LTR_INK, 1.6);
  // bigode fino caído e barbicha em ponta
  const bx = ex.beard.x / r, tip = at(-1.62, 0.98 + bx);
  ltrDFill(ctx, [at(-0.86, 0.94), at(-1.16, 1.02 + bx * 0.5), tip, at(-1.2, 0.72 + bx * 0.5), at(-0.96, 0.58)], LTR_C.cloth, LTR_INK, 1.5);
  ltrDCurve(ctx, at(-0.98, 0.78), at(-1.2, 0.84 + bx * 0.5), at(-1.48, 0.95 + bx), 'rgba(139,119,72,0.8)', 1);
  const mu = [at(-0.37, 1.04), at(-0.5, 1.14 + bx * 0.3), at(-0.98, 1.24 + bx)];
  ltrDCurve(ctx, mu[0], mu[1], mu[2], LTR_INK, 4 * s); ltrDCurve(ctx, mu[0], mu[1], mu[2], LTR_C.cloth, 2.2 * s);
  const m2 = [at(-0.39, 0.9), at(-0.42, 0.66), at(-0.86, 0.5 + bx * 0.6)];
  ltrDCurve(ctx, m2[0], m2[1], m2[2], LTR_INK, 3.8 * s); ltrDCurve(ctx, m2[0], m2[1], m2[2], LTR_C.cloth, 2 * s);
  ltrDLit(ctx, shp, ex, 0.95, 1.8);
}
const LTR_TURBAN = [[0.46, 0.96], [0.66, 1.16], [1.0, 1.02], [1.32, 0.46], [1.32, -0.24], [1.02, -0.92], [0.46, -1.2], [0, -1.06], [0.02, -0.72], [0.38, 0.1]];
// o turbante baixo: quatro voltas de pano cruzadas, a faixa índigo na testa e o nó de onde sai a ponta
function ltrDTurban(ctx, S, ex, H) {
  const r = S.R.hr, s = S.R.s, at = (a, b) => H.at(a * r, b * r);
  const rb = ltrDRibbon(ex.tail.pts, 8 * s, 14 * s, 2 * s);
  ltrDFill(ctx, rb.outline, LTR_C.saffron, LTR_INK, 1.9);
  ltrDLine(ctx, ex.tail.pts.slice(1), 'rgba(90,44,12,0.65)', 1.3);
  const n = LTR_TAIL_N - 1;
  ltrDLine(ctx, [ltrVMix(rb.L[n], rb.L[n - 1], 0.3), ltrVMix(rb.R[n], rb.R[n - 1], 0.3)], LTR_C.indigo, 2.6 * s);
  ltrDLit(ctx, rb.outline, ex, 0.7);
  const body = LTR_TURBAN.map(([a, b]) => at(a, b));
  ltrDSoft(ctx, body, LTR_C.saffron, LTR_INK, 2.4);
  // as voltas: cada uma com a sombra embaixo e o lume em cima
  for (const [a, c, b, lit] of [[[0.6, 1.08], [0.98, 0.3], [0.24, -1.1], 0], [[0.8, 1.06], [1.14, 0.1], [0.62, -1.08], 0], [[1.08, 0.84], [1.08, -0.1], [0.06, -0.96], 0], [[0.7, 1.08], [1.08, 0.24], [0.44, -1.08], 1], [[0.96, 0.96], [1.28, 0.02], [0.82, -0.94], 1]])
    ltrDCurve(ctx, at(...a), at(...c), at(...b), lit ? 'rgba(255,196,110,0.75)' : 'rgba(94,46,12,0.85)', lit ? 1.4 : 1.9);
  // a faixa índigo com pontos, rente à testa
  const bd = [at(0.5, 0.97), at(0.6, 0.4), at(0.36, -0.42), at(0.06, -0.96)];
  ltrDLine(ctx, bd, LTR_INK, 5.4 * s); ltrDLine(ctx, bd, LTR_C.indigo, 3.4 * s);
  for (const k of [0.15, 0.4, 0.65, 0.9]) { const p = ltrVMix(bd[k < 0.5 ? 0 : 1], bd[k < 0.5 ? 1 : 2], k < 0.5 ? k * 2 : k * 2 - 1); ctx.fillStyle = LTR_C.flame; circle(ctx, p[0], p[1], 1 * s); ctx.fill(); }
  ltrDSoft(ctx, [at(0.52, -1.02), at(0.5, -1.34), at(0.2, -1.36), at(0.1, -1.04), at(0.3, -0.9)], LTR_C.saffron, LTR_INK, 1.8);
  ltrDLit(ctx, body, ex, 1, 2.2);
}
function ltrDHead(ctx, S, ex) {
  const s = S.R.s, F = ex.F, H = ltrVHead(S), ko = F && (F.st === 'ko' || F.st === 'koDown');
  const nk = ltrDRibbon([ltrVMix(S.neck, S.hip, 0.08), ltrVMix(S.neck, S.head, 0.62)], 12 * s, 10 * s);
  ltrDFill(ctx, nk.outline, LTR_C.skinDeep, LTR_INK, 2);
  ltrDFace(ctx, S, ex, H, ko);
  ltrDTurban(ctx, S, ex, H);
}

// ---------- contorno de silhueta ----------
function ltrDHaloPass(ctx, S, ex, w, style) {
  const s = S.R.s, fr = ltrVFrame(S), H = ltrVHead(S), r = S.R.hr;
  ctx.strokeStyle = style; ctx.fillStyle = style; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const bone = (pts, width) => { ctx.lineWidth = width + w; poly(ctx, pts); ctx.stroke(); };
  for (const [k, f] of [[S.kB, S.fB], [S.kF, S.fF]]) { bone([S.hip, k], 18 * s); bone([k, [f[0], Math.min(f[1], -1) - 5 * s]], 11 * s); }
  for (const [e, h] of [[S.eB, S.hB], [S.eF, S.hF]]) { bone([S.sh, e], 17 * s); bone([e, h], 9 * s); }
  ctx.lineWidth = w;
  for (const pts of [ltrDTorsoPts(S, fr), ex.panels[0].pts.concat(ex.panels[1].pts.slice().reverse()), LTR_FACE.map(([a, b]) => H.at(a * r, b * r))]) { poly(ctx, pts); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  poly(ctx, LTR_TURBAN.map(([a, b]) => H.at(a * r, b * r))); ctx.closePath(); ctx.fill(); ctx.stroke();
  bone(ex.tail.pts, 11 * s);
  ltrDPuppetHalo(ctx, S, ex, w);
}
function ltrDHalo(ctx, S, ex, vis) {
  if (vis < 0.05) return;
  ctx.save(); ctx.globalAlpha *= vis;
  const warm = ex.lamp && ex.lamp.pale ? '191,224,255' : '255,217,138';
  ltrDHaloPass(ctx, S, ex, 11, `rgba(${warm},${0.16 + 0.18 * ex.glow})`);
  ltrDHaloPass(ctx, S, ex, 6, LTR_INK);
  ctx.restore();
}

Object.assign(LTR_DEF.look, {
  attach: ltrLookAttach,
  // atrás do corpo: a silhueta, o boneco (na mão de trás) e o braço que o segura
  drawBack(ctx, S, view) {
    const ex = view.extra;
    if (!ex) return;
    ltrDHalo(ctx, S, ex, S.P[PX.vis]);
    ctx.save(); ctx.globalAlpha *= S.P[PX.vis];
    ltrDPuppet(ctx, S, ex);
    ctx.restore();
  },
  drawBody(ctx, S, view) {
    const ex = view.extra;
    if (!ex) return;
    const fr = ltrVFrame(S);
    ctx.save(); ctx.globalAlpha *= S.P[PX.vis];
    ltrDArm(ctx, S, ex, S.eB, S.hB, true);
    ltrDLeg(ctx, S, ex, S.kB, S.fB, true);
    ltrDSkirt(ctx, S, ex, false);
    ltrDLeg(ctx, S, ex, S.kF, S.fF, false);
    ltrDSkirt(ctx, S, ex, true);
    ltrDTorso(ctx, S, ex, fr);
    ltrDSash(ctx, S, ex, fr);
    ltrDHead(ctx, S, ex);
    ctx.restore();
  },
  drawFront(ctx, S, view) {
    const ex = view.extra;
    if (!ex) return;
    ctx.save(); ctx.globalAlpha *= S.P[PX.vis];
    ltrDLeaf(ctx, S, ex);
    ltrDArm(ctx, S, ex, S.eF, S.hF, false);
    ctx.restore();
  },
});
