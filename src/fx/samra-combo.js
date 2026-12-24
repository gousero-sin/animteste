// Samra: os efeitos só dos combos — a marcha da caravana (pegadas que afundam), a cova que abre e cospe, a cisterna que
// jorra e o laço do véu.
'use strict';

// pegada funda: a sola marca a areia e a borda levanta
FXD.smrPrint = {
  layer: 'back', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life, u = Math.min(1, k * 8), f = e.face || 1;
    ctx.globalAlpha = 1 - k * k;
    ctx.fillStyle = 'rgba(90,48,22,0.85)'; ctx.beginPath(); ctx.ellipse(e.x, -2, 24 * u, 4.4 * u, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#f7e2b4'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(e.x - f * 2, -3, 27 * u, 6 * u, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  },
};
// o laço: o véu sai da mão, dá a volta no rival e aperta (pano turquesa com contorno e franja)
FXD.smrLasso = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age, env) {
    const k = age / e.life, F = env.M && env.M.fighters[e.slot], O = env.M && env.M.fighters[1 - e.slot];
    if (!F || !O) return;
    const f = F.face, S = env.skels && env.skels[e.slot], h = S ? S.hF : [F.x + f * 50, F.y - 110], near = Math.abs(O.x - F.x) < 300, tx = near ? O.x : F.x + f * 170, ty = near ? O.y - 104 : F.y - 104;
    const u = Ease.o(Math.min(1, k * 3)), R = lerp(38, 25, Math.max(0, k - 0.4) / 0.6), pts = [h];
    const end = [lerp(h[0], tx - f * R, u), lerp(h[1], ty, u)];
    for (let i = 1; i <= 6; i++) pts.push([lerp(h[0], end[0], i / 6), lerp(h[1], end[1], i / 6) + Math.sin(i / 6 * Math.PI) * 16 * Math.sin(age * 22)]);
    if (u > 0.9) for (let i = 1; i <= 14; i++) { const a = Math.PI + (i / 14) * TAU * Math.min(1, (k - 0.2) * 4); pts.push([tx + f * Math.cos(a) * R, ty + Math.sin(a) * R * 0.42 + i * 1.4]); }
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [w, c] of [[13, SMR_FXINK], [9, '#3d8c87'], [2.6, '#a8e4da']]) { ctx.strokeStyle = c; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke(); }
    const t = pts[pts.length - 1]; ctx.strokeStyle = '#c99a3b'; ctx.lineWidth = 2; for (let i = -2; i <= 2; i++) { poly(ctx, [t, [t[0] + f * 9, t[1] + i * 4]]); ctx.stroke(); }
  },
};
Object.assign(FXP.moves, {
  smrMarchFx(F, view) {
    const S = view && view.S, p = S ? (S.fF[1] >= S.fB[1] ? S.fF : S.fB) : [F.x, 0];
    Effects.spawn('smrPrint', { x: p[0], face: F.face }); smrPuff(p[0], 4, -F.face, { size: 11, reach: 55, life: 0.45 }); Camera.shake(1.6, 0.07);
  },
  smrPitFx(F) {
    const x = F.x + F.face * 78;
    Effects.spawn('smrPit', { x, r: 104, life: 0.8 }); Effects.spawn('smrColumn', { x, h: 104, w: 36, life: 0.4 }); smrPuff(x, 12, 0, { size: 19, reach: 150 }); smrGrit(x, -8, 22, -90, { spread: 120, speed: 580, size: 4 }); Camera.shake(8, 0.26);
  },
  smrGeyserFx(F) { const x = F.x + F.face * 74; Effects.spawn('smrColumn', { x, h: 210, w: 25 }); smrPuff(x, 6, 0, { size: 14, reach: 80 }); },
  smrLassoFx(F, view) { Effects.spawn('smrLasso', { slot: F.slot }); if (view && view.extra) for (const v of view.extra.veils) v.kick(F.face * 1100, 0); },
});
