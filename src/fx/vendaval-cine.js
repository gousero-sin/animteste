// Vendaval: o supremo OLHO DO VENDAVAL. Ele crava o bambu e toca; o céu vira um BAMBUZAL NO VENDAVAL (o fim de tarde
// verde e dourado, três planos de colmos de bambu vergando no vento, folhas correndo); as correntes do palco correm
// para ele e se torcem num TORNADO gigante de anéis de ar; o rival sobe ao olho e gira; cinco rajadas de folhas cortam
// (cada uma uma folha enorme de luz que atravessa o olho); ele salta com vara pela parede do tornado e cai do olho com o
// bambu. Só apresentação: o roteiro de posições e danos está em moves/vendaval-special.js (CINE.vdvOlho).
'use strict';

const vdvCineOn = M => M && M.cine && M.cine.id === 'vdvOlho';
const vdvCineF = env => env.M.cine.f + (env.alpha || 0);

// o céu do bambuzal: verde fundo no alto, dourado no horizonte, a luz rasante
function vdvXSky(ctx, cx, on) {
  const W = 3400, top = -1700, x0 = cx - W / 2;
  ctx.save(); ctx.globalAlpha = on;
  const g = ctx.createLinearGradient(0, top, 0, 0);
  g.addColorStop(0, '#13261c'); g.addColorStop(0.4, '#2f5a33'); g.addColorStop(0.72, '#7f9a4c'); g.addColorStop(0.9, '#e6c47c'); g.addColorStop(1, '#d99a4a');
  ctx.fillStyle = g; ctx.fillRect(x0, top, W, -top + 4);
  const lg = ctx.createRadialGradient(cx - 900, -160, 40, cx - 900, -160, 1500);
  lg.addColorStop(0, 'rgba(255,220,140,0.5)'); lg.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = lg; ctx.fillRect(x0, top, W, -top);
  ctx.restore();
}
// três planos de colmos vergando no vento: os de trás claros e finos, os da frente escuros e grossos; os nós e as
// folhas no alto
function vdvXGrove(ctx, cx, on, f, rumo) {
  for (const [n, depth, col, w0] of [[22, 0.45, '#5f7a40', 6], [16, 0.7, '#38542a', 9], [11, 1, '#1d2e18', 13]]) {
    ctx.save(); ctx.globalAlpha = on * (0.6 + depth * 0.4); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const bx = cx - 1500 + (i + 0.5) * 3000 / n + Math.sin(i * 7.3) * 40, H = 900 + (i % 3) * 180, bend = rumo * (60 + 40 * Math.sin(f * 0.05 + i)) * depth;
      const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push([bx + bend * u * u, -u * H]); }
      ctx.strokeStyle = 'rgba(13,15,18,0.8)'; ctx.lineWidth = w0 * depth + 3; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = w0 * depth; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = 'rgba(13,15,18,0.7)'; ctx.lineWidth = 2;
      for (let k = 1; k < 8; k++) { const p = pts[k]; poly(ctx, [[p[0] - w0 * depth * 0.6, p[1]], [p[0] + w0 * depth * 0.6, p[1]]]); ctx.stroke(); }
      // as folhas do alto, deitadas no vento
      const tp = pts[8];
      for (let k = 0; k < 4; k++) vdvLeaf(ctx, tp[0] + rumo * (20 + k * 16), tp[1] + k * 22 - 20, rumo > 0 ? 0.3 : Math.PI - 0.3, 14 * depth + 6, on);
    }
    ctx.restore();
  }
}
// o tornado gigante: anéis de ar empilhados do chão ao céu, girando; a metade de trás atrás de todos
function vdvXTornado(ctx, cx, on, f, front) {
  const H = 1200, n = 14;
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), yy = -u * H, r = lerp(70, 520, u * u * 0.7 + u * 0.3), sway = Math.sin(f * 0.04 + u * 3) * 40 * u, rot = f * 0.12 + i;
    ctx.globalAlpha = on * (front ? 0.85 : 0.55);
    ctx.strokeStyle = VDV_INK; ctx.lineWidth = front ? 7 : 5; ctx.beginPath(); ctx.ellipse(cx + sway, yy, r, r * 0.2, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.stroke();
    ctx.strokeStyle = i % 3 === 1 ? `rgba(${VDV_SAFFRON_RGB},1)` : 'rgba(255,250,236,1)'; ctx.lineWidth = front ? 3.4 : 2.6;
    ctx.setLineDash && ctx.setLineDash([60, 30]); ctx.lineDashOffset = -rot * 40; ctx.stroke(); ctx.setLineDash && ctx.setLineDash([]);
  }
  for (let i = 0; i < 26; i++) {
    const ang = f * 0.08 * (1 + (i % 4) * 0.2) + i * 0.7, z = Math.sin(ang);
    if ((z >= 0) !== front) continue;
    const u = ((i * 0.041 + f * 0.004) % 1), r = lerp(80, 500, u);
    vdvLeaf(ctx, cx + Math.cos(ang) * r, -u * H + z * r * 0.18, ang * 1.4, 10 + u * 8, on);
  }
  ctx.restore();
}
FXD.vdvXScene = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!vdvCineOn(M)) { e.life = age; return; }
    const f = vdvCineF(env), on = clamp((f - 8) / 16, 0, 1) * (1 - clamp((f - 262) / 30, 0, 1)), cx = e.cx;
    if (on < 0.01) return;
    vdvXSky(ctx, cx, on);
    vdvXGrove(ctx, cx, on, f, e.side || 1);
    vdvXTornado(ctx, cx, on * clamp((f - 30) / 30, 0, 1), f, false);
  },
};
FXD.vdvXFront = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!vdvCineOn(M)) { e.life = age; return; }
    const f = vdvCineF(env), on = clamp((f - 30) / 30, 0, 1) * (1 - clamp((f - 250) / 30, 0, 1));
    if (on < 0.01) return;
    vdvXTornado(ctx, e.cx, on, f, true);
    vdvGlow(ctx, [e.cx, -260], 220, on * 0.5, '255,226,160');
  },
};
// a rajada de folhas: uma folha enorme de luz que atravessa o olho na diagonal
FXD.vdvXCutLine = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!vdvCineOn(M)) { e.life = age; return; }
    const D = M.fighters[1 - M.cine.a], k = age / e.life, u = Ease.o(Math.min(1, k * 2.2)), a = (e.k % 2 ? 0.6 : -0.6) + e.k * 0.25;
    const L = 520, cx = D.x, cy = D.y - 110, dx = Math.cos(a), dy = Math.sin(a);
    const p0 = [cx - dx * L, cy - dy * L], p1 = [lerp(p0[0], cx + dx * L, u), lerp(p0[1], cy + dy * L, u)];
    ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round';
    const w = 26 * (1 - k * 0.6), nx = -dy * w, ny = dx * w, m = vdvMix(p0, p1, 0.5);
    vdvFill(ctx, [p0, [m[0] + nx, m[1] + ny], p1, [m[0] - nx * 0.6, m[1] - ny * 0.6]], 'rgba(190,226,120,0.9)', VDV_INK, 3);
    ctx.strokeStyle = 'rgba(255,255,236,0.95)'; ctx.lineWidth = 3; poly(ctx, [p0, p1]); ctx.stroke();
    ctx.restore();
  },
};

// o golpe final: ele cai do olho com o bambu; o tornado estoura em folhas
function vdvXHit(x, y, dir, dmg) {
  vdvHitCore(x, y, dir, dmg, 2.4, 1);
  if (vdvK4()) { Kairos.impactFrame(3, { ink: [13, 15, 18], paper: [244, 240, 214] }); Kairos.shot('final', { dir }); Kairos.bloom(0.8, 0.5); }
  ScreenFX.doFlash(0.35, '244,240,214');
  Effects.spawn('vdvStreaks', { p: [x, y], dir, n: 30, len: 260, span: 320, speed: 1800, life: 0.5 });
  Effects.spawn('ring', { p: [x, y], r0: 40, r1: 420, w: 12, color: VDV_SAFFRON_RGB, life: 0.45 });
  vdvLeafBurst(x, y, 24, -90, 360, 1000);
  if (vdvK4()) {
    Kairos.wave(x, y, { amp: 45, r: 640, life: 0.5 });
    Kairos.debris('vdvLeaf', x, y, 10, { speed: 900, size: 12, spread: 260, color: 0x6f9a3a, life: 1.8, floats: true });
  }
  Camera.shake(18, 0.45);
}
function vdvXCut(x, y, dir, dmg) {
  vdvHitCore(x, y, dir, dmg, 1.2, 1);
  vdvLeafBurst(x, y, 8, -90, 300, 620);
}
// o bônus das correntes: os talismãs queimam num clarão dourado (o número vem do evento vdvXBonus)
function vdvXBonusHit(x, y, dir) {
  Effects.spawn('ring', { p: [x, y], r0: 10, r1: 160, w: 6, color: '255,214,120', life: 0.35 });
  Effects.spawn('vdvStreaks', { p: [x, y], dir, n: 10, len: 120, span: 160, speed: 900, life: 0.3 });
}
Object.assign(FXP.hitTypes, { vdvXHit: (x, y, dir, big, dmg) => vdvXHit(x, y, dir, dmg), vdvXCut: (x, y, dir, big, dmg) => vdvXCut(x, y, dir, dmg), vdvXBonusHit: (x, y, dir) => vdvXBonusHit(x, y, dir) });

Object.assign(FXP.moves, {
  // chama o supremo: os três talismãs acendem e o bambu assobia
  vdvXCall(F, view) {
    const ex = view.extra;
    if (ex) { ex.ring = 1; for (const T of ex.tal) T.burn = Math.max(T.burn, 0.6); }
    Effects.spawn('vdvStreaks', { p: [F.x, F.y - 160], dir: F.face, n: 18, len: 140, span: 260, speed: 1100, life: 0.4 });
  },
});

Object.assign(FXP.events, {
  // a cena nasce aqui
  vdvXSetup(e) {
    Effects.spawn('vdvXScene', { life: 7, cx: e.cx, side: e.side });
    Effects.spawn('vdvXFront', { life: 7, cx: e.cx });
  },
  vdvXBonus(e) { vdvTag(e.px, e.py - 60, '+' + e.dmg + ' CORRENTES', '#ffd28a', 26); },
});

Object.assign(Supreme.extra, {
  // a flauta: a música abaixa e o bambu toca a frase
  vdvXFlute(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
    Sound.sfx('vdvXFlute', 1);
    const v = G.views[A.slot];
    if (v && v.extra) v.extra.ring = 1;
  },
  // o bambuzal: verde e dourado
  vdvXSky(e, G, A) {
    if (vdvK4()) { Kairos.grade({ sat: 1.1, tint: [0.98, 1.04, 0.9], contrast: 1.08 }, 4.6, 0.75); Kairos.light(A.x - A.face * 600, -400, [255, 220, 140], 1400, 4, 0.5); }
  },
  // as correntes correm para ele e se torcem no tornado
  vdvXFunnel(e, G, A, D) {
    Sound.sfx('vdvXFunnel', 1);
    if (vdvK4()) { Kairos.bloom(0.5, 1.2); Kairos.gust(D.x, 2, 900); }
    vdvLeafBurst(D.x, -40, 20, -90, 200, 900);
  },
  vdvXCutFx(e, G, A, D) {
    const o = e.o || {};
    Effects.spawn('vdvXCutLine', { k: o.k || 0, life: 0.42 });
    Sound.sfx('vdvXCut', 1, { pitch: 0.9 + (o.k || 0) * 0.07 });
    if (vdvK4()) Kairos.shot('bump', { dir: (o.k || 0) % 2 ? -1 : 1 });
    void D;
  },
  // o salto com vara pela parede do tornado
  vdvXVault(e, G, A) {
    Sound.sfx('vdvKnock', 1, { pitch: 0.8 });
    Effects.spawn('speedlines', { dir: A.face, life: 0.4, n: 14, alpha: 0.4 });
  },
  vdvXDrop(e, G, A, D) {
    if (vdvK4()) { Kairos.ramp(0.4, 0.25); Kairos.blur(D.x, D.y - 100, 0.5, 0.35); }
    Sound.sfx('vdvWhistle', 1, { pitch: 0.7 });
  },
  // assenta: o palco limpo, os três talismãs de volta, a música volta
  vdvXSettle(e, G) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (vdvK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    Sound.sfx('vdvFlute', 0.7, { pitch: 1.5 });
    void e; void G;
  },
});
