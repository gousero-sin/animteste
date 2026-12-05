// Punhos de Lava (motor 4.5) — as peças dos dez combos fluidos. Cada combo tem uma peça que só ele usa:
//   LC Pedreira: o dedo que afunda no chão a cada soco e o ANEL DE LASCAS em volta dos dois no último
//   LCF Britadeira: a placa que FECHA À VISTA no braço de trás a cada toque (só cena) e o direto que a estoura
//   LCD Rachadura: a RACHADURA DE LUZ que corre por baixo do rival e abre; o FIO DE LAVA do punho arrancado do chão
//   LCU Supino de Laje: os antebraços deitados acendem como laje a cada flexão; a cabeçada de baixo
//   LCB Volta do Touro: a MARCA DE MÃO ACESA no braço do rival por 60 quadros e a meia-volta
//   KC Dohyō: o CÍRCULO DE BRASA no piso em volta dos dois, desenhado pelos pisões
//   KCF Trator: o SULCO ACESO no chão atrás dele enquanto corre com o rival no ombro (some em 40 quadros)
//   KCD Cratera: a BORDA DE CRATERA onde ele cai com os dois pés
//   KCU Bomba Vulcânica: a FUMAROLA EM ESPIRAL atrás da bola
//   KCB Bate-Estaca: as duas pontas da TSUNA ENROLADAS no rival e o suplex
'use strict';

Object.assign(MVFX_SFX, {
  brsDedoFx: ['brsKnuckle', 0.3], brsAnelFx: ['brsBreak3', 0.9], brsPlacaFecha: ['brsCrust', 0.5], brsBritaFx: ['brsCrunch', 0.8], brsRachaFx: ['brsStomp', 0.6],
  brsFioFx: ['brsMolten', 0.9], brsLajeFx: ['brsStep', 0.4], brsCabecadaFx: ['brsCrunch', 0.7], brsMaoMarca: ['brsSizzle', 0.9], brsGiraFx: ['brsStep', 0.6],
  brsDohyoFx: ['brsStomp', 0.8], brsPalmasFx: ['brsClap', 0.9], brsOmbroFx: ['brsTranco', 0.7], brsSulcoFx: ['brsMolten', 0.6], brsCascalhoFx: ['brsStep', 0.5],
  brsCrateraFx: ['brsStomp', 1], brsBolaFx: ['brsSettle', 0.5], brsTsunaFx: ['brsGrab', 0.7], brsSuplexFx: ['brsStomp', 1],
});

const brsRivalDe = F => (typeof G !== 'undefined' && G.M ? G.M.fighters[1 - F.slot] : null);
const brsRivalView = F => (typeof G !== 'undefined' && G.views ? G.views[1 - F.slot] : null);

// o círculo de brasa do dohyō: elipse acesa no piso em volta dos dois (fecha em dois pisões)
FXD.brsDohyo = {
  life: 1.5, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, a = 1 - clamp((k - 0.6) / 0.4, 0, 1), desenha = Ease.o(clamp(age / 0.16, 0, 1)) * e.frac;
    ctx.globalAlpha = a; ctx.lineCap = 'round';
    for (const [w, c] of [[9, BRS_INK], [5, BRS_MIOLO], [2, BRS_QUENTE]]) {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(e.x, 2, e.r, 9, 0, Math.PI * 0.5 - Math.PI * desenha, Math.PI * 0.5 + Math.PI * desenha); ctx.stroke();
    }
  },
};
// a rachadura de luz que corre por baixo do rival (e abre no segundo murro)
FXD.brsRachaLuz = {
  life: 1.1, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, corre = Ease.o(clamp(age / 0.12, 0, 1)), rr = rng(e.seed), a = 1 - clamp((k - 0.55) / 0.45, 0, 1);
    const pts = [[e.x0, 0]];
    const n = 7;
    for (let i = 1; i <= n; i++) pts.push([lerp(e.x0, e.x1, (i / n) * corre), (rr() - 0.5) * 4]);
    ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const w = e.aberta ? 7 : 3.5;
    ctx.strokeStyle = BRS_INK; ctx.lineWidth = w + 4; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = BRS_MIOLO; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = BRS_BRANCO; ctx.lineWidth = w * 0.35; poly(ctx, pts); ctx.stroke();
    if (e.aberta) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${BRS_MIOLO_RGB},${0.25 * a})`; ctx.fillRect(Math.min(e.x0, e.x1), -60, Math.abs(e.x1 - e.x0), 60); ctx.restore(); }
  },
};
// o fio de lava puxado do chão pelo punho
FXD.brsFio = {
  life: 0.4, layer: 'front',
  draw(ctx, e, age, env) {
    const k = age / e.life, b = e.follow ? e.follow(env) : e.b, a = e.a;
    if (!b) return;
    const meio = [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5) + 30 * (1 - k)];
    const pts = [a, meio, b];
    ctx.globalAlpha = 1 - k * k;
    ctx.fillStyle = BRS_INK; taper(ctx, catmullPts(pts, 4), 11 * (1 - k * 0.6), 4); ctx.fill();
    ctx.fillStyle = BRS_MIOLO; taper(ctx, catmullPts(pts, 4), 7 * (1 - k * 0.6), 2); ctx.fill();
  },
};
// o sulco aceso atrás dele no Trator (some em 40 quadros)
FXD.brsSulco = {
  life: 1.2, layer: 'back',
  draw(ctx, e, age) {
    const F = typeof G !== 'undefined' && G.M ? G.M.fighters[e.slot] : null;
    if (F && age < 0.3 && F.mv === 'KCF') e.x1 = F.x - F.face * 20;
    const k = clamp((age - 0.3) / 0.67, 0, 1), x0 = e.x0, x1 = e.x1 === undefined ? x0 : e.x1;
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (const [w, c] of [[8, BRS_INK], [4.5, k < 0.5 ? BRS_MIOLO : '#7a2408'], [1.6, BRS_QUENTE]]) { ctx.strokeStyle = c; ctx.lineWidth = w; poly(ctx, [[x0, 1], [x1, 1]]); ctx.stroke(); }
  },
};
// a marca da mão acesa no braço do rival (60 quadros)
FXD.brsMao = {
  life: 1, layer: 'front',
  draw(ctx, e, age) {
    const v = typeof G !== 'undefined' && G.views ? G.views[e.alvo] : null;
    if (!v || !v.S) return;
    const S = v.S, c = [lerp(S.eF[0], S.hF[0], 0.4), lerp(S.eF[1], S.hF[1], 0.4)], a = 1 - clamp((age - 0.5) / 0.5, 0, 1);
    ctx.globalAlpha = a; ctx.lineCap = 'round';
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], 22); g.addColorStop(0, `rgba(${BRS_MIOLO_RGB},0.6)`); g.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.fillStyle = g; circle(ctx, c[0], c[1], 22); ctx.fill(); ctx.restore();
    for (let i = 0; i < 4; i++) {
      const x = c[0] - 6 + i * 4;
      ctx.strokeStyle = BRS_INK; ctx.lineWidth = 3.4; poly(ctx, [[x, c[1] - 6], [x + 1, c[1] + 6]]); ctx.stroke();
      ctx.strokeStyle = BRS_QUENTE; ctx.lineWidth = 1.8; poly(ctx, [[x, c[1] - 6], [x + 1, c[1] + 6]]); ctx.stroke();
    }
  },
};
// a borda da cratera: um anel de pedras levantadas no chão
FXD.brsCratera = {
  life: 1.1, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), sobe = Ease.o(clamp(age / 0.1, 0, 1)), a = 1 - clamp((k - 0.6) / 0.4, 0, 1);
    ctx.globalAlpha = a; ctx.lineJoin = 'round';
    for (let i = 0; i < 9; i++) {
      const u = i / 8 - 0.5, x = e.x + u * e.r * 2, h = (10 + rr() * 12) * sobe * (1 - Math.abs(u) * 0.6), w = 9 + rr() * 6;
      const pts = [[x - w, 2], [x - w * 0.4, -h], [x + w * 0.5, -h * 0.8], [x + w, 2]];
      poly(ctx, pts); ctx.closePath(); ctx.fillStyle = BRS_CROSTA; ctx.fill(); ctx.strokeStyle = BRS_INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = BRS_MIOLO; ctx.lineWidth = 1.2; poly(ctx, [[x - w * 0.6, 1], [x + w * 0.6, 1]]); ctx.stroke();
    }
  },
};
// a tsuna enrolada no rival (Bate-Estaca): duas cordas da cintura dele até as costas do lutador
FXD.brsTsunaEnrola = {
  life: 0.7, layer: 'front',
  draw(ctx, e, age) {
    const views = typeof G !== 'undefined' && G.views ? G.views : null;
    if (!views || !views[e.slot] || !views[1 - e.slot]) return;
    const A = views[e.slot].S, D = views[1 - e.slot].S;
    if (!A || !D) return;
    const k = age / e.life, a = 1 - clamp((k - 0.75) / 0.25, 0, 1);
    ctx.globalAlpha = a;
    for (let i = 0; i < 2; i++) {
      const p0 = [A.hip[0], A.hip[1] - 12 - i * 8], p1 = [lerp(D.hip[0], D.neck[0], 0.15 + i * 0.1), lerp(D.hip[1], D.neck[1], 0.15 + i * 0.1)];
      const m = [lerp(p0[0], p1[0], 0.5), lerp(p0[1], p1[1], 0.5) + 14];
      const pts = catmullPts([p0, m, p1], 3);
      ctx.fillStyle = BRS_INK; taper(ctx, pts, 10, 8); ctx.fill();
      ctx.fillStyle = '#b79a62'; taper(ctx, pts, 6.6, 5); ctx.fill();
    }
  },
};

Object.assign(FXP.moves, {
  // Pedreira: um dedo afunda no chão a cada soco; o anel de lascas em volta dos dois no último
  brsDedoFx(F) { const x = F.x + F.face * 10; brsPo(x, -3, 2); brsMarca(x, 26, { n: 2, life: 0.5 }); },
  brsAnelFx(F) {
    const O = brsRivalDe(F), cx = O ? (F.x + O.x) / 2 : F.x + F.face * 50;
    Effects.spawn('brsQuebra', { p: [cx, -100], n: 4 });
    Effects.spawn('ring', { p: [cx, -3], r0: 20, r1: 190, squash: 0.2, w: 7, color: BRS_QUENTE_RGB, life: 0.32 });
    brsRochas(cx, -90, 10, { spread: 360, speed: 560 }); brsLuz(cx, -40, 360, 0.9);
    Camera.shake(10, 0.3);
  },
  // Britadeira: uma placa fecha à vista no braço de trás armado; no fim o direto a estoura
  brsPlacaFecha(F, view) { if (view && view.extra && view.extra.brs) view.extra.cena[1] = Math.min(3, view.extra.cena[1] + 0.6); brsPo(F.x, -3, 2); },
  brsBritaFx(F, view) { if (view && view.extra && view.extra.brs) { const p = brsPunhoDe(F, view, 1); Effects.spawn('brsQuebra', { p, n: 3 }); view.extra.cena[1] = 0; } Effects.spawn('speedlines', { dir: F.face, life: 0.24, n: 12, alpha: 0.4 }); },
  // Rachadura: a fenda corre por baixo dele; na segunda, abre
  brsRachaFx(F) {
    const O = brsRivalDe(F), x1 = O ? O.x + F.face * 30 : F.x + F.face * 160, aberta = F.mf >= 10;
    Effects.spawn('brsRachaLuz', { x0: F.x + F.face * 60, x1, aberta, life: aberta ? 1.2 : 0.9 });
    brsPo(x1, -3, aberta ? 6 : 3); brsLuz(x1, -10, 220, aberta ? 0.8 : 0.4);
  },
  brsFioFx(F, view) { const O = brsRivalDe(F), a = [F.x + F.face * 70, -2]; Effects.spawn('brsFio', { a, follow: () => brsPunhoDe(F, view, 0), life: 0.4 }); if (O) brsRespingo(O.x, -20, 8, -90, 1.2); },
  // Supino de Laje: os antebraços deitados acendem a cada flexão; a cabeçada de baixo
  brsLajeFx(F, view) { const p = brsMix(brsPunhoDe(F, view, 0), brsPunhoDe(F, view, 1), 0.5); brsLuz(p[0], p[1], 180, 0.5); brsLascas2D(p[0], p[1], 2, -90, 140, 260); },
  brsCabecadaFx(F, view) { const O = brsRivalDe(F); const p = O ? [O.x, O.y - 140] : brsPunhoDe(F, view, 0); Effects.spawn('brsQuebra', { p, n: 3 }); brsLuz(p[0], p[1] + 40, 280, 0.8); },
  // Volta do Touro: a mão em brasa fecha no pulso (a marca fica 60 quadros); a meia-volta
  brsMaoMarca(F) { Effects.spawn('brsMao', { alvo: 1 - F.slot, life: 1 }); const O = brsRivalDe(F); if (O) brsFumaca(O.x, O.y - 110, 4, 14); },
  brsGiraFx(F) { brsPo(F.x, -3, 6); Effects.spawn('speedlines', { dir: -F.face, life: 0.2, n: 8, alpha: 0.3 }); },
  // Dohyō: cada pisão desenha metade do círculo de brasa em volta dos dois
  brsDohyoFx(F) {
    const O = brsRivalDe(F), cx = O ? (F.x + O.x) / 2 : F.x + F.face * 50, r = O ? Math.abs(O.x - F.x) / 2 + 70 : 120, segundo = F.mf >= 10;
    Effects.spawn('brsDohyo', { x: cx, r, frac: segundo ? 1 : 0.5, life: segundo ? 1.4 : 1.1 });
    brsPo(F.x + F.face * 30, -3, 5); brsMarca(cx, 40, { n: 3 }); Camera.shake(5, 0.18);
  },
  brsPalmasFx(F) { const O = brsRivalDe(F), x = O ? O.x : F.x + F.face * 90; Effects.spawn('ring', { p: [x, -110], r0: 10, r1: 120, w: 6, color: BRS_QUENTE_RGB, life: 0.24 }); Effects.spawn('speedlines', { dir: F.face, life: 0.3, n: 12, alpha: 0.4 }); },
  // Trator: o ombro por baixo e o sulco aceso atrás dele
  brsOmbroFx(F) { brsPo(F.x + F.face * 30, -3, 5, F.face > 0 ? 180 : 0); },
  brsSulcoFx(F) { Effects.spawn('brsSulco', { x0: F.x - F.face * 20, slot: F.slot, life: 1.2 }); },
  // Cratera: a rasteira de canela levanta cascalho; os dois pés abrem a borda da cratera
  brsCascalhoFx(F) { const x = F.x + F.face * 80; brsLascas2D(x, -6, 5, F.face > 0 ? -20 : -160, 60, 380); brsPo(x, -3, 4, F.face > 0 ? 0 : 180); },
  brsCrateraFx(F) { const x = F.x + F.face * 50; Effects.spawn('brsCratera', { x, r: 120, life: 1.1 }); brsLuz(x, -10, 280, 0.8); if (brsK4()) Kairos.wave(x, -8, { amp: 16, r: 300, life: 0.32 }); },
  // Bomba Vulcânica: a fumarola em espiral atrás da bola
  brsBolaFx(F, view) {
    const S = view && view.S;
    if (!S) return;
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; brsFumaca(S.hip[0] + Math.cos(a) * 40, S.hip[1] + Math.sin(a) * 40, 1, 14); }
  },
  // Bate-Estaca: a tsuna enrola no rival e o suplex crava a cabeça no chão
  brsTsunaFx(F) { Effects.spawn('brsTsunaEnrola', { slot: F.slot, life: 0.7 }); },
  brsSuplexFx(F) { const O = brsRivalDe(F), x = O ? O.x : F.x - F.face * 60; brsMarca(x, 80, { n: 6 }); brsRochas(x, -10, 8, { speed: 600 }); brsPo(x, -3, 8); if (brsK4()) Kairos.wave(x, -10, { amp: 18, r: 300, life: 0.3 }); },
});
void brsRivalView;
