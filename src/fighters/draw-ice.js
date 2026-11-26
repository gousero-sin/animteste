// Monge do Gelo (versão final, motor 4.5): desenho do corpo, da pá e o HUD. As peças penduradas (manto, faixa,
// orelheiras, cordões, pingentes, mala e hálito) ficam em draw-ice-extra.js; a física delas em draw-ice-rig.js.
// O velho do pátio do Templo Nevado: o mais baixo da Ordem, magro de nós e CORCUNDA de verdade. Túnica de lã crua
// marrom-iaque cruzada no peito, faixa branco-gelo com borda cobalto, mangas largas presas no antebraço por faixas,
// pernas enfaixadas e sandálias de palha. Cabeça: rosto limpo e enrugado, bochechas vermelhas de frio, sobrancelhas
// curtas brancas de geada, olhos estreitos; o GORRO ALTO de pele de iaque (cilindro escuro de topo achatado, borda de
// pele crua com geada). A PÁ DE NEVE: cabo de bambu com nós e punho em T, lâmina curva de madeira com borda de ferro,
// em 3/4, com os montes de neve dentro. A 30% lê-se: cilindro escuro no alto, corcunda e lâmina larga. Contorno de
// tinta em tudo e fio de luz azul-gelo no gorro, no manto e no cabo (lê em fundo claro e escuro).
'use strict';

const MGL_L = () => MGL_DEF.look.mgl;
function mglFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function mglSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
const mglMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// faixa afinada ao longo de uma polilinha; devolve os dois lados e o contorno
function mglRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = mglSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
function mglGlow(ctx, p, r, a, rgb = MGL_GLOW_RGB) {
  if (a < 0.02) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.15, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.55 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// pontinhos de geada com semente (sempre os mesmos no mesmo lugar)
function mglFrost(ctx, at, n, seed, a0, a1, b0, b1, r, alpha = 0.85) {
  const rr = rng(seed);
  ctx.fillStyle = `rgba(${MGL_SNOW_RGB},${alpha})`;
  for (let i = 0; i < n; i++) { const p = at(lerp(a0, a1, rr()), lerp(b0, b1, rr())); circle(ctx, p[0], p[1], r * (0.5 + rr() * 0.7)); ctx.fill(); }
}

// ---------- pernas: calça de lã até o joelho, canela enfaixada, sandália de palha ----------
function mglLeg(ctx, S, knee, foot, s, back, L) {
  const hip = S.hip, f = Math.sign(S.face) || 1;
  const th = mglMix(hip, knee, 0.5), cuff = mglMix(knee, foot, 0.12), ank = mglMix(knee, foot, 0.9);
  const rb = mglRibbon([hip, th, knee, cuff], 17 * s, 13 * s, 3 * s);
  mglFill(ctx, rb.outline, back ? L.robeShade : L.robe, MGL_INK, 1.7);
  if (!back) { ctx.strokeStyle = L.robeHi; ctx.lineWidth = 1.2; poly(ctx, rb.L.slice(1, 3)); ctx.stroke(); }
  // as faixas da canela: tiras cruzadas de linho cru, a ponta solta no tornozelo
  const wr = mglRibbon([cuff, mglMix(cuff, ank, 0.5), ank], 11 * s, 8.5 * s);
  mglFill(ctx, wr.outline, back ? L.furShade : L.wrap, MGL_INK, 1.4);
  ctx.strokeStyle = back ? 'rgba(18,14,11,0.45)' : 'rgba(120,104,84,0.85)'; ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const u0 = 0.12 + i * 0.22, u1 = u0 + 0.16, a = mglMix(wr.L[0], wr.L[2], u0), b = mglMix(wr.R[0], wr.R[2], u1);
    poly(ctx, [a, b]); ctx.stroke();
  }
  // o pé enfaixado e a sola de palha trançada com a tira
  const up = foot[1] < -4 ? clamp(Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2, -1.2, 1.2) : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  mglFill(ctx, [[-9, -1], [-8, 3], [19, 3], [22, 0], [18, -2]], back ? '#8f7a46' : L.straw, MGL_INK, 1.4);
  ctx.strokeStyle = 'rgba(18,14,11,0.35)'; ctx.lineWidth = 0.8;
  for (const x of [-4, 2, 8, 14]) { poly(ctx, [[x, -1], [x + 3, 3]]); ctx.stroke(); }
  mglFill(ctx, [[-7, -11], [-9, -2], [16, -2], [18, -6], [8, -10]], back ? L.furShade : L.wrap, MGL_INK, 1.4);
  ctx.strokeStyle = back ? '#6b5a32' : '#8f7a46'; ctx.lineWidth = 2;
  poly(ctx, [[2, -9], [10, -2]]); ctx.stroke(); poly(ctx, [[10, -9], [3, -2]]); ctx.stroke();
  ctx.restore();
}

// ---------- o tronco: túnica cruzada, corcunda, a faixa e o selo 冰 nas costas ----------
function mglTorso(ctx, S, T, L, ex) {
  const s = S.R.s, tw = S.R.tw * 1.08, ka = T.fa, Tl = T.T;
  const at = (a, b) => [S.hip[0] + T.ux * a + T.nx * b * ka, S.hip[1] + T.uy * a + T.ny * b * ka];
  // a corcunda: as costas sobem num arco alto entre as escápulas
  const body = [at(Tl * 1.02, -tw * 0.42), at(Tl * 0.9, -tw * 0.86), at(Tl * 0.66, -tw * 0.92), at(Tl * 0.36, -tw * 0.66), at(Tl * 0.1, -tw * 0.6),
    at(-6 * s, -tw * 0.66), at(-6 * s, tw * 0.62), at(Tl * 0.24, tw * 0.56), at(Tl * 0.6, tw * 0.6), at(Tl * 0.88, tw * 0.54), at(Tl * 1.02, tw * 0.3)];
  mglFill(ctx, body, L.robe, null);
  // a sombra das costas e o realce da lã por cima da corcunda
  mglFill(ctx, [at(Tl * 0.98, -tw * 0.5), at(Tl * 0.9, -tw * 0.86), at(Tl * 0.66, -tw * 0.92), at(Tl * 0.36, -tw * 0.66), at(Tl * 0.12, -tw * 0.6), at(Tl * 0.2, -tw * 0.3), at(Tl * 0.8, -tw * 0.44)], L.robeShade, null);
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  // fibras da lã crua (traços curtos, sempre os mesmos)
  const rr = rng(71);
  ctx.strokeStyle = 'rgba(84,72,59,0.55)'; ctx.lineWidth = 1;
  for (let i = 0; i < 14; i++) {
    const a = Tl * (0.08 + rr() * 0.9), b = tw * (rr() * 1.4 - 0.7), p = at(a, b), q = at(a - 5 * s, b + 1.5 * s);
    poly(ctx, [p, q]); ctx.stroke();
  }
  // o cruzado da túnica: a gola da Ordem desce do pescoço até a faixa, com a outra aba por baixo
  const c0 = at(Tl * 1.0, tw * 0.12), c1 = at(Tl * 0.36, tw * 0.62), c2 = at(Tl * 0.98, -tw * 0.18), c3 = at(Tl * 0.5, tw * 0.3);
  mglFill(ctx, [c0, at(Tl * 1.0, tw * 0.34), at(Tl * 0.62, tw * 0.62), c3], L.skinShade, null);
  ctx.lineCap = 'round';
  for (const [a, b, w, col] of [[c2, c3, 6.4 * s, MGL_INK], [c2, c3, 4.2 * s, L.robeHi], [c0, c1, 7 * s, MGL_INK], [c0, c1, 4.8 * s, L.robeHi]]) { ctx.strokeStyle = col; ctx.lineWidth = w; poly(ctx, [a, b]); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(18,14,11,0.5)'; ctx.lineWidth = 1; poly(ctx, [at(Tl * 0.95, tw * 0.2), at(Tl * 0.42, tw * 0.6)]); ctx.stroke();
  // o selo 冰 bordado nas costas (lê de lado, entre a corcunda e o ombro)
  const sp = at(Tl * 0.62, -tw * 0.5), ang = Math.atan2(T.uy, T.ux) + Math.PI / 2;
  ctx.save(); ctx.translate(sp[0], sp[1]); ctx.rotate(ang);
  ctx.font = `700 ${Math.round(15 * s)}px "Noto Serif SC", "Hiragino Mincho ProN", serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.globalAlpha = 0.75 * ka; ctx.fillStyle = L.sash; ctx.fillText('冰', 0, 0);
  ctx.globalAlpha = 0.55 * ka; ctx.strokeStyle = L.cobalt; ctx.lineWidth = 0.8; ctx.strokeText('冰', 0, 0);
  ctx.restore();
  ctx.restore();
  mglFill(ctx, body, null, MGL_INK, 2);
  // a faixa branco-gelo da cintura, com a borda cobalto e o nó na frente
  const band = [at(13 * s, -tw * 0.7), at(13 * s, tw * 0.66), at(-6 * s, tw * 0.64), at(-6 * s, -tw * 0.68)];
  mglFill(ctx, band, L.sash, MGL_INK, 1.6);
  ctx.strokeStyle = L.cobalt; ctx.lineWidth = 1.8 * s;
  poly(ctx, [at(10.5 * s, -tw * 0.68), at(10.5 * s, tw * 0.64)]); ctx.stroke(); poly(ctx, [at(-3.5 * s, -tw * 0.66), at(-3.5 * s, tw * 0.62)]); ctx.stroke();
  ctx.strokeStyle = 'rgba(159,230,255,0.6)'; ctx.lineWidth = 1; poly(ctx, [at(6 * s, -tw * 0.6), at(6 * s, tw * 0.56)]); ctx.stroke();
  const knot = at(4 * s, tw * 0.66);
  mglFill(ctx, [knot, at(-12 * s, tw * 0.9), at(-17 * s, tw * 0.76)], L.sash, MGL_INK, 1.2);
  ctx.fillStyle = L.sash; circle(ctx, knot[0], knot[1], 4 * s); ctx.fill();
  ctx.strokeStyle = MGL_INK; ctx.lineWidth = 1.3; circle(ctx, knot[0], knot[1], 4 * s); ctx.stroke();
  ctx.strokeStyle = L.cobalt; ctx.lineWidth = 1; circle(ctx, knot[0], knot[1], 2.2 * s); ctx.stroke();
}

// ---------- o manto curto nos ombros (a parte de cima; o pano que pende é draw-ice-extra.js) ----------
function mglYoke(ctx, S, T, L, ex) {
  const s = S.R.s, tw = S.R.tw * 1.08, ka = T.fa, Tl = T.T;
  const at = (a, b) => [S.hip[0] + T.ux * a + T.nx * b * ka, S.hip[1] + T.uy * a + T.ny * b * ka];
  // cobre ombros e corcunda; aberto em V na frente (o cruzado e a faixa ficam à mostra)
  const yoke = [at(Tl * 1.1, tw * 0.2), at(Tl * 1.08, -tw * 0.6), at(Tl * 0.92, -tw * 1.04), at(Tl * 0.6, -tw * 1.08), at(Tl * 0.5, -tw * 0.86),
    at(Tl * 0.66, -tw * 0.5), at(Tl * 0.74, -tw * 0.02), at(Tl * 0.7, tw * 0.3), at(Tl * 0.86, tw * 0.52), at(Tl * 1.0, tw * 0.46)];
  mglFill(ctx, yoke, L.cape, MGL_INK, 1.8);
  ctx.save(); poly(ctx, yoke); ctx.closePath(); ctx.clip();
  ctx.strokeStyle = 'rgba(18,14,11,0.4)'; ctx.lineWidth = 1.1;
  for (let i = 0; i < 5; i++) { poly(ctx, [at(Tl * (1.05 - i * 0.02), -tw * (0.9 - i * 0.28)), at(Tl * (0.58 + i * 0.03), -tw * (0.98 - i * 0.26))]); ctx.stroke(); }
  ctx.restore();
  // a borda de pele crua: o rolo de pele no pescoço e na beira do manto, com geada
  const rim = [at(Tl * 0.5, -tw * 0.86), at(Tl * 0.66, -tw * 0.5), at(Tl * 0.74, -tw * 0.02), at(Tl * 0.7, tw * 0.3), at(Tl * 0.86, tw * 0.52)];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = MGL_INK; ctx.lineWidth = 7 * s; poly(ctx, rim); ctx.stroke();
  ctx.strokeStyle = L.fur; ctx.lineWidth = 5 * s; poly(ctx, rim); ctx.stroke();
  const collar = [at(Tl * 1.0, tw * 0.46), at(Tl * 1.1, tw * 0.18), at(Tl * 1.12, -tw * 0.2), at(Tl * 1.08, -tw * 0.6)];
  ctx.strokeStyle = MGL_INK; ctx.lineWidth = 9 * s; poly(ctx, collar); ctx.stroke();
  ctx.strokeStyle = L.fur; ctx.lineWidth = 6.6 * s; poly(ctx, collar); ctx.stroke();
  ctx.strokeStyle = L.furShade; ctx.lineWidth = 1.2;
  for (let i = 0; i < 6; i++) { const p = mglMix(collar[Math.min(3, i >> 1)], collar[Math.min(3, (i >> 1) + 1)], (i % 2) * 0.5 + 0.25); poly(ctx, [[p[0] - 2 * s, p[1] - 2 * s], [p[0] + 1 * s, p[1] + 2 * s]]); ctx.stroke(); }
  mglFrost(ctx, at, 9, 13, Tl * 0.7, Tl * 1.1, -tw * 1.0, -tw * 0.3, 1.3 * s);
  // o fio de luz azul-gelo na beira de cima (lê a peça escura em fundo escuro)
  ctx.strokeStyle = `rgba(${MGL_ICE_RGB},0.6)`; ctx.lineWidth = 1.2;
  poly(ctx, [at(Tl * 1.1, -tw * 0.6), at(Tl * 0.94, -tw * 1.02), at(Tl * 0.62, -tw * 1.06)]); ctx.stroke();
  void ex;
}

// ---------- braço: manga larga presa no antebraço por uma faixa, a mão nodosa ----------
function mglArm(ctx, sh, el, hand, s, back, L) {
  const band = mglMix(el, hand, 0.34), cuff = mglMix(el, hand, 0.24);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // o antebraço magro (pele) da faixa até a mão
  ctx.strokeStyle = MGL_INK; ctx.lineWidth = 8.6 * s; poly(ctx, [band, hand]); ctx.stroke();
  ctx.strokeStyle = back ? L.skinShade : L.skin; ctx.lineWidth = 6 * s; poly(ctx, [band, hand]); ctx.stroke();
  // a manga: larga no cotovelo, fofa, franzida na faixa
  const mid = mglMix(sh, el, 0.6), bulge = mglSide(sh, el, 1);
  const rb = mglRibbon([sh, mid, el, cuff], 15 * s, 17 * s, 5 * s);
  void bulge;
  mglFill(ctx, rb.outline, back ? L.robeShade : L.robe, MGL_INK, 1.6);
  ctx.strokeStyle = back ? 'rgba(18,14,11,0.5)' : L.robeHi; ctx.lineWidth = 1.1;
  poly(ctx, [mglMix(rb.L[1], rb.R[1], 0.3), mglMix(rb.L[3], rb.R[3], 0.45)]); ctx.stroke();
  // a faixa que prende a manga
  const w = mglSide(cuff, band, 7.4 * s);
  mglFill(ctx, [[cuff[0] + w[0], cuff[1] + w[1]], [band[0] + w[0] * 0.8, band[1] + w[1] * 0.8], [band[0] - w[0] * 0.8, band[1] - w[1] * 0.8], [cuff[0] - w[0], cuff[1] - w[1]]], back ? L.furShade : L.wrap, MGL_INK, 1.3);
  ctx.strokeStyle = L.cobalt; ctx.lineWidth = 1.2; const bm = mglMix(cuff, band, 0.5);
  poly(ctx, [[bm[0] + w[0] * 0.9, bm[1] + w[1] * 0.9], [bm[0] - w[0] * 0.9, bm[1] - w[1] * 0.9]]); ctx.stroke();
  mglHand(ctx, el, hand, s, back, L);
}
// a mão fechada no cabo: punho nodoso com os nós dos dedos marcados
function mglHand(ctx, el, hand, s, back, L) {
  const ang = Math.atan2(hand[1] - el[1], hand[0] - el[0]);
  ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(ang);
  ctx.beginPath(); ctx.ellipse(1.5 * s, 0, 6.4 * s, 5.2 * s, 0, 0, TAU);
  ctx.fillStyle = back ? L.skinShade : L.skin; ctx.fill(); ctx.strokeStyle = MGL_INK; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(80,50,30,0.6)'; ctx.lineWidth = 0.9;
  for (const y of [-2.6, 0, 2.6]) { ctx.beginPath(); ctx.arc(5.5 * s, y * s, 1.3 * s, -1.2, 1.2); ctx.stroke(); }
  ctx.restore();
}

// ---------- a cabeça: rosto limpo e enrugado, bochechas de frio, sobrancelhas de geada ----------
function mglHead(ctx, S, ex, L) {
  const H = mglHeadFrame(S), hr = H.hr, c = H.c, s = S.R.s, at = H.at;
  // pescoço fino de velho, com o tendão
  ctx.lineCap = 'round';
  ctx.strokeStyle = MGL_INK; ctx.lineWidth = 9 * s; poly(ctx, [S.neck, mglMix(S.neck, c, 0.6)]); ctx.stroke();
  ctx.strokeStyle = L.skinShade; ctx.lineWidth = 6.4 * s; poly(ctx, [S.neck, mglMix(S.neck, c, 0.6)]); ctx.stroke();
  // o crânio: o queixo um pouco para a frente (cabeça de velho, maxilar marcado)
  const face = [at(0.62, -0.86), at(0.86, -0.2), at(0.8, 0.5), at(0.52, 0.92), at(0.06, 1.04), at(-0.3, 1.02), at(-0.6, 0.86), at(-0.86, 0.5), at(-0.92, -0.1), at(-0.62, -0.72), at(-0.1, -1.0)];
  mglFill(ctx, face, L.skin, MGL_INK, 2);
  // sombra da nuca e das têmporas
  mglFill(ctx, [at(0.62, -0.86), at(-0.1, -1.0), at(-0.62, -0.72), at(-0.92, -0.1), at(-0.5, -0.3), at(0.2, -0.5)], L.skinShade, null);
  // a orelha (sob a orelheira, só a borda)
  const ear = at(0.05, -0.45);
  ctx.fillStyle = L.skinShade; ctx.beginPath(); ctx.ellipse(ear[0], ear[1], 4 * s, 6 * s, Math.atan2(H.uy, H.ux), 0, TAU); ctx.fill();
  ctx.strokeStyle = MGL_INK; ctx.lineWidth = 1.1; ctx.stroke();
  // o nariz grande de velho
  mglFill(ctx, [at(0.18, 0.96), at(-0.12, 1.24), at(-0.28, 1.12), at(-0.28, 0.98)], L.skin, MGL_INK, 1.4);
  // bochecha vermelha de frio
  const ck = at(-0.3, 0.62);
  const g = ctx.createRadialGradient(ck[0], ck[1], 0, ck[0], ck[1], hr * 0.36);
  g.addColorStop(0, 'rgba(196,82,74,0.85)'); g.addColorStop(1, 'rgba(196,82,74,0)');
  ctx.fillStyle = g; circle(ctx, ck[0], ck[1], hr * 0.36); ctx.fill();
  ctx.fillStyle = '#d96a5e'; circle(ctx, at(-0.12, 1.12)[0], at(-0.12, 1.12)[1], 1.6 * s); ctx.fill();
  // o olho estreito (um risco com a pálpebra caída) e os pés de galinha
  const eye = at(0.1, 0.64);
  ctx.strokeStyle = MGL_INK; ctx.lineWidth = 1.8 * s;
  poly(ctx, [[eye[0] - H.nx * 3 * s, eye[1] - H.ny * 3 * s], [eye[0] + H.nx * 4.2 * s - H.ux * 0.6 * s, eye[1] + H.ny * 4.2 * s - H.uy * 0.6 * s]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(70,40,24,0.75)'; ctx.lineWidth = 0.9;
  for (const k of [-1, 0, 1]) poly(ctx, [at(0.1 + k * 0.08, 0.36), at(0.12 + k * 0.14, 0.2)]), ctx.stroke();
  // sobrancelha curta, branca de geada, com contorno fino (logo abaixo da pele do gorro)
  const b0 = at(0.3, 0.46), b1 = at(0.3, 0.84);
  ctx.strokeStyle = MGL_INK; ctx.lineWidth = 3.4 * s; poly(ctx, [b0, b1]); ctx.stroke();
  ctx.strokeStyle = L.brow; ctx.lineWidth = 2 * s; poly(ctx, [b0, b1]); ctx.stroke();
  // o sulco fundo do rosto (do nariz ao canto da boca) e a boca fina, caída nos cantos
  ctx.strokeStyle = 'rgba(70,40,24,0.8)'; ctx.lineWidth = 1.1;
  { ctx.beginPath(); const p = at(-0.1, 0.92), q = at(-0.58, 0.74), m = at(-0.36, 0.94); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(m[0], m[1], q[0], q[1]); ctx.stroke(); }
  ctx.strokeStyle = MGL_INK; ctx.lineWidth = 1.5; poly(ctx, [at(-0.5, 0.92), at(-0.46, 0.66), at(-0.56, 0.56)]); ctx.stroke();
  ctx.strokeStyle = 'rgba(70,40,24,0.7)'; ctx.lineWidth = 1; poly(ctx, [at(-0.18, 0.86), at(-0.42, 0.74)]); ctx.stroke();
  // a cara vira com o golpe: o hálito escapa forte no impacto
  void ex;
}

// ---------- o gorro alto de pele de iaque ----------
function mglHat(ctx, S, ex, L) {
  const H = mglHeadFrame(S), s = S.R.s, at = H.at, hr = H.hr, g = ex ? ex.gorro : { x: 0, y: 0 };
  const top = 0.6 + 34 * s / hr;
  // o topo segue a mola do gorro (pula ao apanhar, assenta no pouso); a base fica na cabeça
  const T = (a, b) => { const p = at(a, b), k = clamp((a - 0.6) / (top - 0.6), 0, 1); return [p[0] + g.x * k, p[1] + g.y * k]; };
  const body = [T(0.62, -1.08), T(top, -1.0), T(top + 0.06, -0.5), T(top + 0.08, 0.3), T(top, 0.98), T(0.62, 1.06)];
  mglFill(ctx, body, L.hat, MGL_INK, 2.2);
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  // o pelo: mechas verticais, mais claras do lado da luz
  const rr = rng(97);
  for (let i = 0; i < 16; i++) {
    const b = -1 + rr() * 2, a0 = 0.7 + rr() * (top - 1.0), p = T(a0, b), q = T(a0 + 0.5 + rr() * 0.4, b + (rr() - 0.5) * 0.1);
    ctx.strokeStyle = i % 3 ? 'rgba(64,54,44,0.9)' : 'rgba(18,14,11,0.6)'; ctx.lineWidth = (1 + rr()) * s; poly(ctx, [p, q]); ctx.stroke();
  }
  mglFill(ctx, [T(0.62, 0.55), T(top, 0.5), T(top, 0.98), T(0.62, 1.06)], 'rgba(64,54,44,0.55)', null);
  ctx.restore();
  // o topo achatado (a tampa, vista um pouco de cima) com a geada
  const tc = T(top + 0.04, 0), tr = Math.hypot(T(top, 1)[0] - T(top, -1)[0], T(top, 1)[1] - T(top, -1)[1]) / 2;
  ctx.save(); ctx.translate(tc[0], tc[1]); ctx.rotate(Math.atan2(H.ny, H.nx));
  ctx.beginPath(); ctx.ellipse(0, 0, tr, 4.2 * s, 0, 0, TAU); ctx.fillStyle = L.hatHi; ctx.fill(); ctx.strokeStyle = MGL_INK; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = `rgba(${MGL_SNOW_RGB},0.9)`; ctx.beginPath(); ctx.ellipse(-tr * 0.2, -0.6 * s, tr * 0.55, 2.2 * s, 0, 0, TAU); ctx.fill();
  ctx.restore();
  // o fio de luz azul-gelo na quina do topo e no lado de trás
  ctx.strokeStyle = `rgba(${MGL_ICE_RGB},0.75)`; ctx.lineWidth = 1.3;
  poly(ctx, [T(top - 0.1, -1.0), T(top + 0.05, -0.5), T(top + 0.08, 0.3)]); ctx.stroke();
  // a borda de pele crua (fofa, recortada) com a geada
  const rim = [T(0.4, -1.24), T(0.9, -1.24), T(0.96, -0.4), T(0.98, 0.4), T(0.9, 1.22), T(0.4, 1.2), T(0.36, 0.4), T(0.44, -0.4)];
  mglFill(ctx, rim, L.fur, MGL_INK, 2);
  ctx.strokeStyle = L.furShade; ctx.lineWidth = 1.2;
  for (let i = 0; i < 8; i++) { const b = -1.1 + i * 0.32; poly(ctx, [T(0.5, b), T(0.82, b + 0.08)]); ctx.stroke(); }
  mglFrost(ctx, T, 10, 23, 0.5, 0.95, -1.15, 1.15, 1.4 * s, 0.95);
  void hr;
}

// ---------- a pá de neve: bambu com nós, punho em T, lâmina curva com borda de ferro e a neve dentro ----------
function mglDrawPa(ctx, S, view) {
  if (!S.tip || !S.butt) return;
  const L = MGL_L(), B = mglBladeFrame(S), s = B.s, ex = view && view.extra, vis = S.P[PX.vis];
  const n = ex ? ex.montes.filter(m => m.on > 0.5).length : 2;
  // a lâmina cheia pesa: a borda cai 4 u por monte (só no desenho)
  const droop = [0, 4 * n * s], D = (p, k) => [p[0] + droop[0] * k, p[1] + droop[1] * k];
  ctx.save(); ctx.globalAlpha = vis; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const shaftEnd = [B.base[0] + B.ux * 6 * s, B.base[1] + B.uy * 6 * s];
  // o cabo: tinta, bambu, o realce e os nós
  ctx.strokeStyle = MGL_INK; ctx.lineWidth = 7.6 * s; poly(ctx, [S.butt, shaftEnd]); ctx.stroke();
  ctx.strokeStyle = L.shaft; ctx.lineWidth = 5.2 * s; poly(ctx, [S.butt, shaftEnd]); ctx.stroke();
  const hi = mglSide(S.butt, shaftEnd, 1.3 * s);
  ctx.strokeStyle = L.shaftHi; ctx.lineWidth = 1.4 * s; poly(ctx, [[S.butt[0] + hi[0], S.butt[1] + hi[1]], [shaftEnd[0] + hi[0], shaftEnd[1] + hi[1]]]); ctx.stroke();
  const len = Math.hypot(shaftEnd[0] - S.butt[0], shaftEnd[1] - S.butt[1]), nw = mglSide(S.butt, shaftEnd, 3.4 * s);
  ctx.strokeStyle = MGL_INK; ctx.lineWidth = 1.5;
  for (let d = 22 * s; d < len - 6 * s; d += 22 * s) { const p = [S.butt[0] + B.ux * d, S.butt[1] + B.uy * d]; poly(ctx, [[p[0] + nw[0], p[1] + nw[1]], [p[0] - nw[0], p[1] - nw[1]]]); ctx.stroke(); }
  // o fio de luz azul-gelo do outro lado do cabo
  ctx.strokeStyle = `rgba(${MGL_ICE_RGB},0.55)`; ctx.lineWidth = 1; poly(ctx, [[S.butt[0] - hi[0] * 1.4, S.butt[1] - hi[1] * 1.4], [shaftEnd[0] - hi[0] * 1.4, shaftEnd[1] - hi[1] * 1.4]]); ctx.stroke();
  // o punho em T
  const tw = [B.nx * 9 * s, B.ny * 9 * s], tb = [S.butt[0] - B.ux * 1 * s, S.butt[1] - B.uy * 1 * s];
  const Tg = [[tb[0] - tw[0], tb[1] - tw[1]], [tb[0] + tw[0], tb[1] + tw[1]]];
  ctx.strokeStyle = MGL_INK; ctx.lineWidth = 7.4 * s; poly(ctx, Tg); ctx.stroke();
  ctx.strokeStyle = L.shaft; ctx.lineWidth = 5 * s; poly(ctx, Tg); ctx.stroke();
  ctx.strokeStyle = L.shaftHi; ctx.lineWidth = 1.2 * s; poly(ctx, Tg); ctx.stroke();
  mglDrawBlade(ctx, B, D, L, s, ex);
  // a mão de trás por cima do cabo (a pegada de duas mãos lê de longe)
  if (S.P[PX.sbw] > 0.5 && S.hB) mglHand(ctx, S.eB, S.hB, s, true, L);
  if (ex && ex.heat > 0.3) mglGlow(ctx, D(S.tip, 0.7), 26 + ex.heat * 14, ex.heat * 0.6);
  ctx.restore();
}
// a lâmina em 3/4: placa de madeira curva (a largura na diagonal que sai da tela), a espessura escura por baixo, as
// bordas que sobem dos lados (a concha), a borda de ferro, a luva no encaixe e a neve por cima
function mglDrawBlade(ctx, B, D, L, s, ex) {
  const hb = 22 * s, he = 29 * s, W = (u, k) => [B.wx * k, B.wy * k];
  const P = (u, k) => { const w = W(u, k); return D([B.base[0] + B.ux * B.deep * u + w[0], B.base[1] + B.uy * B.deep * u + w[1]], u); };
  const half = u => lerp(hb, he, u);
  const plate = [P(0, -hb), P(0.5, -half(0.5)), P(1, -he), P(1, he), P(0.5, half(0.5)), P(0, hb)];
  // a espessura: a placa repetida um pouco abaixo, escura
  const th = [B.nx * 3 * s * B.f, Math.abs(B.ny) * 0 + 3 * s];
  mglFill(ctx, plate.map(p => [p[0] + th[0] * 0.3, p[1] + th[1]]), '#2b2016', MGL_INK, 2);
  mglFill(ctx, plate, L.blade, MGL_INK, 2.2);
  // a concha: o miolo mais claro e as duas bordas que sobem
  const inner = [P(0.08, -hb * 0.78), P(0.5, -half(0.5) * 0.82), P(0.93, -he * 0.84), P(0.93, he * 0.84), P(0.5, half(0.5) * 0.82), P(0.08, hb * 0.78)];
  mglFill(ctx, inner, L.bladeHi, null);
  ctx.strokeStyle = 'rgba(18,14,11,0.35)'; ctx.lineWidth = 0.9;
  for (const k of [-0.45, 0, 0.45]) { poly(ctx, [P(0.1, hb * k), P(0.9, he * k)]); ctx.stroke(); }
  ctx.lineCap = 'round';
  for (const sd of [-1, 1]) {
    const r = [P(0, hb * sd), P(0.5, half(0.5) * sd), P(1, he * sd)];
    ctx.strokeStyle = MGL_INK; ctx.lineWidth = 4.4 * s; poly(ctx, r); ctx.stroke();
    ctx.strokeStyle = sd > 0 ? L.bladeHi : '#3a2c1e'; ctx.lineWidth = 2.4 * s; poly(ctx, r); ctx.stroke();
  }
  // a borda de ferro, na largura inteira da ponta
  const e0 = P(1, -he * 1.02), e1 = P(1, he * 1.02);
  ctx.strokeStyle = MGL_INK; ctx.lineWidth = 6 * s; poly(ctx, [e0, e1]); ctx.stroke();
  ctx.strokeStyle = L.iron; ctx.lineWidth = 3.8 * s; poly(ctx, [e0, e1]); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.1; poly(ctx, [mglMix(e0, e1, 0.15), mglMix(e0, e1, 0.6)]); ctx.stroke();
  // a luva de ferro no encaixe do cabo, com dois rebites
  const s0 = P(-0.12, -hb * 0.22), s1 = P(0.14, -hb * 0.34), s2 = P(0.14, hb * 0.34), s3 = P(-0.12, hb * 0.22);
  mglFill(ctx, [s0, s1, s2, s3], '#6d7680', MGL_INK, 1.4);
  ctx.fillStyle = '#c9d2da'; for (const p of [mglMix(s0, s2, 0.35), mglMix(s1, s3, 0.65)]) { circle(ctx, p[0], p[1], 1.2 * s); ctx.fill(); }
  // a neve: montes socados dentro da concha (a mola da física os faz escorregar)
  const montes = ex ? ex.montes : [0, 1, 2].map(i => ({ i, x: 0, on: i < 2 ? 1 : 0, u0: 0.3 + i * 0.24 }));
  for (const m of montes) {
    if (m.on < 0.03) continue;
    const p = D(mglMontePos(B, m, s), clamp(m.u0 + m.x, 0, 1)), r = (9 + m.i) * s * m.on;
    ctx.beginPath(); ctx.ellipse(p[0], p[1] - r * 0.3, r * 1.15, r * 0.82, 0, 0, TAU);
    ctx.fillStyle = L.snow; ctx.fill(); ctx.strokeStyle = 'rgba(42,74,102,0.95)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = 'rgba(159,230,255,0.5)'; ctx.beginPath(); ctx.ellipse(p[0] + 2 * s, p[1] + r * 0.1, r * 0.75, r * 0.32, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffffff'; circle(ctx, p[0] - r * 0.35, p[1] - r * 0.65, r * 0.24); ctx.fill();
  }
}

// ---------- HUD: a lâmina com três montes e, com o rival no Bloco, o cubinho com as rachas ----------
const MGL_HUD = { shatter: [-999, -999] };
function mglHudBlade(ctx, x, y, K, dir, neve) {
  ctx.save(); ctx.translate(x, y); ctx.scale(K * dir, K);
  mglFill(ctx, [[-14, -6], [12, -8], [16, 0], [12, 8], [-14, 6]], '#4b3a28', MGL_INK, 1.2);
  ctx.strokeStyle = '#9aa4ad'; ctx.lineWidth = 2; poly(ctx, [[13, -8], [17, 0], [13, 8]]); ctx.stroke();
  ctx.strokeStyle = '#6a6238'; ctx.lineWidth = 2.4; poly(ctx, [[-14, 0], [-26, 0]]); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const k = clamp(neve / 30 - i, 0, 1);
    ctx.fillStyle = 'rgba(242,248,252,0.18)'; circle(ctx, -8 + i * 8, 0, 3.6); ctx.fill();
    if (k > 0.02) { ctx.fillStyle = k >= 1 ? '#f2f8fc' : `rgba(242,248,252,${0.35 + 0.4 * k})`; circle(ctx, -8 + i * 8, 0, 3.6 * (k >= 1 ? 1 : 0.55 + 0.45 * k)); ctx.fill(); }
    if (k >= 1) { ctx.strokeStyle = 'rgba(70,110,140,0.9)'; ctx.lineWidth = 0.8; circle(ctx, -8 + i * 8, 0, 3.6); ctx.stroke(); }
  }
  ctx.restore();
}
function mglHudCube(ctx, x, y, K, rachas, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(K, K);
  mglFill(ctx, [[-7, -4], [0, -8], [7, -4], [7, 5], [0, 9], [-7, 5]], 'rgba(159,230,255,0.85)', MGL_INK, 1.2);
  mglFill(ctx, [[-7, -4], [0, -8], [7, -4], [0, 0]], 'rgba(234,246,255,0.95)', null);
  ctx.strokeStyle = MGL_INK; ctx.lineWidth = 0.8; poly(ctx, [[0, 0], [0, 9]]); ctx.stroke(); poly(ctx, [[-7, -4], [0, 0], [7, -4]]); ctx.stroke();
  const cracks = [[[-5, -2], [-2, 2], [-4, 6]], [[3, -5], [4, 0], [2, 4]], [[5, 1], [1, 5], [-1, 8]]];
  ctx.strokeStyle = rachas >= 2 ? `rgba(255,${120 + 60 * Math.sin(t * 0.4)},90,1)` : '#2f6fd0'; ctx.lineWidth = 1.3;
  for (let i = 0; i < rachas && i < 3; i++) { poly(ctx, cracks[i]); ctx.stroke(); }
  ctx.restore();
}
function mglHudLabel(M, F) {
  if (F.mglNeve === undefined || !M) return null;
  const O = M.fighters[1 - F.slot];
  if (M.frame - MGL_HUD.shatter[F.slot] < 50) return { text: 'ESTILHAÇO', color: '#ffffff' };
  if (O && O.mglBloco) return { text: 'BLOCO', color: '#9fe6ff' };
  if (O && O.mglDegeloT > 0) return { text: 'DEGELO', color: '#cfe9f5' };
  return { text: 'NEVE ' + Math.floor(F.mglNeve / 30), color: F.mglNeve >= 30 ? '#f2f8fc' : '#9c917e' };
}
function mglHudDraw(ctx, M, F, B) {
  if (F.mglNeve === undefined) return;
  const K = B.K, left = B.side === 0, O = M && M.fighters ? M.fighters[1 - F.slot] : null;
  const ix = left ? B.x + 30 * K : B.x + B.w - 30 * K, iy = B.y + B.h + 13 * K;
  ctx.fillStyle = 'rgba(0,0,0,0.78)';
  ctx.fillRect(left ? ix - 30 * K : ix - 30 * K, iy - 11 * K, 60 * K + (O && O.mglBloco ? 22 * K : 0) * (left ? 1 : 1), 22 * K);
  mglHudBlade(ctx, ix, iy, K, left ? 1 : -1, F.mglNeve);
  if (O && O.mglBloco) mglHudCube(ctx, left ? ix + 40 * K : ix - 40 * K, iy, K, O.mglRachas || 0, M.frame);
}

Object.assign(MGL_DEF.look, {
  attach: mglAttach,
  hudLabel: mglHudLabel,
  hudDraw: mglHudDraw,
  drawSpear: mglDrawPa,
  // atrás do corpo: o manto que pende, a faixa, a orelheira e o cordão de trás e a mala de trás
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, L = MGL_L();
    ctx.save(); ctx.globalAlpha = vis;
    mglDrawMantle(ctx, view, S, L, s);
    mglDrawSkirt(ctx, view, S, L, s);
    mglDrawSashTail(ctx, view, S, L, s);
    mglDrawEarflap(ctx, view, S, ex, L, s, true);
    mglDrawCord(ctx, ex && ex.cordB, L, s);
    mglDrawMala(ctx, ex, S, L, s, true);
    ctx.restore();
  },
  // o corpo: braço e perna de trás, tronco, perna da frente, manto nos ombros, cabeça, gorro, orelheira e pingentes
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, L = MGL_L(), T = mglTorsoFrame(S);
    ctx.save(); ctx.globalAlpha = vis;
    mglArm(ctx, S.sh, S.eB, S.hB, s, true, L);
    mglLeg(ctx, S, S.kB, S.fB, s, true, L);
    mglTorso(ctx, S, T, L, ex);
    mglLeg(ctx, S, S.kF, S.fF, s, false, L);
    mglYoke(ctx, S, T, L, ex);
    mglDrawMala(ctx, ex, S, L, s, false);
    // a orelheira da frente fica atrás do rosto (cobrindo a bochecha ela lia como venda)
    mglDrawEarflap(ctx, view, S, ex, L, s, false);
    mglHead(ctx, S, ex, L);
    mglHat(ctx, S, ex, L);
    mglDrawPingentes(ctx, ex, S, L, s);
    ctx.restore();
  },
  // na frente: o braço da frente, o cordão da frente, o hálito e o brilho
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, L = MGL_L();
    ctx.save(); ctx.globalAlpha = vis;
    mglArm(ctx, S.sh, S.eF, S.hF, s, false, L);
    mglDrawCord(ctx, ex && ex.cordF, L, s);
    mglDrawBreath(ctx, ex, s);
    if (ex && ex.heat > 0.3) mglGlow(ctx, S.hF, 18 + ex.heat * 10, ex.heat * 0.5);
    ctx.restore();
  },
});
