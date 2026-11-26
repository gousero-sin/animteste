// The Ember Crucible — Azougue, o Alquimista Líquido: impactos, projéteis base e eventos da mecânica alquímica.
// Esculturas de carga (charge) e especiais sólidos ficam em merc-spells.js; combos fluidos em merc-combo.js; supremo em merc-cine.js.
// Linguagem visual: CROMO ESPELHADO COM CONTORNO DE NANQUIM (#10131a), zero poça d'água no chão.
'use strict';

const mrcK4 = () => typeof Kairos !== 'undefined';
const MRC_CHROME_ARR = [226, 233, 243], MRC_CINN_ARR = [224, 52, 40], MRC_GOLD_ARR = [255, 210, 76], MRC_SALT_ARR = [168, 230, 255];

if (mrcK4()) {
  Kairos.defineKind('mrcBead', T => new T.IcosahedronGeometry(0.55, 1));
}

Object.assign(PROJ_SFX, { mrcGlob: 'mrcDrop', mrcGrandGlob: 'mrcHeavy', mrcDrop: 'mrcDrop' });
Object.assign(MVFX_SFX, {
  mrcSlashFx: ['mrcSlash', 0.28], mrcMorphFx: ['mrcBrew', 0.25], mrcMaceFx: ['mrcHeavy', 0.45],
  mrcDashFx: ['mrcWhip', 0.25], mrcSpikeUpFx: ['mrcWhip', 0.4], mrcKickArc: ['mrcWhip', 0.28],
  mrcSweepFx: ['mrcWhip', 0.35], mrcBrewFx: ['mrcBrew', 0.4], mrcGlobCastFx: ['mrcDrop', 0.65],
  mrcNeedleSculptFx: ['mrcWhip', 0.7], mrcSaltSculptFx: ['mrcBrew', 0.6], mrcGeyserSculptFx: ['mrcWhip', 0.75],
  mrcPurgeSculptFx: ['mrcPurge', 0.85], mrcRainSculptFx: ['mrcDrop', 0.6], mrcSphereSculptFx: ['mrcHeavy', 0.55],
  mrcBounceFx: ['mrcHeavy', 0.65], mrcWaveFx: ['mrcHeavy', 0.45], mrcLassoFx: ['mrcWhip', 0.6],
  mrcXCall: ['mrcXCircle', 0.7],
});
Object.assign(ELEMENT_SFX, {
  mrcSlash: 'mrcSlash', mrcHeavy: 'mrcHeavy', mrcNeedle: 'mrcWhip', mrcNeedleBurst: 'mrcHeavy',
  mrcChem: 'mrcChem', mrcSalt: 'mrcBrew', mrcVaporHit: 'mrcPurge', mrcXHit: 'mrcXGold',
});

// ---------- peças visuais base ----------
// gotas esféricas de mercúrio espelhado: contorno de nanquim, brilho branco; sublimam se tocam y >= -2 (zero poça!)
FXD.mrcBeads = {
  layer: 'front', life: 0.68,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 8, g = e.grav !== undefined ? e.grav : 1450;
    const dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread || 130) * DEG;
    const fill = e.fill || MRC_CHROME;
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * spread, sp = (e.speed || 420) * (0.35 + rr() * 0.65);
      const sz = (e.size || 4.2) * (0.65 + rr() * 0.7), t = age;
      const vx = Math.cos(a) * sp, vy = Math.sin(a) * sp, x = e.x + vx * t, y = e.y + vy * t + 0.5 * g * t * t;
      if (y >= -2) continue;
      ctx.globalAlpha = Math.min(1, (e.life - age) / 0.18);
      ctx.fillStyle = fill; circle(ctx, x, y, sz); ctx.fill();
      ctx.strokeStyle = MRC_INK; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = '#ffffff'; circle(ctx, x - sz * 0.3, y - sz * 0.3, sz * 0.34); ctx.fill();
    }
  },
};

// arco cortante de mercúrio espelhado (sombra metálica + prata + fio branco + contorno nanquim)
FXD.mrcArc = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 88, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -75) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 55) * DEG;
    const u = Ease.o(Math.min(1, k * 2.5)), end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.62 - k * 0.28));
    const W = (e.w || 16) * (1 - k * 0.5), inner = [], outer = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.15));
      inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]);
      outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
    }
    ctx.globalAlpha = 1 - k * k;
    poly(ctx, inner.concat(outer.slice().reverse())); ctx.closePath();
    ctx.fillStyle = e.fill || MRC_CHROME; ctx.fill();
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 2.0; ctx.stroke();
    ctx.strokeStyle = e.vein || MRC_CINNABAR; ctx.lineWidth = 1.8;
    poly(ctx, outer.slice(3, 13)); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    poly(ctx, outer.slice(5)); ctx.stroke();
  },
};

// leque de espinhos/agulhas de cromo líquido
FXD.mrcSpikes = {
  layer: 'front', life: 0.34,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), n = e.n || 7;
    const R = (e.r || 74) * Ease.o(Math.min(1, k * 2.4)), rr = rng(e.seed);
    const col = e.fill || MRC_CHROME;
    ctx.globalAlpha = 1 - k; ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (i / Math.max(1, n - 1) - 0.5) * (e.spread || 140)) * DEG;
      const L = R * (0.68 + rr() * 0.55), w = (e.w || 6.5) * (1 - k * 0.55);
      const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
      const tip = [x + ux * L, y + uy * L];
      mrcFill(ctx, [[x + nx * w, y + ny * w], tip, [x - nx * w, y - ny * w]], col, MRC_INK, 1.6);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.3;
      poly(ctx, [[x, y], tip]); ctx.stroke();
    }
  },
};

// círculo geométrico de alquimia (duplo anel + triângulo inscrito girando)
FXD.mrcSigil = {
  layer: 'front', life: 0.52,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    const R = lerp(e.r0 || 18, e.r1 || 96, Ease.o(k)), rot = age * 4.5 + (e.rot || 0);
    ctx.save();
    ctx.translate(x, y);
    if (e.flat) ctx.scale(1, e.flat);
    ctx.rotate(rot);
    ctx.globalAlpha = (1 - k) * 0.92;
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 4.4; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.strokeStyle = e.color || MRC_GOLD; ctx.lineWidth = 2.2; circle(ctx, 0, 0, R); ctx.stroke();
    circle(ctx, 0, 0, R * 0.78); ctx.lineWidth = 1.2; ctx.stroke();
    const tri = [];
    for (let i = 0; i < 4; i++) {
      const a = (i % 3) * TAU / 3 - Math.PI / 2;
      tri.push([Math.cos(a) * R * 0.78, Math.sin(a) * R * 0.78]);
    }
    poly(ctx, tri); ctx.stroke();
    ctx.restore();
  },
};

// rótulo alquímico flutuante com contorno de nanquim
FXD.mrcTag = {
  life: 0.95,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.72 ? (1 - k) / 0.28 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = MRC_INK; ctx.strokeText(e.text, x, y - k * 28);
    ctx.fillStyle = e.color || MRC_CHROME_HI; ctx.fillText(e.text, x, y - k * 28);
  },
};

// ---------- ajudas ----------
const mrcBeads = (x, y, n, o = {}) => Effects.spawn('mrcBeads', Object.assign({ x, y, n, life: 0.68 }, o));
const mrcTag = (x, y, text, color, size = 23) => Effects.spawn('mrcTag', { p: [x, y], text, color, size, life: 0.95 });
const mrcHandPos = (F, view) => (view && view.S && (view.S.sigil || view.S.hF) ? (view.S.sigil || view.S.hF).slice() : [F.x + F.face * 50, F.y - 105]);
const mrcChestPos = (F, view) => (view && view.S ? mrcChest(view.S) : [F.x, F.y - 115]);

function mrcVapor(x, y, n = 6, rgb = MRC_CHROME_ARR, speed = 220) {
  Particles.burst(PT.DUST, x, y, n, { dir: -90, spread: 180, speed, size: 15, flat: 0.5, rise: 4, life: 0.48, alpha: 0.32, grow: 1.7, drag: 3.2, rgb });
}
function mrcGlint(x, y, n = 6, rgb = MRC_GOLD_ARR) {
  Particles.burst(PT.STREAK, x, y, n, { spread: 360, speed: 400, size: 2.2, life: 0.28, drag: 2.2, alpha: 0.92, rgb });
}

// ---------- impactos (FXP.hitTypes) ----------
function mrcHitCore(x, y, dir, dmg, s, big = 0, col = MRC_CHROME_RGB) {
  Effects.spawn('impact', { p: [x, y], size: 34 * s, color: col, spikeColor: '255,255,255', spikes: 7 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 20)), dir);
  mrcBeads(x, y, Math.round(5 + s * 4), { dir: dir > 0 ? -35 : -145, spread: 115, speed: 430 * s, size: 3.6 + s * 0.8 });
  if (big >= 2) {
    if (mrcK4()) {
      Kairos.impactFrame(2, { ink: [16, 19, 26], paper: [232, 239, 248] });
      Kairos.shot('slam', { dir });
      Kairos.wave(x, y, { amp: 18, r: 300, life: 0.3 });
    }
    Effects.spawn('mrcSpikes', { p: [x, y], r: 95, n: 9, dir: dir > 0 ? -25 : -155, spread: 160 });
    Camera.shake(11, 0.28);
  }
}

Object.assign(FXP.hitTypes, {
  mrcSlash: (x, y, dir, big, dmg) => {
    mrcHitCore(x, y, dir, dmg, 0.85 + big * 0.2, big);
    Effects.spawn('mrcArc', { p: [x - dir * 32, y], r: 56, face: dir, a0: -80, a1: 55, w: 12, life: 0.17 });
  },
  mrcNeedle: (x, y, dir, big, dmg) => {
    mrcHitCore(x, y, dir, dmg, 1.0 + big * 0.22, big);
    Effects.spawn('mrcSpikes', { p: [x - dir * 18, y], r: 86, n: 5, dir: dir > 0 ? 0 : 180, spread: 50, w: 5.5 });
  },
  mrcNeedleBurst: (x, y, dir, big, dmg) => {
    mrcHitCore(x, y, dir, dmg, 1.4, Math.max(2, big));
    Effects.spawn('mrcSigil', { p: [x, y], r0: 24, r1: 125, color: MRC_GOLD, life: 0.38 });
  },
  mrcHeavy: (x, y, dir, big, dmg) => {
    mrcHitCore(x, y, dir, dmg, 1.2 + big * 0.3, big);
    Effects.spawn('mrcSpikes', { p: [x, y], r: 74 + big * 20, n: 8, dir: dir > 0 ? -45 : -135, spread: 145 });
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 92 + big * 28, w: 4, color: MRC_CHROME_RGB, life: 0.22 });
    if (mrcK4() && big) {
      Kairos.light(x, y, [220, 235, 255], 240, 0.22, 0.55);
      Kairos.debris('mrcBead', x, y, 4 + big, { speed: 520, size: 7, spread: 210, color: 0xd6e2f2, life: 0.95 });
    }
    if (big) Camera.shake(5 + big * 3, 0.2);
  },
  mrcChem: (x, y, dir, big, dmg) => {
    mrcHitCore(x, y, dir, dmg, 1.05, big, MRC_CINN_RGB);
    mrcBeads(x, y, 8, { fill: MRC_SULFUR, spread: 180, speed: 390, size: 4 });
    mrcVapor(x, y, 5, MRC_CINN_ARR, 240);
  },
  mrcSalt: (x, y, dir, big, dmg) => {
    mrcHitCore(x, y, dir, dmg, 1.0, big, MRC_SALT_RGB);
    Effects.spawn('mrcSpikes', { p: [x, y + 8], r: 76, n: 7, dir: -90, spread: 130, fill: MRC_SALT });
  },
  mrcVaporHit: (x, y, dir, big, dmg) => {
    mrcHitCore(x, y, dir, dmg, 1.1, big);
    mrcVapor(x, y, 9, MRC_CHROME_ARR, 320);
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 120, w: 5, color: MRC_CHROME_RGB, life: 0.24 });
  },
});

// ---------- desenho dos projéteis mrcGlob e mrcDrop (mrcGrandGlob fica em merc-spells.js) ----------
PROJ.mrcGlob.draw = (ctx, P, x, y) => {
  const f = Math.sign(P.vx || 1), r = 16, t = P.t || 0;
  ctx.save();
  for (let i = 1; i <= 4; i++) {
    const px = x - f * i * 14, py = y + Math.sin(t * 0.4 + i) * 3.5, br = r * (1 - i * 0.19);
    ctx.fillStyle = i % 2 ? MRC_SULFUR : MRC_CHROME;
    circle(ctx, px, py, br); ctx.fill();
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 1.5; ctx.stroke();
  }
  mrcGlow(ctx, [x, y], 36, 0.68, MRC_CINN_RGB);
  // anel orbital de enxofre girando ao redor do glóbulo vivo
  ctx.save();
  ctx.translate(x, y); ctx.rotate(t * 0.22 * f);
  ctx.strokeStyle = MRC_INK; ctx.lineWidth = 4.2;
  ctx.beginPath(); ctx.ellipse(0, 0, r * 1.48, r * 0.56, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = MRC_SULFUR; ctx.lineWidth = 2.0; ctx.stroke();
  ctx.restore();
  // esfera principal cromada com núcleo incandescente de cinábrio/enxofre
  const g = ctx.createRadialGradient(x - f * 3, y - 4, 2, x, y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, MRC_CHROME); g.addColorStop(0.78, MRC_SHADE); g.addColorStop(1, MRC_DEEP);
  ctx.fillStyle = g; circle(ctx, x, y, r); ctx.fill();
  ctx.strokeStyle = MRC_INK; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = MRC_CINNABAR; circle(ctx, x + f * 3, y + 1, r * 0.46); ctx.fill();
  ctx.fillStyle = MRC_SULFUR; circle(ctx, x + f * 4, y, r * 0.24); ctx.fill();
  ctx.fillStyle = '#ffffff'; circle(ctx, x - 4, y - 5, 3.4); ctx.fill();
  ctx.restore();
};

PROJ.mrcDrop.draw = (ctx, P, x, y) => {
  const ang = Math.atan2(P.vy || 1, P.vx || 1);
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang);
  const pts = [[-20, 0], [-7, -7.5], [9, -9], [17, 0], [9, 9], [-7, 7.5]];
  const g = ctx.createLinearGradient(0, -9, 0, 9);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.48, MRC_CHROME); g.addColorStop(0.75, MRC_SHADE); g.addColorStop(1, MRC_DEEP);
  mrcFill(ctx, pts, g, MRC_INK, 2.2);
  ctx.fillStyle = MRC_CINNABAR; circle(ctx, 5, 0, 3.4); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.9; poly(ctx, [[-9, -4], [10, -4.5]]); ctx.stroke();
  ctx.restore();
};

// ---------- efeitos de movimento e normais (FXP.moves) ----------
Object.assign(FXP.moves, {
  'frame.merc'(F, view) {
    if (!view || !view.S) return;
    const S = view.S, ex = view.extra, t = ex ? ex.t : 0;
    if (typeof mrcSpellFrame === 'function') mrcSpellFrame(F, view);
    if (F.mrcRubedoT > 0 && t % 9 === 0) mrcGlint(S.neck[0], S.neck[1] + 14, 2, MRC_GOLD_ARR);
    if (F.st === 'run' && t % 7 === 0) mrcBeads(F.x - F.face * 22, -16, 2, { dir: F.face > 0 ? -145 : -35, speed: 220, size: 2.8 });
    if (F.anim === 'intro') {
      if (F.af === 30) {
        Effects.spawn('mrcSigil', { p: [F.x, -6], r0: 16, r1: 120, flat: 0.26, color: MRC_CHROME, life: 0.45 });
        mrcBeads(F.x, -18, 12, { speed: 440, spread: 150, size: 4 });
      }
      if (F.af === 58) Effects.spawn('mrcArc', { p: S.sh.slice(), r: 76, face: F.face, a0: -70, a1: 35, w: 14 });
    }
    if (F.anim === 'victory' && F.af === 26) {
      Effects.spawn('mrcSigil', { p: [S.head[0], S.head[1] - 28], r0: 14, r1: 92, color: MRC_GOLD, life: 0.8 });
      mrcGlint(S.head[0], S.head[1] - 28, 12, MRC_GOLD_ARR);
    }
  },
  'land.merc'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) Effects.spawn('mrcSigil', { p: [F.x, -4], r0: 14, r1: 72, flat: 0.22, color: MRC_CHROME, life: 0.3 });
  },
  'jump.merc'(F) { mrcBeads(F.x, -12, 5, { speed: 280, size: 3 }); },
  'dash.merc'(F, view) {
    const c = mrcChestPos(F, view);
    Effects.spawn('mrcArc', { p: [c[0] - F.face * 30, c[1]], r: 56, face: F.face, a0: 130, a1: 220, w: 10, life: 0.18 });
  },

  mrcSlashFx(F, view) {
    const sh = view && view.S ? view.S.sh.slice() : [F.x, F.y - 120];
    Effects.spawn('mrcArc', { p: sh, r: 78, face: F.face, a0: -95, a1: 38, w: 13, life: 0.17 });
  },
  mrcMorphFx(F, view) {
    const p = mrcHandPos(F, view);
    mrcBeads(p[0], p[1], 5, { speed: 250, spread: 240, size: 3.2 });
    if (view && view.extra) view.extra.pulse = 1;
  },
  mrcMaceFx(F, view) {
    const p = mrcHandPos(F, view);
    Effects.spawn('mrcSpikes', { p, r: 72, n: 7, dir: F.face > 0 ? -25 : -155, spread: 130 });
  },
  mrcDashFx(F) { mrcVapor(F.x - F.face * 24, -10, 4, MRC_CHROME_ARR, 220); },
  mrcSpikeUpFx(F, view) {
    const p = mrcChestPos(F, view);
    Effects.spawn('mrcArc', { p, r: 106, face: F.face, a0: 95, a1: -95, w: 17, life: 0.22 });
    Effects.spawn('mrcSpikes', { p: [F.x + F.face * 44, F.y - 90], r: 86, n: 5, dir: -85, spread: 45 });
  },
  mrcKickArc(F, view) {
    const p = view && view.S ? view.S.hip.slice() : [F.x, F.y - 80];
    Effects.spawn('mrcArc', { p, r: 94, face: F.face, a0: 70, a1: -65, w: 14, life: 0.16 });
  },
  mrcSweepFx(F) {
    Effects.spawn('mrcArc', { p: [F.x, -32], r: 104, face: F.face, a0: 165, a1: 12, w: 15, life: 0.2 });
  },
  mrcBrewFx(F, view) {
    const c = mrcChestPos(F, view);
    Effects.spawn('ring', { p: c, r0: 38, r1: 8, w: 3, color: MRC_GOLD_RGB, life: 0.16 });
  },
  mrcWaveFx(F) {
    Effects.spawn('mrcArc', { p: [F.x + F.face * 36, -24], r: 116, face: F.face, a0: 165, a1: 8, w: 19, life: 0.22 });
    mrcBeads(F.x + F.face * 90, -14, 7, { dir: F.face > 0 ? -35 : -145, speed: 380, size: 3.8 });
  },
  mrcLassoFx(F, view) {
    const c = mrcChestPos(F, view);
    Effects.spawn('mrcArc', { p: [c[0] + F.face * 48, c[1]], r: 122, face: F.face, a0: -50, a1: 50, w: 16, life: 0.22 });
  },
});

// ---------- eventos da mecânica alquímica (FXP.events) ----------
Object.assign(FXP.events, {
  mrcBrew(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], c = mrcChestPos(F, v);
    const names = ['', '+ENXOFRE', '+MERCÚRIO', '+SAL'];
    Effects.spawn('ring', { p: c, r0: 8, r1: 48, w: 3, color: MRC_REAG_RGB[e.reagent] || MRC_CHROME_RGB, life: 0.22 });
    if (e.count === 1) mrcTag(F.x, F.y - 228, names[e.reagent] || '+REAGENTE', MRC_REAG_HEX[e.reagent], 19);
    Sound.sfx('mrcBrew', 0.6, { pitch: 0.92 + e.reagent * 0.08 });
  },
  mrcReact(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], c = mrcChestPos(F, v);
    const col = MRC_TRANS_HEX[e.trans] || MRC_CHROME_HI, rgb = MRC_TRANS_RGB[e.trans] || MRC_CHROME_RGB;
    mrcTag(F.x, F.y - 246, MRC_TRANS_NAMES[e.trans] || 'TRANSMUTAÇÃO', col, 24);
    Effects.spawn('mrcSigil', { p: c, r0: 18, r1: 135, color: col, life: 0.45 });
    Effects.spawn('ring', { p: c, r0: 14, r1: 165, w: 6, color: rgb, life: 0.34 });
    mrcBeads(c[0], c[1], 10, { fill: col, spread: 360, speed: 380, size: 4.2 });
    if (mrcK4()) Kairos.light(c[0], c[1], [220, 235, 255], 280, 0.35, 0.65);
    if (v && v.extra) v.extra.pulse = 1;
    Sound.sfx('mrcReact', 0.9);
  },
  mrcRubedo(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], c = mrcChestPos(F, v);
    mrcTag(F.x, F.y - 270, 'RUBEDO · PEDRA FILOSOFAL!', MRC_GOLD, 29);
    Effects.spawn('mrcSigil', { p: c, r0: 24, r1: 210, color: MRC_GOLD, life: 0.65 });
    Effects.spawn('mrcSpikes', { p: c, r: 150, n: 12, spread: 360, fill: MRC_GOLD });
    mrcGlint(c[0], c[1], 18, MRC_GOLD_ARR);
    if (mrcK4()) {
      Kairos.wave(c[0], c[1], { amp: 24, r: 380, life: 0.38 });
      Kairos.light(c[0], c[1], [255, 210, 76], 420, 0.65, 0.85);
      Kairos.grade({ sat: 1.16, tint: [1.08, 1.0, 0.9], contrast: 1.08 }, 0.7, 0.55);
    }
    if (v && v.extra) v.extra.pulse = 1;
    Sound.sfx('mrcRubedo', 1.0);
  },
  mrcPurge(e, G) {
    const F = G.M.fighters[e.slot];
    if (e.meter > 0) mrcTag(F.x, F.y - 238, `PURGA +${e.meter}`, MRC_CHROME_HI, 21);
  },
  mrcChemHit(e) {
    mrcVapor(e.px, e.py, 7, MRC_CINN_ARR, 260);
    Effects.spawn('ring', { p: [e.px, e.py], r0: 10, r1: 82, w: 4, color: MRC_CINN_RGB, life: 0.24 });
    mrcTag(e.px, e.py - 46, `+${e.dmg}`, '#ff6b57', 20);
    Sound.sfx('mrcChem', 0.75);
  },
  mrcCalxBurn(e) {
    mrcGlint(e.px, e.py, 8, MRC_SALT_ARR);
    Effects.spawn('ring', { p: [e.px, e.py], r0: 8, r1: 68, w: 4, color: MRC_SALT_RGB, life: 0.2 });
    Sound.sfx('mrcChem', 0.55, { pitch: 1.25 });
  },
  mrcMirrorPass(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('mrcSigil', { p: [e.px, e.py], r0: 12, r1: 78, color: MRC_SALT, life: 0.3 });
    mrcBeads(e.px, e.py, 8, { spread: 360, speed: 340, size: 3.6 });
    mrcTag(F.x, F.y - 235, 'ESPELHO!', MRC_SALT, 20);
    Sound.sfx('mrcMirror', 0.8);
  },
  mrcLeadGuard(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], c = mrcChestPos(F, v);
    Effects.spawn('ring', { p: c, r0: 18, r1: 72, w: 4, color: '143,166,204', life: 0.22 });
  },
  mrcDropEnd(e) {
    mrcBeads(e.px, -10, 4, { dir: -90, spread: 110, speed: 210, size: 2.8 });
  },
});
