// Efeitos da Lança da Tempestade: faísca onde a lança crava, hélice de vento, rastro de relâmpago,
// raio correndo pelo chão, rajada de vento e coluna de raio.
'use strict';

Object.assign(PROJ_SFX, { stormGust: 'whoosh', stormLine: 'zap', boltBeam: 'thunder' });

function stormSpark(x, y, n = 14, dir = -90, spread = 150) {
  Particles.burst(PT.SPARK, x, y, n, { dir, spread, speed: 700, size: 2.6, life: 0.4, drag: 4, grav: 900, rgb: [255, 236, 140] });
}

Object.assign(FXP.moves, {
  // a lança crava no chão à frente e o corpo passa por cima dela
  'jump.storm'(F, view, e) {
    if (e.n === 1) {
      const x = F.x + F.face * 150;
      stormSpark(x, -4, 16);
      Decals.crack(x, 26, 4, 0);
      Effects.spawn('bolt', { a: [x, -6], b: [x - F.face * 40, -120], life: 0.14, w: 0.5, branches: 1 });
      Sound.sfx('land', 0.5); Sound.sfx('zap', 0.4);
    } else {
      Effects.spawn('wind', { follow: () => view.S.hF, r: 110, squash: 0.35, n: 6, spin: 18, life: 0.4, alpha: 0.7, w: 3 });
      Sound.sfx('whoosh', 0.8, { pitch: 0.8 });
    }
  },
  'land.storm'(F, view) {
    const tip = view.S.tip;
    if (tip && tip[1] > -40) { stormSpark(tip[0], -4, 8); Decals.crack(tip[0], 18, 3, 0); }
  },
  // dash aéreo: o corpo vira um relâmpago entre a origem e o destino
  'airdash.storm'(F, view, dx) {
    const a = [F.x - dx * 30, F.y - 100];
    Effects.spawn('bolt', { a, b: [a[0] + dx * 300, a[1] - 6], life: 0.22, w: 1, branches: 3, grow: 0.06 });
    stormSpark(a[0], a[1], 12, dx > 0 ? 180 : 0, 90);
    Sound.sfx('zap', 0.7);
  },
  'dash.storm'(F) {
    Effects.spawn('bolt', { a: [F.x - F.face * 30, F.y - 90], b: [F.x + F.face * 200, F.y - 96], life: 0.16, w: 0.7, branches: 2 });
  },
  // lança cravada na parede
  'wallGrab.storm'(F, view, e) {
    const x = e.side * WALL_FACE;
    stormSpark(x - e.side * 4, F.y - 120, 12, e.side > 0 ? 180 : 0, 100);
    Sound.sfx('clash', 0.4);
  },
  'wallJump.storm'(F, view, e) {
    stormSpark(e.side * WALL_FACE, F.y - 110, 10, e.side > 0 ? 180 : 0, 90);
  },
  // ---- sequências ----
  // passo curto: um risco de relâmpago rente ao corpo
  zapStep(F) {
    Effects.spawn('bolt', { a: [F.x - F.face * 30, F.y - 84], b: [F.x + F.face * 150, F.y - 90], life: 0.14, w: 0.6, branches: 1 });
    stormSpark(F.x, F.y - 4, 6, F.face > 0 ? 180 : 0, 70);
  },
  // a ponta da lança crava no chão para o salto com vara
  vaultPlant(F, view) {
    const tip = view.S.tip || [F.x + F.face * 150, 0];
    const x = tip[0];
    stormSpark(x, -4, 14);
    Decals.crack(x, 24, 4, 0);
    Effects.spawn('bolt', { a: [x, -6], b: [x - F.face * 40, -110], life: 0.14, w: 0.5, branches: 1 });
  },
  // lança girando como hélice
  heliSpin(F, view) {
    Effects.spawn('wind', { follow: () => view.S.hF, r: 120, squash: 0.35, n: 6, spin: 18, life: 0.45, alpha: 0.7, w: 3 });
  },
  // raio que desce no pé do martelo
  thunderKick(F, view) {
    Effects.spawn('skybolt', { follow: () => view.S.fF, life: 0.3, w: 1.6 });
    StageFX.flash = Math.max(StageFX.flash, 0.6);
    Camera.shake(8, 0.3);
  },
  // mergulho com a lança: rastro elétrico até o chão
  thunderDive(F, view) {
    const tip = view.S.tip || view.S.hF;
    Effects.spawn('bolt', { a: tip.slice(), b: [tip[0] + F.face * 40, 0], life: 0.2, w: 1, branches: 3 });
    StageFX.flash = Math.max(StageFX.flash, 0.5);
  },
});
Object.assign(MVFX_SFX, { zapStep: ['zap', 0.5], vaultPlant: ['land', 0.5], heliSpin: ['whoosh', 0.8], thunderKick: ['thunder', 0.8], thunderDive: ['zap', 0.9] });

// rajada: redemoinho de vento que avança
PROJ.stormGust.draw = (ctx, P, x, y) => {
  const k = P.t / P.life;
  ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - k)})`;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const r = 30 + i * 18 + k * 30;
    ctx.lineWidth = 3.5 - i * 0.6;
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.5, r, 0, -1.2 + P.t * 0.5 + i, 1.4 + P.t * 0.5 + i); ctx.stroke();
  }
  ctx.strokeStyle = `rgba(255,236,140,${0.5 * (1 - k)})`;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y, 28, 70, 0, 0, TAU); ctx.stroke();
};

// raio rasteiro: faíscas e um arco elétrico colado ao chão
PROJ.stormLine.draw = (ctx, P, x) => {
  const k = P.t / P.life, rr = rng(P.id * 13 + P.t);
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, -20, 0, x, -20, 70);
  g.addColorStop(0, `rgba(255,240,170,${0.6 * (1 - k)})`);
  g.addColorStop(1, 'rgba(150,110,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(x, -16, 70, 30, 0, 0, TAU); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  const back = x - sgn(P.vx) * 120;
  drawElectric(ctx, jagged([back, -6], [x, -10], rr, 7, 12), 1 - k * 0.6, 1);
  for (let i = 0; i < 2; i++) drawElectric(ctx, jagged([x, -6], [x + (rr() - 0.5) * 60, -40 - rr() * 40], rr, 4, 8), 1 - k, 0.7);
  if (P.t % 3 === 0) Decals.scorch(x, 40, '60,52,90', 0.25);
};

// coluna de raio: do lutador no ar até o chão
PROJ.boltBeam.draw = (ctx, P, x, y, G) => {
  const k = P.t / P.life;
  if (P.t >= 2 && P.t < 10) {
    const rr = rng(P.id * 7 + (G.frame >> 1));
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(x - 50, 0, x + 50, 0);
    g.addColorStop(0, 'rgba(160,120,255,0)'); g.addColorStop(0.5, `rgba(255,245,200,${0.55 * (1 - k)})`); g.addColorStop(1, 'rgba(160,120,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 50, P.top, 100, -P.top + 6);
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 3; i++) drawElectric(ctx, jagged([x + (rr() - 0.5) * 20, P.top], [x + (rr() - 0.5) * 30, 0], rr, 9, 22), 1, 1.4 - i * 0.3);
    if (P.t === 2) { stormSpark(x, -4, 18); Decals.scorch(x, 70); Camera.shake(7, 0.25); }
  }
};
