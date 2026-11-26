// The Cosmos Upgrade — BlackHoly: efeitos dos combos fluidos (os nove LC/KC de direção) e da troca de lado do LCB.
// Cada combo tem uma imagem só: o chão que dobra, a poeira que espirala, a roda de brasa, o ponto que some, a auréola
// que desce, a lente, a maré baixa, a coluna polar e a órbita. Peças e auxiliares em fx/holy.js.
'use strict';

Object.assign(MVFX_SFX, {
  bhFoldStep: ['bhHeavy', 0.3], bhFoldClose: ['bhHeavy', 0.7], bhStarCrash: ['bhHeavy', 0.8], bhWheelFx: ['bhHalo', 0.6], bhWheelDrop: ['bhFall', 0.7],
  bhShrinkFx: ['bhHorizonIn', 0.7], bhEmergeFx: ['bhHorizonOut', 0.7], bhHaloDrop: ['bhHalo', 0.6], bhHaloRing: ['bhHeavy', 0.7], bhLensBend: ['bhHorizonIn', 0.5],
  bhLensBreak: ['bhHeavy', 0.8], bhLowTideCrash: ['bhFall', 0.8], bhPolarColumn: ['bhJet', 0.6], bhPolarDrop: ['bhFall', 0.8], bhCaptureFx: ['bhSpag', 0.5], bhCoiceFx: ['bhHeavy', 0.8],
});

const bhFoeOf = F => (typeof G !== 'undefined' && G.M ? G.M.fighters[1 - F.slot] : null);
const bhFoePos = F => { const O = bhFoeOf(F); return O ? [O.x, O.y - 100] : [F.x + F.face * 120, F.y - 100]; };

// roda de brasa: a auréola de pé (Disco de Pé) ou deitada na cintura (Auréola Girante), presa a um ponto que anda
FXD.bhWheel = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age, env) {
    const k = age / e.life, p = fxPos(e, env), R = e.r || 90, a = age * (e.spin || 14);
    const fade = k < 0.15 ? k / 0.15 : k > 0.75 ? (1 - k) / 0.25 : 1;
    ctx.translate(p[0], p[1]);
    if (e.tilt) ctx.rotate(e.tilt);
    ctx.scale(e.flat ? 1 : 0.3, e.flat ? 0.22 : 1);
    ctx.globalAlpha = fade;
    ctx.lineWidth = 12; ctx.strokeStyle = BH_INK; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = `rgb(${BH_EMBER_RGB})`; circle(ctx, 0, 0, R); ctx.stroke();
    // os grãos que correm no anel
    for (let i = 0; i < 10; i++) {
      const b = a + i / 10 * TAU;
      ctx.fillStyle = i % 3 ? `rgb(${BH_GOLD_RGB})` : '#fff4dc';
      circle(ctx, Math.cos(b) * R, Math.sin(b) * R, 4 + (i % 2) * 2); ctx.fill();
    }
  },
};
// o ponto: ele encolhe até sumir num risco de luz (Volta pelo Lado Escuro)
FXD.bhPoint = {
  layer: 'front', life: 0.35,
  draw(ctx, e, age) {
    const k = age / e.life, grow = e.out ? Ease.o(k) : 1 - Ease.i2(k), R = 26 * grow + 2;
    ctx.globalAlpha = 1 - k * 0.5;
    ctx.fillStyle = BH_INK; circle(ctx, e.x, e.y, R); ctx.fill();
    ctx.strokeStyle = BH_RIM; ctx.lineWidth = 2.5; circle(ctx, e.x, e.y, R + 1.5); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${BH_GOLD_RGB},${1 - k})`; ctx.lineWidth = 2;
    poly(ctx, [[e.x - 90 * (1 - grow) - 10, e.y], [e.x + 90 * (1 - grow) + 10, e.y]]); ctx.stroke();
  },
};
// lente: dois arcos que dobram a imagem em volta do oponente (os "reflexos" do chute)
FXD.bhLensArc = {
  layer: 'front', life: 0.55,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = 110 * (1 - k * 0.25), br = e.broken ? Ease.o(k) : 0;
    ctx.globalAlpha = (1 - k) * 0.9;
    for (let s = -1; s <= 1; s += 2) {
      const a0 = s * 0.35 - 1.1, a1 = s * 0.35 + 1.1, off = s * br * 50;
      ctx.lineWidth = 8; ctx.strokeStyle = BH_INK; ctx.beginPath(); ctx.ellipse(x + off, y, R * 0.55, R, 0, a0 + (s < 0 ? Math.PI : 0), a1 + (s < 0 ? Math.PI : 0)); ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = BH_RIM; ctx.beginPath(); ctx.ellipse(x + off, y, R * 0.55, R, 0, a0 + (s < 0 ? Math.PI : 0), a1 + (s < 0 ? Math.PI : 0)); ctx.stroke();
    }
  },
};
// coluna do jato polar (Fora do Plano): uma faixa vertical que sobe do chão
FXD.bhColumn = {
  layer: 'back', life: 0.55,
  draw(ctx, e, age) {
    const k = age / e.life, w = 46 * (1 - k * 0.6), top = -560 * Ease.o(Math.min(1, k * 3));
    ctx.globalAlpha = (1 - k) * 0.8;
    ctx.fillStyle = BH_INK; ctx.fillRect(e.x - w * 0.5 - 4, top, w + 8, -top);
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(e.x - w, 0, e.x + w, 0);
    g.addColorStop(0, `rgba(${BH_EMBER_RGB},0)`); g.addColorStop(0.5, `rgba(${BH_RIM_RGB},0.8)`); g.addColorStop(1, `rgba(${BH_EMBER_RGB},0)`);
    ctx.fillStyle = g; ctx.fillRect(e.x - w, top, w * 2, -top);
  },
};

Object.assign(FXP.moves, {
  // passo que dobra o chão: a cada passo o chão encolhe sob o oponente
  bhFoldStep(F) {
    const O = bhFoeOf(F), x = O ? O.x : F.x + F.face * 110;
    Effects.spawn('bhGroundRing', { x, r0: 120, r1: 10, w: 5, inward: true, life: 0.28 });
    bhDust(F.x, 3, 160); Decals.skid(F.x, 40, F.face);
  },
  bhFoldClose(F, view) {
    const p = bhFoePos(F);
    bhSink(p[0], p[1], 1.3); Decals.crack(p[0], 50, 5, 2);
    if (bhK4()) Kairos.wave(p[0], p[1], { amp: -18, r: 300, life: 0.3 });
    Camera.shake(9, 0.24); void view;
  },
  // poeira de estrela
  bhDustRise(F, view) { const x = view.S.hF[0]; bhDust(x, 6, 220); Effects.spawn('bhGroundRing', { x, r1: 70, w: 4, life: 0.25 }); },
  bhDustSpiral(F) { const O = bhFoeOf(F), x = O ? O.x : F.x + F.face * 100; bhSwirl(x, -30, 10, 90, { flat: 0.3, spin: 9, life: 0.5 }); },
  bhStarCrash(F, view) {
    const p = bhHandOf(view);
    bhSink(p[0], p[1], 1.2); bhEmbers(p[0], p[1], 12, 520);
    Effects.spawn('bhGroundRing', { x: p[0], r1: 150, w: 7, gold: true });
    Camera.shake(9, 0.26);
  },
  // disco de pé: a roda presa ao peito dele, de pé
  bhWheelFx(F, view) { Effects.spawn('bhWheel', { follow: () => bhCoreOf(F, view), r: 110, spin: 16, life: 0.4 }); },
  bhWheelDrop(F, view) {
    const x = F.x + F.face * 60;
    Effects.spawn('bhGroundRing', { x, r0: 160, r1: 10, w: 7, inward: true, life: 0.35 }); bhDust(x, 10, 380);
    Camera.shake(10, 0.26); void view;
  },
  // volta pelo lado escuro
  bhShrinkFx(F, view) { const c = bhCoreOf(F, view); Effects.spawn('bhPoint', { x: c[0], y: c[1], life: 0.28 }); Effects.spawn('bhInfall', { p: c, r: 140, n: 14, life: 0.28 }); },
  bhEmergeFx(F, view) { const c = bhCoreOf(F, view); Effects.spawn('bhPoint', { x: c[0], y: c[1], out: true, life: 0.25 }); Effects.spawn('ring', { p: c, r0: 6, r1: 120, w: 4, color: BH_RIM_RGB, life: 0.2 }); },
  // auréola girante: o bambolê de brasa na cintura
  bhHaloDrop(F, view) {
    Effects.spawn('bhWheel', { follow: () => (view.S ? [view.S.hip[0], view.S.hip[1] - 14] : [F.x, F.y - 90]), r: 96, flat: true, spin: 18, life: 0.55 });
    if (view.extra) view.extra.scatter = Math.max(view.extra.scatter, 0.6);
  },
  bhHaloRing(F, view) {
    const p = view.S ? [view.S.hip[0] + F.face * 60, view.S.hip[1]] : [F.x + F.face * 60, F.y - 90];
    Effects.spawn('ring', { p, r0: 20, r1: 180, w: 6, color: BH_GOLD_RGB, life: 0.26 }); bhEmbers(p[0], p[1], 10, 560, F.face > 0 ? 0 : 180, 80);
    Camera.shake(8, 0.22);
  },
  // lente
  bhLensBend(F) { Effects.spawn('bhLensArc', { follow: () => bhFoePos(F), life: 0.5 }); },
  bhLensBreak(F) {
    const p = bhFoePos(F);
    Effects.spawn('bhLensArc', { p, broken: true, life: 0.3 }); Effects.spawn('ring', { p, r0: 20, r1: 200, w: 6, color: BH_RIM_RGB, life: 0.26 });
    if (bhK4()) { Kairos.chroma(0.4, 0.22); Kairos.wave(p[0], p[1], { amp: 16, r: 300, life: 0.3 }); }
    Camera.shake(9, 0.24);
  },
  // maré baixa
  bhLowTideCrash(F) {
    const O = bhFoeOf(F), x = O ? O.x : F.x + F.face * 90;
    bhSink(x, -20, 1.2); bhDust(x, 10, 400); Decals.crack(x, 60, 6, 3);
    if (bhK4()) Kairos.wave(x, -10, { amp: -20, r: 300, life: 0.32 });
    Camera.shake(11, 0.28);
  },
  // fora do plano
  bhPolarColumn(F) { Effects.spawn('bhColumn', { x: F.x + F.face * 30, life: 0.6 }); bhEmbers(F.x, -10, 10, 900, -90, 18); },
  bhPolarDrop(F) {
    Effects.spawn('bhGroundRing', { x: F.x, r0: 180, r1: 10, w: 8, inward: true, life: 0.4 }); bhDust(F.x, 12, 440); Decals.crack(F.x, 70, 7, 3);
    if (bhK4()) Kairos.shot('slam', { dir: F.face });
    Camera.shake(12, 0.3);
  },
  // órbita capturada
  bhCaptureFx(F, view) { const c = bhCoreOf(F, view); Effects.spawn('slash', { p: c, r: 130, face: F.face, a0: -30, a1: 330, color: BH_EMBER_RGB, life: 0.3 }); },
  bhCoiceFx(F, view) {
    const p = view.S && view.S.fB ? view.S.fB.slice() : [F.x - F.face * 80, F.y - 80];
    Effects.spawn('ring', { p, r0: 16, r1: 170, w: 6, color: BH_GOLD_RGB, life: 0.26 }); Effects.spawn('speedlines', { dir: -F.face, life: 0.22, n: 12, alpha: 0.4 });
    Camera.shake(9, 0.24);
  },
});

Object.assign(FXP.events, {
  // passou por dentro dele: um risco escuro liga onde ele estava a onde está agora
  bhDarkCross(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('bhPoint', { x: F.x, y: F.y - 120, out: true, life: 0.25 });
    Particles.burst(PT.SMOKE, F.x, -100, 6, { spread: 360, speed: 160, size: 26, life: 0.5, alpha: 0.5, grow: 1.4, drag: 3, rgb: [12, 10, 18], w: 40, h: 120 });
    const v = G.views[e.slot];
    if (v) { if (v.hist) v.hist.length = 0; v.Sprev = null; }
    Effects.spawn('bhPoint', { x: e.x0, y: F.y - 120, life: 0.2 });
  },
});
