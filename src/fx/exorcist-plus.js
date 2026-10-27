// Efeitos dos golpes por direção, do combo fluido e das sequências do Monge Exorcista: o passo do
// peregrino (anel dourado sob os pés), o rastro das argolas, o selo de luz que se abre no chão onde o
// bastão finca ou o oponente é cravado, o carimbo do talismã na mão e o salto com vara.
'use strict';

Object.assign(MVFX_SFX, {
  sutraStep: ['jingle', 0.45], holyTrail: ['jingle', 0.7], earthSeal: ['sealBell', 0.7],
  sealStamp: ['paper', 1], poleVault: ['whoosh', 0.8], lotusGlow: ['sealBell', 0.45],
});

// círculo de selo: dois anéis com marcas de sutra girando e um octógono inscrito; achatado no chão
// (squash pequeno) ou de pé diante da mão
FXD.sealCircle = {
  life: 0.6,
  draw(ctx, e, age) {
    const [x, y] = e.p, k = age / e.life, sq = e.squash || 1;
    const r = e.r * (0.35 + 0.65 * Ease.o2(Math.min(1, k * 2.5)));
    const a = (1 - k) * Math.min(1, k * 10);
    const tall = Math.max(sq, 0.4);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.max(0, a);
    ctx.strokeStyle = `rgba(${HOLY_RGB},0.9)`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * sq, 0, 0, TAU); ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.8, r * 0.8 * sq, 0, 0, TAU); ctx.stroke();
    // octógono inscrito, girando devagar
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) {
      const t = i * TAU / 8 + age * 0.9 * (e.spin || 1);
      const px = x + Math.cos(t) * r * 0.72, py = y + Math.sin(t) * r * 0.72 * sq;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    // marcas de sutra entre os dois anéis
    ctx.fillStyle = 'rgba(255,235,170,0.95)';
    for (let i = 0; i < 12; i++) {
      const t = -age * 1.8 * (e.spin || 1) + i * TAU / 12;
      const px = x + Math.cos(t) * r * 0.9, py = y + Math.sin(t) * r * 0.9 * sq;
      ctx.fillRect(px - 1.5, py - 4 * tall, 3, 8 * tall);
    }
    ctx.restore();
  },
};

Object.assign(FXP.moves, {
  // passo do peregrino: anel dourado e poeira sob os pés, um papel solto
  sutraStep(F, view) {
    const S = view.S, x = (S.fF[0] + S.fB[0]) / 2, y = Math.max(S.fF[1], S.fB[1]) + 2;
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 96, squash: 0.24, w: 4, color: HOLY_RGB, life: 0.3, alpha: 0.85 });
    if (y > -12) Particles.burst(PT.DUST, x, y - 4, 6, { dir: -90, spread: 160, speed: 220, size: 10, life: 0.45, alpha: 0.26, grow: 1.4, drag: 3.5, rgb: DUST_RGB });
    paperScraps(x, y - 8, 1, -90, 120, 220);
  },
  // rastro das argolas: clarão na cabeça do bastão e faíscas douradas na direção do golpe
  holyTrail(F, view) {
    const tip = view.S.tip || view.S.hF;
    holyGlow(tip[0], tip[1], 64, 0.24);
    sparks(tip[0], tip[1], 5, [255, 236, 170], F.face, 360, 160);
  },
  // selo no chão: o círculo se abre rente ao chão sob o golpe, com um clarão e poeira
  earthSeal(F, view) {
    // a ponta do bastão que estiver mais baixa (argolas no martelo, ponteira quando finca)
    const S = view.S, low = [S.tip, S.butt].filter(Boolean).sort((a, b) => b[1] - a[1])[0];
    const x = low && low[1] > -60 ? low[0] : F.x + F.face * 80;
    Effects.spawn('sealCircle', { p: [x, -3], r: 150, squash: 0.2, life: 0.75, layer: 'back' });
    holyGlow(x, -30, 120, 0.3);
    Particles.burst(PT.DUST, x, -4, 10, { dir: -90, spread: 170, speed: 360, size: 12, life: 0.5, alpha: 0.3, grow: 1.6, drag: 3, rgb: DUST_RGB });
    paperScraps(x, -8, 5, -90, 120, 460);
    Decals.crack(x, 30, 3, 0);
    Camera.shake(8, 0.3);
  },
  // tapa do talismã: o selo aparece de pé diante da mão e o papel se desfaz em pedaços
  sealStamp(F, view) {
    const h = view.S.hB || view.S.hF;
    Effects.spawn('sealCircle', { p: [h[0] + F.face * 14, h[1]], r: 74, squash: 1, life: 0.5, spin: F.face });
    holyGlow(h[0], h[1], 120, 0.3);
    paperScraps(h[0], h[1], 8, F.face > 0 ? -20 : 200, 160, 520);
  },
  // salto com vara: a ponteira bate no chão e levanta poeira dourada
  poleVault(F, view) {
    const S = view.S, b = S.butt || S.hF;
    Effects.spawn('ring', { p: [b[0], -4], r0: 8, r1: 90, squash: 0.2, w: 4, color: HOLY_RGB, life: 0.28 });
    Particles.burst(PT.DUST, b[0], -4, 8, { dir: -90, spread: 150, speed: 260, size: 11, life: 0.45, alpha: 0.28, grow: 1.5, drag: 3, rgb: DUST_RGB });
  },
  // lótus no ar: um instante de oração com o círculo de pé atrás do monge
  lotusGlow(F, view) {
    const S = view.S, x = S.hip[0], y = S.hip[1] - 40;
    Effects.spawn('sealCircle', { p: [x, y], r: 110, squash: 1, life: 0.45, spin: -F.face, layer: 'back' });
    holyGlow(x, y, 140, 0.35);
  },
});
