// Vívia: as peças de efeito dos combos de direção. A Raiz que Persegue e a Raiz Profunda rompem o chão no pé do rival; o
// Girassol abre o disco dourado atrás da mão e gira com ela; a Dança das Estações passa o anel de folhas pelas quatro cores
// (verão, outono, inverno, primavera) a cada chute; a Sementeira Reversa estende a vinha que a leva por cima do rival.
'use strict';

// o girassol: o disco de sementes em espiral e as pétalas douradas em volta, girando
FXD.vivSunflower = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), open = Ease.o(Math.min(1, k * 3.5)), R = (e.r || 46) * open, rot = (e.rot || 0) + age * 9 * (e.face || 1);
    if (R < 2) return;
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    vivDGlow(ctx, [x, y], R * 2.2, 0.8, VIV_SUN);
    for (let i = 0; i < 16; i++) {
      const a = rot + i * TAU / 16;
      ctx.save(); ctx.translate(x + Math.cos(a) * R * 0.4, y + Math.sin(a) * R * 0.4); ctx.rotate(a);
      vivFxPetal(ctx, R * 0.75, i % 2 ? '#f2c14e' : '#e8a93a', 1.2);
      ctx.restore();
    }
    ctx.fillStyle = '#5a3f2a'; ctx.strokeStyle = VIV_INK; ctx.lineWidth = 1.6; circle(ctx, x, y, R * 0.46); ctx.fill(); ctx.stroke();
    // as sementes do disco na espiral de ouro (137,5°)
    ctx.fillStyle = '#3a281a';
    for (let i = 1; i < 34; i++) { const a = i * 2.3999 + rot * 0.5, r = R * 0.42 * Math.sqrt(i / 34); circle(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, R * 0.03 + 0.6); ctx.fill(); }
  },
};
// o anel das estações: folhas da estação do momento girando em volta do corpo dela
FXD.vivSeasonRing = {
  layer: 'front', life: 0.45,
  draw(ctx, e, age, env) {
    const k = age / e.life, F = env.M && env.M.fighters[e.slot];
    if (!F) return;
    const pal = VIV_FX_PAL[e.pal || 0], cx = F.x, cy = F.y - 96, rot = age * 10 * F.face, R = 70 + 30 * Ease.o(k);
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : Math.min(1, k * 6);
    for (let i = 0; i < 12; i++) {
      const a = rot + i * TAU / 12, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * 0.45;
      if (e.pal === 2) { ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); vivFxPetal(ctx, 11, pal[i % 4], 0.9); ctx.restore(); }
      else vivDLeaf(ctx, [x, y], a + Math.PI / 2 * F.face, 12, 4.4, pal[i % 4], 1, false);
    }
    // o rastro da volta: o arco claro da estação
    ctx.strokeStyle = e.pal === 3 ? 'rgba(238,246,242,0.6)' : e.pal === 1 ? 'rgba(232,192,105,0.6)' : e.pal === 2 ? 'rgba(246,198,214,0.6)' : `rgba(${VIV_SAP},0.6)`;
    ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.45, 0, rot - 1.6, rot); ctx.stroke();
  },
};
// a vinha do salto: nasce no chão de onde ela sai e faz o arco até onde ela cai
FXD.vivVaultVine = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, u = Ease.o(Math.min(1, k * 2.4)), peak = 150, pts = [];
    for (let i = 0; i <= 16; i++) { const v = i / 16 * u, x = lerp(e.x0, e.x1, v); pts.push([x, -peak * 4 * v * (1 - v) * 0.9 - 4]); }
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    vivDVineStrand(ctx, pts, 7, VIV_C, 1, true, age * 60, 1);
  },
};
// a Sementeira e as estações: a estação que vale agora vem da vista (gira na Dança das Estações)
let vivSeasonStep = 0;
Object.assign(FXP.moves, {
  // as raízes rompem o chão na frente dela, onde o rival está
  vivRootFx(F) { vivRootsAt(F.x + F.face * 110, 3, 80, F.face, 0.45, 20); vivSoilAt(F.x + F.face * 110, 6, F.face); },
  vivSunflowerFx(F, view) {
    if (!view.S) return;
    const h = vivFxHand(F, view.S);
    Effects.spawn('vivSunflower', { p: h, r: 46, face: F.face, life: 0.4 });
    vivLeavesAt(h[0], h[1], 5, -90, 300, 1, { petal: 1, spread: 220 });
  },
  // cada chute da Dança vira a estação: verão → outono → inverno → primavera
  vivSeasonFx(F, view) {
    const pal = [0, 1, 3, 2][vivSeasonStep++ % 4];
    Effects.spawn('vivSeasonRing', { slot: F.slot, pal, life: 0.45 });
    vivLeavesAt(F.x, F.y - 100, 8, -90, 340, pal, { spread: 300, petal: pal === 2 ? 1 : 0 });
    if (view.extra) view.extra.season += 0.25;
    Sound.sfx('vivKalimba', 0.5, { k: pal * 2 });
  },
  vivVaultFx(F) {
    const x0 = Number.isFinite(F.vivVx0) ? F.vivVx0 : F.x, x1 = Number.isFinite(F.vivVtx) ? F.vivVtx : F.x + F.face * 200;
    Effects.spawn('vivVaultVine', { x0, x1, life: 0.5 });
    vivSoilAt(x0, 5, 0);
    Sound.sfx('vivWhip', 0.7, { pitch: 0.9 });
  },
});
