// Leva das Mergies — Detetive Decker: projéteis da pistola, estojos de latão, lanterna tática,
// distintivo dourado, indicadores de leitura e eventos da simulação.
'use strict';

const dckK4 = () => typeof Kairos !== 'undefined';
const DCK_BLUE_ARR = [43, 140, 255];

Object.assign(PROJ_SFX, { dckBullet: 'dckGunshot', dckAirBullet: 'dckGunshot' });
Object.assign(MVFX_SFX, {
  dckSwingFx: ['dckPunch', 0.25], dckBatonFx: ['dckBaton', 0.42], dckBatonArcFx: ['dckBatonHeavy', 0.52],
  dckGlintFx: ['dckBadgeChime', 0.3], dckStepDust: ['dckKick', 0.22], dckThrustFx: ['dckBaton', 0.48],
  dckUpperFx: ['dckBaton', 0.46], dckBootFx: ['dckKick', 0.34], dckSweepFx: ['dckKick', 0.36],
  dckAimFx: ['dckReload', 0.22], dckSFArrestFx: ['dckCuffSnap', 0.6],
  dckFlashConeFx: ['dckFlashbang', 0.85], dckSUPillarFx: ['dckBatonHeavy', 0.62],
  dckBadgeFlashFx: ['dckBadgeChime', 0.72],
  dckDiveTrailFx: ['dckBatonHeavy', 0.55], dckFloorSlamFx: ['dckBatonHeavy', 0.7],
  dckCuffRingFx: ['dckCuffSnap', 0.65], dckLCFImpactFx: ['dckBatonHeavy', 0.75],
  dckXCall: ['dckSiren', 0.75],
});
Object.assign(ELEMENT_SFX, {
  dckCqc: 'dckPunch', dckBaton: 'dckBaton', dckHeavy: 'dckBatonHeavy',
  dckBulletHit: 'dckBulletImpact', dckCuff: 'dckCuffSnap', dckFlashHit: 'dckFlashbang', dckXFinal: 'dckTakedown',
});

function dckInkFill(ctx, pts, fill, lw = 2.6) {
  dckFill(ctx, pts, fill, DCK_INK, lw);
}

// ---------- Desenho dos projéteis (dckBullet & dckAirBullet) ----------
function dckDrawBulletProj(ctx, P, x, y) {
  const ang = Math.atan2(P.vy || 0, P.vx || P.face);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  // Rastro balístico nítido
  const tail = 62;
  const g = ctx.createLinearGradient(-tail, 0, 14, 0);
  g.addColorStop(0, 'rgba(232,182,56,0)');
  g.addColorStop(0.65, 'rgba(255,224,132,0.72)');
  g.addColorStop(1, '#ffffff');
  ctx.fillStyle = g;
  poly(ctx, [[-tail, -1.5], [10, -4.5], [18, 0], [10, 4.5], [-tail, 1.5]]);
  ctx.closePath();
  ctx.fill();
  // Ogiva sólida com contorno escuro
  dckInkFill(ctx, [[-10, -3.8], [8, -3.8], [16, 0], [8, 3.8], [-10, 3.8]], DCK_GOLD_HI, 1.8);
  ctx.restore();
}

if (typeof PROJ !== 'undefined') {
  if (PROJ.dckBullet) PROJ.dckBullet.draw = dckDrawBulletProj;
  if (PROJ.dckAirBullet) PROJ.dckAirBullet.draw = dckDrawBulletProj;
}

// ---------- FXD próprios ----------
// Faíscas táticas / balísticas
FXD.dckSparks = {
  layer: 'front', life: 0.52,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 8, g = e.grav !== undefined ? e.grav : 1400;
    const dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread || 120) * DEG;
    const rgb = e.rgb || DCK_GOLD_RGB;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * spread, sp = (e.speed || 480) * (0.45 + rr() * 0.65);
      const sz = (e.size || 3.2) * (0.65 + rr() * 0.6);
      const vx = Math.cos(a) * sp, vy = Math.sin(a) * sp;
      const x = e.x + vx * age, y = e.y + vy * age + 0.5 * g * age * age;
      if (y > 2) continue;
      const cvy = vy + g * age, sv = Math.hypot(vx, cvy) || 1, tail = Math.min(22, sv * 0.024);
      ctx.globalAlpha = Math.min(1, (e.life - age) / 0.18);
      ctx.strokeStyle = DCK_INK; ctx.lineWidth = sz * 1.4;
      poly(ctx, [[x, y], [x - vx / sv * tail, y - cvy / sv * tail]]); ctx.stroke();
      ctx.strokeStyle = `rgba(${rgb},0.96)`; ctx.lineWidth = sz * 0.9;
      poly(ctx, [[x, y], [x - vx / sv * tail, y - cvy / sv * tail]]); ctx.stroke();
      ctx.fillStyle = '#ffffff'; circle(ctx, x, y, sz * 0.42); ctx.fill();
    }
  },
};

// Estojo de latão ejetado pela pistola (quica no chão!)
FXD.dckShellCasing = {
  layer: 'front', life: 0.95,
  draw(ctx, e, age) {
    const g = 1650, vx = e.vx || -140, vy = e.vy || -260;
    let x = e.x + vx * age, y = e.y + vy * age + 0.5 * g * age * age;
    if (y >= -2) {
      const disc = Math.max(0, vy * vy - 2 * g * (e.y + 2));
      const tg = clamp((-vy + Math.sqrt(disc)) / g, 0, age);
      const dt = age - tg, bvy = -Math.abs(vy + g * tg) * 0.45;
      x = e.x + vx * tg + vx * 0.55 * dt;
      y = Math.min(-2, -2 + bvy * dt + 0.5 * g * dt * dt);
    }
    ctx.save();
    ctx.globalAlpha = clamp((e.life - age) / 0.25, 0, 1);
    ctx.translate(x, y);
    ctx.rotate(age * (e.spin || 18));
    dckInkFill(ctx, [[-4.5, -2], [4.5, -2], [4.5, 2], [-4.5, 2]], DCK_GOLD_HI, 1.3);
    ctx.restore();
  },
};

// Arco de golpe de bastão tático
FXD.dckArc = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 92, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -80) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 45) * DEG;
    const u = Ease.o(Math.min(1, k * 2.6));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.58 - k * 0.26));
    const W = (e.w || 14) * (1 - k * 0.45), inner = [], outer = [], spine = [];
    for (let i = 0; i <= 12; i++) {
      const v = i / 12, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.15));
      inner.push([x + Math.cos(a) * (R - w * 0.5) * f, y + Math.sin(a) * (R - w * 0.5)]);
      outer.push([x + Math.cos(a) * (R + w * 0.5) * f, y + Math.sin(a) * (R + w * 0.5)]);
      spine.push([x + Math.cos(a) * R * f, y + Math.sin(a) * R]);
    }
    ctx.globalAlpha = 1 - k * k;
    dckInkFill(ctx, inner.concat(outer.slice().reverse()), `rgba(${e.rgb || DCK_BLUE_RGB},0.88)`, 2.0);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    poly(ctx, spine.slice(2)); ctx.stroke();
  },
};

// Feixe curto da lanterna de serviço (SD).
FXD.dckFlashCone = {
  layer: 'front', life: 0.34,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1, reach = (240 + k * 55) * f;
    const spread = 58 + k * 22;
    ctx.save();
    ctx.globalAlpha = (1 - k) * 0.82;
    const g = ctx.createLinearGradient(e.x, e.y, e.x + reach, e.y);
    g.addColorStop(0, 'rgba(255,252,235,0.95)');
    g.addColorStop(0.5, 'rgba(166,220,255,0.58)');
    g.addColorStop(1, 'rgba(43,140,255,0)');
    ctx.fillStyle = g;
    poly(ctx, [[e.x, e.y - 6], [e.x + reach, e.y - spread], [e.x + reach, e.y + spread], [e.x, e.y + 6]]);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4 * (1 - k);
    poly(ctx, [[e.x, e.y], [e.x + reach * 0.85, e.y - spread * 0.65]]); ctx.stroke();
    poly(ctx, [[e.x, e.y], [e.x + reach * 0.85, e.y + spread * 0.65]]); ctx.stroke();
    dckGlow(ctx, e.x, e.y, 46 * (1 - k * 0.4), DCK_GOLD_RGB, 0.75 * (1 - k));
    ctx.restore();
  },
};

// Reflexo do distintivo ao ser apresentado.
FXD.dckBadgeBurst = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age) {
    const k = age / e.life, sc = 0.55 + Ease.o(k) * 0.85;
    ctx.save();
    ctx.globalAlpha = (1 - k * k) * 0.92;
    ctx.translate(e.x, e.y);
    ctx.scale(sc, sc);
    // Cruz de brilho dourada
    ctx.strokeStyle = DCK_GOLD_HI; ctx.lineWidth = 3.2 * (1 - k * 0.5);
    poly(ctx, [[-48, 0], [48, 0]]); ctx.stroke();
    poly(ctx, [[0, -56], [0, 56]]); ctx.stroke();
    // Contorno de escudo oval LAPD
    ctx.strokeStyle = DCK_INK; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 36, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = DCK_GOLD; ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 36, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = DCK_BLUE_HI; ctx.lineWidth = 2.0;
    circle(ctx, 0, 0, 14 + k * 24); ctx.stroke();
    ctx.restore();
  },
};

// Algemas fechando sobre o suspeito (SF)
FXD.dckCuffSnapFx = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age) {
    const k = age / e.life, close = Ease.o(Math.min(1, k * 3));
    const sep = lerp(34, 14, close);
    ctx.save();
    ctx.globalAlpha = 1 - k * k;
    ctx.translate(e.x, e.y);
    for (const sgnX of [-1, 1]) {
      ctx.strokeStyle = DCK_INK; ctx.lineWidth = 7;
      circle(ctx, sgnX * sep, 0, 14); ctx.stroke();
      ctx.strokeStyle = DCK_STEEL_HI; ctx.lineWidth = 3.4;
      circle(ctx, sgnX * sep, 0, 14); ctx.stroke();
    }
    ctx.strokeStyle = DCK_GOLD_HI; ctx.lineWidth = 2.4;
    poly(ctx, [[-sep + 12, 0], [sep - 12, 0]]); ctx.stroke();
    ctx.restore();
  },
};

// Indicador de leitura sobre o suspeito.
FXD.dckVulnReticle = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!M || !M.fighters) return;
    const A = M.fighters[e.slot], D = M.fighters[1 - e.slot];
    if (!A || !D || (A.dckExposed <= 0 && (A.dckVuln || 0) < DCK_OPENING)) return;
    const exp = A.dckExposed > 0;
    const x = D.x, y = D.y - 96;
    const r = exp ? 43 : 37;
    ctx.save();
    ctx.globalAlpha = clamp(1 - age / e.life, 0.15, 0.7);
    ctx.translate(x, y);
    ctx.strokeStyle = A.dckSamaelOpen ? DCK_RED_HI : exp ? DCK_GOLD_HI : DCK_BLUE_HI;
    ctx.lineWidth = exp ? 2.6 : 1.8;
    for (const dx of [-1, 1]) {
      for (const dy of [-1, 1]) {
        poly(ctx, [[dx * r, dy * (r - 11)], [dx * r, dy * r], [dx * (r - 11), dy * r]]);
        ctx.stroke();
      }
    }
    ctx.restore();
  },
};

// Anel de choque tático no chão
FXD.dckShockRing = {
  layer: 'back', life: 0.4,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r0 || 14) + ((e.r1 || 130) - (e.r0 || 14)) * Ease.o(k);
    ctx.globalAlpha = (1 - k) * 0.9;
    ctx.translate(e.x, 3);
    ctx.scale(1, 0.2);
    ctx.lineWidth = (e.w || 7) * (1 - k * 0.45) + 2.8;
    ctx.strokeStyle = DCK_INK; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth = (e.w || 7) * (1 - k * 0.45);
    ctx.strokeStyle = `rgba(${e.rgb || DCK_BLUE_RGB},0.95)`; circle(ctx, 0, 0, r); ctx.stroke();
  },
};

// Rótulo de feedback do combate.
FXD.dckTag = {
  life: 0.92,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 23}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = DCK_INK;
    ctx.strokeText(e.text, x, y - Ease.o(k) * 28);
    ctx.fillStyle = e.color || DCK_GOLD_HI;
    ctx.fillText(e.text, x, y - Ease.o(k) * 28);
  },
};

const dckSparks = (x, y, n, o = {}) => Effects.spawn('dckSparks', Object.assign({ x, y, n, life: 0.5 }, o));
const dckTag = (x, y, text, color, size = 23, life = 0.92) => Effects.spawn('dckTag', { p: [x, y], text, color, size, life });
const dckTipOf = (F, view) => (view && view.S && (view.S.sigil || view.S.hF) ? (view.S.sigil || view.S.hF).slice() : [F.x + F.face * 72, F.y - 104]);

function dckHitCore(x, y, dir, dmg, s, big = 0, rgb = DCK_BLUE_RGB) {
  Effects.spawn('impact', { p: [x, y], size: 34 * s, color: rgb, spikeColor: '255,248,220', spikes: 8 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 20)), dir);
  dckSparks(x, y, Math.round(6 + s * 5), { dir: dir > 0 ? -30 : -150, spread: 120, speed: 460 * s, size: 3.2 + s * 0.6, rgb });
  if (big >= 2) {
    if (dckK4()) {
      Kairos.impactFrame(2, { ink: [13, 16, 24], paper: [220, 240, 255] });
      Kairos.shot('slam', { dir });
      Kairos.wave(x, y, { amp: 20, r: 310, life: 0.3 });
    }
    Camera.shake(11, 0.26);
  }
}

// ---------- impactos ----------
Object.assign(FXP.hitTypes, {
  dckCqc: (x, y, dir, big, dmg) => {
    dckHitCore(x, y, dir, dmg, 0.85 + big * 0.2, big, '210,230,255');
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 56, w: 3.2, color: DCK_BLUE_RGB, life: 0.14 });
  },
  dckBaton: (x, y, dir, big, dmg) => {
    dckHitCore(x, y, dir, dmg, 1.0 + big * 0.22, big, DCK_BLUE_RGB);
    Effects.spawn('dckArc', { p: [x - dir * 36, y + 6], r: 74, face: dir, a0: 70, a1: -60, w: 14, rgb: DCK_BLUE_RGB, life: 0.18 });
  },
  dckHeavy: (x, y, dir, big, dmg) => {
    dckHitCore(x, y, dir, dmg, 1.24 + big * 0.28, big, DCK_GOLD_RGB);
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 98 + big * 28, w: 4.8, color: DCK_GOLD_RGB, life: 0.22 });
    if (dckK4() && big) Kairos.light(x, y, DCK_BLUE_ARR, 260, 0.24, 0.58);
    if (big) Camera.shake(6 + big * 2.5, 0.22);
  },
  dckBulletHit: (x, y, dir, big, dmg) => {
    dckHitCore(x, y, dir, dmg, 1.05 + big * 0.25, big, DCK_GOLD_RGB);
    Effects.spawn('ring', { p: [x, y], r0: 4, r1: 68, w: 3.6, color: DCK_GOLD_RGB, life: 0.16 });
    dckSparks(x, y, 10, { dir: dir > 0 ? 0 : 180, spread: 80, speed: 620, size: 3.0, rgb: DCK_GOLD_RGB });
  },
  dckCuff: (x, y, dir, big, dmg) => {
    dckHitCore(x, y, dir, dmg, 1.0, big, DCK_BLUE_RGB);
    Effects.spawn('dckCuffSnapFx', { x, y, life: 0.4 });
  },
  dckFlashHit: (x, y, dir, big, dmg) => {
    dckHitCore(x, y, dir, dmg, 1.1, big, DCK_GOLD_RGB);
    Effects.spawn('ring', { p: [x, y], r0: 12, r1: 120, w: 5, color: '255,250,210', life: 0.24 });
    ScreenFX.doFlash(0.16, '240,248,255');
  },
});

// ---------- efeitos de movimento e ataques ----------
Object.assign(FXP.moves, {
  'frame.decker'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra, t = ex ? ex.t : 0;
    if ((F.dckExposed > 0 || (F.dckVuln || 0) >= DCK_OPENING) && t % 12 === 0) {
      Effects.spawn('dckVulnReticle', { slot: F.slot, life: 0.24 });
    }
    if (F.anim === 'intro' && F.af === 32) {
      const tip = dckTipOf(F, view);
      Effects.spawn('dckBadgeBurst', { x: tip[0], y: tip[1], life: 0.42 });
      Sound.sfx('dckBadgeChime', 0.65);
    }
    if (F.anim === 'intro' && F.af === 82) Sound.sfx('dckReload', 0.65);
    if (F.anim === 'victory' && F.af === 48) Sound.sfx('dckCuffSnap', 0.65);
  },
  'land.decker'(F, view, e) {
    const v = e && e.v ? e.v : 650;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) Effects.spawn('dckShockRing', { x: F.x, r1: 82, w: 4, rgb: DCK_BLUE_RGB, life: 0.3 });
  },
  'jump.decker'(F) {
    Particles.burst(PT.DUST, F.x, -4, 4, { dir: -90, spread: 125, speed: 175, size: 11, life: 0.34, alpha: 0.26, rgb: [130, 142, 162] });
  },
  'dash.decker'(F) {
    dckSparks(F.x - F.face * 16, -8, 5, { dir: F.face > 0 ? -150 : -30, spread: 40, speed: 320, size: 2.6, rgb: DCK_BLUE_RGB });
  },

  dckSwingFx(F, view) {
    const c = view && view.S ? view.S.sh.slice() : [F.x, F.y - 110];
    Effects.spawn('dckArc', { p: c, r: 78, face: F.face, a0: -60, a1: 30, w: 10, rgb: '200,225,255', life: 0.14 });
  },
  dckBatonFx(F, view) {
    const c = view && view.S ? view.S.sh.slice() : [F.x, F.y - 110];
    Effects.spawn('dckArc', { p: c, r: 96, face: F.face, a0: -75, a1: 40, w: 14, rgb: DCK_BLUE_RGB, life: 0.18 });
  },
  dckBatonArcFx(F, view) {
    const c = view && view.S ? view.S.sh.slice() : [F.x, F.y - 110];
    Effects.spawn('dckArc', { p: c, r: 112, face: F.face, a0: -120, a1: 42, w: 18, rgb: DCK_BLUE_RGB, life: 0.22 });
    const tip = dckTipOf(F, view);
    dckSparks(tip[0], tip[1], 8, { speed: 420, spread: 140, rgb: DCK_GOLD_RGB });
  },
  dckGlintFx(F, view) {
    const tip = dckTipOf(F, view);
    Effects.spawn('ring', { p: tip, r0: 28, r1: 4, w: 2.8, color: DCK_GOLD_RGB, life: 0.15 });
  },
  dckStepDust(F) {
    Particles.burst(PT.DUST, F.x - F.face * 18, -4, 4, { dir: F.face > 0 ? 180 : 0, spread: 45, speed: 210, size: 12, life: 0.38, alpha: 0.3, rgb: [120, 130, 145] });
    Decals.skid(F.x, 36, F.face);
  },
  dckThrustFx(F, view) {
    const tip = dckTipOf(F, view);
    dckSparks(tip[0], tip[1], 7, { dir: F.face > 0 ? -10 : -170, spread: 50, speed: 480, rgb: DCK_BLUE_RGB });
    Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 7, alpha: 0.32 });
  },
  dckUpperFx(F, view) {
    const c = view && view.S ? view.S.hip.slice() : [F.x, F.y - 80];
    Effects.spawn('dckArc', { p: c, r: 112, face: F.face, a0: 66, a1: -96, w: 16, rgb: DCK_BLUE_RGB, life: 0.22 });
  },
  dckBootFx(F, view) {
    const f = view && view.S && view.S.fF ? view.S.fF : [F.x + F.face * 58, F.y - 40];
    dckSparks(f[0], f[1], 5, { dir: F.face > 0 ? -25 : -155, spread: 55, speed: 300, size: 2.6, rgb: '210,230,255' });
  },
  dckSweepFx(F) {
    dckSparks(F.x + F.face * 72, -6, 7, { dir: F.face > 0 ? -30 : -150, spread: 65, speed: 360, rgb: DCK_BLUE_RGB });
    Decals.skid(F.x + F.face * 28, 48, F.face);
  },
  dckAimFx(F, view) {
    const tip = dckTipOf(F, view);
    Effects.spawn('ring', { p: tip, r0: 20, r1: 3, w: 2.4, color: DCK_GOLD_RGB, life: 0.12 });
  },
  dckSFArrestFx(F, view) {
    const tip = dckTipOf(F, view);
    Effects.spawn('dckCuffSnapFx', { x: tip[0], y: tip[1], life: 0.34 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 8, alpha: 0.36 });
  },
  dckFlashConeFx(F, view) {
    const tip = dckTipOf(F, view);
    Effects.spawn('dckFlashCone', { x: tip[0], y: tip[1], face: F.face, life: 0.34 });
    if (dckK4()) Kairos.light(tip[0] + F.face * 75, tip[1], [235, 248, 255], 300, 0.28, 0.8);
  },
  dckSUPillarFx(F, view) {
    const c = view && view.S ? view.S.hip.slice() : [F.x, F.y - 80];
    Effects.spawn('dckArc', { p: c, r: 122, face: F.face, a0: 78, a1: -108, w: 20, rgb: DCK_BLUE_RGB, life: 0.26 });
    Effects.spawn('dckShockRing', { x: F.x, r1: 115, w: 6, rgb: DCK_BLUE_RGB, life: 0.36 });
  },
  dckBadgeFlashFx(F, view) {
    const tip = dckTipOf(F, view);
    Effects.spawn('dckBadgeBurst', { x: tip[0], y: tip[1], life: 0.38 });
  },
  dckDiveTrailFx(F, view) {
    const tip = dckTipOf(F, view);
    dckSparks(tip[0], tip[1], 8, { dir: -90, spread: 70, speed: 340, rgb: DCK_BLUE_RGB });
  },
  dckFloorSlamFx(F, view, e) {
    const r = e && e.o && e.o.r ? e.o.r : 92;
    const x = F.x + F.face * 56;
    Effects.spawn('dckShockRing', { x, r1: r * 1.7, w: 7, rgb: DCK_BLUE_RGB, life: 0.42 });
    dckSparks(x, -6, 12, { dir: -90, spread: 140, speed: 500, rgb: DCK_GOLD_RGB });
    Decals.crack(x, 50, 5, 2);
    if (dckK4()) Kairos.wave(x, -8, { amp: 14, r: 220, life: 0.25 });
    Camera.shake(6.5, 0.18);
    void view;
  },
  dckCuffRingFx(F, view) {
    const tip = dckTipOf(F, view);
    Effects.spawn('dckCuffSnapFx', { x: tip[0], y: tip[1], life: 0.38 });
  },
  dckLCFImpactFx(F, view) {
    const tip = dckTipOf(F, view);
    Effects.spawn('ring', { p: tip, r0: 10, r1: 115, w: 5.5, color: DCK_BLUE_RGB, life: 0.24 });
    dckSparks(tip[0], tip[1], 14, { spread: 180, speed: 560, rgb: DCK_GOLD_RGB });
  },
});

// ---------- eventos da simulação ----------
Object.assign(FXP.events, {
  dckOpening(e, G) {
    const F = G.M.fighters[e.slot], O = G.M.fighters[1 - e.slot];
    if (!O || dckNearSamael(F, O)) return;
    dckTag(O.x, O.y - 225, 'ABERTURA', DCK_BLUE_HI, 23);
  },
  dckSamaelOpen(e, G) {
    const O = G.M.fighters[e.target];
    if (!O) return;
    dckTag(O.x, O.y - 224, 'SAMAEL VULNERÁVEL', DCK_RED_HI, 24, 1.55);
    Sound.sfx('dckBadgeChime', 0.48, { pitch: 0.82 });
  },
  dckExposed(e, G) {
    const F = G.M.fighters[e.slot], O = G.M.fighters[1 - e.slot];
    dckTag(O ? O.x : F.x, (O ? O.y : F.y) - 242, 'CASO EXPOSTO', DCK_GOLD_HI, 26);
    if (O) Effects.spawn('dckVulnReticle', { slot: F.slot, life: 0.3 });
    Sound.sfx('dckBadgeChime', 0.55, { pitch: 1.18 });
  },
  dckExposedEnd(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('ring', { p: [F.x, F.y - 100], r0: 36, r1: 6, w: 2.5, color: DCK_BLUE_RGB, life: 0.2 });
  },
  dckArmorStrip(e) {
    dckTag(e.px, e.py - 44, 'ARMADURA ROMPIDA', DCK_GOLD_HI, 22);
    Effects.spawn('ring', { p: [e.px, e.py], r0: 10, r1: 96, w: 5, color: DCK_GOLD_RGB, life: 0.24 });
    dckSparks(e.px, e.py, 12, { spread: 360, speed: 460, rgb: DCK_GOLD_RGB });
    Sound.sfx('dckBadgeChime', 0.85, { pitch: 1.3 });
  },
  dckCritMark(e) {
    Effects.spawn('ring', { p: [e.px, e.py], r0: 6, r1: 58, w: 3.2, color: DCK_GOLD_RGB, life: 0.16 });
  },
  dckReload(e, G) {
    const F = G.M.fighters[e.slot];
    dckTag(F.x, F.y - 224, 'RECARGA 6/6', DCK_GOLD_HI, 20);
    Sound.sfx('dckReload', 0.82);
  },
  dckShot(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot];
    const tip = dckTipOf(F, v);
    Effects.spawn('dckShellCasing', { x: tip[0] - F.face * 12, y: tip[1] - 4, vx: -F.face * 150, vy: -260, spin: -22, life: 0.9 });
    dckSparks(tip[0], tip[1], 7, { dir: F.face > 0 ? 0 : 180, spread: 42, speed: 540, size: 2.8, rgb: DCK_GOLD_RGB });
    if (v && v.extra && v.extra.recoil) v.extra.recoil();
  },
  dckCoverParry(e, G) {
    const F = G.M.fighters[e.slot];
    dckTag(F.x, F.y - 221, 'APAROU +18', DCK_BLUE_HI, 23);
    dckSparks(e.px, e.py, 5, { spread: 95, speed: 280, rgb: '210,230,255' });
    Sound.sfx('dckPunch', 0.72);
  },
  dckCuffLock(e) {
    dckTag(e.px, e.py - 50, 'ALGEMADO!', DCK_BLUE_HI, 22);
    Effects.spawn('dckCuffSnapFx', { x: e.px, y: e.py, life: 0.48 });
  },
  dckFlashDazzle(e) {
    dckTag(e.px, e.py - 50, 'OFUSCADO +24', '#ffffff', 22);
  },
  dckBulletFloor(e) {
    dckSparks(e.px, -4, 7, { dir: -90, spread: 130, speed: 340, size: 2.8, rgb: DCK_GOLD_RGB });
  },
});
