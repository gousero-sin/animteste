// Perseguida: as peças de efeito dos dez combos fluidos (as manobras de uma dama que dança no telhado). O Pulso de Vidro
// fecha com o frasco que tilinta; o Aroma Alto abre em leque de pétalas; a Renda no Chão bate o salto; a Pétala Aberta
// gira o vestido em leque; o salto por cima (Despedida e Último Rastro) deixa um arco de seda no ar.
'use strict';

// o leque do vestido: um semicírculo de pétalas de cetim que abre e fecha em volta do quadril
FXD.psgFan = {
  layer: 'back', life: 0.32,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = psgFxPos(e, env), f = e.face || 1, R = (e.r || 70) * (0.6 + 0.5 * Ease.o(Math.min(1, k * 2.4))), n = 9;
    ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < n; i++) {
      const a = lerp(-0.2, Math.PI + 0.2, i / (n - 1)), px = x + Math.cos(a) * R * 0.6 * f, py = y + Math.sin(a) * R * 0.45;
      psgFxPetal(ctx, px, py, R * 0.3, Math.atan2(Math.sin(a) * 0.45, Math.cos(a) * f), i % 2 ? '#582044' : '#7d3463', PSG_INK);
    }
  },
};
// o arco do salto por cima: a seda risca o caminho de quem passou
FXD.psgVaultArc = {
  layer: 'back', life: 0.4,
  draw(ctx, e, age) {
    const k = age / e.life, x0 = e.x0, x1 = e.x1, h = e.h || 150, pts = [];
    for (let i = 0; i <= 20; i++) { const v = i / 20 * Math.min(1, k * 3); pts.push([lerp(x0, x1, v), -40 - Math.sin(Math.PI * v) * h]); }
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    ctx.strokeStyle = PSG_INK; ctx.lineWidth = 6; psgFxPoly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = '#a94c76'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = `rgba(${PSG_SCENT_RGB},0.8)`; ctx.lineWidth = 1.2; ctx.stroke();
  },
};
Object.assign(FXP.moves, {
  // o frasco tilinta (o fim do Pulso de Vidro)
  psgGlassFx(F, view) { const h = psgHandOf(view, true); Effects.spawn('psgTwinkle', { p: h, n: 4, r: 16, spread: 36, life: 0.32 }); Effects.spawn('ring', { p: h, r0: 6, r1: 50, w: 3, color: PSG_SCENT_RGB, life: 0.2 }); },
  // o leque de pétalas do Aroma Alto
  psgPetalsFx(F, view) { const h = psgHandOf(view, true); psgPetalsAt(h[0], h[1], 10, -90, 360, 200, 5); },
  // o salto que bate no telhado (a Renda no Chão)
  psgStompFx(F) { psgPetalsAt(F.x + F.face * 30, -6, 6, -90, 180, 120, 4.5); Effects.spawn('ring', { p: [F.x + F.face * 30, -4], r0: 10, r1: 90, w: 4, squash: 0.25, color: PSG_SILK_RGB, life: 0.24 }); Camera.shake(3, 0.1); },
  // o vestido abre em leque no giro da Pétala Aberta
  psgFanKickFx(F) { Effects.spawn('psgFan', { p: [F.x, F.y - 70], face: F.face, r: 80, life: 0.32 }); },
  // o salto por cima: o arco de seda da origem ao outro lado
  psgVaultFx(F) {
    const x1 = Number.isFinite(F.psgVtx) ? F.psgVtx : F.x + F.face * 160, low = F.mv === 'KCB';
    // a Despedida salta alto (o arco de seda no ar); o Último Rastro roda rente ao chão (o arco baixo e o pó de pétalas)
    Effects.spawn('psgVaultArc', { x0: F.x, x1, h: low ? 34 : 150, life: low ? 0.3 : 0.4 });
    psgPetalsAt(F.x, low ? -6 : F.y - 80, 6, -90, low ? 140 : 220, 160, 4.5);
  },
  // o tecido que desenrola das duas mãos (o primeiro tempo do Corredor de Seda)
  psgUnrollFx(F, view) {
    const h = psgHandOf(view, true);
    Effects.spawn('psgThread', { follow: () => (view && view.S ? (view.S.fistF || view.S.hF).slice() : h), face: F.face, len: 110, life: 0.22 });
    psgWispAt(h[0], h[1], F.face > 0 ? -10 : -170, 1, 36, 0.3);
  },
  // a ombrada: o rastro de seda atrás do ombro, as linhas de velocidade e o estalo de cetim
  psgShoulderFx(F, view) {
    const S = view && view.S, p = S ? S.sh.slice() : [F.x, F.y - 140];
    Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 6, alpha: 0.22 });
    psgArcAt(p[0] - F.face * 20, p[1] + 10, F.face, 58, -80, 80, 14, 0.22);
    Effects.spawn('ring', { p: [p[0] + F.face * 40, p[1] + 14], r0: 10, r1: 80, w: 4, color: PSG_AMBER_RGB, life: 0.22 });
    Camera.shake(4, 0.12);
  },
  // o leque de tecido que abre acima da cabeça (o fim do Aroma Alto)
  psgAromaFanFx(F, view) {
    const S = view && view.S, p = S ? [S.head[0], S.head[1] - 20] : [F.x, F.y - 200];
    Effects.spawn('psgFan', { p, face: F.face, r: 110, life: 0.36 });
    psgPetalsAt(p[0], p[1], 12, -90, 380, 220, 5);
    psgWispAt(p[0], p[1], -90, 3, 90, 0.45);
  },
  // o sopro da flor: a flor nasce na palma diante da boca e as pétalas voam de perto no rosto do rival
  psgBlowFx(F, view) {
    const S = view && view.S, p = S ? [S.head[0] + F.face * 22, S.head[1] + 8] : [F.x + F.face * 20, F.y - 160];
    Effects.spawn('psgBloom', { p, r: 26, n: 5, life: 0.4 });
    psgPetalsAt(p[0], p[1], 12, F.face > 0 ? 0 : 180, 420, 50, 5);
    psgWispAt(p[0], p[1], F.face > 0 ? 0 : 180, 3, 90, 0.4);
  },
  // a roda baixa no apoio: o pé de trás risca um círculo no telhado
  psgPivotFx(F) {
    Effects.spawn('ring', { p: [F.x, -4], r0: 20, r1: 110, w: 4, squash: 0.22, color: PSG_SILK_RGB, life: 0.3 });
    psgPetalsAt(F.x, -6, 5, -90, 140, 160, 4);
  },
  // o coice entre os véus: os dois tecidos abertos para os lados e o estalo do calcanhar
  psgBuckFx(F, view) {
    const S = view && view.S, h = S ? S.hip.slice() : [F.x, F.y - 80];
    psgArcAt(h[0], h[1] - 30, F.face, 70, -150, -30, 12, 0.26);
    psgArcAt(h[0], h[1] - 30, -F.face, 70, -150, -30, 12, 0.26);
    const p = psgFootOf(view, false);
    psgPetalsAt(p[0], p[1], 6, F.face > 0 ? 0 : 180, 260, 70, 4.5);
    Camera.shake(4, 0.12);
  },
  // a meia-volta de calcanhar (o fim das Três Valsas)
  psgHeelFx(F, view) {
    const p = psgFootOf(view, false);
    Effects.spawn('ring', { p: [F.x, F.y - 80], r0: 30, r1: 100, w: 3, squash: 0.35, color: PSG_SILK_RGB, life: 0.24 });
    psgPetalsAt(p[0], p[1], 5, F.face > 0 ? -20 : -160, 260, 80, 4.5);
  },
  // a chicotada baixa do véu (o fim das Flores no Piso): o tecido estala rente ao telhado e as flores levantam do piso
  psgLowWhipFx(F, view) {
    const h = psgHandOf(view, true);
    psgArcAt(h[0], h[1] - 20, F.face, 90, -50, 70, 12, 0.26);
    psgPetalsAt(F.x + F.face * 100, -6, 10, -90, 260, 140, 4.5);
    Effects.spawn('ring', { p: [F.x + F.face * 110, -4], r0: 10, r1: 100, w: 4, squash: 0.25, color: PSG_SCENT_RGB, life: 0.26 });
    Camera.shake(4, 0.12);
  },
  // a tesoura rente ao piso: dois crescentes que se cruzam sobre os tornozelos e o pó de pétalas
  psgScissorFx(F) {
    const x = F.x + F.face * 90;
    psgArcAt(x, -30, F.face, 52, -60, 40, 10, 0.24);
    psgArcAt(x, -30, -F.face, 52, -40, 60, 10, 0.24, PSG_PLUM_RGB);
    psgPetalsAt(x, -6, 8, -90, 200, 160, 4.5);
    Effects.spawn('ring', { p: [x, -4], r0: 10, r1: 90, w: 4, squash: 0.25, color: PSG_SCENT_RGB, life: 0.24 });
    Camera.shake(3, 0.1);
  },
});
