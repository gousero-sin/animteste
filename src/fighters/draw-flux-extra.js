// Flux: o HUD da mecânica: os TRÊS SÓIS sobre o medidor, o fio da recarga da Convergência e o selo do Ofuscado.
'use strict';

const FLX_HUD_GOLD = '#ffd86b', FLX_HUD_DIM = '#cdbfa6';
// as paletas de cada tipo de voo (o desenho dos Sóis em fx/flux-extra.js usa as mesmas)
const FLX_SUN_PAL = {
  base: { core: '#fffbe8', mid: '#ffd86b', edge: '#ffa53a', rim: '#d9661c', tongue: '#ff9d2e', glow: '255,170,70', trail: '255,150,60', hot: '255,236,170' },
  white: { core: '#ffffff', mid: '#fff7e0', edge: '#ffe3a0', rim: '#e9a74e', tongue: '#ffe9a6', glow: '255,244,214', trail: '255,248,228', hot: '255,255,250' },
  refl: { core: '#ffe6df', mid: '#ff8a72', edge: '#de3a3a', rim: '#7c1420', tongue: '#e8443a', glow: '255,70,64', trail: '230,60,60', hot: '255,200,190' },
  cold: { core: '#6a3020', mid: '#4a2218', edge: '#30150e', rim: '#1c0c08', tongue: '#5a2618', glow: '255,90,40', trail: '120,70,50', hot: '255,120,60' },
};
const flxPalOf = (kind, cold) => (cold ? FLX_SUN_PAL.cold : kind === FLX_K_WHITE || kind === FLX_K_KCF ? FLX_SUN_PAL.white : kind === FLX_K_REFL ? FLX_SUN_PAL.refl : FLX_SUN_PAL.base);
function flxHudSun(ctx, x, y, r, K, on, kind, T, t) {
  if (!on) {
    ctx.strokeStyle = 'rgba(243,235,216,0.28)'; ctx.lineWidth = 1.6 * K; circle(ctx, x, y, r * 0.8); ctx.stroke();
    ctx.fillStyle = 'rgba(243,235,216,0.08)'; circle(ctx, x, y, r * 0.8); ctx.fill();
    return;
  }
  const cold = kind === FLX_K_COLD, pal = flxPalOf(kind, cold), end = T > FLX_LIFE - 60 ? 0.55 + 0.45 * Math.sin(t * 0.6) : 1;
  ctx.save(); ctx.globalAlpha = end;
  if (!cold) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 1.9);
    g.addColorStop(0, `rgba(${pal.glow},0.55)`); g.addColorStop(1, `rgba(${pal.glow},0)`);
    ctx.fillStyle = g; circle(ctx, x, y, r * 1.9); ctx.fill();
    ctx.restore();
    // oito raios curtos
    ctx.strokeStyle = pal.tongue; ctx.lineWidth = 2 * K; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 0.02; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05); ctx.lineTo(x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 1.4); ctx.stroke(); }
  }
  ctx.fillStyle = '#1c120c'; circle(ctx, x, y, r + 1.6 * K); ctx.fill();
  const g2 = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
  g2.addColorStop(0, pal.core); g2.addColorStop(0.5, pal.mid); g2.addColorStop(1, pal.edge);
  ctx.fillStyle = g2; circle(ctx, x, y, r); ctx.fill();
  ctx.restore();
}
// o selo do Ofuscado: o losango da testa dela, aceso
function flxHudSeal(ctx, x, y, K, t) {
  const s = 9 * K, a = 0.75 + 0.25 * Math.sin(t * 0.3);
  ctx.fillStyle = '#1c120c'; poly(ctx, [[x, y - s - 2 * K], [x + s * 0.7 + 2 * K, y], [x, y + s + 2 * K], [x - s * 0.7 - 2 * K, y]]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(255,216,107,${a})`; poly(ctx, [[x, y - s], [x + s * 0.7, y], [x, y + s], [x - s * 0.7, y]]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,252,236,0.9)'; poly(ctx, [[x, y - s * 0.5], [x + s * 0.3, y], [x, y + s * 0.5], [x - s * 0.3, y]]); ctx.closePath(); ctx.fill();
}

Object.assign(FLX_DEF.look, {
  hudLabel(M, F) {
    if (!F.flxOn) return null;
    if (F.flxConv > 0) return { text: 'CONVERGÊNCIA', color: FLX_HUD_GOLD };
    if (F.flxDazeT > 0) return { text: 'OFUSCADO +15%', color: '#fff4d6' };
    const n = flxCount(F);
    return { text: `SÓIS ${n}/3`, color: n ? FLX_HUD_GOLD : FLX_HUD_DIM };
  },
  hudDraw(ctx, M, F, B) {
    if (!F.flxOn) return;
    const K = B.K, left = B.side === 0, t = M ? M.frame : 0, h = 30 * K, w = 3 * 34 * K + (F.flxDazeT > 0 ? 30 * K : 0);
    const x0 = left ? B.x : B.x + B.w - w, y = B.y - 9 * K - h;
    ctx.fillStyle = 'rgba(21,18,15,0.9)'; ctx.fillRect(x0 - 4 * K, y - 4 * K, w + 8 * K, h + 8 * K);
    // a ordem dos Sóis: da ponta de fora para dentro, pela ordem de nascimento (o mais velho na ponta)
    const idx = [0, 1, 2].sort((a, b) => (F.flxOn[b] - F.flxOn[a]) || (F.flxSeq[a] - F.flxSeq[b]));
    for (let i = 0; i < 3; i++) {
      const b = idx[i], cx = left ? x0 + 17 * K + i * 34 * K : x0 + w - 17 * K - i * 34 * K;
      flxHudSun(ctx, cx, y + h / 2, 9 * K, K, !!F.flxOn[b], F.flxK[b], F.flxT[b], t + b * 9);
    }
    if (F.flxDazeT > 0) flxHudSeal(ctx, left ? x0 + w - 14 * K : x0 + 14 * K, y + h / 2, K, t);
    // a recarga da Convergência
    const cd = F.cd && F.cd.SB > 0 ? F.cd.SB / 80 : 0;
    if (cd > 0) { ctx.fillStyle = 'rgba(255,180,80,0.95)'; const fw = w * clamp(cd, 0, 1); ctx.fillRect(left ? x0 : x0 + w - fw, y + h + 1 * K, fw, 2.6 * K); }
  },
});
