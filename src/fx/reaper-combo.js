// Ceifador de Sangue (motor 4.5) — as peças dos dez combos fluidos. Tudo some em até 30 quadros.
//   Debulha          grãos de palha saltam a cada batida do conto (mangual)
//   Eito Aberto      atrás dele fica uma faixa de palha cortada; no giro, o manto abre
//   Sete Palmos      a ponta risca um retângulo no chão em volta do rival (apaga em 20 quadros)
//   Joeira           a peneira: um anel de palha a cada quique
//   Volta do Coveiro o conto fincado e o rastro da volta em volta do cabo
//   Terra Batida     poeira de cal a cada bota; a pá de chapa e o anel de ferro chato
//   Carreira de Cova a foice largada que cai de ponta e crava na frente do rival
//   Pá de Cal        a nuvem branca (a única coisa clara do kit), 30 quadros
//   Espantalho       os braços abertos do rival no cabo e a palha que voa
//   Meia-Volta       o calcanhar na terra e o giro sobre a foice fincada
'use strict';

// a faixa de palha cortada atrás dele (Eito Aberto): talos deitados que somem
FXD.cefFaixaPalha = {
  life: 0.5, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed || 3);
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const x = lerp(e.x0, e.x1, rr()), a = (rr() - 0.5) * 0.8 + (e.face > 0 ? 0 : Math.PI), l = 10 + rr() * 14;
      ctx.strokeStyle = '#5a4520'; ctx.lineWidth = 3.4; poly(ctx, [[x, -2], [x + Math.cos(a) * l, -2 - Math.abs(Math.sin(a)) * l * 0.3]]); ctx.stroke();
      ctx.strokeStyle = '#c9a45a'; ctx.lineWidth = 1.6; poly(ctx, [[x, -2], [x + Math.cos(a) * l, -2 - Math.abs(Math.sin(a)) * l * 0.3]]); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
};
// a cova riscada (Sete Palmos): quatro riscos no chão em volta do rival, um por estocada
FXD.cefCovaRet = {
  life: 20 / 60, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, x = e.x, w = 70, n = e.n;
    ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round';
    // o retângulo visto de lado vira um losango achatado no piso: dois lados longos e as duas cabeceiras
    const P = [[x - w, 0], [x - w * 0.6, -14], [x + w, -14], [x + w * 0.6, 0]];
    for (let i = 0; i <= n && i < 4; i++) {
      const a = P[i], b = P[(i + 1) % 4];
      ctx.strokeStyle = '#1c0105'; ctx.lineWidth = 5; poly(ctx, [a, b]); ctx.stroke();
      ctx.strokeStyle = i === n ? '#e8283e' : '#8e0717'; ctx.lineWidth = 2.4; poly(ctx, [a, b]); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
};
// a nuvem de cal (Pá de Cal): branca, opaca, com contorno; 30 quadros
FXD.cefNuvemCal = {
  life: 0.5, layer: 'front',
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed || 5);
    ctx.globalAlpha = Math.min(1, age * 10) * (1 - k * k);
    for (let i = 0; i < 9; i++) {
      const a = rr() * TAU, d = rr() * 50 * (0.6 + k), r = (22 + rr() * 22) * (0.8 + k * 0.7);
      const cx = x + Math.cos(a) * d * 1.4, cy = y + Math.sin(a) * d * 0.8 - k * 30;
      ctx.fillStyle = '#5a5550'; circle(ctx, cx, cy, r + 2.4); ctx.fill();
      ctx.fillStyle = i % 3 ? '#ece8dc' : '#f7f4ec'; circle(ctx, cx, cy, r); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
};

const cefFxPalha = (x, y, n = 8, speed = 360) => Particles.burst(PT.DEBRIS, x, y, n, { dir: -90, spread: 150, speed, size: 3, life: 0.5, drag: 1, grav: 900, spin: 18, rgb: [201, 164, 90] });
const cefFxCal = (x, y, n = 6) => Particles.burst(PT.DUST, x, y, n, { dir: -90, spread: 140, speed: 220, size: 14, flat: 0.3, life: 0.45, alpha: 0.5, grow: 1.6, drag: 3.4, rgb: [236, 232, 220] });
const cefFxRival = F => {
  const M = typeof G !== 'undefined' && G && G.M ? G.M : null;
  return M ? M.fighters[1 - F.slot] : null;
};

Object.assign(MVFX_SFX, {
  cefEitoFx: ['cefPalha', 0.35], cefMantoFx: ['cefPano', 0.7], cefCovaRiscoFx: ['cefSilvo', 0.3], cefJoeiraFx: ['cefPa', 0.5], cefMastroFx: ['cefSilvo', 0.7],
  cefViraFx: ['cefSilvo', 0.5], cefGraosFx: ['cefPalha', 0.6], cefCalFx: ['cefCal', 0.4], cefCalNuvemFx: ['cefCal', 0.9], cefLargaFx: ['cefSilvo', 0.5],
  cefCravaFx: ['cefCrava', 0.8], cefEspantalhoFx: ['cefPano', 0.8], cefPaFx: ['cefPa', 0.7],
});

Object.assign(FXP.moves, {
  // Eito Aberto: cada passo deixa uma faixa de palha cortada atrás dele
  cefEitoFx(F) { Effects.spawn('cefFaixaPalha', { x0: F.x - F.face * 30, x1: F.x + F.face * 60, face: F.face, seed: (F.mf * 7 + 3) | 0 }); cefFxPalha(F.x + F.face * 140, -60, 5); },
  // o giro inteiro: o manto abre (o forro rubro aparece)
  cefMantoFx(F, view) { if (cefK4()) Kairos.gust(F.x, F.face * 600, 260); for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, F.face * 900, -300); },
  // Sete Palmos: um risco por estocada, em volta do rival (n pelo quadro do golpe)
  cefCovaRiscoFx(F) {
    const O = cefFxRival(F), x = O ? O.x : F.x + F.face * 138, n = F.mf >= 22 ? 3 : F.mf >= 18 ? 2 : F.mf >= 13 ? 1 : 0;
    Effects.spawn('cefCovaRet', { x, n });
    Particles.burst(PT.SPARK, x + (n % 2 ? 60 : -60), -4, 4, { dir: -90, spread: 120, speed: 260, size: 2, life: 0.25, drag: 4, grav: 900, rgb: [255, 220, 200] });
  },
  // Joeira: o anel de palha da peneira a cada quique
  cefJoeiraFx(F) { const O = cefFxRival(F), x = O ? O.x : F.x + F.face * 124, y = O ? O.y - 40 : -150; Effects.spawn('ring', { p: [x, y], r0: 10, r1: 80, w: 4, color: '201,164,90', life: 0.22, squash: 0.35 }); cefFxPalha(x, y, 10, 300); },
  // Volta do Coveiro: o rastro da volta em volta do cabo fincado
  cefMastroFx(F, view) { Effects.spawn('cefArco', { follow: () => view.S.hF, r: 70, face: F.face, a0: -90, a1: 270, w: 14, life: 0.3 }); },
  // Debulha: a foice vira no ar e os grãos saltam a cada batida
  cefViraFx(F, view) { Effects.spawn('cefArco', { follow: () => view.S.hF, r: 90, face: F.face, a0: 0, a1: 300, w: 12, life: 0.2 }); },
  cefGraosFx(F) { const x = F.x + F.face * 120; cefFxPalha(x, -80, 12, 420); Particles.burst(PT.DEBRIS, x, -80, 6, { dir: -90, spread: 120, speed: 300, size: 2.2, life: 0.45, drag: 1, grav: 1100, spin: 10, rgb: [236, 208, 138] }); },
  // Terra Batida: cal a cada bota
  cefCalFx(F) { cefFxCal(F.x + F.face * 90, -6, 5); },
  // Pá de Cal: a nuvem branca
  cefCalNuvemFx(F) { Effects.spawn('cefNuvemCal', { p: [F.x + F.face * 112, -70], seed: (F.x | 0) & 255 }); Camera.shake(4, 0.15); },
  // Carreira de Cova: a foice largada e a lâmina que crava de ponta
  cefLargaFx(F, view) { Effects.spawn('cefArco', { follow: () => view.S.sh, r: 90, face: F.face, a0: 200, a1: 40, w: 12, life: 0.2 }); },
  cefCravaFx(F) { const x = F.x + F.face * 156; Particles.burst(PT.DEBRIS, x, -4, 8, { dir: -90, spread: 100, speed: 420, size: 4, life: 0.5, drag: 0.6, grav: 1500, spin: 12, rgb: [92, 70, 54] }); Camera.shake(5, 0.16); },
  // Espantalho: a palha voa dos braços abertos
  cefEspantalhoFx(F) { const O = cefFxRival(F), x = O ? O.x : F.x + F.face * 40, y = O ? O.y - 80 : -250; cefFxPalha(x, y, 14, 380); },
  // a pá de chapa no peito: o anel de ferro chato
  cefPaFx(F) { Effects.spawn('ring', { p: [F.x + F.face * 130, -120], r0: 12, r1: 110, w: 7, color: '201,204,212', life: 0.22, squash: 0.45 }); },
});
