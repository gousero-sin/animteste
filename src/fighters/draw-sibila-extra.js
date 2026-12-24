// Sibila, o Oráculo dos Hábitos: o HUD do CADERNO, uma tira de papel em cima do medidor especial. Da esquerda para a
// direita (espelhado do outro lado): as três LEITURAS (cartas em pé, cheias quando ela tem), e a frase que o modelo está
// lendo: as duas últimas ações do rival, uma seta e a carta prevista com os traços de confiança. É o mesmo desenho da
// carta sobre a cabeça dele: quem olha para a tira aprende a ler a carta. Com o selo, a moldura da carta vira magenta e
// esvazia em 70 quadros; na Contradição a carta aparece rasgada.
'use strict';

const SBL_HUD_PAPER = '#eadfc6', SBL_HUD_INK = '#0b1417', SBL_HUD_MAG = '#c43e7b', SBL_HUD_COPPER = '#b8693d';

// os traços de confiança: três losangos em fila, cheios até `n`
function sblDMarks(ctx, x, y, r, n, gap = 2.6) {
  for (let i = 0; i < 3; i++) {
    const cx = x + (i - 1) * r * gap;
    sblDFill(ctx, [[cx, y - r], [cx + r, y], [cx, y + r], [cx - r, y]], i < n ? SBL_HUD_MAG : 'rgba(11,20,23,0.22)', SBL_HUD_INK, Math.max(0.8, r * 0.36));
  }
}
// uma Leitura: a carta em pé com o olho
function sblHudRead(ctx, x, y, h, on, pop) {
  const w = h * 0.68, k = 1 + pop * 0.4;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  sblCardPath(ctx, w, h, h * 0.16);
  ctx.fillStyle = on ? SBL_HUD_MAG : 'rgba(11,20,23,0.28)'; ctx.fill(); ctx.strokeStyle = SBL_HUD_INK; ctx.lineWidth = Math.max(1, h * 0.09); ctx.stroke();
  // o olho: a Leitura guardada olha, a vazia está fechada
  ctx.strokeStyle = on ? SBL_HUD_PAPER : 'rgba(11,20,23,0.6)'; ctx.lineWidth = Math.max(0.9, h * 0.075);
  ctx.beginPath(); ctx.moveTo(-w * 0.32, 0); ctx.quadraticCurveTo(0, on ? -h * 0.24 : h * 0.12, w * 0.32, 0); if (on) ctx.quadraticCurveTo(0, h * 0.24, -w * 0.32, 0); ctx.stroke();
  if (on) { ctx.fillStyle = SBL_HUD_PAPER; circle(ctx, 0, 0, h * 0.085); ctx.fill(); }
  ctx.restore();
}

Object.assign(SBL_DEF.look, {
  hudLabel(M, F) {
    if (F.sblReads === undefined) return { text: 'CADERNO', color: SBL_HUD_PAPER };
    if (F.sblTornT > 0) return { text: 'CONTRADIÇÃO', color: '#f07fb0' };
    if (F.sblSealT > 0) return { text: 'CARTA SELADA', color: '#f07fb0' };
    if (F.sblP < 0) return { text: 'SEM HÁBITO', color: '#b5a684' };
    return { text: F.sblReads === 1 ? '1 LEITURA' : F.sblReads + ' LEITURAS', color: SBL_HUD_PAPER };
  },
  hudDraw(ctx, M, F, B) {
    if (F.sblReads === undefined) return;
    const K = B.K, left = B.side === 0, w = clamp(B.w - 88 * K, Math.min(B.w, 140 * K), 250 * K), x0 = left ? B.x : B.x + B.w - w;
    const h = 38 * K, y = B.y - 9 * K - h, cy = y + h / 2, at = u => (left ? x0 + u * w : x0 + w - u * w), t = M ? M.frame : 0;
    const foe = M && M.fighters ? M.fighters[1 - F.slot] : null, dir = foe ? foe.face : 1;
    // a tira de papel com a borda de tinta e a costura de cobre
    ctx.fillStyle = 'rgba(11,20,23,0.92)'; ctx.fillRect(x0 - 3 * K, y - 3 * K, w + 6 * K, h + 6 * K);
    ctx.fillStyle = SBL_HUD_PAPER; ctx.fillRect(x0, y, w, h);
    ctx.fillStyle = '#d6c7a4'; ctx.fillRect(x0, y + h * 0.86, w, h * 0.14);
    ctx.strokeStyle = SBL_HUD_COPPER; ctx.lineWidth = 1.2 * K; ctx.setLineDash([4 * K, 3 * K]);
    const sx = at(0.4); ctx.beginPath(); ctx.moveTo(sx, y + 3 * K); ctx.lineTo(sx, y + h - 3 * K); ctx.stroke(); ctx.setLineDash([]);
    // as três Leituras
    const gain = F.sblPrevAt >= 0 ? clamp(1 - (F.sblClk - F.sblPrevAt) / 16, 0, 1) : 0;
    for (let i = 0; i < 3; i++) sblHudRead(ctx, at(0.075 + i * 0.12), cy, 24 * K, i < F.sblReads, i === F.sblReads - 1 ? gain : 0);
    // a frase: duas ações, a seta, a carta
    const glyph = (u, sym, a) => { if (sym < 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(at(u), cy); sblGlyph(ctx, sym, 9.6 * K, dir, SBL_HUD_INK, SBL_HUD_PAPER); ctx.restore(); };
    glyph(0.475, F.sblH[0], 0.45); glyph(0.6, F.sblH[1], 0.9);
    const ax = at(0.705), s = left ? 1 : -1;
    sblDFill(ctx, [[ax - 3.4 * K * s, cy - 5 * K], [ax + 4 * K * s, cy], [ax - 3.4 * K * s, cy + 5 * K]], SBL_HUD_COPPER, null);
    const cx = at(0.87), sealed = F.sblSealT > 0, sym = sealed ? F.sblSealS : F.sblP, ch = 40 * K, cw = ch * 0.76;
    ctx.save(); ctx.translate(cx, cy - 2 * K);
    if (F.sblTornT > 0) {
      const d = 3 * K + (1 - F.sblTornT / 60) * 3 * K;
      for (const q of [-1, 1]) { ctx.save(); ctx.rotate(q * 0.16); ctx.translate(q * d, 0); ctx.beginPath(); ctx.rect(q < 0 ? -cw : 0, -ch, cw, ch * 2); ctx.clip(); sblCardPath(ctx, cw, ch, 5 * K); ctx.fillStyle = '#d6c7a4'; ctx.fill(); ctx.strokeStyle = SBL_HUD_INK; ctx.lineWidth = 2 * K; ctx.stroke(); ctx.restore(); }
    } else {
      sblCardPath(ctx, cw, ch, 5 * K); ctx.fillStyle = sym < 0 ? '#d6c7a4' : '#f7f0de'; ctx.fill(); ctx.strokeStyle = SBL_HUD_INK; ctx.lineWidth = 2.2 * K; ctx.stroke();
      if (sealed) {
        const L = 2 * (cw + ch), k = clamp(F.sblSealT / SBL_SEAL_LIFE, 0, 1);
        ctx.setLineDash([L * k, L]); ctx.strokeStyle = SBL_HUD_MAG; ctx.lineWidth = 3.2 * K; sblCardPath(ctx, cw * 0.9, ch * 0.92, 4 * K); ctx.stroke(); ctx.setLineDash([]);
      }
      if (sym >= 0) { ctx.save(); ctx.translate(0, -4 * K); sblGlyph(ctx, sym, 11 * K, dir, SBL_HUD_INK, '#f7f0de'); ctx.restore(); sblDMarks(ctx, 0, ch * 0.33, 2.7 * K, sealed ? 3 : sblMarks(F.sblQ)); }
      else { ctx.strokeStyle = 'rgba(11,20,23,0.4)'; ctx.lineWidth = 1.6 * K; ctx.beginPath(); ctx.moveTo(-5 * K, Math.sin(t * 0.05) * K); ctx.lineTo(5 * K, Math.sin(t * 0.05) * K); ctx.stroke(); }
    }
    ctx.restore();
  },
});
