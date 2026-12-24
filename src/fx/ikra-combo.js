// Ikra: efeitos dos combos e das cordas (só apresentação). O leque de lascas que sai da palma, a explosão de vidro no fim
// da corda de socos, o calcanhar-cometa que deixa um rastro de luz, o machado de luar que desce em arco, o salto mortal que
// risca uma meia-lua inteira e a ponte de mercúrio do salto por cima do rival.
'use strict';

// o leque: quatro fios de luz que abrem da palma com uma lasca na ponta de cada um
FXD.ikrFan = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, u = Ease.o(Math.min(1, k * 2.6)), f = e.face;
    ctx.save(); ctx.globalAlpha *= 1 - k * k; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const a = (-24 + i * 16) * DEG, L = 230 * u, x1 = e.p[0] + Math.cos(a) * L * f, y1 = e.p[1] + Math.sin(a) * L;
      const x0 = e.p[0] + Math.cos(a) * L * 0.25 * f, y0 = e.p[1] + Math.sin(a) * L * 0.25;
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(${IKR_MOON_RGB},0.6)`; ctx.lineWidth = 6; poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke();
      ctx.strokeStyle = 'rgba(240,250,255,0.9)'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.translate(x1, y1); ctx.rotate(f > 0 ? a : Math.PI - a);
      ikrDFill(ctx, [[-10, -2.6], [12, 0], [-6, 3.6]], '#e6f2ff', IKR_INK, 1.2);
      ctx.restore();
    }
    ctx.restore();
  },
};
// o rastro do cometa: guarda as posições do pé e desenha uma cauda que afina
FXD.ikrComet = {
  layer: 'front', life: 0.34,
  draw(ctx, e, age, env) {
    const p = fxPos(e, env);
    e.pts = e.pts || [];
    if (age < e.life * 0.6 && (!e.pts.length || e.pts[e.pts.length - 1][0] !== p[0] || e.pts[e.pts.length - 1][1] !== p[1])) e.pts.push([p[0], p[1]]);
    if (e.pts.length > 14) e.pts.shift();
    if (e.pts.length < 2) return;
    const k = age / e.life, rb = ikrDRibbon(e.pts, 2, 26 * (1 - k * 0.6), 4);
    ctx.save(); ctx.globalAlpha *= 1 - k * k;
    ikrDFill(ctx, rb.outline, 'rgba(176,214,244,0.55)', null);
    ctx.globalCompositeOperation = 'lighter';
    ikrDFill(ctx, ikrDRibbon(e.pts, 1, 10 * (1 - k * 0.5)).outline, 'rgba(240,250,255,0.85)', null);
    const h = e.pts[e.pts.length - 1];
    ikrDGlow(ctx, h, 60, 0.8 * (1 - k));
    ikrDStar(ctx, h[0], h[1], 16 * (1 - k) + 4, 1 - k);
    ctx.restore();
  },
};
// a ponte de mercúrio do salto: a parábola de luz pontilhada entre a decolagem e o pouso
FXD.ikrVaultArc = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, u = Ease.o(Math.min(1, k * 3)), n = 18;
    ctx.save(); ctx.globalAlpha *= 1 - k; ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i <= n * u; i++) {
      const v = i / n, x = lerp(e.x0, e.x1, v), y = -60 - e.peak * 4 * v * (1 - v);
      ikrDStar(ctx, x, y, 3 + 3 * Math.sin(v * Math.PI), 0.8);
    }
    ctx.restore();
  },
};

Object.assign(FXP.moves, {
  // o salto mortal: a meia-lua inteira riscada pelo pé
  ikrFlipFx(F, view) {
    const S = view.S, c = ikrDMix(S.hip, S.neck, 0.2);
    ikrArcAt(c[0], c[1], F.face, 96, 120, -150, 22, 0.28);
    ikrStarsAt(S.fF[0], S.fF[1], 6, -90, 260, 6, 120);
    Effects.spawn('ikrRipple', { x: F.x, r: 70, life: 0.4 });
  },
  // o leque de lascas da palma
  ikrFanFx(F, view) {
    const h = view.S.hF.slice();
    Effects.spawn('ikrFan', { p: h, face: F.face, life: 0.3 });
    ikrGlassAt(h[0], h[1], 8, F.face > 0 ? -6 : 186, 640, 6, 50);
    Effects.spawn('ring', { p: h, r0: 6, r1: 70, w: 3, squash: 1.8, color: IKR_LIGHT_RGB, life: 0.2 });
  },
  // a explosão de vidro do fim da corda de socos: o espelho que ela empurra estoura na frente das mãos
  ikrBurstFx(F, view) {
    const S = view.S, p = ikrDMix(S.hF, S.hB, 0.3);
    Effects.spawn('ring', { p, r0: 10, r1: 130, w: 6, squash: 1.7, color: IKR_LIGHT_RGB, life: 0.26 });
    ikrGlassAt(p[0] + F.face * 20, p[1], 14, F.face > 0 ? -10 : 190, 720, 8, 90);
    Camera.shake(5, 0.18);
    if (ikrK4()) Kairos.wave(p[0], p[1], { amp: 18, r: 280, life: 0.3 });
  },
  // o calcanhar-cometa
  ikrCometFx(F, view) {
    Effects.spawn('ikrComet', { follow: () => view.S.fF, life: 0.34 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 8, alpha: 0.26 });
  },
  // o machado de luar: o arco que desce na frente dela
  ikrAxeFx(F, view) {
    const S = view.S;
    ikrArcAt(S.hip[0] + F.face * 10, S.hip[1] - 40, F.face, 110, -110, 70, 24, 0.26);
    ikrStarsAt(S.fF[0], S.fF[1], 5, 90, 260, 6, 90);
  },
  // a ponte de mercúrio sobre o rival
  ikrVaultFx(F) {
    const x0 = F.ikrVx0 !== undefined ? F.ikrVx0 : F.x, x1 = F.ikrVtx !== undefined ? F.ikrVtx : F.x + F.face * 200;
    Effects.spawn('ikrVaultArc', { x0, x1, peak: 60, life: 0.5 });
    Effects.spawn('ikrRipple', { x: x0, r: 60, life: 0.4 });
  },
});
