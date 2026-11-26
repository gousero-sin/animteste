// The Cosmos Upgrade — supremo do BlackHoly: PONTO SEM RETORNO. A auréola abre e vira um disco de acreção do tamanho do
// palco, deitado atrás dele; a luz do fundo entorta em anéis; o oponente é erguido e gira em volta do núcleo em espiral,
// cada volta mais perto e mais esticado (quatro danos). Quando cruza o anel tudo para: tela preta, só um anel de fótons e
// silêncio. Então o corpo dele abre de uma vez e cospe o oponente num jato. Só apresentação: o roteiro de posições e
// danos está em moves/holy-special.js (CINE.bhNoReturn).
'use strict';

const bhCineOn = M => M && M.cine && M.cine.id === 'bhNoReturn';
const bhCineF = env => env.M.cine.f + (env.alpha || 0);
const bhCineCore = (M, c) => {
  const views = typeof G !== 'undefined' ? G.views : null, v = views && views[c.a];
  return v && v.extra && v.extra.core ? v.extra.core : [M.fighters[c.a].x, M.fighters[c.a].y - 130];
};

// o disco gigante: metade de trás (atrás de todo mundo) e metade da frente (layer 'front'), com a lente do fundo
function bhCineDisk(ctx, p, R, t, heat, half, a) {
  ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round';
  const tilt = -0.12, a0 = half ? 0 : Math.PI, a1 = half ? Math.PI : TAU;
  for (let i = 0; i < 4; i++) {
    const r = R * (1 - i * 0.16);
    ctx.strokeStyle = BH_INK; ctx.lineWidth = R * 0.09 + 6; ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * 0.2, tilt, a0, a1); ctx.stroke();
    ctx.strokeStyle = `rgba(${i % 2 ? BH_EMBER_RGB : BH_GOLD_RGB},${0.55 + heat * 0.35})`; ctx.lineWidth = R * 0.06;
    ctx.setLineDash([R * 0.2, R * 0.08]); ctx.lineDashOffset = -t * R * (0.5 + i * 0.3);
    ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * 0.2, tilt, a0, a1); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}
FXD.bhXScene = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!bhCineOn(M)) { e.life = age; return; }
    const c = M.cine, f = bhCineF(env), p = bhCineCore(M, c);
    const open = clamp((f - 18) / 50, 0, 1), spit = clamp((f - 256) / 40, 0, 1), R = 120 + Ease.o(open) * 520 * (1 - spit * 0.6);
    if (open <= 0) return;
    // a lente: anéis de luz entortada no fundo, girando devagar
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const r = R * (0.5 + i * 0.35) + Math.sin(age * 1.4 + i) * 10;
      ctx.strokeStyle = `rgba(${BH_RIM_RGB},${0.12 * open * (1 - spit)})`; ctx.lineWidth = 18 - i * 4;
      ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * 0.92, age * 0.1 * (i % 2 ? -1 : 1), 0, TAU); ctx.stroke();
    }
    ctx.restore();
    bhCineDisk(ctx, p, R, age, open, false, open * (1 - spit));
  },
};
FXD.bhXFront = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!bhCineOn(M)) { e.life = age; return; }
    const c = M.cine, f = bhCineF(env), p = bhCineCore(M, c), D = M.fighters[1 - c.a];
    const open = clamp((f - 18) / 50, 0, 1), spit = clamp((f - 256) / 40, 0, 1), R = 120 + Ease.o(open) * 520 * (1 - spit * 0.6);
    if (open > 0) bhCineDisk(ctx, p, R, age, open, true, open * (1 - spit));
    // a vítima em espiral: rastro de brasa atrás dela e o corpo esticando na direção do núcleo
    if (f >= 60 && f < 256) {
      const dx = p[0] - D.x, dy = p[1] - (D.y - 100), d = Math.hypot(dx, dy) || 1, k = clamp((f - 60) / 168, 0, 1);
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.5 + k * 0.4;
      ctx.strokeStyle = BH_INK; ctx.lineWidth = 10 + k * 8; poly(ctx, [[D.x, D.y - 100], [D.x + dx / d * 60 * k, D.y - 100 + dy / d * 60 * k]]); ctx.stroke();
      ctx.strokeStyle = `rgb(${BH_EMBER_RGB})`; ctx.lineWidth = 3 + k * 4; poly(ctx, [[D.x, D.y - 100], [D.x + dx / d * 60 * k, D.y - 100 + dy / d * 60 * k]]); ctx.stroke();
    }
  },
};
// cruzou o anel: tela preta, um anel só de fótons em volta do núcleo
FXD.bhXBlack = {
  layer: 'screen', life: 0.42,
  draw(ctx, e, age) {
    const k = age / e.life, W = ctx.canvas.width, H = ctx.canvas.height, a = k < 0.1 ? k / 0.1 : k > 0.8 ? (1 - k) / 0.2 : 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = a;
    ctx.fillStyle = '#020104'; ctx.fillRect(0, 0, W, H);
    const r = Math.min(W, H) * (0.16 - k * 0.04);
    ctx.strokeStyle = BH_RIM; ctx.lineWidth = Math.max(2, H / 260); circle(ctx, W / 2, H / 2, r); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${BH_GOLD_RGB},0.4)`; ctx.lineWidth = H / 90; circle(ctx, W / 2, H / 2, r * 1.04); ctx.stroke();
  },
};

Object.assign(FXP.events, {
  // a Massa toda vira dano: o número aparece em cima de quem vai pagar; a cena nasce aqui
  bhXMass(e, G) {
    const D = G.M.fighters[e.target];
    Effects.spawn('bhXScene', { life: 6 });
    Effects.spawn('bhXFront', { life: 6 });
    if (e.extra > 0) Effects.spawn('bhTag', { p: [D.x, D.y - 260], text: `A MASSA TODA: ${e.extra}`, color: '#ffd27a', size: 34, life: 1.6 });
  },
});

Object.assign(Supreme.extra, {
  // a auréola abre: o ar para, a música cai
  bhXOpen(e, G, A, D, av) {
    if (typeof Music !== 'undefined') Music.duck(0.15, 0.6);
    Sound.sfx('bhXOpen', 1);
    if (bhK4()) { Kairos.grade({ sat: 0.55, tint: [1.08, 0.94, 0.86], contrast: 1.15 }, 2.2, 0.9); Kairos.ramp(0.7, 0.4); }
    if (av && av.extra) { av.extra.pulse = 1; av.extra.scatter = 1; }
  },
  bhXHalo(e, G, A, D, av) { Sound.sfx('bhHalo', 1); const p = av && av.extra ? av.extra.haloC.slice() : [A.x, A.y - 200]; Effects.spawn('ring', { p, r0: 30, r1: 600, w: 10, color: BH_GOLD_RGB, life: 0.8 }); },
  // a luz entorta: a tela inteira afunda para o núcleo
  bhXBend(e, G, A, D, av) {
    const p = av && av.extra ? av.extra.core.slice() : [A.x, A.y - 130];
    Effects.spawn('bhInfall', { p, r: 420, n: 30, life: 0.8 });
    if (bhK4()) { Kairos.wave(p[0], p[1], { amp: -36, r: 1000, life: 0.8 }); Kairos.chroma(0.5, 0.6); }
  },
  bhXLift(e, G, A, D) {
    bhDust(D.x, 14, 300); bhSwirl(A.x, -40, 24, 520, { life: 1.4, pull: 1.4, flat: 0.3 });
    if (bhK4()) Kairos.shot({ dur: 1.6, zoom: [[0, 0], [1.6, -0.08]], dutch: [[0, 0], [1.6, 3]] }, { dir: A.face });
    Camera.shake(5, 1.2);
  },
  // cada volta: o estalo da maré (o dano vem do roteiro, com fx bhSpiral)
  bhXSpiral(e, G, A, D) { Sound.sfx('bhXSpiral', 0.9); Effects.spawn('bhInfall', { p: [D.x, D.y - 100], r: 120, n: 10, life: 0.25 }); },
  // cruzou o anel: tudo para
  bhXCross(e, G) {
    Sound.sfx('bhXCross', 1);
    Effects.spawn('bhXBlack', { life: 0.42 });
    if (bhK4()) { Kairos.ramp(0.25, 0.4); Kairos.impactFrame(1, { ink: [2, 1, 4], paper: [255, 233, 196] }); }
    void G;
  },
  bhXSilence() { if (typeof Music !== 'undefined') Music.duck(0.02, 0.2); Sound.sfx('bhXSilence', 0.8); },
  // o corpo abre de uma vez e cospe
  bhXSpit(e, G, A, D, av) {
    Sound.sfx('bhXSpit', 1); Sound.sfx('boom', 0.9);
    const p = av && av.extra ? av.extra.core.slice() : [A.x, A.y - 130];
    ScreenFX.doFlash(0.5, '255,233,196');
    Effects.spawn('ring', { p, r0: 10, r1: 900, w: 16, color: BH_RIM_RGB, life: 0.6 });
    bhEmbers(p[0], p[1], 40, 1200);
    if (bhK4()) { Kairos.shot('final', { dir: A.face }); Kairos.chroma(0.9, 0.5); Kairos.bloom(0.9, 0.5); Kairos.light(p[0], p[1], [255, 233, 196], 900, 0.6, 1); }
    Camera.shake(24, 0.6);
    void D;
  },
  bhXGlow(e, G, A, D) { Effects.spawn('bhGroundRing', { x: D.x, r1: 600, w: 14, gold: true, life: 0.9 }); bhDust(D.x, 24, 800); Decals.crack(D.x, 160, 12, 8); Decals.scorch(D.x, 140, '40,20,10', 0.5); },
  bhXSettle(e, G, A) { if (typeof Music !== 'undefined') Music.duck(1, 1.2); if (bhK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8); bhSwirl(A.x, -60, 8, 160, { life: 0.8 }); },
});
