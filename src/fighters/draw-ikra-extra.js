// Ikra: o HUD da mecânica. Em cima do medidor especial: o espelho em arco (aceso enquanto o Eixo está no palco, com a
// régua do tempo que resta descendo por dentro e as trincas que o rival já fez) e as quatro lascas dos Cacos (apagadas
// quando estão com ela, prata quando estão no chão, brilhando quando voam ou voltam). Embaixo, o fio vermelho da recarga
// da Travessia pelo Vidro. O rótulo diz o estado do espelho.
'use strict';

const IKR_HUD_CREAM = '#dfe9f5', IKR_HUD_DIM = 'rgba(216,240,255,0.16)';
// o espelho em arco do HUD
function ikrHudMirror(ctx, x, y, w, h, K, F, t) {
  const on = F.ikrAxT > 0, k = on && F.ikrAxMax ? clamp(F.ikrAxT / F.ikrAxMax, 0, 1) : 0, L = x - w / 2, R = x + w / 2, ys = y - h + w * 0.55;
  const arch = () => { ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(L, ys); ctx.quadraticCurveTo(L, y - h + w * 0.1, x, y - h); ctx.quadraticCurveTo(R, y - h + w * 0.1, R, ys); ctx.lineTo(R, y); ctx.closePath(); };
  arch(); ctx.fillStyle = on ? '#1a2a48' : 'rgba(26,32,48,0.7)'; ctx.fill();
  if (on) {
    // o tempo que resta: a luz que desce dentro do vidro (pisca no fim)
    const blink = F.ikrAxT < 60 ? 0.55 + 0.45 * Math.sin(t * 0.5) : 1;
    ctx.save(); arch(); ctx.clip();
    const g = ctx.createLinearGradient(0, y - h, 0, y);
    g.addColorStop(0, 'rgba(240,250,255,0.95)'); g.addColorStop(1, 'rgba(143,208,255,0.85)');
    ctx.globalAlpha *= blink; ctx.fillStyle = g; ctx.fillRect(L, y - h * k, w, h * k);
    ctx.restore();
    if (F.ikrAxHits > 0) {
      ctx.strokeStyle = '#0e1320'; ctx.lineWidth = 1.4 * K;
      for (let i = 0; i < 2 + F.ikrAxHits * 2; i++) { const a = i * 2.3 + 0.4, c = [x, y - h * 0.45]; poly(ctx, [c, [c[0] + Math.cos(a) * w * 0.5, c[1] + Math.sin(a) * h * 0.3]]); ctx.stroke(); }
    }
  }
  arch(); ctx.strokeStyle = on ? '#eef6ff' : IKR_HUD_DIM; ctx.lineWidth = 2 * K; ctx.stroke();
}
// uma lasca (estado do caco)
function ikrHudShard(ctx, x, y, s, K, st, t, i) {
  const pts = [[x - s * 0.3, y], [x + s * 0.32, y - s * 1.1], [x + s * 0.45, y - s * 0.2]];
  poly(ctx, pts); ctx.closePath();
  if (st === IKR_C_OFF) { ctx.strokeStyle = IKR_HUD_DIM; ctx.lineWidth = 1.4 * K; ctx.stroke(); return; }
  const live = st === IKR_C_FLY || st === IKR_C_CALL, glint = 0.5 + 0.5 * Math.sin(t * 0.25 + i * 1.6);
  ctx.fillStyle = live ? `rgba(240,250,255,${0.8 + 0.2 * glint})` : '#b4d4f0'; ctx.fill();
  ctx.strokeStyle = '#0e1320'; ctx.lineWidth = 1.2 * K; ctx.stroke();
  if (live) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ikrDStar(ctx, x + s * 0.32, y - s * 1.1, 4 * K, glint); ctx.restore(); }
}
const ikrCacosOut = F => (F.ikrCS ? F.ikrCS.filter(s => s !== IKR_C_OFF).length : 0);

Object.assign(IKR_DEF.look, {
  hudLabel(M, F) {
    if (!F.ikrCS) return null;
    if (M && M.cine && M.cine.id === 'ikrGaleria') return null;
    if (F.ikrCS.some(s => s === IKR_C_CALL)) return { text: 'OS CACOS VOLTAM', color: '#cfe6ff' };
    if (F.ikrAxT > 0) {
      const sec = Math.ceil(F.ikrAxT / 60);
      return { text: F.ikrAxHits ? `ESPELHO TRINCADO · ${sec}s` : `EIXO DO ESPELHO · ${sec}s`, color: F.ikrAxHits ? '#9fb8d8' : IKR_HUD_CREAM };
    }
    const n = ikrCacosOut(F);
    if (n) return { text: `CACOS NO CHÃO ${n}/4`, color: '#b4d4f0' };
    return { text: 'SEM ESPELHO', color: 'rgba(223,233,245,0.7)' };
  },
  hudDraw(ctx, M, F, B) {
    if (!F.ikrCS || (M && M.cine && M.cine.id === 'ikrGaleria')) return;
    const K = B.K, left = B.side === 0, t = M ? M.frame : 0, h = 40 * K, w = Math.min(B.w * 0.6, 150 * K);
    const x0 = left ? B.x : B.x + B.w - w, y = B.y - 9 * K;
    ctx.fillStyle = 'rgba(21,18,15,0.9)'; ctx.fillRect(x0 - 4 * K, y - h - 4 * K, w + 8 * K, h + 8 * K);
    const mx = left ? x0 + 16 * K : x0 + w - 16 * K;
    ikrHudMirror(ctx, mx, y - 2 * K, 20 * K, h - 6 * K, K, F, t);
    // as quatro lascas, da ponta de fora para dentro
    for (let i = 0; i < IKR_NC; i++) {
      const sx = left ? x0 + 40 * K + i * 26 * K : x0 + w - 40 * K - i * 26 * K;
      ikrHudShard(ctx, sx, y - 8 * K, 22 * K, K, F.ikrCS[i], t, i);
    }
    const cd = F.cd && F.cd.SB > 0 ? F.cd.SB / 75 : 0;
    if (cd > 0) { ctx.fillStyle = 'rgba(200,40,46,0.95)'; const fw = w * clamp(cd, 0, 1); ctx.fillRect(left ? x0 : x0 + w - fw, y + 1 * K, fw, 2.6 * K); }
  },
});
