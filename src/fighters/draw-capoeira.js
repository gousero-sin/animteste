// Desenho do Mestre da Ginga: calça branca de capoeira larga (pano que cobre as pernas e afina até o
// tornozelo, com dobras escuras e a barra solta), cordão verde e amarelo na cintura com o nó na
// frente, pés descalços, tronco nu, faixa amarela na cabeça com as pontas, dreads curtas, rosto com
// olhos atentos e sorriso de roda, pulseiras de contas nos dois pulsos, um cordão com figa no peito
// e a aura dourada da "areia da roda" quando os golpes brilham.
'use strict';

// pano da calça ao longo de uma perna: polígono com meia-largura variando (cintura larga, tornozelo justo)
function cpPantLeg(ctx, S, k, f, look, shade) {
  const R = S.R, s = R.s, hip = S.hip, knee = S[k], foot = S[f];
  const lw = R.lw;
  // pontos da perna com a meia-largura de cada um; termina um pouco acima do tornozelo (o pé fica de fora)
  const ankle = [lerp(knee[0], foot[0], 0.82), lerp(knee[1], foot[1], 0.82)];
  const pts = [
    [hip, lw * 0.52 + 7 * s], [[lerp(hip[0], knee[0], 0.5), lerp(hip[1], knee[1], 0.5)], lw * 0.5 + 8 * s],
    [knee, lw * 0.5 + 5.5 * s], [[lerp(knee[0], ankle[0], 0.55), lerp(knee[1], ankle[1], 0.55)], lw * 0.5 + 4.5 * s], [ankle, lw * 0.5 + 3 * s],
  ];
  const L = [], Rr = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)][0], b = pts[Math.min(pts.length - 1, i + 1)][0];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const [p, w] = pts[i];
    L.push([p[0] - dy * w, p[1] + dx * w]); Rr.push([p[0] + dy * w, p[1] - dx * w]);
  }
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.fillStyle = shade ? look.pantsShade : look.pants;
  ctx.beginPath();
  ctx.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < L.length; i++) ctx.lineTo(L[i][0], L[i][1]);
  // barra: ligeiramente arredondada
  ctx.quadraticCurveTo(ankle[0] + (foot[0] - knee[0]) * 0.06, ankle[1] + (foot[1] - knee[1]) * 0.06, Rr[Rr.length - 1][0], Rr[Rr.length - 1][1]);
  for (let i = Rr.length - 2; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]);
  ctx.closePath(); ctx.fill();
  // sombra do lado de dentro da perna e a dobra do joelho
  ctx.strokeStyle = look.pantsFold; ctx.lineCap = 'round';
  ctx.lineWidth = 2.2;
  poly(ctx, [[lerp(L[0][0], pts[0][0][0], 0.35), lerp(L[0][1], pts[0][0][1], 0.35)], [lerp(L[2][0], knee[0], 0.4), lerp(L[2][1], knee[1], 0.4)], [lerp(L[4][0], ankle[0], 0.3), lerp(L[4][1], ankle[1], 0.3)]]); ctx.stroke();
  ctx.lineWidth = 1.5;
  poly(ctx, [[lerp(Rr[2][0], knee[0], 0.2), lerp(Rr[2][1], knee[1], 0.2)], [lerp(Rr[3][0], pts[3][0][0], 0.5), lerp(Rr[3][1], pts[3][0][1], 0.5)]]); ctx.stroke();
  // vinco da barra
  ctx.strokeStyle = 'rgba(70,62,48,0.45)'; ctx.lineWidth = 1.6;
  poly(ctx, [L[4], Rr[4]]); ctx.stroke();
  ctx.restore();
}

// cordão na cintura: faixa trançada verde e amarela, com o nó na frente e as pontas caindo
function cpDrawCord(ctx, S, look) {
  const R = S.R, hip = S.hip, neck = S.neck, f = Math.sign(S.face) || 1;
  let ux = neck[0] - hip[0], uy = neck[1] - hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy, ny = ux, half = R.tw * 0.5 + 5 * R.s;
  const c = [hip[0] + ux * 8, hip[1] + uy * 8];
  const a = [c[0] - nx * half, c[1] - ny * half], b = [c[0] + nx * half, c[1] + ny * half];
  ctx.save();
  ctx.lineCap = 'butt';
  ctx.strokeStyle = look.cord[0]; ctx.lineWidth = 7 * R.s;
  poly(ctx, [a, b]); ctx.stroke();
  // trança: traços amarelos em diagonal
  ctx.strokeStyle = look.cord[1]; ctx.lineWidth = 2.2;
  for (let u = 0.08; u < 1; u += 0.17) {
    const px = lerp(a[0], b[0], u), py = lerp(a[1], b[1], u);
    poly(ctx, [[px - ux * 3 - nx * 2, py - uy * 3 - ny * 2], [px + ux * 3 + nx * 2, py + uy * 3 + ny * 2]]); ctx.stroke();
  }
  // nó na frente
  const kx = c[0] + nx * f * half * 0.7, ky = c[1] + ny * f * half * 0.7;
  ctx.fillStyle = look.cord[1];
  circle(ctx, kx, ky, 4.2 * R.s); ctx.fill();
  ctx.fillStyle = look.cord[0];
  circle(ctx, kx + ux * 1.5, ky + uy * 1.5, 2 * R.s); ctx.fill();
  ctx.restore();
}

// faixa na cabeça: tira amarela em volta da testa, nó atrás com duas pontas; dreads curtas por cima
function cpDrawHead(ctx, S, look, t) {
  const R = S.R, hr = R.hr, H = S.head, f = Math.sign(S.face) || 1;
  let ux = H[0] - S.neck[0], uy = H[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const fx = -uy * f, fy = ux * f; // frente do rosto (achata no giro)
  const open = Math.abs(S.face);
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // dreads curtas: tufos escuros e grossos, de ponta arredondada, no alto da cabeça
  ctx.strokeStyle = look.dreads; ctx.lineWidth = 5.5 * R.s;
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.42 + 0.1 * f;
    const bx = H[0] + (ux * Math.cos(a) + fx * Math.sin(a)) * hr * 0.84, by = H[1] + (uy * Math.cos(a) + fy * Math.sin(a)) * hr * 0.84;
    const len = (7 + (2 - Math.abs(i)) * 1.5) * R.s, sw = Math.sin(t * 3 + i) * 1.2;
    const tx = bx + (ux * Math.cos(a + 0.3) + fx * Math.sin(a + 0.3)) * len + fx * sw, ty = by + (uy * Math.cos(a + 0.3) + fy * Math.sin(a + 0.3)) * len + fy * sw;
    poly(ctx, [[bx, by], [tx, ty]]); ctx.stroke();
  }
  // faixa amarela na testa
  const cx = H[0] + ux * hr * 0.3, cy = H[1] + uy * hr * 0.3;
  const hw = hr * 0.98 * Math.max(0.12, open);
  ctx.strokeStyle = look.band; ctx.lineWidth = 6.5 * R.s;
  poly(ctx, [[cx - fx * hw, cy - fy * hw], [cx + fx * hw, cy + fy * hw]]); ctx.stroke();
  ctx.strokeStyle = look.bandDark; ctx.lineWidth = 1.2;
  poly(ctx, [[cx - fx * hw, cy - fy * hw + 2.2], [cx + fx * hw, cy + fy * hw + 2.2]]); ctx.stroke();
  // nó e pontas atrás, esvoaçando
  const kx = cx - fx * hw * 0.95, ky = cy - fy * hw * 0.95;
  ctx.fillStyle = look.band;
  circle(ctx, kx, ky, 4 * R.s); ctx.fill();
  ctx.strokeStyle = look.band; ctx.lineWidth = 3.5 * R.s;
  for (const [len, ph] of [[22, 0], [17, 1.9]]) {
    const w = Math.sin(t * 7 + ph) * 5;
    ctx.beginPath(); ctx.moveTo(kx, ky);
    ctx.quadraticCurveTo(kx - fx * len * 0.5 + ux * 6, ky - fy * len * 0.5 + uy * 6 + w, kx - fx * len + ux * (2 + w * 0.4), ky - fy * len + uy * 12 + w);
    ctx.stroke();
  }
  // olhos: brancos com pupilas, olhando para a frente; sobrancelha fina
  if (open > 0.2) {
    const ex = H[0] + fx * hr * 0.42 + ux * hr * 0.02, ey = H[1] + fy * hr * 0.42 + uy * hr * 0.02;
    const ex2 = H[0] + fx * hr * 0.1 + ux * hr * 0.06, ey2 = H[1] + fy * hr * 0.1 + uy * hr * 0.06;
    for (const [x, y, sc] of [[ex, ey, 1], [ex2, ey2, 0.75]]) {
      ctx.fillStyle = '#f6f1e2';
      ctx.beginPath(); ctx.ellipse(x, y, 4.2 * sc * open, 3 * sc, Math.atan2(fy, fx), 0, TAU); ctx.fill();
      ctx.fillStyle = '#1a1208';
      circle(ctx, x + fx * 1.4 * open, y + fy * 1.4, 1.7 * sc); ctx.fill();
    }
    // sorriso de roda
    ctx.strokeStyle = '#f6f1e2'; ctx.lineWidth = 1.6;
    const mx = H[0] + fx * hr * 0.5 - ux * hr * 0.42, my = H[1] + fy * hr * 0.5 - uy * hr * 0.42;
    ctx.beginPath(); ctx.moveTo(mx - fx * 7 * open, my - fy * 7 * open + 1); ctx.quadraticCurveTo(mx, my + 4, mx + fx * 5 * open, my + fy * 5 * open); ctx.stroke();
  }
  ctx.restore();
}

// pulseira de contas no pulso (verde, amarelo e branco alternados)
function cpDrawBeads(ctx, e, h, look, s) {
  const dx = h[0] - e[0], dy = h[1] - e[1], L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const cx = h[0] - ux * 10 * s, cy = h[1] - uy * 10 * s;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    ctx.fillStyle = look.wristBeads[i % 3];
    circle(ctx, cx + nx * Math.cos(a) * 8.5 * s + ux * Math.sin(a) * 2.5 * s, cy + ny * Math.cos(a) * 8.5 * s + uy * Math.sin(a) * 2.5 * s, 2.3 * s);
    ctx.fill();
  }
}

// cordão com figa no peito
function cpDrawFiga(ctx, S, look, t) {
  const R = S.R, f = Math.sign(S.face) || 1;
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  const top = [S.neck[0] - ux * 4, S.neck[1] - uy * 4];
  const sway = Math.sin(t * 4) * 2;
  const low = [top[0] - ux * 22 + nx * (6 + sway), top[1] - uy * 22 + ny * (6 + sway)];
  ctx.save();
  ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  poly(ctx, [[top[0] + nx * R.tw * 0.45, top[1] + ny * R.tw * 0.45], low]); ctx.stroke();
  poly(ctx, [[top[0] - nx * R.tw * 0.25, top[1] - ny * R.tw * 0.25], low]); ctx.stroke();
  ctx.fillStyle = look.cord[1];
  ctx.beginPath(); ctx.ellipse(low[0], low[1] + 3, 3.2 * R.s, 4.2 * R.s, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

// aura dourada nos pés e nas mãos quando o golpe brilha (glow)
function cpDrawGlow(ctx, S, glow) {
  if (glow < 0.03) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const p of [S.fF, S.fB, S.hF, S.hB]) {
    const r = 26 * glow + 6;
    const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
    g.addColorStop(0, `rgba(255,236,170,${0.6 * glow})`); g.addColorStop(1, 'rgba(255,200,80,0)');
    ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  }
  ctx.restore();
}

// contas da malícia: três contas douradas em arco acima da cabeça (apagadas quando vazias). A que acabou
// de acender pulsa; com as três (malícia cheia) elas brilham e giram devagar.
function cpDrawContas(ctx, S, view, t) {
  const M = typeof G !== 'undefined' && G && G.M;
  const F = M && M.fighters && M.fighters[view.slot];
  if (!F || F.char !== 'capoeira' || F.st === 'ko' || F.st === 'koDown' || M.phase === 'intro') return;
  const n = cpMalN(M, F), full = n >= CP_MAL_MAX;
  const H = S.head, cy = H[1] - S.R.hr - 26, pulse = view.cpContaT !== undefined ? Math.max(0, 1 - (view.t - view.cpContaT) / 18) : 0;
  ctx.save();
  for (let i = 0; i < CP_MAL_MAX; i++) {
    const a = (i - 1) * 0.55 + (full ? Math.sin(t * 3) * 0.12 : 0);
    const x = H[0] + Math.sin(a) * 30, y = cy - Math.cos(a) * 10 + 8;
    const on = i < n, fresh = on && i === n - 1 ? pulse : 0;
    const r = 5.2 + fresh * 4 + (full ? 0.8 + Math.sin(t * 8 + i) * 0.6 : 0);
    if (on) {
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3.2);
      g.addColorStop(0, `rgba(255,220,110,${full ? 0.6 : 0.35 + fresh * 0.4})`); g.addColorStop(1, 'rgba(255,200,60,0)');
      ctx.fillStyle = g; circle(ctx, x, y, r * 3.2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#ffcf3d'; circle(ctx, x, y, r); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,235,0.9)'; circle(ctx, x - r * 0.3, y - r * 0.3, r * 0.35); ctx.fill();
      ctx.strokeStyle = '#7a5a10'; ctx.lineWidth = 1.2; circle(ctx, x, y, r); ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(255,220,120,0.45)'; ctx.lineWidth = 1.6; circle(ctx, x, y, 4.6); ctx.stroke();
      ctx.fillStyle = 'rgba(20,16,8,0.35)'; circle(ctx, x, y, 4.6); ctx.fill();
    }
  }
  ctx.restore();
}
// malícia cheia: um duplo dourado da ginga, meio passo atrás do corpo (a ginga já é uma finta)
function cpDrawDouble(ctx, S, view, t) {
  const M = typeof G !== 'undefined' && G && G.M;
  const F = M && M.fighters && M.fighters[view.slot];
  const old = view.hist && view.hist[6];
  if (!F || F.char !== 'capoeira' || !old || cpMalN(M, F) < CP_MAL_MAX) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const a = 0.14 + Math.sin(t * 5) * 0.05;
  ctx.strokeStyle = `rgba(255,206,64,${a})`; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = S.R.lw + 6;
  for (const line of [[old.sh, old.eB, old.hB], [old.hip, old.kB, old.fB], [old.hip, old.neck], [old.hip, old.kF, old.fF], [old.sh, old.eF, old.hF]]) { poly(ctx, line); ctx.stroke(); }
  ctx.fillStyle = `rgba(255,206,64,${a})`; circle(ctx, old.head[0], old.head[1], S.R.hr + 3); ctx.fill();
  ctx.restore();
}

Object.assign(CHAR_DEFS.capoeira.look, {
  // atrás do corpo: com a malícia cheia, o duplo dourado da ginga
  drawBack(ctx, S, view, env) { cpDrawDouble(ctx, S, view, env.time); },
  // sobre o corpo: as duas pernas da calça, o cordão, a figa, a faixa e o rosto, as contas do pulso de trás
  drawBody(ctx, S, view, env) {
    const look = this, glow = S.P[PX.glow];
    cpDrawGlow(ctx, S, glow);
    cpPantLeg(ctx, S, 'kB', 'fB', look, true);
    cpPantLeg(ctx, S, 'kF', 'fF', look, false);
    cpDrawCord(ctx, S, look);
    cpDrawFiga(ctx, S, look, env.time);
    cpDrawBeads(ctx, S.eB, S.hB, look, S.R.s);
    cpDrawHead(ctx, S, look, env.time);
  },
  // na frente: as contas do pulso da frente e as contas da malícia acima da cabeça
  drawFront(ctx, S, view, env) {
    cpDrawBeads(ctx, S.eF, S.hF, this, S.R.s);
    cpDrawContas(ctx, S, view, env.time);
  },
});
