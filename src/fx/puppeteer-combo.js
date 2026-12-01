// Mestre das Marionetes: as peças de cena dos dez combos fluidos. Cada combo é um número de teatro ambulante e tem o seu
// aparelho: a caixa-teatro que abre sozinha (Três Pancadas), a poeira do cortejo, a FIGURA DE CAMA DE GATO entre os
// dedos do mestre e igual nos tornozelos do rival, a ROLDANA no alto da tela, a risca da troca de palco, o voleio, a
// CORDA DE CIRCO a um palmo do chão, os fios do TRAPÉZIO e a cartola de onde o Lasca sai. São só desenho: seguem as
// juntas das vistas e somem quando o golpe acaba.
'use strict';

Object.assign(MVFX_SFX, {
  mrnSilencio: ['mrnAfina', 0.3], mrnCortinaFx: ['mrnCortina', 0.9], mrnSaiDaCaixa: ['mrnGuizo', 0.8], mrnPasso: ['mrnPlanta', 0.6], mrnVoltas: ['mrnGuizo', 0.5],
  mrnCamaDeGato: ['mrnDedilha', 0.8], mrnCamaFecha: ['mrnEstalo', 1], mrnRoldanaFx: ['mrnRoldana', 0.9], mrnSolta: ['mrnEstalo', 0.6], mrnLancaFx: ['mrnGuizo', 0.6],
  mrnTrocaFx: ['mrnTroca', 0.9], mrnVoleioFx: ['mrnSapato', 0.9], mrnCordaFx: ['mrnAfina', 0.7], mrnCordaQuica: ['mrnDedilha', 1], mrnTrapezioFx: ['mrnEstalo', 0.8],
  mrnCartolaFx: ['mrnCartola', 0.9], mrnSaiDaCartola: ['mrnGuizo', 0.9],
});

// o golpe `id` ainda está em andamento neste lutador (as peças de cena somem com ele)
const mrnMvOn = (F, id) => F.st === 'attack' && F.mv === id;
const mrnFoeView = (G, F) => G.views[1 - F.slot];
function mrnCord(ctx, pts, w = 2, a = 1) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = MRN_INK; ctx.lineWidth = w + 2.2; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = `rgba(${MRN_THREAD_RGB},${a})`; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
}

// a figura de cama de gato: um losango cruzado de barbante entre dois pontos (os dedos do mestre; os tornozelos do rival)
function mrnCradleFigure(ctx, a, b, open, k) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, h = d * 0.42 * open;
  const top = [mx + nx * h, my + ny * h], bot = [mx - nx * h, my - ny * h], q = u => mrnMix(a, b, u);
  for (const line of [[a, top, b], [a, bot, b], [q(0.25), top], [q(0.75), top], [q(0.25), bot], [q(0.75), bot], [a, q(0.5), b]]) mrnCord(ctx, line, 1.5, k);
}
FXD.mrnCradle = {
  layer: 'front', life: 1.2,
  draw(ctx, e, age, env) {
    const F = e.F, v = e.view, dv = e.foe;
    if (!mrnMvOn(F, 'LCD') || !v.S) { e.life = age; return; }
    // abre devagar; no quadro do fecho (34) as mãos se juntam e a figura some num estalo
    const open = F.mf < 34 ? Ease.o(Math.min(1, age / 0.1)) : Math.max(0, 1 - (F.mf - 34) / 3), k = F.mf < 37 ? 1 : 0;
    if (k <= 0) { e.life = age; return; }
    mrnCradleFigure(ctx, v.S.hF, v.S.hB, open, 1);
    if (dv && dv.S) {
      const a = [dv.S.fF[0], dv.S.fF[1] - 14], b = [dv.S.fB[0], dv.S.fB[1] - 14];
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 16) { a[0] -= 14; b[0] += 14; }
      mrnCradleFigure(ctx, a, b, open, 1);
      mrnGlow(ctx, mrnMix(a, b, 0.5), 30, 0.4 * open);
    }
    void env;
  },
};
// a roldana: uma polia de madeira e latão pendurada do alto da tela; o fio sobe do mestre, passa por ela e desce ao boneco
FXD.mrnPulley = {
  layer: 'front', life: 1.4,
  draw(ctx, e, age) {
    const F = e.F, v = e.view, ex = v.extra;
    if (!mrnMvOn(F, 'LCU') || !ex || !ex.doll.S) { e.life = age; return; }
    const k = Math.min(1, age / 0.1), py = lerp(-760, -470, Ease.o(k)), c = [e.x, py], r = 22, ring = ex.doll.ring, hand = ex.cross ? ex.cross.tip : v.S.hF;
    ex.hideT = 3;
    mrnCord(ctx, [hand, [c[0] - e.side * r, c[1]]], 1.8);
    mrnCord(ctx, [[c[0] + e.side * r, c[1]], ring], 1.8);
    // o gancho que vem de cima e a polia
    ctx.strokeStyle = MRN_INK; ctx.lineWidth = 6; ctx.lineCap = 'round'; poly(ctx, [[c[0], py - 600], c]); ctx.stroke();
    ctx.strokeStyle = '#8c5a33'; ctx.lineWidth = 3; poly(ctx, [[c[0], py - 600], c]); ctx.stroke();
    ctx.fillStyle = '#d2a877'; circle(ctx, c[0], c[1], r); ctx.fill(); ctx.strokeStyle = MRN_INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = MRN_GOLD; ctx.lineWidth = 3; circle(ctx, c[0], c[1], r - 5); ctx.stroke();
    const spin = (ring[1] + hand[1]) * 0.03;
    ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) { const a = spin + i * Math.PI / 2; poly(ctx, [c, [c[0] + Math.cos(a) * (r - 6), c[1] + Math.sin(a) * (r - 6)]]); ctx.stroke(); }
    ctx.fillStyle = MRN_GOLD; circle(ctx, c[0], c[1], 4); ctx.fill();
  },
};
// a corda bamba: o fio pisado pelo mestre, esticado a um palmo do chão até um mourão do outro lado do rival
FXD.mrnTightrope = {
  layer: 'back', life: 1.4,
  draw(ctx, e, age) {
    const F = e.F, v = e.view, dv = e.foe, ex = v.extra;
    if (!mrnMvOn(F, 'KCD') || F.mf > 36 || !v.S) { e.life = age; return; }
    const k = Ease.o(Math.min(1, age / 0.12)), a = [v.S.fF[0], Math.min(-4, v.S.fF[1] - 2)], bx = lerp(a[0], e.x1, k), y = -40;
    // quem está em cima faz a corda ceder um pouco
    const pts = [a, [a[0] + e.side * 26, y]];
    const sagAt = [];
    if (ex && ex.doll.S && ex.doll.ay < -20) sagAt.push(ex.doll.ax);
    if (dv && dv.S && Math.abs(dv.S.hip[1]) < 110) sagAt.push(dv.S.hip[0]);
    sagAt.sort((p, q) => (p - q) * e.side);
    for (const x of sagAt) if ((x - a[0]) * e.side > 30 && (bx - x) * e.side > 10) pts.push([x, y + 9]);
    pts.push([bx, y]);
    mrnCord(ctx, pts, 2.6);
    // o mourão listrado de circo
    if (k >= 1) {
      ctx.strokeStyle = MRN_INK; ctx.lineWidth = 9; ctx.lineCap = 'butt'; poly(ctx, [[e.x1, 0], [e.x1, y - 12]]); ctx.stroke();
      ctx.strokeStyle = '#b3261e'; ctx.lineWidth = 6; poly(ctx, [[e.x1, 0], [e.x1, y - 12]]); ctx.stroke();
      ctx.strokeStyle = '#f6f1ee'; ctx.lineWidth = 6; ctx.setLineDash([6, 8]); poly(ctx, [[e.x1, -2], [e.x1, y - 12]]); ctx.stroke(); ctx.setLineDash([]);
      mrnBrass(ctx, [e.x1, y - 14], 5);
    }
  },
};
// o trapézio: a cruzeta engata no ar e dois fios sobem dela para fora da tela
FXD.mrnTrapeze = {
  layer: 'back', life: 1.2,
  draw(ctx, e, age) {
    const F = e.F, v = e.view;
    if (!mrnMvOn(F, 'KCU') || F.mf > 32 || !v.extra || !v.extra.cross) { e.life = age; return; }
    const X = v.extra.cross, k = Ease.o(Math.min(1, age / 0.1));
    for (const sd of [-1, 1]) {
      const a = [X.c[0] + X.nx * 18 * sd, X.c[1] + X.ny * 18 * sd];
      mrnCord(ctx, [a, [e.x + sd * 30, lerp(a[1], -900, k)]], 1.6);
    }
  },
};
// a cortina da caixa-teatro abrindo sozinha: um sopro de pó dourado e duas abas vermelhas que batem
FXD.mrnCurtainPuff = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed);
    ctx.globalAlpha = 1 - k;
    for (const sd of [-1, 1]) mrnFill(ctx, [[x + sd * 4, y - 16], [x + sd * (14 + 20 * Ease.o(k)), y - 10], [x + sd * (10 + 14 * Ease.o(k)), y + 16], [x + sd * 4, y + 14]], '#b3261e', MRN_INK, 1.2);
    ctx.fillStyle = MRN_GOLD_HI;
    for (let i = 0; i < 10; i++) { const a = rr() * TAU, d = 10 + rr() * 50 * k; circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7 - k * 10, 1.6); ctx.fill(); }
  },
};

Object.assign(FXP.moves, {
  // Três Pancadas: o silêncio (a música abaixa), a cortina que abre e o boneco que sai
  mrnSilencio() { if (typeof Music !== 'undefined') Music.duck(0.4, 0.5); },
  mrnCortinaFx(F, view) {
    const fr = mrnFrame(view.S), c = mrnBoxAt(view.S, fr);
    Effects.spawn('mrnCurtainPuff', { follow: () => mrnBoxAt(view.S, mrnFrame(view.S)), p: c, life: 0.4 });
  },
  mrnSaiDaCaixa(F, view) {
    const fr = mrnFrame(view.S), c = mrnBoxAt(view.S, fr);
    mrnBrassSparks(c[0], c[1], 8, 360);
    Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 6, alpha: 0.3 });
    if (typeof Music !== 'undefined') Music.duck(1, 0.4);
  },
  // Cortejo de Madeira: cada passo do boneco estala no chão
  mrnPasso(F, view) { const p = mrnDollAt(view); mrnSawdust(p[0], -4, 3, 180); mrnChips(p[0], -6, 2, { speed: 240 }); },
  mrnVoltas(F, view) { const p = mrnDollAt(view); mrnSawdust(p[0], -4, 6, 260); },
  mrnCamaDeGato(F, view) { Effects.spawn('mrnCradle', { F, view, foe: mrnFoeView(G, F), life: 1.2 }); },
  mrnCamaFecha(F, view) {
    const dv = mrnFoeView(G, F), p = dv && dv.S ? mrnMix(dv.S.fF, dv.S.fB, 0.5) : [F.x + F.face * 100, -10];
    Effects.spawn('ring', { p: [p[0], p[1] - 14], r0: 60, r1: 6, w: 5, squash: 0.4, color: MRN_THREAD_RGB, life: 0.14 });
    mrnBrassSparks(p[0], p[1] - 14, 10, 420);
    Effects.spawn('mrnLine', { a: [p[0] - 60, p[1] - 14], b: [p[0] + 60, p[1] - 14], life: 0.1, w: 4 });
  },
  mrnRoldanaFx(F, view) {
    const D = view.extra && view.extra.doll.S ? view.extra.doll.S : null, x = D ? (view.S.hF[0] + D.hip[0]) / 2 : F.x + F.face * 60;
    Effects.spawn('mrnPulley', { F, view, x, side: F.face, life: 1.4 });
  },
  mrnSolta(F, view) { const p = mrnDollAt(view); mrnBrassSparks(p[0], p[1] - 60, 6, 300); Effects.spawn('speedlines', { dir: 1, vertical: true, life: 0.2, n: 8, alpha: 0.3 }); },
  mrnLancaFx(F, view) { const p = mrnHandOf(view); mrnBrassSparks(p[0], p[1], 4, 240); },
  mrnTrocaFx(F, view) {
    const p = mrnDollAt(view);
    Effects.spawn('mrnLine', { a: [F.x, -150], b: [p[0], -150], life: 0.16, w: 3 });
    for (const x of [F.x, p[0]]) Effects.spawn('ring', { p: [x, -110], r0: 70, r1: 10, w: 4, squash: 1.5, color: MRN_THREAD_RGB, life: 0.2 });
  },
  mrnVoleioFx(F, view) {
    const p = mrnFootOf(view);
    Effects.spawn('mrnShoeArc', { p: view.S.hip.slice(), r: 96, face: F.face, a0: 110, a1: -30, life: 0.2 });
    mrnChips(p[0], p[1], 5, { dir: F.face > 0 ? -20 : -160, spread: 60, speed: 520 });
    Effects.spawn('ring', { p, r0: 6, r1: 56, w: 4, color: '240,210,166', life: 0.16 });
  },
  mrnCordaFx(F, view) {
    const O = G.M.fighters[1 - F.slot], s = sgn(O.x - F.x) || F.face;
    Effects.spawn('mrnTightrope', { F, view, foe: mrnFoeView(G, F), side: s, x1: clamp(O.x + s * 170, -WALL_FACE + 20, WALL_FACE - 20), life: 1.4 });
  },
  mrnCordaQuica(F) {
    const O = G.M.fighters[1 - F.slot];
    Effects.spawn('ring', { p: [O.x, -40], r0: 10, r1: 80, w: 4, squash: 0.3, color: MRN_THREAD_RGB, life: 0.2 });
    mrnBrassSparks(O.x, -40, 6, 320);
  },
  mrnTrapezioFx(F, view) { Effects.spawn('mrnTrapeze', { F, view, x: F.x, life: 1.2 }); mrnBrassSparks(view.S.hF[0], view.S.hF[1], 6, 300); },
  // Reverência: a aba da cartola no queixo; depois o Lasca sai de dentro dela
  mrnCartolaFx(F, view) {
    const p = view.S.hB;
    Effects.spawn('mrnShoeArc', { p: [p[0] - F.face * 30, p[1] + 20], r: 50, face: F.face, a0: 60, a1: -70, life: 0.16 });
  },
  mrnSaiDaCartola(F, view) {
    const p = view.S.hB;
    Effects.spawn('ring', { p: [p[0], p[1]], r0: 6, r1: 44, w: 3, squash: 0.5, color: MRN_THREAD_RGB, life: 0.16 });
    mrnBrassSparks(p[0], p[1] - 6, 6, 340);
    mrnChips(p[0], p[1] - 8, 3, { dir: F.face > 0 ? -40 : -140, speed: 360 });
  },
});
