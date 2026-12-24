// Holy: o HUD das três rodas e o traço das rodas quando não há WebGL.
//  - HUD: três arcos, um por roda, na INCLINAÇÃO REAL dela (o traço atravessa o círculo onde ela corta) e o tempo acordada em
//    volta. Com as três acordadas, os arcos se juntam num só e aparece CORO.
//  - bhWheels2D: só nos menus sem WebGL (na luta o 3DMatrix já desenha o traço das entidades).
'use strict';

const BH_HUD_TEXT = ['RODAS DORMINDO', '1 RODA ACORDADA', '2 RODAS ACORDADAS', 'CORO PRONTO'];

function bhWheels2D(ctx, S, view, front) {
  if (typeof MatrixView === 'undefined' || MatrixView.active() || (view.extra && view.extra.F && view.extra.F.bhW)) return;
  const f = Math.sign(S.face) || 1, c = [(S.neck[0] + S.hip[0]) / 2, lerp(S.hip[1], S.neck[1], 0.6)], t = (view.t || 0) / 60;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const Q = mxEuler(BH_FI[i], 0, -[18, 62, -22][i] * DEG * f), P = mxRingPts([c[0], c[1], 0], Q, BH_R[i], 48);
    for (const [w, col] of [[8, BH_C.ink], [4.6, BH_C.gold]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); let pen = false; for (const p of P) { if ((p[2] > 0) !== front) { pen = false; continue; } if (pen) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); pen = true; } ctx.stroke(); }
    const n = BH_EYES2D[i]; for (let k = 0; k < n; k++) { const a = k / n * TAU + t * 0.4, p = mxAt([c[0], c[1], 0], Q, [Math.cos(a) * BH_R[i], Math.sin(a) * BH_R[i], 0]); if ((p[2] > 0) !== front) continue; ctx.fillStyle = BH_C.ink; circle(ctx, p[0], p[1], 6.6); ctx.fill(); ctx.fillStyle = '#fbf4e6'; circle(ctx, p[0], p[1], 5); ctx.fill(); ctx.fillStyle = BH_C.iris; circle(ctx, p[0] + 1.4 * f, p[1], 2.4); ctx.fill(); }
  }
}
const BH_EYES2D = [6, 8, 10];

Object.assign(BH_DEF.look, {
  hudLabel(M, F) { const n = bhAwake(F); return { text: BH_HUD_TEXT[n], color: n === 3 ? '#ffd98a' : n ? '#fff0cf' : '#b7a88f', state: 'n' + n }; },
  hudDraw(ctx, M, F, { x, y, w, h, K, side }) {
    if (!F.bhW) return;
    const left = side !== 1 && side !== 'right', all = bhAwake(F) === 3, t = M.frame || 0, cy = y - 36 * K;
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const W = F.bhW[i], on = W.on > 0, r = (15 + i * 3) * K, gap = 52 * K, cx = left ? x + 25 * K + i * gap : x + w - 25 * K - i * gap, low = on && W.on < 60 && t % 12 < 6;
      ctx.lineWidth = 6 * K; ctx.strokeStyle = '#0b0710'; circle(ctx, cx, cy, r); ctx.stroke();
      ctx.lineWidth = 2.6 * K; ctx.strokeStyle = 'rgba(183,168,143,0.45)'; circle(ctx, cx, cy, r); ctx.stroke();
      if (on) { ctx.strokeStyle = low ? '#fff6e0' : BH_C.gold; ctx.lineWidth = 3.4 * K; ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * W.on / BH_ON); ctx.stroke(); }
      // a inclinação: o traço liga os dois pontos onde ela corta
      const a = W.th * DEG, dx = Math.cos(a) * F.face * r * 1.22, dy = -Math.sin(a) * r * 1.22;
      ctx.strokeStyle = '#0b0710'; ctx.lineWidth = 5 * K; ctx.beginPath(); ctx.moveTo(cx - dx, cy - dy); ctx.lineTo(cx + dx, cy + dy); ctx.stroke();
      ctx.strokeStyle = on ? '#ffd98a' : 'rgba(183,168,143,0.6)'; ctx.lineWidth = 2.2 * K; ctx.stroke();
      if (on) { ctx.fillStyle = '#fff6e0'; for (const s of [-1, 1]) { circle(ctx, cx + dx * s, cy + dy * s, 2.8 * K); ctx.fill(); } }
      // o olho do meio: aberto acordada, um risco dormindo
      ctx.fillStyle = '#0b0710'; ctx.beginPath(); ctx.ellipse(cx, cy, 6.4 * K, (on ? 4.6 : 2) * K, 0, 0, TAU); ctx.fill();
      if (on) { ctx.fillStyle = '#fbf4e6'; ctx.beginPath(); ctx.ellipse(cx, cy, 5 * K, 3.4 * K, 0, 0, TAU); ctx.fill(); ctx.fillStyle = BH_C.iris; circle(ctx, cx + F.face * 1.2 * K, cy, 2.3 * K); ctx.fill(); }
    }
    if (all) { const k = 0.5 + 0.5 * Math.sin(t * 0.2); ctx.strokeStyle = `rgba(255,217,138,${0.4 + 0.5 * k})`; ctx.lineWidth = 2.4 * K; const x0 = left ? x : x + w - 154 * K; ctx.strokeRect(x0, cy - 27 * K, 154 * K, 54 * K); }
    ctx.restore();
    void h;
  },
});
