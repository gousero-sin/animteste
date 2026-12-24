// Pujithy, o Eremita: as peças visuais dos dez combos. Cada fecho tem a sua imagem da montanha: a base do cajado que
// bate no peito (Três Batidas: três anéis de latão em fila), a encosta que sobe (Ladeira e Travessia Alta: degraus de
// luz marcados no ar), o musgo que escorrega (Musgo: a mancha verde rente), a estrela guia que sobe (Estrela Guia), o
// arco que fecha nas costas (Volta à Gruta: o traço que dá a volta), o joelho firme (Passos Curtos), as folhas que caem
// em roda (Folhas Caídas), a meia-lua no ápice (Cume) e o eco do vale (Eco do Vale: anéis que voltam três vezes).
'use strict';

Object.assign(MVFX_SFX, {
  pjtButtFx: ['pjtWoodHeavy', 0.4], pjtMossFx: ['pjtSweep', 0.5], pjtGuideFx: ['pjtStars', 0.4], pjtBackhandFx: ['pjtSwish', 0.5], pjtKneeFx: ['pjtSwish', 0.35],
  pjtHighCrossFx: ['pjtChain', 0.5], pjtLeafSpinFx: ['pjtSweep', 0.45], pjtHeelFx: ['pjtSwish', 0.45], pjtHalfMoonFx: ['pjtSwish', 0.55], pjtEchoFx: ['pjtSwish', 0.5], pjtVaultFx: ['pjtChain', 0.5],
});

// os degraus de luz no ar: traços curtos que sobem em escada para a frente
FXD.pjtStairs = {
  layer: 'back', life: 0.55,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face || e.dir || 1, n = e.n || 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const u = clamp(k * 3 - i * 0.4, 0, 1);
      if (u <= 0) continue;
      const sx = x + f * i * 36, sy = y - i * 22;
      ctx.globalAlpha = (1 - k) * Math.min(1, u * 2);
      ctx.strokeStyle = 'rgba(15,22,26,0.85)'; ctx.lineWidth = 6; poly(ctx, [[sx, sy], [sx + f * 30 * u, sy]]); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,214,140,0.95)'; ctx.lineWidth = 2.6; ctx.stroke();
    }
  },
};
// os anéis do eco do vale: voltam três vezes, cada um mais fraco
FXD.pjtEcho = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env);
    for (let i = 0; i < 3; i++) {
      const a = age - i * 0.12;
      if (a < 0 || a > 0.3) continue;
      const u = a / 0.3, R = 20 + 140 * Ease.o(u);
      ctx.globalAlpha = (1 - u) * (0.9 - i * 0.25);
      ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.55);
      ctx.strokeStyle = 'rgba(15,22,26,0.8)'; ctx.lineWidth = 5; circle(ctx, 0, 0, R); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,214,140,0.9)'; ctx.lineWidth = 2; circle(ctx, 0, 0, R); ctx.stroke();
      ctx.restore();
    }
  },
};
// o musgo: a mancha verde que escorrega rente ao chão
FXD.pjtMoss = {
  layer: 'back', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), f = e.face || e.dir || 1, W = (e.w || 120) * Ease.o(Math.min(1, k * 4));
    ctx.globalAlpha = (1 - k) * 0.8;
    for (let i = 0; i < 6; i++) {
      const x = e.x + f * (rr() * W), r = 8 + rr() * 12;
      ctx.fillStyle = i % 2 ? 'rgba(79,122,62,0.85)' : 'rgba(57,133,121,0.7)';
      ctx.beginPath(); ctx.ellipse(x, -2, r * 1.8, r * 0.35, 0, 0, TAU); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(15,22,26,0.6)'; ctx.lineWidth = 1.4; poly(ctx, [[e.x, -1], [e.x + f * W, -1]]); ctx.stroke();
  },
};

const pjtCombo = (F, view) => (view && view.S ? view.S : null);
Object.assign(FXP.moves, {
  // Três Batidas: a base do cajado no peito, três anéis de latão em fila
  pjtButtFx(F, view) {
    const S = pjtCombo(F, view), p = S && S.butt ? S.butt.slice() : [F.x + F.face * 70, -110];
    for (let i = 0; i < 3; i++) Effects.spawn('ring', { p: [p[0] + F.face * i * 20, p[1]], r0: 6 + i * 4, r1: 60 + i * 26, w: 4, squash: 0.6, color: '216,155,68', life: 0.2 + i * 0.06 });
    Camera.shake(4, 0.14);
  },
  // Musgo: o tornozelo escorrega na mancha verde
  pjtMossFx(F) { Effects.spawn('pjtMoss', { x: F.x + F.face * 40, face: F.face, w: 150, life: 0.7 }); Effects.spawn('pjtLeaves', { x: F.x + F.face * 100, y: -8, n: 5, dir: F.face, life: 1 }); },
  // Estrela Guia: a estrela sobe pela ponta do cajado
  pjtGuideFx(F, view) { const p = pjtTipOf(view); Effects.spawn('pjtStarFlash', { p, r: 50, life: 0.32 }); Effects.spawn('pjtStairs', { p: [F.x + F.face * 30, -80], face: F.face, n: 3, life: 0.45 }); },
  // Volta à Gruta: o arco que dá a volta pelas costas
  pjtBackhandFx(F, view) { const S = pjtCombo(F, view); if (S) pjtBrushAt(S.hip[0], S.hip[1] - 30, -F.face, 110, -170, 60, 18, 0.32); },
  // Passos Curtos: o joelho firme e o pó
  pjtKneeFx(F) { Effects.spawn('pjtStarFlash', { p: [F.x + F.face * 50, -110], r: 26, life: 0.18 }); pjtDustAt(F.x, 6, 0); },
  // Travessia Alta: os degraus no ar até o alto do cajado
  pjtHighCrossFx(F) { Effects.spawn('pjtStairs', { p: [F.x - F.face * 40, -30], face: F.face, n: 4, life: 0.6 }); pjtDustAt(F.x, 6, 0); },
  // Folhas Caídas: a roda de folhas em volta do giro rasteiro
  pjtLeafSpinFx(F) { for (const d of [-1, 1]) Effects.spawn('pjtLeaves', { x: F.x + d * 50, y: -6, n: 6, dir: d, life: 1.3 }); pjtBrushAt(F.x, -24, F.face, 90, 170, -10, 12, 0.3); },
  pjtHeelFx(F) { pjtDustAt(F.x + F.face * 70, 8, 0); Effects.spawn('pjtSplinters', { x: F.x + F.face * 70, y: -4, n: 4, dir: -90, spread: 120, speed: 260, size: 5, life: 0.5 }); Camera.shake(5, 0.15); },
  // Cume: a meia-lua no ápice
  pjtHalfMoonFx(F, view) { const S = pjtCombo(F, view); if (S) pjtBrushAt(S.hip[0], S.hip[1] - 10, F.face, 100, 110, -110, 20, 0.3); },
  // Volta à Gruta: gira apoiado no cajado e passa para o outro lado (o rastro de pincel do caminho por cima)
  pjtVaultFx(F, view, e) {
    const o = (e && e.o) || {}, x0 = Number.isFinite(o.x0) ? o.x0 : F.x, x1 = Number.isFinite(o.x1) ? o.x1 : F.x + F.face * 120;
    Effects.spawn('pjtBrush', { p: [(x0 + x1) / 2, -40], r: Math.max(40, Math.abs(x1 - x0) / 2 + 30), face: Math.sign(x1 - x0) || 1, a0: 180, a1: 360, w: 14, life: 0.32 });
    pjtDustAt(x0, 5, 0);
  },
  // Eco do Vale: o coice longo e os anéis que voltam
  pjtEchoFx(F, view) { const p = pjtFootOf(view, false); Effects.spawn('pjtEcho', { p: [p[0] + F.face * 30, p[1]], life: 0.6 }); },
});
