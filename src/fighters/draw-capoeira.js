// Mestre da Ginga — desenho do corpo, das peças e o HUD.
// Silhueta (lê a 30%): triângulo baixo de pernas abertas + CALÇA DE ABADÁ branca de boca de sino + DREADS e CORDÃO
// pendendo para o chão. Tronco nu, magro e seco, de pele escura; faixa amarela sem pontas na testa; patuá no pescoço;
// cordão trançado verde e amarelo na cintura, com duas pontas longas (a longa tem os três nós da Malícia, que acendem em
// 30, 60 e 90); pés descalços, com calcanhar, sola clara e dedos que abrem quando o pé planta; fitas no pulso de trás.
// Contorno de tinta na calça (palco claro) e fio de luz ocre nos dreads (palco escuro).
// HUD: o cordão pendurado em U debaixo do medidor de especial, com dez gomos e três nós gordos.
'use strict';

function gngFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function gngSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
const gngMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// faixa ao longo de uma polilinha, com a largura dada por ponto
function gngRibbon(pts, widths) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], w = typeof widths === 'function' ? widths(n > 1 ? i / (n - 1) : 0) : widths[i];
    const nn = gngSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
const gngCloth = (view, kind) => (view.cloths || []).find(c => c.cfg.gng === kind);

// ---------- o pé descalço: calcanhar, sola clara e dedos (abrem quando o pé planta) ----------
function gngFoot(ctx, S, knee, foot, s, back, G) {
  const f = Math.sign(S.face) || 1, planted = foot[1] > -3;
  const ang = planted ? 0 : Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(ang); ctx.scale(f * s, s);
  const skin = back ? G.skinShade : G.skin, spread = planted ? 1 : 0;
  // o peito do pé e o calcanhar
  gngFill(ctx, [[-8, -11], [-11, -4], [-8, 0], [13, 1], [18 + spread, -2], [14, -6], [4, -10]], skin, G.skinLine, 1.5);
  // a sola clara aparece por baixo
  gngFill(ctx, [[-9, -1], [-7, 1], [14, 1.6], [17 + spread, -1], [10, -1.6]], G.sole, null);
  // os dedos: três traços; plantado, abrem em leque
  ctx.strokeStyle = G.skinLine; ctx.lineWidth = 1; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const x = 12 + i * 2.2 + spread * i * 0.8; ctx.beginPath(); ctx.moveTo(x, -5 + i * 1.2); ctx.lineTo(x + 3 + spread * 1.4, -3.6 + i * 1.3 + spread * (i - 1) * 0.9); ctx.stroke(); }
  ctx.restore();
}

// ---------- a perna: calça de abadá larga, com duas dobras, e a boca de sino (o pano com física) ----------
function gngLeg(ctx, S, knee, foot, s, back, G, view, kind) {
  const hip = S.hip, hem = gngMix(knee, foot, 0.62);
  // a canela à mostra, do pano até o tornozelo. O osso do pé fica na sola: a canela para 7 u acima dele, dentro do
  // calcanhar (senão a ponta redonda do traço vira uma roda debaixo do pé)
  const kl = Math.hypot(foot[0] - knee[0], foot[1] - knee[1]) || 1, up = Math.min(7 * s, kl * 0.3);
  const ank = [foot[0] - (foot[0] - knee[0]) / kl * up, foot[1] - (foot[1] - knee[1]) / kl * up];
  const sk = back ? G.skinShade : G.skin;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = G.skinLine; ctx.lineWidth = 10 * s; poly(ctx, [hem, ank]); ctx.stroke();
  ctx.strokeStyle = sk; ctx.lineWidth = 7.2 * s; poly(ctx, [hem, ank]); ctx.stroke();
  gngFoot(ctx, S, knee, foot, s, back, G);
  // o pano: largo na coxa, mais largo no joelho, abrindo para a boca
  const pts = [hip, gngMix(hip, knee, 0.5), knee, gngMix(knee, hem, 0.55), hem];
  const rb = gngRibbon(pts, [25 * s, 27 * s, 26 * s, 27 * s, 30 * s]);
  const fill = back ? G.pantsShade : G.pants;
  gngFill(ctx, rb.outline, fill, G.ink, 2);
  // a boca de sino: o pano preso na canela (cai para o chão do mundo; de ponta-cabeça escorre para a coxa)
  // a boca de sino: os dois cantos da barra vêm do pano preso na canela (cai para o chão do mundo; de ponta-cabeça
  // escorre para a coxa). Cada canto fica do seu lado da canela e a até 30 u dela: a boca abre, mas nunca vira ponta
  const cl = gngCloth(view, kind), sx = view.shakeX || 0, dx = foot[0] - knee[0], dy = foot[1] - knee[1], dl = Math.hypot(dx, dy) || 1;
  const w = gngSide(knee, foot, 1), e = gngMix(knee, foot, 0.84);
  let cL = [e[0] + w[0] * 19 * s, e[1] + w[1] * 19 * s], cR = [e[0] - w[0] * 19 * s, e[1] - w[1] * 19 * s];
  if (cl && cl.ready) {
    const fit = (p, side) => {
      let ox = p[0] - hem[0], oy = p[1] - hem[1];
      const d = Math.hypot(ox, oy), max = 30 * s;
      if (d > max) { ox *= max / d; oy *= max / d; }
      // do lado certo da canela, pelo menos 9 u para fora
      const lat = ox * w[0] + oy * w[1], need = side * 9 * s;
      if (lat * side < 9 * s) { ox += (need - lat) * w[0]; oy += (need - lat) * w[1]; }
      // e nunca acima do começo da boca
      const along = (ox * dx + oy * dy) / dl;
      if (along < 4 * s) { ox += (4 * s - along) * dx / dl; oy += (4 * s - along) * dy / dl; }
      return [hem[0] + ox, Math.min(hem[1] + oy, -1)];
    };
    const A = cl.column(0, sx), B = cl.column(cl.cols - 1, sx), pa = A[A.length - 1], pb = B[B.length - 1];
    const la = (pa[0] - hem[0]) * w[0] + (pa[1] - hem[1]) * w[1], lb = (pb[0] - hem[0]) * w[0] + (pb[1] - hem[1]) * w[1];
    cL = fit(la >= lb ? pa : pb, 1); cR = fit(la >= lb ? pb : pa, -1);
  }
  const mid = gngMix(cL, cR, 0.5), belly = [mid[0] + dx / dl * 3 * s, Math.min(mid[1] + dy / dl * 3 * s, -1)];
  gngFill(ctx, [rb.L[4], cL, belly, cR, rb.R[4]], fill, null);
  ctx.strokeStyle = G.ink; ctx.lineWidth = 2; ctx.lineJoin = 'round'; poly(ctx, [rb.L[4], cL, belly, cR, rb.R[4]]); ctx.stroke();
  // a sombra de dentro da boca
  ctx.strokeStyle = G.pantsFold; ctx.lineWidth = 2; poly(ctx, [gngMix(cL, rb.L[4], 0.3), gngMix(belly, hem, 0.3), gngMix(cR, rb.R[4], 0.3)]); ctx.stroke();
  // as duas dobras do pano (atrás do joelho e na coxa)
  ctx.strokeStyle = G.pantsFold; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  for (const u of [0.3, 0.56]) {
    const i = u * 4, i0 = Math.floor(i), k = i - i0, a = gngMix(rb.L[i0], rb.L[i0 + 1], k), b = gngMix(rb.R[i0], rb.R[i0 + 1], k), m = gngMix(a, b, 0.5);
    ctx.beginPath(); ctx.moveTo(lerp(a[0], m[0], 0.15), lerp(a[1], m[1], 0.15));
    ctx.quadraticCurveTo(m[0] + (knee[0] - hip[0]) * 0.07, m[1] + 5 * s, lerp(b[0], m[0], 0.35), lerp(b[1], m[1], 0.35)); ctx.stroke();
  }
}

// ---------- o tronco nu, magro e seco ----------
function gngTorso(ctx, S, fr, G) {
  const s = S.R.s, T = fr.T, tw = S.R.tw, ka = fr.fa;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];
  // ombros largos, cintura fina, as costas um pouco curvas
  const body = [at(T * 1.0, -tw * 0.52), at(T * 0.84, -tw * 0.7), at(T * 0.48, -tw * 0.6), at(T * 0.14, -tw * 0.5), at(-2 * s, -tw * 0.56),
    at(-2 * s, tw * 0.54), at(T * 0.2, tw * 0.46), at(T * 0.58, tw * 0.62), at(T * 0.86, tw * 0.6), at(T * 1.0, tw * 0.34)];
  gngFill(ctx, body, G.skin, null);
  // sombra das costas
  gngFill(ctx, [at(T * 0.98, -tw * 0.52), at(T * 0.84, -tw * 0.7), at(T * 0.48, -tw * 0.6), at(T * 0.14, -tw * 0.5), at(T * 0.14, -tw * 0.2), at(T * 0.9, -tw * 0.24)], G.skinShade, null);
  // luz no peito
  gngFill(ctx, [at(T * 0.9, tw * 0.5), at(T * 0.62, tw * 0.56), at(T * 0.56, tw * 0.24), at(T * 0.84, tw * 0.2)], G.skinHi, null);
  gngFill(ctx, body, null, G.skinLine, 1.8);
  // clavícula, peitoral, costelas e a linha do abdômen: traços secos
  ctx.strokeStyle = 'rgba(43,22,12,0.55)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  poly(ctx, [at(T * 0.94, tw * 0.5), at(T * 0.9, tw * 0.02)]); ctx.stroke();
  ctx.beginPath(); const p0 = at(T * 0.7, tw * 0.6), p1 = at(T * 0.58, tw * 0.2), p2 = at(T * 0.68, -tw * 0.02); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]); ctx.stroke();
  ctx.lineWidth = 1;
  for (const u of [0.46, 0.36]) { poly(ctx, [at(T * u, tw * 0.5), at(T * (u - 0.03), tw * 0.22)]); ctx.stroke(); }
  poly(ctx, [at(T * 0.5, tw * 0.3), at(T * 0.1, tw * 0.34)]); ctx.stroke();
}

// ---------- o cordão trançado na cintura: dois fios, verde e amarelo, e o nó na frente ----------
function gngWaist(ctx, S, fr, G) {
  const s = S.R.s, tw = S.R.tw, ka = fr.fa;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];
  // o cós da calça por baixo
  gngFill(ctx, [at(8 * s, -tw * 0.62), at(8 * s, tw * 0.6), at(-6 * s, tw * 0.62), at(-6 * s, -tw * 0.64)], G.pants, G.ink, 1.6);
  // a trança: gomos alternados, inclinados
  const n = 7;
  for (let i = 0; i < n; i++) {
    const u0 = -0.62 + (i / n) * 1.22, u1 = -0.62 + ((i + 1) / n) * 1.22;
    gngFill(ctx, [at(7 * s, tw * u0), at(7 * s, tw * u1), at(1 * s, tw * (u1 + 0.07)), at(1 * s, tw * (u0 + 0.07))], i % 2 ? G.cordY : G.cordG, G.ink, 1);
  }
}

// ---------- um braço de pele; a mão vira palma chapada no chão quando está presa nele ----------
function gngArm(ctx, sh, el, hand, s, back, G, pinned, f) {
  const base = back ? G.skinShade : G.skin;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = G.skinLine; ctx.lineWidth = 10.5 * s; poly(ctx, [sh, el, hand]); ctx.stroke();
  ctx.strokeStyle = base; ctx.lineWidth = 7.6 * s; poly(ctx, [sh, el, hand]); ctx.stroke();
  // o ombro seco e o cotovelo
  ctx.fillStyle = base; circle(ctx, sh[0], sh[1], 5.4 * s); ctx.fill();
  ctx.strokeStyle = 'rgba(43,22,12,0.4)'; ctx.lineWidth = 1; circle(ctx, el[0], el[1], 2.6 * s); ctx.stroke();
  ctx.fillStyle = base; ctx.strokeStyle = G.skinLine; ctx.lineWidth = 1.4;
  if (pinned) {
    // a palma chapada: larga, os dedos abertos para os lados
    ctx.save(); ctx.translate(hand[0], Math.min(hand[1], -1)); ctx.scale(f * s, s);
    gngFill(ctx, [[-8, -4.4], [-10, -1], [-7, 0.6], [9, 0.8], [13, -1], [9, -4.2]], base, G.skinLine, 1.4);
    ctx.lineWidth = 1; ctx.strokeStyle = G.skinLine;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(6 + i * 1.6, -2.2); ctx.lineTo(11 + i * 2.4, -0.4 - (i % 2) * 1.4); ctx.stroke(); }
    ctx.restore();
    return;
  }
  const hx = hand[0] - el[0], hy = hand[1] - el[1], hl = Math.hypot(hx, hy) || 1;
  ctx.save(); ctx.translate(hand[0] + hx / hl * 3 * s, hand[1] + hy / hl * 3 * s); ctx.rotate(Math.atan2(hy, hx));
  ctx.beginPath(); ctx.ellipse(1.4 * s, 0, 7 * s, 4.6 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-1.2 * s, -4 * s, 3 * s, 1.9 * s, -0.6, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(43,22,12,0.5)'; ctx.lineWidth = 0.9;
  for (const y of [-1.6, 0.6]) { poly(ctx, [[2 * s, y * s], [7.4 * s, y * s * 0.8]]); ctx.stroke(); }
  ctx.restore();
}

// ---------- uma corda desenhada como faixa (dreads, cordão, fitas) ----------
function gngRopePts(r) { return r && r.ready ? catmullPts(r.pts.map(p => [p[0], p[1]]), 2) : null; }
// mecha esticada de lado ou para cima (no giro do aú a cabeça corre em círculo e as oito cordas saem retas atrás dela, feito
// vassoura): o desenho a abre em leque a partir da raiz, dá a cada uma uma onda própria e encurta umas mais que outras (a
// mecha que sai do plano parece mais curta); pendurada para baixo ela fica como a física deixa
const GNG_DREAD_LEQUE = 0.15, GNG_DREAD_ONDA = 7, GNG_DREAD_ENCURTA = 0.32;
function gngDreadSolta(r, i, t, s) {
  const P = r.pts, n = P.length, a = P[0], z = P[n - 1];
  let path = 0;
  for (let j = 1; j < n; j++) path += Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]);
  const cx = z[0] - a[0], cy = z[1] - a[1], chord = Math.hypot(cx, cy) || 1;
  const reta = clamp((chord / (path || 1) - 0.78) / 0.18, 0, 1), deitada = clamp(1.2 - Math.max(0, cy) / chord * 1.2, 0, 1), k = reta * deitada;
  if (k < 0.02) return P.map(p => [p[0], p[1]]);
  const ang = (i - 3.5) * GNG_DREAD_LEQUE * k, c = Math.cos(ang), sn = Math.sin(ang), nx = -cy / chord, ny = cx / chord;
  const enc = 1 - GNG_DREAD_ENCURTA * k * (((i * 3) % 4) / 3);
  return P.map((p, j) => {
    const u = j / (n - 1), dx = (p[0] - a[0]) * enc, dy = (p[1] - a[1]) * enc;
    const w = Math.sin(u * Math.PI * 1.7 + i * 1.9 + t * 0.25) * GNG_DREAD_ONDA * s * k * u;
    return [a[0] + dx * c - dy * sn + nx * w, a[1] + dx * sn + dy * c + ny * w];
  });
}
function gngDread(ctx, r, s, G, i = 0, t = 0) {
  if (!r || !r.ready) return;
  const pts = catmullPts(gngDreadSolta(r, i, t, s), 2);
  if (!pts || pts.length < 3) return;
  const rb = gngRibbon(pts, k => lerp(6.4, 4, k) * s);
  gngFill(ctx, rb.outline, G.dread, null);
  // os gomos da mecha e o fio de luz ocre (lê em palco escuro)
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1;
  for (let i = 2; i < pts.length - 1; i += 2) { poly(ctx, [rb.L[i], rb.R[i]]); ctx.stroke(); }
  ctx.strokeStyle = G.dreadHi; ctx.lineWidth = 1.3 * s; ctx.lineCap = 'round'; poly(ctx, rb.L.slice(1)); ctx.stroke();
  const tip = pts[pts.length - 1];
  if (r.conta) {
    // a conta de madeira na ponta
    const a = pts[pts.length - 2], ang = Math.atan2(tip[1] - a[1], tip[0] - a[0]);
    ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(ang);
    ctx.beginPath(); ctx.ellipse(0, 0, 4.2 * s, 3.4 * s, 0, 0, TAU); ctx.fillStyle = G.bead; ctx.fill(); ctx.strokeStyle = GNG_INK; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,236,190,0.7)'; ctx.lineWidth = 0.9; poly(ctx, [[-1.6 * s, -1.8 * s], [1.4 * s, -1.9 * s]]); ctx.stroke();
    ctx.restore();
  } else { ctx.fillStyle = G.dread; circle(ctx, tip[0], tip[1], 2 * s); ctx.fill(); }
}
// as pontas do cordão: trança de dois fios, a borla, e (na longa) os três nós da Malícia
function gngCordTail(ctx, r, s, G, ex, long) {
  const pts = gngRopePts(r);
  if (!pts || pts.length < 3) return;
  ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
  ctx.strokeStyle = GNG_INK; ctx.lineWidth = 6.4 * s; poly(ctx, pts); ctx.stroke();
  for (let i = 0; i < pts.length - 1; i++) {
    ctx.strokeStyle = (i >> 1) % 2 ? G.cordY : G.cordG; ctx.lineWidth = 4.2 * s;
    poly(ctx, [pts[i], pts[i + 1]]); ctx.stroke();
  }
  // a borla: três fios abertos
  const n = pts.length, tip = pts[n - 1], a = pts[n - 2], dx = tip[0] - a[0], dy = tip[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  ctx.lineCap = 'round';
  for (const k of [-1, 0, 1]) {
    const e = [tip[0] + (ux * 8 - uy * k * 3.4) * s, tip[1] + (uy * 8 + ux * k * 3.4) * s];
    ctx.strokeStyle = GNG_INK; ctx.lineWidth = 3.2 * s; poly(ctx, [tip, e]); ctx.stroke();
    ctx.strokeStyle = k ? G.cordY : G.cordG; ctx.lineWidth = 1.8 * s; poly(ctx, [tip, e]); ctx.stroke();
  }
  if (!long) return;
  // os três nós: acendem em 30, 60 e 90 de Malícia e dão um salto quando mudam
  for (let k = 0; k < 3; k++) {
    const p = pts[Math.round((0.28 + k * 0.24) * (n - 1))], on = ex ? k < ex.nos : k < 1, pulse = ex ? ex.noT[k] : 0, rr = (4.4 + pulse * 3) * s;
    if (on) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(p[0], p[1], 1, p[0], p[1], rr * 3.2);
      g.addColorStop(0, `rgba(255,215,90,${0.42 + pulse * 0.4})`); g.addColorStop(1, 'rgba(255,215,90,0)');
      ctx.fillStyle = g; circle(ctx, p[0], p[1], rr * 3.2); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = on ? G.cordY : '#1d5236'; circle(ctx, p[0], p[1], rr); ctx.fill();
    ctx.strokeStyle = GNG_INK; ctx.lineWidth = 1.4; circle(ctx, p[0], p[1], rr); ctx.stroke();
    if (on) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; circle(ctx, p[0] - rr * 0.3, p[1] - rr * 0.3, rr * 0.3); ctx.fill(); }
  }
}
function gngPatua(ctx, r, s, G) {
  const pts = gngRopePts(r);
  if (!pts || pts.length < 3) return;
  ctx.lineCap = 'round';
  ctx.strokeStyle = GNG_INK; ctx.lineWidth = 2.6 * s; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = G.leather; ctx.lineWidth = 1.3 * s; poly(ctx, pts); ctx.stroke();
  // o saquinho: um só, de couro cor de terra, amarrado em cima
  const n = pts.length, tip = pts[n - 1], a = pts[n - 3], ang = Math.atan2(tip[1] - a[1], tip[0] - a[0]) - Math.PI / 2;
  ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(ang); ctx.scale(s, s);
  gngFill(ctx, [[-2, -1], [-4.4, 3], [-3.4, 7], [0, 8.4], [3.4, 7], [4.4, 3], [2, -1]], G.patua, GNG_INK, 1.3);
  ctx.strokeStyle = G.leather; ctx.lineWidth = 1.4; poly(ctx, [[-2.4, 0.4], [2.4, 0.4]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,190,0.5)'; ctx.lineWidth = 0.9; poly(ctx, [[-2.2, 3.4], [-1.6, 6]]); ctx.stroke();
  ctx.restore();
}
function gngFitas(ctx, ex, s, G) {
  if (!ex) return;
  const cols = [G.cordG, G.cordY, G.pants];
  ctx.lineCap = 'round';
  ex.fitas.forEach((r, i) => {
    const pts = gngRopePts(r);
    if (!pts) return;
    ctx.strokeStyle = GNG_INK; ctx.lineWidth = 3.4 * s; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = cols[i % 3]; ctx.lineWidth = 2 * s; poly(ctx, pts); ctx.stroke();
  });
}

// ---------- a cabeça: uns 40 anos, a faixa amarela na testa e as raízes dos dreads ----------
function gngHead(ctx, S, G) {
  const H = gngHeadFrame(S), hr = H.hr, c = S.head, s = S.R.s, at = H.at;
  // pescoço
  ctx.lineCap = 'round';
  ctx.strokeStyle = G.skinLine; ctx.lineWidth = 9.4 * s; poly(ctx, [S.neck, gngMix(S.neck, c, 0.6)]); ctx.stroke();
  ctx.strokeStyle = G.skinShade; ctx.lineWidth = 6.4 * s; poly(ctx, [S.neck, gngMix(S.neck, c, 0.6)]); ctx.stroke();
  // rosto
  ctx.fillStyle = G.skin; circle(ctx, c[0], c[1], hr); ctx.fill();
  // a sombra do maxilar e a barba curta, já com fios grisalhos
  gngFill(ctx, [at(-0.5, 0.88), at(-0.94, 0.36), at(-1.0, -0.1), at(-0.62, 0.1), at(-0.4, 0.56)], G.skinShade, null);
  gngFill(ctx, [at(-0.56, 0.9), at(-0.98, 0.5), at(-1.06, 0.2), at(-0.74, 0.34), at(-0.52, 0.66)], G.dread, null);
  ctx.strokeStyle = 'rgba(200,196,188,0.6)'; ctx.lineWidth = 0.9; poly(ctx, [at(-0.7, 0.62), at(-0.94, 0.42)]); ctx.stroke();
  ctx.strokeStyle = G.skinLine; ctx.lineWidth = 2.2; circle(ctx, c[0], c[1], hr); ctx.stroke();
  // a massa das raízes: o alto e a nuca, por baixo da faixa
  gngFill(ctx, [at(0.36, 0.8), at(0.74, 0.66), at(1.06, 0.16), at(1.0, -0.44), at(0.62, -0.94), at(-0.1, -1.08), at(-0.62, -0.84), at(-0.34, -0.5), at(0.1, -0.3), at(0.34, 0.2)], G.dread, null);
  ctx.strokeStyle = G.dreadHi; ctx.lineWidth = 1.2;
  for (const [a0, b0, a1, b1] of [[0.96, 0.1, 0.5, -0.5], [0.84, -0.3, 0.2, -0.72], [0.56, -0.74, -0.2, -0.88]]) { poly(ctx, [at(a0, b0), at(a1, b1)]); ctx.stroke(); }
  // a faixa amarela, sem pontas: dá a volta na testa
  gngFill(ctx, [at(0.52, 0.86), at(0.3, 0.98), at(0.16, -0.36), at(0.4, -0.62)], G.band, GNG_INK, 1.4);
  ctx.strokeStyle = G.bandDark; ctx.lineWidth = 1.2; poly(ctx, [at(0.26, 0.9), at(0.18, -0.3)]); ctx.stroke();
  // orelha, sobrancelha, olho, nariz e boca
  ctx.strokeStyle = G.skinLine; ctx.lineWidth = 1.2; ctx.beginPath(); const e0 = at(0.04, -0.2); ctx.arc(e0[0], e0[1], hr * 0.2, 0, TAU); ctx.fillStyle = G.skinShade; ctx.fill(); ctx.stroke();
  ctx.strokeStyle = GNG_INK; ctx.lineWidth = 1.8; poly(ctx, [at(0.14, 0.34), at(0.2, 0.84)]); ctx.stroke();
  const eye = at(0.0, 0.6);
  gngFill(ctx, [[eye[0] - H.nx * hr * 0.2, eye[1] - H.ny * hr * 0.2], [eye[0] + H.ux * hr * 0.09, eye[1] + H.uy * hr * 0.09], [eye[0] + H.nx * hr * 0.26, eye[1] + H.ny * hr * 0.26], [eye[0] - H.ux * hr * 0.07, eye[1] - H.uy * hr * 0.07]], GNG_INK, null);
  ctx.fillStyle = '#f6efe0'; circle(ctx, eye[0] + H.nx * hr * 0.07, eye[1] + H.ny * hr * 0.07, 1.4 * s); ctx.fill();
  ctx.strokeStyle = G.skinLine; ctx.lineWidth = 1.5; poly(ctx, [at(-0.04, 0.98), at(-0.2, 1.12), at(-0.3, 1.0)]); ctx.stroke();
  // a boca: meio sorriso de quem já sabe a resposta
  ctx.lineWidth = 1.2; ctx.beginPath(); const m0 = at(-0.5, 0.6), m1 = at(-0.58, 0.8), m2 = at(-0.46, 0.94); ctx.moveTo(m0[0], m0[1]); ctx.quadraticCurveTo(m1[0], m1[1], m2[0], m2[1]); ctx.stroke();
}

// ---------- HUD: o cordão pendurado em U debaixo do medidor ----------
const GNG_HUD = [{ n: -1, t: 0, f: -1 }, { n: -1, t: 0, f: -1 }];
function gngHudCord(ctx, M, F, B) {
  const K = B.K, left = B.side === 0, mal = clamp(F.gngMal === undefined ? 30 : F.gngMal, 0, 100), G = GNG_DEF.look.gng;
  const st = GNG_HUD[B.side], nos = (mal >= 30 ? 1 : 0) + (mal >= 60 ? 1 : 0) + (mal >= 90 ? 1 : 0);
  if (st.n !== nos) { if (st.n >= 0) st.t = 1; st.n = nos; }
  if (M && M.frame !== st.f) { st.f = M.frame; st.t *= 0.92; }
  const x0 = B.x, x1 = B.x + B.w, y0 = B.y + B.h + 3 * K, sag = 14 * K, N = 40;
  // u = 0 na ponta presa do lado do lutador, 1 na outra: a Malícia enche a partir do lado dele
  const P = u => { const v = left ? u : 1 - u; return [lerp(x0, x1, v), y0 + sag * 4 * v * (1 - v)]; };
  const seg = (a, b) => { ctx.beginPath(); for (let i = 0; i <= N; i++) { const u = lerp(a, b, i / N), p = P(u); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); } ctx.stroke(); };
  ctx.save(); ctx.lineCap = 'butt';
  ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 7.5 * K; seg(0, 1);
  // dez gomos, verde e amarelo: cheios até a Malícia, apagados depois
  for (let i = 0; i < 10; i++) {
    const a = i / 10, b = (i + 1) / 10, fill = clamp((mal / 100 - a) / 0.1, 0, 1);
    ctx.lineWidth = 4.6 * K;
    ctx.strokeStyle = i % 2 ? 'rgba(120,98,30,0.55)' : 'rgba(24,74,44,0.6)'; seg(a + 0.006, b - 0.006);
    if (fill > 0) { ctx.strokeStyle = i % 2 ? G.cordY : G.cordG; seg(a + 0.006, lerp(a, b, fill) - 0.006 * fill); }
  }
  // os três nós gordos (30, 60, 90): acesos quando a Malícia passa por eles; balançam quando mudam
  for (let k = 0; k < 3; k++) {
    const u = [0.3, 0.6, 0.9][k], p = P(u), on = k < nos, r = (5 + (on ? 0.8 : 0)) * K, sw = Math.sin((M ? M.frame : 0) * 0.5 + k) * st.t * 5 * K;
    ctx.fillStyle = on ? G.cordY : '#1d3a2a'; circle(ctx, p[0], p[1] + sw, r); ctx.fill();
    ctx.strokeStyle = '#000'; ctx.lineWidth = 1.6 * K; circle(ctx, p[0], p[1] + sw, r); ctx.stroke();
    if (on) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; circle(ctx, p[0] - r * 0.3, p[1] + sw - r * 0.3, r * 0.28); ctx.fill(); }
  }
  ctx.restore();
}
const GNG_ROT_TXT = { 1: ['LEU A GUARDA', '#7be0a0'], 2: ['LEU O GOLPE', '#ffe07a'], 3: ['FLOREIO', '#fff1c2'], 4: ['ESQUIVOU', '#9fe8ff'], 5: ['PEGO NA MENTIRA', '#ff8a6a'], 6: ['CHAMADA', '#ffcf3d'] };

if (typeof GNG_DEF !== 'undefined') Object.assign(GNG_DEF.look, {
  attach: gngAttach,
  hudLabel(M, F) {
    if (F.gngMal === undefined) return null;
    if (F.gngRotT > 0 && GNG_ROT_TXT[F.gngRot]) return { text: GNG_ROT_TXT[F.gngRot][0], color: GNG_ROT_TXT[F.gngRot][1] };
    if (F.gngMal >= 90) return { text: 'MANDINGA', color: '#ffe07a' };
    if (F.gngMal < 30) return { text: 'SEM MALÍCIA', color: '#b9b2a2' };
    return { text: 'MALÍCIA ' + Math.round(F.gngMal), color: '#ffcf3d' };
  },
  hudDraw(ctx, M, F, B) { gngHudCord(ctx, M, F, B); },
  // atrás do corpo: os dreads de trás e as fitas do pulso
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, G = GNG_DEF.look.gng;
    if (!ex) return;
    ctx.save(); ctx.globalAlpha = vis;
    for (let i = 0; i < 6; i++) gngDread(ctx, ex.dreads[i], s, G, i, ex.t);
    gngFitas(ctx, ex, s, G);
    ctx.restore();
  },
  // o corpo: braço de trás, perna de trás, tronco, perna da frente, cintura, patuá, cabeça e as mechas do rosto
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, G = GNG_DEF.look.gng, fr = gngFrame(S), ap = view.gngAp;
    ctx.save(); ctx.globalAlpha = vis;
    gngArm(ctx, S.sh, S.eB, S.hB, s, true, G, !!(ap && ap.B.pin), fr.f);
    gngLeg(ctx, S, S.kB, S.fB, s, true, G, view, 'barraB');
    gngTorso(ctx, S, fr, G);
    gngLeg(ctx, S, S.kF, S.fF, s, false, G, view, 'barraF');
    gngWaist(ctx, S, fr, G);
    gngHead(ctx, S, G);
    if (ex) { gngPatua(ctx, ex.patua, s, G); for (let i = 6; i < GNG_DREAD_N; i++) gngDread(ctx, ex.dreads[i], s, G, i, ex.t); }
    ctx.restore();
  },
  // na frente: as pontas do cordão (com os nós da Malícia) e o braço da frente
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, G = GNG_DEF.look.gng, fr = gngFrame(S), ap = view.gngAp;
    ctx.save(); ctx.globalAlpha = vis;
    if (ex) {
      gngCordTail(ctx, ex.cordao[1], s, G, ex, false);
      gngCordTail(ctx, ex.cordao[0], s, G, ex, true);
      // o nó da cintura, por cima das pontas
      if (ex.no) { ctx.fillStyle = G.cordG; circle(ctx, ex.no[0], ex.no[1], 5 * s); ctx.fill(); ctx.strokeStyle = GNG_INK; ctx.lineWidth = 1.4; circle(ctx, ex.no[0], ex.no[1], 5 * s); ctx.stroke(); ctx.fillStyle = G.cordY; circle(ctx, ex.no[0], ex.no[1], 2.2 * s); ctx.fill(); }
    }
    gngArm(ctx, S.sh, S.eF, S.hF, s, false, G, !!(ap && ap.F.pin), fr.f);
    ctx.restore();
  },
});
