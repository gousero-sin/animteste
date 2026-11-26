// Desenho do Smeu: corpo de sombra azul-preto (miolo escuro, contorno de tinta, borda clara e fiapos que se soltam, com brasas
// de papel queimado subindo por dentro), alto e esguio, de braços finos e DEDOS LONGOS. No lugar do rosto, uma LANTERNA DE PAPEL
// oval com as costelas de bambu, a tampa e a base laqueadas de vermelho e a borla embaixo; o rosto pintado a tinta vermelha muda
// de expressão (calmo, ansioso, sorriso largo de fome, dor) e a luz de dentro acompanha a fome. Para morder e comer o papel
// rasga ao longo das costelas e abre uma boca escura de dentes de papel com o ouro brilhando no fundo. Manto de papel-moeda
// (金纸) nos ombros, desenhado célula por célula; véu de sombra até o chão, atrás e na frente (as pernas só aparecem nos chutes,
// enroladas em fumaça); colar de moedas de papel e lanterninhas de lótus em volta.
// Tudo opaco com contorno de tinta para ler em palco claro; o brilho aditivo só vem por cima. Também desenha o Smeu gigante do
// supremo (sem física: smuDrawStatic) e a HUD (barra de saciedade com as três faixas e o ouro no chão). Os panos (véu, manto,
// véu sem física) e o volume de quem foi engolido ficam em draw-smeu-cloth.js.
'use strict';

function smuFill(ctx, pts, fill, edge, w = 1.5) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function smuSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
const smuMix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

// ---------- a sombra ----------
// membro de sombra em dois ossos: contorno de tinta, miolo azul-preto, borda clara de um lado e trapos de fumaça pendurados
function smuLimb(ctx, a, b, c, w0, w1, w2, look, t, seed, rags) {
  const Sh = look.shade;
  const n0 = smuSide(a, b, w0 / 2), n1 = smuSide(a, b, w1 / 2), n2 = smuSide(b, c, w1 / 2), n3 = smuSide(b, c, w2 / 2);
  const pts = [[a[0] + n0[0], a[1] + n0[1]], [b[0] + n1[0], b[1] + n1[1]], [b[0] + n2[0], b[1] + n2[1]], [c[0] + n3[0], c[1] + n3[1]],
    [c[0] - n3[0], c[1] - n3[1]], [b[0] - n2[0], b[1] - n2[1]], [b[0] - n1[0], b[1] - n1[1]], [a[0] - n0[0], a[1] - n0[1]]];
  smuFill(ctx, pts, Sh.ink, Sh.ink, 3.2);
  ctx.fillStyle = Sh.ink; circle(ctx, b[0], b[1], w1 / 2 + 1.6); ctx.fill();
  smuFill(ctx, pts, Sh.core, null);
  ctx.fillStyle = Sh.core; circle(ctx, b[0], b[1], w1 / 2); ctx.fill();
  // a borda clara: a fumaça pega a luz
  ctx.strokeStyle = Sh.rim; ctx.lineWidth = Math.max(1, w1 * 0.16); ctx.lineCap = 'round';
  poly(ctx, [[lerp(a[0], b[0], 0.15) + n0[0] * 0.55, lerp(a[1], b[1], 0.15) + n0[1] * 0.55], [b[0] + n1[0] * 0.55, b[1] + n1[1] * 0.55], [lerp(b[0], c[0], 0.75) + n3[0] * 0.5, lerp(b[1], c[1], 0.75) + n3[1] * 0.5]]); ctx.stroke();
  if (!rags) return;
  // trapos de fumaça que pendem do antebraço e ondulam
  for (let i = 0; i < rags; i++) {
    const u = 0.3 + i * 0.25, p = smuMix(b, c, u), sw = Math.sin(t * 2.6 + seed + i * 1.9);
    const L = w1 * (1.6 + 0.5 * Math.sin(seed + i)), q = [p[0] + sw * w1 * 0.4 - (c[0] - b[0]) * 0.08, p[1] + L], r = [q[0] + sw * w1 * 0.5, q[1] + L * 0.5];
    ctx.fillStyle = Sh.ink; taper(ctx, catmullPts([p, q, r], 2), w1 * 0.7, 0.8); ctx.fill();
    ctx.fillStyle = Sh.mid; taper(ctx, catmullPts([p, q, r], 2), w1 * 0.42, 0.5); ctx.fill();
  }
}

// mão de dedos longos. Forma: 0 solta, 1 oferecendo, 2 garra, 3 tapa, 4 aponta, 5 lingote, 6 pó de ouro
function smuFinger(ctx, x0, y0, L, a0, bend, w, look) {
  const Sh = look.shade, a1 = a0 + bend, mx = x0 + Math.cos(a0) * L * 0.5, my = y0 + Math.sin(a0) * L * 0.5;
  const tx = mx + Math.cos(a1) * L * 0.55, ty = my + Math.sin(a1) * L * 0.55;
  ctx.lineCap = 'round';
  ctx.strokeStyle = Sh.ink; ctx.lineWidth = w + 2.2; poly(ctx, [[x0, y0], [mx, my], [tx, ty]]); ctx.stroke();
  ctx.strokeStyle = Sh.core; ctx.lineWidth = w; poly(ctx, [[x0, y0], [mx, my], [tx, ty]]); ctx.stroke();
  ctx.strokeStyle = Sh.rim; ctx.lineWidth = Math.max(0.8, w * 0.3); poly(ctx, [[mx, my], [lerp(mx, tx, 0.7), lerp(my, ty, 0.7)]]); ctx.stroke();
  // a ponta afina como uma unha de tinta
  ctx.fillStyle = Sh.ink; ctx.beginPath(); ctx.moveTo(tx - Math.sin(a1) * w * 0.5, ty + Math.cos(a1) * w * 0.5); ctx.lineTo(tx + Math.cos(a1) * w * 1.6, ty + Math.sin(a1) * w * 1.6); ctx.lineTo(tx + Math.sin(a1) * w * 0.5, ty - Math.cos(a1) * w * 0.5); ctx.fill();
}
function smuIngot(ctx, x, y, r, look, rot = 0) {
  const M = look.money;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  // 元宝: barco de ouro com as duas pontas para cima e o domo no meio
  const hull = catmullPts([[-r * 1.3, -r * 0.55], [-r * 0.9, r * 0.25], [0, r * 0.5], [r * 0.9, r * 0.25], [r * 1.3, -r * 0.55], [r * 0.7, -r * 0.2], [0, -r * 0.12], [-r * 0.7, -r * 0.2]], 2);
  smuFill(ctx, hull, M.gold, M.ink, Math.max(1, r * 0.16));
  smuFill(ctx, catmullPts([[-r * 0.55, -r * 0.18], [-r * 0.4, -r * 0.7], [0, -r * 0.9], [r * 0.4, -r * 0.7], [r * 0.55, -r * 0.18]], 2), M.goldHi, M.ink, Math.max(1, r * 0.14));
  ctx.strokeStyle = M.goldLo; ctx.lineWidth = Math.max(0.8, r * 0.1);
  poly(ctx, [[-r * 0.9, r * 0.05], [0, r * 0.28], [r * 0.9, r * 0.05]]); ctx.stroke();
  ctx.fillStyle = '#fff6d2'; ctx.beginPath(); ctx.ellipse(-r * 0.14, -r * 0.6, r * 0.12, r * 0.2, -0.4, 0, TAU); ctx.fill();
  ctx.restore();
}
function smuHandShape(ctx, shape, look, heat, t) {
  const Sh = look.shade, w = 2.5;
  // a palma: estreita e comprida
  ctx.fillStyle = Sh.ink; ctx.beginPath(); ctx.roundRect(-3.5, -5.6, 13, 11.2, 4.5); ctx.fill();
  ctx.fillStyle = Sh.core; ctx.beginPath(); ctx.roundRect(-2.2, -4.3, 10.4, 8.6, 3.6); ctx.fill();
  const F = (y, L, a, bend) => smuFinger(ctx, 8, y, L, a, bend, w, look);
  if (shape === 1 || shape === 5) {
    // palma para cima: os dedos sobem curvados, em concha
    F(-3.6, 17, -0.75, -0.55); F(-1.2, 19, -0.5, -0.6); F(1.4, 18, -0.3, -0.62); F(3.8, 15, -0.1, -0.66);
    smuFinger(ctx, 2, 3, 11, 0.5, -0.9, w, look);
  } else if (shape === 2) {
    // garra: dedos abertos em leque que puxam
    F(-4.2, 19, -0.5, 0.42); F(-1.4, 22, -0.18, 0.4); F(1.6, 21, 0.12, 0.42); F(4.2, 17, 0.44, 0.46);
    smuFinger(ctx, 2, -5, 12, -1.0, 0.5, w, look);
  } else if (shape === 3) {
    // tapa: palma chapada, dedos juntos e retos
    F(-3.6, 20, -0.08, 0.02); F(-1.2, 22, -0.03, 0.02); F(1.2, 21, 0.02, 0.02); F(3.6, 18, 0.07, 0.03);
    smuFinger(ctx, 2, -5, 11, -0.6, 0.2, w, look);
  } else if (shape === 4) {
    // aponta: o indicador comprido, os outros recolhidos
    F(-3, 24, -0.04, 0); F(-0.4, 9, 0.3, 1.4); F(2.2, 8, 0.4, 1.5); F(4.4, 7, 0.5, 1.5);
    smuFinger(ctx, 2, -5, 9, -0.8, 0.8, w, look);
  } else if (shape === 6) {
    // punhado de pó de ouro: dedos fechando, o pó escorre entre eles
    F(-3.6, 14, -0.2, 1.0); F(-1.2, 15, 0, 1.0); F(1.4, 14, 0.2, 1.0); F(3.8, 12, 0.35, 1.0);
    smuFinger(ctx, 2, -5, 10, -0.5, 0.9, w, look);
  } else {
    // solta: os dedos longos pendem e balançam devagar
    const sw = Math.sin(t * 1.8) * 0.12;
    F(-3.6, 19, 0.35 + sw, 0.5); F(-1.2, 22, 0.42 + sw, 0.46); F(1.4, 21, 0.5 + sw, 0.42); F(3.8, 17, 0.58 + sw, 0.4);
    smuFinger(ctx, 2, -5, 11, -0.2, 0.7, w, look);
  }
  void heat;
}
function smuHand(ctx, e, h, shape, s, f, look, heat, t) {
  const a = Math.atan2(h[1] - e[1], h[0] - e[0]);
  // palma para cima: a mão gira para a concha olhar o céu
  const up = shape === 1 || shape === 5;
  ctx.save();
  ctx.translate(h[0], h[1]); ctx.rotate(a);
  ctx.scale(s, s * (Math.cos(a) * f >= 0 ? 1 : -1) * (up ? -1 : 1));
  smuHandShape(ctx, shape, look, heat, t);
  ctx.restore();
  const M = look.money;
  if (shape === 1) {
    // pó de ouro brilhando na palma
    const cx = h[0] + Math.cos(a) * 12 * s, cy = h[1] + Math.sin(a) * 12 * s - 6 * s;
    for (let i = 0; i < 5; i++) {
      const ph = t * 2 + i * 1.3, r = (1.4 + (i % 2)) * s;
      ctx.fillStyle = i % 2 ? M.goldHi : M.gold; circle(ctx, cx + Math.sin(ph) * 5 * s, cy - ((t * 18 + i * 7) % 16) * s, r); ctx.fill();
    }
  } else if (shape === 5) {
    smuIngot(ctx, h[0] + Math.cos(a) * 12 * s, h[1] + Math.sin(a) * 12 * s - 9 * s, 9 * s, look, Math.sin(t * 2) * 0.1);
  } else if (shape === 6) {
    // o pó escorre da mão fechada em fita de ouro
    const x = h[0] + Math.cos(a) * 14 * s, y = h[1] + Math.sin(a) * 14 * s;
    for (let i = 0; i < 7; i++) {
      const u = ((t * 2.2 + i / 7) % 1);
      ctx.fillStyle = i % 2 ? M.goldHi : M.gold;
      circle(ctx, x + Math.sin(i * 2.3 + t * 3) * 4 * s - f * u * 10 * s, y + u * 34 * s, (2.2 - u * 1.2) * s); ctx.fill();
    }
  }
}

// ---------- a lanterna ----------
// a luz de dentro: 0 apagada, 1 cheia. Calor alto puxa para o branco quente
function smuPaperFill(ctx, L, hr, light, look) {
  const T = look.lantern, c = L.c;
  const g = ctx.createRadialGradient(c[0] - L.nx * hr * 0.15, c[1] - L.ny * hr * 0.15 - hr * 0.1, hr * 0.1, c[0], c[1], hr * 1.45);
  const lit = clamp(light, 0, 1.2);
  g.addColorStop(0, mixHex(T.paperLo, T.paperHot, clamp(lit, 0, 1)));
  g.addColorStop(0.55, mixHex(T.paperLo, T.paper, clamp(lit * 0.95, 0, 1)));
  g.addColorStop(1, mixHex('#8a7354', T.paperLo, clamp(lit * 0.8, 0, 1)));
  return g;
}
// contorno da lanterna (oval com o topo e a base achatados pelas tampas)
function smuLanternShape(L, hr, rx, ry) {
  const pts = [];
  for (let i = 0; i <= 28; i++) {
    const a = i / 28 * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    // achata em cima e embaixo, onde entram as tampas
    const yy = Math.abs(y) > ry * 0.82 ? Math.sign(y) * (ry * 0.82 + (Math.abs(y) - ry * 0.82) * 0.4) : y;
    pts.push(smuLanternPt(L, hr, x / hr, yy / hr));
  }
  return pts;
}
function smuFace(ctx, L, hr, ex, look, t, mouthOpen) {
  const T = look.lantern, E = ex ? ex.expr : [1, 0, 0, 0], P = (x, y) => smuLanternPt(L, hr, x, y);
  const calm = E[0], anx = E[1], grin = E[2], pain = E[3];
  const fx = 0.36;   // o rosto fica do lado de quem ele olha
  ctx.strokeStyle = T.paint; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // sobrancelhas curvas: sobem ansioso, descem no sorriso de fome, apertam na dor
  const by = 0.5 + anx * 0.12 - grin * 0.05 + pain * 0.02, tilt = grin * 0.1 - anx * 0.16 - pain * 0.14;
  ctx.lineWidth = Math.max(1.1, hr * 0.085);
  for (const side of [-1, 1]) {
    const x0 = fx + side * 0.36;
    poly(ctx, catmullPts([P(x0 - 0.18, by - side * tilt * 0.4), P(x0, by + 0.08 + anx * 0.04), P(x0 + 0.18, by + side * tilt * 0.4)], 3)); ctx.stroke();
  }
  // olhos: meia-lua serena; ansioso, redondos e abertos; sorriso de fome, ^ fechados; dor, apertados em x
  ctx.lineWidth = Math.max(1.2, hr * 0.095);
  for (const side of [-1, 1]) {
    const cx = fx + side * 0.34, cy = 0.24;
    if (pain > 0.5) {
      poly(ctx, [P(cx - 0.12, cy + 0.08), P(cx + 0.12, cy - 0.08)]); ctx.stroke();
      poly(ctx, [P(cx - 0.12, cy - 0.08), P(cx + 0.12, cy + 0.08)]); ctx.stroke();
    } else if (anx > 0.5) {
      ctx.fillStyle = T.paint;
      const p = P(cx, cy); ctx.beginPath(); ctx.ellipse(p[0], p[1], hr * 0.1, hr * 0.13, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = mixHex(T.paperHot, '#ffffff', 0.4); circle(ctx, p[0] + L.nx * hr * 0.03, p[1] - hr * 0.04, hr * 0.035); ctx.fill();
    } else {
      // meia-lua: calmo, fechada para baixo (︶, sereno); no sorriso de fome, fechada para cima (^)
      const h = grin > calm ? 0.1 : -0.07;
      poly(ctx, catmullPts([P(cx - 0.15, cy - h * 0.4), P(cx, cy + h), P(cx + 0.15, cy - h * 0.4)], 3)); ctx.stroke();
    }
  }
  if (mouthOpen > 0.15) return;
  // boca: pequena e calma; aberta na dor; o sorriso largo de fome vai de lado a lado
  ctx.lineWidth = Math.max(1.1, hr * 0.08);
  if (pain > 0.5) {
    ctx.fillStyle = T.paint; const p = P(fx, -0.18); ctx.beginPath(); ctx.ellipse(p[0], p[1], hr * 0.09, hr * 0.13, 0, 0, TAU); ctx.fill();
  } else if (grin > 0.5) {
    poly(ctx, catmullPts([P(fx - 0.5, -0.02), P(fx - 0.25, -0.24), P(fx, -0.3), P(fx + 0.25, -0.24), P(fx + 0.5, -0.02)], 3)); ctx.stroke();
    ctx.lineWidth *= 0.6;
    for (const sx of [-0.5, 0.5]) { poly(ctx, [P(fx + sx, -0.02), P(fx + sx * 1.1, 0.04)]); ctx.stroke(); }
  } else {
    const w = 0.12 + anx * 0.04, dy = anx * 0.05;
    poly(ctx, catmullPts([P(fx - w, -0.16 - dy), P(fx, -0.2 + dy), P(fx + w, -0.16 - dy)], 2)); ctx.stroke();
  }
  // as faces de bochecha: duas manchas de rubor pintadas
  ctx.fillStyle = 'rgba(200,40,40,0.18)';
  for (const side of [-1, 1]) { const p = P(fx + side * 0.56, 0.02); ctx.beginPath(); ctx.ellipse(p[0], p[1], hr * 0.12, hr * 0.07, 0, 0, TAU); ctx.fill(); }
}
// a boca que rasga ao longo das costelas: borda de papel em dentes, escuro por dentro e o ouro no fundo
function smuDrawMouth(ctx, L, hr, open, look, t, light) {
  const T = look.lantern, P = (x, y) => smuLanternPt(L, hr, x, y);
  const top = -0.06, h = 0.95 * open, n = 9, upper = [], lower = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = lerp(-0.86, 0.86, u), span = Math.sqrt(Math.max(0, 1 - x * x));
    const tooth = i % 2 ? 0.1 : 0, mid = Math.sin(u * Math.PI);
    upper.push(P(x * 0.98, top + 0.02 * span - tooth * open * mid));
    lower.push(P(x * 0.98, top - h * mid + tooth * open * mid * 0.8));
  }
  const hole = upper.concat(lower.reverse());
  smuFill(ctx, hole, T.mouth, T.ink, Math.max(1.4, hr * 0.08));
  // o ouro brilha no fundo da garganta
  const c = P(0.04, top - h * 0.5), g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], hr * (0.4 + 0.5 * open));
  g.addColorStop(0, `rgba(255,214,110,${0.85 * clamp(light, 0.3, 1)})`); g.addColorStop(0.5, `rgba(214,140,40,${0.5 * open})`); g.addColorStop(1, 'rgba(60,20,8,0)');
  ctx.save(); poly(ctx, hole); ctx.closePath(); ctx.clip();
  ctx.fillStyle = g; ctx.fillRect(c[0] - hr * 2, c[1] - hr * 2, hr * 4, hr * 4);
  // moedas no fundo
  for (let i = 0; i < 3; i++) { const p = P(-0.3 + i * 0.3, top - h * (0.55 + 0.2 * Math.sin(t * 2 + i))); ctx.fillStyle = look.coin.base; circle(ctx, p[0], p[1], hr * 0.09); ctx.fill(); }
  ctx.restore();
  // dentes de papel (triângulos claros) na borda de cima e de baixo
  ctx.fillStyle = T.paper; ctx.strokeStyle = T.ink; ctx.lineWidth = 1;
  for (let i = 1; i < n; i += 1) {
    const u = i / n, x = lerp(-0.86, 0.86, u), mid = Math.sin(u * Math.PI);
    if (mid < 0.35) continue;
    const a = P(x - 0.07, top + 0.01), b = P(x + 0.07, top + 0.01), q = P(x, top - 0.16 * open * mid);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(q[0], q[1]); ctx.lineTo(b[0], b[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
    const c2 = P(x - 0.06, top - h * mid), d2 = P(x + 0.06, top - h * mid), r = P(x, top - h * mid + 0.13 * open * mid);
    ctx.beginPath(); ctx.moveTo(c2[0], c2[1]); ctx.lineTo(r[0], r[1]); ctx.lineTo(d2[0], d2[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}
function smuLantern(ctx, S, look, ex, t, alpha) {
  const T = look.lantern, L = smuLanternAt(S), hr = S.R.hr, s = S.R.s;
  const light = ex ? ex.light : 0.7, open = ex ? ex.mouth : clamp(S.P[PX.bl] || 0, 0, 1);
  const rx = hr * 1.04, ry = hr * 1.3;
  // halo da luz (brilho aditivo por cima de tudo o que é opaco, por isso desenhado à parte, depois)
  // ---- o pescoço de fumaça (esticado no Pescoço de Lanterna e nas mordidas) ----
  const base = smuLanternPt(L, hr, 0, -1.25), nk = S.neck;
  if (L.stretch > 4 * s) {
    // o pescoço de fumaça sai de um novelo de fumaça onde a cabeça estaria: vários tufos que se fundem
    const hd = S.head, k = clamp(L.stretch / (30 * s), 0, 1), Sh = look.shade;
    const puffs = [];
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + t * 0.8, r = hr * (0.42 + 0.12 * Math.sin(t * 3 + i * 1.7));
      puffs.push([hd[0] + Math.cos(a) * hr * 0.55, hd[1] + Math.sin(a) * hr * 0.5, r]);
    }
    puffs.push([hd[0], hd[1], hr * 0.7]);
    ctx.fillStyle = Sh.ink; for (const p of puffs) { circle(ctx, p[0], p[1], p[2] + 2.4); ctx.fill(); }
    ctx.fillStyle = Sh.core; for (const p of puffs) { circle(ctx, p[0], p[1], p[2]); ctx.fill(); }
    ctx.strokeStyle = Sh.rim; ctx.lineWidth = 1.4;
    for (const p of puffs.slice(0, 3)) { ctx.beginPath(); ctx.arc(p[0], p[1], p[2] * 0.8, -2.6, -1.2); ctx.stroke(); }
    // o pescoço: grosso no novelo, afina até a base da lanterna, ondulando
    const m1 = [lerp(hd[0], base[0], 0.35) - L.ux * L.stretch * 0.1, lerp(hd[1], base[1], 0.35) - L.uy * L.stretch * 0.1 + Math.sin(t * 6) * 4 * s];
    const m2 = [lerp(hd[0], base[0], 0.7) + L.ux * L.stretch * 0.05, lerp(hd[1], base[1], 0.7) + L.uy * L.stretch * 0.05 + Math.sin(t * 6 + 1.6) * 4 * s];
    const pts = catmullPts([hd, m1, m2, base], 4);
    ctx.fillStyle = Sh.ink; taper(ctx, pts, hr * 1.25, 12 * s); ctx.fill();
    ctx.fillStyle = Sh.core; taper(ctx, pts, hr * 0.98, 8.6 * s); ctx.fill();
    ctx.fillStyle = Sh.mid; taper(ctx, pts.slice(2, -3), hr * 0.34, 3 * s); ctx.fill();
    ctx.strokeStyle = Sh.rim; ctx.lineWidth = 1.4; poly(ctx, pts.slice(2, -3).map((p, i) => [p[0] - L.ux * 5 * s, p[1] - L.uy * 5 * s + Math.sin(i + t * 5)])); ctx.stroke();
    // fiapos soltos ao longo do pescoço, para trás
    ctx.lineCap = 'round';
    for (let i = 3; i < pts.length - 3; i += 3) {
      const p = pts[i], q = [p[0] - L.f * (8 + 6 * Math.sin(t * 4 + i)) * s, p[1] - (6 + 4 * Math.cos(t * 3 + i)) * s];
      ctx.fillStyle = 'rgba(46,61,102,0.55)'; taper(ctx, catmullPts([p, smuMix(p, q, 0.5).map((v, j) => v + (j ? -3 : 0)), q], 2), 5 * s * k + 1, 0.5); ctx.fill();
    }
  } else {
    ctx.fillStyle = look.shade.ink; taper(ctx, [nk, base], 13 * s, 10 * s); ctx.fill();
    ctx.fillStyle = look.shade.core; taper(ctx, [nk, base], 9 * s, 6.5 * s); ctx.fill();
  }
  // ---- o corpo de papel ----
  const shape = smuLanternShape(L, hr, rx, ry);
  ctx.fillStyle = smuPaperFill(ctx, L, hr, light, look);
  poly(ctx, shape); ctx.closePath(); ctx.fill();
  ctx.save();
  poly(ctx, shape); ctx.closePath(); ctx.clip();
  // sombra dos lados: a lanterna é redonda
  ctx.strokeStyle = 'rgba(110,70,30,0.28)'; ctx.lineWidth = rx * 0.5;
  poly(ctx, smuLanternShape(L, hr, rx * 1.18, ry * 1.18)); ctx.closePath(); ctx.stroke();
  // as costelas de bambu: arcos horizontais que seguem a curva
  ctx.strokeStyle = T.rib; ctx.lineWidth = Math.max(1, hr * 0.07);
  for (let i = -3; i <= 3; i++) {
    const y = i * 0.27, span = Math.sqrt(Math.max(0, 1 - (y / 1.3) * (y / 1.3))) * 1.04;
    const pts = [];
    for (let j = 0; j <= 12; j++) { const u = j / 12 * 2 - 1; pts.push(smuLanternPt(L, hr, u * span, y + (1 - u * u) * 0.06)); }
    poly(ctx, pts); ctx.stroke();
  }
  // a costura de cima a baixo (o papel colado), meio apagada
  ctx.strokeStyle = 'rgba(138,101,52,0.4)'; ctx.lineWidth = 1;
  poly(ctx, [smuLanternPt(L, hr, -0.62, 1.1), smuLanternPt(L, hr, -0.66, 0), smuLanternPt(L, hr, -0.62, -1.1)]); ctx.stroke();
  // rasgos dos golpes levados: furos escuros de borda irregular
  if (ex) for (const r of ex.tears) {
    const p = smuLanternPt(L, hr, lerp(-0.7, 0.8, r.a), lerp(-0.8, 0.9, r.b)), R = r.r * hr * 2;
    const pts = [];
    for (let j = 0; j < 9; j++) { const a = j / 9 * TAU, k = j % 2 ? 0.5 : 1; pts.push([p[0] + Math.cos(a) * R * k, p[1] + Math.sin(a) * R * k * 0.8]); }
    smuFill(ctx, pts, '#2a160c', T.ribLo, 1);
    ctx.fillStyle = `rgba(255,200,90,${0.5 * light})`; circle(ctx, p[0], p[1], R * 0.3); ctx.fill();
  }
  ctx.restore();
  // o rosto pintado e a boca que rasga
  smuFace(ctx, L, hr, ex, look, t, open);
  if (open > 0.05) smuDrawMouth(ctx, L, hr, open, look, t, light);
  // contorno de tinta do papel
  poly(ctx, shape); ctx.closePath(); ctx.strokeStyle = T.ink; ctx.lineWidth = Math.max(1.6, hr * 0.1); ctx.stroke();
  // ---- tampa e base laqueadas de vermelho ----
  for (const [y0, y1, w] of [[1.06, 1.36, 0.78], [-1.08, -1.34, 0.66]]) {
    const q = [smuLanternPt(L, hr, -w, y0), smuLanternPt(L, hr, -w * 0.94, y1), smuLanternPt(L, hr, w * 0.94, y1), smuLanternPt(L, hr, w, y0)];
    smuFill(ctx, q, T.lac, T.ink, Math.max(1.4, hr * 0.08));
    ctx.strokeStyle = T.lacHi; ctx.lineWidth = Math.max(1, hr * 0.06);
    poly(ctx, [smuLanternPt(L, hr, -w * 0.8, lerp(y0, y1, 0.35)), smuLanternPt(L, hr, w * 0.3, lerp(y0, y1, 0.35))]); ctx.stroke();
    ctx.strokeStyle = T.lacLo; poly(ctx, [smuLanternPt(L, hr, -w, y0), smuLanternPt(L, hr, w, y0)]); ctx.stroke();
  }
  // a argola de bambu em cima
  const hook = smuLanternPt(L, hr, 0, 1.55);
  ctx.strokeStyle = T.ink; ctx.lineWidth = Math.max(1.6, hr * 0.09);
  ctx.beginPath(); ctx.arc(hook[0], hook[1], hr * 0.16, 0, TAU); ctx.stroke();
  ctx.strokeStyle = T.rib; ctx.lineWidth = Math.max(1, hr * 0.05); ctx.stroke();
  void alpha;
}
// o halo da lanterna: brilho aditivo, só por cima (em palco claro some sem fazer falta)
function smuLanternGlow(ctx, S, ex) {
  const L = smuLanternAt(S), hr = S.R.hr, light = ex ? ex.light : 0.6;
  if (light < 0.2) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const r = hr * (2.2 + light * 1.6), g = ctx.createRadialGradient(L.c[0], L.c[1], hr * 0.4, L.c[0], L.c[1], r);
  g.addColorStop(0, `rgba(255,190,90,${0.22 * light})`); g.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = g; circle(ctx, L.c[0], L.c[1], r); ctx.fill();
  ctx.restore();
}
// a borla vermelha embaixo da lanterna (física)
function smuTassel(ctx, ex, look, s) {
  if (!ex || !ex.tassel.ready) return;
  const T = look.lantern, P = ex.tassel.pts;
  ctx.strokeStyle = T.ink; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round';
  poly(ctx, P.slice(0, 3)); ctx.stroke();
  ctx.fillStyle = T.ink; circle(ctx, P[2][0], P[2][1], 3.4 * s); ctx.fill();
  ctx.fillStyle = look.money.gold; circle(ctx, P[2][0], P[2][1], 2.4 * s); ctx.fill();
  const end = P[P.length - 1], dx = end[0] - P[2][0], dy = end[1] - P[2][1];
  for (let i = -2; i <= 2; i++) {
    ctx.strokeStyle = i === 0 ? T.lacLo : T.tassel; ctx.lineWidth = 1.8 * s;
    poly(ctx, [[P[2][0] + i * 1.4 * s, P[2][1] + 2 * s], [P[2][0] + dx + i * 2.6 * s, P[2][1] + dy + 4 * s]]); ctx.stroke();
  }
}

// ---------- o corpo ----------
function smuTorso(S, Fr, bulge, k) {
  const T = S.R.torso, tw = S.R.tw, ka = Math.max(0.55, Fr.fa), at = (a, b) => smuBodyAt(S, Fr, a, b * ka);
  const bb = bulge * tw * 0.9;
  return [
    at(-8 * k, tw * 0.62), at(T * 0.28, tw * 0.72 + bb * 0.7), at(T * 0.5, tw * 0.82 + bb), at(T * 0.72, tw * 0.86 + bb * 0.5), at(T * 0.9, tw * 0.74), at(T * 1.02, tw * 0.4),
    at(T * 1.02, -tw * 0.46), at(T * 0.9, -tw * 0.96), at(T * 0.62, -tw * 0.98), at(T * 0.3, -tw * 0.8 - bb * 0.3), at(-8 * k, -tw * 0.7),
  ];
}
function smuDrawTorso(ctx, S, look, ex, t) {
  const Fr = smuFrame(S), Sh = look.shade, k = S.k || 1, bulge = ex ? ex.bulge : 0;
  const pts = catmullPts(smuTorso(S, Fr, bulge, k).concat([smuTorso(S, Fr, bulge, k)[0]]), 2);
  ctx.strokeStyle = 'rgba(5,7,15,0.35)'; ctx.lineWidth = 7 * k; poly(ctx, pts); ctx.closePath(); ctx.stroke();
  smuFill(ctx, pts, Sh.core, Sh.ink, 3);
  ctx.save(); poly(ctx, pts); ctx.closePath(); ctx.clip();
  // tinta na água: nuvens mais escuras e mais claras girando por dentro
  const T = S.R.torso;
  for (let i = 0; i < 4; i++) {
    const p = smuBodyAt(S, Fr, T * (0.2 + i * 0.22), Math.sin(t * 0.7 + i * 2) * S.R.tw * 0.4);
    ctx.fillStyle = i % 2 ? 'rgba(46,61,102,0.5)' : 'rgba(5,7,15,0.45)';
    ctx.beginPath(); ctx.ellipse(p[0], p[1], S.R.tw * (0.5 + 0.2 * Math.sin(t + i)), S.R.tw * 0.32, Math.sin(t * 0.5 + i), 0, TAU); ctx.fill();
  }
  // brasas de papel queimado subindo por dentro
  for (let i = 0; i < 6; i++) {
    const u = ((t * 0.16 + i / 6) % 1), p = smuBodyAt(S, Fr, T * (0.05 + u * 0.95), Math.sin(i * 2.7 + t * 1.3) * S.R.tw * 0.55);
    ctx.fillStyle = `rgba(255,${150 + (i % 3) * 30},70,${0.85 * Math.sin(u * Math.PI)})`;
    ctx.beginPath(); ctx.ellipse(p[0], p[1], 1.8 * k, 2.6 * k, 0.3, 0, TAU); ctx.fill();
  }
  // o engolido mexendo: um volume que empurra a sombra de dentro para fora
  if (bulge > 0.05) {
    const g = ex.gulp, ph = t * 7;
    for (let i = 0; i < 2; i++) {
      const p = smuBodyAt(S, Fr, T * (0.32 + 0.12 * Math.sin(ph * 0.6 + i * 2)), S.R.tw * (0.5 + 0.25 * Math.sin(ph * 0.9 + i)) * bulge);
      ctx.fillStyle = 'rgba(70,92,150,0.55)'; ctx.beginPath(); ctx.ellipse(p[0], p[1], S.R.tw * (0.5 + g * 0.3), S.R.tw * (0.36 + g * 0.2), ph * 0.3 + i, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
  // a borda clara das costas e o brilho quente da lanterna nos ombros
  ctx.strokeStyle = Sh.rim; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  poly(ctx, catmullPts([pts[Math.round(pts.length * 0.62)], pts[Math.round(pts.length * 0.72)], pts[Math.round(pts.length * 0.82)]], 2)); ctx.stroke();
  const light = ex ? ex.light : 0.6;
  if (light > 0.3) {
    ctx.strokeStyle = `rgba(255,190,110,${0.4 * light})`; ctx.lineWidth = 2;
    poly(ctx, [smuBodyAt(S, Fr, T * 0.96, S.R.tw * 0.5), smuBodyAt(S, Fr, T * 1.0, 0), smuBodyAt(S, Fr, T * 0.96, -S.R.tw * 0.6)]); ctx.stroke();
  }
}
// o véu da frente sobre as pernas plantadas: uma saia de sombra até o chão, pelo esqueleto (o pano físico vem por cima e
// dá o balanço). As pernas que chutam ficam de fora
function smuRobe(ctx, S, look, t, legs) {
  const Fr = smuFrame(S), s = S.R.s, tw = S.R.tw, k = S.k || 1, f = Fr.f, hip = S.hip;
  if (!legs.length) return;
  let x0 = Infinity, x1 = -Infinity, low = -Infinity;
  for (const [kn, ft] of legs) { x0 = Math.min(x0, kn[0], ft[0]); x1 = Math.max(x1, kn[0], ft[0]); low = Math.max(low, ft[1]); }
  x0 = Math.min(x0, hip[0] - tw * 0.6) - 9 * s; x1 = Math.max(x1, hip[0] + tw * 0.6) + 9 * s;
  const bot = Math.min(-1, low + 4 * s), w0 = smuBodyAt(S, Fr, 8 * s, -tw * 0.8), w1 = smuBodyAt(S, Fr, 8 * s, tw * 0.8);
  const back = f > 0 ? x0 : x1, front = f > 0 ? x1 : x0;
  const midY = lerp(hip[1], bot, 0.55), hem = [];
  for (let i = 0; i <= 6; i++) { const u = i / 6; hem.push([lerp(front + f * 4 * s, back - f * 4 * s, u), bot - Math.abs(Math.sin(u * 9 + t * 1.6)) * 3 * s]); }
  const out = catmullPts([w1, [front + f * 2 * s, midY]].concat(hem, [[back - f * 2 * s, midY], w0]), 2);
  const Sh = look.shade;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(5,7,15,0.24)'; ctx.lineWidth = 8 * k; poly(ctx, out); ctx.closePath(); ctx.stroke();
  const g = ctx.createLinearGradient(0, hip[1], 0, bot);
  g.addColorStop(0, 'rgb(20,27,52)'); g.addColorStop(0.75, 'rgb(20,27,52)'); g.addColorStop(1, 'rgb(36,47,82)');
  poly(ctx, out); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = Sh.ink; ctx.lineWidth = 2.4; ctx.stroke();
  // duas dobras que descem da cintura
  ctx.save(); poly(ctx, out); ctx.closePath(); ctx.clip();
  for (const u of [0.35, 0.68]) {
    const top = smuMix(w0, w1, u), b = [lerp(back, front, u) + Math.sin(t * 1.2 + u * 5) * 3 * s, bot];
    ctx.strokeStyle = 'rgba(52,68,112,0.5)'; ctx.lineWidth = 5 * k; poly(ctx, catmullPts([top, smuMix(top, b, 0.5).map((v, j) => v + (j ? 0 : f * 3 * s)), b], 2)); ctx.stroke();
  }
  ctx.restore();
  // a barra se desfaz em tufos de fumaça
  for (let i = 0; i < hem.length; i++) {
    const p = hem[i], ph = t * 1.5 + i * 1.7;
    ctx.fillStyle = 'rgba(34,44,78,0.6)'; circle(ctx, p[0] + Math.sin(ph) * 3 * k, p[1] - (2 + (Math.sin(ph * 0.7) + 1) * 3) * k, (5 + 2 * Math.sin(ph * 1.3)) * k); ctx.fill();
  }
  ctx.restore();
}
// pernas: só aparecem fora do véu, enroladas em fumaça; o pé afina e se desfaz
function smuLeg(ctx, hip, knee, foot, look, s, t, seed) {
  const Sh = look.shade;
  smuLimb(ctx, hip, knee, foot, 13 * s, 10.6 * s, 9 * s, look, t, seed, 0);
  // a fumaça que enrola a perna
  ctx.strokeStyle = 'rgba(46,61,102,0.6)'; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const u = 0.25 + i * 0.3, p = i < 2 ? smuMix(hip, knee, u * 1.5 > 1 ? 1 : u * 1.5) : smuMix(knee, foot, 0.5);
    const ang = Math.sin(t * 3 + seed + i) * 0.6;
    ctx.beginPath(); ctx.ellipse(p[0], p[1], 8 * s, 3.4 * s, ang, 0, Math.PI * 1.4); ctx.stroke();
  }
  // a ponta do pé vira fiapo
  const dx = foot[0] - knee[0], dy = foot[1] - knee[1], L = Math.hypot(dx, dy) || 1;
  const tip = [foot[0] + dx / L * 12 * s + Math.sin(t * 4 + seed) * 3 * s, foot[1] + dy / L * 12 * s];
  ctx.fillStyle = Sh.ink; taper(ctx, catmullPts([foot, smuMix(foot, tip, 0.5), tip], 2), 6 * s, 0.6); ctx.fill();
}
const smuLegOut = (S, hip, foot) => foot[1] < hip[1] + 52 * S.R.s || Math.abs(foot[0] - hip[0]) > 54 * S.R.s;

// ---------- colar, lótus e fumaça ----------
function smuCoin(ctx, x, y, r, look, rot = 0) {
  const C = look.coin;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = C.ink; circle(ctx, 0, 0, r + 1.1); ctx.fill();
  ctx.fillStyle = C.base; circle(ctx, 0, 0, r); ctx.fill();
  ctx.strokeStyle = C.lo; ctx.lineWidth = Math.max(0.6, r * 0.14); circle(ctx, 0, 0, r * 0.74); ctx.stroke();
  ctx.fillStyle = C.ink; ctx.fillRect(-r * 0.3, -r * 0.3, r * 0.6, r * 0.6);
  ctx.restore();
}
function smuDrawNecklace(ctx, ex, look, s) {
  if (!ex || !ex.necklace.ready) return;
  const P = ex.necklace.pts.map(p => [p[0], p[1]]);
  ctx.strokeStyle = look.lantern.lacLo; ctx.lineWidth = 1.6 * s; ctx.lineCap = 'round';
  poly(ctx, catmullPts(P, 2)); ctx.stroke();
  for (let i = 1; i < P.length - 1; i++) smuCoin(ctx, P[i][0], P[i][1] + 2 * s, (i === Math.floor(P.length / 2) ? 5.4 : 4) * s, look, i * 0.4);
}
// lanterna de lótus: pétalas em duas voltas, o coração aceso e a folha embaixo
function smuLotus(ctx, x, y, r, t, seed, light, look) {
  const Lo = look.lotus;
  smuFill(ctx, catmullPts([[x - r * 1.4, y + r * 0.2], [x - r * 0.6, y + r * 0.6], [x + r * 0.6, y + r * 0.6], [x + r * 1.4, y + r * 0.2], [x, y + r * 0.3]], 2), Lo.leaf, Lo.ink, 1.1);
  const petal = (a, len, w, col) => {
    const ca = Math.cos(a), sa = Math.sin(a), tip = [x + ca * len, y + sa * len];
    smuFill(ctx, catmullPts([[x - sa * w, y + ca * w], [x + ca * len * 0.5 - sa * w * 1.3, y + sa * len * 0.5 + ca * w * 1.3], tip, [x + ca * len * 0.5 + sa * w * 1.3, y + sa * len * 0.5 - ca * w * 1.3], [x + sa * w, y - ca * w]], 2), col, Lo.ink, 1);
  };
  for (const a of [-2.7, -0.45, -2.2, -0.95]) petal(a, r * 1.2, r * 0.32, Lo.petalLo);
  for (const a of [-1.95, -1.2, -1.57]) petal(a + Math.sin(t * 2 + seed) * 0.04, r * 1.35, r * 0.3, Lo.petal);
  // a chama do coração, opaca, e um halo leve por cima
  const fl = 0.85 + 0.15 * Math.sin(t * 11 + seed);
  ctx.fillStyle = Lo.heart; ctx.beginPath(); ctx.ellipse(x, y - r * 0.55, r * 0.24, r * 0.42 * fl, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.ellipse(x, y - r * 0.5, r * 0.11, r * 0.2 * fl, 0, 0, TAU); ctx.fill();
  if (light > 0.2) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y - r * 0.5, 0, x, y - r * 0.5, r * 2.4);
    g.addColorStop(0, `rgba(255,200,110,${0.25 * light})`); g.addColorStop(1, 'rgba(255,160,60,0)');
    ctx.fillStyle = g; circle(ctx, x, y - r * 0.5, r * 2.4); ctx.fill(); ctx.restore();
  }
}
const smuLotusCount = full => (full >= SMU_FULL ? 5 : full >= SMU_HUNGRY ? 3 : 1);
function smuDrawLotusRing(ctx, ex, front, look, t, k) {
  if (!ex || !ex.lotus.ready) return;
  const n = smuLotusCount(ex.full);
  for (let i = 0; i < n; i++) {
    const q = ex.lotus.items[i];
    if ((q.depth >= 0) !== front) continue;
    smuLotus(ctx, q.x, q.y + Math.sin(t * 1.6 + q.bob) * 6 * k, (front ? 8.6 : 7.4) * k, t, q.seed, ex.light, look);
  }
}
function smuDrawSmoke(ctx, ex, look, s) {
  // fiapos de fumaça que sobem das costas: largos, macios e meio transparentes, enrolando na ponta
  if (!ex) return;
  ex.smoke.forEach((r, i) => {
    if (!r.ready) return;
    const pts = catmullPts(r.pts.map(p => [p[0], p[1]]), 3), n = pts.length;
    ctx.fillStyle = 'rgba(14,19,40,0.32)'; taper(ctx, pts, (16 - i * 2) * s, 3 * s); ctx.fill();
    ctx.fillStyle = 'rgba(28,38,70,0.45)'; taper(ctx, pts.slice(0, Math.ceil(n * 0.8)), (9 - i) * s, 1.2 * s); ctx.fill();
    ctx.strokeStyle = 'rgba(111,134,192,0.28)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
    poly(ctx, pts.slice(Math.floor(n * 0.2), Math.floor(n * 0.7)).map(p => [p[0] + 2 * s, p[1]])); ctx.stroke();
  });
}

// ---------- o corpo inteiro, em camadas ----------
function smuDrawBackLayer(ctx, S, look, ex, view, env) {
  const t = env.time, k = S.k || 1, shift = view ? view.shakeX || 0 : 0;
  if (ex) smuDrawLotusRing(ctx, ex, false, look, t, k);
  smuDrawSmoke(ctx, ex, look, S.R.s);
  const cl = view && view.cloths;
  if (cl && cl[0] && cl[0].ready) smuDrawVeil(ctx, cl[0], look, 1, shift, t, false, k);
  else smuStaticVeil(ctx, S, look, false);
}
function smuDrawBodyLayer(ctx, S, look, ex, view, env) {
  const R = S.R, s = R.s, f = Math.sign(S.face) || 1, t = env.time, k = S.k || 1, shift = view ? view.shakeX || 0 : 0;
  const heat = clamp(S.P[PX.glow], 0, 1), cl = view && view.cloths;
  // braço de trás
  smuLimb(ctx, S.sh, S.eB, S.hB, 11 * s, 9.4 * s, 8.6 * s, look, t, 3.1, 2);
  smuHand(ctx, S.eB, S.hB, Math.round(S.P[PX.nk]), s, f, look, heat, t);
  // pernas por baixo do véu; a que chuta sai por cima dele
  const legs = [[S.kB, S.fB, 1.7], [S.kF, S.fF, 0.4]];
  for (const [kn, ft, sd] of legs) if (!smuLegOut(S, S.hip, ft)) smuLeg(ctx, S.hip, kn, ft, look, s, t, sd);
  smuDrawTorso(ctx, S, look, ex, t);
  smuRobe(ctx, S, look, t, legs.filter(([, ft]) => !smuLegOut(S, S.hip, ft)));
  if (cl && cl[1] && cl[1].ready) smuDrawVeil(ctx, cl[1], look, 1, shift, t, true, k);
  else smuStaticVeil(ctx, S, look, true);
  for (const [kn, ft, sd] of legs) if (smuLegOut(S, S.hip, ft)) smuLeg(ctx, S.hip, kn, ft, look, s, t, sd);
  if (ex) smuDrawOccupant(ctx, S, look, ex, t);
  // manto de papel-moeda, colar, pescoço e lanterna
  if (cl && cl[2] && cl[2].ready) smuDrawMantle(ctx, cl[2], look, 1, shift, t, k);
  smuDrawCollar(ctx, S, look, t);
  smuDrawNecklace(ctx, ex, look, s);
  smuTassel(ctx, ex, look, s);
  smuLantern(ctx, S, look, ex, t, 1);
}
// a gola de papel-moeda sobre os ombros, vista de lado (as folhas da frente que o pano não cobre)
function smuDrawCollar(ctx, S, look, t) {
  // a gola de papel-moeda: duas voltas de folhas (金纸) em leque em volta da base do pescoço, as de trás primeiro
  const Fr = smuFrame(S), T = S.R.torso, tw = S.R.tw, s = S.R.s, Mn = look.money, ka = Math.max(0.55, Fr.fa);
  const up = Math.atan2(Fr.uy, Fr.ux), sheet = (p, a, w, h, tone, stamp) => {
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(a);
    ctx.fillStyle = Mn.ink; ctx.fillRect(-w / 2 - 1.3, -1.3, w + 2.6, h + 2.6);
    ctx.fillStyle = tone; ctx.fillRect(-w / 2, 0, w, h);
    ctx.fillStyle = Mn.gold; ctx.fillRect(-w * 0.26, h * 0.26, w * 0.52, h * 0.48);
    ctx.fillStyle = Mn.goldHi; ctx.fillRect(-w * 0.26, h * 0.26, w * 0.52, h * 0.12);
    if (stamp) { ctx.fillStyle = Mn.stamp; ctx.fillRect(w * 0.18, h * 0.74, w * 0.16, w * 0.16); }
    ctx.restore();
  };
  for (const [row, n, a0, a1, w] of [[0, 6, -1.25, 1.25, 12.5], [1, 5, -1.0, 1.0, 11]]) {
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), ang = lerp(a0, a1, u);              // de trás (-) para a frente (+) do ombro
      const b = Math.sin(ang) * tw * (1.05 - row * 0.25) * ka, a = T * (0.93 - row * 0.1 - Math.cos(ang) * 0.02);
      const p = smuBodyAt(S, Fr, a, b);
      const tilt = up + Math.PI / 2 - Fr.f * ang * 0.55 + Math.sin(t * 2.2 + i * 1.3 + row) * 0.05;
      const tone = (i + row) % 3 === 0 ? Mn.paperHi : (i + row) % 3 === 1 ? Mn.paper : mixHex(Mn.paper, Mn.paperLo, 0.5);
      sheet(p, tilt, w * s, w * 1.25 * s, tone, (i + row * 2) % 3 === 0);
    }
  }
}
function smuDrawFrontLayer(ctx, S, look, ex, view, env) {
  const s = S.R.s, f = Math.sign(S.face) || 1, heat = clamp(S.P[PX.glow], 0, 1), t = env.time, k = S.k || 1;
  smuLimb(ctx, S.sh, S.eF, S.hF, 11.4 * s, 9.6 * s, 8.8 * s, look, t, 0.7, 2);
  smuHand(ctx, S.eF, S.hF, Math.round(S.P[PX.aux]), s, f, look, heat, t);
  if (ex) smuDrawLotusRing(ctx, ex, true, look, t, k);
  smuLanternGlow(ctx, S, ex);
}
// o Smeu sem física (gigante do supremo, prévias): o mesmo desenho pelo esqueleto
function smuDrawStatic(ctx, S, look, t, opts = {}) {
  const env = { time: t, frame: 0 }, ex = opts.ex || null;
  smuDrawBackLayer(ctx, S, look, ex, null, env);
  smuDrawBodyLayer(ctx, S, look, ex, null, env);
  smuDrawFrontLayer(ctx, S, look, ex, null, env);
}

Object.assign(CHAR_DEFS.smeu.look, {
  attach: smuAttach,
  // o rótulo diz a faixa, a saciedade e o ouro no chão
  hudLabel(M, F, O) {
    if (F.smuFull === undefined) return null;
    const band = F.smuBand === undefined ? 1 : F.smuBand, gold = M.projectiles.filter(P => !P.dead && P.owner === F.slot && P.type === 'smuGold' && P.o.floor).length;
    const col = band === 0 ? '#ff9a66' : band === 2 ? '#ffe9a6' : '#f4d47f';
    return { text: `${SMU_BAND_NAME[band]} ${Math.floor(F.smuFull)}${gold ? ` · OURO ${gold}` : ''}${O && O.smuGreedT > 0 ? ' · GANÂNCIA' : ''}`, color: col };
  },
  // a barra de saciedade com as três faixas marcadas e os lingotes no chão ao lado
  hudDraw(ctx, M, F, B) {
    if (F.smuFull === undefined) return;
    const K = B.K, w = B.w, h = 12 * K, y = B.y + B.h + 6 * K, x = B.x, left = B.side === 0, full = F.smuFull, band = F.smuBand === undefined ? 1 : F.smuBand;
    const bw = w * 0.78, bx = left ? x : x + w - bw;
    ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(bx - 3 * K, y - 3 * K, bw + 6 * K, h + 6 * K);
    // as três faixas no fundo
    const seg = [[0, SMU_HUNGRY, '#3a1a12'], [SMU_HUNGRY, SMU_FULL, '#3a2c10'], [SMU_FULL, 100, '#4a3a14']];
    for (const [a, b, c] of seg) { ctx.fillStyle = c; ctx.fillRect(left ? bx + bw * a / 100 : bx + bw * (1 - b / 100), y, bw * (b - a) / 100, h); }
    // o que ele comeu: papel-moeda dourado, mais vivo cheio
    const fillC = band === 0 ? '#d9703a' : band === 2 ? '#f6d26a' : '#e6b53a', fw = bw * full / 100;
    ctx.fillStyle = fillC; ctx.fillRect(left ? bx : bx + bw - fw, y, fw, h);
    ctx.fillStyle = 'rgba(255,246,210,0.45)'; ctx.fillRect(left ? bx : bx + bw - fw, y, fw, h * 0.3);
    // folhas de ouro desenhadas dentro da barra
    ctx.fillStyle = 'rgba(120,80,20,0.55)';
    for (let v = 5; v < full; v += 10) { const cx = left ? bx + bw * v / 100 : bx + bw * (1 - v / 100); ctx.fillRect(cx - 2 * K, y + h * 0.3, 4 * K, h * 0.4); }
    // marcas das faixas
    ctx.fillStyle = '#fff3d0';
    for (const v of [SMU_HUNGRY, SMU_FULL]) { const cx = left ? bx + bw * v / 100 : bx + bw * (1 - v / 100); ctx.fillRect(cx - K, y - 3 * K, 2 * K, h + 6 * K); }
    // fome: a barra treme quando está faminto
    if (band === 0 && Math.sin(M.frame * 0.4) > 0.6) { ctx.strokeStyle = '#ff9a66'; ctx.lineWidth = 1.6 * K; ctx.strokeRect(bx - 2 * K, y - 2 * K, bw + 4 * K, h + 4 * K); }
    // os lingotes no chão (até 3), ao lado da barra
    const gold = M.projectiles.filter(P => !P.dead && P.owner === F.slot && P.type === 'smuGold' && P.o.floor).length;
    const look = CHAR_DEFS.smeu.look;
    for (let i = 0; i < SMU_GOLD_MAX; i++) {
      const gx = left ? bx + bw + (14 + i * 22) * K : bx - (14 + i * 22) * K, gy = y + h * 0.5;
      ctx.save(); ctx.globalAlpha = i < gold ? 1 : 0.25;
      smuIngot(ctx, gx, gy + 2 * K, 7 * K, look, 0);
      ctx.restore();
    }
  },
  drawBack(ctx, S, view, env) {
    ctx.save(); ctx.globalAlpha = S.P[PX.vis];
    smuDrawBackLayer(ctx, S, this, view.extra, view, env);
    ctx.restore();
  },
  drawBody(ctx, S, view, env) {
    ctx.save(); ctx.globalAlpha = S.P[PX.vis];
    smuDrawBodyLayer(ctx, S, this, view.extra, view, env);
    ctx.restore();
  },
  drawFront(ctx, S, view, env) {
    ctx.save(); ctx.globalAlpha = S.P[PX.vis];
    smuDrawFrontLayer(ctx, S, this, view.extra, view, env);
    ctx.restore();
  },
});
