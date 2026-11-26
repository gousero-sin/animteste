// The Ocean Dawn — Sargaça, a Floresta que Anda: efeitos dos combos fluidos. Cada combo é uma coisa que a floresta faz, e
// a imagem vem dela: as TRÊS FITAS da trança indo da mão dela ao tornozelo, à cintura e ao pulso do rival e apertando juntas;
// a CORRENTEZA que a leva deitada; as fitas que o erguem de cabeça para baixo (Jardim, Raiz); as BOLSAS grudadas nele
// (Flutuadores); a fita que COSTURA em volta do braço e o carretel girando (Costura); a cabeleira batendo de cima (Dossel);
// o manto em VELA (Vela de Folhas); a COLUNA de fitas para o alto (Em Direção à Luz); a REDE do manto em volta dele (Rede
// Viva). Peças e ajudas em fx/alga.js.
'use strict';

Object.assign(MVFX_SFX, {
  algBraidFx: ['algWrap', 0.5], algBraidPull: ['algTangle', 0.5], algBraidSqueeze: ['algHarvest', 0.6], algCurrentFx: ['algMat', 0.45],
  algGardenFx: ['algWrap', 0.6], algBladderStick: ['algFloat', 0.6], algClimbFx: ['algWrap', 0.35], algStakeFx: ['algHeavy', 0.8],
  algSewFx: ['algWhip', 0.5], algSpoolFx: ['algWrap', 0.6], algYankFx: ['algTangle', 0.7], algHairFx: ['algLeaf', 0.4],
  algSailFx: ['algLeaf', 0.6], algColumnFx: ['algXRise', 0.35], algNetFx: ['algWrap', 0.5], algNetRelFx: ['algHeavy', 0.7],
});

// fitas vivas da mão dela até pontos do corpo do rival: `spots` = regiões (0 pernas, 1 braços, 2 tronco); `tight` aperta
FXD.algThreads = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age, env) {
    const M = env && env.M;
    if (!M || typeof G === 'undefined' || !G.views) return;
    const F = M.fighters[e.slot], VF = G.views[e.slot], VD = G.views[1 - e.slot];
    if (!VF || !VF.S || !VD || !VD.S || !VD.S.kF) return;
    const k = age / e.life, h = VF.S.hF, s = VF.S.R.s, tight = e.tight ? clamp((age - (e.tightAt || 0)) / 0.08, 0, 1) : 0;
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    (e.spots || [0, 2, 1]).slice(0, e.n || 3).forEach((r, i) => {
      const p = algBindSpots(VD.S, r)[0].p, sag = (1 - tight) * (30 + i * 12) * Math.sin(age * 4 + i), m = [lerp(h[0], p[0], 0.5), lerp(h[1], p[1], 0.5) - sag + (i - 1) * 8];
      const pts = [];
      for (let j = 0; j <= 10; j++) { const u = j / 10; pts.push([(1 - u) * (1 - u) * h[0] + 2 * u * (1 - u) * m[0] + u * u * p[0], (1 - u) * (1 - u) * h[1] + 2 * u * (1 - u) * m[1] + u * u * p[1]]); }
      algBlade(ctx, pts, { w: 4.2 * s, base: 0.8, peak: 0.5, twist: 2.5, ph: i * 1.7 + age * 4, top: tight > 0.5 ? ALG_AMBER : (i === 1 ? ALG_HI : ALG_OLIVE), under: ALG_BOTTLE, lw: 1.2 });
      if (tight > 0.5) algGlow(ctx, p, 30, 0.6, ALG_AMBER_RGB);
    });
    void F;
  },
};
// a correnteza: riscos de água correndo rente ao chão na direção em que ela vai
FXD.algCurrent = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, d = e.dir || 1;
    ctx.globalAlpha = (1 - k) * 0.85; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const y = -10 - i * 16, x0 = e.x - d * (160 - i * 12) + d * k * 260, L = 70 + (i % 3) * 30;
      ctx.strokeStyle = ALG_INK; ctx.lineWidth = 4; poly(ctx, [[x0, y], [x0 + d * L, y - Math.sin(i + age * 9) * 4]]); ctx.stroke();
      ctx.strokeStyle = i % 2 ? `rgba(${ALG_FOAM_RGB},0.9)` : 'rgba(170,220,200,0.9)'; ctx.lineWidth = 2; ctx.stroke();
    }
  },
};
// as fitas que brotam do chão e sobem (Jardim Rasteiro, Raiz Exposta, Em Direção à Luz): hastes ondulando para o alto
FXD.algStalks = {
  layer: 'back', life: 0.8,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, age / 0.18)), n = e.n || 5, H = (e.h || 260) * grow, rr = rng(e.seed || 7);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    for (let i = 0; i < n; i++) {
      const x = e.x + (i - (n - 1) / 2) * (e.gap || 22), h = H * (0.7 + rr() * 0.4), sw = Math.sin(age * 5 + i) * 14;
      const pts = [[x, 0], [x + sw * 0.3, -h * 0.35], [x - sw * 0.4, -h * 0.7], [x + sw, -h]];
      algBlade(ctx, catmullPts(pts, 3), { w: 6, base: 0.6, peak: 0.5, twist: 2, ph: i + age * 3, top: i % 2 ? ALG_OLIVE : ALG_HI, under: ALG_BOTTLE, vein: 'rgba(169,199,106,0.6)', ruffle: 0.2, lw: 1.3 });
    }
  },
};
// a rede do manto em volta dele: malha de fitas fechando
FXD.algNet = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const M = env && env.M, D = M ? M.fighters[1 - e.slot] : null;
    if (!D) return;
    const k = age / e.life, close = Ease.o(Math.min(1, age / 0.2)), cx = D.x, cy = D.y - 90, R = 120 - close * 40;
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a0 = i / 6 * TAU + age * 2, a1 = a0 + 1.6;
      ctx.strokeStyle = ALG_INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.85, 0, a0, a1); ctx.stroke();
      ctx.strokeStyle = i % 2 ? ALG_OLIVE : ALG_HI; ctx.lineWidth = 3.4; ctx.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const x = cx + (i - 2) * R * 0.38;
      ctx.strokeStyle = 'rgba(15,26,18,0.7)'; ctx.lineWidth = 2; poly(ctx, [[x, cy - R * 0.8], [x + Math.sin(age * 6 + i) * 8, cy + R * 0.8]]); ctx.stroke();
    }
  },
};
// a fita que costura em volta: uma espiral apertando em volta do rival enquanto ele gira
FXD.algSpiral = {
  layer: 'front', life: 0.55,
  draw(ctx, e, age, env) {
    const M = env && env.M, D = M ? M.fighters[1 - e.slot] : null;
    if (!D) return;
    const k = age / e.life, cx = D.x, top = D.y - 170, bot = D.y - 30, R = 46 - k * 14;
    ctx.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
    const pts = [];
    for (let i = 0; i <= 40; i++) { const u = i / 40, a = u * TAU * 3 + age * 14; pts.push([cx + Math.cos(a) * R, lerp(top, bot, u) + Math.sin(a) * R * 0.25]); }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = ALG_INK; ctx.lineWidth = 7; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = ALG_OLIVE; ctx.lineWidth = 4; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = `rgba(${ALG_FOAM_RGB},0.7)`; ctx.lineWidth = 1.2; poly(ctx, pts); ctx.stroke();
  },
};

Object.assign(FXP.moves, {
  // a trança: uma fita a cada toque (tornozelo, cintura, pulso); no puxão as três ficam juntas; no aperto, âmbar
  algBraidFx(F, view) {
    const n = (view.algBraidN = F.mf <= 4 ? 1 : (view.algBraidN || 0) + 1);
    if (view.algThreads && Effects.list.includes(view.algThreads)) view.algThreads.life = 0;
    view.algThreads = Effects.spawn('algThreads', { slot: F.slot, n: Math.min(3, n), spots: [0, 2, 1], life: 0.9 });
    const p = algTipOf(view); Effects.spawn('algSnap', { p, size: 26, dir: F.face, n: 6 });
  },
  algBraidPull(F, view) {
    if (view.algThreads && Effects.list.includes(view.algThreads)) view.algThreads.life = 0;
    view.algThreads = Effects.spawn('algThreads', { slot: F.slot, n: 3, spots: [0, 2, 1], tight: true, tightAt: 0.07, life: 0.5 });
  },
  algBraidSqueeze(F, view) {
    const O = algFoeOf(F), p = O ? [O.x, O.y - 100] : algTipOf(view);
    Effects.spawn('ring', { p, r0: 140, r1: 20, w: 6, color: ALG_AMBER_RGB, life: 0.22 });
    algLeaves(p[0], p[1], 6, 420, -90);
    if (algK4()) Kairos.blur(p[0], p[1], 0.3, 0.25);
  },
  // correnteza de kelp: a água corre rente ao chão e a cabeleira deita para trás
  algCurrentFx(F, view) {
    Effects.spawn('algCurrent', { x: F.x, dir: F.face, life: 0.5 });
    if (view.extra) for (const h of view.extra.hair) if (view.S) h.kick(view.S.head[0], view.S.head[1], -F.face * 900, -200, 260);
    algBubblesUp(F.x - F.face * 30, -60, 3);
  },
  // jardim rasteiro / raiz exposta: hastes brotam do chão debaixo dele
  algGardenFx(F) {
    const O = algFoeOf(F), x = O ? O.x : F.x + F.face * 110;
    Effects.spawn('algStalks', { x, n: 5, h: 220, gap: 18, seed: Math.round(x), life: 0.7 });
    algMudPuff(x, 8, 280);
  },
  // flutuadores: três bolsas grudam nele
  algBladderStick(F) {
    const O = algFoeOf(F);
    if (!O) return;
    for (let i = 0; i < 3; i++) Effects.spawn('algBubble', { x: O.x + (i - 1) * 24, y: O.y - 60 - i * 30, r: 8, ph: i, rise: 40, life: 0.9 });
    Effects.spawn('ring', { p: [O.x, O.y - 100], r0: 20, r1: 90, w: 3, color: ALG_AMBER_RGB, life: 0.2 });
  },
  algClimbFx(F, view) { const h = algHandOf(view); algBubblesUp(h[0], h[1], 2); Effects.spawn('algLash', { a: h, b: [h[0] + F.face * 10, h[1] + 180], w: 6, bend: 12, life: 0.3 }); },
  algStakeFx(F, view) {
    const p = algTipOf(view);
    Effects.spawn('algLash', { a: algHandOf(view), b: [p[0], 0], w: 14, life: 0.24 });
    Effects.spawn('speedlines', { dir: 0, vertical: true, life: 0.16, n: 8, alpha: 0.3 });
    if (algK4()) Kairos.shot('slam', { dir: F.face });
  },
  // costura: a fita passa por baixo do braço dele; o carretel; o puxão
  algSewFx(F, view) { const h = algHeadOf(F, view); Effects.spawn('algLash', { a: [h[0] - F.face * 180, h[1] + 90], b: [h[0], h[1] + 80], w: 9, bend: 30, life: 0.24 }); algMudPuff(F.x, 6, 260); },
  algSpoolFx(F) { Effects.spawn('algSpiral', { slot: F.slot, life: 0.55 }); },
  algYankFx(F, view) {
    const O = algFoeOf(F), p = O ? [O.x, O.y - 100] : algTipOf(view);
    Effects.spawn('algLash', { a: algHandOf(view), b: p, w: 12, life: 0.26 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.24, n: 12, alpha: 0.38 });
    if (algK4()) { Kairos.impactFrame(2, { ink: [10, 30, 18], paper: [232, 242, 216] }); Kairos.shot('push', { dir: F.face }); }
    Camera.shake(9, 0.25);
  },
  // dossel: a cabeleira inteira bate de cima, como copa no vento
  algHairFx(F, view) {
    const ex = view.extra, S = view.S;
    if (ex && S) for (const h of ex.hair) h.kick(S.head[0], S.head[1] - 40, F.face * 1300, 1100, 300);
    const O = algFoeOf(F);
    if (O) Effects.spawn('slash', { p: [O.x, O.y - 170], r: 90, face: F.face, a0: -150, a1: -20, color: ALG_OLIVE_RGB, life: 0.16 });
    if (algK4()) Kairos.gust(F.x, F.face * 600, 240);
  },
  // vela de folhas: o manto enche como vela
  algSailFx(F, view) {
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, -F.face * 2200, -900);
    Effects.spawn('algCurrent', { x: F.x, dir: F.face, life: 0.6 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.3, n: 9, alpha: 0.25 });
  },
  // em direção à luz: a coluna de fitas esticadas para o alto
  algColumnFx(F) {
    const O = algFoeOf(F), x = O ? (F.x + O.x) / 2 : F.x;
    Effects.spawn('algStalks', { x, n: 7, h: 620, gap: 16, seed: 29, life: 0.9 });
    if (algK4()) Kairos.light(x, -400, [190, 230, 140], 360, 0.6, 0.5);
  },
  // rede viva: o manto fecha em volta dele; e a soltura
  algNetFx(F, view) {
    Effects.spawn('algNet', { slot: F.slot, life: 0.5 });
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, F.face * 1600, -400);
  },
  algNetRelFx(F, view) {
    const O = algFoeOf(F), p = O ? [O.x, O.y - 100] : algHandOf(view);
    algLeaves(p[0], p[1], 8, 520, F.face > 0 ? 0 : 180);
    Effects.spawn('ring', { p, r0: 10, r1: 130, w: 5, color: ALG_FOAM_RGB, life: 0.24 });
    if (algK4()) Kairos.shot('push', { dir: F.face });
    Camera.shake(8, 0.24);
  },
});
