// Monge Feiticeiro da Névoa — o TURÍBULO (bronze escuro, tampa vazada com a brasa por dentro, três correntinhas até a
// argola, a corrente de elos até a mão e o rastro de fumaça), os BANCOS DE NÉVOA (o selo no chão com as cinco marcas de
// densidade, o corpo de névoa atrás dos lutadores e os fiapos baixos na frente das canelas), o rival PERDIDO (a faixa de
// névoa nos olhos e o redemoinho sobre a cabeça) e o HUD (os três bancos com a densidade). No fim, o `look` do lutador
// junta tudo: drawBack, drawBody, drawFront, hudDraw e hudLabel.
// Névoa legível: ardósia-azulada no meio, contorno de tinta por fora e a borda de cima clara. Lê no templo nevado (claro)
// e no palco de lava (escuro); nunca branca pura.
'use strict';

// ---------- o turíbulo ----------
// a corrente: linha de tinta, o metal escuro e os elos alternados
function crrChainDraw(ctx, pts, s, look, vis) {
  const N = look.crr;
  if (!pts || pts.length < 2) return;
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = CRR_INK; ctx.lineWidth = 4.2 * s; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = N.chain; ctx.lineWidth = 2.2 * s; poly(ctx, pts); ctx.stroke();
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], m = crrMix(a, b, 0.5), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    ctx.save(); ctx.translate(m[0], m[1]); ctx.rotate(ang);
    ctx.beginPath(); ctx.ellipse(0, 0, 4.4 * s, i % 2 ? 1.4 * s : 2.6 * s, 0, 0, TAU);
    ctx.strokeStyle = CRR_INK; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = N.chainHi; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
// o incensário: o eixo "para cima" aponta para a corrente; a fumaça sobe sempre para cima do mundo
function crrCenserDraw(ctx, p, up, s, look, ex, vis) {
  const N = look.crr, aux = ex ? ex.aux : 0.3, t = ex ? ex.t : 0, R = CRR_CENSER_R * s;
  if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) return;
  ctx.save(); ctx.globalAlpha *= vis;
  // o brilho da brasa por dentro (mais forte com a fumaça grossa)
  crrGlow(ctx, p, R * (2.2 + aux * 1.6), 0.35 + aux * 0.5, CRR_EMBER_RGB);
  ctx.translate(p[0], p[1]); ctx.rotate(up + Math.PI / 2);
  // as três correntinhas da borda até a argola
  ctx.strokeStyle = CRR_INK; ctx.lineWidth = 1.6;
  for (const dx of [-0.8, 0, 0.8]) { poly(ctx, [[dx * R, -R * 0.55], [0, -R * 2]]); ctx.stroke(); }
  ctx.strokeStyle = N.chainHi; ctx.lineWidth = 0.7;
  for (const dx of [-0.8, 0.8]) { poly(ctx, [[dx * R, -R * 0.55], [0, -R * 2]]); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, -R * 2.1, 2.4 * s, 0, TAU); ctx.strokeStyle = CRR_INK; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = N.bronzeHi; ctx.lineWidth = 1; ctx.stroke();
  // o pé
  crrFill(ctx, [[-R * 0.45, R * 0.75], [R * 0.45, R * 0.75], [R * 0.6, R * 1.05], [-R * 0.6, R * 1.05]], N.bronzeDeep, CRR_INK, 1.4);
  // o bojo: bronze escuro, a faixa e o reflexo
  ctx.beginPath(); ctx.ellipse(0, R * 0.2, R, R * 0.78, 0, 0, TAU);
  ctx.fillStyle = N.bronze; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = N.bronzeDeep; ctx.fillRect(-R, R * 0.35, R * 2, R);
  ctx.strokeStyle = N.bronzeHi; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(-R * 0.3, 0, R * 0.7, Math.PI * 1.05, Math.PI * 1.45); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = CRR_INK; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(0, R * 0.2, R, R * 0.78, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = N.bronzeDeep; ctx.lineWidth = 2.4 * s; poly(ctx, [[-R * 0.95, R * 0.05], [R * 0.95, R * 0.05]]); ctx.stroke();
  // a tampa vazada: domo com quatro furos que mostram a brasa
  ctx.beginPath(); ctx.moveTo(-R * 0.86, -R * 0.15); ctx.quadraticCurveTo(0, -R * 1.25, R * 0.86, -R * 0.15); ctx.closePath();
  ctx.fillStyle = N.bronze; ctx.fill(); ctx.strokeStyle = CRR_INK; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = `rgba(${CRR_EMBER_RGB},${0.6 + aux * 0.4})`;
  for (const [hx, hy] of [[-0.42, -0.38], [-0.12, -0.6], [0.2, -0.58], [0.48, -0.36]]) { circle(ctx, hx * R, hy * R, 1.5 * s); ctx.fill(); }
  // o botão do alto
  ctx.fillStyle = N.bronzeHi; circle(ctx, 0, -R * 0.95, 2 * s); ctx.fill(); ctx.strokeStyle = CRR_INK; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.restore();
  // a fumaça que sai da tampa
  const n = 2 + Math.round(aux * 3);
  for (let k = 0; k < n; k++) crrWisp(ctx, p[0] + Math.sin(t * 0.04 + k) * 3, p[1] - R * 0.8, (4 + aux * 4 + k) * s, vis * (0.6 + aux * 0.4), t * (1 + k * 0.2) + k * 37);
}
// o rastro de fumaça do turíbulo: bolhas que crescem e somem atrás dele
function crrSmokeTrail(ctx, ex, s, vis) {
  if (!ex || ex.trail.length < 3) return;
  const tr = ex.trail;
  ctx.save();
  for (let i = tr.length - 1; i >= 1; i--) {
    const q = tr[i], u = i / tr.length, k = (0.18 + q[2] * 0.6) * (1 - u) * vis;
    if (k < 0.03) continue;
    const r = (5 + u * 16 + q[2] * 6) * s;
    ctx.fillStyle = `rgba(${CRR_FOG_DEEP_RGB},${k * 0.55})`; circle(ctx, q[0], q[1] - u * 14, r + 1.5); ctx.fill();
    ctx.fillStyle = `rgba(${CRR_MIST_RGB},${k * 0.8})`; circle(ctx, q[0], q[1] - u * 14 - 1, r); ctx.fill();
  }
  ctx.restore();
}
function crrCenserPos(ex, S) {
  if (ex && ex.chain.ready) return { pts: ex.chain.p, end: ex.chain.end(), prev: ex.chain.p[ex.chain.n - 2] };
  // boneco sem física (antes do primeiro passo): pende da mão
  const h = S.hF, end = [h[0], h[1] + CRR_CHAIN_HANG * S.R.s];
  return { pts: [h, end], end, prev: h };
}
function crrDrawCenser(ctx, S, ex, look, vis) {
  const c = crrCenserPos(ex, S), up = Math.atan2(c.prev[1] - c.end[1], c.prev[0] - c.end[0]);
  crrChainDraw(ctx, c.pts, S.R.s, look, vis);
  crrCenserDraw(ctx, c.end, up, S.R.s, look, ex, vis);
}

// ---------- o corpo desfeito (Desfazer na Cerração, Cair em Névoa): uma coluna de névoa onde ele está ----------
function crrVanishMist(ctx, S, ex, vis) {
  const k = clamp(1 - vis, 0, 1) * 0.6;
  if (k < 0.05) return;
  const t = ex ? ex.t : 0, x = S.hip[0], top = Math.min(S.head[1], S.hip[1]) - 20, bot = Math.max(S.fF[1], S.fB[1]);
  const puffs = [];
  for (let i = 0; i < 7; i++) puffs.push([x + Math.sin(t * 0.07 + i * 1.9) * 16, lerp(bot - 14, top + 10, i / 6) + Math.cos(t * 0.05 + i) * 4, (26 - Math.abs(i - 3) * 3) * S.R.s]);
  ctx.save(); ctx.globalAlpha *= k;
  ctx.fillStyle = 'rgba(13,16,19,0.55)'; for (const p of puffs) { circle(ctx, p[0], p[1], p[2] + 2); ctx.fill(); }
  ctx.fillStyle = `rgba(${CRR_FOG_RGB},0.92)`; for (const p of puffs) { circle(ctx, p[0], p[1], p[2]); ctx.fill(); }
  // os fios claros da fumaça (não discos: lê como névoa, não como bolhas)
  ctx.strokeStyle = 'rgba(226,232,248,0.8)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 1; i < puffs.length; i += 2) { const p = puffs[i]; ctx.beginPath(); ctx.arc(p[0], p[1], p[2] * 0.62, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke(); }
  ctx.restore();
}

// ---------- os bancos de névoa ----------
// o selo no chão: elipse rasa na largura do banco e as cinco marcas (acesas = densidade de 20 em 20)
function crrBankSeal(ctx, b, t, k) {
  const lit = Math.ceil(b.d / 20);
  ctx.save(); ctx.translate(b.x, 2); ctx.scale(1, 0.15);
  ctx.globalAlpha = k;
  ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(13,16,19,0.7)'; circle(ctx, 0, 0, b.w); ctx.stroke();
  ctx.lineWidth = 3.4; ctx.strokeStyle = `rgba(${CRR_ANIL_RGB},${0.55 + 0.35 * Math.sin(t * 0.06)})`; circle(ctx, 0, 0, b.w); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * 0.15 + i / 4 * Math.PI * 0.7, x = Math.cos(a) * b.w, y = Math.sin(a) * b.w;
    ctx.fillStyle = i < lit ? '#e6ecff' : 'rgba(40,50,80,0.8)'; circle(ctx, x, y, 9); ctx.fill();
    ctx.strokeStyle = CRR_INK; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();
}
// uma faixa de névoa no estilo kasumi (a névoa das pinturas do templo): faixa horizontal de pontas redondas, a borda de
// cima recortada em ondas, a de baixo quase reta; preenchimento claro em cima e ardósia embaixo, contorno de tinta, um
// fio claro por dentro da borda de cima e um traço escuro paralelo no meio
function crrKasumiPath(cx, cy, hw, hh, t, seed) {
  const pts = [], nb = Math.max(2, Math.round(hw * 2 / (hh * 1.8))), x0 = cx - hw, x1 = cx + hw;
  // ponta da esquerda (meia-lua)
  for (let i = 0; i <= 6; i++) { const a = Math.PI / 2 + i / 6 * Math.PI; pts.push([x0 + Math.cos(a) * hh * 0.85, cy + Math.sin(a) * hh * 0.85]); }
  // a borda de cima: ondas (cada uma uma meia-lua achatada), a altura varia devagar
  for (let j = 0; j < nb; j++) {
    const a = x0 + (x1 - x0) * j / nb, b = x0 + (x1 - x0) * (j + 1) / nb, lift = hh * (0.42 + 0.22 * Math.sin(t * 0.02 + seed + j * 1.7));
    for (let i = 1; i <= 5; i++) { const u = i / 5; pts.push([lerp(a, b, u), cy - hh * 0.85 - Math.sin(Math.PI * u) * lift]); }
  }
  // ponta da direita
  for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + i / 6 * Math.PI; pts.push([x1 + Math.cos(a) * hh * 0.85, cy + Math.sin(a) * hh * 0.85]); }
  // a borda de baixo, quase reta
  for (let i = 1; i < 8; i++) { const u = i / 8; pts.push([lerp(x1, x0, u), cy + hh * 0.85 + Math.sin(t * 0.03 + seed + u * 9) * 1.6]); }
  return pts;
}
function crrKasumi(ctx, cx, cy, hw, hh, t, seed, a, front) {
  if (a < 0.02 || hw < 2) return;
  const pts = crrKasumiPath(cx, cy, hw, hh, t, seed);
  ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  poly(ctx, pts); ctx.closePath();
  const g = ctx.createLinearGradient(0, cy - hh * 1.5, 0, cy + hh);
  g.addColorStop(0, front ? 'rgba(218,224,242,0.8)' : 'rgb(214,221,240)'); g.addColorStop(0.45, front ? 'rgba(150,162,198,0.75)' : 'rgb(152,164,200)'); g.addColorStop(1, front ? 'rgba(104,118,158,0.7)' : 'rgb(102,116,156)');
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = CRR_INK; ctx.lineWidth = front ? 1.6 : 2.6; ctx.globalAlpha = a * (front ? 0.55 : 0.8); ctx.stroke();
  // o fio claro por dentro da borda de cima e o traço escuro do meio
  ctx.globalAlpha = a * 0.9;
  ctx.strokeStyle = 'rgba(244,247,255,0.9)'; ctx.lineWidth = front ? 1.2 : 2;
  const top = pts.slice(7, pts.length - 15).map(p => [p[0], p[1] + 4]);
  if (top.length > 2) { poly(ctx, top); ctx.stroke(); }
  if (!front) {
    ctx.strokeStyle = 'rgba(40,52,88,0.55)'; ctx.lineWidth = 1.4;
    poly(ctx, [[cx - hw * 0.8, cy + hh * 0.25], [cx + hw * 0.55, cy + hh * 0.25]]); ctx.stroke();
  }
  ctx.restore();
}
// o banco: uma a três faixas empilhadas (a densidade), deslocadas e à deriva
function crrBankBands(b, t) {
  const k = clamp(b.d / 100, 0, 1), n = b.d >= 67 ? 3 : b.d >= 30 ? 2 : 1, out = [], seed = (b.id || 1) * 2.3;
  let y = 0;
  for (let j = 0; j < n; j++) {
    const hh = (30 - j * 4) * (0.75 + 0.25 * k), cy = y - hh * 0.85;
    const hw = Math.max(20, b.w * (1 - j * 0.2) - hh * 0.6), cx = b.x + Math.sin(t * 0.011 + seed + j * 2.1) * b.w * 0.07 + (j % 2 ? 1 : -1) * b.w * 0.07;
    out.push([cx, cy, hw, hh, seed + j * 5]);
    y = cy - hh * 1.25;
  }
  return out;
}
function crrBankBody(ctx, b, t) {
  const a = clamp(0.55 + b.d / 120, 0.55, 0.95), B = crrBankBands(b, t);
  for (let j = B.length - 1; j >= 0; j--) { const q = B[j]; crrKasumi(ctx, q[0], q[1], q[2], q[3], t, q[4], a, false); }
}
// os fiapos baixos na frente das canelas: uma faixa rasa e translúcida (o corpo inteiro continua visível)
function crrBankFront(ctx, b, t) {
  const k = clamp(b.d / 60, 0.25, 1);
  crrKasumi(ctx, b.x + Math.sin(t * 0.017 + (b.id || 0)) * b.w * 0.1, -9, b.w * 0.82, 11, t, (b.id || 1) * 3.1, 0.6 * k, true);
}
function crrBanksBack(ctx, F, t) { for (const b of crrBanksOf(F)) { crrBankSeal(ctx, b, t, clamp(b.d / 40, 0.35, 1)); crrBankBody(ctx, b, t); } }
function crrBanksFront(ctx, F, t) { for (const b of crrBanksOf(F)) crrBankFront(ctx, b, t); }
// o rival perdido: a faixa de névoa nos olhos e o redemoinho sobre a cabeça
function crrLostMark(ctx, S, k, t) {
  if (!S || k < 0.03) return;
  const h = S.head, r = (S.R ? S.R.hr : 20) * 1.15;
  ctx.save(); ctx.globalAlpha = k;
  ctx.fillStyle = 'rgba(13,16,19,0.6)'; ctx.beginPath(); ctx.ellipse(h[0], h[1] - 2, r * 1.35 + 2, r * 0.48 + 2, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = `rgb(${CRR_FOG_RGB})`; ctx.beginPath(); ctx.ellipse(h[0], h[1] - 2, r * 1.35, r * 0.48, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(214,222,242,0.8)'; ctx.beginPath(); ctx.ellipse(h[0] - r * 0.3, h[1] - r * 0.2, r * 0.6, r * 0.16, 0, 0, TAU); ctx.fill();
  // o redemoinho
  ctx.strokeStyle = CRR_INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const cy = h[1] - r * 2.2, pts = [];
  for (let i = 0; i <= 24; i++) { const a = t * 0.12 + i / 24 * TAU * 1.6, rr = 3 + i * 0.55; pts.push([h[0] + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.6]); }
  poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = 'rgb(214,222,242)'; ctx.lineWidth = 2; poly(ctx, pts); ctx.stroke();
  ctx.restore();
}

// ---------- HUD ----------
function crrHudCloud(ctx, x, y, K, d, lit) {
  const k = clamp(d / 100, 0, 1), puffs = [[-6, 1, 5.2], [2, -2.5, 6.4], [8, 1.5, 4.6]];
  ctx.fillStyle = CRR_INK; for (const [px, py, r] of puffs) { circle(ctx, x + px * K, y + py * K, (r + 1.3) * K); ctx.fill(); }
  ctx.fillStyle = lit ? `rgb(${CRR_FOG_RGB})` : '#2c3248'; for (const [px, py, r] of puffs) { circle(ctx, x + px * K, y + py * K, r * K); ctx.fill(); }
  if (lit) {
    ctx.save(); ctx.beginPath(); for (const [px, py, r] of puffs) { ctx.moveTo(x + (px + r) * K, y + py * K); ctx.arc(x + px * K, y + py * K, r * K, 0, TAU); } ctx.clip();
    ctx.fillStyle = 'rgb(214,222,242)'; ctx.fillRect(x - 12 * K, y + 8 * K - 16 * K * k, 26 * K, 16 * K * k);
    ctx.restore();
  }
}

Object.assign(CRR_DEF.look, {
  attach: crrAttach,
  hudLabel(M, F) {
    if (!Array.isArray(F.crrBanks)) return null;
    if (F.crrFoeLost > 0) return { text: 'PERDIDO', color: '#d6defa' };
    if (F.crrIn >= 0 && (F.st === 'dash' || F.st === 'backdash')) return { text: 'PASSO VELADO', color: '#b8c4ee' };
    if (!F.crrBanks.length) return { text: 'SEM NÉVOA', color: '#9fa8c4' };
    return { text: 'CERRAÇÃO ' + Math.round(crrFogOf(F)), color: '#dfe4ea' };
  },
  // os três bancos sob a barra de vida (densidade em cada nuvem) e o olho do Perdido
  hudDraw(ctx, M, F, B) {
    if (!Array.isArray(F.crrBanks)) return;
    const K = B.K, left = B.side === 0, n = CRR_BANKS, gap = 30 * K, w = gap * n + 30 * K;
    const x0 = left ? B.x + 4 * K : B.x + B.w - 4 * K - w, iy = B.y + B.h + 13 * K;
    ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(x0, iy - 11 * K, w, 22 * K);
    const banks = F.crrBanks.slice().sort((a, b) => a.x - b.x);
    for (let i = 0; i < n; i++) {
      const b = banks[i], cx = x0 + 16 * K + i * gap;
      crrHudCloud(ctx, cx, iy, K, b ? b.d : 0, !!b);
    }
    // o olho fechado pela névoa: o rival perdido
    const ex = x0 + 16 * K + n * gap - 2 * K, lost = F.crrFoeLost > 0;
    ctx.strokeStyle = lost ? '#e6ecff' : '#3d4766'; ctx.lineWidth = 2 * K; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(ex, iy, 8 * K, 4.4 * K, 0, 0, TAU); ctx.stroke();
    if (lost) { ctx.fillStyle = `rgb(${CRR_FOG_RGB})`; ctx.fillRect(ex - 9 * K, iy - 2 * K, 18 * K, 4 * K); }
    else { ctx.fillStyle = '#3d4766'; circle(ctx, ex, iy, 2 * K); ctx.fill(); }
  },
  // atrás do corpo: o cabelo de trás, os talismãs e o turíbulo quando ele está atrás do quadril
  drawBack(ctx, S, view) {
    const ex = view.extra, look = CRR_DEF.look;
    // desfeito: a coluna de névoa onde ele está, atrás do corpo (não tapa o rival colado nele)
    crrVanishMist(ctx, S, ex, S.P[PX.vis]);
    crrDrawBodyBack(ctx, S, view, look);
    const c = crrCenserPos(ex, S), fr = crrFrame(S), side = (c.end[0] - S.hip[0]) * fr.nx + (c.end[1] - S.hip[1]) * fr.ny;
    if (ex) ex.censerBack = side < -14 * S.R.s && !(S.P[PX.pl] > 0.5) ? 1 : 0;
    if (ex && ex.censerBack) crrDrawCenser(ctx, S, ex, look, S.P[PX.vis]);
  },
  drawBody(ctx, S, view) {
    const ex = view.extra;
    crrDrawBodyMain(ctx, S, view, CRR_DEF.look, ex ? ex.F : null);
  },
  // na frente: o braço da frente, o rastro de fumaça, o turíbulo e, desfeito, a coluna de névoa
  drawFront(ctx, S, view) {
    const ex = view.extra, look = CRR_DEF.look, vis = S.P[PX.vis];
    crrDrawArmFront(ctx, S, view, look);
    crrSmokeTrail(ctx, ex, S.R.s, Math.max(vis, 0.4));
    if (!ex || !ex.censerBack) crrDrawCenser(ctx, S, ex, look, Math.max(vis, 0.25));
  },
});
