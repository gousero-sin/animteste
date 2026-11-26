// The Ocean Dawn — Koi, a Carpa que Sobe a Cachoeira: efeitos dos combos fluidos. Cada combo é uma cena de rio, e a
// imagem de cada um vem dela: as carpas que avançam na frente (Cardume) e a que atravessa o braço (Três Braçadas), a
// barriga que escorrega no lodo (Lodo do Fundo), o jato que sobe (Salto da Queda-d'Água), o círculo de duas cores que
// fecha e estoura (Duas Cores), o leque de respingo de cada rabanada (Rabanadas), a corrente que vem de frente e rompe
// (Rio Acima), o fundo que racha (Pedra do Fundo) e as escamas de luz (Escama por Escama). Peças em fx/koi.js.
'use strict';

Object.assign(MVFX_SFX, {
  koiCarpCall: ['koiCarp', 0.6], koiCarpThrough: ['koiCarp', 0.8], koiCarpDart: ['koiCarp', 0.35], koiTailSlapFx: ['koiTail', 0.7], koiSlideFx: ['koiSweep', 0.6],
  koiJetColumn: ['koiClimb', 0.7], koiFlipFx: ['koiSplash', 0.4], koiRingFx: ['koiCarp', 0.7], koiRingBurst: ['koiHeavy', 0.6], koiFanFx: ['koiSplash', 0.35],
  koiCurrentFx: ['koiRush', 0.4], koiCurrentBreak: ['koiHeavy', 0.6], koiStampFx: ['koiSlap', 0.5], koiPushOffFx: ['koiSplash', 0.6],
});

const koiFoeOfF = F => (typeof G !== 'undefined' && G.M ? G.M.fighters[1 - F.slot] : null);
const koiFoePos = F => { const O = koiFoeOfF(F); return O ? [O.x, O.y - 100] : [F.x + F.face * 120, F.y - 100]; };

// o círculo de duas cores: a carpa clara e a escura fecham uma volta em volta do rival (segue o rival)
FXD.koiRing = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const M = typeof G !== 'undefined' && G.M ? G.M : null, O = M ? M.fighters[e.target] : null;
    const cx = O ? O.x : e.x, cy = O ? O.y - 100 : e.y, k = age / e.life, close = Ease.o(Math.min(1, k * 2.4));
    const R = (e.r || 100) * (1 - (e.burst ? 0 : 0.15 * k)), turn = age * 9;
    ctx.save(); ctx.lineCap = 'round';
    for (let c = 0; c < 2; c++) {
      const a0 = turn + c * Math.PI, a1 = a0 + Math.PI * close;
      ctx.globalAlpha = 1 - k * k;
      ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.55, 0, a0, a1);
      ctx.strokeStyle = c ? 'rgba(13,42,60,0.85)' : 'rgba(236,248,252,0.9)'; ctx.lineWidth = 12; ctx.stroke();
      ctx.strokeStyle = c ? `rgba(${KOI_GOLD_RGB},0.6)` : `rgba(${KOI_RED_RGB},0.7)`; ctx.lineWidth = 3; ctx.stroke();
      const hx = cx + Math.cos(a1) * R, hy = cy + Math.sin(a1) * R * 0.55;
      koiCarpShape(ctx, hx, hy, Math.sin(a1) > 0 ? -1 : 1, 1.2, c === 0, 1, age * 60);
    }
    ctx.restore();
  },
};
// a corrente que vem de frente: linhas d'água correndo contra o Koi (Rio Acima)
FXD.koiCurrent = {
  layer: 'back', life: 0.9,
  draw(ctx, e, age) {
    const M = typeof G !== 'undefined' && G.M ? G.M : null, F = M ? M.fighters[e.slot] : null;
    const x = F ? F.x : e.x, f = F ? F.face : e.face || 1, k = age / e.life, rr = rng(e.seed);
    ctx.globalAlpha = Math.min(1, (1 - k) * 2) * 0.85; ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const y = -30 - rr() * 230, sp = 900 + rr() * 500, L = 60 + rr() * 90, ph = rr() * 400;
      // vem da frente dele em direção a ele (corre para trás)
      const d = ((ph + age * sp) % 520), x0 = x + f * (440 - d), x1 = x0 + f * L;
      ctx.strokeStyle = i % 3 ? `rgba(${KOI_WATER_RGB},0.7)` : 'rgba(255,255,255,0.85)'; ctx.lineWidth = i % 3 ? 4 : 2;
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo((x0 + x1) / 2, y - 6, x1, y + Math.sin(i + age * 20) * 4); ctx.stroke();
    }
  },
};
// leque de respingo (cada rabanada)
FXD.koiFan = {
  layer: 'front', life: 0.28,
  draw(ctx, e, age) {
    const k = age / e.life, n = 9, R = 40 + 110 * Ease.o(k), f = e.face || 1;
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = (e.a0 + (e.a1 - e.a0) * i / (n - 1)) * DEG, x = e.x + Math.cos(a) * R * f, y = e.y + Math.sin(a) * R;
      ctx.strokeStyle = `rgba(${KOI_WATER_RGB},0.8)`; ctx.lineWidth = 5 * (1 - k);
      poly(ctx, [[e.x + Math.cos(a) * R * 0.5 * f, e.y + Math.sin(a) * R * 0.5], [x, y]]); ctx.stroke();
      ctx.fillStyle = 'rgba(240,250,255,0.95)'; circle(ctx, x, y, 3.4 * (1 - k * 0.5)); ctx.fill();
    }
  },
};

Object.assign(FXP.moves, {
  // três braçadas: a carpa clara vem ao braço
  koiCarpCall(F, view) {
    const h = koiHandOf(view);
    Effects.spawn('koiGhostCarp', { a: [h[0] - F.face * 120, h[1] - 60], b: [h[0] - F.face * 10, h[1] - 10], light: true, arc: 40, s: 1.2, life: 0.22 });
  },
  // ...e atravessa o braço na última, levando a água até o rival
  koiCarpThrough(F, view) {
    const h = koiHandOf(view), p = koiFoePos(F);
    Effects.spawn('koiGhostCarp', { a: [h[0] - F.face * 30, h[1]], b: [p[0] + F.face * 140, p[1] - 40], light: true, arc: 30, s: 1.6, life: 0.3 });
    Effects.spawn('koiArc', { p: [h[0], h[1] + 10], r: 110, face: F.face, a0: -40, a1: 40, w: 24, life: 0.24 });
    if (view.extra) view.extra.carps.kick(h[0], h[1], 500);
  },
  // cardume: uma carpa dispara na frente a cada toque, alternando a clara e a escura
  koiCarpDart(F, view) {
    const h = koiHandOf(view), p = koiFoePos(F), light = (F.mf % 10) < 5;
    Effects.spawn('koiGhostCarp', { a: [h[0] - F.face * 20, h[1] + (light ? -20 : 20)], b: [p[0] + F.face * 50, p[1] + (light ? -30 : 30)], light, arc: 18, s: 1.15, life: 0.18 });
    koiDrops(p[0], p[1], 4, { dir: F.face > 0 ? -30 : -150, spread: 60, speed: 300, size: 3 });
  },
  koiSchoolFx(F, view) {
    const c = view.S.neck;
    for (let i = 0; i < 2; i++) Effects.spawn('koiGhostCarp', { a: [c[0] - F.face * 60, c[1] + 20 + i * 40], b: [c[0] + F.face * 110, c[1] + i * 30], light: i === 0, arc: 26, s: 1.1, life: 0.26 });
  },
  // a rabanada: o corpo gira e a cauda bate (leque largo de água e o rastro do giro)
  koiTailSlapFx(F, view) {
    const h = view.S.hip;
    Effects.spawn('koiArc', { p: [h[0], h[1] - 20], r: 130, face: F.face, a0: 160, a1: -40, w: 28, life: 0.28 });
    Effects.spawn('koiFan', { x: h[0] + F.face * 80, y: h[1] - 40, face: F.face, a0: -80, a1: 40, life: 0.3 });
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, F.face * 1100, -500);
    if (koiK4()) Kairos.gust(F.x, F.face * 700, 260);
  },
  // lodo do fundo: a barriga escorrega e levanta lodo e água
  koiSlideFx(F) {
    Particles.burst(PT.DUST, F.x, -4, 8, { dir: F.face > 0 ? 180 : 0, spread: 50, speed: 300, size: 15, life: 0.6, alpha: 0.38, grow: 1.5, drag: 3.2, rgb: [110, 104, 86] });
    koiDrops(F.x, -6, 9, { dir: F.face > 0 ? -150 : -30, spread: 50, speed: 380, size: 3.6 });
    Decals.skid(F.x, 90, F.face);
  },
  // salto da queda-d'água: o jato vertical que leva os dois
  koiJetColumn(F) { Effects.spawn('koiColumn', { x: F.x + F.face * 30, h: 560, w: 120, life: 0.75 }); Effects.spawn('koiRipple', { x: F.x, r1: 140, w: 7, rings: 3 }); },
  koiFlipFx(F, view) { const h = koiHeadOf(F, view); Effects.spawn('koiArc', { p: h, r: 70, face: F.face, a0: -180, a1: 180, w: 14, life: 0.26 }); koiDrops(h[0], h[1], 10, { speed: 300, spread: 360, size: 3.4 }); },
  // duas cores: o círculo fecha em volta do rival...
  koiRingFx(F) {
    const O = koiFoeOfF(F);
    if (O) Effects.spawn('koiRing', { target: O.slot, r: 104, life: 0.7 });
  },
  // ...e estoura
  koiRingBurst(F) {
    const p = koiFoePos(F);
    Effects.spawn('koiCrown', { p, r: 120, n: 14, spread: 360 });
    Effects.spawn('ring', { p, r0: 30, r1: 200, w: 7, color: KOI_WATER_RGB, life: 0.3 });
    Effects.spawn('ring', { p, r0: 20, r1: 150, w: 4, color: KOI_RED_RGB, life: 0.26 });
    if (koiK4()) { Kairos.wave(p[0], p[1], { amp: 22, r: 320, life: 0.32 }); Kairos.chroma(0.25, 0.16); }
  },
  koiFanFx(F, view) {
    const f = view.S.fF || view.S.hip;
    Effects.spawn('koiFan', { x: f[0], y: f[1], face: F.face * ((F.mf % 10) < 5 ? 1 : -1), a0: -70, a1: 50, life: 0.26 });
  },
  // rio acima: a corrente aparece vindo de frente e rompe no último chute
  koiCurrentFx(F) { Effects.spawn('koiCurrent', { slot: F.slot, x: F.x, face: F.face, life: 0.75 }); },
  koiCurrentBreak(F) {
    const p = koiFoePos(F);
    Effects.spawn('koiCrown', { p: [p[0] - F.face * 40, p[1]], r: 110, n: 13, dir: F.face > 0 ? 0 : 180, spread: 190 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.25, n: 12, alpha: 0.4 });
    if (koiK4()) { Kairos.impactFrame(2, { ink: [12, 30, 44], paper: [236, 248, 252] }); Kairos.shot('push', { dir: F.face }); }
    Camera.shake(9, 0.25);
  },
  // pedra do fundo: cada pisada racha o fundo; o salto de cima dele crava
  koiStampFx(F) { Effects.spawn('koiRipple', { x: F.x, r1: 90, w: 5, rings: 2 }); koiDrops(F.x, -10, 6, { speed: 280, size: 3 }); Camera.shake(4, 0.12); },
  koiPushOffFx(F) {
    Effects.spawn('koiCrown', { p: [F.x, -8], r: 100, n: 12, spread: 170 });
    Effects.spawn('koiRipple', { x: F.x, r1: 200, w: 8, rings: 3 });
    Decals.crack(F.x, 60, 6, 3);
    if (koiK4()) Kairos.wave(F.x, -10, { amp: 18, r: 260, life: 0.3 });
  },
});
