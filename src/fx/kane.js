// The Ember Crucible — Kane, o Fundidor de Sinos: impactos acústicos, projéteis e eventos da Vibração do Bronze.
// Linguagem visual: ONDAS ESTACIONÁRIAS CONCÊNTRICAS em pátina verdigris (#3ca88e) e ouro acústico (#ffe082),
// fagulhas de bronze em brasa (#ff8c38) e anéis sísmicos no chão a cada passo ou cravada do gigante.
'use strict';

const knbK4 = () => typeof Kairos !== 'undefined';
const KNB_PATINA_ARR = [60, 168, 142], KNB_BRONZE_ARR = [184, 122, 61], KNB_GOLD_ARR = [255, 224, 130], KNB_EMBER_ARR = [255, 140, 56];

if (knbK4()) {
  Kairos.defineKind('knbBronze', T => {
    const g = new T.CylinderGeometry(0.55, 0.72, 0.24, 6, 1);
    g.scale(1, 1, 0.85);
    return g;
  });
}

Object.assign(PROJ_SFX, { knbRing: 'knbBell', knbGrandRing: 'knbDeep', knbAirRing: 'knbBell', knbEcho: 'knbEcho' });
Object.assign(MVFX_SFX, {
  knbSwingFx: ['knbHeavy', 0.28], knbDrawBackFx: ['knbRope', 0.35], knbBellHitFx: ['knbBell', 0.55],
  knbStepDust: ['knbHeavy', 0.22], knbUpArcFx: ['knbBell', 0.4], knbLowWaveFx: ['knbHeavy', 0.35],
  knbSelfBellFx: ['knbRope', 0.3], knbRingCastFx: ['knbBell', 0.7], knbRamFx: ['knbRam', 0.65],
  knbSelfTollFx: ['knbDeep', 0.85], knbYokeUpFx: ['knbBell', 0.75], knbMuteWaveFx: ['knbMute', 0.85],
  knbAirRingFx: ['knbBell', 0.65], knbDropStartFx: ['knbRope', 0.45], knbBellCrashFx: ['knbDeep', 0.85],
  knbQuakeFx: ['knbDeep', 0.75], knbRopeWhipFx: ['knbRope', 0.7], knbXCallFx: ['knbDeep', 0.8],
});
Object.assign(ELEMENT_SFX, {
  knbClack: 'knbHeavy', knbHeavy: 'knbBell', knbWave: 'knbBell', knbQuake: 'knbDeep',
  knbRopeHit: 'knbRope', knbEchoHit: 'knbEcho', knbChargedHit: 'knbDeep', knbComboFinale: 'knbDeep', knbXFinalHit: 'knbXCrack',
});

// ---------- Peças visuais (FXD) ----------
// Anel acústico com ondas estacionárias senoidais e contorno de tinta
FXD.knbAcousticRing = {
  layer: 'front', life: 0.34,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    const R = lerp(e.r0 || 16, e.r1 || 115, Ease.o(k));
    const sx = e.sx || 1, sy = e.sy || 1, gold = !!e.gold;
    const col = gold ? KNB_WAVE : KNB_PATINA_HI;
    ctx.save();
    ctx.globalAlpha = (1 - k * k) * (e.alpha || 0.95);
    ctx.translate(x, y);
    if (e.rot) ctx.rotate(e.rot);
    ctx.scale(sx, sy);
    const pts = [];
    const N = 36, lobes = e.lobes || 6;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * TAU;
      const rr = R + Math.sin(a * lobes + age * 28) * (4.5 * (1 - k));
      pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    }
    ctx.lineJoin = 'round';
    ctx.strokeStyle = KNB_INK; ctx.lineWidth = (e.w || 5.5) * (1 - k * 0.4) + 2.5;
    poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = (e.w || 5.5) * (1 - k * 0.45);
    poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4 * (1 - k * 0.5);
    poly(ctx, pts); ctx.stroke();
    ctx.restore();
  },
};

// Arco de golpe de bronze fundido e verdigris
FXD.knbSwingArc = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 95, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -65) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 55) * DEG;
    const u = Ease.o(Math.min(1, k * 2.3));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.62 - k * 0.25));
    const W = (e.w || 18) * (1 - k * 0.5), inner = [], outer = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.12));
      inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]);
      outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
    }
    ctx.save();
    ctx.globalAlpha = 1 - k * k;
    poly(ctx, inner.concat(outer.slice().reverse())); ctx.closePath();
    ctx.fillStyle = e.gold ? `rgba(${KNB_WAVE_RGB},0.82)` : `rgba(${KNB_BRONZE_RGB},0.82)`;
    ctx.fill();
    ctx.strokeStyle = KNB_INK; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = KNB_PATINA_HI; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    poly(ctx, outer.slice(4)); ctx.stroke();
    ctx.restore();
  },
};

// Onda sísmica achatada no chão da fundição
FXD.knbFloorQuake = {
  layer: 'back', life: 0.45,
  draw(ctx, e, age) {
    const k = age / e.life, r = lerp(e.r0 || 16, e.r1 || 145, Ease.o(k));
    ctx.save();
    ctx.globalAlpha = (1 - k) * 0.92;
    ctx.translate(e.x, 2);
    ctx.scale(1, 0.18);
    for (let i = 0; i < (e.rings || 2); i++) {
      const rr = r * (1 - i * 0.28);
      ctx.lineWidth = 7 * (1 - k * 0.45); ctx.strokeStyle = KNB_INK; circle(ctx, 0, 0, rr); ctx.stroke();
      ctx.lineWidth = 3.8 * (1 - k * 0.45); ctx.strokeStyle = i === 0 ? KNB_WAVE : KNB_PATINA_HI; circle(ctx, 0, 0, rr); ctx.stroke();
    }
    ctx.restore();
  },
};

// Texto flutuante da mecânica (RESSONÂNCIA, SINO DOBRADO, +CURA)
FXD.knbTag = {
  life: 0.95,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.save();
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    const vibX = Math.sin(age * 42) * (1 - k) * 2.5;
    ctx.font = `700 ${e.size || 23}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = KNB_INK; ctx.strokeText(e.text, x + vibX, y - k * 24);
    ctx.fillStyle = e.color || KNB_WAVE; ctx.fillText(e.text, x + vibX, y - k * 24);
    ctx.restore();
  },
};

function knbSparks(x, y, n = 7, rgb = KNB_EMBER_ARR, speed = 380) {
  Particles.burst(PT.STREAK, x, y, n, { spread: 240, dir: -90, speed, size: 2.6, life: 0.34, drag: 2.2, alpha: 0.95, rgb });
}
function knbDust(x, y, n = 5, speed = 210) {
  Particles.burst(PT.DUST, x, y, n, { dir: -90, spread: 150, speed, size: 15, flat: 0.4, rise: 4, life: 0.52, alpha: 0.34, grow: 1.5, drag: 3.2, rgb: [148, 134, 112] });
}
const knbTipOf = (F, view) => (view && view.S && view.S.tip ? view.S.tip.slice() : [F.x + F.face * 95, F.y - 105]);
const knbTag = (x, y, text, color, size = 24) => Effects.spawn('knbTag', { p: [x, y], text, color, size, life: 0.95 });

// ---------- Impactos (FXP.hitTypes) ----------
function knbHitCore(x, y, dir, dmg, s, big = 0, gold = false) {
  Effects.spawn('impact', { p: [x, y], size: 36 * s, color: gold ? KNB_WAVE_RGB : KNB_PATINA_RGB, spikeColor: '255,243,194', spikes: 8 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 20)), dir);
  knbSparks(x, y, Math.round(5 + s * 4), gold ? KNB_GOLD_ARR : KNB_EMBER_ARR, 400 * s);
  if (big >= 2) {
    if (knbK4()) {
      Kairos.impactFrame(2, { ink: [20, 18, 16], paper: [255, 232, 168] });
      Kairos.shot('slam', { dir });
      Kairos.wave(x, y, { amp: 22, r: 340, life: 0.34 });
      Kairos.debris('knbBronze', x, y, 5, { speed: 540, size: 8, spread: 200, color: 0x3ca88e, life: 1.1 });
    }
    Effects.spawn('knbAcousticRing', { p: [x, y], r0: 20, r1: 155, w: 7, gold: true, lobes: 8, life: 0.38 });
    Camera.shake(12, 0.32);
  }
}

Object.assign(FXP.hitTypes, {
  knbClack: (x, y, dir, big, dmg) => {
    knbHitCore(x, y, dir, dmg, 0.85 + big * 0.2, big, false);
    Effects.spawn('knbAcousticRing', { p: [x, y], r0: 10, r1: 62, w: 3.6, lobes: 5, life: 0.22 });
  },
  knbHeavy: (x, y, dir, big, dmg) => {
    knbHitCore(x, y, dir, dmg, 1.25 + big * 0.28, big, false);
    Effects.spawn('knbAcousticRing', { p: [x, y], r0: 14, r1: 112 + big * 26, w: 6, gold: true, lobes: 7, life: 0.32 });
    if (knbK4() && big) {
      Kairos.wave(x, y, { amp: 15, r: 260, life: 0.26 });
      Kairos.light(x, y, [255, 195, 110], 250, 0.24, 0.55);
      Kairos.debris('knbBronze', x, y, 3 + big, { speed: 480, size: 7, spread: 190, color: 0xb87a3d, life: 1 });
    }
    if (big) Camera.shake(6 + big * 3, 0.22);
  },
  knbWave: (x, y, dir, big, dmg) => {
    knbHitCore(x, y, dir, dmg, 1.0 + big * 0.22, big, false);
    Effects.spawn('knbAcousticRing', { p: [x, y], r0: 12, r1: 98, w: 5, sx: 0.72, sy: 1.12, lobes: 6, life: 0.28 });
  },
  knbQuake: (x, y, dir, big, dmg) => {
    knbHitCore(x, y, dir, dmg, 1.2, big, true);
    Effects.spawn('knbFloorQuake', { x, r1: 165, rings: 3, life: 0.46 });
    Decals.crack(x, 52, 5, 2);
    Camera.shake(8, 0.24);
  },
  knbRopeHit: (x, y, dir, big, dmg) => {
    knbHitCore(x, y, dir, dmg, 1.05, big, false);
    knbSparks(x, y, 8, KNB_BRONZE_ARR, 340);
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 82, w: 4, color: KNB_BRONZE_RGB, life: 0.22 });
  },
  knbEchoHit: (x, y, dir, big, dmg) => {
    knbHitCore(x, y, dir, dmg, 1.15, big, true);
    Effects.spawn('knbAcousticRing', { p: [x, y], r0: 16, r1: 120, w: 5.5, gold: true, lobes: 8, life: 0.32 });
    if (knbK4()) Kairos.wave(x, y, { amp: 14, r: 240, life: 0.24 });
  },
  knbChargedHit: (x, y, dir, big, dmg) => {
    knbHitCore(x, y, dir, dmg, 1.55, Math.max(2, big || 2), true);
    Effects.spawn('knbAcousticRing', { p: [x, y], r0: 22, r1: 185, w: 8, gold: true, lobes: 8, life: 0.42 });
    Effects.spawn('knbAcousticRing', { p: [x, y], r0: 14, r1: 125, w: 5.5, gold: false, lobes: 6, life: 0.32 });
    Effects.spawn('knbFloorQuake', { x, r1: 205, rings: 3, life: 0.5 });
    if (knbK4()) {
      Kairos.impactFrame(2, { ink: [20, 18, 16], paper: [126, 234, 208] });
      Kairos.chroma(0.32, 0.2);
    }
  },
  knbComboFinale: (x, y, dir, big, dmg) => {
    knbHitCore(x, y, dir, dmg, 1.45, Math.max(2, big), true);
    Effects.spawn('knbFloorQuake', { x, r1: 190, rings: 3, life: 0.52 });
  },
});

// ---------- Desenho dos Projéteis Acústicos ----------
function knbDrawSoundRingProj(ctx, P, x, y, tilt, gold) {
  const f = P.face || Math.sign(P.vx || 1) || 1, t = P.t || 0;
  const rx = 20, ry = gold ? 54 : 50;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt * f);

  if (gold) knbGlow(ctx, 0, 0, 68, KNB_WAVE_RGB, 0.55);
  else knbGlow(ctx, 0, 0, 56, KNB_PATINA_RGB, 0.42);

  // Rastro de arcos harmônicos atrás
  for (let r = 2; r >= 1; r--) {
    const dx = -f * r * 14, sc = 1 - r * 0.16;
    ctx.globalAlpha = 0.36 / r;
    ctx.strokeStyle = gold ? KNB_WAVE : KNB_PATINA_HI;
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.ellipse(dx, 0, rx * sc, ry * sc, 0, 0, TAU); ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Anel estacionário principal ondulado com contorno escuro
  const pts = [];
  for (let i = 0; i <= 32; i++) {
    const a = (i / 32) * TAU, wv = Math.sin(a * 6 + t * 0.9) * 3.2;
    pts.push([Math.cos(a) * (rx + wv * 0.5), Math.sin(a) * (ry + wv)]);
  }
  ctx.lineJoin = 'round';
  ctx.strokeStyle = KNB_INK; ctx.lineWidth = 8.4; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = gold ? KNB_BRONZE_HI : KNB_PATINA; ctx.lineWidth = 5; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = gold ? '#ffffff' : KNB_WAVE; ctx.lineWidth = 2; poly(ctx, pts); ctx.stroke();

  // Crista frontal de impacto
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(f * 4, 0, rx * 0.9, ry * 0.85, 0, f > 0 ? -0.9 : Math.PI - 0.9, f > 0 ? 0.9 : Math.PI + 0.9); ctx.stroke();
  ctx.restore();
}

PROJ.knbRing.draw = (ctx, P, x, y) => knbDrawSoundRingProj(ctx, P, x, y, 0, false);
PROJ.knbAirRing.draw = (ctx, P, x, y) => knbDrawSoundRingProj(ctx, P, x, y, 0.68, false);
PROJ.knbEcho.draw = (ctx, P, x, y) => {
  const tilt = P.kind === 'SU' ? -1.45 : P.kind === 'JS' ? 0.68 : 0;
  knbDrawSoundRingProj(ctx, P, x, y, tilt, true);
};

// ---------- Efeitos de locomoção e golpes ----------
Object.assign(FXP.moves, {
  'frame.kane'(F, view) {
    if (!view || !view.S) return;
    if (typeof knbSpellFrame === 'function') knbSpellFrame(F, view);
    const ex = view.extra, t = ex ? ex.t : 0;
    if (ex && ex.dblK > 0.5 && t % 14 === 0 && ex.bellCenter) {
      Effects.spawn('knbAcousticRing', { p: ex.bellCenter.slice(), r0: 18, r1: 58, w: 2.6, gold: true, alpha: 0.55, life: 0.28 });
    }
    if (F.st === 'run' && t % 9 === 0) knbDust(F.x - F.face * 18, -4, 3, 160);
    if (F.anim === 'intro' && F.af === 64) {
      const c = ex && ex.bellCenter ? ex.bellCenter : [F.x - F.face * 20, F.y - 115];
      Effects.spawn('knbAcousticRing', { p: c, r0: 18, r1: 150, w: 6, gold: true, lobes: 7, life: 0.42 });
      Effects.spawn('knbFloorQuake', { x: F.x, r1: 140, rings: 2, life: 0.42 });
      Sound.sfx('knbDeep', 0.75);
      Camera.shake(6, 0.2);
    }
    if (F.anim === 'victory' && (F.af === 24 || F.af === 42)) {
      Effects.spawn('knbAcousticRing', { p: [F.x, F.y - 110], r0: 20, r1: 165, w: 6, gold: true, life: 0.45 });
      if (F.af === 24) Sound.sfx('knbDeep', 0.8);
    }
  },
  'land.kane'(F, view, e) {
    const v = e && e.v ? e.v : 700;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    knbDust(F.x, -3, 5, 220);
    if (v > 760) {
      Effects.spawn('knbFloorQuake', { x: F.x, r1: 95, rings: 2, life: 0.34 });
      Camera.shake(3.5, 0.14);
    }
  },
  'jump.kane'(F) { knbDust(F.x, -4, 5, 240); Effects.spawn('knbFloorQuake', { x: F.x, r1: 72, rings: 1, life: 0.28 }); },
  'dash.kane'(F) { knbDust(F.x - F.face * 22, -4, 5, 260); Decals.skid(F.x, 34, F.face); },

  knbSwingFx(F, view) {
    const sh = view && view.S ? view.S.sh : [F.x, F.y - 120];
    Effects.spawn('knbSwingArc', { p: sh.slice(), r: 96, face: F.face, a0: -60, a1: 45, w: 14, life: 0.17 });
  },
  knbDrawBackFx(F, view) {
    if (view && view.extra) view.extra.pulse = 0.8;
    knbSparks(F.x - F.face * 24, F.y - 115, 4, KNB_BRONZE_ARR, 220);
  },
  knbBellHitFx(F, view) {
    const p = knbTipOf(F, view);
    Effects.spawn('knbAcousticRing', { p, r0: 14, r1: 96, w: 5, gold: (F.knbVib || 0) >= 30, life: 0.26 });
    knbSparks(p[0], p[1], 7, KNB_EMBER_ARR, 360);
  },
  knbStepDust(F) { knbDust(F.x - F.face * 16, -4, 4, 220); Decals.skid(F.x, 28, F.face); },
  knbUpArcFx(F, view) {
    const sh = view && view.S ? view.S.sh : [F.x, F.y - 110];
    Effects.spawn('knbSwingArc', { p: sh.slice(), r: 112, face: F.face, a0: 75, a1: -85, w: 18, gold: true, life: 0.22 });
  },
  knbLowWaveFx(F) {
    Effects.spawn('knbFloorQuake', { x: F.x + F.face * 72, r1: 105, rings: 2, life: 0.32 });
    knbDust(F.x + F.face * 72, -4, 5, 240);
  },
  knbSelfBellFx(F, view) { if (view && view.extra) view.extra.pulse = 1; void F; },
  knbRingCastFx(F, view) {
    const p = knbTipOf(F, view);
    Effects.spawn('knbAcousticRing', { p, r0: 10, r1: 78, w: 4.5, sx: 0.6, sy: 1.1, life: 0.24 });
  },
  knbRamFx(F, view) {
    const p = knbTipOf(F, view);
    Effects.spawn('knbSwingArc', { p: [p[0] - F.face * 24, p[1]], r: 68, face: F.face, a0: -55, a1: 55, w: 20, gold: true, life: 0.24 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 8, alpha: 0.32 });
    knbDust(F.x - F.face * 28, -4, 6, 280);
  },
  knbSelfTollFx(F, view) {
    const c = view && view.extra && view.extra.bellCenter ? view.extra.bellCenter : [F.x, F.y - 115];
    Effects.spawn('knbAcousticRing', { p: c.slice(), r0: 18, r1: 168, w: 7, gold: true, lobes: 8, life: 0.38 });
    Effects.spawn('knbFloorQuake', { x: F.x, r1: 155, rings: 3, life: 0.42 });
    knbSparks(c[0], c[1], 10, KNB_EMBER_ARR, 400);
    if (knbK4()) Kairos.wave(c[0], c[1], { amp: 16, r: 280, life: 0.28 });
    Camera.shake(7, 0.22);
  },
  knbYokeUpFx(F) {
    Effects.spawn('knbFloorQuake', { x: F.x, r1: 135, rings: 2, life: 0.36 });
    Effects.spawn('knbAcousticRing', { p: [F.x + F.face * 24, F.y - 120], r0: 20, r1: 135, w: 6, gold: true, life: 0.32 });
  },
  knbMuteWaveFx(F, view) {
    const c = view && view.extra && view.extra.bellCenter ? view.extra.bellCenter : [F.x, F.y - 115];
    Effects.spawn('ring', { p: c.slice(), r0: 120, r1: 18, w: 6, color: KNB_PATINA_RGB, life: 0.28 });
    Effects.spawn('knbFloorQuake', { x: F.x, r1: 140, rings: 2, life: 0.36 });
  },
  knbAirRingFx(F, view) {
    const p = knbTipOf(F, view);
    Effects.spawn('knbAcousticRing', { p, r0: 10, r1: 72, w: 4, rot: 0.65 * F.face, life: 0.22 });
  },
  knbDropStartFx(F) {
    Effects.spawn('knbAcousticRing', { p: [F.x, F.y - 95], r0: 14, r1: 88, w: 4.5, gold: true, life: 0.24 });
  },
  knbBellCrashFx(F) {
    Effects.spawn('knbFloorQuake', { x: F.x, r1: 195, rings: 3, life: 0.5 });
    Effects.spawn('knbAcousticRing', { p: [F.x, -28], r0: 20, r1: 150, w: 6.5, gold: true, life: 0.36 });
    Decals.crack(F.x, 58, 6, 2);
    if (knbK4()) Kairos.wave(F.x, -20, { amp: 18, r: 300, life: 0.32 });
    Camera.shake(9, 0.26);
  },
  knbQuakeFx(F) {
    const x = F.x + F.face * 92;
    Effects.spawn('knbFloorQuake', { x, r1: 185, rings: 3, life: 0.48 });
    knbSparks(x, -8, 10, KNB_EMBER_ARR, 420);
    knbDust(x, -4, 8, 300);
    Decals.crack(x, 60, 6, 3);
    if (knbK4()) Kairos.wave(x, -12, { amp: 16, r: 280, life: 0.3 });
    Camera.shake(8, 0.24);
  },
  knbRopeWhipFx(F, view) {
    const h = view && view.S && view.S.hB ? view.S.hB : [F.x + F.face * 45, F.y - 110];
    Effects.spawn('knbSwingArc', { p: h.slice(), r: 125, face: F.face, a0: -35, a1: 35, w: 12, gold: true, life: 0.2 });
  },
  knbXCallFx(F, view) {
    const c = view && view.extra && view.extra.bellCenter ? view.extra.bellCenter : [F.x, F.y - 120];
    Effects.spawn('knbAcousticRing', { p: c.slice(), r0: 170, r1: 16, w: 6, gold: true, life: 0.32 });
    knbSparks(c[0], c[1], 12, KNB_GOLD_ARR, 340);
  },
});

// ---------- Eventos da mecânica (FXP.events) ----------
Object.assign(FXP.events, {
  knbResReady(e, G) {
    const F = G.M.fighters[e.slot];
    knbTag(F.x, F.y - 245, 'RESSONÂNCIA', '#ffab5e', 23);
    Effects.spawn('knbAcousticRing', { p: [F.x, F.y - 115], r0: 18, r1: 125, w: 5, life: 0.3 });
    Sound.sfx('knbRes', 0.75);
  },
  knbDoubleReady(e, G) {
    const F = G.M.fighters[e.slot];
    knbTag(F.x, F.y - 255, 'SINO DOBRADO!', KNB_WAVE, 27);
    Effects.spawn('knbAcousticRing', { p: [F.x, F.y - 115], r0: 22, r1: 175, w: 6.5, gold: true, lobes: 8, life: 0.38 });
    if (knbK4()) Kairos.light(F.x, F.y - 120, [255, 224, 130], 300, 0.4, 0.75);
    Sound.sfx('knbEcho', 0.9);
  },
  knbDoubleCast(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('knbAcousticRing', { p: [F.x, F.y - 115], r0: 16, r1: 140, w: 5.5, gold: true, life: 0.3 });
    Sound.sfx('knbEcho', 0.8);
  },
  knbMute(e, G) {
    const F = G.M.fighters[e.slot];
    knbTag(F.x, F.y - 250, e.heal > 0 ? `ABAFADO +${e.heal}` : 'ABAFADO', KNB_PATINA_HI, 25);
    Effects.spawn('ring', { p: [F.x, F.y - 115], r0: 130, r1: 20, w: 6, color: KNB_PATINA_RGB, life: 0.32 });
    if (knbK4()) Kairos.light(F.x, F.y - 115, [60, 168, 142], 260, 0.35, 0.65);
    Sound.sfx('knbMute', 0.95);
  },
  knbResonance(e) {
    Effects.spawn('knbAcousticRing', { p: [e.px, e.py], r0: 14, r1: 135, w: 6, gold: true, lobes: 8, life: 0.34 });
    knbSparks(e.px, e.py, 9, KNB_GOLD_ARR, 420);
    if (knbK4()) Kairos.wave(e.px, e.py, { amp: 14, r: 240, life: 0.25 });
    Sound.sfx('knbRes', 0.85, { pitch: 0.92 });
  },
  knbClang(e) {
    knbSparks(e.px, e.py, 5, KNB_EMBER_ARR, 300);
  },
  knbBlockBell(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('knbAcousticRing', { p: [e.px, e.py], r0: 10, r1: 88, w: 4.5, life: 0.26 });
    knbTag(F.x, F.y - 235, '+12 BRONZE', KNB_PATINA_HI, 19);
    Sound.sfx('knbBell', 0.65, { pitch: 1.15 });
  },
  knbTollSelfEv(e, G) {
    const F = G.M.fighters[e.slot];
    knbTag(F.x, F.y - 245, '+28 VIBRAÇÃO', KNB_WAVE, 22);
  },
  knbRingGround(e) {
    Effects.spawn('knbFloorQuake', { x: e.px, r1: 110, rings: 2, life: 0.35 });
    knbSparks(e.px, -6, 6, e.gold ? KNB_GOLD_ARR : KNB_PATINA_ARR, 300);
  },
});
