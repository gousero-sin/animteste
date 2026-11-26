// The Cosmos Upgrade — Peri, o Cometa: desenho do corpo, das caudas, das lascas e o HUD.
// Corredor magro, quase preto, sempre inclinado para a frente. Regata de corrida cor de rocha com a faixa azul de íon e um
// fio de gelo no contorno (lê em fundo claro pela mancha escura e em fundo escuro pelo fio). A CABEÇA é um núcleo de
// gelo facetado: polígono irregular, faces claras em cima e escuras embaixo (a luz vem do alto), com o brilho frio em
// volta e uma fresta escura de olho virada para onde ele olha. Canelas enfaixadas de linho, pés descalços. Atrás: a
// cauda de poeira (o pano, desenhado pela vista) e a de íons (fio azul com brilho); em volta da cabeça, as cinco lascas.
// HUD: uma elipse pequena com o ponto andando (onde ele está na volta) e a barra de Fôlego com a marca de 30.
'use strict';

function cmtFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function cmtSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// brilho frio (aditivo) em volta de um ponto
function cmtGlow(ctx, p, r, a, rgb = CMT_GLOW_RGB) {
  if (a < 0.02) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.25, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.55 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}

// ---------- o núcleo de gelo ----------
const CMT_HEAD_PTS = (() => { const rr = rng(41), out = []; for (let i = 0; i < 8; i++) out.push([i / 8 * TAU + (rr() - 0.5) * 0.35, 1.04 + rr() * 0.24]); return out; })();
// cor de uma face pela direção dela (a luz vem de cima e um pouco da frente)
function cmtFacet(nx, ny, f) {
  const l = -ny * 0.85 + nx * f * 0.35;
  return l > 0.55 ? '#ffffff' : l > 0.1 ? CMT_ICE : l > -0.45 ? CMT_ICE_SH : CMT_ICE_DEEP;
}
function cmtHead(ctx, S, ex, heat) {
  const hr = S.R.hr, c = S.head, f = Math.sign(S.face) || 1;
  const ux0 = S.head[0] - S.neck[0], uy0 = S.head[1] - S.neck[1], rot = Math.atan2(uy0, ux0) + Math.PI / 2;
  const jolt = ex ? ex.jolt : 0, pulse = ex ? ex.pulse : 0;
  cmtGlow(ctx, c, hr * (2.1 + heat * 0.8 + pulse * 0.5), 0.55 + heat * 0.45);
  const pts = CMT_HEAD_PTS.map(([a, k]) => { const aa = a * f + rot; return [c[0] + Math.cos(aa) * hr * k, c[1] + Math.sin(aa) * hr * k]; });
  // o miolo das faces fica um pouco para cima e para a frente (a ponta do cristal)
  const mid = [c[0] + f * hr * 0.12 + jolt * 2, c[1] - hr * 0.18];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], mx = (a[0] + b[0]) / 2 - c[0], my = (a[1] + b[1]) / 2 - c[1], L = Math.hypot(mx, my) || 1;
    cmtFill(ctx, [mid, a, b], cmtFacet(mx / L, my / L, f), null);
  }
  cmtFill(ctx, pts, null, CMT_INK, 2.4);
  // as arestas internas, finas
  ctx.strokeStyle = 'rgba(22,32,44,0.45)'; ctx.lineWidth = 1;
  for (let i = 0; i < pts.length; i += 2) { poly(ctx, [mid, pts[i]]); ctx.stroke(); }
  // a fresta do olho: escura, virada para a frente, com uma faísca de íon
  const ex0 = c[0] + f * hr * 0.42, ey = c[1] - hr * 0.02;
  cmtFill(ctx, [[ex0 - f * hr * 0.2, ey - hr * 0.1], [ex0 + f * hr * 0.42, ey - hr * 0.16], [ex0 + f * hr * 0.36, ey + hr * 0.06], [ex0 - f * hr * 0.16, ey + hr * 0.08]], CMT_INK, null);
  ctx.fillStyle = heat > 0.3 ? '#ffffff' : CMT_ION; circle(ctx, ex0 + f * hr * 0.2, ey - hr * 0.03, 1.8 + heat * 1.2); ctx.fill();
}

// ---------- lascas soltas em volta do núcleo ----------
function cmtShard(ctx, x, y, r, a, hot) {
  const pts = [[x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 1.4], [x + Math.cos(a + 2.3) * r, y + Math.sin(a + 2.3) * r], [x + Math.cos(a + 3.9) * r * 0.8, y + Math.sin(a + 3.9) * r * 0.8]];
  cmtFill(ctx, pts, hot ? '#ffffff' : CMT_ICE, CMT_INK, 1.3);
  ctx.strokeStyle = CMT_ICE_SH; ctx.lineWidth = 1; poly(ctx, [pts[0], [x, y]]); ctx.stroke();
}
function cmtChips(ctx, ex, front, s) {
  if (!ex || !ex.chips.ready) return;
  for (const q of ex.chips.items) {
    if ((q.depth >= 0) !== front) continue;
    cmtShard(ctx, q.x, q.y, q.size * s * (front ? 1 : 0.8), q.a + q.seed, front && ex.heat > 0.4);
  }
}

// ---------- a cauda de íons: fio azul, brilho largo e miolo claro ----------
function cmtIonTail(ctx, ex, s, vis) {
  if (!ex || !ex.ion.ready) return;
  const pts = ex.ion.pts.map(p => [p[0], p[1]]), w = (2.6 + ex.heat * 1.6) * s;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalAlpha = vis * 0.9;
  ctx.strokeStyle = CMT_INK; ctx.lineWidth = w + 3; poly(ctx, pts); ctx.stroke();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(${CMT_ION_RGB},0.35)`; ctx.lineWidth = w * 4.5; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = CMT_ION; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = CMT_ION_HI; ctx.lineWidth = w * 0.35; poly(ctx, pts.slice(0, -3)); ctx.stroke();
  ctx.restore();
}

// ---------- a cauda de poeira: fita larga e curva pela coluna do meio do pano, abrindo e esmaecendo na ponta ----------
function cmtDustTail(ctx, view, ex, s, vis) {
  const cl = (view.cloths || []).find(c => c.cfg.type === 'strip');
  if (!cl || !cl.ready) return;
  const mid = catmullPts(cl.column((cl.cols - 1) >> 1, view.shakeX || 0), 2), n = mid.length;
  if (n < 3) return;
  const L = [], Rr = [];
  for (let i = 0; i < n; i++) {
    const a = mid[Math.max(0, i - 1)], b = mid[Math.min(n - 1, i + 1)], k = i / (n - 1), w = (5 + 34 * Math.pow(k, 0.9)) * s;
    const nn = cmtSide(a, b, w);
    L.push([mid[i][0] + nn[0], mid[i][1] + nn[1]]); Rr.push([mid[i][0] - nn[0], mid[i][1] - nn[1]]);
  }
  const outline = L.concat(Rr.reverse());
  ctx.save(); ctx.globalAlpha = vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const g = ctx.createLinearGradient(mid[0][0], mid[0][1], mid[n - 1][0], mid[n - 1][1]);
  g.addColorStop(0, 'rgba(241,215,154,0.95)'); g.addColorStop(0.6, 'rgba(241,215,154,0.7)'); g.addColorStop(1, 'rgba(241,215,154,0.12)');
  poly(ctx, outline); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(138,106,52,0.7)'; ctx.lineWidth = 1.4; poly(ctx, L.slice(0, Math.ceil(n * 0.75))); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,243,210,0.85)'; ctx.lineWidth = 2.2 * s; poly(ctx, mid.slice(0, Math.ceil(n * 0.6))); ctx.stroke();
  // grãos de poeira soltos na borda (sorteio fixo, andando com o tempo)
  const t = ex ? ex.t : 0;
  for (let i = 0; i < 14; i++) {
    const u = ((i * 0.618 + t * 0.006) % 1), j = Math.min(n - 1, Math.floor(u * (n - 1))), side = i % 2 ? L : Rr, q = side[Math.min(side.length - 1, j)];
    if (!q) continue;
    ctx.fillStyle = `rgba(241,215,154,${0.7 * (1 - u)})`; circle(ctx, q[0] + Math.sin(i * 7 + t * 0.1) * 6, q[1] + Math.cos(i * 5 + t * 0.08) * 6, (1.6 + (i % 3)) * s); ctx.fill();
  }
  ctx.restore();
}

// ---------- corpo: regata de corrida, canelas enfaixadas e pés descalços ----------
function cmtSinglet(ctx, S, back) {
  const R = S.R, s = R.s, f = Math.sign(S.face) || 1, ka = Math.max(0.5, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f, T = d, tw = R.tw;
  const at = (a, b) => [S.hip[0] + ux * a + nx * b * ka, S.hip[1] + uy * a + ny * b * ka];
  const body = [at(T * 0.92, -tw * 0.42), at(T * 0.7, -tw * 0.6), at(T * 0.1, -tw * 0.55), at(-6 * s, -tw * 0.62), at(-6 * s, tw * 0.6), at(T * 0.12, tw * 0.55), at(T * 0.7, tw * 0.62), at(T * 0.94, tw * 0.36)];
  cmtFill(ctx, body, CMT_ROCK, `rgba(${CMT_ICE_RGB},0.75)`, 1.6);
  // a faixa azul em diagonal, do ombro da frente ao quadril de trás (a direção do corredor)
  cmtFill(ctx, [at(T * 0.9, tw * 0.3), at(T * 0.76, tw * 0.6), at(T * 0.1, -tw * 0.52), at(T * 0.24, -tw * 0.56)], back ? '#1d4f9c' : CMT_ION, null);
  // o short: dois traços de poeira na barra
  ctx.strokeStyle = CMT_DUST; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round';
  poly(ctx, [at(-4 * s, -tw * 0.58), at(-4 * s, tw * 0.56)]); ctx.stroke();
}
function cmtShin(ctx, knee, foot, s, back) {
  const ank = [lerp(knee[0], foot[0], 0.92), lerp(knee[1], foot[1], 0.92)], a = [lerp(knee[0], foot[0], 0.25), lerp(knee[1], foot[1], 0.25)];
  const w = 6.4 * s, n0 = cmtSide(a, ank, w), n1 = cmtSide(a, ank, w * 0.86);
  cmtFill(ctx, [[a[0] + n0[0], a[1] + n0[1]], [ank[0] + n1[0], ank[1] + n1[1]], [ank[0] - n1[0], ank[1] - n1[1]], [a[0] - n0[0], a[1] - n0[1]]], back ? '#a39a86' : '#d9d2c2', '#3b3428', 1.4);
  ctx.strokeStyle = '#3b3428'; ctx.lineWidth = 0.9;
  for (let i = 1; i < 5; i++) {
    const u = i / 5, p = [lerp(a[0], ank[0], u), lerp(a[1], ank[1], u)], q = cmtSide(a, ank, w * 0.9);
    poly(ctx, [[p[0] + q[0], p[1] + q[1] + 2.5], [p[0] - q[0], p[1] - q[1] - 2.5]]); ctx.stroke();
  }
}
function cmtFoot(ctx, knee, foot, s, f, back) {
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  // descalço, na ponta dos pés: calcanhar alto, dedos no chão
  cmtFill(ctx, [[-6, -10], [-8, -3], [-2, 0], [17, 1], [21, -2], [16, -6], [6, -8]], back ? '#8a6448' : '#b98d6c', '#2a1a10', 1.5);
  ctx.restore();
}

Object.assign(CHAR_DEFS.peri.look, {
  attach: cmtAttach,
  hudLabel(M, F) {
    if (F.cmtLap === undefined) return null;
    if (F.cmtOrb) {
      const part = cmtPart(F);
      return part === 'peri' ? { text: 'PERIÉLIO', color: '#9fdcff' } : part === 'aph' ? { text: 'AFÉLIO', color: '#f1d79a' } : { text: 'EM ÓRBITA', color: '#d8f1ff' };
    }
    if (F.cmtSlingT > 0 && F.cmtSlingK > 0) return { text: `ESTILINGUE +${Math.round(F.cmtSlingK * 100)}%`, color: '#ffffff' };
    if (F.cmtLap < CMT_LAP_MIN || F.cmtDryT > 0) return { text: 'SEM FÔLEGO', color: '#ffb36a' };
    return { text: `FÔLEGO ${Math.floor(F.cmtLap)}`, color: '#d8f1ff' };
  },
  // a elipse com o ponto e a barra de Fôlego (marca de 30: o mínimo para entrar)
  hudDraw(ctx, M, F, B) {
    if (F.cmtLap === undefined) return;
    const K = B.K, left = B.side === 0, rx = 15 * K, ry = 10 * K;
    const cx = left ? B.x + rx + 4 * K : B.x + B.w - rx - 4 * K, cy = B.y + B.h + ry + 8 * K;
    const bw = Math.min(B.w * 0.6, 180 * K), bx = left ? cx + rx + 9 * K : cx - rx - 9 * K - bw, by = cy - 3 * K;
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(Math.min(cx - rx, bx) - 4 * K, cy - ry - 5 * K, bw + rx * 2 + 17 * K, ry * 2 + 10 * K);
    // a volta: o centro é o oponente (um pontinho escuro), a elipse pontilhada e o cometa
    ctx.strokeStyle = 'rgba(216,241,255,0.55)'; ctx.lineWidth = 1.2 * K; ctx.setLineDash([2.5 * K, 2.5 * K]);
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#5d8fb8'; circle(ctx, cx, cy + ry * 0.3, 2 * K); ctx.fill();
    const th = F.cmtOrb ? F.cmtTh : (F.cmtDir || 1) > 0 ? 0 : Math.PI, side = left ? 1 : -1;
    const px = cx + Math.cos(th) * rx * side, py = cy - (Math.sin(th) >= 0 ? Math.sin(th) * ry : Math.sin(th) * ry * 0.5);
    const hot = F.cmtOrb ? cmtSpeedK(F.cmtW) : 0;
    if (F.cmtOrb) { ctx.strokeStyle = `rgba(74,168,255,${0.5 + hot * 0.5})`; ctx.lineWidth = 2 * K; poly(ctx, [[px, py], [px - Math.cos(th) * 7 * K * side, py + 3 * K]]); ctx.stroke(); }
    ctx.fillStyle = F.cmtOrb ? '#ffffff' : '#9cc8e6'; circle(ctx, px, py, (2.6 + hot * 1.4) * K); ctx.fill();
    // fôlego
    const k = clamp(F.cmtLap / CMT_LAP_MAX, 0, 1), low = F.cmtLap < CMT_LAP_MIN;
    ctx.fillStyle = 'rgba(216,241,255,0.14)'; ctx.fillRect(bx, by, bw, 6 * K);
    ctx.fillStyle = low ? '#ffb36a' : F.cmtOrb ? '#ffffff' : '#4aa8ff';
    const fw = bw * k; ctx.fillRect(left ? bx : bx + bw - fw, by, fw, 6 * K);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    const mx = left ? bx + bw * CMT_LAP_MIN / 100 : bx + bw - bw * CMT_LAP_MIN / 100;
    ctx.fillRect(mx - 0.6 * K, by - 2 * K, 1.2 * K, 10 * K);
  },
  // atrás do corpo: a cauda de íons e as lascas que passam atrás (a de poeira é o pano, desenhado antes pela vista)
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra;
    cmtDustTail(ctx, view, ex, S.R.s, vis);
    cmtIonTail(ctx, ex, S.R.s, vis);
    ctx.save(); ctx.globalAlpha = vis;
    cmtChips(ctx, ex, false, S.R.s);
    ctx.restore();
  },
  // o corpo: braço de trás já veio no traço base; aqui a regata, as canelas, os pés e o núcleo de gelo
  drawBody(ctx, S, view) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, heat = clamp(S.P[PX.glow], 0, 1), vis = S.P[PX.vis], ex = view.extra;
    ctx.save();
    ctx.globalAlpha = vis;
    cmtShin(ctx, S.kB, S.fB, s, true); cmtFoot(ctx, S.kB, S.fB, s, f, true);
    cmtSinglet(ctx, S, false);
    cmtShin(ctx, S.kF, S.fF, s, false); cmtFoot(ctx, S.kF, S.fF, s, f, false);
    cmtHead(ctx, S, ex, heat);
    ctx.restore();
  },
  // na frente: as lascas que passam na frente do rosto e o brilho da mão que golpeia
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, heat = clamp(S.P[PX.glow], 0, 1);
    ctx.save(); ctx.globalAlpha = vis;
    if (heat > 0.3) cmtGlow(ctx, S.hF, 18 + heat * 10, heat * 0.6);
    cmtChips(ctx, ex, true, S.R.s);
    ctx.restore();
  },
});
