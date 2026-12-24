// Bento: desenho do corpo, do casaco, do chapéu e do remo. Barqueiro velho e enxuto do canal estreito: pele curtida de
// sol (#b9825c), cabelo e barba curta prateados presos num rabicho baixo, chapéu de palha de aba larga inclinado para a
// frente (fita vermelho-tijolo e cordão no queixo), casaco impermeável azul #145772 até o meio da coxa, encerado (riscos
// de brilho), gola alta, botões de madeira e cinto de corda; punhos laranja #ED793D dobrados; calças cor de lodo
// arregaçadas até a canela; pés descalços. O REMO: cabo de madeira clara #D7A366 com veio, a PÁ maciça recortada (duas
// meias-luas na base da pá e o sulco entalhado no meio, borda molhada que brilha) e, na outra ponta, o ANEL de ferragem
// escura #273E45 com a ponteira — as duas pontas se distinguem mesmo em silhueta. Duas cabaças de flutuação pendem de
// uma corda no cinto. Contorno de tinta #10161a e um contorno de silhueta mais grosso atrás de tudo (a 30% ele continua
// lendo como figura recortada). Aparelho físico em draw-bento-rig.js; perfil de movimento em draw-bento-motion.js; HUD
// em draw-bento-extra.js.
'use strict';

function bntDFill(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function bntDPerp(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// faixa afinada ao longo de uma polilinha (contorno pronto)
function bntDRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), q = bntDPerp(a, b, w / 2);
    L.push([pts[i][0] + q[0], pts[i][1] + q[1]]); R.push([pts[i][0] - q[0], pts[i][1] - q[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// o fio de luz por dentro do contorno (lê no palco escuro)
function bntDRim(ctx, pts, a = 0.45, w = 1.3, rgb = '214,240,250') {
  ctx.strokeStyle = `rgba(${rgb},${a})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  poly(ctx, pts); ctx.stroke();
}
const bntDUnit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L, L]; };

// ---------- pernas: calça cor de lodo arregaçada, canela e pé descalços ----------
function bntDLeg(ctx, S, knee, foot, back) {
  const s = S.R.s, hip = S.hip, f = Math.sign(S.face) || 1;
  const ank = bntVMix(knee, foot, 0.9), roll = bntVMix(knee, ank, 0.36), th = bntVMix(hip, knee, 0.5);
  const tone = back ? 0.72 : 1;
  // canela nua (por baixo da barra)
  const sh = bntDRibbon([roll, bntVMix(roll, ank, 0.5), ank], 15 * s, 12 * s, 1.2 * s);
  bntDFill(ctx, sh.outline, back ? BNT_C.skinDeep : BNT_C.skin, BNT_INK, 2);
  if (!back) bntDRim(ctx, sh.L.slice(0, 2), 0.3, 1.1, '255,226,196');
  // o pé descalço: calcanhar, peito do pé e dedos (no ar os dedos apontam um pouco para baixo)
  const air = foot[1] < -5, dn = air ? 0.45 : 0, fx = f * Math.cos(dn), fy = Math.sin(dn);
  const heel = [ank[0] - f * 4 * s, Math.min(ank[1] + 7 * s, foot[1] + 1)], toe = [ank[0] + fx * 21 * s, Math.min(ank[1] + 6 * s + fy * 14 * s, air ? 1e9 : foot[1] + 1)];
  const instep = [ank[0] + fx * 9 * s, ank[1] - 1 * s + fy * 4 * s];
  bntDFill(ctx, [[ank[0] - f * 6 * s, ank[1] - 3 * s], instep, [toe[0], toe[1] - 4 * s], toe, [heel[0] + f * 2 * s, heel[1]], heel], back ? BNT_C.skinDeep : BNT_C.skin, BNT_INK, 2);
  ctx.strokeStyle = 'rgba(16,22,26,0.55)'; ctx.lineWidth = 0.9;
  for (const k of [0.62, 0.8]) { const p = bntVMix(instep, toe, k); poly(ctx, [[p[0], p[1] - 1.5 * s], [p[0] + f * 1.5 * s, p[1] + 2.2 * s]]); ctx.stroke(); }
  // a coxa e a calça até a barra
  const rb = bntDRibbon([hip, th, knee, roll], 21 * s, 16 * s, 2 * s);
  bntDFill(ctx, rb.outline, mixHex(BNT_C.pantsDeep, BNT_C.pants, tone), BNT_INK, 2);
  ctx.strokeStyle = 'rgba(16,22,26,0.45)'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
  poly(ctx, [bntVMix(rb.R[1], rb.L[1], 0.35), bntVMix(rb.R[2], rb.L[2], 0.5), bntVMix(rb.R[3], rb.L[3], 0.35)]); ctx.stroke();
  // remendo no joelho da frente (lona mais clara, pespontos)
  if (!back) {
    const c = bntVMix(knee, roll, 0.1), q = bntDPerp(knee, roll, 1);
    ctx.save(); ctx.translate(c[0] + q[0] * f * 2 * s, c[1] + q[1] * f * 2 * s); ctx.rotate(Math.atan2(roll[1] - knee[1], roll[0] - knee[0])); ctx.scale(s, s);
    bntDFill(ctx, [[-7, -6], [7, -7], [8, 6], [-6, 7]], '#6f6b58', BNT_INK, 1.3);
    ctx.setLineDash([1.6, 1.8]); ctx.strokeStyle = '#a49a7a'; ctx.lineWidth = 0.9; poly(ctx, [[-5, -4], [5, -5], [6, 4], [-4, 5]]); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    bntDRim(ctx, rb.L.slice(0, 3), 0.28);
  }
  // a barra arregaçada: um rolo grosso, com a dobra
  const rl = bntDRibbon([bntVMix(knee, roll, 0.7), bntVMix(roll, ank, 0.12)], 19 * s, 18 * s);
  bntDFill(ctx, rl.outline, back ? '#4b493f' : '#79755f', BNT_INK, 1.8);
  ctx.strokeStyle = 'rgba(16,22,26,0.5)'; ctx.lineWidth = 1; poly(ctx, [bntVMix(rl.L[0], rl.L[1], 0.5), bntVMix(rl.R[0], rl.R[1], 0.5)]); ctx.stroke();
}

// ---------- braço: manga do casaco, punho laranja dobrado e a mão ----------
function bntDArm(ctx, S, e, h, back) {
  const s = S.R.s, sh = S.sh;
  const cuff0 = bntVMix(e, h, 0.58), cuff1 = bntVMix(e, h, 0.84);
  const sl = bntDRibbon([sh, bntVMix(sh, e, 0.55), e, cuff0], 17 * s, 14 * s, 1.5 * s);
  bntDFill(ctx, sl.outline, back ? BNT_C.coatDeep : BNT_C.coat, BNT_INK, 2);
  if (!back) {
    bntDRim(ctx, sl.L.slice(0, 3), 0.32, 1.2, '150,210,232');
    // a dobra do cotovelo (o encerado vinca)
    ctx.strokeStyle = 'rgba(6,30,42,0.6)'; ctx.lineWidth = 1.1; const q = bntDPerp(sh, e, 1);
    poly(ctx, [[e[0] + q[0] * 4 * s, e[1] + q[1] * 4 * s], [e[0] - q[0] * 1 * s, e[1] - q[1] * 1 * s]]); ctx.stroke();
  }
  // o punho laranja (dobrado duas vezes)
  const cf = bntDRibbon([cuff0, cuff1], 16 * s, 15 * s);
  bntDFill(ctx, cf.outline, back ? BNT_C.cuffDeep : BNT_C.cuff, BNT_INK, 1.8);
  ctx.strokeStyle = back ? 'rgba(70,30,10,0.6)' : 'rgba(120,50,15,0.7)'; ctx.lineWidth = 1;
  poly(ctx, [bntVMix(cf.L[0], cf.L[1], 0.5), bntVMix(cf.R[0], cf.R[1], 0.5)]); ctx.stroke();
  // o pulso e a mão (punho fechado no cabo, nó dos dedos marcado)
  const wr = bntDRibbon([cuff1, h], 10 * s, 11 * s);
  bntDFill(ctx, wr.outline, back ? BNT_C.skinDeep : BNT_C.skin, BNT_INK, 1.6);
  ctx.fillStyle = back ? BNT_C.skinDeep : BNT_C.skin; circle(ctx, h[0], h[1], 7.2 * s); ctx.fill();
  ctx.strokeStyle = BNT_INK; ctx.lineWidth = 1.8; ctx.stroke();
  const [ux, uy] = bntDUnit(e, h);
  ctx.strokeStyle = 'rgba(16,22,26,0.55)'; ctx.lineWidth = 1;
  poly(ctx, [[h[0] + ux * 3 * s - uy * 4 * s, h[1] + uy * 3 * s + ux * 4 * s], [h[0] + ux * 4.5 * s + uy * 3 * s, h[1] + uy * 4.5 * s - ux * 3 * s]]); ctx.stroke();
}

// ---------- o casaco impermeável ----------
function bntDCoatPts(S, fr) {
  const s = S.R.s, T = fr.T, w = bntVWaist(s), at = (a, b) => bntVAt(S, fr, a, b);
  return [at(T - 1 * s, -9 * s), at(T - 9 * s, -14 * s), at(T * 0.5, -14.5 * s), at(w, -13 * s), at(w, 13 * s), at(T * 0.52, 14.5 * s), at(T - 9 * s, 13.5 * s), at(T - 1 * s, 8 * s)];
}
function bntDSkirt(ctx, S, ex, which) {
  const F = ex.flaps[0], B = ex.flaps[1], s = S.R.s;
  const gap = clamp((Math.max(F.open, 0.12) - 0.22) * 0.8, 0, 0.55);
  const c = i => bntVMix(F.pts[i], B.pts[i], 0.5);
  const fl = which > 0 ? F : B, inner = [0, 1, 2, 3].map(i => bntVMix(c(i), fl.pts[i], gap));
  const pts = fl.pts.slice().concat(inner.slice().reverse());
  const turned = bntVTurned(S), front = which > 0 !== turned;
  bntDFill(ctx, pts, front ? BNT_C.coat : BNT_C.coatDeep, BNT_INK, 2);
  // a barra virada e o forro claro aparecendo quando a aba abre
  ctx.strokeStyle = front ? BNT_C.coatHi : '#174b62'; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round';
  poly(ctx, [bntVMix(fl.pts[3], inner[3], 0.05), bntVMix(fl.pts[3], inner[3], 0.95)]); ctx.stroke();
  if (gap > 0.05) { ctx.strokeStyle = `rgba(237,121,61,${0.8 * gap / 0.55})`; ctx.lineWidth = 2 * s; poly(ctx, inner); ctx.stroke(); }
  // o encerado: dois riscos de brilho ao longo da aba
  if (front) {
    ctx.strokeStyle = 'rgba(95,177,207,0.45)'; ctx.lineWidth = 1.3;
    for (const k of [0.3, 0.62]) { poly(ctx, [0, 1, 2].map(i => bntVMix(fl.pts[i + 1], inner[i + 1], k))); ctx.stroke(); }
  }
}
function bntDCoat(ctx, S, fr, ex) {
  const s = S.R.s, T = fr.T, w = bntVWaist(s), at = (a, b) => bntVAt(S, fr, a, b), turned = bntVTurned(S);
  const pts = bntDCoatPts(S, fr);
  bntDFill(ctx, pts, BNT_C.coat, BNT_INK, 2.2);
  // sombra das costas e brilho encerado do peito
  bntDFill(ctx, [pts[0], pts[1], pts[2], pts[3], at(w, -6 * s), at(T * 0.5, -7 * s), at(T - 6 * s, -5 * s)], 'rgba(6,30,42,0.35)', null);
  ctx.strokeStyle = 'rgba(95,177,207,0.5)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  poly(ctx, [at(T - 12 * s, 9 * s), at(T * 0.62, 11 * s), at(T * 0.35, 10 * s)]); ctx.stroke();
  poly(ctx, [at(T - 16 * s, 4 * s), at(T * 0.55, 6 * s)]); ctx.stroke();
  bntDRim(ctx, [pts[5], pts[6], pts[7]], 0.4, 1.2, '150,210,232');
  // a costura da frente e os botões de madeira (de costas, a costura do meio das costas)
  const edge = turned ? -1 : 1;
  ctx.strokeStyle = 'rgba(6,30,42,0.75)'; ctx.lineWidth = 1.2;
  poly(ctx, [at(T - 4 * s, edge * 10 * s), at(T * 0.5, edge * 11.5 * s), at(w, edge * 10.5 * s)]); ctx.stroke();
  if (!turned) for (const k of [0.78, 0.56, 0.34]) {
    const p = at(T * k, 9.5 * s);
    ctx.fillStyle = BNT_C.wood; ctx.strokeStyle = BNT_INK; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(p[0], p[1], 3.4 * s, 1.6 * s, Math.atan2(fr.uy, fr.ux) + Math.PI / 2, 0, TAU); ctx.fill(); ctx.stroke();
  }
  // a gola alta, de pé em volta do pescoço
  const g = [at(T + 2 * s, -8 * s), at(T + 7 * s, -6 * s), at(T + 8 * s, 4 * s), at(T + 2 * s, 9 * s), at(T - 5 * s, 9 * s), at(T - 5 * s, -9 * s)];
  bntDFill(ctx, g, BNT_C.coatDeep, BNT_INK, 1.8);
  bntDRim(ctx, [g[1], g[2]], 0.5, 1.2, '150,210,232');
  // o cinto de corda (torcida) com o nó do lado de trás, de onde pendem as cabaças
  const b0 = at(w + 3 * s, -13.5 * s), b1 = at(w + 3 * s, 13.5 * s);
  const bl = bntDRibbon([b0, b1], 5 * s, 5 * s);
  bntDFill(ctx, bl.outline, BNT_C.rope, BNT_INK, 1.5);
  ctx.strokeStyle = BNT_C.ropeDeep; ctx.lineWidth = 1;
  for (let k = 1; k < 8; k++) { const p = bntVMix(b0, b1, k / 8); poly(ctx, [[p[0] - fr.ux * 2.4 * s - fr.nx * 1.2 * s, p[1] - fr.uy * 2.4 * s - fr.ny * 1.2 * s], [p[0] + fr.ux * 2.4 * s + fr.nx * 1.2 * s, p[1] + fr.uy * 2.4 * s + fr.ny * 1.2 * s]]); ctx.stroke(); }
}

// ---------- a corda e as cabaças ----------
function bntDGourd(ctx, c, ang, s, k) {
  ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(ang - Math.PI / 2); ctx.scale(s * k, s * k);
  // duas bojudas (a de baixo maior), o gargalo amarrado e a tampa de cortiça
  const path = () => { ctx.beginPath(); ctx.moveTo(-2.4, -2); ctx.bezierCurveTo(-6.5, 1, -6, 6, -4, 7.5); ctx.bezierCurveTo(-11, 10, -11, 22, 0, 23.5); ctx.bezierCurveTo(11, 22, 11, 10, 4, 7.5); ctx.bezierCurveTo(6, 6, 6.5, 1, 2.4, -2); ctx.closePath(); };
  path(); ctx.fillStyle = BNT_C.gourd; ctx.fill(); ctx.strokeStyle = BNT_INK; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = 'rgba(80,50,15,0.35)'; ctx.beginPath(); ctx.ellipse(3, 16, 4.5, 6, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = BNT_C.gourdHi; ctx.lineWidth = 1.4; poly(ctx, [[-5.5, 12], [-6, 17], [-4, 20.5]]); ctx.stroke();
  ctx.strokeStyle = BNT_C.ropeDeep; ctx.lineWidth = 1.6; poly(ctx, [[-4, 7.2], [4, 7.2]]); ctx.stroke(); poly(ctx, [[-3, 5.6], [3, 5.6]]); ctx.stroke();
  bntDFill(ctx, [[-2, -2], [2, -2], [1.6, -5], [-1.6, -5]], '#8a6a4a', BNT_INK, 1.1);
  ctx.restore();
}
function bntDRope(ctx, S, ex) {
  const R = ex.rope, P = R.pts, s = S.R.s;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = BNT_INK; ctx.lineWidth = 4.2 * s; poly(ctx, P); ctx.stroke();
  ctx.strokeStyle = BNT_C.rope; ctx.lineWidth = 2.4 * s; ctx.stroke();
  ctx.strokeStyle = BNT_C.ropeDeep; ctx.lineWidth = 1; ctx.setLineDash([2, 3]); ctx.stroke(); ctx.setLineDash([]);
  const angAt = i => Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]);
  bntDGourd(ctx, P[3], angAt(3), s, 0.78);
  bntDGourd(ctx, P[R.n - 1], angAt(R.n - 1), s, 1);
  // o nó no cinto
  ctx.fillStyle = BNT_C.rope; circle(ctx, ex.knot[0], ex.knot[1], 3.6 * s); ctx.fill(); ctx.strokeStyle = BNT_INK; ctx.lineWidth = 1.4; ctx.stroke();
}

// ---------- cabeça: rosto curtido, barba e cabelo prateados ----------
function bntDHeadFrame(S) {
  const f = Math.sign(S.face) || 1, c = S.head;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const at = (a, b) => [c[0] + ux * a - uy * f * b, c[1] + uy * a + ux * f * b];
  return { f, c, ux, uy, at, ang: Math.atan2(uy, ux) };
}
function bntDHead(ctx, S, view, env) {
  const r = S.R.hr, s = S.R.s, H = bntDHeadFrame(S), at = H.at, F = view.extra && view.extra.F;
  const ko = F && (F.st === 'ko' || F.st === 'koDown'), hurt = view.hurt || 0;
  // o rabicho prateado (atrás, na nuca, preso por um cordão)
  const n0 = at(-0.2 * r, -0.78 * r), n1 = at(-0.65 * r, -1.25 * r), n2 = at(-0.95 * r, -1.2 * r);
  bntDFill(ctx, [at(0.1 * r, -0.95 * r), n1, n2, at(-0.55 * r, -0.7 * r)], BNT_C.hair, BNT_INK, 1.6);
  ctx.strokeStyle = BNT_C.band; ctx.lineWidth = 2.2 * s; poly(ctx, [bntVMix(n0, n1, 0.55), bntVMix(at(-0.4 * r, -0.82 * r), n1, 0.4)]); ctx.stroke();
  // o crânio e o rosto de perfil: testa, a sobrancelha funda, o nariz forte que sai do contorno, a boca e o queixo
  const face = [at(0.95 * r, 0.15 * r), at(0.75 * r, 0.7 * r), at(0.48 * r, 0.94 * r), at(0.34 * r, 0.96 * r), at(0.1 * r, 1.3 * r), at(-0.04 * r, 1.06 * r),
    at(-0.22 * r, 1.02 * r), at(-0.55 * r, 0.95 * r), at(-0.85 * r, 0.6 * r), at(-0.98 * r, 0.1 * r), at(-0.82 * r, -0.55 * r), at(-0.3 * r, -0.98 * r),
    at(0.35 * r, -0.95 * r), at(0.85 * r, -0.5 * r)];
  bntDFill(ctx, face, BNT_C.skin, BNT_INK, 2.2);
  // a sombra da face (o lado de baixo, curtido de sol) e o brilho da maçã do rosto
  bntDFill(ctx, [at(-0.1 * r, 0.2 * r), at(-0.15 * r, 0.85 * r), at(-0.55 * r, 0.92 * r), at(-0.85 * r, 0.58 * r), at(-0.92 * r, 0.15 * r)], BNT_C.skinDeep, null);
  ctx.fillStyle = 'rgba(217,164,124,0.9)'; ctx.beginPath(); const ch = at(0.12 * r, 0.62 * r); ctx.ellipse(ch[0], ch[1], 3.4 * s, 2.2 * s, H.ang, 0, TAU); ctx.fill();
  // o cabelo prateado cobrindo a parte de trás da cabeça
  bntDFill(ctx, [at(0.85 * r, -0.5 * r), at(0.35 * r, -0.95 * r), at(-0.3 * r, -0.98 * r), at(-0.82 * r, -0.55 * r), at(-0.7 * r, -0.05 * r), at(-0.2 * r, -0.35 * r), at(0.25 * r, -0.45 * r), at(0.6 * r, -0.2 * r)], BNT_C.hair, BNT_INK, 1.6);
  ctx.strokeStyle = BNT_C.hairDeep; ctx.lineWidth = 1;
  for (const k of [-0.6, -0.2, 0.2]) { poly(ctx, [at(0.3 * r, k * r - 0.5 * r), at(-0.5 * r, k * r - 0.25 * r)]); ctx.stroke(); }
  // a orelha
  bntDFill(ctx, [at(-0.05 * r, -0.42 * r), at(0.18 * r, -0.5 * r), at(0.22 * r, -0.25 * r), at(0.02 * r, -0.2 * r)], BNT_C.skinDeep, BNT_INK, 1.2);
  // a barba prata: costeleta, bigode caído sobre a boca e o queixo de pontas desiguais que passa da mandíbula
  const beard = [at(-0.02 * r, -0.12 * r), at(-0.12 * r, 0.42 * r), at(-0.08 * r, 0.82 * r), at(-0.14 * r, 1.06 * r), at(-0.3 * r, 1.12 * r), at(-0.46 * r, 1.04 * r),
    at(-0.62 * r, 1.0 * r), at(-0.88 * r, 0.92 * r), at(-1.1 * r, 0.82 * r), at(-1.0 * r, 0.66 * r), at(-1.18 * r, 0.5 * r), at(-1.02 * r, 0.32 * r), at(-1.08 * r, 0.1 * r),
    at(-0.86 * r, -0.08 * r), at(-0.6 * r, 0.3 * r), at(-0.36 * r, 0.2 * r)];
  bntDFill(ctx, beard, BNT_C.hair, BNT_INK, 1.5);
  ctx.strokeStyle = BNT_C.hairDeep; ctx.lineWidth = 1; ctx.lineCap = 'round';
  for (const [a0, b0, a1, b1] of [[-0.5, 0.5, -0.95, 0.62], [-0.45, 0.3, -0.9, 0.3], [-0.2, 0.55, -0.6, 0.78]]) { poly(ctx, [at(a0 * r, b0 * r), at(a1 * r, b1 * r)]); ctx.stroke(); }
  // a boca (só a linha que some no bigode) e a narina
  ctx.strokeStyle = BNT_INK; ctx.lineWidth = 1.3; poly(ctx, [at(-0.4 * r, 1.0 * r), at(-0.42 * r, 0.82 * r)]); ctx.stroke();
  ctx.fillStyle = BNT_C.skinDeep; ctx.beginPath(); const no = at(0.02 * r, 1.02 * r); ctx.ellipse(no[0], no[1], 2 * s, 1.3 * s, H.ang, 0, TAU); ctx.fill();
  // o olho apertado de quem lê a água, e a sobrancelha prateada grossa (cai quando apanha)
  const blink = env && env.frame ? (env.frame % 211) < 4 : false, eye = at(0.26 * r, 0.66 * r);
  ctx.strokeStyle = BNT_INK; ctx.lineWidth = 1.8 * s; ctx.lineCap = 'round';
  if (ko || blink) { poly(ctx, [at(0.27 * r, 0.48 * r), at(0.24 * r, 0.82 * r)]); ctx.stroke(); }
  else {
    ctx.fillStyle = '#f6efe4'; ctx.beginPath(); ctx.ellipse(eye[0], eye[1], 2.4 * s, 3.4 * s, H.ang, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1c2a30'; circle(ctx, eye[0] - H.uy * H.f * 1.2 * s, eye[1] + H.ux * H.f * 1.2 * s, 1.6 * s); ctx.fill();
    ctx.lineWidth = 1.2; poly(ctx, [at(0.36 * r, 0.5 * r), at(0.34 * r, 0.84 * r)]); ctx.stroke();
  }
  const brow = [at(0.5 * r - hurt * 0.1 * r, 0.44 * r), at(0.47 * r + hurt * 0.12 * r, 0.92 * r)];
  ctx.strokeStyle = BNT_INK; ctx.lineWidth = 4.6 * s; poly(ctx, brow); ctx.stroke();
  ctx.strokeStyle = BNT_C.hair; ctx.lineWidth = 2.8 * s; ctx.stroke();
}

// ---------- o chapéu de palha de aba larga ----------
function bntDHat(ctx, S, view) {
  const r = S.R.hr, s = S.R.s, H = bntDHeadFrame(S), ex = view.extra;
  const tilt = 0.16 + (ex ? ex.hat.a : 0);
  const ca = Math.cos(tilt * H.f), sa = Math.sin(tilt * H.f);
  // eixo do chapéu: o "para cima" da cabeça girado para a frente pela inclinação
  const ux = H.ux * ca - H.uy * sa, uy = H.uy * ca + H.ux * sa, nx = -uy * H.f, ny = ux * H.f;
  const o = [H.c[0] + ux * 0.62 * r - nx * 0.05 * r, H.c[1] + uy * 0.62 * r - ny * 0.05 * r];
  const at = (a, b) => [o[0] + ux * a + nx * b, o[1] + uy * a + ny * b];
  // a aba: lente larga, um pouco caída nas pontas
  const W = 1.75 * r;
  const brim = [at(-0.12 * r, -W), at(0.08 * r, -W * 0.6), at(0.16 * r, 0), at(0.08 * r, W * 0.6), at(-0.16 * r, W), at(-0.2 * r, W * 0.55), at(-0.12 * r, 0), at(-0.2 * r, -W * 0.55)];
  bntDFill(ctx, brim, BNT_C.straw, BNT_INK, 2.2);
  // o lado de baixo da aba (sombra) e a trama
  bntDFill(ctx, [brim[4], brim[5], brim[6], brim[7], brim[0], at(-0.06 * r, -W * 0.5), at(0.02 * r, 0), at(-0.06 * r, W * 0.5)], BNT_C.strawDeep, null);
  ctx.strokeStyle = 'rgba(122,90,40,0.75)'; ctx.lineWidth = 1;
  for (const k of [-0.75, -0.45, 0.45, 0.75]) { poly(ctx, [at(0.0, k * W), at(0.1 * r, k * W * 0.92)]); ctx.stroke(); }
  bntDRim(ctx, [brim[1], brim[2], brim[3]], 0.55, 1.2, '255,236,180');
  // a copa baixa
  const crown = [at(0.1 * r, -0.62 * r), at(0.55 * r, -0.5 * r), at(0.78 * r, -0.12 * r), at(0.8 * r, 0.2 * r), at(0.55 * r, 0.55 * r), at(0.1 * r, 0.62 * r)];
  bntDFill(ctx, crown, BNT_C.straw, BNT_INK, 2);
  ctx.strokeStyle = 'rgba(122,90,40,0.7)'; ctx.lineWidth = 1;
  for (const k of [0.32, 0.55]) { poly(ctx, [at(0.1 * r + k * 0.65 * r, -0.62 * r + k * 0.2 * r), at(0.1 * r + k * 0.68 * r, 0.62 * r - k * 0.2 * r)]); ctx.stroke(); }
  bntDRim(ctx, [crown[1], crown[2], crown[3]], 0.5, 1.2, '255,236,180');
  // a fita vermelho-tijolo
  bntDFill(ctx, [at(0.1 * r, -0.63 * r), at(0.3 * r, -0.6 * r), at(0.3 * r, 0.6 * r), at(0.1 * r, 0.63 * r)], BNT_C.band, BNT_INK, 1.4);
  // o cordão de couro: sai da aba por trás, desce pela nuca e passa por baixo da mandíbula (nunca cruza o rosto: de
  // longe um risco na bochecha lia como corte)
  const cord = [at(-0.1 * r, -0.55 * r), H.at(-0.5 * r, -0.86 * r), H.at(-0.9 * r, -0.62 * r), H.at(-1.04 * r, -0.2 * r)];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = BNT_INK; ctx.lineWidth = 2.6 * s; poly(ctx, cord); ctx.stroke();
  ctx.strokeStyle = BNT_C.ropeDeep; ctx.lineWidth = 1.3 * s; ctx.stroke();
}

// ---------- o remo (look.drawSpear): cabo, pá recortada molhada e o anel de ferragem ----------
const BNT_BLADE_L = 50, BNT_BLADE_W = 15;
function bntDOar(ctx, S, view) {
  if (!S.tip || !S.butt) return;
  const s = S.R.s, [ux, uy, L] = bntDUnit(S.butt, S.tip), nx = -uy, ny = ux, P = S.P;
  const at = (a, b) => [S.butt[0] + ux * a + nx * b, S.butt[1] + uy * a + ny * b];
  const bl = BNT_BLADE_L * s, bw = BNT_BLADE_W * s, neck = L - bl, glow = clamp(P[PX.glow] || 0, 0, 1);
  // o brilho de água em volta da pá (intro, supremo)
  if (glow > 0.05) {
    const c = at(L - bl * 0.45, 0);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], 60 * s * glow + 1);
    g.addColorStop(0, `rgba(190,235,250,${0.5 * glow})`); g.addColorStop(1, 'rgba(120,200,235,0)');
    ctx.fillStyle = g; circle(ctx, c[0], c[1], 60 * s * glow + 1); ctx.fill(); ctx.restore();
  }
  // o cabo: contorno, madeira e o veio
  ctx.lineCap = 'round';
  ctx.strokeStyle = BNT_INK; ctx.lineWidth = 7.4 * s; poly(ctx, [at(4 * s, 0), at(neck + 4 * s, 0)]); ctx.stroke();
  ctx.strokeStyle = BNT_C.wood; ctx.lineWidth = 4.6 * s; ctx.stroke();
  ctx.strokeStyle = BNT_C.woodHi; ctx.lineWidth = 1.2; poly(ctx, [at(8 * s, -1.2 * s), at(neck, -1.2 * s)]); ctx.stroke();
  ctx.strokeStyle = 'rgba(123,78,39,0.75)'; ctx.lineWidth = 0.9;
  for (const [a, b] of [[0.18, 0.34], [0.46, 0.6], [0.7, 0.8]]) { poly(ctx, [at(neck * a, 0.9 * s), at(neck * b, 0.6 * s)]); ctx.stroke(); }
  // a pá maciça: alarga do pescoço, ponta arredondada; duas meias-luas recortadas na base
  const blade = [at(neck - 2 * s, -2.6 * s), at(neck + 6 * s, -bw * 0.55), at(neck + bl * 0.45, -bw * 0.95), at(L - 6 * s, -bw * 0.85), at(L, -bw * 0.35), at(L + 0.5 * s, 0),
    at(L, bw * 0.35), at(L - 6 * s, bw * 0.85), at(neck + bl * 0.45, bw * 0.95), at(neck + 6 * s, bw * 0.55), at(neck - 2 * s, 2.6 * s)];
  bntDFill(ctx, blade, BNT_C.wood, BNT_INK, 2.4);
  // a parte molhada (metade de baixo da pá, mais escura e com brilho)
  bntDFill(ctx, [at(neck + bl * 0.3, 0), at(neck + bl * 0.45, bw * 0.95), at(L - 6 * s, bw * 0.85), at(L, bw * 0.35), at(L + 0.5 * s, 0)], 'rgba(120,80,40,0.45)', null);
  const wet = view.extra ? view.extra.wet : 0.5;
  ctx.strokeStyle = `rgba(234,247,251,${0.35 + 0.45 * wet})`; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  poly(ctx, [at(neck + bl * 0.5, bw * 0.7), at(L - 5 * s, bw * 0.62)]); ctx.stroke();
  ctx.fillStyle = `rgba(234,247,251,${0.5 + 0.4 * wet})`; circle(ctx, ...at(L - 9 * s, bw * 0.35), 1.4 * s); ctx.fill();
  // o sulco entalhado no meio e os dois recortes
  ctx.strokeStyle = 'rgba(80,48,20,0.8)'; ctx.lineWidth = 1.3; poly(ctx, [at(neck + 6 * s, 0), at(L - 8 * s, 0)]); ctx.stroke();
  for (const side of [-1, 1]) {
    const c = at(neck + bl * 0.2, side * bw * 0.78);
    ctx.fillStyle = BNT_INK; ctx.beginPath(); ctx.ellipse(c[0], c[1], 4.2 * s, 2.4 * s, Math.atan2(uy, ux), 0, TAU); ctx.fill();
  }
  bntDRim(ctx, [blade[1], blade[2], blade[3]], 0.45, 1.1, '255,236,200');
  // a ferragem do pescoço (duas cintas de ferro)
  for (const a of [neck - 6 * s, neck - 1 * s]) bntDFill(ctx, [at(a, -3.6 * s), at(a + 3 * s, -3.6 * s), at(a + 3 * s, 3.6 * s), at(a, 3.6 * s)], BNT_C.iron, BNT_INK, 1.2);
  // a ponteira e o anel de ferro na base
  bntDFill(ctx, [at(-1 * s, -3.4 * s), at(8 * s, -3.6 * s), at(8 * s, 3.6 * s), at(-1 * s, 3.4 * s)], BNT_C.iron, BNT_INK, 1.4);
  const rc = at(-4 * s, 0);
  ctx.strokeStyle = BNT_INK; ctx.lineWidth = 5.4 * s; circle(ctx, rc[0], rc[1], 6.2 * s); ctx.stroke();
  ctx.strokeStyle = BNT_C.iron; ctx.lineWidth = 3 * s; ctx.stroke();
  ctx.strokeStyle = BNT_C.ironHi; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(rc[0], rc[1], 6.2 * s, Math.atan2(uy, ux) + 2.2, Math.atan2(uy, ux) + 3.6); ctx.stroke();
}

// ---------- contorno de silhueta (atrás de tudo) ----------
const BNT_HALO_INK = 6, BNT_HALO_LIGHT = 11;
function bntDHaloPass(ctx, S, view, w, style) {
  const s = S.R.s, fr = bntVFrame(S), ex = view.extra;
  ctx.strokeStyle = style; ctx.fillStyle = style; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const bone = (pts, width) => { ctx.lineWidth = width + w; poly(ctx, pts); ctx.stroke(); };
  for (const [k, f] of [[S.kB, S.fB], [S.kF, S.fF]]) { bone([S.hip, k], 21 * s); bone([k, [f[0], Math.min(f[1], -1) - 6 * s]], 15 * s); }
  ctx.lineWidth = w; poly(ctx, bntDCoatPts(S, fr)); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (ex) for (const fl of ex.flaps) { ctx.lineWidth = 10 * s + w; poly(ctx, fl.pts); ctx.stroke(); }
  for (const [e, h] of [[S.eB, S.hB], [S.eF, S.hF]]) { bone([S.sh, e], 17 * s); bone([e, h], 14 * s); }
  ctx.lineWidth = w; ctx.beginPath(); ctx.arc(S.head[0], S.head[1], S.R.hr * 1.1, 0, TAU); ctx.fill(); ctx.stroke();
  // a aba do chapéu
  const H = bntDHeadFrame(S), t = 0.16 + (ex ? ex.hat.a : 0), ca = Math.cos(t * H.f), sa = Math.sin(t * H.f);
  const ux = H.ux * ca - H.uy * sa, uy = H.uy * ca + H.ux * sa, nx = -uy * H.f, ny = ux * H.f, r = S.R.hr, o = [H.c[0] + ux * 0.62 * r, H.c[1] + uy * 0.62 * r];
  ctx.lineWidth = 6 * s + w; poly(ctx, [[o[0] - nx * 1.75 * r, o[1] - ny * 1.75 * r], [o[0] + nx * 1.75 * r, o[1] + ny * 1.75 * r]]); ctx.stroke();
}
function bntDHalo(ctx, S, view, vis) {
  if (vis < 0.05) return;
  ctx.save(); ctx.globalAlpha *= vis;
  bntDHaloPass(ctx, S, view, BNT_HALO_LIGHT, 'rgba(214,240,250,0.32)');
  bntDHaloPass(ctx, S, view, BNT_HALO_INK, BNT_INK);
  ctx.restore();
}

// os pingos da pá e os anéis no chão
function bntDDrips(ctx, ex) {
  for (const d of ex.drips) {
    if (d.ring) {
      const k = 1 - d.life / 14;
      ctx.strokeStyle = `rgba(157,214,235,${0.6 * (1 - k)})`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(d.x, -1, 3 + k * 9, 1 + k * 2.4, 0, 0, TAU); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(157,214,235,0.85)'; ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r * 0.8, d.r * 1.3, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(234,247,251,0.9)'; circle(ctx, d.x - d.r * 0.25, d.y - d.r * 0.4, d.r * 0.35); ctx.fill();
    }
  }
}
// a mão de trás fecha por cima do cabo quando segura com as duas mãos (o remo passa entre a palma e os dedos)
function bntDBackGrip(ctx, S) {
  if (!S.tip || !S.butt || !(S.P[PX.sbw] > 0.5)) return;
  const s = S.R.s, [ux, uy] = bntDUnit(S.butt, S.tip), h = S.hB;
  const q = [h[0] - uy * 3.2 * s, h[1] + ux * 3.2 * s];
  bntDFill(ctx, [[q[0] - ux * 5 * s, q[1] - uy * 5 * s], [q[0] + ux * 5 * s, q[1] + uy * 5 * s], [h[0] + ux * 4 * s + uy * 1 * s, h[1] + uy * 4 * s - ux * 1 * s], [h[0] - ux * 4 * s + uy * 1 * s, h[1] - uy * 4 * s - ux * 1 * s]], BNT_C.skinDeep, BNT_INK, 1.4);
}

Object.assign(BNT_DEF.look, {
  attach: bntLookAttach,
  drawSpear: bntDOar,
  // atrás do corpo: o contorno de silhueta
  drawBack(ctx, S, view) {
    if (!view.extra) return;
    bntDHalo(ctx, S, view, S.P[PX.vis]);
  },
  // o corpo: braço de trás, pernas, casaco (abas e tronco), corda e cabaças, cabeça e chapéu
  drawBody(ctx, S, view, env) {
    const ex = view.extra, vis = S.P[PX.vis];
    if (!ex) return;
    const fr = bntVFrame(S);
    ctx.save(); ctx.globalAlpha = vis;
    bntDArm(ctx, S, S.eB, S.hB, true);
    bntDLeg(ctx, S, S.kB, S.fB, true);
    bntDLeg(ctx, S, S.kF, S.fF, false);
    bntDSkirt(ctx, S, ex, -1);
    bntDSkirt(ctx, S, ex, 1);
    bntDCoat(ctx, S, fr, ex);
    bntDRope(ctx, S, ex);
    const nb = bntVMix(S.neck, S.hip, 0.04), nt = bntVMix(S.neck, S.head, 0.55);
    ctx.lineCap = 'round'; ctx.strokeStyle = BNT_INK; ctx.lineWidth = 12 * S.R.s; poly(ctx, [nb, nt]); ctx.stroke();
    ctx.strokeStyle = BNT_C.skinDeep; ctx.lineWidth = 9 * S.R.s; ctx.stroke();
    bntDHead(ctx, S, view, env || {});
    bntDHat(ctx, S, view);
    ctx.restore();
  },
  // na frente do remo: os dedos da mão de trás, o braço da frente e os pingos
  drawFront(ctx, S, view) {
    const ex = view.extra, vis = S.P[PX.vis];
    if (!ex) return;
    ctx.save(); ctx.globalAlpha = vis;
    bntDBackGrip(ctx, S);
    bntDArm(ctx, S, S.eF, S.hF, false);
    bntDDrips(ctx, ex);
    ctx.restore();
  },
});
