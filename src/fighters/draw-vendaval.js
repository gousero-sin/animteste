// Vendaval: desenho do corpo, do bambu e dos talismãs. O corpo é o do Monge do Vento (a Ordem do Templo Nevado: túnica
// cruzada em BREU QUENTE, mangas largas presas no antebraço por faixas, a FAIXA AÇAFRÃO com o nó do lado, a calça
// arregaçada e os pés enfaixados, a mala de madeira escura, o selo 風 nas costas; o mais alto da Ordem, ombros em V,
// cabeça raspada e curtida de sol, orelhas de abano, o 風 açafrão na testa), copiado e adaptado. Do feiticeiro:
//  - o BO DE BAMBU verde-palha, de gomos e nós saltados, com o bocal na ponta de trás, seis furos de flauta sob os dedos,
//    a pegada enrolada em cordão açafrão e a ponta da frente cortada em bisel mostrando o oco; o ar enrola nele no sopro;
//  - o cordão com dois talismãs na ponta e os TRÊS TALISMÃS (ofuda de papel com 嵐 em tinta e borda vermelhão) que
//    orbitam o peito — os de trás passam atrás do corpo, os da frente na frente;
//  - as espirais de vento pintadas nos antebraços e o 風 da testa, que acendem ao conjurar; as fitas de ar e as folhas
//    de bambu em volta das pernas quando há corrente no palco.
// Contorno de tinta #0d0f12 em todas as peças; o fio de luz açafrão nas bordas da túnica e do bambu; as peças claras (os
// papéis) levam sombra escura. O HUD fica em draw-vendaval-extra.js.
'use strict';

function vdvFill(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function vdvSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// faixa afinada ao longo de uma polilinha (lados L e R) e o contorno
function vdvRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = vdvSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// brilho macio (aditivo) em volta de um ponto
function vdvGlow(ctx, p, r, a, rgb = VDV_GLOW_RGB) {
  if (a < 0.02) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.15, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.5 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// o fio de luz açafrão: uma linha fina por dentro do contorno (lê no fundo escuro)
function vdvLightThread(ctx, pts, a = 0.75, w = 1.3) {
  ctx.strokeStyle = `rgba(${VDV_SAFFRON_RGB},${a})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  poly(ctx, pts); ctx.stroke();
}

// ---------- os glifos pintados: 風 (testa e selo da Ordem) e 嵐 (os talismãs e o HUD) ----------
function vdvGlyphFeng(ctx, w) {
  ctx.beginPath(); ctx.moveTo(-8, 10); ctx.quadraticCurveTo(-7, -2, -6, -10); ctx.lineTo(6, -10); ctx.lineTo(6, 6); ctx.quadraticCurveTo(7, 10, 11, 9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-3, -6); ctx.lineTo(3, -7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-3, -2); ctx.lineTo(3, -2); ctx.moveTo(0, -5); ctx.lineTo(0, 5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-3, 2); ctx.lineTo(-3, 5); ctx.lineTo(3, 5); ctx.lineTo(3, 2); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1, 4); ctx.lineTo(4, 8); ctx.stroke();
  void w;
}
function vdvGlyph(ctx, x, y, size, color, w, rot = 0, mirror = 1, arashi = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(size * mirror / 20, size / 20);
  ctx.strokeStyle = color; ctx.lineWidth = w * 20 / size; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (arashi) {
    // 嵐: o 山 em cima, o 風 menor embaixo
    ctx.beginPath(); ctx.moveTo(-7, -16); ctx.lineTo(-7, -10); ctx.lineTo(7, -10); ctx.lineTo(7, -16); ctx.moveTo(0, -19); ctx.lineTo(0, -10); ctx.stroke();
    ctx.translate(0, 5); ctx.scale(0.72, 0.72);
  }
  vdvGlyphFeng(ctx, w);
  ctx.restore();
}

// ---------- pernas: calça arregaçada abaixo do joelho, a canela à mostra e o pé enfaixado ----------
function vdvLeg(ctx, S, knee, foot, s, back) {
  const V = VDV_DEF.look.vdv, hip = S.hip;
  const cuff = vdvMix(knee, foot, 0.2), th = vdvMix(hip, knee, 0.5);
  const rb = vdvRibbon([hip, th, knee, cuff], 22 * s, 17 * s, 5 * s);
  vdvFill(ctx, rb.outline, back ? V.robe : V.fold, VDV_INK, 2);
  ctx.strokeStyle = back ? 'rgba(0,0,0,0.45)' : V.robeHi; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  for (const u of [0.35, 0.62]) {
    const i = Math.round(u * (rb.L.length - 1)), a = rb.L[i], b = rb.R[i], m = vdvMix(a, b, 0.5);
    ctx.beginPath(); ctx.moveTo(lerp(a[0], m[0], 0.3), lerp(a[1], m[1], 0.3)); ctx.quadraticCurveTo(m[0], m[1] + 4 * s, lerp(b[0], m[0], 0.4), lerp(b[1], m[1], 0.4)); ctx.stroke();
  }
  const roll = vdvSide(knee, foot, 10 * s), c0 = vdvMix(knee, foot, 0.14), c1 = vdvMix(knee, foot, 0.26);
  vdvFill(ctx, [[c0[0] + roll[0], c0[1] + roll[1]], [c1[0] + roll[0], c1[1] + roll[1]], [c1[0] - roll[0], c1[1] - roll[1]], [c0[0] - roll[0], c0[1] - roll[1]]], back ? V.fold : V.robeHi, VDV_INK, 1.8);
  const ank = vdvMix(knee, foot, 0.9), sh = vdvSide(c1, ank, 5 * s);
  vdvFill(ctx, [[c1[0] + sh[0], c1[1] + sh[1]], [ank[0] + sh[0] * 0.8, ank[1] + sh[1] * 0.8], [ank[0] - sh[0] * 0.8, ank[1] - sh[1] * 0.8], [c1[0] - sh[0], c1[1] - sh[1]]], back ? V.skinShade : V.skin, VDV_INK, 1.6);
  const f = Math.sign(S.face) || 1, up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save(); ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  vdvFill(ctx, [[-8, -13], [-10, -3], [-4, 0], [17, 1], [21, -3], [15, -7], [4, -11]], back ? V.wrapShade : V.wrap, VDV_INK, 1.8);
  ctx.strokeStyle = 'rgba(13,15,18,0.55)'; ctx.lineWidth = 1;
  for (const x of [-4, 2, 8]) { ctx.beginPath(); ctx.moveTo(x - 3, -10); ctx.lineTo(x + 4, -1); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-9, -8); ctx.lineTo(4, -9); ctx.stroke();
  ctx.restore();
}

// ---------- a túnica: cruzada no peito, ombros em V, cintura fina, a faixa açafrão com o nó do lado ----------
function vdvTorso(ctx, S, fr, ex) {
  const V = VDV_DEF.look.vdv, s = S.R.s, T = fr.T, tw = S.R.tw * 1.08, ka = fr.fa;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];
  const body = [at(T * 1.04, -tw * 0.62), at(T * 0.92, -tw * 0.86), at(T * 0.6, -tw * 0.6), at(T * 0.22, -tw * 0.42), at(-16 * s, -tw * 0.62),
    at(-20 * s, tw * 0.56), at(T * 0.22, tw * 0.42), at(T * 0.6, tw * 0.62), at(T * 0.92, tw * 0.8), at(T * 1.04, tw * 0.44)];
  vdvFill(ctx, body, V.robe, null);
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  vdvFill(ctx, [at(T * 1.04, -tw * 0.62), at(T * 0.92, -tw * 0.9), at(T * 0.22, -tw * 0.5), at(-20 * s, -tw * 0.7), at(-20 * s, -tw * 0.2), at(T * 0.9, -tw * 0.3)], 'rgba(0,0,0,0.32)', null);
  const nk = at(T * 1.0, tw * 0.1);
  vdvFill(ctx, [at(T * 1.05, -tw * 0.1), nk, at(T * 0.3, tw * 0.52), at(T * 0.3, tw * 0.3)], V.fold, null);
  vdvFill(ctx, [at(T * 1.05, tw * 0.46), at(T * 0.98, tw * 0.3), at(T * 0.36, -tw * 0.1), at(T * 0.3, tw * 0.16)], V.fold, null);
  vdvFill(ctx, [at(T * 1.03, tw * 0.12), at(T * 1.03, tw * 0.4), at(T * 0.7, tw * 0.3)], V.skinShade, null);
  ctx.strokeStyle = VDV_INK; ctx.lineWidth = 1.8;
  poly(ctx, [at(T * 1.04, tw * 0.46), at(T * 0.3, tw * 0.16)]); ctx.stroke();
  poly(ctx, [at(T * 1.04, -tw * 0.06), at(T * 0.62, tw * 0.3)]); ctx.stroke();
  ctx.strokeStyle = V.robeHi; ctx.lineWidth = 1.2;
  for (const [a, b, c] of [[0.8, -0.4, 0.5], [0.55, -0.2, 0.36], [0.62, 0.5, 0.44]]) {
    const p = at(T * a, tw * b), q = at(T * c, tw * (b + 0.12));
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo((p[0] + q[0]) / 2 + fr.nx * 3, (p[1] + q[1]) / 2 + fr.ny * 3, q[0], q[1]); ctx.stroke();
  }
  // a gola de feiticeiro: a borda da lapela da frente em açafrão escuro, com dois traços de escrita
  ctx.strokeStyle = V.sashDeep; ctx.lineWidth = 2.4 * s; poly(ctx, [at(T * 1.02, tw * 0.42), at(T * 0.34, tw * 0.18)]); ctx.stroke();
  ctx.strokeStyle = 'rgba(13,15,18,0.7)'; ctx.lineWidth = 1;
  for (const u of [0.6, 0.75]) { const p = at(T * u, tw * (0.18 + 0.24 * (u - 0.34) / 0.68)), q = vdvMix(p, at(T * u, tw * 0.5), 0.25); poly(ctx, [p, q]); ctx.stroke(); }
  ctx.restore();
  vdvFill(ctx, body, null, VDV_INK, 2.2);
  vdvLightThread(ctx, [at(T * 1.0, -tw * 0.6), at(T * 0.88, -tw * 0.8), at(T * 0.58, -tw * 0.56)], 0.55 + ex.heat * 0.35);
  // de costas: o selo 風 da Ordem bordado em açafrão num círculo
  if (vdvBackView(S)) {
    const c = at(T * 0.62, 0), r = 12 * s;
    ctx.fillStyle = 'rgba(13,15,18,0.55)'; circle(ctx, c[0], c[1], r + 2); ctx.fill();
    ctx.strokeStyle = VDV_SAFFRON; ctx.lineWidth = 2; circle(ctx, c[0], c[1], r); ctx.stroke();
    vdvGlyph(ctx, c[0], c[1], 15 * s, V.sash, 2.4, Math.atan2(fr.uy, fr.ux) + Math.PI / 2, -fr.f);
  }
  vdvSash(ctx, S, fr, at, tw, s);
}
// a faixa de cintura açafrão, larga, com o nó do lado (as pontas soltas são o pano sashA/sashB)
function vdvSash(ctx, S, fr, at, tw, s) {
  const V = VDV_DEF.look.vdv;
  const band = [at(16 * s, -tw * 0.5), at(16 * s, tw * 0.47), at(-4 * s, tw * 0.5), at(-4 * s, -tw * 0.54)];
  vdvFill(ctx, band, V.sash, VDV_INK, 2);
  vdvFill(ctx, [at(3 * s, -tw * 0.52), at(3 * s, tw * 0.48), at(-4 * s, tw * 0.5), at(-4 * s, -tw * 0.54)], V.sashDeep, null);
  ctx.strokeStyle = V.sashHi; ctx.lineWidth = 1.2; poly(ctx, [at(13 * s, -tw * 0.46), at(13 * s, tw * 0.44)]); ctx.stroke();
  const knot = at(6 * s, -tw * 0.42);
  vdvFill(ctx, [knot, at(-6 * s, -tw * 0.7), at(-2 * s, -tw * 0.86), at(10 * s, -tw * 0.6)], V.sash, VDV_INK, 1.6);
  ctx.fillStyle = V.sashDeep; circle(ctx, knot[0], knot[1], 4.6 * s); ctx.fill();
  ctx.strokeStyle = VDV_INK; ctx.lineWidth = 1.6; circle(ctx, knot[0], knot[1], 4.6 * s); ctx.stroke();
}

// ---------- o braço: a manga até o antebraço, a faixa que a prende, a espiral de vento pintada e a mão ----------
function vdvArm(ctx, sh, el, hand, s, back, ex) {
  const V = VDV_DEF.look.vdv;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const band = vdvMix(el, hand, 0.32);
  ctx.strokeStyle = VDV_INK; ctx.lineWidth = 19 * s; poly(ctx, [sh, el, band]); ctx.stroke();
  ctx.strokeStyle = back ? V.robe : V.fold; ctx.lineWidth = 15 * s; poly(ctx, [sh, el, band]); ctx.stroke();
  if (!back) { ctx.strokeStyle = `rgba(${VDV_SAFFRON_RGB},0.45)`; ctx.lineWidth = 1.2; const o = vdvSide(sh, el, -7 * s); poly(ctx, [[sh[0] + o[0], sh[1] + o[1]], [el[0] + o[0], el[1] + o[1]]]); ctx.stroke(); }
  ctx.strokeStyle = VDV_INK; ctx.lineWidth = 10 * s; poly(ctx, [band, hand]); ctx.stroke();
  ctx.strokeStyle = back ? V.skinShade : V.skin; ctx.lineWidth = 7 * s; poly(ctx, [band, hand]); ctx.stroke();
  // a espiral de vento pintada no antebraço: acende ao conjurar
  const a0 = vdvMix(el, hand, 0.5), a1 = vdvMix(el, hand, 0.82), n = vdvSide(a0, a1, 2.6 * s), lit = back ? 0 : ex.heat;
  ctx.strokeStyle = lit > 0.2 ? `rgba(255,214,140,${0.6 + lit * 0.4})` : `rgba(${VDV_SAFFRON_RGB},${back ? 0.5 : 0.85})`; ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (let i = 0; i <= 10; i++) { const u = i / 10, p = vdvMix(a0, a1, u), w = Math.sin(u * Math.PI * 3) * (1 - u * 0.4); if (i) ctx.lineTo(p[0] + n[0] * w, p[1] + n[1] * w); else ctx.moveTo(p[0] + n[0] * w, p[1] + n[1] * w); }
  ctx.stroke();
  if (lit > 0.3) vdvGlow(ctx, vdvMix(a0, a1, 0.5), 12 * s + lit * 8, lit * 0.5);
  // a faixa que prende a manga no antebraço (tiras cruzadas)
  const w = vdvSide(el, hand, 8 * s), b2 = vdvMix(el, hand, 0.44);
  vdvFill(ctx, [[band[0] + w[0], band[1] + w[1]], [b2[0] + w[0] * 0.8, b2[1] + w[1] * 0.8], [b2[0] - w[0] * 0.8, b2[1] - w[1] * 0.8], [band[0] - w[0], band[1] - w[1]]], back ? V.wrapShade : V.wrap, VDV_INK, 1.6);
  ctx.strokeStyle = 'rgba(13,15,18,0.5)'; ctx.lineWidth = 1;
  poly(ctx, [[band[0] + w[0] * 0.9, band[1] + w[1] * 0.9], [b2[0] - w[0] * 0.7, b2[1] - w[1] * 0.7]]); ctx.stroke();
  vdvFist(ctx, el, hand, s, back);
}
// o punho fechado (também redesenhado por cima do bambu quando as duas mãos o seguram)
function vdvFist(ctx, el, hand, s, back) {
  const V = VDV_DEF.look.vdv, hx = hand[0] - el[0], hy = hand[1] - el[1], hl = Math.hypot(hx, hy) || 1;
  const c = [hand[0] + hx / hl * 2 * s, hand[1] + hy / hl * 2 * s];
  ctx.fillStyle = back ? V.skinShade : V.skin; circle(ctx, c[0], c[1], 5.6 * s); ctx.fill();
  ctx.strokeStyle = VDV_INK; ctx.lineWidth = 1.6; circle(ctx, c[0], c[1], 5.6 * s); ctx.stroke();
  ctx.strokeStyle = 'rgba(13,15,18,0.45)'; ctx.lineWidth = 1; poly(ctx, [[c[0] - hy / hl * 3 * s, c[1] + hx / hl * 3 * s], [c[0] + hx / hl * 3 * s, c[1] + hy / hl * 3 * s]]); ctx.stroke();
}

// ---------- a cabeça: raspada, curtida de sol, orelhas de abano, olhos estreitos e o 風 açafrão na testa ----------
function vdvHead(ctx, S, ex) {
  const V = VDV_DEF.look.vdv, hr = S.R.hr, c = S.head, f = Math.sign(S.face) || 1, s = S.R.s;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f, at = (a, b) => [c[0] + ux * a * hr + nx * b * hr, c[1] + uy * a * hr + ny * b * hr];
  const back = vdvBackView(S), ang = Math.atan2(uy, ux);
  ctx.lineCap = 'round';
  ctx.strokeStyle = VDV_INK; ctx.lineWidth = 11 * s; poly(ctx, [S.neck, vdvMix(S.neck, c, 0.62)]); ctx.stroke();
  ctx.strokeStyle = V.skinShade; ctx.lineWidth = 7.5 * s; poly(ctx, [S.neck, vdvMix(S.neck, c, 0.62)]); ctx.stroke();
  const earB = at(0.05, -0.92);
  ctx.fillStyle = V.skinShade; ctx.beginPath(); ctx.ellipse(earB[0], earB[1], hr * 0.2, hr * 0.32, ang, 0, TAU); ctx.fill();
  ctx.strokeStyle = VDV_INK; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = V.skin; ctx.beginPath(); ctx.ellipse(c[0] + ux * hr * 0.06, c[1] + uy * hr * 0.06, hr * 1.02, hr * 0.94, ang, 0, TAU); ctx.fill();
  ctx.save(); ctx.clip();
  vdvFill(ctx, [at(1.2, -1.2), at(1.2, -0.3), at(0.4, -0.2), at(-0.6, -0.5), at(-1.2, -1.2)], 'rgba(124,87,61,0.55)', null);
  if (!back) { ctx.fillStyle = 'rgba(70,50,36,0.22)'; ctx.beginPath(); ctx.ellipse(at(-0.62, 0.42)[0], at(-0.62, 0.42)[1], hr * 0.5, hr * 0.32, ang, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,230,200,0.22)'; ctx.beginPath(); ctx.ellipse(at(0.62, 0.2)[0], at(0.62, 0.2)[1], hr * 0.34, hr * 0.18, ang, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = VDV_INK; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(c[0] + ux * hr * 0.06, c[1] + uy * hr * 0.06, hr * 1.02, hr * 0.94, ang, 0, TAU); ctx.stroke();
  if (back) {
    const earF = at(0.05, 0.92);
    ctx.fillStyle = V.skinShade; ctx.beginPath(); ctx.ellipse(earF[0], earF[1], hr * 0.2, hr * 0.32, ang, 0, TAU); ctx.fill(); ctx.strokeStyle = VDV_INK; ctx.lineWidth = 1.6; ctx.stroke();
    return;
  }
  const ear = at(0.02, -0.26);
  ctx.fillStyle = V.skin; ctx.beginPath(); ctx.ellipse(ear[0], ear[1], hr * 0.22, hr * 0.34, ang, 0, TAU); ctx.fill();
  ctx.strokeStyle = VDV_INK; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = V.skinShade; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(ear[0], ear[1], hr * 0.1, hr * 0.18, ang, -1, 2); ctx.stroke();
  // o 風 açafrão na testa: acende quando ele conjura
  const fg = at(0.62, 0.52);
  if (ex.heat > 0.2) vdvGlow(ctx, fg, hr * 0.9, ex.heat * 0.6);
  vdvGlyph(ctx, fg[0], fg[1], hr * 0.62, ex.heat > 0.4 ? '#ffd49a' : V.sash, 1.7, ang + Math.PI / 2, f);
  const eye = at(0.18, 0.62), el = hr * 0.26;
  vdvFill(ctx, [[eye[0] - nx * el, eye[1] - ny * el], [eye[0] + ux * hr * 0.07, eye[1] + uy * hr * 0.07], [eye[0] + nx * el * 0.9, eye[1] + ny * el * 0.9], [eye[0] - ux * hr * 0.05, eye[1] - uy * hr * 0.05]], '#f1e6d2', VDV_INK, 1.4);
  ctx.fillStyle = VDV_INK; circle(ctx, eye[0] + nx * el * 0.3, eye[1] + ny * el * 0.3, hr * 0.075); ctx.fill();
  ctx.strokeStyle = VDV_INK; ctx.lineWidth = 2.4; poly(ctx, [at(0.36, 0.28), at(0.4, 0.86)]); ctx.stroke();
  ctx.strokeStyle = 'rgba(70,50,36,0.6)'; ctx.lineWidth = 1; poly(ctx, [at(0.12, 0.92), at(0.24, 0.98)]); ctx.stroke();
  ctx.strokeStyle = VDV_INK; ctx.lineWidth = 1.6; poly(ctx, [at(0.08, 0.96), at(-0.12, 1.12), at(-0.24, 0.98)]); ctx.stroke();
  // a boca: firme; no sopro, os lábios em bico
  ctx.lineWidth = 1.4;
  if (ex.breath > 0.3) { ctx.beginPath(); ctx.ellipse(at(-0.46, 0.9)[0], at(-0.46, 0.9)[1], hr * 0.09, hr * 0.07, ang, 0, TAU); ctx.stroke(); }
  else { poly(ctx, [at(-0.48, 0.66), at(-0.44, 0.92)]); ctx.stroke(); }
}

// ---------- a mala: contas de madeira escura, a conta-guru de bronze e a borla açafrão ----------
function vdvMala(ctx, ex, s) {
  if (!ex || !ex.mala.ready) return;
  const V = VDV_DEF.look.vdv, P = ex.mala.pts, n = P.length, g = n >> 1;
  ctx.strokeStyle = 'rgba(13,15,18,0.85)'; ctx.lineWidth = 1.2; poly(ctx, P); ctx.stroke();
  for (let i = 1; i < n - 1; i++) {
    if (i === g) continue;
    ctx.fillStyle = i % 2 ? V.bead : V.beadHi; circle(ctx, P[i][0], P[i][1], 2.6 * s); ctx.fill();
    ctx.strokeStyle = VDV_INK; ctx.lineWidth = 1; circle(ctx, P[i][0], P[i][1], 2.6 * s); ctx.stroke();
  }
  const q = P[g];
  ctx.strokeStyle = V.sashDeep; ctx.lineWidth = 3.2 * s; poly(ctx, [q, [q[0] + Math.sin(ex.t * 0.05) * 2, q[1] + 13 * s]]); ctx.stroke();
  ctx.strokeStyle = V.sash; ctx.lineWidth = 2 * s; poly(ctx, [q, [q[0] + Math.sin(ex.t * 0.05) * 2, q[1] + 13 * s]]); ctx.stroke();
  ctx.fillStyle = V.bronze; circle(ctx, q[0], q[1], 4 * s); ctx.fill();
  ctx.strokeStyle = VDV_INK; ctx.lineWidth = 1.4; circle(ctx, q[0], q[1], 4 * s); ctx.stroke();
  ctx.fillStyle = V.bronzeHi; circle(ctx, q[0] - 1.2 * s, q[1] - 1.2 * s, 1.2 * s); ctx.fill();
}

// ---------- o bo de bambu ----------
// a curva do bambu (o motor dá as pontas e a flexão) parametrizada pelo comprimento: at(u) com u de 0 (bocal) a 1 (ponta)
function vdvBoCurve(bo) {
  const raw = bo.pts && bo.pts.length > 1 ? bo.pts : [bo.butt, bo.tip];
  const pts = raw.length > 2 ? catmullPts(raw, 3) : raw, n = pts.length, acc = [0];
  for (let i = 1; i < n; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = acc[n - 1] || 1;
  const at = u => {
    const sAt = clamp(u, 0, 1) * total;
    let i = 1;
    while (i < n - 1 && acc[i] < sAt) i++;
    const s0 = acc[i - 1], s1 = acc[i], k = s1 > s0 ? (sAt - s0) / (s1 - s0) : 0;
    const p0 = pts[i - 1], p1 = pts[i], dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1;
    return { x: p0[0] + dx * k, y: p0[1] + dy * k, ux: dx / L, uy: dy / L, nx: -dy / L, ny: dx / L };
  };
  return { pts, total, at };
}
// a hélice: o disco borrado do giro (elipse achatada) e os rastros das duas pontas, no sentido do giro
function vdvHeliDisc(ctx, ex, s) {
  if (!(ex.heli > 0.3) || !ex.heliC || !ex.S) return;
  const k = (ex.heli - 0.3) / 0.7, x = ex.heliC[0], y = ex.heliC[1], rx = ex.heliR, ry = rx * VDV_HELI_TILT;
  const f = Math.sign(ex.S.face) || 1, a = ex.heliA, th = f > 0 ? -a : Math.PI + a, dir = f > 0 ? 1 : -1;
  ctx.save();
  ctx.fillStyle = `rgba(167,162,78,${0.16 * k})`; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(13,15,18,${0.22 * k})`; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.lineCap = 'round';
  for (const end of [0, Math.PI]) for (let i = 0; i < 3; i++) {
    const t0 = th + end + dir * i * 0.32, t1 = t0 + dir * 0.32;
    ctx.strokeStyle = `rgba(${VDV_GLOW_RGB},${(0.7 - i * 0.2) * k})`; ctx.lineWidth = (4.2 - i * 1.2) * s;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, Math.min(t0, t1), Math.max(t0, t1)); ctx.stroke();
  }
  ctx.restore();
}
// o lado iluminado do bambu: o de cima na tela (a luz vem do alto)
function vdvBoSide(q) { return q.ny < 0 ? 1 : -1; }
function vdvBo(ctx, ex, s, vis) {
  const bo = ex.bo;
  if (!bo.tip || !bo.butt) return;
  const V = VDV_DEF.look.vdv, B = vdvBoCurve(bo), at = B.at, w0 = 8 * s, w1 = 6.4 * s;
  const W = u => lerp(w0, w1, u);
  // as bordas do colmo (afina para a ponta)
  const N = 18, L = [], R = [];
  for (let i = 0; i <= N; i++) { const u = i / N, q = at(u), w = W(u) / 2; L.push([q.x + q.nx * w, q.y + q.ny * w]); R.push([q.x - q.nx * w, q.y - q.ny * w]); }
  const outline = L.concat(R.slice().reverse());
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // o ar que enrola no sopro e ao conjurar (atrás do colmo)
  const air = Math.max(ex.breath, ex.heat * 0.7);
  if (air > 0.05) vdvBoAir(ctx, at, s, air, ex.t);
  vdvFill(ctx, outline, null, VDV_INK, 4.4);
  vdvFill(ctx, outline, V.bamboo, null);
  // a luz de um lado e a sombra do outro, ao longo do colmo
  ctx.save(); poly(ctx, outline); ctx.closePath(); ctx.clip();
  const lit = vdvBoSide(at(0.5)), band = (k0, k1, col) => {
    const a = [], b = [];
    for (let i = 0; i <= N; i++) { const u = i / N, q = at(u), w = W(u) / 2; a.push([q.x + q.nx * w * k0 * lit, q.y + q.ny * w * k0 * lit]); b.push([q.x + q.nx * w * k1 * lit, q.y + q.ny * w * k1 * lit]); }
    vdvFill(ctx, a.concat(b.reverse()), col, null);
  };
  band(-1.2, -0.25, 'rgba(60,64,20,0.45)');
  band(0.2, 0.7, V.bambooHi);
  ctx.restore();
  // os nós saltados: o anel escuro, a crista clara e a sombra embaixo; gomos de ~30 u
  const nodes = Math.max(4, Math.round(B.total / (30 * s)));
  for (let k = 1; k < nodes; k++) {
    const u = k / nodes + 0.012 * Math.sin(k * 2.3), q = at(u), w = W(u) / 2 + 1.2 * s;
    ctx.strokeStyle = VDV_INK; ctx.lineWidth = 3.4; poly(ctx, [[q.x + q.nx * w, q.y + q.ny * w], [q.x - q.nx * w, q.y - q.ny * w]]); ctx.stroke();
    ctx.strokeStyle = V.bambooNode; ctx.lineWidth = 2; ctx.stroke();
    const r = [q.x + q.ux * 2.2 * s, q.y + q.uy * 2.2 * s];
    ctx.strokeStyle = 'rgba(240,236,170,0.75)'; ctx.lineWidth = 1; poly(ctx, [[r[0] + q.nx * w * 0.8, r[1] + q.ny * w * 0.8], [r[0] - q.nx * w * 0.8, r[1] - q.ny * w * 0.8]]); ctx.stroke();
  }
  // a pegada do meio: cordão açafrão enrolado em X sobre uma faixa escura
  const g0 = 0.47, g1 = 0.62, gN = 7;
  const gp = []; for (let i = 0; i <= 8; i++) gp.push(at(lerp(g0, g1, i / 8)));
  const gw = u => W(u) / 2 + 0.8 * s;
  vdvFill(ctx, gp.map((q, i) => [q.x + q.nx * gw(lerp(g0, g1, i / 8)), q.y + q.ny * gw(lerp(g0, g1, i / 8))]).concat(gp.slice().reverse().map((q, i) => [q.x - q.nx * gw(lerp(g1, g0, i / 8)), q.y - q.ny * gw(lerp(g1, g0, i / 8))])), V.sashDeep, VDV_INK, 1.4);
  ctx.strokeStyle = V.sash; ctx.lineWidth = 1.6;
  for (let i = 0; i < gN; i++) {
    const a = at(lerp(g0, g1, i / gN)), b = at(lerp(g0, g1, (i + 1) / gN)), wa = gw(lerp(g0, g1, i / gN));
    poly(ctx, [[a.x + a.nx * wa, a.y + a.ny * wa], [b.x - b.nx * wa, b.y - b.ny * wa]]); ctx.stroke();
  }
  // os seis furos de flauta (perto do bocal, sob os dedos): elipses escuras com a borda clara embaixo
  for (let k = 0; k < 6; k++) {
    const u = 0.14 + k * 0.05, q = at(u), o = lit * W(u) * 0.08, c = [q.x + q.nx * o, q.y + q.ny * o], a = Math.atan2(q.uy, q.ux);
    ctx.fillStyle = V.bambooIn; ctx.beginPath(); ctx.ellipse(c[0], c[1], 2.2 * s, 1.5 * s, a, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(240,236,170,0.7)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.ellipse(c[0], c[1], 2.4 * s, 1.7 * s, a, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  // o bocal (ponta de trás): o corte reto com o oco e a lasca do bocal
  vdvBoEnd(ctx, at(0), at(0.02), W(0), s, false);
  // a ponta da frente: cortada em bisel, mostrando o oco
  vdvBoEnd(ctx, at(1), at(0.98), W(1), s, true);
  // o fio de luz açafrão ao longo do lado iluminado
  const thread = []; for (let i = 1; i < N; i++) { const u = i / N, q = at(u), w = W(u) / 2 - 1.2; thread.push([q.x + q.nx * w * lit, q.y + q.ny * w * lit]); }
  vdvLightThread(ctx, thread, 0.55 + ex.heat * 0.4, 1.1);
  ctx.restore();
  if (ex.heat > 0.3) vdvGlow(ctx, [at(1).x, at(1).y], 16 + ex.heat * 18, ex.heat * 0.5);
}
// a ponta do colmo: o oco (elipse escura dentro de um anel claro); `bevel` corta em diagonal
function vdvBoEnd(ctx, q, q2, w, s, bevel) {
  const V = VDV_DEF.look.vdv, dx = q.x - q2.x, dy = q.y - q2.y, L = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx);
  ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(a);
  if (bevel) {
    vdvFill(ctx, [[-2 * s, -w / 2 - 0.6], [5 * s, -w / 2 - 0.6], [-4 * s, w / 2 + 0.6], [-6 * s, w / 2 + 0.6]], V.bambooDeep, VDV_INK, 1.4);
    ctx.fillStyle = V.bambooIn; ctx.beginPath(); ctx.ellipse(0, 0, 1.8 * s, w * 0.34, 0.5, 0, TAU); ctx.fill();
  } else {
    ctx.fillStyle = V.bambooHi; ctx.beginPath(); ctx.ellipse(0, 0, 2.4 * s, w / 2 + 0.4, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = VDV_INK; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = V.bambooIn; ctx.beginPath(); ctx.ellipse(0.2 * s, 0, 1.4 * s, w * 0.3, 0, 0, TAU); ctx.fill();
    // a lasca do bocal (a borda cortada em U do shakuhachi)
    ctx.strokeStyle = 'rgba(13,15,18,0.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(-1.5 * s, -w * 0.3, 1.6 * s, 0, Math.PI); ctx.stroke();
  }
  ctx.restore();
  void L;
}
// as fitas de ar que enrolam no bambu (contorno de tinta, branco e o fio açafrão)
function vdvBoAir(ctx, at, s, a, t) {
  for (let k = 0; k < 2; k++) {
    const pts = [];
    for (let i = 0; i <= 24; i++) { const u = i / 24, q = at(u), off = Math.sin(u * 16 + t * 0.4 + k * Math.PI) * (6 * s + 6 * a); pts.push([q.x + q.nx * off, q.y + q.ny * off]); }
    ctx.globalAlpha = a * 0.9;
    ctx.strokeStyle = 'rgba(13,15,18,0.45)'; ctx.lineWidth = 4; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = k ? `rgba(${VDV_SAFFRON_RGB},0.95)` : 'rgba(255,250,236,0.95)'; ctx.lineWidth = 2; poly(ctx, pts); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// ---------- os talismãs: ofuda de papel com 嵐 em tinta e a borda vermelhão ----------
function vdvTalisman(ctx, x, y, rot, s, alpha, flutter) {
  if (alpha < 0.03) return;
  const V = VDV_DEF.look.vdv, w = 7 * s, h = 17 * s, bend = flutter * 3 * s;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= alpha;
  const shape = [[-w, -h], [w, -h], [w + bend * 0.4, h * 0.3], [w + bend, h], [-w + bend, h], [-w + bend * 0.4, h * 0.3]];
  vdvFill(ctx, shape.map(p => [p[0] + 1.6, p[1] + 1.6]), 'rgba(13,15,18,0.45)', null);
  vdvFill(ctx, shape, V.paper, VDV_INK, 1.5);
  // a borda vermelhão por dentro e a escrita em tinta
  ctx.strokeStyle = V.vermilion; ctx.lineWidth = 1.1; vdvFill(ctx, shape.map(p => [p[0] * 0.72, p[1] * 0.86]), null, V.vermilion, 1);
  vdvGlyph(ctx, bend * 0.4, -h * 0.25, 10 * s, VDV_INK, 1.3, 0, 1, true);
  ctx.strokeStyle = 'rgba(13,15,18,0.7)'; ctx.lineWidth = 1;
  for (const yy of [0.35, 0.55]) poly(ctx, [[-w * 0.4 + bend * 0.5, h * yy], [w * 0.4 + bend * 0.5, h * yy]]), ctx.stroke();
  ctx.restore();
}
function vdvTalismans(ctx, ex, s, vis, front) {
  for (const T of ex.tal) {
    if (front ? T.depth < 0 : T.depth >= 0) continue;
    const a = T.k * vis * (front ? 1 : 0.85);
    if (T.burn > 0.05) {
      vdvGlow(ctx, [T.x, T.y], 30 * s * (1.4 - T.burn), T.burn, '255,200,120');
      ctx.save(); ctx.globalAlpha = T.burn; ctx.strokeStyle = `rgba(${VDV_SAFFRON_RGB},1)`; ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) { const g = i * 1.26 + ex.t * 0.1, r0 = 6 * s, r1 = (14 + (1 - T.burn) * 26) * s; poly(ctx, [[T.x + Math.cos(g) * r0, T.y + Math.sin(g) * r0], [T.x + Math.cos(g) * r1, T.y + Math.sin(g) * r1]]); ctx.stroke(); }
      ctx.restore();
    }
    if (a > 0.03) {
      if (ex.aura > 0.2 || ex.breath > 0.3) vdvGlow(ctx, [T.x, T.y], 20 * s, a * 0.5);
      vdvTalisman(ctx, T.x, T.y, T.rot, s * (0.85 + 0.15 * T.k), a, Math.sin(ex.t * 0.3 + T.a));
    }
  }
}
// o cordão na ponta do bambu e os dois talismãs pendurados
function vdvCord(ctx, ex, s, vis) {
  const R = ex.cord;
  if (!R.ready) return;
  const P = R.pts;
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const line = catmullPts(P.map(p => [p[0], p[1]]), 2);
  ctx.strokeStyle = VDV_INK; ctx.lineWidth = 3; poly(ctx, line); ctx.stroke();
  ctx.strokeStyle = VDV_DEF.look.vdv.sash; ctx.lineWidth = 1.5; poly(ctx, line); ctx.stroke();
  ctx.restore();
  for (const i of [3, 6]) {
    const a = P[Math.min(R.n - 1, i)], b = P[Math.max(0, i - 1)];
    vdvTalisman(ctx, a[0], a[1] + 14 * s * 0.6, Math.atan2(a[0] - b[0], b[1] - a[1]) * -0.6, s * 0.7, vis, Math.sin(ex.t * 0.4 + i));
  }
}

// ---------- a aura: fitas de ar e folhas de bambu em volta das pernas quando há corrente no palco ----------
function vdvLeaf(ctx, x, y, ang, L, alpha) {
  const V = VDV_DEF.look.vdv;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha *= alpha;
  ctx.beginPath(); ctx.moveTo(-L, 0); ctx.quadraticCurveTo(-L * 0.2, -L * 0.28, L, 0); ctx.quadraticCurveTo(-L * 0.2, L * 0.22, -L, 0); ctx.closePath();
  ctx.fillStyle = V.leaf; ctx.fill(); ctx.strokeStyle = VDV_INK; ctx.lineWidth = 1.3; ctx.stroke();
  ctx.strokeStyle = V.leafHi; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-L * 0.8, 0); ctx.lineTo(L * 0.8, -L * 0.02); ctx.stroke();
  ctx.restore();
}
function vdvAura(ctx, S, ex, s, front) {
  const a = ex.aura;
  if (a < 0.04) return;
  const cx = (S.fF[0] + S.fB[0]) / 2, top = lerp(S.hip[1], S.neck[1], 0.5), H = -top;
  ctx.save(); ctx.lineCap = 'round';
  for (let k = 0; k < 2; k++) {
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20, ang = u * 9 + ex.t * 0.12 + k * Math.PI, z = Math.sin(ang);
      if (front ? z < 0 : z >= 0) { if (pts.length > 1) break; pts.length = 0; continue; }
      pts.push([cx + Math.cos(ang) * (46 + 16 * u) * s, -u * H * 0.92 - 6]);
    }
    if (pts.length < 2) continue;
    ctx.globalAlpha = a * (front ? 0.85 : 0.5);
    ctx.strokeStyle = 'rgba(13,15,18,0.4)'; ctx.lineWidth = 4; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = k ? `rgba(${VDV_SAFFRON_RGB},1)` : 'rgba(255,250,236,1)'; ctx.lineWidth = 1.8; poly(ctx, pts); ctx.stroke();
  }
  ctx.restore();
  for (let i = 0; i < 5; i++) {
    const ang = ex.t * 0.05 * (1 + i * 0.13) + i * 1.3, z = Math.sin(ang);
    if (front ? z < 0 : z >= 0) continue;
    const x = cx + Math.cos(ang) * (54 + i * 7) * s, y = -20 - ((ex.t * (0.9 + i * 0.2) + i * 47) % (H * 0.9));
    vdvLeaf(ctx, x, y, ang * 1.7, 7 * s, a * (front ? 1 : 0.7));
  }
}

// ---------- os panos: as mangas largas, as pontas da faixa e a tira de talismã ----------
function vdvClothPiece(ctx, view, cl, ex, vis) {
  if (!cl || !cl.ready) return;
  const V = VDV_DEF.look.vdv, sx = view.shakeX || 0, first = cl.column(0, sx), last = cl.column(cl.cols - 1, sx);
  if (first.length < 2 || last.length < 2) return;
  const A = catmullPts(first, 2), B = catmullPts(last, 2), kind = cl.cfg.vdv, sash = kind === 'sashA' || kind === 'sashB', paper = kind === 'paper';
  const outline = A.concat(B.slice().reverse());
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (paper) vdvFill(ctx, outline.map(p => [p[0] + 1.5, p[1] + 1.5]), 'rgba(13,15,18,0.45)', null);
  vdvFill(ctx, outline, paper ? V.paper : sash ? (kind === 'sashA' ? V.sash : V.sashDeep) : kind === 'sleeveB' ? V.robe : V.fold, null);
  ctx.save(); poly(ctx, outline); ctx.closePath(); ctx.clip();
  const n = Math.min(A.length, B.length);
  if (paper) {
    // a tira de talismã: a borda vermelhão e a escrita em colunas
    ctx.strokeStyle = V.vermilion; ctx.lineWidth = 1; for (const k of [0.18, 0.82]) { const line = []; for (let i = 0; i < n; i++) line.push(vdvMix(A[i], B[i], k)); poly(ctx, line); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(13,15,18,0.75)'; ctx.lineWidth = 1.2;
    for (let i = 2; i < n - 2; i += 2) { const p = vdvMix(A[i], B[i], 0.35), q = vdvMix(A[i], B[i], 0.65); poly(ctx, [p, q]); ctx.stroke(); }
  } else {
    ctx.strokeStyle = sash ? 'rgba(163,90,22,0.8)' : `rgba(90,74,60,${0.7 + ex.breath * 0.3})`; ctx.lineWidth = 1.2;
    for (let k = 1; k < 4; k++) { const line = []; for (let i = 0; i < n; i++) line.push(vdvMix(A[i], B[i], k / 4)); poly(ctx, line); ctx.stroke(); }
    if (!sash) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; poly(ctx, A.concat(A.map((p, i) => vdvMix(p, B[i], 0.3)).reverse())); ctx.closePath(); ctx.fill(); }
  }
  ctx.restore();
  ctx.strokeStyle = VDV_INK; ctx.lineWidth = paper ? 1.5 : 2; poly(ctx, outline); ctx.closePath(); ctx.stroke();
  if (!sash && !paper) vdvLightThread(ctx, [A[A.length - 1], ...B.slice(Math.floor(B.length * 0.75)).reverse()], 0.5 + ex.breath * 0.4);
  else if (sash) { ctx.strokeStyle = VDV_INK; ctx.lineWidth = 1; for (let i = 0; i < 3; i++) { const p = vdvMix(A[A.length - 1], B[B.length - 1], (i + 0.5) / 3); poly(ctx, [p, [p[0], p[1] + 5]]); ctx.stroke(); } }
  ctx.restore();
}
const vdvCloth = (view, kind) => (view.cloths || []).find(c => c.cfg.vdv === kind);

Object.assign(VDV_DEF.look, {
  attach: vdvAttach,
  // atrás do corpo: guarda o bambu (o bambu genérico do motor não sai), os talismãs de trás, a aura de trás, as pontas
  // da faixa e a manga de trás
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s;
    if (!ex) return;
    ex.bo.tip = S.tip || null; ex.bo.butt = S.butt || null; ex.bo.pts = S.staffPts || null;
    S.tip = null; S.butt = null; S.staffPts = null;
    vdvAura(ctx, S, ex, s, false);
    vdvTalismans(ctx, ex, s, vis, false);
    // o bambu atrás do corpo (canal de profundidade da pose, ou fugindo do rosto)
    if (ex.boBack) { ctx.save(); ctx.globalAlpha = vis; vdvHeliDisc(ctx, ex, s); vdvBo(ctx, ex, s, 1); vdvCord(ctx, ex, s, 1); ctx.restore(); }
    vdvClothPiece(ctx, view, vdvCloth(view, 'sashB'), ex, vis);
    vdvClothPiece(ctx, view, vdvCloth(view, 'sashA'), ex, vis);
  },
  // o corpo: o braço de trás, a manga de trás, as pernas, a túnica, a tira de talismã, a cabeça e a mala
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s;
    if (!ex) return;
    const fr = vdvFrame(S);
    ctx.save(); ctx.globalAlpha = vis;
    vdvArm(ctx, S.sh, S.eB, S.hB, s, true, ex);
    vdvClothPiece(ctx, view, vdvCloth(view, 'sleeveB'), ex, 1);
    vdvLeg(ctx, S, S.kB, S.fB, s, true);
    vdvLeg(ctx, S, S.kF, S.fF, s, false);
    vdvTorso(ctx, S, fr, ex);
    vdvClothPiece(ctx, view, vdvCloth(view, 'paper'), ex, 1);
    vdvHead(ctx, S, ex);
    if (!vdvBackView(S)) vdvMala(ctx, ex, s);
    ctx.restore();
  },
  // na frente: o bambu (a mão de trás redesenhada por cima quando o segura), o cordão dos talismãs, o braço da frente,
  // a manga, os talismãs da frente e a aura da frente
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s;
    if (!ex) return;
    S.tip = ex.bo.tip; S.butt = ex.bo.butt; S.staffPts = ex.bo.pts;
    ctx.save(); ctx.globalAlpha = vis;
    if (!ex.boBack) {
      vdvHeliDisc(ctx, ex, s);
      vdvBo(ctx, ex, s, 1);
      if (S.P[PX.sbw] > 0.5 && !vdvBackView(S)) vdvFist(ctx, S.eB, S.hB, s, true);
      vdvCord(ctx, ex, s, 1);
    }
    vdvArm(ctx, S.sh, S.eF, S.hF, s, false, ex);
    vdvClothPiece(ctx, view, vdvCloth(view, 'sleeveF'), ex, 1);
    ctx.restore();
    vdvTalismans(ctx, ex, s, vis, true);
    vdvAura(ctx, S, ex, s, true);
  },
});
