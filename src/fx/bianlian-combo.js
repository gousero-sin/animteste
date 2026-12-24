// Mei: os dez finais de sequência. Cada final deixa o próprio rastro de seda pela junta que conduz o gesto (a mão nas
// palmas, o pé nos degraus, o cotovelo no fio de ouro) e fecha a frase com o acento de palco: o nome do final na luz,
// o papel que cai e, nas direções, o movimento que a coreografia pede (a passarela corre, a poeira varre o chão).
'use strict';

// a junta que conduz cada final e a cor do rastro
const BLN_COMBO_LEAD = {
  LC: ['hF', BLN_SILK], LCF: ['hF', BLN_GOLD], LCD: ['fF', BLN_SILK], LCU: ['eF', BLN_GOLD], LCB: ['hB', BLN_SILK],
  KC: ['fF', BLN_GOLD], KCF: ['fF', BLN_RED], KCD: ['fF', BLN_SILK], KCU: ['fF', BLN_AQUA], KCB: ['fF', BLN_RED],
};
const BLN_COMBO_NAME = {
  LC: 'PALMAS DA PLATEIA', LCF: 'PASSARELA', LCD: 'POEIRA DE PALCO', LCU: 'FIO DE OURO', LCB: 'FALSA SAÍDA',
  KC: 'TRÊS GONGOS', KCF: 'DEGRAUS VERMELHOS', KCD: 'BAINHA CIRCULAR', KCU: 'PLUMAS CRUZADAS', KCB: 'VOLTA AO CAMARIM',
};

// o rastro: uma fita que segue os últimos pontos da junta e afina para trás
FXD.blnStreak = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, P = e.pts;
    if (!P || P.length < 2) return;
    const L = [], R = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      const w = (e.w || 10) * (i / (P.length - 1)) * (1 - k);
      L.push([P[i][0] - dy / d * w, P[i][1] + dx / d * w]); R.push([P[i][0] + dy / d * w, P[i][1] - dx / d * w]);
    }
    ctx.globalAlpha = (1 - k) * 0.9;
    poly(ctx, L.concat(R.reverse())); ctx.closePath();
    ctx.fillStyle = `rgba(${e.rgb || BLN_SILK},0.7)`; ctx.fill();
    ctx.strokeStyle = `rgba(${BLN_GOLD},0.8)`; ctx.lineWidth = 1.2; poly(ctx, L); ctx.stroke();
  },
};
// o empurrão da passarela e dos degraus: a onda de ar com o papel que sai de lado
FXD.blnPush = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face || 1;
    ctx.globalAlpha = 1 - k;
    for (let i = 0; i < 3; i++) {
      const r = (30 + i * 18) * (0.6 + Ease.o(k) * 0.9);
      ctx.strokeStyle = `rgba(${e.rgb || BLN_GOLD},${0.8 - i * 0.22})`; ctx.lineWidth = 3 - i * 0.7;
      ctx.beginPath(); ctx.ellipse(x + f * r * 0.4, y, r * 0.45, r, 0, f > 0 ? -1.2 : Math.PI - 1.2, f > 0 ? 1.2 : Math.PI + 1.2); ctx.stroke();
    }
  },
};

// a cada quadro de um final: guarda a trilha da junta e solta o rastro nos quadros de força
function blnComboFrame(F, view) {
  const lead = F.st === 'attack' && BLN_COMBO_LEAD[F.mv];
  const ex = view && view.extra;
  if (!lead || !ex || !view.S) { if (ex) ex.trail = null; return; }
  const p = view.S[lead[0]];
  if (!p) return;
  if (!ex.trail || ex.trailMv !== F.mvAt) { ex.trail = []; ex.trailMv = F.mvAt; }
  ex.trail.push(p.slice());
  if (ex.trail.length > 7) ex.trail.shift();
  const mv = moveOf(F);
  if (mv && F.mf >= mv.s - 2 && F.mf <= mv.s + mv.a && ex.trail.length >= 3) Effects.spawn('blnStreak', { pts: ex.trail.map(q => q.slice()), rgb: lead[1], w: 11, life: 0.22 });
}

Object.assign(FXP.moves, {
  // o acento do final: nome na luz, a seda estala, e cada direção ganha o próprio gesto de palco
  blnComboPhrase(F, view) {
    const id = F.mv, ex = view && view.extra;
    if (!BLN_COMBO_NAME[id]) return;
    blnTag(F.x, F.y - 240, BLN_COMBO_NAME[id], '#f4c35a', 18);
    if (ex) { ex.flick(0.9, false); ex.flick(0.6, true); }
    const lead = BLN_COMBO_LEAD[id], p = blnJ(view, lead[0]), dir = id.slice(-1);
    if (dir === 'F') Effects.spawn('blnPush', { p: [p[0] + F.face * 20, p[1]], face: F.face, rgb: lead[1], life: 0.3 });
    else if (dir === 'D') { blnDust(F.x + F.face * 50, 60, 8); Sound.sfx('blnHeel', 0.4, { pitch: 0.8 }); }
    else if (dir === 'U') blnPaper(p[0], p[1], 8, -90, 420, 60, 3.8, 1);
    else if (dir === 'B') blnRibbonAt(F.x, F.y - 90, -F.face, 50, -80, 80, 14, 0.28);
    else if (id === 'LC') blnClapRow(F, p);
    else blnThreeGongs(F, p);
  },
});

// os dois finais neutros: as Palmas da Plateia (três anéis de palmas que estouram em fila na frente da mão) e os Três
// Gongos (três anéis concêntricos que crescem um depois do outro, cada um um tom acima)
FXD.blnClapRow = {
  layer: 'front', life: 0.36,
  draw(ctx, e, age) {
    for (let i = 0; i < 3; i++) {
      const t = age - i * 0.06;
      if (t <= 0) continue;
      const k = Math.min(1, t / (e.life - 0.12)), x = e.p[0] + e.face * (14 + i * 26), y = e.p[1] - i * 6, r = 6 + 22 * Ease.o(k);
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = `rgba(${BLN_SILK},0.95)`; ctx.lineWidth = 3 * (1 - k) + 0.8;
      for (let j = 0; j < 6; j++) { const a = j / 6 * TAU; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
  },
};
function blnClapRow(F, p) {
  Effects.spawn('blnClapRow', { p, face: F.face, life: 0.36 });
  for (let i = 0; i < 3; i++) Sound.sfx('blnTap', 0.35, { pitch: 1 + i * 0.08 });
}
function blnThreeGongs(F, p) {
  for (let i = 0; i < 3; i++) Effects.spawn('blnGongRing', { p: [p[0] + F.face * i * 8, p[1]], r: 22 + i * 16, w: 4 - i, life: 0.26 + i * 0.08 });
  Sound.sfx('blnGong', 0.5, { pitch: 1.1 });
}
