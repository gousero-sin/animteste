// The Cosmos Upgrade — Pulsara, a Estrela Giratória: efeitos dos dez combos fluidos. Cada combo gira num eixo diferente,
// e o efeito mostra o eixo: as fitas que chicoteiam (Três Voltas, Diagonal, Troca de Polo), o compasso riscado no chão
// com a mão que crava (Compasso), a hélice que sobe e solta (Hélice, Eixo Inclinado), o cruzamento por baixo do braço
// (Troca de Polo) e a mão dada que gira com o oponente (Pas de Deux). Só apresentação.
'use strict';

Object.assign(MVFX_SFX, {
  plsRibbonLash: ['plsRibbon', 0.8], plsCompassFx: ['plsTurn', 0.6], plsStabFx: ['plsSnap', 0.7], plsHelixDrop: ['plsDrill', 0.8],
  plsCrossFx: ['plsRibbon', 0.6], plsCatchFx: ['plsSnap', 0.5],
});

// o círculo riscado no chão pela perna de eixo: uma elipse que se fecha e fica um instante
FXD.plsCompass = {
  layer: 'back', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, sweep = Math.min(1, age / 0.18), R = e.r || 120, f = e.face || 1;
    ctx.save();
    ctx.translate(e.x, 2); ctx.scale(1, 0.2);
    ctx.globalAlpha = 1 - k * k;
    ctx.lineCap = 'round';
    ctx.strokeStyle = PLS_FX_INK; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(0, 0, R, f > 0 ? Math.PI : 0, (f > 0 ? Math.PI : 0) + f * TAU * sweep, f < 0); ctx.stroke();
    ctx.strokeStyle = `rgb(${PLS_CYAN_RGB})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, R, f > 0 ? Math.PI : 0, (f > 0 ? Math.PI : 0) + f * TAU * sweep, f < 0); ctx.stroke();
    ctx.restore();
  },
};
// a hélice: duas espirais de luz em volta de um eixo vertical
FXD.plsHelix = {
  life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), H = e.h || 240, R = e.r || 46;
    ctx.lineCap = 'round';
    for (let s = 0; s < 2; s++) {
      const pts = [];
      for (let i = 0; i <= 24; i++) { const u = i / 24, a = u * TAU * 2 + s * Math.PI + age * 18; pts.push([x + Math.cos(a) * R * (1 - u * 0.4), y - u * H]); }
      ctx.strokeStyle = `rgba(16,22,34,${0.6 * (1 - k)})`; ctx.lineWidth = 6; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = `rgba(${s ? PLS_MAG_RGB : PLS_CYAN_RGB},${1 - k})`; ctx.lineWidth = 3; poly(ctx, pts); ctx.stroke();
    }
  },
};

Object.assign(FXP.moves, {
  // as fitas batem junto com o golpe: as duas recebem um empurrão na direção do giro
  plsRibbonLash(F, view) {
    const ex = view.extra, p = plsPt(view, 'head');
    if (ex) { for (const R of ex.rib) if (R.ready) R.kick(p[0], p[1], F.face * 900, -300, 260); ex.spin = Math.max(ex.spin, 1.2); }
    Effects.spawn('plsArc', { p, r: 110, a0: -170, a1: 150, face: F.face, flat: 0.45, life: 0.24, rgb: PLS_CYAN_RGB });
  },
  plsCompassFx(F, view) {
    Effects.spawn('plsCompass', { x: F.x, r: 110, face: F.face });
    plsDust(F.x + F.face * 80, 4, 200);
    void view;
  },
  // a mão crava: o risco desce reto da mão até o chão
  plsStabFx(F, view) {
    const p = plsPt(view, 'hF');
    Effects.spawn('plsStreak', { p, a: Math.PI / 2, len: 120, w: 10 });
    Effects.spawn('ring', { p: [p[0], -2], r0: 6, r1: 90, squash: 0.22, w: 3, color: PLS_CYAN_RGB, life: 0.24 });
    Camera.shake(5, 0.16);
  },
  // a hélice solta para baixo
  plsHelixDrop(F, view) {
    const p = plsPt(view, 'hip');
    Effects.spawn('plsHelix', { p: [p[0], p[1] + 120], h: 260, r: 50 });
    Particles.burst(PT.STREAK, p[0], p[1], 8, { dir: 90, spread: 24, speed: 900, size: 2.2, life: 0.24, drag: 1, alpha: 0.8, rgb: [190, 240, 255] });
  },
  // por baixo do braço: a linha de troca de lado no chão (de onde ela estava para onde vai)
  plsCrossFx(F, view) {
    Effects.spawn('plsStreak', { p: [F.x, -30], a: 0, len: 150, w: 8, rgb: PLS_MAG_RGB });
    if (view.extra) view.extra.spin = 1.4;
  },
  // pegou a mão: um anel pequeno entre as mãos, os dois presos no mesmo centro
  plsCatchFx(F, view) {
    const p = plsPt(view, 'hF');
    Effects.spawn('ring', { p, r0: 30, r1: 6, w: 3, color: PLS_MAG_RGB, life: 0.18 });
    Effects.spawn('plsStar', { p, size: 22, rgb: PLS_MAG_RGB, life: 0.16 });
  },
});
