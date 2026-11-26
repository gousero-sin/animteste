// Rōnin da Lâmina Guiada — desenho do corpo e das peças (a lâmina guiada, o rastro, o fio da mente e o HUD ficam em
// draw-ronin-extra.js; o aparelho físico em draw-ronin-rig.js).
// Silhueta a 30%: a CABELEIRA solta em cunha atrás da cabeça, a BAINHA flutuando em diagonal atrás do ombro e o
// TRAPÉZIO do hakama. Alto, magro, ereto, sem chapéu: o hachigane de aço na testa com a faixa de duas pontas, olhos
// fechados, o coque do topo cortado. Kimono musgo quase preto cruzado no peito, haori cinza-aço aberto na frente (com o
// mon de latão nas costas: uma tsuba com uma agulha que gira com o Ímpeto), mangas largas que escondem as mãos, hakama de
// laca marrom com pregas, tabi e sandálias. Contorno de tinta em tudo e fio de luz frio nas peças escuras: lê em fundo
// claro e escuro.
'use strict';

// ---------- ajudas de desenho ----------
function rlnDFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function rlnDSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
const rlnDMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
// faixa afinada ao longo de uma polilinha (lados L e R) e o contorno fechado
function rlnDRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = w0 + (w1 - w0) * k + bulge * Math.sin(Math.PI * k), nn = rlnDSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// brilho macio (aditivo)
function rlnDGlow(ctx, p, r, a, rgb = RLN_STEEL_RGB) {
  if (a < 0.02 || !rlnFin(p) || !(r > 0)) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.15, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.5 * Math.min(1, a)})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// o traço duplo: tinta por baixo e a cor por cima (membros, cordões)
function rlnDStroke(ctx, pts, w, col, ink = RLN_INK, wi = 3) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = ink; ctx.lineWidth = w + wi; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
}
const rlnPal = () => RLN_DEF.look.rln;
const rlnDCloth = (view, kind) => (view.cloths || []).find(c => c.cfg.rln === kind);
// o ângulo do Ímpeto em tela (a agulha do mon e a da tsuba do HUD)
function rlnNeedle(view, F) {
  const ex = view && view.extra;
  if (ex && ex.impS && ex.impS.m > 0.02) return { a: Math.atan2(ex.impS.y, ex.impS.x), m: ex.impS.m };
  const I = F && F.rlnI ? F.rlnI : { x: 0, y: 0 }, m = Math.hypot(I.x, I.y);
  return { a: m > 0.02 ? Math.atan2(I.y, I.x * (F.face || 1)) : -Math.PI / 2, m };
}

// ---------- o mon: uma tsuba de latão com uma agulha ----------
function rlnMon(ctx, c, r, ang, m, s) {
  const P = rlnPal();
  ctx.fillStyle = P.brassDk; circle(ctx, c[0], c[1], r + 1.2 * s); ctx.fill();
  ctx.fillStyle = P.brass; circle(ctx, c[0], c[1], r); ctx.fill();
  ctx.strokeStyle = RLN_INK; ctx.lineWidth = 1.2; circle(ctx, c[0], c[1], r + 1.2 * s); ctx.stroke();
  // o furo do meio e os dois furinhos (kozuka e kogai)
  ctx.fillStyle = P.haoriDk; ctx.beginPath(); ctx.ellipse(c[0], c[1], r * 0.18, r * 0.36, ang + Math.PI / 2, 0, TAU); ctx.fill();
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(c[0] + Math.cos(ang + sd * 1.7) * r * 0.55, c[1] + Math.sin(ang + sd * 1.7) * r * 0.55, r * 0.12, r * 0.2, ang, 0, TAU); ctx.fill(); }
  // a agulha: comprimento pelo Ímpeto (no Silêncio, um toco)
  const L = r * (0.35 + 0.6 * clamp(m, 0, 1));
  ctx.strokeStyle = P.brassHi; ctx.lineWidth = 1.6 * s; ctx.lineCap = 'round';
  poly(ctx, [[c[0] - Math.cos(ang) * r * 0.25, c[1] - Math.sin(ang) * r * 0.25], [c[0] + Math.cos(ang) * L, c[1] + Math.sin(ang) * L]]); ctx.stroke();
  ctx.fillStyle = P.brassHi; circle(ctx, c[0] + Math.cos(ang) * L, c[1] + Math.sin(ang) * L, 1.1 * s); ctx.fill();
}

// ---------- hakama: laca marrom em trapézio, com pregas; tabi e sandália ----------
function rlnFoot(ctx, S, knee, foot, s, back) {
  const P = rlnPal(), f = Math.sign(S.face) || 1;
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  // a sola de palha e o dedão do tabi
  rlnDFill(ctx, [[-10, -1], [-10, 2], [19, 2], [21, -1]], P.tsuka, RLN_INK, 1.3);
  rlnDFill(ctx, [[-9, -10], [-10, -2], [-3, -1], [15, -1], [19, -4], [14, -8], [4, -10]], back ? '#9c978a' : P.band, RLN_INK, 1.4);
  ctx.strokeStyle = 'rgba(10,11,13,0.55)'; ctx.lineWidth = 1; poly(ctx, [[13, -7], [14, -1]]); ctx.stroke();
  // a tira da sandália
  ctx.strokeStyle = P.sageo; ctx.lineWidth = 1.8; poly(ctx, [[12, -2], [6, -8], [0, -3]]); ctx.stroke();
  ctx.restore();
}
function rlnHakamaLeg(ctx, S, knee, foot, s, back, ex) {
  const P = rlnPal(), hip = S.hip, f = Math.sign(S.face) || 1;
  const ank = rlnDMix(knee, foot, 0.9);
  // a barra balança um pouco com o movimento (a seda pesada vem atrás)
  const sway = ex ? clamp(-(ex.F ? ex.F.vx || 0 : 0) * 0.012, -9, 9) * s : 0;
  const hem = [ank[0] + sway, ank[1]];
  const pts = [[hip[0] + f * (back ? -4 : 4) * s, hip[1] - 2 * s], rlnDMix(hip, knee, 0.5), knee, rlnDMix(knee, hem, 0.55), hem];
  const rb = rlnDRibbon(pts, 30 * s, 46 * s, 5 * s);
  const base = back ? '#1a1009' : P.hakama;
  rlnDFill(ctx, rb.outline, base, RLN_INK, 2);
  // as pregas: linhas escuras que abrem para a barra, com o fio de luz na de fora
  ctx.lineCap = 'round';
  for (const u of [0.22, 0.5, 0.78]) {
    const line = [];
    for (let i = 1; i < rb.L.length; i++) line.push(rlnDMix(rb.L[i], rb.R[i], u));
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.3; poly(ctx, line); ctx.stroke();
  }
  if (!back) { ctx.strokeStyle = P.hakamaHi; ctx.lineWidth = 1.4; poly(ctx, rb.L.slice(1)); ctx.stroke(); }
  // a barra: um debrum mais escuro
  const a = rb.L[rb.L.length - 1], b = rb.R[rb.R.length - 1];
  ctx.strokeStyle = RLN_INK; ctx.lineWidth = 3 * s; poly(ctx, [a, b]); ctx.stroke();
  ctx.strokeStyle = 'rgba(214,228,242,0.22)'; ctx.lineWidth = 1; poly(ctx, [rlnDMix(a, rb.L[rb.L.length - 2], 0.12), rlnDMix(b, rb.R[rb.R.length - 2], 0.12)]); ctx.stroke();
  rlnFoot(ctx, S, knee, foot, s, back);
}

// ---------- tronco: kimono cruzado e haori aberto ----------
function rlnTorso(ctx, S, fr, view, F) {
  const s = S.R.s, T = fr.T, tw = 18 * s, ka = fr.fa, P = rlnPal();
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];
  // o haori por cima de tudo (ombro largo, cai reto)
  const body = [at(T * 1.02, -tw * 0.6), at(T * 0.88, -tw * 0.86), at(T * 0.5, -tw * 0.8), at(T * 0.1, -tw * 0.84), at(-6 * s, -tw * 0.9),
    at(-6 * s, tw * 0.86), at(T * 0.22, tw * 0.74), at(T * 0.6, tw * 0.8), at(T * 0.9, tw * 0.72), at(T * 1.02, tw * 0.36)];
  rlnDFill(ctx, body, P.haori, null);
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  // a sombra das costas
  rlnDFill(ctx, [at(T * 1.1, -tw), at(T * 1.1, -tw * 0.35), at(-8 * s, -tw * 0.45), at(-8 * s, -tw)], P.haoriDk, null);
  // o kimono que aparece na abertura do haori, cruzado no peito (gola de baixo clara)
  rlnDFill(ctx, [at(T * 1.04, tw * 0.02), at(T * 1.0, tw * 0.6), at(T * 0.6, tw * 0.86), at(-8 * s, tw * 0.9), at(-8 * s, tw * 0.5), at(T * 0.55, tw * 0.32)], P.kimono, null);
  ctx.strokeStyle = P.band; ctx.lineWidth = 2.6 * s; poly(ctx, [at(T * 1.03, tw * 0.05), at(T * 0.62, tw * 0.62)]); ctx.stroke();
  ctx.strokeStyle = P.kimonoHi; ctx.lineWidth = 1.4 * s; poly(ctx, [at(T * 1.0, tw * 0.3), at(T * 0.55, tw * 0.86)]); ctx.stroke();
  // as dobras do haori
  ctx.strokeStyle = 'rgba(0,0,0,0.42)'; ctx.lineWidth = 1.2;
  poly(ctx, [at(T * 0.8, -tw * 0.25), at(T * 0.2, -tw * 0.1)]); ctx.stroke();
  poly(ctx, [at(T * 0.62, tw * 0.18), at(T * 0.08, tw * 0.28)]); ctx.stroke();
  ctx.restore();
  rlnDFill(ctx, body, null, RLN_INK, 2);
  // a lapela do haori: faixa escura com o fio de luz
  const lap = [at(T * 1.03, -tw * 0.22), at(T * 0.62, tw * 0.3), at(T * 0.08, tw * 0.42)];
  rlnDStroke(ctx, lap, 3.2 * s, P.haoriDk, RLN_INK, 1.6);
  ctx.strokeStyle = P.haoriHi; ctx.lineWidth = 1; poly(ctx, lap); ctx.stroke();
  // os cordões do haori (himo): um nó claro no peito com duas pontas
  const k = at(T * 0.58, tw * 0.46);
  ctx.fillStyle = P.band; circle(ctx, k[0], k[1], 2.6 * s); ctx.fill();
  ctx.strokeStyle = RLN_INK; ctx.lineWidth = 1; circle(ctx, k[0], k[1], 2.6 * s); ctx.stroke();
  ctx.strokeStyle = P.band; ctx.lineWidth = 1.4 * s;
  poly(ctx, [k, at(T * 0.44, tw * 0.6)]); ctx.stroke(); poly(ctx, [k, at(T * 0.46, tw * 0.44)]); ctx.stroke();
  // o mon de latão nas costas, com a agulha do Ímpeto
  const nd = rlnNeedle(view, F);
  rlnMon(ctx, at(T * 0.76, -tw * 0.5), 6.4 * s, nd.a, nd.m, s);
  // a cintura do hakama (a faixa larga por cima do kimono, a placa de trás)
  const band = [at(10 * s, -tw * 0.92), at(10 * s, tw * 0.9), at(-4 * s, tw * 0.92), at(-4 * s, -tw * 0.94)];
  rlnDFill(ctx, band, P.hakama, RLN_INK, 1.5);
  rlnDFill(ctx, [at(18 * s, -tw * 0.95), at(16 * s, -tw * 0.45), at(-2 * s, -tw * 0.5), at(-2 * s, -tw * 0.98)], P.hakamaHi, RLN_INK, 1.3);
  ctx.strokeStyle = P.kimonoHi; ctx.lineWidth = 1.3 * s; poly(ctx, [at(4 * s, -tw * 0.9), at(4 * s, tw * 0.88)]); ctx.stroke();
}

// o haori que cai na frente até o joelho (aberto: a aba da frente balança com o passo)
function rlnHaoriFront(ctx, S, fr, s, ex) {
  const P = rlnPal(), T = fr.T, ka = fr.fa, tw = 18 * s;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];
  const vx = ex && ex.F ? ex.F.vx || 0 : 0, sw = clamp(-vx * 0.02 + (ex && ex.hSw ? ex.hSw.x[0] : 0), -18, 18) * s, kneeY = Math.min(S.kF[1], S.kB[1]) + 18 * s;
  const top0 = at(T * 0.12, tw * 0.5), top1 = at(T * 0.12, tw * 0.88), drop = Math.max(40 * s, kneeY - top0[1]);
  const pts = [top0, top1, [top1[0] + fr.nx * 2 * s + sw, top1[1] + drop], [top0[0] + sw * 0.8 - fr.nx * 6 * s, top0[1] + drop + 4 * s]];
  rlnDFill(ctx, pts, P.haori, RLN_INK, 1.8);
  ctx.strokeStyle = P.haoriHi; ctx.lineWidth = 1; poly(ctx, [rlnDMix(pts[1], pts[0], 0.12), rlnDMix(pts[2], pts[3], 0.12)]); ctx.stroke();
  ctx.strokeStyle = RLN_INK; ctx.lineWidth = 2.6 * s; poly(ctx, [pts[2], pts[3]]); ctx.stroke();
}

// ---------- mangas largas: o braço em haori e o saco da manga que pende; a mão fica dentro ou sai em mudra ----------
// a mão aparece quando ela não está "na manga" (perto da barriga), quando o braço da frente aponta a lâmina (mudra) ou
// quando a mão de trás segura a bainha
function rlnHandOut(S, fr, hand, isFront, ex) {
  if (isFront && ex && ex.armW > 0.35) return true;
  if (!isFront && S.P[PX.sw] > 0.01) return true;
  const T = fr.T, belly = [S.hip[0] + fr.ux * T * 0.42 + fr.nx * 16 * S.R.s, S.hip[1] + fr.uy * T * 0.42 + fr.ny * 16 * S.R.s];
  return Math.hypot(hand[0] - belly[0], hand[1] - belly[1]) > 34 * S.R.s;
}
function rlnSleeve(ctx, S, el, hand, s, back, ex, out) {
  const P = rlnPal(), sh = S.sh, col = back ? P.haoriDk : P.haori;
  rlnDStroke(ctx, [sh, el, hand], 14 * s, col, RLN_INK, 3.2);
  if (!back) { ctx.strokeStyle = P.haoriHi; ctx.lineWidth = 1; poly(ctx, [rlnDMix(sh, el, 0.15), rlnDMix(el, hand, 0.1)]); ctx.stroke(); }
  // o saco da manga: pende do antebraço para baixo (o mundo puxa, não o braço) e arrasta contra o movimento
  let p = rlnDSide(el, hand, 7 * s);
  if (p[1] > 0) p = [-p[0], -p[1]];
  const vx = ex && ex.F ? ex.F.vx || 0 : 0, lag = clamp(-vx * 0.014, -10, 10) * s;
  const fx = hand[0] - el[0], fy = hand[1] - el[1], fl = Math.hypot(fx, fy) || 1, vert = Math.abs(fy / fl);
  const drop = (30 - vert * 14) * s;
  const cuffT = [hand[0] + p[0], hand[1] + p[1]], cuffB = [hand[0] - p[0], hand[1] - p[1]];
  const bagEnd = [hand[0] - fx / fl * 2 * s + lag, Math.max(hand[1], el[1]) + drop];
  const bagMid = [lerp(el[0], hand[0], 0.45) + lag * 0.6, Math.max(hand[1], el[1]) + drop * 0.92];
  const pts = [[el[0] + p[0], el[1] + p[1]], cuffT, cuffB, [bagEnd[0], Math.min(-2, bagEnd[1])], [bagMid[0], Math.min(-2, bagMid[1])], [el[0] - p[0], el[1] - p[1]]];
  rlnDFill(ctx, pts, col, RLN_INK, 1.8);
  ctx.strokeStyle = 'rgba(0,0,0,0.38)'; ctx.lineWidth = 1.1; poly(ctx, [rlnDMix(cuffB, bagEnd, 0.2), rlnDMix(pts[5], bagMid, 0.6)]); ctx.stroke();
  if (!back) { ctx.strokeStyle = 'rgba(214,228,242,0.28)'; ctx.lineWidth = 1; poly(ctx, [bagMid, bagEnd]); ctx.stroke(); }
  // a boca da manga: o forro escuro (a mão some aí dentro)
  ctx.fillStyle = back ? '#07080a' : P.kimono; ctx.beginPath();
  ctx.ellipse(hand[0], hand[1], 3 * s, 7.4 * s, Math.atan2(p[1], p[0]), 0, TAU); ctx.fill();
  ctx.strokeStyle = RLN_INK; ctx.lineWidth = 1.2; ctx.stroke();
  void out;
}
// a mão que sai da manga: palma estreita, dois dedos apontados (mudra) e o polegar dobrado
function rlnMudraHand(ctx, hand, dir, s, back) {
  const P = rlnPal(), a = Math.atan2(dir[1], dir[0]);
  ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(a);
  const sk = back ? P.skinDk : P.skin;
  ctx.beginPath(); ctx.ellipse(3 * s, 0, 5.6 * s, 3.8 * s, 0, 0, TAU); ctx.fillStyle = sk; ctx.fill(); ctx.strokeStyle = RLN_INK; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.lineCap = 'round';
  for (const o of [-1.4, 1.2]) {
    ctx.strokeStyle = RLN_INK; ctx.lineWidth = 3.2 * s; poly(ctx, [[6 * s, o * s], [16 * s, o * s * 0.6]]); ctx.stroke();
    ctx.strokeStyle = sk; ctx.lineWidth = 1.9 * s; poly(ctx, [[6 * s, o * s], [16 * s, o * s * 0.6]]); ctx.stroke();
  }
  ctx.fillStyle = sk; ctx.beginPath(); ctx.ellipse(4 * s, 3.4 * s, 2.6 * s, 1.6 * s, 0.5, 0, TAU); ctx.fill(); ctx.strokeStyle = RLN_INK; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
}
function rlnArm(ctx, S, fr, isFront, ex) {
  const s = S.R.s, el = isFront ? S.eF : S.eB, hand = isFront ? S.hF : S.hB;
  if (!rlnFin(el) || !rlnFin(hand)) return;
  const out = rlnHandOut(S, fr, hand, isFront, ex);
  rlnSleeve(ctx, S, el, hand, s, !isFront, ex, out);
  if (!out) return;
  const dir = isFront && ex && ex.pointDir && ex.armW > 0.35 ? ex.pointDir : [hand[0] - el[0], hand[1] - el[1]];
  const L = Math.hypot(dir[0], dir[1]) || 1;
  rlnMudraHand(ctx, [hand[0] + dir[0] / L * 2 * s, hand[1] + dir[1] / L * 2 * s], [dir[0] / L, dir[1] / L], s, !isFront);
}

// ---------- a cabeça: rosto de olhos fechados, hachigane, coque cortado, franja ----------
function rlnHead(ctx, S, ex, F) {
  const P = rlnPal(), hr = S.R.hr, c = S.head, f = Math.sign(S.face) || 1, s = S.R.s;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f, at = (a, b) => [c[0] + ux * a * hr + nx * b * hr, c[1] + uy * a * hr + ny * b * hr];
  // pescoço
  rlnDStroke(ctx, [S.neck, rlnDMix(S.neck, c, 0.6)], 7 * s, P.skinDk, RLN_INK, 2.6);
  // a massa de cabelo da nuca, atrás do rosto (o começo da cunha)
  rlnDFill(ctx, [at(0.9, -0.2), at(0.5, -1.12), at(-0.4, -1.24), at(-1.3, -1.0), at(-0.9, -0.3), at(0.1, -0.1)], P.hair, RLN_INK, 1.6);
  // rosto
  ctx.fillStyle = P.skin; circle(ctx, c[0], c[1], hr); ctx.fill();
  ctx.strokeStyle = RLN_INK; ctx.lineWidth = 2.2; circle(ctx, c[0], c[1], hr); ctx.stroke();
  // a calota do cabelo (alto e trás), grossa, com o fio de luz
  const cap = [at(0.42, 0.9), at(0.82, 0.62), at(1.08, 0.14), at(1.0, -0.5), at(0.55, -1.02), at(-0.15, -1.08), at(-0.62, -0.82), at(-0.3, -0.42), at(0.2, -0.18), at(0.36, 0.44)];
  rlnDFill(ctx, cap, P.hair, RLN_INK, 1.4);
  ctx.strokeStyle = P.hairHi; ctx.lineWidth = 1.1;
  poly(ctx, [at(0.72, 0.36), at(0.98, -0.1), at(0.9, -0.55)]); ctx.stroke();
  poly(ctx, [at(0.3, -0.7), at(-0.3, -0.9)]); ctx.stroke();
  // o coque do topo, cortado: um toco desfiado
  const kb = at(1.02, -0.32), kt = at(1.36, -0.5);
  rlnDStroke(ctx, [kb, kt], 4.4 * s, P.hair, RLN_INK, 2);
  ctx.strokeStyle = P.hair; ctx.lineWidth = 1.4 * s;
  for (const o of [-0.22, 0, 0.2]) { poly(ctx, [kt, at(1.5 + Math.abs(o) * 0.3, -0.5 + o)]); ctx.stroke(); }
  ctx.strokeStyle = P.band; ctx.lineWidth = 1.6 * s; poly(ctx, [rlnDMix(kb, kt, 0.35), rlnDMix(kb, kt, 0.55)]); ctx.stroke();
  // o hachigane: a faixa clara em volta da testa e a placa de aço com dois rebites
  rlnDStroke(ctx, [at(0.48, 1.0), at(0.62, 0.1), at(0.66, -0.98)], 3.4 * s, P.band, RLN_INK, 1.8);
  const plate = [at(0.68, 0.38), at(0.66, 1.04), at(0.36, 1.06), at(0.34, 0.4)];
  rlnDFill(ctx, plate, P.plate, RLN_INK, 1.6);
  ctx.strokeStyle = P.plateHi; ctx.lineWidth = 1.2; poly(ctx, [at(0.62, 0.48), at(0.6, 0.96)]); ctx.stroke();
  ctx.fillStyle = '#3a4048'; for (const b of [0.5, 0.92]) { const r = at(0.51, b); circle(ctx, r[0], r[1], 1.1 * s); ctx.fill(); }
  const heat = ex ? ex.heat : 0;
  if (heat > 0.5) rlnDGlow(ctx, at(0.52, 0.7), hr * 0.8, (heat - 0.5) * 1.2);
  // a franja: duas mechas grossas que caem da faixa ao lado do rosto (no Freio, uma cai sobre o rosto)
  const brake = ex ? ex.brake : 0;
  rlnDFill(ctx, [at(0.38, 0.86), at(0.38, 1.0), at(0.08 - brake * 0.3, 1.04 + brake * 0.08), at(0.14, 0.9)], P.hair, RLN_INK, 1.1);
  rlnDFill(ctx, [at(0.36, 0.24), at(0.36, 0.44), at(-0.2, 0.3), at(-0.52, 0.1), at(-0.1, 0.18)], P.hair, RLN_INK, 1.1);
  if (brake > 0.3) rlnDFill(ctx, [at(0.36, 0.6), at(0.36, 0.76), at(-0.1, 0.84), at(-0.3, 0.7)], P.hair, RLN_INK, 1);
  // o olho fechado (a linha da pálpebra para baixo, com cílio), a sobrancelha, o nariz e a boca
  const open = F && F.anim === 'victory' && F.af >= 66 && F.af <= 90;
  const eye = at(0.1, 0.64);
  if (open) {
    rlnDFill(ctx, [[eye[0] - nx * hr * 0.16, eye[1] - ny * hr * 0.16], [eye[0] + ux * hr * 0.09, eye[1] + uy * hr * 0.09], [eye[0] + nx * hr * 0.2, eye[1] + ny * hr * 0.2], [eye[0] - ux * hr * 0.06, eye[1] - uy * hr * 0.06]], '#e8ecef', RLN_INK, 1);
    ctx.fillStyle = '#5c6a76'; circle(ctx, eye[0] + nx * hr * 0.06, eye[1] + ny * hr * 0.06, 1.8 * s); ctx.fill();
  } else {
    ctx.strokeStyle = RLN_INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(eye[0] - nx * hr * 0.16, eye[1] - ny * hr * 0.16);
    ctx.quadraticCurveTo(eye[0] - ux * hr * 0.12, eye[1] - uy * hr * 0.12, eye[0] + nx * hr * 0.2, eye[1] + ny * hr * 0.2); ctx.stroke();
    ctx.lineWidth = 1; poly(ctx, [rlnDMix(eye, [eye[0] - nx * hr * 0.16, eye[1] - ny * hr * 0.16], 0.7), at(-0.06, 0.48)]); ctx.stroke();
  }
  ctx.strokeStyle = RLN_INK; ctx.lineWidth = 1.7; poly(ctx, [at(0.3, 0.46), at(0.32, 0.86)]); ctx.stroke();
  ctx.lineWidth = 1.3; poly(ctx, [at(0.0, 0.97), at(-0.16, 1.1), at(-0.26, 0.98)]); ctx.stroke();
  ctx.lineWidth = 1.1; poly(ctx, [at(-0.48, 0.68), at(-0.44, 0.9)]); ctx.stroke();
  // fio de luz no perfil (lê no fundo escuro)
  ctx.strokeStyle = RLN_LIGHT; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(c[0], c[1], hr + 1.6, Math.atan2(ny, nx) - 0.9, Math.atan2(ny, nx) + 0.5); ctx.stroke();
}

// ---------- a cabeleira: seis mechas grossas e pesadas com o fio de luz ----------
function rlnHair(ctx, ex, s, vis) {
  if (!ex || !ex.hair) return;
  const P = rlnPal();
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // a cunha: a massa que liga as raízes das mechas (da coroa à nuca) até o terço de cima delas
  const R0 = ex.hair[0], R5 = ex.hair[ex.hair.length - 1];
  if (R0.ready && R5.ready && R0.pts.every(rlnFin) && R5.pts.every(rlnFin)) {
    const k = Math.min(3, R0.pts.length - 1), wedge = R0.pts.slice(0, k + 1).concat(R5.pts.slice(0, k + 1).reverse());
    rlnDFill(ctx, wedge, P.hair, RLN_INK, 1.6);
  }
  for (let i = ex.hair.length - 1; i >= 0; i--) {
    const r = ex.hair[i];
    if (!r.ready) continue;
    const pts = catmullPts(r.pts.map(p => [p[0], p[1]]), 2);
    if (pts.length < 3 || !pts.every(rlnFin)) continue;
    // cada mecha afina até a ponta (larga na raiz, fio no fim): nada de tira de largura constante
    const rb = rlnDRibbon(pts, (15 - i * 0.7) * s, 2.4 * s, 4 * s);
    rlnDFill(ctx, rb.outline, P.hair, RLN_INK, 1.4);
    if (i % 2 === 0) { ctx.strokeStyle = P.hairHi; ctx.lineWidth = 1; poly(ctx, rb.L.slice(1, Math.ceil(rb.L.length * 0.75))); ctx.stroke(); }
  }
  ctx.restore();
}
// a aba de trás do haori: o pano é a física do motor; o desenho é daqui, opaco e um tom acima do haori da frente (lê no
// palco escuro), com as dobras e o fio de luz frio na borda inteira
function rlnHaoriBack(ctx, view, S, s, vis) {
  const cl = rlnDCloth(view, 'haori');
  if (!cl || !cl.ready) return;
  rlnHaoriKeep(cl, S);
  const sh = view.shakeX || 0, out = catmullPts(cl.outline(sh), 2);
  if (out.length < 4 || !out.every(rlnFin)) return;
  const P = rlnPal();
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  rlnDFill(ctx, out, P.haoriHi, RLN_INK, 1.8);
  // a sombra do lado de dentro (junto do corpo) e as dobras
  const inner = catmullPts(cl.column(cl.cols - 1, sh), 2);
  ctx.strokeStyle = P.haori; ctx.lineWidth = 6 * s; poly(ctx, inner); ctx.stroke();
  ctx.strokeStyle = P.haoriDk; ctx.lineWidth = 1.6 * s;
  for (let c = 1; c < cl.cols - 1; c++) { poly(ctx, catmullPts(cl.column(c, sh), 2)); ctx.stroke(); }
  ctx.strokeStyle = RLN_LIGHT; ctx.lineWidth = 1.1; poly(ctx, out); ctx.closePath(); ctx.stroke();
  ctx.restore();
}
// as duas pontas da faixa do hachigane (os panos leves da nuca)
function rlnBandTails(ctx, view, S, s, vis) {
  const P = rlnPal();
  ctx.save(); ctx.globalAlpha *= vis;
  for (const k of ['bandA', 'bandB']) {
    const cl = rlnDCloth(view, k);
    if (!cl || !cl.ready) continue;
    // o passo do pano vem depois do aparelho: a trava (nunca acima do nó) é refeita aqui, sobre o estado final do quadro
    rlnBandKeep(cl, S);
    const col = cl.column(Math.max(0, (cl.cols - 1) >> 1), view.shakeX || 0);
    if (col.length < 3 || !col.every(rlnFin)) continue;
    // pano leve: largo no nó, afina e ondula até a ponta (a curva vem dos 7 nós da faixa)
    const pts = catmullPts(col, 3), rb = rlnDRibbon(pts, 5.4 * s, 1.4 * s, 1.2 * s);
    rlnDFill(ctx, rb.outline, k === 'bandA' ? P.band : '#a9a597', RLN_INK, 1.2);
    ctx.strokeStyle = 'rgba(10,11,13,0.35)'; ctx.lineWidth = 0.9; poly(ctx, rb.L.slice(1, Math.ceil(rb.L.length * 0.6))); ctx.stroke();
  }
  ctx.restore();
}

// ---------- a bainha flutuante, o cabo de dentro e o sageo ----------
function rlnSaya(ctx, ex, s, vis) {
  if (!ex || !rlnFin(ex.sayaMouth) || !rlnFin(ex.sayaEnd)) return;
  const P = rlnPal(), m = ex.sayaMouth, e = ex.sayaEnd, d = ex.sayaD;
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineCap = 'round';
  // o sageo: a corda de seda que pende da boca, com a borla
  const sg = ex.sageo;
  if (sg && sg.ready && sg.pts.every(rlnFin)) {
    const pts = catmullPts(sg.pts.map(p => [p[0], p[1]]), 2);
    rlnDStroke(ctx, pts, 2.6 * s, P.sageo, RLN_INK, 2);
    ctx.strokeStyle = P.sageoDk; ctx.lineWidth = 1; ctx.setLineDash && ctx.setLineDash([3, 3]); poly(ctx, pts); ctx.stroke(); ctx.setLineDash && ctx.setLineDash([]);
    const t = pts[pts.length - 1], t0 = pts[pts.length - 3] || pts[0], a = Math.atan2(t[1] - t0[1], t[0] - t0[0]);
    ctx.save(); ctx.translate(t[0], t[1]); ctx.rotate(a - Math.PI / 2);
    rlnDFill(ctx, [[-2.4 * s, 0], [2.4 * s, 0], [4.6 * s, 11 * s], [-4.6 * s, 11 * s]], P.sageo, RLN_INK, 1.2);
    ctx.strokeStyle = P.sageoDk; ctx.lineWidth = 1; for (const x of [-2, 0, 2]) { poly(ctx, [[x * s, 3 * s], [x * 1.5 * s, 11 * s]]); ctx.stroke(); }
    ctx.restore();
  }
  // a bainha: laca preta, a boca e a ponteira de latão, o fio de luz
  const w = 5.2 * s, side = rlnDSide(m, e, w);
  const body = [[m[0] + side[0], m[1] + side[1]], [e[0] + side[0] * 0.8, e[1] + side[1] * 0.8], [e[0] - side[0] * 0.8, e[1] - side[1] * 0.8], [m[0] - side[0], m[1] - side[1]]];
  rlnDFill(ctx, body, P.saya, RLN_INK, 2.2);
  ctx.strokeStyle = P.sayaHi; ctx.lineWidth = 1.4; poly(ctx, [rlnDMix(body[0], body[1], 0.05), rlnDMix(body[0], body[1], 0.9)]); ctx.stroke();
  ctx.strokeStyle = RLN_LIGHT; ctx.lineWidth = 0.9; poly(ctx, [rlnDMix(body[3], body[2], 0.1), rlnDMix(body[3], body[2], 0.7)]); ctx.stroke();
  const ring = (p, k, wk) => { const q = rlnDSide(m, e, w * wk); rlnDFill(ctx, [[p[0] + q[0], p[1] + q[1]], [p[0] + q[0] - d[0] * k, p[1] + q[1] - d[1] * k], [p[0] - q[0] - d[0] * k, p[1] - q[1] - d[1] * k], [p[0] - q[0], p[1] - q[1]]], P.brass, RLN_INK, 1.2); };
  ring(m, 6 * s, 1.15);
  ring([e[0] + d[0] * 8 * s, e[1] + d[1] * 8 * s], 8 * s, 0.95);
  // o kurikata (a argola do sageo)
  const kg = [m[0] - d[0] * 18 * s + side[0] * 1.3, m[1] - d[1] * 18 * s + side[1] * 1.3];
  ctx.fillStyle = P.saya; circle(ctx, kg[0], kg[1], 2.4 * s); ctx.fill(); ctx.strokeStyle = P.brass; ctx.lineWidth = 1; ctx.stroke();
  // a lâmina dentro: o cabo para fora da boca (com o polegar que desencaixa a tsuba no gesto)
  if (!ex.bladeOn && !ex.flying) rlnSheathedHilt(ctx, ex, m, d, s);
  ctx.restore();
}
function rlnSheathedHilt(ctx, ex, m, d, s) {
  const P = rlnPal(), push = (ex.S ? clamp(ex.S.P[PX.aux], 0, 1) : 0) * 7 * s;
  const ts = [m[0] + d[0] * (2 * s + push), m[1] + d[1] * (2 * s + push)], end = [m[0] + d[0] * (RLN_TSUKA * s + push), m[1] + d[1] * (RLN_TSUKA * s + push)];
  rlnDStroke(ctx, [ts, end], 6 * s, P.tsuka, RLN_INK, 2);
  // a amarração em losango do cabo
  const q = rlnDSide(ts, end, 3 * s);
  ctx.strokeStyle = P.tsukaHi; ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    const a = rlnDMix(ts, end, (i - 0.5) / 6), b = rlnDMix(ts, end, (i + 0.5) / 6);
    poly(ctx, [[a[0] + q[0], a[1] + q[1]], [b[0] - q[0], b[1] - q[1]]]); ctx.stroke();
    poly(ctx, [[a[0] - q[0], a[1] - q[1]], [b[0] + q[0], b[1] + q[1]]]); ctx.stroke();
  }
  ctx.fillStyle = P.brass; circle(ctx, end[0], end[1], 2.4 * s); ctx.fill();
  // a tsuba de latão, vista de lado
  const t = rlnDSide(m, end, 7 * s);
  rlnDStroke(ctx, [[ts[0] + t[0], ts[1] + t[1]], [ts[0] - t[0], ts[1] - t[1]]], 2.6 * s, P.brass, RLN_INK, 1.6);
}

Object.assign(RLN_DEF.look, {
  attach: rlnAttach,
  // atrás do corpo: a cabeleira, as pontas da faixa e a bainha (quando não está na mão)
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s;
    rlnHaoriBack(ctx, view, S, s, vis);
    rlnBandTails(ctx, view, S, s, vis);
    rlnHair(ctx, ex, s, vis);
    if (ex && !ex.sayaBound) rlnSaya(ctx, ex, s, vis);
  },
  // o corpo: braço e manga de trás, o hakama, o tronco, a aba do haori e a cabeça
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, fr = rlnFrame(S), F = ex ? ex.F : null;
    ctx.save(); ctx.globalAlpha *= vis;
    rlnArm(ctx, S, fr, false, ex);
    rlnHakamaLeg(ctx, S, S.kB, S.fB, s, true, ex);
    rlnTorso(ctx, S, fr, view, F);
    rlnHakamaLeg(ctx, S, S.kF, S.fF, s, false, ex);
    rlnHaoriFront(ctx, S, fr, s, ex);
    rlnHead(ctx, S, ex, F);
    ctx.restore();
  },
  // na frente: o rastro e a lâmina guiada, a manga da frente com a mudra, o fio da mente e a bainha na mão
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, fr = rlnFrame(S);
    ctx.save(); ctx.globalAlpha *= vis;
    if (ex) rlnDrawTrail(ctx, ex, s);
    if (ex && ex.sayaBound) rlnSaya(ctx, ex, s, 1);
    rlnArm(ctx, S, fr, true, ex);
    if (ex) { rlnDrawThread(ctx, ex, S, s); rlnDrawBlade(ctx, ex, s); }
    ctx.restore();
  },
});
