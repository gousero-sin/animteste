// Geleira, o Monge Feiticeiro do Gelo (motor 4.5): desenho do corpo, do espelho, das peças de feiticeiro e o HUD.
// O corpo é o do Monge do Gelo, copiado e adaptado de draw-ice.js com o prefixo glr. Novo: o ESPELHO DE GEADA, o MUDRA,
// as RUNAS dos antebraços, os TALISMÃS, a AURA de cristais e o CÍRCULO DE GEADA. A 30% lê-se: cilindro escuro no alto,
// corcunda, o disco claro na mão e os cristais em volta. Penduricalhos em draw-geleira-extra.js; física no -rig.js.
'use strict';

const GLR_L = () => GLR_DEF.look.glr;
function glrFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function glrSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
const glrMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// faixa afinada ao longo de uma polilinha; devolve os dois lados e o contorno
function glrRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = glrSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
function glrGlow(ctx, p, r, a, rgb = GLR_GLOW_RGB) {
  if (a < 0.02) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.15, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.55 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// pontinhos de geada com semente (sempre os mesmos no mesmo lugar)
function glrFrost(ctx, at, n, seed, a0, a1, b0, b1, r, alpha = 0.85) {
  const rr = rng(seed);
  ctx.fillStyle = `rgba(${GLR_SNOW_RGB},${alpha})`;
  for (let i = 0; i < n; i++) { const p = at(lerp(a0, a1, rr()), lerp(b0, b1, rr())); circle(ctx, p[0], p[1], r * (0.5 + rr() * 0.7)); ctx.fill(); }
}
// ---------- pernas: calça de lã até o joelho, canela enfaixada, sandália de palha ----------
function glrLeg(ctx, S, knee, foot, s, back, L) {
  const hip = S.hip, f = Math.sign(S.face) || 1;
  const th = glrMix(hip, knee, 0.5), cuff = glrMix(knee, foot, 0.12), ank = glrMix(knee, foot, 0.9);
  const rb = glrRibbon([hip, th, knee, cuff], 17 * s, 13 * s, 3 * s);
  glrFill(ctx, rb.outline, back ? L.robeShade : L.robe, GLR_INK, 1.7);
  if (!back) { ctx.strokeStyle = L.robeHi; ctx.lineWidth = 1.2; poly(ctx, rb.L.slice(1, 3)); ctx.stroke(); }
  // as faixas da canela: tiras cruzadas de linho cru, a ponta solta no tornozelo
  const wr = glrRibbon([cuff, glrMix(cuff, ank, 0.5), ank], 11 * s, 8.5 * s);
  glrFill(ctx, wr.outline, back ? L.furShade : L.wrap, GLR_INK, 1.4);
  ctx.strokeStyle = back ? 'rgba(18,14,11,0.45)' : 'rgba(120,104,84,0.85)'; ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const u0 = 0.12 + i * 0.22, u1 = u0 + 0.16, a = glrMix(wr.L[0], wr.L[2], u0), b = glrMix(wr.R[0], wr.R[2], u1);
    poly(ctx, [a, b]); ctx.stroke();
  }
  // o pé enfaixado e a sola de palha trançada com a tira
  const up = foot[1] < -4 ? clamp(Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2, -1.2, 1.2) : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  glrFill(ctx, [[-9, -1], [-8, 3], [19, 3], [22, 0], [18, -2]], back ? '#8f7a46' : L.straw, GLR_INK, 1.4);
  ctx.strokeStyle = 'rgba(18,14,11,0.35)'; ctx.lineWidth = 0.8;
  for (const x of [-4, 2, 8, 14]) { poly(ctx, [[x, -1], [x + 3, 3]]); ctx.stroke(); }
  glrFill(ctx, [[-7, -11], [-9, -2], [16, -2], [18, -6], [8, -10]], back ? L.furShade : L.wrap, GLR_INK, 1.4);
  ctx.strokeStyle = back ? '#6b5a32' : '#8f7a46'; ctx.lineWidth = 2;
  poly(ctx, [[2, -9], [10, -2]]); ctx.stroke(); poly(ctx, [[10, -9], [3, -2]]); ctx.stroke();
  ctx.restore();
}
// ---------- o tronco: túnica cruzada, corcunda, a faixa e o selo 冰 nas costas ----------
function glrTorso(ctx, S, T, L, ex) {
  const s = S.R.s, tw = S.R.tw * 1.08, ka = T.fa, Tl = T.T;
  const at = (a, b) => [S.hip[0] + T.ux * a + T.nx * b * ka, S.hip[1] + T.uy * a + T.ny * b * ka];
  // a corcunda: as costas sobem num arco alto entre as escápulas
  const body = [at(Tl * 1.02, -tw * 0.42), at(Tl * 0.9, -tw * 0.86), at(Tl * 0.66, -tw * 0.92), at(Tl * 0.36, -tw * 0.66), at(Tl * 0.1, -tw * 0.6),
    at(-6 * s, -tw * 0.66), at(-6 * s, tw * 0.62), at(Tl * 0.24, tw * 0.56), at(Tl * 0.6, tw * 0.6), at(Tl * 0.88, tw * 0.54), at(Tl * 1.02, tw * 0.3)];
  glrFill(ctx, body, L.robe, null);
  // a sombra das costas e o realce da lã por cima da corcunda
  glrFill(ctx, [at(Tl * 0.98, -tw * 0.5), at(Tl * 0.9, -tw * 0.86), at(Tl * 0.66, -tw * 0.92), at(Tl * 0.36, -tw * 0.66), at(Tl * 0.12, -tw * 0.6), at(Tl * 0.2, -tw * 0.3), at(Tl * 0.8, -tw * 0.44)], L.robeShade, null);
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
  glrFill(ctx, [c0, at(Tl * 1.0, tw * 0.34), at(Tl * 0.62, tw * 0.62), c3], L.skinShade, null);
  ctx.lineCap = 'round';
  for (const [a, b, w, col] of [[c2, c3, 6.4 * s, GLR_INK], [c2, c3, 4.2 * s, L.robeHi], [c0, c1, 7 * s, GLR_INK], [c0, c1, 4.8 * s, L.robeHi]]) { ctx.strokeStyle = col; ctx.lineWidth = w; poly(ctx, [a, b]); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(18,14,11,0.5)'; ctx.lineWidth = 1; poly(ctx, [at(Tl * 0.95, tw * 0.2), at(Tl * 0.42, tw * 0.6)]); ctx.stroke();
  // o selo 冰 bordado nas costas (lê de lado, entre a corcunda e o ombro)
  const sp = at(Tl * 0.62, -tw * 0.5), ang = Math.atan2(T.uy, T.ux) + Math.PI / 2;
  ctx.save(); ctx.translate(sp[0], sp[1]); ctx.rotate(ang);
  ctx.font = `700 ${Math.round(15 * s)}px "Noto Serif SC", "Hiragino Mincho ProN", serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.globalAlpha = 0.75 * ka; ctx.fillStyle = L.sash; ctx.fillText('冰', 0, 0);
  ctx.globalAlpha = 0.55 * ka; ctx.strokeStyle = L.cobalt; ctx.lineWidth = 0.8; ctx.strokeText('冰', 0, 0);
  ctx.restore();
  ctx.restore();
  glrFill(ctx, body, null, GLR_INK, 2);
  // a faixa branco-gelo da cintura, com a borda cobalto e o nó na frente
  const band = [at(13 * s, -tw * 0.7), at(13 * s, tw * 0.66), at(-6 * s, tw * 0.64), at(-6 * s, -tw * 0.68)];
  glrFill(ctx, band, L.sash, GLR_INK, 1.6);
  ctx.strokeStyle = L.cobalt; ctx.lineWidth = 1.8 * s;
  poly(ctx, [at(10.5 * s, -tw * 0.68), at(10.5 * s, tw * 0.64)]); ctx.stroke(); poly(ctx, [at(-3.5 * s, -tw * 0.66), at(-3.5 * s, tw * 0.62)]); ctx.stroke();
  ctx.strokeStyle = 'rgba(159,230,255,0.6)'; ctx.lineWidth = 1; poly(ctx, [at(6 * s, -tw * 0.6), at(6 * s, tw * 0.56)]); ctx.stroke();
  const knot = at(4 * s, tw * 0.66);
  glrFill(ctx, [knot, at(-12 * s, tw * 0.9), at(-17 * s, tw * 0.76)], L.sash, GLR_INK, 1.2);
  ctx.fillStyle = L.sash; circle(ctx, knot[0], knot[1], 4 * s); ctx.fill();
  ctx.strokeStyle = GLR_INK; ctx.lineWidth = 1.3; circle(ctx, knot[0], knot[1], 4 * s); ctx.stroke();
  ctx.strokeStyle = L.cobalt; ctx.lineWidth = 1; circle(ctx, knot[0], knot[1], 2.2 * s); ctx.stroke();
}
// ---------- o manto curto nos ombros (a parte de cima; o pano que pende é draw-ice-extra.js) ----------
function glrYoke(ctx, S, T, L, ex) {
  const s = S.R.s, tw = S.R.tw * 1.08, ka = T.fa, Tl = T.T;
  const at = (a, b) => [S.hip[0] + T.ux * a + T.nx * b * ka, S.hip[1] + T.uy * a + T.ny * b * ka];
  // cobre ombros e corcunda; aberto em V na frente (o cruzado e a faixa ficam à mostra)
  const yoke = [at(Tl * 1.1, tw * 0.2), at(Tl * 1.08, -tw * 0.6), at(Tl * 0.92, -tw * 1.04), at(Tl * 0.6, -tw * 1.08), at(Tl * 0.5, -tw * 0.86),
    at(Tl * 0.66, -tw * 0.5), at(Tl * 0.74, -tw * 0.02), at(Tl * 0.7, tw * 0.3), at(Tl * 0.86, tw * 0.52), at(Tl * 1.0, tw * 0.46)];
  glrFill(ctx, yoke, L.cape, GLR_INK, 1.8);
  ctx.save(); poly(ctx, yoke); ctx.closePath(); ctx.clip();
  ctx.strokeStyle = 'rgba(18,14,11,0.4)'; ctx.lineWidth = 1.1;
  for (let i = 0; i < 5; i++) { poly(ctx, [at(Tl * (1.05 - i * 0.02), -tw * (0.9 - i * 0.28)), at(Tl * (0.58 + i * 0.03), -tw * (0.98 - i * 0.26))]); ctx.stroke(); }
  ctx.restore();
  // a borda de pele crua: o rolo de pele no pescoço e na beira do manto, com geada
  const rim = [at(Tl * 0.5, -tw * 0.86), at(Tl * 0.66, -tw * 0.5), at(Tl * 0.74, -tw * 0.02), at(Tl * 0.7, tw * 0.3), at(Tl * 0.86, tw * 0.52)];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = GLR_INK; ctx.lineWidth = 7 * s; poly(ctx, rim); ctx.stroke();
  ctx.strokeStyle = L.fur; ctx.lineWidth = 5 * s; poly(ctx, rim); ctx.stroke();
  const collar = [at(Tl * 1.0, tw * 0.46), at(Tl * 1.1, tw * 0.18), at(Tl * 1.12, -tw * 0.2), at(Tl * 1.08, -tw * 0.6)];
  ctx.strokeStyle = GLR_INK; ctx.lineWidth = 9 * s; poly(ctx, collar); ctx.stroke();
  ctx.strokeStyle = L.fur; ctx.lineWidth = 6.6 * s; poly(ctx, collar); ctx.stroke();
  ctx.strokeStyle = L.furShade; ctx.lineWidth = 1.2;
  for (let i = 0; i < 6; i++) { const p = glrMix(collar[Math.min(3, i >> 1)], collar[Math.min(3, (i >> 1) + 1)], (i % 2) * 0.5 + 0.25); poly(ctx, [[p[0] - 2 * s, p[1] - 2 * s], [p[0] + 1 * s, p[1] + 2 * s]]); ctx.stroke(); }
  glrFrost(ctx, at, 9, 13, Tl * 0.7, Tl * 1.1, -tw * 1.0, -tw * 0.3, 1.3 * s);
  // o fio de luz azul-gelo na beira de cima (lê a peça escura em fundo escuro)
  ctx.strokeStyle = `rgba(${GLR_ICE_RGB},0.6)`; ctx.lineWidth = 1.2;
  poly(ctx, [at(Tl * 1.1, -tw * 0.6), at(Tl * 0.94, -tw * 1.02), at(Tl * 0.62, -tw * 1.06)]); ctx.stroke();
  void ex;
}
// ---------- braço: manga larga presa no antebraço por uma faixa, a mão nodosa ----------
function glrArm(ctx, sh, el, hand, s, back, L, mudra) {
  const band = glrMix(el, hand, 0.34), cuff = glrMix(el, hand, 0.24);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // o antebraço magro (pele) da faixa até a mão
  ctx.strokeStyle = GLR_INK; ctx.lineWidth = 8.6 * s; poly(ctx, [band, hand]); ctx.stroke();
  ctx.strokeStyle = back ? L.skinShade : L.skin; ctx.lineWidth = 6 * s; poly(ctx, [band, hand]); ctx.stroke();
  // a manga: larga no cotovelo, fofa, franzida na faixa
  const mid = glrMix(sh, el, 0.6), bulge = glrSide(sh, el, 1);
  const rb = glrRibbon([sh, mid, el, cuff], 15 * s, 17 * s, 5 * s);
  void bulge;
  glrFill(ctx, rb.outline, back ? L.robeShade : L.robe, GLR_INK, 1.6);
  ctx.strokeStyle = back ? 'rgba(18,14,11,0.5)' : L.robeHi; ctx.lineWidth = 1.1;
  poly(ctx, [glrMix(rb.L[1], rb.R[1], 0.3), glrMix(rb.L[3], rb.R[3], 0.45)]); ctx.stroke();
  // a faixa que prende a manga
  const w = glrSide(cuff, band, 7.4 * s);
  glrFill(ctx, [[cuff[0] + w[0], cuff[1] + w[1]], [band[0] + w[0] * 0.8, band[1] + w[1] * 0.8], [band[0] - w[0] * 0.8, band[1] - w[1] * 0.8], [cuff[0] - w[0], cuff[1] - w[1]]], back ? L.furShade : L.wrap, GLR_INK, 1.3);
  ctx.strokeStyle = L.cobalt; ctx.lineWidth = 1.2; const bm = glrMix(cuff, band, 0.5);
  poly(ctx, [[bm[0] + w[0] * 0.9, bm[1] + w[1] * 0.9], [bm[0] - w[0] * 0.9, bm[1] - w[1] * 0.9]]); ctx.stroke();
  if (mudra > 0.5) glrMudra(ctx, el, hand, s, back, L, mudra); else glrHand(ctx, el, hand, s, back, L);
}
// a mão fechada no cabo: punho nodoso com os nós dos dedos marcados
function glrHand(ctx, el, hand, s, back, L) {
  const ang = Math.atan2(hand[1] - el[1], hand[0] - el[0]);
  ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(ang);
  ctx.beginPath(); ctx.ellipse(1.5 * s, 0, 6.4 * s, 5.2 * s, 0, 0, TAU);
  ctx.fillStyle = back ? L.skinShade : L.skin; ctx.fill(); ctx.strokeStyle = GLR_INK; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(80,50,30,0.6)'; ctx.lineWidth = 0.9;
  for (const y of [-2.6, 0, 2.6]) { ctx.beginPath(); ctx.arc(5.5 * s, y * s, 1.3 * s, -1.2, 1.2); ctx.stroke(); }
  ctx.restore();
}
// ---------- a cabeça: rosto limpo e enrugado, bochechas de frio, sobrancelhas de geada ----------
function glrHead(ctx, S, ex, L) {
  const H = glrHeadFrame(S), hr = H.hr, c = H.c, s = S.R.s, at = H.at;
  // pescoço fino de velho, com o tendão
  ctx.lineCap = 'round';
  ctx.strokeStyle = GLR_INK; ctx.lineWidth = 9 * s; poly(ctx, [S.neck, glrMix(S.neck, c, 0.6)]); ctx.stroke();
  ctx.strokeStyle = L.skinShade; ctx.lineWidth = 6.4 * s; poly(ctx, [S.neck, glrMix(S.neck, c, 0.6)]); ctx.stroke();
  // o crânio: o queixo um pouco para a frente (cabeça de velho, maxilar marcado)
  const face = [at(0.62, -0.86), at(0.86, -0.2), at(0.8, 0.5), at(0.52, 0.92), at(0.06, 1.04), at(-0.3, 1.02), at(-0.6, 0.86), at(-0.86, 0.5), at(-0.92, -0.1), at(-0.62, -0.72), at(-0.1, -1.0)];
  glrFill(ctx, face, L.skin, GLR_INK, 2);
  // sombra da nuca e das têmporas
  glrFill(ctx, [at(0.62, -0.86), at(-0.1, -1.0), at(-0.62, -0.72), at(-0.92, -0.1), at(-0.5, -0.3), at(0.2, -0.5)], L.skinShade, null);
  // a orelha (sob a orelheira, só a borda)
  const ear = at(0.05, -0.45);
  ctx.fillStyle = L.skinShade; ctx.beginPath(); ctx.ellipse(ear[0], ear[1], 4 * s, 6 * s, Math.atan2(H.uy, H.ux), 0, TAU); ctx.fill();
  ctx.strokeStyle = GLR_INK; ctx.lineWidth = 1.1; ctx.stroke();
  // o nariz grande de velho
  glrFill(ctx, [at(0.18, 0.96), at(-0.12, 1.24), at(-0.28, 1.12), at(-0.28, 0.98)], L.skin, GLR_INK, 1.4);
  // bochecha vermelha de frio
  const ck = at(-0.3, 0.62);
  const g = ctx.createRadialGradient(ck[0], ck[1], 0, ck[0], ck[1], hr * 0.36);
  g.addColorStop(0, 'rgba(196,82,74,0.85)'); g.addColorStop(1, 'rgba(196,82,74,0)');
  ctx.fillStyle = g; circle(ctx, ck[0], ck[1], hr * 0.36); ctx.fill();
  ctx.fillStyle = '#d96a5e'; circle(ctx, at(-0.12, 1.12)[0], at(-0.12, 1.12)[1], 1.6 * s); ctx.fill();
  // o olho estreito (um risco com a pálpebra caída) e os pés de galinha
  const eye = at(0.1, 0.64);
  ctx.strokeStyle = GLR_INK; ctx.lineWidth = 1.8 * s;
  poly(ctx, [[eye[0] - H.nx * 3 * s, eye[1] - H.ny * 3 * s], [eye[0] + H.nx * 4.2 * s - H.ux * 0.6 * s, eye[1] + H.ny * 4.2 * s - H.uy * 0.6 * s]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(70,40,24,0.75)'; ctx.lineWidth = 0.9;
  for (const k of [-1, 0, 1]) poly(ctx, [at(0.1 + k * 0.08, 0.36), at(0.12 + k * 0.14, 0.2)]), ctx.stroke();
  // sobrancelha curta, branca de geada, com contorno fino (logo abaixo da pele do gorro)
  const b0 = at(0.3, 0.46), b1 = at(0.3, 0.84);
  ctx.strokeStyle = GLR_INK; ctx.lineWidth = 3.4 * s; poly(ctx, [b0, b1]); ctx.stroke();
  ctx.strokeStyle = L.brow; ctx.lineWidth = 2 * s; poly(ctx, [b0, b1]); ctx.stroke();
  // o sulco fundo do rosto (do nariz ao canto da boca) e a boca fina, caída nos cantos
  ctx.strokeStyle = 'rgba(70,40,24,0.8)'; ctx.lineWidth = 1.1;
  { ctx.beginPath(); const p = at(-0.1, 0.92), q = at(-0.58, 0.74), m = at(-0.36, 0.94); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(m[0], m[1], q[0], q[1]); ctx.stroke(); }
  ctx.strokeStyle = GLR_INK; ctx.lineWidth = 1.5; poly(ctx, [at(-0.5, 0.92), at(-0.46, 0.66), at(-0.56, 0.56)]); ctx.stroke();
  ctx.strokeStyle = 'rgba(70,40,24,0.7)'; ctx.lineWidth = 1; poly(ctx, [at(-0.18, 0.86), at(-0.42, 0.74)]); ctx.stroke();
  // a cara vira com o golpe: o hálito escapa forte no impacto
  void ex;
}
// ---------- o gorro alto de pele de iaque ----------
function glrHat(ctx, S, ex, L) {
  const H = glrHeadFrame(S), s = S.R.s, at = H.at, hr = H.hr, g = ex ? ex.gorro : { x: 0, y: 0 };
  const top = 0.6 + 34 * s / hr;
  // o topo segue a mola do gorro (pula ao apanhar, assenta no pouso); a base fica na cabeça
  const T = (a, b) => { const p = at(a, b), k = clamp((a - 0.6) / (top - 0.6), 0, 1); return [p[0] + g.x * k, p[1] + g.y * k]; };
  const body = [T(0.62, -1.08), T(top, -1.0), T(top + 0.06, -0.5), T(top + 0.08, 0.3), T(top, 0.98), T(0.62, 1.06)];
  glrFill(ctx, body, L.hat, GLR_INK, 2.2);
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  // o pelo: mechas verticais, mais claras do lado da luz
  const rr = rng(97);
  for (let i = 0; i < 16; i++) {
    const b = -1 + rr() * 2, a0 = 0.7 + rr() * (top - 1.0), p = T(a0, b), q = T(a0 + 0.5 + rr() * 0.4, b + (rr() - 0.5) * 0.1);
    ctx.strokeStyle = i % 3 ? 'rgba(64,54,44,0.9)' : 'rgba(18,14,11,0.6)'; ctx.lineWidth = (1 + rr()) * s; poly(ctx, [p, q]); ctx.stroke();
  }
  glrFill(ctx, [T(0.62, 0.55), T(top, 0.5), T(top, 0.98), T(0.62, 1.06)], 'rgba(64,54,44,0.55)', null);
  ctx.restore();
  // o topo achatado (a tampa, vista um pouco de cima) com a geada
  const tc = T(top + 0.04, 0), tr = Math.hypot(T(top, 1)[0] - T(top, -1)[0], T(top, 1)[1] - T(top, -1)[1]) / 2;
  ctx.save(); ctx.translate(tc[0], tc[1]); ctx.rotate(Math.atan2(H.ny, H.nx));
  ctx.beginPath(); ctx.ellipse(0, 0, tr, 4.2 * s, 0, 0, TAU); ctx.fillStyle = L.hatHi; ctx.fill(); ctx.strokeStyle = GLR_INK; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = `rgba(${GLR_SNOW_RGB},0.9)`; ctx.beginPath(); ctx.ellipse(-tr * 0.2, -0.6 * s, tr * 0.55, 2.2 * s, 0, 0, TAU); ctx.fill();
  ctx.restore();
  // o fio de luz azul-gelo na quina do topo e no lado de trás
  ctx.strokeStyle = `rgba(${GLR_ICE_RGB},0.75)`; ctx.lineWidth = 1.3;
  poly(ctx, [T(top - 0.1, -1.0), T(top + 0.05, -0.5), T(top + 0.08, 0.3)]); ctx.stroke();
  // a borda de pele crua (fofa, recortada) com a geada
  const rim = [T(0.4, -1.24), T(0.9, -1.24), T(0.96, -0.4), T(0.98, 0.4), T(0.9, 1.22), T(0.4, 1.2), T(0.36, 0.4), T(0.44, -0.4)];
  glrFill(ctx, rim, L.fur, GLR_INK, 2);
  ctx.strokeStyle = L.furShade; ctx.lineWidth = 1.2;
  for (let i = 0; i < 8; i++) { const b = -1.1 + i * 0.32; poly(ctx, [T(0.5, b), T(0.82, b + 0.08)]); ctx.stroke(); }
  glrFrost(ctx, T, 10, 23, 0.5, 0.95, -1.15, 1.15, 1.4 * s, 0.95);
  void hr;
}

// ---------- o mudra: a mão de trás com dois dedos erguidos e a faísca de geada na ponta ----------
function glrMudra(ctx, el, hand, s, back, L, k) {
  const ang = Math.atan2(hand[1] - el[1], hand[0] - el[0]);
  ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(ang);
  const skin = back ? L.skinShade : L.skin;
  ctx.beginPath(); ctx.ellipse(0.5 * s, 0, 5.6 * s, 4.8 * s, 0, 0, TAU);
  ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = GLR_INK; ctx.lineWidth = 1.3; ctx.stroke();
  // indicador e médio juntos, esticados; o polegar segura os outros dois dobrados
  glrFill(ctx, [[3 * s, -3.4 * s], [15 * s, -3 * s], [16.5 * s, -1.2 * s], [15.5 * s, 1.4 * s], [3 * s, 1.6 * s]], skin, GLR_INK, 1.3);
  ctx.strokeStyle = 'rgba(80,50,30,0.6)'; ctx.lineWidth = 0.9;
  glrPoly(ctx, [[5 * s, -0.8 * s], [15.6 * s, -0.8 * s]]);
  glrFill(ctx, [[0, 3.6 * s], [5 * s, 5.4 * s], [7 * s, 3.6 * s], [2 * s, 2.2 * s]], skin, GLR_INK, 1.1);
  ctx.restore();
  if (k > 0.55) {
    const tip = [hand[0] + Math.cos(ang) * 17 * s, hand[1] + Math.sin(ang) * 17 * s];
    glrGlow(ctx, tip, 12 * s, (k - 0.5) * 1.2);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${GLR_GLOW_RGB},${(k - 0.5) * 1.6})`; ctx.lineWidth = 1.1;
    for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; glrPoly(ctx, [[tip[0] - Math.cos(a) * 4 * s, tip[1] - Math.sin(a) * 4 * s], [tip[0] + Math.cos(a) * 4 * s, tip[1] + Math.sin(a) * 4 * s]]); }
    ctx.restore();
  }
}
function glrPoly(ctx, pts) { poly(ctx, pts); ctx.stroke(); }
// o mudra diante do peito: o antebraço de trás e a mão cruzam por cima da túnica (o braço inteiro fica atrás do corpo)
function glrMudraFrente(ctx, S, s, L, k) {
  const f = Math.sign(S.face) || 1;
  if (k <= 0.5 || (S.hB[0] - S.neck[0]) * f < 2) return;
  const a = glrMix(S.eB, S.hB, 0.3), w = glrSide(a, S.hB, 7.4 * s), c = glrMix(S.eB, S.hB, 0.3);
  ctx.lineCap = 'round';
  ctx.strokeStyle = GLR_INK; ctx.lineWidth = 8.6 * s; glrPoly(ctx, [a, S.hB]);
  ctx.strokeStyle = L.skinShade; ctx.lineWidth = 6 * s; glrPoly(ctx, [a, S.hB]);
  glrFill(ctx, [[c[0] + w[0], c[1] + w[1]], [c[0] - w[0], c[1] - w[1]], [a[0] - w[0] * 0.8 + (S.hB[0] - a[0]) * 0.15, a[1] - w[1] * 0.8 + (S.hB[1] - a[1]) * 0.15], [a[0] + w[0] * 0.8 + (S.hB[0] - a[0]) * 0.15, a[1] + w[1] * 0.8 + (S.hB[1] - a[1]) * 0.15]], L.wrap, GLR_INK, 1.2);
  glrMudra(ctx, S.eB, S.hB, s, true, L, k);
}

// ---------- as runas de geada no antebraço (acendem ao conjurar) ----------
function glrRunas(ctx, el, hand, s, heat, back) {
  const a = glrMix(el, hand, 0.44), b = glrMix(el, hand, 0.86), n = glrSide(el, hand, 2.2 * s);
  const pts = [];
  for (let i = 0; i <= 4; i++) { const p = glrMix(a, b, i / 4), k = i % 2 ? 1 : -1; pts.push([p[0] + n[0] * k, p[1] + n[1] * k]); }
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = back ? 'rgba(150,200,220,0.45)' : 'rgba(205,240,252,0.8)'; ctx.lineWidth = 1.1;
  poly(ctx, pts); ctx.stroke();
  const m = glrMix(a, b, 0.5);
  ctx.beginPath(); ctx.arc(m[0], m[1], 1.6 * s, 0, TAU); ctx.stroke();
  if (heat > 0.05) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${GLR_GLOW_RGB},${Math.min(1, heat * 1.1)})`; ctx.lineWidth = 1.8;
    poly(ctx, pts); ctx.stroke();
    glrGlow(ctx, m, 10 * s, heat * 0.8);
  }
  ctx.restore();
}

// ---------- o espelho de geada ----------
function glrDrawEspelho(ctx, S, view) {
  const B = glrMirrorFrame(S);
  if (!B) return;
  const L = GLR_L(), s = B.s, ex = view && view.extra, vis = S.P[PX.vis];
  const heat = ex ? ex.heat : clamp(S.P[PX.glow], 0, 1), flash = ex ? ex.flash : 0;
  ctx.save(); ctx.globalAlpha = vis; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // o cabo de bambu, o fio de luz e o cordão cobalto enrolado
  const a = S.butt, b = B.neck, hi = glrSide(a, b, 1.2 * s), w = glrSide(a, b, 3 * s);
  ctx.strokeStyle = GLR_INK; ctx.lineWidth = 7 * s; poly(ctx, [a, b]); ctx.stroke();
  ctx.strokeStyle = L.shaft; ctx.lineWidth = 4.6 * s; poly(ctx, [a, b]); ctx.stroke();
  ctx.strokeStyle = L.shaftHi; ctx.lineWidth = 1.2 * s; poly(ctx, [[a[0] + hi[0], a[1] + hi[1]], [b[0] + hi[0], b[1] + hi[1]]]); ctx.stroke();
  ctx.strokeStyle = L.cobalt; ctx.lineWidth = 1.6 * s;
  for (let k = 0; k < 5; k++) { const p = glrMix(a, b, 0.18 + k * 0.13); poly(ctx, [[p[0] + w[0], p[1] + w[1]], [p[0] - w[0] + B.ux * 2 * s, p[1] - w[1] + B.uy * 2 * s]]); ctx.stroke(); }
  // o pomo de bronze
  ctx.fillStyle = L.frame; circle(ctx, a[0], a[1], 3.6 * s); ctx.fill(); ctx.strokeStyle = GLR_INK; ctx.lineWidth = 1.4; circle(ctx, a[0], a[1], 3.6 * s); ctx.stroke();
  // o disco em 3/4: a espessura escura, o aro de bronze, o vidro de gelo, o reflexo e os cravos
  ctx.save(); ctx.translate(B.c[0], B.c[1]); ctx.rotate(Math.atan2(B.uy, B.ux));
  const rU = B.rU, rN = B.rN, f = B.f;
  ctx.beginPath(); ctx.ellipse(1.6 * s, 2.2 * s * f, rU + 3 * s, rN + 3 * s, 0, 0, TAU); ctx.fillStyle = '#2b2016'; ctx.fill(); ctx.strokeStyle = GLR_INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, rU + 2.8 * s, rN + 2.8 * s, 0, 0, TAU); ctx.fillStyle = L.frame; ctx.fill(); ctx.strokeStyle = GLR_INK; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = L.frameHi; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, 0, rU + 1.6 * s, rN + 1.6 * s, 0, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke();
  const g = ctx.createLinearGradient(-rU, -rN * f, rU, rN * f);
  g.addColorStop(0, '#f4fcff'); g.addColorStop(0.45, L.glass); g.addColorStop(1, L.glassDeep);
  ctx.beginPath(); ctx.ellipse(0, 0, rU - 0.4 * s, rN - 0.4 * s, 0, 0, TAU); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(42,74,102,0.9)'; ctx.lineWidth = 1.2; ctx.stroke();
  // o reflexo: duas faixas diagonais brancas e o céu pálido no alto do disco
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, rU - 0.6 * s, rN - 0.6 * s, 0, 0, TAU); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.moveTo(-rU * 0.2, -rN); ctx.lineTo(rU * 0.18, -rN); ctx.lineTo(-rU * 0.3, rN); ctx.lineTo(-rU * 0.62, rN); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath(); ctx.moveTo(rU * 0.32, -rN); ctx.lineTo(rU * 0.44, -rN); ctx.lineTo(rU * 0.04, rN); ctx.lineTo(-rU * 0.08, rN); ctx.closePath(); ctx.fill();
  // a runa: o floco hexagonal gravado no vidro, que acende ao conjurar
  const ra = 0.35 + heat * 0.65;
  ctx.strokeStyle = heat > 0.1 ? `rgba(255,255,255,${ra})` : 'rgba(47,111,208,0.45)'; ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) { const t = i / 6 * TAU, c = Math.cos(t), sn = Math.sin(t); poly(ctx, [[0, 0], [c * rU * 0.62, sn * rN * 0.62]]); ctx.stroke(); }
  ctx.beginPath();
  for (let i = 0; i <= 6; i++) { const t = (i + 0.5) / 6 * TAU, x = Math.cos(t) * rU * 0.36, y = Math.sin(t) * rN * 0.36; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
  ctx.stroke();
  ctx.restore();
  // os seis cravos de geada no aro
  for (let i = 0; i < 6; i++) {
    const t = i / 6 * TAU + 0.5, x = Math.cos(t) * (rU + 2.8 * s), y = Math.sin(t) * (rN + 2.8 * s);
    glrFill(ctx, [[x - 1.6 * s, y], [x, y - 2.4 * s], [x + 1.6 * s, y], [x, y + 2.4 * s]], 'rgba(214,244,255,0.95)', GLR_INK, 0.9);
  }
  ctx.restore();
  // a mão de trás no aro (o espelho em duas mãos)
  if (S.P[PX.sbw] > 0.5 && S.hB) glrHand(ctx, S.eB, S.hB, s, true, L);
  const k = Math.max(heat > 0.25 ? heat * 0.8 : 0, flash);
  if (k > 0.03) glrGlow(ctx, B.c, (26 + heat * 22) * s, k);
  ctx.restore();
}

// ---------- os talismãs de papel atrás do gorro ----------
const GLR_TALISMA_GLIFO = ['冰', '鏡'];
function glrDrawTalismas(ctx, ex, L, s) {
  if (!ex) return;
  for (let i = 0; i < ex.talismas.length; i++) {
    const r = ex.talismas[i];
    if (!r.ready) continue;
    const pts = catmullPts(r.pts.map(p => [p[0], p[1]]), 2), rb = glrRibbon(pts, 8 * s, 7 * s);
    glrFill(ctx, rb.outline, L.paper, GLR_INK, 1.4);
    ctx.strokeStyle = L.paperShade; ctx.lineWidth = 0.9;
    poly(ctx, rb.L.map((p, k) => glrMix(p, rb.R[k], 0.18))); ctx.stroke();
    poly(ctx, rb.R.map((p, k) => glrMix(p, rb.L[k], 0.18))); ctx.stroke();
    // o glifo a tinta e o carimbo vermelho
    const m = pts[Math.floor(pts.length * 0.4)], q = pts[Math.floor(pts.length * 0.4) + 1] || m;
    ctx.save(); ctx.translate(m[0], m[1]); ctx.rotate(Math.atan2(q[1] - m[1], q[0] - m[0]) - Math.PI / 2);
    ctx.font = `700 ${Math.round(9 * s)}px "Noto Serif SC", "Hiragino Mincho ProN", serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = GLR_INK; ctx.fillText(GLR_TALISMA_GLIFO[i % 2], 0, 0);
    ctx.fillStyle = L.seal; ctx.fillRect(-2.4 * s, 7 * s, 4.8 * s, 4.8 * s);
    ctx.restore();
    // a ponta rasgada
    const end = pts[pts.length - 1], nn = glrSide(pts[pts.length - 2] || end, end, 3.6 * s);
    ctx.strokeStyle = GLR_INK; ctx.lineWidth = 1;
    poly(ctx, [[end[0] + nn[0], end[1] + nn[1]], [end[0] + nn[0] * 0.3, end[1] + 2 * s], [end[0] - nn[0] * 0.4, end[1] - 1 * s], [end[0] - nn[0], end[1] + nn[1] * -1]]); ctx.stroke();
    if (ex.heat > 0.3) glrGlow(ctx, m, 12 * s, (ex.heat - 0.3) * 0.7, '255,210,150');
  }
}

// ---------- a aura de cristais (os de trás antes do corpo, os da frente depois) ----------
function glrDrawAura(ctx, ex, s, front) {
  if (!ex || !ex.aura.ready) return;
  const h = 12 * s, w = 5.2 * s, heat = ex.heat;
  for (const q of ex.aura.items) {
    if ((q.depth >= 0) !== front) continue;
    const k = 0.75 + q.depth * 0.25;
    ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a + q.i); ctx.scale(k, k);
    ctx.globalAlpha *= 0.7 + 0.3 * k;
    glrFill(ctx, [[0, -h], [w, -h * 0.42], [w, h * 0.42], [0, h], [-w, h * 0.42], [-w, -h * 0.42]], 'rgba(205,240,252,0.88)', '#2a4a66', 1.2);
    glrFill(ctx, [[0, -h], [w, -h * 0.42], [0, -h * 0.1], [-w, -h * 0.42]], 'rgba(255,255,255,0.75)', null);
    ctx.strokeStyle = 'rgba(42,74,102,0.6)'; ctx.lineWidth = 0.8; poly(ctx, [[0, -h * 0.1], [0, h]]); ctx.stroke();
    ctx.restore();
    if (heat > 0.2) glrGlow(ctx, [q.x, q.y], 12 * s, heat * 0.6 * k);
  }
}

// ---------- o círculo de geada no chão, enquanto ele conjura ----------
function glrDrawCirculo(ctx, S, ex, s) {
  const k = ex ? ex.heat : 0;
  if (k < 0.08) return;
  const x = (S.fF[0] + S.fB[0]) / 2, R = 96 * s * (0.8 + k * 0.2), t = ex.spin;
  ctx.save(); ctx.translate(x, -1); ctx.scale(1, 0.17);
  ctx.globalAlpha *= Math.min(1, k * 1.4);
  ctx.strokeStyle = `rgba(${GLR_ICE_RGB},0.8)`; ctx.lineWidth = 4;
  circle(ctx, 0, 0, R); ctx.stroke();
  ctx.lineWidth = 2; circle(ctx, 0, 0, R * 0.78); ctx.stroke();
  ctx.beginPath();
  for (let j = 0; j < 2; j++) for (let i = 0; i <= 3; i++) { const a = t * 0.4 + (i / 3) * TAU + j * Math.PI / 3, px = Math.cos(a) * R * 0.78, py = Math.sin(a) * R * 0.78; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU - t * 0.25; poly(ctx, [[Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9], [Math.cos(a) * R * 1.06, Math.sin(a) * R * 1.06]]); ctx.stroke(); }
  ctx.restore();
}

// ---------- HUD: três lâminas (os espelhos no palco, com as rachas) e o Frio do raio no ar ----------
function glrHudPane(ctx, x, y, K, on, rachas, kind) {
  ctx.save(); ctx.translate(x, y); ctx.scale(K, K); ctx.rotate(kind === 1 ? -0.3 : kind === 2 ? 0.3 : 0);
  if (kind === 3) { for (const [w, c] of [[3.4, GLR_INK], [1.8, '#2f6fd0']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(0, -2, 4, 7, 0, 0, TAU); ctx.stroke(); } ctx.restore(); return; }
  const pts = [[-3.5, 8], [-4, -6], [0, -10], [4, -6], [3.5, 8]];
  glrFill(ctx, pts, on ? 'rgba(205,240,252,0.95)' : 'rgba(205,240,252,0.14)', on ? GLR_INK : 'rgba(205,240,252,0.4)', 1);
  if (on) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(-2, -5, 1.2, 10);
    ctx.strokeStyle = '#2f6fd0'; ctx.lineWidth = 1;
    const cr = [[[-3, -2], [0, 1], [-2, 5]], [[3, -4], [1, 0], [3, 4]]];
    for (let i = 0; i < rachas && i < 2; i++) { poly(ctx, cr[i]); ctx.stroke(); }
  }
  ctx.restore();
}
function glrHudLabel(M, F) {
  if (!M || !F.glrEsp) return null;
  const O = M.fighters[1 - F.slot];
  if (O && O.glrCristal && O.st === 'frozen') return { text: 'CRISTAL', color: '#ffffff' };
  if (O && O.glrDegeloT > 240) return { text: 'DEGELO', color: '#cfe9f5' };
  if (O && O.moveT > 0 && O.moveK < 0.99) return { text: 'GEADA', color: '#9fe6ff' };
  return { text: 'ESPELHOS ' + F.glrEsp.length, color: F.glrEsp.length ? '#bff4ff' : '#9c917e' };
}
function glrHudDraw(ctx, M, F, B) {
  if (!F.glrEsp) return;
  const K = B.K, left = B.side === 0, d = left ? 1 : -1;
  const ix = left ? B.x + 30 * K : B.x + B.w - 30 * K, iy = B.y + B.h + 13 * K;
  let frio = -1;
  if (M && M.projectiles) for (const P of M.projectiles) if (!P.dead && P.type === 'glrRaio' && P.glrDono === F.slot) frio = Math.max(frio, P.glrFrio || 0);
  ctx.fillStyle = 'rgba(0,0,0,0.78)';
  ctx.fillRect(ix - 34 * K, iy - 11 * K, 68 * K + (frio >= 0 ? 28 * K : 0) * (left ? 1 : 0), 22 * K);
  if (!left && frio >= 0) ctx.fillRect(ix - 62 * K, iy - 11 * K, 28 * K, 22 * K);
  for (let i = 0; i < 3; i++) {
    const m = F.glrEsp[i];
    glrHudPane(ctx, ix + d * (i - 1) * 20 * K, iy, K * 1.2, !!m, m ? m.r : 0, m ? (m.lente ? 3 : m.kind) : 0);
  }
  if (frio < 0) return;
  // o raio no ar: um floco com tantas pontas acesas quanto o Frio
  const fx = ix + d * 48 * K;
  ctx.save(); ctx.translate(fx, iy); ctx.scale(K, K);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU - Math.PI / 2, on = i < frio * 2;
    ctx.strokeStyle = on ? '#ffffff' : 'rgba(159,230,255,0.4)'; ctx.lineWidth = on ? 2 : 1.2;
    poly(ctx, [[0, 0], [Math.cos(a) * 8, Math.sin(a) * 8]]); ctx.stroke();
  }
  ctx.restore();
}

Object.assign(GLR_DEF.look, {
  attach: glrAttach,
  hudLabel: glrHudLabel,
  hudDraw: glrHudDraw,
  drawSpear: glrDrawEspelho,
  // atrás do corpo: o círculo de geada, os cristais de trás, o manto que pende, a saia, a faixa, a orelheira e o cordão
  // de trás, os talismãs e a mala de trás
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, L = GLR_L();
    ctx.save(); ctx.globalAlpha = vis;
    glrDrawCirculo(ctx, S, ex, s);
    glrDrawAura(ctx, ex, s, false);
    glrDrawMantle(ctx, view, S, L, s);
    glrDrawSkirt(ctx, view, S, L, s);
    glrDrawSashTail(ctx, view, S, L, s);
    glrDrawEarflap(ctx, view, S, ex, L, s, true);
    glrDrawCord(ctx, ex && ex.cordB, L, s);
    glrDrawTalismas(ctx, ex, L, s);
    glrDrawMala(ctx, ex, S, L, s, true);
    ctx.restore();
  },
  // o corpo: braço (com o mudra) e perna de trás, tronco, perna da frente, manto nos ombros, cabeça, gorro e pingentes
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, L = GLR_L(), T = glrTorsoFrame(S);
    const mudra = ex ? ex.mudra : clamp(S.P[PX.aux], 0, 1), heat = ex ? ex.heat : 0;
    ctx.save(); ctx.globalAlpha = vis;
    glrArm(ctx, S.sh, S.eB, S.hB, s, true, L, S.P[PX.sbw] > 0.5 ? 0 : mudra);
    glrRunas(ctx, S.eB, S.hB, s, heat, true);
    glrLeg(ctx, S, S.kB, S.fB, s, true, L);
    glrTorso(ctx, S, T, L, ex);
    glrLeg(ctx, S, S.kF, S.fF, s, false, L);
    glrYoke(ctx, S, T, L, ex);
    glrDrawMala(ctx, ex, S, L, s, false);
    glrDrawEarflap(ctx, view, S, ex, L, s, false);
    glrHead(ctx, S, ex, L);
    glrHat(ctx, S, ex, L);
    glrDrawPingentes(ctx, ex, S, L, s);
    ctx.restore();
  },
  // na frente: o braço do espelho com as runas, a borla, o cordão da frente, o hálito, os cristais da frente
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, L = GLR_L(), heat = ex ? ex.heat : 0;
    ctx.save(); ctx.globalAlpha = vis;
    glrMudraFrente(ctx, S, s, L, S.P[PX.sbw] > 0.5 ? 0 : (ex ? ex.mudra : clamp(S.P[PX.aux], 0, 1)));
    glrArm(ctx, S.sh, S.eF, S.hF, s, false, L, 0);
    glrRunas(ctx, S.eF, S.hF, s, heat, false);
    glrDrawBorla(ctx, ex, L, s);
    glrDrawCord(ctx, ex && ex.cordF, L, s);
    glrDrawBreath(ctx, ex, s);
    glrDrawAura(ctx, ex, s, true);
    ctx.restore();
  },
});
