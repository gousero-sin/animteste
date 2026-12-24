// Vívia: desenho do corpo (só apresentação), no traço do jogo (contorno #0f140c, sombra chapada pintada, fio de seiva no
// escuro): rosto esculpido de pele morna com olhos de anéis de árvore e sardas de pólen, cabelo-trepadeira de folhas,
// coroa de brotos, corpete de folhas com o cinto de vinha, braços com veias de seiva, mãos de dedos longos com brotos nas
// pontas, o VESTIDO DAS ESTAÇÕES (verde no busto, ouro de outono, cinza de inverno na barra), o xale de seiva e as três
// sementes de mundo.
'use strict';

const VIV_C = VIV_DEF.look.viv;
const VIV_SIL_INK = 7, VIV_SIL_LIGHT = 12;
const VIV_PALS = new WeakMap();
// tons derivados de cada paleta (os do lado de lá do corpo ficam mais escuros)
function vivDPal(C) {
  let p = VIV_PALS.get(C);
  if (!p) {
    p = {
      skinB: C.skinBack, skinShB: mixHex(C.skinShade, '#000000', 0.18), mossB: mixHex(C.moss, '#000000', 0.25),
      leafB: mixHex(C.leaf, C.moss, 0.45), barkB: mixHex(C.bark, '#000000', 0.25), cycle: [C.leaf, C.autumn, C.rust, C.winter, C.leaf],
    };
    VIV_PALS.set(C, p);
  }
  return p;
}

// ---------- ajudas de traço ----------
function vivDFill(ctx, pts, fill, edge = VIV_INK, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function vivDSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// faixa ao longo de uma polilinha com a largura wf(k), k de 0 a 1 (L e R são as duas bordas)
function vivDStrip(pts, wf) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const nn = vivDSide(a, b, wf(k) / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
function vivDGlow(ctx, p, r, a, rgb = VIV_GLOW_RGB) {
  if (a < 0.02 || !p || !(r > 0)) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.08, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.55 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
function vivDThread(ctx, pts, a = 0.5, w = 1.2, rgb = VIV_C.threadRGB) {
  if (pts.length < 2) return;
  ctx.strokeStyle = `rgba(${rgb},${a})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  poly(ctx, pts); ctx.stroke();
}
// traço colorido com contorno de tinta por baixo
function vivDLine(ctx, pts, w, col, ink = VIV_INK) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = ink; ctx.lineWidth = w + 1.8; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
}
function vivDLin(ctx, a, b, stops) {
  const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
  for (const [k, c] of stops) g.addColorStop(k, c);
  return g;
}
const vivDAt = (o, fr, x, y) => [o[0] + fr.nx * x + fr.ux * y, o[1] + fr.ny * x + fr.uy * y];
const vivDFrontIsL = (a, b, f) => -(b[1] - a[1]) * f > 0;
// uma folha pontuda de p na direção ang (comprimento len, meia largura wid), com a nervura do meio
function vivDLeaf(ctx, p, ang, len, wid, fill, s, vein = true, edge = VIV_INK) {
  const c = Math.cos(ang), sn = Math.sin(ang), at = (u, v) => [p[0] + c * u - sn * v, p[1] + sn * u + c * v];
  const pts = [at(0, 0), at(len * 0.3, wid * 0.95), at(len * 0.65, wid * 0.8), at(len, 0), at(len * 0.65, -wid * 0.8), at(len * 0.3, -wid * 0.95)];
  vivDFill(ctx, catmullPts(pts.concat([pts[0]]), 2), fill, edge, 1.2 * s);
  if (vein) { ctx.strokeStyle = 'rgba(15,20,12,0.5)'; ctx.lineWidth = 0.8 * s; poly(ctx, [at(len * 0.08, 0), at(len * 0.85, 0)]); ctx.stroke(); }
}
// a cor do vestido na altura k (0 na cintura, 1 na barra), com as estações giradas por `season`
// escurece uma cor rgb(...) ou #hex (o mixHex do motor só lê #hex)
function vivDShade(c, t) {
  const v = c[0] === '#' ? hexRGB(c) : c.slice(c.indexOf('(') + 1, -1).split(',').map(Number);
  return `rgb(${Math.round(v[0] * (1 - t))},${Math.round(v[1] * (1 - t))},${Math.round(v[2] * (1 - t))})`;
}
function vivDSeason(C, k, season) {
  const cyc = vivDPal(C).cycle, x = ((k * 3 + season * 4) % 4 + 4) % 4, i = Math.floor(x);
  return mixHex(cyc[i], cyc[i + 1], x - i);
}

// ---------- pernas: pele contínua, tornozeleira de vinha e pé descalço ----------
const vivDLegW = k => (k < 0.5 ? lerp(14.6, 11, k / 0.5) + Math.sin(k / 0.5 * Math.PI) * 1.1 : lerp(11, 9.4, (k - 0.5) / 0.5) + Math.sin((k - 0.5) / 0.5 * Math.PI) * 1.4);
function vivDLeg(ctx, S, knee, foot, C, back) {
  const s = S.R.s, P = vivDPal(C), hip = S.hip, f = Math.sign(S.face) || 1;
  const pts = catmullPts([hip, vivDMix(hip, knee, 0.5), knee, vivDMix(knee, foot, 0.55), foot], 3);
  const st = vivDStrip(pts, k => vivDLegW(k) * s);
  vivDFill(ctx, st.outline, back ? P.skinB : C.skin, VIV_INK, 2 * s);
  const fl = vivDFrontIsL(knee, foot, f), E = fl ? st.L : st.R, B = fl ? st.R : st.L, n = E.length, band = [];
  for (let i = 0; i < n; i++) band.push(vivDMix(B[i], E[i], 0.06));
  for (let i = n - 1; i >= 0; i--) band.push(vivDMix(B[i], E[i], 0.4));
  vivDFill(ctx, band, back ? P.skinShB : C.skinShade, null);
  vivDThread(ctx, E.slice(6, -2).map((q, i) => vivDMix(q, B[i + 6], 0.16)), back ? 0.25 : 0.6, 1 * s, '255,236,206');
  // a tornozeleira: a vinha dá duas voltas e solta duas folhinhas
  const i0 = Math.round(0.86 * (n - 1)), i1 = Math.min(n - 1, i0 + 1);
  vivDLine(ctx, [E[i0], B[i1]], 1.6 * s, back ? P.mossB : C.mossHi);
  vivDLine(ctx, [E[i1], B[Math.max(0, i0 - 1)]], 1.4 * s, back ? P.mossB : C.mossHi);
  if (!back) { const a = Math.atan2(E[i0][1] - B[i0][1], E[i0][0] - B[i0][0]); vivDLeaf(ctx, E[i0], a + 0.5, 7 * s, 2.6 * s, C.leaf, s, false); }
  vivDFoot(ctx, knee, foot, f, s, C, back);
}
// o pé descalço: deitado no chão, alinhado com a canela quando sobe; os dedos marcados por baixo
function vivDFoot(ctx, knee, foot, f, s, C, back) {
  const P = vivDPal(C);
  let a = Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2;
  a = Math.atan2(Math.sin(a), Math.cos(a));
  const w = clamp((-foot[1] - 3) / 12, 0, 1);
  ctx.save(); ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(a * w); ctx.scale(f * s, s);
  vivDFill(ctx, [[-5, -8.5], [-6.8, -3.5], [-5.4, 0.8], [6, 1], [14, 1], [19.5, -0.4], [21, -2.6], [18.5, -4.4], [12, -5.4], [4, -8]], back ? P.skinB : C.skin, VIV_INK, 1.8);
  vivDFill(ctx, [[-5.4, 0.6], [6, 1], [14, 1], [19.5, -0.4], [14, -1.2], [2, -1.6], [-6, -2.6]], back ? P.skinShB : C.skinShade, null);
  ctx.strokeStyle = 'rgba(15,20,12,0.6)'; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
  for (const x of [15.6, 18]) { ctx.beginPath(); ctx.moveTo(x, -0.4); ctx.lineTo(x - 1, -3); ctx.stroke(); }
  ctx.restore();
}

// ---------- o corpete de folhas ----------
// contorno em (x para a frente em unidades de s, y em frações do tronco), das costas por cima até a frente
const VIV_TORSO = [
  [0, -0.16], [-9.2, -0.13], [-11, 0.04], [-9.2, 0.24], [-8, 0.42], [-9.2, 0.64], [-10.6, 0.86], [-9.4, 0.98], [-5.4, 1.05],
  [5.4, 1.05], [10.2, 0.97], [12.2, 0.8], [11.6, 0.66], [9, 0.55], [8.2, 0.4], [9.4, 0.2], [11, 0.04], [9.2, -0.13], [0, -0.16],
];
const VIV_TORSO_MIN = 7.6;
const vivDTx = (x, fa) => Math.sign(x) * Math.max(Math.abs(x) * fa, Math.min(Math.abs(x), VIV_TORSO_MIN));
function vivDTorsoPts(S, fr) {
  const s = S.R.s, T = fr.T;
  return catmullPts(VIV_TORSO.map(([x, y]) => vivDAt(S.hip, fr, vivDTx(x, fr.fa) * s, y * T)), 3);
}
function vivDTorso(ctx, S, fr, C, ex, back) {
  const s = S.R.s, T = fr.T, P = vivDPal(C), at = (x, y) => vivDAt(S.hip, fr, vivDTx(x, fr.fa) * s, y * T);
  const out = vivDTorsoPts(S, fr);
  // a pele (o colo e os ombros nus) e o corpete de folhas por cima, do ventre até o decote
  vivDFill(ctx, out, back ? P.skinB : C.skin, VIV_INK, 2.1 * s);
  const bod = catmullPts([at(-10.8, 0.04), at(-8.4, 0.3), at(-8.6, 0.6), at(-9.6, 0.8), at(-5, 0.8), at(0.6, 0.66), at(5, 0.84), at(10.4, 0.88),
    at(12, 0.74), at(9, 0.55), at(8.4, 0.4), at(9.6, 0.2), at(11, 0.04), at(0, -0.15), at(-10.8, 0.04)], 3);
  vivDFill(ctx, bod, vivDLin(ctx, at(-10, 0.5), at(12, 0.5), [[0, back ? P.mossB : C.mossDeep], [0.55, back ? P.mossB : C.moss], [1, back ? P.mossB : C.mossHi]]), VIV_INK, 1.7 * s);
  if (back) {
    // de costas: o laço de vinha nas costas do corpete
    for (let i = 0; i < 4; i++) { const y = 0.2 + i * 0.14; vivDLine(ctx, [at(-3, y), at(3, y + 0.07)], 1.1 * s, P.leafB); vivDLine(ctx, [at(3, y), at(-3, y + 0.07)], 1.1 * s, P.leafB); }
    return;
  }
  // as folhas grandes que cruzam o busto (a de trás, mais escura, e a da frente, que forma o decote)
  vivDLeaf(ctx, at(-6.6, 0.24), Math.atan2(at(9, 0.84)[1] - at(-6.6, 0.24)[1], at(9, 0.84)[0] - at(-6.6, 0.24)[0]), 22 * s, 6.4 * s, C.leafDeep, s);
  vivDLeaf(ctx, at(-2.6, 0.1), Math.atan2(at(11.6, 0.72)[1] - at(-2.6, 0.1)[1], at(11.6, 0.72)[0] - at(-2.6, 0.1)[0]), 24 * s, 6.8 * s, C.leaf, s);
  vivDThread(ctx, catmullPts([at(3, 0.4), at(7.6, 0.6), at(10.4, 0.7)], 2), 0.8, 1 * s, '230,255,190');
  // o volume do busto (sombra debaixo) e a luz
  vivDFill(ctx, catmullPts([at(4.6, 0.46), at(8, 0.56), at(10.6, 0.6), at(9.4, 0.5), at(6.6, 0.44)], 2), 'rgba(15,30,10,0.35)', null);
  // a veia de seiva que sobe do cinto ao coração (acende com o golpe)
  const vein = catmullPts([at(3.4, 0.06), at(2.6, 0.3), at(4.4, 0.52), at(6.4, 0.66)], 2);
  vivDThread(ctx, vein, 0.35 + 0.55 * (ex ? ex.sap : 0), 1.3 * s, C.sapRGB);
  if (ex && ex.sap > 0.1) vivDGlow(ctx, at(5.6, 0.62), 10 * s, ex.sap * 0.6, C.sapRGB);
}
// o cinto de vinha em V com o botão de flor no bico (por cima da aba da frente do vestido: vai no drawFront)
function vivDBelt(ctx, S, fr, C, ex, back) {
  const s = S.R.s, T = fr.T, at = (x, y) => vivDAt(S.hip, fr, vivDTx(x, fr.fa) * s, y * T);
  const band = catmullPts([at(-11.2, 0.15), at(-4, 0.08), at(4, -0.02), at(11.2, 0.15)], 3);
  vivDLine(ctx, band, 3.2 * s, back ? vivDPal(C).barkB : C.bark);
  vivDLine(ctx, catmullPts([at(-10.6, 0.08), at(-3, 0.04), at(4, -0.07), at(10.6, 0.1)], 3), 1.5 * s, back ? vivDPal(C).mossB : C.mossHi);
  if (back) return;
  // as folhas que pendem do bico e o botão de flor que abre com as folhas do cabelo
  const m = at(4, -0.03), dn = Math.atan2(-fr.uy, -fr.ux), k = ex ? ex.leaf : 0.5;
  vivDLeaf(ctx, m, dn + 0.5 * fr.f, 10 * s, 3.4 * s, C.leafDeep, s);
  vivDLeaf(ctx, m, dn - 0.3 * fr.f, 12 * s, 3.8 * s, C.leaf, s);
  vivDGlow(ctx, m, 12 * s, 0.25 + 0.4 * (ex ? ex.sap : 0), C.sapRGB);
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU + (ex ? ex.t * 0.01 : 0), p = [m[0] + Math.cos(a) * 3.4 * s * (0.6 + 0.6 * k), m[1] + Math.sin(a) * 3.4 * s * (0.6 + 0.6 * k)];
    ctx.fillStyle = C.petal; ctx.strokeStyle = VIV_INK; ctx.lineWidth = 0.9 * s; circle(ctx, p[0], p[1], 2.4 * s * (0.6 + 0.4 * k)); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = C.autumn; ctx.strokeStyle = VIV_INK; ctx.lineWidth = 1 * s; circle(ctx, m[0], m[1], 2.2 * s); ctx.fill(); ctx.stroke();
}
// as folhas largas sobre o ombro (dragonas de folha): giram pouco com o braço
function vivDShoulder(ctx, S, elbow, C, s, back) {
  const P = vivDPal(C), sh = S.sh, fr = vivDFrame(S);
  const vx = elbow[0] - sh[0], vy = elbow[1] - sh[1], a0 = Math.atan2(vy, vx);
  const up = Math.atan2(fr.uy, fr.ux);
  vivDLeaf(ctx, [sh[0] + fr.ux * 2 * s, sh[1] + fr.uy * 2 * s], lerp(a0, up + Math.PI, 0.35) - 0.5 * fr.f, 15 * s, 5 * s, back ? P.mossB : C.leafDeep, s);
  vivDLeaf(ctx, [sh[0] + fr.ux * 3 * s, sh[1] + fr.uy * 3 * s], lerp(a0, up + Math.PI, 0.25) + 0.25 * fr.f, 17 * s, 5.6 * s, back ? P.leafB : C.leaf, s);
}

// ---------- braços: pele contínua, veias de seiva no antebraço, pulseira de vinha ----------
const vivDArmW = k => (k < 0.5 ? lerp(11.8, 9.8, k / 0.5) + Math.sin(k / 0.5 * Math.PI) * 0.9 : lerp(9.8, 8.6, (k - 0.5) / 0.5) + Math.sin((k - 0.5) / 0.5 * Math.PI) * 0.9);
function vivDArm(ctx, S, elbow, wrist, C, ex, back) {
  const s = S.R.s, P = vivDPal(C), sh = S.sh;
  const pts = catmullPts([sh, vivDMix(sh, elbow, 0.5), elbow, vivDMix(elbow, wrist, 0.5), wrist], 3);
  const st = vivDStrip(pts, k => vivDArmW(k) * s), n = pts.length;
  vivDFill(ctx, st.outline, back ? P.skinB : C.skin, VIV_INK, 1.9 * s);
  const up = vivDSide(sh, wrist, 1)[1] < 0, E = up ? st.R : st.L, B = up ? st.L : st.R, band = [];
  for (let i = 0; i < n; i++) band.push(vivDMix(E[i], B[i], 0.06));
  for (let i = n - 1; i >= 0; i--) band.push(vivDMix(E[i], B[i], 0.38));
  vivDFill(ctx, band, back ? P.skinShB : C.skinShade, null);
  // as veias de seiva do antebraço: três fios que se ramificam do pulso para o cotovelo
  const sap = ex ? ex.sap : 0, i0 = Math.round(0.55 * (n - 1));
  for (const [u, j] of [[0.35, 0], [0.55, 2], [0.72, 1]]) {
    const q = [];
    for (let i = i0 + j; i < n - 1; i++) q.push(vivDMix(B[i], E[i], u + Math.sin(i * 1.7 + j) * 0.08));
    vivDThread(ctx, q, (back ? 0.2 : 0.3) + 0.6 * sap, (back ? 0.8 : 1.1) * s, C.sapRGB);
  }
  if (!back && sap > 0.15) vivDGlow(ctx, pts[n - 3], 12 * s, sap * 0.55, C.sapRGB);
  // a pulseira de vinha no pulso
  const w0 = n - 2;
  vivDLine(ctx, [st.L[w0], st.R[w0 - 1]], 1.6 * s, back ? P.mossB : C.mossHi);
  vivDLine(ctx, [st.L[w0 - 1], st.R[w0]], 1.4 * s, back ? P.mossB : C.moss);
}
// os dedos: [nó (do lado do polegar ao mínimo, em R.s), comprimento, abertura]; longos, de jardineira
const VIV_FINGERS = [[-2.6, 9.8, -0.26], [-0.85, 11, -0.08], [0.9, 10.4, 0.1], [2.55, 8.4, 0.27]];
// a mão: quatro dedos de duas falanges e o polegar, cada um com contorno, e o broto aceso na ponta de cada dedo.
// hs = [dobra, abertura] (ex.hand); a para longe do pulso, b para o lado da palma
function vivDHand(ctx, elbow, wrist, C, s, back, hs, f, sap) {
  const P0 = vivDPal(C), skin = back ? P0.skinB : C.skin;
  const dx = wrist[0] - elbow[0], dy = wrist[1] - elbow[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = uy * f, ny = -ux * f;
  const P = (a, b) => [wrist[0] + (ux * a + nx * b) * s, wrist[1] + (uy * a + ny * b) * s];
  const curl = hs[0], spread = hs[1];
  const fingers = VIV_FINGERS.map(([b0, len, sp]) => {
    let a = sp * spread + curl * 1.15;
    const m = [8 + Math.cos(a) * len * 0.55, b0 + Math.sin(a) * len * 0.55];
    a += curl * 1.45;
    return [P(8, b0), P(m[0], m[1]), P(m[0] + Math.cos(a) * len * 0.45, m[1] + Math.sin(a) * len * 0.45)];
  });
  const ta = lerp(0.25, 1.0, spread) + curl * 0.35, tm = [2.2 + Math.cos(ta) * 4.6, 2.4 + Math.sin(ta) * 4.6], tb = ta - 0.35 - curl * 0.55;
  const thumb = [P(2.2, 2.4), P(tm[0], tm[1]), P(tm[0] + Math.cos(tb) * 4, tm[1] + Math.sin(tb) * 4)];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const finger = g => {
    ctx.strokeStyle = VIV_INK; ctx.lineWidth = 3.9 * s; poly(ctx, g.slice(0, 2)); ctx.stroke(); ctx.lineWidth = 3.4 * s; poly(ctx, g.slice(1)); ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = 2.2 * s; poly(ctx, g.slice(0, 2)); ctx.stroke(); ctx.lineWidth = 1.7 * s; poly(ctx, g.slice(1)); ctx.stroke();
  };
  for (let i = fingers.length - 1; i >= 0; i--) finger(fingers[i]);
  vivDFill(ctx, [P(-0.6, -3.6), P(5.2, -4), P(8.4, -3), P(8.8, 2.2), P(7.8, 3.8), P(4.4, 4.2), P(-0.4, 3.4)], skin, VIV_INK, 1.7 * s);
  vivDFill(ctx, [P(0, -3.1), P(5.2, -3.5), P(8.1, -2.6), P(8.1, -1.3), P(0, -1.5)], back ? P0.skinShB : C.skinShade, null);
  finger(thumb);
  // os brotos das pontas: verde-claro, acendem com a seiva
  const tips = fingers.map(g => g[2]).concat([thumb[2]]);
  for (const q of tips) {
    ctx.fillStyle = sap > 0.3 && !back ? C.sap : C.bud; ctx.strokeStyle = VIV_INK; ctx.lineWidth = 0.8 * s;
    circle(ctx, q[0], q[1], 1.5 * s); ctx.fill(); ctx.stroke();
  }
  if (!back && sap > 0.2) for (const q of tips) vivDGlow(ctx, q, 6 * s, sap * 0.7, C.sapRGB);
}

// ---------- a cabeça: cabelo de musgo, rosto esculpido, olho de anéis, sardas e a coroa de brotos ----------
// contornos em unidades do raio da cabeça (x para a frente do rosto, y para o alto da cabeça)
const VIV_CAP = [[0.62, 0.9], [0.3, 1.12], [-0.2, 1.17], [-0.68, 1.02], [-1.02, 0.64], [-1.14, 0.14], [-1.06, -0.38], [-0.82, -0.82], [-0.46, -1.02], [-0.22, -0.72], [-0.14, -0.2], [0.02, 0.36], [0.3, 0.68], [0.62, 0.9]];
// o rosto em três quartos de perfil: testa, arco da sobrancelha, nariz, lábios, queixo e maxilar
const VIV_FACE = [[-0.08, 1.0], [0.42, 0.98], [0.76, 0.8], [0.94, 0.54], [0.99, 0.34], [0.97, 0.18], [1.03, 0.04], [1.15, -0.16], [1.02, -0.27], [1.04, -0.37], [0.97, -0.46], [1.0, -0.57], [0.88, -0.76], [0.66, -0.98], [0.42, -1.08], [0.1, -0.98], [-0.24, -0.74], [-0.4, -0.3], [-0.38, 0.3], [-0.22, 0.8], [-0.08, 1.0]];
const VIV_FRECKLES = [[0.52, -0.06], [0.6, -0.14], [0.68, -0.05], [0.74, -0.16], [0.82, -0.08], [0.58, -0.24], [0.88, 0.02], [0.46, -0.16]];
function vivDHeadMap(S) {
  const h = vivDHeadFrame(S), r = h.hr;
  return { h, r, M: (x, y) => [h.c[0] + h.nx * x * r + h.ux * y * r, h.c[1] + h.ny * x * r + h.uy * y * r] };
}
function vivDHead(ctx, S, C, ex, back) {
  const { r, M, h } = vivDHeadMap(S), s = S.R.s;
  // o cabelo de musgo (de costas ele cobre a cabeça inteira) e as raízes das vinhas por cima
  const capPts = back ? VIV_CAP.map(([x, y]) => [x < 0.05 ? x : Math.max(x, 0.98 * Math.sqrt(Math.max(0, 1 - y * y))), y]) : VIV_CAP;
  vivDFill(ctx, catmullPts(capPts.map(q => M(q[0], q[1])), 3), vivDLin(ctx, M(-1, -0.6), M(0.4, 1), [[0, C.mossDeep], [0.6, C.moss], [1, C.mossHi]]), VIV_INK, 2 * s);
  // os fios do cabelo: mechas curvas de luz verde
  for (let i = 0; i < 3; i++) vivDThread(ctx, catmullPts([M(0.3 - i * 0.36, 1.02 - i * 0.06), M(-0.4 - i * 0.2, 0.7 - i * 0.12), M(-0.8 - i * 0.08, 0.1 - i * 0.2)], 2), 0.35, 1.1 * s, '150,200,120');
  if (ex) for (let i = 0; i < ex.hair.length - 1; i++) if (ex.hair[i].ready) vivDVineStrand(ctx, ex.hair[i].pts.slice(0, 3), 6.4 * s, C, 1, false);
  if (back) return;
  vivDFace(ctx, M, r, s, C, ex);
  // a franja de musgo que cai sobre a testa, com uma folha
  vivDFill(ctx, catmullPts([M(0.64, 0.92), M(0.78, 0.74), M(0.62, 0.62), M(0.4, 0.74), M(0.2, 0.62), M(0.02, 0.5), M(0.1, 0.86), M(0.36, 1.06), M(0.64, 0.92)], 2), C.moss, VIV_INK, 1.5 * s);
  vivDLeaf(ctx, M(0.46, 0.84), Math.atan2(h.uy, h.ux) + 2.4 * h.f, 0.42 * r, 0.14 * r, C.leaf, s);
}
// o rosto: planos de sombra pintados (têmpora, maçã, sob o queixo), o olho aberto com a íris de anéis de árvore,
// sobrancelha, narina, lábios de terracota, a bochecha corada e as sardas de pólen; lê a 100% e a 30%
function vivDFace(ctx, M, r, s, C, ex) {
  const cp = q => catmullPts(q.map(([x, y]) => M(x, y)), 2), face = catmullPts(VIV_FACE.map(q => M(q[0], q[1])), 3);
  vivDFill(ctx, face, vivDLin(ctx, M(-0.4, 0), M(1.05, 0), [[0, C.skinShade], [0.36, C.skin], [1, C.skinHi]]), VIV_INK, 2 * s);
  ctx.save(); poly(ctx, face); ctx.closePath(); ctx.clip();
  // o plano do lado (da têmpora ao maxilar), a cava sob a maçã e o lado de baixo do queixo
  vivDFill(ctx, cp([[-0.5, 0.72], [0.04, 0.6], [0.18, 0.2], [0.24, -0.26], [0.16, -0.72], [-0.04, -1.1], [-0.5, -1]]), C.skinShade, null);
  vivDFill(ctx, cp([[0.28, -0.34], [0.54, -0.4], [0.72, -0.66], [0.78, -0.92], [0.5, -0.82], [0.3, -0.6]]), 'rgba(165,115,76,0.7)', null);
  vivDFill(ctx, cp([[0.86, -0.94], [0.6, -1.16], [0.36, -1.36], [0.16, -1.26], [0.3, -1.5], [0.7, -1.3], [1, -0.98]]), C.skinShade, null);
  // a cava do olho, morna, sob o arco da sobrancelha
  const c0 = M(0.64, 0.24), g = ctx.createRadialGradient(c0[0], c0[1], 0, c0[0], c0[1], 0.34 * r);
  g.addColorStop(0, 'rgba(106,65,40,0.55)'); g.addColorStop(1, 'rgba(106,65,40,0)');
  ctx.fillStyle = g; circle(ctx, c0[0], c0[1], 0.34 * r); ctx.fill();
  // a bochecha corada e as sardas de pólen
  const bc = M(0.64, -0.18), gb = ctx.createRadialGradient(bc[0], bc[1], 0, bc[0], bc[1], 0.3 * r);
  gb.addColorStop(0, 'rgba(200,106,78,0.45)'); gb.addColorStop(1, 'rgba(200,106,78,0)');
  ctx.fillStyle = gb; circle(ctx, bc[0], bc[1], 0.3 * r); ctx.fill();
  ctx.fillStyle = C.freckle;
  for (const [x, y] of VIV_FRECKLES) { const p = M(x, y); circle(ctx, p[0], p[1], 0.032 * r + 0.25 * s); ctx.fill(); }
  ctx.restore();
  vivDEye(ctx, M, r, s, C, ex);
  // a sobrancelha (mais grossa no meio), o dorso do nariz aceso e a narina
  vivDFill(ctx, cp([[0.4, 0.4], [0.58, 0.5], [0.8, 0.49], [0.92, 0.42], [0.8, 0.44], [0.58, 0.44], [0.42, 0.37]]), C.brow, VIV_INK, 0.8 * s);
  vivDThread(ctx, cp([[0.98, 0.26], [1.06, 0.0], [1.12, -0.13]]), 0.75, 1.1 * s, '255,236,206');
  ctx.strokeStyle = VIV_INK; ctx.lineCap = 'round'; ctx.lineWidth = 1.1 * s;
  poly(ctx, cp([[0.9, -0.21], [0.97, -0.26], [1.04, -0.24]])); ctx.stroke();
  // os lábios de terracota, fechados num meio sorriso calmo
  vivDFill(ctx, cp([[0.86, -0.4], [0.94, -0.36], [1.02, -0.38], [1.0, -0.45], [1.02, -0.53], [0.94, -0.58], [0.86, -0.5]]), C.lip, VIV_INK, 0.9 * s);
  ctx.strokeStyle = C.lipDeep; ctx.lineWidth = 1 * s; poly(ctx, cp([[0.84, -0.44], [0.92, -0.46], [1.0, -0.45]])); ctx.stroke();
  vivDThread(ctx, cp([[0.9, -0.52], [0.97, -0.53]]), 0.6, 0.9 * s, '255,220,200');
  vivDThread(ctx, cp([[0.84, -0.8], [0.66, -1.04], [0.46, -1.22]]), 0.5, 1.1 * s, '255,236,206');
  // a maçã acesa
  vivDThread(ctx, cp([[0.5, 0.02], [0.68, -0.02], [0.82, -0.1]]), 0.45, 1.4 * s, '255,236,206');
}
// o olho aberto: amêndoa clara, a íris verde de anéis de árvore, a pupila, o brilho, a pálpebra de tinta com cílios
function vivDEye(ctx, M, r, s, C, ex) {
  const lid = ex && ex.ko > 0.5 ? 0.25 : 1, a = M(0.47, 0.2), b = M(0.84, 0.21), u = M(0.66, 0.2 + 0.13 * lid), d = M(0.66, 0.2 - 0.09 * lid);
  const shape = () => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(u[0], u[1], b[0], b[1]); ctx.quadraticCurveTo(d[0], d[1], a[0], a[1]); ctx.closePath(); };
  shape(); ctx.fillStyle = C.sclera; ctx.fill();
  ctx.save(); shape(); ctx.clip();
  const ic = M(0.71, 0.2), ir = 0.115 * r;
  ctx.fillStyle = C.eye; circle(ctx, ic[0], ic[1], ir); ctx.fill();
  ctx.strokeStyle = C.eyeRing; ctx.lineWidth = 0.7 * s;
  for (const k of [0.92, 0.66]) { circle(ctx, ic[0], ic[1], ir * k); ctx.stroke(); }
  ctx.fillStyle = C.eyeDeep; circle(ctx, ic[0], ic[1], ir * 0.4); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,248,0.95)'; circle(ctx, ic[0] - ir * 0.3, ic[1] - ir * 0.35, ir * 0.24); ctx.fill();
  // a sombra da pálpebra de cima sobre o olho
  ctx.fillStyle = 'rgba(80,50,30,0.35)'; ctx.fillRect(Math.min(a[0], b[0]) - 4, Math.min(u[1], a[1], b[1]) - 4, Math.abs(b[0] - a[0]) + 8, 0.06 * r + 4);
  ctx.restore();
  if (ex && ex.glow > 0.2) vivDGlow(ctx, M(0.71, 0.2), 0.36 * r, ex.glow * 0.5, C.sapRGB);
  // a pálpebra de cima (tinta grossa) e três cílios que saem para trás; a de baixo fina
  ctx.strokeStyle = VIV_INK; ctx.lineCap = 'round'; ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(u[0], u[1], b[0], b[1]); ctx.stroke();
  ctx.lineWidth = 1.1 * s;
  for (const [x0, y0, x1, y1] of [[0.48, 0.24, 0.38, 0.32], [0.53, 0.28, 0.45, 0.37], [0.6, 0.3, 0.55, 0.39]]) { const p = M(x0, y0 * lid + 0.2 * (1 - lid)), q = M(x1, y1 * lid + 0.2 * (1 - lid)); poly(ctx, [p, q]); ctx.stroke(); }
  ctx.lineWidth = 0.8 * s; ctx.strokeStyle = 'rgba(15,20,12,0.7)';
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(d[0], d[1], b[0], b[1]); ctx.stroke();
}
// a coroa de brotos: cinco brotos em arco no alto da cabeça (báculos que desenrolam e pares de folhas que abrem com
// ex.leaf), numa mola que balança com a cabeça; o do meio é um botão que floresce com o brilho
const VIV_SPROUTS = [[0.52, 0.94, 0.5, 0], [0.18, 1.1, 0.62, 1], [-0.18, 1.12, 0.72, 2], [-0.52, 1.0, 0.6, 1], [-0.82, 0.78, 0.48, 0]];
function vivDCrown(ctx, S, C, ex) {
  const { h, r, M } = vivDHeadMap(S), s = S.R.s, k = ex ? ex.leaf : 0.5, sw = (ex ? ex.crown.a : 0), t = ex ? ex.t : 0;
  for (let i = 0; i < VIV_SPROUTS.length; i++) {
    const [x, y, len, kind] = VIV_SPROUTS[i], base = M(x, y);
    const ang = Math.atan2(h.uy, h.ux) + (x * 0.5 + sw * 0.9 + Math.sin(t * 0.05 + i) * 0.04) * -h.f;
    const tip = [base[0] + Math.cos(ang) * len * r, base[1] + Math.sin(ang) * len * r];
    const mid = [base[0] + Math.cos(ang - 0.25 * h.f) * len * r * 0.55, base[1] + Math.sin(ang - 0.25 * h.f) * len * r * 0.55];
    vivDLine(ctx, catmullPts([base, mid, tip], 2), 1.6 * s, C.mossHi);
    if (kind === 0) {
      // o báculo: a ponta enrolada em espiral (desenrola com as folhas abertas)
      const q = [], rr = (0.16 - 0.06 * k) * r;
      for (let j = 0; j <= 10; j++) { const a = ang + h.f * (j / 10) * (4.2 - 2.4 * k), rad = rr * (1 - j / 13); q.push([tip[0] + Math.cos(a - Math.PI / 2 * h.f) * rad, tip[1] + Math.sin(a - Math.PI / 2 * h.f) * rad]); }
      vivDLine(ctx, q, 1.4 * s, C.leafHi);
    } else if (kind === 1) {
      vivDLeaf(ctx, tip, ang + 0.9 * k + 0.2, 0.36 * r, 0.12 * r, C.leaf, s, false);
      vivDLeaf(ctx, tip, ang - 0.9 * k - 0.2, 0.36 * r, 0.12 * r, C.leafHi, s, false);
    } else {
      // o botão do meio: fechado, abre em flor com o brilho
      const g = ex ? clamp(ex.glow * 1.4 + k * 0.3, 0, 1) : 0.3;
      vivDGlow(ctx, tip, 0.5 * r, 0.3 + 0.5 * g, C.sapRGB);
      for (let j = 0; j < 5; j++) { const a = ang + (j - 2) * (0.35 + 0.35 * g); vivDLeaf(ctx, tip, a, (0.22 + 0.12 * g) * r, 0.1 * r, j % 2 ? C.petal : C.petalDeep, s, false); }
      ctx.fillStyle = C.autumn; ctx.strokeStyle = VIV_INK; ctx.lineWidth = 0.9 * s; circle(ctx, tip[0], tip[1], 0.07 * r + s); ctx.fill(); ctx.stroke();
    }
  }
}

// ---------- o cabelo-trepadeira: vinhas escuras com folhas alternadas (abrem e fecham) e brotos nas pontas ----------
function vivDVineStrand(ctx, P, w0, C, k, leaves, t = 0, i = 0) {
  const pts = catmullPts(P, 3), n = pts.length;
  const st = vivDStrip(pts, u => w0 * (1 - 0.6 * u));
  vivDFill(ctx, st.outline, C.mossDeep, VIV_INK, 1.4);
  vivDThread(ctx, st.L.slice(1, -1).map((q, j) => vivDMix(q, st.R[j + 1], 0.3)), 0.4, 0.9, '150,200,120');
  if (!leaves) return;
  const s = w0 / 8;
  for (let j = 2; j < n - 1; j += 2) {
    const a = Math.atan2(pts[j + 1][1] - pts[j - 1][1], pts[j + 1][0] - pts[j - 1][0]), side = (j / 2) % 2 ? 1 : -1;
    const open = 0.35 + 0.95 * k + Math.sin(t * 0.07 + i + j) * 0.06;
    vivDLeaf(ctx, pts[j], a + side * open, (9 + (j % 3)) * s, 3.2 * s, side > 0 ? C.leaf : C.leafDeep, s);
  }
  const tip = pts[n - 1];
  ctx.fillStyle = C.bud; ctx.strokeStyle = VIV_INK; ctx.lineWidth = 1; circle(ctx, tip[0], tip[1], 2.2 * s); ctx.fill(); ctx.stroke();
}
function vivDHair(ctx, ex, C, s, front) {
  if (!ex) return;
  for (let i = ex.hair.length - 1; i >= 0; i--) {
    if ((i === 5) !== !!front) continue;
    const R = ex.hair[i];
    if (!R.ready) continue;
    vivDVineStrand(ctx, R.pts, (i === 5 ? 6.4 : 8) * s, C, ex.leaf, true, ex.t, i);
  }
}

// ---------- as sementes de mundo: oceano, deserto e floresta, com nuvens e o terminador ----------
const VIV_WORLD_KIND = ['ocean', 'desert', 'forest'];
const VIV_LANDS = [[[0.1, -0.5], [0.5, -0.3], [0.4, 0.1], [0.05, 0.2], [-0.2, -0.1]], [[-0.6, 0.2], [-0.2, 0.35], [-0.3, 0.7], [-0.7, 0.55]], [[0.3, 0.45], [0.6, 0.4], [0.55, 0.7]]];
function vivDWorld(ctx, q, r, C, kind, t, s) {
  const x = q.x, y = q.y, base = C[kind], deep = C[kind + 'Deep'], land = kind === 'ocean' ? C.forest : kind === 'desert' ? C.desertDeep : C.leafHi;
  vivDGlow(ctx, [x, y], r * 2.2, 0.4, kind === 'ocean' ? '120,180,255' : kind === 'desert' ? '255,200,120' : VIV_GLOW_RGB);
  ctx.save();
  ctx.fillStyle = base; circle(ctx, x, y, r); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  // os continentes giram com a semente
  const sp = q.a * 0.6 + t * 0.01, c = Math.cos(sp), sn = Math.sin(sp);
  for (const L of VIV_LANDS) {
    const pts = L.map(([u, v]) => [x + (u * c - v * sn) * r, y + (u * sn + v * c) * r]);
    vivDFill(ctx, catmullPts(pts.concat([pts[0]]), 2), land, null);
  }
  // as nuvens
  ctx.strokeStyle = 'rgba(244,248,242,0.8)'; ctx.lineWidth = 1.2 * s; ctx.lineCap = 'round';
  for (let j = 0; j < 2; j++) { const yy = y + (j - 0.4) * r * 0.6, o = Math.sin(t * 0.02 + j * 2) * r * 0.3; ctx.beginPath(); ctx.moveTo(x - r * 0.6 + o, yy); ctx.lineTo(x + r * 0.2 + o, yy - r * 0.08); ctx.stroke(); }
  // o terminador: a noite do outro lado
  const g = ctx.createLinearGradient(x - r, y - r * 0.4, x + r, y + r * 0.4);
  g.addColorStop(0, 'rgba(255,250,220,0.18)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(0.62, 'rgba(8,12,24,0.45)'); g.addColorStop(1, 'rgba(8,12,24,0.75)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
  ctx.strokeStyle = VIV_INK; ctx.lineWidth = 1.3 * s; circle(ctx, x, y, r); ctx.stroke();
  ctx.strokeStyle = deep; ctx.lineWidth = 0.8 * s; ctx.beginPath(); ctx.arc(x, y, r - 1.2 * s, Math.PI * 0.2, Math.PI * 0.9); ctx.stroke();
  ctx.strokeStyle = 'rgba(220,240,255,0.55)'; ctx.lineWidth = 1 * s; ctx.beginPath(); ctx.arc(x, y, r + 1.3 * s, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
}
function vivDWorlds(ctx, ex, C, s, front) {
  if (!ex || !ex.worlds.ready) return;
  for (const q of ex.worlds.items) {
    if ((q.depth >= 0) !== front) continue;
    const r = (4.4 + 1.0 * q.depth) * s * (1 - 0.3 * ex.ko);
    vivDWorld(ctx, q, r, C, VIV_WORLD_KIND[q.i], ex.t, s);
  }
}

// ---------- o xale de seiva: seda verde de folha, com a barra de folhinhas e o fio de seiva aceso ----------
function vivDShawl(ctx, ex, C, s) {
  const R = ex && ex.shawl;
  if (!R || !R.ready) return;
  const pts = catmullPts(R.pts, 2), st = vivDStrip(pts, u => (6 + Math.sin(u * Math.PI) * 3.4) * s);
  vivDFill(ctx, st.outline, vivDLin(ctx, pts[0], pts[pts.length >> 1], [[0, C.mossHi], [1, C.leaf]]), VIV_INK, 1.5 * s);
  ctx.strokeStyle = 'rgba(15,30,10,0.35)'; ctx.lineWidth = 0.9 * s; poly(ctx, st.R); ctx.stroke();
  vivDThread(ctx, st.L, 0.45 + 0.4 * ex.sap, 1 * s, C.sapRGB);
  for (let k = 3; k < st.R.length - 2; k += 4) {
    const p = st.R[k], q = st.R[k + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2;
    vivDLeaf(ctx, p, a, 6 * s, 2.4 * s, k % 8 === 3 ? C.leafHi : C.leaf, s);
  }
}
// a ponta do xale que pende do antebraço da frente (por cima do braço): a seda e uma folha de borla
function vivDShawlEnd(ctx, ex, S, C, s) {
  if (!ex || !ex.shawl.ready) return;
  // a ponta solta nasce no pino do antebraço e só cai dele (o resto do xale fica atrás: nunca atravessa o rosto)
  const a = ex.shawlB, P = ex.shawl.pts, b = P[P.length - 2], dx = a[0] - b[0], d = Math.abs(dx) || 1;
  const tip = [a[0] + dx / d * 5 * s, a[1] + 14 * s + Math.sin(ex.t * 0.06) * 2 * s];
  const st = vivDStrip(catmullPts([a, [a[0] + dx / d * 2 * s, a[1] + 7 * s], tip], 2), u => (6.4 - 2.6 * u) * s);
  vivDFill(ctx, st.outline, C.leaf, VIV_INK, 1.4 * s);
  vivDThread(ctx, st.L, 0.4 + 0.4 * ex.sap, 0.9 * s, C.sapRGB);
  vivDLeaf(ctx, tip, Math.atan2(tip[1] - a[1], tip[0] - a[0]), 9 * s, 4 * s, C.leafHi, s);
}

// ---------- o vestido das estações (malhas VivFlap de draw-vivia-rig.js) ----------
function vivDFlapAt(fl, u, v) {
  const cu = clamp(u, 0, 1) * (fl.cols - 1), rv = clamp(v, 0, 1) * (fl.rows - 1);
  const c0 = Math.min(fl.cols - 2, Math.floor(cu)), r0 = Math.min(fl.rows - 2, Math.floor(rv)), a = cu - c0, b = rv - r0;
  const i00 = fl.idx(c0, r0), i10 = fl.idx(c0 + 1, r0), i01 = fl.idx(c0, r0 + 1), i11 = fl.idx(c0 + 1, r0 + 1);
  return [lerp(lerp(fl.x[i00], fl.x[i10], a), lerp(fl.x[i01], fl.x[i11], a), b), lerp(lerp(fl.y[i00], fl.y[i10], a), lerp(fl.y[i01], fl.y[i11], a), b)];
}
function vivDFlapLine(fl, u, ext = 1.06) {
  const out = [];
  for (let r = 0; r < fl.rows; r++) out.push(vivDFlapAt(fl, u, r / (fl.rows - 1)));
  const a = out[fl.rows - 2], b = out[fl.rows - 1];
  out[fl.rows - 1] = vivDMix(a, b, ext);
  return catmullPts(out, 2);
}
// o contorno da aba com a barra recortada em pontas de folha
function vivDFlapOutline(fl, ext) {
  const A = vivDFlapLine(fl, 0, ext), B = vivDFlapLine(fl, 1, ext), hem = [], a = A[A.length - 1], b = B[B.length - 1];
  const H = vivDFlapAt(fl, 0.5, 1), mid = vivDMix(a, b, 0.5), sag = [H[0] - mid[0], H[1] - mid[1]];
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, px = dy / d, py = -dx / d, dn = py < 0 ? -1 : 1;
  for (let k = 1; k < 12; k++) {
    const u = k / 12, w = Math.sin(Math.PI * u), p = vivDMix(a, b, u), tip = k % 2 ? 4.2 : 0;
    hem.push([p[0] + sag[0] * w * ext + px * dn * tip, p[1] + sag[1] * w * ext + py * dn * tip]);
  }
  return { A, B, hem, outline: A.concat(hem, B.slice().reverse()) };
}
function vivDDress(ctx, fl, C, s, ex, back) {
  if (!fl || !fl.ready) return;
  const P = vivDPal(C), O = vivDFlapOutline(fl, 1.08), top = vivDFlapAt(fl, 0.5, 0), bot = vivDFlapAt(fl, 0.5, 1), sea = ex ? ex.season : 0;
  const stops = [0, 0.3, 0.55, 0.8, 1].map(k => [k, back ? vivDShade(vivDSeason(C, k, sea), 0.3) : vivDSeason(C, k, sea)]);
  vivDFill(ctx, O.outline, vivDLin(ctx, top, bot, stops), VIV_INK, 2 * s);
  // as nervuras do pano (pregas de folha) com os galhinhos que saem delas
  for (const u of [0.34, 0.68]) {
    const L = vivDFlapLine(fl, u, 1.04).slice(2);
    ctx.strokeStyle = 'rgba(15,20,12,0.45)'; ctx.lineWidth = 1.2 * s; ctx.lineCap = 'round'; poly(ctx, L); ctx.stroke();
    if (!back) for (let j = 2; j < L.length - 2; j += 3) {
      const p = L[j], q = L[j + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]);
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + Math.cos(a - 0.6) * 6 * s, p[1] + Math.sin(a - 0.6) * 6 * s); ctx.stroke();
    }
  }
  // as flores da primavera na cintura e a geada da barra
  if (!back) {
    for (const [u, v] of [[0.2, 0.14], [0.55, 0.1], [0.82, 0.2]]) { const p = vivDFlapAt(fl, u, v); ctx.fillStyle = C.petal; ctx.strokeStyle = VIV_INK; ctx.lineWidth = 0.8 * s; circle(ctx, p[0], p[1], 2 * s); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.autumn; circle(ctx, p[0], p[1], 0.8 * s); ctx.fill(); }
    for (const [u, v] of [[0.3, 0.52], [0.7, 0.46], [0.5, 0.62]]) { const p = vivDFlapAt(fl, u, v); vivDLeaf(ctx, p, 1.9 + u, 7 * s, 2.4 * s, mixHex(C.autumn, C.rust, u), s); }
    ctx.fillStyle = 'rgba(238,246,242,0.85)';
    for (let k = 0; k < 7; k++) { const p = vivDFlapAt(fl, (k + 0.5) / 7, 0.9 + (k % 2) * 0.05); circle(ctx, p[0], p[1], (0.8 + (k % 3) * 0.3) * s); ctx.fill(); }
  }
  // a barra de folhas de inverno e a costura de vinha da frente
  const hem = [O.A[O.A.length - 1]].concat(O.hem, [O.B[O.B.length - 1]]);
  vivDLine(ctx, hem, 1.6 * s, back ? mixHex(C.winterHi, '#000000', 0.3) : C.winterHi);
  if (!back) vivDLine(ctx, vivDFlapLine(fl, 0.99, 1.02).slice(1), 1.3 * s, C.mossHi);
  const yoke = []; for (let k = 0; k <= 6; k++) yoke.push(vivDFlapAt(fl, k / 6, 0.08));
  vivDLine(ctx, yoke, 1.4 * s, back ? P.mossB : C.mossHi);
}

// ---------- contorno de silhueta: luz de seiva por fora, tinta por dentro ----------
function vivDSilPass(ctx, S, ex, fr, w, style) {
  const s = S.R.s;
  ctx.strokeStyle = style; ctx.fillStyle = style; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const shape = pts => { ctx.lineWidth = w; poly(ctx, pts); ctx.closePath(); ctx.fill(); ctx.stroke(); };
  const bone = (pts, width) => { ctx.lineWidth = width + w; poly(ctx, pts); ctx.stroke(); };
  for (const [k, f] of [[S.kB, S.fB], [S.kF, S.fF]]) { bone([S.hip, k], 14 * s); bone([k, [f[0], Math.min(f[1], -1) - 4 * s]], 10 * s); }
  shape(vivDTorsoPts(S, fr));
  for (const [e, hd] of [[S.eB, S.hB], [S.eF, S.hF]]) { bone([S.sh, e], 11 * s); bone([e, hd], 9.4 * s); }
  const { M } = vivDHeadMap(S);
  shape(VIV_FACE.map(q => M(q[0], q[1]))); shape(VIV_CAP.map(q => M(q[0], q[1])));
  for (const sk of ex.dress) if (sk.ready) shape(vivDFlapOutline(sk, 1.08).outline);
}
function vivDSil(ctx, S, ex) {
  const fr = vivDFrame(S);
  vivDSilPass(ctx, S, ex, fr, VIV_SIL_LIGHT, 'rgba(210,255,170,0.4)');
  vivDSilPass(ctx, S, ex, fr, VIV_SIL_INK, VIV_INK);
}

// ---------- as três camadas ----------
function vivDrawBack(ctx, S, ex, C) {
  const s = S.R.s;
  vivDWorlds(ctx, ex, C, s, false);
  vivDHair(ctx, ex, C, s, false);
  vivDShawl(ctx, ex, C, s);
  vivDSil(ctx, S, ex);
}
function vivDrawBody(ctx, S, ex, C) {
  const s = S.R.s, fr = vivDFrame(S), back = vivDBack(S);
  vivDArm(ctx, S, S.eB, S.hB, C, ex, true);
  vivDHand(ctx, S.eB, S.hB, C, s, true, ex.hand[1], fr.f, ex.sap);
  vivDShoulder(ctx, S, S.eB, C, s, true);
  vivDLeg(ctx, S, S.kB, S.fB, C, true);
  vivDDress(ctx, ex.dress[1], C, s, ex, true);
  vivDLeg(ctx, S, S.kF, S.fF, C, false);
  vivDTorso(ctx, S, fr, C, ex, back);
  vivDHead(ctx, S, C, ex, back);
  vivDCrown(ctx, S, C, ex);
}
function vivDrawFront(ctx, S, ex, C) {
  const s = S.R.s, fr = vivDFrame(S);
  vivDDress(ctx, ex.dress[0], C, s, ex, false);
  vivDBelt(ctx, S, fr, C, ex, vivDBack(S));
  vivDHair(ctx, ex, C, s, true);
  vivDArm(ctx, S, S.eF, S.hF, C, ex, false);
  vivDHand(ctx, S.eF, S.hF, C, s, false, ex.hand[0], fr.f, ex.sap);
  vivDShawlEnd(ctx, ex, S, C, s);
  vivDShoulder(ctx, S, S.eF, C, s, false);
  vivDWorlds(ctx, ex, C, s, true);
}

Object.assign(VIV_DEF.look, {
  attach: vivLookAttach,
  // atrás do corpo: as sementes de mundo do lado de lá, as vinhas do cabelo e o xale
  drawBack(ctx, S, view) {
    const ex = view.extra;
    if (!ex || !ex.S) return;
    ctx.save(); ctx.globalAlpha = S.P[PX.vis];
    vivDrawBack(ctx, S, ex, VIV_C);
    ctx.restore();
  },
  // o corpo: o braço de trás, as pernas (a aba de trás do vestido entre elas), o corpete, a cabeça e a coroa
  drawBody(ctx, S, view) {
    const ex = view.extra;
    if (!ex || !ex.S) return;
    ctx.save(); ctx.globalAlpha = S.P[PX.vis];
    vivDrawBody(ctx, S, ex, VIV_C);
    ctx.restore();
  },
  // na frente: a aba da frente do vestido, o cinto, a mecha da têmpora, o braço da frente e as sementes do lado de cá
  drawFront(ctx, S, view) {
    const ex = view.extra;
    if (!ex || !ex.S) return;
    ctx.save(); ctx.globalAlpha = S.P[PX.vis];
    vivDrawFront(ctx, S, ex, VIV_C);
    ctx.restore();
  },
});
