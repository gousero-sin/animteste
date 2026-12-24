// Delírio: o desenho dos projéteis (bolha de sonho, espinhos de vidro, mariposas de papel, a onda de calor e o estouro
// de carne-fumaça). O radar e o gerente não desenham nada.
'use strict';

Object.assign(PROJ_SFX, { dlrBolha: 'dlrBlow' });
// a bolha de sonho: casca iridescente que treme, um redemoinho violeta dormindo dentro, o brilho da janela
PROJ.dlrBolha.draw = (ctx, P, x, y) => {
  const t = P.t, r = 24 * (1 + 0.06 * Math.sin(t * 0.4)), sq = 1 + 0.08 * Math.sin(t * 0.3);
  ctx.save(); ctx.translate(x, y); ctx.scale(sq, 1 / sq);
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.2, 0, 0, r);
  g.addColorStop(0, 'rgba(232,246,255,0.08)'); g.addColorStop(0.75, `rgba(${DLR_LILAC_RGB},0.25)`); g.addColorStop(1, `rgba(${DLR_CYAN_RGB},0.5)`);
  ctx.fillStyle = g; circle(ctx, 0, 0, r); ctx.fill();
  ctx.strokeStyle = `rgba(${DLR_VIOLET_RGB},0.8)`; ctx.lineWidth = 1.6; ctx.beginPath();
  for (let i = 0; i <= 24; i++) { const a = t * 0.12 + i * 0.5, d = r * 0.55 * (i / 24); i ? ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d) : ctx.moveTo(0, 0); }
  ctx.stroke();
  ctx.strokeStyle = DLR_INK; ctx.lineWidth = 1.4; circle(ctx, 0, 0, r); ctx.stroke();
  ctx.strokeStyle = `rgba(${DLR_AMBER_RGB},0.7)`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r - 3, 0.3 + t * 0.05, 1.4 + t * 0.05); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(-r * 0.4, -r * 0.42, r * 0.22, r * 0.11, -0.7, 0, TAU); ctx.fill();
  ctx.restore();
};
// o espinho de vidro: lança fina na direção do voo, com o rastro claro
PROJ.dlrEspinho.draw = (ctx, P, x, y) => {
  const a = Math.atan2(P.vy || 0, P.vx || 1);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.strokeStyle = 'rgba(232,246,255,0.35)'; ctx.lineWidth = 6; poly(ctx, [[-44, 0], [-10, 0]]); ctx.stroke();
  dlrDFill(ctx, [[18, 0], [-14, -5], [-20, 0], [-14, 5]], 'rgba(232,246,255,0.75)', DLR_INK, 1.4);
  ctx.strokeStyle = `rgba(${DLR_CYAN_RGB},0.9)`; ctx.lineWidth = 1.2; poly(ctx, [[14, -0.5], [-12, -2.5]]); ctx.stroke();
  ctx.restore();
};
// a mariposa de papel: inclinada para onde voa, batendo as asas
PROJ.dlrMariposa.draw = (ctx, P, x, y) => {
  dlrFMoth(ctx, x, y, 15, Math.abs(Math.sin(P.t * 0.55 + (P.o.ph || 0))), Math.atan2(P.vy || 0, Math.abs(P.vx) || 1) * (P.face || 1) * 0.6, 1);
};
// a onda de calor da Queda de Febre: o chão treme numa faixa vermelha
PROJ.dlrOnda.draw = (ctx, P, x) => {
  const k = P.t / 6;
  ctx.globalAlpha = 1 - k; ctx.strokeStyle = `rgba(${DLR_FEVER_RGB},0.8)`; ctx.lineWidth = 4;
  for (const sd of [-1, 1]) { const pts = []; for (let j = 0; j <= 12; j++) pts.push([x + sd * j * 14 * (0.6 + k), -6 - Math.abs(Math.sin(j * 1.1 + P.t)) * 26 * (1 - j / 14)]); poly(ctx, pts); ctx.stroke(); }
  ctx.globalAlpha = 1;
};
// o estouro de carne-fumaça da Queda Mole: as bolotas abrindo em domo
PROJ.dlrEstouro.draw = (ctx, P, x) => {
  const k = P.t / 8, rr = rng(P.id || 7);
  for (let i = 0; i < 10; i++) {
    const a = Math.PI + (i / 9) * Math.PI, d = 40 + k * 90 * (0.6 + rr() * 0.4), r = (16 + rr() * 12) * (1 - k * 0.4);
    ctx.fillStyle = `rgba(${DLR_PUFF_COL[i % 4]},${0.85 * (1 - k)})`; ctx.strokeStyle = DLR_INK; ctx.lineWidth = 1.6;
    circle(ctx, x + Math.cos(a) * d, -10 + Math.sin(a) * d * 0.8, r); ctx.fill(); ctx.stroke();
  }
};
