// Visual do Monge da Gravidade: ondulações violeta, poço gravitacional, pedras flutuantes,
// campo que desacelera o tempo e o Colapso Gravitacional.
'use strict';

const GRAV_RGB = '150,120,255';

function drawRock(ctx, x, y, r, seed, rot, glow) {
  const rr = rng(seed);
  const n = 7;
  if (glow > 0.02) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2);
    g.addColorStop(0, `rgba(${GRAV_RGB},${0.45 * glow})`); g.addColorStop(1, `rgba(${GRAV_RGB},0)`);
    ctx.fillStyle = g; circle(ctx, x, y, r * 2); ctx.fill(); ctx.restore();
  }
  ctx.beginPath();
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = rot + i / n * TAU, rad = r * (0.7 + rr() * 0.45);
    pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]);
  }
  poly(ctx, pts); ctx.closePath();
  ctx.fillStyle = '#6d6c74'; ctx.fill();
  ctx.strokeStyle = '#3a3940'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  poly(ctx, [pts[0], pts[1], pts[2], [x, y]]); ctx.closePath(); ctx.fill();
}

function ripple(x, y, s, n) {
  for (let i = 0; i < n; i++) Effects.spawn('ring', { p: [x, y], r0: 10 + i * 18, r1: (90 + i * 40) * s, w: 4 - i, color: GRAV_RGB, life: 0.3 + i * 0.08, alpha: 0.85 - i * 0.2 });
}
function gravHit(x, y, dir, big, dmg, s) {
  const k = (1 + big * 0.4) * s;
  Effects.spawn('impact', { p: [x, y], size: 44 * k, spikes: 9, color: GRAV_RGB, spikeColor: '235,228,255', life: 0.2 });
  ripple(x, y, k, 3);
  Particles.burst(PT.GLOW, x, y, 5, { spread: 360, speed: 140 * k, size: 26 * k, life: 0.35, drag: 4, alpha: 0.6, rgb: [150, 120, 255] });
  sparks(x, y, 8, [220, 210, 255], dir, 600);
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 16)), dir);
}
Object.assign(FXP.hitTypes, {
  gravity: (x, y, dir, big, dmg) => gravHit(x, y, dir, big, dmg, 1),
  gravityBig: (x, y, dir, big, dmg) => gravHit(x, y, dir, big, dmg, 1.35),
  gravityHuge: (x, y, dir, big, dmg) => { gravHit(x, y, dir, big, dmg, 1.7); ScreenFX.doFlash(0.25, '200,185,255'); Effects.spawn('speedlines', { dir, life: 0.35 }); },
  gravityUp: (x, y, dir, big, dmg) => { gravHit(x, y, dir, big, dmg, 1.2); Particles.burst(PT.DEBRIS, x, 0, 8, { dir: -90, spread: 40, speed: 700, size: 6, life: 1.2, drag: 0.8, grav: 900, spin: 10, rgb: [100, 100, 108] }); },
  rock: (x, y, dir, big, dmg) => {
    Effects.spawn('impact', { p: [x, y], size: 40, spikes: 8, life: 0.18 });
    Particles.burst(PT.DEBRIS, x, y, 10, { spread: 300, dir: -90, speed: 520, size: 7, life: 1.2, drag: 0.4, grav: 1500, spin: 14, rgb: [100, 100, 108] });
    Particles.burst(PT.DUST, x, y, 5, { spread: 360, speed: 180, size: 16, life: 0.5, alpha: 0.4, grow: 1.5, drag: 3, rgb: DUST_RGB });
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 14)), dir);
  },
});

PROJ.gravWell.draw = (ctx, P, x, y, G) => {
  const grow = Math.min(1, P.t / 8), implode = P.t >= 40 ? (P.t - 40) / 8 : 0;
  const R = 46 * grow * (1 - implode * 0.8);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(P.x, P.y, 0, P.x, P.y, R * 3);
  g.addColorStop(0, 'rgba(120,90,255,0.0)'); g.addColorStop(0.35, `rgba(${GRAV_RGB},0.45)`); g.addColorStop(1, 'rgba(120,90,255,0)');
  ctx.fillStyle = g; circle(ctx, P.x, P.y, R * 3); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#16121f';
  circle(ctx, P.x, P.y, R * 0.6); ctx.fill();
  ctx.strokeStyle = `rgba(${GRAV_RGB},0.9)`; ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i++) {
    const rr = R * (0.9 + i * 0.5), a = -G.time * (6 - i) + i;
    ctx.beginPath(); ctx.ellipse(P.x, P.y, rr, rr * 0.4, 0.3, a, a + 4); ctx.stroke();
  }
  if (P.t < 40 && G.frame % 2 === 0) {
    const a = Math.random() * TAU, d = 180 + Math.random() * 120;
    Particles.spawn(PT.STREAK, P.x + Math.cos(a) * d, P.y + Math.sin(a) * d * 0.6, -Math.cos(a) * 900, -Math.sin(a) * 540, { life: 0.2, size: 2, drag: 0, alpha: 0.8, rgb: [190, 170, 255] });
  }
};

PROJ.gravWave.draw = (ctx, P, x) => {
  const dir = sgn(P.vx);
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const ox = x - dir * i * 22, a = 0.85 - i * 0.2;
    ctx.strokeStyle = `rgba(${GRAV_RGB},${a})`; ctx.lineWidth = 7 - i * 1.3;
    ctx.beginPath(); ctx.ellipse(ox, -95, 34, 95, 0, dir > 0 ? -1.3 : Math.PI - 1.3, dir > 0 ? 1.3 : Math.PI + 1.3); ctx.stroke();
  }
  if (Math.random() < 0.6) Particles.spawn(PT.DUST, x, -4, -dir * 120, -40, { life: 0.5, size: 14, grow: 1.4, drag: 3, alpha: 0.3, rgb: [130, 130, 130] });
};

PROJ.rockFall.draw = (ctx, P, x, y) => {
  const floating = P.t <= 40;
  drawRock(ctx, P.x, P.y, 26, P.seed, P.t * (floating ? 0.04 : 0.15), floating ? 0.9 : 0.2);
  if (!floating) {
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(P.x, P.y - 40); ctx.lineTo(P.x, P.y - 90); ctx.stroke();
  }
};
PROJ.rockShot.draw = (ctx, P, x, y) => drawRock(ctx, x, y, 22, P.seed, P.t * 0.2, 0.6);

PROJ.gravField.draw = (ctx, P, x, y, G) => {
  const fade = Math.min(1, P.t / 8) * Math.min(1, (P.life - P.t) / 16);
  ctx.save();
  const g = ctx.createRadialGradient(P.x, -60, 20, P.x, -60, P.r * 1.2);
  g.addColorStop(0, `rgba(120,95,255,${0.08 * fade})`); g.addColorStop(0.8, `rgba(120,95,255,${0.18 * fade})`); g.addColorStop(1, 'rgba(120,95,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(P.x, -60, P.r * 1.2, P.r * 1.4, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(${GRAV_RGB},${0.7 * fade})`; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const k = ((G.time * 0.6 + i / 3) % 1);
    ctx.globalAlpha = (1 - k) * fade;
    ctx.beginPath(); ctx.ellipse(P.x, 0, P.r * k, P.r * k * 0.16, 0, 0, TAU); ctx.stroke();
  }
  ctx.globalAlpha = fade;
  const rr = rng(P.id);
  for (let i = 0; i < 6; i++) {
    const px = P.x + (rr() - 0.5) * P.r * 1.6, py = -40 - rr() * 260 + Math.sin(G.time * 1.5 + i) * 10;
    drawRock(ctx, px, py, 6 + rr() * 6, P.id * 7 + i, G.time * 0.3 + i, 0.4);
  }
  ctx.restore();
};

PROJ.gravShock.draw = (ctx, P) => {
  const r = 70 + P.t * 10, k = P.t / P.life;
  ctx.strokeStyle = `rgba(${GRAV_RGB},${1 - k})`; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(P.x, 0, r, r * 0.18, 0, 0, TAU); ctx.stroke();
};

PROJ.gravSuper.draw = (ctx, P, x, y, G) => {
  const k = Math.min(1, P.t / 6);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const R = 120 * k;
  const g = ctx.createRadialGradient(P.x, P.y, R * 0.2, P.x, P.y, R);
  g.addColorStop(0, 'rgba(120,90,255,0)'); g.addColorStop(0.7, `rgba(${GRAV_RGB},0.5)`); g.addColorStop(1, 'rgba(120,90,255,0)');
  ctx.fillStyle = g; circle(ctx, P.x, P.y, R); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = `rgba(${GRAV_RGB},0.9)`; ctx.lineWidth = 3;
  circle(ctx, P.x, P.y, R * 0.9); ctx.stroke();
  void G;
};

// pedras orbitando a vítima durante o Colapso
FXD.rockOrbit = {
  layer: 'front', life: 3,
  draw(ctx, e, age, env) {
    const M = env.M, c = M.cine;
    const D = M.fighters[e.target];
    const f = c && c.id === 'gravityCollapse' ? c.f + env.alpha : 999;
    if (f > 96) { e.life = age; return; }
    const squeeze = f < 54 ? 1 : f < 92 ? 1 - (f - 54) / 38 * 0.75 : 0.25;
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU + age * (1.4 + (i % 3) * 0.3);
      const R = (150 + (i % 3) * 30) * squeeze;
      const rise = Math.min(1, age / 0.5);
      const px = D.x + Math.cos(a) * R, py = lerp(0, D.y - 110 + Math.sin(a) * R * 0.5, rise);
      drawRock(ctx, px, py, 14 + (i % 4) * 4, e.seed + i, age * 2 + i, 0.6);
    }
  },
};

Object.assign(FXP.moves, {
  gravPulse(F, view) { const h = view.S.hF; ripple(h[0], h[1], 1.1, 3); },
  rocksUp(F) { Particles.burst(PT.DEBRIS, F.x + F.face * 60, -4, 12, { dir: -90, spread: 50, speed: 620, size: 7, life: 0.8, drag: 1.5, grav: 300, spin: 6, rgb: [100, 100, 108] }); Decals.crack(F.x + F.face * 60, 50, 6, 3); },
});

Object.assign(Supreme.extra, {
  rocksRise(e, G) { Effects.spawn('rockOrbit', { target: e.target, life: 3 }); Sound.sfx('rumbleLow', 1); },
  compress(e, G, A, D) { ripple(D.x, D.y - 110, 1.6, 4); ScreenFX.doFlash(0.2, '200,185,255'); Camera.shake(14, 0.35); Sound.sfx('gravity', 1); },
  gravSlam(e, G, A, D) {
    Decals.crack(D.x, 140, 12, 8); Decals.scorch(D.x, 160, '40,30,70', 0.45);
    ripple(D.x, 0, 2.2, 4);
    Effects.spawn('ring', { p: [D.x, 0], r0: 20, r1: 360, squash: 0.18, w: 10, color: '200,185,255', life: 0.55 });
    Particles.burst(PT.DEBRIS, D.x, -6, 26, { dir: -90, spread: 150, speed: 760, size: 9, life: 1.5, drag: 0.4, grav: 1500, spin: 16, rgb: [96, 96, 104] });
    FXP.landDust(D.x, 2200);
    ScreenFX.doFlash(0.3, '210,200,255');
    Camera.shake(24, 0.6); Sound.sfx('boom', 1); Sound.sfx('rock', 1);
  },
});

Object.assign(PROJ_SFX, { gravWell: 'gravity', gravWave: 'gravity', rockFall: 'rock', rockShot: 'rock', gravField: 'gravity', gravShock: 'gravHit', gravSuper: 'gravity' });
Object.assign(MVFX_SFX, { gravPulse: ['gravity', 0.6], rocksUp: ['rock', 0.8] });

// ---------- locomoção e golpes novos ----------
// pedras girando em volta do monge por um instante
FXD.rockCircle = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age) {
    const c = e.follow(), k = age / e.life;
    for (let i = 0; i < 5; i++) {
      const a = age * 9 + i * TAU / 5;
      const r = 70 + 20 * Math.sin(age * 6 + i);
      drawRock(ctx, c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * 0.45, 9 + (i % 2) * 4, e.seed + i, a, 0.6 * (1 - k));
    }
  },
};

Object.assign(FXP.moves, {
  'jump.monk'(F, view, e) {
    const S = view.S;
    ripple(F.x, e.n === 1 ? -4 : Math.max(S.fF[1], S.fB[1]), e.n === 1 ? 1 : 0.8, 3);
    if (e.n === 1) Particles.burst(PT.DUST, F.x, -2, 10, { dir: -90, spread: 170, speed: 220, size: 14, flat: 0.25, life: 0.6, alpha: 0.32, grow: 1.6, drag: 3, rgb: DUST_RGB });
    Sound.sfx('gravity', 0.6);
  },
  'land.monk'(F) {
    ripple(F.x, -4, 1.2, 2);
    for (const dir of [180, 0]) Particles.burst(PT.DUST, F.x, -2, 6, { dir, spread: 20, speed: 420, size: 14, flat: 0.25, life: 0.6, alpha: 0.35, grow: 1.6, drag: 3, rgb: DUST_RGB });
  },
  'dash.monk'(F) { ripple(F.x, F.y - 90, 0.8, 2); Sound.sfx('gravity', 0.5); },
  'airdash.monk'(F, view, dx) { ripple(view.S.hip[0] - dx * 30, view.S.hip[1], 0.9, 3); Sound.sfx('gravity', 0.6); },
  'wallGrab.monk'(F, view, e) { ripple(e.side * WALL_FACE, F.y - 120, 0.7, 2); },
  'wallJump.monk'(F, view, e) { ripple(e.side * WALL_FACE, F.y - 110, 1, 3); Sound.sfx('gravity', 0.6); },
  rockSpin(F, view) { Effects.spawn('rockCircle', { follow: () => [view.S.hip[0], view.S.hip[1] - 30], life: 0.6 }); Sound.sfx('rock', 0.5); },
});

PROJ.gravCrush.draw = (ctx, P) => {
  const k = P.t / P.life;
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(P.x, -10, 0, P.x, -10, 110);
  g.addColorStop(0, `rgba(170,140,255,${0.5 * (1 - k)})`); g.addColorStop(1, 'rgba(120,80,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(P.x, -10, 110, 40, 0, 0, TAU); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  if (P.t === 1) { ripple(P.x, -4, 1.3, 3); Decals.crack(P.x, 70, 8, 4); Decals.scorch(P.x, 90, '40,30,70', 0.4); Particles.burst(PT.DEBRIS, P.x, -4, 10, { dir: -90, spread: 120, speed: 420, size: 6, life: 1.1, drag: 0.4, grav: 1500, spin: 12, rgb: [100, 100, 108] }); Camera.shake(8, 0.25); }
};
PROJ.repulseRing.draw = (ctx, P) => {
  const r = 70 + P.t * 14, k = P.t / P.life;
  ctx.strokeStyle = `rgba(${GRAV_RGB},${0.9 * (1 - k)})`; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(P.x, P.y, r, 0, TAU); ctx.stroke();
  ctx.strokeStyle = `rgba(235,228,255,${0.6 * (1 - k)})`; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(P.x, P.y, r * 0.8, 0, TAU); ctx.stroke();
};
PROJ.boulderDrop.draw = (ctx, P, x, y, G) => {
  drawRock(ctx, x, y, 46, P.seed * 13 + 5, G.frame * 0.05, 0.6);
  if (G.frame % 2 === 0) Particles.spawn(PT.DUST, x + (Math.random() - 0.5) * 60, y - 40, 0, -60, { life: 0.4, size: 12, alpha: 0.25, grow: 1.4, drag: 3, rgb: DUST_RGB });
};
Object.assign(PROJ_SFX, { gravCrush: 'gravHit', repulseRing: 'gravity', boulderDrop: 'rumbleLow' });
Object.assign(MVFX_SFX, { rockSpin: ['whoosh', 0.6] });

// ---------- sequências por direção ----------
Object.assign(FXP.moves, {
  // atração: riscos de gravidade correndo do oponente até a mão
  gravPull(F, view) {
    const O = G.M.fighters[1 - F.slot], h = view.S.hF;
    for (let i = 0; i < 12; i++) {
      const x = O.x + (Math.random() - 0.5) * 60, y = O.y - 30 - Math.random() * 140;
      Particles.spawn(PT.STREAK, x, y, (h[0] - x) * 3.4, (h[1] - y) * 3.4, { life: 0.22, size: 2.2, drag: 0, alpha: 0.85, rgb: [190, 170, 255] });
    }
    ripple(h[0], h[1], 0.9, 3);
  },
  // inversão: anel no chão, pedras subindo e um clarão violeta
  gravFlip(F, view) {
    const S = view.S;
    ripple(S.hip[0], S.hip[1] - 120, 1.5, 4);
    Effects.spawn('ring', { p: [F.x, 0], r0: 20, r1: 240, squash: 0.18, w: 6, color: GRAV_RGB, life: 0.45 });
    Particles.burst(PT.DEBRIS, F.x, -4, 10, { dir: -90, spread: 70, speed: 560, size: 6, life: 1, drag: 1.2, grav: 600, spin: 8, rgb: [100, 100, 108] });
    ScreenFX.doFlash(0.12, '200,185,255');
  },
  // esmagamento: a gravidade afunda o chão à frente
  gravStomp(F) {
    const x = F.x + F.face * 110;
    ripple(x, -4, 1.4, 3);
    Decals.crack(x, 80, 8, 4); Decals.scorch(x, 100, '40,30,70', 0.4);
    Effects.spawn('ring', { p: [x, 0], r0: 10, r1: 200, squash: 0.16, w: 7, color: '200,185,255', life: 0.4 });
    Particles.burst(PT.DEBRIS, x, -4, 14, { dir: -90, spread: 120, speed: 520, size: 7, life: 1.2, drag: 0.4, grav: 1500, spin: 12, rgb: [100, 100, 108] });
    Camera.shake(10, 0.3);
  },
  // pouso pesado depois de cravar o oponente no chão
  gravLand(F) {
    ripple(F.x, -4, 1.2, 3);
    FXP.landDust(F.x, 1400);
    Decals.crack(F.x, 50, 6, 3);
  },
});
Object.assign(MVFX_SFX, { gravPull: ['gravity', 0.8], gravFlip: ['gravity', 1], gravStomp: ['boom', 0.6], gravLand: ['rock', 0.6] });
