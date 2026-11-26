// Monge do Vento: o HUD. A BIRUTA listrada açafrão e branca aponta o rumo no mundo (para onde o vento sopra) e enche com a
// Força: murcha e caída na Calmaria, inteira e esticada no Furacão; embaixo, doze traços. O rótulo: FORÇA n · faixa,
// VIRADA, VENTO CRUZADO, ANCORADO, CALMARIA.
'use strict';

const VNT_HUD_WHITE = '#f4efe4';

// a biruta: o mastrinho, o aro e o cone de cinco gomos (açafrão e branco) que estica com a Força
function vntWindsock(ctx, x, y, K, rumo, forca, t) {
  const k = clamp(forca / VNT_MAX, 0, 1), L = (12 + 30 * k) * K, droop = (1 - k) * 0.9;
  ctx.save(); ctx.translate(x, y);
  // o mastrinho
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 3 * K; ctx.lineCap = 'round'; poly(ctx, [[0, 9 * K], [0, -9 * K]]); ctx.stroke();
  ctx.strokeStyle = '#8a7448'; ctx.lineWidth = 1.6 * K; ctx.stroke();
  // o cone: aponta o rumo; caído quando fraco; tremula
  const base = rumo > 0 ? 0 : Math.PI, ang = base + rumo * droop * 1.1 + Math.sin(t * 0.25) * 0.06 * k;
  ctx.rotate(ang);
  const r0 = 5 * K, r1 = (2 + 1.6 * k) * K;
  for (let i = 0; i < 5; i++) {
    const u0 = i / 5, u1 = (i + 1) / 5, wob = Math.sin(t * 0.5 + i) * (1 - k * 0.5) * K;
    const q = [[u0 * L, -lerp(r0, r1, u0) + wob * u0], [u1 * L, -lerp(r0, r1, u1) + wob * u1], [u1 * L, lerp(r0, r1, u1) + wob * u1], [u0 * L, lerp(r0, r1, u0) + wob * u0]];
    vntFill(ctx, q, i % 2 ? VNT_HUD_WHITE : VNT_SAFFRON, null);
  }
  vntFill(ctx, [[0, -r0], [L, -r1], [L, r1], [0, r0]], null, VNT_INK, 1.4);
  ctx.strokeStyle = VNT_INK; ctx.lineWidth = 2 * K; poly(ctx, [[0, -r0], [0, r0]]); ctx.stroke();
  ctx.restore();
}

Object.assign(VNT_DEF.look, {
  hudLabel(M, F) {
    if (F.vntForca === undefined) return null;
    if (F.vntCrossT > VNT_CROSS_CD - 50) return { text: 'VENTO CRUZADO', color: '#ffd28a' };
    if (F.vntTurnT > 0) return { text: 'VIRADA', color: VNT_HUD_WHITE };
    if (F.vntHoldT > 0) return { text: 'ANCORADO', color: '#e2b06a' };
    if (F.vntForca <= 0) return { text: 'CALMARIA', color: '#b9b2a4' };
    return { text: `FORÇA ${F.vntForca} · ${VNT_BANDS[vntBandOf(F.vntForca)]}`, color: F.vntForca >= 9 ? '#ffc276' : VNT_SAFFRON };
  },
  // a biruta e os doze traços da Força, embaixo da barra de vida
  hudDraw(ctx, M, F, B) {
    if (F.vntForca === undefined) return;
    const K = B.K, left = B.side === 0, w = Math.min(B.w * 0.5, 156 * K), h = 6 * K;
    const ix = left ? B.x + 24 * K : B.x + B.w - 24 * K, iy = B.y + B.h + 14 * K;
    const bx = left ? ix + 30 * K : ix - 30 * K - w, by = iy - h / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(Math.min(ix - 20 * K, bx) - 3 * K, iy - 13 * K, w + 56 * K, 26 * K);
    vntWindsock(ctx, ix - 8 * K * (F.vntRumo || 1), iy, K, F.vntRumo || 1, F.vntForca, M ? M.frame : 0);
    // os doze traços: cheios até a Força (açafrão), vazios depois; os de 9 em diante mais claros
    const gap = 1.6 * K, cw = (w - gap * 11) / 12;
    for (let i = 0; i < 12; i++) {
      const on = i < F.vntForca, x = left ? bx + i * (cw + gap) : bx + w - (i + 1) * (cw + gap) + gap;
      ctx.fillStyle = on ? (i >= 8 ? '#ffc276' : VNT_SAFFRON) : 'rgba(244,239,228,0.14)';
      ctx.fillRect(x, by, cw, h);
      if (i === 2 || i === 5 || i === 8 || i === 11) { ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(x + cw - 0.6 * K, by - 2 * K, 1.2 * K, h + 4 * K); }
    }
    // a recarga do Vento Cruzado: um fio branco que anda embaixo dos traços
    if (F.vntCrossT > 0) { ctx.fillStyle = 'rgba(244,239,228,0.6)'; const fw = w * F.vntCrossT / VNT_CROSS_CD; ctx.fillRect(left ? bx : bx + w - fw, by + h + 2 * K, fw, 1.4 * K); }
  },
});
