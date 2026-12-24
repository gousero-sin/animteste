// Lentera: o gancho de cada quadro (a luz e o balanço da lamparina), o cone de sombra do golpe e as cenas fora da luta:
// na entrada a figura se apresenta em sombra grande na tela, e na vitória ela agradece à plateia.
'use strict';

// a sombra do teatro: a silhueta do boneco cresce atrás dele numa roda de luz (entrada e vitória)
FXD.ltrPlay = {
  layer: 'back', life: 2.4,
  draw(ctx, e, age, env) {
    const F = env.M && env.M.fighters[e.slot];
    if (!F || F.anim !== e.anim) { e.life = Math.min(e.life, age + 0.25); e.anim = F ? F.anim : e.anim; e.out = true; }
    const k = clamp(age / 0.5, 0, 1), a = k * clamp((e.life - age) / 0.4, 0, 1), f = F ? F.face : 1, x = e.x + f * 30, y = -190, R = 190;
    const g = ctx.createRadialGradient(x, y, 20, x, y, R);
    g.addColorStop(0, `rgba(255,232,180,${0.92 * a})`); g.addColorStop(0.72, `rgba(255,196,110,${0.7 * a})`); g.addColorStop(0.96, `rgba(201,118,43,${0.4 * a})`); g.addColorStop(1, 'rgba(201,118,43,0)');
    ctx.fillStyle = g; circle(ctx, x, y, R); ctx.fill();
    ctx.save(); circle(ctx, x, y, R * 0.95); ctx.clip();
    const bow = Math.sin(clamp((age - e.bow) / 0.9, 0, 1) * Math.PI) * 0.55, h = 210 * (0.86 + 0.14 * Ease.o(k)), w = h * 0.8;
    ctx.translate(x, y + 128); ctx.rotate(bow * f); ltrTrace(ctx, ltrShapePts({ id: 'SN', wall: 0 }, [-w / 2, -h, w, h], f));
    ctx.fillStyle = `rgba(${LTR_INK_RGB},${0.9 * a})`; ctx.fill('nonzero');
    ctx.restore();
  },
};
// o cone de sombra: do que bateu até onde a sombra cai, uma lâmina de tinta que se abre com a mesma conta da regra
function ltrDrawCone(ctx, sh, a, rgb) {
  const box = ltrShadowBox(sh), P = [sh.px, -sh.py], up = sh.wall ? [sh.x, box[1]] : [sh.x + box[2] / 2, 0], dn = sh.wall ? [sh.x, box[1] + box[3]] : [sh.x - box[2] / 2, 0];
  const g = ctx.createLinearGradient(P[0], P[1], sh.x, -sh.y);
  g.addColorStop(0, `rgba(${LTR_INK_RGB},0)`); g.addColorStop(0.18, `rgba(${LTR_INK_RGB},${0.48 * a})`); g.addColorStop(1, `rgba(${LTR_INK_RGB},${0.2 * a})`);
  ltrDFill(ctx, [[P[0], P[1] - 9], up, dn, [P[0], P[1] + 9]], g, null);
  ltrDLine(ctx, [[P[0], P[1] - 9], up], `rgba(${rgb},${0.55 * a})`, 1.6); ltrDLine(ctx, [[P[0], P[1] + 9], dn], `rgba(${rgb},${0.55 * a})`, 1.6);
}

Object.assign(FXP.moves, {
  'frame.lentera'(F, view) {
    if (!view || !view.S || !F.ltrSh || typeof GAME === 'undefined') return;
    ltrEnsureScene(F);
    ltrSwingStep(F);
    if (F.st === 'run' && F.af % 9 === 0) ltrDust(view.S.fB[0], 16, 2);
    if (F.anim === 'intro' && F.af === 22) { Effects.spawn('ltrPlay', { x: F.x, slot: F.slot, anim: 'intro', life: 1.6, bow: 0.6 }); Sound.sfx('ltrMotif', 0.6); }
    if (F.anim === 'victory' && F.af === 16) { Effects.spawn('ltrPlay', { x: F.x, slot: F.slot, anim: 'victory', life: 3, bow: 1.9 }); Sound.sfx('ltrMotif', 0.7, { pitch: 1.12 }); }
    if (F.anim === 'timeLose' && F.af === 10) Sound.sfx('ltrMute', 0.5);
    if (F.anim && F.anim.startsWith('fid.') && F.af === 8 && view.extra) { view.extra.flick(0.4); Sound.sfx('ltrSticks', 0.18); }
  },
});
