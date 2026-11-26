// The Ember Crucible — Vitra, a Sopradora de Vidro: base visual de vitral debruado a chumbo (#151722) e latão (#d4a84f),
// impactos, estilhaço dourado de Âmbar, normais e eventos da mecânica Sopro & Estilhaço.
'use strict';

const vtrK4 = () => typeof Kairos !== 'undefined';
const VTR_FX_HEX = ['#eef8ff', '#e63b60', '#3a88f5', '#ffad33'];
const VTR_FX_HI = ['#ffffff', '#ff9db0', '#9ecaff', '#ffe599'];
const VTR_FX_RGB = ['220,240,255', '230,59,96', '58,136,245', '255,173,51'];
const VTR_K4_HEX = [0xeef8ff, 0xe63b60, 0x3a88f5, 0xffad33];
const VTR_LEAD = '#151722', VTR_BRASS = '#d4a84f', VTR_BRASS_HI = '#ffe69e';

const vtrViewOf = slot => (typeof G !== 'undefined' && G && G.views ? G.views[slot] : null);
const vtrFoeOfF = F => (typeof G !== 'undefined' && G && G.M ? G.M.fighters[1 - F.slot] : null);
const vtrFoePos = F => {
  const O = vtrFoeOfF(F);
  return O ? [O.x, O.y - 102] : [F.x + F.face * 115, F.y - 102];
};
const vtrInMv = (env, e, id) => {
  const F = env && env.M && env.M.fighters ? env.M.fighters[e.slot] : null;
  return !!(F && F.st === 'attack' && F.mv === id);
};
function vtrFadeOut(e, age, env, id, tail = 0.2) {
  if (e.endT === undefined && !vtrInMv(env, e, id)) {
    e.endT = age;
    e.life = Math.min(e.life, age + tail);
  }
  return e.endT === undefined ? 1 : clamp(1 - (age - e.endT) / tail, 0, 1);
}

// Painel de vitral com caixilho grosso de chumbo (#151722) + reflexo interno de vidro
function vtrLeadPoly(ctx, pts, fill, leadW = 3.2, glint = true) {
  poly(ctx, pts);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (glint && pts.length >= 3) {
    ctx.save();
    ctx.clip();
    const p0 = pts[0], p2 = pts[Math.min(pts.length - 1, 2)];
    ctx.strokeStyle = 'rgba(255,255,255,0.42)';
    ctx.lineWidth = Math.max(2, leadW * 0.9);
    poly(ctx, [[lerp(p0[0], p2[0], 0.16), lerp(p0[1], p2[1], 0.16) - 6], [lerp(p0[0], p2[0], 0.82), lerp(p0[1], p2[1], 0.82) + 6]]);
    ctx.stroke();
    ctx.restore();
  }
  ctx.lineJoin = 'round';
  ctx.strokeStyle = VTR_LEAD;
  ctx.lineWidth = leadW;
  poly(ctx, pts);
  ctx.closePath();
  ctx.stroke();
}

function vtrSolder(ctx, x, y, r = 2.6) {
  ctx.fillStyle = VTR_BRASS_HI;
  circle(ctx, x, y, r);
  ctx.fill();
  ctx.strokeStyle = VTR_LEAD;
  ctx.lineWidth = 1.1;
  circle(ctx, x, y, r);
  ctx.stroke();
}

if (vtrK4()) {
  Kairos.defineKind('vtrPane', T => {
    const s = new T.Shape();
    s.moveTo(0, 0.88);
    s.lineTo(0.62, 0.1);
    s.lineTo(0, -0.88);
    s.lineTo(-0.62, -0.1);
    s.closePath();
    return new T.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false });
  });
}

Object.assign(PROJ_SFX, { vtrBubble: 'vtrBubble', vtrGrandOrb: 'vtrGrandOrb', vtrRain: 'vtrShatter', vtrShard: 'vtrAmber' });
Object.assign(MVFX_SFX, {
  vtrTipArcFx: ['vtrTing', 0.24], vtrGatherGlowFx: ['vtrBlow', 0.28], vtrHotRibbonFx: ['vtrShatter', 0.45],
  vtrThrustFx: ['vtrTing', 0.35], vtrUpArcFx: ['vtrTing', 0.35], vtrKickGlintFx: ['vtrTing', 0.28],
  vtrLowSweepFx: ['vtrTing', 0.3], vtrInhaleFx: ['vtrBlow', 0.3], vtrBlowPuffFx: ['vtrBlow', 0.65],
  vtrFloorShatterFx: ['vtrShatter', 0.55], vtrLassoFx: ['vtrBlow', 0.5], vtrPrismSpinFx: ['vtrTing', 0.35],
});
Object.assign(ELEMENT_SFX, {
  vtrTingHit: 'vtrTing', vtrGlassHeavy: 'vtrShatter', vtrGlassWarm: 'vtrBlow',
  vtrRubyHit: 'vtrRuby', vtrCobaltHit: 'vtrCobalt', vtrAmberHit: 'vtrAmber',
  vtrBubbleHit: 'vtrBubble', vtrRoseHit: 'vtrRose', vtrXHit: 'vtrXBreak',
  vtrChargeLanceHit: 'vtrChargeImpact', vtrChargeBellHit: 'vtrChargeImpact',
});

// ---------- fragmentos emoldurados de vitral e arcos ----------
FXD.vtrShards = {
  layer: 'front', life: 0.64,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 8, g = e.grav !== undefined ? e.grav : 1120;
    const dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread || 150) * DEG;
    const k = age / e.life;
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * spread, sp = (e.speed || 400) * (0.4 + rr() * 0.65);
      const sz = (e.size || 8.5) * (0.68 + rr() * 0.62) * (1 - k * 0.32);
      const x = e.x + Math.cos(a) * sp * age, y = e.y + Math.sin(a) * sp * age + 0.5 * g * age * age;
      if (y > 2) continue;
      const spin = rr() * TAU + age * (9 + (i % 3) * 4);
      const cIdx = e.color ? e.color : ((i % 3) + 1);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(spin);
      ctx.globalAlpha = (1 - k * k) * 0.94;
      poly(ctx, [[0, -sz * 1.25], [sz * 0.82, 0.05 * sz], [0, sz * 1.15], [-sz * 0.82, -sz * 0.12]]);
      ctx.closePath();
      ctx.fillStyle = VTR_FX_HEX[cIdx];
      ctx.fill();
      ctx.strokeStyle = VTR_LEAD;
      ctx.lineWidth = 2.0;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      circle(ctx, -sz * 0.16, -sz * 0.3, sz * 0.22);
      ctx.fill();
      ctx.restore();
    }
  },
};

// Arco segmentado em gomos de vitral com nervuras de chumbo
FXD.vtrArc = {
  layer: 'front', life: 0.24,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 98, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -65) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 55) * DEG;
    const u = Ease.o(Math.min(1, k * 2.4)), end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.65 - k * 0.22));
    const W = (e.w || 16) * (1 - k * 0.4), segs = 6;
    ctx.save();
    ctx.globalAlpha = (1 - k * k) * 0.92;
    ctx.lineJoin = 'round';
    for (let s = 0; s < segs; s++) {
      const v0 = s / segs, v1 = (s + 1) / segs;
      const aa = lerp(start, end, v0), ab = lerp(start, end, v1);
      const wa = W * Math.sin(Math.PI * Math.min(1, v0 * 1.08 + 0.06));
      const wb = W * Math.sin(Math.PI * Math.min(1, v1 * 1.08 - 0.04));
      const pts = [
        [x + Math.cos(aa) * (R - wa / 2) * f, y + Math.sin(aa) * (R - wa / 2)],
        [x + Math.cos(aa) * (R + wa / 2) * f, y + Math.sin(aa) * (R + wa / 2)],
        [x + Math.cos(ab) * (R + wb / 2) * f, y + Math.sin(ab) * (R + wb / 2)],
        [x + Math.cos(ab) * (R - wb / 2) * f, y + Math.sin(ab) * (R - wb / 2)],
      ];
      const ci = e.color ? e.color : ((s % 3) + 1);
      poly(ctx, pts);
      ctx.closePath();
      ctx.fillStyle = `rgba(${VTR_FX_RGB[ci]},0.78)`;
      ctx.fill();
      ctx.strokeStyle = VTR_LEAD;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
    ctx.restore();
  },
};

// Halo rápido de rosácea para impactos, entrada e vitória
FXD.vtrRoseHalo = {
  layer: 'front', life: 0.44,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    const R = (e.r || 150) * (0.38 + 0.68 * Ease.o(Math.min(1, k * 2.2)));
    const petals = 12, rot0 = age * 2.4;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot0);
    ctx.globalAlpha = (1 - k * k) * 0.92;
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * TAU, da = TAU / petals * 0.46, cIdx = (i % 3) + 1;
      vtrLeadPoly(ctx, [
        [Math.cos(a - da) * R * 0.26, Math.sin(a - da) * R * 0.26],
        [Math.cos(a - da * 0.58) * R * 0.8, Math.sin(a - da * 0.58) * R * 0.8],
        [Math.cos(a) * R, Math.sin(a) * R],
        [Math.cos(a + da * 0.58) * R * 0.8, Math.sin(a + da * 0.58) * R * 0.8],
        [Math.cos(a + da) * R * 0.26, Math.sin(a + da) * R * 0.26],
      ], `rgba(${VTR_FX_RGB[cIdx]},0.74)`, 2.2, false);
    }
    ctx.strokeStyle = VTR_BRASS_HI;
    ctx.lineWidth = 2.6;
    circle(ctx, 0, 0, R * 0.28);
    ctx.stroke();
    ctx.restore();
  },
};

// Fio incandescente do Laço de Vidro Mole (HB)
FXD.vtrLassoLine = {
  layer: 'front', life: 0.36,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1;
    const x0 = e.x, y0 = e.y, x1 = x0 + f * (e.len || 205) * Math.sin(Math.PI * Math.min(1, k * 1.38));
    const ym = y0 - 28 * Math.sin(k * 9);
    ctx.save();
    ctx.globalAlpha = 1 - k * 0.9;
    ctx.lineCap = 'round';
    ctx.strokeStyle = VTR_LEAD; ctx.lineWidth = 8.5;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, ym, x1, y0 + 8); ctx.stroke();
    ctx.strokeStyle = '#ff8a24'; ctx.lineWidth = 5.2; ctx.stroke();
    ctx.strokeStyle = '#fff5c2'; ctx.lineWidth = 2.0; ctx.stroke();
    vtrLeadPoly(ctx, [[x1 - 7, y0 + 8], [x1, y0 - 4], [x1 + 10 * f, y0 + 8], [x1, y0 + 20]], '#ffad33', 2.2, false);
    ctx.restore();
  },
};

FXD.vtrTag = {
  life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.save();
    ctx.globalAlpha = k > 0.68 ? (1 - k) / 0.32 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#10121a';
    ctx.strokeText(e.text, x, y - k * 24);
    ctx.fillStyle = e.color || '#eef8ff';
    ctx.fillText(e.text, x, y - k * 24);
    ctx.restore();
  },
};

const vtrShards = (x, y, n, o = {}) => Effects.spawn('vtrShards', Object.assign({ x, y, n, life: 0.6 }, o));
const vtrTipOf = (F, view) => (view && view.S && view.S.tip ? view.S.tip.slice() : [F.x + F.face * 95, F.y - 125]);
const vtrMouthOf = (F, view) => (view && view.S && view.S.head ? [view.S.head[0] + F.face * 12, view.S.head[1] + 4] : [F.x + F.face * 12, F.y - 150]);
const vtrTag = (x, y, text, color, size = 22) => Effects.spawn('vtrTag', { p: [x, y], text, color, size, life: 0.9 });

// ---------- impactos ----------
function vtrHitCore(x, y, dir, dmg, s, big = 0, cIdx = 0) {
  const rgb = VTR_FX_RGB[cIdx];
  Effects.spawn('impact', { p: [x, y], size: 34 * s, color: rgb, spikeColor: '255,255,255', spikes: 7 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 22)), dir);
  vtrShards(x, y, Math.round(4 + s * 4), { color: cIdx, dir: dir > 0 ? -35 : -145, spread: 125, speed: 420 * s, size: 6 + s });
  if (big >= 2) {
    if (vtrK4()) {
      Kairos.impactFrame(2, { ink: [16, 18, 26], paper: [238, 248, 255] });
      Kairos.shot('slam', { dir });
      Kairos.wave(x, y, { amp: 20, r: 310, life: 0.3 });
    }
    Camera.shake(11, 0.3);
  }
}

Object.assign(FXP.hitTypes, {
  vtrTingHit: (x, y, dir, big, dmg) => {
    vtrHitCore(x, y, dir, dmg, 0.88 + big * 0.2, big, 0);
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 54, w: 2.6, color: '220,240,255', life: 0.15 });
  },
  vtrGlassHeavy: (x, y, dir, big, dmg) => {
    vtrHitCore(x, y, dir, dmg, 1.22 + big * 0.28, big, 0);
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 98 + big * 26, w: 4.2, color: '140,210,255', life: 0.22 });
    if (vtrK4() && big) {
      Kairos.debris('vtrPane', x, y, 5 + big, { speed: 540, size: 8.5, spread: 220, colors: [0xe63b60, 0x3a88f5, 0xffad33], life: 1.0 });
    }
    if (big) Camera.shake(5 + big * 3, 0.2);
  },
  vtrGlassWarm: (x, y, dir, big, dmg) => {
    vtrHitCore(x, y, dir, dmg, 0.98 + big * 0.2, big, 3);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 72, w: 3.2, color: '255,173,51', life: 0.19 });
  },
  vtrRubyHit: (x, y, dir, big, dmg) => {
    vtrHitCore(x, y, dir, dmg, 1.22 + big * 0.25, big, 1);
    Particles.burst(PT.STREAK, x, y, 10, { spread: 240, speed: 450, size: 3, life: 0.28, drag: 2, alpha: 0.95, rgb: [230, 59, 96] });
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 108, w: 4.5, color: '230,59,96', life: 0.22 });
    if (vtrK4()) Kairos.light(x, y, [230, 59, 96], 260, 0.25, 0.68);
  },
  vtrCobaltHit: (x, y, dir, big, dmg) => {
    vtrHitCore(x, y, dir, dmg, 1.22 + big * 0.25, big, 2);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 122, w: 5, color: '58,136,245', life: 0.26 });
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 84, w: 2.5, color: '255,255,255', life: 0.2 });
    if (vtrK4()) { Kairos.wave(x, y, { amp: 14, r: 250, life: 0.24 }); Kairos.light(x, y, [58, 136, 245], 260, 0.25, 0.68); }
  },
  vtrAmberHit: (x, y, dir, big, dmg) => {
    vtrHitCore(x, y, dir, dmg, 1.18 + big * 0.25, big, 3);
    Particles.burst(PT.STREAK, x, y, 9, { spread: 360, speed: 430, size: 2.8, life: 0.3, drag: 2, alpha: 0.95, rgb: [255, 200, 80] });
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 98, w: 4.2, color: '255,173,51', life: 0.22 });
  },
  vtrBubbleHit: (x, y, dir, big, dmg) => {
    vtrHitCore(x, y, dir, dmg, 1.02, big, 0);
    Effects.spawn('ring', { p: [x, y], r0: 14, r1: 92, w: 3.6, color: '180,225,255', life: 0.22 });
  },
  vtrRoseHit: (x, y, dir, big, dmg) => {
    vtrHitCore(x, y, dir, dmg, 1.38, Math.max(1, big), 0);
    Effects.spawn('vtrRoseHalo', { p: [x, y], r: 132, life: 0.36 });
    if (vtrK4()) {
      Kairos.chroma(0.24, 0.16);
      Kairos.debris('vtrPane', x, y, 8, { speed: 600, size: 9.5, spread: 360, colors: [0xe63b60, 0x3a88f5, 0xffad33], life: 1.1 });
    }
  },
  vtrChargeLanceHit: (x, y, dir, big, dmg) => {
    vtrHitCore(x, y, dir, dmg, 1.65, 2, 0);
    Effects.spawn('vtrRoseHalo', { p: [x, y], r: 165, life: 0.42 });
    vtrShards(x, y, 18, { dir: dir > 0 ? -15 : -165, spread: 135, speed: 660, size: 9.5 });
    if (vtrK4()) {
      Kairos.chroma(0.32, 0.22);
      Kairos.light(x, y, [255, 224, 150], 340, 0.34, 0.85);
      Kairos.debris('vtrPane', x, y, 12, { speed: 720, size: 10.5, spread: 240, colors: [0xe63b60, 0x3a88f5, 0xffad33], life: 1.25 });
    }
  },
  vtrChargeBellHit: (x, y, dir, big, dmg) => {
    vtrHitCore(x, y, dir, dmg, 1.65, 2, 3);
    Effects.spawn('vtrRoseHalo', { p: [x, y], r: 175, life: 0.44 });
    vtrShards(x, y, 20, { dir: -90, spread: 190, speed: 620, size: 9.5 });
    Decals.crack(x, 65, 7, 2.2);
    if (vtrK4()) {
      Kairos.chroma(0.32, 0.22);
      Kairos.light(x, y, [255, 195, 110], 360, 0.36, 0.85);
      Kairos.debris('vtrPane', x, y, 12, { speed: 680, size: 10.5, spread: 320, colors: [0xe63b60, 0x3a88f5, 0xffad33], life: 1.25 });
    }
  },
});

// Projétil de estilhaço dourado da passiva Âmbar
PROJ.vtrShard.draw = (ctx, P, x, y) => {
  const ang = Math.atan2(P.vy || 0, P.vx || 1);
  vtrGlow(ctx, [x, y], 30, 0.7, VTR_FX_RGB[3]);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  vtrLeadPoly(ctx, [[22, 0], [-2, -9.5], [-18, 0], [-2, 9.5]], '#ffad33', 2.2, false);
  ctx.fillStyle = '#ffffff';
  poly(ctx, [[16, 0], [0, -4], [-9, 0]]);
  ctx.closePath();
  ctx.fill();
  vtrSolder(ctx, -2, 0, 2.2);
  ctx.restore();
};

// ---------- efeitos de normais e locomoção ----------
Object.assign(FXP.moves, {
  'frame.vitra'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra, t = ex ? ex.t : 0;
    if (F.vtrAmp && F.vtrAmp.length >= 3 && t % 16 === 0) {
      const tip = vtrTipOf(F, view);
      Particles.burst(PT.STREAK, tip[0], tip[1], 2, { spread: 360, speed: 160, size: 2, life: 0.24, alpha: 0.85, rgb: [255, 224, 150] });
    }
    if (F.st === 'attack' && F.chargeT === 1 && !F.chargeDone) {
      Sound.sfx('vtrCharge', 0.85);
    }
    if (F.anim === 'intro' && F.af === 22) {
      const tip = vtrTipOf(F, view);
      Effects.spawn('vtrRoseHalo', { p: tip, r: 88, life: 0.42 });
    }
    if (F.anim === 'victory' && F.af === 32) {
      const tip = vtrTipOf(F, view);
      Effects.spawn('vtrRoseHalo', { p: tip, r: 140, life: 0.56 });
    }
  },
  'land.vitra'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
  },
  'jump.vitra'(F) {
    Effects.spawn('ring', { p: [F.x, -4], r0: 8, r1: 48, w: 2.5, squash: 0.25, color: '140,210,255', life: 0.24 });
  },
  'dash.vitra'(F) {
    Particles.burst(PT.STREAK, F.x - F.face * 18, F.y - 90, 4, { dir: F.face > 0 ? 180 : 0, spread: 40, speed: 320, size: 2.2, life: 0.22, rgb: [140, 210, 255] });
  },

  vtrTipArcFx(F, view) {
    Effects.spawn('vtrArc', { p: view.S.sh.slice(), r: 96, face: F.face, a0: -52, a1: 36, w: 12, color: vtrNextColor(F), life: 0.17 });
  },
  vtrGatherGlowFx(F, view) {
    const tip = vtrTipOf(F, view);
    Effects.spawn('ring', { p: tip, r0: 36, r1: 6, w: 3.2, color: VTR_FX_RGB[vtrNextColor(F)], life: 0.16 });
  },
  vtrHotRibbonFx(F, view) {
    Effects.spawn('vtrArc', { p: view.S.sh.slice(), r: 124, face: F.face, a0: -88, a1: 58, w: 20, color: vtrNextColor(F), life: 0.24 });
  },
  vtrThrustFx(F, view) {
    const tip = vtrTipOf(F, view);
    Particles.burst(PT.STREAK, tip[0], tip[1], 7, { dir: F.face > 0 ? 0 : 180, spread: 26, speed: 480, size: 2.5, life: 0.22, rgb: [190, 235, 255] });
  },
  vtrUpArcFx(F, view) {
    Effects.spawn('vtrArc', { p: view.S.hip.slice(), r: 126, face: F.face, a0: 72, a1: -96, w: 18, color: vtrNextColor(F), life: 0.23 });
  },
  vtrKickGlintFx(F, view) {
    Effects.spawn('vtrArc', { p: view.S.hip.slice(), r: 94, face: F.face, a0: 56, a1: -56, w: 13, color: 0, life: 0.17 });
  },
  vtrLowSweepFx(F) {
    Effects.spawn('vtrArc', { p: [F.x, -34], r: 108, face: F.face, a0: 166, a1: 10, w: 14, color: vtrNextColor(F), life: 0.2 });
  },
  vtrInhaleFx(F, view) {
    const m = vtrMouthOf(F, view);
    Effects.spawn('ring', { p: m, r0: 42, r1: 4, w: 2.6, color: '220,240,255', life: 0.18 });
  },
  vtrBlowPuffFx(F, view) {
    const tip = vtrTipOf(F, view);
    Effects.spawn('ring', { p: tip, r0: 6, r1: 52, w: 3.8, color: VTR_FX_RGB[vtrNextColor(F)], life: 0.19 });
  },
  vtrFloorShatterFx(F) {
    const x = F.x + F.face * 74, cIdx = F.vtrUsed || 0;
    vtrShards(x, -8, 11, { color: cIdx, dir: -90, spread: 155, speed: 450, size: 7.5 });
    Decals.crack(x, 44, 5, 1.8);
    Camera.shake(6, 0.18);
  },
  vtrLassoFx(F, view) {
    const tip = vtrTipOf(F, view);
    Effects.spawn('vtrLassoLine', { x: tip[0], y: tip[1], face: F.face, len: 190, life: 0.34 });
  },
  vtrPrismSpinFx(F) {
    Effects.spawn('vtrArc', { p: [F.x, F.y - 95], r: 112, face: F.face, a0: -152, a1: 62, w: 16, color: 2, life: 0.22 });
  },
});

// ---------- eventos da simulação ----------
const VTR_AMP_NAME = ['', 'RUBI', 'COBALTO', 'ÂMBAR'];
Object.assign(FXP.events, {
  vtrBlow(e, G) {
    const F = G.M.fighters[e.slot], c = e.color || 1;
    vtrTag(F.x, F.y - 235, e.count >= 3 ? 'VITRAL COMPLETO' : VTR_AMP_NAME[c], VTR_FX_HI[c], e.count >= 3 ? 25 : 21);
    Effects.spawn('ring', { p: [F.x, F.y - 135], r0: 10, r1: 88, w: 3.5, color: VTR_FX_RGB[c], life: 0.26 });
    Sound.sfx('vtrBlow', 0.85, { pitch: 0.92 + c * 0.08 });
  },
  vtrShatterDef(e, G) {
    const F = G.M.fighters[e.slot], c = e.color || 1;
    vtrTag(F.x, F.y - 245, '+' + e.heal + ' VIDRO', VTR_FX_HI[c], 22);
    vtrShards(F.x, F.y - 115, 11, { color: c, spread: 360, speed: 420, size: 7.5 });
    Effects.spawn('ring', { p: [F.x, F.y - 115], r0: 16, r1: 120, w: 4.5, color: VTR_FX_RGB[c], life: 0.28 });
    if (vtrK4()) Kairos.debris('vtrPane', F.x, F.y - 115, 4, { speed: 460, size: 7.5, spread: 360, color: VTR_K4_HEX[c], life: 0.9 });
    Sound.sfx('vtrShatter', 0.9, { pitch: 1.15 });
  },
  vtrShatterAtk(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], tip = vtrTipOf(F, v), c = e.color || 1;
    vtrShards(tip[0], tip[1], 7, { color: c, spread: 240, speed: 360, size: 6.5 });
    Sound.sfx(c === 1 ? 'vtrRuby' : c === 2 ? 'vtrCobalt' : 'vtrAmber', 0.65);
  },
  vtrRose(e, G) {
    const F = G.M.fighters[e.slot];
    if (e.count >= 3) vtrTag(F.x, F.y - 255, 'ROSA COMPLETA!', '#ffe38f', 26);
  },
  vtrDry(e, G) {
    const F = G.M.fighters[e.slot];
    vtrTag(F.x, F.y - 225, 'SEM AMPOLA', '#b8c8dc', 19);
    Sound.sfx('vtrDry', 0.8);
  },
  vtrRainEnd(e) {
    vtrShards(e.px, -6, 6, { color: e.amp || 0, dir: -90, spread: 130, speed: 280, size: 5.5 });
  },
});
