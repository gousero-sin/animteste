// Sigma: peças visuais exclusivas dos dez combos fluidos (lentes em cascata, poço abissal, 3 lanças congeladas no
// tempo do LCU, anéis orbitais do KC, portal de estilingue do KCF, rachadura espacial do KCD, degraus de lente do KCU
// e inversão de eixo do KCB).
'use strict';

// três Lanças de Fótons congeladas em semicírculo acima do rival (LCU — Ascensão Relativística)
FXD.sgmLcuLances = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age) {
    const k = age / e.life, drop = k > 0.52 ? Ease.i2((k - 0.52) / 0.48) : 0;
    ctx.save(); ctx.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1;
    for (let i = -1; i <= 1; i++) {
      const ang = Math.PI / 2 + i * 0.42;
      const dist = lerp(95, 6, drop);
      const lx = e.x + Math.cos(ang + Math.PI) * dist, ly = e.y + Math.sin(ang + Math.PI) * dist;
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(ang);
      if (drop < 0.05) {
        ctx.strokeStyle = 'rgba(255,244,196,0.85)'; ctx.lineWidth = 1.6; circle(ctx, 0, 0, 16); ctx.stroke();
      }
      poly(ctx, [[-26, 0], [-6, -7], [30, 0], [-6, 7]]); ctx.closePath();
      ctx.fillStyle = drop > 0.05 ? '#fff4c4' : '#5ce1ff'; ctx.fill();
      ctx.strokeStyle = '#090614'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  },
};

// anel de lente inclinado (KC, KCF, KCU, KCB)
FXD.sgmLensRing = {
  layer: 'front', life: 0.32,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    const rx = lerp(e.rx0 || 22, e.rx1 || 88, Ease.o(k)), ry = rx * (e.flat || 0.38);
    ctx.save(); ctx.globalAlpha = 1 - k * k;
    ctx.translate(x, y); ctx.rotate(e.rot || 0);
    ctx.strokeStyle = '#090614'; ctx.lineWidth = 5 * (1 - k * 0.4);
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = e.col || '#5ce1ff'; ctx.lineWidth = 2.6 * (1 - k * 0.4);
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.88, ry * 0.88, 0, 0, Math.PI); ctx.stroke();
    ctx.restore();
  },
};

// coluna de erupção branca saindo do chão (LCD — Poço Abissal)
FXD.sgmPillarWhite = {
  layer: 'front', life: 0.34,
  draw(ctx, e, age) {
    const k = age / e.life, w = (e.w || 68) * (1 - k * 0.55), h = (e.h || 260) * Ease.o(Math.min(1, k * 2.6));
    ctx.save(); ctx.globalAlpha = 1 - k * k;
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fillRect(e.x - w * 0.3, -h, w * 0.6, h);
    ctx.strokeStyle = '#5ce1ff'; ctx.lineWidth = 3.5; ctx.strokeRect(e.x - w * 0.5, -h, w, h);
    ctx.strokeStyle = '#090614'; ctx.lineWidth = 2; ctx.strokeRect(e.x - w * 0.54, -h, w * 1.08, h);
    ctx.restore();
  },
};

Object.assign(FXP.moves, {
  sgmLcfLensFx(F) {
    Effects.spawn('sgmLensRing', { p: [F.x + F.face * 92, F.y - 105], rx0: 18, rx1: 86, flat: 0.8, col: '#9b6dff', life: 0.34 });
  },
  sgmLcfBurstFx(F) {
    Effects.spawn('sgmWhiteBurst', { p: [F.x + F.face * 105, F.y - 105], r: 150, life: 0.34 });
  },
  sgmLcdWellFx(F) {
    Effects.spawn('sgmGroundRift', { x: F.x + F.face * 86, w: 140, life: 0.85 });
  },
  sgmLcdEruptFx(F) {
    Effects.spawn('sgmPillarWhite', { x: F.x + F.face * 86, w: 74, h: 270, life: 0.34 });
    Effects.spawn('sgmWhiteBurst', { p: [F.x + F.face * 86, -16], r: 120, life: 0.32 });
  },
  sgmLcuFreezeFx(F) {
    Effects.spawn('sgmLcuLances', { x: F.x + F.face * 82, y: -160, life: 0.44 });
    Effects.spawn('sgmClockRing', { p: [F.x + F.face * 82, -160], r0: 26, r1: 118, col: '255,244,196', life: 0.36 });
  },
  sgmLcuDropFx(F) {
    Effects.spawn('sgmPrismStar', { p: [F.x + F.face * 82, -160], r: 72, col: '255,244,196', life: 0.24 });
  },
  sgmOrbitRingFx(F) {
    Effects.spawn('sgmLensRing', { p: [F.x + F.face * 55, F.y - 98], rx0: 24, rx1: 88, flat: 0.35, rot: -0.22 * F.face, col: '#5ce1ff', life: 0.26 });
  },
  sgmKcFinFx(F) {
    Effects.spawn('sgmLensRing', { p: [F.x + F.face * 75, F.y - 105], rx0: 26, rx1: 135, flat: 0.5, rot: -0.25 * F.face, col: '#fff4c4', life: 0.34 });
    Effects.spawn('sgmWhiteBurst', { p: [F.x + F.face * 85, F.y - 105], r: 130, life: 0.3 });
  },
  sgmKcfGateFx(F) {
    Effects.spawn('sgmLensRing', { p: [F.x + F.face * 55, F.y - 105], rx0: 18, rx1: 95, flat: 1.5, col: '#fff4c4', life: 0.36 });
  },
  sgmKcdCrackFx(F) {
    Effects.spawn('sgmGroundRift', { x: F.x + F.face * 84, w: 190, life: 1.1 });
    Effects.spawn('sgmWhiteBurst', { p: [F.x + F.face * 84, -14], r: 130, life: 0.32 });
  },
  sgmKcuStepFx(F) {
    Effects.spawn('sgmLensRing', { p: [F.x, F.y - 6], rx0: 12, rx1: 66, flat: 0.28, col: '#5ce1ff', life: 0.3 });
  },
  sgmKcbAxisFx(F) {
    Effects.spawn('sgmWhiteBurst', { p: [F.x, F.y - 110], r: 110, life: 0.28 });
    Effects.spawn('sgmLensRing', { p: [F.x, F.y - 110], rx0: 22, rx1: 110, flat: 0.45, col: '#9b6dff', life: 0.3 });
  },
  sgmVaultFx(F, view, o) {
    const x0 = o && o.x0 !== undefined ? o.x0 : F.x, x1 = o && o.x1 !== undefined ? o.x1 : F.x + F.face * 150;
    Effects.spawn('sgmWarpLine', { x0, y0: -90, x1, y1: -90, life: 0.28 });
  },
});
