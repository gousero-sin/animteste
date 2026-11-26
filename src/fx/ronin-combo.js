// Rōnin da Lâmina Guiada — as peças dos dez combos fluidos. Cada combo tem a sua: o relance da lâmina (Três Fios), as
// marcas da procissão (Arauto), a luz que corre sob o piso e a lâmina que sai do chão (Fio sob o Chão), os degraus de aço
// e a trava (Escada de Lâmina), a volta por trás e o vulto que passa sob o braço (Volta pela Sombra), os cortes em
// sanduíche e a lâmina que para (Bainha e Contrabainha), a bainha vazia arremessada (Aríete), a estaca e o pisão no
// hakama (Estaca), a órbita em volta do rival (Órbita) e o sageo que laça (Cordão). Só apresentação.
'use strict';

Object.assign(MVFX_SFX, {
  rlnFlickFx: ['rlnFio', 0.35], rlnProcessionFx: ['rlnPasso', 0.4], rlnStepFx: ['rlnPasso', 0.3], rlnUnderFx: ['rlnVolta', 0.5], rlnEmergeFx: ['rlnFio', 0.6],
  rlnStairFx: ['rlnPasso', 0.5], rlnLockFx: ['rlnFreio', 0.9], rlnShadowFx: ['rlnVolta', 0.5], rlnUnderArmFx: ['rlnPasso', 0.6], rlnSandwichFx: ['rlnFio', 0.3],
  rlnStillFx: ['rlnFecha', 0.7], rlnSayaThrowFx: ['rlnBainha', 0.7], rlnTreadFx: ['rlnPasso', 0.7], rlnOrbitFx: ['rlnMudra', 0.6], rlnLassoFx: ['rlnVolta', 0.6],
  rlnLassoDropFx: ['rlnBainha', 0.8], rlnHookFx: ['rlnBainha', 0.5],
});

const rlnFoeF = F => (typeof G !== 'undefined' && G && G.M ? G.M.fighters[1 - F.slot] : null);
const rlnFoeChest = O => [O.x, O.y - 110];

// Três Fios: a lâmina aparece só no corte; o relance dela fica um instante (a imagem do aço que já não está lá)
FXD.rlnCmbFlick = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    rlnBladeShape(ctx, e.b, e.t, e.s || 1, (1 - k) * 0.55, { heat: 1 - k });
    ctx.restore();
    // a marca da altura: um traço curto no fim de cada fio, cada um mais alto
    ctx.globalAlpha = 1 - k; ctx.strokeStyle = `rgba(${RLN_BRASS_RGB},1)`; ctx.lineWidth = 2;
    poly(ctx, [[e.t[0] - 8, e.t[1]], [e.t[0] + 8, e.t[1]]]); ctx.stroke();
  },
};
// Arauto: a cada passo, uma marca de latão no chão à frente (a procissão)
FXD.rlnCmbProcession = {
  layer: 'back', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life, x = e.x, f = e.face || 1, n = e.n || 1;
    ctx.globalAlpha = (1 - k) * Math.min(1, age * 12);
    for (let i = 0; i < n; i++) {
      const xi = x + f * i * 26, a = 1 - i * 0.18;
      ctx.save(); ctx.translate(xi, -2); ctx.scale(f, 0.32);
      rlnDFill(ctx, [[14, 0], [-6, -12], [-1, 0], [-6, 12]], `rgba(${RLN_BRASS_RGB},${a})`, RLN_INK, 1.2);
      ctx.restore();
    }
  },
};
// Fio sob o Chão: a luz corre por baixo do piso até o rival (acompanha o rival)
FXD.rlnCmbUnder = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, O = e.O, x1 = O ? O.x : e.x0 + 200, head = lerp(e.x0, x1, Ease.io(Math.min(1, k * 1.3)));
    ctx.globalAlpha = Math.min(1, (1 - k) * 3); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(10,11,13,0.75)'; ctx.lineWidth = 5; poly(ctx, [[e.x0, 1], [head, 1]]); ctx.stroke();
    ctx.strokeStyle = `rgba(${RLN_STEEL_RGB},0.95)`; ctx.lineWidth = 2; ctx.setLineDash && ctx.setLineDash([10, 6]); poly(ctx, [[e.x0, 1], [head, 1]]); ctx.stroke(); ctx.setLineDash && ctx.setLineDash([]);
    rlnDGlow(ctx, [head, -2], 34, 1);
    void env;
  },
};
// a lâmina rompe o piso de pé: as lascas e o raio de aço que sobe
FXD.rlnCmbEmerge = {
  layer: 'front', life: 0.32,
  draw(ctx, e, age) {
    const k = age / e.life, x = e.x, h = 230 * Ease.o(Math.min(1, k * 4));
    ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(10,11,13,0.8)'; ctx.lineWidth = 8; poly(ctx, [[x, 0], [x, -h]]); ctx.stroke();
    ctx.strokeStyle = '#f2f6fa'; ctx.lineWidth = 4; poly(ctx, [[x, 0], [x, -h]]); ctx.stroke();
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.35, r = 30 + i * 6; ctx.strokeStyle = `rgba(${RLN_STEEL_RGB},0.8)`; ctx.lineWidth = 2; poly(ctx, [[x, -2], [x + Math.cos(a) * r, -2 + Math.sin(a) * r * 0.6]]); ctx.stroke(); }
  },
};
// Escada de Lâmina: os degraus de aço que ficam no ar onde ele pisou
FXD.rlnCmbStair = {
  layer: 'back', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (const p of e.steps) {
      ctx.strokeStyle = 'rgba(10,11,13,0.7)'; ctx.lineWidth = 7; poly(ctx, [[p[0] - 46, p[1]], [p[0] + 46, p[1]]]); ctx.stroke();
      ctx.strokeStyle = `rgba(${RLN_STEEL_RGB},0.95)`; ctx.lineWidth = 3; poly(ctx, [[p[0] - 46, p[1]], [p[0] + 46, p[1]]]); ctx.stroke();
    }
  },
};
// a trava: dois colchetes de latão em volta da lâmina parada (o Freio visível)
FXD.rlnCmbLock = {
  layer: 'front', life: 0.35,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), r = 40 * (1.3 - 0.3 * Ease.o(Math.min(1, k * 4)));
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (const sd of [-1, 1]) {
      const pts = [[x + sd * r, y - 26], [x + sd * (r + 10), y - 26], [x + sd * (r + 10), y + 26], [x + sd * r, y + 26]];
      ctx.strokeStyle = RLN_INK; ctx.lineWidth = 6; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = `rgba(${RLN_BRASS_RGB},1)`; ctx.lineWidth = 3; poly(ctx, pts); ctx.stroke();
    }
  },
};
// Volta pela Sombra: o arco escuro da lâmina dando a volta por trás do rival
FXD.rlnCmbShadow = {
  layer: 'back', life: 0.4,
  draw(ctx, e, age) {
    const k = age / e.life, O = e.O;
    if (!O) return;
    const cx = O.x, cy = O.y - 110, f = e.face || 1, u = Ease.o(Math.min(1, k * 2.2));
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(10,11,13,0.6)'; ctx.lineWidth = 12; ctx.beginPath();
    ctx.ellipse(cx, cy, 120, 80, 0, f > 0 ? -Math.PI * 0.6 : Math.PI * 0.4, (f > 0 ? -Math.PI * 0.6 : Math.PI * 0.4) + Math.PI * 1.4 * u * (f > 0 ? 1 : -1), f < 0); ctx.stroke();
    ctx.strokeStyle = `rgba(${RLN_STEEL_RGB},0.9)`; ctx.lineWidth = 3; ctx.stroke();
  },
};
// Bainha e Contrabainha: dois fios de lados opostos que se cruzam no rival
FXD.rlnCmbSandwich = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), u = Ease.o(Math.min(1, k * 3)), L = 110;
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (const sd of [-1, 1]) {
      const x0 = x + sd * L * (1 - u) + sd * 30, y0 = y + sd * 20;
      ctx.strokeStyle = RLN_INK; ctx.lineWidth = 6; poly(ctx, [[x0, y0], [x0 - sd * 70, y0 - sd * 4]]); ctx.stroke();
      ctx.strokeStyle = sd > 0 ? '#f2f6fa' : `rgba(${RLN_BRASS_RGB},1)`; ctx.lineWidth = 3; poly(ctx, [[x0, y0], [x0 - sd * 70, y0 - sd * 4]]); ctx.stroke();
    }
  },
};
// Aríete: a bainha vazia arremessada pela mente, girando, até o rival
FXD.rlnCmbSaya = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age, env) {
    const k = age / e.life, O = e.O, to = O ? [O.x - (e.face || 1) * 20, O.y - 120] : e.to, u = Ease.o(Math.min(1, k * 1.6));
    const back = k > 0.62 ? Ease.io((k - 0.62) / 0.38) : 0;
    const p = rlnDMix(rlnDMix(e.from, to, u), e.from, back), a = k * 14 * (e.face || 1), L = RLN_SAYA * 0.5, P = RLN_DEF.look.rln;
    const d = [Math.cos(a) * L, Math.sin(a) * L], m = [p[0] + d[0], p[1] + d[1]], n = [p[0] - d[0], p[1] - d[1]], sd = rlnDSide(m, n, 5);
    ctx.globalAlpha = Math.min(1, (1 - k) * 4);
    rlnDFill(ctx, [[m[0] + sd[0], m[1] + sd[1]], [n[0] + sd[0], n[1] + sd[1]], [n[0] - sd[0], n[1] - sd[1]], [m[0] - sd[0], m[1] - sd[1]]], P.saya, RLN_INK, 2);
    ctx.fillStyle = P.brass; circle(ctx, m[0], m[1], 5); ctx.fill(); circle(ctx, n[0], n[1], 4); ctx.fill();
    ctx.strokeStyle = `rgba(${RLN_STEEL_RGB},0.4)`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], L + 6, a - 1.2, a); ctx.stroke();
    void env;
  },
};
// Estaca: a coluna de aço que fica de pé no lugar do rival
FXD.rlnCmbStake = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, x = e.x;
    ctx.globalAlpha = 1 - k;
    const g = ctx.createLinearGradient(x, -280, x, 0); g.addColorStop(0, `rgba(${RLN_STEEL_RGB},0)`); g.addColorStop(1, `rgba(${RLN_STEEL_RGB},0.6)`);
    ctx.fillStyle = g; ctx.fillRect(x - 10, -280, 20, 280);
    ctx.strokeStyle = '#f2f6fa'; ctx.lineWidth = 2; poly(ctx, [[x, -280], [x, 0]]); ctx.stroke();
  },
};
// Órbita: a volta inteira da lâmina em torno do rival (o caminho e as cinco marcas)
FXD.rlnCmbOrbit = {
  layer: 'front', life: 0.45,
  draw(ctx, e, age) {
    const k = age / e.life, O = e.O;
    if (!O) return;
    const cx = O.x, cy = O.y - 110, u = Math.min(1, k * 1.4);
    ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(10,11,13,0.6)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(cx, cy, 104, 120, 0, -Math.PI / 2, -Math.PI / 2 + TAU * u); ctx.stroke();
    ctx.strokeStyle = `rgba(${RLN_STEEL_RGB},0.9)`; ctx.lineWidth = 2.4; ctx.stroke();
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + TAU * i / 5; if (i / 5 > u) break; ctx.fillStyle = `rgba(${RLN_BRASS_RGB},1)`; circle(ctx, cx + Math.cos(a) * 104, cy + Math.sin(a) * 120, 3.4); ctx.fill(); }
  },
};
// Cordão: o sageo sai da mão de trás, passa por cima do ombro e laça o rival
FXD.rlnCmbLasso = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, v = e.view, O = e.O;
    if (!v || !v.S || !O) return;
    const a = v.S.hB, b = [O.x, O.y - 120], c = [lerp(a[0], b[0], 0.5), Math.min(a[1], b[1]) - 90], P = RLN_DEF.look.rln;
    ctx.globalAlpha = Math.min(1, (1 - k) * 3); ctx.lineCap = 'round';
    for (const [w, col] of [[5, RLN_INK], [2.6, P.sageo]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]); ctx.stroke(); }
    ctx.strokeStyle = P.sageo; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(b[0], b[1], 24, 30, 0.2, 0, TAU); ctx.stroke();
  },
};

Object.assign(FXP.moves, {
  // Três Fios: o relance da lâmina em cada corte
  rlnFlickFx(F, view) {
    const ex = view.extra;
    if (ex && ex.blade) Effects.spawn('rlnCmbFlick', { b: ex.blade.b.slice(), t: ex.blade.t.slice(), s: view.S.R.s, life: 0.2 });
  },
  rlnProcessionFx(F) { const G0 = typeof G !== 'undefined' ? G : null; if (G0 && G0.views) G0.views[F.slot].rlnStepN = 0; },
  rlnStepFx(F) {
    const v = typeof G !== 'undefined' && G && G.views ? G.views[F.slot] : null, n = v ? (v.rlnStepN = (v.rlnStepN || 0) + 1) : 1;
    Effects.spawn('rlnCmbProcession', { x: F.x + F.face * 70, face: F.face, n, life: 0.9 });
    Particles.burst(PT.DUST, F.x, -2, 2, { dir: F.face > 0 ? 180 : 0, spread: 30, speed: 140, size: 9, flat: 0.3, life: 0.35, alpha: 0.22, grow: 1.4, drag: 3, rgb: DUST_RGB });
  },
  // Fio sob o Chão
  rlnUnderFx(F) { Effects.spawn('rlnCmbUnder', { x0: F.x + F.face * 30, O: rlnFoeF(F), life: 0.12 }); },
  rlnEmergeFx(F) {
    const O = rlnFoeF(F), x = O ? O.x : F.x + F.face * 160;
    Effects.spawn('rlnCmbEmerge', { x, life: 0.3 });
    Particles.burst(PT.DEBRIS, x, -4, 7, { dir: -90, spread: 70, speed: 420, size: 5, life: 0.8, drag: 0.5, grav: 1500, spin: 14, rgb: [96, 94, 90] });
    Decals.crack(x, 34, 4, 1);
  },
  // Escada de Lâmina: os degraus onde ele pisa e a trava no alto
  rlnStairFx(F) { Effects.spawn('rlnCmbStair', { steps: [[F.x + F.face * 80, -40], [F.x + F.face * 82, -130], [F.x + F.face * 84, -220]], life: 0.7 }); },
  rlnLockFx(F, view) {
    const p = rlnBladeMid(F, view);
    Effects.spawn('rlnCmbLock', { p, life: 0.35 });
    rlnSparks(p[0], p[1], 12, -F.face, 700);
    if (view.extra) view.extra.flick(0.7, true);
  },
  // Volta pela Sombra
  rlnShadowFx(F) { Effects.spawn('rlnCmbShadow', { O: rlnFoeF(F), face: F.face, life: 0.4 }); },
  rlnUnderArmFx(F, view) {
    Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 10, alpha: 0.35 });
    Particles.burst(PT.DUST, F.x, -2, 6, { dir: F.face > 0 ? 180 : 0, spread: 40, speed: 260, size: 12, flat: 0.3, life: 0.45, alpha: 0.3, grow: 1.5, drag: 3, rgb: DUST_RGB });
    if (view.extra) view.extra.flick(1, false);
  },
  // Bainha e Contrabainha: o sanduíche e a lâmina que para
  rlnSandwichFx(F) { const O = rlnFoeF(F); if (O) Effects.spawn('rlnCmbSandwich', { p: rlnFoeChest(O), life: 0.22 }); },
  rlnStillFx(F, view) {
    const p = rlnBladeMid(F, view);
    Effects.spawn('rlnClick', { p, r: 34, life: 0.3 });
    Effects.spawn('ring', { p, r0: 90, r1: 10, w: 2, color: '201,211,220', life: 0.3 });
    rlnTag(p[0], p[1] - 70, 'PAROU', '#c9d3dc', 18, F.face);
  },
  // Aríete: a bainha vazia vai e volta
  rlnSayaThrowFx(F, view) {
    const ex = view.extra, from = ex && ex.sayaC ? ex.sayaC.slice() : [F.x, F.y - 140];
    Effects.spawn('rlnCmbSaya', { from, O: rlnFoeF(F), face: F.face, life: 0.42 });
  },
  // Estaca: o pisão na borda do hakama e a coluna de aço
  rlnTreadFx(F) {
    const O = rlnFoeF(F);
    Particles.burst(PT.DUST, F.x + F.face * 20, -2, 8, { dir: -90, spread: 170, speed: 260, size: 13, flat: 0.3, life: 0.5, alpha: 0.32, grow: 1.5, drag: 3, rgb: DUST_RGB });
    if (O) Effects.spawn('rlnCmbStake', { x: O.x, life: 0.5 });
    Camera.shake(5, 0.15);
  },
  rlnOrbitFx(F) { Effects.spawn('rlnCmbOrbit', { O: rlnFoeF(F), life: 0.42 }); },
  // Cordão: o laço e a queda do outro lado
  rlnLassoFx(F, view) { Effects.spawn('rlnCmbLasso', { view, O: rlnFoeF(F), life: 0.28 }); },
  rlnLassoDropFx(F) {
    const O = rlnFoeF(F), x = O ? O.x : F.x;
    Particles.burst(PT.DUST, x, -2, 8, { dir: -90, spread: 170, speed: 260, size: 13, flat: 0.3, life: 0.5, alpha: 0.32, grow: 1.5, drag: 3, rgb: DUST_RGB });
    Camera.shake(6, 0.18);
  },
  // Gancho da Bainha: o arco curto da ponteira que puxa
  rlnHookFx(F, view) {
    const ex = view.extra, p = ex && ex.sayaEnd ? ex.sayaEnd : [F.x + F.face * 90, F.y - 120];
    Effects.spawn('rlnSlash', { p, a: F.face > 0 ? 200 : -20, len: 90, w: 4, bow: -18, brass: true, life: 0.18 });
  },
});
