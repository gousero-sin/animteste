// Samael / Lúcifer — efeitos de luz celestial + plumas brancas (Forma 1) e fogo infernal carmesim (Forma 2).
// Peças FXD sólidas com contorno de tinta, desenho de todos os projéteis (PROJ.sml*.draw), impactos, eventos e sons.
'use strict';

const smlK4 = () => typeof Kairos !== 'undefined';
const SML_ANGEL_RGB = '255,224,132';
const SML_DEMON_RGB = '255,58,28';
const SML_ANGEL_ARR = [255, 224, 132];
const SML_DEMON_ARR = [255, 58, 28];

Object.assign(PROJ_SFX, {
  smlOrb: 'smlBell',
  smlPillar: 'smlPillar',
  smlFeather: 'smlWingS',
  smlGroundWave: 'smlLightB',
  smlJudgementSeal: 'smlBell',
});

Object.assign(MVFX_SFX, {
  smlSwishFx: ['smlLightS', 0.36],
  smlWingSwishFx: ['smlWingS', 0.45],
  smlGatherFx: ['smlChoir', 0.35],
  smlGlorySlamFx: ['smlLightB', 0.58],
  smlLanceFx: ['smlLightB', 0.52],
  smlWingBeatFx: ['smlWingS', 0.72],
  smlSweepFx: ['smlKickS', 0.38],
  smlCastFx: ['smlBell', 0.5],
  smlSoarFx: ['smlWingS', 0.78],
  smlGroundFx: ['smlPillar', 0.52],
  smlAscentFx: ['smlWingS', 0.75],
  smlChoirFx: ['smlChoir', 0.72],
  smlDiveFx: ['smlWingS', 0.65],
  smlXCallFx: ['smlChoir', 0.85],
  smlXIgniteFx: ['smlDevilFace', 0.8],
  smlXBurstFx: ['smlFireB', 0.95],
});

Object.assign(ELEMENT_SFX, {
  smlLightFx: 'smlLightS', smlLightBig: 'smlLightB', smlLightHuge: 'smlLightB',
  smlFeatherFx: 'smlWingS', smlKickFx: 'smlKickS',
  smlFireFx: 'smlFireS', smlFireBig: 'smlFireB', smlFireHuge: 'smlFireB',
  smlEmberFx: 'smlFireS', smlKickDemon: 'smlFireS',
});

const smlRgbOf = F => (smlIsDemon(F) ? SML_DEMON_RGB : SML_ANGEL_RGB);
const smlHexOf = F => (smlIsDemon(F) ? '#ff4620' : '#ffd966');

// ---------- peças FXD reutilizáveis ----------
// Estrela de impacto da Estrela da Manhã (ouro/branco ou fogo carmesim)
FXD.smlStarBurst = {
  layer: 'front', life: 0.24,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, age / 0.05));
    const pal = smlPal(e.demon ? 1 : 0), R = (e.r || 48) * grow * (1 + k * 0.22);
    ctx.globalAlpha = Math.min(1, (1 - k) * 2.4);
    smlDrawStar(ctx, e.x, e.y, R, (e.rot || 0) + k * 0.4, pal.spell, pal.ink, pal.spellHi);
  },
};

// Chuva de plumas brancas (Forma 1) ou línguas/brasas de fogo (Forma 2)
FXD.smlFeathers = {
  layer: 'front', life: 0.85,
  draw(ctx, e, age) {
    const rr = rng(e.seed), k = age / e.life, pal = smlPal(e.demon ? 1 : 0), n = e.n || 8;
    const dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread || 180) * DEG;
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * spread, sp = (e.speed || 360) * (0.45 + rr() * 0.75);
      const drag = 2.6 + rr(), ph = rr() * TAU, q = (1 - Math.exp(-drag * age)) / drag;
      const x = e.x + Math.cos(a) * sp * q + Math.sin(age * 4 + ph) * 10 * k;
      const y = e.y + Math.sin(a) * sp * q + (e.demon ? -90 : 120) * age * age;
      ctx.globalAlpha = Math.min(1, (1 - k) * 2.2);
      if (e.demon) {
        const s = (e.size || 7) * (0.7 + rr() * 0.6) * (1 - k * 0.35);
        ctx.save(); ctx.translate(x, y); ctx.rotate(ph + age * 6);
        smlFill(ctx, [[0, -s * 1.7], [s * 0.85, 0], [0, s * 1.4], [-s * 0.85, 0]], i % 2 ? '#ff6420' : '#fff0a6', '#180306', 1.1);
        ctx.restore();
      } else {
        smlDrawFeatherShape(ctx, x, y, (e.size || 16) * (0.75 + rr() * 0.5), 5.2, ph + Math.sin(age * 3 + ph) * 0.7, pal, '#ffffff', '#2d2638');
      }
    }
  },
};

// Arco celeste / infernal de corte
FXD.smlArc = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 98, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -82) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 50) * DEG;
    const u = Ease.o(Math.min(1, k * 2.5));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.62 - k * 0.24));
    const pal = smlPal(e.demon ? 1 : 0), W = (e.w || 18) * (1 - k * 0.45);
    const inner = [], outer = [], spine = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.12));
      inner.push([x + Math.cos(a) * (R - w * 0.55) * f, y + Math.sin(a) * (R - w * 0.55)]);
      outer.push([x + Math.cos(a) * (R + w * 0.55) * f, y + Math.sin(a) * (R + w * 0.55)]);
      spine.push([x + Math.cos(a) * R * f, y + Math.sin(a) * R]);
    }
    ctx.globalAlpha = 1 - k * k;
    smlFill(ctx, inner.concat(outer.slice().reverse()), pal.spell, pal.ink, 2.1);
    ctx.strokeStyle = pal.spellHi; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    poly(ctx, spine.slice(3)); ctx.stroke();
  },
};

// Anel no chão (ouro celeste ou lava infernal)
FXD.smlFloorRing = {
  layer: 'back', life: 0.46,
  draw(ctx, e, age) {
    const k = age / e.life, r = lerp(e.r0 || 16, e.r1 || 160, Ease.o(k));
    const pal = smlPal(e.demon ? 1 : 0), w = (e.w || 8) * (1 - k * 0.5);
    ctx.globalAlpha = (1 - k) * 0.92;
    ctx.translate(e.x, 2); ctx.scale(1, 0.22);
    ctx.lineWidth = w + 3.4; ctx.strokeStyle = pal.ink; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth = w; ctx.strokeStyle = pal.spell; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth = w * 0.42; ctx.strokeStyle = pal.spellHi; circle(ctx, 0, 0, r); ctx.stroke();
  },
};

// Coluna de Luz Celestial / Pilar de Fogo e Magma (SD)
FXD.smlPillarFx = {
  layer: 'front', life: 0.44,
  draw(ctx, e, age) {
    const k = age / e.life, open = Ease.o(Math.min(1, k * 4.5)) * (1 - clamp((k - 0.55) / 0.45, 0, 1));
    const pal = smlPal(e.demon ? 1 : 0), W = (e.w || 66) * open, H = 480;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - k) * 2.2);
    smlGlow(ctx, e.x, -180, W * 2.5, pal.rgb, 0.55 * open);
    smlFill(ctx, [[e.x - W, 4], [e.x + W, 4], [e.x + W * 0.84, -H], [e.x - W * 0.84, -H]], pal.spell, pal.ink, 3.0);
    smlFill(ctx, [[e.x - W * 0.44, 4], [e.x + W * 0.44, 4], [e.x + W * 0.34, -H], [e.x - W * 0.34, -H]], pal.spellHi, null);
    if (e.demon) {
      // Línguas de fogo laterais subindo no pilar infernal
      for (let i = 0; i < 4; i++) {
        const y = -60 - i * 95 - age * 140;
        smlFill(ctx, [[e.x - W, y + 32], [e.x - W * 1.45, y - 16], [e.x - W * 0.85, y - 28]], '#ff6420', '#180306', 1.6);
        smlFill(ctx, [[e.x + W, y + 32], [e.x + W * 1.45, y - 16], [e.x + W * 0.85, y - 28]], '#ff6420', '#180306', 1.6);
      }
    }
    ctx.restore();
  },
};

// Rótulo flutuante no mundo (GRAÇA!, LÚCIFER!, JUÍZO PRONTO!)
FXD.smlTag = {
  life: 0.95,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 24}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = SML_INK;
    ctx.strokeText(e.text, x, y - Ease.o(k) * 28);
    ctx.fillStyle = e.color || '#fff0b8';
    ctx.fillText(e.text, x, y - Ease.o(k) * 28);
  },
};

const smlTag = (x, y, text, color, size = 24) => Effects.spawn('smlTag', { p: [x, y], text, color, size, life: 0.95 });

// ---------- desenho dos projéteis ----------
PROJ.smlOrb.draw = (ctx, P) => {
  const pal = smlPal(P.demon ? 1 : 0), ang = Math.atan2(P.vy || 0, P.vx || P.face);
  ctx.save();
  smlGlow(ctx, P.x, P.y, P.demon ? 54 : 46, pal.rgb, 0.55);
  if (P.demon) {
    // Orbe de Fogo Infernal giratório com cauda flamejante
    const r = 24 + Math.sin(P.t * 0.5) * 3;
    smlFill(ctx, [
      [P.x - Math.cos(ang) * 58, P.y - Math.sin(ang) * 58],
      [P.x - Math.sin(ang) * r, P.y + Math.cos(ang) * r],
      [P.x + Math.cos(ang) * r * 1.1, P.y + Math.sin(ang) * r * 1.1],
      [P.x + Math.sin(ang) * r, P.y - Math.cos(ang) * r],
    ], '#d61c22', '#180306', 2.4);
    smlDrawStar(ctx, P.x, P.y, r * 1.1, P.t * 0.22, '#ff6820', '#180306', '#fff2b0');
  } else {
    // Lança da Estrela da Manhã (dourada e branca, veloz)
    ctx.translate(P.x, P.y);
    ctx.rotate(ang);
    smlFill(ctx, [[-48, -6], [16, -12], [44, 0], [16, 12], [-48, 6], [-32, 0]], '#ffd966', '#1b1420', 2.2);
    smlFill(ctx, [[-26, -3], [14, -5], [32, 0], [14, 5], [-26, 3]], '#ffffff', null);
    smlDrawStar(ctx, -18, 0, 12, P.t * 0.2, '#fff5c4', '#1b1420');
  }
  ctx.restore();
};

PROJ.smlPillar.draw = (ctx, P) => {
  if (P.t > SML_PIL_WARN) return;
  const pal = smlPal(P.demon ? 1 : 0), k = P.t / SML_PIL_WARN, r = SML_PIL_R * lerp(1.75, 1.05, k);
  ctx.save();
  ctx.translate(P.x, -2); ctx.scale(1, 0.24);
  ctx.globalAlpha = Math.min(1, P.t / 5);
  ctx.strokeStyle = pal.ink; ctx.lineWidth = 9; circle(ctx, 0, 0, r); ctx.stroke();
  ctx.strokeStyle = pal.spell; ctx.lineWidth = 4.6; circle(ctx, 0, 0, r); ctx.stroke();
  smlDrawStar(ctx, 0, 0, r * 0.72, P.t * 0.1, pal.spellHi, pal.ink);
  ctx.restore();
};

PROJ.smlFeather.draw = (ctx, P) => {
  const pal = smlPal(P.demon ? 1 : 0), ang = Math.atan2(P.vy || 1, P.vx || P.face);
  ctx.save();
  smlGlow(ctx, P.x, P.y, 26, pal.rgb, 0.42);
  if (P.demon) {
    ctx.translate(P.x, P.y); ctx.rotate(ang);
    smlFill(ctx, [[-24, 0], [0, -10], [26, 0], [0, 10]], '#ff541c', '#180306', 2.0);
    smlFill(ctx, [[-10, 0], [4, -4], [18, 0], [4, 4]], '#fff0a6', null);
  } else {
    smlDrawFeatherShape(ctx, P.x - Math.cos(ang) * 16, P.y - Math.sin(ang) * 16, 38, 10, ang, pal, '#ffffff', '#1b1420');
  }
  ctx.restore();
};

PROJ.smlGroundWave.draw = (ctx, P) => {
  const r = P.r || 42, pal = smlPal(P.demon ? 1 : 0), a = Math.min(1, (18 - P.t) / 6);
  ctx.save();
  ctx.globalAlpha = a;
  for (const s of [-1, 1]) {
    const x = P.x + s * r, h = 68 * (1 - P.t / 24);
    smlFill(ctx, [[x - s * 46, 0], [x - s * 10, -h], [x + s * 24, -h * 0.45], [x + s * 34, 0]], pal.spell, pal.ink, 2.4);
    smlFill(ctx, [[x - s * 28, 0], [x - s * 8, -h * 0.65], [x + s * 14, 0]], pal.spellHi, null);
  }
  ctx.restore();
};

PROJ.smlJudgementSeal.draw = () => {};

// ---------- impactos ----------
function smlHitCore(x, y, dir, dmg, s, big, demon) {
  const rgb = demon ? SML_DEMON_RGB : SML_ANGEL_RGB;
  Effects.spawn('impact', { p: [x, y], size: 36 * s, color: rgb, spikeColor: demon ? '255,235,160' : '255,255,245', spikes: 8 });
  Effects.spawn('smlStarBurst', { x, y, r: 42 * s, demon, rot: dir > 0 ? 0.2 : 2.9 });
  Effects.spawn('smlFeathers', { x, y, n: Math.round(4 + s * 4), dir: dir > 0 ? -35 : 215, spread: 165, speed: 360 * s, demon });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 22)), dir);
  if (big >= 2) {
    if (smlK4()) {
      Kairos.impactFrame(2, demon ? { ink: [18, 2, 5], paper: [255, 86, 48] } : { ink: [22, 16, 28], paper: [255, 246, 210] });
      Kairos.wave(x, y, { amp: 22, r: 340, life: 0.34 });
    }
    Camera.shake(11, 0.28);
  }
}

Object.assign(FXP.hitTypes, {
  smlLightFx: (x, y, dir, big, dmg) => { smlHitCore(x, y, dir, dmg, 0.9 + big * 0.18, big, false); },
  smlLightBig: (x, y, dir, big, dmg) => {
    smlHitCore(x, y, dir, dmg, 1.3 + big * 0.22, big, false);
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 112 + big * 26, w: 5, color: SML_ANGEL_RGB, life: 0.24 });
    if (big) Camera.shake(6 + big * 3, 0.22);
  },
  smlLightHuge: (x, y, dir, big, dmg) => {
    smlHitCore(x, y, dir, dmg, 1.75, 2, false);
    Effects.spawn('smlFloorRing', { x, r1: 230, w: 9, demon: false });
    Camera.shake(14, 0.34);
  },
  smlFeatherFx: (x, y, dir, big, dmg) => {
    smlHitCore(x, y, dir, dmg, 1.0 + big * 0.2, big, false);
    Effects.spawn('smlFeathers', { x, y, n: 9, spread: 240, speed: 380, demon: false });
  },
  smlKickFx: (x, y, dir, big, dmg) => {
    smlHitCore(x, y, dir, dmg, 0.92 + big * 0.18, big, false);
  },
  smlFireFx: (x, y, dir, big, dmg) => { smlHitCore(x, y, dir, dmg, 1.0 + big * 0.2, big, true); },
  smlFireBig: (x, y, dir, big, dmg) => {
    smlHitCore(x, y, dir, dmg, 1.4 + big * 0.25, big, true);
    Effects.spawn('ring', { p: [x, y], r0: 12, r1: 126 + big * 28, w: 5.5, color: SML_DEMON_RGB, life: 0.25 });
    if (smlK4() && big) Kairos.light(x, y, SML_DEMON_ARR, 300, 0.28, 0.65);
    if (big) Camera.shake(7 + big * 3, 0.25);
  },
  smlFireHuge: (x, y, dir, big, dmg) => {
    smlHitCore(x, y, dir, dmg, 1.9, 2, true);
    Effects.spawn('smlFloorRing', { x, r1: 260, w: 10, demon: true });
    Effects.spawn('smlFeathers', { x, y, n: 18, spread: 360, speed: 580, demon: true, size: 9 });
    if (smlK4()) Kairos.light(x, y, SML_DEMON_ARR, 420, 0.42, 0.85);
    Camera.shake(15, 0.38);
  },
  smlEmberFx: (x, y, dir, big, dmg) => {
    smlHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big, true);
    Effects.spawn('smlFeathers', { x, y, n: 12, spread: 260, speed: 440, demon: true });
  },
  smlKickDemon: (x, y, dir, big, dmg) => { smlHitCore(x, y, dir, dmg, 1.05 + big * 0.2, big, true); },
});

// ---------- efeitos de movimento e golpes ----------
Object.assign(FXP.moves, {
  'frame.samael'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra, t = ex ? ex.t : 0, demon = smlIsDemon(F);
    if (demon && t % 6 === 0) {
      Particles.burst(PT.SPARK, F.x + ((t % 12) - 6) * 6, F.y - 95, 1, { dir: -90, spread: 80, speed: 140, size: 2.8, life: 0.45, rgb: SML_DEMON_ARR });
    } else if (!demon && F.anim === 'glide' && t % 8 === 0) {
      Effects.spawn('smlFeathers', { x: F.x - F.face * 20, y: F.y - 100, n: 1, speed: 110, demon: false, size: 13 });
    }
  },
  'land.samael'(F, view, e) {
    const v = e && e.v ? e.v : 650;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 880) Effects.spawn('smlFloorRing', { x: F.x, r1: 84, w: 4.5, demon: smlIsDemon(F) });
  },
  'jump.samael'(F) {
    Effects.spawn('smlFeathers', { x: F.x, y: F.y - 45, n: 5, dir: -90, spread: 160, speed: 240, demon: smlIsDemon(F) });
  },
  'dash.samael'(F) {
    Effects.spawn('smlFeathers', { x: F.x - F.face * 22, y: F.y - 88, n: 6, dir: F.face > 0 ? 180 : 0, spread: 60, speed: 340, demon: smlIsDemon(F) });
  },

  smlSwishFx(F, view) {
    const c = view && view.S ? view.S.sh.slice() : [F.x, F.y - 110];
    Effects.spawn('smlArc', { p: c, r: 92, face: F.face, a0: -75, a1: 42, w: 14, demon: smlIsDemon(F) });
  },
  smlWingSwishFx(F, view) {
    const c = view && view.S ? view.S.hip.slice() : [F.x, F.y - 88];
    Effects.spawn('smlArc', { p: c, r: 108, face: F.face, a0: 66, a1: -66, w: 17, demon: smlIsDemon(F) });
    Effects.spawn('smlFeathers', { x: c[0], y: c[1], n: 5, spread: 140, speed: 260, demon: smlIsDemon(F) });
  },
  smlGatherFx(F, view) {
    const p = view && view.S && view.S.hF ? view.S.hF.slice() : [F.x + F.face * 44, F.y - 110];
    Effects.spawn('ring', { p, r0: 42, r1: 6, w: 3.4, color: smlRgbOf(F), life: 0.18 });
  },
  smlGlorySlamFx(F, view) {
    const c = view && view.S ? view.S.sh.slice() : [F.x, F.y - 110];
    Effects.spawn('smlArc', { p: c, r: 124, face: F.face, a0: -124, a1: 38, w: 22, demon: smlIsDemon(F) });
    Effects.spawn('smlFeathers', { x: c[0] + F.face * 60, y: c[1], n: 10, spread: 180, speed: 420, demon: smlIsDemon(F) });
  },
  smlLanceFx(F, view) {
    const p = view && view.S && view.S.sigil ? view.S.sigil.slice() : [F.x + F.face * 120, F.y - 104];
    Effects.spawn('smlStarBurst', { x: p[0], y: p[1], r: 54, demon: smlIsDemon(F) });
    Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 10, alpha: 0.34 });
  },
  smlWingBeatFx(F, view) {
    const c = view && view.S ? view.S.hip.slice() : [F.x, F.y - 90];
    Effects.spawn('smlArc', { p: c, r: 118, face: F.face, a0: 70, a1: -96, w: 19, demon: smlIsDemon(F) });
    Effects.spawn('smlFeathers', { x: c[0], y: c[1] - 18, n: 10, dir: -90, spread: 180, speed: 380, demon: smlIsDemon(F) });
  },
  smlSweepFx(F) {
    Effects.spawn('smlFloorRing', { x: F.x + F.face * 66, r1: 92, w: 5.5, demon: smlIsDemon(F) });
  },
  smlCastFx(F, view) {
    const p = view && view.S && view.S.hF ? view.S.hF.slice() : [F.x + F.face * 60, F.y - 110];
    Effects.spawn('smlStarBurst', { x: p[0], y: p[1], r: 44, demon: smlIsDemon(F) });
  },
  smlSoarFx(F) {
    Effects.spawn('smlFeathers', { x: F.x, y: F.y - 96, n: 12, dir: F.face > 0 ? 180 : 0, spread: 75, speed: 460, demon: smlIsDemon(F) });
    Effects.spawn('speedlines', { dir: F.face, life: 0.22, n: 11, alpha: 0.35 });
  },
  smlGroundFx(F) {
    Effects.spawn('smlFloorRing', { x: F.x + F.face * 60, r1: 145, w: 7, demon: smlIsDemon(F) });
    Decals.crack(F.x + F.face * 60, 56, 5, 2);
  },
  smlAscentFx(F) {
    Effects.spawn('smlPillarFx', { x: F.x + F.face * 34, w: 58, demon: smlIsDemon(F), life: 0.38 });
    Effects.spawn('smlFeathers', { x: F.x, y: F.y - 60, n: 14, dir: -90, spread: 120, speed: 520, demon: smlIsDemon(F) });
  },
  smlChoirFx(F) {
    Effects.spawn('ring', { p: [F.x, F.y - 104], r0: 18, r1: 135, w: 5, color: smlRgbOf(F), life: 0.3 });
  },
  smlDiveFx(F) {
    Effects.spawn('smlFeathers', { x: F.x, y: F.y - 90, n: 8, dir: -90, spread: 100, speed: 340, demon: smlIsDemon(F) });
  },
  smlXCallFx(F) {
    Effects.spawn('ring', { p: [F.x, F.y - 110], r0: 190, r1: 12, w: 6, color: SML_ANGEL_RGB, life: 0.35 });
    Effects.spawn('smlFeathers', { x: F.x, y: F.y - 110, n: 18, spread: 360, speed: 340, demon: false });
  },
  smlXIgniteFx(F) {
    const y = F.y - 144;
    Effects.spawn('ring', { p: [F.x, y], r0: 16, r1: 112, w: 4, color: SML_DEMON_RGB, life: 0.28 });
    if (smlK4()) {
      Kairos.grade({ sat: 0.72, tint: [1.09, 0.84, 0.89], contrast: 1.13 }, 0.58, 0.55);
      Kairos.light(F.x, y, SML_DEMON_ARR, 196, 0.35, 0.74);
    }
  },
  smlXBurstFx(F) {
    Effects.spawn('smlFloorRing', { x: F.x + F.face * 95, r1: 240, w: 9, demon: true });
    Effects.spawn('smlStarBurst', { x: F.x + F.face * 110, y: F.y - 104, r: 84, demon: true });
  },
});

// ---------- eventos da simulação ----------
Object.assign(FXP.events, {
  smlGraceGain(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot];
    if (v && v.extra) v.extra.litPop = 1;
    smlTag(F.x, F.y - 228, e.full ? 'GRAÇA PLENA!' : `GRAÇA ${e.n}/6`, '#fff0ba', e.full ? 25 : 20);
    Sound.sfx('smlBell', 0.65, { pitch: 0.94 + e.n * 0.05 });
  },
  smlStackGain(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot];
    if (v && v.extra) v.extra.litPop = 1;
    smlTag(F.x, F.y - 234, e.full ? 'ALÉM DA CRIAÇÃO PRONTO!' : `CHAMAS ${e.n}/6`, e.full ? '#ffe478' : '#ff5830', e.full ? 28 : 21);
    Sound.sfx(e.full ? 'smlJudgementOpen' : 'smlFireS', e.full ? 0.85 : 0.65);
  },
  smlTransform(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot];
    if (v && v.extra) { v.extra.pulse = 1; v.extra.wingBeatV -= 2.4; }
    smlTag(F.x, F.y - 252, 'ROSTO DO DIABO', '#ff7069', 26);
  },
  smlDemonEnd(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('smlFeathers', { x: F.x, y: F.y - 100, n: 12, spread: 360, speed: 320, demon: false });
    smlTag(F.x, F.y - 224, 'CINZAS DA ALVA', '#d0c0b8', 21);
    Sound.sfx('smlDemonEnd', 0.8);
  },
  smlShieldOn(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('smlFeathers', { x: F.x, y: F.y - 104, n: 10, spread: 360, speed: 280, demon: e.demon });
    Sound.sfx(e.demon ? 'smlFireS' : 'smlChoir', 0.8);
  },
  smlShieldHit(e, G) {
    const v = G.views[e.slot];
    if (v && v.extra) v.extra.shieldHit = 1;
    Effects.spawn('smlStarBurst', { x: e.px, y: e.py, r: 52, demon: e.demon });
    Effects.spawn('smlFeathers', { x: e.px, y: e.py, n: 9, spread: 240, speed: 380, demon: e.demon });
    Sound.sfx(e.demon ? 'smlFireB' : 'smlBell', 0.85);
  },
  smlShieldEnd(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('smlFeathers', { x: F.x, y: F.y - 104, n: 8, spread: 360, speed: 260, demon: e.demon });
  },
  smlPillarOn(e) {
    Effects.spawn('smlPillarFx', { x: e.px, w: e.demon ? 76 : 64, demon: e.demon, life: 0.46 });
    Effects.spawn('smlFloorRing', { x: e.px, r1: e.demon ? 210 : 170, w: 8, demon: e.demon });
    Decals.crack(e.px, 64, 6, 2);
    if (smlK4()) Kairos.wave(e.px, -40, { amp: 18, r: 280, life: 0.3 });
    Camera.shake(e.demon ? 10 : 7, 0.24);
    Sound.sfx('smlPillar', 0.9);
  },
  smlFeatherLand(e) {
    Effects.spawn('smlStarBurst', { x: e.px, y: -6, r: 28, demon: e.demon });
  },
  smlDiveLand(e) {
    Effects.spawn('smlFloorRing', { x: e.px, r1: 195, w: 8, demon: e.demon });
    Decals.crack(e.px, 58, 5, 2);
    Camera.shake(8, 0.22);
    Sound.sfx(e.demon ? 'smlFireB' : 'smlLightB', 0.85);
  },
  smlMojoAsk(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('smlGaze', { slot: e.slot, demon: e.demon });
    Sound.sfx('smlMojo', 0.68);
    smlTag(F.x, F.y - 202, 'QUAL É O SEU DESEJO?', '#eee1f8', 20);
  },
  smlMojoAnswer(e, G) {
    Effects.spawn('ring', { p: [e.px, e.py], r0: 6, r1: 58, w: 2.5, color: '217,172,250', life: 0.38 });
    smlTag(e.px, e.py - 72, 'ESPECIAIS SELADOS', '#ead1fb', 18);
    Effects.spawn('smlMojoLock', { fighter: G.M.fighters[e.target] });
    Sound.sfx('smlBell', 0.55, { pitch: 0.72 });
  },
  smlMojoResist(e) {
    smlTag(e.px, e.py - 72, 'IMUNE AO MOJO', '#d6e2ef', 18);
  },
  smlXFCall(e, G) {
    const F = G.M.fighters[e.slot];
    smlTag(F.x, F.y - 250, 'ALÉM DA CRIAÇÃO', '#eee2fa', 26);
    Effects.spawn('smlBreach', { slot: e.slot, x: e.px, y: e.py, width: e.width, height: e.height });
    Sound.sfx('smlVoidOpen', 0.9);
  },
  smlXFSeal(e) {
    Effects.spawn('smlBreach', { x: e.px, y: e.py, width: e.width, height: e.height, active: true, life: 0.22 });
  },
});

FXD.smlGaze = {
  layer: 'front', life: 0.24,
  draw(ctx, e, age, env) {
    const A = env.M?.fighters[e.slot];
    if (!A) return;
    const x = A.x, y = A.y - 160, face = A.face;
    const color = e.demon ? '253,114,114' : '227,191,251';
    const k = clamp(age / e.life, 0, 1);
    ctx.globalAlpha = Math.sin(k * Math.PI) * 0.95;
    smlGlow(ctx, x + face * 9, y - 1, 24, color, 0.65);
    ctx.strokeStyle = `rgba(${color},0.9)`;
    ctx.lineWidth = 1.6;
    poly(ctx, [[x + face * 11, y - 1], [x + face * (18 + 23 * k), y - 1]]);
    ctx.stroke();
  },
};

FXD.smlMojoLock = {
  layer: 'front', life: 30,
  draw(ctx, e, age, env) {
    const F = e.fighter, M = env.M;
    if (!M || M.fighters[F.slot] !== F || F.sealT <= 0 || F.koed) {
      e.life = age;
      return;
    }
    const x = F.x, y = F.y - 202;
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = '#e7c8ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y - 4, 4, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#291a3b';
    ctx.fillRect(x - 6, y - 4, 12, 9);
    ctx.strokeRect(x - 6, y - 4, 12, 9);
  },
};
