// The Cosmos Upgrade — BlackHoly, o Santo do Vazio: desenho do corpo, peças, HUD.
// Um buraco negro em forma de gente. O corpo é preto chapado com um fio de luz quente no contorno (lê em fundo claro
// pela mancha preta e em fundo escuro pelo fio). A cabeça é um disco sem rosto, com o anel de fótons fino em volta,
// mais claro do lado para onde ele olha; atrás e na frente dela gira a auréola de brasa, inclinada. No peito, o
// núcleo: um disco mais preto que o corpo, com o disco de acreção laranja girando de lado e a luz dobrando em volta.
// Mãos longas de dedos finos (aux/nk): 0 abertos pendentes, 1 punho, 2 bênção, 3 garra de maré, 4 palma com o disco.
// HUD: um disco que enche com a Massa e o rótulo MASSA / HORIZONTE ABERTO / EVAPORANDO / SEM MASSA.
'use strict';

function bhFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function bhSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// membro afilado: quadrilátero preto com o fio de luz por fora e as juntas redondas
function bhLimb(ctx, a, b, wa, wb, back, rimA = 1) {
  const na = bhSide(a, b, wa), nb = bhSide(a, b, wb);
  const pts = [[a[0] + na[0], a[1] + na[1]], [b[0] + nb[0], b[1] + nb[1]], [b[0] - nb[0], b[1] - nb[1]], [a[0] - na[0], a[1] - na[1]]];
  bhFill(ctx, pts, null, back ? `rgba(${BH_RIM_RGB},${0.35 * rimA})` : `rgba(${BH_RIM_RGB},${0.85 * rimA})`, back ? 1.6 : 2.2);
  ctx.strokeStyle = back ? `rgba(${BH_RIM_RGB},${0.35 * rimA})` : `rgba(${BH_RIM_RGB},${0.85 * rimA})`;
  circle(ctx, b[0], b[1], wb + 1); ctx.stroke();
  bhFill(ctx, pts, back ? BH_INK : BH_BODY, null);
  ctx.fillStyle = back ? BH_INK : BH_BODY; circle(ctx, a[0], a[1], wa); ctx.fill(); circle(ctx, b[0], b[1], wb); ctx.fill();
}
// o brilho dobrado: um halo quente fino em volta de um ponto (a luz que contorna o vazio)
function bhLens(ctx, p, r, a, rgb = BH_RIM_RGB) {
  if (a < 0.02) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.8, p[0], p[1], r * 2.2);
  g.addColorStop(0, `rgba(${rgb},${0.5 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r * 2.2); ctx.fill();
  ctx.restore();
}
// mini buraco negro: o disco de acreção de lado (atrás e na frente do vazio) e o anel de fótons
function bhDisk(ctx, p, r, t, heat, tilt = -0.25) {
  const rot = t * 2.4;
  bhLens(ctx, p, r * 1.4, 0.5 + heat * 0.5, BH_EMBER_RGB);
  // a metade de trás do disco
  ctx.lineCap = 'round';
  ctx.strokeStyle = `rgba(${BH_EMBER_RGB},${0.75 + heat * 0.25})`; ctx.lineWidth = r * 0.42;
  ctx.beginPath(); ctx.ellipse(p[0], p[1], r * 2, r * 0.46, tilt, Math.PI, TAU); ctx.stroke();
  // o vazio
  ctx.fillStyle = BH_INK; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.strokeStyle = `rgba(${BH_RIM_RGB},${0.9})`; ctx.lineWidth = Math.max(1, r * 0.14); circle(ctx, p[0], p[1], r * 1.08); ctx.stroke();
  // a metade da frente, com o grão quente que gira
  ctx.strokeStyle = `rgba(${BH_GOLD_RGB},${0.85 + heat * 0.15})`; ctx.lineWidth = r * 0.36;
  ctx.beginPath(); ctx.ellipse(p[0], p[1], r * 2, r * 0.46, tilt, 0, Math.PI); ctx.stroke();
  const ga = rot % TAU, gx = Math.cos(ga) * r * 2, gy = Math.sin(ga) * r * 0.46;
  if (Math.sin(ga) > 0) { ctx.fillStyle = '#fff4dc'; circle(ctx, p[0] + gx * Math.cos(tilt) - gy * Math.sin(tilt), p[1] + gx * Math.sin(tilt) + gy * Math.cos(tilt), r * 0.22); ctx.fill(); }
}

// ---------- mãos longas ----------
function bhFinger(ctx, x0, y0, x1, y1, x2, y2, w) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = `rgba(${BH_RIM_RGB},0.8)`; ctx.lineWidth = w + 2; poly(ctx, [[x0, y0], [x1, y1], [x2, y2]]); ctx.stroke();
  ctx.strokeStyle = BH_BODY; ctx.lineWidth = w; poly(ctx, [[x0, y0], [x1, y1], [x2, y2]]); ctx.stroke();
}
function bhHand(ctx, e, h, shape, s, f, heat, t, tip, back) {
  const a = Math.atan2(h[1] - e[1], h[0] - e[0]);
  ctx.save();
  ctx.translate(h[0], h[1]); ctx.rotate(a); ctx.scale(s, s * f);
  const pal = back ? BH_INK : BH_BODY, rim = `rgba(${BH_RIM_RGB},${back ? 0.4 : 0.85})`;
  if (shape === 1) {
    bhFill(ctx, [[-4, -6], [8, -7], [12, -3], [12, 5], [6, 7], [-4, 6]], pal, rim, 1.6);
  } else if (shape === 2) {
    // bênção: indicador e médio esticados juntos, os outros dobrados
    bhFill(ctx, [[-4, -6], [7, -6], [9, 4], [4, 7], [-4, 6]], pal, rim, 1.6);
    bhFinger(ctx, 6, -5, 16, -6, 25, -7, 2.6); bhFinger(ctx, 6, -2, 16, -2.6, 24, -3.4, 2.6);
  } else if (shape === 3) {
    // garra de maré: dedos longos curvos, as pontas viradas para dentro (para ele)
    bhFill(ctx, [[-4, -6], [8, -7], [10, 4], [-4, 6]], pal, rim, 1.6);
    for (let i = 0; i < 4; i++) { const y = -6 + i * 3.4; bhFinger(ctx, 8, y, 18, y - 2, 21, y + 5, 2.3); }
  } else if (shape === 4) {
    // palma aberta, os dedos abertos em leque em volta do disco
    bhFill(ctx, [[-4, -7], [9, -8], [11, 5], [-4, 7]], pal, rim, 1.6);
    for (let i = 0; i < 4; i++) { const y = -7 + i * 4.2, sp = (i - 1.5) * 2.4; bhFinger(ctx, 9, y, 17, y + sp * 0.6, 24, y + sp * 1.4, 2.4); }
    bhFinger(ctx, 2, 6, 8, 11, 12, 14, 2.6);
  } else {
    // abertos e pendentes: compridos, finos, levemente curvos
    bhFill(ctx, [[-4, -6], [9, -6], [10, 5], [-4, 6]], pal, rim, 1.6);
    for (let i = 0; i < 4; i++) { const y = -5 + i * 3.2; bhFinger(ctx, 9, y, 19, y + 1, 26 - Math.abs(i - 1.5) * 2, y + 4, 2.2); }
    bhFinger(ctx, 2, 5, 8, 9, 12, 12, 2.4);
  }
  ctx.restore();
  if (!back && heat > 0.05) bhLens(ctx, h, 10, heat * 0.7, BH_EMBER_RGB);
  if (shape === 4 && !back) bhDisk(ctx, tip || [h[0] + Math.cos(a) * 18 * s, h[1] + Math.sin(a) * 18 * s], 6 + heat * 4, t, heat);
}

// ---------- pernas e braços ----------
function bhLeg(ctx, hip, knee, foot, s, f, R, back) {
  const w0 = R.lw * 0.62, w1 = R.lw * 0.42, w2 = R.lw * 0.3;
  bhLimb(ctx, hip, knee, w0, w1, back);
  bhLimb(ctx, knee, foot, w1, w2, back);
  // pé longo e pontudo, quase na ponta dos dedos
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  bhFill(ctx, [[-6, -8], [-7, 0], [22, 1], [26, -1], [10, -6]], back ? BH_INK : BH_BODY, `rgba(${BH_RIM_RGB},${back ? 0.35 : 0.8})`, 1.6);
  ctx.restore();
}
function bhArm(ctx, sh, e, h, s, R, back) {
  bhLimb(ctx, sh, e, R.lw * 0.5, R.lw * 0.4, back);
  bhLimb(ctx, e, h, R.lw * 0.4, R.lw * 0.3, back);
}

// ---------- tronco: alto, fino, curvado para dentro; o núcleo afunda no peito ----------
function bhTorso(ctx, S, Fr, ex, heat, t) {
  const R = S.R, s = R.s, tw = R.tw, T = R.torso, ka = Math.max(0.5, Fr.fa);
  const at = (a, b) => bhAt(S, Fr, a, b * ka);
  const body = [at(T * 1.02, -tw * 0.5), at(T * 0.82, -tw * 0.64), at(T * 0.44, -tw * 0.5), at(-2 * s, -tw * 0.56), at(-2 * s, tw * 0.5), at(T * 0.36, tw * 0.46), at(T * 0.6, tw * 0.62), at(T * 0.88, tw * 0.58), at(T * 1.04, tw * 0.3)];
  bhFill(ctx, body, BH_BODY, `rgba(${BH_RIM_RGB},0.9)`, 2.4);
  // as costelas de luz que caem para o núcleo (curvas)
  const c = ex ? ex.core : bhCoreAt(S, Fr), m = ex ? clamp(ex.mass / 100, 0, 1) : 0.3;
  ctx.strokeStyle = `rgba(${BH_VIOLET_RGB},${0.35 + m * 0.35})`; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const a = at(T * (0.95 - i * 0.2), -tw * 0.45), b = at(T * (0.86 - i * 0.16), tw * 0.42);
    poly(ctx, catmullPts([a, [lerp(a[0], c[0], 0.6), lerp(a[1], c[1], 0.6)], c], 3)); ctx.stroke();
    poly(ctx, catmullPts([b, [lerp(b[0], c[0], 0.6), lerp(b[1], c[1], 0.6)], c], 3)); ctx.stroke();
  }
  // o núcleo: cresce com a Massa e pulsa no golpe
  const r = (6 + m * 5 + heat * 2 + (ex ? ex.pulse * 3 : 0)) * s;
  bhDisk(ctx, c, r, t, heat, -0.2 * Fr.f);
}

// ---------- a estola: faixa escura de borda dourada que cai em U sobre o peito ----------
function bhStole(ctx, ex, s) {
  if (!ex || !ex.stole.ready) return;
  const P = ex.stole.pts.map(p => [p[0], p[1]]), pts = catmullPts(P, 3);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = `rgba(${BH_GOLD_RGB},0.9)`; ctx.lineWidth = 9 * s; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = BH_DEEP; ctx.lineWidth = 6.4 * s; poly(ctx, pts); ctx.stroke();
  // as marcas: pequenos círculos vazios bordados
  for (let i = 2; i < P.length - 2; i += 2) { ctx.strokeStyle = `rgba(${BH_GOLD_RGB},0.8)`; ctx.lineWidth = 1.1; circle(ctx, P[i][0], P[i][1], 2.2 * s); ctx.stroke(); }
}

// ---------- a cabeça: disco preto sem rosto e o anel de fótons ----------
function bhHead(ctx, S, ex, heat, t) {
  const hr = S.R.hr, p = S.head, f = Math.sign(S.face) || 1;
  bhLens(ctx, p, hr, 0.35 + heat * 0.45);
  ctx.fillStyle = BH_INK; circle(ctx, p[0], p[1], hr); ctx.fill();
  // o anel de fótons: fino, completo, mais claro do lado para onde ele olha (a luz que vem na direção de quem vê)
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = `rgba(${BH_RIM_RGB},0.55)`; circle(ctx, p[0], p[1], hr + 1.6); ctx.stroke();
  ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.strokeStyle = `rgba(255,248,230,${0.85 + heat * 0.15})`;
  ctx.beginPath(); ctx.arc(p[0], p[1], hr + 1.6, f > 0 ? -1.2 : Math.PI - 0.6, f > 0 ? 0.6 : Math.PI + 1.2); ctx.stroke();
  // a sombra do rosto: um vazio dentro do vazio, onde estaria o olhar
  const g = ctx.createRadialGradient(p[0] + f * hr * 0.3, p[1] - hr * 0.05, 0, p[0] + f * hr * 0.3, p[1] - hr * 0.05, hr * 0.7);
  g.addColorStop(0, `rgba(${BH_VIOLET_RGB},${0.22 + heat * 0.3})`); g.addColorStop(1, `rgba(${BH_VIOLET_RGB},0)`);
  ctx.fillStyle = g; circle(ctx, p[0] + f * hr * 0.3, p[1] - hr * 0.05, hr * 0.7); ctx.fill();
  void ex; void t;
}

// ---------- a auréola de brasa: grãos que giram na elipse inclinada ----------
function bhHalo(ctx, ex, front, S) {
  if (!ex || !ex.halo.ready) return;
  const c = ex.haloC, tilt = ex.tilt, co = Math.cos(tilt), si = Math.sin(tilt), m = clamp(ex.mass / 100, 0, 1), s = S.R.s;
  const R = ex.halo.radius, flat = ex.halo.flat;
  // o arco contínuo (metade de trás ou da frente): mais cheio com mais Massa
  ctx.save();
  ctx.translate(c[0], c[1]); ctx.rotate(tilt);
  ctx.strokeStyle = `rgba(${BH_EMBER_RGB},${(0.25 + m * 0.5) * (1 - ex.scatter * 0.7)})`; ctx.lineWidth = (2 + m * 3) * s;
  ctx.beginPath(); ctx.ellipse(0, 0, R, R * flat, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.stroke();
  ctx.restore();
  for (const q of ex.halo.items) {
    if ((q.depth >= 0) !== front) continue;
    const dx = q.x - c[0], dy = q.y - c[1], x = c[0] + dx * co - dy * si, y = c[1] + dx * si + dy * co;
    const r = q.size * s * (front ? 1.1 : 0.85);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(${BH_EMBER_RGB},0.35)`; circle(ctx, x, y, r * 2.4); ctx.fill(); ctx.restore();
    ctx.fillStyle = q.hot === 0 ? '#fff1d6' : q.hot === 1 ? BH_GOLD : BH_EMBER; circle(ctx, x, y, r); ctx.fill();
  }
}

Object.assign(CHAR_DEFS.holy.look, {
  attach: bhAttach,
  hudLabel(M, F, O) {
    if (F.bhMass === undefined) return null;
    const m = Math.floor(F.bhMass);
    if (F.bhDryT > 0) return { text: 'SEM MASSA', color: '#ff9a6a' };
    if (F.bhIn && O && O.hp > 0) return { text: `HORIZONTE ABERTO · MASSA ${m}`, color: '#ffd27a' };
    if (F.bhEvap) return { text: `EVAPORANDO · MASSA ${m}`, color: '#b9a6ff' };
    return { text: `MASSA ${m}`, color: '#ffe9c4' };
  },
  // o disco que enche: o anel de acreção vai fechando com a Massa, e a barra fina com as marcas de custo
  hudDraw(ctx, M, F, B) {
    if (F.bhMass === undefined) return;
    const K = B.K, left = B.side === 0, m = clamp(F.bhMass / 100, 0, 1);
    const r = 11 * K, cx = left ? B.x + r + 3 * K : B.x + B.w - r - 3 * K, cy = B.y + B.h + r + 7 * K;
    const bw = Math.min(B.w * 0.62, 190 * K), bx = left ? cx + r + 8 * K : cx - r - 8 * K - bw, by = cy - 3 * K;
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(Math.min(cx - r, bx) - 4 * K, cy - r - 4 * K, bw + r * 2 + 16 * K, r * 2 + 8 * K);
    ctx.fillStyle = BH_INK; circle(ctx, cx, cy, r); ctx.fill();
    ctx.strokeStyle = 'rgba(255,233,196,0.25)'; ctx.lineWidth = 3 * K; circle(ctx, cx, cy, r * 0.82); ctx.stroke();
    ctx.strokeStyle = F.bhEvap ? '#b9a6ff' : BH_EMBER; ctx.lineWidth = 3.4 * K; ctx.lineCap = 'round';
    if (m > 0.005) { ctx.beginPath(); ctx.arc(cx, cy, r * 0.82, -Math.PI / 2, -Math.PI / 2 + m * TAU); ctx.stroke(); }
    ctx.fillStyle = BH_INK; circle(ctx, cx, cy, r * 0.5); ctx.fill();
    ctx.strokeStyle = BH_RIM; ctx.lineWidth = 1.2 * K; circle(ctx, cx, cy, r * 0.54); ctx.stroke();
    // barra: Massa e as marcas de 15 (jato), 40 (espaguetificar) e 80 (maré sem bloqueio)
    ctx.fillStyle = 'rgba(255,233,196,0.14)'; ctx.fillRect(bx, by, bw, 6 * K);
    const fillW = bw * m;
    ctx.fillStyle = F.bhIn ? BH_GOLD : BH_EMBER;
    ctx.fillRect(left ? bx : bx + bw - fillW, by, fillW, 6 * K);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (const k of [15, 40, 80]) { const x = left ? bx + bw * k / 100 : bx + bw - bw * k / 100; ctx.fillRect(x - 0.6 * K, by - 2 * K, 1.2 * K, 10 * K); }
    if (F.bhMass >= 80 && Math.sin(M.frame * 0.2) > 0) { ctx.strokeStyle = BH_GOLD; ctx.lineWidth = 1.6 * K; circle(ctx, cx, cy, r + 2 * K); ctx.stroke(); }
  },
  // atrás: a metade de trás da auréola
  drawBack(ctx, S, view) {
    ctx.save(); ctx.globalAlpha = S.P[PX.vis];
    bhHalo(ctx, view.extra, false, S);
    ctx.restore();
  },
  // o corpo: braço e mão de trás, pernas, tronco com o núcleo, os panos da frente, a estola e a cabeça
  drawBody(ctx, S, view, env) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, Fr = bhFrame(S), heat = clamp(S.P[PX.glow], 0, 1), vis = S.P[PX.vis], ex = view.extra, t = env.time;
    ctx.save();
    ctx.globalAlpha = vis;
    bhArm(ctx, S.sh, S.eB, S.hB, s, R, true);
    bhHand(ctx, S.eB, S.hB, Math.round(S.P[PX.nk]), s, f, heat, t, null, true);
    bhLeg(ctx, S.hip, S.kB, S.fB, s, f, R, true);
    bhLeg(ctx, S.hip, S.kF, S.fF, s, f, R, false);
    bhTorso(ctx, S, Fr, ex, heat, t);
    ctx.restore();
    for (const cl of view.cloths) if (cl.cfg.layer === 'front') drawCloth(ctx, cl, view.shakeX || 0, vis);
    ctx.save();
    ctx.globalAlpha = vis;
    bhStole(ctx, ex, s);
    // o pescoço fino e a cabeça
    bhLimb(ctx, S.neck, S.head, R.lw * 0.32, R.lw * 0.3, false, 0.6);
    bhHead(ctx, S, ex, heat, t);
    ctx.restore();
  },
  // na frente: o braço e a mão da frente e a metade da frente da auréola
  drawFront(ctx, S, view, env) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, heat = clamp(S.P[PX.glow], 0, 1), vis = S.P[PX.vis], ex = view.extra, t = env.time;
    ctx.save();
    ctx.globalAlpha = vis;
    bhArm(ctx, S.sh, S.eF, S.hF, s, R, false);
    bhHand(ctx, S.eF, S.hF, Math.round(S.P[PX.aux]), s, f, heat, t, S.sigil || null, false);
    bhHalo(ctx, ex, true, S);
    ctx.restore();
  },
});
