// Bento: o HUD da PEGADA. Um remo deitado numa faixa de madeira em cima do medidor especial, com a ponta à frente
// virada para o rival: a PÁ (madeira clara, recorte e o brilho molhado) ou o ANEL de ferro. A ponta ativa vem em relevo
// (sombra, contorno claro e o brilho da cor); a outra fica apagada. Numa remada ou no giro do SD, até o quadro em que a
// ponta vira, a próxima ponta aparece VAZADA (só o contorno tracejado, pulsando) e uma setinha corre pelo cabo de uma
// ponta à outra. O rótulo (PÁ, CABO, PÁ › CABO) vem de look.hudLabel (moves/bento-extra.js, texto puro).
'use strict';

const BNT_HUD_BG = 'rgba(16,22,26,0.9)', BNT_HUD_PLANK = '#3d2a19', BNT_HUD_PLANK_HI = '#5b3f25';

// o remo do HUD em coordenadas locais: o cabo de −L a L no eixo x; dir = +1 a pá à direita
function bntHudOar(ctx, L, K, dir, tip, pend, t) {
  const C = BNT_C, bl = 26 * K, bw = 8 * K, ring = 6 * K, sh = 2.6 * K;
  const paX = dir * L, rgX = -dir * L;
  const paOn = tip === 0, paNext = pend && tip === 1, rgNext = pend && tip === 0;
  // o cabo
  ctx.lineCap = 'round';
  ctx.strokeStyle = BNT_INK; ctx.lineWidth = sh * 2 + 2.4 * K; poly(ctx, [[rgX + dir * ring, 0], [paX - dir * bl, 0]]); ctx.stroke();
  ctx.strokeStyle = C.wood; ctx.lineWidth = sh * 2; ctx.stroke();
  ctx.strokeStyle = C.woodHi; ctx.lineWidth = 0.9 * K; poly(ctx, [[rgX + dir * (ring + 4 * K), -sh * 0.45], [paX - dir * (bl + 2 * K), -sh * 0.45]]); ctx.stroke();
  // a pá
  const blade = [[paX - dir * (bl + 2 * K), -sh * 0.8], [paX - dir * bl * 0.7, -bw * 0.85], [paX - dir * 4 * K, -bw], [paX, -bw * 0.4], [paX + dir * 1 * K, 0],
    [paX, bw * 0.4], [paX - dir * 4 * K, bw], [paX - dir * bl * 0.7, bw * 0.85], [paX - dir * (bl + 2 * K), sh * 0.8]];
  bntHudEnd(ctx, paOn, paNext, t, K, () => {
    poly(ctx, blade); ctx.closePath();
  }, C.wood, '255,224,170', () => {
    ctx.fillStyle = 'rgba(234,247,251,0.85)'; circle(ctx, paX - dir * 7 * K, bw * 0.35, 1.3 * K); ctx.fill();
    ctx.strokeStyle = 'rgba(80,48,20,0.8)'; ctx.lineWidth = 1 * K; poly(ctx, [[paX - dir * bl * 0.8, 0], [paX - dir * 5 * K, 0]]); ctx.stroke();
  });
  // o anel de ferro e a ponteira
  bntHudEnd(ctx, !paOn, rgNext, t, K, () => {
    ctx.beginPath(); ctx.arc(rgX, 0, ring, 0, TAU);
  }, null, '169,211,222', null, true);
}
// uma ponta: em relevo (ativa), vazada (a próxima, antes da troca) ou apagada
function bntHudEnd(ctx, on, next, t, K, path, fill, rgb, detail, isRing) {
  ctx.save();
  if (on) {
    // a sombra do relevo e o brilho
    ctx.save(); ctx.translate(1.4 * K, 1.8 * K); path(); ctx.fillStyle = 'rgba(0,0,0,0.5)'; if (isRing) { ctx.lineWidth = 4.6 * K; ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.stroke(); } else ctx.fill(); ctx.restore();
    ctx.shadowColor = `rgba(${rgb},0.9)`; ctx.shadowBlur = 8 * K;
  } else ctx.globalAlpha = next ? 0.55 + 0.45 * Math.sin(t * 0.35) : 0.38;
  path();
  if (isRing) {
    ctx.strokeStyle = BNT_INK; ctx.lineWidth = 5 * K; ctx.stroke();
    ctx.strokeStyle = on ? '#8fb3bd' : BNT_C.iron; ctx.lineWidth = 2.8 * K; ctx.stroke();
  } else {
    ctx.fillStyle = next ? 'rgba(0,0,0,0)' : fill; ctx.fill();
    ctx.strokeStyle = BNT_INK; ctx.lineWidth = 1.6 * K; ctx.stroke();
  }
  ctx.shadowBlur = 0;
  if (next) { ctx.setLineDash([3 * K, 2.4 * K]); ctx.strokeStyle = `rgba(${rgb},1)`; ctx.lineWidth = 1.5 * K; path(); ctx.stroke(); ctx.setLineDash([]); }
  else if (on) { ctx.strokeStyle = `rgba(${rgb},0.95)`; ctx.lineWidth = 1 * K; path(); ctx.stroke(); }
  if (detail && !next) detail();
  ctx.restore();
}

// a passagem pendente: 0 no começo do golpe, 1 no quadro em que a ponta vira (null fora da remada ou do SD)
function bntHudPending(F) {
  if (!F || F.st !== 'attack' || !F.mv || F.bntSwapAt === F.mvAt) return null;
  const mv = moveOf(F);
  if (!mv) return null;
  const at = mv.bntRow ? mv.s : bntBaseId(F.mv) === 'SD' ? BNT_SD_FLIP : -1;
  return at > 0 && F.mf < at ? clamp(F.mf / at, 0, 1) : null;
}

Object.assign(BNT_DEF.look, {
  hudDraw(ctx, M, F, B) {
    if (!F || F.bntRound === undefined) return;
    const K = B.K, left = B.side === 0, w = clamp(B.w - 130 * K, Math.min(B.w, 140 * K), 260 * K), x0 = left ? B.x : B.x + B.w - w;
    const h = 26 * K, y = B.y - 9 * K - h, t = M ? M.frame : 0, tip = bntTipOf(F, M), pend = bntHudPending(F);
    // a tábua
    ctx.fillStyle = BNT_HUD_BG; ctx.fillRect(x0 - 4 * K, y - 4 * K, w + 8 * K, h + 8 * K);
    ctx.fillStyle = BNT_HUD_PLANK; ctx.fillRect(x0, y, w, h);
    ctx.strokeStyle = BNT_HUD_PLANK_HI; ctx.lineWidth = 1 * K;
    for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x0 + 3 * K, y + h * i / 3); ctx.lineTo(x0 + w - 3 * K, y + h * i / 3); ctx.stroke(); }
    ctx.strokeStyle = tip ? 'rgba(169,211,222,0.7)' : 'rgba(240,201,143,0.7)'; ctx.lineWidth = 1.4 * K; ctx.strokeRect(x0 + 0.7 * K, y + 0.7 * K, w - 1.4 * K, h - 1.4 * K);
    // a ponta à frente aponta para o rival (o lado de dentro da tela)
    const inward = left ? 1 : -1, dir = tip === 0 ? inward : -inward, L = w / 2 - 16 * K;
    ctx.save(); ctx.translate(x0 + w / 2, y + h / 2);
    bntHudOar(ctx, L, K, dir, tip, pend !== null, t);
    // a seta que corre pelo cabo até a próxima ponta
    if (pend !== null) {
      const x = lerp(-inward * L * 0.7, inward * L * 0.7, pend);
      ctx.fillStyle = tip ? '#f0c98f' : '#a9d3de'; ctx.strokeStyle = BNT_INK; ctx.lineWidth = 1 * K;
      poly(ctx, [[x - inward * 5 * K, -6 * K], [x + inward * 3 * K, 0], [x - inward * 5 * K, 6 * K]]); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  },
});
