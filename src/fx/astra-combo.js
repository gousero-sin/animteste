// Efeitos dos golpes e dos combos fluidos da Astra: cada combo desenha uma figura de linhas e pontos no ar. A mira (a luneta ao
// olho), a ponta de latão, os gomos abrindo, o arco meridiano, o risco do zênite, o gancho do sextante, o eclipse da capa;
// as Três Marias (três estrelas que ficam acesas), a linha do horizonte, a estrela polar, a capa que esconde, a rosa dos
// ventos, o trânsito, o nadir, as Perseidas e o laço retrógrado. Só apresentação.
'use strict';

const astTipOf = view => (view.extra && view.extra.tipPt) || view.S.tip || view.S.hF;
const astFoeOf = F => (typeof G !== 'undefined' && G && G.M ? G.M.fighters[1 - F.slot] : null);
// pontos de um arco em volta de c (raio r, de a0 a a1 em graus, no sentido do rosto)
function astArcPts(c, r, a0, a1, face, n = 14, flat = 1) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; pts.push([c[0] + Math.cos(a) * r * face, c[1] + Math.sin(a) * r * flat]); }
  return pts;
}

// a rosa dos ventos desenhada no chão sob o oponente (fica um tempo e apaga)
FXD.astRose = {
  layer: 'back', life: 1.4,
  draw(ctx, e, age) {
    const k = age / e.life, open = Ease.o(Math.min(1, age / 0.18)), R = 120 * open;
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    ctx.translate(e.x, 4); ctx.scale(1, 0.2);
    ctx.strokeStyle = 'rgba(13,18,48,0.8)'; ctx.lineWidth = 7; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.strokeStyle = 'rgb(199,154,59)'; ctx.lineWidth = 3; circle(ctx, 0, 0, R); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + age * 0.4, L = i % 2 ? R * 0.6 : R * 1.15, w = i % 2 ? 9 : 16;
      ctx.fillStyle = i % 2 ? 'rgb(199,154,59)' : 'rgb(255,246,216)';
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * L, Math.sin(a) * L); ctx.lineTo(Math.cos(a + 1.5) * w, Math.sin(a + 1.5) * w); ctx.lineTo(0, 0); ctx.lineTo(Math.cos(a - 1.5) * w, Math.sin(a - 1.5) * w); ctx.closePath(); ctx.fill();
    }
  },
};
// a capa que se abre como um véu de noite na frente do oponente (Lado Oculto)
FXD.astVeil = {
  life: 0.45,
  draw(ctx, e, age) {
    const k = age / e.life, open = Ease.o(Math.min(1, age / 0.1)), w = 110 * open, h = 230;
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 0.92;
    ctx.fillStyle = '#1b2450'; ctx.strokeStyle = '#fff6d8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(e.x - w * 0.3, -h); ctx.quadraticCurveTo(e.x - w, -h * 0.5, e.x - w * 0.8, 0); ctx.lineTo(e.x + w * 0.8, 0); ctx.quadraticCurveTo(e.x + w, -h * 0.5, e.x + w * 0.3, -h); ctx.closePath(); ctx.fill(); ctx.stroke();
    const rr = rng(e.seed || 7);
    for (let i = 0; i < 12; i++) { const x = e.x + (rr() - 0.5) * w * 1.4, y = -rr() * h * 0.95; ctx.fillStyle = `rgba(255,246,216,${0.4 + rr() * 0.6})`; circle(ctx, x, y, 1.6 + rr() * 2); ctx.fill(); }
  },
};
// eclipse: um disco escuro com a coroa de luz em volta dela
FXD.astEclipse = {
  life: 0.5,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = 70 + Ease.o(Math.min(1, k * 3)) * 60;
    ctx.globalAlpha = 1 - k;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, R * 0.7, x, y, R * 1.5);
    g.addColorStop(0, 'rgba(255,236,170,0.6)'); g.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = g; circle(ctx, x, y, R * 1.5); ctx.fill(); ctx.restore();
    ctx.strokeStyle = '#0d1230'; ctx.lineWidth = 10; circle(ctx, x, y, R * 0.8); ctx.stroke();
    ctx.strokeStyle = 'rgb(255,246,216)'; ctx.lineWidth = 2.4; circle(ctx, x, y, R * 0.86); ctx.stroke();
  },
};

Object.assign(FXP.moves, {
  // a mira: um brilho na ocular e um anel fino na objetiva
  astAim(F, view) {
    const S = view.S, eye = [S.head[0] + F.face * 14, S.head[1]];
    Effects.spawn('astFixed', { p: eye, size: 4, life: 0.16 });
    Effects.spawn('ring', { p: astTipOf(view).slice(), r0: 30, r1: 6, w: 1.6, color: AST_STAR_RGB, life: 0.14, alpha: 0.8 });
  },
  astTipFx(F, view) { Effects.spawn('astSpark', { p: astTipOf(view).slice(), size: 16, life: 0.14 }); },
  astBrassArc(F, view) { Effects.spawn('slash', { p: view.S.sh.slice(), r: 96, face: F.face, a0: -60, a1: 50, color: AST_BRASS_RGB, life: 0.12 }); },
  // o arco meridiano: o risco de luz que o braço desenha do céu ao chão
  astArcFx(F, view) {
    Effects.spawn('slash', { p: view.S.sh.slice(), r: 140, face: F.face, a0: -120, a1: 40, color: AST_STAR_RGB, life: 0.18 });
    Effects.spawn('astCurve', { pts: astArcPts(view.S.sh, 150, -110, 30, F.face, 16), life: 0.45, w: 2, draw: 0.08 });
  },
  astLungeFx(F, view) {
    Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 9, alpha: 0.35 });
    Effects.spawn('astLine', { a: view.S.hF.slice(), b: astTipOf(view).slice(), life: 0.25, w: 2, color: AST_BRASS_RGB, draw: 0.04 });
  },
  astRiseFx(F, view) {
    const x = view.S.hF[0];
    Effects.spawn('astLine', { a: [x, -10], b: [x, -320], life: 0.4, w: 3, draw: 0.1 });
    Particles.burst(PT.STREAK, x, -40, 8, { dir: -90, spread: 20, speed: 900, size: 2, life: 0.3, drag: 1, alpha: 0.8, rgb: [255, 246, 216] });
  },
  // o compasso: a perna risca um arco em volta do quadril, como a ponta seca do compasso
  astCompassFx(F, view) { Effects.spawn('astCurve', { pts: astArcPts(view.S.hip, 96, 100, -10, F.face, 12), life: 0.35, w: 2.4, color: AST_BRASS_RGB, draw: 0.07 }); },
  astCapeSweep(F) {
    const x = F.x + F.face * 70;
    Effects.spawn('slash', { p: [F.x, -40], r: 100, face: F.face, a0: 60, a1: -10, color: AST_STAR_RGB, life: 0.14 });
    astDust(x, 5, 240);
  },
  astLensFlash(F, view) {
    const p = astTipOf(view).slice();
    Effects.spawn('astSpark', { p, size: 34, life: 0.2 });
    Effects.spawn('ring', { p, r0: 10, r1: 70, w: 3, color: AST_STAR_RGB, life: 0.2 });
    if (view.extra) view.extra.flash = Math.max(view.extra.flash, 0.7);
  },
  // os gomos abrindo: a linha de latão corre até a ponta e a objetiva estoura em luz
  astExtendFx(F, view) {
    const p = astTipOf(view).slice();
    Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 12, alpha: 0.4 });
    Effects.spawn('astLine', { a: view.S.hF.slice(), b: [p[0] + F.face * 60, p[1]], life: 0.3, w: 3, color: AST_BRASS_RGB, draw: 0.05 });
    Effects.spawn('ring', { p, r0: 8, r1: 60, w: 3, color: AST_BRASS_RGB, life: 0.18 });
    if (view.extra) view.extra.telV += 0.25;
  },
  // ajustar o foco: o anel gira, faíscas de latão em volta da mão
  astLensTurn(F, view) {
    const p = view.S.hF.slice();
    Effects.spawn('ring', { p, r0: 34, r1: 10, w: 2, color: AST_BRASS_RGB, life: 0.22 });
    for (let i = 0; i < 3; i++) Effects.spawn('astFixed', { p: [p[0] + Math.cos(i * 2.1) * 26, p[1] + Math.sin(i * 2.1) * 26], size: 3.4, life: 0.3 });
  },
  astZenithLine(F) {
    const x = F.x + F.face * 46;
    Effects.spawn('astLine', { a: [x, -4], b: [x, -520], life: 0.5, w: 5, draw: 0.08 });
    Effects.spawn('astFixed', { p: [x, -520], size: 12, life: 0.5 });
    astBurst(x, -200, 8, 300);
  },
  // traçar a constelação: a mão risca três pontos no ar
  astTraceFx(F, view) {
    const h = view.S.hB.slice(), pts = [h, [h[0] + F.face * 30, h[1] - 40], [h[0] + F.face * 70, h[1] - 30]];
    Effects.spawn('astCurve', { pts, life: 0.5, w: 2, draw: 0.12 });
    for (const p of pts) Effects.spawn('astFixed', { p: p.slice(), size: 4, life: 0.5 });
  },
  astHopDust(F) { astDust(F.x, 5, 220); },
  astSextantOut(F, view) { Effects.spawn('ring', { p: view.S.hB.slice(), r0: 6, r1: 40, w: 2, color: AST_BRASS_RGB, life: 0.16 }); },
  // o gancho do sextante: o arco de latão corre até o oponente
  astSextantHook(F, view) {
    const O = astFoeOf(F), h = view.S.hB.slice();
    Effects.spawn('slash', { p: h, r: 80, face: F.face, a0: -40, a1: 120, color: AST_BRASS_RGB, life: 0.16 });
    if (O) Effects.spawn('astLine', { a: h, b: [O.x, O.y - 110], life: 0.3, w: 2.4, color: AST_BRASS_RGB, draw: 0.05 });
  },
  astEclipseFx(F, view) { Effects.spawn('astEclipse', { follow: () => [view.S.hip[0], view.S.hip[1] - 40], life: 0.5 }); },
  astXPlantFx(F, view) {
    const p = astTipOf(view);
    Effects.spawn('ring', { p: [p[0], -4], r0: 10, r1: 120, w: 5, color: AST_BRASS_RGB, life: 0.35 });
    astDust(p[0], 6, 260); Decals.crack(p[0], 30, 4, 2);
  },
  astBrimFlip(F, view) { Effects.spawn('slash', { p: view.S.head.slice(), r: 60, face: F.face, a0: 40, a1: -80, color: AST_NIGHT_RGB, life: 0.12 }); },
  // ---- combos fluidos ----
  // Três Marias: a estrela fica acesa onde a ponta bateu
  astMariaStar(F, view) { Effects.spawn('astFixed', { p: astTipOf(view).slice(), size: 11, life: 1.3, layer: 'front' }); },
  // Horizonte: a linha de luz no chão sob o oponente
  astHorizonLine(F) {
    const O = astFoeOf(F), x = O ? O.x : F.x + F.face * 100;
    Effects.spawn('astLine', { a: [x - F.face * 110, -2], b: [x + F.face * 110, -2], life: 0.8, w: 3, draw: 0.1, layer: 'back' });
  },
  astHorizonRise(F) {
    const O = astFoeOf(F), x = O ? O.x : F.x + F.face * 100;
    for (const d of [-60, 0, 60]) Effects.spawn('astLine', { a: [x + d, -2], b: [x + d * 0.5, -260], life: 0.4, w: d ? 2 : 4, draw: 0.06 });
    astBurst(x, -60, 10, 420);
  },
  // Estrela Polar: uma estrela fixa no alto; os dois giram em volta dela e ela crava de lá
  astPolarStar(F) {
    const O = astFoeOf(F), x = O ? lerp(F.x, O.x, 0.5) : F.x;
    if (typeof G !== 'undefined' && G.views) G.views[F.slot].astPolar = [x, -380];
    Effects.spawn('astFixed', { p: [x, -380], size: 18, life: 1.6, layer: 'back' });
    Effects.spawn('ring', { p: [x, -380], r0: 10, r1: 90, w: 2, color: AST_STAR_RGB, life: 0.4 });
  },
  astPolarDrop(F, view) {
    const O = astFoeOf(F), a = view.astPolar || [F.x, -380];
    if (O) Effects.spawn('astMeteor', { a: a.slice(), b: [O.x, O.y - 60], life: 0.22 });
  },
  // Lado Oculto: a capa abre como véu na frente dele
  astHidden(F) { const O = astFoeOf(F); Effects.spawn('astVeil', { x: O ? lerp(F.x, O.x, 0.4) : F.x, seed: F.x | 0, layer: 'front' }); },
  astCapeSwirl(F, view) { Effects.spawn('slash', { p: view.S.hip.slice(), r: 92, face: F.face, a0: 0, a1: 330, color: AST_STAR_RGB, life: 0.2 }); },
  // Rosa dos Ventos: cada chute marca um ponto cardeal em volta do oponente; o último desenha a rosa inteira no chão
  astRosePoint(F, view) {
    const O = astFoeOf(F), c = O ? [O.x, O.y - 110] : view.S.fF;
    if (view.astRoseSeq !== F.aseq) { view.astRoseSeq = F.aseq; view.astRoseN = 0; }
    const i = view.astRoseN++ % 4, a = [-Math.PI / 2, 0, Math.PI / 2, Math.PI][i];
    Effects.spawn('astFixed', { p: [c[0] + Math.cos(a) * 80, c[1] + Math.sin(a) * 80], size: 10, life: 0.9 });
    Effects.spawn('astSpark', { p: view.S.fF.slice(), size: 18, life: 0.14 });
  },
  astRoseBlast(F) { const O = astFoeOf(F); Effects.spawn('astRose', { x: O ? O.x : F.x + F.face * 90 }); },
  // Trânsito: a sombra dela cruza o corpo dele como um planeta diante do sol
  astTransitFx(F) {
    const O = astFoeOf(F);
    if (!O) return;
    Effects.spawn('ring', { p: [O.x, O.y - 120], r0: 40, r1: 110, w: 4, color: '255,236,170', life: 0.4 });
    Effects.spawn('astCurve', { pts: astArcPts([O.x, O.y - 120], 110, 200, -20, F.face, 12, 0.3), life: 0.5, w: 2, dash: true, draw: 0.15 });
  },
  // Nadir: a estrela nasce no chão sob ele e sobe
  astNadirStar(F) { const O = astFoeOf(F); Effects.spawn('astFixed', { p: [O ? O.x : F.x, -8], size: 13, life: 0.6 }); },
  astNadirRise(F) {
    const O = astFoeOf(F), x = O ? O.x : F.x + F.face * 90;
    Effects.spawn('astLine', { a: [x, -4], b: [x, -340], life: 0.45, w: 5, draw: 0.06 });
    Effects.spawn('astSpark', { p: [x, -200], size: 40, life: 0.24 });
  },
  // Perseidas: riscos de luz descem em diagonal sobre ele
  astPerseidFx(F) {
    const O = astFoeOf(F);
    if (!O) return;
    for (let i = 0; i < 2; i++) Effects.spawn('astMeteor', { a: [O.x - F.face * (180 + i * 60), O.y - 420 - i * 40], b: [O.x + F.face * (20 - i * 30), O.y - 120 + i * 30], life: 0.25 + i * 0.05 });
  },
  astPerseidDropFx(F) {
    const O = astFoeOf(F);
    if (!O) return;
    Effects.spawn('astMeteor', { a: [O.x - F.face * 240, O.y - 520], b: [O.x, -6], life: 0.2 });
    Effects.spawn('ring', { p: [O.x, -4], r0: 10, r1: 110, w: 4, color: AST_STAR_RGB, life: 0.3 });
  },
  // Retrógrado: o laço desenhado no ar por cima dele
  astRetroLoop(F) {
    const O = astFoeOf(F), x0 = F.x, x1 = O ? O.x + (O.x - F.x) : F.x + F.face * 160, pts = [];
    for (let i = 0; i <= 18; i++) { const u = i / 18; pts.push([lerp(x0, x1, u) - Math.sin(u * TAU) * 40 * F.face, -120 - Math.sin(u * Math.PI) * 170 + Math.cos(u * TAU) * 24]); }
    Effects.spawn('astCurve', { pts, life: 0.9, w: 2.6, dash: true, draw: 0.3, layer: 'front' });
  },
  astSquareFx(F, view) {
    const p = view.S.fF.slice();
    Effects.spawn('astLine', { a: [p[0] - F.face * 50, p[1]], b: p, life: 0.3, w: 2.4, color: AST_BRASS_RGB, draw: 0.04 });
    Effects.spawn('astLine', { a: p, b: [p[0], p[1] - 50], life: 0.3, w: 2.4, color: AST_BRASS_RGB, draw: 0.04 });
  },
  // Prumo: o fio de prumo cai reto e acerta o chão
  astPlumbLand(F) {
    Effects.spawn('astLine', { a: [F.x, -360], b: [F.x, -4], life: 0.35, w: 2.4, color: AST_BRASS_RGB, draw: 0.05 });
    Effects.spawn('ring', { p: [F.x, -4], r0: 10, r1: 100, w: 4, color: AST_BRASS_RGB, life: 0.3 });
    astDust(F.x, 6, 300);
  },
});
