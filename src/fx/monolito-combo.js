// Monge Feiticeiro da Gravidade: as peças dos dez combos fluidos. Cada combo é uma cena de peso:
//  LC  Rosário de Pedra     uma conta sai do mala a cada palma e gira em volta do rival; na última, as contas se juntam
//  LCF Avalanche que Anda   seixos rolando à frente das palmas; a laje em pé que leva o rival
//  LCD Afundar o Chão       a cratera em volta das pernas do rival, mais funda a cada palma; o arranque
//  LCU Pena e Chumbo        o anel de leveza sob os dois no ar; a virada do peso (a mão em punho e a linha que cai)
//  LCB O Baixo de Lado      as setas de prumo que viram de lado: o "baixo" do rival aponta para trás do monge
//  KC  Cinco Pedras         uma pedra em cada sola; a última vira laje e voa
//  KCF Surfar a Laje        a laje sob os pés dele, deslizando com o rasto de poeira; ela estoura no fim
//  KCD Rachar a Base        as rachaduras que correm do pé dele até o rival
//  KCU Escada de Lajes      três degraus de pedra que aparecem e esfarelam
//  KCB Pêndulo              o fio de gravidade da palma até o peito do rival e o arco do balanço
'use strict';

// as contas do rosário girando em volta do rival (n contas); na chamada, fecham no peito
FXD.mltRosary = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env), G = MLT_DEF.look.mlt, n = e.n || 1, k = age / e.life, close = e.close ? Ease.i2(Math.min(1, age / 0.18)) : 0;
    for (let i = 0; i < n; i++) {
      const a = age * 9 + i / n * TAU, r = lerp(64, 6, close);
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.5;
      ctx.globalAlpha = 1 - Math.max(0, k - 0.8) / 0.2;
      mltRock(ctx, px, py, 6, a, G.basalt, G.basaltHi, i + 4);
      ctx.strokeStyle = `rgba(${MLT_AMA_RGB},0.6)`; ctx.lineWidth = 2; poly(ctx, [[x + Math.cos(a - 0.4) * r, y + Math.sin(a - 0.4) * r * 0.5], [px, py]]); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
};
// a cratera do Afundar o Chão: borda de lascas em volta das pernas do rival (na frente dele)
FXD.mltCrater = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age, env) {
    const [x] = fxPos(e, env), G = MLT_DEF.look.mlt, k = age / e.life, a = 1 - Math.max(0, k - 0.7) / 0.3, w = 50 + (e.n || 1) * 8;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(30,26,22,0.85)'; ctx.beginPath(); ctx.ellipse(x, -2, w, 9, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 7; i++) { const u = i / 6, px = x - w + u * w * 2; mltRock(ctx, px, -6 - Math.sin(u * Math.PI) * 8 - (e.n || 1) * 2, 6 + (i % 3), i, G.stone, G.stoneHi, i + 30); }
    ctx.restore();
  },
};
// as setas de prumo do Baixo de Lado: um campo de setinhas que viram para o lado
FXD.mltSideArrows = {
  layer: 'back', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, turn = Ease.io(Math.min(1, k * 2.4)), a = (1 - k) * 0.8, ang = lerp(Math.PI / 2, e.dir > 0 ? 0 : Math.PI, turn);
    ctx.strokeStyle = `rgba(${MLT_AMA_RGB},${a})`; ctx.fillStyle = `rgba(${MLT_AMA_RGB},${a})`; ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const x = e.x - 220 + (i % 5) * 110, y = -320 + Math.floor(i / 5) * 140, dx = Math.cos(ang) * 30, dy = Math.sin(ang) * 30;
      poly(ctx, [[x - dx, y - dy], [x + dx, y + dy]]); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + dx * 1.3, y + dy * 1.3); ctx.lineTo(x + dx - dy * 0.3, y + dy + dx * 0.3); ctx.lineTo(x + dx + dy * 0.3, y + dy - dx * 0.3); ctx.closePath(); ctx.fill();
    }
  },
};
// a laje sob os pés dele (Surfar a Laje): segue o monge rente ao chão
FXD.mltSurfSlab = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env), k = age / e.life, a = 1 - Math.max(0, k - 0.85) / 0.15;
    mltDrawSlab(ctx, x, y + 6, 110, 18, 0, 21, 0.9, a);
    Particles.burst(PT.DUST, x - e.face * 50, -4, 1, { dir: e.face > 0 ? 180 : 0, spread: 30, speed: 200, size: 10, life: 0.4, alpha: 0.3, grow: 1.5, drag: 3, rgb: [168, 160, 146] });
  },
};
// as rachaduras do Rachar a Base: correm do pé dele até o rival
FXD.mltCracks = {
  layer: 'back', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, run = Ease.o(Math.min(1, k * 3)), a = 1 - Math.max(0, k - 0.6) / 0.4, r = rng(e.seed || 3);
    ctx.lineCap = 'round';
    for (let j = 0; j < 3; j++) {
      const pts = [[e.x, -1]];
      for (let i = 1; i <= 6; i++) pts.push([e.x + e.face * e.len * run * i / 6, -1 - (r() - 0.5) * 6 - j * 1.5]);
      ctx.strokeStyle = `rgba(12,11,16,${0.85 * a})`; ctx.lineWidth = 3.4 - j; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = `rgba(${MLT_AMA_RGB},${0.7 * a})`; ctx.lineWidth = 1.2; poly(ctx, pts); ctx.stroke();
    }
  },
};
// um degrau da Escada de Lajes: aparece sob o pé e esfarela
FXD.mltStep = {
  layer: 'front', life: 0.45,
  draw(ctx, e, age) {
    const k = age / e.life, a = Math.min(1, k * 8) * (1 - Math.max(0, k - 0.55) / 0.45);
    mltDrawSlab(ctx, e.x, e.y + k * 30, 60, 16, 0, 40 + (e.n || 0), 0.7, a, false);
  },
};
// o fio do Pêndulo: da palma erguida até o peito do rival, e o arco do balanço
FXD.mltString = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const M = env.M, F = M && M.fighters ? M.fighters[e.slot] : null, O = M && M.fighters ? M.fighters[1 - e.slot] : null;
    const v = typeof G !== 'undefined' && G && G.views ? G.views[e.slot] : null;
    if (!F || !O || !(F.st === 'attack' && F.mv === 'KCB')) return;
    const hand = v && v.S && v.S.hF ? v.S.hF : [F.x, F.y - 160], top = [F.mltPx !== undefined ? F.mltPx : F.x, MLT_PEND_Y], chest = [O.x, O.y - 110];
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(12,11,16,0.55)'; ctx.lineWidth = 5; poly(ctx, [hand, top, chest]); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,214,236,0.95)'; ctx.lineWidth = 2; ctx.shadowColor = `rgba(${MLT_GLOW_RGB},0.9)`; ctx.shadowBlur = 8; poly(ctx, [hand, top, chest]); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.setLineDash([6, 8]); ctx.strokeStyle = `rgba(${MLT_AMA_RGB},0.6)`; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(top[0], top[1], MLT_PEND_L, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); ctx.setLineDash([]);
    mltGlow(ctx, top, 30, 0.7);
    ctx.restore();
  },
};

Object.assign(MVFX_SFX, {
  mltRollFx: ['mltGravel', 0.35], mltSinkPalmFx: ['mltWeight', 0.35], mltTearFx: ['mltRip', 0.8], mltFlipCall: ['mltCast', 0.6], mltFlipFx: ['mltWhoosh', 0.5],
  mltSideDownFx: ['mltCast', 0.5], mltSolePebble: ['mltCrust', 0.35], mltKickSlabFx: ['mltRip', 0.6], mltSurfFx: ['mltRip', 0.5], mltSurfEnd: ['mltCrumble', 0.7],
  mltCrackFx: ['mltQuake', 0.6], mltAxeFx: ['mltWhoosh', 0.4], mltStairFx: ['mltCrust', 0.5], mltPendFx: ['mltCast', 0.7], mltPendKickFx: ['mltWhoosh', 0.5],
  mltRosaryBead: ['mltBead', 0.5], mltRosaryCall: ['mltCast', 0.6], mltRosarySlam: ['mltRosary', 0.3],
});

const mltFoeOf = F => (typeof G !== 'undefined' && G && G.M ? G.M.fighters[1 - F.slot] : null);
Object.assign(FXP.moves, {
  // rosário: uma conta a mais girando em volta do rival a cada palma
  mltRosaryBead(F, view, e) {
    const O = mltFoeOf(F), n = e && e.o && e.o.n ? e.o.n : 1;
    if (O) Effects.spawn('mltRosary', { follow: () => [O.x, O.y - 100], n, life: 0.5 });
    if (view.extra) view.extra.clack = 1;
    mltSpellOf(view, 0.4);
  },
  mltRosaryCall(F, view) { mltSpellOf(view, 1); const p = mltHandOf(view); Effects.spawn('mltLens', { p, r: 60, inward: true, life: 0.2 }); },
  mltRosarySlam(F) { const O = mltFoeOf(F); if (O) Effects.spawn('mltRosary', { follow: () => [O.x, O.y - 100], n: 6, close: true, life: 0.3 }); },
  // avalanche: seixos rolando à frente das palmas
  mltRollFx(F, view) { const p = mltHandOf(view); Effects.spawn('mltPebbles', { x: p[0], y: -8, n: 5, a0: -15, spread: 0.2, v: 380, dir: F.face, g: 900, life: 0.5 }); mltDust(F.x + F.face * 50, 3, 160); },
  // afundar o chão: a cratera cresce a cada palma
  mltSinkPalmFx(F, view, e) {
    const O = mltFoeOf(F), n = e && e.o && e.o.n ? e.o.n : 1;
    if (O) { Effects.spawn('mltCrater', { follow: () => [O.x, 0], n, life: 0.6 }); Decals.crack(O.x, 30 + n * 10, 4, 1); }
    mltSpellOf(view, 0.5); Camera.shake(3 + n, 0.12);
  },
  mltTearFx(F) { const O = mltFoeOf(F); if (O) { mltChips(O.x, -8, 4, 520, 8); mltDust(O.x, 8, 300); } Camera.shake(8, 0.22); },
  // pena e chumbo: o punho vira o peso
  mltFlipCall(F, view) { const p = mltHandOf(view); Effects.spawn('mltLens', { p, r: 80, inward: true, life: 0.26 }); mltSpellOf(view, 1.2); },
  mltFlipFx(F) { Effects.spawn('speedlines', { dir: 0, vertical: true, life: 0.3, n: 12, alpha: 0.4 }); if (mltK4()) Kairos.shot({ dur: 0.4, zoom: [[0, 0], [0.08, 0.06], [0.4, 0]] }); },
  // o baixo de lado: as setas de prumo viram
  mltSideDownFx(F, view) { Effects.spawn('mltSideArrows', { x: F.x, dir: -F.face, life: 0.6 }); mltSpellOf(view, 1); if (mltK4()) Kairos.shot({ dur: 0.6, dutch: [[0, 0], [0.2, -5 * F.face], [0.6, 0]] }); },
  // cinco pedras: uma pedra na sola a cada chute; a última vira laje e voa
  mltSolePebble(F, view) { const p = (view.S.fF[1] < view.S.fB[1] ? view.S.fF : view.S.fB).slice(); mltChips(p[0], p[1], 1, 260, 5); Effects.spawn('ring', { p, r0: 6, r1: 34, w: 3, color: MLT_STONE_RGB, life: 0.12 }); },
  mltKickSlabFx(F, view) { const p = view.S.fF.slice(); Effects.spawn('mltSlabFly', { x0: p[0], y0: p[1], x1: p[0] + F.face * 260, life: 0.28 }); Camera.shake(6, 0.2); },
  // surfar a laje
  mltSurfFx(F, view) { Effects.spawn('mltSurfSlab', { follow: () => [F.x, F.y], face: F.face, life: 0.42 }); mltChips(F.x, -6, 2, 300, 6); mltSpellOf(view, 0.6); },
  mltSurfEnd(F) { mltChips(F.x + F.face * 40, -10, 4, 420, 7); mltDust(F.x, 8, 260); },
  // rachar a base: as rachaduras correm até o rival
  mltCrackFx(F) { Effects.spawn('mltCracks', { x: F.x + F.face * 30, face: F.face, len: 150, seed: F.x | 0, life: 0.7 }); Decals.crack(F.x + F.face * 90, 50, 5, 2); mltDust(F.x + F.face * 90, 6, 240); Camera.shake(5, 0.16); },
  mltAxeFx(F) { const O = mltFoeOf(F); if (O) Effects.spawn('mltShock', { x: O.x, r0: 16, r1: 130, w: 5, life: 0.3 }); },
  // escada de lajes: um degrau sob o pé a cada subida
  mltStairFx(F, view, e) { Effects.spawn('mltStep', { x: F.x + F.face * 10, y: F.y - 4, n: e && e.o ? e.o.n : 0, life: 0.45 }); mltSpellOf(view, 0.5); },
  // pêndulo: o fio de gravidade
  mltPendFx(F, view) { Effects.spawn('mltString', { slot: F.slot, life: 0.5 }); mltSpellOf(view, 1); },
  // o coice saltado atira uma laje da sola até o rival, lá em cima
  mltPendKickFx(F, view) {
    Effects.spawn('speedlines', { dir: F.face, life: 0.22, n: 8, alpha: 0.3 });
    const O = mltFoeOf(F), p = view && view.S ? view.S.fF.slice() : [F.x, F.y - 100];
    if (O) Effects.spawn('mltSlabFly', { x0: p[0], y0: p[1], x1: O.x, y1: O.y - 90, life: 0.16 });
  },
});
