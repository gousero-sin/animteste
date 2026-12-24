// Samra: o HUD da AREIA. Uma faixa em cima do medidor especial: na ponta de fora, o ODRE (enche e esvazia com o que resta
// nas costas); no resto, a RÉGUA DO PALCO: a duna em miniatura, na mesma ordem da arena, com os dois lutadores marcados e o
// risco da altura em que ela fica instável. Cantando, setas apontam o lado da queda.
'use strict';

function smrHudOdre(ctx, x, y, h, fill, K, t) {
  const w = h * 0.86, body = [[0.36, 0.02], [0.64, 0.02], [0.6, 0.2], [0.92, 0.44], [0.98, 0.74], [0.74, 0.98], [0.26, 0.98], [0.02, 0.74], [0.08, 0.44], [0.4, 0.2]].map(p => [x + p[0] * w, y + p[1] * h]);
  ctx.save(); ctx.lineJoin = 'round'; poly(ctx, body); ctx.closePath(); ctx.fillStyle = '#4a2418'; ctx.fill();
  ctx.save(); ctx.clip(); const top = y + h * (0.98 - 0.74 * fill); ctx.fillStyle = '#e2bc7d'; ctx.fillRect(x, top, w, h); ctx.fillStyle = '#fbe9bd'; ctx.fillRect(x, top, w, 2 * K);
  ctx.fillStyle = 'rgba(120,70,30,0.7)'; for (let i = 0; i < 9; i++) ctx.fillRect(x + ((i * 37 + 5) % 100) / 100 * w, top + 3 * K + ((i * 53 + t * 0.3) % 100) / 100 * h, 1.4 * K, 1.4 * K); ctx.restore();
  poly(ctx, body); ctx.closePath(); ctx.strokeStyle = '#c99a3b'; ctx.lineWidth = 1.8 * K; ctx.stroke();
  ctx.fillStyle = '#3d8c87'; ctx.fillRect(x + w * 0.36, y + h * 0.13, w * 0.28, 3 * K); ctx.restore();
  return w;
}
Object.assign(SMR_DEF.look, {
  hudLabel(M, F) {
    const S = F.smrS; if (!S) return null;
    if (S.sing > 0) { const R = S.sR >= SMR_AVAL, L = S.sL >= SMR_AVAL; return { text: R && L ? '« A DUNA CANTA »' : R ? 'A DUNA CANTA »' : '« A DUNA CANTA', color: '#fff3cf' }; }
    let n = 0; for (let i = 0; i < SMR_N; i++) n += S.h[i];
    return S.sk < 8 ? { text: `ODRE VAZIO · DUNA ${n}`, color: '#e69a70' } : { text: `ODRE ${S.sk} · DUNA ${n}`, color: '#f0cd8c' };
  },
  hudDraw(ctx, M, F, B) {
    const S = F.smrS; if (!S) return;
    const K = B.K, left = B.side === 0, w = clamp(B.w - 130 * K, Math.min(B.w, 140 * K), 300 * K), x0 = left ? B.x : B.x + B.w - w, h = 40 * K, y = B.y - 9 * K - h, t = M ? M.frame : 0;
    ctx.save(); ctx.fillStyle = 'rgba(26,20,32,0.92)'; ctx.fillRect(x0 - 4 * K, y - 4 * K, w + 8 * K, h + 8 * K);
    const ow = h * 0.86, ox = left ? x0 + 2 * K : x0 + w - ow - 2 * K; smrHudOdre(ctx, ox, y + 1 * K, h - 2 * K, clamp(S.sk / SMR_TOTAL, 0, 1), K, t);
    // a régua do palco
    const rx = left ? x0 + ow + 9 * K : x0 + 2 * K, rw = w - ow - 11 * K, by = y + h - 7 * K, rh = h - 11 * K, px = i => rx + (i + 0.5) / SMR_N * rw;
    ctx.fillStyle = 'rgba(166,73,42,0.28)'; ctx.fillRect(rx, y, rw, h); const pts = [[rx, by]]; let top = 0, any = false;
    for (let i = 0; i < SMR_N; i++) { if (S.h[i] > S.h[top]) top = i; any = any || S.h[i] > 0; pts.push([px(i), by - S.h[i] / SMR_HMAX * rh]); }
    pts.push([rx + rw, by]);
    if (any) { poly(ctx, pts); ctx.closePath(); ctx.fillStyle = S.sing > 0 && t % 6 < 3 ? '#fff3cf' : '#e2bc7d'; ctx.fill(); ctx.strokeStyle = '#fbe9bd'; ctx.lineWidth = 1.4 * K; poly(ctx, pts.slice(1, -1)); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(251,233,189,0.55)'; ctx.lineWidth = 1.2 * K; poly(ctx, [[rx, by], [rx + rw, by]]); ctx.stroke();
    // os dois lutadores: o triângulo dela em turquesa, o do rival em terracota
    if (M) for (const P of M.fighters) { const x = rx + clamp((P.x + 1000) / 2000, 0, 1) * rw, me = P === F, s = 4.2 * K; ctx.fillStyle = me ? '#6fc0b6' : '#ff8a62'; poly(ctx, [[x, by + 1 * K], [x - s, by + 6.4 * K], [x + s, by + 6.4 * K]]); ctx.closePath(); ctx.fill(); }
    if (S.sing > 0) for (const [on, d] of [[S.sR >= SMR_AVAL, 1], [S.sL >= SMR_AVAL, -1]]) if (on) { ctx.strokeStyle = '#fff3cf'; ctx.lineWidth = 2.6 * K; ctx.lineCap = 'round'; for (let q = 0; q < 3; q++) { const x = px(S.sC) + d * (8 + q * 9 + (t % 6)) * K, my = y + 9 * K, s = 4 * K; poly(ctx, [[x - d * s, my - s], [x, my], [x - d * s, my + s]]); ctx.stroke(); } }
    ctx.restore();
  },
});
