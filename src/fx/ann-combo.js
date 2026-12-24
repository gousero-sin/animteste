// Ann: extras dos combos fluidos: a LÁPIDE que despenca, crava e estoura (Grilhão Selado, Selo da Lápide) e a GARRA QUE
// ARRASTA o rival pela trinca até a Ann emergir (Trilha da Garra). Só apresentação.
'use strict';

const ANV_TS_DROP = 0.1, ANV_TS_CRACK = 0.42, ANV_TS_BURST = 0.62;
// a laje: lápide alta de topo em ogiva, prisma de faces (clara, escura) e a quina branca no meio
function anvDSlab(ctx, x, y0, W, H, crack, seed, a) {
  const top = y0 - H, pts = [[x - W * 0.5, y0], [x - W * 0.52, top + H * 0.28], [x - W * 0.3, top + H * 0.08], [x, top], [x + W * 0.3, top + H * 0.08], [x + W * 0.52, top + H * 0.28], [x + W * 0.5, y0]];
  ctx.globalAlpha = a * 0.72;
  anvDFill(ctx, pts, ANV_C.deep, null);
  ctx.globalAlpha = a * 0.55;
  anvDFill(ctx, [pts[0], pts[1], pts[2], pts[3], [x - W * 0.06, y0]], ANV_C.facet, null);
  anvDFill(ctx, [pts[3], pts[4], pts[5], pts[6], [x + W * 0.1, y0]], 'rgba(8,13,22,0.6)', null);
  ctx.globalAlpha = a;
  anvDFill(ctx, pts, null, ANV_INK, 3);
  ctx.strokeStyle = `rgba(${ANV_EDGE_RGB},0.9)`; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  poly(ctx, [[x, top + 4], [x - W * 0.04, y0 - H * 0.12]]); ctx.stroke();
  poly(ctx, [pts[1], pts[2], pts[3]]); ctx.stroke();
  // a runa gravada: o traço da garra (três riscos que se encontram)
  ctx.strokeStyle = `rgba(${ANV_CYAN_RGB},${0.7 * a})`; ctx.lineWidth = 2.2;
  const ry = top + H * 0.36;
  for (const o of [-1, 0, 1]) poly(ctx, [[x + o * W * 0.16, ry - 26], [x + o * W * 0.05, ry + 12]]), ctx.stroke();
  anvDGlow(ctx, [x, ry], 70, 0.55 * a);
  if (crack > 0) {
    const rr = rng(seed); ctx.strokeStyle = `rgba(240,252,255,${0.5 + crack * 0.5})`; ctx.lineWidth = 1.3;
    for (let i = 0; i < 7; i++) {
      let px = x + (rr() - 0.5) * W * 0.8, py = y0 - rr() * H * 0.9;
      const seg = [[px, py]];
      for (let j = 0; j < 1 + 4 * crack; j++) { px += (rr() - 0.5) * 22; py += (rr() - 0.5) * 26; seg.push([px, py]); }
      poly(ctx, seg); ctx.stroke();
    }
  }
}
// a Lápide: despenca do alto sobre onde o rival está, crava (poeira e anel), trinca e estoura em cacos
FXD.anvTombstone = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age, env) {
    if (e.x === undefined) {
      const O = anvFOf(env, e.slot), S = e.view && e.view.S;
      e.x = S ? (S.fF[0] + S.fB[0]) / 2 : O ? O.x : 0; e.H = 250; e.W = 104;
    }
    const x = e.x, drop = Math.min(1, age / ANV_TS_DROP), y0 = -(1 - Ease.i(drop)) * 420;
    if (age >= ANV_TS_BURST) {
      if (!e.burst) {
        e.burst = true;
        anvShardsAt(x, -e.H * 0.5, 22, -90, 700, 8, 260); anvMistAt(x, 12, 0);
        Effects.spawn('ring', { p: [x, -e.H * 0.5], r0: 30, r1: 230, w: 7, color: ANV_EDGE_RGB, life: 0.3 });
        Sound.sfx('anvShatter', 0.8, { pitch: 0.8 });
        if (anvK4()) Kairos.debris('anvShard', x, -e.H * 0.5, 6, { speed: 640, size: 10, spread: 260, color: 0x163a5f, life: 1.3 });
      }
      return;
    }
    if (drop >= 1 && !e.land) {
      e.land = true;
      anvSpikeRow(x - 90, x + 90, 7, 40, { w: 14, sweep: 0.06, life: 0.5 });
      Particles.burst(PT.DUST, x, -4, 10, { dir: -90, spread: 170, speed: 260, size: 18, life: 0.6, alpha: 0.4, grow: 1.6, drag: 3, rgb: ANV_MIST_ARR });
      Camera.shake(8, 0.2);
    }
    // a sombra que cresce antes da queda
    ctx.globalAlpha = 0.4 * drop; ctx.fillStyle = 'rgba(8,13,22,1)'; ctx.beginPath(); ctx.ellipse(x, -1, e.W * 0.7 * (0.5 + drop * 0.5), 8, 0, 0, TAU); ctx.fill();
    // o rastro de geada da queda
    if (drop < 1) {
      ctx.globalAlpha = 0.5; ctx.strokeStyle = `rgba(${ANV_EDGE_RGB},0.7)`; ctx.lineWidth = 2;
      for (const o of [-0.3, 0, 0.3]) poly(ctx, [[x + o * e.W, y0 - e.H - 10], [x + o * e.W, y0 - e.H - 140 * (1 - drop)]]), ctx.stroke();
    }
    const crack = clamp((age - ANV_TS_CRACK) / (ANV_TS_BURST - ANV_TS_CRACK), 0, 1), shake = crack > 0 ? Math.sin(age * 140) * 1.6 * crack : 0;
    anvDSlab(ctx, x + shake, y0, e.W, e.H, crack, e.seed, 1);
    ctx.globalAlpha = 1;
  },
};

// a Garra que arrasta: as três unhas saem do chão atrás do rival (do lado da Ann) e o levam pela trinca acesa
FXD.anvDragClaw = {
  layer: 'front', life: 1.2,
  draw(ctx, e, age, env) {
    const F = anvFOf(env, e.by), O = anvFOf(env, 1 - e.by), v = e.view;
    const on = F && O && F.st === 'attack' && F.mv === 'LCF' && F.mf <= 36;
    if (!on || !v || !v.S) {
      if (!e.done && v && v.S) { e.done = true; anvShardsAt(e.lx || 0, -30, 10, -90, 380, 6); }
      e.life = age; return;
    }
    const d = F.face, f = F.mf + (env.alpha || 0), S = v.S, fx = (S.fF[0] + S.fB[0]) / 2;
    e.lx = fx;
    const rise = Ease.back(clamp((f - 10) / 4, 0, 1)), sink = clamp((f - 31) / 5, 0, 1), H = 96 * rise * (1 - sink);
    // a trinca: do ponto onde a garra agarrou até o rival
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const rr = rng(e.seed), n = 10, crack = [];
    for (let i = 0; i <= n; i++) crack.push([lerp(e.x0, fx - d * 24, i / n), -1 + (i % n ? (rr() - 0.5) * 5 : 0)]);
    ctx.strokeStyle = ANV_INK; ctx.lineWidth = 6; poly(ctx, crack); ctx.stroke();
    ctx.strokeStyle = `rgba(${ANV_CYAN_RGB},0.85)`; ctx.lineWidth = 2.4; poly(ctx, crack); ctx.stroke();
    anvDGlow(ctx, [fx - d * 30, -6], 80, 0.6 * (1 - sink));
    for (let i = 1; i < n; i += 2) anvSpikeAt(ctx, crack[i][0], 9, (10 + rr() * 14) * (1 - sink * 0.6), -d * 0.35, i % 4 === 1);
    ctx.restore();
    // as unhas: atrás dos pés do rival, curvadas para frente (prendem e empurram)
    if (H > 2) anvDGarraClaws(ctx, fx - d * 34, d, H, f, 0.8);
    // cacos arrancados do chão a cada passo do arrasto
    if (F.mf !== e.lf && F.mf % 3 === 0 && sink === 0) { e.lf = F.mf; anvShardsAt(fx + d * 10, -6, 2, d > 0 ? -50 : -130, 300, 5, 50); }
  },
};
{
  const base = FXP.moves.anvGarraFx;
  FXP.moves.anvGarraFx = (F, view) => {
    base(F, view);
    if (F.mv !== 'LCF') return;
    const v = anvFoeView(F), S = v && v.S, x0 = S ? (S.fF[0] + S.fB[0]) / 2 : F.x + F.face * ANV_CB_GAP;
    Effects.spawn('anvDragClaw', { by: F.slot, view: v, x0: x0 - F.face * 30, life: 1.2 });
  };
}
