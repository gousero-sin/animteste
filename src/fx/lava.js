// Visual dos Punhos de Lava: impactos de fogo, brasas no chão, erupções e a Erupção suprema.
'use strict';

const FIRE_RGB = '255,150,60';

function fireBurst(x, y, dir, n, s) {
  Particles.burst(PT.EMBER, x, y, n, { dir: dir > 0 ? -30 : 210, spread: 140, speed: 520 * s, size: 4 * s, life: 0.7, drag: 2.5, grav: -200, alpha: 1, rgb: [255, 160, 60] });
  Particles.burst(PT.GLOW, x, y, Math.round(n / 3), { spread: 360, speed: 160 * s, size: 30 * s, life: 0.35, drag: 4, alpha: 0.75, rgb: [255, 120, 40] });
  Particles.burst(PT.SMOKE, x, y, Math.round(n / 3), { dir: -90, spread: 120, speed: 120 * s, size: 22 * s, life: 0.9, alpha: 0.3, grow: 1.6, drag: 2, rgb: [60, 50, 50] });
}
function fireHit(x, y, dir, big, dmg, s) {
  const k = (1 + big * 0.45) * s;
  Effects.spawn('impact', { p: [x, y], size: 50 * k, spikes: 11, color: FIRE_RGB, spikeColor: '255,240,200', life: 0.22 });
  Effects.spawn('ring', { p: [x, y], r0: 8, r1: 100 * k, w: 5, color: '255,190,120', life: 0.28 });
  fireBurst(x, y, dir, Math.round(10 * k), k);
  sparks(x, y, 10, [255, 210, 120], dir, 700);
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 20)), dir);
}
Object.assign(FXP.hitTypes, {
  fire: (x, y, dir, big, dmg) => fireHit(x, y, dir, big, dmg, 1),
  fireBig: (x, y, dir, big, dmg) => fireHit(x, y, dir, big, dmg, 1.3),
  fireHuge: (x, y, dir, big, dmg) => { fireHit(x, y, dir, big, dmg, 1.7); ScreenFX.doFlash(0.22, '255,170,90'); Effects.spawn('speedlines', { dir, life: 0.35 }); },
  fireUp: (x, y, dir, big, dmg) => { fireHit(x, y, dir, big, dmg, 1.2); Particles.burst(PT.EMBER, x, y, 14, { dir: -90, spread: 40, speed: 900, size: 5, life: 0.8, drag: 2, grav: -100, alpha: 1, rgb: [255, 180, 80] }); },
});

function lavaPillar(x, h, alpha, seed, t) {
  return { x, h, alpha, seed, t };
}
void lavaPillar;

// coluna de lava (erupções e a Erupção)
function drawLavaColumn(ctx, x, h, w, alpha, t) {
  if (h < 2 || alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const g = ctx.createLinearGradient(x, -h, x, 0);
  g.addColorStop(0, 'rgba(255,240,180,0.95)');
  g.addColorStop(0.3, 'rgba(255,150,40,0.95)');
  g.addColorStop(1, 'rgba(200,50,10,0.9)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - w, 0);
  for (let i = 0; i <= 8; i++) {
    const u = i / 8, y = -h * u;
    ctx.lineTo(x - w * (1 - u * 0.5) + Math.sin(t * 20 + i * 1.7) * 6, y);
  }
  ctx.quadraticCurveTo(x, -h - w * 0.8, x + w * 0.5, -h);
  for (let i = 8; i >= 0; i--) {
    const u = i / 8, y = -h * u;
    ctx.lineTo(x + w * (1 - u * 0.5) + Math.sin(t * 17 + i * 2.1) * 6, y);
  }
  ctx.closePath();
  // contorno de crosta escura por baixo (a coluna não some em palco claro)
  ctx.strokeStyle = '#3a1006'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.fill();
  ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(x, -h * 0.5, 0, x, -h * 0.5, w * 3 + h * 0.3);
  gl.addColorStop(0, 'rgba(255,150,60,0.4)'); gl.addColorStop(1, 'rgba(255,90,20,0)');
  ctx.fillStyle = gl;
  ctx.beginPath(); ctx.arc(x, -h * 0.5, w * 3 + h * 0.3, 0, TAU); ctx.fill();
  ctx.restore();
}

// língua de fogo baixa (opaca, com contorno): o chão em brasa lambe o ar
function lvGroundFlame(ctx, x, h, w, sway) {
  const tongue = (k, col) => {
    const ww = w * k, hh = h * (0.45 + 0.55 * k);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x - ww, 1);
    ctx.quadraticCurveTo(x - ww * 1.1, -hh * 0.45, x + sway * k, -hh);
    ctx.quadraticCurveTo(x + ww * 1.1, -hh * 0.45, x + ww, 1);
    ctx.closePath(); ctx.fill();
  };
  tongue(1.25, '#6e1806'); tongue(1, '#e0401a'); tongue(0.68, '#ff9426'); tongue(0.34, '#ffe17a');
}

// chão em brasa: crosta chamuscada opaca com borda irregular, rachaduras de lava pulsando e chamas baixas
PROJ.emberPatch.draw = (ctx, P, x, y, G) => {
  const fade = Math.min(1, P.t / 6) * Math.min(1, (P.life - P.t) / 30);
  if (fade <= 0.01) return;
  const rr = rng(P.id * 31), w = P.w, t = G.frame, pulse = 0.75 + 0.25 * Math.sin(t * 0.2 + P.id);
  ctx.save();
  // calor tingindo o chão em volta
  const g = ctx.createRadialGradient(P.x, 0, 0, P.x, 0, w * 0.75);
  g.addColorStop(0, `rgba(255,110,30,${0.32 * fade})`); g.addColorStop(1, 'rgba(255,80,20,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(P.x, 2, w * 0.75, 18, 0, 0, TAU); ctx.fill();
  // crosta
  ctx.globalAlpha = fade;
  const crust = [];
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU, k = 0.78 + rr() * 0.3;
    crust.push([P.x + Math.cos(a) * w * 0.52 * k, 3 + Math.sin(a) * 8 * k]);
  }
  ctx.fillStyle = '#1e110d'; poly(ctx, crust); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3d1c12'; ctx.lineWidth = 2; ctx.stroke();
  // rachaduras: contorno escuro, lava e miolo
  const cracks = [];
  for (let i = 0; i < 5; i++) {
    const x0 = P.x + (rr() - 0.5) * w * 0.7, d = rr() < 0.5 ? -1 : 1;
    cracks.push([[x0, 2 + (rr() - 0.5) * 6], [x0 + d * (10 + rr() * 18), 2 + (rr() - 0.5) * 7], [x0 + d * (24 + rr() * 26), 2 + (rr() - 0.5) * 6]]);
  }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [col, lw] of [['#120806', 4.6], [`rgb(255,${(110 + 60 * pulse) | 0},30)`, 2.6], ['#fff0b8', 0.9 * pulse]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw;
    for (const c of cracks) { poly(ctx, c); ctx.stroke(); }
  }
  // chamas baixas
  const n = Math.max(2, Math.round(w / 45));
  for (let i = 0; i < n; i++) {
    const fx = P.x + (rr() - 0.5) * w * 0.8, ph = rr() * TAU;
    const h = (12 + rr() * 16) * (0.65 + 0.35 * Math.sin(t * 0.33 + ph)) * fade;
    lvGroundFlame(ctx, fx, h, 5 + rr() * 3, Math.sin(t * 0.21 + ph) * 5);
  }
  ctx.restore();
  if (G.frame % 4 === 0 && fade > 0.3) {
    Particles.spawn(PT.EMBER, P.x + (Math.random() - 0.5) * P.w, -2, (Math.random() - 0.5) * 30, -60 - Math.random() * 90, { life: 0.9 + Math.random() * 0.6, size: 2.5 + Math.random() * 2.5, drag: 0.6, grav: -40, alpha: 0.9, rgb: [255, 150, 50] });
  }
  if (G.frame % 9 === 0 && fade > 0.5) {
    Particles.spawn(PT.SMOKE, P.x + (Math.random() - 0.5) * P.w * 0.6, -6, (Math.random() - 0.5) * 20, -40 - Math.random() * 30, { life: 1.2, size: 14, grow: 1.8, drag: 1, alpha: 0.16, rgb: [60, 48, 44] });
  }
};

PROJ.eruptions.draw = (ctx, P, x, y, G) => {
  const n = Math.floor(Math.abs(P.x - P.x0) / 60) + 1;
  for (let i = 0; i < n; i++) {
    const px = P.x0 + sgn(P.vx) * i * 60;
    const age = (P.t - i * 60 / Math.abs(P.vx) * 60) / 60;
    if (age < 0) continue;
    const h = 150 * Ease.back(Math.min(1, age / 0.08)) * Math.max(0, 1 - Math.max(0, age - 0.18) / 0.2);
    drawLavaColumn(ctx, px, h, 18, 1, G.time + i);
  }
};

PROJ.lavaBurst.draw = (ctx, P) => {
  const r = 70 + P.t * 9, k = P.t / P.life;
  ctx.strokeStyle = `rgba(255,160,60,${1 - k})`;
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(P.x, 0, r, r * 0.18, 0, 0, TAU); ctx.stroke();
};

// Traço incandescente segue a manopla física e desaparece rapidamente.
FXD.lavaFistTrail = {
  life: 0.14,
  draw(ctx, e, age) {
    const fade = Math.max(0, 1 - age / e.life);
    ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255,110,25,${0.6 * fade})`; ctx.lineWidth = 10 * fade;
    poly(ctx, [e.a, e.b]); ctx.stroke();
    ctx.strokeStyle = `rgba(255,230,150,${0.8 * fade})`; ctx.lineWidth = 3 * fade;
    poly(ctx, [e.a, e.b]); ctx.stroke();
  },
};

function lavaFistTrail(F, view) {
  if (F.st !== 'attack' && F.st !== 'cine') return;
  const frame = F.st === 'cine' ? F.af : F.mf;
  if (!Number.isFinite(frame) || frame % 2) return;
  const S = view.S, prev = view.Sprev;
  if (!S || !prev || !S.hip || !prev.hip) return;
  for (const hand of ['hF', 'hB']) {
    if (!S[hand] || !prev[hand]) continue;
    const dx = S[hand][0] - prev[hand][0], dy = S[hand][1] - prev[hand][1];
    const rel = Math.hypot(dx - (S.hip[0] - prev.hip[0]), dy - (S.hip[1] - prev.hip[1]));
    if (rel < 12 || Math.hypot(dx, dy) > 120) continue;
    const key = `${F.aseq}:${F.anim}:${frame}:${hand}`;
    if (view.lavaTrailKeys && view.lavaTrailKeys[hand] === key) continue;
    view.lavaTrailKeys = Object.assign({}, view.lavaTrailKeys, { [hand]: key });
    Effects.spawn('lavaFistTrail', { a: prev[hand].slice(), b: S[hand].slice(), layer: 'mid' + F.slot });
  }
}

Object.assign(FXP.moves, {
  fistBurst(F, view) { const h = view.S.hB; fireBurst(h[0], h[1], F.face, 12, 1); },
  magmaTrail(F) { Particles.burst(PT.EMBER, F.x, -20, 18, { dir: F.face > 0 ? 180 : 0, spread: 40, speed: 500, size: 4, life: 0.6, drag: 3, grav: -60, alpha: 1, rgb: [255, 150, 50] }); FXP.dashDust(F.x, F.face); },
  stompQuake(F) {
    const x = F.x + F.face * 60;
    Decals.crack(x, 80, 9, 4); Decals.scorch(x, 90, '90,30,10', 0.5);
    Effects.spawn('ring', { p: [x, 0], r0: 20, r1: 230, squash: 0.18, w: 7, color: '255,170,90', life: 0.45 });
    Particles.burst(PT.DEBRIS, x, -4, 12, { dir: -90, spread: 140, speed: 560, size: 7, life: 1.3, drag: 0.4, grav: 1500, spin: 14, rgb: [70, 50, 44] });
    Camera.shake(12, 0.35);
  },
  groundPunch(F, view) {
    const h = view.S.hF;
    Decals.crack(h[0], 70, 8, 3); Decals.scorch(h[0], 80, '90,30,10', 0.55);
    fireBurst(h[0], -6, F.face, 14, 1.2);
    Camera.shake(10, 0.3);
  },
  fireColumn(F) { Effects.spawn('lavaPillar', { x: F.x + F.face * 20, h: 260, w: 26, life: 0.45 }); },
});

FXD.lavaPillar = {
  layer: 'back', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life;
    const h = e.h * Ease.back(Math.min(1, age / 0.1)) * (k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1);
    drawLavaColumn(ctx, e.x, h, e.w, 1, age * 3);
  },
};

Object.assign(Supreme.extra, {
  slamFire(e, G, A, D) {
    Decals.crack(D.x, 100, 10, 5); Decals.scorch(D.x, 130, '80,25,8', 0.6);
    Effects.spawn('ring', { p: [D.x, 0], r0: 20, r1: 300, squash: 0.18, w: 9, color: '255,170,90', life: 0.5 });
    fireBurst(D.x, -10, 1, 24, 1.5);
    Particles.burst(PT.DEBRIS, D.x, -6, 16, { dir: -90, spread: 150, speed: 640, size: 8, life: 1.4, drag: 0.4, grav: 1500, spin: 14, rgb: [70, 50, 44] });
    Camera.shake(18, 0.45); Sound.sfx('stomp', 1);
  },
  throwFire(e, G, A, D) { Effects.spawn('speedlines', { dir: A.face, life: 0.4 }); fireBurst(D.x, D.y - 100, A.face, 16, 1.2); Sound.sfx('fire', 1); },
  eruptionCharge(e, G, A, D) {
    Effects.spawn('charge', { p: [D.x, -20], life: 0.5, r: 220, n: 30, squash: 0.3, color: '255,150,60' });
    Sound.sfx('rumbleLow', 1); Camera.shake(8, 0.5);
  },
  eruption(e, G, A, D) {
    Effects.spawn('lavaPillar', { x: D.x, h: 760, w: 70, life: 1.1 });
    for (let i = 0; i < 4; i++) Effects.spawn('lavaPillar', { x: D.x + (i - 1.5) * 140, h: 300 + Math.random() * 200, w: 26, life: 0.7 });
    Particles.burst(PT.EMBER, D.x, -40, 60, { dir: -90, spread: 120, speed: 1100, size: 6, life: 1.4, drag: 1.2, grav: 600, alpha: 1, rgb: [255, 160, 60] });
    ScreenFX.doFlash(0.45, '255,180,100'); StageFX.flash = 0.8;
    Camera.shake(26, 0.7);
    Sound.sfx('eruption', 1);
  },
});

Object.assign(PROJ_SFX, { eruptions: 'fire', lavaBurst: 'fire' });
Object.assign(MVFX_SFX, { fistBurst: ['fire', 0.7], magmaTrail: ['fire', 0.8], stompQuake: ['stomp', 1], groundPunch: ['eruption', 0.7], fireColumn: ['fire', 1] });

// ---------- locomoção e golpes novos ----------
// marca de queimado na parede (mão em brasa)
FXD.wallScorch = {
  layer: 'back', life: 3,
  draw(ctx, e, age) {
    const [x, y] = e.p, fade = Math.min(1, (e.life - age) / 1.2);
    const g = ctx.createRadialGradient(x, y, 0, x, y, 46);
    g.addColorStop(0, `rgba(40,20,14,${0.8 * fade})`); g.addColorStop(0.5, `rgba(255,120,40,${0.4 * fade * Math.max(0, 1 - age)})`); g.addColorStop(1, 'rgba(40,20,14,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, 16, 46, 0, 0, TAU); ctx.fill();
  },
};

Object.assign(FXP.moves, {
  // foguete: a lava explode sob os pés
  'jump.lava'(F, view, e) {
    const y = e.n === 1 ? -6 : F.y - 10;
    fireBurst(F.x, y, F.face, e.n === 1 ? 18 : 14, e.n === 1 ? 1.3 : 1.1);
    Effects.spawn('ring', { p: [F.x, y], r0: 10, r1: 140, squash: e.n === 1 ? 0.18 : 0.4, w: 6, color: '255,170,90', life: 0.32 });
    if (e.n === 1) { Decals.crack(F.x + F.face * 20, 60, 7, 3); Decals.scorch(F.x, 80, '90,30,10', 0.5); Camera.shake(6, 0.2); }
    Sound.sfx('fire', 0.9); Sound.sfx('stomp', 0.6);
  },
  // pouso de super-herói: cratera e brasas
  'land.lava'(F, view, e) {
    if ((e.v || 0) < 700) return;
    const h = view.S.hF;
    Decals.crack(h[0], 70, 8, 4); Decals.scorch(h[0], 90, '90,30,10', 0.55);
    fireBurst(h[0], -6, F.face, 12, 1);
    Particles.burst(PT.DEBRIS, F.x, -4, 8, { dir: -90, spread: 140, speed: 480, size: 6, life: 1.2, drag: 0.4, grav: 1500, spin: 14, rgb: [70, 50, 44] });
    Camera.shake(9, 0.3); Sound.sfx('stomp', 0.9);
  },
  'dash.lava'(F) {
    Particles.burst(PT.EMBER, F.x, -30, 20, { dir: F.face > 0 ? 180 : 0, spread: 40, speed: 520, size: 4, life: 0.6, drag: 3, grav: -60, alpha: 1, rgb: [255, 150, 50] });
    Decals.scorch(F.x - F.face * 30, 70, '90,30,10', 0.35);
    Sound.sfx('fire', 0.6);
  },
  'airdash.lava'(F, view, dx) {
    const S = view.S;
    fireBurst(S.hip[0] - dx * 50, S.hip[1], -dx, 16, 1.1);
    Effects.spawn('ring', { p: [S.hip[0] - dx * 50, S.hip[1]], r0: 10, r1: 90, squash: 0.6, w: 5, color: '255,170,90', life: 0.25 });
    Sound.sfx('fire', 0.8);
  },
  'wallGrab.lava'(F, view, e) { Effects.spawn('wallScorch', { p: [e.side * WALL_FACE, F.y - 140] }); Sound.sfx('sizzle', 0.7); },
  'wallJump.lava'(F, view, e) {
    fireBurst(e.side * WALL_FACE, F.y - 120, -e.side, 14, 1.1);
    Camera.shake(5, 0.18); Sound.sfx('fire', 0.8);
  },
  // passos pesados levantam poeira; parado, brasas escapam das manoplas
  'frame.lava'(F, view) {
    if (!view.S) return;
    lavaFistTrail(F, view);
    if ((F.st === 'walk' || F.st === 'run') && F.sf % (F.st === 'run' ? 9 : 14) === 0) {
      const f = view.S.fF[1] > view.S.fB[1] ? view.S.fF : view.S.fB;
      Particles.burst(PT.DUST, f[0], -2, 4, { dir: -90, spread: 160, speed: 120, size: 12, flat: 0.3, life: 0.45, alpha: 0.3, grow: 1.4, drag: 3, rgb: DUST_RGB });
    }
    if (F.st === 'idle' && Math.random() < 0.12) {
      const h = Math.random() < 0.5 ? view.S.hF : view.S.hB;
      Particles.spawn(PT.EMBER, h[0] + (Math.random() - 0.5) * 16, h[1] - 6, (Math.random() - 0.5) * 30, -60 - Math.random() * 60, { life: 0.9, size: 2.5 + Math.random() * 2, drag: 1, grav: -40, alpha: 1, rgb: [255, 150 + (Math.random() * 60) | 0, 50] });
    }
  },
});

PROJ.magmaWave.draw = (ctx, P, x) => {
  const k = P.t / P.life;
  drawLavaColumn(ctx, x, 70 * (1 - k * 0.5) * Math.min(1, P.t / 2), 22, 1 - k * 0.4, P.t * 0.05 + P.id);
  if (P.t % 3 === 0) { Decals.scorch(x, 50, '90,30,10', 0.3); Particles.burst(PT.EMBER, x, -10, 4, { dir: -90, spread: 90, speed: 300, size: 4, life: 0.5, drag: 2, grav: -50, alpha: 1, rgb: [255, 160, 60] }); }
};
PROJ.fireBlast.draw = (ctx, P) => {
  const r = 60 + P.t * 6, k = P.t / P.life;
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(P.x, P.y, 0, P.x, P.y, r);
  g.addColorStop(0, `rgba(255,240,180,${0.9 * (1 - k)})`); g.addColorStop(0.4, `rgba(255,140,40,${0.7 * (1 - k)})`); g.addColorStop(1, 'rgba(200,50,10,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(P.x, P.y, r, 0, TAU); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  if (P.t === 0) { fireBurst(P.x, P.y, P.face, 18, 1.3); Camera.shake(8, 0.25); }
};
PROJ.magmaBomb.draw = (ctx, P, x, y, G) => {
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, 46);
  g.addColorStop(0, 'rgba(255,220,140,0.9)'); g.addColorStop(1, 'rgba(255,90,20,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 46, 0, TAU); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#3a2420'; ctx.beginPath(); ctx.arc(x, y, 16, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#ff8a2a'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) { const a = G.frame * 0.3 + i * 2.1; ctx.beginPath(); ctx.arc(x, y, 12, a, a + 1); ctx.stroke(); }
  if (G.frame % 2 === 0) Particles.spawn(PT.EMBER, x, y, -P.vx * 0.1, -40, { life: 0.5, size: 3, drag: 2, grav: -40, alpha: 1, rgb: [255, 150, 50] });
};
PROJ.eruptionRing.draw = (ctx, P) => {
  const r = 80 + P.t * 12, k = P.t / P.life;
  ctx.strokeStyle = `rgba(255,170,80,${1 - k})`; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.ellipse(P.x, 0, r, r * 0.18, 0, 0, TAU); ctx.stroke();
  for (const s of [-1, 1]) drawLavaColumn(ctx, P.x + s * r * 0.8, 120 * (1 - k), 18, 1 - k, P.t * 0.1 + s);
  if (P.t === 0) { Decals.crack(P.x, 110, 10, 5); Decals.scorch(P.x, 140, '80,25,8', 0.6); fireBurst(P.x, -10, 1, 24, 1.5); Camera.shake(14, 0.4); }
};
Object.assign(PROJ_SFX, { magmaWave: 'fire', fireBlast: 'eruption', magmaBomb: 'fire', eruptionRing: 'eruption' });

// ---------- sequências por direção ----------
Object.assign(FXP.moves, {
  // direto que explode: bola de fogo no punho de trás, anel e linhas de velocidade
  lavaBlast(F, view) {
    const h = view.S.hB;
    fireBurst(h[0], h[1], F.face, 14, 1.1);
    Effects.spawn('ring', { p: h.slice(), r0: 14, r1: 120, w: 6, color: '255,180,100', life: 0.28 });
    Camera.shake(8, 0.25);
  },
  // gêiseres de magma brotando do chão à frente
  lavaGeyser(F) {
    const x = F.x + F.face * 120;
    Effects.spawn('lavaPillar', { x, h: 260, w: 34, life: 0.55 });
    Effects.spawn('lavaPillar', { x: x + F.face * 70, h: 170, w: 22, life: 0.45 });
    Effects.spawn('lavaPillar', { x: x - F.face * 60, h: 140, w: 18, life: 0.4 });
    Decals.crack(x, 90, 9, 4); Decals.scorch(x, 120, '90,30,10', 0.55);
    Camera.shake(12, 0.35);
  },
  // explosão sob os pés que impulsiona o foguete
  rocketPop(F, view) {
    const S = view.S, x = (S.fF[0] + S.fB[0]) / 2, y = Math.max(S.fF[1], S.fB[1]);
    fireBurst(x, y, F.face, 14, 1.1);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 110, squash: F.y > -10 ? 0.2 : 0.45, w: 5, color: '255,170,90', life: 0.26 });
    if (F.y > -10) Decals.scorch(x, 70, '90,30,10', 0.4);
  },
  // suplex: o oponente bate no chão do outro lado e a terra racha em brasa
  suplexBlast(F, view) {
    const h = view.S.hF, x = h[0] + F.face * 20;
    Decals.crack(x, 100, 10, 5); Decals.scorch(x, 120, '80,25,8', 0.6);
    fireBurst(x, -10, F.face, 22, 1.4);
    Effects.spawn('ring', { p: [x, 0], r0: 20, r1: 260, squash: 0.18, w: 8, color: '255,170,90', life: 0.45 });
    Particles.burst(PT.DEBRIS, x, -6, 14, { dir: -90, spread: 150, speed: 600, size: 8, life: 1.3, drag: 0.4, grav: 1500, spin: 14, rgb: [70, 50, 44] });
    Camera.shake(16, 0.4);
  },
  // chute em chamas: rastro de fogo no pé
  fireKick(F, view) {
    const f = view.S.fF;
    fireBurst(f[0], f[1], F.face, 16, 1.2);
    Effects.spawn('ring', { p: f.slice(), r0: 8, r1: 90, w: 5, color: '255,190,120', life: 0.24 });
  },
});
Object.assign(MVFX_SFX, { lavaBlast: ['eruption', 0.8], lavaGeyser: ['eruption', 1], rocketPop: ['fire', 0.9], suplexBlast: ['stomp', 1], fireKick: ['fire', 0.8] });
