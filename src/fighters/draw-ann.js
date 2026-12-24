// Ann: desenho do corpo (vestes negro-azuladas, prata fria, cristal de facetas ciano, tinta #080d16): vestido de pregas e
// fenda, forro, pernas e grevas, corpete, gola, mangas, MANOPLAS com garras (canal aux), faixas e cristais orbitais.
'use strict';

const ANV_C = ANV_DEF.look.anv;

function anvDFill(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function anvDSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// faixa afinada ao longo de uma polilinha (contorno pronto)
function anvDRibbon(pts, w0, w1) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const nn = anvDSide(a, b, lerp(w0, w1, k) / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// luz fria (aditiva)
function anvDGlow(ctx, p, r, a, rgb = ANV_CYAN_RGB) {
  if (a < 0.02 || !p || !(r > 0)) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.1, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.5 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// o fio de luz ciano por dentro do contorno das peças escuras
function anvDThread(ctx, pts, a = 0.55, w = 1.2) {
  ctx.strokeStyle = `rgba(${ANV_CYAN_RGB},${a})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  poly(ctx, pts); ctx.stroke();
}
// um ponto no referencial do tronco: u = fração do quadril ao pescoço, n = unidades para a frente do rosto
const anvDAt = (S, fr, u, n) => [S.hip[0] + fr.ux * fr.T * u + fr.nx * n, S.hip[1] + fr.uy * fr.T * u + fr.ny * n];
// um cristal facetado da base (dois pontos) até a ponta: a faceta acesa de um lado, a sombra do outro, quina branca
function anvDCrystal(ctx, b0, b1, tip, lit, a = 1) {
  const mid = anvDMix(b0, b1, 0.5), ridge = anvDMix(mid, tip, 0.15);
  ctx.globalAlpha *= a;
  anvDFill(ctx, [b0, tip, b1], ANV_C.deep, ANV_INK, 1.6);
  anvDFill(ctx, lit ? [b0, tip, ridge] : [b1, tip, ridge], ANV_C.facet, null);
  ctx.strokeStyle = ANV_C.edge; ctx.lineWidth = 1; ctx.lineCap = 'round';
  poly(ctx, [ridge, tip]); ctx.stroke();
  ctx.globalAlpha /= a;
}

// ---------- tronco, gola, cintura ----------
function anvDTorso(ctx, S, fr, ex) {
  const s = S.R.s, fa = fr.fa, W = (u, w) => w * s * fa;
  const prof = [[0.0, 8.6], [0.18, 8.4], [0.42, 9.6], [0.64, 11.8], [0.84, 12.6], [0.98, 11]];
  const front = prof.map(([u, w]) => anvDAt(S, fr, u, W(u, w) + (u > 0.5 && u < 0.85 ? 1.6 * s * fa : 0)));
  const back = prof.map(([u, w]) => anvDAt(S, fr, u, -W(u, w)));
  const out = front.concat(back.slice().reverse());
  anvDFill(ctx, out, ANV_C.robe, ANV_INK, 2.4);
  // o painel da frente mais claro e a filigrana de prata em V
  const panel = [anvDAt(S, fr, 0.05, W(0, 2)), anvDAt(S, fr, 0.95, W(0, 9.5)), anvDAt(S, fr, 0.95, W(0, 1)), anvDAt(S, fr, 0.4, -W(0, 2))];
  anvDFill(ctx, panel, ANV_C.robeHi, null);
  ctx.strokeStyle = ANV_C.silver; ctx.lineWidth = 1.4 * s; ctx.lineCap = 'round';
  poly(ctx, [anvDAt(S, fr, 0.95, W(0, 10)), anvDAt(S, fr, 0.5, W(0, 3)), anvDAt(S, fr, 0.1, W(0, 4))]); ctx.stroke();
  poly(ctx, [anvDAt(S, fr, 0.95, -W(0, 6)), anvDAt(S, fr, 0.55, W(0, 1)), anvDAt(S, fr, 0.12, -W(0, 1))]); ctx.stroke();
  anvDThread(ctx, back.slice(1, -1), 0.45 * ex.light);
  // a faixa de prata na cintura e o fecho de cristal
  const b0 = anvDAt(S, fr, 0.02, -W(0, 9.4)), b1 = anvDAt(S, fr, 0.02, W(0, 9.6)), b2 = anvDAt(S, fr, 0.13, W(0, 9.2)), b3 = anvDAt(S, fr, 0.13, -W(0, 9.2));
  anvDFill(ctx, [b0, b1, b2, b3], ANV_C.silver, ANV_INK, 1.8);
  ctx.strokeStyle = ANV_C.silverHi; ctx.lineWidth = 1; poly(ctx, [anvDMix(b0, b3, 0.3), anvDMix(b1, b2, 0.3)]); ctx.stroke();
  const cl = anvDAt(S, fr, 0.075, W(0, 6.5));
  anvDFill(ctx, [[cl[0], cl[1] - 5 * s], [cl[0] + 3.5 * s, cl[1]], [cl[0], cl[1] + 5 * s], [cl[0] - 3.5 * s, cl[1]]], ANV_C.facet, ANV_INK, 1.2);
  // o broche no peito: um losango de cristal que acende com o gelo
  const br = anvDAt(S, fr, 0.74, W(0, 6)), r = 4.5 * s;
  anvDGlow(ctx, br, 16 * s, 0.4 + ex.glow * 0.8);
  anvDFill(ctx, [[br[0], br[1] - r * 1.4], [br[0] + r, br[1]], [br[0], br[1] + r * 1.4], [br[0] - r, br[1]]], ANV_C.facet, ANV_INK, 1.4);
  ctx.fillStyle = ANV_C.edge; circle(ctx, br[0] - r * 0.25, br[1] - r * 0.4, 1.2 * s); ctx.fill();
}
// a gola alta de lascas de cristal atrás do pescoço
function anvDCollar(ctx, S, fr, ex) {
  const s = S.R.s, fa = fr.fa;
  // as três lascas da gola sobem atrás do pescoço e abrem para trás: não cobrem o queixo
  const sh = [[-0.3, 1.0, 1.24, -0.95], [0.0, 1.02, 1.28, -0.7], [0.3, 0.99, 1.13, -0.1]];
  for (const [n0, u0, u1, lean] of sh) {
    const b0 = anvDAt(S, fr, u0, (n0 * 10 - 5) * s * fa), b1 = anvDAt(S, fr, u0, (n0 * 10 + 4) * s * fa), tip = anvDAt(S, fr, u1, (n0 * 10 + lean * 14) * s * fa - 6 * s);
    anvDCrystal(ctx, b0, b1, tip, n0 > 0, 0.95);
  }
  // a gola de prata
  const g = [anvDAt(S, fr, 0.92, -9 * s * fa), anvDAt(S, fr, 1.04, -6 * s * fa), anvDAt(S, fr, 1.04, 6 * s * fa), anvDAt(S, fr, 0.92, 9 * s * fa)];
  anvDFill(ctx, g, ANV_C.silverLo, ANV_INK, 1.8);
  anvDThread(ctx, [g[1], g[2]], 0.6 * ex.light, 1);
}

// ---------- braços e mãos ----------
function anvDArm(ctx, sh, el, hd, s, o) {
  const dark = o.back ? ANV_C.robeLo : ANV_C.robe;
  // manga: do ombro ao pulso, alarga no punho em sino
  const up = anvDRibbon([sh, anvDMix(sh, el, 0.5), el], 17 * s, 14.5 * s);
  anvDFill(ctx, up.outline, dark, ANV_INK, 2.2);
  const fo = anvDRibbon([el, anvDMix(el, hd, 0.6), hd], 14 * s, 19 * s);
  anvDFill(ctx, fo.outline, dark, ANV_INK, 2.2);
  anvDThread(ctx, up.R, 0.4 * o.light, 1); anvDThread(ctx, fo.R, 0.4 * o.light, 1);
  // a dobra da manga no cotovelo
  ctx.strokeStyle = o.back ? 'rgba(0,0,0,0.5)' : ANV_C.robeHi; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  poly(ctx, [anvDMix(el, sh, 0.18), el, anvDMix(el, hd, 0.2)]); ctx.stroke();
  // o punho de prata do sino
  const n = anvDSide(el, hd, 9.5 * s), c0 = anvDMix(el, hd, 0.86), c1 = anvDMix(el, hd, 1.0);
  anvDFill(ctx, [[c0[0] + n[0], c0[1] + n[1]], [c1[0] + n[0], c1[1] + n[1]], [c1[0] - n[0], c1[1] - n[1]], [c0[0] - n[0], c0[1] - n[1]]], o.back ? ANV_C.silverLo : ANV_C.silver, ANV_INK, 1.5);
  anvDHand(ctx, el, hd, s, o);
  if (o.glow > 0.05) anvDGlow(ctx, anvDMix(el, hd, 1.15), (18 + 24 * o.glow) * s, o.glow);
}
// os dedos: [nó (para o lado da palma, em R.s), comprimento, abertura]. O indicador fica do lado do polegar.
const ANV_FINGERS = [[-3.1, 7.2, -0.26], [-1.05, 8.0, -0.08], [1.0, 7.4, 0.1], [2.95, 5.8, 0.28]];
// a mão: manopla de gelo escuro, quatro dedos de duas falanges e o polegar (contorno próprio: os vãos leem de longe),
// placas e gema; com a garra (aux) os dedos abrem e crescem talões. Referencial: a para longe do pulso, b para a palma.
function anvDHand(ctx, el, hd, s, o) {
  const dx = hd[0] - el[0], dy = hd[1] - el[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const f = o.f || 1, nx = -uy * f, ny = ux * f;
  const P = (a, b) => [hd[0] + (ux * a + nx * b) * s, hd[1] + (uy * a + ny * b) * s];
  const k = clamp(o.claw, 0, 1), curl = 0.5 * (1 - k) + 0.06, spread = 0.45 + 0.95 * k;
  const plate = o.back ? ANV_C.abyss : ANV_C.deep, lit = o.back ? 'rgba(59,180,232,0.4)' : ANV_C.facet;
  const fingers = ANV_FINGERS.map(([b0, len, sp]) => {
    let a = sp * spread + curl * 0.5;
    const m = [8.4 + Math.cos(a) * len * 0.55, b0 + Math.sin(a) * len * 0.55];
    a += curl * 1.0;
    const t = [m[0] + Math.cos(a) * len * 0.45, m[1] + Math.sin(a) * len * 0.45];
    return { pts: [P(8.4, b0), P(m[0], m[1]), P(t[0], t[1])] };
  });
  const ta = -0.95 - 0.35 * k + curl * 0.4, thumbM = [2.6 + Math.cos(ta) * 3.2, -3.2 + Math.sin(ta) * 3.2], thumbT = [thumbM[0] + Math.cos(ta + 0.5 * curl + 0.25) * 3.0, thumbM[1] + Math.sin(ta + 0.5 * curl + 0.25) * 3.0];
  const thumb = { pts: [P(2.6, -3.0), P(thumbM[0], thumbM[1]), P(thumbT[0], thumbT[1])] };
  const palm = [P(0.4, -3.7), P(6.4, -4.5), P(9.2, -2.2), P(9.4, 1.8), P(8.4, 4.2), P(4.6, 4.7), P(0.6, 3.8)];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // um dedo: contorno, placa e a quina acesa do lado de cima de cada falange; a junta do meio, um ponto de prata
  const finger = g => {
    ctx.strokeStyle = ANV_INK; ctx.lineWidth = 4.2 * s; poly(ctx, g.pts); ctx.stroke();
    ctx.strokeStyle = plate; ctx.lineWidth = 2.5 * s; ctx.stroke();
    const [a, m, t] = g.pts, up = (p, q) => { const ex = q[0] - p[0], ey = q[1] - p[1], el2 = Math.hypot(ex, ey) || 1; return [-ey / el2 * f * 0.7 * s, ex / el2 * f * 0.7 * s]; };
    const u1 = up(a, m), u2 = up(m, t);
    ctx.strokeStyle = lit; ctx.lineWidth = 0.8 * s;
    poly(ctx, [[a[0] - u1[0], a[1] - u1[1]], [m[0] - u1[0], m[1] - u1[1]]]); ctx.stroke();
    poly(ctx, [[m[0] - u2[0], m[1] - u2[1]], [t[0] - u2[0], t[1] - u2[1]]]); ctx.stroke();
    if (!o.back) { ctx.fillStyle = ANV_C.silver; circle(ctx, m[0], m[1], 0.8 * s); ctx.fill(); }
  };
  // do mínimo ao indicador (o indicador por cima), o dorso cobre a raiz dos dedos, o polegar por cima de tudo
  for (let i = fingers.length - 1; i >= 0; i--) finger(fingers[i]);
  anvDFill(ctx, palm, plate, ANV_INK, 2.4);
  // as placas do dorso: a linha dos nós em prata, duas juntas de placa e a gema ciano no meio
  ctx.strokeStyle = o.back ? ANV_C.silverLo : ANV_C.silver; ctx.lineWidth = 1.6 * s; poly(ctx, [P(7.4, -4.2), P(8.0, 0), P(7.6, 4.0)]); ctx.stroke();
  ctx.strokeStyle = 'rgba(8,13,22,0.7)'; ctx.lineWidth = 0.9 * s;
  poly(ctx, [P(2.4, -3.9), P(3.4, 4.3)]); ctx.stroke(); poly(ctx, [P(5.0, -4.3), P(5.6, 4.5)]); ctx.stroke();
  anvDFill(ctx, [P(0.6, -3.4), P(6.2, -4.2), P(7.0, -2.0), P(1.2, -1.4)], o.back ? 'rgba(59,180,232,0.18)' : 'rgba(59,180,232,0.45)', null);
  const gem = [P(3.0, 0.4), P(4.4, -1.0), P(5.8, 0.4), P(4.4, 1.8)];
  anvDFill(ctx, gem, o.back ? ANV_C.deep : ANV_C.facet, ANV_INK, 1.1);
  if (!o.back) { ctx.fillStyle = ANV_C.edge; circle(ctx, 4.4 * s * ux + hd[0] + nx * 0.2 * s, hd[1] + 4.4 * s * uy + ny * 0.2 * s, 0.6 * s); ctx.fill(); }
  finger(thumb);
  // as pontas: unhas de cristal na mão fechada, talões de gelo claro curvos na garra
  for (const g of fingers.concat(thumb)) {
    const tip = g.pts[2], mid = g.pts[1], ddx = tip[0] - mid[0], ddy = tip[1] - mid[1], dl = Math.hypot(ddx, ddy) || 1, vx = ddx / dl, vy = ddy / dl;
    const px = -vy * f, py = vx * f;
    const Lc = (2.6 + (g === thumb ? 8 : 15) * k) * s, w = 1.4 * s, bend = 0.6 + 2.6 * k;
    const cm = [tip[0] + vx * Lc * 0.55 + px * bend * 0.45 * s, tip[1] + vy * Lc * 0.55 + py * bend * 0.45 * s], ct = [tip[0] + vx * Lc + px * bend * s, tip[1] + vy * Lc + py * bend * s];
    ctx.lineJoin = 'miter'; ctx.miterLimit = 10;
    anvDFill(ctx, [[tip[0] - px * w, tip[1] - py * w], [cm[0] - px * w * 0.55, cm[1] - py * w * 0.55], ct, [cm[0] + px * w * 0.45, cm[1] + py * w * 0.45], [tip[0] + px * w, tip[1] + py * w]], o.back ? ANV_C.deep : '#a9e9ff', ANV_INK, 1.1);
    ctx.lineJoin = 'round';
    if (!o.back) { ctx.strokeStyle = ANV_C.edge; ctx.lineWidth = 0.7; poly(ctx, [cm, ct]); ctx.stroke(); }
  }
}

// ---------- pernas: meia escura, greva de cristal, sapato pontudo ----------
// só aparecem pela fenda do vestido e abaixo da barra
function anvDLeg(ctx, S, k, ft, s, back) {
  const hip = S.hip, f = Math.sign(S.face) || 1;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = ANV_INK; ctx.lineWidth = 15 * s; poly(ctx, [hip, k, ft]); ctx.stroke();
  ctx.strokeStyle = back ? '#06080d' : ANV_C.robeLo; ctx.lineWidth = 11.5 * s; ctx.stroke();
  // a luz fria que corre pela coxa
  if (!back) { const n = anvDSide(hip, k, 3.2 * s); ctx.strokeStyle = 'rgba(156,179,204,0.35)'; ctx.lineWidth = 1.2; poly(ctx, [[hip[0] + n[0], hip[1] + n[1]], [k[0] + n[0], k[1] + n[1]]]); ctx.stroke(); }
  // a greva: a placa de cristal do joelho ao tornozelo, a faceta acesa de um lado e a joelheira em losango
  const a = anvDMix(k, ft, 0.1), b = anvDMix(k, ft, 0.82), na = anvDSide(k, ft, 6.4 * s), nb = anvDSide(k, ft, 4.2 * s);
  const gr = [[a[0] + na[0], a[1] + na[1]], [b[0] + nb[0], b[1] + nb[1]], [b[0] - nb[0], b[1] - nb[1]], [a[0] - na[0], a[1] - na[1]]];
  anvDFill(ctx, gr, back ? ANV_C.abyss : ANV_C.deep, ANV_INK, 1.5);
  if (!back) anvDFill(ctx, [gr[0], gr[1], anvDMix(b, gr[1], 0.1), anvDMix(a, gr[0], 0.15)], ANV_C.facet, null);
  const kn = anvDSide(k, ft, 5 * s), kd = [(ft[0] - k[0]) / (Math.hypot(ft[0] - k[0], ft[1] - k[1]) || 1), (ft[1] - k[1]) / (Math.hypot(ft[0] - k[0], ft[1] - k[1]) || 1)];
  anvDFill(ctx, [[k[0] - kd[0] * 5 * s, k[1] - kd[1] * 5 * s], [k[0] + kn[0], k[1] + kn[1]], [k[0] + kd[0] * 6 * s, k[1] + kd[1] * 6 * s], [k[0] - kn[0], k[1] - kn[1]]], back ? ANV_C.abyss : ANV_C.deep, ANV_INK, 1.3);
  if (!back) { ctx.fillStyle = ANV_C.edge; circle(ctx, k[0] - kd[0] * 1.5 * s, k[1] - kd[1] * 1.5 * s, 1 * s); ctx.fill(); }
  // o sapato de cristal pontudo (a ponta para a frente)
  const toe = f, p = ft;
  const boot = [[p[0] - toe * 6 * s, p[1] - 12 * s], [p[0] + toe * 4 * s, p[1] - 13 * s], [p[0] + toe * 18 * s, p[1] + 1], [p[0] - toe * 7 * s, p[1] + 1]];
  anvDFill(ctx, boot, back ? ANV_C.abyss : ANV_C.deep, ANV_INK, 1.8);
  anvDFill(ctx, [boot[1], boot[2], [p[0] + toe * 4 * s, p[1] - 4 * s]], ANV_C.facet, null);
}

// ---------- o vestido ----------
// as colunas suavizadas de uma aba (da cintura à barra)
function anvDGownCols(flap) {
  const cols = [];
  for (let c = 0; c < ANV_SK_COLS; c++) { const C = []; for (let r = 0; r < ANV_SK_ROWS; r++) C.push(flap.at(c, r)); cols.push(catmullPts(C, 2)); }
  return cols;
}
// o forro: o avesso azulado do vestido inteiro, atrás das pernas (aparece pela fenda)
function anvDGownLining(ctx, ex) {
  const F0 = ex.gown[0], F1 = ex.gown[1];
  if (!F0.ready || !F1.ready) return;
  const a = anvDGownCols(F0), b = anvDGownCols(F1), last = ANV_SK_COLS - 1;
  const out = a[last].concat(a[0].slice().reverse().slice(0, 1), b[0].slice(-1), b[last].slice().reverse());
  anvDFill(ctx, out, '#1c2640', ANV_INK, 2);
  ctx.strokeStyle = 'rgba(156,179,204,0.18)'; ctx.lineWidth = 1;
  for (const C of [a[1], a[2], b[1], b[2]]) { poly(ctx, C); ctx.stroke(); }
  // no chute, o forro esticado entre a coxa e a aba de trás ganha as dobras que caem do joelho
  const t = clamp((F0.al - 0.45) / 0.4, 0, 1), B = b[last], n = B.length - 1;
  if (!(t > 0)) return;
  ctx.save(); poly(ctx, out); ctx.clip(); ctx.globalAlpha *= t; ctx.lineCap = 'round';
  for (const e of [B[n >> 1], B[(n * 3) >> 2], B[n], b[0][b[0].length - 1]]) {
    const p = anvDMix(F0.kn, e, 0.12), q = anvDMix(F0.kn, e, 0.9), m = anvDSide(p, q, 1.8);
    ctx.strokeStyle = 'rgba(5,7,12,0.7)'; ctx.lineWidth = 3.4; poly(ctx, [p, q]); ctx.stroke();
    ctx.strokeStyle = 'rgba(156,179,204,0.4)'; ctx.lineWidth = 1.2; poly(ctx, [[p[0] + m[0], p[1] + m[1]], [q[0] + m[0], q[1] + m[1]]]); ctx.stroke();
  }
  ctx.restore();
}
// uma aba: os painéis das pregas (alternando o tom), a sombra de cada dobra, a borda com a luz fria, a barra de prata com
// os pingentes de cristal e, na aba da frente, o vivo de prata na borda da fenda
function anvDGownFlap(ctx, flap, light, front, back) {
  if (!flap.ready) return;
  const cols = anvDGownCols(flap), last = ANV_SK_COLS - 1, hem = cols.map(C => C[C.length - 1]);
  const out = cols[0].concat(hem.slice(1, last), cols[last].slice().reverse());
  anvDFill(ctx, out, back ? ANV_C.robeLo : ANV_C.robe, null);
  // os painéis: o do meio de cada par mais claro (o pano que vem para a luz)
  for (let c = 0; c < last; c++) {
    if (c % 2 === 0) continue;
    anvDFill(ctx, cols[c].concat(cols[c + 1].slice().reverse()), back ? '#0f1320' : '#1a2034', null);
  }
  // a sombra funda de cada dobra (do lado de dentro) e o vinco claro
  for (let c = 1; c <= last; c++) {
    const shade = cols[c].map((p, i) => anvDMix(p, cols[c - 1][Math.min(i, cols[c - 1].length - 1)], 0.3));
    ctx.save(); ctx.globalAlpha *= 0.55; anvDFill(ctx, cols[c].concat(shade.slice().reverse()), '#05070c', null); ctx.restore();
    if (c < last) { ctx.strokeStyle = back ? 'rgba(35,42,64,0.8)' : ANV_C.robeHi; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; poly(ctx, cols[c].slice(2)); ctx.stroke(); }
  }
  anvDFill(ctx, out, null, ANV_INK, 2.4);
  // a borda de fora: o fio de luz e a prata
  ctx.strokeStyle = back ? ANV_C.silverLo : ANV_C.silver; ctx.lineWidth = 1.8; poly(ctx, cols[last].slice(3)); ctx.stroke();
  anvDThread(ctx, cols[last].slice(1), (back ? 0.25 : 0.45) * light, 1);
  // a borda da fenda (só a aba da frente)
  if (front) { ctx.strokeStyle = back ? ANV_C.silverLo : ANV_C.silver; ctx.lineWidth = 1.5; poly(ctx, cols[0].slice(4)); ctx.stroke(); }
  // a barra de prata e os pingentes de cristal
  ctx.strokeStyle = ANV_INK; ctx.lineWidth = 4.6; poly(ctx, hem); ctx.stroke();
  ctx.strokeStyle = back ? ANV_C.silverLo : ANV_C.silver; ctx.lineWidth = 2.8; ctx.stroke();
  for (let c = 1; c <= last; c++) {
    const p = anvDMix(hem[c - 1], hem[c], 0.5), d = 5 + (c % 2) * 4;
    if (p[1] > -2) continue;
    anvDCrystal(ctx, [p[0] - 2.6, p[1]], [p[0] + 2.6, p[1]], [p[0], Math.min(-0.5, p[1] + d)], c % 2 === 0, back ? 0.7 : 1);
  }
}
// o vestido do lado de cá: a aba de trás, depois a da frente (por cima das pernas)
function anvDGown(ctx, ex, light, back) {
  anvDGownFlap(ctx, ex.gown[1], light, false, back);
  anvDGownFlap(ctx, ex.gown[0], light, true, back);
}

// ---------- trança, faixas, cristais, espinhos ----------
// a trança: fundo em sombra, gomos em espinha de peixe, dois anéis de gelo escuro e a ponta em pincel
function anvDBraid(ctx, ex, s) {
  const ch = ex.braid;
  if (!ch.ready) return;
  const P = ch.pts(), n = P.length, W = j => (9 - 4.2 * j / (n - 1)) * s;
  const rib = anvDRibbon(catmullPts(P, 2), W(0), W(n - 1));
  anvDFill(ctx, rib.outline, ANV_C.braidLo, ANV_INK, 2.2);
  ctx.lineJoin = 'round';
  for (let j = 0; j < n - 1; j++) {
    const p0 = P[j], p1 = P[j + 1], sg = j % 2 ? 1 : -1, w = W(j) / 2, nn = anvDSide(p0, p1, 1), mid = anvDMix(p0, p1, 0.5);
    const at = (p, k) => [p[0] + nn[0] * sg * w * k, p[1] + nn[1] * sg * w * k];
    const lobe = [at(p0, 0.95), at(anvDMix(p0, p1, 0.45), 1.12), at(p1, 0.7), at(p1, -0.2), at(mid, -0.3), at(anvDMix(p0, p1, 0.2), 0.2)];
    // os gomos na cor do cabelo, separados por um fio de prata escura (não de tinta: a trança lê como um volume só)
    anvDFill(ctx, lobe, ANV_C.braid, '#46546f', 1);
    ctx.strokeStyle = 'rgba(238,245,255,0.8)'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
    poly(ctx, [at(anvDMix(p0, p1, 0.18), 0.8), at(anvDMix(p0, p1, 0.5), 0.92)]); ctx.stroke();
    ctx.strokeStyle = 'rgba(95,115,137,0.7)'; ctx.lineWidth = 0.9;
    poly(ctx, [at(anvDMix(p0, p1, 0.3), 0.3), at(anvDMix(p0, p1, 0.85), 0.1)]); ctx.stroke();
  }
  // os anéis de gelo escuro
  for (const j of [2, n - 2]) {
    const a = P[j], b = P[Math.min(n - 1, j + 1)], nn = anvDSide(P[j - 1], b, W(j) * 0.62), t = anvDMix(a, b, 0.3);
    anvDFill(ctx, [[a[0] + nn[0], a[1] + nn[1]], [t[0] + nn[0], t[1] + nn[1]], [t[0] - nn[0], t[1] - nn[1]], [a[0] - nn[0], a[1] - nn[1]]], ANV_C.deep, ANV_INK, 1.3);
    ctx.strokeStyle = ANV_C.facet; ctx.lineWidth = 0.9; poly(ctx, [[a[0] + nn[0] * 0.7, a[1] + nn[1] * 0.7], [a[0] - nn[0] * 0.2, a[1] - nn[1] * 0.2]]); ctx.stroke();
  }
  // o pincel: quatro mechas soltas que abrem um pouco
  const e = P[n - 1], q = P[n - 2], dl = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1, dx = (e[0] - q[0]) / dl, dy = (e[1] - q[1]) / dl;
  for (const [o, a, l] of [[-0.8, -0.32, 9], [-0.25, -0.1, 12.5], [0.3, 0.12, 11.5], [0.85, 0.36, 8.5]]) {
    const c = Math.cos(a), sn = Math.sin(a), vx = dx * c - dy * sn, vy = dx * sn + dy * c;
    const b = [e[0] - dy * o * 2.4 * s, e[1] + dx * o * 2.4 * s], tip = [b[0] + vx * l * s, b[1] + vy * l * s];
    anvDFill(ctx, [[b[0] - vy * 1.5 * s, b[1] + vx * 1.5 * s], anvDMix(b, tip, 0.55), tip, [b[0] + vy * 1.5 * s, b[1] - vx * 1.5 * s]], ANV_C.braid, '#46546f', 1.1);
  }
}
function anvDSleeve(ctx, ch, s, light, back) {
  if (!ch.ready) return;
  const P = ch.pts(), pts = catmullPts(P, 2), rib = anvDRibbon(pts, 12 * s, 6 * s);
  anvDFill(ctx, rib.outline, back ? ANV_C.robeLo : ANV_C.robe, ANV_INK, 2);
  ctx.strokeStyle = back ? ANV_C.silverLo : ANV_C.silver; ctx.lineWidth = 1.5; poly(ctx, rib.L); ctx.stroke();
  anvDThread(ctx, rib.R, 0.35 * light, 1);
  const e = P[P.length - 1], q = P[P.length - 2], dx = e[0] - q[0], dy = e[1] - q[1], L = Math.hypot(dx, dy) || 1;
  anvDCrystal(ctx, [e[0] - dy / L * 4 * s, e[1] + dx / L * 4 * s], [e[0] + dy / L * 4 * s, e[1] - dx / L * 4 * s], [e[0] + dx / L * 15 * s, e[1] + dy / L * 15 * s], !back, back ? 0.8 : 1);
  if (!back) anvDGlow(ctx, [e[0] + dx / L * 8 * s, e[1] + dy / L * 8 * s], 12 * s, 0.35 * light);
}
// os três cristais orbitais: os de trás (seno < 0) no drawBack, os da frente no drawFront
function anvDOrbit(ctx, S, fr, ex, front) {
  const s = S.R.s, c = anvDAt(S, fr, 0.8, 0), n = 3;
  for (let i = 0; i < n; i++) {
    const a = ex.orb + i * TAU / n, dz = Math.sin(a);
    if ((dz >= 0) !== front) continue;
    const x = c[0] + Math.cos(a) * 50 * s, y = c[1] - 6 * s + dz * 8 * s + Math.sin(ex.t * 0.07 + i * 2) * 3 * s;
    const k = (0.8 + 0.25 * dz) * s, r = Math.sin(ex.t * 0.05 + i) * 0.5;
    ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(k, k);
    anvDCrystal(ctx, [-4, 2], [4, 2], [0, -13], i % 2 === 0, front ? 1 : 0.75);
    anvDCrystal(ctx, [-4, 2], [4, 2], [0, 8], i % 2 === 1, front ? 1 : 0.75);
    ctx.restore();
    if (front) anvDGlow(ctx, [x, y], 14 * s, 0.3 * ex.light + ex.orbV * 3);
  }
}
function anvDSpikes(ctx, ex, front, vis) {
  for (const sp of ex.spikes) {
    if ((sp.seed % 2 === 1) !== front) continue;
    const grow = Ease.o(Math.min(1, sp.age / 6)), h = sp.h * grow;
    ctx.save(); ctx.globalAlpha = vis;
    if (sp.age <= sp.life) {
      const tip = [sp.x + Math.sin(sp.lean) * h, -Math.cos(sp.lean) * h], w = sp.w;
      anvDCrystal(ctx, [sp.x - w, 1], [sp.x + w, 1], tip, sp.seed % 3 === 0, front ? 1 : 0.8);
    } else {
      // estilhaçou: quatro cacos saltam e somem
      const u = (sp.age - sp.life) / 14, rr = rng(sp.seed);
      ctx.globalAlpha = vis * (1 - u);
      for (let i = 0; i < 4; i++) {
        const vx = (rr() - 0.5) * 60, vy = -40 - rr() * 60, x = sp.x + vx * u * 0.6, y = Math.min(-1, -sp.h * 0.4 + vy * u * 0.6 + 70 * u * u);
        const z = (2 + rr() * 2.5);
        anvDFill(ctx, [[x - z, y], [x, y - z * 1.6], [x + z, y]], i % 2 ? ANV_C.facet : ANV_C.deep, ANV_INK, 1);
      }
    }
    ctx.restore();
  }
}
// o halo escuro de leitura: um contorno largo de tinta atrás do corpo inteiro (no palco claro, ela recorta)
function anvDHalo(ctx, S, vis) {
  const R = S.R, w = 7 * R.s;
  ctx.save(); ctx.globalAlpha = 0.35 * vis; ctx.strokeStyle = ANV_INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  strokeLine(ctx, [S.sh, S.eB, S.hB], R.lw + w); strokeLine(ctx, [S.hip, S.neck], R.tw + w * 1.6);
  strokeLine(ctx, [S.sh, S.eF, S.hF], R.lw + w);
  ctx.restore();
}

Object.assign(ANV_DEF.look, {
  attach: anvLookAttach,
  // atrás do corpo: o halo, os espinhos e cristais de lá, a faixa de trás e o forro do vestido
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra;
    if (!ex || !ex.F) return;
    const s = S.R.s, fr = anvDFrame(S), back = anvDBack(S);
    anvDHalo(ctx, S, vis);
    ctx.save(); ctx.globalAlpha = vis;
    anvDSpikes(ctx, ex, false, vis);
    anvDOrbit(ctx, S, fr, ex, false);
    anvDSleeve(ctx, ex.sleeve[1], s, ex.light, true);
    anvDGownLining(ctx, ex);
    ctx.restore();
  },
  // o corpo: o braço de trás, as pernas, o vestido por cima delas, o tronco com a gola, a trança por cima do ombro e a
  // cabeça (draw-ann-extra.js)
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, F = ex && ex.F;
    if (!ex || !F) return;
    const s = S.R.s, fr = anvDFrame(S), f = fr.f, back = anvDBack(S);
    ctx.save(); ctx.globalAlpha = vis;
    anvDArm(ctx, S.sh, S.eB, S.hB, s, { back: true, claw: 0, glow: ex.glow * 0.5, light: ex.light, f });
    anvDLeg(ctx, S, S.kB, S.fB, s, true);
    anvDLeg(ctx, S, S.kF, S.fF, s, false);
    anvDGown(ctx, ex, ex.light, back);
    anvDTorso(ctx, S, fr, ex);
    anvDCollar(ctx, S, fr, ex);
    // o pescoço fino
    const hc = S.head, nk = S.neck, nb = anvDMix(nk, S.hip, 0.08);
    ctx.lineCap = 'round'; ctx.strokeStyle = ANV_INK; ctx.lineWidth = 11 * s; poly(ctx, [nb, anvDMix(nk, hc, 0.5)]); ctx.stroke();
    ctx.strokeStyle = ANV_C.skinLo; ctx.lineWidth = 7.5 * s; ctx.stroke();
    // a trança vem por cima do tronco nos dois lados: de frente cai sobre o ombro, de costas desce pelas costas
    if (!back) anvDBraid(ctx, ex, s);
    anvDHead(ctx, S, ex, back);
    if (back) anvDBraid(ctx, ex, s);
    ctx.restore();
  },
  // na frente: o braço da frente com a mão e as garras, a faixa da frente, cristais e espinhos de cá
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, F = ex && ex.F;
    if (!ex || !F) return;
    const s = S.R.s, fr = anvDFrame(S), f = fr.f;
    ctx.save(); ctx.globalAlpha = vis;
    anvDArm(ctx, S.sh, S.eF, S.hF, s, { back: false, claw: S.P[PX.aux], glow: ex.glow, light: ex.light, f });
    anvDSleeve(ctx, ex.sleeve[0], s, ex.light, false);
    anvDOrbit(ctx, S, fr, ex, true);
    anvDSpikes(ctx, ex, true, vis);
    ctx.restore();
  },
});
