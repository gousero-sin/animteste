// Visual do Ninja da Sombra: cortes de sombra, kunais, clones, teleporte e Mil Sombras. No motor 4.0 a kunai voando, a
// da corrente e os clones usam as peças de draw-ninja.js; teleporte e substituição ganham a fumaça de tinta (e o
// tronco que fica no lugar), a kunai que erra fica cravada no chão e o supremo fala a língua do Kairos.
'use strict';

const SHADOW_RGB = '40,230,180';

// Filete da adaga física: acompanha o corte sem ligar as duas pontas de um teleporte.
FXD.shadowTrace = {
  life: 0.12,
  draw(ctx, e, age) {
    const fade = Math.max(0, 1 - age / e.life);
    const dx = e.b[0] - e.a[0], dy = e.b[1] - e.a[1], len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len, w = Math.min(15, 3 + len * 0.18) * fade;
    ctx.fillStyle = `rgba(8,35,30,${fade * 0.7})`;
    poly(ctx, [e.a, [e.b[0] + nx * w, e.b[1] + ny * w], e.b, [e.b[0] - nx * w, e.b[1] - ny * w]]); ctx.closePath(); ctx.fill();
    ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${SHADOW_RGB},${fade * 0.65})`; ctx.lineWidth = 6 * fade;
    poly(ctx, [e.a, e.b]); ctx.stroke();
    ctx.strokeStyle = `rgba(235,255,250,${fade * 0.85})`; ctx.lineWidth = 1.5 * fade;
    poly(ctx, [e.a, e.b]); ctx.stroke();
  },
};

function ninjaBladeTrail(F, view) {
  if (F.st !== 'attack' && F.st !== 'cine') return;
  const frame = F.st === 'cine' ? F.af : F.mf;
  if (!Number.isFinite(frame) || frame % 2 !== 0) return;
  const S = view.S, prev = view.Sprev;
  if (!S || !prev || !S.swTip || !prev.swTip || !S.hip || !prev.hip || !S.P || !prev.P || S.P[PX.vis] < 0.5 || prev.P[PX.vis] < 0.5) return;
  const dx = S.swTip[0] - prev.swTip[0], dy = S.swTip[1] - prev.swTip[1];
  if (Math.hypot(dx, dy) > 120 || Math.hypot(dx - S.hip[0] + prev.hip[0], dy - S.hip[1] + prev.hip[1]) < 10) return;
  const last = view.ninjaTrailFrame;
  if (last && last.seq === F.aseq && last.anim === F.anim && last.frame === frame) return;
  view.ninjaTrailFrame = { seq: F.aseq, anim: F.anim, frame };
  Effects.spawn('shadowTrace', { a: prev.swTip.slice(), b: S.swTip.slice(), layer: 'mid' + F.slot });
}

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
    if (typeof njDrawShadowFigure === 'function') { njDrawShadowFigure(ctx, S, alpha, typeof Effects !== 'undefined' ? Effects.time : 0); return; }
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    drawFigure(ctx, S, '#0f1a18', alpha);
    drawFrontArm(ctx, S, '#0f1a18', alpha);
    ctx.globalAlpha = alpha;
    drawDagger(ctx, S);
    ctx.restore();
  },
};

// kunai voando: rastro de vento, a fita da argola ondulando e a lâmina de verdade
PROJ.kunai.draw = (ctx, P, x, y) => {
  const sp = Math.hypot(P.vx, P.vy) || 1, ux = P.vx / sp, uy = P.vy / sp;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = `rgba(${SHADOW_RGB},0.3)`; ctx.lineWidth = 6;
  poly(ctx, [[x - ux * 78, y - uy * 78], [x - ux * 26, y - uy * 26]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6;
  poly(ctx, [[x - ux * 66, y - uy * 66], [x - ux * 24, y - uy * 24]]); ctx.stroke();
  ctx.restore();
  if (typeof njDrawKunai === 'function') { njDrawKunai(ctx, x - ux * 22, y - uy * 22, ux, uy, 44, 1, { ribbon: true, t: P.t }); return; }
  ctx.fillStyle = '#3a4048';
  ctx.beginPath(); ctx.moveTo(x + ux * 18, y + uy * 18); ctx.lineTo(x - uy * 5, y + ux * 5); ctx.lineTo(x + uy * 5, y - ux * 5); ctx.closePath(); ctx.fill();
};

PROJ.shadowClone.draw = (ctx, P, x) => {
  const k = P.t / P.life;
  const alpha = Math.min(1, P.t / 4) * (k > 0.8 ? (1 - k) / 0.2 : 1) * 0.8;
  for (let i = 3; i >= 1; i--) NinjaShadow.draw(ctx, 'nLunge', x - P.face * i * 26, 0, P.face, alpha * 0.18);
  NinjaShadow.draw(ctx, P.t < 6 ? 'nSlash1W' : 'nLunge', x, 0, P.face, alpha);
};

Object.assign(FXP.moves, {
  'frame.ninja'(F, view) { ninjaBladeTrail(F, view); },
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
    if (typeof njDrawKunai === 'function') njDrawKunai(ctx, b[0] - dx / L * 18, b[1] - dy / L * 18, dx / L, dy / L, 34, 0.85);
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

// ---------- motor 4.0: a sombra com identidade ----------
const NJ_INK = [6, 22, 18], NJ_PAPER = [214, 255, 240];
const NJ_K = () => typeof Kairos !== 'undefined';
if (NJ_K()) {
  // tronco da substituição e kunai em 3D (lascas que voam)
  Kairos.defineKind('njLog', T => { const g = new T.CylinderGeometry(0.42, 0.46, 1.9, 9); g.rotateZ(Math.PI / 2); return g; });
  Kairos.defineKind('njKunai', T => {
    const sh = new T.Shape();
    sh.moveTo(-1, 0.07); sh.lineTo(-0.2, 0.07); sh.lineTo(0.05, 0.28); sh.lineTo(1, 0); sh.lineTo(0.05, -0.28); sh.lineTo(-0.2, -0.07); sh.lineTo(-1, -0.07);
    sh.closePath();
    return new T.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false });
  });
}

// fumaça de tinta: a poça de sombra no chão, fiapos de tinta que saem (aparecer) ou voltam (sumir) e o anel verde
FXD.njInk = {
  layer: 'front', life: 0.55,
  draw(ctx, e, age) {
    const k = clamp(age / e.life, 0, 1), rr = rng(e.seed), out = e.out ? Ease.o(k) : 1 - Ease.i(k);
    const fade = 1 - k;
    ctx.save();
    // poça de sombra no chão
    ctx.fillStyle = `rgba(8,20,18,${0.55 * fade})`;
    ctx.beginPath(); ctx.ellipse(e.x, 0, 30 + 70 * out, 7 + 6 * out, 0, 0, TAU); ctx.fill();
    // fiapos de tinta em leque, presos no chão e no corpo
    for (let i = 0; i < 9; i++) {
      const a0 = -Math.PI * (0.1 + 0.8 * (i / 8)) + (rr() - 0.5) * 0.3, curl = (rr() - 0.5) * 3.2 + (i < 4 ? -1 : 1) * 0.8;
      const L = (40 + rr() * 70) * out, x0 = e.x + (rr() - 0.5) * 30, y0 = -30 - rr() * 110;
      const pts = [[x0, y0]];
      let px = x0, py = y0;
      for (let j = 1; j <= 7; j++) {
        const u = j / 7, a = a0 + curl * u * u + Math.sin(age * 7 + i) * 0.2;
        px += Math.cos(a) * L / 7; py += Math.sin(a) * L / 7 * 0.8;
        pts.push([px, py]);
      }
      ctx.fillStyle = `rgba(8,20,18,${0.7 * fade})`;
      taper(ctx, pts, (9 + rr() * 7) * fade + 2, 0.5); ctx.fill();
    }
    // anel verde rente ao chão
    ctx.strokeStyle = `rgba(${SHADOW_RGB},${0.8 * fade})`; ctx.lineWidth = 3 * fade + 0.5;
    ctx.beginPath(); ctx.ellipse(e.x, -2, 20 + 110 * out, 5 + 14 * out, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  },
};

// o tronco que fica no lugar da substituição: cai girando, quica e some na fumaça
FXD.njLog = {
  layer: 'front', life: 1.2,
  draw(ctx, e, age) {
    const g = 1900, t = Math.min(age, 0.36), land = age > 0.36;
    const y = land ? -14 - Math.max(0, Math.sin((age - 0.36) * 9) * 40 * Math.exp(-(age - 0.36) * 6)) : -110 + 120 * t + 0.5 * g * t * t * 0.4;
    const rot = e.face * (land ? 0.25 + Math.exp(-(age - 0.36) * 5) * 0.4 : age * 8);
    const fade = clamp((e.life - age) / 0.3, 0, 1);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(e.x, Math.min(-14, y)); ctx.rotate(rot);
    ctx.fillStyle = '#6b4a2e'; ctx.strokeStyle = '#1a120a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-42, -13, 84, 26, 12) : ctx.rect(-42, -13, 84, 26); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#4a321e'; ctx.lineWidth = 1.4;
    for (const yy of [-5, 4]) { ctx.beginPath(); ctx.moveTo(-30, yy); ctx.lineTo(26, yy + 1); ctx.stroke(); }
    ctx.fillStyle = '#c9a272'; ctx.beginPath(); ctx.ellipse(42, 0, 6, 12.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(42, 0, 3, 7, 0, 0, TAU); ctx.stroke();
    // um papel-talismã preso no tronco
    ctx.fillStyle = '#efe6cc'; ctx.fillRect(-8, -12, 9, 20);
    ctx.fillStyle = '#16c79a'; ctx.fillRect(-6, -8, 5, 2); ctx.fillRect(-6, -3, 5, 2);
    ctx.restore();
  },
};

// kunai que errou: cravada no chão, tremendo, e some
FXD.njStuck = {
  layer: 'mid', life: 1.3,
  draw(ctx, e, age) {
    const wob = Math.sin(age * 46) * Math.exp(-age * 7) * 0.22;
    const a = Math.PI / 2 - e.face * 0.6 + wob, ux = Math.cos(a), uy = Math.sin(a);
    const fade = clamp((e.life - age) / 0.35, 0, 1);
    ctx.save(); ctx.globalAlpha = fade;
    if (typeof njDrawKunai === 'function') njDrawKunai(ctx, e.x - ux * 30, 8 - uy * 30, ux, uy, 40, 0.95);
    ctx.restore();
  },
};

// selo do supremo: as sombras chegam de todos os lados e entram no ninja
FXD.njGather = {
  layer: 'front', life: 0.75,
  draw(ctx, e, age) {
    const k = clamp(age / e.life, 0, 1), u = Ease.i(k);
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? 1 : -1, d = (180 + (i >> 1) * 90) * (1 - u);
      NinjaShadow.draw(ctx, i % 3 ? 'nSeal' : 'nLunge', e.x + side * d, 0, -side, 0.55 * (1 - k) + 0.1);
    }
  },
};

function njShadowAt(x, out) {
  Effects.spawn('njInk', { x, out, life: out ? 0.55 : 0.4 });
  Particles.burst(PT.SMOKE, x, -100, 10, { spread: 360, speed: 200, size: 30, life: 0.6, alpha: 0.6, grow: 1.4, drag: 3, rgb: [12, 26, 22], w: 40, h: 120 });
  sparks(x, -100, 6, [140, 255, 220], 1, 380, 360);
}

// eventos da apresentação (sem mexer no present.js): o teleporte e a substituição do ninja, kunai no chão, supremo
const njEvent = (e, G) => {
  const F = G && G.M && G.M.fighters[e.slot];
  if (!F || F.char !== 'ninja') return;
  if (e.type === 'teleport' || e.type === 'counterTeleport') {
    njShadowAt(e.x0, false);
    njShadowAt(e.x1, true);
    if (NJ_K()) { Kairos.wave(e.x1, -100, { amp: 10, r: 260, life: 0.32 }); Kairos.light(e.x1, -110, [40, 230, 180], 260, 0.3, 0.5); }
    if (e.type === 'counterTeleport') {
      Effects.spawn('njLog', { x: e.x0, face: F.face });
      if (NJ_K()) Kairos.debris('plank', e.x0, -90, 5, { dir: -90, spread: 140, speed: 420, size: 7, life: 1, color: 0x6b4a2e, grav: 1500 });
      Sound.sfx('wood', 0.7);
    }
  } else if (e.type === 'projEnd' && e.ptype === 'kunai' && e.why === 'ground') {
    Effects.spawn('njStuck', { x: e.px, face: F.face });
    Particles.burst(PT.DUST, e.px, -2, 4, { dir: -90, spread: 120, speed: 140, size: 9, life: 0.35, alpha: 0.3, grow: 1.4, drag: 3, rgb: DUST_RGB });
  } else if (e.type === 'superFlash') {
    Effects.spawn('njGather', { x: F.x });
    Effects.spawn('charge', { follow: () => G.views[e.slot].S.hF, life: 0.8, r: 200, n: 26, color: SHADOW_RGB });
    if (NJ_K()) { Kairos.grade('void', 0.9, 0.55); Kairos.shot({ dur: 0.7, zoom: [[0, 0], [0.35, 0.12], [0.7, 0.05]], dutch: [[0, 0], [0.4, -2.5], [0.7, -1]] }); }
  }
};
if (typeof Present !== 'undefined') {
  const njBaseHandle = Present.handle;
  Present.handle = function (e, G) { njBaseHandle.call(this, e, G); njEvent(e, G); };
}

// supremo: cada corte das mil sombras distorce a imagem; o embainhar desacelera o tempo; o corte final é o quadro de tinta
const njSup = Object.assign({}, Supreme.extra);
Object.assign(Supreme.extra, {
  shadowSlash(e, G, A, D) {
    njSup.shadowSlash(e, G, A, D);
    if (NJ_K()) { Kairos.wave(D.x, D.y - 110, { amp: 9, r: 220, life: 0.25 }); Kairos.chroma(0.25, 0.12); }
  },
  shadowAppear(e, G, A, D) {
    njSup.shadowAppear(e, G, A, D);
    Effects.spawn('njInk', { x: A.x, out: true, life: 0.6 });
    if (NJ_K()) { Kairos.grade('void', 1.4, 0.7); Kairos.light(A.x, A.y - 120, [40, 230, 180], 360, 0.6, 0.6); }
  },
  sheath(e, G, A, D) {
    njSup.sheath(e, G, A, D);
    if (NJ_K()) { Kairos.ramp(0.35, 0.3); Kairos.shot({ dur: 0.5, zoom: [[0, 0], [0.3, 0.14], [0.5, 0.1]], dutch: [[0, 0], [0.3, 2], [0.5, 1]] }); }
  },
});
const njHugeBase = FXP.hitTypes.shadowHuge;
FXP.hitTypes.shadowHuge = (x, y, dir, big, dmg) => {
  njHugeBase(x, y, dir, big, dmg);
  if (!NJ_K()) return;
  Kairos.impactFrame(3, { ink: NJ_INK, paper: NJ_PAPER });
  Kairos.wave(x, y, { amp: 45, r: 780, life: 0.85 });
  Kairos.grade('ko', 0.7, 0.6);
  Kairos.debris('njKunai', x, y, 10, { spread: 360, speed: 900, size: 12, life: 1.4, colors: [0x9aaeb0, 0x47555a], grav: 1400 });
};
