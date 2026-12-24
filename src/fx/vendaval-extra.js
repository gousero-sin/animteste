// Vendaval: as CORRENTES e o REDEMOINHO desenhados no palco, a partir do estado da simulação (M.projectiles, tipos
// vdvCorrente e vdvRedemoinho; a geometria está em x0/x1/cx/yc/dir/kind). Um efeito atrás dos lutadores (o corpo de ar,
// as fitas e as folhas de trás) e um na frente (as folhas e os anéis que passam na frente). A corrente nasce se
// desenrolando a partir do bambu (12 quadros) e esmaece nos últimos 30.
//  - FAIXA: um rio de ar horizontal: as bordas tracejadas em tinta, cinco fitas onduladas (contorno de tinta, branco e o
//    fio açafrão) e as setas de ar que correm no sentido, as folhas de bambu levadas por ela.
//  - COLUNA: o poço de ar que sobe: duas hélices subindo, o anel de poeira na base, as folhas subindo em espiral.
//  - DESCIDA: a pressão que cai: as linhas descem, as setas em V para baixo, o anel de poeira que se abre na base e as
//    folhas que despencam; o ar um pouco mais escuro (lê como peso).
//  - REDEMOINHO: o funil de anéis girando com as folhas, o olho brilhando no meio.
'use strict';

const VDV_REVEAL = 12;

// quanto a corrente já se desenrolou (0 a 1) e quanto ainda se vê (esmaece no fim)
function vdvCurAlpha(P, f) {
  const life = P.life || VDV_LIFE, t = P.t + f;
  return { rev: clamp(t / VDV_REVEAL, 0, 1), a: clamp((life - t) / VDV_FADE, 0, 1) * clamp(t / 4, 0, 1) };
}
// uma fita de ar: contorno de tinta, cor e (às vezes) o fio açafrão por dentro
function vdvAirLine(ctx, pts, a, w, saffron) {
  ctx.globalAlpha = a * 0.75; ctx.strokeStyle = VDV_INK; ctx.lineWidth = w + 3.2; poly(ctx, pts); ctx.stroke();
  ctx.globalAlpha = a; ctx.strokeStyle = saffron ? `rgba(${VDV_SAFFRON_RGB},1)` : 'rgba(255,250,236,1)'; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
}

// ---------- a faixa ----------
function vdvDrawBand(ctx, P, time, f, front) {
  const { rev, a } = vdvCurAlpha(P, f);
  if (a < 0.02) return;
  const d = P.dir || 1, x0 = P.x0, x1 = P.x1, L = x1 - x0, yc = P.yc, H = VDV_BAND_H;
  // o vão já desenrolado: a partir da ponta de onde o bambu riscou (a de trás do sentido)
  const from = d > 0 ? x0 : x1, xa = from, xb = from + d * L * rev, lo = Math.min(xa, xb), hi = Math.max(xa, xb);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (!front) {
    // o corpo de ar: uma base de tinta (lê no céu claro, de longe) e um véu claro por cima, de bordas macias
    const gi = ctx.createLinearGradient(0, yc - H, 0, yc + H);
    gi.addColorStop(0, 'rgba(13,15,18,0)'); gi.addColorStop(0.5, `rgba(13,15,18,${0.26 * a})`); gi.addColorStop(1, 'rgba(13,15,18,0)');
    ctx.fillStyle = gi; ctx.fillRect(lo, yc - H, hi - lo, H * 2);
    const g = ctx.createLinearGradient(0, yc - H, 0, yc + H);
    g.addColorStop(0, 'rgba(255,250,236,0)'); g.addColorStop(0.5, `rgba(255,250,236,${0.3 * a})`); g.addColorStop(1, 'rgba(255,250,236,0)');
    ctx.fillStyle = g; ctx.fillRect(lo, yc - H * 0.6, hi - lo, H * 1.2);
    // as bordas tracejadas em tinta, que correm no sentido
    ctx.setLineDash && ctx.setLineDash([18, 14]); ctx.lineDashOffset = -d * time * 90;
    ctx.globalAlpha = a * 0.85; ctx.strokeStyle = VDV_INK; ctx.lineWidth = 3.4;
    for (const yy of [yc - H, yc + H]) { ctx.beginPath(); ctx.moveTo(lo, yy); ctx.lineTo(hi, yy); ctx.stroke(); }
    ctx.setLineDash && ctx.setLineDash([]);
    // cinco fitas onduladas que correm
    for (let i = 0; i < 5; i++) {
      const yy = yc - H * 0.7 + i * H * 0.35, ph = time * 5 * d + i * 1.3, pts = [];
      for (let k = 0; k <= 24; k++) { const x = lerp(lo, hi, k / 24); pts.push([x, yy + Math.sin(x * 0.03 - ph) * 6]); }
      vdvAirLine(ctx, pts, a * (i % 2 ? 0.75 : 0.95), i === 2 ? 3.4 : 2.2, i === 2);
    }
    // a cabeça da faixa: o redemoinho pequeno onde o bambu começou
    ctx.globalAlpha = a * 0.8; ctx.strokeStyle = `rgba(${VDV_SAFFRON_RGB},1)`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(from, yc, 14, H * 0.8, 0, time * 4, time * 4 + 4); ctx.stroke();
  } else {
    // as setas de ar (>>) que correm e as folhas levadas
    const step = 90, off = ((time * 260) % step);
    for (let x = from + d * off; d > 0 ? x < hi : x > lo; x += d * step) {
      const k = Math.abs(x - from) / Math.max(1, L);
      ctx.globalAlpha = a * Math.sin(Math.PI * clamp(k, 0, 1)) * 0.9;
      // a seta açafrão cheia, de contorno de tinta grosso
      const ch = [[x - d * 18, yc - 24], [x + d * 10, yc], [x - d * 18, yc + 24], [x - d * 8, yc]];
      vdvFill(ctx, ch, `rgba(${VDV_SAFFRON_RGB},1)`, VDV_INK, 3.2);
    }
    const rr = rng(P.id * 17 + 3);
    for (let i = 0; i < 9; i++) {
      const sp = 220 + rr() * 160, u = ((rr() + time * sp / Math.max(60, L)) % 1), x = from + d * u * L * rev, yy = yc + (rr() - 0.5) * H * 1.4 + Math.sin(time * 4 + i) * 8;
      vdvLeaf(ctx, x, yy, (d > 0 ? 0 : Math.PI) + Math.sin(time * 6 + i) * 0.6, 10, a * Math.sin(Math.PI * u));
    }
  }
  ctx.restore();
}

// ---------- a coluna (sobe) e a descida (desce) ----------
function vdvDrawColumn(ctx, P, time, f, front) {
  const { rev, a } = vdvCurAlpha(P, f);
  if (a < 0.02) return;
  const up = P.kind === 'sobe', cx = P.cx, W = P.w || VDV_COL_W, top = (P.top || VDV_COL_TOP) * rev, sgnv = up ? -1 : 1;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (!front) {
    const g = ctx.createLinearGradient(0, 0, 0, top);
    if (up) { g.addColorStop(0, `rgba(255,250,236,${0.4 * a})`); g.addColorStop(1, 'rgba(255,250,236,0)'); }
    else { g.addColorStop(0, `rgba(60,58,40,${0.32 * a})`); g.addColorStop(0.6, `rgba(255,250,236,${0.24 * a})`); g.addColorStop(1, 'rgba(255,250,236,0)'); }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(cx - W * (up ? 0.7 : 1.1), 0); ctx.lineTo(cx - W * (up ? 1.1 : 0.8), top); ctx.lineTo(cx + W * (up ? 1.1 : 0.8), top); ctx.lineTo(cx + W * (up ? 0.7 : 1.1), 0); ctx.closePath(); ctx.fill();
    // as bordas em tinta, tracejadas, que correm no sentido
    ctx.setLineDash && ctx.setLineDash([16, 14]); ctx.lineDashOffset = sgnv * time * 90 * -1;
    ctx.globalAlpha = a * 0.7; ctx.strokeStyle = VDV_INK; ctx.lineWidth = 2.4;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * W * (up ? 0.7 : 1.1), 0); ctx.lineTo(cx + s * W * (up ? 1.1 : 0.8), top); ctx.stroke(); }
    ctx.setLineDash && ctx.setLineDash([]);
    // as hélices de trás (metade de trás de cada volta)
    vdvColHelix(ctx, cx, top, W, time, sgnv, a, false);
    // o anel de poeira na base
    ctx.globalAlpha = a * 0.6; ctx.strokeStyle = VDV_INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, -4, W * 1.2, 10, 0, Math.PI, TAU); ctx.stroke();
  } else {
    vdvColHelix(ctx, cx, top, W, time, sgnv, a, true);
    const r0 = up ? W * 1.2 : W * (1.1 + ((time * 1.5) % 1) * 0.8);
    ctx.globalAlpha = a * (up ? 0.8 : 0.8 * (1 - ((time * 1.5) % 1)));
    ctx.strokeStyle = VDV_INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(cx, -4, r0, 10, 0, 0, Math.PI); ctx.stroke();
    ctx.strokeStyle = up ? 'rgba(255,250,236,1)' : `rgba(${VDV_SAFFRON_RGB},1)`; ctx.lineWidth = 2; ctx.stroke();
    // a descida: as setas em V para baixo
    if (!up) {
      const step = 110, off = (time * 320) % step;
      for (let y = top + off; y < -30; y += step) {
        ctx.globalAlpha = a * 0.85;
        const ch = [[cx - 22, y - 14], [cx, y + 8], [cx + 22, y - 14]];
        ctx.strokeStyle = VDV_INK; ctx.lineWidth = 6; poly(ctx, ch); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,250,236,1)'; ctx.lineWidth = 3; poly(ctx, ch); ctx.stroke();
      }
    }
    // as folhas: sobem em espiral ou despencam
    const rr = rng(P.id * 13 + 5);
    for (let i = 0; i < 9; i++) {
      const sp = up ? 0.35 + rr() * 0.2 : 0.7 + rr() * 0.3, u = (rr() + time * sp) % 1, ang = time * 5 + i * 1.1;
      const x = cx + Math.cos(ang) * W * 0.8, y = up ? -u * -top : top + u * -top;
      if (Math.sin(ang) < 0 && up) continue;
      vdvLeaf(ctx, x, y, ang * 1.4, 10, a * Math.sin(Math.PI * u));
    }
  }
  ctx.restore();
}
// duas hélices de ar; `front` desenha a metade que passa na frente
function vdvColHelix(ctx, cx, top, W, time, sgnv, a, front) {
  for (let j = 0; j < 2; j++) {
    let seg = [];
    const flush = () => { if (seg.length > 1) vdvAirLine(ctx, seg, a * (front ? 0.95 : 0.7), j ? 3 : 2.4, j === 1); seg = []; };
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, y = u * top, ang = u * 14 - sgnv * time * 7 + j * Math.PI, z = Math.sin(ang), r = W * (0.75 + 0.25 * u);
      if ((z >= 0) !== front) { flush(); continue; }
      seg.push([cx + Math.cos(ang) * r, y]);
    }
    flush();
  }
}

// ---------- o redemoinho ----------
function vdvDrawWhirl(ctx, W, time, f, front) {
  const life = W.life || VDV_WHIRL_LIFE, t = W.t + f, a = clamp(t / 8, 0, 1) * clamp((life - t) / 20, 0, 1);
  if (a < 0.02) return;
  const cx = W.cx, H = 460, R = VDV_WHIRL_R;
  ctx.save(); ctx.lineCap = 'round';
  if (!front) {
    const g = ctx.createRadialGradient(cx, -200, 10, cx, -200, R * 1.6);
    g.addColorStop(0, `rgba(255,236,190,${0.3 * a})`); g.addColorStop(1, 'rgba(255,250,236,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, -200, R * 1.4, H * 0.55, 0, 0, TAU); ctx.fill();
  }
  // os anéis do funil: metade de trás atrás dos lutadores, metade da frente na frente
  const n = 9;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), yy = -u * H, r = lerp(R * 0.35, R * 1.25, u), sway = Math.sin(time * 2 + u * 3) * 14 * u, rot = time * 6 + i;
    const a0 = front ? 0 : Math.PI, a1 = front ? Math.PI : TAU;
    ctx.globalAlpha = a * 0.9;
    ctx.strokeStyle = VDV_INK; ctx.lineWidth = front ? 5 : 4; ctx.beginPath(); ctx.ellipse(cx + sway, yy, r, r * 0.22, 0, a0, a1); ctx.stroke();
    ctx.strokeStyle = i % 3 === 1 ? `rgba(${VDV_SAFFRON_RGB},1)` : 'rgba(255,250,236,1)'; ctx.lineWidth = front ? 2.6 : 2;
    ctx.setLineDash && ctx.setLineDash([30, 18]); ctx.lineDashOffset = -rot * 20; ctx.stroke(); ctx.setLineDash && ctx.setLineDash([]);
  }
  // as folhas girando em volta do olho
  for (let i = 0; i < 12; i++) {
    const ang = time * (3 + (i % 3)) + i * 0.52, z = Math.sin(ang);
    if ((z >= 0) !== front) continue;
    const u = ((i * 0.083 + time * 0.12) % 1), r = lerp(R * 0.4, R * 1.2, u);
    vdvLeaf(ctx, cx + Math.cos(ang) * r, -u * H + z * r * 0.2, ang * 1.6, 8, a);
  }
  if (front) vdvGlow(ctx, [cx, -150], 90, a * 0.6, '255,226,160');
  ctx.restore();
}

// ---------- os dois efeitos do palco ----------
function vdvFieldDraw(ctx, e, age, env, front) {
  const M = env.M;
  if (!M || M !== e.M) { e.life = age; return; }
  const f = env.alpha || 0, time = M.frame / 60;
  for (const P of M.projectiles) {
    if (P.dead) continue;
    if (P.type === 'vdvCorrente') { if (P.kind === 'faixa') vdvDrawBand(ctx, P, time, f, front); else vdvDrawColumn(ctx, P, time, f, front); }
    else if (P.type === 'vdvRedemoinho') vdvDrawWhirl(ctx, P, time, f, front);
  }
  ctx.globalAlpha = 1;
}
// ---------- as correntes pequenas dos golpes de direção ----------
// só desenho, com a mesma tinta das correntes de verdade: a faixa curta do Passo na Corrente, a coluna do Salto com Vara
// e a rajada que desce da Ponta que Desce. O ar que bate é a hitbox do golpe (moves/vendaval-plus.js); não ficam no palco
FXD.vdvMini = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const pre = e.pre || 0, P = { kind: e.kind, x0: e.x0, x1: e.x1, yc: e.yc, dir: e.dir, cx: e.cx, top: e.top, w: e.w, life: e.life * 60 + pre, t: age * 60 + pre, id: e.seed % 997 };
    const time = age + (e.seed % 100) / 50;
    if (e.kind === 'faixa') vdvDrawBand(ctx, P, time, 0, !!e.front); else vdvDrawColumn(ctx, P, time, 0, !!e.front);
    ctx.globalAlpha = 1;
  },
};
function vdvMiniSpawn(o) { for (const front of [false, true]) Effects.spawn('vdvMini', Object.assign({}, o, { front, layer: front ? 'front' : 'back' })); }

FXD.vdvField = { layer: 'back', life: 1e6, draw(ctx, e, age, env) { vdvFieldDraw(ctx, e, age, env, false); } };
FXD.vdvFieldFront = { layer: 'front', life: 1e6, draw(ctx, e, age, env) { vdvFieldDraw(ctx, e, age, env, true); } };
