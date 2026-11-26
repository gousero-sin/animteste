// The Cosmos Upgrade — Peri, o Cometa: efeitos dos combos fluidos. Cada combo é uma curva em volta do oponente, e a
// imagem de cada um vem dela: a cauda de poeira que bate depois da passagem (Rasante), o chicote das duas caudas (Cauda
// Dupla), as lascas do núcleo que caem uma a uma (Chuva de Lascas) e o arremesso pela tangente (Captura). Peças e
// ajudas em fx/peri.js.
'use strict';

Object.assign(MVFX_SFX, {
  cmtPassFx: ['cmtPass', 0.7], cmtTailWhip: ['cmtDust', 0.6], cmtChipRain: ['cmtIce', 0.5], cmtSlingFx: ['cmtSling', 0.8],
});

const cmtFoeOfF = F => (typeof G !== 'undefined' && G.M ? G.M.fighters[1 - F.slot] : null);
const cmtFoePos = F => { const O = cmtFoeOfF(F); return O ? [O.x, O.y - 100] : [F.x + F.face * 120, F.y - 100]; };

// a cauda larga num arco: faixa de poeira curva que varre e se desfaz em grãos
FXD.cmtTailArc = {
  layer: 'front', life: 0.32,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 110, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -150) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 20) * DEG, u = Ease.o(Math.min(1, k * 2.2));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.55));
    // meia-lua afilada: grossa no meio, fina nas pontas, a poeira esmaecendo para trás
    const inner = [], outer = [], W = e.w || 20;
    for (let i = 0; i <= 14; i++) {
      const u = i / 14, a = lerp(start, end, u), w = W * Math.sin(Math.PI * u) * (0.4 + 0.6 * u);
      inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]);
      outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
    }
    ctx.globalAlpha = (1 - k * k) * 0.85;
    poly(ctx, inner.concat(outer.reverse())); ctx.closePath();
    ctx.fillStyle = `rgba(${e.rgb || CMT_DUST_RGB},0.8)`; ctx.fill();
    ctx.strokeStyle = 'rgba(22,32,44,0.55)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,243,210,0.9)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    poly(ctx, inner.slice(7)); ctx.stroke();
  },
};
// uma lasca que cai do alto até o alvo, deixando o risco (Chuva de Lascas)
FXD.cmtFallChip = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const k = clamp((age - (e.delay || 0)) / 0.22, 0, 1);
    if (age < (e.delay || 0)) return;
    const x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, Ease.i2(k)), fade = age > (e.delay || 0) + 0.22 ? 1 - (age - (e.delay || 0) - 0.22) / 0.2 : 1;
    if (fade <= 0) return;
    ctx.globalAlpha = fade;
    const g = ctx.createLinearGradient(x, y - 90, x, y);
    g.addColorStop(0, `rgba(${CMT_ICE_RGB},0)`); g.addColorStop(1, `rgba(${CMT_ICE_RGB},0.9)`);
    ctx.strokeStyle = g; ctx.lineWidth = 8; ctx.lineCap = 'round'; poly(ctx, [[x - (e.x1 - e.x0) * 0.2, y - 90], [x, y]]); ctx.stroke();
    cmtShard(ctx, x, y, 8, Math.PI / 2 + (e.spin || 0) * age, true);
  },
};

Object.assign(FXP.moves, {
  // a passagem: o risco de cometa no caminho e a cauda de poeira que bate atrás, no oponente
  cmtPassFx(F, view) {
    const h = cmtHeadOf(F, view), p = cmtFoePos(F);
    Effects.spawn('cmtStreak', { a: [h[0] - F.face * 200, h[1] + 20], b: h, w: 16, life: 0.26 });
    Effects.spawn('cmtTailArc', { p, r: 90, face: -F.face, a0: -160, a1: 30, w: 10, life: 0.24 });
    Particles.burst(PT.DUST, p[0], p[1] + 40, 6, { dir: F.face > 0 ? 0 : 180, spread: 60, speed: 280, size: 12, life: 0.5, alpha: 0.35, grow: 1.5, drag: 3.4, rgb: CMT_DUST_ARR });
  },
  // as caudas batem: a de poeira larga, por cima, num arco
  cmtTailWhip(F, view) {
    const p = view.S.head ? view.S.head.slice() : [F.x, F.y - 160];
    Effects.spawn('cmtTailArc', { p: [p[0], p[1] + 40], r: 130, face: F.face, a0: -170, a1: 10, w: 14, life: 0.28 });
    if (view.extra) for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, F.face * 1200, -600);
    if (cmtK4()) Kairos.gust(F.x, F.face * 700, 260);
  },
  // as lascas do núcleo descem uma a uma no oponente
  cmtChipRain(F, view) {
    const O = cmtFoeOfF(F), h = cmtHeadOf(F, view), x1 = O ? O.x : F.x + F.face * 90;
    for (let i = 0; i < 3; i++) {
      Effects.spawn('cmtFallChip', { x0: h[0] + (i - 1) * 30, y0: h[1] - 260 - i * 40, x1: x1 + (i - 1) * 14, y1: (O ? O.y : 0) - 150, delay: 0.05 + i * 0.085, spin: 6 + i, life: 0.55 + i * 0.09 });
    }
    if (view.extra) { view.extra.pulse = 1; view.extra.chips.kick(h[0], h[1], 300); }
  },
  // a captura solta: o oponente sai pela tangente
  cmtSlingFx(F, view) {
    const p = cmtFoePos(F), h = cmtHeadOf(F, view);
    Effects.spawn('cmtStreak', { a: h, b: [p[0] + F.face * 120, p[1] - 30], w: 18, rgb: CMT_ION_RGB, life: 0.3 });
    Effects.spawn('ring', { p, r0: 10, r1: 130, w: 5, color: CMT_ION_RGB, life: 0.24 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.25, n: 12, alpha: 0.4 });
    if (cmtK4()) { Kairos.impactFrame(2, { ink: [10, 20, 44], paper: [216, 241, 255] }); Kairos.shot('push', { dir: F.face }); }
    Camera.shake(9, 0.25);
  },
});
