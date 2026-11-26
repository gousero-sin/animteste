// The Ocean Dawn — Koi, a Carpa que Sobe a Cachoeira: desenho do corpo, das peças e o HUD.
// Torso nu de pele morena com a PINTURA DE ESCAMAS KOHAKU nos ombros e nas costas (branco com manchas vermelhas, fileiras
// de escamas em arco e um toque de preto), calça larga índigo presa na canela por um cordão vermelho, pés descalços. A
// cabeça tem o cabelo preso no alto num RABO que termina numa nadadeira de duas pontas e a mancha vermelha TANCHO na
// testa. As MANGAS soltas e a FAIXA da cintura são nadadeiras: brancas e translúcidas, com raios, a ponta virando água e
// a mancha kohaku perto da raiz; abrem em leque no golpe. Em volta, as duas carpas d'água (a clara e a escura). Na
// Carpa Dourada as escamas ganham fio de ouro e o olho brilha; no Dragão nascem chifres e bigodes d'água na cabeça e o
// corpo de dragão atrás. Contorno de tinta em tudo: lê em fundo claro (o amanhecer) e escuro (a noite).
// HUD: barra em três trechos (Carpa, Dourada, Dragão) com a silhueta da forma atual; rótulo CARPA / CARPA DOURADA /
// DRAGÃO / RECUOU.
'use strict';

function koiFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function koiSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
const koiMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// brilho macio (aditivo) em volta de um ponto
function koiGlow(ctx, p, r, a, rgb = KOI_GOLD_RGB) {
  if (a < 0.02) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.2, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.5 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// faixa afinada ao longo de uma polilinha (lados L e R), devolve o contorno
function koiRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = koiSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}

// ---------- calça larga, presa na canela, e o pé descalço ----------
function koiLeg(ctx, S, knee, foot, s, back, look) {
  const P = look.pants, sk = look.skin, hip = S.hip;
  const tie = koiMix(knee, foot, 0.74), ank = koiMix(knee, foot, 0.93);
  // o pano: largo na coxa, mais largo no joelho (folgado), afinando até o cordão
  const th = koiMix(hip, knee, 0.5);
  const pts = [hip, th, knee, koiMix(knee, tie, 0.5), tie];
  const rb = koiRibbon(pts, 26 * s, 13 * s, 7 * s);
  koiFill(ctx, rb.outline, back ? P.shade : P.base, P.line, 1.6);
  // dobras do pano (atrás do joelho e na canela)
  ctx.strokeStyle = back ? 'rgba(0,0,0,0.35)' : P.hi; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  for (const u of [0.38, 0.62]) {
    const i = Math.round(u * (rb.L.length - 1)), a = rb.L[i], b = rb.R[i], m = koiMix(a, b, 0.5);
    ctx.beginPath(); ctx.moveTo(lerp(a[0], m[0], 0.2), lerp(a[1], m[1], 0.2)); ctx.quadraticCurveTo(m[0] + (knee[0] - hip[0]) * 0.06, m[1] + 4 * s, lerp(b[0], m[0], 0.3), lerp(b[1], m[1], 0.3)); ctx.stroke();
  }
  // a canela à mostra e o cordão vermelho cruzado
  const sh = koiSide(tie, ank, 4.6 * s);
  koiFill(ctx, [[tie[0] + sh[0], tie[1] + sh[1]], [ank[0] + sh[0] * 0.9, ank[1] + sh[1] * 0.9], [ank[0] - sh[0] * 0.9, ank[1] - sh[1] * 0.9], [tie[0] - sh[0], tie[1] - sh[1]]], back ? sk.shade : sk.base, sk.line, 1.3);
  const c0 = koiMix(tie, ank, 0.05), c1 = koiMix(tie, ank, 0.28), w = koiSide(tie, ank, 7.5 * s);
  ctx.strokeStyle = P.line; ctx.lineWidth = 4.2 * s;
  poly(ctx, [[c0[0] + w[0], c0[1] + w[1]], [c0[0] - w[0], c0[1] - w[1]]]); ctx.stroke();
  ctx.strokeStyle = P.cord; ctx.lineWidth = 2.6 * s;
  poly(ctx, [[c0[0] + w[0], c0[1] + w[1]], [c0[0] - w[0], c0[1] - w[1]]]); ctx.stroke();
  ctx.lineWidth = 1.6 * s;
  poly(ctx, [[c0[0] + w[0] * 0.7, c0[1] + w[1] * 0.7], [c1[0] - w[0] * 0.5, c1[1] - w[1] * 0.5]]); ctx.stroke();
  poly(ctx, [[c0[0] - w[0] * 0.7, c0[1] - w[1] * 0.7], [c1[0] + w[0] * 0.5, c1[1] + w[1] * 0.5]]); ctx.stroke();
  // o pé descalço, na ponta
  const f = Math.sign(S.face) || 1, up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  koiFill(ctx, [[-7, -10], [-9, -3], [-3, 0], [16, 1], [20, -2], [15, -6], [5, -9]], back ? sk.shade : sk.base, sk.line, 1.5);
  ctx.restore();
}

// ---------- o torso nu com a pintura kohaku ----------
function koiTorso(ctx, S, fr, look, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.05, ka = fr.fa, sk = look.skin, K = look.koi;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];
  // peito largo, cintura fina: o tronco de nadador
  const body = [at(T * 1.0, -tw * 0.5), at(T * 0.86, -tw * 0.72), at(T * 0.5, -tw * 0.62), at(T * 0.16, -tw * 0.55), at(-4 * s, -tw * 0.6),
    at(-4 * s, tw * 0.58), at(T * 0.22, tw * 0.52), at(T * 0.62, tw * 0.7), at(T * 0.88, tw * 0.64), at(T * 1.0, tw * 0.36)];
  koiFill(ctx, body, sk.base, null);
  // sombra das costas e luz no peito
  koiFill(ctx, [at(T * 0.98, -tw * 0.5), at(T * 0.86, -tw * 0.72), at(T * 0.5, -tw * 0.62), at(T * 0.16, -tw * 0.55), at(T * 0.16, -tw * 0.25), at(T * 0.9, -tw * 0.3)], sk.shade, null);
  ctx.save();
  poly(ctx, body); ctx.closePath(); ctx.clip();
  // a pintura: branco nas costas e nos ombros, com as manchas vermelhas e um toque de preto
  const white = [at(T * 1.04, -tw * 0.8), at(T * 1.04, tw * 0.5), at(T * 0.86, tw * 0.3), at(T * 0.7, -tw * 0.1), at(T * 0.42, -tw * 0.32), at(T * 0.2, -tw * 0.85)];
  koiFill(ctx, white, K.white, null);
  const red = (a, b, rx, ry, rot) => { const p = at(a, b); ctx.beginPath(); ctx.ellipse(p[0], p[1], rx * s, ry * s, Math.atan2(fr.uy, fr.ux) + rot, 0, TAU); ctx.fill(); };
  ctx.fillStyle = K.red;
  red(T * 0.86, -tw * 0.36, 12, 8, 0.4); red(T * 0.6, -tw * 0.56, 9, 6, -0.3); red(T * 0.98, tw * 0.22, 7, 6, 0.2);
  ctx.fillStyle = K.redDeep; red(T * 0.84, -tw * 0.48, 4, 3, 0.4);
  ctx.fillStyle = K.black; red(T * 0.48, -tw * 0.42, 3.4, 2.2, 0.9);
  // fileiras de escamas em arco sobre o branco (no ouro, um fio dourado acende nelas)
  const gold = ex ? ex.goldW : 0;
  ctx.lineWidth = 1; ctx.strokeStyle = gold > 0.05 ? `rgba(${KOI_GOLD_RGB},${0.45 + 0.5 * gold})` : 'rgba(158,38,24,0.45)';
  const ang = Math.atan2(fr.ny, fr.nx);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const p = at(T * (0.5 + r * 0.14), -tw * (0.62 - c * 0.24) + (r % 2) * tw * 0.12);
    ctx.beginPath(); ctx.arc(p[0], p[1], 4.4 * s, ang + Math.PI * 0.15, ang + Math.PI * 0.85); ctx.stroke();
  }
  ctx.restore();
  koiFill(ctx, body, null, sk.line, 1.8);
  // Dourada: um fio de ouro contorna o tronco por dentro da tinta (a carpa que já brilha)
  if (gold > 0.05) { ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip(); koiFill(ctx, body, null, `rgba(${KOI_GOLD_RGB},${0.75 * gold})`, 3.2); ctx.restore(); }
  // o peito: duas linhas de músculo leves
  ctx.strokeStyle = 'rgba(42,24,16,0.4)'; ctx.lineWidth = 1.1;
  poly(ctx, [at(T * 0.78, tw * 0.62), at(T * 0.7, tw * 0.1)]); ctx.stroke();
  poly(ctx, [at(T * 0.42, tw * 0.45), at(T * 0.36, tw * 0.05)]); ctx.stroke();
  // a cintura: a faixa kohaku enrolada (vermelho com uma volta branca), larga, e o nó na frente; as pontas em forma de
  // nadadeira saem de trás (koiFin 'sash')
  const band = [at(12 * s, -tw * 0.7), at(12 * s, tw * 0.68), at(-8 * s, tw * 0.66), at(-8 * s, -tw * 0.68)];
  koiFill(ctx, band, K.red, KOI_INK, 1.6);
  koiFill(ctx, [at(5 * s, -tw * 0.69), at(5 * s, tw * 0.67), at(0, tw * 0.67), at(0, -tw * 0.69)], K.white, null);
  if (ex && ex.goldW > 0.05) { ctx.strokeStyle = `rgba(${KOI_GOLD_RGB},${0.9 * ex.goldW})`; ctx.lineWidth = 1.2; poly(ctx, [at(11 * s, -tw * 0.68), at(11 * s, tw * 0.66)]); ctx.stroke(); }
  const knot = at(2 * s, tw * 0.66);
  koiFill(ctx, [knot, at(-14 * s, tw * 0.9), at(-18 * s, tw * 0.74)], K.red, KOI_INK, 1.2);
  ctx.fillStyle = K.red; circle(ctx, knot[0], knot[1], 4.2 * s); ctx.fill();
  ctx.strokeStyle = KOI_INK; ctx.lineWidth = 1.3; circle(ctx, knot[0], knot[1], 4.2 * s); ctx.stroke();
}

// Carpa Dourada e Dragão: escamas de luz que se soltam do corpo e sobem devagar (só desenho; o tempo é o da vista)
function koiScaleGlints(ctx, S, ex, s) {
  const k = ex ? Math.max(ex.goldW, ex.drW) : 0;
  if (k < 0.05) return;
  const fr = koiFrame(S), rgb = ex.drW > 0.5 ? KOI_WATER_RGB : KOI_GOLD_RGB;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    const u = ((ex.t * (0.006 + i * 0.0009) + i * 0.143) % 1), side = ((i * 37) % 11) / 10 - 0.5;
    const a = Math.sin(Math.PI * u) * k;
    const x = S.hip[0] + fr.ux * (40 + 90 * u) * s + fr.nx * side * 56 * s, y = S.hip[1] + fr.uy * (40 + 90 * u) * s + fr.ny * side * 56 * s - 30 * u * s;
    const r = (2.2 + (i % 3)) * s, rot = ex.t * 0.05 + i;
    ctx.fillStyle = `rgba(${rgb},${0.75 * a})`;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.55, rot, 0, TAU); ctx.fill();
    ctx.fillStyle = `rgba(255,255,255,${0.6 * a})`; circle(ctx, x, y, r * 0.35); ctx.fill();
  }
  ctx.restore();
}

// ---------- braço de pele por cima do traço, com o ombro pintado ----------
function koiArm(ctx, sh, el, hand, s, back, look, ex) {
  const sk = look.skin, K = look.koi, base = back ? sk.shade : sk.base;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = sk.line; ctx.lineWidth = 11 * s; poly(ctx, [sh, el, hand]); ctx.stroke();
  ctx.strokeStyle = base; ctx.lineWidth = 8 * s; poly(ctx, [sh, el, hand]); ctx.stroke();
  // o ombro: o branco kohaku com uma mancha vermelha
  const cap = koiMix(sh, el, 0.18);
  ctx.fillStyle = K.white; circle(ctx, cap[0], cap[1], 6.6 * s); ctx.fill();
  ctx.fillStyle = K.red; circle(ctx, cap[0] + (el[0] - sh[0]) * 0.06, cap[1] + (el[1] - sh[1]) * 0.06, 3.4 * s); ctx.fill();
  if (ex && ex.goldW > 0.05) { ctx.strokeStyle = `rgba(${KOI_GOLD_RGB},${0.8 * ex.goldW})`; ctx.lineWidth = 1.2; circle(ctx, cap[0], cap[1], 6.6 * s); ctx.stroke(); }
  // a mão: palma aberta como nadadeira; no Dragão, garras d'água
  {
    // a palma comprida, dedos juntos (nadadeira), e o polegar
    const hx = hand[0] - el[0], hy = hand[1] - el[1], hl = Math.hypot(hx, hy) || 1, ang = Math.atan2(hy, hx);
    ctx.save(); ctx.translate(hand[0] + hx / hl * 3 * s, hand[1] + hy / hl * 3 * s); ctx.rotate(ang);
    ctx.beginPath(); ctx.ellipse(1.5 * s, 0, 7.6 * s, 4.6 * s, 0, 0, TAU); ctx.fillStyle = base; ctx.fill(); ctx.strokeStyle = sk.line; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-1.5 * s, -4 * s, 3.2 * s, 2 * s, -0.6, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(42,24,16,0.45)'; ctx.lineWidth = 0.9; poly(ctx, [[2 * s, -1.5 * s], [8 * s, -1 * s]]); ctx.stroke();
    ctx.restore();
  }
  if (ex && ex.drW > 0.05) {
    const dx = hand[0] - el[0], dy = hand[1] - el[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    ctx.strokeStyle = `rgba(${KOI_WATER_RGB},${0.9 * ex.drW})`; ctx.lineWidth = 2.2 * s;
    for (const a of [-0.5, 0, 0.5]) {
      const c = Math.cos(a), sn = Math.sin(a), vx = ux * c - uy * sn, vy = ux * sn + uy * c;
      ctx.beginPath(); ctx.moveTo(hand[0] + vx * 4 * s, hand[1] + vy * 4 * s);
      ctx.quadraticCurveTo(hand[0] + vx * 12 * s - vy * 3 * s, hand[1] + vy * 12 * s + vx * 3 * s, hand[0] + vx * 16 * s + vy * 4 * s, hand[1] + vy * 16 * s - vx * 4 * s); ctx.stroke();
    }
  }
}

// ---------- a cabeça: pele, cabelo preso no alto, rosto, tancho; chifres e bigodes d'água no Dragão ----------
function koiHead(ctx, S, ex, look) {
  const hr = S.R.hr, c = S.head, f = Math.sign(S.face) || 1, sk = look.skin, K = look.koi, s = S.R.s;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f, at = (a, b) => [c[0] + ux * a * hr + nx * b * hr, c[1] + uy * a * hr + ny * b * hr];
  const gold = ex ? ex.goldW : 0, dragon = ex ? ex.drW : 0, t = ex ? ex.t : 0;
  // pescoço
  ctx.strokeStyle = sk.line; ctx.lineWidth = 9 * s; ctx.lineCap = 'round'; poly(ctx, [S.neck, koiMix(S.neck, c, 0.6)]); ctx.stroke();
  ctx.strokeStyle = sk.shade; ctx.lineWidth = 6 * s; poly(ctx, [S.neck, koiMix(S.neck, c, 0.6)]); ctx.stroke();
  // rosto
  ctx.fillStyle = sk.base; circle(ctx, c[0], c[1], hr); ctx.fill();
  ctx.strokeStyle = sk.line; ctx.lineWidth = 2.2; circle(ctx, c[0], c[1], hr); ctx.stroke();
  // cabelo: a calota preta do alto e de trás, penteada para a raiz do rabo
  const hair = [at(0.44, 0.74), at(0.76, 0.6), at(1.08, 0.1), at(0.96, -0.5), at(0.5, -0.98), at(-0.2, -1.02), at(-0.55, -0.7), at(-0.2, -0.45), at(0.25, -0.2), at(0.42, 0.35)];
  koiFill(ctx, hair, K.black, null);
  ctx.strokeStyle = 'rgba(244,241,234,0.25)'; ctx.lineWidth = 1;
  poly(ctx, [at(0.6, 0.4), at(0.9, -0.2), at(0.85, -0.55)]); ctx.stroke();
  // tancho: a mancha vermelha redonda no ALTO da cabeça, como na carpa tancho (longe do olho e da sobrancelha, para não
  // ler como olho aceso), num campo branco de escama que a separa do cabelo preto
  const tc = at(0.7, 0.2), tr = hr * 0.21;
  ctx.fillStyle = K.white; circle(ctx, tc[0], tc[1], tr * 1.3); ctx.fill();
  ctx.fillStyle = K.red; circle(ctx, tc[0], tc[1], tr); ctx.fill();
  ctx.strokeStyle = K.redDeep; ctx.lineWidth = 1.2; circle(ctx, tc[0], tc[1], tr); ctx.stroke();
  // o nariz: um traço curto saindo do perfil
  ctx.strokeStyle = sk.line; ctx.lineWidth = 1.4; poly(ctx, [at(-0.08, 0.96), at(-0.2, 1.08), at(-0.28, 0.98)]); ctx.stroke();
  // o olho: amêndoa escura com brilho (ouro na Dourada, aceso no Dragão)
  const eye = at(0.05, 0.6);
  koiFill(ctx, [[eye[0] - nx * hr * 0.2, eye[1] - ny * hr * 0.2], [eye[0] + ux * hr * 0.1, eye[1] + uy * hr * 0.1], [eye[0] + nx * hr * 0.28, eye[1] + ny * hr * 0.28], [eye[0] - ux * hr * 0.08, eye[1] - uy * hr * 0.08]], K.black, null);
  const glint = gold > 0.3 || dragon > 0.3 ? KOI_GOLD_HI : K.white;
  ctx.fillStyle = glint; circle(ctx, eye[0] + nx * hr * 0.06, eye[1] + ny * hr * 0.06, (1.4 + dragon) * s); ctx.fill();
  if (dragon > 0.1) koiGlow(ctx, eye, hr * 0.5, dragon * 0.6);
  // sobrancelha e boca
  ctx.strokeStyle = K.black; ctx.lineWidth = 1.6;
  poly(ctx, [at(0.3, 0.3), at(0.36, 0.86)]); ctx.stroke();
  ctx.lineWidth = 1.1; poly(ctx, [at(-0.45, 0.62), at(-0.42, 0.88)]); ctx.stroke();
  // Dragão: dois chifres d'água que saem da testa para trás e os bigodes que flutuam
  if (dragon > 0.03) {
    ctx.save(); ctx.globalAlpha *= dragon; ctx.lineCap = 'round';
    for (const side of [0, 1]) {
      const r0 = at(0.75, 0.25 - side * 0.35), r1 = at(1.7, -0.3 - side * 0.5), r2 = at(2.2, -1.1 - side * 0.3);
      ctx.strokeStyle = KOI_WATER_DEEP; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(r0[0], r0[1]); ctx.quadraticCurveTo(r1[0], r1[1], r2[0], r2[1]); ctx.stroke();
      ctx.strokeStyle = KOI_WATER_C; ctx.lineWidth = 4 * s; ctx.stroke();
      ctx.strokeStyle = KOI_WATER_HI; ctx.lineWidth = 1.4 * s; ctx.stroke();
      const b = at(1.5, -0.4 - side * 0.45);
      ctx.strokeStyle = KOI_WATER_C; ctx.lineWidth = 2.6 * s; poly(ctx, [b, at(1.8, 0.1 - side * 0.4)]); ctx.stroke();
    }
    for (const side of [0, 1]) {
      const m0 = at(-0.4, 0.9 - side * 0.1), wv = Math.sin(t * 0.18 + side * 1.7) * 6 * s;
      const m1 = [m0[0] + nx * 14 * s - ux * 10 * s, m0[1] + ny * 14 * s - uy * 10 * s + wv], m2 = [m0[0] - nx * 18 * s - ux * 24 * s, m0[1] - ny * 18 * s - uy * 24 * s + wv * 1.6];
      ctx.strokeStyle = KOI_WATER_C; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.quadraticCurveTo(m1[0], m1[1], m2[0], m2[1]); ctx.stroke();
      ctx.strokeStyle = KOI_WATER_HI; ctx.lineWidth = 0.8 * s; ctx.stroke();
    }
    ctx.restore();
  }
}

// ---------- o rabo de cabelo: fita preta que termina numa nadadeira de duas pontas ----------
function koiHairTail(ctx, ex, s, vis, look) {
  if (!ex || !ex.hair.ready) return;
  const pts = catmullPts(ex.hair.pts.map(p => [p[0], p[1]]), 2), n = pts.length;
  if (n < 3) return;
  ctx.save(); ctx.globalAlpha = vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const rb = koiRibbon(pts, 9 * s, 4 * s, 2 * s);
  koiFill(ctx, rb.outline, look.koi.black, null);
  ctx.strokeStyle = 'rgba(244,241,234,0.22)'; ctx.lineWidth = 1.2; poly(ctx, pts.slice(1, Math.ceil(n * 0.7))); ctx.stroke();
  // o cordão vermelho que prende o rabo em gomos (lê como as nadadeiras dorsais da carpa)
  ctx.strokeStyle = look.koi.red; ctx.lineWidth = 2.2 * s;
  for (const u of [0.3, 0.5]) {
    const i = Math.round(u * (n - 1)), w = koiSide(pts[Math.max(0, i - 1)], pts[Math.min(n - 1, i + 1)], lerp(9, 4, u) * s * 0.62);
    poly(ctx, [[pts[i][0] + w[0], pts[i][1] + w[1]], [pts[i][0] - w[0], pts[i][1] - w[1]]]); ctx.stroke();
  }
  // a nadadeira da ponta (cauda de carpa): dois lóbulos abertos
  const a = pts[n - 2], b = pts[n - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const fin = [b, [b[0] + ux * 6 * s - uy * 13 * s, b[1] + uy * 6 * s + ux * 13 * s], [b[0] + ux * 16 * s - uy * 10 * s, b[1] + uy * 16 * s + ux * 10 * s],
    [b[0] + ux * 9 * s, b[1] + uy * 9 * s], [b[0] + ux * 16 * s + uy * 10 * s, b[1] + uy * 16 * s - ux * 10 * s], [b[0] + ux * 6 * s + uy * 13 * s, b[1] + uy * 6 * s - ux * 13 * s]];
  koiFill(ctx, fin, look.koi.black, null);
  // a amarração vermelha na raiz
  const r = koiMix(pts[0], pts[Math.min(2, n - 1)], 0.6), w = koiSide(pts[0], pts[Math.min(2, n - 1)], 6 * s);
  ctx.strokeStyle = look.koi.red; ctx.lineWidth = 3.2 * s; poly(ctx, [[r[0] + w[0], r[1] + w[1]], [r[0] - w[0], r[1] - w[1]]]); ctx.stroke();
  ctx.restore();
}

// ---------- mangas e faixa em forma de nadadeira ----------
function koiFin(ctx, view, cl, s, vis, look, ex) {
  if (!cl || !cl.ready) return;
  const sx = view.shakeX || 0, first = cl.column(0, sx), last = cl.column(cl.cols - 1, sx), mid = cl.column((cl.cols - 1) >> 1, sx);
  if (first.length < 2 || last.length < 2) return;
  const A = catmullPts(first, 2), B = catmullPts(last, 2), Cm = catmullPts(mid, 2), K = look.koi, sash = cl.cfg.koi === 'sash';
  const outline = A.concat(B.slice().reverse());
  const root = koiMix(A[0], B[0], 0.5), tip = Cm[Cm.length - 1];
  ctx.save(); ctx.globalAlpha = vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const gold = ex ? ex.goldW : 0, ang = Math.atan2(tip[1] - root[1], tip[0] - root[0]), len = Math.hypot(tip[0] - root[0], tip[1] - root[1]);
  const g = ctx.createLinearGradient(root[0], root[1], tip[0], tip[1]);
  if (sash) { g.addColorStop(0, K.red); g.addColorStop(0.5, 'rgba(216,64,44,0.95)'); g.addColorStop(0.8, 'rgba(236,150,130,0.75)'); g.addColorStop(1, `rgba(${KOI_WATER_RGB},0.45)`); }
  else { g.addColorStop(0, K.white); g.addColorStop(0.62, 'rgba(244,241,234,0.94)'); g.addColorStop(0.86, 'rgba(214,241,251,0.7)'); g.addColorStop(1, `rgba(${KOI_WATER_RGB},0.45)`); }
  poly(ctx, outline); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip();
  // as manchas kohaku: duas vermelhas na manga (uma grande perto da raiz, uma pequena no meio); na faixa, branco e o
  // toque preto
  const r = len * 0.22, blot = (u, k, side, fill) => {
    const p = koiMix(A[Math.round(u * (A.length - 1))], B[Math.round(u * (B.length - 1))], 0.5 + side);
    ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(p[0], p[1], r * k, r * k * 0.66, ang + side, 0, TAU); ctx.fill();
  };
  if (sash) { blot(0.5, 1, 0.1, K.white); blot(0.56, 0.45, -0.15, K.red); blot(0.22, 0.32, 0.2, K.black); }
  else { blot(0.26, 1, -0.12, K.red); blot(0.6, 0.55, 0.18, K.red); blot(0.3, 0.3, 0.2, K.black); }
  // os raios da nadadeira, da raiz à borda (no ouro, os raios viram fio de ouro)
  ctx.strokeStyle = gold > 0.05 ? `rgba(${KOI_GOLD_RGB},${0.4 + 0.5 * gold})` : sash ? 'rgba(20,20,22,0.4)' : 'rgba(158,38,24,0.45)';
  ctx.lineWidth = 1.1 + gold * 0.5;
  const n = Math.min(A.length, B.length);
  for (let k = 1; k < 7; k++) {
    const u = k / 7, line = [];
    for (let i = 0; i < n; i++) line.push(koiMix(A[i], B[i], u));
    poly(ctx, line); ctx.stroke();
  }
  ctx.restore();
  // a borda: tinta na raiz e nos lados (lê a 30% em fundo claro), água na ponta (a nadadeira vira água); ouro na Dourada
  ctx.strokeStyle = KOI_INK; ctx.lineWidth = 2;
  poly(ctx, A.slice(0, Math.ceil(A.length * 0.82)).reverse().concat(B.slice(0, Math.ceil(B.length * 0.82)))); ctx.stroke();
  if (gold > 0.05) { ctx.strokeStyle = `rgba(${KOI_GOLD_RGB},${0.85 * gold})`; ctx.lineWidth = 1.2; poly(ctx, A.slice(0, Math.ceil(A.length * 0.8))); ctx.stroke(); poly(ctx, B.slice(0, Math.ceil(B.length * 0.8))); ctx.stroke(); }
  ctx.strokeStyle = `rgba(${KOI_WATER_RGB},${0.7 + (ex ? ex.fan : 0) * 0.3})`; ctx.lineWidth = 2.4;
  poly(ctx, [...A.slice(Math.floor(A.length * 0.75)), ...B.slice(Math.floor(B.length * 0.75)).reverse()]); ctx.stroke();
  // gotas que pingam da ponta quando a nadadeira abre
  if (ex && ex.fan > 0.4) {
    ctx.fillStyle = `rgba(${KOI_WATER_RGB},0.8)`;
    for (let i = 0; i < 3; i++) { const q = koiMix(A[A.length - 1], B[B.length - 1], (i + 0.5) / 3); circle(ctx, q[0], q[1] + ((ex.t * 3 + i * 7) % 14) * s, 1.8 * s); ctx.fill(); }
  }
  ctx.restore();
}
const koiCloth = (view, kind) => (view.cloths || []).find(c => c.cfg.koi === kind);

// ---------- as duas carpas d'água ----------
function koiCarpShape(ctx, x, y, dir, s, light, alpha, t) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(dir * s, s);
  ctx.globalAlpha *= alpha;
  const wig = Math.sin(t * 0.4) * 4;
  const body = light ? 'rgba(236,248,252,0.92)' : 'rgba(30,86,120,0.9)', edge = light ? KOI_WATER_DEEP : '#0d2a3c';
  // cauda que abana
  koiFill(ctx, [[-14, 0], [-26, -8 + wig], [-23, 0], [-26, 8 + wig]], light ? 'rgba(214,241,251,0.85)' : 'rgba(42,111,147,0.85)', edge, 1.1);
  // corpo
  ctx.beginPath(); ctx.ellipse(0, 0, 16, 6.5, 0, 0, TAU); ctx.fillStyle = body; ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 1.3; ctx.stroke();
  // manchas: kohaku d'água na clara, ouro na escura
  ctx.fillStyle = light ? 'rgba(216,64,44,0.85)' : 'rgba(242,182,60,0.75)';
  ctx.beginPath(); ctx.ellipse(2, -2, 5, 3, 0.3, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-8, 1, 3, 2, -0.2, 0, TAU); ctx.fill();
  // nadadeiras e olho; bigodes
  koiFill(ctx, [[2, 4], [-4, 11], [-6, 5]], light ? 'rgba(214,241,251,0.8)' : 'rgba(42,111,147,0.8)', null);
  ctx.fillStyle = light ? KOI_INK : '#d6f1fb'; circle(ctx, 10, -1.5, 1.4); ctx.fill();
  ctx.strokeStyle = edge; ctx.lineWidth = 0.8; poly(ctx, [[15, 1], [20, 4 + wig * 0.3]]); ctx.stroke();
  // brilho
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.2; poly(ctx, [[-4, -4.5], [8, -4.5]]); ctx.stroke();
  ctx.restore();
}
function koiCarps(ctx, ex, front, s, vis) {
  if (!ex || !ex.carps.ready) return;
  for (let i = 0; i < ex.carps.items.length; i++) {
    const q = ex.carps.items[i];
    if ((q.depth >= 0) !== front) continue;
    const tr = ex.trails[i];
    // o rastro: gotas que esmaecem
    ctx.save(); ctx.globalAlpha = vis;
    for (let k = 0; k < tr.length - 1; k += 2) {
      const a = (k / tr.length) * 0.5;
      ctx.fillStyle = `rgba(${q.light ? KOI_WATER_RGB : KOI_DEEP_RGB},${a})`; circle(ctx, tr[k][0], tr[k][1], (1.4 + k * 0.3) * s); ctx.fill();
    }
    ctx.restore();
    const depthK = front ? 1 : 0.82;
    ctx.save(); ctx.globalAlpha = vis;
    koiCarpShape(ctx, q.x, q.y, q.dir || 1, s * depthK * (1 + ex.goldW * 0.12 + ex.drW * 0.18), q.light, front ? 1 : 0.75, ex.t + i * 9);
    ctx.restore();
  }
}

// ---------- o corpo de dragão d'água ----------
function koiDragonBody(ctx, ex, s, vis) {
  if (!ex || ex.drW < 0.02) return;
  const pts = catmullPts(ex.tail.map(p => [p[0], p[1]]), 2), n = pts.length;
  if (n < 4) return;
  ctx.save(); ctx.globalAlpha = vis * ex.drW; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const rb = koiRibbon(pts, 26 * s, 7 * s, 8 * s);
  const g = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[n - 1][0], pts[n - 1][1]);
  g.addColorStop(0, 'rgba(95,182,217,0.9)'); g.addColorStop(0.7, 'rgba(95,182,217,0.7)'); g.addColorStop(1, 'rgba(214,241,251,0.35)');
  koiFill(ctx, rb.outline, g, KOI_WATER_DEEP, 2);
  // a crista: espinhos d'água ao longo do lado de cima
  ctx.fillStyle = 'rgba(214,241,251,0.85)';
  for (let i = 2; i < rb.L.length - 2; i += 3) {
    const a = rb.L[i], b = rb.L[i + 1], up = koiSide(b, a, 9 * s * (1 - i / rb.L.length));
    koiFill(ctx, [a, [lerp(a[0], b[0], 0.5) + up[0], lerp(a[1], b[1], 0.5) + up[1]], b], null, null);
    ctx.fill();
  }
  // escamas em arco e o fio claro do miolo
  ctx.strokeStyle = 'rgba(42,111,147,0.55)'; ctx.lineWidth = 1;
  for (let i = 2; i < n - 2; i += 2) { const p = pts[i]; ctx.beginPath(); ctx.arc(p[0], p[1], 5 * s * (1 - i / n * 0.6), 0, Math.PI); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2 * s; poly(ctx, pts.slice(0, Math.ceil(n * 0.8))); ctx.stroke();
  // a cauda do dragão: nadadeira grande e aberta
  const a = pts[n - 2], b = pts[n - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  koiFill(ctx, [b, [b[0] + ux * 10 * s - uy * 22 * s, b[1] + uy * 10 * s + ux * 22 * s], [b[0] + ux * 28 * s - uy * 14 * s, b[1] + uy * 28 * s + ux * 14 * s],
    [b[0] + ux * 16 * s, b[1] + uy * 16 * s], [b[0] + ux * 28 * s + uy * 14 * s, b[1] + uy * 28 * s - ux * 14 * s], [b[0] + ux * 10 * s + uy * 22 * s, b[1] + uy * 10 * s - ux * 22 * s]],
  'rgba(214,241,251,0.75)', KOI_WATER_DEEP, 1.4);
  ctx.restore();
}

// ---------- o arco d'água que sai da mão da frente (sigil) ----------
function koiWaterArc(ctx, S, s, heat, t) {
  if (!S.sigil) return;
  const a = S.hF, b = S.sigil, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  if (L < 6) return;
  const c = [lerp(a[0], b[0], 0.5) - dy * 0.22, lerp(a[1], b[1], 0.5) + dx * 0.22 - 6];
  ctx.save(); ctx.lineCap = 'round';
  const path = () => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]); };
  path(); ctx.strokeStyle = KOI_WATER_DEEP; ctx.lineWidth = (9 + heat * 4) * s; ctx.stroke();
  path(); ctx.strokeStyle = KOI_WATER_C; ctx.lineWidth = (6.5 + heat * 3) * s; ctx.stroke();
  path(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.8 * s; ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.07 + i * 0.25) % 1), x = b[0] + dx / L * u * 18 + Math.sin(i * 3 + t * 0.2) * 4, y = b[1] + dy / L * u * 18 + u * u * 14;
    ctx.fillStyle = `rgba(${KOI_WATER_RGB},${0.85 * (1 - u)})`; circle(ctx, x, y, 2.4 * s * (1 - u * 0.5)); ctx.fill();
  }
  ctx.restore();
}

// ---------- HUD: a Subida em três trechos e a silhueta da forma ----------
function koiHudIcon(ctx, x, y, K, form, dir) {
  ctx.save(); ctx.translate(x, y); ctx.scale(K * dir, K);
  if (form === 2) {
    // cabeça de dragão: focinho, chifre e bigode
    koiFill(ctx, [[-9, -2], [2, -6], [9, -3], [11, 1], [3, 3], [-6, 5], [-11, 2]], KOI_WATER_C, KOI_INK, 1.2);
    ctx.strokeStyle = KOI_WATER_HI; ctx.lineWidth = 1.6; poly(ctx, [[-2, -5], [-8, -12], [-13, -11]]); ctx.stroke();
    ctx.strokeStyle = KOI_WATER_C; ctx.lineWidth = 1; poly(ctx, [[9, 2], [14, 7], [10, 9]]); ctx.stroke();
    ctx.fillStyle = KOI_GOLD_HI; circle(ctx, 3, -2, 1.3); ctx.fill();
  } else {
    koiFill(ctx, [[-7, 0], [-13, -5], [-11, 0], [-13, 5]], form ? KOI_GOLD_C : KOI_WHITE, KOI_INK, 1);
    ctx.beginPath(); ctx.ellipse(1, 0, 9, 4.2, 0, 0, TAU); ctx.fillStyle = form ? KOI_GOLD_C : KOI_WHITE; ctx.fill(); ctx.strokeStyle = KOI_INK; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = form ? '#fff2c4' : KOI_RED; ctx.beginPath(); ctx.ellipse(2, -1, 3.4, 2, 0.3, 0, TAU); ctx.fill();
    ctx.fillStyle = KOI_INK; circle(ctx, 7, -1, 0.9); ctx.fill();
  }
  ctx.restore();
}

Object.assign(KOI_DEF.look, {
  attach: koiAttach,
  hudLabel(M, F) {
    if (F.koiRise === undefined) return null;
    if (F.koiBackT > 0) return { text: 'RECUOU', color: '#ffb36a' };
    if (F.koiForm === 2) return { text: 'DRAGÃO', color: KOI_WATER_HI };
    if (F.koiForm === 1) return { text: 'CARPA DOURADA', color: KOI_GOLD_HI };
    return { text: 'CARPA', color: KOI_WHITE };
  },
  // a barra da Subida: Carpa (0 a 40), Dourada (40 a 100) e a marca do Dragão; a silhueta da forma atual ao lado
  hudDraw(ctx, M, F, B) {
    if (F.koiRise === undefined) return;
    const K = B.K, left = B.side === 0, w = Math.min(B.w * 0.62, 190 * K), h = 7 * K;
    const ix = left ? B.x + 13 * K : B.x + B.w - 13 * K, iy = B.y + B.h + 13 * K;
    const bx = left ? ix + 16 * K : ix - 16 * K - w, by = iy - h / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(Math.min(ix - 13 * K, bx) - 3 * K, iy - 11 * K, w + 34 * K, 22 * K);
    koiHudIcon(ctx, ix, iy, K, F.koiForm || 0, left ? 1 : -1);
    const X = v => (left ? bx + w * v / 100 : bx + w - w * v / 100);
    // os trechos: carpa (branco), dourada (ouro), dragão (água)
    ctx.fillStyle = 'rgba(244,241,234,0.12)'; ctx.fillRect(bx, by, w, h);
    const k = clamp(F.koiRise / 100, 0, 1), fw = w * k;
    const col = F.koiForm === 2 ? KOI_WATER_C : F.koiForm === 1 ? KOI_GOLD_C : KOI_WHITE;
    ctx.fillStyle = F.koiBackT > 0 ? '#ffb36a' : col;
    ctx.fillRect(left ? bx : bx + w - fw, by, fw, h);
    if (F.koiForm === 2) { ctx.fillStyle = 'rgba(214,241,251,0.6)'; ctx.fillRect(left ? bx : bx + w - fw, by, fw, h * 0.35); }
    // as marcas: 40 (Dourada) e 70 (onde o Dragão volta a ser Dourada)
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (const v of [KOI_GOLD, KOI_DRAGON_OFF]) ctx.fillRect(X(v) - 0.6 * K, by - 2 * K, 1.2 * K, h + 4 * K);
  },
  // atrás do corpo: o corpo de dragão, a faixa-nadadeira, a manga de trás, o rabo de cabelo e as carpas de trás
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, look = KOI_DEF.look;
    koiDragonBody(ctx, ex, s, vis);
    ctx.save(); ctx.globalAlpha = vis;
    koiCarps(ctx, ex, false, s, 1);
    ctx.restore();
    koiFin(ctx, view, koiCloth(view, 'sash'), s, vis, look, ex);
    koiHairTail(ctx, ex, s, vis, look);
  },
  // o corpo: calça, torso pintado, braço de trás de pele, a manga de trás e a cabeça
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, look = KOI_DEF.look, fr = koiFrame(S);
    ctx.save(); ctx.globalAlpha = vis;
    koiArm(ctx, S.sh, S.eB, S.hB, s, true, look, ex);
    koiFin(ctx, view, koiCloth(view, 'sleeveB'), s, 1, look, ex);
    koiLeg(ctx, S, S.kB, S.fB, s, true, look);
    koiTorso(ctx, S, fr, look, ex);
    koiLeg(ctx, S, S.kF, S.fF, s, false, look);
    koiHead(ctx, S, ex, look);
    ctx.restore();
  },
  // na frente: o braço da frente de pele, a manga da frente, o arco d'água, o brilho e as carpas da frente
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, look = KOI_DEF.look, heat = clamp(S.P[PX.glow], 0, 1);
    ctx.save(); ctx.globalAlpha = vis;
    koiArm(ctx, S.sh, S.eF, S.hF, s, false, look, ex);
    koiFin(ctx, view, koiCloth(view, 'sleeveF'), s, 1, look, ex);
    koiWaterArc(ctx, S, s, heat, ex ? ex.t : 0);
    if (heat > 0.3) koiGlow(ctx, S.hF, 18 + heat * 12, heat * 0.55, ex && ex.drW > 0.5 ? KOI_WATER_RGB : KOI_GOLD_RGB);
    if (ex && ex.formT > 0) koiGlow(ctx, S.neck, 70 * s, ex.formT / 12, ex.formDir > 0 ? KOI_GOLD_RGB : KOI_WATER_RGB);
    koiScaleGlints(ctx, S, ex, s);
    koiCarps(ctx, ex, true, s, 1);
    ctx.restore();
  },
});
