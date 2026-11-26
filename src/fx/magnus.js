// Magnus — efeitos de impacto, arcos ferromagnéticos, faíscas de aço, ondas polares, projéteis (PROJ.mgn*.draw),
// eventos de controle de Stage Props / estilhaços e tabelas de áudio (PROJ_SFX, MVFX_SFX, ELEMENT_SFX).
'use strict';

const mgnK4 = () => typeof Kairos !== 'undefined';
const MGN_MAG_ARR = [214, 77, 255], MGN_CRIM_ARR = [219, 43, 77], MGN_STEEL_ARR = [198, 210, 232];

if (mgnK4()) {
  Kairos.defineKind('mgnPlate', T => new T.BoxGeometry(1.0, 0.24, 0.52));
}

Object.assign(PROJ_SFX, {
  mgnIronBolt: 'mgnRail', mgnRailBolt: 'mgnRail', mgnSteelSpike: 'mgnSteel', mgnAirShard: 'mgnRail',
});

Object.assign(MVFX_SFX, {
  mgnSwipeFx: ['mgnPulse', 0.34], mgnGlintFx: ['mgnPull', 0.3], mgnCrushFx: ['mgnCrush', 0.6],
  mgnStepFx: ['mgnBoot', 0.26], mgnThrustFx: ['mgnSteel', 0.48], mgnUpFx: ['mgnVortex', 0.46],
  mgnBootFx: ['mgnBoot', 0.36], mgnSweepFx: ['mgnSteel', 0.38], mgnRailFx: ['mgnRail', 0.72],
  mgnSurgeFx: ['mgnCrush', 0.68], mgnPullFx: ['mgnPull', 0.78], mgnVortexFx: ['mgnVortex', 0.82],
  mgnShieldFx: ['mgnShield', 0.82], mgnAirBarrageFx: ['mgnRail', 0.66], mgnDiveFx: ['mgnCrush', 0.62],
  mgnQuakeFx: ['mgnPolarBurst', 0.76], mgnXCallFx: ['mgnXCall', 0.85], mgnXWaveFx: ['mgnPolarBurst', 0.9],
});

Object.assign(ELEMENT_SFX, {
  mgnPulse: 'mgnPulse', mgnSteel: 'mgnSteel', mgnCrush: 'mgnCrush',
  mgnPolarBurst: 'mgnPolarBurst', mgnBoot: 'mgnBoot', mgnXFinal: 'mgnXFinal',
});

function mgnInkFill(ctx, pts, fill, lw = 2.8) {
  mgnFill(ctx, pts, fill, MGN_INK, lw);
}

// Faíscas/estilhaços metálicos com rastro violeta-carmesim
FXD.mgnSparks = {
  layer: 'front', life: 0.62,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 10, g = e.grav !== undefined ? e.grav : 1450;
    const dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread || 140) * DEG;
    const rgb = e.rgb || MGN_MAG_RGB;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * spread, sp = (e.speed || 480) * (0.45 + rr() * 0.65);
      const sz = (e.size || 3.5) * (0.65 + rr() * 0.7);
      const vx = Math.cos(a) * sp, vy = Math.sin(a) * sp;
      const x = e.x + vx * age, y = e.y + vy * age + 0.5 * g * age * age;
      if (y > 2) continue;
      const cvy = vy + g * age, sv = Math.hypot(vx, cvy) || 1;
      const tail = Math.min(26, sv * 0.03) * (sz / 3.4);
      ctx.globalAlpha = Math.min(1, (e.life - age) / 0.2);
      ctx.strokeStyle = MGN_INK; ctx.lineWidth = sz * 1.45;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx / sv * tail, y - cvy / sv * tail); ctx.stroke();
      ctx.strokeStyle = `rgba(${rgb},0.96)`; ctx.lineWidth = sz * 0.9;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx / sv * tail, y - cvy / sv * tail); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      circle(ctx, x, y, sz * 0.42); ctx.fill();
    }
  },
};

// Arco sólido de corte ferromagnético
FXD.mgnArc = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 98, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -80) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 48) * DEG;
    const u = Ease.o(Math.min(1, k * 2.5));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.6 - k * 0.25));
    const W = (e.w || 16) * (1 - k * 0.45), inner = [], outer = [], spine = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.12));
      inner.push([x + Math.cos(a) * (R - w * 0.55) * f, y + Math.sin(a) * (R - w * 0.55)]);
      outer.push([x + Math.cos(a) * (R + w * 0.55) * f, y + Math.sin(a) * (R + w * 0.55)]);
      spine.push([x + Math.cos(a) * R * f, y + Math.sin(a) * R]);
    }
    ctx.globalAlpha = 1 - k * k;
    mgnInkFill(ctx, inner.concat(outer.slice().reverse()), `rgba(${e.rgb || MGN_MAG_RGB},0.88)`, 2.2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    poly(ctx, spine.slice(3)); ctx.stroke();
  },
};

// Anel polar no chão (choque ferromagnético)
FXD.mgnFloorRing = {
  layer: 'back', life: 0.46,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r0 || 16) + ((e.r1 || 145) - (e.r0 || 16)) * Ease.o(k);
    ctx.globalAlpha = (1 - k) * 0.92;
    ctx.translate(e.x, 3);
    ctx.scale(1, 0.22);
    ctx.lineWidth = (e.w || 8) * (1 - k * 0.45) + 3;
    ctx.strokeStyle = MGN_INK; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth = (e.w || 8) * (1 - k * 0.45);
    ctx.strokeStyle = `rgba(${e.rgb || MGN_MAG_RGB},0.95)`; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth *= 0.42;
    ctx.strokeStyle = '#ffffff'; circle(ctx, 0, 0, r); ctx.stroke();
  },
};

// Feixe de atração magnética entre Magnus e um Stage Prop puxado!
FXD.mgnTether = {
  layer: 'front', life: 0.36,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.save();
    ctx.globalAlpha = 1 - k * k;
    ctx.lineCap = 'round';
    const mx = lerp(e.x0, e.x1, 0.5), my = lerp(e.y0, e.y1, 0.5) - 24 * Math.sin(k * Math.PI);
    ctx.strokeStyle = MGN_INK; ctx.lineWidth = 9 * (1 - k * 0.5);
    ctx.beginPath(); ctx.moveTo(e.x0, e.y0); ctx.quadraticCurveTo(mx, my, e.x1, e.y1); ctx.stroke();
    ctx.strokeStyle = MGN_MAG; ctx.lineWidth = 5 * (1 - k * 0.5);
    ctx.beginPath(); ctx.moveTo(e.x0, e.y0); ctx.quadraticCurveTo(mx, my, e.x1, e.y1); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2 * (1 - k * 0.5);
    ctx.beginPath(); ctx.moveTo(e.x0, e.y0); ctx.quadraticCurveTo(mx, my, e.x1, e.y1); ctx.stroke();
    ctx.restore();
  },
};

// Onda de vórtice polar subindo (SU)
FXD.mgnVortexCol = {
  layer: 'front', life: 0.38,
  draw(ctx, e, age) {
    const k = age / e.life, u = Ease.o(Math.min(1, k * 1.8));
    ctx.save();
    ctx.globalAlpha = (1 - k) * 0.92;
    for (let i = 0; i < 4; i++) {
      const y = e.y - 35 - i * 48 - u * 95;
      const rw = (44 + i * 10) * (1 - k * 0.25);
      ctx.strokeStyle = MGN_INK; ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.ellipse(e.x, y, rw, rw * 0.28, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = i % 2 ? MGN_CRIMSON_HI : MGN_MAG_HI; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(e.x, y, rw, rw * 0.28, 0, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  },
};

// Campo de carga viva enquanto segura pesado (H, HF, HD)
FXD.mgnChargeField = {
  layer: 'back', life: 1.4,
  draw(ctx, e, age, env) {
    const F = env.M && env.M.fighters[e.slot];
    if (!F) return;
    const charging = F.st === 'attack' && F.chargeT > 0 && !F.chargeDone;
    if (!charging && e.endT === undefined) { e.endT = age; e.life = Math.min(e.life, age + 0.16); }
    const fade = e.endT === undefined ? Math.min(1, age / 0.08) : clamp(1 - (age - e.endT) / 0.16, 0, 1);
    if (fade < 0.02) return;
    const pct = clamp((F.chargeT || 38) / 38, 0, 1);
    const r = (56 + pct * 44) * fade;
    ctx.save();
    ctx.globalAlpha = fade * 0.9;
    mgnGlow(ctx, F.x, F.y - 98, r * 1.6, MGN_MAG_RGB, 0.35 + pct * 0.45);
    ctx.strokeStyle = MGN_INK; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.ellipse(F.x, -4, r, r * 0.24, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = pct > 0.7 ? MGN_CRIMSON_HI : MGN_MAG_HI; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.ellipse(F.x, -4, r, r * 0.24, 0, 0, TAU); ctx.stroke();
    // Placas de metal flutuando ao redor durante a carga
    for (let i = 0; i < 4; i++) {
      const a = env.time * 4.5 + i * Math.PI * 0.5;
      const px = F.x + Math.cos(a) * r * 0.95, py = F.y - 95 + Math.sin(a) * 28;
      mgnInkFill(ctx, [[px - 9, py - 4], [px + 9, py - 4], [px + 7, py + 4], [px - 7, py + 4]], MGN_STEEL_HI, 1.8);
    }
    ctx.restore();
  },
};

// Rótulo flutuante no mundo
FXD.mgnTag = {
  life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4.8;
    ctx.strokeStyle = MGN_INK;
    ctx.strokeText(e.text, x, y - Ease.o(k) * 26);
    ctx.fillStyle = e.color || MGN_MAG_HI;
    ctx.fillText(e.text, x, y - Ease.o(k) * 26);
  },
};

// ---------- desenhos dos projéteis ----------
PROJ.mgnIronBolt.draw = (ctx, P, x, y) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(P.face || 1, 1);
  mgnGlow(ctx, 0, 0, 32, MGN_MAG_RGB, 0.55);
  mgnInkFill(ctx, [[-28, -5], [8, -8], [32, 0], [8, 8], [-28, 5]], MGN_STEEL_HI, 2.2);
  mgnFill(ctx, [[-18, -2.5], [24, 0], [-18, 2.5]], MGN_MAG_HI, null);
  ctx.restore();
};

PROJ.mgnRailBolt.draw = (ctx, P, x, y) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(P.face || 1, 1);
  mgnGlow(ctx, 0, 0, 38, MGN_CRIM_RGB, 0.65);
  mgnInkFill(ctx, [[-34, -4], [14, -7], [38, 0], [14, 7], [-34, 4]], MGN_CRIMSON_HI, 2.2);
  mgnFill(ctx, [[-24, -2], [30, 0], [-24, 2]], '#ffffff', null);
  ctx.restore();
};

PROJ.mgnSteelSpike.draw = (ctx, P, x, y) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(P.face || 1, 1);
  mgnGlow(ctx, 4, 0, 44, MGN_MAG_RGB, 0.72);
  // Estaca perfurante longa de aço + anéis de railgun ao redor
  mgnInkFill(ctx, [[-42, -5], [-8, -11], [44, 0], [-8, 11], [-42, 5]], MGN_STEEL_HI, 2.6);
  mgnFill(ctx, [[-28, -3], [36, 0], [-28, 3]], MGN_MAG_HI, null);
  ctx.strokeStyle = MGN_CRIMSON_HI; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(-10, 0, 7, 18, 0, 0, TAU); ctx.stroke();
  ctx.restore();
};

PROJ.mgnAirShard.draw = (ctx, P, x, y) => {
  const ang = Math.atan2(P.vy || 1, P.vx || 1);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  mgnGlow(ctx, 0, 0, P.boost ? 28 : 20, P.boost ? MGN_MAG_RGB : MGN_CRIM_RGB, 0.6);
  mgnInkFill(ctx, [[-18, -4], [2, -7], [22, 0], [2, 7], [-18, 4]], MGN_STEEL_HI, 2.0);
  mgnFill(ctx, [[-10, -2], [16, 0], [-10, 2]], P.boost ? MGN_MAG_HI : '#ffffff', null);
  ctx.restore();
};

// ---------- ajudas e hitTypes ----------
const mgnSparks = (x, y, n, o = {}) => Effects.spawn('mgnSparks', Object.assign({ x, y, n, life: 0.62 }, o));
const mgnTag = (x, y, text, color, size = 22) => Effects.spawn('mgnTag', { p: [x, y], text, color, size, life: 0.9 });
const mgnHandOf = (F, view) => (view && view.S && view.S.sigil ? view.S.sigil.slice() : [F.x + F.face * 68, F.y - 108]);

function mgnHitCore(x, y, dir, dmg, s, big = 0, rgb = MGN_MAG_RGB) {
  Effects.spawn('impact', { p: [x, y], size: 36 * s, color: rgb, spikeColor: '247,212,255', spikes: 8 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 20)), dir);
  mgnSparks(x, y, Math.round(7 + s * 6), { dir: dir > 0 ? -35 : -145, spread: 130, speed: 480 * s, size: 3.4 + s * 0.8, rgb });
  if (big >= 2) {
    if (mgnK4()) {
      Kairos.impactFrame(2, { ink: [17, 12, 22], paper: [245, 210, 255] });
      Kairos.shot('slam', { dir });
      Kairos.wave(x, y, { amp: 22, r: 340, life: 0.32 });
    }
    Camera.shake(12, 0.28);
  }
}

Object.assign(FXP.hitTypes, {
  mgnPulse: (x, y, dir, big, dmg) => {
    mgnHitCore(x, y, dir, dmg, 0.88 + big * 0.2, big, MGN_MAG_RGB);
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 68, w: 3.5, color: MGN_MAG_RGB, life: 0.16 });
  },
  mgnSteel: (x, y, dir, big, dmg) => {
    mgnHitCore(x, y, dir, dmg, 1.05 + big * 0.24, big, MGN_STEEL_RGB);
    Effects.spawn('mgnArc', { p: [x - dir * 38, y + 6], r: 80, face: dir, a0: 70, a1: -62, w: 16, rgb: MGN_MAG_RGB, life: 0.2 });
  },
  mgnCrush: (x, y, dir, big, dmg) => {
    mgnHitCore(x, y, dir, dmg, 1.26 + big * 0.28, big, MGN_CRIM_RGB);
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 112 + big * 28, w: 5.5, color: MGN_MAG_RGB, life: 0.24 });
    if (mgnK4() && big) {
      Kairos.light(x, y, MGN_MAG_ARR, 290, 0.26, 0.6);
      Kairos.debris('mgnPlate', x, y, 4 + big, { speed: 540, size: 8.5, spread: 210, color: 0x9aa6bf, life: 1.0 });
    }
    if (big) Camera.shake(6 + big * 3, 0.24);
  },
  mgnPolarBurst: (x, y, dir, big, dmg) => {
    mgnHitCore(x, y, dir, dmg, 1.65, 2, MGN_MAG_RGB);
    Effects.spawn('mgnFloorRing', { x, r1: 245, w: 10, rgb: MGN_CRIM_RGB, life: 0.48 });
    Effects.spawn('ring', { p: [x, y], r0: 14, r1: 190, w: 8, color: MGN_MAG_RGB, life: 0.3 });
    mgnSparks(x, y, 20, { spread: 280, speed: 660, size: 4.4, rgb: MGN_CRIM_RGB });
    if (mgnK4()) {
      Kairos.impactFrame(3, { ink: [17, 12, 22], paper: [248, 212, 255] });
      Kairos.wave(x, y, { amp: 30, r: 420, life: 0.38 });
      Kairos.debris('mgnPlate', x, y, 8, { speed: 660, size: 9.5, spread: 240, color: 0xd64dff, life: 1.2 });
    }
    Camera.shake(15, 0.34);
  },
  mgnBoot: (x, y, dir, big, dmg) => {
    mgnHitCore(x, y, dir, dmg, 0.92 + big * 0.2, big, MGN_CRIM_RGB);
    Particles.burst(PT.DUST, x, y, 5, { dir: dir > 0 ? 0 : 180, spread: 90, speed: 220, size: 13, life: 0.38, alpha: 0.3, rgb: [130, 100, 145] });
  },
});

// ---------- efeitos de movimento e golpes ----------
Object.assign(FXP.moves, {
  'frame.magnus'(F, view) {
    if (!view || !view.S) return;
    if (F.st === 'attack' && F.chargeT === 1 && !F.chargeDone) {
      Effects.spawn('mgnChargeField', { slot: F.slot, mv: F.mv });
    }
    if (F.anim === 'intro' && (F.af === 62 || F.af === 90)) {
      Effects.spawn('ring', { p: [F.x, F.y - 108], r0: 12, r1: 120, w: 4, color: MGN_MAG_RGB, life: 0.24 });
      Sound.sfx('mgnPull', 0.55);
    }
  },
  'land.magnus'(F, view, e) {
    const v = e && e.v ? e.v : 650;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) Effects.spawn('mgnFloorRing', { x: F.x, r1: 86, w: 4.5, rgb: MGN_MAG_RGB, life: 0.32 });
  },
  'jump.magnus'(F) {
    Effects.spawn('mgnFloorRing', { x: F.x, r0: 10, r1: 68, w: 3.5, rgb: MGN_MAG_RGB, life: 0.22 });
  },
  'dash.magnus'(F) {
    mgnSparks(F.x - F.face * 18, F.y - 90, 6, { dir: F.face > 0 ? -160 : -20, spread: 45, speed: 340, size: 2.8, rgb: MGN_MAG_RGB });
  },

  mgnSwipeFx(F, view) {
    const c = view && view.S ? view.S.sh.slice() : [F.x, F.y - 110];
    Effects.spawn('mgnArc', { p: c, r: 96, face: F.face, a0: -76, a1: 38, w: 13, rgb: MGN_MAG_RGB, life: 0.18 });
  },
  mgnGlintFx(F, view) {
    const p = mgnHandOf(F, view);
    Effects.spawn('ring', { p, r0: 36, r1: 4, w: 3.2, color: MGN_MAG_RGB, life: 0.16 });
    if (view && view.extra) view.extra.pulse = 1;
  },
  mgnCrushFx(F, view) {
    const c = view && view.S ? view.S.sh.slice() : [F.x, F.y - 110];
    const big = F.chargeLv === 2 ? 1.35 : 1;
    Effects.spawn('mgnArc', { p: c, r: 112 * big, face: F.face, a0: -120, a1: 42, w: 20 * big, rgb: MGN_CRIM_RGB, life: 0.24 });
    mgnSparks(c[0] + F.face * 72, c[1], F.chargeLv === 2 ? 16 : 9, { speed: 460 * big, spread: 160, rgb: MGN_MAG_RGB });
  },
  mgnStepFx(F) {
    Particles.burst(PT.DUST, F.x - F.face * 20, -4, 4, { dir: F.face > 0 ? 180 : 0, spread: 45, speed: 220, size: 12, life: 0.36, alpha: 0.3, rgb: [140, 110, 155] });
    Decals.skid(F.x, 38, F.face);
  },
  mgnThrustFx(F, view) {
    const p = mgnHandOf(F, view), big = F.chargeLv === 2 ? 1.35 : 1;
    mgnSparks(p[0], p[1], F.chargeLv === 2 ? 14 : 8, { dir: F.face > 0 ? -10 : -170, spread: 50, speed: 520 * big, rgb: MGN_MAG_RGB });
    Effects.spawn('speedlines', { dir: F.face, life: 0.18 * big, n: F.chargeLv === 2 ? 14 : 7, alpha: 0.34 });
  },
  mgnUpFx(F, view) {
    const c = view && view.S ? view.S.hip.slice() : [F.x, F.y - 84];
    Effects.spawn('mgnArc', { p: c, r: 114, face: F.face, a0: 66, a1: -96, w: 17, rgb: MGN_MAG_RGB, life: 0.22 });
  },
  mgnBootFx(F, view) {
    const f = view && view.S && view.S.fF ? view.S.fF : [F.x + F.face * 60, F.y - 40];
    mgnSparks(f[0], f[1], 5, { dir: F.face > 0 ? -25 : -155, spread: 60, speed: 320, size: 2.8, rgb: MGN_CRIM_RGB });
  },
  mgnSweepFx(F) {
    mgnSparks(F.x + F.face * 74, -6, 8, { dir: F.face > 0 ? -30 : -150, spread: 70, speed: 380, rgb: MGN_MAG_RGB });
    Decals.skid(F.x + F.face * 30, 50, F.face);
  },
  mgnRailFx(F, view) {
    const p = mgnHandOf(F, view);
    Effects.spawn('ring', { p, r0: 8, r1: 82, w: 4.5, color: MGN_CRIM_RGB, life: 0.2 });
    mgnSparks(p[0], p[1], 10, { dir: F.face > 0 ? 0 : 180, spread: 48, speed: 580, rgb: MGN_MAG_RGB });
    if (view && view.extra) view.extra.recoil();
  },
  mgnSurgeFx(F, view) {
    const p = mgnHandOf(F, view);
    Effects.spawn('mgnArc', { p: [F.x + F.face * 24, F.y - 98], r: 118, face: F.face, a0: -60, a1: 54, w: 22, rgb: MGN_CRIM_RGB, life: 0.26 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.22, n: 12, alpha: 0.36 });
    mgnSparks(p[0], p[1], 12, { dir: F.face > 0 ? -15 : -165, spread: 75, speed: 520, rgb: MGN_MAG_RGB });
  },
  mgnPullFx(F, view) {
    Effects.spawn('ring', { p: [F.x + F.face * 44, F.y - 102], r0: 185, r1: 14, w: 5.5, color: MGN_MAG_RGB, life: 0.28 });
    mgnSparks(F.x + F.face * 70, F.y - 90, 12, { dir: F.face > 0 ? 180 : 0, spread: 90, speed: 420, rgb: MGN_STEEL_RGB });
    if (view && view.extra) view.extra.recoil();
  },
  mgnVortexFx(F) {
    Effects.spawn('mgnVortexCol', { x: F.x + F.face * 18, y: F.y, life: 0.38 });
    Effects.spawn('mgnFloorRing', { x: F.x, r1: 145, w: 7, rgb: MGN_MAG_RGB, life: 0.36 });
  },
  mgnShieldFx(F, view) {
    Effects.spawn('ring', { p: [F.x, F.y - 102], r0: 24, r1: 138, w: 6, color: MGN_MAG_RGB, life: 0.28 });
    if (view && view.extra) view.extra.recoil();
  },
  mgnAirBarrageFx(F, view) {
    const p = mgnHandOf(F, view);
    Effects.spawn('ring', { p, r0: 8, r1: 68, w: 4, color: MGN_MAG_RGB, life: 0.18 });
    mgnSparks(p[0], p[1], 8, { dir: F.face > 0 ? 38 : 142, spread: 60, speed: 460, rgb: MGN_STEEL_RGB });
  },
  mgnDiveFx(F, view) {
    const p = mgnHandOf(F, view);
    mgnSparks(p[0], p[1], 10, { dir: -90, spread: 75, speed: 380, rgb: MGN_CRIM_RGB });
  },
  mgnQuakeFx(F, view, e) {
    const r = e && e.o && e.o.r ? e.o.r : 100;
    const x = F.x + F.face * 42;
    Effects.spawn('mgnFloorRing', { x, r1: r * 1.85, w: 8, rgb: MGN_MAG_RGB, life: 0.44 });
    mgnSparks(x, -6, 16, { dir: -90, spread: 150, speed: 540, rgb: MGN_CRIM_RGB });
    Decals.crack(x, 58, 5, 2);
    if (mgnK4()) Kairos.wave(x, -8, { amp: 16, r: 240, life: 0.28 });
    Camera.shake(8, 0.22);
    void view;
  },
  mgnXCallFx(F, view) {
    const h = view && view.S ? view.S.head : [F.x, F.y - 150];
    Effects.spawn('ring', { p: h, r0: 175, r1: 12, w: 6, color: MGN_MAG_RGB, life: 0.3 });
    mgnSparks(F.x, F.y - 102, 18, { spread: 360, speed: 420, rgb: MGN_CRIM_RGB });
    if (view && view.extra) view.extra.recoil();
  },
  mgnXWaveFx(F) {
    Effects.spawn('mgnArc', { p: [F.x + F.face * 38, F.y - 104], r: 160, face: F.face, a0: -78, a1: 72, w: 28, rgb: MGN_MAG_RGB, life: 0.32 });
    Effects.spawn('mgnFloorRing', { x: F.x + F.face * 120, r1: 220, w: 9, rgb: MGN_CRIM_RGB, life: 0.42 });
  },
});

// ---------- eventos da simulação ----------
Object.assign(FXP.events, {
  mgnShardGain(e, G) {
    const F = G.M.fighters[e.slot];
    if (!F) return;
    Effects.spawn('ring', { p: [F.x, F.y - 108], r0: 76, r1: 18, w: 3.5, color: MGN_MAG_RGB, life: 0.22 });
    mgnSparks(F.x, F.y - 108, 7, { spread: 360, speed: 290, rgb: MGN_STEEL_RGB });
  },
  mgnPropPull(e, G) {
    const F = G.M.fighters[e.slot];
    if (!F) return;
    Effects.spawn('mgnTether', { x0: F.x + F.face * 32, y0: F.y - 114, x1: e.px, y1: e.py, life: 0.38 });
    mgnTag(e.px, e.py - 34, e.metal ? 'METAL ATRAÍDO!' : 'LEVITADO!', e.metal ? MGN_MAG_HI : '#ffb8d0', 20);
    Sound.sfx('mgnPull', 0.85);
  },
  mgnPropLaunch(e) {
    Effects.spawn('ring', { p: [e.px, e.py], r0: 12, r1: 92, w: 5, color: MGN_CRIM_RGB, life: 0.24 });
    mgnSparks(e.px, e.py, 12, { spread: 240, speed: 520, rgb: MGN_MAG_RGB });
    Sound.sfx('mgnRail', 0.92);
  },
  mgnRipMetal(e, G) {
    const F = G.M.fighters[e.slot];
    if (!F) return;
    Effects.spawn('mgnFloorRing', { x: F.x, r1: 120, w: 6, rgb: MGN_STEEL_RGB, life: 0.34 });
    if (e.added > 0) mgnTag(F.x, F.y - 230, `+${e.added} AÇO`, MGN_STEEL_HI, 21);
  },
  mgnShieldOn(e, G) {
    const F = G.M.fighters[e.slot];
    if (!F) return;
    Effects.spawn('ring', { p: [F.x, F.y - 102], r0: 20, r1: 130, w: 5.5, color: MGN_MAG_RGB, life: 0.26 });
  },
  mgnShieldAbsorb(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('ring', { p: [e.px, e.py], r0: 12, r1: 124, w: 6, color: MGN_CRIM_RGB, life: 0.24 });
    mgnSparks(e.px, e.py, 12, { spread: 360, speed: 460, rgb: MGN_MAG_RGB });
    if (F) mgnTag(F.x, F.y - 236, e.proj ? 'REFLETIDO! +1 AÇO' : 'ABSORVIDO! +1 AÇO', MGN_MAG_HI, 22);
    Sound.sfx('mgnShieldAbsorb', 0.92);
  },
  mgnShieldEnd(e, G) {
    const F = G.M.fighters[e.slot];
    if (!F) return;
    Effects.spawn('ring', { p: [F.x, F.y - 102], r0: 105, r1: 20, w: 3.5, color: MGN_MAG_RGB, life: 0.2 });
  },
  mgnPolaritySurge(e, G) {
    const F = G.M.fighters[e.slot];
    if (!F) return;
    if (e.lv === 2) {
      mgnTag(F.x, F.y - 242, 'POLARIDADE MÁXIMA!', MGN_MAG_HI, 23);
      Effects.spawn('mgnFloorRing', { x: F.x + F.face * 54, r1: 190, w: 8, rgb: MGN_CRIM_RGB, life: 0.4 });
      if (mgnK4()) Kairos.wave(F.x + F.face * 54, F.y - 90, { amp: 24, r: 360, life: 0.36 });
      Sound.sfx('mgnPolarBurst', 0.82);
      Camera.shake(9, 0.24);
    } else {
      mgnSparks(F.x + F.face * 58, F.y - 96, 10, { spread: 160, speed: 420, rgb: MGN_MAG_RGB });
      Sound.sfx('mgnCrush', 0.62);
    }
  },
  mgnShardLand(e) {
    mgnSparks(e.px, -4, 7, { dir: -90, spread: 130, speed: 340, size: 3.0, rgb: e.boost ? MGN_MAG_RGB : MGN_STEEL_RGB });
  },
});
