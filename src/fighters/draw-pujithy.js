// Pujithy, o Eremita: desenho. Um velho alto e magro de manto azul-petróleo (#174852, sombra #0d2f37, luz #2c6a75) de lã
// grossa, com o forro verde (#398579) que aparece no avesso das mangas largas, na barra pesada e na borda do capuz fundo.
// Do escuro do capuz saem o nariz anguloso, a sobrancelha branca e a barba marfim (#f5ebd0) em mechas soltas. Mãos
// nodosas de nós salientes, perneiras de pano e sandálias de corda. O cajado é de cedro (#7a4a2a) com nós, a pegada
// enrolada em corda e um gancho natural na ponta; dele pende a corrente de latão e a lanterna: um prisma de seis faces
// com o teto recortado numa estrela de seis pontas que se abre quando os dois estão na luz.
// A luz da lanterna esquenta as bordas do lado de onde ela está (o fio de luz quente). O contorno é de tinta #0f161a.
// Camadas: atrás (a aba de trás do manto e a ponta do capuz), corpo (braço de trás, pernas, aba da frente, tronco, cinto,
// cabeça, barba e cajado) e frente (o braço da frente com a mão no cedro, a corrente e a lanterna). A lanterna no chão
// e o piso da luz são desenhados pela camada de trás dos efeitos (FXD.pjtPool em fx/pujithy-extra.js).
'use strict';

const PJT_C = PJT_DEF.look.pjt;
const PJT_D_WARM = '255,214,140';
const PJT_D_SHADOW = '#071a1f';

function pjtDFill(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function pjtDSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// faixa afinada ao longo de uma polilinha (contorno pronto)
function pjtDRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = Math.max(0.2, lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k)), nn = pjtDSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// brilho quente aditivo (a chama, a estrela, a lanterna)
function pjtDGlow(ctx, p, r, a, rgb = PJT_D_WARM) {
  if (!(a > 0.01) || !(r > 0.5)) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${clamp(a, 0, 1)})`); g.addColorStop(0.45, `rgba(${rgb},${clamp(a * 0.35, 0, 1)})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// o fio de luz: a borda que a lanterna esquenta
function pjtDThread(ctx, pts, a, w = 1.3) {
  if (!(a > 0.02)) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = `rgba(${PJT_D_WARM},${clamp(a, 0, 1)})`; ctx.lineWidth = w;
  poly(ctx, pts); ctx.stroke();
  ctx.restore();
}
// a luz da lanterna nas bordas: forte com ela no gancho ou na mão, fraca com ela no chão
const pjtDLit = ex => (ex.lantern.on === 'floor' ? 0.25 : 0.7) * clamp(ex.light, 0, 1.2);

// ---------- as pernas: calça escura, perneira de pano amarrada e a sandália de corda ----------
function pjtDLeg(ctx, S, knee, foot, s, back) {
  const hip = S.hip, f = Math.sign(S.face) || 1;
  const th = pjtVMix(hip, knee, 0.55), ank = pjtVMix(knee, foot, 0.88);
  const rb = pjtDRibbon([hip, th, knee, pjtVMix(knee, foot, 0.2)], 20 * s, 15 * s, 3 * s);
  pjtDFill(ctx, rb.outline, back ? PJT_D_SHADOW : PJT_C.robeDeep, PJT_V_INK, 2);
  // a perneira: o pano enrolado do joelho ao tornozelo, com as tiras de corda cruzadas
  const sh = pjtDRibbon([pjtVMix(knee, foot, 0.12), pjtVMix(knee, foot, 0.5), ank], 15 * s, 12 * s, 1.5 * s);
  pjtDFill(ctx, sh.outline, back ? '#3f3424' : PJT_C.ropeDeep, PJT_V_INK, 1.8);
  ctx.strokeStyle = back ? 'rgba(154,127,82,0.5)' : PJT_C.rope; ctx.lineWidth = 1.5 * s; ctx.lineCap = 'round';
  const n = sh.L.length;
  for (let k = 0; k < 4; k++) {
    const u0 = 0.12 + k * 0.22, u1 = u0 + 0.16, i0 = Math.round(u0 * (n - 1)), i1 = Math.min(n - 1, Math.round(u1 * (n - 1)));
    const a = pjtVMix(sh.L[i0], sh.L[Math.min(n - 1, i0 + 1)], u0 * (n - 1) - i0), b = pjtVMix(sh.R[i1], sh.R[Math.max(0, i1 - 1)], 0);
    poly(ctx, [a, b]); ctx.stroke();
  }
  // a dobra da calça no joelho
  ctx.strokeStyle = back ? 'rgba(0,0,0,0.5)' : PJT_C.robeHi; ctx.lineWidth = 1;
  const kn = pjtVMix(th, knee, 0.7), sd = pjtDSide(hip, knee, 5 * s);
  ctx.beginPath(); ctx.moveTo(kn[0] + sd[0], kn[1] + sd[1]); ctx.quadraticCurveTo(kn[0] + 3 * s, kn[1] + 4 * s, kn[0] - sd[0], kn[1] - sd[1]); ctx.stroke();
  // a sandália: sola de corda trançada, os dedos de fora e as tiras sobre o peito do pé
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save(); ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  pjtDFill(ctx, [[-9, -12], [-11, -4], [-8, -1], [12, -1], [19, -3], [16, -8], [6, -11]], back ? PJT_C.skinShade : PJT_C.skin, PJT_V_INK, 1.6);
  pjtDFill(ctx, [[-11, -1.8], [20, -1.8], [21, 1.2], [-12, 1.2]], back ? '#4a3a22' : PJT_C.ropeDeep, PJT_V_INK, 1.4);
  ctx.strokeStyle = back ? 'rgba(154,127,82,0.6)' : PJT_C.rope; ctx.lineWidth = 1.8;
  for (const [a, b] of [[[-6, -11], [8, -2]], [[6, -10], [-3, -2]], [[11, -7], [15, -2]]]) { poly(ctx, [a, b]); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(15,22,26,0.45)'; ctx.lineWidth = 0.8;
  for (const x of [13, 16]) { ctx.beginPath(); ctx.moveTo(x, -6); ctx.lineTo(x + 1, -2); ctx.stroke(); }
  ctx.restore();
}

// ---------- a bainha pesada: as quatro colunas de pano físico, a barra de forro verde e as dobras ----------
function pjtDHem(ctx, flap, s, back, lit) {
  if (!flap.ready) return;
  const C = PJT_V_HEM_COLS, R = PJT_V_HEM_ROWS, at = (c, r) => [flap.x[flap.idx(c, r)], flap.y[flap.idx(c, r)]];
  const out = [];
  for (let r = 0; r < R; r++) out.push(at(0, r));
  for (let c = 1; c < C; c++) out.push(at(c, R - 1));
  for (let r = R - 2; r >= 0; r--) out.push(at(C - 1, r));
  pjtDFill(ctx, out, back ? PJT_C.robeDeep : PJT_C.robe, null);
  // as dobras: a coluna do meio em sombra, a borda de dentro mais escura
  for (let c = 0; c < C - 1; c++) {
    if (c % 2 === 0) continue;
    const strip = [];
    for (let r = 0; r < R; r++) strip.push(at(c, r));
    for (let r = R - 1; r >= 0; r--) strip.push(pjtVMix(at(c, r), at(c + 1, r), 0.55));
    pjtDFill(ctx, strip, back ? 'rgba(0,0,0,0.3)' : 'rgba(13,47,55,0.55)', null);
  }
  // a barra: uma faixa de forro verde no fim do pano (do lado de dentro quando a aba abre)
  const band = [], k = 5 / PJT_V_HEM_SEG;
  for (let c = 0; c < C; c++) band.push(at(c, R - 1));
  for (let c = C - 1; c >= 0; c--) band.push(pjtVMix(at(c, R - 1), at(c, R - 2), k));
  const open = Math.max(0, flap.rel[flap.seg(C - 1, R - 1)] - 0.2);
  pjtDFill(ctx, band, back ? PJT_C.liningDeep : (open > 0.15 ? PJT_C.liningHi : PJT_C.lining), null);
  ctx.strokeStyle = back ? 'rgba(100,176,160,0.25)' : 'rgba(100,176,160,0.6)'; ctx.lineWidth = 1;
  poly(ctx, band.slice(C)); ctx.stroke();
  ctx.strokeStyle = back ? 'rgba(0,0,0,0.45)' : PJT_C.fold; ctx.lineWidth = 1.3 * s; ctx.lineCap = 'round';
  for (let c = 1; c < C - 1; c++) { const col = []; for (let r = 1; r < R - 1; r++) col.push(at(c, r)); col.push(pjtVMix(at(c, R - 1), at(c, R - 2), k)); poly(ctx, col); ctx.stroke(); }
  pjtDFill(ctx, out, null, PJT_V_INK, 2);
  if (!back) pjtDThread(ctx, [at(C - 1, 1), at(C - 1, 2), at(C - 1, 3)], lit * 0.6);
}

// ---------- o tronco: o manto solto, o forro na abertura da frente e a capa curta do capuz sobre os ombros ----------
function pjtDTorso(ctx, S, fr, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.3, ka = fr.fa, back = pjtVBack(S);
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * tw * ka, S.hip[1] + fr.uy * a + fr.ny * b * tw * ka];
  const body = [at(T * 1.0, 0.55), at(T * 0.92, 0.95), at(T * 0.62, 0.9), at(T * 0.3, 0.84), at(-T * 0.14, 0.96),
    at(-T * 0.14, -0.96), at(T * 0.3, -0.86), at(T * 0.66, -1.06), at(T * 0.9, -1.12), at(T * 1.02, -0.6)];
  pjtDFill(ctx, body, PJT_C.robe, null);
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  // o lado de trás em sombra (a luz vem da lanterna, na frente)
  pjtDFill(ctx, [at(T * 1.1, -1.3), at(T * 1.1, -0.2), at(T * 0.4, -0.3), at(-T * 0.2, -0.1), at(-T * 0.2, -1.3)], 'rgba(7,26,31,0.45)', null);
  // as dobras verticais da lã pesada
  ctx.strokeStyle = PJT_C.fold; ctx.lineWidth = 1.6 * s; ctx.lineCap = 'round';
  for (const [b, a0, a1] of [[-0.45, 0.62, -0.1], [0.05, 0.5, -0.12], [0.5, 0.56, -0.08]]) {
    const p = at(T * a0, b), q = at(T * a1, b + 0.08);
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo((p[0] + q[0]) / 2 + fr.nx * 2, (p[1] + q[1]) / 2 + fr.ny * 2, q[0], q[1]); ctx.stroke();
  }
  // a abertura da frente: o manto cruza e a borda mostra o forro verde
  if (!back) {
    pjtDFill(ctx, [at(T * 0.98, 0.3), at(T * 0.98, 0.5), at(-T * 0.16, 0.74), at(-T * 0.16, 0.5)], PJT_C.lining, null);
    ctx.strokeStyle = PJT_C.liningHi; ctx.lineWidth = 1; poly(ctx, [at(T * 0.96, 0.48), at(-T * 0.14, 0.72)]); ctx.stroke();
    ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 1.6; poly(ctx, [at(T * 0.98, 0.3), at(-T * 0.16, 0.5)]); ctx.stroke();
  } else {
    // de costas: a costura do meio e um remendo antigo
    ctx.strokeStyle = 'rgba(7,26,31,0.8)'; ctx.lineWidth = 1.4; poly(ctx, [at(T * 0.96, 0), at(-T * 0.14, 0.05)]); ctx.stroke();
    pjtDFill(ctx, [at(T * 0.42, -0.42), at(T * 0.42, -0.08), at(T * 0.22, -0.06), at(T * 0.24, -0.44)], PJT_C.robeHi, PJT_V_INK, 1.2);
    ctx.strokeStyle = PJT_C.beardDeep; ctx.lineWidth = 0.8;
    for (let i = 0; i < 4; i++) { const p = at(T * (0.4 - i * 0.05), -0.42), q = at(T * (0.4 - i * 0.05), -0.36); poly(ctx, [p, q]); ctx.stroke(); }
  }
  ctx.restore();
  pjtDFill(ctx, body, null, PJT_V_INK, 2.2);
  pjtDThread(ctx, [at(T * 0.92, 0.95), at(T * 0.62, 0.9), at(T * 0.3, 0.84)], pjtDLit(ex) * 0.8);
  // a capa curta do capuz: cobre os ombros encurvados, com a borda de forro
  const cape = [at(T * 1.05, 0.62), at(T * 0.98, 1.1), at(T * 0.72, 1.06), at(T * 0.58, 0.46), at(T * 0.56, -0.3), at(T * 0.62, -1.16), at(T * 0.92, -1.24), at(T * 1.08, -0.62)];
  pjtDFill(ctx, cape, back ? PJT_C.robeDeep : PJT_C.robeHi, null);
  ctx.save(); poly(ctx, cape); ctx.closePath(); ctx.clip();
  pjtDFill(ctx, [at(T * 1.2, -1.4), at(T * 1.2, -0.1), at(T * 0.5, -0.2), at(T * 0.5, -1.4)], 'rgba(7,26,31,0.4)', null);
  ctx.strokeStyle = PJT_C.fold; ctx.lineWidth = 1.2;
  for (const b of [-0.7, -0.2, 0.3, 0.8]) { const p = at(T * 1.0, b * 0.6), q = at(T * 0.62, b); poly(ctx, [p, q]); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = PJT_C.lining; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
  poly(ctx, [cape[1], cape[2], cape[3], cape[4], cape[5]]); ctx.stroke();
  pjtDFill(ctx, cape, null, PJT_V_INK, 2);
  pjtDThread(ctx, [cape[1], cape[2], cape[3]], pjtDLit(ex));
}

// ---------- o cinto de corda: torcido, o nó do lado da frente e os cordões soltos com as pontas desfiadas ----------
function pjtDBelt(ctx, S, fr, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.3, ka = fr.fa;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * tw * ka, S.hip[1] + fr.uy * a + fr.ny * b * tw * ka];
  const band = [at(T * 0.2, -0.88), at(T * 0.2, 0.86), at(T * 0.08, 0.9), at(T * 0.08, -0.92)];
  pjtDFill(ctx, band, PJT_C.rope, PJT_V_INK, 1.8);
  ctx.strokeStyle = PJT_C.ropeDeep; ctx.lineWidth = 1.4;
  for (let i = 0; i < 9; i++) { const b = -0.82 + i * 0.2, p = at(T * 0.19, b), q = at(T * 0.09, b + 0.12); poly(ctx, [p, q]); ctx.stroke(); }
  // os cordões (física): a corda dobrada, mais escura por dentro
  for (const R of ex.belt) {
    if (!R.ready) continue;
    const P = R.pts;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = R.w * s + 2; poly(ctx, P); ctx.stroke();
    ctx.strokeStyle = PJT_C.rope; ctx.lineWidth = R.w * s; poly(ctx, P); ctx.stroke();
    ctx.strokeStyle = PJT_C.ropeDeep; ctx.lineWidth = 0.9;
    for (let i = 1; i < R.n; i++) { const m = pjtVMix(P[i - 1], P[i], 0.5), d = pjtDSide(P[i - 1], P[i], R.w * s * 0.45); poly(ctx, [[m[0] + d[0], m[1] + d[1] - 1], [m[0] - d[0], m[1] - d[1] + 1]]); ctx.stroke(); }
    const e = P[R.n - 1], d = P[R.n - 2], ang = Math.atan2(e[1] - d[1], e[0] - d[0]);
    ctx.strokeStyle = PJT_C.beardDeep; ctx.lineWidth = 1;
    for (const k of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(e[0] + Math.cos(ang + k) * 6 * s, e[1] + Math.sin(ang + k) * 6 * s); ctx.stroke(); }
  }
  const k = ex.knot;
  ctx.fillStyle = PJT_C.rope; ctx.beginPath(); ctx.ellipse(k[0], k[1], 5.4 * s, 4.2 * s, Math.atan2(fr.uy, fr.ux), 0, TAU); ctx.fill();
  ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = PJT_C.ropeDeep; ctx.lineWidth = 1.1; circle(ctx, k[0], k[1], 2.2 * s); ctx.stroke();
}

// ---------- o braço: a manga larga com o forro verde na boca, o antebraço ossudo e a mão nodosa ----------
function pjtDArm(ctx, S, sh, el, hand, o) {
  const s = S.R.s, back = o.back, robe = back ? PJT_C.robeDeep : PJT_C.robe;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 20 * s; poly(ctx, [sh, el]); ctx.stroke();
  ctx.strokeStyle = robe; ctx.lineWidth = 16.5 * s; poly(ctx, [sh, el]); ctx.stroke();
  // a boca da manga: alarga e pende (a mola de balanço da vista); o avesso verde aparece por dentro
  const mouth = pjtVMix(el, hand, 0.52), w0 = pjtDSide(el, hand, 8.5 * s), w1 = pjtDSide(el, hand, 14.5 * s);
  const droop = (7 + o.swing * 7) * s;
  const a = [el[0] + w0[0], el[1] + w0[1]], b = [mouth[0] + w1[0], mouth[1] + w1[1] + Math.max(0, droop * Math.sign(w1[1] || 1))];
  const c = [mouth[0] - w1[0], mouth[1] - w1[1] + Math.max(0, -droop * Math.sign(w1[1] || 1))], d = [el[0] - w0[0], el[1] - w0[1]];
  ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 10 * s; poly(ctx, [mouth, hand]); ctx.stroke();
  ctx.strokeStyle = back ? PJT_C.skinShade : PJT_C.skin; ctx.lineWidth = 6.6 * s; poly(ctx, [mouth, hand]); ctx.stroke();
  ctx.strokeStyle = back ? 'rgba(0,0,0,0.25)' : PJT_C.knuckle; ctx.lineWidth = 1; poly(ctx, [pjtVMix(mouth, hand, 0.3), pjtVMix(mouth, hand, 0.85)]); ctx.stroke();
  pjtDFill(ctx, [a, b, c, d], robe, PJT_V_INK, 2);
  const lin = [pjtVMix(b, c, 0.08), pjtVMix(b, c, 0.92), pjtVMix(pjtVMix(b, c, 0.5), el, 0.22)];
  pjtDFill(ctx, lin, back ? PJT_C.liningDeep : PJT_C.lining, null);
  ctx.strokeStyle = back ? PJT_C.liningDeep : PJT_C.liningHi; ctx.lineWidth = 1.6 * s; poly(ctx, [b, c]); ctx.stroke();
  ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 1.4; poly(ctx, [b, c]); ctx.stroke();
  if (!back) { ctx.strokeStyle = PJT_C.fold; ctx.lineWidth = 1.2; poly(ctx, [pjtVMix(a, d, 0.5), pjtVMix(b, c, 0.4)]); ctx.stroke(); }
  if (!back) pjtDThread(ctx, [sh, el, a], o.lit * 0.5);
  pjtDHand(ctx, el, hand, s, back, o.grip);
}
// a mão nodosa: a palma, os três nós salientes e o polegar; segurando o cedro, os dedos fecham por cima dele
function pjtDHand(ctx, el, hand, s, back, grip) {
  const hx = hand[0] - el[0], hy = hand[1] - el[1], hl = Math.hypot(hx, hy) || 1, ux = hx / hl, uy = hy / hl;
  const c = [hand[0] + ux * 2.5 * s, hand[1] + uy * 2.5 * s], skin = back ? PJT_C.skinShade : PJT_C.skin;
  ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(c[0], c[1], 6.4 * s, 5.2 * s, Math.atan2(uy, ux), 0, TAU); ctx.fill();
  ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 1.6; ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const k = [c[0] + ux * 4.4 * s - uy * (i - 1) * 3.4 * s, c[1] + uy * 4.4 * s + ux * (i - 1) * 3.4 * s];
    ctx.fillStyle = back ? PJT_C.skinShade : PJT_C.knuckle; circle(ctx, k[0], k[1], 2 * s); ctx.fill();
    ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 1; circle(ctx, k[0], k[1], 2 * s); ctx.stroke();
  }
  if (grip) {
    ctx.strokeStyle = 'rgba(15,22,26,0.7)'; ctx.lineWidth = 1.1;
    for (let i = 0; i < 3; i++) { const p = [c[0] - uy * (i - 1) * 3.2 * s, c[1] + ux * (i - 1) * 3.2 * s]; poly(ctx, [[p[0] - ux * 3 * s, p[1] - uy * 3 * s], [p[0] + ux * 3.4 * s, p[1] + uy * 3.4 * s]]); ctx.stroke(); }
  }
  if (!back) { ctx.fillStyle = PJT_C.skinHi; circle(ctx, c[0] - uy * 2 * s, c[1] + ux * 2 * s - 1, 1.3 * s); ctx.fill(); }
  const th = [c[0] - uy * 5.6 * s + ux * 1.5 * s, c[1] + ux * 5.6 * s + uy * 1.5 * s];
  ctx.fillStyle = skin; circle(ctx, th[0], th[1], 2.3 * s); ctx.fill();
  ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 1.2; circle(ctx, th[0], th[1], 2.3 * s); ctx.stroke();
}

// ---------- a cabeça: o capuz fundo, o escuro de dentro, o nariz anguloso, a sobrancelha branca e o olho ----------
// pontos do capuz no referencial da cabeça (a: para cima, b: para a frente, em raios da cabeça)
const PJT_D_HOOD = [[1.32, -0.35], [1.42, 0.15], [1.26, 0.66], [1.0, 1.08], [0.7, 1.22], [0.3, 1.16], [-0.2, 1.08], [-0.62, 0.96],
  [-1.06, 0.74], [-1.46, 0.5], [-1.56, -0.3], [-1.36, -0.96], [-0.7, -1.26], [0.2, -1.38], [0.96, -1.06]];
const PJT_D_OPEN = [[0.84, 0.6], [0.68, 1.08], [0.22, 1.1], [-0.28, 1.02], [-0.62, 0.9], [-0.52, 0.4], [0.1, 0.28], [0.64, 0.34]];
function pjtDHead(ctx, S, ex) {
  const H = pjtVHeadFrame(S), s = S.R.s, back = pjtVBack(S), at = (a, b) => pjtVAt(H, a, b), lit = pjtDLit(ex);
  const hood = PJT_D_HOOD.map(([a, b]) => at(a, b));
  // a ponta do capuz: cai atrás das costas e atrasa no giro (mola de ângulo)
  const ta = ex.hood.a, base0 = at(0.5, -1.28), base1 = at(-0.2, -1.4);
  const tip = at(-1.1 + Math.sin(ta) * 0.5, -1.95 - Math.cos(ta) * 0.1 + Math.sin(ta) * 0.4);
  pjtDFill(ctx, [base0, tip, base1], back ? PJT_C.robe : PJT_C.robeDeep, PJT_V_INK, 2);
  ctx.strokeStyle = PJT_C.liningDeep; ctx.lineWidth = 1.4; poly(ctx, [pjtVMix(base0, base1, 0.5), pjtVMix(tip, pjtVMix(base0, base1, 0.5), 0.2)]); ctx.stroke();
  pjtDFill(ctx, hood, back ? PJT_C.robeHi : PJT_C.robe, null);
  ctx.save(); poly(ctx, hood); ctx.closePath(); ctx.clip();
  pjtDFill(ctx, [at(1.6, -1.6), at(1.6, -0.2), at(0.2, -0.4), at(-1.7, -0.2), at(-1.7, -1.6)], 'rgba(7,26,31,0.42)', null);
  ctx.strokeStyle = PJT_C.fold; ctx.lineWidth = 1.4 * s;
  for (const [a0, b0, a1, b1] of [[1.2, -0.8, 0.3, -1.1], [0.9, 0.1, -0.2, -0.6], [-0.7, 0.5, -1.3, -0.1]]) { ctx.beginPath(); ctx.moveTo(...at(a0, b0)); ctx.quadraticCurveTo(...at((a0 + a1) / 2 + 0.1, (b0 + b1) / 2), ...at(a1, b1)); ctx.stroke(); }
  if (back) {
    // de costas: a costura do capuz e o pano dobrado na nuca
    ctx.strokeStyle = 'rgba(7,26,31,0.85)'; ctx.lineWidth = 1.6; poly(ctx, [at(1.38, 0), at(0.2, -0.2), at(-1.2, -0.1)]); ctx.stroke();
  }
  ctx.restore();
  pjtDFill(ctx, hood, null, PJT_V_INK, 2.2);
  if (back) return;
  // o escuro de dentro do capuz e o rosto que a lanterna acende de baixo
  const open = PJT_D_OPEN.map(([a, b]) => at(a, b));
  pjtDFill(ctx, open, PJT_D_SHADOW, null);
  ctx.save(); poly(ctx, open); ctx.closePath(); ctx.clip();
  const face = [at(0.62, 0.72), at(0.56, 1.08), at(0.12, 1.12), at(-0.26, 1.04), at(-0.5, 0.86), at(-0.34, 0.54), at(0.22, 0.52)];
  const lo = at(-0.6, 0.9), hi = at(0.7, 0.7), g = ctx.createLinearGradient(lo[0], lo[1], hi[0], hi[1]);
  g.addColorStop(0, `rgba(215,170,134,${0.55 + lit * 0.45})`); g.addColorStop(0.55, PJT_C.skinShade); g.addColorStop(1, '#3c2a20');
  pjtDFill(ctx, face, g, null);
  // a maçã do rosto e a ruga do canto do olho
  ctx.strokeStyle = 'rgba(60,40,30,0.75)'; ctx.lineWidth = 1.1;
  poly(ctx, [at(0.12, 0.58), at(0.02, 0.86)]); ctx.stroke();
  poly(ctx, [at(0.34, 0.56), at(0.26, 0.64)]); ctx.stroke();
  ctx.restore();
  // a borda do capuz: o forro verde em volta do rosto
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const rim = [open[0], open[1], open[2], open[3], open[4]];
  ctx.strokeStyle = PJT_C.lining; ctx.lineWidth = 3.4 * s; poly(ctx, rim); ctx.stroke();
  ctx.strokeStyle = PJT_C.liningHi; ctx.lineWidth = 1; poly(ctx, rim); ctx.stroke();
  ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 1.2; poly(ctx, [open[0], open[1]]); ctx.stroke();
  // o olho no escuro: um brilho estreito; a sobrancelha branca e cerrada por cima
  const eye = at(0.36, 0.84);
  ctx.fillStyle = `rgba(241,230,200,${0.75 + lit * 0.25})`;
  ctx.beginPath(); ctx.ellipse(eye[0], eye[1], H.hr * 0.11, H.hr * 0.045, Math.atan2(H.ny, H.nx), 0, TAU); ctx.fill();
  ctx.fillStyle = PJT_V_INK; circle(ctx, eye[0] + H.nx * H.hr * 0.04, eye[1] + H.ny * H.hr * 0.04, H.hr * 0.04); ctx.fill();
  ctx.strokeStyle = PJT_C.beard; ctx.lineWidth = 3.2 * s; poly(ctx, [at(0.5, 0.58), at(0.56, 0.84), at(0.46, 1.06)]); ctx.stroke();
  ctx.strokeStyle = PJT_C.beardShade; ctx.lineWidth = 1; poly(ctx, [at(0.44, 0.62), at(0.5, 0.86)]); ctx.stroke();
  // o nariz anguloso: sai do escuro e passa da borda do capuz (a quina pega a luz)
  const nose = [at(0.5, 0.98), at(0.02, 1.44), at(-0.12, 1.2), at(-0.1, 1.04)];
  pjtDFill(ctx, nose, PJT_C.skin, PJT_V_INK, 1.6);
  ctx.strokeStyle = PJT_C.skinHi; ctx.lineWidth = 1.3; poly(ctx, [at(0.42, 1.04), at(0.06, 1.38)]); ctx.stroke();
  ctx.fillStyle = 'rgba(60,40,30,0.8)'; circle(ctx, at(-0.06, 1.18)[0], at(-0.06, 1.18)[1], 1.1 * s); ctx.fill();
  pjtDThread(ctx, [at(0.02, 1.44), at(-0.12, 1.2)], lit * 0.9, 1.4);
  pjtDThread(ctx, [hood[5], hood[6], hood[7], hood[8]], lit * 0.7);
}

// ---------- a barba: mechas marfim que saem do queixo, afinam e balançam (as de trás em sombra) ----------
function pjtDBeard(ctx, ex, S) {
  const s = S.R.s, lit = pjtDLit(ex);
  if (pjtVBack(S)) return;
  // cada mecha: afina até a ponta, com uma onda leve (a barba velha não cai reta)
  const locks = [];
  for (let i = ex.beard.length - 1; i >= 0; i--) {
    const R = ex.beard[i];
    if (!R.ready) continue;
    const pts = R.pts.map((p, k) => { const w = Math.sin(k * 1.7 + i) * 1.2 * s * (k / R.n); return [p[0] + w, p[1]]; });
    locks.push({ i, pts, rb: pjtDRibbon(pts, R.w * s, 0.4 * s, 1.8 * s) });
  }
  // a massa da barba: o contorno de tinta de todas por baixo, depois o marfim por cima (lê como uma barba só)
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const L of locks) { poly(ctx, L.rb.outline); ctx.closePath(); ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 3 * s; ctx.stroke(); }
  for (const L of locks) pjtDFill(ctx, L.rb.outline, L.i === 0 ? PJT_C.beard : L.i < 3 ? PJT_C.beard : PJT_C.beardShade, null);
  // os fios: a luz de um lado, a sombra do outro e o vão escuro entre as mechas
  for (const L of locks) {
    const { rb, pts, i } = L;
    ctx.strokeStyle = i === 0 ? '#fffaf0' : '#fbf4e2'; ctx.lineWidth = 0.9;
    poly(ctx, rb.L.slice(0, -1).map((p, k) => pjtVMix(p, pts[k], 0.35))); ctx.stroke();
    ctx.strokeStyle = 'rgba(140,124,92,0.75)'; ctx.lineWidth = 1;
    poly(ctx, rb.R.slice(0, -1).map((p, k) => pjtVMix(p, pts[k], 0.4))); ctx.stroke();
    if (i > 0) { ctx.strokeStyle = 'rgba(168,155,122,0.9)'; ctx.lineWidth = 1.2; poly(ctx, rb.L.slice(1, -1)); ctx.stroke(); }
  }
  const R0 = ex.beard[0];
  if (R0 && R0.ready) pjtDThread(ctx, pjtDRibbon(R0.pts, R0.w * s, 0.4 * s, 1.8 * s).L, lit * 0.9, 1.2);
  // o bigode: cai dos dois lados da boca, por cima das mechas
  const H = pjtVHeadFrame(S), m0 = pjtVAt(H, -0.3, 1.0), m1 = pjtVAt(H, -0.62, 1.16), m2 = pjtVAt(H, -0.66, 0.72);
  pjtDFill(ctx, [pjtVAt(H, -0.24, 0.72), m0, m1, pjtVAt(H, -0.5, 0.98), m2], PJT_C.beard, PJT_V_INK, 1.4);
}

// ---------- o cajado de cedro: nós, veio, a pegada enrolada em corda, a base gasta e o gancho com a argola ----------
function pjtDStaffCurve(S) {
  const raw = pjtVStaffPts(S);
  return raw.length > 2 && typeof catmullPts === 'function' ? catmullPts(raw, 3) : raw;
}
function pjtDStaffAt(pts, u) {
  const n = pts.length, acc = [0];
  for (let i = 1; i < n; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = acc[n - 1] || 1, t = clamp(u, 0, 1) * L;
  let i = 1;
  while (i < n - 1 && acc[i] < t) i++;
  const k = (t - acc[i - 1]) / ((acc[i] - acc[i - 1]) || 1), a = pts[i - 1], b = pts[i];
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
  return { p: [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], ux: dx / d, uy: dy / d, L };
}
function pjtDStaff(ctx, S, ex) {
  if (!pjtVFin(S.tip) || !pjtVFin(S.butt)) return;
  const s = S.R.s, pts = pjtDStaffCurve(S), hook = ex.hook, all = pts.concat(hook.crook.slice(1)), glow = ex.glow;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 9.4 * s; poly(ctx, all); ctx.stroke();
  ctx.strokeStyle = PJT_C.cedar; ctx.lineWidth = 6.6 * s; poly(ctx, all); ctx.stroke();
  // o lado da luz e o veio escuro (deslocados para os lados da curva)
  const off = (q, w) => q.map((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], d = pjtDSide(a, b, w); return [p[0] + d[0], p[1] + d[1]]; });
  ctx.strokeStyle = PJT_C.cedarHi; ctx.lineWidth = 1.3 * s; poly(ctx, off(all, -1.8 * s)); ctx.stroke();
  ctx.strokeStyle = PJT_C.cedarDeep; ctx.lineWidth = 1 * s; poly(ctx, off(pts, 1.6 * s)); ctx.stroke();
  // os nós do cedro
  for (const u of [0.16, 0.36, 0.53, 0.78]) {
    const q = pjtDStaffAt(pts, u);
    ctx.fillStyle = PJT_C.cedarDeep; ctx.beginPath(); ctx.ellipse(q.p[0], q.p[1], 5.2 * s, 3.4 * s, Math.atan2(q.uy, q.ux), 0, TAU); ctx.fill();
    ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = PJT_C.knot; circle(ctx, q.p[0] - q.uy * 1.2 * s, q.p[1] + q.ux * 1.2 * s, 1.3 * s); ctx.fill();
  }
  // a base gasta e escurecida
  const b0 = pjtDStaffAt(pts, 0), b1 = pjtDStaffAt(pts, 0.04);
  ctx.strokeStyle = PJT_C.cedarDeep; ctx.lineWidth = 7.2 * s; poly(ctx, [b0.p, b1.p]); ctx.stroke();
  // a pegada enrolada em corda (onde a mão da frente segura)
  const L = b0.L, g = clamp(S.P[PX.sg] * s / L, 0.1, 0.9);
  for (let k = -3; k <= 3; k++) {
    const q = pjtDStaffAt(pts, g + k * 3.2 * s / L), d = pjtDSide([0, 0], [q.ux, q.uy], 4.4 * s);
    ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 2.6 * s; poly(ctx, [[q.p[0] + d[0] - q.ux * 1.6 * s, q.p[1] + d[1] - q.uy * 1.6 * s], [q.p[0] - d[0] + q.ux * 1.6 * s, q.p[1] - d[1] + q.uy * 1.6 * s]]); ctx.stroke();
    ctx.strokeStyle = k % 2 ? PJT_C.rope : PJT_C.ropeDeep; ctx.lineWidth = 1.6 * s; ctx.stroke();
  }
  // o gancho: afina na ponta e leva a argola de latão onde a corrente pende
  const e = hook.end;
  ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 6.4 * s; poly(ctx, hook.crook.slice(2)); ctx.stroke();
  ctx.strokeStyle = PJT_C.cedar; ctx.lineWidth = 4.2 * s; poly(ctx, hook.crook.slice(2)); ctx.stroke();
  ctx.fillStyle = PJT_C.brass; circle(ctx, e[0], e[1], 3.2 * s); ctx.fill();
  ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 1.4; circle(ctx, e[0], e[1], 3.2 * s); ctx.stroke();
  ctx.fillStyle = PJT_C.brassHi; circle(ctx, e[0] - 1, e[1] - 1, 1 * s); ctx.fill();
  if (glow > 0.05) pjtDGlow(ctx, hook.crook[2], 30 * s, glow * 0.5);
}

// ---------- a corrente de latão: elos alternados (de frente e de lado) ao longo da física ----------
function pjtDChain(ctx, R, s) {
  if (!R.ready) return;
  const P = R.pts;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(15,22,26,0.85)'; ctx.lineWidth = 1.6 * s; poly(ctx, P); ctx.stroke();
  for (let i = 1; i < R.n; i++) {
    const a = P[i - 1], b = P[i], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let k = 0; k < 2; k++) {
      const m = pjtVMix(a, b, 0.25 + k * 0.5), face = (i * 2 + k) % 2 === 0;
      ctx.beginPath();
      ctx.ellipse(m[0], m[1], Math.max(0.6, len * 0.3), face ? 1.9 * s : 0.8 * s, ang, 0, TAU);
      ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = face ? 2.4 * s : 2 * s; ctx.stroke();
      ctx.strokeStyle = face ? PJT_C.chainHi : PJT_C.chain; ctx.lineWidth = face ? 1.2 * s : 1.3 * s; ctx.stroke();
    }
  }
}

// ---------- a lanterna de latão: argola, teto em pirâmide com a estrela de seis pontas, o prisma de seis faces com a
// chama, os aros e a base recortada do slot (sextavada no slot 0, dentada no slot 1). x, y = a argola de cima ----------
function pjtDStar(ctx, x, y, r0, r1, rot) {
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const a = rot + i * Math.PI / 6, r = i % 2 ? r0 : r1;
    if (i) ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); else ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
}
function pjtDLantern(ctx, x, y, rot, s, o) {
  const light = clamp(o.light, 0, 1.2), star = clamp(o.star, 0, 1), t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  // a argola e a alça
  ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 2.8; circle(ctx, 0, -0.4, 2.4); ctx.stroke();
  ctx.strokeStyle = PJT_C.brass; ctx.lineWidth = 1.4; circle(ctx, 0, -0.4, 2.4); ctx.stroke();
  // o teto em pirâmide
  pjtDFill(ctx, [[-2.2, 2], [2.2, 2], [9.6, 7], [-9.6, 7]], PJT_C.brass, PJT_V_INK, 1.5);
  pjtDFill(ctx, [[-2.2, 2], [-0.6, 2], [-4.4, 7], [-9.6, 7]], PJT_C.brassDeep, null);
  ctx.strokeStyle = PJT_C.brassHi; ctx.lineWidth = 0.8; poly(ctx, [[1.2, 2.4], [5.6, 6.6]]); ctx.stroke();
  // os aros e o prisma: a face do meio larga, as dos lados estreitas; vidro aceso por dentro
  pjtDFill(ctx, [[-10.6, 7], [10.6, 7], [10.6, 8.6], [-10.6, 8.6]], PJT_C.brassDeep, PJT_V_INK, 1.3);
  const glass = `rgba(255,241,196,${0.55 + light * 0.4})`, side = `rgba(255,214,140,${0.28 + light * 0.3})`;
  pjtDFill(ctx, [[-9.4, 8.6], [-4.6, 8.6], [-4.6, 19.2], [-9.4, 19.2]], side, null);
  pjtDFill(ctx, [[4.6, 8.6], [9.4, 8.6], [9.4, 19.2], [4.6, 19.2]], side, null);
  pjtDFill(ctx, [[-4.6, 8.6], [4.6, 8.6], [4.6, 19.2], [-4.6, 19.2]], glass, null);
  // a chama: tremula (só apresentação)
  const fl = 1 + Math.sin(t * 0.7) * 0.12 + Math.sin(t * 1.9) * 0.06, fx = Math.sin(t * 0.43) * 0.7;
  pjtDFill(ctx, [[fx, 11.2 - 3 * fl], [2.2, 15.4], [0, 17.4], [-2.2, 15.4]], `rgba(255,${170 + Math.round(light * 40)},70,${0.75 + light * 0.25})`, null);
  ctx.fillStyle = '#fffbe8'; circle(ctx, 0, 15.6, 1.1); ctx.fill();
  ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 1.4;
  for (const bx of [-9.4, -4.6, 4.6, 9.4]) { ctx.beginPath(); ctx.moveTo(bx, 8.6); ctx.lineTo(bx, 19.2); ctx.stroke(); }
  ctx.strokeStyle = PJT_C.brass; ctx.lineWidth = 0.9;
  for (const bx of [-4.6, 4.6]) { ctx.beginPath(); ctx.moveTo(bx + 0.6, 9); ctx.lineTo(bx + 0.6, 18.8); ctx.stroke(); }
  pjtDFill(ctx, [[-10.6, 19.2], [10.6, 19.2], [10.6, 21], [-10.6, 21]], PJT_C.brassDeep, PJT_V_INK, 1.3);
  // a base do slot
  const base = pjtVLanternBase(o.slot).map(([bx, by]) => [bx, 21 + by]);
  pjtDFill(ctx, base, PJT_C.brass, PJT_V_INK, 1.2);
  ctx.strokeStyle = PJT_C.brassHi; ctx.lineWidth = 0.7; poly(ctx, [[-8, 21.8], [8, 21.8]]); ctx.stroke();
  // a estrela do teto: recolhida (um sextavado de luz) ou aberta nas seis pontas, com seis raios
  const r1 = lerp(2.6, 6.8, star), sy = 3.8;
  pjtDStar(ctx, 0, sy, 2.4, r1, -Math.PI / 2);
  ctx.fillStyle = `rgba(255,236,170,${0.6 + light * 0.35})`; ctx.fill();
  ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 0.9; ctx.stroke();
  ctx.restore();
  // a luz por cima de tudo (aditiva, sem girar)
  const c = [x - Math.sin(rot) * 14 * s, y + Math.cos(rot) * 14 * s];
  pjtDGlow(ctx, c, (26 + light * 16) * s, 0.22 + light * 0.22);
  if (o.warn) pjtDGlow(ctx, c, 20 * s, 0.35, '255,120,80');
  if (star > 0.05) {
    const sp = [x + Math.sin(rot) * 3.8 * s, y - Math.cos(rot) * 3.8 * s];
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 3 + rot, L = (8 + 22 * star) * s;
      ctx.strokeStyle = `rgba(255,232,170,${0.55 * star})`; ctx.lineWidth = 2 * s;
      ctx.beginPath(); ctx.moveTo(sp[0] + Math.cos(a) * 5 * s, sp[1] + Math.sin(a) * 5 * s); ctx.lineTo(sp[0] + Math.cos(a) * L, sp[1] + Math.sin(a) * L); ctx.stroke();
    }
    ctx.restore();
    pjtDGlow(ctx, sp, (10 + 14 * star) * s, 0.4 * star, '255,240,190');
  }
}
// a lanterna da vista (onde a física a deixou)
function pjtDLanternOf(ctx, ex, s) {
  const L = ex.lantern;
  pjtDChain(ctx, ex.chain, s);
  pjtDLantern(ctx, L.x, L.y, L.rot, s, { light: ex.light, star: ex.star, slot: ex.slot, t: ex.t, warn: ex.warn && Math.sin(ex.t * 0.6) > 0 });
}

Object.assign(PJT_DEF.look, {
  attach: pjtLookAttach,
  // atrás do corpo: a aba de trás do manto
  drawBack(ctx, S, view) {
    const ex = view.extra;
    if (!ex || !ex.S) return;
    ctx.save(); ctx.globalAlpha = S.P[PX.vis];
    pjtDHem(ctx, ex.hem[1], S.R.s, true, 0);
    ctx.restore();
  },
  // o corpo: braço de trás, pernas, aba da frente, tronco, cinto, cabeça, barba e o cajado (o bo genérico fica escondido)
  drawBody(ctx, S, view) {
    const ex = view.extra;
    if (!ex || !ex.S) return;
    const s = S.R.s, fr = pjtVFrame(S), lit = pjtDLit(ex), two = S.P[PX.sbw] > 0.5;
    ctx.save(); ctx.globalAlpha = S.P[PX.vis];
    pjtDArm(ctx, S, S.sh, S.eB, S.hB, { back: true, swing: ex.sleeve[1].a, grip: two, lit });
    pjtDLeg(ctx, S, S.kB, S.fB, s, true);
    pjtDLeg(ctx, S, S.kF, S.fF, s, false);
    pjtDHem(ctx, ex.hem[0], s, false, lit);
    pjtDTorso(ctx, S, fr, ex);
    pjtDBelt(ctx, S, fr, ex);
    pjtDHead(ctx, S, ex);
    pjtDBeard(ctx, ex, S);
    pjtDStaff(ctx, S, ex);
    // a mão de trás no cedro (as duas mãos): os dedos fecham por cima do cajado
    if (two) pjtDHand(ctx, S.eB, S.hB, s, true, true);
    ctx.restore();
    view.pjtTip = S.tip; S.tip = null;
  },
  // na frente: o braço da frente com a mão no cajado, a corrente e a lanterna (no gancho, na mão ou em voo)
  drawFront(ctx, S, view) {
    if (view.pjtTip !== undefined) { S.tip = view.pjtTip; view.pjtTip = undefined; }
    const ex = view.extra;
    if (!ex || !ex.S) return;
    const s = S.R.s;
    ctx.save(); ctx.globalAlpha = S.P[PX.vis];
    pjtDArm(ctx, S, S.sh, S.eF, S.hF, { back: false, swing: ex.sleeve[0].a, grip: pjtVFin(S.tip), lit: pjtDLit(ex) });
    if (ex.lantern.on !== 'floor') pjtDLanternOf(ctx, ex, s);
    ctx.restore();
  },
});
