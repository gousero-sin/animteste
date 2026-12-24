// Ann: o desenho dos projéteis (Agulha, cone, Garra Errante, Vigia Gélida, Lança Abissal, onda do monólito) e dos
// FRAGMENTOS, as lápides do mundo MoveGo que o gerente desenha do estado da simulação, interpoladas. Só leitura.
'use strict';

Object.assign(PROJ_SFX, { anvAgulha: 'anvNeedleCast', anvGarra: 'anvGarraRip', anvVigia: 'anvVigil', anvLanca: 'anvNeedleCast', anvOnda: 'anvSpike' });

// a agulha/lança: haste de cristal negro ao longo da direção (u), quina branca, ponta acesa e o rastro de geada
function anvDNeedle(ctx, x, y, ux, uy, L, W, t) {
  const nx = -uy, ny = ux, tip = [x + ux * L * 0.5, y + uy * L * 0.5], tail = [x - ux * L * 0.5, y - uy * L * 0.5];
  // o rastro: três riscos que somem para trás
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const o = (i - 1) * W * 0.5, len = L * (1.2 + i * 0.3);
    ctx.strokeStyle = `rgba(${i === 1 ? ANV_EDGE_RGB : ANV_FACET_RGB},${0.55 - i * 0.12})`; ctx.lineWidth = i === 1 ? 2 : 1.2;
    poly(ctx, [[tail[0] + nx * o, tail[1] + ny * o], [tail[0] - ux * len + nx * o * 2, tail[1] - uy * len + ny * o * 2]]); ctx.stroke();
  }
  ctx.restore();
  const pts = [tip, [x + nx * W, y + ny * W], [tail[0] + nx * W * 0.4, tail[1] + ny * W * 0.4], [tail[0] - ux * 6, tail[1] - uy * 6], [tail[0] - nx * W * 0.4, tail[1] - ny * W * 0.4], [x - nx * W, y - ny * W]];
  anvDFill(ctx, pts, ANV_C.deep, ANV_INK, 2);
  anvDFill(ctx, [tip, pts[1], pts[2], [x, y]], ANV_C.facet, null);
  ctx.strokeStyle = ANV_C.edge; ctx.lineWidth = 1.2; poly(ctx, [tip, [x - ux * L * 0.3, y - uy * L * 0.3]]); ctx.stroke();
  anvDGlow(ctx, tip, 26 + Math.sin(t * 0.6) * 4, 0.9);
}
PROJ.anvAgulha.draw = (ctx, P, x, y, G) => {
  const v = Math.hypot(P.vx, P.vy) || 1, d = Math.sign(P.vx) || P.face || 1;
  anvDNeedle(ctx, x, y, P.vx ? P.vx / v : d, P.vx ? P.vy / v : 0, 84, 7, G ? G.frame : P.t);
};
PROJ.anvLanca.draw = (ctx, P, x, y, G) => {
  const v = Math.hypot(P.vx, P.vy) || 1;
  anvDNeedle(ctx, x, y, P.vx / v, P.vy / v, 104, 8, G ? G.frame : P.t);
};
// o cone: cacos que abrem atrás do impacto, para o lado do voo
PROJ.anvCone.draw = (ctx, P) => {
  const k = P.t / P.life, rr = rng(P.id * 13 + 5), d = P.o.dir || P.face || 1, u = Ease.o(Math.min(1, P.t / 6));
  ctx.globalAlpha = 1 - k * k;
  for (let i = 0; i < 14; i++) {
    const a = (rr() - 0.5) * 1.1, L = (60 + 200 * u) * (0.45 + rr() * 0.55), x = P.x + Math.cos(a) * L * d, y = P.y + Math.sin(a) * L;
    anvShardAt(ctx, x, y, 5 + rr() * 6, (d > 0 ? Math.PI / 2 : -Math.PI / 2) + a * d, i % 2 === 0);
  }
  anvDGlow(ctx, [P.x + d * 40 * u, P.y], 60, (1 - k) * (P.o.hurt ? 1 : 0.6));
};
// a Garra Errante: três unhas colossais curvas saindo do chão, a trinca acesa atrás e os cacos que levantam
function anvDGarraClaws(ctx, x, d, H, t, glow) {
  for (let i = 0; i < 3; i++) {
    const bx = x + d * (i - 1) * 24, h = H * (i === 1 ? 1 : 0.78), bend = 26 + i * 4, w = 16 - Math.abs(i - 1) * 3;
    const pts = [], L = [], R = [];
    for (let j = 0; j <= 8; j++) {
      const v = j / 8, cx = bx + d * Math.sin(v * 1.5) * bend * v, cy = -h * v, ww = w * (1 - v * 0.92);
      L.push([cx - d * ww * 0.5, cy]); R.push([cx + d * ww * 0.5, cy]); pts.push([cx, cy]);
    }
    anvDFill(ctx, L.concat(R.slice().reverse()), ANV_C.deep, ANV_INK, 2.4);
    anvDFill(ctx, L.slice(1, 7).concat(pts.slice(1, 7).reverse()), ANV_C.facet, null);
    ctx.strokeStyle = ANV_C.edge; ctx.lineWidth = 1.3; poly(ctx, R.slice(2)); ctx.stroke();
  }
  anvDGlow(ctx, [x, -H * 0.4], 90 + Math.sin(t * 0.5) * 8, glow);
}
PROJ.anvGarra.draw = (ctx, P, x, y, G) => {
  const d = P.face || 1, t = G ? G.frame : P.t, rise = Ease.o(Math.min(1, P.t / 6)), sink = P.t > P.life - 8 ? (P.t - (P.life - 8)) / 8 : 0;
  // a trinca acesa atrás (até 220 u)
  const back = Math.min(220, P.t * ANV_GARRA_V * DT), rr = rng(P.id * 7);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const crack = [[x, -1]];
  for (let i = 1; i <= 8; i++) crack.push([x - d * back * i / 8, -1 + (rr() - 0.5) * 4]);
  ctx.strokeStyle = ANV_INK; ctx.lineWidth = 5; poly(ctx, crack); ctx.stroke();
  ctx.strokeStyle = `rgba(${ANV_CYAN_RGB},0.8)`; ctx.lineWidth = 2; poly(ctx, crack); ctx.stroke();
  for (let i = 0; i < 5; i++) { const px = x - d * back * (0.15 + i * 0.18), h = (16 - i * 2.5) * (1 - sink); anvSpikeAt(ctx, px, 8, h, -d * 0.3, i % 2 === 0); }
  ctx.restore();
  ctx.globalAlpha = 1 - sink * 0.6;
  anvDGarraClaws(ctx, x, d, 118 * rise * (1 - sink * 0.85), t, P.o.hit ? 0.4 : 0.9);
  // os cacos que a garra arranca do chão
  ctx.globalAlpha = 1;
  for (let i = 0; i < 4; i++) {
    const ph = ((t * 0.09 + i * 0.25) % 1), px = x + d * (30 + ph * 50), py = -ph * 70 + ph * ph * 60;
    anvShardAt(ctx, px, py, 5, ph * 6 + i, i % 2 === 0);
  }
};
// a Vigia Gélida: a efígie de cristal da Ann (a coroa partida, o véu de contas, o manto em sino), meio transparente; os
// dois pontos de luz passam pelo véu quando ela arma
PROJ.anvVigia.draw = (ctx, P, x, y, G) => {
  const d = P.face || 1, t = G ? G.frame : P.t, up = Ease.o(Math.min(1, P.t / 8)), end = P.t > P.life - 20 ? (P.t - (P.life - 20)) / 20 : 0;
  const armed = P.t >= 6, step = Math.min(1, P.t / 14), lean = Math.sin(step * Math.PI) * 6 * d, h = 168 * up;
  ctx.save(); ctx.translate(x, 0);
  ctx.globalAlpha = 0.82 * (1 - end);
  // o manto em sino e o tronco
  const body = [[-34, 1], [-22, -h * 0.5], [-14 + lean, -h * 0.72], [14 + lean, -h * 0.72], [22, -h * 0.5], [36, 1]];
  anvDFill(ctx, body, 'rgba(22,58,95,0.78)', ANV_INK, 2.6);
  anvDFill(ctx, [body[1], body[2], [0 + lean, -h * 0.4], [-10, 0]], 'rgba(59,180,232,0.45)', null);
  ctx.strokeStyle = `rgba(${ANV_EDGE_RGB},0.85)`; ctx.lineWidth = 1.4; poly(ctx, [body[2], body[3]]); ctx.stroke();
  // a cabeça, a coroa partida (estilhaços de alturas diferentes abertos para cima) e o véu de contas até o nariz
  const hx = lean * 1.3, hy = -h * 0.8, r = 14 * up;
  ctx.fillStyle = 'rgba(22,58,95,0.85)'; circle(ctx, hx, hy, r); ctx.fill(); ctx.strokeStyle = ANV_INK; ctx.lineWidth = 2.4; ctx.stroke();
  for (const [a, k] of [[-62, 0.9], [-34, 1.6], [-8, 2.3], [16, 1.3], [40, 1.9], [64, 1.0]]) {
    const ra = (a * d) * Math.PI / 180, ux = Math.sin(ra), uy = -Math.cos(ra), bx = hx + ux * r * 0.8, by = hy + uy * r * 0.8, L = r * k * up;
    anvDFill(ctx, [[bx - uy * 4, by + ux * 4], [bx + ux * L, by + uy * L], [bx + uy * 4, by - ux * 4]], a % 2 ? ANV_C.deep : ANV_C.facet, ANV_INK, 1.6);
  }
  ctx.strokeStyle = `rgba(${ANV_EDGE_RGB},0.7)`; ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) { const vx = hx + d * (-1 + i * 3.4); poly(ctx, [[vx, hy - r * 0.5], [vx, hy + r * 0.3]]); ctx.stroke(); }
  // os dois pontos de luz atrás do véu (acendem quando ela arma)
  ctx.fillStyle = `rgba(${ANV_CYAN_RGB},${armed ? 0.95 : 0.4})`;
  for (const o of [4, 10]) { circle(ctx, hx + d * o, hy - 1, 1.8); ctx.fill(); }
  ctx.restore();
  anvDGlow(ctx, [x + lean, -h * 0.55], 90, (armed ? 0.6 + 0.15 * Math.sin(t * 0.3) : 0.25) * (1 - end));
  // a geada aos pés e as trincas do fim
  ctx.globalAlpha = 0.6 * (1 - end); ctx.fillStyle = 'rgba(59,180,232,0.3)'; ctx.beginPath(); ctx.ellipse(x, -1, 44, 6, 0, 0, TAU); ctx.fill();
  if (end > 0) {
    const rr = rng(P.id); ctx.globalAlpha = 1 - end; ctx.strokeStyle = 'rgba(240,252,255,0.9)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 5; i++) { let px = x + (rr() - 0.5) * 40, py = -rr() * h * 0.8; const seg = [[px, py]]; for (let j = 0; j < 3; j++) { px += (rr() - 0.5) * 20; py += (rr() - 0.3) * 20; seg.push([px, py]); } poly(ctx, seg); ctx.stroke(); }
  }
};
// a onda do monólito: espinhos que correm do centro para os dois lados
PROJ.anvOnda.draw = (ctx, P) => {
  const u = Math.min(1, P.t / P.life), rr = rng(P.id);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const v = (i + 1) / 5, show = clamp((u - v * 0.6) / 0.4, 0, 1);
      if (show <= 0) continue;
      anvSpikeAt(ctx, P.x + s * 150 * v, 14, (54 - i * 6) * Ease.o(show) * (0.7 + rr() * 0.3), s * 0.35, s > 0);
    }
  }
};
PROJ.anvLasca.draw = () => {};

// ---------- os Fragmentos: lápides de Gelo Verdadeiro ----------
// a lápide ao longo do eixo da cápsula (c, s): prisma de seis pontas, faceta acesa, miolo ciano, quina branca
function anvDTombstone(ctx, x, y, c, s, half, rad, o) {
  const ax = c, ay = s, nx = -s, ny = c, L = half + rad, Wd = rad * 1.2;
  const P = (u, v) => [x + ax * u + nx * v, y + ay * u + ny * v];
  const pts = [P(L, 0), P(half * 0.55, Wd), P(-half * 0.7, Wd * 0.92), P(-L * 0.95, Wd * 0.3), P(-L * 0.95, -Wd * 0.3), P(-half * 0.7, -Wd * 0.92), P(half * 0.55, -Wd)];
  ctx.globalAlpha = o.a;
  anvDFill(ctx, pts, ANV_C.deep, ANV_INK, 2.4);
  anvDFill(ctx, [pts[0], pts[1], pts[2], P(-half * 0.3, 0)], ANV_C.facet, null);
  anvDFill(ctx, [pts[0], pts[6], pts[5], P(-half * 0.3, 0)], 'rgba(8,13,22,0.35)', null);
  ctx.strokeStyle = ANV_C.edge; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; poly(ctx, [pts[0], P(-half * 0.6, 0)]); ctx.stroke();
  // o miolo: a luz presa dentro do gelo
  anvDGlow(ctx, [x, y], 30 + o.armed * 26, 0.45 + o.armed * 0.5);
  if (o.mine) { ctx.strokeStyle = `rgba(${ANV_CYAN_RGB},${0.5 + 0.4 * Math.sin(o.t * 0.5)})`; ctx.lineWidth = 2; poly(ctx, pts); ctx.closePath(); ctx.stroke(); }
  // as trincas da velhice
  if (o.old > 0) {
    const rr = rng(o.seed); ctx.strokeStyle = `rgba(240,252,255,${o.old})`; ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) { const a = P((rr() - 0.5) * L, (rr() - 0.5) * Wd), b = P((rr() - 0.5) * L, (rr() - 0.5) * Wd); poly(ctx, [a, anvDMix(a, b, 0.5), b]); ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
}
function anvDrawFrags(ctx, F, alpha, t) {
  if (!F.anvFs || !F.anvW || !anvFragCount(F)) return;
  const W = anvWorld(F), half = 13, rad = 10;
  for (let i = 0; i < ANV_FRAGS; i++) {
    if (!F.anvFs[i]) continue;
    const vx = W.bget(i, MG_B_VX), vy = W.bget(i, MG_B_VY), back = DT * (1 - alpha);
    const x = W.bget(i, MG_B_X) - vx * back, y = Math.min(0, W.bget(i, MG_B_Y) - vy * back), c = W.bget(i, MG_B_C), s = W.bget(i, MG_B_S);
    const age = F.anvFt[i], left = ANV_FRAG_LIFE - age, sp = Math.hypot(vx, vy), armed = F.anvFk[i] === 1 && sp > ANV_RAM_V ? 1 : 0;
    // a sombra no chão
    const g = clamp(1 + y / 160, 0, 1);
    ctx.globalAlpha = 0.35 * g; ctx.fillStyle = 'rgba(8,13,22,1)'; ctx.beginPath(); ctx.ellipse(x, -1, 26 * g, 5 * g, 0, 0, TAU); ctx.fill();
    // o aríete armado: o risco de velocidade atrás
    if (armed) {
      ctx.globalAlpha = 0.7; ctx.strokeStyle = `rgba(${ANV_CYAN_RGB},0.8)`; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (const o of [-8, 0, 8]) poly(ctx, [[x - vx * 0.05, y - vy * 0.05 + o], [x - vx * 0.14, y - vy * 0.14 + o * 1.4]]), ctx.stroke();
    }
    const flick = left < 60 ? 0.65 + 0.35 * Math.abs(Math.sin(t * 0.4 + i)) : 1, born = Math.min(1, age / 4);
    anvDTombstone(ctx, x, y, c, s, half, rad, { a: flick * born, armed, mine: F.anvFk[i] === 3, old: left < 90 ? (90 - left) / 90 : 0, seed: F.anvFn[i] * 31 + i, t });
  }
}
PROJ.anvMestre.draw = (ctx, P, x, y, G, env) => {
  const M = G && G.M;
  if (!M) return;
  const a = env && Number.isFinite(env.alpha) ? env.alpha : 1, t = G.frame || 0;
  for (const F of M.fighters) anvDrawFrags(ctx, F, a, t);
};
