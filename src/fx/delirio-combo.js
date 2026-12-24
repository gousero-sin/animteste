// Delírio: os efeitos dos dez combos fluidos (o fim de cada um tem uma imagem própria do sonho).
'use strict';

// o espelho do "Do Outro Lado": uma lâmina de vidro alta que racha do centro e cai em cacos
FXD.dlrMirror = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, x = e.x, H = 220, W = 70, crack = clamp(k * 3, 0, 1), fall = Math.max(0, k - 0.35) / 0.65;
    ctx.globalAlpha = 1 - fall;
    dlrDFill(ctx, [[x - W / 2, -H], [x + W / 2, -H], [x + W / 2, 0], [x - W / 2, 0]], 'rgba(232,246,255,0.32)', DLR_INK, 3);
    ctx.strokeStyle = `rgba(${DLR_VIOLET_RGB},0.6)`; ctx.lineWidth = 2; poly(ctx, [[x - W / 2 + 8, -H + 10], [x - W / 2 + 26, -H + 60]]); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,252,246,0.9)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3, L = W * 0.9 * crack; poly(ctx, [[x, -H / 2], [x + Math.cos(a) * L * 0.5, -H / 2 + Math.sin(a) * L], [x + Math.cos(a + 0.3) * L * 0.6, -H / 2 + Math.sin(a + 0.3) * L * 2]]); ctx.stroke(); }
  },
};
Object.assign(MVFX_SFX, {
  dlrWhipFx: ['dlrWhip', 0.6], dlrSinkFx: ['dlrMelt', 0.8], dlrEruptFx: ['dlrSplat', 0.8], dlrWingBurstFx: ['dlrFlap', 1], dlrMirrorFx: ['dlrGlass', 0.9],
  dlrDanceFx: ['dlrLaugh', 0.6], dlrSpinFx: ['whoosh', 0.6], dlrPincaOpenFx: ['dlrClack', 0.7], dlrTailFx: ['dlrWhip', 0.5], dlrTailSlamFx: ['dlrTailSlam', 0.8], dlrMothCloudFx: ['dlrMoth', 0.9], dlrCoilFx: ['dlrSquish', 0.3],
});
(() => {
  const foe = F => (typeof G !== 'undefined' && G.M ? G.M.fighters[1 - F.slot] : null);
  Object.assign(FXP.moves, {
    // o tentáculo enrola antes de soltar: um anel lilás espremido na ponta
    dlrCoilFx(F, v) { const T = v.extra && v.extra.tentPts, p = T ? T[T.length - 1] : v.S.eF; dlrWob(p[0], p[1], 6, 42, 2, 3, DLR_LILAC_RGB, 0.22, { squash: 0.7 }); },
    // Mil Dedos: três chicotadas de ventosas em leque saindo da ponta do tentáculo
    dlrWhipFx(F, v) { const T = v.extra && v.extra.tentPts, p = T ? T[T.length - 1] : v.S.hF; for (let i = 0; i < 3; i++) dlrArcAt(p[0] - F.face * 50, p[1] + (i - 1) * 24, F.face, 54 + i * 10, -70 + i * 20, 40, 10, DLR_LILAC_RGB, 'suck', 0.2 + i * 0.04); },
    // Afundar no Colchão: ele afunda na poça e ela estoura debaixo do rival
    dlrSinkFx(F) { Effects.spawn('dlrPool', { x: F.x, w: 90, grow: 1, life: 0.7 }); dlrPuffAt(F.x, -20, 8, 12, { speed: 90 }); },
    dlrEruptFx(F) { const O = foe(F), x = O ? O.x : F.x + F.face * 90; Effects.spawn('dlrPool', { x, w: 100, grow: -1, life: 0.5 }); dlrPuffAt(x, -30, 14, 16, { dir: -90, spread: 70, speed: 380, rise: 120 }); dlrChunks(x, -20, 6); Camera.shake(6, 0.2); },
    // Sonho de Voar: as asas abrem de uma vez numa nuvem de pó e mariposas
    dlrWingBurstFx(F, v) { const S = v.S; dlrFx('dlrGlitter', S.neck[0], S.neck[1] + 20, { n: 26, r: 110, life: 1 }); dlrFx('dlrMoths', S.neck[0], S.neck[1], { n: 5, size: 8, speed: 320 }); dlrWob(S.neck[0], S.neck[1] + 20, 30, 180, 2, 5, DLR_AMBER_RGB, 0.4, { squash: 0.6 }); },
    // Do Outro Lado do Espelho: o espelho entre os dois racha e ele já está do outro lado
    dlrMirrorFx(F) { const O = foe(F), x = O ? (O.x + F.x) / 2 : F.x + F.face * 50; Effects.spawn('dlrMirror', { x }); dlrFx('dlrShards', x, -110, { n: 10, size: 8, speed: 380, spread: 300 }); },
    // Dança da Febre Alta: o calor gira em volta dele
    dlrDanceFx(F) { dlrFx('dlrHeat', F.x, 0, { w: 160, h: 200, n: 7, life: 0.6 }); dlrWob(F.x, -6, 40, 150, 2, 5, DLR_FEVER_RGB, 0.4, { squash: 0.2 }); },
    dlrSpinFx(F, v) { Effects.spawn('dlrWobble', { follow: () => v.S.hip, r0: 40, r1: 90, n: 2, w: 5, squash: 0.35, rgb: DLR_FEVER_RGB, life: 0.3 }); },
    // Pinça Sonâmbula: a pinça abre grande antes de fechar
    dlrPincaOpenFx(F, v) { Effects.spawn('dlrClack', { follow: () => v.S.hF, dir: F.face, r: 46, open: 1.1, life: 0.2 }); dlrPuffAt(...v.S.eF, 5, 9, { speed: 60 }); },
    // Cauda de Pesadelo: o arco enorme de escamas e a batida no chão
    dlrTailFx(F) { dlrArcAt(F.x - F.face * 20, -70, F.face, 120, -150, 30, 16, DLR_SCALE_RGB, 'scale', 0.24); },
    dlrTailSlamFx(F) { const x = F.x + F.face * 110; dlrWob(x, -4, 20, 200, 2, 6, '243,230,200', 0.4, { squash: 0.2 }); Particles.burst(PT.DUST, x, -4, 10, { dir: -90, spread: 170, speed: 300, size: 15, flat: 0.3, life: 0.6, alpha: 0.35, grow: 1.6, drag: 3.4, rgb: DUST_RGB }); Camera.shake(9, 0.26); },
    // Coice de Mariposa: a nuvem de mariposas que levanta do coice
    dlrMothCloudFx(F) { dlrFx('dlrMoths', F.x + F.face * 60, F.y - 90, { n: 9, size: 9, dir: F.face > 0 ? -40 : -140, spread: 120, speed: 300 }); dlrFx('dlrGlitter', F.x + F.face * 60, F.y - 90, { n: 20, r: 90 }); },
  });
})();
