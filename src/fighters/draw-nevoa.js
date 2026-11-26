// Monge da Névoa — desenho do corpo: túnica cruzada de ardósia com o selo 霧 nas costas, faixa anil na cintura, calça
// larga que termina nas canelas enfaixadas e nos pés enfaixados, mangas largas presas no antebraço por faixas anil,
// cabelo prata solto até a cintura que desfia em névoa, véu de gaze do nariz ao queixo, a mala de 18 contas (o calor) e a
// chaleira de ferro atrás do quadril. Contorno de tinta escura e fio de luz anil em tudo que é escuro: lê no templo claro
// e no palco escuro. A sombrinha, a nuvem, a trilha e o HUD ficam em draw-nevoa-extra.js; o aparelho físico em
// draw-nevoa-rig.js.
'use strict';

function nvoFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
// forma escura com fio de luz anil por dentro da borda e contorno de tinta por fora
function nvoDark(ctx, pts, fill, lit = 0.5, ink = 1.9) {
  poly(ctx, pts); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = `rgba(${NVO_ANIL_RGB},${lit})`; ctx.lineWidth = 3.2; ctx.stroke();
  ctx.restore();
  poly(ctx, pts); ctx.closePath();
  ctx.strokeStyle = NVO_INK; ctx.lineWidth = ink; ctx.stroke();
}
function nvoSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
const nvoMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// faixa afinada ao longo de uma polilinha, devolve o contorno
function nvoRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = nvoSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// brilho macio (aditivo)
function nvoGlow(ctx, p, r, a, rgb) {
  if (a < 0.02 || r <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.15, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.55 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// fiapo de névoa: três bolinhas translúcidas que sobem e se abrem
function nvoWisp(ctx, x, y, r, a, t) {
  if (a < 0.02) return;
  for (let i = 0; i < 3; i++) {
    const u = ((t * 0.02 + i / 3) % 1);
    ctx.fillStyle = `rgba(${NVO_MIST_RGB},${a * (1 - u) * 0.45})`;
    circle(ctx, x + Math.sin(t * 0.05 + i * 2) * r * 0.6, y - u * r * 2.2, r * (0.5 + u * 0.8)); ctx.fill();
  }
}
const nvoCloth = (view, kind) => (view.cloths || []).find(c => c.cfg.nvo === kind);

// ---------- pernas: calça larga de ardósia até a canela, a canela e o pé enfaixados ----------
function nvoLeg(ctx, S, knee, foot, s, back, look) {
  const N = look.nvo, hip = S.hip, cuff = nvoMix(knee, foot, 0.4), ank = nvoMix(knee, foot, 0.92);
  const pts = [hip, nvoMix(hip, knee, 0.5), knee, cuff];
  const rb = nvoRibbon(pts, 24 * s, 19 * s, 6 * s);
  nvoDark(ctx, rb.outline, back ? N.robeShade : N.robe, back ? 0.25 : 0.5);
  // dobra do joelho
  ctx.strokeStyle = back ? 'rgba(0,0,0,0.4)' : N.robeHi; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  const i = 2, a = rb.L[i], b = rb.R[i], m = nvoMix(a, b, 0.5);
  ctx.beginPath(); ctx.moveTo(lerp(a[0], m[0], 0.3), lerp(a[1], m[1], 0.3)); ctx.quadraticCurveTo(m[0], m[1] + 5 * s, lerp(b[0], m[0], 0.3), lerp(b[1], m[1], 0.3)); ctx.stroke();
  // a canela enfaixada: faixas em diagonal
  const sh = nvoSide(cuff, ank, 6 * s);
  const shin = [[cuff[0] + sh[0], cuff[1] + sh[1]], [ank[0] + sh[0] * 0.8, ank[1] + sh[1] * 0.8], [ank[0] - sh[0] * 0.8, ank[1] - sh[1] * 0.8], [cuff[0] - sh[0], cuff[1] - sh[1]]];
  nvoFill(ctx, shin, back ? N.wrapShade : N.wrap, NVO_INK, 1.5);
  ctx.strokeStyle = back ? 'rgba(13,16,19,0.45)' : 'rgba(13,16,19,0.35)'; ctx.lineWidth = 1;
  for (let k = 1; k < 5; k++) {
    const p = nvoMix(cuff, ank, k / 5), q = nvoMix(cuff, ank, k / 5 + 0.08);
    poly(ctx, [[p[0] + sh[0] * 0.9, p[1] + sh[1] * 0.9], [q[0] - sh[0] * 0.9, q[1] - sh[1] * 0.9]]); ctx.stroke();
  }
  // a bainha da calça: anel escuro sobre a faixa
  ctx.strokeStyle = NVO_INK; ctx.lineWidth = 3 * s; poly(ctx, [[cuff[0] + sh[0] * 1.6, cuff[1] + sh[1] * 1.6], [cuff[0] - sh[0] * 1.6, cuff[1] - sh[1] * 1.6]]); ctx.stroke();
  // o pé enfaixado (achatado, peso no calcanhar)
  const f = Math.sign(S.face) || 1, up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  nvoFill(ctx, [[-8, -11], [-10, -3], [-5, 0], [15, 1], [19, -3], [14, -7], [3, -10]], back ? N.wrapShade : N.wrap, NVO_INK, 1.6);
  ctx.strokeStyle = 'rgba(13,16,19,0.35)'; ctx.lineWidth = 0.9;
  poly(ctx, [[-2, -9], [4, 0]]); ctx.stroke(); poly(ctx, [[5, -8], [10, 0]]); ctx.stroke();
  ctx.restore();
}

// ---------- tronco: túnica cruzada, abertura no peito com a brasa do calor, faixa anil, saia da túnica ----------
function nvoTorso(ctx, S, fr, look, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.25, N = look.nvo, at = (a, b) => nvoTorsoAt(S, fr, a, b);
  // saia da túnica: da cintura até o meio da coxa, abrindo com as pernas
  const kF = nvoMix(S.hip, S.kF, 0.62), kB = nvoMix(S.hip, S.kB, 0.62), mid = nvoMix(kF, kB, 0.5);
  const skirt = [at(4 * s, -tw * 0.66), at(4 * s, tw * 0.62), [kF[0] + fr.nx * 12 * s, kF[1] + fr.ny * 12 * s], [mid[0], mid[1] + 6 * s], [kB[0] - fr.nx * 12 * s, kB[1] - fr.ny * 12 * s]];
  nvoDark(ctx, skirt, N.robe, 0.45);
  ctx.strokeStyle = 'rgba(54,65,75,0.9)'; ctx.lineWidth = 1.1;
  poly(ctx, [at(0, tw * 0.1), [lerp(mid[0], kF[0], 0.4), lerp(mid[1], kF[1], 0.4) + 4 * s]]); ctx.stroke();
  // o corpo da túnica, magro, os ombros um pouco para trás (o S)
  const body = [at(T * 1.0, -tw * 0.42), at(T * 0.84, -tw * 0.6), at(T * 0.45, -tw * 0.55), at(T * 0.1, -tw * 0.58), at(-2 * s, -tw * 0.62),
    at(-2 * s, tw * 0.58), at(T * 0.2, tw * 0.5), at(T * 0.6, tw * 0.56), at(T * 0.86, tw * 0.52), at(T * 1.0, tw * 0.34)];
  nvoDark(ctx, body, N.robe, 0.5, 2);
  // sombra das costas
  nvoFill(ctx, [at(T * 0.95, -tw * 0.42), at(T * 0.84, -tw * 0.6), at(T * 0.45, -tw * 0.55), at(T * 0.1, -tw * 0.58), at(T * 0.1, -tw * 0.32), at(T * 0.86, -tw * 0.3)], N.robeShade, null);
  // a abertura cruzada: a pele do peito e a brasa no plexo (o calor do corpo)
  const v = [at(T * 0.98, tw * 0.3), at(T * 0.98, -tw * 0.06), at(T * 0.5, tw * 0.3)];
  nvoFill(ctx, v, look.skin.shade, null);
  const plex = at(T * 0.66, tw * 0.22), heat = ex ? ex.heat : 0.4, boil = ex ? ex.boil : 0;
  nvoGlow(ctx, plex, (10 + heat * 18 + boil * 10) * s, 0.35 + heat * 0.9, heat < 0.35 ? NVO_COLD_RGB : NVO_AMBER_RGB);
  ctx.fillStyle = heat < 0.35 ? `rgba(${NVO_COLD_RGB},0.8)` : `rgba(255,${Math.round(150 + 70 * boil)},${Math.round(72 + 60 * boil)},${0.5 + heat * 0.5})`;
  circle(ctx, plex[0], plex[1], (1.6 + heat * 1.8) * s); ctx.fill();
  // as golas cruzadas (a da frente por cima), com a borda clara
  const lapA = [at(T * 1.02, tw * 0.36), at(T * 0.48, tw * 0.34), at(T * 0.42, tw * 0.18), at(T * 0.96, tw * 0.22)];
  const lapB = [at(T * 1.02, -tw * 0.12), at(T * 0.94, -tw * 0.02), at(T * 0.44, tw * 0.38), at(T * 0.4, tw * 0.24)];
  nvoDark(ctx, lapA, N.robeHi, 0.4, 1.4);
  nvoDark(ctx, lapB, N.robe, 0.7, 1.6);
  // o selo 霧 nas costas: círculo anil e o glifo (aparece mais quando ele vira de costas)
  const turnK = clamp(1 - Math.abs(S.face), 0, 1), sc = at(T * 0.62, -tw * 0.36), sr = (7 + turnK * 5) * s;
  ctx.fillStyle = `rgba(${NVO_PAPER_RGB},${0.55 + turnK * 0.3})`; circle(ctx, sc[0], sc[1], sr); ctx.fill();
  ctx.strokeStyle = NVO_ANIL; ctx.lineWidth = 1.2; circle(ctx, sc[0], sc[1], sr); ctx.stroke();
  ctx.save(); ctx.translate(sc[0], sc[1]); ctx.rotate(Math.atan2(fr.uy, fr.ux) + Math.PI / 2);
  ctx.fillStyle = '#e8ecfa'; ctx.font = `700 ${Math.round(sr * 1.5)}px "Noto Serif JP", serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('霧', 0, 0.5);
  ctx.restore();
  // a faixa anil na cintura, larga, com o nó na frente e as duas pontas
  const band = [at(12 * s, -tw * 0.66), at(12 * s, tw * 0.62), at(-6 * s, tw * 0.6), at(-6 * s, -tw * 0.64)];
  nvoFill(ctx, band, N.sash, NVO_INK, 1.7);
  ctx.strokeStyle = N.sashDeep; ctx.lineWidth = 1.2; poly(ctx, [at(3 * s, -tw * 0.64), at(3 * s, tw * 0.6)]); ctx.stroke();
  const knot = at(3 * s, tw * 0.6);
  nvoFill(ctx, [knot, at(-16 * s, tw * 0.74), at(-22 * s, tw * 0.58)], N.sash, NVO_INK, 1.2);
  nvoFill(ctx, [knot, at(-12 * s, tw * 0.9), at(-20 * s, tw * 0.82)], N.sashDeep, NVO_INK, 1.2);
  ctx.fillStyle = N.sash; circle(ctx, knot[0], knot[1], 4 * s); ctx.fill(); ctx.strokeStyle = NVO_INK; ctx.lineWidth = 1.3; ctx.stroke();
}

// ---------- braço: manga larga de ardósia, faixa anil no antebraço, a mão ----------
function nvoArm(ctx, view, sh, el, hand, s, back, look, ex, sleeve, band) {
  const N = look.nvo, sk = look.skin;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // antebraço de pele
  ctx.strokeStyle = sk.line; ctx.lineWidth = 9.5 * s; poly(ctx, [el, hand]); ctx.stroke();
  ctx.strokeStyle = back ? sk.shade : sk.base; ctx.lineWidth = 6.8 * s; poly(ctx, [el, hand]); ctx.stroke();
  // a manga: o braço de cima vestido, e o pano largo que pende do cotovelo
  ctx.strokeStyle = NVO_INK; ctx.lineWidth = 17 * s; poly(ctx, [sh, el]); ctx.stroke();
  ctx.strokeStyle = back ? N.robeShade : N.robe; ctx.lineWidth = 14 * s; poly(ctx, [sh, el]); ctx.stroke();
  ctx.strokeStyle = `rgba(${NVO_ANIL_RGB},${back ? 0.2 : 0.42})`; ctx.lineWidth = 1.4; poly(ctx, [nvoMix(sh, el, 0.15), el]); ctx.stroke();
  if (sleeve && sleeve.ready) nvoSleeveCloth(ctx, sleeve, el, s, back, N);
  // a faixa anil que prende a manga no antebraço
  const b0 = nvoMix(el, hand, 0.28), b1 = nvoMix(el, hand, 0.45), w = nvoSide(b0, b1, 6 * s);
  nvoFill(ctx, [[b0[0] + w[0], b0[1] + w[1]], [b1[0] + w[0], b1[1] + w[1]], [b1[0] - w[0], b1[1] - w[1]], [b0[0] - w[0], b0[1] - w[1]]], back ? N.sashDeep : N.sash, NVO_INK, 1.3);
  // as pontas da faixa (física)
  if (band && band.ready) {
    const pts = band.pts;
    ctx.strokeStyle = NVO_INK; ctx.lineWidth = 4.4 * s; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = back ? N.sashDeep : N.sash; ctx.lineWidth = 2.6 * s; poly(ctx, pts); ctx.stroke();
  }
  // a mão: palma comprida, dedos juntos
  const hx = hand[0] - el[0], hy = hand[1] - el[1], hl = Math.hypot(hx, hy) || 1, ang = Math.atan2(hy, hx);
  ctx.save(); ctx.translate(hand[0] + hx / hl * 2 * s, hand[1] + hy / hl * 2 * s); ctx.rotate(ang);
  ctx.beginPath(); ctx.ellipse(1.5 * s, 0, 7 * s, 4.2 * s, 0, 0, TAU); ctx.fillStyle = back ? sk.shade : sk.base; ctx.fill(); ctx.strokeStyle = sk.line; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-1.2 * s, -3.6 * s, 3 * s, 1.9 * s, -0.6, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
  void view; void ex;
}
// o pano da manga: do cotovelo para baixo, largo e escuro, a borda de baixo solta
function nvoSleeveCloth(ctx, cl, el, s, back, N) {
  const cols = cl.cols, rows = cl.rows, L = [], R = [];
  for (let r = 0; r < rows; r++) { const a = cl.idx(0, r), b = cl.idx(cols - 1, r); L.push([cl.x[a], cl.y[a]]); R.push([cl.x[b], cl.y[b]]); }
  const shape = [el].concat(L, R.slice().reverse());
  nvoDark(ctx, shape, back ? N.robeShade : N.robe, back ? 0.22 : 0.45, 1.6);
  // dobras
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1;
  const mid = []; for (let r = 1; r < rows; r++) { const i = cl.idx(Math.floor(cols / 2), r); mid.push([cl.x[i], cl.y[i]]); }
  if (mid.length > 1) { poly(ctx, mid); ctx.stroke(); }
  // a barra clara (forro anil)
  ctx.strokeStyle = `rgba(${NVO_ANIL_RGB},${back ? 0.3 : 0.6})`; ctx.lineWidth = 2 * s;
  poly(ctx, [L[rows - 1], R[rows - 1]]); ctx.stroke();
}

// ---------- cabelo prata comprido ----------
function nvoHairStrands(ctx, ex, s, vis, look, front) {
  if (!ex) return;
  const N = look.nvo;
  for (let k = 0; k < NVO_HAIR_N; k++) {
    if ((k >= NVO_HAIR_N - 2) !== front) continue;
    const rope = ex.hair[k];
    if (!rope.ready) continue;
    // subindo (pulo, Subida do Vapor), as mechas abrem em leque em volta da raiz: as de cima deitam para trás, as de baixo
    // pendem; as pontas desfiam mais cedo (não viram uma placa)
    const fan = clamp(ex.hairFan || 0, 0, 1), f = ex.S ? Math.sign(ex.S.face) || 1 : 1, u = k / (NVO_HAIR_N - 1);
    const th = fan * f * (0.12 + 0.8 * (1 - u)), c = Math.cos(th), sn = Math.sin(th), r0 = rope.pts[0];
    const raw = fan > 0.02 ? rope.pts.map(p => { const dx = p[0] - r0[0], dy = p[1] - r0[1]; return [r0[0] + dx * c - dy * sn, r0[1] + dx * sn + dy * c]; }) : rope.pts.map(p => [p[0], p[1]]);
    const pts = catmullPts(raw, 2), n = pts.length, solid = Math.max(2, Math.round(n * (0.62 - 0.22 * fan)));
    const body = pts.slice(0, solid + 1), rb = nvoRibbon(body, (8 - (k % 3)) * s, 3.4 * s, 1.4 * s);
    ctx.globalAlpha = vis;
    nvoFill(ctx, rb.outline, k % 2 ? N.hair : N.hairShade, NVO_INK, 1.3);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1; poly(ctx, body.slice(1, Math.ceil(solid * 0.7))); ctx.stroke();
    // as pontas desfiam em névoa: alfa decrescente e fiapos
    ctx.lineCap = 'round';
    for (let i = solid; i < n - 1; i++) {
      const u = (i - solid) / Math.max(1, n - 1 - solid);
      ctx.strokeStyle = `rgba(${NVO_SILVER_RGB},${vis * 0.75 * (1 - u)})`; ctx.lineWidth = (3.2 - 2.4 * u) * s;
      poly(ctx, [pts[i], pts[i + 1]]); ctx.stroke();
      if (i % 2 === 0) nvoWisp(ctx, pts[i][0], pts[i][1], 4 * s, vis * (1 - u), ex.t + k * 13 + i * 7);
    }
  }
  ctx.globalAlpha = 1;
}

// ---------- a cabeça: cabelo prata, sobrancelha, olho calmo, véu de gaze do nariz ao queixo ----------
function nvoHead(ctx, S, view, ex, look) {
  const H = nvoHeadFrame(S), c = S.head, hr = H.r, sk = look.skin, N = look.nvo, s = S.R.s, at = (a, b) => nvoHeadAt(H, a, b);
  // pescoço
  ctx.strokeStyle = sk.line; ctx.lineWidth = 9 * s; ctx.lineCap = 'round'; poly(ctx, [S.neck, nvoMix(S.neck, c, 0.6)]); ctx.stroke();
  ctx.strokeStyle = sk.shade; ctx.lineWidth = 6 * s; poly(ctx, [S.neck, nvoMix(S.neck, c, 0.6)]); ctx.stroke();
  // rosto
  ctx.fillStyle = sk.base; circle(ctx, c[0], c[1], hr); ctx.fill();
  ctx.strokeStyle = sk.line; ctx.lineWidth = 2.2; circle(ctx, c[0], c[1], hr); ctx.stroke();
  // o cabelo: a calota prata de cima e de trás, repartido ao meio, descendo pela nuca
  const hair = [at(0.3, 0.98), at(0.82, 0.62), at(1.12, 0.08), at(0.98, -0.56), at(0.4, -1.04), at(-0.4, -1.06), at(-1.0, -0.82), at(-0.7, -0.42), at(-0.1, -0.3), at(0.42, 0.1), at(0.62, 0.62)];
  nvoFill(ctx, hair, N.hair, NVO_INK, 1.6);
  ctx.strokeStyle = 'rgba(142,152,158,0.9)'; ctx.lineWidth = 1.1;
  for (const k of [-0.6, -0.2, 0.2]) { poly(ctx, [at(0.95, k + 0.4), at(0.2, k - 0.5), at(-0.6, k - 0.62)]); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.2; poly(ctx, [at(0.92, 0.4), at(1.02, -0.1), at(0.82, -0.5)]); ctx.stroke();
  // sobrancelha prata e o olho meio fechado (calmo), a íris anil
  ctx.strokeStyle = N.hairShade; ctx.lineWidth = 2; ctx.lineCap = 'round'; poly(ctx, [at(0.42, 0.42), at(0.36, 0.82)]); ctx.stroke();
  const eye = at(0.18, 0.62);
  ctx.strokeStyle = NVO_INK; ctx.lineWidth = 1.8; poly(ctx, [[eye[0] - H.nx * hr * 0.16, eye[1] - H.ny * hr * 0.16], [eye[0] + H.nx * hr * 0.2 - H.ux * 1, eye[1] + H.ny * hr * 0.2 - H.uy * 1]]); ctx.stroke();
  const glowE = ex ? ex.boil * 0.6 + (ex.cloud > 0.5 ? 0 : 0.2) : 0.2;
  ctx.fillStyle = NVO_ANIL; circle(ctx, eye[0] + H.nx * hr * 0.06 - H.ux * 1.2, eye[1] + H.ny * hr * 0.06 - H.uy * 1.2, 1.4 * s); ctx.fill();
  if (glowE > 0.3) nvoGlow(ctx, eye, 7 * s, glowE, NVO_ANIL_RGB);
  // o véu de gaze: cai solto da ponte do nariz até abaixo do queixo, só na frente do rosto (sem alça), translúcido, a
  // barra ondulada segue o pano físico; dobras verticais e o fio de luz anil na borda
  const veil = nvoCloth(view, 'veil');
  const top0 = at(0.1, 1.06), top1 = at(0.16, 0.42);
  let hem0 = at(-1.18, 1.16), hem1 = at(-1.0, 0.36), sway = 0;
  if (veil && veil.ready) {
    const r = veil.rows - 1, a = veil.idx(0, r), b = veil.idx(veil.cols - 1, r);
    const ax = veil.x[a], ay = veil.y[a], bx = veil.x[b], by = veil.y[b];
    const mx = (ax + bx) / 2 - c[0], my = (ay + by) / 2 - c[1];
    if (Number.isFinite(mx) && Number.isFinite(my)) {
      const dx = clamp(mx * 0.3, -7, 7), dy = clamp(my * 0.15 - 6, -5, 8);
      hem0 = [hem0[0] + dx, hem0[1] + dy]; hem1 = [hem1[0] + dx * 0.6, hem1[1] + dy * 0.6]; sway = dx;
    }
  }
  const t = ex ? ex.t : 0, wave = [];
  for (let i = 0; i <= 6; i++) {
    const u = i / 6, p = nvoMix(hem1, hem0, u), w = Math.sin(t * 0.09 + u * 7 + sway * 0.2) * 1.8 * s + (i % 2 ? 2.2 * s : 0);
    wave.push([p[0] - H.ux * w, p[1] - H.uy * w]);
  }
  const gauze = [top0, top1, ...wave];
  ctx.save();
  nvoFill(ctx, gauze, `rgba(${N.gauzeRGB},0.64)`, null, 0);
  // a borda de tinta fina só no alto (a dobra sobre o nariz); as laterais são o fio de luz anil
  ctx.strokeStyle = 'rgba(13,16,19,0.55)'; ctx.lineWidth = 1.1; poly(ctx, [top1, top0]); ctx.stroke();
  ctx.strokeStyle = `rgba(${NVO_ANIL_RGB},0.75)`; ctx.lineWidth = 1; poly(ctx, [top0, ...wave.slice().reverse(), top1]); ctx.stroke();
  // as dobras da gaze, verticais, que se abrem para a barra
  ctx.strokeStyle = 'rgba(150,162,190,0.45)'; ctx.lineWidth = 0.8;
  for (const u of [0.28, 0.55, 0.8]) { poly(ctx, [nvoMix(top1, top0, u), wave[Math.round(u * 6)]]); ctx.stroke(); }
  ctx.restore();
  // a respiração na gaze: em Fervura, sai vapor por baixo do véu
  if (ex && ex.boil > 0.1) nvoWisp(ctx, hem0[0] + H.nx * 4, hem0[1], 5 * s, ex.boil * 0.9, ex.t);
}

// ---------- a mala: as 18 contas são o calor ----------
function nvoMala(ctx, ex, s, vis, F) {
  if (!ex || !ex.mala.ready) return;
  const pts = ex.mala.pts, n = pts.length, lit = Math.round(clamp(nvoHeatOf(F) / 100, 0, 1) * n), boil = ex.boil;
  ctx.globalAlpha = vis;
  ctx.strokeStyle = 'rgba(42,32,22,0.9)'; ctx.lineWidth = 1.2; poly(ctx, pts); ctx.stroke();
  for (let i = 0; i < n; i++) {
    // acendem do meio (a borla) para as pontas
    const rank = Math.abs(i - (n - 1) / 2) * 2, on = rank < lit, flash = ex.beadLit > 0 && rank < ex.beadLit * 2;
    const p = pts[i], r = 2.8 * s;
    ctx.fillStyle = on ? (boil > 0.5 ? '#ffc070' : NVO_AMBER) : '#5d6a96';
    circle(ctx, p[0], p[1], r); ctx.fill();
    ctx.strokeStyle = NVO_INK; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.fillStyle = on ? 'rgba(255,240,210,0.9)' : 'rgba(200,210,240,0.55)'; circle(ctx, p[0] - r * 0.3, p[1] - r * 0.3, r * 0.35); ctx.fill();
    if (on && (boil > 0.3 || flash)) nvoGlow(ctx, p, 8 * s, flash ? 1 : boil * 0.6, NVO_AMBER_RGB);
  }
  // a borla no meio
  const m = pts[Math.floor(n / 2)];
  nvoFill(ctx, [m, [m[0] - 4 * s, m[1] + 13 * s], [m[0] + 4 * s, m[1] + 13 * s]], '#7f93cf', NVO_INK, 1.1);
  ctx.globalAlpha = 1;
}

// ---------- a chaleira de ferro atrás do quadril ----------
function nvoKettle(ctx, ex, S, s, vis, look) {
  if (!ex || !ex.kettle.ready) return;
  const N = look.nvo, P = ex.kettle.pts, end = P[P.length - 1], f = Math.sign(S.face) || 1;
  ctx.globalAlpha = vis;
  ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 1.6; poly(ctx, P); ctx.stroke();
  const cx = end[0] - f * 2 * s, cy = end[1] + 12 * s, r = 11 * s;
  // a alça de arco
  ctx.strokeStyle = NVO_INK; ctx.lineWidth = 3.2 * s; ctx.beginPath(); ctx.arc(cx, cy - 2 * s, r * 0.9, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.strokeStyle = N.kettleHi; ctx.lineWidth = 1.4 * s; ctx.stroke();
  // o bico, para trás
  nvoFill(ctx, [[cx - f * r * 0.7, cy - 2 * s], [cx - f * r * 1.6, cy - r * 0.9], [cx - f * r * 1.7, cy - r * 0.6], [cx - f * r * 0.8, cy + 3 * s]], N.kettle, NVO_INK, 1.4);
  // o corpo: ferro com a textura de granizo
  ctx.beginPath(); ctx.ellipse(cx, cy + 2 * s, r, r * 0.86, 0, 0, TAU); ctx.fillStyle = N.kettle; ctx.fill();
  ctx.strokeStyle = `rgba(${NVO_ANIL_RGB},0.45)`; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = NVO_INK; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = N.kettleHi;
  for (let i = 0; i < 6; i++) { circle(ctx, cx + Math.cos(i * 1.1) * r * 0.55, cy + 2 * s + Math.sin(i * 1.7) * r * 0.45, 1.1 * s); ctx.fill(); }
  // a tampa
  nvoFill(ctx, [[cx - r * 0.55, cy - r * 0.6], [cx + r * 0.55, cy - r * 0.6], [cx + r * 0.3, cy - r * 0.85], [cx - r * 0.3, cy - r * 0.85]], N.kettleHi, NVO_INK, 1.2);
  // em Fervura, o bico solta vapor; acima de 85, chia mais
  const spout = [cx - f * r * 1.7, cy - r * 0.75];
  if (ex.boil > 0.05) for (let k = 0; k < 2; k++) nvoWisp(ctx, spout[0] - f * k * 5, spout[1] - k * 4, (4 + k * 2) * s, ex.boil, ex.t * (1.3 + k * 0.3) + k * 31);
  ctx.globalAlpha = 1;
}

// ---------- o corpo inteiro (sem a sombrinha, que é de draw-nevoa-extra.js) ----------
function nvoDrawBodyBack(ctx, S, view, look) {
  const ex = view.extra, s = S.R.s, vis = S.P[PX.vis] * (1 - (ex ? ex.cloud : 0));
  if (vis < 0.02) return;
  nvoHairStrands(ctx, ex, s, vis, look, false);
  nvoKettle(ctx, ex, S, s, vis, look);
}
function nvoDrawBodyMain(ctx, S, view, look, F) {
  const ex = view.extra, s = S.R.s, fr = nvoFrame(S), mist = ex ? ex.mist : 0, vis = S.P[PX.vis] * (1 - (ex ? ex.cloud : 0)) * (1 - mist * 0.45);
  if (vis < 0.02) return;
  ctx.save(); ctx.globalAlpha = vis;
  nvoArm(ctx, view, S.sh, S.eB, S.hB, s, true, look, ex, nvoCloth(view, 'sleeveB'), ex ? ex.bandB : null);
  nvoLeg(ctx, S, S.kB, S.fB, s, true, look);
  nvoLeg(ctx, S, S.kF, S.fF, s, false, look);
  nvoTorso(ctx, S, fr, look, ex);
  nvoMala(ctx, ex, s, 1, F);
  nvoHead(ctx, S, view, ex, look);
  nvoHairStrands(ctx, ex, s, 1, look, true);
  ctx.restore();
}
function nvoDrawArmFront(ctx, S, view, look) {
  const ex = view.extra, s = S.R.s, mist = ex ? ex.mist : 0, vis = S.P[PX.vis] * (1 - (ex ? ex.cloud : 0)) * (1 - mist * 0.45);
  if (vis < 0.02) return;
  ctx.save(); ctx.globalAlpha = vis;
  nvoArm(ctx, view, S.sh, S.eF, S.hF, s, false, look, ex, nvoCloth(view, 'sleeveF'), ex ? ex.bandF : null);
  ctx.restore();
}
