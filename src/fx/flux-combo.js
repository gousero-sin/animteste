// Flux: efeitos dos combos fluidos (Raízes de Luz, roda da Dança dos Planetas, machado de brasa, rastro do salto). Os
// combos de Sol usam os Sóis de verdade (fx/flux-extra.js).
'use strict';

Object.assign(MVFX_SFX, {
  flxRootsFx: ['flxPulse', 0.6], flxSpinFx: ['flxPlasma', 0.5], flxAxeFx: ['flxSweep', 0.5], flxVaultFx: ['flxRise', 0.5],
});

// as raízes: galhos de luz que correm pelo chão a partir da palma, na direção dir, e pulsam antes de apagar
FXD.flxRoots = {
  layer: 'back', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), d = e.dir || 1, grow = Ease.o(Math.min(1, age / 0.22));
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const fade = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4, pulse = 0.75 + 0.25 * Math.sin(age * 26);
    for (let i = 0; i < 6; i++) {
      const L = (120 + rr() * 140) * grow, ang = (rr() - 0.5) * 0.5, pts = [[e.x, -2]];
      let x = e.x, y = -2;
      for (let j = 1; j <= 6; j++) {
        x += d * L / 6 * Math.cos(ang); y = -2 - Math.abs(Math.sin(j * 1.7 + i)) * 4 * (rr() < 0.5 ? 1 : 0.3);
        pts.push([x + (rr() - 0.5) * 8, y]);
      }
      for (const [w, c] of [[7, `rgba(255,170,70,${0.3 * fade})`], [2.4, `rgba(255,240,190,${0.9 * fade * pulse})`]]) {
        ctx.strokeStyle = c; ctx.lineWidth = w * (1 - i * 0.08); poly(ctx, pts); ctx.stroke();
      }
      // o broto de luz na ponta
      const tip = pts[pts.length - 1];
      ctx.fillStyle = `rgba(255,236,170,${0.8 * fade * pulse})`; circle(ctx, tip[0], tip[1], 3); ctx.fill();
    }
    // a mancha da palma no chão
    const g = ctx.createRadialGradient(e.x, -2, 0, e.x, -2, 70);
    g.addColorStop(0, `rgba(255,236,170,${0.6 * fade})`); g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(e.x, -2, 70, 14, 0, 0, TAU); ctx.fill();
  },
};
// a roda de chama do giratório: dois crescentes que giram em volta do quadril
FXD.flxWheel = {
  layer: 'front', life: 0.36,
  draw(ctx, e, age, env) {
    const p = fxPos(e, env);
    if (!p) return;
    const k = age / e.life, R = 70 + 20 * Ease.o(k), a0 = age * 22 * (e.face || 1), sq = 0.42;
    ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < 2; i++) {
      const a = a0 + i * Math.PI, pts = [];
      for (let j = 0; j <= 12; j++) { const u = a + j / 12 * 2.2 * (e.face || 1); pts.push([p[0] + Math.cos(u) * R, p[1] + Math.sin(u) * R * sq]); }
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(40,16,6,0.7)'; ctx.lineWidth = 9; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,140,40,0.95)'; ctx.lineWidth = 6.5; poly(ctx, pts); ctx.stroke();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,240,180,0.95)'; ctx.lineWidth = 2.4; poly(ctx, pts.slice(5)); ctx.stroke(); ctx.restore();
    }
  },
};
// o rastro de luz de um ponto que se move (o salto em arco): amostras do caminho, uma por quadro desenhado
FXD.flxRibbon = {
  layer: 'back', life: 0.55,
  draw(ctx, e, age, env) {
    const p = fxPos(e, env), live = age < e.grow;
    if (p && live && (!e.pts.length || Math.hypot(p[0] - e.pts[0][0], p[1] - e.pts[0][1]) > 3)) { e.pts.unshift([p[0], p[1], age]); if (e.pts.length > 40) e.pts.length = 40; }
    const P = e.pts.filter(q => age - q[2] < 0.35);
    if (P.length < 2) return;
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 1; i < P.length; i++) {
      const u = 1 - (age - P[i][2]) / 0.35;
      ctx.strokeStyle = `rgba(255,200,110,${0.45 * u})`; ctx.lineWidth = 18 * u;
      ctx.beginPath(); ctx.moveTo(P[i - 1][0], P[i - 1][1]); ctx.lineTo(P[i][0], P[i][1]); ctx.stroke();
      ctx.strokeStyle = `rgba(255,250,230,${0.85 * u})`; ctx.lineWidth = 4 * u;
      ctx.beginPath(); ctx.moveTo(P[i - 1][0], P[i - 1][1]); ctx.lineTo(P[i][0], P[i][1]); ctx.stroke();
    }
  },
};
// a rachadura de luz no chão (o calcanhar que crava)
FXD.flxCrack = {
  layer: 'back', life: 0.8,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), a = k < 0.1 ? k / 0.1 : 1 - (k - 0.1) / 0.9;
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const d = i % 2 ? 1 : -1, L = 50 + rr() * 90;
      let x = e.x, y = -1;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let j = 0; j < 4; j++) { x += d * L / 4; y = -1 - rr() * 3; ctx.lineTo(x + (rr() - 0.5) * 10, y); }
      ctx.strokeStyle = `rgba(255,170,70,${0.4 * a})`; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = `rgba(255,244,200,${0.9 * a})`; ctx.lineWidth = 2; ctx.stroke();
    }
  },
};

Object.assign(FXP.moves, {
  // Raízes de Luz: a palma no chão solta as raízes na direção do rival
  flxRootsFx(F, view) {
    const h = view && view.S ? view.S.hF : [F.x + F.face * 60, -4];
    Effects.spawn('flxRoots', { x: h[0], dir: F.face, life: 0.9 });
    Effects.spawn('flxHeat', { p: [h[0], -3], r0: 10, r1: 120, squash: 0.2, life: 0.32 });
    flxMotesAt(h[0], -6, 10, -90, 220);
    Camera.shake(4, 0.14);
  },
  // Dança dos Planetas: a roda de chama do giratório
  flxSpinFx(F, view) {
    Effects.spawn('flxWheel', { follow: () => (view.S ? view.S.hip : null), face: F.face, life: 0.36 });
    if (view.extra) view.extra.cape.flare(0.12);
  },
  // o machado de calcanhar: o arco que desce e, no chão, a rachadura de luz
  flxAxeFx(F, view) {
    const S = view.S;
    flxArcAt(S.hip[0], S.hip[1], F.face, 92, -100, 60, 18, 0.26);
    const x = F.x + F.face * 90;
    if (F.y > -40) { Effects.spawn('flxCrack', { x, life: 0.8 }); Effects.spawn('flxHeat', { p: [x, -3], r0: 10, r1: 130, squash: 0.2, life: 0.32 }); }
    Particles.burst(PT.EMBER, x, -6, 10, { dir: -90, spread: 120, speed: 360, size: 4, life: 0.6, drag: 2, grav: 200, rgb: [255, 160, 70] });
  },
  // o salto por cima do rival: o rastro de luz no arco
  flxVaultFx(F, view) {
    Effects.spawn('flxRibbon', { follow: () => (view.S ? [lerp(view.S.hip[0], view.S.neck[0], 0.4), lerp(view.S.hip[1], view.S.neck[1], 0.4)] : null), pts: [], grow: 0.3, life: 0.65 });
    if (view.extra) view.extra.cape.kick(-F.face * 200, -260);
  },
});
