// Flux: desenho do corpo (só apresentação), no traço do jogo (contorno #18110c, sombra chapada, fio de luz no escuro):
// máscara esculpida com duas fendas de luz, touca de chama, coroa-disco com o losango, halo, corpete claro de cortes de
// ouro com o cinto em V, membros de porcelana, mãos que abrem, fecham e fazem lâmina, saia e o MANTO SOLAR.
'use strict';

const FLX_C = FLX_DEF.look.flx;
const FLX_SIL_INK = 7, FLX_SIL_LIGHT = 12;
const FLX_PALS = new WeakMap();
// tons derivados de cada paleta (os do lado de lá do corpo ficam mais escuros)
function flxDPal(C) {
  let p = FLX_PALS.get(C);
  if (!p) {
    p = {
      legB: mixHex(C.obsidian, '#000000', 0.32), legHi: mixHex(C.obsidian, C.obsidianHi, 0.8), legHiB: mixHex(C.obsidianHi, '#000000', 0.35),
      skinB: C.skinBack, skinShB: mixHex(C.skinShade, '#000000', 0.15), goldB: mixHex(C.gold, C.goldDeep, 0.4),
      skirtB: mixHex(C.skirt, '#000000', 0.35), obsB: mixHex(C.obsidian, '#000000', 0.2),
    };
    FLX_PALS.set(C, p);
  }
  return p;
}

// ---------- ajudas de traço ----------
function flxDFill(ctx, pts, fill, edge = FLX_INK, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function flxDSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// faixa ao longo de uma polilinha com a largura wf(k), k de 0 a 1 (L e R são as duas bordas)
function flxDStrip(pts, wf) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const nn = flxDSide(a, b, wf(k) / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// luz aditiva
function flxDGlow(ctx, p, r, a, rgb = FLX_GLOW_RGB) {
  if (a < 0.02 || !p || !(r > 0)) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.08, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.55 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// o fio de luz por dentro do contorno das peças escuras
function flxDThread(ctx, pts, a = 0.5, w = 1.2, rgb = FLX_C.threadRGB) {
  if (pts.length < 2) return;
  ctx.strokeStyle = `rgba(${rgb},${a})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  poly(ctx, pts); ctx.stroke();
}
// traço de ouro com contorno de tinta por baixo
function flxDGoldLine(ctx, pts, w, gold, ink = FLX_INK) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = ink; ctx.lineWidth = w + 1.8; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = gold; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
}
function flxDLin(ctx, a, b, stops) {
  const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
  for (const [k, c] of stops) g.addColorStop(k, c);
  return g;
}
// ponto no referencial (x para a frente do rosto, y ao longo do "para cima" do referencial)
const flxDAt = (o, fr, x, y) => [o[0] + fr.nx * x + fr.ux * y, o[1] + fr.ny * x + fr.uy * y];
// a borda que fica do lado do rosto numa faixa que desce (L ou R)
const flxDFrontIsL = (a, b, f) => -(b[1] - a[1]) * f > 0;

// ---------- pernas de porcelana: tornozeleira em espiral e sandália de ouro ----------
const flxDLegW = k => (k < 0.5 ? lerp(15, 11.4, k / 0.5) + Math.sin(k / 0.5 * Math.PI) * 1 : lerp(11.4, 10, (k - 0.5) / 0.5) + Math.sin((k - 0.5) / 0.5 * Math.PI) * 1.3);
function flxDLeg(ctx, S, knee, foot, C, back) {
  const s = S.R.s, P = flxDPal(C), hip = S.hip, f = Math.sign(S.face) || 1;
  const pts = catmullPts([hip, flxDMix(hip, knee, 0.5), knee, flxDMix(knee, foot, 0.55), foot], 3);
  const st = flxDStrip(pts, k => flxDLegW(k) * s);
  flxDFill(ctx, st.outline, back ? P.skinB : C.skin, FLX_INK, 2 * s);
  // a sombra do lado de trás da perna e a luz da canela
  const fl = flxDFrontIsL(knee, foot, f), E = fl ? st.L : st.R, B = fl ? st.R : st.L, n = E.length, band = [];
  for (let i = 0; i < n; i++) band.push(flxDMix(B[i], E[i], 0.06));
  for (let i = n - 1; i >= 0; i--) band.push(flxDMix(B[i], E[i], 0.38));
  flxDFill(ctx, band, back ? P.skinShB : C.skinShade, null);
  flxDThread(ctx, E.slice(7, -2).map((q, i) => flxDMix(q, B[i + 7], 0.16)), back ? 0.3 : 0.7, 1 * s, '255,255,248');
  // a tornozeleira: três voltas inclinadas de ouro
  for (const k of [0.8, 0.87, 0.94]) {
    const i = Math.round(k * (n - 1)), j = Math.min(n - 1, i + 1);
    flxDGoldLine(ctx, [E[i], B[j]], 2 * s, back ? P.goldB : C.gold);
  }
  flxDFoot(ctx, knee, foot, f, s, C, back);
}
// a sandália: deitada quando o pé está no chão, alinhada com a canela quando o pé sobe (sem salto entre as duas)
function flxDFoot(ctx, knee, foot, f, s, C, back) {
  const P = flxDPal(C);
  let a = Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2;
  a = Math.atan2(Math.sin(a), Math.cos(a));
  const w = clamp((-foot[1] - 3) / 12, 0, 1);
  ctx.save(); ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(a * w); ctx.scale(f * s, s);
  flxDFill(ctx, [[-5.5, -8], [-7, -3], [-5.5, 1], [12, 1], [19.5, -1.2], [23, -4.6], [17.5, -3.6], [10, -5], [3, -7.6]], back ? P.skinB : C.skin, FLX_INK, 1.8);
  flxDFill(ctx, [[-6.6, -3.4], [-5.5, 1], [12, 1], [19.5, -1.2], [23, -4.6], [17.5, -3.4], [11, -2], [-1, -1.6]], back ? P.goldB : C.gold, FLX_INK, 1.4);
  flxDFill(ctx, [[-5.5, 0], [-5, 1], [12, 1], [19, -1], [12, -0.4]], C.goldDeep, null);
  flxDGoldLine(ctx, [[-2, -7.4], [5, -2.4], [11, -4.4]], 1.4, back ? P.goldB : C.gold);
  if (!back) { ctx.strokeStyle = C.goldHi; ctx.lineWidth = 0.9; ctx.lineCap = 'round'; poly(ctx, [[2, -2.2], [15, -2.2]]); ctx.stroke(); }
  ctx.restore();
}

// ---------- o corpete: painel de marfim, lados de obsidiana, frisos e cinto de ouro ----------
// contorno em (x para a frente em unidades de s, y em frações do tronco), das costas por cima até a frente
const FLX_TORSO = [
  [0, -0.18], [-9.6, -0.15], [-11.6, 0.02], [-9.8, 0.22], [-8.4, 0.4], [-9.6, 0.62], [-11.1, 0.84], [-9.8, 0.97], [-5.6, 1.05],
  [5.6, 1.05], [10.6, 0.97], [12.7, 0.8], [11.9, 0.66], [9.4, 0.55], [8.5, 0.4], [9.9, 0.2], [11.6, 0.02], [9.6, -0.15], [0, -0.18],
];
const FLX_TORSO_MIN = 7.9;
// a largura encolhe com o giro do corpo (fa), mas nunca abaixo da do boneco genérico
const flxDTx = (x, fa) => Math.sign(x) * Math.max(Math.abs(x) * fa, Math.min(Math.abs(x), FLX_TORSO_MIN));
function flxDTorsoPts(S, fr) {
  const s = S.R.s, T = fr.T;
  return catmullPts(FLX_TORSO.map(([x, y]) => flxDAt(S.hip, fr, flxDTx(x, fr.fa) * s, y * T)), 3);
}
function flxDTorso(ctx, S, fr, C, back) {
  const s = S.R.s, T = fr.T, P = flxDPal(C), at = (x, y) => flxDAt(S.hip, fr, flxDTx(x, fr.fa) * s, y * T);
  const out = flxDTorsoPts(S, fr);
  flxDFill(ctx, out, flxDLin(ctx, at(-11, 0.5), at(12, 0.5), [[0, C.obsidian], [0.7, C.obsidianHi], [1, C.obsidian]]), FLX_INK, 2.1 * s);
  // a luz de borda nas costas
  flxDThread(ctx, [at(-10.2, 0.05), at(-8.6, 0.24), at(-7.5, 0.4), at(-8.6, 0.62), at(-10, 0.84)], 0.45, 1.2 * s, C.threadRGB);
  // os frisos de ouro dos quadris (os dois lados do corpete)
  for (const sg of [-1, 1]) {
    const g = back ? P.goldB : C.goldMid;
    flxDGoldLine(ctx, catmullPts([at(sg * 10.6, 0.06), at(sg * 8.2, 0.2), at(sg * 6.4, 0.34)], 3), 1.3 * s, g);
    flxDGoldLine(ctx, catmullPts([at(sg * 8.8, 0.04), at(sg * 6.2, 0.14), at(sg * 4.6, 0.24)], 2), 1, g);
  }
  if (back) {
    // de costas: o laço de ouro do corpete
    for (let i = 0; i < 5; i++) { const y = 0.3 + i * 0.12; flxDGoldLine(ctx, [at(-3, y), at(3, y + 0.06)], 1.1 * s, P.goldB); flxDGoldLine(ctx, [at(3, y), at(-3, y + 0.06)], 1.1 * s, P.goldB); }
    return;
  }
  // o painel de marfim cobre a frente da gola ao bico do cinto; os lados de trás ficam de obsidiana
  const Vin = catmullPts([at(-6.4, 1.04), at(-6.2, 0.78), at(-4.6, 0.5), at(-1.4, 0.24), at(4.2, 0.06)], 3);
  const Vout = catmullPts([at(4.2, 0.06), at(8.6, 0.14), at(9.6, 0.4), at(11.1, 0.72), at(11.2, 0.88), at(8.2, 1.04)], 3);
  flxDFill(ctx, Vin.concat(Vout), flxDLin(ctx, at(-6, 0.7), at(11, 0.7), [[0, C.ivoryShade], [0.45, C.ivory], [1, C.ivory]]), FLX_INK, 1.5 * s);
  // o volume do busto e a luz do marfim
  flxDFill(ctx, catmullPts([at(4.2, 0.46), at(7.6, 0.58), at(10.6, 0.7), at(9.6, 0.62), at(6.4, 0.46)], 2), C.ivoryShade, null);
  flxDThread(ctx, catmullPts([at(7.8, 1.0), at(10.2, 0.86), at(10.2, 0.74)], 2), 0.9, 1.1 * s, '255,255,248');
  // as linhas de corte: o V de ouro que desce dos dois lados da gola até o bico do cinto, e as bordas do painel
  for (const x of [-2.4, 9.4]) flxDGoldLine(ctx, catmullPts([at(x, 1.02), at(x * 0.6 + 1.6, 0.52), at(4.2, 0.08)], 3), 1.1 * s, C.goldMid);
  flxDGoldLine(ctx, Vin, 1.7 * s, C.gold);
  flxDGoldLine(ctx, Vout, 1.4 * s, C.gold);
  const p = at(4.2, 0.62);
  ctx.fillStyle = C.gold; ctx.strokeStyle = FLX_INK; ctx.lineWidth = 1.2 * s;
  poly(ctx, [[p[0] + fr.ux * 3.6 * s, p[1] + fr.uy * 3.6 * s], [p[0] + fr.nx * 2.6 * s, p[1] + fr.ny * 2.6 * s], [p[0] - fr.ux * 3.6 * s, p[1] - fr.uy * 3.6 * s], [p[0] - fr.nx * 2.6 * s, p[1] - fr.ny * 2.6 * s]]);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}
// o cinto de ouro em V com o medalhão solar no bico (por cima da saia da frente: vai no drawFront)
function flxDBelt(ctx, S, fr, C, back, heat) {
  const s = S.R.s, T = fr.T, at = (x, y) => flxDAt(S.hip, fr, flxDTx(x, fr.fa) * s, y * T);
  // em V: o bico desce na frente do corpo, sob o painel claro
  const band = [at(-11.7, 0.17), at(4.2, 0.07), at(11.7, 0.17), at(11.3, 0.03), at(4.2, -0.11), at(-11.3, 0.03)];
  flxDFill(ctx, band, flxDLin(ctx, at(0, 0.17), at(0, -0.1), [[0, C.goldMid], [0.55, C.gold], [1, C.goldDeep]]), FLX_INK, 1.8 * s);
  flxDThread(ctx, [at(-10.6, 0.14), at(4.2, 0.04), at(10.6, 0.14)], 0.7, 0.9 * s, '255,240,190');
  if (back) return;
  const m = at(4.2, -0.03), r = 5 * s;
  flxDGlow(ctx, m, 16 * s, 0.35 * heat, C.glowRGB);
  ctx.strokeStyle = FLX_INK; ctx.lineWidth = 1.2 * s; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    ctx.beginPath(); ctx.moveTo(m[0] + Math.cos(a) * r, m[1] + Math.sin(a) * r); ctx.lineTo(m[0] + Math.cos(a) * r * 1.5, m[1] + Math.sin(a) * r * 1.5); ctx.stroke();
  }
  ctx.fillStyle = C.gold; ctx.lineWidth = 1.6 * s; circle(ctx, m[0], m[1], r); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.flameDeep; circle(ctx, m[0], m[1], r * 0.5); ctx.fill();
  ctx.fillStyle = C.flameHi; circle(ctx, m[0] - r * 0.15, m[1] - r * 0.15, r * 0.24); ctx.fill();
}
// a gola alta de ouro e a ponta que sobe atrás da nuca (antes da cabeça)
function flxDCollar(ctx, S, fr, C) {
  const s = S.R.s, T = fr.T, at = (x, y) => flxDAt(S.hip, fr, flxDTx(x, fr.fa) * s, T + y * s);
  flxDFill(ctx, catmullPts([at(-9.6, -4), at(-13.4, 6), at(-15, 18), at(-10.6, 11), at(-6.6, 2)], 3), C.goldMid, FLX_INK, 1.6 * s);
  flxDFill(ctx, [at(-8.4, -4.5), at(9.6, -4.5), at(10.4, 2.5), at(7.4, 8.4), at(-6.6, 8.4), at(-9.4, 2.5)], flxDLin(ctx, at(0, 8), at(0, -4), [[0, C.gold], [1, C.goldDeep]]), FLX_INK, 1.8 * s);
  flxDThread(ctx, [at(-6, 6.6), at(6.6, 6.6)], 0.8, 1 * s, '255,240,190');
}
// o crescente de ouro sobre o ombro: preso ao corpete, gira pouco com o braço; a ponta se enrola para trás
function flxDShoulder(ctx, S, elbow, C, s, back) {
  const P = flxDPal(C), sh = S.sh, fr = flxDFrame(S);
  const vx = elbow[0] - sh[0], vy = elbow[1] - sh[1], ax = vx * fr.nx + vy * fr.ny, ay = vx * fr.ux + vy * fr.uy;
  const rho = clamp(Math.atan2(ax, -ay) * 0.35, -0.8, 0.8), cr = Math.cos(rho), sr = Math.sin(rho);
  const M = (x, y) => { const X = (x * cr - y * sr) * s, Y = (x * sr + y * cr) * s; return [sh[0] + fr.nx * X + fr.ux * Y, sh[1] + fr.ny * X + fr.uy * Y]; };
  const gold = back ? P.goldB : C.gold;
  // o gancho que sobe atrás do ombro e o crescente que abraça o alto do ombro
  flxDFill(ctx, catmullPts([M(-9.4, 4.6), M(-13.6, 10.4), M(-17.4, 14.6), M(-14.2, 8.6), M(-10.4, 1.6)], 3), back ? C.goldDeep : C.goldMid, FLX_INK, 1.4 * s);
  const outer = catmullPts([M(-10.4, 2.4), M(-8, 7.6), M(-2.4, 10.4), M(4, 9.8), M(8.8, 6.6), M(11.4, 1.6)], 3);
  const inner = catmullPts([M(11.4, 1.6), M(7.4, 3.8), M(3, 5.8), M(-2.2, 6.2), M(-6.4, 4.2), M(-10.4, 2.4)], 3);
  flxDFill(ctx, outer.concat(inner), gold, FLX_INK, 1.6 * s);
  flxDFill(ctx, catmullPts([M(-7.6, 3.8), M(-2.2, 6.6), M(4, 6.4), M(8.4, 3.8), M(3.6, 7.6), M(-2.4, 8.4)], 2), back ? C.goldDeep : C.goldMid, null);
  if (!back) flxDThread(ctx, catmullPts([M(-7.2, 7), M(-2.2, 9.2), M(4, 8.8), M(8, 6)], 2), 0.9, 0.9 * s, '255,240,190');
}

// ---------- braços de porcelana, mãos e os aros dos pulsos ----------
const flxDArmW = k => (k < 0.5 ? lerp(12.6, 10.6, k / 0.5) + Math.sin(k / 0.5 * Math.PI) * 0.9 : lerp(10.6, 9.8, (k - 0.5) / 0.5) + Math.sin((k - 0.5) / 0.5 * Math.PI) * 0.8);
function flxDArm(ctx, S, elbow, wrist, C, back) {
  const s = S.R.s, P = flxDPal(C), sh = S.sh;
  const pts = catmullPts([sh, flxDMix(sh, elbow, 0.5), elbow, flxDMix(elbow, wrist, 0.5), wrist], 3);
  const st = flxDStrip(pts, k => flxDArmW(k) * s), n = pts.length;
  flxDFill(ctx, st.outline, back ? P.skinB : C.skin, FLX_INK, 1.9 * s);
  // a sombra do lado de baixo do braço
  const up = flxDSide(sh, wrist, 1)[1] < 0, E = up ? st.R : st.L, B = up ? st.L : st.R, band = [];
  for (let i = 0; i < n; i++) band.push(flxDMix(E[i], B[i], 0.06));
  for (let i = n - 1; i >= 0; i--) band.push(flxDMix(E[i], B[i], 0.36));
  flxDFill(ctx, band, back ? P.skinShB : C.skinShade, null);
  // o bracelete do braço
  const i0 = Math.round(0.18 * (n - 1)), i1 = i0 + 1;
  flxDFill(ctx, [st.L[i0], st.L[i1], st.R[i1], st.R[i0]], back ? P.goldB : C.gold, FLX_INK, 1.5 * s);
  flxDThread(ctx, [flxDMix(st.L[i0], st.L[i1], 0.5), flxDMix(st.R[i0], st.R[i1], 0.5)], back ? 0.25 : 0.6, 0.8 * s, '255,240,190');
}
// os dedos: [nó (do lado do polegar ao mínimo, em R.s), comprimento, abertura]
const FLX_FINGERS = [[-2.6, 8.6, -0.24], [-0.85, 9.6, -0.07], [0.9, 9, 0.09], [2.55, 7.2, 0.25]];
// a mão: quatro dedos de duas falanges e o polegar, cada um com contorno (os vãos leem de longe). hs = [dobra, abertura]
// (ex.hand); a para longe do pulso, b para o lado da palma
function flxDHand(ctx, elbow, wrist, C, s, back, hs, f) {
  const P0 = flxDPal(C), skin = back ? P0.skinB : C.skin;
  const dx = wrist[0] - elbow[0], dy = wrist[1] - elbow[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = uy * f, ny = -ux * f;
  const P = (a, b) => [wrist[0] + (ux * a + nx * b) * s, wrist[1] + (uy * a + ny * b) * s];
  const curl = hs[0], spread = hs[1];
  const fingers = FLX_FINGERS.map(([b0, len, sp]) => {
    let a = sp * spread + curl * 1.15;
    const m = [8.2 + Math.cos(a) * len * 0.55, b0 + Math.sin(a) * len * 0.55];
    a += curl * 1.45;
    return [P(8.2, b0), P(m[0], m[1]), P(m[0] + Math.cos(a) * len * 0.45, m[1] + Math.sin(a) * len * 0.45)];
  });
  // o polegar: para fora na mão aberta, junto dos dedos na lâmina, deitado por cima dos dedos dobrados no punho
  const ta = lerp(0.25, 1.0, spread) + curl * 0.35, tm = [2.2 + Math.cos(ta) * 4.4, 2.4 + Math.sin(ta) * 4.4], tb = ta - 0.35 - curl * 0.55;
  const thumb = [P(2.2, 2.4), P(tm[0], tm[1]), P(tm[0] + Math.cos(tb) * 3.8, tm[1] + Math.sin(tb) * 3.8)];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // um dedo: o contorno das duas falanges e a porcelana por cima (a ponta mais fina)
  const finger = g => {
    ctx.strokeStyle = FLX_INK; ctx.lineWidth = 4 * s; poly(ctx, g.slice(0, 2)); ctx.stroke(); ctx.lineWidth = 3.5 * s; poly(ctx, g.slice(1)); ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = 2.3 * s; poly(ctx, g.slice(0, 2)); ctx.stroke(); ctx.lineWidth = 1.8 * s; poly(ctx, g.slice(1)); ctx.stroke();
  };
  // do mínimo ao indicador, o dorso cobre a raiz dos dedos, o polegar por cima de tudo
  for (let i = fingers.length - 1; i >= 0; i--) finger(fingers[i]);
  flxDFill(ctx, [P(-0.6, -3.6), P(5.4, -4.1), P(8.6, -3), P(9, 2.2), P(8, 3.8), P(4.4, 4.2), P(-0.4, 3.4)], skin, FLX_INK, 1.7 * s);
  flxDFill(ctx, [P(0, -3.1), P(5.4, -3.6), P(8.3, -2.6), P(8.3, -1.3), P(0, -1.5)], back ? P0.skinShB : C.skinShade, null);
  finger(thumb);
  if (!back) flxDThread(ctx, [P(1, 2.6), P(7.6, 3)], 0.7, 0.8 * s, '255,255,248');
}
// um aro do pulso: elipse em volta do antebraço que flutua e gira devagar; half 0 = metade de trás, 1 = da frente
function flxDWristRing(ctx, elbow, wrist, C, s, t, ph, half, back) {
  const P = flxDPal(C);
  let dx = wrist[0] - elbow[0], dy = wrist[1] - elbow[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
  const px = -dy, py = dx;
  const u = 0.58 + ph * 0.18 + Math.sin(t * 0.06 + ph * 2.1) * 0.05;
  const c = flxDMix(elbow, wrist, u), rx = (9.6 - ph * 1.2) * s, ry = (2.6 + Math.sin(t * 0.045 + ph * 1.3) * 1.1) * s;
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const a = (half ? 0 : Math.PI) + i / 14 * Math.PI;
    pts.push([c[0] + px * Math.cos(a) * rx + dx * Math.sin(a) * ry, c[1] + py * Math.cos(a) * rx + dy * Math.sin(a) * ry]);
  }
  flxDGoldLine(ctx, pts, 1.9 * s, half ? (back ? P.goldB : C.ring) : C.goldDeep);
  if (half && !back) flxDThread(ctx, pts.slice(5, 10), 0.75, 0.7 * s, '255,240,190');
}
// o Sol em miniatura que paira sobre a palma da frente
function flxDMiniSun(ctx, elbow, wrist, C, s, k, t, heat) {
  if (k < 0.04) return;
  let dx = wrist[0] - elbow[0], dy = wrist[1] - elbow[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
  const c = [wrist[0] + dx * 11 * s, wrist[1] + dy * 11 * s - (11 + Math.sin(t * 0.08) * 1.6) * s * k];
  const r = 6.2 * s * k;
  flxDGlow(ctx, c, r * 3.6, 0.7 * heat * k, C.glowRGB);
  const g = ctx.createRadialGradient(c[0] - r * 0.3, c[1] - r * 0.3, r * 0.1, c[0], c[1], r);
  g.addColorStop(0, C.flameHi); g.addColorStop(0.55, C.flame); g.addColorStop(1, C.flameDeep);
  ctx.fillStyle = g; ctx.strokeStyle = FLX_INK; ctx.lineWidth = 1.4 * s;
  circle(ctx, c[0], c[1], r); ctx.fill(); ctx.stroke();
  // o plasma que gira na superfície
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${C.threadRGB},${0.7 * k})`; ctx.lineWidth = 1 * s; ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) { const a = t * 0.09 + i * Math.PI; ctx.beginPath(); ctx.arc(c[0], c[1], r * (0.55 + i * 0.2), a, a + 1.9); ctx.stroke(); }
  ctx.restore();
}

// ---------- a cabeça: touca de chama, máscara de porcelana esculpida, coroa-disco e o losango ----------
// contornos em unidades do raio da cabeça (x para a frente do rosto, y para o alto da cabeça)
const FLX_CAP = [[0.3, 1.02], [-0.12, 1.16], [-0.42, 1.2], [-0.56, 1.04], [-0.86, 0.98], [-1.04, 0.62], [-1.18, 0.5], [-1.12, 0.1], [-1.14, -0.24], [-0.98, -0.66], [-0.62, -1.03], [-0.12, -1.08], [0.22, -0.6], [0.16, 0.24], [0.3, 1.02]];
// a máscara em três quartos: testa, sobrancelha, maçã de lá, nariz, lábios, queixo e maxilar
const FLX_MASK = [[-0.06, 1.05], [0.45, 0.99], [0.8, 0.78], [0.98, 0.5], [1.02, 0.3], [1.0, 0.14], [1.06, 0.0], [1.12, -0.14], [1.0, -0.26], [1.02, -0.38], [0.95, -0.5], [0.97, -0.62], [0.84, -0.88], [0.56, -1.22], [0.34, -1.44], [0.08, -1.22], [-0.26, -0.97], [-0.42, -0.42], [-0.4, 0.3], [-0.22, 0.82], [-0.06, 1.05]];
function flxDHeadMap(S) {
  const h = flxDHeadFrame(S), r = h.hr;
  return { h, r, M: (x, y) => [h.c[0] + h.nx * x * r + h.ux * y * r, h.c[1] + h.ny * x * r + h.uy * y * r] };
}
function flxDHead(ctx, S, C, ex, back) {
  const { r, M } = flxDHeadMap(S), s = S.R.s, heat = ex ? ex.heat : 0.6, t = ex ? ex.t : 0;
  // a touca de chama: escura embaixo, acesa no alto (de costas ela cobre a cabeça inteira)
  const capPts = back ? FLX_CAP.map(([x, y]) => [x < 0.05 ? x : Math.max(x, 0.98 * Math.sqrt(Math.max(0, 1 - y * y))), y]) : FLX_CAP;
  flxDFill(ctx, catmullPts(capPts.map(q => M(q[0], q[1])), 3), flxDLin(ctx, M(-0.5, -1.05), M(0, 1.2), [[0, C.flameDeep], [0.5, C.flame], [1, C.flameHi]]), FLX_INK, 2 * s);
  // as línguas de fogo por dentro da touca
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const o = Math.sin(t * 0.13 + i * 2) * 0.06;
    ctx.strokeStyle = `rgba(${C.threadRGB},${(0.3 + 0.25 * heat) * (1 - i * 0.2)})`; ctx.lineWidth = (2.6 - i * 0.6) * s;
    poly(ctx, catmullPts([M(-0.9 + i * 0.24, -0.6 + i * 0.06), M(-0.78 + i * 0.26 + o, 0.12), M(-0.62 + i * 0.26 - o, 0.8 - i * 0.06)], 3)); ctx.stroke();
  }
  ctx.restore();
  // as raízes das mechas por cima da touca: a cabeleira nasce da cabeça
  if (ex) for (let i = ex.hair.length - 1; i >= 0; i--) if (ex.hair[i].ready) flxDFlame(ctx, ex.hair[i].pts.slice(0, 3), (i === 0 ? 8 : 10.5) * s, C, 1 - ex.ko * 0.45, t, i);
  if (back) return;
  flxDFace(ctx, M, r, s, C, heat);
}
// a máscara: planos em sombra dourada, cavas fundas sob o arco da sobrancelha, duas fendas de luz (luz aditiva só nelas),
// nariz fino, maçãs, lábios com o traço de ouro e o queixo; lê a 100% e a 30%
function flxDFace(ctx, M, r, s, C, heat) {
  const cp = q => catmullPts(q.map(([x, y]) => M(x, y)), 2), mask = catmullPts(FLX_MASK.map(q => M(q[0], q[1])), 3);
  flxDFill(ctx, mask, flxDLin(ctx, M(-0.42, 0), M(1.05, 0), [[0, C.skinShade], [0.34, C.skin], [1, C.skin]]), FLX_INK, 2 * s);
  ctx.save(); poly(ctx, mask); ctx.closePath(); ctx.clip();
  // o plano do lado (da têmpora ao maxilar), a cava sob a maçã, o lado de baixo do queixo e o do nariz
  flxDFill(ctx, cp([[-0.5, 0.72], [0.02, 0.58], [0.16, 0.2], [0.24, -0.24], [0.18, -0.7], [-0.02, -1.08], [-0.5, -1]]), C.skinShade, null);
  flxDFill(ctx, cp([[0.26, -0.3], [0.54, -0.36], [0.72, -0.62], [0.8, -0.92], [0.52, -0.8], [0.3, -0.58]]), C.skinShade, null);
  flxDFill(ctx, cp([[0.86, -0.92], [0.6, -1.16], [0.36, -1.36], [0.16, -1.26], [0.3, -1.5], [0.7, -1.3], [1, -0.98]]), C.skinShade, null);
  flxDFill(ctx, cp([[0.8, 0.3], [0.9, 0.04], [1, -0.2], [0.86, -0.27], [0.76, -0.12], [0.75, 0.12]]), C.skinShade, null);
  // as cavas dos olhos, fundas: o marrom dourado escurece para o meio
  for (const [cx, R, q] of [[0.5, 0.4, [[0.12, 0.3], [0.4, 0.47], [0.7, 0.46], [0.8, 0.34], [0.78, 0.12], [0.6, 0], [0.34, 0.02], [0.18, 0.12]]],
    [0.96, 0.18, [[0.86, 0.38], [0.96, 0.45], [1.08, 0.36], [1.08, 0.08], [0.94, 0.05], [0.86, 0.14]]]]) {
    const c = M(cx, 0.22), g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], R * r);
    g.addColorStop(0, C.socket); g.addColorStop(0.8, C.skinDeep); g.addColorStop(1, C.skinDeep);
    flxDFill(ctx, cp(q), g, null);
  }
  // as duas fendas de luz
  for (const [x0, x1, w] of [[0.27, 0.73, 0.14], [0.87, 1.04, 0.09]]) {
    const a = M(x0, 0.19), b = M(x1, 0.22), u = M((x0 + x1) / 2, 0.21 + w), d = M((x0 + x1) / 2, 0.21 - w * 0.75);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(u[0], u[1], b[0], b[1]); ctx.quadraticCurveTo(d[0], d[1], a[0], a[1]);
    ctx.fillStyle = C.eye; ctx.fill(); ctx.strokeStyle = FLX_INK; ctx.lineWidth = 0.9 * s; ctx.stroke();
  }
  flxDThread(ctx, [M(0.36, 0.21), M(0.64, 0.22)], 0.95, 0.8 * s, '255,255,240');
  ctx.restore();
  flxDGlow(ctx, M(0.56, 0.21), 0.42 * r, 0.45 * heat, C.glowRGB);
  // o arco da sobrancelha (tinta) com a luz por cima, a narina, o dorso do nariz, a maçã e a testa acesos
  ctx.strokeStyle = FLX_INK; ctx.lineCap = 'round'; ctx.lineWidth = 1.25 * s;
  poly(ctx, cp([[0.12, 0.34], [0.4, 0.52], [0.7, 0.5], [0.84, 0.41], [0.96, 0.46], [1.03, 0.42]])); ctx.stroke();
  ctx.lineWidth = 1.1 * s; poly(ctx, cp([[0.84, -0.2], [0.92, -0.26], [1.01, -0.24]])); ctx.stroke();
  flxDThread(ctx, cp([[0.28, 0.58], [0.58, 0.62], [0.82, 0.52]]), 0.85, 1.2 * s, '255,252,240');
  flxDThread(ctx, cp([[0.88, 0.32], [0.98, 0.02], [1.08, -0.12]]), 0.8, 1 * s, '255,252,240');
  flxDThread(ctx, cp([[0.32, -0.08], [0.56, -0.14], [0.7, -0.26]]), 0.55, 1.4 * s, '255,252,240');
  flxDThread(ctx, cp([[0.46, 0.94], [0.8, 0.76], [0.96, 0.52]]), 0.7, 1.1 * s, '255,252,240');
  // os lábios finos fechados: o traço de ouro entre eles e a sombra do lábio de baixo; a luz do queixo
  ctx.strokeStyle = C.skinShade; ctx.lineWidth = 1.2 * s; poly(ctx, cp([[0.8, -0.58], [0.9, -0.61], [0.97, -0.58]])); ctx.stroke();
  ctx.strokeStyle = FLX_INK; ctx.lineWidth = 1.1 * s; poly(ctx, cp([[0.76, -0.45], [0.86, -0.43], [0.94, -0.45], [0.99, -0.43]])); ctx.stroke();
  ctx.strokeStyle = C.gold; ctx.lineWidth = 0.8 * s; poly(ctx, cp([[0.78, -0.49], [0.88, -0.5], [0.96, -0.49]])); ctx.stroke();
  flxDThread(ctx, cp([[0.84, -0.8], [0.66, -1.06], [0.46, -1.26]]), 0.6, 1.2 * s, '255,252,240');
}
// o losango solar aceso na testa, por cima do aro da frente da coroa (a joia do diadema)
function flxDLozenge(ctx, S, C, ex) {
  const { h, r, M } = flxDHeadMap(S), s = S.R.s, t = ex ? ex.t : 0, lz = M(0.64, 0.72), up = [h.ux * r, h.uy * r], fw = [h.nx * r, h.ny * r], pul = 1 + 0.06 * Math.sin(t * 0.11);
  const L = [[lz[0] + up[0] * 0.26 * pul, lz[1] + up[1] * 0.26 * pul], [lz[0] + fw[0] * 0.17, lz[1] + fw[1] * 0.17], [lz[0] - up[0] * 0.21 * pul, lz[1] - up[1] * 0.21 * pul], [lz[0] - fw[0] * 0.17, lz[1] - fw[1] * 0.17]];
  flxDGlow(ctx, lz, 14 * s, 0.75 * (ex ? ex.heat : 0.6), C.glowRGB);
  flxDFill(ctx, L, flxDLin(ctx, L[0], L[2], [[0, C.flameHi], [0.5, C.lozenge], [1, C.flame]]), FLX_INK, 1.3 * s);
  ctx.fillStyle = 'rgba(255,255,240,0.95)'; circle(ctx, lz[0] + up[0] * 0.07, lz[1] + up[1] * 0.07, 1.4 * s); ctx.fill();
}
// a coroa-disco: dois aros de ouro em volta do alto da cabeça (o da frente passa pela testa, acima da sobrancelha);
// half 0 = o arco de trás (antes da cabeça), 1 = o da frente. [aro, altura, raio largo, raio curto, traço]
const FLX_RINGS = [[0, 0.82, 1.76, 0.32, 2.6], [1, 1.04, 1.38, 0.25, 2]];
function flxDCrown(ctx, S, C, ex, half) {
  const { h, r } = flxDHeadMap(S), s = S.R.s, f = h.f, tau = (ex ? ex.crown.a : 0) + 0.2 * f;
  const ct = Math.cos(tau), st = Math.sin(tau);
  const nx = h.nx * ct + h.ux * st, ny = h.ny * ct + h.uy * st, ux = h.ux * ct - h.nx * st, uy = h.uy * ct - h.ny * st;
  for (const [k, cy, rx, ry, w] of FLX_RINGS) {
    const cx0 = h.c[0] + h.ux * cy * r - h.nx * 0.08 * r, cy0 = h.c[1] + h.uy * cy * r - h.ny * 0.08 * r, pts = [];
    for (let i = 0; i <= 18; i++) {
      const a = (half ? Math.PI : 0) + i / 18 * Math.PI;
      pts.push([cx0 + nx * Math.cos(a) * rx * r + ux * Math.sin(a) * ry * r, cy0 + ny * Math.cos(a) * rx * r + uy * Math.sin(a) * ry * r]);
    }
    flxDGoldLine(ctx, pts, w * s, half ? (k ? C.goldMid : C.gold) : C.goldDeep);
    if (half) flxDThread(ctx, pts.slice(6, 13), 0.8, 0.8 * s, '255,244,200');
  }
  if (half) {
    const j = [h.c[0] + h.ux * 0.82 * r + nx * 1.7 * r, h.c[1] + h.uy * 0.82 * r + ny * 1.7 * r];
    flxDGlow(ctx, j, 8 * s, 0.4 * (ex ? ex.heat : 0.6), C.glowRGB);
    ctx.fillStyle = C.goldHi; ctx.strokeStyle = FLX_INK; ctx.lineWidth = 1.2 * s; circle(ctx, j[0], j[1], 2.6 * s); ctx.fill(); ctx.stroke();
  }
}

// ---------- o halo solar atrás dos ombros ----------
function flxDHalo(ctx, S, C, ex, F) {
  const { h, r } = flxDHeadMap(S), s = S.R.s, heat = ex ? ex.heat : 0.6, t = ex ? ex.t : 0;
  const c = [h.c[0] - h.nx * 0.3 * r - h.ux * 0.12 * r, h.c[1] - h.ny * 0.3 * r - h.uy * 0.12 * r], R = 2.3 * r * (1 + 0.015 * Math.sin(t * 0.05));
  flxDGlow(ctx, c, R * 1.5, 0.32 * heat, C.glowRGB);
  ctx.save(); ctx.lineCap = 'round';
  // o anel: tinta, ouro, a luz por dentro e o aro fino de dentro
  ctx.strokeStyle = FLX_INK; ctx.lineWidth = 6.4 * s; ctx.beginPath(); ctx.arc(c[0], c[1], R, 0, TAU); ctx.stroke();
  ctx.strokeStyle = C.ring; ctx.lineWidth = 3.6 * s; ctx.stroke();
  ctx.strokeStyle = `rgba(255,244,200,${0.5 + 0.4 * heat})`; ctx.lineWidth = 1.1 * s; ctx.beginPath(); ctx.arc(c[0], c[1], R - 0.6 * s, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke();
  ctx.strokeStyle = `rgba(${C.glowRGB},0.55)`; ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.arc(c[0], c[1], R * 0.84, 0, TAU); ctx.stroke();
  ctx.restore();
  flxDHaloTongue(ctx, c, R, C, ex, s, h.f);
  // os três pontos do alto: um por Sol vivo
  const on = F && F.flxOn;
  for (let b = 0; b < 3; b++) {
    const a = -Math.PI / 2 + (b - 1) * 0.42, p = [c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R], lit = on ? !!on[b] : false;
    if (lit) flxDGlow(ctx, p, 11 * s, 0.9, C.flameRGB);
    ctx.fillStyle = lit ? C.flameHi : C.goldDeep; ctx.strokeStyle = FLX_INK; ctx.lineWidth = 1.3 * s;
    circle(ctx, p[0], p[1], (lit ? 3.6 : 2.6) * s); ctx.fill(); ctx.stroke();
  }
}

// a língua de plasma sobre o anel: atrasa quando o tronco arranca (ex.halo) e cresce com os Sóis acesos
function flxDHaloTongue(ctx, c, R, C, ex, s, f) {
  const t = ex ? ex.t : 0, a = ex ? ex.halo.a : 0, suns = ex ? ex.suns : 0, heat = ex ? ex.heat : 0.6;
  const th0 = -Math.PI / 2 - 0.75 * f + a, span = 0.62 + 0.14 * suns, N = 18, out = [], inn = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, th = th0 + (u - 0.5) * 2 * span, k = Math.sin(Math.PI * u);
    const w = (9 + 2.4 * suns) * s * Math.pow(k, 0.8) * (1 + 0.2 * Math.sin(t * 0.31 + u * 11));
    out.push([c[0] + Math.cos(th) * (R + w), c[1] + Math.sin(th) * (R + w)]);
    inn.push([c[0] + Math.cos(th) * (R - w * 0.35), c[1] + Math.sin(th) * (R - w * 0.35)]);
  }
  const g = ctx.createRadialGradient(c[0], c[1], R - 3 * s, c[0], c[1], R + 11 * s);
  g.addColorStop(0, C.flameHi); g.addColorStop(0.45, C.flame); g.addColorStop(1, C.flameDeep);
  flxDFill(ctx, out.concat(inn.reverse()), g, 'rgba(60,14,4,0.8)', 1.3 * s);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${C.threadRGB},${0.35 + 0.35 * heat})`; ctx.lineWidth = 1.6 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(c[0], c[1], R + 1.5 * s, th0 - span * 0.7, th0 + span * 0.7); ctx.stroke();
  ctx.restore();
}

// ---------- a cabeleira de chama (as cinco mechas físicas) ----------
function flxDFlame(ctx, P, w0, C, a, t, i) {
  const pts = catmullPts(P, 3), n = pts.length;
  const wf = k => w0 * Math.pow(1 - k, 0.75) * (1 + 0.12 * Math.sin(t * 0.25 + i * 1.3 + k * 6));
  const o = flxDStrip(pts, wf), m = flxDStrip(pts, k => wf(k) * 0.62), c = flxDStrip(pts, k => wf(k) * 0.28);
  ctx.save(); ctx.globalAlpha *= a;
  flxDFill(ctx, o.outline, C.flameDeep, 'rgba(60,14,4,0.85)', 1.4);
  flxDFill(ctx, m.outline, C.flame, null);
  flxDFill(ctx, c.outline.slice(0, n - 1).concat(c.outline.slice(n + 1)), C.flameHi, null);
  ctx.restore();
}
function flxDHair(ctx, ex, C, s) {
  if (!ex) return;
  const a = 1 - ex.ko * 0.45;
  for (let i = ex.hair.length - 1; i >= 0; i--) {
    const R = ex.hair[i];
    if (!R.ready) continue;
    flxDFlame(ctx, R.pts, (i === 0 ? 9 : 12) * s, C, a, ex.t, i);
  }
  // a luz da cabeleira (aditiva, sobe com o calor)
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const R of ex.hair) {
    if (!R.ready) continue;
    ctx.strokeStyle = `rgba(${C.flameRGB},${0.14 * ex.heat})`; ctx.lineWidth = 16 * s; poly(ctx, R.pts.slice(0, 5)); ctx.stroke();
  }
  ctx.restore();
}

// ---------- pano: saia e manto (malhas FlxFlap de draw-flux-rig.js) ----------
// o ponto (u de 0 a 1 entre as colunas, v de 0 a 1 do pino à barra) por interpolação bilinear na malha
function flxDFlapAt(fl, u, v) {
  const cu = clamp(u, 0, 1) * (fl.cols - 1), rv = clamp(v, 0, 1) * (fl.rows - 1);
  const c0 = Math.min(fl.cols - 2, Math.floor(cu)), r0 = Math.min(fl.rows - 2, Math.floor(rv)), a = cu - c0, b = rv - r0;
  const i00 = fl.idx(c0, r0), i10 = fl.idx(c0 + 1, r0), i01 = fl.idx(c0, r0 + 1), i11 = fl.idx(c0 + 1, r0 + 1);
  return [lerp(lerp(fl.x[i00], fl.x[i10], a), lerp(fl.x[i01], fl.x[i11], a), b), lerp(lerp(fl.y[i00], fl.y[i10], a), lerp(fl.y[i01], fl.y[i11], a), b)];
}
// a coluna fracionária u (0 a 1) do pino à barra, com a barra um pouco além do último nó (cobre a junta)
function flxDFlapLine(fl, u, ext = 1.08) {
  const out = [];
  for (let r = 0; r < fl.rows; r++) out.push(flxDFlapAt(fl, u, r / (fl.rows - 1)));
  const a = out[fl.rows - 2], b = out[fl.rows - 1];
  out[fl.rows - 1] = flxDMix(a, b, ext);
  return catmullPts(out, 2);
}
function flxDFlapOutline(fl, ext) {
  const A = flxDFlapLine(fl, 0, ext), B = flxDFlapLine(fl, 1, ext), hem = [];
  for (let k = 1; k < 6; k++) hem.push(flxDMix(A[A.length - 1], B[B.length - 1], k / 6));
  // a barra curva um pouco para baixo entre as bordas (o peso do pano)
  const H = flxDFlapAt(fl, 0.5, 1), mid = flxDMix(A[A.length - 1], B[B.length - 1], 0.5), sag = [H[0] - mid[0], H[1] - mid[1]];
  for (let k = 0; k < hem.length; k++) { const w = Math.sin(Math.PI * (k + 1) / 6); hem[k][0] += sag[0] * w * ext; hem[k][1] += sag[1] * w * ext; }
  return { A, B, hem, outline: A.concat(hem, B.slice().reverse()) };
}
function flxDSkirt(ctx, fl, C, s, back) {
  if (!fl || !fl.ready) return;
  const P = flxDPal(C), O = flxDFlapOutline(fl, 1.1);
  const top = flxDFlapAt(fl, 0.5, 0), bot = flxDFlapAt(fl, 0.5, 1);
  flxDFill(ctx, O.outline, flxDLin(ctx, top, bot, [[0, back ? P.skirtB : C.skirtHi], [0.5, back ? P.skirtB : C.skirt], [1, C.skirtDeep]]), FLX_INK, 2 * s);
  // o brilho do cetim numa faixa do meio
  const s0 = flxDFlapLine(fl, 0.46, 1.06), s1 = flxDFlapLine(fl, 0.6, 1.06);
  flxDFill(ctx, s0.slice(1).concat(s1.slice(1).reverse()), back ? 'rgba(59,46,54,0.35)' : 'rgba(84,66,78,0.55)', null);
  // as pregas
  for (const u of [0.36, 0.7]) {
    const L = flxDFlapLine(fl, u, 1.04).slice(2);
    ctx.strokeStyle = 'rgba(8,5,8,0.6)'; ctx.lineWidth = 1.3 * s; ctx.lineCap = 'round'; poly(ctx, L); ctx.stroke();
    if (!back) flxDThread(ctx, L.map(q => [q[0] + 1.6 * s, q[1]]), 0.18, 1 * s, C.threadRGB);
  }
  // a pala dos quadris: o friso de ouro com os botões de sol, e a costura de ouro do meio (só na aba da frente)
  const yoke = []; for (let k = 0; k <= 6; k++) yoke.push(flxDFlapAt(fl, k / 6, 0.16 + 0.03 * Math.sin(Math.PI * k / 6)));
  flxDGoldLine(ctx, yoke, 1.5 * s, back ? P.goldB : C.goldMid);
  if (!back) {
    flxDGoldLine(ctx, flxDFlapLine(fl, 0.02, 1.02).slice(2), 1.1 * s, C.goldMid);
    for (const u of [0.34, 0.68]) { const q = flxDFlapAt(fl, u, 0.17); ctx.fillStyle = C.gold; ctx.strokeStyle = FLX_INK; ctx.lineWidth = 1 * s; circle(ctx, q[0], q[1], 2.2 * s); ctx.fill(); ctx.stroke(); }
  }
  // a barra de ouro
  const hem = [O.A[O.A.length - 1]].concat(O.hem, [O.B[O.B.length - 1]]);
  flxDGoldLine(ctx, hem, 3 * s, back ? P.goldB : C.gold);
  if (!back) flxDThread(ctx, hem, 0.55, 0.8 * s, '255,240,190');
}
// as estrelas do manto (fixas na malha: andam com o pano)
const FLX_STARS = (() => { const R = rng(4091), out = []; for (let i = 0; i < 30; i++) out.push([R() * 0.92 + 0.06, R() * 0.88 + 0.08, R() < 0.18 ? 1.6 : 0.6 + R() * 0.6]); return out; })();
function flxDCape(ctx, fl, C, s, ex) {
  if (!fl || !fl.ready) return;
  const aux = ex ? ex.aux : 0, heat = ex ? ex.heat : 0.6, t = ex ? ex.t : 0;
  const O = flxDFlapOutline(fl, 1.06), top = flxDFlapAt(fl, 0.5, 0), bot = flxDFlapAt(fl, 0.5, 1);
  // o cosmos por fora
  flxDFill(ctx, O.outline, flxDLin(ctx, top, bot, [[0, C.capeOut], [0.6, mixHex(C.capeOut, '#2a1838', 0.5)], [1, '#120c16']]), FLX_INK, 2.2 * s);
  ctx.save(); poly(ctx, O.outline); ctx.closePath(); ctx.clip();
  for (const [u, v, rr] of [[0.62, 0.42, 34], [0.3, 0.78, 28]]) {
    const p = flxDFlapAt(fl, u, v), g = ctx.createRadialGradient(p[0], p[1], 1, p[0], p[1], rr * s);
    g.addColorStop(0, `rgba(${C.capeNeb},0.4)`); g.addColorStop(1, `rgba(${C.capeNeb},0)`);
    ctx.fillStyle = g; circle(ctx, p[0], p[1], rr * s); ctx.fill();
  }
  for (let i = 0; i < FLX_STARS.length; i++) {
    const [u, v, z] = FLX_STARS[i], p = flxDFlapAt(fl, u, v), tw = 0.55 + 0.45 * Math.sin(t * 0.07 + i * 2.3);
    ctx.fillStyle = z > 1.2 ? C.star : `rgba(255,236,200,${0.35 + 0.5 * tw})`;
    if (z > 1.2) { ctx.globalAlpha = 0.6 + 0.4 * tw; poly(ctx, [[p[0], p[1] - 3 * s], [p[0] + 0.8 * s, p[1]], [p[0], p[1] + 3 * s], [p[0] - 0.8 * s, p[1]]]); ctx.fill(); poly(ctx, [[p[0] - 3 * s, p[1]], [p[0], p[1] + 0.8 * s], [p[0] + 3 * s, p[1]], [p[0], p[1] - 0.8 * s]]); ctx.fill(); ctx.globalAlpha = 1; }
    else { circle(ctx, p[0], p[1], z * s); ctx.fill(); }
  }
  ctx.restore();
  // o forro de chama perto do corpo: mais largo com o manto aberto
  const q = clamp(0.2 + aux * 0.42, 0, 0.7), A = O.A, Q = flxDFlapLine(fl, q, 1.06);
  const lining = A.concat(Q.slice().reverse());
  flxDFill(ctx, lining, flxDLin(ctx, top, bot, [[0, C.capeIn0], [0.45, C.capeIn1], [1, C.capeIn2]]), null);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const u = q * (0.25 + k * 0.25), L = flxDFlapLine(fl, u, 1).map((p, j) => [p[0] + Math.sin(t * 0.15 + j * 0.9 + k * 2) * 1.2 * s, p[1]]);
    ctx.strokeStyle = `rgba(${C.threadRGB},${(0.18 + 0.22 * heat) * (1 - k * 0.25)})`; ctx.lineWidth = (2.2 - k * 0.5) * s; poly(ctx, L.slice(1)); ctx.stroke();
  }
  ctx.restore();
  // o acabamento de ouro: a borda do forro, a borda da frente, a borda de fora e a barra
  ctx.strokeStyle = C.goldMid; ctx.lineWidth = 1.3 * s; ctx.lineCap = 'round'; poly(ctx, Q); ctx.stroke();
  flxDGoldLine(ctx, A, 2.2 * s, C.gold);
  flxDGoldLine(ctx, O.B, 1.6 * s, C.goldMid);
  flxDGoldLine(ctx, [A[A.length - 1]].concat(O.hem, [O.B[O.B.length - 1]]), 3 * s, C.gold);
}

// ---------- contorno de silhueta: luz por fora, tinta por dentro ----------
function flxDSilPass(ctx, S, ex, fr, w, style, cape) {
  const s = S.R.s;
  ctx.strokeStyle = style; ctx.fillStyle = style; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const shape = pts => { ctx.lineWidth = w; poly(ctx, pts); ctx.closePath(); ctx.fill(); ctx.stroke(); };
  if (cape) { if (ex.cape.ready) shape(flxDFlapOutline(ex.cape, 1.06).outline); return; }
  const bone = (pts, width) => { ctx.lineWidth = width + w; poly(ctx, pts); ctx.stroke(); };
  for (const [k, f] of [[S.kB, S.fB], [S.kF, S.fF]]) { bone([S.hip, k], 15 * s); bone([k, [f[0], Math.min(f[1], -1) - 4 * s]], 11 * s); }
  shape(flxDTorsoPts(S, fr));
  for (const [e, hd] of [[S.eB, S.hB], [S.eF, S.hF]]) { bone([S.sh, e], 11.5 * s); bone([e, hd], 10 * s); }
  const { M } = flxDHeadMap(S);
  shape(FLX_MASK.map(q => M(q[0], q[1]))); shape(FLX_CAP.map(q => M(q[0], q[1])));
  for (const sk of ex.skirt) if (sk.ready) shape(flxDFlapOutline(sk, 1.1).outline);
}
function flxDSil(ctx, S, ex, cape) {
  const fr = flxDFrame(S);
  flxDSilPass(ctx, S, ex, fr, FLX_SIL_LIGHT, 'rgba(255,230,170,0.42)', cape);
  flxDSilPass(ctx, S, ex, fr, FLX_SIL_INK, FLX_INK, cape);
}

// ---------- as três camadas ----------
function flxDrawBack(ctx, S, ex, C, F) {
  const s = S.R.s;
  flxDHalo(ctx, S, C, ex, F);
  flxDSil(ctx, S, ex, true);
  flxDCape(ctx, ex.cape, C, s, ex);
  flxDSil(ctx, S, ex, false);
  flxDHair(ctx, ex, C, s);
}
function flxDrawBody(ctx, S, ex, C) {
  const s = S.R.s, fr = flxDFrame(S), back = flxDBack(S);
  flxDArm(ctx, S, S.eB, S.hB, C, true);
  flxDWristRing(ctx, S.eB, S.hB, C, s, ex.t, 0, 0, true); flxDWristRing(ctx, S.eB, S.hB, C, s, ex.t + 40, 1, 0, true);
  flxDHand(ctx, S.eB, S.hB, C, s, true, ex.hand[1], fr.f);
  flxDWristRing(ctx, S.eB, S.hB, C, s, ex.t, 0, 1, true); flxDWristRing(ctx, S.eB, S.hB, C, s, ex.t + 40, 1, 1, true);
  flxDShoulder(ctx, S, S.eB, C, s, true);
  flxDLeg(ctx, S, S.kB, S.fB, C, true);
  flxDSkirt(ctx, ex.skirt[1], C, s, true);
  flxDLeg(ctx, S, S.kF, S.fF, C, false);
  flxDTorso(ctx, S, fr, C, back);
  flxDCollar(ctx, S, fr, C);
  flxDCrown(ctx, S, C, ex, 0);
  flxDHead(ctx, S, C, ex, back);
  flxDCrown(ctx, S, C, ex, 1);
  if (!back) flxDLozenge(ctx, S, C, ex);
}
function flxDrawFront(ctx, S, ex, C) {
  const s = S.R.s, fr = flxDFrame(S);
  flxDSkirt(ctx, ex.skirt[0], C, s, false);
  flxDBelt(ctx, S, fr, C, flxDBack(S), ex.heat);
  flxDWristRing(ctx, S.eF, S.hF, C, s, ex.t + 17, 0, 0, false); flxDWristRing(ctx, S.eF, S.hF, C, s, ex.t + 57, 1, 0, false);
  flxDArm(ctx, S, S.eF, S.hF, C, false);
  flxDHand(ctx, S.eF, S.hF, C, s, false, ex.hand[0], fr.f);
  flxDWristRing(ctx, S.eF, S.hF, C, s, ex.t + 17, 0, 1, false); flxDWristRing(ctx, S.eF, S.hF, C, s, ex.t + 57, 1, 1, false);
  flxDShoulder(ctx, S, S.eF, C, s, false);
  flxDMiniSun(ctx, S.eF, S.hF, C, s, ex.mini, ex.t, ex.heat);
}

Object.assign(FLX_DEF.look, {
  attach: flxLookAttach,
  // atrás do corpo: o halo, o manto e a cabeleira
  drawBack(ctx, S, view) {
    const ex = view.extra;
    if (!ex || !ex.S) return;
    ctx.save(); ctx.globalAlpha = S.P[PX.vis];
    flxDrawBack(ctx, S, ex, FLX_C, ex.F);
    ctx.restore();
  },
  // o corpo: o braço de trás, as pernas (a aba de trás da saia entre elas), o corpete, a gola, a coroa e a cabeça
  drawBody(ctx, S, view) {
    const ex = view.extra;
    if (!ex || !ex.S) return;
    ctx.save(); ctx.globalAlpha = S.P[PX.vis];
    flxDrawBody(ctx, S, ex, FLX_C);
    ctx.restore();
  },
  // na frente: a saia da frente, o cinto, o braço da frente com os aros, o ombro e o Sol em miniatura
  drawFront(ctx, S, view) {
    const ex = view.extra;
    if (!ex || !ex.S) return;
    ctx.save(); ctx.globalAlpha = S.P[PX.vis];
    flxDrawFront(ctx, S, ex, FLX_C);
    ctx.restore();
  },
});
