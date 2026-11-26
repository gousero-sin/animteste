// Monge do Gelo (versão final): as peças dos dez combos fluidos. Cada combo tem a sua marca de pátio:
//   LC  Três Pazadas          três arcos de neve, esquerda, direita, esquerda, e o despejo
//   LCF Caminho Limpo         a onda de neve na frente da lâmina, como limpa-neve, e o despejo contra a frente
//   LCD Telha Virada          os riscos nos tornozelos, a pazada que levanta e a lâmina chata por cima
//   LCU Neve do Telhado       tum, tum no chão e a placa que despenca do alto da tela
//   LCB Pedra que Faz Curva   a meia-lua polida no chão por onde o rival desliza
//   KC  Canga do Aguadeiro    a pá atravessada na nuca, os chutes balançando
//   KCF Trenó                 o jorro de neve atrás do trenó e o risco duplo no chão
//   KCD Pingente que Cai      o calcanhar desce como pingente; os pingentes do gorro tilintam
//   KCU Equilíbrio no Cabo    a lâmina fincada, o velho de cócoras no T e o pisão duplo
//   KCB Hélice de Neve        a espiral de neve que sai da lâmina girando
'use strict';

Object.assign(MVFX_SFX, {
  mglPlowFx: ['mglGlide', 0.6], mglSledFx: ['mglGlide', 0.8], mglSlideFx: ['mglGlide', 0.5], mglYokeFx: ['mglTok', 0.5], mglPropFx: ['mglGlide', 0.6],
  mglPerchFx: ['mglTok', 0.6], mglPlantFx: ['mglPack', 0.7], mglThumpFx: ['mglKnock', 0.6], mglSlabFx: ['mglCrunch', 0.7], mglCurveFx: ['mglGlide', 0.6],
  mglTinkleFx: ['mglTinkle', 0.9], mglIcicleFx: ['mglCrack', 0.5],
});

// a onda de neve na frente da lâmina (Caminho Limpo e Trenó): crista que rola, com torrões soltos
FXD.mglWave = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face || 1, H = (e.h || 34) * (1 - k * 0.3), W = e.w || 60;
    ctx.globalAlpha = 1 - k;
    const pts = [[x - f * 6, -1]];
    for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([x + f * u * W, -1 - Math.sin(Math.PI * Math.min(1, u * 1.2)) * H * (1 - u * 0.35)]); }
    pts.push([x + f * W, -1]);
    mglFill(ctx, pts, 'rgba(242,248,252,0.92)', 'rgba(70,110,140,0.8)', 1.4);
    ctx.strokeStyle = 'rgba(159,230,255,0.9)'; ctx.lineWidth = 1.4; poly(ctx, pts.slice(2, 7).map(p => [p[0], p[1] + 4])); ctx.stroke();
    const rr = rng(e.seed);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = '#f2f8fc'; circle(ctx, x + f * (W * 0.4 + rr() * W * 0.8), y - H * (0.6 + rr()) - k * 20, 2 + rr() * 3); ctx.fill(); }
  },
};
// a espiral de neve da Hélice: a fita que sai da ponta da lâmina girando e abre para cima
FXD.mglSpiral = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = (e.r || 70) * (0.6 + k * 0.8), turns = 1.6;
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (const [w, col] of [[9, 'rgba(70,110,140,0.55)'], [6, 'rgba(242,248,252,0.95)'], [1.6, 'rgba(159,230,255,0.95)']]) {
      ctx.strokeStyle = col; ctx.lineWidth = w * (1 - k * 0.5); ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const u = i / 24, a = e.a0 + u * turns * TAU * (e.dir || 1) + age * 14, r = R * (0.3 + u * 0.7);
        const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.35 - u * 90 * (0.4 + k);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  },
};
// a meia-lua polida no chão (Pedra que Faz Curva)
FXD.mglCurve = {
  layer: 'back', life: 1.2,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, age / 0.35));
    ctx.globalAlpha = (1 - k) * 0.9;
    ctx.save(); ctx.translate(e.x, -2); ctx.scale(1, 0.2);
    ctx.lineCap = 'round';
    for (const [w, col] of [[12, 'rgba(190,230,248,0.8)'], [3, 'rgba(255,255,255,0.95)']]) {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
      ctx.arc(0, 0, e.r || 120, e.face > 0 ? Math.PI : 0, (e.face > 0 ? Math.PI : 0) - e.face * Math.PI * grow, e.face > 0); ctx.stroke();
    }
    ctx.restore();
  },
};
// o pingente fantasma que desce com o calcanhar (Pingente que Cai)
FXD.mglIcicle = {
  layer: 'front', life: 0.28,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), L = 120 * (1 - k * 0.5);
    ctx.globalAlpha = (1 - k) * 0.85;
    mglFill(ctx, [[x - 9, y - L], [x + 9, y - L], [x, y + 8]], 'rgba(159,230,255,0.75)', '#2a4a66', 1.4);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.4; poly(ctx, [[x - 3, y - L + 6], [x - 1, y - 6]]); ctx.stroke();
    ctx.strokeStyle = 'rgba(234,246,255,0.6)'; ctx.lineWidth = 2;
    for (const dx of [-14, 14]) poly(ctx, [[x + dx, y - L - 30], [x + dx * 0.6, y - L * 0.4]]), ctx.stroke();
  },
};
// o risco duplo do trenó
FXD.mglRails = {
  layer: 'back', life: 1,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.globalAlpha = (1 - k) * 0.8; ctx.fillStyle = 'rgba(214,236,246,0.8)';
    for (const y of [-2, -6]) ctx.fillRect(Math.min(e.x0, e.x1), y, Math.abs(e.x1 - e.x0), 2);
  },
};

// por quadro, durante os combos (chamado de 'frame.ice')
function mglComboFrame(F, view) {
  if (F.st !== 'attack' || !view || !view.S) return;
  const S = view.S, tip = S.tip || S.hF, t = F.mf;
  switch (F.mv) {
    case 'LCF':
      if (t > 2 && t < 24 && t % 2 === 0) { Effects.spawn('mglWave', { p: [tip[0], -1], face: F.face, w: 54, h: 30, life: 0.12 }); mglFlakes(tip[0] + F.face * 30, -20, 2, { dir: F.face > 0 ? -60 : -120, spread: 40, speed: 360, size: 3 }); }
      break;
    case 'KCF':
      if (t > 2 && t < 26 && t % 2 === 0) {
        mglFlakes(F.x - F.face * 30, -8, 3, { dir: F.face > 0 ? -150 : -30, spread: 40, speed: 420, size: 3.4 });
        Effects.spawn('mglWave', { p: [tip[0], -1], face: F.face, w: 40, h: 22, life: 0.1 });
        if (t % 6 === 0) Effects.spawn('mglRails', { x0: F.x - F.face * 60, x1: F.x + F.face * 10, life: 0.9 });
      }
      break;
    case 'KCB':
      if (t > 6 && t < 26 && t % 4 === 0) Effects.spawn('mglSpiral', { follow: () => (view.S.tip || view.S.hF).slice(), r: 60, a0: t * 0.7, dir: F.face, life: 0.36 });
      break;
    case 'KCU':
      if (t > 12 && t < 30 && t % 5 === 0 && S.butt) mglFlakes(S.butt[0], S.butt[1], 2, { dir: -90, spread: 160, speed: 80, size: 2.6, life: 0.6 });
      break;
    default: break;
  }
}

Object.assign(FXP.moves, {
  // Caminho Limpo: corre curvado com a lâmina rente
  mglPlowFx(F, view) { const p = mglTipOf(view); Effects.spawn('mglWave', { p: [p[0], -1], face: F.face, w: 60, h: 34, life: 0.18 }); mglDust(F.x - F.face * 30, -4, 4, 260, F.face > 0 ? 180 : 0, 40); },
  // Trenó: senta na lâmina e desce o chão
  mglSledFx(F) { mglDust(F.x, -4, 6, 300, F.face > 0 ? 180 : 0, 50); Effects.spawn('mglRails', { x0: F.x - F.face * 40, x1: F.x + F.face * 20, life: 1 }); },
  mglSlideFx(F) { mglDust(F.x - F.face * 20, -4, 4, 240, F.face > 0 ? 180 : 0, 40); Effects.spawn('mglLine', { x0: F.x - F.face * 20, x1: F.x + F.face * 50, life: 0.8 }); },
  // Canga: a pá atravessada na nuca, a neve que cai do cabo
  mglYokeFx(F, view) { const p = view.S.neck.slice(); mglFlakes(p[0], p[1], 8, { dir: 90, spread: 160, speed: 120, size: 3, life: 0.6 }); },
  // Hélice: a pá na horizontal acima da cabeça começa a girar
  mglPropFx(F, view) { Effects.spawn('mglSpiral', { follow: () => (view.S.tip || view.S.hF).slice(), r: 80, a0: 0, dir: F.face, life: 0.5 }); },
  // Equilíbrio no Cabo: a lâmina finca, o velho sobe no T
  mglPlantFx(F, view) {
    const p = mglTipOf(view);
    Effects.spawn('ring', { p: [p[0], -2], r0: 8, r1: 70, w: 4, squash: 0.25, color: '242,248,252', life: 0.28 });
    mglFlakes(p[0], -6, 10, { dir: -90, spread: 120, speed: 360, size: 3.6 }); Decals.crack(p[0], 30, 4, 0);
  },
  mglPerchFx(F, view) {
    const p = view.S.butt ? view.S.butt.slice() : view.S.hF.slice();
    Effects.spawn('ring', { p, r0: 40, r1: 6, w: 2, color: '159,230,255', life: 0.2 });
    if (typeof Kairos !== 'undefined') Kairos.shot({ dur: 0.5, zoom: [[0, 0], [0.15, 0.06], [0.5, 0]] });
  },
  // Neve do Telhado: tum, tum
  mglThumpFx(F, view) {
    const p = mglTipOf(view);
    Effects.spawn('ring', { p: [p[0], -2], r0: 6, r1: 90, w: 5, squash: 0.22, color: '242,248,252', life: 0.25 });
    mglDust(p[0], -4, 5, 260); Camera.shake(5, 0.15);
  },
  // a lâmina chata por cima (Telha Virada, Hélice): a neve estoura do chão
  mglSlabFx(F) {
    const x = F.x + F.face * 80;
    Effects.spawn('mglPuff', { p: [x, -30], r: 70, n: 8, life: 0.55 });
    mglFlakes(x, -20, 16, { dir: -90, spread: 150, speed: 520, size: 4 });
  },
  // Pedra que Faz Curva: a meia-lua polida
  mglCurveFx(F) { Effects.spawn('mglCurve', { x: F.x + F.face * 40, r: 110, face: F.face, life: 1.2 }); },
  // Pingente que Cai: os pingentes do gorro tilintam e o calcanhar desce reto
  mglTinkleFx(F, view) {
    const h = mglHeadOf(F, view);
    for (let i = 0; i < 4; i++) Effects.spawn('ring', { p: [h[0] + (i - 1.5) * 10, h[1] - 14], r0: 2, r1: 12, w: 1.2, color: '234,250,255', life: 0.2 });
    if (view.extra) for (const r of view.extra.pingentes) r.kick(h[0], h[1], 0, -300, 60);
  },
  mglIcicleFx(F, view) { Effects.spawn('mglIcicle', { follow: () => (view.S.fB || view.S.fF).slice(), life: 0.28 }); },
});
