// Pujithy, o Eremita: o HUD da VIGÍLIA. Uma plaqueta de cedro em cima do medidor especial com a lanterna desenhada (a
// base recortada do slot: sextavada no 0, dentada no 1, como no palco), o rótulo MÃO ou CHÃO e, com a luz no chão, o
// ARCO DE DURAÇÃO: um semicírculo de latão que se esvazia em 240 quadros vivos; nos últimos 30 ele fica cor de brasa e
// pisca. Uma faixa fina embaixo mostra a régua da luz: a largura da faixa (90 na mão, 185 no chão) e, se o rival está
// dentro dela, a estrela acesa de seis pontas (a Vigília longa vale).
'use strict';

const PJT_HUD_CEDAR = '#3a2212', PJT_HUD_BRASS = '#d89b44', PJT_HUD_CREAM = '#f5ebd0', PJT_HUD_EMBER = '#ff8a50';

// os dois dentro da faixa agora (só leitura; o HUD não decide nada)
function pjtHudBoth(M, F) {
  if (!M || !M.fighters || F.pjtMode === undefined) return false;
  const O = M.fighters[1 - F.slot], z = pjtZone(F);
  return !!O && pjtInside(F.x, z) && pjtInside(O.x, z);
}
// a lanterna pequena do HUD (a mesma silhueta da do palco, sem física)
function pjtHudLantern(ctx, x, y, K, slot, lit, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(K, K);
  const glow = 0.5 + 0.5 * lit;
  pjtDFill(ctx, [[-3, -12], [3, -12], [8, -8], [-8, -8]], PJT_HUD_BRASS, PJT_V_INK, 1.2);
  pjtDFill(ctx, [[-8, -8], [8, -8], [8, 6], [-8, 6]], `rgba(255,236,180,${0.35 + 0.5 * glow})`, PJT_V_INK, 1.2);
  ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 1;
  for (const bx of [-3.5, 3.5]) { ctx.beginPath(); ctx.moveTo(bx, -8); ctx.lineTo(bx, 6); ctx.stroke(); }
  const fl = 1 + Math.sin(t * 0.7) * 0.12;
  pjtDFill(ctx, [[0, -5 * fl], [2, 0], [0, 2.5], [-2, 0]], `rgba(255,${170 + Math.round(lit * 50)},70,0.95)`, null);
  const base = pjtVLanternBase(slot).map(([bx, by]) => [bx * 0.9, 6 + by * 0.9]);
  pjtDFill(ctx, base, PJT_HUD_BRASS, PJT_V_INK, 1);
  ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 1.4; circle(ctx, 0, -14, 2); ctx.stroke();
  ctx.restore();
}
// o arco de duração: cheio no pouso, vazio na volta
function pjtHudArc(ctx, x, y, R, K, left, warn, t) {
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(15,22,26,0.9)'; ctx.lineWidth = 6 * K;
  ctx.beginPath(); ctx.arc(x, y, R, Math.PI, TAU); ctx.stroke();
  if (left > 0) {
    const blink = warn && Math.sin(t * 0.6) > 0;
    ctx.strokeStyle = warn ? (blink ? PJT_HUD_EMBER : '#c45a30') : PJT_HUD_BRASS; ctx.lineWidth = 3.6 * K;
    ctx.beginPath(); ctx.arc(x, y, R, Math.PI, Math.PI + Math.PI * left); ctx.stroke();
    // a marca dos últimos 30 quadros
    const a = Math.PI + Math.PI * ((PJT_LIFE - PJT_WARN) / PJT_LIFE);
    ctx.strokeStyle = PJT_HUD_CREAM; ctx.lineWidth = 1.2 * K;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (R - 5 * K), y + Math.sin(a) * (R - 5 * K)); ctx.lineTo(x + Math.cos(a) * (R + 5 * K), y + Math.sin(a) * (R + 5 * K)); ctx.stroke();
  }
  ctx.restore();
}

Object.assign(PJT_DEF.look, {
  hudLabel(M, F) {
    if (F.pjtMode === undefined) return { text: 'MÃO', color: PJT_HUD_CREAM };
    const both = pjtHudBoth(M, F);
    if (F.st === 'attack' && F.mv === 'SB~L') return { text: 'VIGÍLIA LONGA', color: '#ffe6a8' };
    if (F.pjtMode === PJT_FLOOR) {
      const warn = F.pjtAge >= PJT_WARN;
      return { text: both ? 'CHÃO · OS DOIS NA LUZ' : 'CHÃO', color: warn ? PJT_HUD_EMBER : both ? '#ffe6a8' : PJT_HUD_BRASS };
    }
    return { text: both ? 'MÃO · OS DOIS NA LUZ' : 'MÃO', color: both ? '#ffe6a8' : PJT_HUD_CREAM };
  },
  // a plaqueta: a lanterna, o arco de duração (só com a luz no chão) e a régua da faixa
  hudDraw(ctx, M, F, B) {
    if (F.pjtMode === undefined) return;
    const K = B.K, left = B.side === 0, w = clamp(B.w - 130 * K, Math.min(B.w, 140 * K), 260 * K), x0 = left ? B.x : B.x + B.w - w;
    const h = 36 * K, y = B.y - 9 * K - h, t = M ? M.frame : 0, floor = F.pjtMode === PJT_FLOOR, both = pjtHudBoth(M, F);
    ctx.fillStyle = 'rgba(15,22,26,0.9)'; ctx.fillRect(x0 - 4 * K, y - 4 * K, w + 8 * K, h + 8 * K);
    ctx.fillStyle = floor ? 'rgba(58,34,18,0.96)' : 'rgba(23,72,82,0.96)'; ctx.fillRect(x0, y, w, h);
    ctx.strokeStyle = floor ? PJT_HUD_BRASS : '#398579'; ctx.lineWidth = 1.4 * K; ctx.strokeRect(x0 + 0.7 * K, y + 0.7 * K, w - 1.4 * K, h - 1.4 * K);
    // a lanterna e o arco ficam do lado de fora; a régua da faixa no resto
    const lx = left ? x0 + 22 * K : x0 + w - 22 * K, ly = y + h * 0.62;
    const lifeLeft = floor ? clamp(1 - F.pjtAge / PJT_LIFE, 0, 1) : 0, warn = floor && F.pjtAge >= PJT_WARN;
    if (floor) pjtHudArc(ctx, lx, ly + 2 * K, 15 * K, K, lifeLeft, warn, t);
    pjtHudLantern(ctx, lx, ly - (floor ? 4 : 0) * K, K * 0.9, F.slot || 0, floor ? 1 : 0.6, t);
    // a régua: o trecho da faixa (proporcional ao raio) e a estrela quando os dois estão dentro
    const rx0 = left ? x0 + 48 * K : x0 + 10 * K, rw = w - 58 * K, cy = y + h / 2;
    ctx.fillStyle = 'rgba(15,22,26,0.7)'; ctx.fillRect(rx0, cy - 3 * K, rw, 6 * K);
    const span = rw * (floor ? PJT_R_FIXED : PJT_R_HAND) / PJT_R_FIXED, sx = rx0 + (rw - span) / 2;
    const g = ctx.createLinearGradient(sx, 0, sx + span, 0);
    g.addColorStop(0, 'rgba(255,214,140,0.95)'); g.addColorStop(0.5, 'rgba(255,241,196,1)'); g.addColorStop(1, 'rgba(255,214,140,0.95)');
    ctx.fillStyle = g; ctx.fillRect(sx, cy - 2.4 * K, span, 4.8 * K);
    ctx.fillStyle = PJT_V_INK; ctx.fillRect(sx - 1.2 * K, cy - 5 * K, 2.4 * K, 10 * K); ctx.fillRect(sx + span - 1.2 * K, cy - 5 * K, 2.4 * K, 10 * K);
    const star = both ? 1 : 0.15;
    pjtDStar(ctx, rx0 + rw / 2, cy, 2.6 * K, (4 + 4 * star) * K, -Math.PI / 2);
    ctx.fillStyle = both ? '#fff1c4' : 'rgba(245,235,208,0.35)'; ctx.fill();
    ctx.strokeStyle = PJT_V_INK; ctx.lineWidth = 1 * K; ctx.stroke();
  },
});
