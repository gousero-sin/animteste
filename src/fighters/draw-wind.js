// Monge do Vento: desenho do corpo e das peças. A Ordem do Templo Nevado: túnica cruzada no peito, em BREU QUENTE (os
// outros monges são de preto frio), mangas largas presas no antebraço por faixas, a FAIXA DE CINTURA AÇAFRÃO com o nó do
// lado, a calça arregaçada e os pés enfaixados, a mala de madeira escura e o selo 風 nas costas. Ele é o mais alto: ombros
// em V, cintura fina; cabeça raspada, rosto curtido de sol, olhos abertos e estreitos, orelhas de abano e o traço de 風 em
// açafrão na testa — nada no rosto. Na mão, o TESSEN de ferro (nove lâminas enegrecidas, borda e rebite de bronze, abre em
// 150°); nas costas, o MASTRO de bambu com a verga, o cordão de bandeiras e o sino. Contorno de tinta #0d0f12 em todas as
// peças; o fio de luz açafrão só nas bordas da túnica, do mastro e do tessen; peças claras (a bandeira branca, a tira de
// papel) levam sombra escura. O HUD (a biruta) fica em draw-wind-extra.js.
'use strict';

function vntFill(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function vntSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// faixa afinada ao longo de uma polilinha (lados L e R) e o contorno
function vntRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = vntSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// brilho macio (aditivo) em volta de um ponto
function vntGlow(ctx, p, r, a, rgb = VNT_GLOW_RGB) {
  if (a < 0.02) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.15, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.5 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// o fio de luz açafrão: uma linha fina por dentro do contorno (lê no fundo escuro)
function vntLightThread(ctx, pts, a = 0.75, w = 1.3) {
  ctx.strokeStyle = `rgba(${VNT_SAFFRON_RGB},${a})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  poly(ctx, pts); ctx.stroke();
}

// ---------- o 風: o traço pintado (testa, selo das costas, HUD) ----------
// desenhado em traços (não em fonte): a moldura 几, a diagonal que corta e o miolo
function vntGlyph(ctx, x, y, size, color, w, rot = 0, mirror = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(size * mirror / 20, size / 20);
  ctx.strokeStyle = color; ctx.lineWidth = w * 20 / size; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-8, 10); ctx.quadraticCurveTo(-7, -2, -6, -10); ctx.lineTo(6, -10); ctx.lineTo(6, 6); ctx.quadraticCurveTo(7, 10, 11, 9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-3, -6); ctx.lineTo(3, -7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-3, -2); ctx.lineTo(3, -2); ctx.moveTo(0, -5); ctx.lineTo(0, 5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-3, 2); ctx.lineTo(-3, 5); ctx.lineTo(3, 5); ctx.lineTo(3, 2); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1, 4); ctx.lineTo(4, 8); ctx.stroke();
  ctx.restore();
}

// ---------- pernas: calça arregaçada abaixo do joelho, a canela à mostra e o pé enfaixado ----------
function vntLeg(ctx, S, knee, foot, s, back) {
  const V = VNT_DEF.look.vnt, hip = S.hip;
  const cuff = vntMix(knee, foot, 0.2), th = vntMix(hip, knee, 0.5);
  const rb = vntRibbon([hip, th, knee, cuff], 22 * s, 17 * s, 5 * s);
  vntFill(ctx, rb.outline, back ? V.robe : V.fold, VNT_INK, 2);
  // dobras da calça e a barra arregaçada (rolo grosso)
  ctx.strokeStyle = back ? 'rgba(0,0,0,0.45)' : V.robeHi; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  for (const u of [0.35, 0.62]) {
    const i = Math.round(u * (rb.L.length - 1)), a = rb.L[i], b = rb.R[i], m = vntMix(a, b, 0.5);
    ctx.beginPath(); ctx.moveTo(lerp(a[0], m[0], 0.3), lerp(a[1], m[1], 0.3)); ctx.quadraticCurveTo(m[0], m[1] + 4 * s, lerp(b[0], m[0], 0.4), lerp(b[1], m[1], 0.4)); ctx.stroke();
  }
  const roll = vntSide(knee, foot, 10 * s), c0 = vntMix(knee, foot, 0.14), c1 = vntMix(knee, foot, 0.26);
  vntFill(ctx, [[c0[0] + roll[0], c0[1] + roll[1]], [c1[0] + roll[0], c1[1] + roll[1]], [c1[0] - roll[0], c1[1] - roll[1]], [c0[0] - roll[0], c0[1] - roll[1]]], back ? V.fold : V.robeHi, VNT_INK, 1.8);
  // a canela de pele curtida
  const ank = vntMix(knee, foot, 0.9), sh = vntSide(c1, ank, 5 * s);
  vntFill(ctx, [[c1[0] + sh[0], c1[1] + sh[1]], [ank[0] + sh[0] * 0.8, ank[1] + sh[1] * 0.8], [ank[0] - sh[0] * 0.8, ank[1] - sh[1] * 0.8], [c1[0] - sh[0], c1[1] - sh[1]]], back ? V.skinShade : V.skin, VNT_INK, 1.6);
  // o pé enfaixado: tiras claras cruzadas e o contorno de tinta
  const f = Math.sign(S.face) || 1, up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save(); ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  vntFill(ctx, [[-8, -13], [-10, -3], [-4, 0], [17, 1], [21, -3], [15, -7], [4, -11]], back ? V.wrapShade : V.wrap, VNT_INK, 1.8);
  ctx.strokeStyle = 'rgba(13,15,18,0.55)'; ctx.lineWidth = 1;
  for (const x of [-4, 2, 8]) { ctx.beginPath(); ctx.moveTo(x - 3, -10); ctx.lineTo(x + 4, -1); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-9, -8); ctx.lineTo(4, -9); ctx.stroke();
  ctx.restore();
}

// ---------- a túnica: cruzada no peito, ombros em V, cintura fina, a faixa açafrão com o nó do lado ----------
function vntTorso(ctx, S, fr, view, ex) {
  const V = VNT_DEF.look.vnt, s = S.R.s, T = fr.T, tw = S.R.tw * 1.08, ka = fr.fa;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];
  // ombros largos em V, cintura fina; a barra da túnica cai um pouco abaixo da faixa
  const body = [at(T * 1.04, -tw * 0.62), at(T * 0.92, -tw * 0.86), at(T * 0.6, -tw * 0.6), at(T * 0.22, -tw * 0.42), at(-16 * s, -tw * 0.62),
    at(-20 * s, tw * 0.56), at(T * 0.22, tw * 0.42), at(T * 0.6, tw * 0.62), at(T * 0.92, tw * 0.8), at(T * 1.04, tw * 0.44)];
  vntFill(ctx, body, V.robe, null);
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  // a sombra das costas e a dobra funda do peito
  vntFill(ctx, [at(T * 1.04, -tw * 0.62), at(T * 0.92, -tw * 0.9), at(T * 0.22, -tw * 0.5), at(-20 * s, -tw * 0.7), at(-20 * s, -tw * 0.2), at(T * 0.9, -tw * 0.3)], 'rgba(0,0,0,0.32)', null);
  // a gola cruzada: a lapela da direita por cima da da esquerda, em V até a faixa
  const nk = at(T * 1.0, tw * 0.1);
  vntFill(ctx, [at(T * 1.05, -tw * 0.1), nk, at(T * 0.3, tw * 0.52), at(T * 0.3, tw * 0.3)], V.fold, null);
  vntFill(ctx, [at(T * 1.05, tw * 0.46), at(T * 0.98, tw * 0.3), at(T * 0.36, -tw * 0.1), at(T * 0.3, tw * 0.16)], V.fold, null);
  // a pele do peito no decote
  vntFill(ctx, [at(T * 1.03, tw * 0.12), at(T * 1.03, tw * 0.4), at(T * 0.7, tw * 0.3)], V.skinShade, null);
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 1.8;
  poly(ctx, [at(T * 1.04, tw * 0.46), at(T * 0.3, tw * 0.16)]); ctx.stroke();
  poly(ctx, [at(T * 1.04, -tw * 0.06), at(T * 0.62, tw * 0.3)]); ctx.stroke();
  // as dobras do pano (o tronco dobra para o vento)
  ctx.strokeStyle = V.robeHi; ctx.lineWidth = 1.2;
  for (const [a, b, c] of [[0.8, -0.4, 0.5], [0.55, -0.2, 0.36], [0.62, 0.5, 0.44]]) {
    const p = at(T * a, tw * b), q = at(T * c, tw * (b + 0.12));
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo((p[0] + q[0]) / 2 + fr.nx * 3, (p[1] + q[1]) / 2 + fr.ny * 3, q[0], q[1]); ctx.stroke();
  }
  ctx.restore();
  vntFill(ctx, body, null, VNT_INK, 2.2);
  // o fio de luz nas bordas da túnica (ombro de trás e costas)
  vntLightThread(ctx, [at(T * 1.0, -tw * 0.6), at(T * 0.88, -tw * 0.8), at(T * 0.58, -tw * 0.56)], 0.55 + ex.heat * 0.35);
  // de costas: o selo 風 bordado em açafrão num círculo
  if (vntBackView(S)) {
    const c = at(T * 0.62, 0), r = 12 * s;
    ctx.fillStyle = 'rgba(13,15,18,0.55)'; circle(ctx, c[0], c[1], r + 2); ctx.fill();
    ctx.strokeStyle = VNT_SAFFRON; ctx.lineWidth = 2; circle(ctx, c[0], c[1], r); ctx.stroke();
    vntGlyph(ctx, c[0], c[1], 15 * s, V.sash, 2.4, Math.atan2(fr.uy, fr.ux) + Math.PI / 2, -fr.f);
  }
  vntSash(ctx, S, fr, at, tw, s);
}
// a faixa de cintura açafrão, larga, com o nó do lado (as pontas soltas são o pano sashA/sashB)
function vntSash(ctx, S, fr, at, tw, s) {
  const V = VNT_DEF.look.vnt;
  const band = [at(16 * s, -tw * 0.5), at(16 * s, tw * 0.47), at(-4 * s, tw * 0.5), at(-4 * s, -tw * 0.54)];
  vntFill(ctx, band, V.sash, VNT_INK, 2);
  vntFill(ctx, [at(3 * s, -tw * 0.52), at(3 * s, tw * 0.48), at(-4 * s, tw * 0.5), at(-4 * s, -tw * 0.54)], V.sashDeep, null);
  ctx.strokeStyle = V.sashHi; ctx.lineWidth = 1.2; poly(ctx, [at(13 * s, -tw * 0.46), at(13 * s, tw * 0.44)]); ctx.stroke();
  const knot = at(6 * s, -tw * 0.42);
  vntFill(ctx, [knot, at(-6 * s, -tw * 0.7), at(-2 * s, -tw * 0.86), at(10 * s, -tw * 0.6)], V.sash, VNT_INK, 1.6);
  ctx.fillStyle = V.sashDeep; circle(ctx, knot[0], knot[1], 4.6 * s); ctx.fill();
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 1.6; circle(ctx, knot[0], knot[1], 4.6 * s); ctx.stroke();
}

// ---------- o braço: a manga da túnica até o antebraço, a faixa que a prende, o antebraço e a mão ----------
function vntArm(ctx, sh, el, hand, s, back, ex) {
  const V = VNT_DEF.look.vnt;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const band = vntMix(el, hand, 0.32);
  // a manga larga (o pano solto é o look.cloth; aqui o corpo dela)
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 19 * s; poly(ctx, [sh, el, band]); ctx.stroke();
  ctx.strokeStyle = back ? V.robe : V.fold; ctx.lineWidth = 15 * s; poly(ctx, [sh, el, band]); ctx.stroke();
  if (!back) { ctx.strokeStyle = `rgba(${VNT_SAFFRON_RGB},0.45)`; ctx.lineWidth = 1.2; const o = vntSide(sh, el, -7 * s); poly(ctx, [[sh[0] + o[0], sh[1] + o[1]], [el[0] + o[0], el[1] + o[1]]]); ctx.stroke(); }
  // o antebraço de pele curtida
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 10 * s; poly(ctx, [band, hand]); ctx.stroke();
  ctx.strokeStyle = back ? V.skinShade : V.skin; ctx.lineWidth = 7 * s; poly(ctx, [band, hand]); ctx.stroke();
  // a faixa que prende a manga no antebraço (tiras cruzadas)
  const w = vntSide(el, hand, 8 * s), b2 = vntMix(el, hand, 0.44);
  vntFill(ctx, [[band[0] + w[0], band[1] + w[1]], [b2[0] + w[0] * 0.8, b2[1] + w[1] * 0.8], [b2[0] - w[0] * 0.8, b2[1] - w[1] * 0.8], [band[0] - w[0], band[1] - w[1]]], back ? V.wrapShade : V.wrap, VNT_INK, 1.6);
  ctx.strokeStyle = 'rgba(13,15,18,0.5)'; ctx.lineWidth = 1;
  poly(ctx, [[band[0] + w[0] * 0.9, band[1] + w[1] * 0.9], [b2[0] - w[0] * 0.7, b2[1] - w[1] * 0.7]]); ctx.stroke();
  // a mão: punho fechado
  const hx = hand[0] - el[0], hy = hand[1] - el[1], hl = Math.hypot(hx, hy) || 1;
  const c = [hand[0] + hx / hl * 2 * s, hand[1] + hy / hl * 2 * s];
  ctx.fillStyle = back ? V.skinShade : V.skin; circle(ctx, c[0], c[1], 5.6 * s); ctx.fill();
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 1.6; circle(ctx, c[0], c[1], 5.6 * s); ctx.stroke();
  if (ex && ex.heat > 0.3 && !back) vntGlow(ctx, c, 14 * s + ex.heat * 10, ex.heat * 0.5);
}

// ---------- a cabeça: raspada, curtida de sol, orelhas de abano, olhos estreitos e o 風 açafrão na testa ----------
function vntHead(ctx, S, ex) {
  const V = VNT_DEF.look.vnt, hr = S.R.hr, c = S.head, f = Math.sign(S.face) || 1, s = S.R.s;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f, at = (a, b) => [c[0] + ux * a * hr + nx * b * hr, c[1] + uy * a * hr + ny * b * hr];
  const back = vntBackView(S);
  // pescoço comprido
  ctx.lineCap = 'round';
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 11 * s; poly(ctx, [S.neck, vntMix(S.neck, c, 0.62)]); ctx.stroke();
  ctx.strokeStyle = V.skinShade; ctx.lineWidth = 7.5 * s; poly(ctx, [S.neck, vntMix(S.neck, c, 0.62)]); ctx.stroke();
  // a orelha de trás (de abano) aparece atrás da cabeça
  const earB = at(0.05, -0.92);
  ctx.fillStyle = V.skinShade; ctx.beginPath(); ctx.ellipse(earB[0], earB[1], hr * 0.2, hr * 0.32, Math.atan2(uy, ux), 0, TAU); ctx.fill();
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 1.6; ctx.stroke();
  // o crânio raspado (um pouco alongado para cima) e a sombra da barba por fazer
  ctx.fillStyle = V.skin; ctx.beginPath(); ctx.ellipse(c[0] + ux * hr * 0.06, c[1] + uy * hr * 0.06, hr * 1.02, hr * 0.94, Math.atan2(uy, ux), 0, TAU); ctx.fill();
  ctx.save(); ctx.clip();
  vntFill(ctx, [at(1.2, -1.2), at(1.2, -0.3), at(0.4, -0.2), at(-0.6, -0.5), at(-1.2, -1.2)], 'rgba(124,87,61,0.55)', null);
  if (!back) { ctx.fillStyle = 'rgba(70,50,36,0.22)'; ctx.beginPath(); ctx.ellipse(at(-0.62, 0.42)[0], at(-0.62, 0.42)[1], hr * 0.5, hr * 0.32, Math.atan2(uy, ux), 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,230,200,0.22)'; ctx.beginPath(); ctx.ellipse(at(0.62, 0.2)[0], at(0.62, 0.2)[1], hr * 0.34, hr * 0.18, Math.atan2(uy, ux), 0, TAU); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(c[0] + ux * hr * 0.06, c[1] + uy * hr * 0.06, hr * 1.02, hr * 0.94, Math.atan2(uy, ux), 0, TAU); ctx.stroke();
  if (back) {
    // de costas: a nuca raspada e as duas orelhas
    const earF = at(0.05, 0.92);
    ctx.fillStyle = V.skinShade; ctx.beginPath(); ctx.ellipse(earF[0], earF[1], hr * 0.2, hr * 0.32, Math.atan2(uy, ux), 0, TAU); ctx.fill(); ctx.strokeStyle = VNT_INK; ctx.lineWidth = 1.6; ctx.stroke();
    return;
  }
  // a orelha da frente, de abano, com a dobra
  const ear = at(0.02, -0.26);
  ctx.fillStyle = V.skin; ctx.beginPath(); ctx.ellipse(ear[0], ear[1], hr * 0.22, hr * 0.34, Math.atan2(uy, ux), 0, TAU); ctx.fill();
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = V.skinShade; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(ear[0], ear[1], hr * 0.1, hr * 0.18, Math.atan2(uy, ux), -1, 2); ctx.stroke();
  // o 風 açafrão pintado na testa
  const fg = at(0.62, 0.52);
  vntGlyph(ctx, fg[0], fg[1], hr * 0.62, V.sash, 1.7, Math.atan2(uy, ux) + Math.PI / 2, f);
  // o olho: aberto e estreito, a íris escura; a sobrancelha grossa, a ruga do sol
  const eye = at(0.18, 0.62), el = hr * 0.26;
  vntFill(ctx, [[eye[0] - nx * el, eye[1] - ny * el], [eye[0] + ux * hr * 0.07, eye[1] + uy * hr * 0.07], [eye[0] + nx * el * 0.9, eye[1] + ny * el * 0.9], [eye[0] - ux * hr * 0.05, eye[1] - uy * hr * 0.05]], '#f1e6d2', VNT_INK, 1.4);
  ctx.fillStyle = VNT_INK; circle(ctx, eye[0] + nx * el * 0.3, eye[1] + ny * el * 0.3, hr * 0.075); ctx.fill();
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 2.4; poly(ctx, [at(0.36, 0.28), at(0.4, 0.86)]); ctx.stroke();
  ctx.strokeStyle = 'rgba(70,50,36,0.6)'; ctx.lineWidth = 1; poly(ctx, [at(0.12, 0.92), at(0.24, 0.98)]); ctx.stroke();
  // o nariz de perfil e a boca firme
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 1.6; poly(ctx, [at(0.08, 0.96), at(-0.12, 1.12), at(-0.24, 0.98)]); ctx.stroke();
  ctx.lineWidth = 1.4; poly(ctx, [at(-0.48, 0.66), at(-0.44, 0.92)]); ctx.stroke();
}

// ---------- a mala: contas de madeira escura, a conta-guru de bronze e a borla açafrão ----------
function vntMala(ctx, ex, s) {
  if (!ex || !ex.mala.ready) return;
  const V = VNT_DEF.look.vnt, P = ex.mala.pts, n = P.length, g = n >> 1;
  ctx.strokeStyle = 'rgba(13,15,18,0.85)'; ctx.lineWidth = 1.2; poly(ctx, P); ctx.stroke();
  for (let i = 1; i < n - 1; i++) {
    if (i === g) continue;
    ctx.fillStyle = i % 2 ? V.bead : V.beadHi; circle(ctx, P[i][0], P[i][1], 2.6 * s); ctx.fill();
    ctx.strokeStyle = VNT_INK; ctx.lineWidth = 1; circle(ctx, P[i][0], P[i][1], 2.6 * s); ctx.stroke();
  }
  const q = P[g];
  // a borla açafrão pendurada da conta-guru
  ctx.strokeStyle = V.sashDeep; ctx.lineWidth = 3.2 * s; poly(ctx, [q, [q[0] + Math.sin(ex.t * 0.05) * 2, q[1] + 13 * s]]); ctx.stroke();
  ctx.strokeStyle = V.sash; ctx.lineWidth = 2 * s; poly(ctx, [q, [q[0] + Math.sin(ex.t * 0.05) * 2, q[1] + 13 * s]]); ctx.stroke();
  ctx.fillStyle = V.bronze; circle(ctx, q[0], q[1], 4 * s); ctx.fill();
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 1.4; circle(ctx, q[0], q[1], 4 * s); ctx.stroke();
  ctx.fillStyle = V.bronzeHi; circle(ctx, q[0] - 1.2 * s, q[1] - 1.2 * s, 1.2 * s); ctx.fill();
}

// ---------- o tessen: fechado, um bastão de ferro; aberto, nove lâminas enegrecidas em 150° ----------
function vntTessen(ctx, S, ex, s) {
  if (!S.sigil) return;
  const V = VNT_DEF.look.vnt, a = S.hF, b = S.sigil, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  if (L < 4) return;
  const ang = Math.atan2(dy, dx), open = clamp(S.P[PX.aux], 0, 1), f = Math.sign(S.face) || 1;
  // o leque abre para cima da linha da mão (do lado de fora do corpo), até 150°
  const spread = open * 150 * DEG, a0 = ang - f * spread * 0.5, a1 = ang + f * spread * 0.5;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (open > 0.04) {
    const N = 9, R = L, arc = [];
    for (let i = 0; i <= 18; i++) { const t = lerp(a0, a1, i / 18); arc.push([a[0] + Math.cos(t) * R, a[1] + Math.sin(t) * R]); }
    const outline = [a].concat(arc);
    vntFill(ctx, outline, V.ironDeep, null);
    // as nove lâminas, alternando o tom do ferro, e as varetas
    for (let k = 0; k < N; k++) {
      const t0 = lerp(a0, a1, k / N), t1 = lerp(a0, a1, (k + 1) / N);
      vntFill(ctx, [a, [a[0] + Math.cos(t0) * R, a[1] + Math.sin(t0) * R], [a[0] + Math.cos(t1) * R, a[1] + Math.sin(t1) * R]], k % 2 ? V.iron : '#30353b', null);
    }
    ctx.strokeStyle = V.ironHi; ctx.lineWidth = 1;
    for (let k = 1; k < N; k++) { const t = lerp(a0, a1, k / N); poly(ctx, [[a[0] + Math.cos(t) * R * 0.18, a[1] + Math.sin(t) * R * 0.18], [a[0] + Math.cos(t) * R * 0.96, a[1] + Math.sin(t) * R * 0.96]]); ctx.stroke(); }
    // a borda de bronze no arco e o fio de luz açafrão
    ctx.strokeStyle = V.bronze; ctx.lineWidth = 3.2 * s; poly(ctx, arc); ctx.stroke();
    vntFill(ctx, outline, null, VNT_INK, 2);
    vntLightThread(ctx, arc.map(p => [lerp(a[0], p[0], 0.9), lerp(a[1], p[1], 0.9)]), 0.5 + ex.heat * 0.4, 1.2);
    // as duas varetas grossas de fora (as guardas de ferro)
    for (const t of [a0, a1]) { ctx.strokeStyle = VNT_INK; ctx.lineWidth = 5 * s; poly(ctx, [a, [a[0] + Math.cos(t) * R, a[1] + Math.sin(t) * R]]); ctx.stroke(); ctx.strokeStyle = V.ironHi; ctx.lineWidth = 2.2 * s; ctx.stroke(); }
  } else {
    // fechado: o bastão de ferro, um pouco mais largo na ponta, com os gomos das lâminas
    const w0 = 3.6 * s, w1 = 4.8 * s, nx = -Math.sin(ang), ny = Math.cos(ang);
    const bar = [[a[0] + nx * w0, a[1] + ny * w0], [b[0] + nx * w1, b[1] + ny * w1], [b[0] + Math.cos(ang) * 3 * s, b[1] + Math.sin(ang) * 3 * s], [b[0] - nx * w1, b[1] - ny * w1], [a[0] - nx * w0, a[1] - ny * w0]];
    vntFill(ctx, bar, V.iron, VNT_INK, 2);
    ctx.strokeStyle = V.ironDeep; ctx.lineWidth = 1;
    for (const u of [0.3, 0.5, 0.7]) { const p = vntMix(a, b, u); poly(ctx, [[p[0] + nx * w0, p[1] + ny * w0], [p[0] - nx * w0, p[1] - ny * w0]]); ctx.stroke(); }
    vntLightThread(ctx, [[a[0] + nx * (w0 - 1), a[1] + ny * (w0 - 1)], [b[0] + nx * (w1 - 1), b[1] + ny * (w1 - 1)]], 0.6 + ex.heat * 0.4, 1.2);
    ctx.strokeStyle = V.bronze; ctx.lineWidth = 2.4 * s; const tip = vntMix(a, b, 0.94); poly(ctx, [[tip[0] + nx * w1, tip[1] + ny * w1], [tip[0] - nx * w1, tip[1] - ny * w1]]); ctx.stroke();
  }
  // o rebite de bronze no eixo
  ctx.fillStyle = V.bronze; circle(ctx, a[0], a[1], 3.6 * s); ctx.fill();
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 1.4; circle(ctx, a[0], a[1], 3.6 * s); ctx.stroke();
  ctx.fillStyle = V.bronzeHi; circle(ctx, a[0] - s, a[1] - s, 1.2 * s); ctx.fill();
  ctx.restore();
  if (ex.heat > 0.3) vntGlow(ctx, b, 16 + ex.heat * 16, ex.heat * 0.5);
}

// ---------- o mastro de bambu com a verga ----------
function vntMast(ctx, ex, s, vis) {
  const V = VNT_DEF.look.vnt, m = ex.mast;
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineCap = 'round';
  const bamboo = (p, q, w) => {
    ctx.strokeStyle = VNT_INK; ctx.lineWidth = w + 4; poly(ctx, [p, q]); ctx.stroke();
    ctx.strokeStyle = V.bamboo; ctx.lineWidth = w; poly(ctx, [p, q]); ctx.stroke();
    const o = vntSide(p, q, w * 0.22);
    ctx.strokeStyle = V.bambooHi; ctx.lineWidth = 1.2; poly(ctx, [[p[0] + o[0], p[1] + o[1]], [q[0] + o[0], q[1] + o[1]]]); ctx.stroke();
    // os nós do bambu
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.floor(L / (26 * s)));
    for (let i = 1; i <= n; i++) {
      const c = vntMix(p, q, i / (n + 0.6)), w2 = vntSide(p, q, w * 0.62);
      ctx.strokeStyle = V.bambooDeep; ctx.lineWidth = 2; poly(ctx, [[c[0] + w2[0], c[1] + w2[1]], [c[0] - w2[0], c[1] - w2[1]]]); ctx.stroke();
    }
  };
  bamboo(m.base, m.top, 6 * s);
  vntLightThread(ctx, [vntMix(m.base, m.top, 0.1), vntMix(m.base, m.top, 0.9)].map(p => { const o = vntSide(m.base, m.top, -3.2 * s); return [p[0] + o[0], p[1] + o[1]]; }), 0.5, 1.1);
  bamboo(m.ya, m.yb, 4 * s);
  // a braçadeira de bronze onde a verga cruza o mastro e a pegada no peito
  ctx.fillStyle = V.bronze; circle(ctx, m.top[0], m.top[1], 4.2 * s); ctx.fill(); ctx.strokeStyle = VNT_INK; ctx.lineWidth = 1.6; circle(ctx, m.top[0], m.top[1], 4.2 * s); ctx.stroke();
  const strap = vntMix(m.base, m.top, 0.08);
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 5 * s; const sw = vntSide(m.base, m.top, 7 * s); poly(ctx, [[strap[0] + sw[0], strap[1] + sw[1]], [strap[0] - sw[0], strap[1] - sw[1]]]); ctx.stroke();
  ctx.strokeStyle = V.sashDeep; ctx.lineWidth = 3 * s; ctx.stroke();
  ctx.restore();
}

// ---------- o cordão de bandeiras e o sino ----------
function vntFlags(ctx, ex, s, vis) {
  const R = ex.rope;
  if (!R.ready) return;
  const V = VNT_DEF.look.vnt, P = R.pts, n = P.length;
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const line = catmullPts(P.map(p => [p[0], p[1]]), 2);
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 3; poly(ctx, line); ctx.stroke();
  ctx.strokeStyle = '#6a5a44'; ctx.lineWidth = 1.4; poly(ctx, line); ctx.stroke();
  // cinco bandeiras quadradas, a cada dois nós, penduradas do cordão (o lado de baixo, seguindo os nós vizinhos)
  for (let k = 0; k < 5; k++) {
    const i = 2 + k * 2, a = P[i], b = P[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    // pende para baixo do cordão (o lado com y maior)
    let hx = -dy, hy = dx; if (hy < 0) { hx = -hx; hy = -hy; }
    const h = 15 * s, fl = Math.sin(ex.t * 0.45 + k * 1.7) * 4 * s * (0.3 + ex.forca / 12);
    const q = [a, b, [b[0] + hx * h + fl, b[1] + hy * h], [a[0] + hx * h * 0.95 + fl * 0.6, a[1] + hy * h * 0.95]];
    const col = V.flags[k], light = k === 1 || k === 4;
    // a sombra escura atrás das claras (lê no fundo claro)
    if (light) vntFill(ctx, q.map(p => [p[0] + 1.5, p[1] + 1.5]), 'rgba(13,15,18,0.45)', null);
    vntFill(ctx, q, col, VNT_INK, 1.6);
    // o cavalo de oração estampado: um traço curto
    const m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2];
    ctx.strokeStyle = light ? 'rgba(13,15,18,0.55)' : 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1;
    poly(ctx, [[m[0] - 3, m[1] + 2], [m[0], m[1] - 2], [m[0] + 3, m[1] + 1]]); ctx.stroke();
  }
  ctx.restore();
  vntBell(ctx, ex, s, vis);
}
// o sino de vento de bronze e a tira de papel (tanzaku); solto na vitória, voa
function vntBell(ctx, ex, s, vis) {
  const V = VNT_DEF.look.vnt, B = ex.bell, P = ex.rope.pts, n = P.length;
  const x = B.free ? B.x : P[n - 1][0], y = B.free ? B.y : P[n - 1][1];
  const rot = B.free ? B.rot : -ex.bellSwing * 0.8;
  ctx.save(); ctx.globalAlpha *= vis; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  // a tira de papel embaixo, que balança mais
  const sw = Math.sin(ex.t * 0.3) * 4 + (ex.rumo * ex.forca) * 0.6;
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 1; poly(ctx, [[0, 6], [sw * 0.3, 14]]); ctx.stroke();
  const pap = [[sw * 0.3 - 4, 14], [sw * 0.3 + 4, 14], [sw + 5, 34], [sw - 3, 34]];
  vntFill(ctx, pap.map(p => [p[0] + 1.4, p[1] + 1.4]), 'rgba(13,15,18,0.45)', null);
  vntFill(ctx, pap, V.paper, VNT_INK, 1.4);
  ctx.strokeStyle = V.sashDeep; ctx.lineWidth = 1; poly(ctx, [[sw * 0.5, 19], [sw * 0.6 + 1, 29]]); ctx.stroke();
  // o sino: a cúpula de bronze, a borda e o badalo
  vntFill(ctx, [[-7, 6], [-6, -2], [-3, -7], [3, -7], [6, -2], [7, 6]], V.bronze, VNT_INK, 1.8);
  ctx.strokeStyle = V.bronzeHi; ctx.lineWidth = 1.2; poly(ctx, [[-4, 4], [-3.5, -3]]); ctx.stroke();
  ctx.fillStyle = '#5d3f1e'; circle(ctx, 0, 7, 1.8); ctx.fill();
  ctx.restore();
  if (ex.ring > 0.05) vntGlow(ctx, [x, y], 18 * s, ex.ring * 0.6, '255,214,150');
}

// ---------- os panos: as mangas largas e as pontas da faixa ----------
function vntClothPiece(ctx, view, cl, ex, vis) {
  if (!cl || !cl.ready) return;
  const V = VNT_DEF.look.vnt, sx = view.shakeX || 0, first = cl.column(0, sx), last = cl.column(cl.cols - 1, sx);
  if (first.length < 2 || last.length < 2) return;
  const A = catmullPts(first, 2), B = catmullPts(last, 2), sash = cl.cfg.vnt === 'sashA' || cl.cfg.vnt === 'sashB', back = cl.cfg.vnt === 'sleeveB';
  const outline = A.concat(B.slice().reverse());
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  vntFill(ctx, outline, sash ? (cl.cfg.vnt === 'sashA' ? V.sash : V.sashDeep) : back ? V.robe : V.fold, null);
  ctx.save(); poly(ctx, outline); ctx.closePath(); ctx.clip();
  // as dobras do pano, da raiz à barra (na vela, mais abertas e claras)
  const n = Math.min(A.length, B.length);
  ctx.strokeStyle = sash ? 'rgba(163,90,22,0.8)' : `rgba(90,74,60,${0.7 + ex.sail * 0.3})`; ctx.lineWidth = 1.2;
  for (let k = 1; k < 4; k++) { const line = []; for (let i = 0; i < n; i++) line.push(vntMix(A[i], B[i], k / 4)); poly(ctx, line); ctx.stroke(); }
  if (!sash) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; poly(ctx, A.concat(A.map((p, i) => vntMix(p, B[i], 0.3)).reverse())); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 2; poly(ctx, outline); ctx.closePath(); ctx.stroke();
  // a barra: fio de luz açafrão na manga; na faixa, o franzido da ponta
  if (!sash) vntLightThread(ctx, [A[A.length - 1], ...B.slice(Math.floor(B.length * 0.75)).reverse()], 0.5 + ex.sail * 0.4);
  else { ctx.strokeStyle = VNT_INK; ctx.lineWidth = 1; for (let i = 0; i < 3; i++) { const p = vntMix(A[A.length - 1], B[B.length - 1], (i + 0.5) / 3); poly(ctx, [p, [p[0], p[1] + 5]]); ctx.stroke(); } }
  ctx.restore();
}
const vntCloth = (view, kind) => (view.cloths || []).find(c => c.cfg.vnt === kind);

Object.assign(VNT_DEF.look, {
  attach: vntAttach,
  // atrás do corpo: o mastro e o cordão (de frente e de lado), as pontas da faixa e a manga de trás
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s;
    if (!ex) return;
    if (!vntBackView(S)) { vntMast(ctx, ex, s, vis); vntFlags(ctx, ex, s, vis); }
    vntClothPiece(ctx, view, vntCloth(view, 'sashB'), ex, vis);
    vntClothPiece(ctx, view, vntCloth(view, 'sashA'), ex, vis);
  },
  // o corpo: o braço de trás, a manga de trás, as pernas, a túnica, a cabeça e a mala
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s;
    if (!ex) return;
    const fr = vntFrame(S);
    ctx.save(); ctx.globalAlpha = vis;
    vntArm(ctx, S.sh, S.eB, S.hB, s, true, ex);
    vntClothPiece(ctx, view, vntCloth(view, 'sleeveB'), ex, 1);
    vntLeg(ctx, S, S.kB, S.fB, s, true);
    vntLeg(ctx, S, S.kF, S.fF, s, false);
    vntTorso(ctx, S, fr, view, ex);
    vntHead(ctx, S, ex);
    if (!vntBackView(S)) vntMala(ctx, ex, s);
    ctx.restore();
  },
  // na frente: de costas, o mastro e o cordão; o braço da frente, a manga e o tessen
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s;
    if (!ex) return;
    ctx.save(); ctx.globalAlpha = vis;
    if (vntBackView(S)) { vntMast(ctx, ex, s, 1); vntFlags(ctx, ex, s, 1); }
    vntArm(ctx, S.sh, S.eF, S.hF, s, false, ex);
    vntClothPiece(ctx, view, vntCloth(view, 'sleeveF'), ex, 1);
    vntTessen(ctx, S, ex, s);
    ctx.restore();
  },
});
