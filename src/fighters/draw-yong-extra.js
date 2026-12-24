// Yǒng: o HUD da INTEGRIDADE. Três plaquinhas de barro numa faixa em cima do medidor especial (a largura da régua da
// Iara menos o lugar do rótulo, 40 de alto na escala do HUD, dentro da tela também no retrato) — o braço da frente, o de
// trás e a cabeça —, cada uma com as rachaduras (0 a 3; no 3 a fissura brilha) e o estado: presa (cheia), solta (vazia, só o anel
// de bronze com a brasa e o cordão), voltando (a seta do cordão). O rótulo: PEÇAS 3/3, BRAÇO SOLTO, SEM CABEÇA,
// CHAMADO, MOLDANDO, RACHADO.
'use strict';

const YNG_HUD_CREAM = '#f3d2b4';

// o ícone de uma peça (o braço é um punho dobrado; a cabeça, o perfil com o coque)
function yngHudIcon(ctx, x, y, K, pc, state, crack, t) {
  const on = state === YNG_ON, back = state === YNG_CALL || state === YNG_HOME;
  ctx.save(); ctx.translate(x, y); ctx.scale(K, K);
  // a plaquinha de barro
  yngDFill(ctx, [[-13, -12], [13, -12], [14, 11], [-14, 12]], on ? '#6e3a26' : 'rgba(40,20,12,0.85)', YNG_INK, 1.6);
  ctx.globalAlpha = on ? 1 : 0.35;
  if (pc === YNG_PC_H) {
    ctx.fillStyle = '#a65a3a'; circle(ctx, 0, 1, 7.5); ctx.fill(); ctx.strokeStyle = YNG_INK; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = '#3a2219'; circle(ctx, -5, -5, 3.2); ctx.fill();
    ctx.strokeStyle = '#c8282e'; ctx.lineWidth = 1.6; poly(ctx, [[-3, -3], [-6, -1]]); ctx.stroke();
    ctx.fillStyle = YNG_INK; ctx.fillRect(2, 0, 3, 1.2);
  } else {
    ctx.lineCap = 'round';
    ctx.strokeStyle = YNG_INK; ctx.lineWidth = 6.5; poly(ctx, [[-8, -6], [-1, 4], [8, -2]]); ctx.stroke();
    ctx.strokeStyle = pc === YNG_PC_F ? '#a65a3a' : '#7e4430'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#d08a62'; circle(ctx, 9, -3, 3.4); ctx.fill(); ctx.strokeStyle = YNG_INK; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#a8803a'; circle(ctx, -1, 4, 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // as rachaduras
  if (crack > 0) {
    ctx.strokeStyle = crack >= 3 ? `rgba(255,140,60,${0.7 + 0.3 * Math.sin(t * 0.3)})` : YNG_INK; ctx.lineWidth = crack >= 3 ? 1.8 : 1.2;
    const C = [[[-10, -9], [-4, -2], [-7, 3]], [[4, -10], [1, -3], [6, 2], [3, 8]], [[-12, 6], [-5, 5], [0, 10]]];
    for (let i = 0; i < Math.min(3, crack); i++) { poly(ctx, C[i]); ctx.stroke(); }
  }
  // solta: o anel com a brasa; voltando: a seta do cordão
  if (!on) {
    ctx.strokeStyle = '#a8803a'; ctx.lineWidth = 2; circle(ctx, 0, 0, 5); ctx.stroke();
    ctx.fillStyle = `rgba(255,179,71,${0.6 + 0.3 * Math.sin(t * 0.25)})`; circle(ctx, 0, 0, 3.4); ctx.fill();
    if (back) { ctx.strokeStyle = '#c8282e'; ctx.lineWidth = 2; poly(ctx, [[-11, 0], [-5, 0]]); ctx.stroke(); poly(ctx, [[-8, -3], [-5, 0], [-8, 3]]); ctx.stroke(); }
  }
  ctx.restore();
}

// uma plaquinha da faixa: o ícone da peça e as três rachaduras (losangos que acendem; no 3 a brasa pulsa)
function yngHudPlaque(ctx, x, y, w, h, K, pc, state, crack, t) {
  const on = state === YNG_ON, ic = Math.min(h * 0.92 / 26, w * 0.55 / 28);
  ctx.fillStyle = on ? 'rgba(110,58,38,0.95)' : 'rgba(46,22,14,0.95)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = on ? '#d08a62' : 'rgba(255,179,71,0.6)'; ctx.lineWidth = 1.4 * K; ctx.strokeRect(x + 0.7 * K, y + 0.7 * K, w - 1.4 * K, h - 1.4 * K);
  yngHudIcon(ctx, x + 15 * ic, y + h / 2, ic, pc, state, crack, t);
  const r = Math.min(h * 0.13, w * 0.07), px = x + w - r * 1.8;
  for (let k = 0; k < 3; k++) {
    const cy = y + h / 2 + (k - 1) * r * 2.4, lit = crack > 2 - k;
    ctx.save(); ctx.translate(px, cy); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = !lit ? 'rgba(243,210,180,0.18)' : crack >= 3 ? `rgba(255,140,60,${0.75 + 0.25 * Math.sin(t * 0.3)})` : '#f3d2b4';
    ctx.fillRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4);
    ctx.restore();
  }
}

Object.assign(YNG_DEF.look, {
  hudLabel(M, F) {
    if (!F.yngS) return null;
    if (F.st === 'attack' && F.mv === 'HD' && F.mf === 10) return { text: 'MOLDANDO', color: '#cfe6c8' };
    if (F.yngS.some(s => s === YNG_CALL)) return { text: 'CHAMADO DO BARRO', color: '#ffb347' };
    const off = yngOffCount(F);
    if (yngIsOff(F, YNG_PC_H)) return { text: off > 1 ? `SEM CABEÇA · PEÇAS ${3 - off}/3` : 'SEM CABEÇA', color: '#ff9a5a' };
    if (off) return { text: off > 1 ? 'SEM OS BRAÇOS' : 'BRAÇO SOLTO', color: '#ffb347' };
    if (F.yngCrack.some(c => c >= YNG_CRACK_MAX)) return { text: 'RACHADO', color: '#ff9a5a' };
    return { text: 'PEÇAS 3/3', color: YNG_HUD_CREAM };
  },
  // as três plaquinhas em cima do medidor, com o fio do Chamado (a recarga) embaixo delas
  hudDraw(ctx, M, F, B) {
    if (!F.yngS) return;
    // acima do medidor especial, da ponta de fora até perto da de dentro (o rótulo da mecânica fica em cima da ponta de
    // dentro): a faixa tem a largura da régua da Iara menos o lugar do rótulo
    const K = B.K, left = B.side === 0, w = clamp(B.w - 130 * K, Math.min(B.w, 140 * K), 300 * K), x0 = left ? B.x : B.x + B.w - w;
    const h = 40 * K, y = B.y - 9 * K - h, t = M ? M.frame : 0, pw = w / 3;
    ctx.fillStyle = 'rgba(21,18,15,0.9)'; ctx.fillRect(x0 - 4 * K, y - 4 * K, w + 8 * K, h + 8 * K);
    const order = left ? [YNG_PC_F, YNG_PC_B, YNG_PC_H] : [YNG_PC_H, YNG_PC_B, YNG_PC_F];
    order.forEach((pc, i) => yngHudPlaque(ctx, x0 + i * pw + 2 * K, y, pw - 4 * K, h, K, pc, F.yngS[pc], F.yngCrack[pc], t));
    const cd = F.cd && F.cd.SB > 0 ? F.cd.SB / 90 : 0;
    if (cd > 0) { ctx.fillStyle = 'rgba(200,40,46,0.95)'; const fw = w * cd; ctx.fillRect(left ? x0 : x0 + w - fw, y + h + 1 * K, fw, 2.6 * K); }
  },
});
