// Vendaval: o HUD. Três casas embaixo da barra de vida, uma por talismã: o talismã aceso é uma corrente por riscar; a
// casa de uma corrente no palco mostra o sinal dela (→ faixa no sentido do palco, ↑ coluna, ↓ descida) e a barra do
// tempo que falta. O rótulo: CORRENTES n/3 · os tipos, REDEMOINHO, PRESO NO OLHO.
'use strict';

const VDV_HUD_PAPER = '#f3ead2';
const VDV_KIND_NAME = { faixa: 'FAIXA', sobe: 'SOBE', desce: 'DESCE' };

// as correntes vivas de um monge, lidas pela apresentação (ordem de criação)
function vdvHudCurrents(M, F) {
  if (!M) return [];
  return M.projectiles.filter(P => !P.dead && P.type === 'vdvCorrente' && P.vdv === F.slot);
}
function vdvHudWhirl(M, F) { return M ? M.projectiles.find(P => !P.dead && P.type === 'vdvRedemoinho' && P.vdv === F.slot) : null; }

// o sinal de cada corrente num quadradinho: a seta do sentido (faixa), a espiral que sobe (coluna) e a que desce
function vdvHudSign(ctx, x, y, K, P, left) {
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#fff6e6'; ctx.lineWidth = 2 * K;
  if (P.kind === 'faixa') {
    // o sentido no palco, como a tela mostra
    const d = P.dir || 1;
    for (const yy of [-3, 3]) { ctx.beginPath(); ctx.moveTo(-6 * K * d, yy * K); ctx.quadraticCurveTo(0, (yy - 2) * K, 6 * K * d, yy * K); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(3 * K * d, -6 * K); ctx.lineTo(7 * K * d, 0); ctx.lineTo(3 * K * d, 6 * K); ctx.stroke();
  } else {
    const up = P.kind === 'sobe' ? -1 : 1;
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) { const u = i / 12, a = u * 9; ctx.lineTo(Math.cos(a) * 4 * K, (u - 0.5) * 12 * K * -up); }
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4 * K, 3 * K * up); ctx.lineTo(0, 7 * K * up); ctx.lineTo(4 * K, 3 * K * up); ctx.stroke();
  }
  ctx.restore();
  void left;
}

Object.assign(VDV_DEF.look, {
  hudLabel(M, F) {
    if (F.vdvN === undefined) return null;
    const O = M ? M.fighters[1 - F.slot] : null;
    if (O && O.vdvTrapT > 0 && vdvHudWhirl(M, F)) return { text: 'PRESO NO OLHO', color: '#ffd28a' };
    if (vdvHudWhirl(M, F)) return { text: 'REDEMOINHO', color: '#ffd28a' };
    const cur = vdvHudCurrents(M, F);
    if (!cur.length) return { text: 'CORRENTES 0/3', color: '#d8d0bc' };
    return { text: `CORRENTES ${cur.length}/3 · ${cur.map(P => VDV_KIND_NAME[P.kind]).join(' ')}`, color: VDV_SAFFRON };
  },
  // os três talismãs (ou os sinais das correntes) embaixo da barra de vida
  // uma régua da largura do medidor, no lugar e na altura da régua de água da Iara: três casas
  hudDraw(ctx, M, F, B) {
    if (F.vdvN === undefined) return;
    const K = B.K, left = B.side === 0, cur = vdvHudCurrents(M, F), gap = 4 * K, h = 12 * K, cw = (B.w - gap * 2) / 3, y0 = B.y + B.h + 7 * K;
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(B.x - 3 * K, y0 - 3 * K, B.w + 6 * K, h + 6 * K);
    for (let i = 0; i < 3; i++) {
      const x = left ? B.x + i * (cw + gap) : B.x + B.w - (i + 1) * (cw + gap) + gap, P = cur[i];
      if (P) {
        // a corrente no palco: o verde do bambu esvazia com o tempo que falta; o sinal dela no meio
        const k = clamp(1 - P.t / (P.life || VDV_LIFE), 0, 1);
        ctx.fillStyle = 'rgba(111,154,58,0.25)'; ctx.fillRect(x, y0, cw, h);
        ctx.fillStyle = 'rgba(122,166,66,0.95)'; ctx.fillRect(left ? x : x + cw * (1 - k), y0, cw * k, h);
        ctx.save(); ctx.translate(x + cw / 2, y0 + h / 2); ctx.scale(0.55, 0.55); vdvHudSign(ctx, 0, 0, K, P, left); ctx.restore();
      } else {
        // o talismã aceso: papel deitado com a borda vermelhão e o 嵐
        ctx.fillStyle = VDV_HUD_PAPER; ctx.fillRect(x, y0, cw, h);
        ctx.strokeStyle = '#b8321f'; ctx.lineWidth = 1 * K; ctx.strokeRect(x + 2 * K, y0 + 2 * K, cw - 4 * K, h - 4 * K);
        // o 嵐 em letra (traço pintado não lê nesse tamanho)
        ctx.fillStyle = VDV_INK; ctx.font = `700 ${Math.round(10 * K)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('嵐', x + cw / 2, y0 + h / 2 + 0.5 * K);
      }
      ctx.strokeStyle = VDV_INK; ctx.lineWidth = 1.2 * K; ctx.strokeRect(x, y0, cw, h);
    }
  },
});
