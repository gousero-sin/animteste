// Carcereiro do Inferno — as peças dos dez combos fluidos. Cada combo tem uma peça que só ele tem:
//   Revista (o estalo da manilha) · Fila do Pátio (os passos em fila) · Bola no Pé (a bola que rola e volta) ·
//   Mão sobre Mão (os trancos) · Troca de Guarda (o pião) · Chute na Grade (a grade de ferro frio que pisca atrás do rival e
//   entorta) · Leva para a Cela (o rastro no chão e a plantada) · Pisa na Corrente (a gangorra) · Gancho de Açougue (a
//   argola no ar) · Conta as Chaves (o molho na mão: tlim, tlim, tlim).
'use strict';

// o molho de chaves solto do cinto, na mão da frente: gira com o tapa (o aro do quadril some enquanto isso)
FXD.crcKeyFlail = {
  layer: 'front', life: 1.2,
  draw(ctx, e, age) {
    const v = e.view, F = e.F;
    if (!v || !v.S || F.mv !== 'KCB' || F.mf > 46) { e.life = age; return; }
    if (v.extra) v.extra.keysOut = 3;
    const S = v.S, s = S.R.s, h = S.hF, el = S.eF, ang = Math.atan2(h[1] - el[1], h[0] - el[0]), sw = Math.sin(age * 34) * 0.5;
    ctx.save(); ctx.translate(h[0] + Math.cos(ang) * 12 * s, h[1] + Math.sin(ang) * 12 * s);
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate(ang - Math.PI / 2 + (i - 1) * 0.5 + sw * (0.6 + i * 0.3)); ctx.translate(0, 9 * s); crcKeyShape(ctx, 25 * s, s, 0); ctx.restore(); }
    ctx.strokeStyle = CRC_INK; ctx.lineWidth = 5.6 * s; circle(ctx, 0, 0, 11 * s); ctx.stroke();
    ctx.strokeStyle = CRC_BRASS; ctx.lineWidth = 3 * s; ctx.stroke();
    ctx.strokeStyle = CRC_BRASS_HI; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(0, 0, 11.6 * s, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
    ctx.restore();
  },
};
// brilho de latão do tapa: uma chave gira e some (uma por tapa)
FXD.crcKeyGlint = {
  layer: 'front', life: 0.34,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.globalAlpha = 1 - k * k;
    ctx.save(); ctx.translate(e.x + (e.dir || 1) * 60 * k, e.y - 40 * k + 120 * k * k); ctx.rotate(k * 9 * (e.dir || 1));
    crcKeyShape(ctx, 22, 1, 0);
    ctx.restore();
    ctx.strokeStyle = `rgba(240,212,136,${0.9 * (1 - k)})`; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4, r = 10 + 30 * k; poly(ctx, [[e.x + Math.cos(a) * r, e.y + Math.sin(a) * r], [e.x + Math.cos(a) * (r + 12), e.y + Math.sin(a) * (r + 12)]]); ctx.stroke(); }
  },
};
// rastro de quem é arrastado: dois riscos no chão, com contorno de tinta
FXD.crcDragMark = {
  layer: 'back', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (const dy of [2, 6]) {
      ctx.strokeStyle = CRC_INK; ctx.lineWidth = 3.4; poly(ctx, [[e.x, dy], [e.x + e.len, dy]]); ctx.stroke();
      ctx.strokeStyle = `rgba(${CRC_BRASS_RGB},0.4)`; ctx.lineWidth = 0.9; poly(ctx, [[e.x, dy + 2], [e.x + e.len, dy + 2]]); ctx.stroke();
    }
  },
};

Object.assign(FXP.hitTypes, {
  // o estalo da manilha: a argola de luz fria fecha no pulso
  crcClick: (x, y, dir, big, dmg) => {
    crcHitCore(x, y, dir, dmg, 0.8, 0);
    Effects.spawn('ring', { p: [x, y], r0: 60, r1: 8, w: 5, color: CRC_COLD_RGB, life: 0.14 });
    crcSparks(x, y, 10, { spread: 360, speed: 360 });
  },
  // a grade de ferro frio pisca atrás do rival e retine
  crcBars: (x, y, dir, big, dmg) => {
    FXP.hitTypes.crcBoot(x, y, dir, big, dmg);
    Effects.spawn('crcBarsFx', { x: x + dir * 46, w: 130, h: 250, n: 6, cold: true, alpha: 0.7, life: 0.24 });
    crcSparks(x + dir * 46, y, 6, { dir: dir > 0 ? 180 : 0, spread: 120, speed: 300, w: 1.8 });
    Sound.sfx('crcGate', 0.45, { pitch: 1.5 });
  },
  crcBarsBent: (x, y, dir, big, dmg) => {
    crcHitCore(x, y, dir, dmg, 1.4, Math.max(2, big));
    Effects.spawn('crcBarsFx', { x: x + dir * 50, w: 140, h: 260, n: 6, cold: true, bent: 1, dir, alpha: 0.9, hold: 0.25, life: 0.6 });
    crcSparks(x + dir * 50, y, 16, { dir: dir > 0 ? 0 : 180, spread: 200, speed: 620 });
    crcChips(x + dir * 50, y, 8, dir > 0 ? -30 : -150);
    if (crcK4()) Kairos.debris('crcSpark', x + dir * 50, y, 8, { speed: 760, size: 7, spread: 160, color: 0xdfe6ee, life: 0.9 });
  },
  crcDrag: (x, y, dir, big, dmg) => {
    bloodSpray(x, -20, 1, dir);
    crcDust(x, 4, 200); crcSparks(x, -4, 3, { dir: -90, spread: 150, speed: 200, w: 1.8 });
    Effects.spawn('crcDragMark', { x: x - 30, len: 90 });
  },
  // a corrente chicoteia por baixo do rival
  crcSeesaw: (x, y, dir, big, dmg) => {
    crcHitCore(x, Math.min(y, -30), dir, dmg, 0.9 + big * 0.3, big);
    crcSparks(x, -6, 8 + big * 4, { dir: -90, spread: 120, speed: 420 + big * 120 });
    crcDust(x, 4 + big * 3, 260);
    if (big >= 2) { Decals.crack(x, 50, 6, 2); FXP.hitTypes.crcBall(x, -40, dir, 1, dmg); }
  },
  crcKeyHit: (x, y, dir, big, dmg) => {
    crcHitCore(x, y, dir, dmg, 0.7, 0);
    Effects.spawn('crcKeyGlint', { x, y, dir });
    Particles.burst(PT.STREAK, x, y, 5, { spread: 360, speed: 320, size: 2, life: 0.26, drag: 2, alpha: 0.9, rgb: CRC_BRASS_ARR });
  },
  crcKeyRing: (x, y, dir, big, dmg) => {
    crcHitCore(x, y, dir, dmg, 1.4, Math.max(2, big));
    Effects.spawn('ring', { p: [x, y], r0: 14, r1: 130, w: 7, color: CRC_BRASS_RGB, life: 0.26 });
    for (let i = 0; i < 3; i++) Effects.spawn('crcKeyGlint', { x: x + (i - 1) * 16, y: y - i * 14, dir: dir * (1 + i * 0.4) });
    Particles.burst(PT.STREAK, x, y, 12, { spread: 360, speed: 520, size: 2.4, life: 0.34, drag: 2, alpha: 0.95, rgb: CRC_BRASS_ARR });
    if (crcK4()) Kairos.light(x, y, [199, 154, 58], 260, 0.24, 0.7);
  },
});

Object.assign(MVFX_SFX, {
  crcFriskFx: ['crcBind', 0.5], crcRollFx: ['crcBallDrag', 0.9], crcRollBackFx: ['crcPull', 0.8], crcSpinTopFx: ['crcChain', 0.8], crcPlantFx: ['crcAnchor', 0.6], crcLayFx: ['crcChain', 0.5],
  crcButcherFx: ['crcHang', 0.9], crcClickFx: ['crcBind', 0.9], crcKeysOut: ['crcKeys', 0.9], crcKeysSwing: ['crcKeys', 0.7],
});
Object.assign(FXP.moves, {
  // Revista: o braço do rival torcido para as costas
  crcFriskFx(F, view) { const p = view.S.hB; Effects.spawn('ring', { p: p.slice(), r0: 40, r1: 6, w: 3, color: CRC_COLD_RGB, life: 0.16 }); },
  // Bola no Pé: a bola rola pelo chão por cima dos pés do rival
  crcRollFx(F) { for (const d of [70, 130, 190]) crcDust(F.x + F.face * d, 2, 160); Decals.skid(F.x + F.face * 130, 130, F.face); },
  crcRollBackFx(F, view) { const b = crcTipOf(view, 'ball', F); crcSparks(b[0], -6, 8, { dir: F.face > 0 ? 180 : 0, spread: 100, speed: 420 }); crcDust(b[0], 6, 300); Effects.spawn('speedlines', { dir: -F.face, life: 0.16, n: 6, alpha: 0.25 }); },
  // Troca de Guarda: a corrente roda o rival como pião
  crcSpinTopFx(F, view) {
    const M = typeof G !== 'undefined' && G ? G.M : null, O = M ? M.fighters[1 - F.slot] : null;
    if (!O) return;
    for (const y of [-150, -110, -70]) Effects.spawn('ring', { p: [O.x, O.y + y], r0: 20, r1: 70, w: 4, squash: 0.3, color: CRC_IRONHI_RGB, life: 0.3 });
    crcSparks(O.x, O.y - 110, 10, { spread: 360, speed: 380 });
  },
  // Leva para a Cela: plantado do outro lado
  crcPlantFx(F, view) {
    const M = typeof G !== 'undefined' && G ? G.M : null, O = M ? M.fighters[1 - F.slot] : null, x = O ? O.x : F.x - F.face * 90;
    crcDust(x, 10, 360); crcChips(x, -6, 6); Decals.crack(x, 60, 7, 3);
    Effects.spawn('ring', { p: [x, -6], r0: 12, r1: 170, w: 7, squash: 0.3, color: CRC_IRONHI_RGB, life: 0.3 });
    if (crcK4()) Kairos.wave(x, -10, { amp: 20, r: 320, life: 0.3 });
    Camera.shake(12, 0.3);
  },
  // Pisa na Corrente: a corrente deitada no chão por baixo do rival
  crcLayFx(F) { for (const d of [50, 100, 150]) crcSparks(F.x + F.face * d, -4, 2, { dir: -90, spread: 150, speed: 160, w: 1.6 }); },
  // Gancho de Açougue: a argola de ferro abre no ar e o gancho morde nela
  crcButcherFx(F, view) {
    const x = clamp(F.x + F.face * 124, -crcLim(), crcLim());
    Effects.spawn('crcRing', { x, y: -366, r: 22, alive: () => F.mv === 'KCU' && F.mf < 40, life: 2 });
    crcSparks(x, -366, 10, { spread: 360, speed: 340 });
  },
  crcClickFx(F, view) {
    const M = typeof G !== 'undefined' && G ? G.M : null, O = M ? M.fighters[1 - F.slot] : null;
    if (O) Effects.spawn('ring', { p: [O.x, O.y - 120], r0: 70, r1: 8, w: 5, color: CRC_COLD_RGB, life: 0.16 });
  },
  // Conta as Chaves: o molho sai do cinto para a mão
  crcKeysOut(F, view) { Effects.spawn('crcKeyFlail', { view, F, life: 1.2 }); if (view.extra) view.extra.keysOut = 3; },
  crcKeysSwing(F, view) { const p = crcHandOf(view, F); Particles.burst(PT.STREAK, p[0], p[1], 6, { dir: F.face > 0 ? 0 : 180, spread: 80, speed: 420, size: 2, life: 0.26, drag: 2, alpha: 0.9, rgb: CRC_BRASS_ARR }); },
});
