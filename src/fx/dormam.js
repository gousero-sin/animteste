// Domínio da Dimensão Negra — Dormam: impactos, chamas Faltine, Fendas Espaciais, desenhos de projéteis e eventos.
// Peças FXD exclusivas dos 10 combos fluidos em src/fx/dormam-combo.js; supremo em 3 atos em src/fx/dormam-cine.js.
'use strict';

const drmK4 = () => typeof Kairos !== 'undefined';
const DRM_MAG_ARR = [232, 56, 255], DRM_VIO_ARR = [138, 68, 240], DRM_CORE_ARR = [255, 240, 255];

if (drmK4()) {
  Kairos.defineKind('drmCube', T => new T.BoxGeometry(0.65, 0.65, 0.65));
}

Object.assign(PROJ_SFX, {
  drmFaltine: 'drmFaltineCast', drmRiftBolt: 'drmRiftEcho', drmAirOrb: 'drmFaltineCast', drmRiftBlast: 'drmCollapse',
});
Object.assign(MVFX_SFX, {
  drmPalmFx: ['drmCast', 0.34], drmSlashFx: ['drmSlash', 0.42], drmGlintFx: ['drmRiftEcho', 0.32],
  drmCrushFx: ['drmHeavy', 0.6], drmStepFx: ['drmBoot', 0.26], drmLanceFx: ['drmSlash', 0.54],
  drmUpperFx: ['drmPillar', 0.46], drmBootFx: ['drmBoot', 0.36], drmSweepFx: ['drmBoot', 0.38],
  drmPullFx: ['drmCompress', 0.55], drmSNFireFx: ['drmFaltineCast', 0.78],
  drmWarpStartFx: ['drmWarpOut', 0.62], drmWarpStrikeFx: ['drmWarpClaw', 0.75],
  drmSDRiftFx: ['drmRiftOpen', 0.8], drmSUPillarFx: ['drmPillar', 0.85],
  drmSBCompressFx: ['drmCompress', 0.82], drmJSOrbFx: ['drmFaltineCast', 0.68],
  drmJSDDiveFx: ['drmHeavy', 0.64], drmFloorShockFx: ['drmCollapse', 0.82],
  drmXCallFx: ['drmXOpen', 0.85], drmXWaveFx: ['drmHeavy', 0.8],
});
Object.assign(ELEMENT_SFX, {
  drmSpark: 'drmCast', drmSlash: 'drmSlash', drmHeavy: 'drmHeavy', drmBoot: 'drmBoot',
  drmFlame: 'drmFaltineHit', drmRiftHit: 'drmRiftEcho', drmXFinal: 'drmXFinal',
});

function drmInkFill(ctx, pts, fill, lw = 2.8) {
  drmFill(ctx, pts, fill, DRM_INK, lw);
}

// ---------- FXD base ----------
FXD.drmSparks = {
  layer: 'front', life: 0.62,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 10, g = e.grav !== undefined ? e.grav : -160;
    const dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread || 150) * DEG;
    const rgb = e.rgb || DRM_MAG_RGB;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * spread, sp = (e.speed || 420) * (0.38 + rr() * 0.68);
      const sz = (e.size || 3.8) * (0.65 + rr() * 0.75);
      const vx = Math.cos(a) * sp, vy = Math.sin(a) * sp;
      const x = e.x + vx * age, y = e.y + vy * age + 0.5 * g * age * age;
      const sv = Math.hypot(vx, vy + g * age) || 1, tail = Math.min(22, sv * 0.026) * (sz / 3.5);
      ctx.globalAlpha = Math.min(1, (e.life - age) / 0.2);
      ctx.strokeStyle = DRM_INK; ctx.lineWidth = sz * 1.45;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx / sv * tail, y - (vy + g * age) / sv * tail); ctx.stroke();
      ctx.strokeStyle = `rgba(${rgb},0.96)`; ctx.lineWidth = sz * 0.92;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx / sv * tail, y - (vy + g * age) / sv * tail); ctx.stroke();
      ctx.fillStyle = DRM_CORE; circle(ctx, x, y, sz * 0.45); ctx.fill();
    }
  },
};

FXD.drmArc = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 104, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -80) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 50) * DEG;
    const u = Ease.o(Math.min(1, k * 2.5));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.62 - k * 0.24));
    const W = (e.w || 18) * (1 - k * 0.45), inner = [], outer = [], spine = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.12));
      inner.push([x + Math.cos(a) * (R - w * 0.55) * f, y + Math.sin(a) * (R - w * 0.55)]);
      outer.push([x + Math.cos(a) * (R + w * 0.55) * f, y + Math.sin(a) * (R + w * 0.55)]);
      spine.push([x + Math.cos(a) * R * f, y + Math.sin(a) * R]);
    }
    ctx.globalAlpha = 1 - k * k;
    drmInkFill(ctx, inner.concat(outer.slice().reverse()), `rgba(${e.rgb || DRM_MAG_RGB},0.88)`, 2.2);
    ctx.strokeStyle = DRM_CORE; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    poly(ctx, spine.slice(3)); ctx.stroke();
  },
};

FXD.drmWarpPortal = {
  layer: 'back', life: 0.42,
  draw(ctx, e, age) {
    const k = age / e.life, open = Math.sin(Math.PI * clamp(k, 0, 1));
    const rx = e.x, ry = e.y, w = (e.w || 34) * open, h = (e.h || 112) * (0.55 + open * 0.55);
    ctx.save();
    ctx.globalAlpha = (1 - k * k) * 0.96;
    drmGlow(ctx, rx, ry, h * 1.25, DRM_MAG_RGB, 0.65 * open);
    drmInkFill(ctx, [
      [rx, ry - h], [rx + w * 1.15, ry - h * 0.35], [rx + w, ry + h * 0.35],
      [rx, ry + h], [rx - w, ry + h * 0.35], [rx - w * 1.15, ry - h * 0.35],
    ], DRM_MAG_DEEP, 3.0);
    drmFill(ctx, [
      [rx, ry - h * 0.78], [rx + w * 0.62, ry], [rx, ry + h * 0.78], [rx - w * 0.62, ry],
    ], DRM_VOID, DRM_MAG_HI, 2.0);
    ctx.restore();
  },
};

FXD.drmPillarFx = {
  layer: 'back', life: 0.48,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, k * 3.4)), fade = 1 - k * k;
    const x = e.x, h = (e.h || 330) * grow, w = (e.w || 62) * (1 - k * 0.45);
    ctx.save();
    ctx.globalAlpha = fade;
    drmGlow(ctx, x, -h * 0.5, h * 0.62, DRM_MAG_RGB, 0.55);
    drmInkFill(ctx, [
      [x - w, 4], [x - w * 0.72, -h], [x, -h - 32], [x + w * 0.72, -h], [x + w, 4],
    ], DRM_MAG_DEEP, 3.2);
    drmFill(ctx, [
      [x - w * 0.52, 4], [x - w * 0.36, -h * 0.92], [x, -h - 14], [x + w * 0.36, -h * 0.92], [x + w * 0.52, 4],
    ], DRM_MAG, null);
    drmFill(ctx, [
      [x - w * 0.18, 4], [x, -h * 0.9], [x + w * 0.18, 4],
    ], DRM_CORE, null);
    ctx.restore();
  },
};

FXD.drmCompressField = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    const R = lerp(155, 58, Ease.o(k));
    ctx.save();
    ctx.globalAlpha = (1 - k * k) * 0.92;
    ctx.translate(x, y);
    ctx.rotate(age * 4.2);
    drmGlow(ctx, 0, 0, R * 1.35, DRM_MAG_RGB, 0.45);
    const hex = [];
    for (let i = 0; i < 6; i++) hex.push([Math.cos(i / 6 * TAU) * R, Math.sin(i / 6 * TAU) * R]);
    drmFill(ctx, hex, 'rgba(108,16,153,0.22)', DRM_MAG_HI, 3.6);
    const hex2 = hex.map(p => [p[0] * 0.66, p[1] * 0.66]);
    drmFill(ctx, hex2, null, DRM_CORE, 2.0);
    ctx.restore();
  },
};

FXD.drmFloorShock = {
  layer: 'back', life: 0.46,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r0 || 16) + ((e.r1 || 160) - (e.r0 || 16)) * Ease.o(k);
    ctx.save();
    ctx.globalAlpha = (1 - k) * 0.94;
    ctx.translate(e.x, 3);
    ctx.scale(1, 0.22);
    ctx.lineWidth = (e.w || 9) * (1 - k * 0.45) + 3;
    ctx.strokeStyle = DRM_INK; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth = (e.w || 9) * (1 - k * 0.45);
    ctx.strokeStyle = `rgba(${e.rgb || DRM_MAG_RGB},0.96)`; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth *= 0.4;
    ctx.strokeStyle = DRM_CORE; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.restore();
  },
};

FXD.drmTag = {
  life: 0.95,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 23}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = DRM_INK;
    ctx.strokeText(e.text, x, y - Ease.o(k) * 28);
    ctx.fillStyle = e.color || DRM_MAG_HI;
    ctx.fillText(e.text, x, y - Ease.o(k) * 28);
  },
};

// ---------- Desenho dos projéteis PROJ.drm* ----------
PROJ.drmFaltine.draw = function (ctx, P, env) {
  const f = P.face || 1, t = (env && env.time) || P.t * DT;
  const sc = 1 + (P.power || 0) * 0.14;
  ctx.save();
  ctx.translate(P.x, P.y);
  ctx.scale(f * sc, sc);
  drmGlow(ctx, 0, 0, 56, DRM_MAG_RGB, 0.62);
  // Cauda de chamas Faltine
  const wob = Math.sin(t * 24 + P.seed) * 6;
  drmInkFill(ctx, [
    [-54, wob * 0.6], [-24, -18], [8, -22], [30, 0], [8, 22], [-24, 18], [-44, -wob * 0.5],
  ], DRM_MAG_DEEP, 2.8);
  drmFill(ctx, [[-34, 0], [-10, -13], [14, -12], [24, 0], [14, 12], [-10, 13]], DRM_MAG, null);
  ctx.fillStyle = DRM_CORE; circle(ctx, 7, 0, 9.5); ctx.fill();
  // Anel rúnico girando ao redor do orbe
  ctx.rotate(t * 5);
  ctx.strokeStyle = DRM_MAG_HI; ctx.lineWidth = 1.8;
  ctx.strokeRect(-14, -14, 28, 28);
  ctx.restore();
};

PROJ.drmRiftBolt.draw = function (ctx, P) {
  const a = P.ang || Math.atan2(P.vy, P.vx);
  ctx.save();
  ctx.translate(P.x, P.y);
  ctx.rotate(a);
  drmGlow(ctx, 0, 0, 34, DRM_MAG_RGB, 0.58);
  drmInkFill(ctx, [[-30, 0], [-6, -11], [24, 0], [-6, 11]], DRM_MAG, 2.4);
  drmFill(ctx, [[-16, 0], [0, -5], [18, 0], [0, 5]], DRM_CORE, null);
  ctx.restore();
};

PROJ.drmAirOrb.draw = function (ctx, P, env) {
  const t = (env && env.time) || P.t * DT;
  ctx.save();
  ctx.translate(P.x, P.y);
  drmGlow(ctx, 0, 0, 44, DRM_MAG_RGB, 0.6);
  ctx.rotate(t * 6);
  const hex = [];
  for (let i = 0; i < 6; i++) hex.push([Math.cos(i / 6 * TAU) * 24, Math.sin(i / 6 * TAU) * 24]);
  drmInkFill(ctx, hex, DRM_MAG_DEEP, 2.4);
  ctx.fillStyle = DRM_MAG; circle(ctx, 0, 0, 16); ctx.fill();
  ctx.fillStyle = DRM_CORE; circle(ctx, 0, 0, 8.5); ctx.fill();
  ctx.restore();
};

PROJ.drmRiftBlast.draw = function (ctx, P) {
  const k = clamp(P.t / 16, 0, 1);
  const R = lerp(24, 118 + (P.power || 0) * 14, Ease.o(k));
  ctx.save();
  ctx.translate(P.x, P.y);
  ctx.globalAlpha = 1 - k * k;
  drmGlow(ctx, 0, 0, R * 1.45, DRM_MAG_RGB, 0.78);
  const star = [];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU + k * 1.4;
    const rad = i % 2 ? R * 0.56 : R;
    star.push([Math.cos(a) * rad, Math.sin(a) * rad]);
  }
  drmInkFill(ctx, star, DRM_MAG, 3.2);
  ctx.fillStyle = DRM_CORE; circle(ctx, 0, 0, R * 0.38); ctx.fill();
  ctx.restore();
};

// ---------- Ajudas ----------
const drmSparks = (x, y, n, o = {}) => Effects.spawn('drmSparks', Object.assign({ x, y, n, life: 0.62 }, o));
const drmTag = (x, y, text, color, size = 24) => Effects.spawn('drmTag', { p: [x, y], text, color, size, life: 0.95 });
const drmHandOf = (F, view) => (view && view.S && (view.S.sigil || view.S.hF) ? (view.S.sigil || view.S.hF).slice() : [F.x + F.face * 75, F.y - 108]);

function drmHitCore(x, y, dir, dmg, s, big = 0, rgb = DRM_MAG_RGB) {
  Effects.spawn('impact', { p: [x, y], size: 38 * s, color: rgb, spikeColor: '255,240,255', spikes: 8 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 20)), dir);
  drmSparks(x, y, Math.round(8 + s * 6), { dir: dir > 0 ? -35 : -145, spread: 145, speed: 460 * s, size: 3.8 + s * 0.8, rgb });
  if (big >= 2) {
    if (drmK4()) {
      Kairos.impactFrame(2, { ink: [9, 4, 16], paper: [248, 175, 255] });
      Kairos.shot('slam', { dir });
      Kairos.wave(x, y, { amp: 24, r: 350, life: 0.34 });
    }
    Camera.shake(12, 0.28);
  }
}

// ---------- Impactos ----------
Object.assign(FXP.hitTypes, {
  drmSpark: (x, y, dir, big, dmg) => {
    drmHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big);
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 68, w: 3.6, color: DRM_MAG_RGB, life: 0.16 });
  },
  drmSlash: (x, y, dir, big, dmg) => {
    drmHitCore(x, y, dir, dmg, 1.08 + big * 0.24, big);
    Effects.spawn('drmArc', { p: [x - dir * 40, y + 6], r: 86, face: dir, a0: 76, a1: -68, w: 18, life: 0.22 });
  },
  drmHeavy: (x, y, dir, big, dmg) => {
    drmHitCore(x, y, dir, dmg, 1.3 + big * 0.28, big);
    Effects.spawn('ring', { p: [x, y], r0: 12, r1: 118 + big * 30, w: 5.5, color: DRM_MAG_RGB, life: 0.25 });
    if (drmK4() && big) {
      Kairos.light(x, y, DRM_MAG_ARR, 300, 0.28, 0.65);
      Kairos.debris('drmCube', x, y, 4 + big, { speed: 520, size: 9, spread: 220, color: 0xe838ff, life: 1.0 });
    }
    if (big) Camera.shake(6 + big * 3, 0.24);
  },
  drmBoot: (x, y, dir, big, dmg) => {
    drmHitCore(x, y, dir, dmg, 0.92 + big * 0.2, big, DRM_VIO_RGB);
    Particles.burst(PT.DUST, x, y, 5, { dir: dir > 0 ? 0 : 180, spread: 90, speed: 230, size: 13, life: 0.4, alpha: 0.34, rgb: DRM_VIO_ARR });
  },
  drmFlame: (x, y, dir, big, dmg) => {
    drmHitCore(x, y, dir, dmg, 1.12, big, DRM_MAG_RGB);
    Particles.burst(PT.DUST, x, y, 8, { dir: dir > 0 ? -15 : -165, spread: 80, speed: 320, size: 18, life: 0.46, alpha: 0.48, grow: 1.5, rgb: DRM_MAG_ARR });
  },
  drmRiftHit: (x, y, dir, big, dmg) => {
    drmHitCore(x, y, dir, dmg, 1.1, big, DRM_CORE_RGB);
    Effects.spawn('drmWarpPortal', { x, y, w: 26, h: 64, life: 0.28 });
  },
});

// ---------- Efeitos de movimentos & quadro-a-quadro ----------
Object.assign(FXP.moves, {
  'frame.dormam'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra, t = ex ? ex.t : 0;
    if (t % 9 === 0 && F.st !== 'ko') {
      const hd = view.S.head || [F.x, F.y - 165];
      drmSparks(hd[0], hd[1] - 18, 1, { dir: -90, spread: 70, speed: 120, size: 2.6, life: 0.35 });
    }
    if (F.anim === 'intro' && (F.af === 52 || F.af === 78)) {
      Effects.spawn('drmWarpPortal', { x: F.x, y: F.y - 105, w: 46, h: 130, life: 0.48 });
      Sound.sfx('drmRiftOpen', 0.65);
    }
  },
  'land.dormam'(F, view, e) {
    const v = e && e.v ? e.v : 650;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) Effects.spawn('drmFloorShock', { x: F.x, r1: 96, w: 5, life: 0.34 });
  },
  'jump.dormam'(F) {
    Effects.spawn('drmFloorShock', { x: F.x, r1: 66, w: 3.5, rgb: DRM_VIO_RGB, life: 0.26 });
  },
  'dash.dormam'(F) {
    drmSparks(F.x - F.face * 20, -18, 7, { dir: F.face > 0 ? -160 : -20, spread: 50, speed: 340, size: 3.2 });
  },
  drmPalmFx(F, view) {
    const p = drmHandOf(F, view);
    Effects.spawn('ring', { p, r0: 6, r1: 58, w: 4, color: DRM_MAG_RGB, life: 0.16 });
    drmSparks(p[0], p[1], 7, { dir: F.face > 0 ? 0 : 180, spread: 75, speed: 360 });
  },
  drmSlashFx(F, view) {
    const c = view && view.S ? view.S.sh.slice() : [F.x, F.y - 120];
    Effects.spawn('drmArc', { p: c, r: 108, face: F.face, a0: -82, a1: 44, w: 16, life: 0.2 });
  },
  drmGlintFx(F, view) {
    const p = drmHandOf(F, view);
    Effects.spawn('ring', { p, r0: 36, r1: 4, w: 3.2, color: DRM_CORE_RGB, life: 0.16 });
    if (view && view.extra) view.extra.pulse = 1;
  },
  drmCrushFx(F, view) {
    const c = view && view.S ? view.S.sh.slice() : [F.x, F.y - 120];
    Effects.spawn('drmArc', { p: c, r: 122, face: F.face, a0: -128, a1: 42, w: 22, life: 0.24 });
    const p = drmHandOf(F, view);
    drmSparks(p[0], p[1], 12, { speed: 460, spread: 160 });
  },
  drmStepFx(F) {
    drmSparks(F.x - F.face * 22, -6, 6, { dir: F.face > 0 ? 180 : 0, spread: 50, speed: 280, size: 3.0, rgb: DRM_VIO_RGB });
    Decals.skid(F.x, 42, F.face);
  },
  drmLanceFx(F, view) {
    const p = drmHandOf(F, view);
    drmSparks(p[0], p[1], 11, { dir: F.face > 0 ? 0 : 180, spread: 55, speed: 540 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 9, alpha: 0.36 });
  },
  drmUpperFx(F, view) {
    const c = view && view.S ? view.S.hip.slice() : [F.x, F.y - 88];
    Effects.spawn('drmArc', { p: c, r: 124, face: F.face, a0: 70, a1: -100, w: 19, life: 0.22 });
  },
  drmBootFx(F, view) {
    const f = view && view.S && view.S.fF ? view.S.fF : [F.x + F.face * 64, F.y - 44];
    drmSparks(f[0], f[1], 6, { dir: F.face > 0 ? -25 : -155, spread: 60, speed: 320, size: 3.0, rgb: DRM_VIO_RGB });
  },
  drmSweepFx(F) {
    drmSparks(F.x + F.face * 76, -6, 8, { dir: F.face > 0 ? -30 : -150, spread: 70, speed: 380 });
    Decals.skid(F.x + F.face * 32, 54, F.face);
  },
  drmPullFx(F) {
    Effects.spawn('ring', { p: [F.x + F.face * 115, F.y - 105], r0: 118, r1: 12, w: 5.5, color: DRM_MAG_RGB, life: 0.26 });
    drmSparks(F.x + F.face * 105, F.y - 105, 10, { dir: F.face > 0 ? 180 : 0, spread: 70, speed: 420 });
  },
  drmSNFireFx(F, view) {
    const p = drmHandOf(F, view);
    Effects.spawn('ring', { p, r0: 10, r1: 86, w: 5.5, color: DRM_MAG_RGB, life: 0.22 });
    drmSparks(p[0], p[1], 12, { dir: F.face > 0 ? 0 : 180, spread: 80, speed: 480 });
  },
  drmWarpStartFx(F) {
    Effects.spawn('drmWarpPortal', { x: F.x, y: F.y - 105, w: 38, h: 124, life: 0.36 });
  },
  drmWarpStrikeFx(F, view) {
    const p = drmHandOf(F, view);
    Effects.spawn('drmArc', { p: [F.x, F.y - 115], r: 128, face: F.face, a0: -96, a1: 48, w: 24, life: 0.24 });
    drmSparks(p[0], p[1], 14, { spread: 180, speed: 520 });
  },
  drmSDRiftFx(F) {
    Effects.spawn('ring', { p: [F.x + F.face * 64, F.y - 115], r0: 8, r1: 72, w: 4, color: DRM_MAG_RGB, life: 0.2 });
  },
  drmSUPillarFx(F) {
    Effects.spawn('drmPillarFx', { x: F.x + F.face * 36, h: 340, w: 66, life: 0.48 });
    Effects.spawn('drmFloorShock', { x: F.x + F.face * 36, r1: 145, w: 8, life: 0.4 });
    drmSparks(F.x + F.face * 36, -24, 16, { dir: -90, spread: 70, speed: 620 });
    Camera.shake(8, 0.22);
  },
  drmSBCompressFx(F) {
    Effects.spawn('drmCompressField', { slot: F.slot, off: [0, -105], life: 0.42 });
    drmSparks(F.x, F.y - 105, 12, { spread: 360, speed: 340, rgb: DRM_CORE_RGB });
  },
  drmJSOrbFx(F, view) {
    const p = drmHandOf(F, view);
    Effects.spawn('ring', { p, r0: 8, r1: 68, w: 4.5, color: DRM_MAG_RGB, life: 0.2 });
  },
  drmJSDDiveFx(F, view) {
    const p = drmHandOf(F, view);
    drmSparks(p[0], p[1], 10, { dir: -90, spread: 80, speed: 380 });
  },
  drmFloorShockFx(F, view, e) {
    const r = e && e.o && e.o.r ? e.o.r : 115;
    const x = F.x + F.face * 64;
    Effects.spawn('drmFloorShock', { x, r1: r * 1.8, w: 8.5, life: 0.46 });
    drmSparks(x, -6, 16, { dir: -90, spread: 150, speed: 560 });
    Decals.crack(x, 60, 6, 2);
    if (drmK4()) Kairos.wave(x, -8, { amp: 18, r: 260, life: 0.28 });
    Camera.shake(8, 0.22);
    void view;
  },
  drmXWaveFx(F) {
    Effects.spawn('drmFloorShock', { x: F.x + F.face * 90, r1: 240, w: 10, life: 0.45 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.26, n: 14, alpha: 0.45 });
  },
});

// ---------- Eventos da simulação ----------
Object.assign(FXP.events, {
  drmPowerUp(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot];
    drmTag(F.x, F.y - 250, `PODER ${e.power}/3`, e.power >= 3 ? DRM_EYE : DRM_MAG_HI, e.power >= 3 ? 26 : 22);
    Effects.spawn('ring', { p: [F.x, F.y - 115], r0: 14, r1: 120, w: 5, color: DRM_MAG_RGB, life: 0.26 });
    if (v && v.extra) v.extra.pulse = 1;
    Sound.sfx('drmPowerUp', 0.72, { pitch: 0.92 + e.power * 0.12 });
  },
  drmRiftOpen(e) {
    Effects.spawn('drmWarpPortal', { x: e.px, y: e.py, w: 42, h: 110, life: 0.4 });
    Effects.spawn('ring', { p: [e.px, e.py], r0: 10, r1: 112, w: 5, color: DRM_MAG_RGB, life: 0.26 });
    drmSparks(e.px, e.py, 12, { spread: 360, speed: 420 });
    if (drmK4()) Kairos.light(e.px, e.py, DRM_MAG_ARR, 260, 0.3, 0.65);
    Sound.sfx('drmRiftOpen', 0.85);
  },
  drmRiftFade(e) {
    Effects.spawn('ring', { p: [e.px, e.py], r0: 56, r1: 4, w: 3.5, color: DRM_VIO_RGB, life: 0.22 });
    drmSparks(e.px, e.py, 6, { spread: 360, speed: 220, rgb: DRM_VIO_RGB });
  },
  drmRiftEcho(e) {
    Effects.spawn('ring', { p: [e.px, e.py], r0: 8, r1: 84, w: 4.5, color: DRM_CORE_RGB, life: 0.2 });
    drmSparks(e.px, e.py, 8, { spread: 360, speed: 380, rgb: DRM_CORE_RGB });
    Sound.sfx('drmRiftEcho', 0.75);
  },
  drmRiftCollapse(e) {
    Effects.spawn('drmFloorShock', { x: e.px, r1: 190 + (e.power || 0) * 28, w: 10, life: 0.5 });
    Effects.spawn('ring', { p: [e.px, e.py], r0: 14, r1: 175, w: 8, color: DRM_CORE_RGB, life: 0.32 });
    drmSparks(e.px, e.py, 20, { spread: 360, speed: 620 });
    if (drmK4()) {
      Kairos.wave(e.px, e.py, { amp: 26, r: 380, life: 0.34 });
      Kairos.debris('drmCube', e.px, e.py, 7, { speed: 640, size: 10, spread: 260, color: 0xe838ff, life: 1.1 });
    }
    Camera.shake(12, 0.3);
    Sound.sfx('drmCollapse', 0.95);
  },
  drmAbsorb(e, G) {
    const F = G.M.fighters[e.slot];
    drmTag(F.x, F.y - 245, 'ABSORVIDO!', DRM_CORE, 24);
    Effects.spawn('ring', { p: [e.px, e.py], r0: 66, r1: 8, w: 5.5, color: DRM_CORE_RGB, life: 0.22 });
    drmSparks(e.px, e.py, 12, { spread: 360, speed: 420, rgb: DRM_CORE_RGB });
    Sound.sfx('drmAbsorb', 0.9);
  },
  drmWarpOut(e) {
    Effects.spawn('drmWarpPortal', { x: e.px, y: e.py, w: 44, h: 126, life: 0.38 });
    drmSparks(e.px, e.py, 14, { spread: 360, speed: 440 });
    Sound.sfx('drmWarpOut', 0.8);
  },
  drmWarpIn(e) {
    Effects.spawn('drmWarpPortal', { x: e.px, y: e.py, w: 48, h: 132, life: 0.42 });
    Effects.spawn('ring', { p: [e.px, e.py], r0: 12, r1: 118, w: 6, color: DRM_MAG_RGB, life: 0.24 });
    drmSparks(e.px, e.py, 16, { spread: 360, speed: 520 });
    Sound.sfx('drmWarpIn', 0.85);
  },
  drmOrbLand(e) {
    Effects.spawn('drmFloorShock', { x: e.px, r1: 95, w: 5.5, life: 0.34 });
    drmSparks(e.px, -4, 9, { dir: -90, spread: 140, speed: 380 });
  },
});
