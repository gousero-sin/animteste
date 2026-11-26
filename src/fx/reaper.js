// Efeitos do Ceifador de Sangue: os cortes de sangue (impactos opacos com contorno, gotas e o rasgo carmesim), a foice que
// voa na corrente, os espinhos de sangue, o Crescente, a névoa do passo e a mecânica à vista: cada corte faz a ferida
// sangrar, a COLHEITA puxa fios de sangue da vítima até a lâmina e o Cálice transborda; o Kairos marca os momentos grandes
// (colheita, Crescente, gole do supremo). Só apresentação: nada daqui entra na simulação. As funções de desenho do
// aparelho (cfFlyingScythe…) estão em fighters/draw-reaper-rig.js e só são chamadas dentro dos desenhos.
'use strict';

const BLOOD_IMPACT = '255,70,90';
const CFX_INK = '28,1,6';
const CFX_RGB = [200, 12, 36];
const cfxK = () => (typeof Kairos !== 'undefined' ? Kairos : null);

Object.assign(PROJ_SFX, { cfSickle: 'chain', cfXChain: 'chain', cfThorns: 'cfThorns', cfCrescent: 'cfCrescent' });
Object.assign(MVFX_SFX, {
  cfSwing: ['cfSwish', 0.7], cfYank: ['chain', 0.6], cfRaise: ['cfSwish', 0.45], scytheChop: ['stomp', 0.6], cfSpinStart: ['cfSwish', 0.8],
  cfRiseArc: ['cfSwish', 0.8], cfSweepDust: ['skid', 0.6], cfChainSpin: ['chain', 0.8], cfWhirl: ['cfSwish', 0.9], cfPlant: ['stomp', 0.9],
  cfMistIn: ['cfMist', 0.9], cfMistOut: ['cfMist', 0.7], cfStep: ['dash', 0.4], cfImpaleLand: ['stomp', 1], cfXCall: ['cfCall', 1], cfReapFlash: ['cfReap', 0.7],
});
Object.assign(ELEMENT_SFX, { cfCut: 'cfFlesh', cfCutBig: 'cfFlesh', cfCutHuge: 'bloodBurst', cfHook: 'cfFlesh', cfReap: 'cfReap' });

// ---------- impactos ----------
// gotas opacas com contorno (o palco pode ser claro): a mancha principal na direção do corte e respingos
function cfxDrops(x, y, n, dir, speed = 560, spread = 80) {
  bloodSpray(x, y, n, dir, speed, spread);
  Particles.burst(PT.BLOOD, x, y, Math.max(2, n >> 1), { dir: dir > 0 ? -30 : -150, spread, speed: speed * 0.7, size: 4.5, life: 1.6, drag: 0.5, grav: 1500, rgb: [120, 4, 18], minSpeed: 0.3 });
}
function cfxCut(x, y, dir, big, dmg, s) {
  const k = (1 + big * 0.4) * s, rr = Math.random() * 40 - 20;
  // rasgo: crescente carmesim com miolo branco, na direção do corte
  Effects.spawn('cfRend', { p: [x, y], r: 70 * k, face: dir, a0: -130 + rr, a1: 40 + rr, life: 0.22 });
  Effects.spawn('impact', { p: [x, y], size: 38 * k, spikes: 9, color: BLOOD_IMPACT, spikeColor: '255,235,235', life: 0.18 });
  cfxDrops(x, y, Math.round((5 + dmg / 8) * s), dir, 560 * s, 90);
  sparks(x, y, Math.round(5 * k), [255, 230, 230], dir, 620, 110);
}
Object.assign(FXP.hitTypes, {
  cfCut: (x, y, dir, big, dmg) => cfxCut(x, y, dir, big, dmg, 1),
  cfCutBig: (x, y, dir, big, dmg) => {
    cfxCut(x, y, dir, big, dmg, 1.3);
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 120, w: 5, color: BLOOD_IMPACT, life: 0.3 });
  },
  cfCutHuge: (x, y, dir, big, dmg) => {
    cfxCut(x, y, dir, big, dmg, 1.6);
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 210, w: 7, color: BLOOD_IMPACT, life: 0.4 });
    Particles.burst(PT.BLOOD, x, y, 24, { dir: -90, spread: 90, speed: 820, size: 4.5, life: 2.6, drag: 0.4, grav: 1500, rgb: BLOOD_RGB, minSpeed: 0.4 });
    const K = cfxK();
    if (K) { K.wave(x, y, { amp: 22, r: 220, life: 0.4 }); K.grade('blood', 0.5, 0.5); }
  },
  // o gancho: o corte e o tranco (gotas para trás, na direção do puxão)
  cfHook: (x, y, dir, big, dmg) => {
    cfxCut(x, y, dir, big, dmg, 1.1);
    cfxDrops(x, y, 6, -dir, 420, 60);
    Effects.spawn('ring', { p: [x, y], r0: 70, r1: 14, w: 4, color: BLOOD_IMPACT, life: 0.22 });
  },
  cfKick: (x, y, dir, big, dmg) => {
    Effects.spawn('impact', { p: [x, y], size: 40 * (1 + big * 0.4), spikes: 8, color: '255,190,190', spikeColor: '255,255,255', life: 0.18 });
    Particles.burst(PT.DUST, x, y, 5, { spread: 360, speed: 180, size: 14, life: 0.45, alpha: 0.35, grow: 1.6, drag: 3, rgb: [90, 20, 30] });
    sparks(x, y, 4, [255, 220, 220], dir, 520);
  },
  // a colheita: a ferida explode para cima e o Cálice bebe
  cfReap: (x, y, dir, big, dmg) => {
    cfxCut(x, y, dir, big, dmg, 1.4);
    Particles.burst(PT.BLOOD, x, y, 30, { dir: -90, spread: 70, speed: 900, size: 4.5, life: 3, drag: 0.4, grav: 1500, rgb: BLOOD_RGB, minSpeed: 0.4 });
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 170, w: 6, color: '255,40,64', life: 0.36 });
  },
  // tipos antigos (outros efeitos ainda os usam pelo nome)
  blood: (x, y, dir, big, dmg) => cfxCut(x, y, dir, big, dmg, 1),
  bloodBig: (x, y, dir, big, dmg) => FXP.hitTypes.cfCutBig(x, y, dir, big, dmg),
  bloodHuge: (x, y, dir, big, dmg) => FXP.hitTypes.cfCutHuge(x, y, dir, big, dmg),
});

// rasgo em crescente: opaco, carmesim, contorno de tinta e o fio branco por dentro
FXD.cfRend = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age) {
    const k = age / e.life, g = Ease.o(Math.min(1, age / 0.06));
    const [x, y] = e.p, r = e.r * (0.8 + 0.3 * g), f = e.face || 1;
    const a0 = e.a0 * DEG, a1 = lerp(e.a0, e.a1, g) * DEG;
    const pts = [], inner = [];
    for (let i = 0; i <= 12; i++) {
      const a = lerp(a0, a1, i / 12), w = Math.sin(Math.PI * i / 12);
      pts.push([x + f * Math.cos(a) * r, y + Math.sin(a) * r]);
      inner.push([x + f * Math.cos(a) * (r - 14 * w * (1 - k)), y + Math.sin(a) * (r - 14 * w * (1 - k))]);
    }
    ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.lineJoin = 'round';
    ctx.fillStyle = `rgb(${CFX_INK})`; poly(ctx, pts.concat(inner.slice().reverse())); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `rgb(${CFX_INK})`; ctx.lineWidth = 5; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = 'rgb(200,14,40)'; ctx.lineWidth = 3; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = 'rgb(255,236,238)'; ctx.lineWidth = 1.4; poly(ctx, pts.slice(3, 10)); ctx.stroke();
    ctx.restore();
  },
};

// corte reto atravessando a tela (cinemáticas; também usado pelo Ninja da Sombra)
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

// gotas de sangue que voam de um ponto até outro (roubo de vida genérico, colheita)
FXD.lifeSteal = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const to = e.to();
    const n = e.n || 6;
    const rr = rng(e.seed || 7);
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
      ctx.fillStyle = `rgb(${CFX_INK})`; circle(ctx, x, y, s + 1.4); ctx.fill();
      ctx.fillStyle = 'rgb(210,16,40)'; circle(ctx, x, y, s); ctx.fill();
      ctx.fillStyle = 'rgba(255,170,180,0.8)'; circle(ctx, x - 1, y - 1, s * 0.4); ctx.fill();
    }
    if (age > 0.3 && !e.glowed) {
      e.glowed = true;
      Particles.burst(PT.GLOW, to[0], to[1], 4, { spread: 360, speed: 60, size: 22, life: 0.35, drag: 4, alpha: 0.7, rgb: [255, 60, 90] });
    }
  },
};

// fios de sangue da ferida até a lâmina (a colheita): fitas grossas que se esticam e são bebidas
FXD.cfStreams = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age) {
    const to = e.to(), from = e.from(), k = age / e.life, n = e.n || 4;
    const rr = rng(e.seed || 3);
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const lag = rr() * 0.25, bend = (rr() - 0.5) * 160, up = 50 + rr() * 90;
      const u0 = clamp((k - lag) * 1.8, 0, 1), u1 = clamp((k - lag - 0.25) * 1.8, 0, 1);
      if (u0 <= u1) continue;
      const P = u => {
        const cx = (from[0] + to[0]) / 2 + bend, cy = Math.min(from[1], to[1]) - up, v = 1 - u;
        return [v * v * from[0] + 2 * v * u * cx + u * u * to[0], v * v * from[1] + 2 * v * u * cy + u * u * to[1]];
      };
      const pts = [];
      for (let j = 0; j <= 10; j++) pts.push(P(lerp(u1, u0, j / 10)));
      ctx.strokeStyle = `rgb(${CFX_INK})`; ctx.lineWidth = 7; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = 'rgb(196,10,34)'; ctx.lineWidth = 4.4; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,150,160,0.8)'; ctx.lineWidth = 1.4; poly(ctx, pts.slice(4)); ctx.stroke();
    }
    ctx.restore();
  },
};

// névoa de sangue (passo da névoa): nuvem opaca de gotas finas e fumaça escura
function cfxMist(x, y, n = 14) {
  Particles.burst(PT.SMOKE, x, y, n, { spread: 360, speed: 160, size: 30, life: 0.8, alpha: 0.5, grow: 1.6, drag: 3, rgb: [70, 4, 14] });
  Particles.burst(PT.BLOOD, x, y, n, { spread: 360, speed: 380, size: 2.6, life: 1.1, drag: 1.2, grav: 900, rgb: CFX_RGB });
}

// ---------- golpes ----------
function cfxBlade(view) {
  const ex = view.extra, S = view.S;
  if (ex && ex.blade && ex.blade.point) return ex.blade.point;
  return S.tip || S.hF;
}
Object.assign(FXP.moves, {
  cfSwing(F, view) {
    const p = cfxBlade(view);
    Particles.burst(PT.BLOOD, p[0], p[1], 3, { dir: F.face > 0 ? -20 : -160, spread: 80, speed: 300, size: 2.4, life: 0.9, drag: 0.8, grav: 1400, rgb: CFX_RGB });
  },
  cfYank(F, view) {
    const S = view.S;
    Effects.spawn('ring', { p: S.hF.slice(), r0: 60, r1: 10, w: 3, color: '255,120,130', life: 0.2 });
  },
  cfRaise(F, view) {
    Effects.spawn('charge', { follow: () => view.S.tip || view.S.hF, life: 0.25, r: 90, n: 12, color: '255,70,90' });
  },
  // a lâmina tocando o chão: só marca o chão quando a ponta da foice o alcança de verdade
  scytheChop(F, view) {
    const tip = view.S.tip;
    if (!tip || tip[1] < -24) return false;
    Decals.crack(tip[0], 46, 6, 2);
    sparks(tip[0], -6, 14, [255, 230, 210], F.face, 600, 160);
    Effects.spawn('ring', { p: [tip[0], 0], r0: 8, r1: 120, squash: 0.18, w: 4, color: '255,120,130', life: 0.3 });
  },
  cfSpinStart(F, view) {
    Effects.spawn('wind', { follow: () => [view.S.hip[0], view.S.hip[1] - 30], r: 120, squash: 0.5, n: 6, spin: 16, life: 0.4, alpha: 0.6, color: '255,90,110', w: 3 });
  },
  cfRiseArc(F, view) {
    const p = cfxBlade(view);
    Particles.burst(PT.BLOOD, p[0], p[1], 5, { dir: -90, spread: 60, speed: 500, size: 2.8, life: 1.1, drag: 0.6, grav: 1400, rgb: CFX_RGB });
  },
  cfSweepDust(F) {
    Particles.burst(PT.DUST, F.x + F.face * 70, -4, 10, { dir: F.face > 0 ? 0 : 180, spread: 40, speed: 380, size: 14, flat: 0.3, life: 0.5, alpha: 0.4, grow: 1.5, drag: 3, rgb: DUST_RGB });
  },
  cfChainSpin(F, view) {
    Effects.spawn('wind', { follow: () => view.S.hF, r: 70, squash: 0.6, n: 5, spin: 22, life: 0.3, alpha: 0.5, color: '200,200,210', w: 2 });
  },
  cfWhirl(F, view) {
    Effects.spawn('wind', { follow: () => [view.S.hip[0], view.S.hip[1] - 30], r: 140, squash: 0.55, n: 9, spin: 20, life: 0.5, alpha: 0.7, color: '255,70,96', w: 3 });
  },
  cfPlant(F, view) {
    const tip = view.S.tip || [F.x + F.face * 120, 0];
    Decals.crack(tip[0], 60, 8, 3);
    Particles.burst(PT.DEBRIS, tip[0], -4, 10, { dir: -90, spread: 120, speed: 420, size: 6, life: 0.9, drag: 0.5, grav: 1500, rgb: [70, 50, 44] });
    const K = cfxK();
    if (K) K.wave(tip[0], -10, { amp: 12, r: 140, life: 0.3 });
  },
  cfMistIn(F) { cfxMist(F.x, F.y - 90, 16); },
  cfMistOut(F) { cfxMist(F.x, F.y - 90, 12); },
  cfStep(F) { Particles.burst(PT.DUST, F.x - F.face * 20, -4, 4, { dir: F.face > 0 ? 180 : 0, spread: 40, speed: 200, size: 12, flat: 0.3, life: 0.4, alpha: 0.3, grow: 1.4, drag: 3, rgb: DUST_RGB }); },
  cfImpaleLand(F) {
    Decals.crack(F.x + F.face * 40, 70, 8, 3);
    Effects.spawn('ring', { p: [F.x + F.face * 40, 0], r0: 10, r1: 150, squash: 0.2, w: 5, color: '255,90,110', life: 0.35 });
    const K = cfxK();
    if (K) K.debris('rock', F.x + F.face * 40, -6, 6, { dir: -90, spread: 100, speed: 520, size: 7 });
  },
  cfXCall(F, view) {
    Effects.spawn('charge', { follow: () => view.S.tip || view.S.hF, life: 0.7, r: 170, n: 30, color: '255,40,70' });
    Particles.burst(PT.SMOKE, F.x, -10, 10, { dir: -90, spread: 160, speed: 90, size: 36, life: 1.2, alpha: 0.4, grow: 1.5, drag: 2, rgb: [90, 6, 18] });
    const K = cfxK();
    if (K) K.grade('blood', 1.2, 0.7);
  },
  cfReapFlash(F, view) {
    const p = cfxBlade(view);
    Effects.spawn('ring', { p: p.slice(), r0: 20, r1: 110, w: 4, color: '255,60,80', life: 0.26 });
  },
});

// ---------- a mecânica à vista ----------
FXP.events = FXP.events || {};
// corte com sangria: a ferida pinga no oponente (mais quanto mais aberta)
FXP.events.cfCut = (e, G) => {
  const D = G.M.fighters[e.target];
  const n = 2 + Math.round((e.n || 0) / 25);
  Particles.burst(PT.BLOOD, e.px, e.py, n, { dir: 90, spread: 50, speed: 80, size: 2.6, life: 1.4, drag: 0.6, grav: 1400, rgb: CFX_RGB });
  void D;
};
// colheita: fios de sangue da vítima até a lâmina, a vida que volta e o Cálice que enche
FXP.events.cfHarvest = (e, G) => {
  const av = G.views[e.slot], dv = G.views[e.target];
  const from = () => { const S = dv.S; return [lerp(S.hip[0], S.neck[0], 0.5), lerp(S.hip[1], S.neck[1], 0.5)]; };
  const to = () => cfxBlade(av);
  Effects.spawn('cfStreams', { from, to, n: Math.min(7, 2 + Math.round(e.n / 12)), life: 0.6, seed: e.n + 1 });
  if (e.heal > 0) Effects.spawn('lifeSteal', { from: [e.px, e.py], to: () => { const S = av.S; return [lerp(S.hip[0], S.neck[0], 0.6), lerp(S.hip[1], S.neck[1], 0.6)]; }, n: Math.min(10, 3 + (e.heal >> 2)), life: 0.6 });
  Sound.sfx('cfReap', clamp(0.5 + e.n / 80, 0.5, 1.2));
  const K = cfxK();
  if (K && e.n >= 20) { K.grade('blood', 0.6, Math.min(1, e.n / 60)); K.light(e.px, e.py, [255, 40, 60], 260, 0.4, 0.8); }
};
// bloquear um corte espirra o sangue do Cálice
FXP.events.cfSpill = (e) => {
  Particles.burst(PT.BLOOD, e.px, e.py, 6, { spread: 140, dir: -90, speed: 360, size: 2.6, life: 1, drag: 0.6, grav: 1400, rgb: CFX_RGB });
};
// o gole do supremo
FXP.events.cfDrink = (e, G) => {
  const av = G.views[e.slot];
  const p = cfxBlade(av);
  Particles.burst(PT.GLOW, p[0], p[1], 10, { spread: 360, speed: 120, size: 26, life: 0.6, drag: 3, alpha: 0.8, rgb: [255, 40, 70] });
  const K = cfxK();
  if (K) { K.impactFrame(3, { ink: [20, 0, 4], paper: [235, 30, 50] }); K.wave(p[0], p[1], { amp: 30, r: 260, life: 0.5 }); }
};

// ---------- projéteis ----------
function cfxRig() { return CHARS.reaper.R; }
PROJ.cfSickle.draw = (ctx, P, x, y, G) => {
  const view = G && G.views ? G.views[P.owner] : null, F = G && G.M ? G.M.fighters[P.owner] : null;
  if (typeof cfFlyingScythe !== 'function') return;
  cfFlyingScythe(ctx, x, y, P.spin || P.t * 0.55, P.face || 1, view ? view.R : cfxRig(), F ? (F.cfBlood || 0) : 0, P.t);
};
PROJ.cfXChain.draw = (ctx, P, x, y, G) => {
  PROJ.cfSickle.draw(ctx, P, x, y, G);
  ctx.save(); ctx.globalAlpha = 0.5;
  ctx.fillStyle = 'rgb(255,40,64)'; circle(ctx, x, y, 34 + Math.sin(P.t * 0.6) * 6); ctx.fill();
  ctx.restore();
};
// espinhos de sangue brotando do chão sob o oponente
PROJ.cfThorns.draw = (ctx, P, x) => {
  const u = clamp((P.t - 5) / 4, 0, 1), fade = clamp((26 - P.t) / 8, 0, 1);
  if (u <= 0) {
    ctx.fillStyle = 'rgba(120,4,18,0.8)'; ctx.beginPath(); ctx.ellipse(x, -2, 30 + P.t * 4, 6, 0, 0, TAU); ctx.fill();
    return;
  }
  ctx.save(); ctx.globalAlpha = fade; ctx.lineJoin = 'round';
  const spikes = [[-34, 90, -0.3], [-12, 150, -0.08], [10, 170, 0.06], [30, 110, 0.28], [-48, 60, -0.5], [44, 70, 0.48]];
  for (const [dx, h, a] of spikes) {
    const H = h * Ease.o(u), bx = x + dx, tx = bx + Math.sin(a) * H, ty = -Math.cos(a) * H;
    const pts = [[bx - 9, 0], [tx, ty], [bx + 9, 0]];
    ctx.fillStyle = `rgb(${CFX_INK})`; poly(ctx, [[bx - 12, 2], [tx, ty - 3], [bx + 12, 2]]); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgb(176,8,30)'; poly(ctx, pts); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,150,160,0.8)'; ctx.lineWidth = 1.4; poly(ctx, [[bx - 3, -4], [tx, ty + 6]]); ctx.stroke();
  }
  ctx.restore();
};
// crescente de sangue: meia-lua opaca que corre rente ao chão
PROJ.cfCrescent.draw = (ctx, P, x, y) => {
  const f = sgn(P.vx || 1), wob = Math.sin(P.t * 0.8) * 3;
  const outer = [], inner = [];
  for (let i = 0; i <= 14; i++) {
    const a = lerp(-80, 80, i / 14) * DEG, w = Math.cos(a);
    outer.push([x + f * Math.cos(a) * 46, y + Math.sin(a) * 78 + wob]);
    inner.push([x + f * (Math.cos(a) * 46 - 22 * w), y + Math.sin(a) * 66 + wob]);
  }
  ctx.save(); ctx.lineJoin = 'round';
  ctx.fillStyle = `rgb(${CFX_INK})`; poly(ctx, outer.concat(inner.slice().reverse())); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = `rgb(${CFX_INK})`; poly(ctx, outer); ctx.stroke();
  const o2 = outer.map((p, i) => [lerp(p[0], inner[i][0], 0.15), lerp(p[1], inner[i][1], 0.15)]), i2 = inner.map((p, i) => [lerp(p[0], outer[i][0], 0.2), lerp(p[1], outer[i][1], 0.2)]);
  ctx.fillStyle = 'rgb(206,16,42)'; poly(ctx, o2.concat(i2.slice().reverse())); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgb(255,230,234)'; ctx.lineWidth = 2; poly(ctx, o2.slice(3, 12)); ctx.stroke();
  ctx.restore();
  if (Math.random() < 0.6) Particles.spawn(PT.BLOOD, x - f * 20, y + (Math.random() - 0.5) * 100, -f * 60, 60, { life: 1, size: 2.4, drag: 0.6, grav: 1400, rgb: CFX_RGB });
};

// ---------- supremo ----------
Object.assign(Supreme.extra, {
  cfXHook(e, G, A, D) {
    Sound.sfx('chainHit', 1);
    cfxDrops(D.x, D.y - 120, 12, -A.face, 520, 70);
  },
  cfXSlash(e, G, A, D) {
    const rr = Math.random() * Math.PI;
    const x = D.x, y = D.y - 110, L = 210;
    Effects.spawn('cutLine', { a: [x - Math.cos(rr) * L, y - Math.sin(rr) * L], b: [x + Math.cos(rr) * L, y + Math.sin(rr) * L], life: 0.22, color: '255,60,80' });
    Effects.spawn('cfRend', { p: [x, y], r: 90, face: A.face, a0: -140, a1: 50, life: 0.22 });
    cfxDrops(x, y, 9, Math.cos(rr) > 0 ? 1 : -1, 620, 140);
  },
  cfXDrinkFx(e, G, A) {
    Sound.sfx('cfDrink', 1);
    ScreenFX.darkTarget = 0.7;
    Particles.burst(PT.SMOKE, A.x, -10, 8, { dir: -90, spread: 120, speed: 80, size: 30, life: 1, alpha: 0.4, grow: 1.4, drag: 2, rgb: [110, 6, 20] });
  },
  cfXRaiseFx(e, G, A, D) {
    Sound.sfx('cfCall', 0.8);
    Particles.burst(PT.BLOOD, D.x, D.y - 120, 40, { dir: -90, spread: 70, speed: 900, size: 5, life: 3, drag: 0.4, grav: 1500, rgb: BLOOD_RGB, minSpeed: 0.4 });
    Camera.shake(12, 0.4);
  },
});
