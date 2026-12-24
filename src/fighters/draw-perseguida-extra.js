// Perseguida: o HUD das TRÊS NOTAS. Uma faixa em cima do medidor especial (a largura da régua da Iara menos o lugar do
// rótulo, 40 de alto na escala do HUD, dentro da tela também no retrato) com as três casas de pétala em posições fixas
// (as mesmas da flor no ombro do alvo) e, em volta da flor central, o aro de expiração (240 quadros sem pétala nova
// derrubam todas). Cheia, a faixa acende em menta e a seta do Convite aparece. O rótulo: TRÊS NOTAS n/3, CONVITE PRONTO,
// O PERFUME SE DESFAZ, CONVITE.
'use strict';

const PSG_HUD_CREAM = '#f6dcc8';
const PSG_HUD_WARN = 60;

// uma pétala da casa (aberta ou só o contorno), apontando para fora do centro
function psgHudPetal(ctx, x, y, r, a, on, k) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(r * 0.55, -r * 0.5, r * 0.95, -r * 0.3, r, 0); ctx.bezierCurveTo(r * 0.95, r * 0.3, r * 0.55, r * 0.5, 0, 0); ctx.closePath();
  if (on) { ctx.fillStyle = k >= 3 ? '#9ff2c8' : '#d77fa5'; ctx.fill(); }
  ctx.strokeStyle = on ? '#1b0f19' : 'rgba(246,220,200,0.45)'; ctx.lineWidth = 1.4; ctx.stroke();
  if (on) { ctx.strokeStyle = 'rgba(255,240,245,0.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(r * 0.2, 0); ctx.lineTo(r * 0.75, 0); ctx.stroke(); }
  ctx.restore();
}
// a flor das três casas (a mesma ordem fixa da flor no ombro do alvo: alto, frente, baixo)
const PSG_HUD_ANG = [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6];
function psgHudFlower(ctx, x, y, r, n, t, warn) {
  for (let i = 0; i < 3; i++) psgHudPetal(ctx, x, y, r, PSG_HUD_ANG[i], i < n, n);
  ctx.fillStyle = n ? '#ffb74a' : 'rgba(255,183,74,0.35)'; circle(ctx, x, y, r * 0.22); ctx.fill();
  if (warn) { ctx.strokeStyle = `rgba(255,183,74,${0.5 + 0.5 * Math.sin(t * 0.5)})`; ctx.lineWidth = 1.6; circle(ctx, x, y, r * 1.12); ctx.stroke(); }
}

Object.assign(PSG_DEF.look, {
  hudLabel(M, F) {
    if (!F || F.psgN === undefined) return { text: 'TRÊS NOTAS 0/3', color: PSG_HUD_CREAM };
    if (F.st === 'attack' && F.mv === 'SD~P') return { text: 'CONVITE', color: '#9ff2c8' };
    const n = F.psgN || 0;
    if (n >= 3) return { text: 'CONVITE PRONTO', color: '#9ff2c8' };
    if (n > 0 && F.psgT < PSG_HUD_WARN) return { text: 'O PERFUME SE DESFAZ', color: '#ffb74a' };
    return { text: `TRÊS NOTAS ${n}/3`, color: n ? '#d77fa5' : PSG_HUD_CREAM };
  },
  // a faixa: as três casas em fila (cada uma uma pétala grande), o aro de expiração na flor da ponta de dentro
  hudDraw(ctx, M, F, B) {
    if (!F || F.psgN === undefined) return;
    const K = B.K, left = B.side === 0, w = clamp(B.w - 130 * K, Math.min(B.w, 140 * K), 300 * K), x0 = left ? B.x : B.x + B.w - w;
    const h = 40 * K, y = B.y - 9 * K - h, t = M ? M.frame : 0, n = clamp(F.psgN || 0, 0, 3), full = n >= 3;
    const prep = F.st === 'attack' && F.mv === 'SD~P';
    ctx.save();
    ctx.fillStyle = 'rgba(27,15,25,0.9)'; ctx.fillRect(x0 - 4 * K, y - 4 * K, w + 8 * K, h + 8 * K);
    ctx.strokeStyle = full ? 'rgba(159,242,200,0.9)' : 'rgba(169,76,118,0.9)'; ctx.lineWidth = 1.6 * K;
    ctx.strokeRect(x0 - 3 * K, y - 3 * K, w + 6 * K, h + 6 * K);
    // as três casas (a primeira na ponta de fora, a terceira perto do rótulo)
    const cw = (w - h) / 3;
    for (let i = 0; i < 3; i++) {
      const cx = left ? x0 + cw * (i + 0.5) : x0 + w - cw * (i + 0.5), cy = y + h / 2, on = i < n;
      ctx.fillStyle = on ? (full ? 'rgba(40,80,64,0.95)' : 'rgba(88,32,68,0.95)') : 'rgba(40,22,36,0.95)';
      ctx.fillRect(cx - cw / 2 + 2 * K, y + 2 * K, cw - 4 * K, h - 4 * K);
      psgHudPetal(ctx, cx - h * 0.3, cy, h * 0.6, 0, on, n);
      // a nota de vidro: um tracinho que acende por casa
      ctx.fillStyle = on ? '#ffe1a0' : 'rgba(255,225,160,0.2)'; ctx.fillRect(cx + h * 0.42, cy - h * 0.28, 2.4 * K, h * 0.56);
    }
    // a flor com o aro de expiração (o arco diminui até cair)
    const fx = left ? x0 + w - h / 2 : x0 + h / 2, fy = y + h / 2, r = h * 0.36;
    psgHudFlower(ctx, fx, fy, r, n, t, n > 0 && F.psgT < PSG_HUD_WARN);
    if (n > 0 && F.psgT > 0) {
      const k = clamp(F.psgT / 240, 0, 1);
      ctx.strokeStyle = F.psgT < PSG_HUD_WARN ? '#ffb74a' : '#f6dcc8'; ctx.lineWidth = 2.4 * K; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(fx, fy, r * 1.32, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
    }
    // cheia: a seta do Convite pisca (no preparo, fica acesa)
    if (full || prep) {
      const a = prep ? 1 : 0.55 + 0.45 * Math.sin(t * 0.25), dir = left ? 1 : -1, ax = fx - dir * r * 1.9;
      ctx.strokeStyle = `rgba(159,242,200,${a})`; ctx.lineWidth = 2.2 * K;
      poly(ctx, [[ax - dir * 8 * K, fy - 6 * K], [ax, fy], [ax - dir * 8 * K, fy + 6 * K]]); ctx.stroke();
    }
    ctx.restore();
  },
});
