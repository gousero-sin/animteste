// Feiticeira do Caos (versão final) — desenho das peças: os dois dados (cubos em perspectiva, tombo de 8 quadros e o
// número que sobe), o maço e a carta-lâmina, as pontas da venda, as cartas que caem e a mesa na HUD (os dois dados, a
// régua de seis casas com o "faltam" e as duas fichas). O corpo está em draw-hex.js.
'use strict';

// pintas em unidades do meio lado (−1 a 1)
const FCX_PIPS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
const FCX_DIE_SKIN = [
  // Rubro: vidro granada quase opaco, borda escura, pintas de osso
  { face: 'rgba(176,14,52,0.92)', hi: 'rgba(240,80,120,0.92)', top: 'rgba(226,52,96,0.92)', side: 'rgba(96,6,30,0.95)', pip: FCX_BONE, pipEdge: FCX_INK, glow: null },
  // Negro: obsidiana, pintas carmesim acesas
  { face: '#17121c', hi: '#3a2f44', top: '#2a2232', side: '#08060a', pip: '#ff3a66', pipEdge: FCX_INK, glow: FCX_GLOW_RGB },
];

function fcxPoly(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function fcxGlowAt(ctx, p, r, a, rgb = FCX_GLOW_RGB) {
  if (a < 0.02 || !(r > 0)) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.15, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.55 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// uma face com as pintas, num retângulo (x0, y0) → largura w, altura h (achatada no tombo)
function fcxDieFace(ctx, x0, y0, w, h, face, skin, s) {
  if (h < 0.6) return;
  fcxPoly(ctx, [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], skin.face, null);
  const g = ctx.createLinearGradient(x0, y0, x0 + w, y0 + h);
  g.addColorStop(0, skin.hi); g.addColorStop(0.45, 'rgba(0,0,0,0)');
  fcxPoly(ctx, [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], g, null);
  const pr = 4.5 * s * (w / (FCX_DIE_SIZE * s)), cx = x0 + w / 2, cy = y0 + h / 2, k = 0.27;
  for (const [px, py] of FCX_PIPS[clamp(face | 0, 1, 6)]) {
    const x = cx + px * w * k, y = cy + py * h * k, ry = pr * Math.min(1, h / w);
    if (skin.glow) fcxGlowAt(ctx, [x, y], pr * 2.4, 0.7, skin.glow);
    ctx.beginPath(); ctx.ellipse(x, y, pr, Math.max(0.4, ry), 0, 0, TAU);
    ctx.fillStyle = skin.pip; ctx.fill(); ctx.strokeStyle = skin.pipEdge; ctx.lineWidth = 1.2; ctx.stroke();
  }
}
// o dado em perspectiva leve (face + fatia do topo + fatia do lado), contorno de tinta de 2,5; `u` é o tombo (0 a 1):
// a face antiga desce e achata, a nova sobe do topo
function fcxDrawDie(ctx, x, y, s, face, black, ang = 0, u = 0, from = face, alpha = 1) {
  const skin = FCX_DIE_SKIN[black ? 1 : 0], D = FCX_DIE_SIZE * s, top = D * 0.17, side = D * 0.13;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha *= alpha;
  const x0 = -D / 2, y0 = -D / 2 + top / 2;
  // sombra de contato e o corpo do cubo (lado e topo)
  fcxPoly(ctx, [[x0 + D, y0], [x0 + D + side, y0 - top], [x0 + D + side, y0 + D - top], [x0 + D, y0 + D]], skin.side, null);
  fcxPoly(ctx, [[x0, y0], [x0 + side, y0 - top], [x0 + D + side, y0 - top], [x0 + D, y0]], skin.top, null);
  if (u > 0 && u < 1) {
    // tombo: a nova face entra pelo topo, a antiga sai por baixo
    fcxDieFace(ctx, x0, y0, D, D * u, face, skin, s);
    fcxDieFace(ctx, x0, y0 + D * u, D, D * (1 - u), from, skin, s);
  } else fcxDieFace(ctx, x0, y0, D, D, face, skin, s);
  // fio de luz rosado na quina de cima e a tinta por fora
  ctx.strokeStyle = `rgba(${FCX_ROSE_RGB},0.75)`; ctx.lineWidth = 1.2;
  poly(ctx, [[x0 + 1, y0 + D - 1], [x0 + 1, y0 + 1], [x0 + D - 1, y0 + 1]]); ctx.stroke();
  ctx.strokeStyle = FCX_INK; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
  poly(ctx, [[x0, y0], [x0 + side, y0 - top], [x0 + D + side, y0 - top], [x0 + D + side, y0 + D - top], [x0 + D, y0 + D], [x0, y0 + D]]); ctx.closePath(); ctx.stroke();
  poly(ctx, [[x0, y0], [x0 + D, y0], [x0 + D + side, y0 - top]]); ctx.stroke();
  poly(ctx, [[x0 + D, y0], [x0 + D, y0 + D]]); ctx.stroke();
  ctx.restore();
}
// os dois dados em volta dos ombros (de trás ou da frente)
function fcxDrawDice(ctx, ex, front, s, vis) {
  if (!ex || !ex.dice.ready || ex.away) return;
  const back = ex.back > 0 ? 1 - ex.back / 18 : 1;
  for (let i = 0; i < 2; i++) {
    const q = ex.dice.items[i];
    // na frente só o dado do lado de cá da órbita E todo atrás do tronco; o resto vai para trás do corpo
    const fr = ex.lay > 0 && q.depth >= 0 && ex.f * (q.x - ex.shX) < -ex.clear;
    if (fr !== front) continue;
    const u = ex.roll[i] > 0 ? 1 - ex.roll[i] / FCX_TUMBLE : 1, k = (front ? 1 : 0.82) * s;
    fcxDrawDie(ctx, q.x, q.y, k, ex.prev[i], i === 1, Math.sin(q.a) * 0.35, u, ex.from[i], vis * back * (front ? 1 : 0.85));
  }
}
// o número grande da face nova sobe 30 quadros acima do dado
function fcxDrawNums(ctx, ex, s) {
  if (!ex || !ex.dice.ready) return;
  for (const n of ex.nums) {
    const q = ex.dice.items[n.i], k = n.t / FCX_NUM_T;
    ctx.save();
    ctx.globalAlpha = k < 0.15 ? k / 0.15 : 1 - Math.max(0, (k - 0.55) / 0.45);
    ctx.font = `700 ${Math.round(28 * s)}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    const y = q.y - 26 * s - Ease.o(k) * 40 * s;
    ctx.lineWidth = 5; ctx.strokeStyle = FCX_INK; ctx.strokeText(String(n.v), q.x, y);
    ctx.fillStyle = n.i === 1 ? '#ff3a66' : FCX_BONE; ctx.fillText(String(n.v), q.x, y);
    ctx.restore();
  }
}

// direção da carta no mundo (o canal pa, girado pelo corpo e espelhado pelo lado)
function fcxCardDir(S) {
  const P = S.P, a = P[PX.pa] * DEG, r = P[PX.rot] * DEG, dx = Math.cos(a), dy = Math.sin(a);
  const rx = dx * Math.cos(r) - dy * Math.sin(r), ry = dx * Math.sin(r) + dy * Math.cos(r);
  const L = Math.hypot(rx * S.face, ry) || 1;
  return [rx * S.face / L, ry / L];
}
// o maço fechado na mão da frente e a carta de cima saindo como navalha (aux 0 a 1 = 0 a 44 u)
function fcxDrawDeck(ctx, S, s, look, heat) {
  const h = S.hF, e = S.eF, K = look.fcx, out = clamp(S.P[PX.aux], 0, 1);
  const fx = h[0] - e[0], fy = h[1] - e[1], fl = Math.hypot(fx, fy) || 1, ang = Math.atan2(fy, fx);
  ctx.save(); ctx.translate(h[0] + fx / fl * 4 * s, h[1] + fy / fl * 4 * s); ctx.rotate(ang);
  // o maço: costas carmesim, borda de ouro, as folhas de lado
  fcxPoly(ctx, [[-7 * s, -10 * s], [9 * s, -10 * s], [9 * s, 10 * s], [-7 * s, 10 * s]], K.crimsonDeep, FCX_INK, 2);
  fcxPoly(ctx, [[-5 * s, -8 * s], [7 * s, -8 * s], [7 * s, 8 * s], [-5 * s, 8 * s]], null, K.gold, 1.2);
  ctx.strokeStyle = 'rgba(239,227,207,0.6)'; ctx.lineWidth = 0.8;
  for (let k = 0; k < 3; k++) poly(ctx, [[9 * s + k * 0.1, -9 * s + k * 2], [9 * s + k * 0.1, 9 * s - k * 2]]);
  ctx.stroke();
  ctx.restore();
  if (out < 0.04) return;
  const d = fcxCardDir(S), L = (FCX_CARD_LEN * out + 6) * s, W = 5.2 * s, nx = -d[1], ny = d[0];
  const b = [h[0] + d[0] * 4 * s, h[1] + d[1] * 4 * s], t = [b[0] + d[0] * L, b[1] + d[1] * L];
  const card = [[b[0] + nx * W, b[1] + ny * W], [t[0] + nx * W * 0.8, t[1] + ny * W * 0.8], [t[0] + d[0] * 6 * s, t[1] + d[1] * 6 * s], [t[0] - nx * W * 0.8, t[1] - ny * W * 0.8], [b[0] - nx * W, b[1] - ny * W]];
  fcxPoly(ctx, card, FCX_BONE, FCX_INK, 2);
  // o verso carmesim aparece pela metade (a carta de lado) e o fio de ouro
  fcxPoly(ctx, [[b[0] + nx * W, b[1] + ny * W], [t[0] + nx * W * 0.8, t[1] + ny * W * 0.8], [t[0] + nx * W * 0.4, t[1] + ny * W * 0.4], [b[0] + nx * W * 0.5, b[1] + ny * W * 0.5]], K.crimson, null);
  ctx.strokeStyle = K.goldHi; ctx.lineWidth = 1; poly(ctx, [[b[0] + nx * W * 0.5, b[1] + ny * W * 0.5], [t[0] + nx * W * 0.4, t[1] + ny * W * 0.4]]); ctx.stroke();
  // o fio da lâmina: luz rosada na borda de baixo
  ctx.strokeStyle = `rgba(${FCX_ROSE_RGB},${0.7 + 0.3 * heat})`; ctx.lineWidth = 1.4;
  poly(ctx, [[b[0] - nx * W * 0.9, b[1] - ny * W * 0.9], [t[0] - nx * W * 0.7, t[1] - ny * W * 0.7], [t[0] + d[0] * 6 * s, t[1] + d[1] * 6 * s]]); ctx.stroke();
  if (heat > 0.3) fcxGlowAt(ctx, t, (14 + heat * 12) * s, heat * 0.6);
}
// as pontas da venda: fitas carmesim que afinam e terminam em rabo de andorinha; fio rosado na borda
function fcxDrawBand(ctx, ex, s, vis, look) {
  if (!ex) return;
  for (let k = 0; k < 2; k++) {
    const r = ex.band[k];
    if (!r.ready) continue;
    const pts = catmullPts(r.pts.map(p => [p[0], p[1]]), 2), n = pts.length;
    if (n < 3) continue;
    const L = [], R = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], dl = Math.hypot(dx, dy) || 1;
      const w = lerp(5.5, 3.6, i / (n - 1)) * s;
      L.push([pts[i][0] - dy / dl * w, pts[i][1] + dx / dl * w]); R.push([pts[i][0] + dy / dl * w, pts[i][1] - dx / dl * w]);
    }
    const a = pts[n - 2], b = pts[n - 1], dx = b[0] - a[0], dy = b[1] - a[1], dl = Math.hypot(dx, dy) || 1;
    const notch = [b[0] - dx / dl * 7 * s, b[1] - dy / dl * 7 * s];
    ctx.save(); ctx.globalAlpha = vis; ctx.lineJoin = 'round';
    fcxPoly(ctx, L.concat([notch], R.slice().reverse()), k ? look.fcx.crimsonDeep : look.fcx.crimson, FCX_INK, 1.8);
    ctx.strokeStyle = `rgba(${FCX_ROSE_RGB},0.6)`; ctx.lineWidth = 1; poly(ctx, L.slice(1, -1)); ctx.stroke();
    ctx.restore();
  }
}
// as cartas que caíram do maço
function fcxDrawFallen(ctx, ex, s) {
  if (!ex) return;
  for (const c of ex.cards) {
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a); ctx.globalAlpha = Math.min(1, (70 - c.t) / 20);
    const w = 9 * s, h = 13 * s, flip = Math.abs(Math.cos(c.a * 2));
    fcxPoly(ctx, [[-w * flip, -h], [w * flip, -h], [w * flip, h], [-w * flip, h]], c.red ? FCX_CRIMSON : FCX_BONE, FCX_INK, 1.4);
    ctx.restore();
  }
}

// ---------- HUD: a mesa ----------
function fcxHudDie(ctx, x, y, K, face, black, ghost, arc) {
  if (ghost) {
    ctx.strokeStyle = black ? 'rgba(255,58,102,0.7)' : 'rgba(239,227,207,0.7)'; ctx.lineWidth = 1.4;
    ctx.setLineDash([3 * K, 2 * K]); ctx.strokeRect(x - 10 * K, y - 10 * K, 20 * K, 20 * K); ctx.setLineDash([]);
    if (arc > 0) { ctx.strokeStyle = `rgba(${FCX_GOLD_RGB},0.95)`; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(x, y, 13 * K, -Math.PI / 2, -Math.PI / 2 + TAU * arc); ctx.stroke(); }
    return;
  }
  fcxDrawDie(ctx, x, y + 2 * K, K * 0.68, face, black, 0, 1, face, 1);
}
function fcxHudDraw(ctx, M, F, B) {
  if (!F.fcxDie) return;
  const K = B.K, left = B.side === 0, dir = left ? 1 : -1, x0 = left ? B.x : B.x + B.w, y = B.y - 52 * K;
  const away = F.fcxAway > 0, need = ((F.fcxDie[1] - F.fcxDie[0]) % 6 + 6) % 6, pair = need === 0, hot = pair && F.fcxBet >= 2;
  const W = 150 * K, bx = left ? x0 : x0 - W;
  ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(bx, y - 15 * K, W, 30 * K);
  ctx.strokeStyle = hot ? `rgba(${FCX_GOLD_RGB},0.9)` : 'rgba(255,198,207,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(bx, y - 15 * K, W, 30 * K);
  const arc = away && F.fcxAwayT ? 1 - F.fcxAway / F.fcxAwayT : 0;
  const pX = k => x0 + dir * k * K;
  fcxHudDie(ctx, pX(18), y, K, F.fcxDie[0], false, away, arc);
  fcxHudDie(ctx, pX(104), y, K, F.fcxDie[1], true, away, arc);
  // a régua de seis casas: acende o "faltam"; na dupla, as seis em ouro (quente) ou cinza (fria)
  for (let k = 0; k < 6; k++) {
    const cx = pX(38 + k * 9.4), lit = away ? false : pair ? true : k < need;
    ctx.fillStyle = away ? 'rgba(255,255,255,0.08)' : pair ? (hot ? FCX_GOLD_HI : 'rgba(180,170,175,0.7)') : lit ? FCX_CRIMSON : 'rgba(255,255,255,0.12)';
    ctx.fillRect(cx - 3.4 * K, y - 5 * K, 6.8 * K, 10 * K);
  }
  // as duas fichas de ouro (acesas = fcxBet)
  for (let k = 0; k < 2; k++) {
    const cx = pX(126 + k * 12), on = !away && F.fcxBet > k;
    ctx.beginPath(); ctx.ellipse(cx, y, 5.2 * K, 5.2 * K, 0, 0, TAU);
    ctx.fillStyle = on ? FCX_GOLD : 'rgba(255,255,255,0.08)'; ctx.fill();
    ctx.strokeStyle = on ? FCX_GOLD_HI : 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.2; ctx.stroke();
    if (on) { ctx.strokeStyle = FCX_CRIMSON; ctx.lineWidth = 1.4; ctx.setLineDash([2 * K, 2 * K]); ctx.beginPath(); ctx.ellipse(cx, y, 3.4 * K, 3.4 * K, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
  }
  // o Azar: um fio carmesim que encurta com o tempo que resta
  if (F.fcxJinx > 0) { const len = W * clamp(F.fcxJinx / FCX_JINX_T, 0, 1); ctx.fillStyle = 'rgba(255,58,102,0.9)'; ctx.fillRect(left ? bx : bx + W - len, y + 12 * K, len, 3 * K); }
}
function fcxHudLabel(M, F) {
  if (!F || !F.fcxDie) return null;
  const pair = F.fcxDie[0] === F.fcxDie[1], hot = pair && F.fcxBet >= 2, need = ((F.fcxDie[1] - F.fcxDie[0]) % 6 + 6) % 6;
  const jinx = F.fcxJinx > 0 ? 'AZAR · ' : '';
  if (F.fcxAway > 0) return { text: jinx + 'DADOS NA MESA', color: F.fcxJinx > 0 ? '#ff3a66' : FCX_ROSE };
  if (hot) return { text: jinx + 'DUPLA NA MESA · ' + FCX_PAIR_NAME[F.fcxDie[1]], color: FCX_GOLD_HI };
  if (pair) return { text: jinx + 'DUPLA FRIA', color: '#b9b0b4' };
  if (F.fcxDie[0] + F.fcxDie[1] === 7) return { text: jinx + 'SETE', color: '#ff7a9a' };
  if (F.fcxJinx > 0) return { text: 'AZAR', color: '#ff3a66' };
  return { text: `DUPLA EM ${need} · ${FCX_PAIR_NAME[F.fcxDie[1]]}`, color: FCX_BONE };
}
