// Flux: o DESENHO DOS SÓIS e os eventos da mecânica (só lê o estado da simulação). O gerente PROJ.flxMestre desenha os
// Sóis das duas Flux, interpolados: brilho, cauda, coroa de línguas, disco de fornalha, uma cara por tipo de voo; também
// Supernovas, TACADA, REBATIDO, OFUSCADO e COROA. Paletas (FLX_SUN_PAL, flxPalOf) no HUD, draw-flux-extra.js.
'use strict';

// as paletas dos Sóis (FLX_SUN_PAL, flxPalOf) moram no HUD (draw-flux-extra.js), carregado antes
const FLX_SUN_N = 10, FLX_TRAIL_N = 9;
// a trilha de cada Sol, só de desenho: por estado (F.flxW) e por Sol, recomeça quando o Sol renasce (flxSeq)
const FLX_TRAILS = new WeakMap();
function flxTrailOf(F, b) {
  let T = FLX_TRAILS.get(F.flxW);
  if (!T) { T = [0, 1, 2].map(() => ({ seq: -1, f: -1, pts: [] })); FLX_TRAILS.set(F.flxW, T); }
  return T[b];
}
function flxTrailPush(tr, F, b, x, y, frame) {
  if (tr.seq !== F.flxSeq[b] || frame < tr.f || frame - tr.f > 3) { tr.seq = F.flxSeq[b]; tr.pts.length = 0; }
  if (tr.f === frame && tr.pts.length) return;
  tr.f = frame; tr.pts.unshift([x, y]);
  if (tr.pts.length > FLX_TRAIL_N) tr.pts.length = FLX_TRAIL_N;
}

// a cauda de cometa: uma fita afinando pelas posições passadas (aditiva)
function flxSunTrail(ctx, head, pts, r, pal, k) {
  if (pts.length < 2) return;
  const P = [head].concat(pts.slice(1));
  let L = 0;
  for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  if (L < r * 0.8) return;
  const A = [], B = [];
  for (let i = 0; i < P.length; i++) {
    const p = P[i], q = P[Math.min(P.length - 1, i + 1)], o = P[Math.max(0, i - 1)];
    let dx = q[0] - o[0], dy = q[1] - o[1];
    const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const w = r * 0.92 * Math.pow(1 - i / (P.length - 1), 1.3);
    A.push([p[0] - dy * w, p[1] + dx * w]); B.push([p[0] + dy * w, p[1] - dx * w]);
  }
  const end = P[P.length - 1];
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(head[0], head[1], end[0], end[1]);
  g.addColorStop(0, `rgba(${pal.trail},${0.6 * k})`); g.addColorStop(1, `rgba(${pal.trail},0)`);
  ctx.fillStyle = g; poly(ctx, A.concat(B.reverse())); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = `rgba(${pal.hot},${0.7 * k})`; ctx.lineWidth = r * 0.32; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  poly(ctx, P.slice(0, Math.max(2, P.length - 3))); ctx.stroke();
  ctx.restore();
}
// a coroa: línguas de fogo em volta do disco, deitadas contra o movimento (vento de vx, vy)
function flxSunTongues(ctx, x, y, r, pal, t, wx, wy, heat, seed) {
  const rr = rng(seed);
  ctx.lineJoin = 'round';
  for (let i = 0; i < FLX_SUN_N; i++) {
    const ph = rr() * TAU, sp = 0.6 + rr() * 0.8;
    const a = i / FLX_SUN_N * TAU + t * 0.35 + Math.sin(t * 0.9 + ph) * 0.12;
    const c = Math.cos(a), s = Math.sin(a), L = r * (0.42 + 0.3 * heat) * (0.7 + 0.45 * (0.5 + 0.5 * Math.sin(t * 3.1 * sp + ph)));
    const bx = x + c * r * 0.82, by = y + s * r * 0.82, w = r * 0.3;
    const tx = x + c * (r + L) + wx * L, ty = y + s * (r + L) + wy * L;
    const mx = (bx + tx) / 2 + -s * w * 0.4 * Math.sin(t * 4 + ph), my = (by + ty) / 2 + c * w * 0.4 * Math.sin(t * 4 + ph);
    ctx.beginPath(); ctx.moveTo(bx - s * w, by + c * w); ctx.quadraticCurveTo(mx - s * w * 0.5, my + c * w * 0.5, tx, ty);
    ctx.quadraticCurveTo(mx + s * w * 0.5, my - c * w * 0.5, bx + s * w, by - c * w); ctx.closePath();
    ctx.fillStyle = pal.tongue; ctx.fill();
    ctx.strokeStyle = 'rgba(40,16,6,0.85)'; ctx.lineWidth = 1.5; ctx.stroke();
  }
}
// o disco: tinta, fornalha em gradiente, manchas que giram com o corpo e a luz de borda
function flxSunDisc(ctx, x, y, r, pal, rot, t, cold) {
  ctx.fillStyle = '#1c120c'; circle(ctx, x, y, r + 2.2); ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.05, x, y, r);
  g.addColorStop(0, pal.core); g.addColorStop(0.42, pal.mid); g.addColorStop(0.82, pal.edge); g.addColorStop(1, pal.rim);
  ctx.fillStyle = g; circle(ctx, x, y, r); ctx.fill();
  ctx.save(); circle(ctx, x, y, r); ctx.clip();
  if (cold) {
    // brasa apagada: rachaduras acesas que giram com o corpo (sulco de tinta, fenda laranja, fio quente que pulsa)
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const pulse = 0.7 + 0.3 * Math.sin(t * 2.4);
    for (const [w, col] of [[3.4, '#1c0c08'], [2.2, `rgba(255,${120 + 40 * pulse | 0},50,1)`], [0.9, `rgba(255,232,170,${pulse})`]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w;
      for (let i = 0; i < 4; i++) {
        const a = rot + i * 1.7;
        ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.1, y + Math.sin(a) * r * 0.1);
        ctx.lineTo(x + Math.cos(a + 0.4) * r * 0.55, y + Math.sin(a + 0.4) * r * 0.55); ctx.lineTo(x + Math.cos(a + 0.1) * r * 1.1, y + Math.sin(a + 0.1) * r * 1.1); ctx.stroke();
      }
    }
    // o calor que sobra por baixo da casca
    ctx.globalCompositeOperation = 'lighter';
    const g3 = ctx.createRadialGradient(x, y + r * 0.2, 0, x, y, r);
    g3.addColorStop(0, `rgba(255,110,40,${0.3 * pulse})`); g3.addColorStop(1, 'rgba(255,110,40,0)');
    ctx.fillStyle = g3; circle(ctx, x, y, r); ctx.fill();
  } else {
    // as manchas e a granulação: elipses mais escuras presas ao giro do corpo
    for (let i = 0; i < 4; i++) {
      const a = rot + i * 1.9 + 0.4, d = r * (0.3 + 0.13 * i);
      ctx.fillStyle = `rgba(190,80,20,${0.26 - i * 0.03})`;
      ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.2 - i * 0.025), r * 0.1, a + 1.2, 0, TAU); ctx.fill();
    }
    // o miolo branco pulsando
    ctx.globalCompositeOperation = 'lighter';
    const k = 0.5 + 0.5 * Math.sin(t * 5);
    const g2 = ctx.createRadialGradient(x, y, 0, x, y, r * 0.7);
    g2.addColorStop(0, `rgba(255,255,240,${0.55 + 0.25 * k})`); g2.addColorStop(1, 'rgba(255,255,240,0)');
    ctx.fillStyle = g2; circle(ctx, x, y, r * 0.7); ctx.fill();
  }
  ctx.restore();
  // a luz de borda do alto e o reflexo
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  ctx.strokeStyle = cold ? 'rgba(255,130,60,0.6)' : `rgba(${pal.hot},0.85)`; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r - 1.6, Math.PI * 1.05, Math.PI * 1.65); ctx.stroke();
  ctx.fillStyle = cold ? 'rgba(255,150,90,0.25)' : 'rgba(255,255,250,0.8)';
  ctx.beginPath(); ctx.ellipse(x - r * 0.38, y - r * 0.42, r * 0.16, r * 0.09, -0.7, 0, TAU); ctx.fill();
  ctx.restore();
}
// um Sol inteiro (também o Grande Sol do supremo): o = { r, kind, t, rot, vx, vy, trail, k, heat, cold, seed }
function flxDrawSun(ctx, x, y, o) {
  if (!(o.r > 2)) return;
  const r = o.r, pal = o.pal || flxPalOf(o.kind, o.cold), t = o.t, k = o.k === undefined ? 1 : o.k, heat = o.heat || 0;
  ctx.save();
  ctx.globalAlpha = k;
  if (o.trail && !o.cold) flxSunTrail(ctx, [x, y], o.trail, r, pal, k);
  // o brilho largo (respira)
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const R = r * (o.cold ? 1.8 : 2.6 + 0.7 * heat) * (1 + 0.06 * Math.sin(t * 2.2));
  const g = ctx.createRadialGradient(x, y, r * 0.5, x, y, R);
  g.addColorStop(0, `rgba(${pal.glow},${(o.cold ? 0.3 : 0.5 + 0.2 * heat) * k})`); g.addColorStop(1, `rgba(${pal.glow},0)`);
  ctx.fillStyle = g; circle(ctx, x, y, R); ctx.fill();
  ctx.restore();
  if (!o.cold) {
    const sp = Math.hypot(o.vx || 0, o.vy || 0) || 1, wind = Math.min(1, sp / 900) * 0.9;
    flxSunTongues(ctx, x, y, r, pal, t, -(o.vx || 0) / sp * wind, -(o.vy || 0) / sp * wind - 0.12, heat, o.seed || 7);
  }
  flxSunDisc(ctx, x, y, r, pal, o.rot || 0, t, o.cold);
  ctx.restore();
}

// ---------- os Sóis de uma Flux ----------
function flxDrawSuns(ctx, F, env, G) {
  if (!F.flxOn || !F.flxW || !flxCount(F)) return;
  const W = flxWorld(F), a = env.alpha === undefined ? 1 : env.alpha, t = env.time || 0, frame = G && G.M ? G.M.frame : 0;
  const view = G && G.views ? G.views[F.slot] : null;
  for (let b = 0; b < FLX_NB; b++) {
    if (!F.flxOn[b]) continue;
    const vx = W.bget(b, MG_B_VX), vy = W.bget(b, MG_B_VY), sx = W.bget(b, MG_B_X), sy = W.bget(b, MG_B_Y);
    const x = sx - vx * DT * (1 - a), y = sy - vy * DT * (1 - a), rot = Math.atan2(W.bget(b, MG_B_S), W.bget(b, MG_B_C));
    const kind = F.flxK[b], cold = kind === FLX_K_COLD, T = F.flxT[b], sp = Math.hypot(vx, vy);
    const tr = flxTrailOf(F, b);
    flxTrailPush(tr, F, b, sx, sy, frame);
    // nasce crescendo; perto do fim da vida pisca e encolhe
    const born = Ease.o(clamp((T + a) / 8, 0, 1)), endK = T > FLX_LIFE - 60 ? (FLX_LIFE - T) / 60 : 1;
    const flick = endK < 1 ? 0.65 + 0.35 * Math.sin(t * (20 + 30 * (1 - endK))) : 1;
    const r = FLX_RAD * (0.35 + 0.65 * born) * (0.85 + 0.15 * endK);
    const heat = clamp((sp - 200) / (FLX_DANGER_V * 1.6), 0, 1) * (cold ? 0 : 1);
    // o Poço de Luz: a coluna do Sol até o chão e a mancha de luz no chão
    if (kind === FLX_K_WELL) flxWellColumn(ctx, x, y, r, t);
    // o Zênite parado no alto: o aro que gira
    if (kind === FLX_K_ZEN && F.flxPh[b] === 1) flxZenRing(ctx, x, y, r, t);
    // o Chamado: o fio de luz até a mão dela
    if (kind === FLX_K_CALL && view && view.S) flxThreadTo(ctx, x, y, view.S.hF, t, '255,226,150');
    // a Convergência: as linhas que puxam o Sol para ela
    if (F.flxConv > 0 && view && view.S) flxThreadTo(ctx, x, y, [lerp(view.S.hip[0], view.S.neck[0], 0.6), lerp(view.S.hip[1], view.S.neck[1], 0.6)], t, '255,200,110', true);
    flxDrawSun(ctx, x, y, { r, kind, t: t + b * 1.7, rot, vx, vy, trail: sp > 140 ? tr.pts : null, k: flick, heat, cold, seed: 31 + b * 17 + F.slot * 5 });
    // o Sol perigoso (rápido) ganha o anel de calor na frente
    if (heat > 0.3 && !cold) flxHeatHalo(ctx, x, y, r, heat, vx, vy, flxPalOf(kind, cold));
    // o Sol branco rebatido: as linhas de velocidade
    if (kind === FLX_K_WHITE && sp > 400) flxSpeedStreaks(ctx, x, y, r, vx, vy, t);
    // a fumaça do Sol frio
    if (cold && frame % 9 === b * 3 && typeof Particles !== 'undefined') Particles.burst(PT.SMOKE, x, y - r * 0.6, 1, { dir: -90, spread: 30, speed: 30, size: 10, life: 0.9, alpha: 0.18, grow: 1.6, drag: 1, rgb: [70, 50, 44] });
  }
}
function flxWellColumn(ctx, x, y, r, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(x, y, x, 0);
  g.addColorStop(0, 'rgba(255,220,140,0.42)'); g.addColorStop(1, 'rgba(255,190,90,0.08)');
  ctx.fillStyle = g;
  const w0 = r * 0.7, w1 = r * 1.6 + Math.sin(t * 2) * 3;
  ctx.beginPath(); ctx.moveTo(x - w0, y); ctx.lineTo(x + w0, y); ctx.lineTo(x + w1, 0); ctx.lineTo(x - w1, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,250,230,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { const u = (t * 0.8 + i / 3) % 1, yy = lerp(0, y, u); ctx.globalAlpha = Math.sin(Math.PI * u) * 0.7; ctx.beginPath(); ctx.moveTo(x - lerp(w1, w0, u) * 0.6, yy); ctx.lineTo(x + lerp(w1, w0, u) * 0.6, yy); ctx.stroke(); }
  ctx.globalAlpha = 1;
  const g2 = ctx.createRadialGradient(x, -2, 0, x, -2, r * 3);
  g2.addColorStop(0, 'rgba(255,220,140,0.5)'); g2.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = g2; ctx.beginPath(); ctx.ellipse(x, -2, r * 3, r * 0.6, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
function flxZenRing(ctx, x, y, r, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 1.8;
  for (let i = 0; i < 2; i++) {
    ctx.strokeStyle = i ? 'rgba(255,250,230,0.7)' : 'rgba(255,200,100,0.6)';
    ctx.beginPath(); ctx.ellipse(x, y, r * (1.9 + i * 0.35), r * (0.5 + i * 0.1), Math.sin(t * 0.8 + i) * 0.25, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}
function flxThreadTo(ctx, x, y, p, t, rgb, dashed) {
  if (!p) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  const mx = (x + p[0]) / 2, my = (y + p[1]) / 2 + Math.sin(t * 6) * 8;
  if (dashed) { ctx.setLineDash([10, 9]); ctx.lineDashOffset = -t * 120; }
  for (const [w, al] of [[5, 0.25], [1.8, 0.8]]) {
    ctx.strokeStyle = `rgba(${rgb},${al})`; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(mx, my, p[0], p[1]); ctx.stroke();
  }
  ctx.restore();
}
function flxHeatHalo(ctx, x, y, r, heat, vx, vy, pal) {
  const sp = Math.hypot(vx, vy) || 1, ux = vx / sp, uy = vy / sp;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  ctx.strokeStyle = `rgba(${pal.hot},${0.55 * heat})`; ctx.lineWidth = 2.4;
  const a = Math.atan2(uy, ux);
  ctx.beginPath(); ctx.arc(x, y, r * 1.55, a - 0.9, a + 0.9); ctx.stroke();
  ctx.strokeStyle = `rgba(${pal.glow},${0.35 * heat})`; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, y, r * 1.8, a - 0.6, a + 0.6); ctx.stroke();
  ctx.restore();
}
function flxSpeedStreaks(ctx, x, y, r, vx, vy, t) {
  const sp = Math.hypot(vx, vy) || 1, ux = vx / sp, uy = vy / sp;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,245,0.65)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    const off = (i - 1.5) * r * 0.6, L = r * (2.2 + ((i * 37 + Math.floor(t * 30)) % 5) * 0.4);
    const bx = x - ux * r * 1.4 - uy * off, by = y - uy * r * 1.4 + ux * off;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - ux * L, by - uy * L); ctx.stroke();
  }
  ctx.restore();
}

// o gerente desenha os Sóis das duas Flux (ele mesmo não tem corpo nem desenho)
PROJ.flxMestre.draw = (ctx, P, x, y, G, env) => {
  if (!G || !G.M) return;
  for (const F of G.M.fighters) if (F.flxOn) flxDrawSuns(ctx, F, env, G);
};
// a explosão da Fusão: o clarão de seis quadros (a explosão longa é o efeito flxNovaBurst do evento)
PROJ.flxNova.draw = (ctx, P, x, y) => {
  const k = clamp(P.t / 6, 0, 1), R = (P.flxR || FLX_NOVA_R) * (0.7 + 0.3 * k);
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, R);
  g.addColorStop(0, `rgba(255,255,245,${0.95 * (1 - k * 0.6)})`); g.addColorStop(0.55, `rgba(255,214,120,${0.6 * (1 - k)})`); g.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = g; circle(ctx, x, y, R); ctx.fill();
};
// o anel da Coluna do Meio-Dia: a lâmina de luz rente ao chão
PROJ.flxNoonRing.draw = (ctx, P, x) => {
  const k = clamp(P.t / 6, 0, 1);
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, -6, 0, x, -6, 150);
  g.addColorStop(0, `rgba(255,250,230,${0.7 * (1 - k)})`); g.addColorStop(0.7, `rgba(255,200,100,${0.45 * (1 - k)})`); g.addColorStop(1, 'rgba(255,160,60,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, -6, 150, 26, 0, 0, TAU); ctx.fill();
};

// ---------- a Supernova ----------
// a explosão longa: o disco de plasma que incha e se desfaz, a onda de choque com tinta, os raios e a coroa
FXD.flxNovaBurst = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life, R = e.r, x = e.x, y = e.y, hyper = e.hyper, rr = rng(e.seed);
    const pal = hyper ? FLX_SUN_PAL.white : FLX_SUN_PAL.base;
    // a onda de choque: anel grosso com borda de tinta
    const Rs = R * (0.6 + 1.9 * Ease.o(k)), ws = R * 0.22 * (1 - k);
    if (ws > 0.5) {
      ctx.save(); ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = 'rgba(24,17,12,0.8)'; ctx.lineWidth = ws + 3; ctx.beginPath(); ctx.arc(x, y, Rs, 0, TAU); ctx.stroke();
      ctx.strokeStyle = hyper ? 'rgba(255,250,235,0.95)' : 'rgba(255,190,90,0.95)'; ctx.lineWidth = ws; ctx.beginPath(); ctx.arc(x, y, Rs, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    ctx.globalCompositeOperation = 'lighter';
    // os raios longos
    const nR = hyper ? 16 : 12;
    for (let i = 0; i < nR; i++) {
      const a = i / nR * TAU + rr() * 0.3, L = R * (1.4 + rr() * 1.2) * Ease.o(Math.min(1, k * 3)), w = Math.min(R * 0.06, 6) * (1 - k);
      if (w < 0.3) continue;
      const c = Math.cos(a), s = Math.sin(a);
      ctx.fillStyle = `rgba(${pal.hot},${0.8 * (1 - k)})`;
      ctx.beginPath(); ctx.moveTo(x - s * w, y + c * w); ctx.lineTo(x + c * L, y + s * L); ctx.lineTo(x + s * w, y - c * w); ctx.closePath(); ctx.fill();
    }
    // o disco de plasma: incha no começo e se desfaz
    const kd = k < 0.15 ? Ease.o(k / 0.15) : 1 - Ease.i((k - 0.15) / 0.85), Rd = R * (0.35 + 0.65 * kd) * (1 + 0.15 * k);
    if (kd > 0.02) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, Rd);
      g.addColorStop(0, `rgba(255,255,250,${kd})`); g.addColorStop(0.35, `rgba(${pal.hot},${0.9 * kd})`);
      g.addColorStop(0.75, `rgba(${pal.glow},${0.55 * kd})`); g.addColorStop(1, `rgba(${pal.glow},0)`);
      ctx.fillStyle = g; circle(ctx, x, y, Rd); ctx.fill();
    }
  },
};
// a fumaça clara que sobra depois (o calor que ondula)
FXD.flxNovaSmoke = {
  layer: 'back', life: 1.4,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed);
    for (let i = 0; i < 9; i++) {
      const a = rr() * TAU, d = e.r * (0.4 + rr() * 0.7) * (0.6 + 0.6 * Ease.o(k)), x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d * 0.7 - k * 40;
      const R = e.r * (0.25 + rr() * 0.2) * (1 + k);
      ctx.fillStyle = `rgba(120,90,70,${0.16 * (1 - k)})`; circle(ctx, x, y, R); ctx.fill();
    }
  },
};
function flxNovaFx(G, e) {
  const hyper = e.kind === 2, combo = e.kind === 3, R = hyper ? FLX_HYPER_R : combo ? FLX_NOVA_R * 0.85 : FLX_NOVA_R, x = e.px, y = e.py;
  Effects.spawn('flxNovaBurst', { x, y, r: R, hyper, life: hyper ? 1.1 : 0.9 });
  Effects.spawn('flxNovaSmoke', { x, y, r: R, life: 1.4 });
  Effects.spawn('flxCorona', { p: [x, y], r: R * 0.55, n: hyper ? 20 : 15, life: 0.5 });
  Effects.spawn('flxHeat', { p: [x, y], r0: R * 0.3, r1: R * 2.6, life: 0.5, rgb: hyper ? '255,250,230' : '255,190,100' });
  Effects.spawn('flxStar', { p: [x, y], r: R * 0.7, life: 0.34, rgb: hyper ? '255,250,230' : '255,206,110' });
  if (y > -60) Effects.spawn('flxHeat', { p: [x, -3], r0: 20, r1: R * 3, squash: 0.18, life: 0.6 });
  Particles.burst(PT.EMBER, x, y, hyper ? 34 : 22, { dir: -90, spread: 360, speed: 700, size: 4, life: 0.9, drag: 1.6, grav: -40, alpha: 1, rgb: hyper ? [255, 240, 200] : [255, 170, 70] });
  Particles.burst(PT.SPARK, x, y, hyper ? 24 : 14, { dir: -90, spread: 360, speed: 900, size: 3, life: 0.5, drag: 2, grav: 300, rgb: [255, 230, 160] });
  ScreenFX.doFlash(hyper ? 0.5 : combo ? 0.18 : 0.28, hyper ? '255,248,230' : '255,220,160');
  Camera.shake(hyper ? 16 : combo ? 8 : 12, hyper ? 0.45 : 0.34);
  Sound.sfx(hyper ? 'flxHyper' : 'flxNova', hyper ? 1 : combo ? 0.7 : 0.9);
  flxTag(x, y - R - 10, hyper ? 'HIPERNOVA' : 'SUPERNOVA', hyper ? '#fff4d6' : '#ffd86b', hyper ? 30 : 26);
  if (typeof Kairos !== 'undefined') {
    Kairos.light(x, y, hyper ? [255, 248, 230] : [255, 190, 100], R * 3.2, 0.5, 0.9);
    if (Kairos.wave) Kairos.wave(x, y, { amp: hyper ? 36 : 22, r: R * 4, life: 0.7 });
    if (hyper) { Kairos.impactFrame(3, { ink: [24, 17, 12], paper: [255, 244, 214] }); if (Kairos.chroma) Kairos.chroma(0.7, 0.4); }
  }
  if (hyper) Present.slow(G, 0.45, 0.22);
}

// ---------- marcas no rival ----------
// a COROA do bônus de Ofuscado: um aro de seis raios que acende sobre a cabeça do rival e sobe
FXD.flxCrownMark = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age, env) {
    const p = fxPos(e, env);
    if (!p) return;
    const k = age / e.life, x = p[0], y = p[1] - 36 - k * 18, a = k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8, R = 22 + 8 * Ease.o(Math.min(1, k * 3));
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#18110c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, y, R, R * 0.32, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#f3c45a'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const u = i / 6 * TAU + age * 2, cx = x + Math.cos(u) * R, cy = y + Math.sin(u) * R * 0.32;
      ctx.strokeStyle = 'rgba(255,240,190,0.9)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 10 - 4 * Math.sin(age * 12 + i)); ctx.stroke();
    }
  },
};

// ---------- eventos da mecânica ----------
const flxViewOf = (G, slot) => (G && G.views ? G.views[slot] : null);
Object.assign(FXP.events, {
  // o Sol acende: a faísca de ignição (o som do golpe vem do mvfx; aqui só o estalo curto)
  flxSunBorn(e) {
    Effects.spawn('flxStar', { p: [e.px, e.py], r: 26, life: 0.18 });
    Effects.spawn('flxHeat', { p: [e.px, e.py], r0: 6, r1: 50, life: 0.22 });
    Sound.sfx('flxSunBorn', 0.35);
  },
  // o Sol sai: absorvido pela mão, apagado de velho ou trocado por um novo (na Fusão quem desenha é a explosão)
  flxSunEnd(e) {
    if (e.why === 'fuse') return;
    if (e.why === 'absorb') {
      Effects.spawn('flxHeat', { p: [e.px, e.py], r0: 44, r1: 4, life: 0.2 });
      flxMotesAt(e.px, e.py, 6, -90, 120);
      Sound.sfx('flxGather', 0.4);
      return;
    }
    Particles.burst(PT.SMOKE, e.px, e.py, 4, { dir: -90, spread: 120, speed: 60, size: 14, life: 0.8, alpha: 0.22, grow: 1.6, drag: 1.4, rgb: [90, 70, 60] });
    Particles.burst(PT.EMBER, e.px, e.py, 6, { dir: -90, spread: 200, speed: 160, size: 3, life: 0.6, drag: 1.4, grav: -30, rgb: [255, 150, 70] });
    Sound.sfx('flxCool', e.why === 'life' ? 0.45 : 0.3);
  },
  // a TACADA: ela rebate o próprio Sol (o clique de bilhar e a estrela de lente)
  flxBat(e) {
    const white = e.kind === FLX_K_WHITE || e.kind === FLX_K_KCF;
    Effects.spawn('flxStar', { p: [e.px, e.py], r: white ? 44 : 32, rgb: white ? '255,250,230' : '255,206,110', life: 0.22 });
    Effects.spawn('flxHeat', { p: [e.px, e.py], r0: 10, r1: white ? 110 : 80, life: 0.26 });
    Effects.spawn('flxBeam', { p: [e.px, e.py], dir: -(e.dir || 1), L: 90, w: 10, life: 0.16 });
    flxGoldSparks(e.px, e.py, white ? 10 : 6, (e.dir || 1) > 0 ? 0 : 180, 620);
    Sound.sfx('flxBat', white ? 0.9 : 0.7);
    Camera.shake(white ? 5 : 3, 0.12);
    if (white) flxTag(e.px, e.py - 40, 'TACADA', '#fff4d6', 22);
  },
  // o rival rebate o Sol (golpe dele no Sol)
  flxKnocked(e) {
    Effects.spawn('impact', { p: [e.px, e.py], size: 26, color: '255,190,110', spikeColor: '255,248,220', spikes: 5, dir: (e.dir || 1) > 0 ? 0 : 180, spread: 120 });
    flxGoldSparks(e.px, e.py, 6, (e.dir || 1) > 0 ? 0 : 180, 520);
    Sound.sfx('flxBat', 0.55, { pitch: 0.75 });
    flxTag(e.px, e.py - 40, 'REBATIDO', '#f3e7cf', 20);
  },
  // o reflexo do rival devolve o Sol: agora carmim, ele vem nela
  flxReflected(e) {
    Effects.spawn('flxStar', { p: [e.px, e.py], r: 36, rgb: '255,90,80', life: 0.24 });
    Effects.spawn('flxHeat', { p: [e.px, e.py], r0: 10, r1: 90, rgb: '255,110,100', life: 0.26 });
    Sound.sfx('flxMirror', 0.5);
    flxTag(e.px, e.py - 40, 'REFLETIDO', '#ff8a72', 20);
  },
  // o Sol bate no corpo (o impacto é do hit): o anel achatado do quique; na guarda, a chama espirra para os lados
  flxStrike(e) {
    Effects.spawn('flxHeat', { p: [e.px, e.py], r0: 8, r1: 64, squash: 0.55, life: 0.18 });
    if (e.r === 'block') flxGoldSparks(e.px, e.py, 8, (e.dir || 1) > 0 ? 180 : 0, 420);
  },
  // o Zênite chega ao alto e para: o aro acende
  flxZenith(e) {
    Effects.spawn('flxHeat', { p: [e.px, e.py], r0: 10, r1: 70, squash: 0.3, life: 0.3 });
    Effects.spawn('flxStar', { p: [e.px, e.py], r: 26, life: 0.2 });
    Sound.sfx('flxRing', 0.4);
  },
  // a Convergência começa (o anel e o som são do mvfx flxConvFx)
  flxConverge(e, G) {
    const M = G && G.M, F = M ? M.fighters[e.slot] : null;
    if (F && e.n >= 1) flxTag(F.x, F.y - 250, e.n >= 2 ? 'CONVERGÊNCIA' : 'CHAMADO', '#ffd86b', 22);
  },
  // a explosão da Fusão (Supernova, Hipernova ou a do combo)
  flxFusion(e, G) { flxNovaFx(G, e); },
  // a nova acertou: o rival fica Ofuscado (o próximo golpe dela leva +15%)
  flxDazed(e, G) {
    const dv = flxViewOf(G, e.target);
    if (dv) dv.flash = Math.max(dv.flash || 0, 0.8);
    const M = G && G.M, D = M ? M.fighters[e.target] : null;
    if (D) flxTag(D.x, D.y - 240, 'OFUSCADO', '#fff4d6', 24);
    if (dv && dv.S) Effects.spawn('flxDazzle', { follow: () => (dv.S ? dv.S.head : null), i: 0, life: 0.6 });
  },
  // o bônus do Ofuscado entrou: a COROA sobre o rival
  flxCrown(e, G) {
    const dv = flxViewOf(G, e.target);
    if (dv && dv.S) Effects.spawn('flxCrownMark', { follow: () => (dv.S ? dv.S.head : null), life: 0.7 });
    Sound.sfx('flxCrown', 0.55);
    const M = G && G.M, D = M ? M.fighters[e.target] : null;
    if (D) flxTag(D.x, D.y - 250, 'COROA +15%', '#ffd86b', 22);
  },
});
