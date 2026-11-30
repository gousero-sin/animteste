// Carcereiro do Inferno — o grilhão desenhado (da argola do cinturão ao pulso do preso), a MANILHA COM CADEADO que é o
// aviso para o rival (o buraco da fechadura é um carvão que apaga com o prazo; os anos são palitos na chapa), as marcas de
// palco (a chave caída, a argola de ferro) e o HUD: cinco PALITOS DE PAREDE DE CELA (quatro em pé, o quinto atravessado),
// o aro com as chaves e a corrente de 12 elos que só aparece com alguém preso.
'use strict';

// palitos de cela: n riscados de cinco; o quinto atravessa os quatro
function crcTallyMarks(ctx, x, y, n, K, dir, on, off, bold = 1) {
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const px = x + dir * i * 5.4 * K, lean = (i % 2 ? 0.7 : -0.5) * K;
    ctx.strokeStyle = CRC_INK; ctx.lineWidth = 3.6 * K * bold; poly(ctx, [[px + lean, y - 7 * K], [px - lean, y + 7 * K]]); ctx.stroke();
    ctx.strokeStyle = i < n ? on : off; ctx.lineWidth = 1.9 * K * bold; ctx.stroke();
  }
  const a = [x - dir * 3.4 * K, y + 4.6 * K], b = [x + dir * 19.6 * K, y - 4.6 * K];
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 3.6 * K * bold; poly(ctx, [a, b]); ctx.stroke();
  ctx.strokeStyle = n >= 5 ? on : off; ctx.lineWidth = 1.9 * K * bold; ctx.stroke();
  ctx.restore();
}
// a chave cravada de pé no chão (marca de palco: tinta com borda de latão). k: 1 inteira … 0 derretida
function crcKeyStuck(ctx, x, s, k, t) {
  ctx.save(); ctx.translate(x, 0); ctx.rotate(0.16 + Math.sin(t * 0.08) * 0.02 * k);
  ctx.globalAlpha *= clamp(k * 3, 0, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 1, 12 * s, 2.6 * s, 0, 0, TAU); ctx.fill();
  ctx.translate(0, -26 * s * (0.35 + 0.65 * k)); ctx.scale(1.25, 1.25);
  crcKeyShape(ctx, 24 * s, s, 0);
  ctx.restore();
  crcGlow(ctx, [x, -16 * s], 26 * s, 0.35 * k * (0.7 + 0.3 * Math.sin(t * 0.2)), CRC_BRASS_RGB);
}
// a argola de ferro que abre no ar (Içar, Gancho de Açougue): aro grosso com o pino cravado no nada
function crcIronRing(ctx, x, y, r, open) {
  ctx.save(); ctx.lineCap = 'round';
  const a0 = -Math.PI / 2 + (1 - open) * Math.PI, a1 = -Math.PI / 2 + Math.PI * 2 - (1 - open) * Math.PI;
  for (const [col, w] of [[CRC_INK, 9], [CRC_IRON, 5.6], [CRC_IRON_HI, 1.2]]) {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
    if (w < 2) ctx.arc(x, y, r + 1.6, Math.PI * 1.1, Math.PI * 1.6); else ctx.arc(x, y, r, a0, a1);
    ctx.stroke();
  }
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 7; poly(ctx, [[x, y - r], [x, y - r - 14]]); ctx.stroke();
  ctx.strokeStyle = CRC_IRON_MID; ctx.lineWidth = 3.6; ctx.stroke();
  ctx.strokeStyle = `rgba(${CRC_BRASS_RGB},0.8)`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, r + 6, a0, a1); ctx.stroke();
  ctx.restore();
}

// a manilha com cadeado no pulso do preso: o carvão da fechadura apaga com o prazo; os anos, na chapa
function crcPadlock(ctx, p, s, F, t, pull) {
  const full = crcPrazoFor(F.crcPena || 0) + (F.crcLock ? CRC_PRAZO_LOCK : 0), k = clamp((F.crcPrazo || 0) / Math.max(1, full), 0, 1);
  ctx.save(); ctx.translate(p[0] + Math.sin(t * 2.3) * 1.6 * pull, p[1] + Math.cos(t * 2.9) * 1.6 * pull);
  // o aro da manilha em volta do pulso
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 6.4 * s; ctx.beginPath(); ctx.ellipse(0, 0, 9 * s, 7 * s, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = CRC_IRON_MID; ctx.lineWidth = 3.6 * s; ctx.stroke();
  ctx.strokeStyle = CRC_IRON_HI; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, 0, 9.6 * s, 7.6 * s, 0, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
  // a chapa dos anos (12 u) e o cadeado pendurado
  const n = F.crcPena || 0;
  crcFill(ctx, [[-11 * s, -19 * s], [11 * s, -19 * s], [11 * s, -8 * s], [-11 * s, -8 * s]], CRC_IRON, CRC_INK, 1.5);
  crcTallyMarks(ctx, -8.4 * s, -13.5 * s, n, 0.62 * s, 1, CRC_COLD, 'rgba(108,106,116,0.5)');
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 3.4 * s; ctx.beginPath(); ctx.arc(0, 10 * s, 4.6 * s, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = CRC_IRON_HI; ctx.lineWidth = 1.4 * s; ctx.stroke();
  crcFill(ctx, [[-7.5 * s, 10 * s], [7.5 * s, 10 * s], [7.5 * s, 23 * s], [-7.5 * s, 23 * s]], F.crcLock ? CRC_BRASS_DEEP : CRC_IRON_MID, CRC_INK, 1.6);
  ctx.strokeStyle = F.crcLock ? CRC_BRASS_HI : CRC_IRON_HI; ctx.lineWidth = 1; poly(ctx, [[-5.6 * s, 11.6 * s], [3 * s, 11.6 * s]]); ctx.stroke();
  // o buraco da fechadura: carvão aceso que apaga com o prazo
  ctx.fillStyle = CRC_INK; circle(ctx, 0, 15.4 * s, 2.9 * s); ctx.fill(); ctx.fillRect(-1.2 * s, 15.4 * s, 2.4 * s, 5.4 * s);
  ctx.globalAlpha *= 0.25 + 0.75 * k;
  ctx.fillStyle = CRC_EMBER; circle(ctx, 0, 15.4 * s, 2 * s); ctx.fill(); ctx.fillRect(-0.7 * s, 15.4 * s, 1.4 * s, 4.4 * s);
  ctx.restore();
  crcGlow(ctx, [p[0], p[1] + 15 * s], (8 + 12 * k) * s, 0.75 * k, CRC_EMBER_RGB);
}
// o grilhão inteiro: corrente, engates e cadeado. Só os puxões do preso fazem os elos tremer e soltar faísca fria
function crcShackle(ctx, S, view, env, s) {
  const ex = view.extra;
  if (!ex || !ex.F || ex.bound < 0.04 || !ex.chain.ready || !ex.wrist || !ex.ring) return;
  const F = ex.F, t = ex.t, pull = clamp(ex.pull, 0, 1);
  ctx.save(); ctx.globalAlpha *= clamp(ex.bound * 1.4, 0, 1);
  const col = F.crcLock ? '#4a3c20' : CRC_IRON_MID;
  crcLinks(ctx, ex.chain.pts, s, { link: 9, w: 3.4, shake: pull, t, color: col, hi: F.crcLock ? CRC_BRASS_HI : CRC_IRON_HI });
  if (pull > 0.1) {
    // faísca fria nos dois engates (a argola e a manilha)
    for (const p of [ex.ring, ex.wrist]) {
      crcGlow(ctx, p, 22 * s, 0.7 * pull, CRC_COLD_RGB);
      ctx.strokeStyle = `rgba(${CRC_COLD_RGB},${0.9 * pull})`; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const a = t * 0.9 + i * 1.7, r0 = 5 * s, r1 = (11 + ((t * 3 + i * 5) % 9)) * s; poly(ctx, [[p[0] + Math.cos(a) * r0, p[1] + Math.sin(a) * r0], [p[0] + Math.cos(a) * r1, p[1] + Math.sin(a) * r1]]); ctx.stroke(); }
    }
  }
  crcPadlock(ctx, ex.wrist, s, F, t, pull);
  ctx.restore();
}

// ---------- HUD ----------
// o aro de latão de lado, com as três chaves em leque para dentro da tela (um vão por chave fora; trancado, uma gira
// dentro do aro)
function crcHudKeys(ctx, x, y, K, F, t, dir) {
  const n = F.crcKeys === undefined ? 3 : clamp(F.crcKeys, 0, 3), R = 6.2 * K, len = 17 * K;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const on = i < n, a = (i - 1) * 0.55;
    ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.rotate(a); ctx.translate(R, 0);
    for (const [col, w] of [[CRC_INK, 5.4 * K], [on ? CRC_BRASS : 'rgba(125,90,23,0.3)', 2.8 * K]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w;
      poly(ctx, [[0, 0], [len, 0]]); ctx.stroke();
      poly(ctx, [[len - 6 * K, 0], [len - 6 * K, 4.4 * K]]); ctx.stroke();
      poly(ctx, [[len - 1.6 * K, 0], [len - 1.6 * K, 5.6 * K]]); ctx.stroke();
    }
    if (on) { ctx.strokeStyle = CRC_BRASS_HI; ctx.lineWidth = 1.1 * K; poly(ctx, [[2 * K, -0.9 * K], [len - 3 * K, -0.9 * K]]); ctx.stroke(); }
    ctx.restore();
  }
  ctx.strokeStyle = CRC_INK; ctx.lineWidth = 5.6 * K; circle(ctx, x, y, R); ctx.stroke();
  ctx.strokeStyle = CRC_BRASS; ctx.lineWidth = 3 * K; ctx.stroke();
  ctx.strokeStyle = CRC_BRASS_HI; ctx.lineWidth = 1.1 * K; ctx.beginPath(); ctx.arc(x, y, R + 0.6 * K, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
  // trancado: a chave gira na fechadura, dentro do aro
  if (F.crcLock) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.12) * 0.6);
    ctx.strokeStyle = CRC_INK; ctx.lineWidth = 4 * K; poly(ctx, [[-4 * K, 0], [4 * K, 0]]); ctx.stroke();
    ctx.strokeStyle = CRC_BRASS_HI; ctx.lineWidth = 2.2 * K; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
// os doze elos do prazo: apagam com o prazo e tremem com a tensão; brancos quando o preso puxou
function crcHudChain(ctx, x0, x1, y, K, F, t) {
  const full = crcPrazoFor(F.crcPena) + (F.crcLock ? CRC_PRAZO_LOCK : 0), lit = Math.ceil(12 * clamp(F.crcPrazo / Math.max(1, full), 0, 1));
  const tens = clamp((F.crcTens || 0) / CRC_TENS_MAX, 0, 1), step = (x1 - x0) / 11.5, rx = Math.min(Math.abs(step) * 0.44, 7.5 * K);
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const lx = x0 + step * (i + 0.25), ly = y + (tens > 0.02 ? Math.sin(t * 1.3 + i * 1.9) * 3 * tens * K : 0), on = i < lit;
    for (const [col, w] of [[CRC_INK, 4.6 * K], [!on ? 'rgba(108,106,116,0.3)' : F.crcPuxouT > 0 ? '#ffffff' : F.crcLock ? CRC_BRASS_HI : CRC_COLD, 2.4 * K]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
      if (i % 2) { ctx.moveTo(lx - rx * 1.1, ly); ctx.lineTo(lx + rx * 1.1, ly); } else ctx.ellipse(lx, ly, rx, 4.4 * K, 0, 0, TAU);
      ctx.stroke();
    }
  }
  ctx.restore();
}
Object.assign(CRC_DEF.look, {
  hudLabel(M, F, O) {
    if (F.crcPena === undefined) return null;
    const bound = !!(O && F.crcAct && O.boundT > 0 && O.boundBy === F.slot), sec = Math.max(0, Math.ceil((F.crcPrazo || 0) / 60));
    if (bound && F.crcPuxouT > 0) return { text: 'PUXOU', color: CRC_COLD };
    if (F.crcMsgT > 0 && F.crcMsg) return { text: F.crcMsg, color: F.crcMsg === 'CHAVE CAÍDA' ? CRC_EMBER : CRC_BRASS_HI };
    if (bound && F.crcLock) return { text: `TRANCADO ${sec}s`, color: CRC_BRASS_HI };
    if (bound) return { text: `PRESO ${sec}s · PENA ${F.crcPena}`, color: CRC_COLD };
    if ((F.crcKeys || 0) + (F.crcLock ? 1 : 0) < CRC_KEYS) return { text: 'CHAVE CAÍDA', color: CRC_EMBER };
    if (F.crcPena >= CRC_PENA_MAX) return { text: 'PERPÉTUA', color: CRC_BRASS_HI };
    return { text: `PENA ${F.crcPena}`, color: CRC_BRASS };
  },
  // na faixa de baixo do medidor (a mesma altura da régua da Iara): os palitos da Pena, o aro com as chaves e, só com
  // alguém preso, a corrente do prazo até o fim do medidor
  hudDraw(ctx, M, F, B) {
    if (F.crcPena === undefined) return;
    const K = B.K, left = B.side === 0, dir = left ? 1 : -1, O = M && M.fighters ? M.fighters[1 - F.slot] : null;
    const bound = !!(O && F.crcAct && O.boundT > 0 && O.boundBy === F.slot), t = M ? M.frame : 0;
    const top = B.y + B.h + 3 * K, H = 23 * K, y = top + H / 2, x0 = left ? B.x : B.x + B.w, wide = bound ? B.w : 88 * K;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(left ? x0 - 3 * K : x0 + 3 * K - wide - 6 * K, top, wide + 6 * K, H);
    crcTallyMarks(ctx, x0 + dir * 9 * K, y, F.crcPena, K * 1.35, dir, F.crcPena >= CRC_PENA_MAX ? CRC_BRASS_HI : CRC_COLD, 'rgba(108,106,116,0.7)', 1.25);
    crcHudKeys(ctx, x0 + dir * 52 * K, y, K, F, t, dir);
    if (bound) crcHudChain(ctx, x0 + dir * 94 * K, x0 + dir * (B.w - 6 * K), y, K, F, t);
    ctx.restore();
  },
});
