// Visual do Ninja da Sombra: cortes de sombra, kunais, clones, teleporte e Mil Sombras.
'use strict';

const SHADOW_RGB = '40,230,180';

function shadowHit(x, y, dir, big, dmg, s) {
  const k = (1 + big * 0.4) * s;
  const a0 = (Math.random() - 0.5) * 80;
  Effects.spawn('cutLine', { a: [x - Math.cos(a0 * DEG) * 90 * k, y - Math.sin(a0 * DEG) * 90 * k], b: [x + Math.cos(a0 * DEG) * 90 * k, y + Math.sin(a0 * DEG) * 90 * k], life: 0.18, color: SHADOW_RGB });
  Effects.spawn('impact', { p: [x, y], size: 36 * k, spikes: 8, color: SHADOW_RGB, spikeColor: '230,255,248', life: 0.16 });
  Particles.burst(PT.SMOKE, x, y, Math.round(4 * k), { spread: 360, speed: 160, size: 18 * k, life: 0.5, alpha: 0.5, grow: 1.4, drag: 3, rgb: [20, 34, 32] });
  sparks(x, y, 8, [200, 255, 235], dir, 640);
  bloodSpray(x, y, Math.max(2, Math.round(dmg / 12)), dir, 520);
}
Object.assign(FXP.hitTypes, {
  shadow: (x, y, dir, big, dmg) => shadowHit(x, y, dir, big, dmg, 1),
  shadowBig: (x, y, dir, big, dmg) => { shadowHit(x, y, dir, big, dmg, 1.35); Effects.spawn('ring', { p: [x, y], r0: 8, r1: 110, w: 4, color: SHADOW_RGB, life: 0.26 }); },
  shadowHuge: (x, y, dir, big, dmg) => {
    shadowHit(x, y, dir, big, dmg, 1.7);
    const V = Display.view;
    Effects.spawn('screenCut', { y: 0.45 + (Math.random() - 0.5) * 0.1, life: 0.5 });
    ScreenFX.doFlash(0.35, '220,255,245');
    void V;
  },
});

// corte branco atravessando a tela inteira
FXD.screenCut = {
  layer: 'screen', life: 0.5,
  draw(ctx, e, age, env) {
    const V = (env && env.V) || Display.view, k = age / e.life;
    const y = V.y + V.h * e.y, tilt = V.h * 0.08;
    const g = Ease.o(Math.min(1, age / 0.06));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(${SHADOW_RGB},${0.6 * (1 - k)})`;
    ctx.lineWidth = V.h * 0.03 * (1 - k);
    ctx.beginPath(); ctx.moveTo(V.x, y + tilt); ctx.lineTo(V.x + V.w * g, y + tilt - tilt * 2 * g); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${1 - k})`;
    ctx.lineWidth = V.h * 0.008;
    ctx.beginPath(); ctx.moveTo(V.x, y + tilt); ctx.lineTo(V.x + V.w * g, y + tilt - tilt * 2 * g); ctx.stroke();
  },
};

// silhueta de sombra do ninja numa pose qualquer
const NinjaShadow = {
  cache: {},
  pose(name) {
    if (!this.cache[name]) this.cache[name] = poseOverlay(CHARS.ninja.seed, CHARS.ninja.lib[name] || POSES[name]);
    return this.cache[name];
  },
  draw(ctx, poseName, x, y, face, alpha) {
    const S = solvePose(this.pose(poseName), CHARS.ninja.R, x, y, face);
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    drawFigure(ctx, S, '#0f1a18', alpha);
    drawFrontArm(ctx, S, '#0f1a18', alpha);
    ctx.globalAlpha = alpha;
    drawDagger(ctx, S);
    ctx.globalAlpha = alpha * 0.8;
    ctx.strokeStyle = `rgba(${SHADOW_RGB},0.8)`; ctx.lineWidth = 2;
    circle(ctx, S.head[0], S.head[1], S.R.hr + 1); ctx.stroke();
    ctx.restore();
  },
};

PROJ.kunai.draw = (ctx, P, x, y) => {
  const a = Math.atan2(P.vy, P.vx);
  ctx.save();
  ctx.translate(x, y); ctx.rotate(a);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(-14, 0); ctx.stroke();
  ctx.fillStyle = '#3a4048';
  ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(0, -5); ctx.lineTo(-4, 0); ctx.lineTo(0, 5); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7ff0cf'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.strokeStyle = '#141418'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-16, 0); ctx.stroke();
  ctx.strokeStyle = '#16c79a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(-19, 0, 3.5, 0, TAU); ctx.stroke();
  ctx.restore();
};

PROJ.shadowClone.draw = (ctx, P, x) => {
  const k = P.t / P.life;
  const alpha = Math.min(1, P.t / 4) * (k > 0.8 ? (1 - k) / 0.2 : 1) * 0.8;
  for (let i = 3; i >= 1; i--) NinjaShadow.draw(ctx, 'nLunge', x - P.face * i * 26, 0, P.face, alpha * 0.18);
  NinjaShadow.draw(ctx, P.t < 6 ? 'nSlash1W' : 'nLunge', x, 0, P.face, alpha);
};

Object.assign(FXP.moves, {
  shadowDash(F, view) {
    Effects.spawn('speedlines', { dir: -F.face, life: 0.25, alpha: 0.45 });
    Particles.burst(PT.SMOKE, F.x, -90, 6, { spread: 360, speed: 140, size: 24, life: 0.5, alpha: 0.45, grow: 1.5, drag: 3, rgb: [20, 34, 32], w: 30, h: 100 });
    void view;
  },
});

// clone que atravessa a vítima cortando (cinemática)
FXD.cloneDash = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age) {
    const k = age / e.life;
    const x = lerp(e.x0, e.x1, Ease.o(k)), y = lerp(e.y0, e.y1, Ease.o(k));
    for (let i = 2; i >= 0; i--) {
      const kk = Math.max(0, k - i * 0.12);
      NinjaShadow.draw(ctx, 'nLunge', lerp(e.x0, e.x1, Ease.o(kk)), lerp(e.y0, e.y1, Ease.o(kk)) + 60, e.face, (1 - k) * (i ? 0.25 : 0.9));
    }
    void x; void y;
  },
};

Object.assign(Supreme.extra, {
  shadowSlash(e, G, A, D) {
    const ang = Math.random() * Math.PI;
    const r = 260, cx = D.x, cy = D.y - 110;
    const x0 = cx - Math.cos(ang) * r, y0 = cy - Math.sin(ang) * r * 0.6, x1 = cx + Math.cos(ang) * r, y1 = cy + Math.sin(ang) * r * 0.6;
    Effects.spawn('cloneDash', { x0, y0: y0 - 60, x1, y1: y1 - 60, face: x1 > x0 ? 1 : -1, life: 0.22 });
    Effects.spawn('cutLine', { a: [x0, y0], b: [x1, y1], life: 0.22, color: SHADOW_RGB });
    Sound.sfx('swish', 0.9);
  },
  shadowAppear(e, G, A) {
    Particles.burst(PT.SMOKE, A.x, -100, 14, { spread: 360, speed: 220, size: 32, life: 0.7, alpha: 0.6, grow: 1.5, drag: 3, rgb: [20, 34, 32], w: 40, h: 140 });
    Sound.sfx('teleport', 1);
  },
  sheath(e, G, A) {
    Sound.sfx('sheath', 1);
    ScreenFX.darkTarget = 0.85;
    void A;
  },
});

Object.assign(PROJ_SFX, { kunai: 'kunai', shadowClone: 'poof' });
Object.assign(MVFX_SFX, { shadowDash: ['swish', 1] });
Object.assign(SFX, { kunaiHit(X, t, g) { SFX.L(X, t, 0.7 * g); SFX.kunai(X, t, 0.5 * g); } });

// ---------- locomoção e golpes novos ----------
function shadowPuff(x, y, n = 10, s = 1) {
  Particles.burst(PT.SMOKE, x, y, n, { spread: 360, speed: 180 * s, size: 26 * s, life: 0.55, alpha: 0.55, grow: 1.5, drag: 3, rgb: [20, 34, 32], w: 30, h: 70 });
}

Object.assign(FXP.moves, {
  'jump.ninja'(F, view, e) { if (e.n >= 2) { shadowPuff(F.x, F.y - 10, 8, 0.8); Sound.sfx('poof', 0.6); } },
  'dash.ninja'(F, view, e) {
    shadowPuff(F.x, F.y - 90, 12);
    Effects.spawn('cutLine', { a: [F.x - F.face * 20, F.y - 100], b: [F.x + F.face * 260 * (e.dir || 1), F.y - 104], life: 0.16, color: SHADOW_RGB });
    Sound.sfx('swish', 0.7);
  },
  'airdash.ninja'(F, view, dx) {
    shadowPuff(F.x, F.y - 90, 10);
    Effects.spawn('cutLine', { a: [F.x, F.y - 96], b: [F.x + dx * 240, F.y - 100], life: 0.14, color: SHADOW_RGB });
    Sound.sfx('teleport', 0.5);
  },
  'land.ninja'(F) { Particles.burst(PT.DUST, F.x, -2, 4, { dir: -90, spread: 160, speed: 120, size: 10, flat: 0.3, life: 0.35, alpha: 0.25, grow: 1.4, drag: 3, rgb: DUST_RGB }); },
  'wallJump.ninja'(F, view, e) { shadowPuff(e.side * WALL_FACE, F.y - 100, 8, 0.8); },
});

PROJ.shadowSpikes.draw = (ctx, P) => {
  const dist = Math.abs(P.x - P.x0), dir = sgn(P.x - P.x0) || 1;
  const fade = Math.min(1, (P.life - P.t) / 6);
  const rr = rng(P.id * 17);
  for (let d = 0; d <= dist; d += 34) {
    const age = (dist - d) / 900 * 60;
    const h = (60 + rr() * 50) * Math.min(1, age / 3 + 0.2) * fade;
    const x = P.x0 + dir * d + (rr() - 0.5) * 8;
    ctx.fillStyle = `rgba(16,26,24,${0.92 * fade})`;
    ctx.beginPath(); ctx.moveTo(x - 10, 0); ctx.lineTo(x + dir * (rr() - 0.3) * 14, -h); ctx.lineTo(x + 10, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `rgba(${SHADOW_RGB},${0.7 * fade})`; ctx.lineWidth = 1.5; ctx.stroke();
  }
};
PROJ.shadowBurst.draw = (ctx, P) => {
  const r = 60 + P.t * 10, k = P.t / P.life;
  ctx.strokeStyle = `rgba(${SHADOW_RGB},${1 - k})`; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(P.x, 0, r, r * 0.16, 0, 0, TAU); ctx.stroke();
  if (P.t === 0) { shadowPuff(P.x, -20, 14, 1.2); Decals.crack(P.x, 40, 5, 1); Camera.shake(6, 0.2); }
};
Object.assign(PROJ_SFX, { shadowSpikes: 'slash', shadowBurst: 'poof' });

// ---------- sequências por direção ----------
// corrente de sombra: sai da mão, estica até o oponente e volta puxando
FXD.shadowChainLine = {
  layer: 'mid0', life: 0.34,
  draw(ctx, e, age) {
    const hand = e.from(), to = e.to();
    const k = age / e.life, out = Ease.o(Math.min(1, age / 0.07)), back = k > 0.55 ? Ease.i((k - 0.55) / 0.45) : 0;
    const g = out * (1 - back);
    const b = [lerp(hand[0], to[0], g), lerp(hand[1], to[1], g)];
    const dx = b[0] - hand[0], dy = b[1] - hand[1], L = Math.hypot(dx, dy) || 1;
    // corrente ondulando um pouco (fica reta quando estica)
    const sag = 18 * (1 - out) + 6 * Math.sin(age * 40) * (1 - g);
    const mid = [hand[0] + dx / 2 - dy / L * sag, hand[1] + dy / 2 + dx / L * sag];
    ctx.strokeStyle = `rgba(${SHADOW_RGB},0.35)`; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hand[0], hand[1]); ctx.quadraticCurveTo(mid[0], mid[1], b[0], b[1]); ctx.stroke();
    ctx.strokeStyle = '#141a19'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(hand[0], hand[1]); ctx.quadraticCurveTo(mid[0], mid[1], b[0], b[1]); ctx.stroke();
    // kunai na ponta
    const a = Math.atan2(dy, dx);
    ctx.save(); ctx.translate(b[0], b[1]); ctx.rotate(a);
    ctx.fillStyle = '#3a4048';
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(0, -5); ctx.lineTo(-3, 0); ctx.lineTo(0, 5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7ff0cf'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();
  },
};

// clone de sombra chutando: voa de um ponto até a vítima e some
FXD.cloneKick = {
  layer: 'front', life: 0.26,
  draw(ctx, e, age) {
    const k = age / e.life, u = Ease.o(Math.min(1, k * 1.4));
    for (let i = 2; i >= 0; i--) {
      const uu = Math.max(0, u - i * 0.12);
      NinjaShadow.draw(ctx, e.pose, lerp(e.x0, e.x1, uu), lerp(e.y0, e.y1, uu), e.face, (1 - k) * (i ? 0.22 : 0.85));
    }
  },
};

Object.assign(FXP.moves, {
  shadowChain(F, view) {
    const O = G.M.fighters[1 - F.slot];
    Effects.spawn('shadowChainLine', { from: () => view.S.hF.slice(), to: () => [O.x, O.y - 105], life: 0.34 });
    Sound.sfx('chain', 0.8); Sound.sfx('swish', 0.7);
  },
  // adaga (ou calcanhar) cravada no chão: anel de sombra, fumaça e rachadura
  shadowStab(F) {
    const x = F.x + F.face * 46;
    Effects.spawn('ring', { p: [x, -4], r0: 10, r1: 150, w: 5, color: SHADOW_RGB, life: 0.32, squash: 0.18 });
    shadowPuff(x, -24, 14, 1.2);
    Particles.burst(PT.DEBRIS, x, -6, 8, { dir: -90, spread: 120, speed: 420, size: 6, life: 1, drag: 0.4, grav: 1500, spin: 14, rgb: [40, 46, 48] });
    Decals.crack(x, 46, 5, 1);
    Camera.shake(8, 0.24);
    Sound.sfx('poof', 0.8);
  },
  shadowVault(F) { shadowPuff(F.x, F.y - 20, 8, 0.8); Sound.sfx('whoosh', 0.8); },
  // dois clones chegam chutando: um por trás, outro de cima
  cloneKicks(F) {
    const O = G.M.fighters[1 - F.slot];
    const f = sgn(O.x - F.x) || F.face;
    Effects.spawn('cloneKick', { pose: 'nFlyKick', x0: O.x - f * 300, y0: O.y - 10, x1: O.x - f * 60, y1: O.y, face: f, life: 0.26 });
    Effects.spawn('cloneKick', { pose: 'nAxeDown', x0: O.x + f * 40, y0: O.y - 260, x1: O.x + f * 50, y1: O.y - 40, face: -f, life: 0.3 });
    shadowPuff(O.x - f * 300, O.y - 90, 8, 0.8);
    Sound.sfx('teleport', 0.6);
  },
});
