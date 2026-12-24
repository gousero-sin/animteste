// Sigma: o HUD da SINGULARIDADE & HORIZONTE TEMPORAL.
// Faixa compacta acima do medidor especial (mesma escala e área segura do HUD da Iara e do Yǒng):
//  - Dois soquetes de Micro-Singularidade (orbe girando com arco de duração quando no palco; anel de platina vazio quando
//    pronto para invocar);
//  - Relógio Relativístico da Dilatação Temporal (acende ciano-ouro quando o Domo está ativo ou há projétil dilatado);
//  - Fio fino branco-ciano da recarga do Salto do Buraco Branco (SB) na base.
// Rótulos: SINGULARIDADE 0/2, SINGULARIDADE 1/2, BINÁRIA 2/2, TEMPO DILATADO, BURACO BRANCO, COLAPSO BINÁRIO.
'use strict';

const SGM_HUD_ICE = '#d8f4ff';

function sgmHudOrb(ctx, x, y, r, active, lifeK, t) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = active ? '#090614' : 'rgba(20,16,40,0.85)';
  circle(ctx, 0, 0, r); ctx.fill();
  ctx.strokeStyle = active ? '#5ce1ff' : 'rgba(207,220,242,0.42)';
  ctx.lineWidth = Math.max(1.2, r * 0.18);
  circle(ctx, 0, 0, r); ctx.stroke();
  if (active) {
    // arco de duração
    ctx.strokeStyle = '#9b6dff'; ctx.lineWidth = Math.max(1.2, r * 0.2);
    ctx.beginPath(); ctx.arc(0, 0, r * 1.24, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(lifeK, 0, 1)); ctx.stroke();
    // elipse de acreção girando
    ctx.rotate(-0.32);
    ctx.strokeStyle = '#eef8ff'; ctx.lineWidth = Math.max(1, r * 0.16);
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.35, r * 0.36, 0, 0, TAU); ctx.stroke();
    const a = t * 0.14;
    ctx.fillStyle = '#ffffff'; circle(ctx, Math.cos(a) * r * 1.35, Math.sin(a) * r * 0.36, r * 0.22); ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(207,220,242,0.45)'; circle(ctx, 0, 0, r * 0.25); ctx.fill();
  }
  ctx.restore();
}

function sgmHudClock(ctx, x, y, r, domeK, dilated, t) {
  const on = domeK > 0 || dilated > 0;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = on ? 'rgba(24,34,68,0.95)' : 'rgba(16,12,34,0.85)';
  circle(ctx, 0, 0, r); ctx.fill();
  ctx.strokeStyle = dilated > 0 ? '#fff4c4' : domeK > 0 ? '#5ce1ff' : 'rgba(207,220,242,0.38)';
  ctx.lineWidth = Math.max(1.2, r * 0.18);
  circle(ctx, 0, 0, r); ctx.stroke();
  if (domeK > 0) {
    ctx.strokeStyle = '#5ce1ff'; ctx.lineWidth = Math.max(1.2, r * 0.2);
    ctx.beginPath(); ctx.arc(0, 0, r * 1.24, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(domeK, 0, 1)); ctx.stroke();
  }
  const a1 = on ? t * 0.04 : 0, a2 = on ? -t * 0.11 : -Math.PI / 2;
  ctx.strokeStyle = on ? '#fff4c4' : 'rgba(207,220,242,0.5)'; ctx.lineWidth = Math.max(1.1, r * 0.15);
  ctx.lineCap = 'round';
  poly(ctx, [[0, 0], [Math.cos(a1) * r * 0.58, Math.sin(a1) * r * 0.58]]); ctx.stroke();
  poly(ctx, [[0, 0], [Math.cos(a2) * r * 0.72, Math.sin(a2) * r * 0.72]]); ctx.stroke();
  ctx.restore();
}

Object.assign(SGM_DEF.look, {
  hudLabel(M, F) {
    if (!F.sgmS) return null;
    const n = (F.sgmS[0] > 0 ? 1 : 0) + (F.sgmS[1] > 0 ? 1 : 0);
    if (F.sgmMergeFlash > 0) return { text: 'COLAPSO BINÁRIO', color: '#fff4c4' };
    if (F.sgmTpFlash > 0) return { text: 'BURACO BRANCO', color: '#ffffff' };
    if (F.sgmDilCount > 0) return { text: `TEMPO DILATADO · ${F.sgmDilCount}`, color: '#fff4c4' };
    if (F.sgmDomeT > 0) return { text: 'HORIZONTE TEMPORAL', color: '#5ce1ff' };
    if (n === 2) return { text: 'BINÁRIA 2/2', color: '#c4a6ff' };
    return { text: `SINGULARIDADE ${n}/2`, color: SGM_HUD_ICE };
  },
  hudDraw(ctx, M, F, B) {
    if (!F.sgmS) return;
    const K = B.K, left = B.side === 0;
    const w = clamp(B.w - 140 * K, Math.min(B.w, 136 * K), 250 * K);
    const x0 = left ? B.x : B.x + B.w - w, h = 36 * K, y = B.y - 9 * K - h, t = M ? M.frame : 0;
    // placa escura com borda platina-ciano
    ctx.fillStyle = 'rgba(9,6,20,0.9)'; ctx.fillRect(x0 - 3 * K, y - 3 * K, w + 6 * K, h + 6 * K);
    ctx.strokeStyle = 'rgba(92,225,255,0.45)'; ctx.lineWidth = 1.2 * K;
    ctx.strokeRect(x0 - 2.5 * K, y - 2.5 * K, w + 5 * K, h + 5 * K);
    const r = Math.min(h * 0.34, w * 0.11), cy = y + h * 0.48;
    const xs = left ? [x0 + w * 0.2, x0 + w * 0.5, x0 + w * 0.8] : [x0 + w * 0.8, x0 + w * 0.5, x0 + w * 0.2];
    for (let i = 0; i < 2; i++) {
      const on = F.sgmS[i] > 0, lk = F.sgmS[i] === 1 ? 1 : clamp(1 - (F.sgmT ? F.sgmT[i] : 0) / 360, 0, 1);
      sgmHudOrb(ctx, xs[i], cy, r, on, lk, t + i * 19);
    }
    sgmHudClock(ctx, xs[2], cy, r, (F.sgmDomeT || 0) / 95, F.sgmDilCount || 0, t);
    // fio da recarga do Buraco Branco (SB)
    const cd = F.cd && F.cd.SB > 0 ? F.cd.SB / 75 : 0;
    if (cd > 0) {
      ctx.fillStyle = 'rgba(255,244,196,0.92)';
      const fw = w * cd;
      ctx.fillRect(left ? x0 : x0 + w - fw, y + h + 0.5 * K, fw, 2.4 * K);
    }
  },
});
