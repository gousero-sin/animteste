// Visual do Ceifador de Sangue: impactos de sangue, foice na corrente, roubo de vida e a Colheita Sangrenta.
'use strict';

const BLOOD_IMPACT = '255,70,90';

function bloodHit(x, y, dir, big, dmg, scale) {
  const k = (1 + big * 0.45) * scale;
  Effects.spawn('slash', { p: [x, y], r: 90 * scale, face: dir, a0: -110, a1: 50, color: '255,210,215', life: 0.2 });
  Effects.spawn('impact', { p: [x, y], size: 44 * k, spikes: 10, color: BLOOD_IMPACT, spikeColor: '255,235,235', life: 0.2 });
  bloodSpray(x, y, Math.round((6 + dmg / 8) * scale), dir, 560 * scale, 100);
  Particles.burst(PT.DUST, x, y, 4, { spread: 360, speed: 160, size: 14 * scale, life: 0.5, alpha: 0.35, grow: 1.6, drag: 3, rgb: [150, 10, 30] });
  sparks(x, y, 8, [255, 200, 200], dir, 600);
}
Object.assign(FXP.hitTypes, {
  blood: (x, y, dir, big, dmg) => bloodHit(x, y, dir, big, dmg, 1),
  bloodBig: (x, y, dir, big, dmg) => { bloodHit(x, y, dir, big, dmg, 1.3); Effects.spawn('ring', { p: [x, y], r0: 10, r1: 120, w: 5, color: BLOOD_IMPACT, life: 0.3 }); },
  bloodHuge: (x, y, dir, big, dmg) => {
    bloodHit(x, y, dir, big, dmg, 1.6);
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 200, w: 7, color: BLOOD_IMPACT, life: 0.4 });
    ScreenFX.doFlash(0.18, '255,60,70');
  },
});

// gotas de sangue que voam da vítima para o ceifador
FXD.lifeSteal = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const to = e.to();
    const n = e.n || 6;
    const rr = rng(e.seed);
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const delay = rr() * 0.22, dur = 0.32 + rr() * 0.12;
      const u = (age - delay) / dur;
      if (u < 0 || u > 1) continue;
      const w = Ease.i2(u);
      const cx = (e.from[0] + to[0]) / 2 + (rr() - 0.5) * 120, cy = Math.min(e.from[1], to[1]) - 60 - rr() * 80;
      const v = 1 - w;
      const x = v * v * e.from[0] + 2 * v * w * cx + w * w * to[0];
      const y = v * v * e.from[1] + 2 * v * w * cy + w * w * to[1];
      const s = 3.5 + rr() * 3;
      ctx.fillStyle = `rgba(210,16,40,${1 - u * 0.4})`;
      circle(ctx, x, y, s); ctx.fill();
      ctx.fillStyle = 'rgba(255,120,140,0.7)';
      circle(ctx, x - 1, y - 1, s * 0.4); ctx.fill();
    }
    if (age > 0.3 && !e.glowed) {
      e.glowed = true;
      Particles.burst(PT.GLOW, to[0], to[1], 4, { spread: 360, speed: 60, size: 22, life: 0.35, drag: 4, alpha: 0.7, rgb: [255, 60, 90] });
    }
  },
};

// foice voando presa à corrente
function drawSickleProj(ctx, P, x, y, G, red) {
  const view = G.views[P.owner];
  const hand = view.S.hF;
  // corrente da mão até a foice
  const dx = x - hand[0], dy = y - hand[1], L = Math.hypot(dx, dy) || 1;
  const n = Math.max(4, Math.floor(L / 14));
  ctx.strokeStyle = red ? '#7a0c1c' : '#3c3c46'; ctx.lineWidth = 2.6;
  poly(ctx, [hand, [x, y]]); ctx.stroke();
  ctx.fillStyle = red ? '#d0142c' : '#80808c';
  for (let i = 1; i < n; i++) {
    const u = i / n;
    ctx.beginPath(); ctx.ellipse(hand[0] + dx * u, hand[1] + dy * u, 3.4, 2.1, Math.atan2(dy, dx) + (i % 2) * 1.4, 0, TAU); ctx.fill();
  }
  if (red) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(255,40,60,0.35)'; ctx.lineWidth = 10;
    poly(ctx, [hand, [x, y]]); ctx.stroke(); ctx.restore();
  }
  // a foice gira enquanto voa
  const a = P.t * 0.7 * sgn(P.vx || 1);
  const ux = Math.cos(a), uy = Math.sin(a);
  const fake = { butt: [x - ux * 40, y - uy * 40], tip: [x + ux * 60, y + uy * 60], face: sgn(P.vx || 1), P: SICKLE_P, R: CHARS.reaper.R };
  drawScythe(ctx, fake, null);
}
const SICKLE_P = new Float32Array(NP);
SICKLE_P[PX.sbw] = 1;
PROJ.sickle.draw = (ctx, P, x, y, G) => drawSickleProj(ctx, P, x, y, G, false);
PROJ.bloodChain.draw = (ctx, P, x, y, G) => drawSickleProj(ctx, P, x, y, G, true);

Object.assign(FXP.moves, {
  scytheChop(F, view) {
    const tip = view.S.tip || view.S.hF;
    Decals.crack(tip[0], 46, 6, 2);
    sparks(tip[0], -6, 14, [255, 230, 210], F.face, 600, 160);
    Effects.spawn('ring', { p: [tip[0], 0], r0: 8, r1: 120, squash: 0.18, w: 4, color: '255,120,130', life: 0.3 });
  },
  reapWind(F, view) {
    Effects.spawn('wind', { follow: () => [view.S.hip[0], view.S.hip[1] - 30], r: 130, squash: 0.5, n: 8, spin: 18, life: 0.45, alpha: 0.7, color: '255,90,110', w: 3 });
  },
  harvestCharge(F, view) {
    Effects.spawn('charge', { follow: () => view.S.tip || view.S.hF, life: 0.35, r: 140, n: 22, color: '255,70,90' });
    Particles.burst(PT.SMOKE, F.x, -10, 6, { dir: -90, spread: 120, speed: 80, size: 26, life: 0.8, alpha: 0.35, grow: 1.4, drag: 2, rgb: [120, 10, 24] });
  },
});

Object.assign(Supreme.extra, {
  bloodSlash(e, G, A, D) {
    const rr = Math.random() * Math.PI;
    const x = D.x, y = D.y - 110, L = 230;
    Effects.spawn('cutLine', { a: [x - Math.cos(rr) * L, y - Math.sin(rr) * L], b: [x + Math.cos(rr) * L, y + Math.sin(rr) * L], life: 0.24, color: '255,60,80' });
    bloodSpray(x, y, 10, Math.cos(rr) > 0 ? 1 : -1, 620, 140);
  },
  bloodFountain(e, G, A, D) {
    Particles.burst(PT.BLOOD, D.x, D.y - 120, 40, { dir: -90, spread: 70, speed: 900, size: 5, life: 3, drag: 0.4, grav: 1500, rgb: BLOOD_RGB, minSpeed: 0.4 });
    Effects.spawn('ring', { p: [D.x, D.y - 100], r0: 20, r1: 220, w: 8, color: BLOOD_IMPACT, life: 0.45 });
    Sound.sfx('bloodBurst', 1);
    Camera.shake(12, 0.4);
  },
});

// corte reto atravessando a tela (cinemáticas)
FXD.cutLine = {
  layer: 'front', life: 0.25,
  draw(ctx, e, age) {
    const k = age / e.life;
    const g = Ease.o(Math.min(1, age / 0.05));
    const a = e.a, b = [lerp(e.a[0], e.b[0], g), lerp(e.a[1], e.b[1], g)];
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(${e.color || '255,255,255'},${(1 - k) * 0.7})`;
    ctx.lineWidth = 14 * (1 - k);
    poly(ctx, [a, b]); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${1 - k})`;
    ctx.lineWidth = 4 * (1 - k * 0.5);
    poly(ctx, [a, b]); ctx.stroke();
  },
};

Object.assign(PROJ_SFX, { sickle: 'chain', bloodChain: 'chain' });
Object.assign(MVFX_SFX, { scytheChop: ['stomp', 0.6], reapWind: ['whoosh', 0.8], harvestCharge: ['charge', 0.7] });

// ---------- locomoção e golpes novos ----------
// corrente esticada da mão até um ponto (pulo duplo e dash aéreo puxados pela corrente)
FXD.chainLine = {
  layer: 'mid0', life: 0.3,
  draw(ctx, e, age) {
    const hand = e.from(), to = e.to;
    const k = age / e.life, g = Ease.o(Math.min(1, age / 0.06));
    const b = [lerp(hand[0], to[0], g), lerp(hand[1], to[1], g)];
    ctx.globalAlpha = 1 - Math.max(0, (k - 0.6) / 0.4);
    ctx.strokeStyle = '#3c3c46'; ctx.lineWidth = 2.6;
    poly(ctx, [hand, b]); ctx.stroke();
    const dx = b[0] - hand[0], dy = b[1] - hand[1], n = Math.max(3, Math.floor(Math.hypot(dx, dy) / 14));
    ctx.fillStyle = '#80808c';
    for (let i = 1; i < n; i++) { ctx.beginPath(); ctx.ellipse(hand[0] + dx * i / n, hand[1] + dy * i / n, 3.4, 2.1, Math.atan2(dy, dx) + (i % 2) * 1.4, 0, TAU); ctx.fill(); }
    const fake = { butt: [b[0] - dx / (Math.hypot(dx, dy) || 1) * 30, b[1] - dy / (Math.hypot(dx, dy) || 1) * 30], tip: [b[0], b[1]], face: e.face || 1, P: SICKLE_P, R: CHARS.reaper.R };
    drawScythe(ctx, fake, null);
  },
};

function bloodMist(x, y, n = 10) {
  Particles.burst(PT.SMOKE, x, y, n, { spread: 360, speed: 160, size: 26, life: 0.7, alpha: 0.55, grow: 1.5, drag: 3, rgb: [120, 8, 24], w: 30, h: 90 });
  Particles.burst(PT.BLOOD, x, y, 4, { spread: 360, speed: 260, size: 2.4, life: 1.5, drag: 1, grav: 1200, rgb: [170, 10, 28] });
}

Object.assign(FXP.moves, {
  'jump.reaper'(F, view, e) {
    if (e.n === 1) { Effects.spawn('wind', { follow: () => [view.S.hip[0], view.S.hip[1]], r: 120, squash: 0.9, n: 6, spin: 16, life: 0.35, alpha: 0.6, color: '255,90,110', w: 3 }); return; }
    const h = view.S.hF;
    Effects.spawn('chainLine', { from: () => view.S.hF, to: [h[0] + F.face * 20, h[1] - 230], face: F.face, layer: 'mid' + F.slot });
    Sound.sfx('chain', 0.8);
  },
  'land.reaper'(F, view) {
    const tip = view.S.tip;
    if (tip) { sparks(tip[0], -4, 10, [255, 220, 210], F.face, 520, 140); Decals.skid(tip[0], 40, F.face); }
  },
  'dash.reaper'(F) { bloodMist(F.x, F.y - 90, 12); Sound.sfx('swish', 0.6); },
  'airdash.reaper'(F, view, dx) {
    if (dx * F.face > 0) {
      const h = view.S.hF;
      Effects.spawn('chainLine', { from: () => view.S.hF, to: [h[0] + dx * 300, h[1] - 10], face: dx, layer: 'mid' + F.slot });
      Sound.sfx('chain', 0.8);
    } else bloodMist(F.x, F.y - 90, 10);
  },
  'wallGrab.reaper'(F, view, e) { sparks(e.side * WALL_FACE, F.y - 130, 12, [255, 220, 210], -e.side, 520, 100); Sound.sfx('clash', 0.4); },
  'wallJump.reaper'(F, view, e) { sparks(e.side * WALL_FACE, F.y - 120, 10, [255, 220, 210], -e.side, 520, 100); },
  // a lâmina arrastada risca o chão e solta faíscas
  'frame.reaper'(F, view) {
    if ((F.st !== 'walk' && F.st !== 'run') || F.sf % 6 !== 0) return;
    const tip = view.S && view.S.tip;
    if (!tip || tip[1] < -24) return;
    Decals.skid(tip[0], 26, -F.face);
    if (F.st === 'run') sparks(tip[0], -3, 3, [255, 210, 190], -F.face, 380, 60);
  },
  bloodMist(F) { bloodMist(F.x, F.y - 90, 10); Sound.sfx('swish', 0.6); },
  chainWhip(F, view) {
    const h = view.S.hF;
    Effects.spawn('chainLine', { from: () => view.S.hF, to: [h[0] + F.face * 150, h[1] + 6], face: F.face, life: 0.22, layer: 'mid' + F.slot });
    Sound.sfx('chain', 0.9);
  },
  bloodGeyser(F) {
    const D = G.M.fighters[1 - F.slot];
    Particles.burst(PT.BLOOD, D.x, D.y - 110, 30, { dir: -90, spread: 70, speed: 900, size: 4.5, life: 3, drag: 0.4, grav: 1500, rgb: BLOOD_RGB, minSpeed: 0.4 });
    Effects.spawn('ring', { p: [D.x, D.y - 100], r0: 20, r1: 200, w: 7, color: BLOOD_IMPACT, life: 0.4 });
    Sound.sfx('bloodBurst', 0.9);
  },
});

PROJ.bloodRing.draw = (ctx, P) => {
  const r = 60 + P.t * 13, k = P.t / P.life;
  ctx.strokeStyle = `rgba(200,16,40,${1 - k})`;
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(P.x, 0, r, r * 0.16, 0, 0, TAU); ctx.stroke();
  if (P.t === 0) { bloodSpray(P.x, -10, 10, 1, 500, 160); bloodSpray(P.x, -10, 10, -1, 500, 160); Decals.crack(P.x, 50, 6, 2); Camera.shake(8, 0.25); }
};
Object.assign(PROJ_SFX, { bloodRing: 'bloodBurst' });
Object.assign(MVFX_SFX, { chainWhip: ['whoosh', 0.7] });

// ---------- sequências por direção ----------
Object.assign(FXP.moves, {
  // corrente lançada para o alto puxando o ceifador (↑ chute ×2)
  chainRise(F, view) {
    const h = view.S.hF;
    Effects.spawn('chainLine', { from: () => view.S.hF, to: [h[0] + F.face * 40, h[1] - 260], face: F.face, layer: 'mid' + F.slot });
  },
  // calcanhar cravado no chão (↓ chute ×3)
  heelCrack(F, view) {
    const f = view.S.fF;
    Decals.crack(f[0], 40, 5, 2);
    Particles.burst(PT.DUST, f[0], -4, 8, { dir: -90, spread: 160, speed: 260, size: 14, life: 0.5, alpha: 0.4, grow: 1.5, drag: 3, rgb: [120, 110, 110] });
    Effects.spawn('ring', { p: [f[0], 0], r0: 8, r1: 110, squash: 0.18, w: 4, color: '255,140,150', life: 0.3 });
    Camera.shake(8, 0.25);
  },
  // atravessou o oponente virando névoa de sangue (← chute ×3)
  bloodStep(F, view) {
    bloodMist(F.x, F.y - 90, 12);
    view.hist.length = 0;
    view.Sprev = null;
  },
});
Object.assign(MVFX_SFX, { chainRise: ['chain', 0.9], heelCrack: ['stomp', 0.8], bloodStep: ['swish', 0.8] });
