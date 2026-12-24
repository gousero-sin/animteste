// Micélia: HUD da colônia. O medidor mostra o CHÃO INTEIRO visto de cima: 80 colunas, uma por célula, com a altura do V.
// O foco que o Estouro vai colher tem um colchete por cima (lê sem cor) e o número de células ao lado do chapéu; a linha
// fina do meio marca onde estão os dois lutadores. Os três cogumelos da ponta são as Marcas do rival (cheio = vale).
// O rótulo repete em texto: CÉLULAS n · FOCO n (ou MADURO, COME, ESTOURA n).
'use strict';

function mclHudState(M, F, O) {
  if (!F.mclV || mclStale(F, M)) return { n: 0, foco: 0, run: null, st: 'vazia' };
  const run = O ? mclNearRun(F.mclV, O.x, -F.face) : null, foco = run ? mclRunN(run) : 0, n = F.mclN || 0;
  const st = F.mclWarnT > 0 ? 'estouro' : F.mclFeed > 0 ? 'come' : !n ? 'vazia' : foco >= 7 ? 'maduro' : 'cresce';
  return { n, foco, run, st };
}
const MCL_HUD_WORD = { estouro: 'ESTOURA', come: 'COME', maduro: 'MADURO', cresce: 'FOCO' };
const MCL_HUD_COLOR = { vazia: '#d9c6a8', cresce: '#F1E4CB', maduro: '#BFE8C5', come: '#e6ffe8', estouro: '#FFB9A6' };

function mclHudCap(ctx, x, y, r, K, st) {
  const open = st === 'maduro' || st === 'estouro' ? 1 : st === 'vazia' ? 0.3 : 0.7;
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.6 * K;
  ctx.fillStyle = '#EAD9BA'; ctx.beginPath(); ctx.rect(x - r * 0.2, y, r * 0.4, r * 0.85); ctx.fill(); ctx.stroke();
  ctx.fillStyle = st === 'vazia' ? '#6d5a52' : '#8a3646'; ctx.beginPath(); ctx.moveTo(x - r * (0.5 + 0.5 * open), y + r * 0.1); ctx.quadraticCurveTo(x - r * 0.7, y - r * 0.95, x, y - r * 0.95); ctx.quadraticCurveTo(x + r * 0.7, y - r * 0.95, x + r * (0.5 + 0.5 * open), y + r * 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#F1E4CB'; for (const [a, b, q] of [[-0.3, -0.35, 0.16], [0.2, -0.55, 0.15], [0.42, -0.15, 0.12]]) { ctx.beginPath(); ctx.arc(x + a * r, y + b * r, q * r, 0, TAU); ctx.fill(); }
}

Object.assign(MCL_DEF.look, {
  hudLabel(M, F, O) {
    const h = mclHudState(M, F, O || (M && M.fighters && M.fighters[1 - F.slot]));
    return { text: h.st === 'vazia' ? 'SEM COLÔNIA' : `CÉLULAS ${h.n} · ${MCL_HUD_WORD[h.st]} ${h.foco}`, color: MCL_HUD_COLOR[h.st], state: h.st, cells: h.n, focus: h.foco };
  },
  hudDraw(ctx, M, F, B) {
    const K = B.K, left = B.side === 0, O = M && M.fighters ? M.fighters[1 - F.slot] : null, h = mclHudState(M, F, O), t = M ? M.frame : 0;
    const r = 10 * K, cy = B.y + B.h / 2, ix = left ? B.x - 21 * K : B.x + B.w + 21 * K;
    ctx.save();
    // o chapéu na margem de fora, com o número de células do foco
    ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.beginPath(); ctx.arc(ix, cy, r * 1.45, 0, TAU); ctx.fill();
    if (h.st === 'estouro' || h.st === 'maduro') { ctx.strokeStyle = MCL_HUD_COLOR[h.st]; ctx.lineWidth = 2 * K; ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * (h.st === 'estouro' ? 0.8 : 0.2)); ctx.beginPath(); ctx.arc(ix, cy, r * 1.45, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
    mclHudCap(ctx, ix, cy, r, K, h.st);
    // o chão em miniatura, acima da ponta de fora do medidor (o rótulo fica acima da ponta de dentro)
    const gw = B.w * 0.36, gh = 10 * K, gx = left ? B.x : B.x + B.w - gw, gy = B.y - gh - 6 * K, cw = gw / MCL_N;
    ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(gx - 2 * K, gy - 2 * K, gw + 4 * K, gh + 4 * K);
    if (h.n) {
      ctx.fillStyle = h.st === 'come' ? '#BFE8C5' : '#F1E4CB'; ctx.beginPath();
      for (let i = 0; i < MCL_N; i++) { const v = F.mclV[i]; if (v < 0.08) continue; const q = v >= MCL_LIVE ? 0.45 + Math.min(0.55, (v - MCL_LIVE) * 3) : 0.14; ctx.rect(gx + i * cw, gy + gh * (1 - q), Math.max(1, cw * 0.86), gh * q); }
      ctx.fill();
      if (h.run) { const a = gx + h.run[0] * cw, b = gx + (h.run[1] + 1) * cw; ctx.strokeStyle = h.st === 'estouro' ? '#E58A74' : '#BFE8C5'; ctx.lineWidth = 1.8 * K; ctx.beginPath(); ctx.moveTo(a, gy + 3 * K); ctx.lineTo(a, gy - 0.5 * K); ctx.lineTo(b, gy - 0.5 * K); ctx.lineTo(b, gy + 3 * K); ctx.stroke(); }
    }
    for (const [Q, c] of [[F, '#fff'], [O, '#E58A74']]) if (Q) { const x = gx + clamp((Q.x + MCL_N * MCL_DX / 2) / (MCL_N * MCL_DX), 0, 1) * gw; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, gy + gh - 1 * K); ctx.lineTo(x - 2.6 * K, gy + gh + 3 * K); ctx.lineTo(x + 2.6 * K, gy + gh + 3 * K); ctx.closePath(); ctx.fill(); }
    // as Marcas do rival: três cogumelos miúdos
    const mk = F.mclMk || [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const x = left ? gx + gw + (10 + i * 12) * K : gx - (10 + i * 12) * K, on = mk.filter(v => v > 0).length > i;
      ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.beginPath(); ctx.arc(x, gy + gh / 2, 5.8 * K, 0, TAU); ctx.fill();
      if (on) mclHudCap(ctx, x, gy + gh / 2, 4.6 * K, K * 0.6, 'maduro'); else { ctx.strokeStyle = 'rgba(241,228,203,0.45)'; ctx.lineWidth = 1 * K; ctx.beginPath(); ctx.arc(x, gy + gh / 2, 3.4 * K, 0, TAU); ctx.stroke(); }
    }
    ctx.restore();
  },
});
