// Monge da Gravidade: desenho do corpo, das peças e o HUD.
// Atarracado e largo: tronco de barril na túnica cinza-chumbo CRUZADA NO PEITO (gola clara em diagonal, o peito à
// mostra no V), mangas largas presas no antebraço por faixas AMARANTO, faixa de cintura amaranto com o nó na frente e
// duas pontas atrás, SAIA PESADA até abaixo do joelho com sete pesos de chumbo na barra, canelas e pés enfaixados. A
// cabeça é larga, sem barba, sobrancelhas pretas grossas, olhos quase fechados (abrem no Tombo e na vitória) e o COQUE
// alto preso por um aro de ferro e um grampo atravessado. Nas costas, a aba da kasaya com o selo 垂 bordado em amaranto.
// O MALA DE CHUMBO cruza o peito (doze contas do tamanho de um punho) e a ponta solta termina no FERRO DO TEMPLO: gota
// facetada de ferro fundido do tamanho da cabeça, o glifo 垂 em relevo e um anel de latão. Contorno de tinta em tudo e
// fio de luz nas peças escuras: lê em fundo claro e escuro, a 100% e a 30%.
// HUD: um bonequinho do rival de pé numa base, que inclina com o Prumo para o lado em que ele cairia agora.
'use strict';

function grvFill(ctx, pts, fill, edge, w = 1.8) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function grvSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
const grvMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function grvGlow(ctx, p, r, a, rgb = GRV_GLOW_RGB) {
  if (a < 0.02 || !(r > 0)) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.15, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.55 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// faixa afinada ao longo de uma polilinha (devolve os lados e o contorno)
function grvRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = grvSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// o tubo de um osso (coxa, braço): contorno de tinta por baixo e a cor por cima, com o fio de luz de um lado
function grvTube(ctx, pts, w, fill, hi) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = GRV_INK; ctx.lineWidth = w + 3.2; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = fill; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
  if (hi) {
    const a = pts[0], b = pts[pts.length - 1], sd = grvSide(a, b, w * 0.3);
    ctx.strokeStyle = hi; ctx.lineWidth = 1.4;
    poly(ctx, pts.map(p => [p[0] - sd[0], p[1] - sd[1]])); ctx.stroke();
  }
}
const grvCloth = (view, kind) => (view.cloths || []).find(c => c.cfg.grv === kind);

// ---------- perna: coxa na calça, canela e pé enfaixados ----------
function grvLeg(ctx, S, knee, foot, s, back, G) {
  const hip = S.hip, cloth = back ? G.robeShade : G.robe;
  grvTube(ctx, [hip, knee], 24 * s, cloth, back ? null : G.robeHi);
  // a canela enfaixada: faixa clara com as voltas em diagonal
  const shin = [grvMix(knee, foot, 0.04), grvMix(knee, foot, 0.9)];
  grvTube(ctx, shin, 17 * s, back ? G.wrapShade : G.wrap, null);
  const sd = grvSide(shin[0], shin[1], 8.5 * s);
  ctx.strokeStyle = back ? 'rgba(12,11,16,0.45)' : 'rgba(110,96,74,0.75)'; ctx.lineWidth = 1.2;
  for (let k = 1; k < 6; k++) {
    const p = grvMix(shin[0], shin[1], k / 6), q = grvMix(shin[0], shin[1], k / 6 + 0.08);
    poly(ctx, [[p[0] - sd[0], p[1] - sd[1]], [q[0] + sd[0], q[1] + sd[1]]]); ctx.stroke();
  }
  // o pé: bloco enfaixado, a ponta para a frente
  const f = Math.sign(S.face) || 1, up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  grvFill(ctx, [[-9, -12], [-11, -2], [-6, 1], [17, 1], [21, -3], [16, -8], [6, -12]], back ? G.wrapShade : G.wrap, GRV_INK, 1.8);
  ctx.strokeStyle = 'rgba(110,96,74,0.7)'; ctx.lineWidth = 1;
  poly(ctx, [[-2, -11], [4, 0]]); ctx.stroke(); poly(ctx, [[6, -11], [11, 0]]); ctx.stroke();
  ctx.restore();
}

// ---------- a saia pesada: pano de chumbo até abaixo do joelho, sete pesos na barra ----------
function grvSkirt(ctx, view, S, fr, G, ex) {
  const s = S.R.s, cl = grvCloth(view, 'skirt');
  let outline, hem;
  if (cl && cl.ready) {
    const sx = view.shakeX || 0, n = cl.cols;
    outline = catmullPts(cl.outline(sx), 2);
    hem = []; for (let c = 0; c < n; c++) hem.push([cl.x[cl.idx(c, cl.rows - 1)] + sx, cl.y[cl.idx(c, cl.rows - 1)]]);
  } else {
    const tw = S.R.tw, h0 = grvAt(S, fr, -2 * s, -tw * 0.62), h1 = grvAt(S, fr, -2 * s, tw * 0.62);
    hem = [[h0[0] - 6 * s, Math.min(-4, h0[1] + 44 * s)], [h1[0] + 6 * s, Math.min(-4, h1[1] + 44 * s)]];
    outline = [h0, h1, hem[1], hem[0]];
  }
  if (outline.length < 3 || !outline.every(grvFinite)) return;
  grvFill(ctx, outline, G.robe, null);
  ctx.save(); poly(ctx, outline); ctx.closePath(); ctx.clip();
  // sombra de trás e as pregas (as colunas do pano)
  const back = grvAt(S, fr, 0, -S.R.tw * 1.2), g = ctx.createLinearGradient(back[0], back[1], S.hip[0] + fr.nx * 40, S.hip[1]);
  g.addColorStop(0, 'rgba(20,19,26,0.55)'); g.addColorStop(0.6, 'rgba(20,19,26,0)');
  ctx.fillStyle = g; ctx.fillRect(Math.min(back[0], S.hip[0]) - 120, S.hip[1] - 40, 240, 200);
  if (cl && cl.ready) {
    ctx.strokeStyle = G.robeShade; ctx.lineWidth = 2;
    for (let c = 1; c < cl.cols - 1; c++) { poly(ctx, catmullPts(cl.column(c, view.shakeX || 0), 2)); ctx.stroke(); }
  }
  // a barra mais escura (pano dobrado sobre os pesos)
  ctx.strokeStyle = G.robeShade; ctx.lineWidth = 7 * s; poly(ctx, catmullPts(hem, 2)); ctx.stroke();
  ctx.restore();
  grvFill(ctx, outline, null, GRV_INK, 2);
  ctx.strokeStyle = G.robeHi; ctx.lineWidth = 1.2; poly(ctx, outline.slice(0, Math.ceil(outline.length * 0.35))); ctx.stroke();
  // os sete pesos de chumbo na barra
  const H = catmullPts(hem, 4), last = H.length - 1;
  for (let i = 0; i < 7; i++) {
    const p = H[Math.round((i + 0.5) / 7 * last)];
    if (!p) continue;
    ctx.fillStyle = G.bead; circle(ctx, p[0], p[1] - 1, 3.6 * s); ctx.fill();
    ctx.strokeStyle = GRV_INK; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.fillStyle = G.beadHi; circle(ctx, p[0] - 1 * s, p[1] - 2.4 * s, 1.1 * s); ctx.fill();
  }
  void ex;
}

// ---------- o tronco de barril e a túnica cruzada ----------
function grvTorso(ctx, S, fr, G, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.08, at = (a, b) => grvAt(S, fr, a, b);
  const body = [at(T * 1.02, -tw * 0.46), at(T * 0.9, -tw * 0.68), at(T * 0.55, -tw * 0.7), at(T * 0.2, -tw * 0.66), at(-4 * s, -tw * 0.62),
    at(-4 * s, tw * 0.64), at(T * 0.22, tw * 0.72), at(T * 0.58, tw * 0.74), at(T * 0.88, tw * 0.62), at(T * 1.02, tw * 0.36)];
  grvFill(ctx, body, G.robe, null);
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  // as costas na sombra
  grvFill(ctx, [at(T * 1.1, -tw * 0.9), at(T * 1.1, -tw * 0.18), at(-8 * s, -tw * 0.12), at(-8 * s, -tw * 0.9)], G.robeShade, null);
  // o V do peito à mostra (pele) e a gola clara em diagonal: do pescoço, por cima do ombro, até a cintura do outro lado
  grvFill(ctx, [at(T * 1.04, tw * 0.02), at(T * 1.04, tw * 0.5), at(T * 0.62, tw * 0.3)], G.skin, null);
  ctx.strokeStyle = G.skinShade; ctx.lineWidth = 1; poly(ctx, [at(T * 0.94, tw * 0.3), at(T * 0.78, tw * 0.3)]); ctx.stroke();
  const c0 = at(T * 1.06, -tw * 0.06), c1 = at(T * 0.62, tw * 0.3), c2 = at(T * 0.08, tw * 0.74);
  const k0 = at(T * 1.06, tw * 0.56), k1 = at(T * 0.55, tw * 0.22), k2 = at(T * 0.08, -tw * 0.2);
  ctx.lineCap = 'round';
  ctx.strokeStyle = GRV_INK; ctx.lineWidth = 9.5 * s; poly(ctx, [k0, k1, k2]); ctx.stroke();
  ctx.strokeStyle = G.robeShade; ctx.lineWidth = 6.5 * s; poly(ctx, [k0, k1, k2]); ctx.stroke();
  ctx.strokeStyle = GRV_INK; ctx.lineWidth = 10.5 * s; poly(ctx, [c0, c1, c2]); ctx.stroke();
  ctx.strokeStyle = G.robeHi; ctx.lineWidth = 7.5 * s; poly(ctx, [c0, c1, c2]); ctx.stroke();
  // dobras do pano no ventre e o volume do peito
  ctx.strokeStyle = 'rgba(12,11,16,0.4)'; ctx.lineWidth = 1.3;
  poly(ctx, [at(T * 0.42, -tw * 0.2), at(T * 0.3, tw * 0.1), at(T * 0.36, tw * 0.5)]); ctx.stroke();
  poly(ctx, [at(T * 0.6, -tw * 0.4), at(T * 0.5, -tw * 0.1)]); ctx.stroke();
  ctx.restore();
  grvFill(ctx, body, null, GRV_INK, 2.2);
  // o fio de luz no ombro e no peito (a peça escura lê em fundo escuro)
  ctx.strokeStyle = G.robeHi; ctx.lineWidth = 1.4;
  poly(ctx, [at(T * 1.0, tw * 0.4), at(T * 0.88, tw * 0.6), at(T * 0.58, tw * 0.72)]); ctx.stroke();
  void ex;
}
// a faixa de cintura amaranto, larga, com o nó na frente
function grvBelt(ctx, S, fr, G) {
  const s = S.R.s, tw = S.R.tw * 1.08, at = (a, b) => grvAt(S, fr, a, b);
  const band = [at(16 * s, -tw * 0.66), at(16 * s, tw * 0.68), at(-6 * s, tw * 0.66), at(-6 * s, -tw * 0.64)];
  grvFill(ctx, band, G.sash, GRV_INK, 1.8);
  ctx.strokeStyle = G.sashShade; ctx.lineWidth = 2; poly(ctx, [at(4 * s, -tw * 0.64), at(4 * s, tw * 0.66)]); ctx.stroke();
  ctx.strokeStyle = G.sashHi; ctx.lineWidth = 1.2; poly(ctx, [at(14 * s, -tw * 0.5), at(14 * s, tw * 0.6)]); ctx.stroke();
  const knot = at(4 * s, tw * 0.62);
  grvFill(ctx, [knot, at(-16 * s, tw * 0.86), at(-22 * s, tw * 0.7)], G.sash, GRV_INK, 1.4);
  grvFill(ctx, [knot, at(-12 * s, tw * 1.0), at(-20 * s, tw * 0.94)], G.sashShade, GRV_INK, 1.2);
  ctx.fillStyle = G.sash; circle(ctx, knot[0], knot[1], 5 * s); ctx.fill();
  ctx.strokeStyle = GRV_INK; ctx.lineWidth = 1.4; circle(ctx, knot[0], knot[1], 5 * s); ctx.stroke();
}

// ---------- o mala no peito: doze contas de chumbo do tamanho de um punho ----------
function grvBead(ctx, x, y, r, G, clack) {
  ctx.fillStyle = G.bead; circle(ctx, x, y, r); ctx.fill();
  ctx.strokeStyle = GRV_INK; ctx.lineWidth = 1.6; ctx.stroke();
  // o brilho de metal fosco e o fio de luz embaixo (lê no escuro)
  ctx.fillStyle = G.beadHi; ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.35, r * 0.38, r * 0.24, -0.5, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(141,147,160,0.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r * 0.72, 0.4, 1.9); ctx.stroke();
  if (clack > 0.2) { ctx.strokeStyle = `rgba(${GRV_GLOW_RGB},${0.5 * clack})`; ctx.lineWidth = 1.2; circle(ctx, x, y, r + 1.5); ctx.stroke(); }
}
function grvMalaChest(ctx, ex, s, G) {
  if (!ex || !ex.mala.ready) return;
  const P = ex.mala.pts;
  if (!P.every(grvFinite)) return;
  ctx.strokeStyle = GRV_INK; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; poly(ctx, catmullPts(P.map(p => [p[0], p[1]]), 2)); ctx.stroke();
  // a conta-guia (a maior, de latão) fica no meio; as outras doze de chumbo
  for (let i = 0; i < P.length; i++) grvBead(ctx, P[i][0], P[i][1], GRV_BEAD_R * s * (i === 0 || i === P.length - 1 ? 0.8 : 1), G, ex.clack);
  const m = P[Math.floor(P.length / 2)];
  ctx.fillStyle = G.brass; circle(ctx, m[0], m[1], 3.4 * s); ctx.fill(); ctx.strokeStyle = GRV_INK; ctx.lineWidth = 1.1; ctx.stroke();
}
// ---------- a ponta solta e o Ferro do Templo ----------
function grvIronShape(ctx, x, y, ang, s, G, heat) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  // anel de latão no alto e a gota facetada (24 de largura, 34 de altura) que pende dele
  ctx.strokeStyle = GRV_INK; ctx.lineWidth = 4.6; circle(ctx, 0, 3, 4.4); ctx.stroke();
  ctx.strokeStyle = G.brass; ctx.lineWidth = 2.6; circle(ctx, 0, 3, 4.4); ctx.stroke();
  const drop = [[0, 7], [8, 13], [12, 24], [10, 34], [0, 41], [-10, 34], [-12, 24], [-8, 13]];
  grvFill(ctx, drop, G.iron, GRV_INK, 2.4);
  // as facetas (uma clara, uma escura) e o fio de luz da borda
  grvFill(ctx, [[0, 7], [8, 13], [12, 24], [0, 26]], '#33343c', null);
  grvFill(ctx, [[0, 26], [10, 34], [0, 41]], '#17181d', null);
  ctx.strokeStyle = G.ironHi; ctx.lineWidth = 1.3; poly(ctx, [[-8, 13], [-12, 24], [-10, 34]]); ctx.stroke();
  // o glifo 垂 em relevo
  ctx.fillStyle = 'rgba(163,169,182,0.85)'; ctx.font = 'bold 13px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('垂', 0, 25);
  if (heat > 0.05) { ctx.fillStyle = `rgba(${GRV_GLOW_RGB},${0.6 * heat})`; ctx.fillText('垂', 0, 25); }
  ctx.restore();
}
function grvTailDraw(ctx, ex, s, G) {
  if (!ex || !ex.tail.ready) return;
  const P = ex.tail.pts;
  if (!P.every(grvFinite)) return;
  const pts = catmullPts(P.map(p => [p[0], p[1]]), 2);
  ctx.lineCap = 'round';
  ctx.strokeStyle = GRV_INK; ctx.lineWidth = 4.4; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = '#5a5866'; ctx.lineWidth = 2.2; poly(ctx, pts); ctx.stroke();
  for (let i = 1; i < P.length - 1; i++) grvBead(ctx, P[i][0], P[i][1], GRV_BEAD_R * s * 0.62, G, ex.clack);
  const tip = P[P.length - 1];
  if (ex.held > 0.3 && ex.heat > 0.2) grvGlow(ctx, [tip[0], tip[1] + 20 * s], 46 * s, ex.heat * 0.8);
  grvIronShape(ctx, tip[0], tip[1], ex.ironA + ex.ironSpin, s * 1.05, G, ex.heat);
}

// ---------- braço: manga larga, faixa amaranto, antebraço de ferreiro e a palma ----------
function grvArm(ctx, sh, el, hand, s, back, G, ex) {
  const robe = back ? G.robeShade : G.robe, skin = back ? G.skinShade : G.skin;
  // a manga cobre o braço até o meio do antebraço
  const cuff = grvMix(el, hand, 0.32);
  grvTube(ctx, [sh, el, cuff], 22 * s, robe, back ? null : G.robeHi);
  // o antebraço grosso e a faixa que prende a manga
  grvTube(ctx, [cuff, hand], 15 * s, skin, null);
  const bd = grvSide(el, hand, 9.5 * s), b0 = grvMix(el, hand, 0.3), b1 = grvMix(el, hand, 0.42);
  grvFill(ctx, [[b0[0] + bd[0], b0[1] + bd[1]], [b1[0] + bd[0], b1[1] + bd[1]], [b1[0] - bd[0], b1[1] - bd[1]], [b0[0] - bd[0], b0[1] - bd[1]]], back ? G.sashShade : G.sash, GRV_INK, 1.3);
  // a palma larga, dedos juntos, o polegar
  const hx = hand[0] - el[0], hy = hand[1] - el[1], hl = Math.hypot(hx, hy) || 1, ang = Math.atan2(hy, hx);
  ctx.save(); ctx.translate(hand[0] + hx / hl * 4 * s, hand[1] + hy / hl * 4 * s); ctx.rotate(ang);
  ctx.beginPath(); ctx.ellipse(2 * s, 0, 9 * s, 6.4 * s, 0, 0, TAU); ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = G.skinLine; ctx.lineWidth = 1.7; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-2 * s, -5.6 * s, 3.8 * s, 2.4 * s, -0.6, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(43,26,16,0.5)'; ctx.lineWidth = 1;
  for (const k of [-2, 1.4]) { poly(ctx, [[5 * s, k * s], [10.5 * s, k * s]]); ctx.stroke(); }
  ctx.restore();
  if (!back && ex && ex.heat > 0.3) grvGlow(ctx, hand, 20 + ex.heat * 14, ex.heat * 0.6);
}
// a manga que pende do antebraço (o pano largo)
function grvSleeve(ctx, view, cl, s, G, back) {
  if (!cl || !cl.ready) return;
  const sx = view.shakeX || 0, out = catmullPts(cl.outline(sx), 2);
  if (out.length < 3 || !out.every(grvFinite)) return;
  grvFill(ctx, out, back ? G.robeShade : G.robe, GRV_INK, 1.8);
  ctx.strokeStyle = back ? 'rgba(12,11,16,0.5)' : G.robeShade; ctx.lineWidth = 1.6;
  poly(ctx, catmullPts(cl.column(1, sx), 2)); ctx.stroke();
  if (!back) { ctx.strokeStyle = G.robeHi; ctx.lineWidth = 1.1; poly(ctx, catmullPts(cl.column(0, sx), 2)); ctx.stroke(); }
}

// ---------- a cabeça: larga, sem barba, sobrancelhas grossas, olhos quase fechados e o coque alto ----------
function grvHead(ctx, S, ex, G) {
  const hr = S.R.hr, c = S.head, f = Math.sign(S.face) || 1, s = S.R.s;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f, at = (a, b) => [c[0] + ux * a * hr + nx * b * hr, c[1] + uy * a * hr + ny * b * hr];
  // o pescoço grosso
  grvTube(ctx, [S.neck, grvMix(S.neck, c, 0.55)], 15 * s, G.skinShade, null);
  // o rosto largo (mais largo que alto) e a mandíbula quadrada
  const face = [at(0.95, -0.2), at(0.92, 0.55), at(0.5, 1.08), at(-0.15, 1.12), at(-0.62, 0.92), at(-0.92, 0.4), at(-0.95, -0.4), at(-0.5, -1.02), at(0.4, -1.02)];
  grvFill(ctx, catmullPts(face.concat([face[0]]), 3), G.skin, G.skinLine, 2.3);
  // a sombra do lado de trás e a orelha
  grvFill(ctx, [at(0.8, -0.98), at(-0.6, -1.0), at(-0.8, -0.5), at(0.1, -0.45)], 'rgba(138,97,70,0.55)', null);
  const ear = at(0.05, -0.32);
  ctx.fillStyle = G.skinShade; ctx.beginPath(); ctx.ellipse(ear[0], ear[1], hr * 0.2, hr * 0.28, Math.atan2(uy, ux), 0, TAU); ctx.fill();
  ctx.strokeStyle = G.skinLine; ctx.lineWidth = 1.3; ctx.stroke();
  // o cabelo preto curto e o coque alto com o aro de ferro e o grampo atravessado
  grvFill(ctx, [at(0.72, 0.72), at(1.05, 0.2), at(1.02, -0.5), at(0.6, -1.04), at(-0.1, -1.04), at(0.1, -0.5), at(0.5, -0.2), at(0.62, 0.4)], G.hair, null);
  const bun = at(1.32, -0.18), br = hr * 0.44;
  ctx.fillStyle = G.hair; circle(ctx, bun[0], bun[1], br); ctx.fill();
  ctx.strokeStyle = GRV_INK; ctx.lineWidth = 1.8; circle(ctx, bun[0], bun[1], br); ctx.stroke();
  ctx.strokeStyle = G.hairHi; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(bun[0], bun[1], br * 0.68, -2.6, -1.2); ctx.stroke();
  const ring0 = at(1.0, -0.36), ring1 = at(1.0, 0.04);
  ctx.strokeStyle = GRV_INK; ctx.lineWidth = 6 * s; poly(ctx, [ring0, ring1]); ctx.stroke();
  ctx.strokeStyle = G.iron; ctx.lineWidth = 4 * s; poly(ctx, [ring0, ring1]); ctx.stroke();
  ctx.strokeStyle = G.ironHi; ctx.lineWidth = 1; poly(ctx, [ring0, ring1]); ctx.stroke();
  const pin0 = at(1.42, -0.95), pin1 = at(1.2, 0.62);
  ctx.strokeStyle = GRV_INK; ctx.lineWidth = 3.6 * s; poly(ctx, [pin0, pin1]); ctx.stroke();
  ctx.strokeStyle = G.brass; ctx.lineWidth = 2 * s; poly(ctx, [pin0, pin1]); ctx.stroke();
  ctx.fillStyle = G.brassHi; circle(ctx, pin1[0], pin1[1], 2.2 * s); ctx.fill();
  // o nariz largo
  ctx.strokeStyle = G.skinLine; ctx.lineWidth = 1.6; poly(ctx, [at(0.1, 1.06), at(-0.12, 1.22), at(-0.26, 1.08)]); ctx.stroke();
  // as sobrancelhas grossas e os olhos: quase fechados; abertos no Tombo e na vitória
  const open = Math.max(clamp(S.P[PX.aux], 0, 1), ex ? clamp(ex.eye / 20, 0, 1) : 0);
  const brow0 = at(0.38, 0.42), brow1 = at(0.36, 0.95);
  ctx.strokeStyle = G.hair; ctx.lineWidth = 3.6 * s; ctx.lineCap = 'round'; poly(ctx, [brow0, brow1]); ctx.stroke();
  const eye = at(0.14, 0.72);
  if (open > 0.4) {
    ctx.fillStyle = '#f2ece0'; ctx.beginPath(); ctx.ellipse(eye[0], eye[1], hr * 0.15, hr * 0.1 * open, Math.atan2(ny, nx), 0, TAU); ctx.fill();
    ctx.fillStyle = GRV_INK; circle(ctx, eye[0] + nx * hr * 0.05, eye[1] + ny * hr * 0.05, hr * 0.06); ctx.fill();
    if (ex && ex.eye > 0) grvGlow(ctx, eye, hr * 0.6, ex.eye / 40);
  } else {
    ctx.strokeStyle = GRV_INK; ctx.lineWidth = 1.8; poly(ctx, [at(0.16, 0.56), at(0.1, 0.72), at(0.14, 0.88)]); ctx.stroke();
  }
  // a boca firme
  ctx.strokeStyle = G.skinLine; ctx.lineWidth = 1.5; poly(ctx, [at(-0.48, 0.66), at(-0.46, 0.96)]); ctx.stroke();
}

// ---------- a aba da kasaya com o selo 垂, e as pontas da faixa ----------
function grvKasaya(ctx, view, S, G) {
  const cl = grvCloth(view, 'kasaya');
  if (!cl || !cl.ready) return;
  const sx = view.shakeX || 0, out = catmullPts(cl.outline(sx), 2);
  if (out.length < 3 || !out.every(grvFinite)) return;
  grvFill(ctx, out, G.robeShade, GRV_INK, 2);
  // a barra amaranto e o selo bordado
  const n = cl.cols, hem = []; for (let c = 0; c < n; c++) hem.push([cl.x[cl.idx(c, cl.rows - 1)] + sx, cl.y[cl.idx(c, cl.rows - 1)]]);
  ctx.save(); poly(ctx, out); ctx.closePath(); ctx.clip();
  ctx.strokeStyle = G.sash; ctx.lineWidth = 6 * S.R.s; poly(ctx, catmullPts(hem, 2)); ctx.stroke();
  const mid = cl.column((n - 1) >> 1, sx), m = mid[Math.floor(mid.length * 0.5)];
  if (m && grvFinite(m)) {
    ctx.fillStyle = G.sash; ctx.font = `bold ${Math.round(20 * S.R.s)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('垂', m[0], m[1]);
  }
  ctx.restore();
  ctx.strokeStyle = G.robeHi; ctx.lineWidth = 1.1; poly(ctx, catmullPts(cl.column(0, sx), 2)); ctx.stroke();
}
function grvSashTails(ctx, view, G, s) {
  const cl = grvCloth(view, 'sash');
  if (!cl || !cl.ready) return;
  const sx = view.shakeX || 0;
  for (let c = 0; c < cl.cols; c++) {
    const col = catmullPts(cl.column(c, sx), 2);
    if (col.length < 2 || !col.every(grvFinite)) continue;
    const rb = grvRibbon(col, 8 * s, 6 * s, 1.5 * s);
    grvFill(ctx, rb.outline, c ? G.sashShade : G.sash, GRV_INK, 1.5);
    // a franja da ponta
    const e = col[col.length - 1];
    ctx.strokeStyle = G.sashShade; ctx.lineWidth = 1.2; poly(ctx, [e, [e[0] + 2, e[1] + 6 * s]]); ctx.stroke();
  }
}

// a bola entre as palmas da guarda: um globo de ar pesado (anel claro e o brilho amaranto), só parado ou andando
const GRV_BALL_ST = new Set(['idle', 'walk', 'block']);
function grvPalmBall(ctx, S, ex, s) {
  const F = ex && ex.F;
  if (!F || !GRV_BALL_ST.has(F.st) || !S.hF || !S.hB) return;
  const d = Math.hypot(S.hF[0] - S.hB[0], S.hF[1] - S.hB[1]);
  if (!(d > 6 * s) || d > 48 * s) return;
  const c = grvMix(S.hF, S.hB, 0.5), r = Math.max(7 * s, d * 0.44), a = clamp(1 - (d - 30 * s) / (18 * s), 0, 1) * (0.7 + 0.3 * Math.sin(ex.t * 0.05));
  if (!grvFinite(c) || a < 0.03) return;
  grvGlow(ctx, c, r * 1.9, 0.55 * a);
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(c[0] - r * 0.3, c[1] - r * 0.3, r * 0.1, c[0], c[1], r);
  g.addColorStop(0, 'rgba(255,236,246,0.55)'); g.addColorStop(1, `rgba(${GRV_AMA_RGB},0.22)`);
  ctx.fillStyle = g; circle(ctx, c[0], c[1], r); ctx.fill();
  ctx.strokeStyle = 'rgba(12,11,16,0.55)'; ctx.lineWidth = 3; circle(ctx, c[0], c[1], r); ctx.stroke();
  ctx.strokeStyle = 'rgba(242,236,224,0.95)'; ctx.lineWidth = 1.6; circle(ctx, c[0], c[1], r); ctx.stroke();
  ctx.strokeStyle = `rgba(${GRV_AMA_RGB},0.9)`; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.ellipse(c[0], c[1], r, r * 0.32, ex.t * 0.02, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
// ---------- HUD: o bonequinho do rival numa base, inclinado pelo Prumo ----------
// o boneco do rival numa base (de pé, 19 de altura a K 1): inclina com o Prumo; a ≥ 70 a base fica amaranto e treme
function grvHudFigure(ctx, x, y, K, tilt, P, t) {
  const hot = P >= GRV_FORA, jit = hot ? Math.sin(t * 0.9) * 1.1 * K : 0, k = 0.74 * K;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = GRV_INK; ctx.fillRect(-10 * K + jit, -1 * K, 20 * K, 4 * K);
  ctx.fillStyle = hot ? GRV_AMA : 'rgba(217,210,195,0.9)'; ctx.fillRect(-9 * K + jit, 0, 18 * K, 2.4 * K);
  ctx.rotate(tilt);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const fig = () => {
    poly(ctx, [[-4 * k, 0], [0, -9 * k], [4 * k, 0]]); ctx.stroke();
    poly(ctx, [[0, -9 * k], [0, -19 * k]]); ctx.stroke();
    poly(ctx, [[-5 * k, -15 * k], [0, -18 * k], [5 * k, -15 * k]]); ctx.stroke();
  };
  ctx.strokeStyle = GRV_INK; ctx.lineWidth = 4 * K; fig();
  ctx.strokeStyle = '#f2ece0'; ctx.lineWidth = 2 * K; fig();
  ctx.fillStyle = GRV_INK; circle(ctx, 0, -23 * k, 4.6 * k); ctx.fill();
  ctx.fillStyle = '#f2ece0'; circle(ctx, 0, -23 * k, 3.4 * k); ctx.fill();
  ctx.restore();
  // o fio de prumo do boneco: a linha amaranto do umbigo até o chão, que se afasta da base com a inclinação
  const nx = x + Math.sin(tilt) * 9 * k, ny = y - Math.cos(tilt) * 9 * k, lx = x + Math.sin(tilt) * 16 * k;
  ctx.strokeStyle = `rgba(${GRV_AMA_RGB},0.95)`; ctx.lineWidth = 1.4 * K; poly(ctx, [[nx, ny], [lx, y]]); ctx.stroke();
}
Object.assign(GRV_DEF.look, {
  attach: grvAttach,
  hudLabel(M, F, O) {
    if (!O || O.grvPrumo === undefined) return null;
    const P = O.grvPrumo;
    if (O.grvTomboT > 0) return { text: 'TOMBO!', color: GRV_AMA };
    if (P >= 85) return { text: grvTopSide(F, O) === 'front' ? 'CAI DE CARA' : 'CAI DE COSTAS', color: '#ff8cc8' };
    if (P >= GRV_FORA) return { text: 'FORA DO PRUMO', color: '#ff8cc8' };
    if (P >= GRV_VACILA) return { text: 'VACILA', color: '#e7c3d6' };
    return { text: 'PRUMO ' + Math.round(P), color: '#d9d2c3' };
  },
  // a barra do Prumo (marcas em 40 e 70) e o bonequinho do rival inclinado para o lado em que cairia agora
  hudDraw(ctx, M, F, B) {
    const O = M && M.fighters ? M.fighters[1 - F.slot] : null;
    if (!O || O.grvPrumo === undefined) return;
    // a barra cabe na faixa abaixo do medidor; o bonequinho fica de pé ao lado do medidor (na margem de fora), da
    // altura dele inteira, para ler a inclinação de longe
    const K = B.K, left = B.side === 0, w = Math.min(B.w * 0.7, 220 * K), h = 6 * K, P = clamp(O.grvPrumo, 0, 100);
    const iy = B.y + B.h + 11 * K, bx = left ? B.x : B.x + B.w - w, by = iy - h / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(bx - 3 * K, iy - 7 * K, w + 6 * K, 14 * K);
    const fx = left ? B.x - 17 * K : B.x + B.w + 17 * K, fy = B.y + B.h + 4 * K;
    ctx.fillRect(fx - 14 * K, B.y - 14 * K, 28 * K, fy - B.y + 18 * K);
    const side = grvTopSide(F, O), toward = sgn(F.x - O.x) || 1, dir = side === 'front' ? toward : -toward;
    grvHudFigure(ctx, fx, fy, 1.4 * K, dir * (35 * DEG) * (P / 100), P, (M.frame || 0));
    const X = v => (left ? bx + w * v / 100 : bx + w - w * v / 100);
    ctx.fillStyle = 'rgba(217,210,195,0.14)'; ctx.fillRect(bx, by, w, h);
    const fw = w * P / 100;
    ctx.fillStyle = P >= GRV_FORA ? GRV_AMA : P >= GRV_VACILA ? '#d986b0' : '#9a96a8';
    ctx.fillRect(left ? bx : bx + w - fw, by, fw, h);
    // o descanso depois da queda: a parte acima de 60 fica apagada
    if (O.grvRest > 0) { ctx.fillStyle = 'rgba(12,11,16,0.6)'; ctx.fillRect(left ? X(60) : bx, by, w * 0.4, h); }
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const v of [GRV_VACILA, GRV_FORA]) ctx.fillRect(X(v) - 0.6 * K, by - 2 * K, 1.2 * K, h + 4 * K);
  },
  // atrás do corpo: a aba da kasaya com o selo e as pontas da faixa
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], G = GRV_DEF.look.grv, s = S.R.s;
    ctx.save(); ctx.globalAlpha = vis;
    grvKasaya(ctx, view, S, G);
    grvSashTails(ctx, view, G, s);
    ctx.restore();
  },
  // o corpo: braço e manga de trás, pernas, saia pesada, tronco, faixa, o mala no peito e a cabeça
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, G = GRV_DEF.look.grv, fr = grvFrame(S);
    ctx.save(); ctx.globalAlpha = vis;
    grvSleeve(ctx, view, grvCloth(view, 'sleeveB'), s, G, true);
    grvArm(ctx, S.sh, S.eB, S.hB, s, true, G, ex);
    grvLeg(ctx, S, S.kB, S.fB, s, true, G);
    grvLeg(ctx, S, S.kF, S.fF, s, false, G);
    grvSkirt(ctx, view, S, fr, G, ex);
    grvTorso(ctx, S, fr, G, ex);
    grvBelt(ctx, S, fr, G);
    grvMalaChest(ctx, ex, s, G);
    grvHead(ctx, S, ex, G);
    ctx.restore();
  },
  // na frente: o braço e a manga da frente, a ponta solta do mala e o Ferro do Templo
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, G = GRV_DEF.look.grv;
    ctx.save(); ctx.globalAlpha = vis;
    grvPalmBall(ctx, S, ex, s);
    grvArm(ctx, S.sh, S.eF, S.hF, s, false, G, ex);
    grvSleeve(ctx, view, grvCloth(view, 'sleeveF'), s, G, false);
    grvTailDraw(ctx, ex, s, G);
    ctx.restore();
  },
});
