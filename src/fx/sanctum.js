// Leva das Mergies — Sanctum: efeitos arcanos (dourado-âmbar e carmesim-violeta no Darkhold), Portais Místicos no palco,
// desenho dos projéteis PROJ.snc*, impactos FXP.hitTypes, movimentos FXP.moves e eventos FXP.events.
'use strict';

const sncK4 = () => typeof Kairos !== 'undefined';
const SNC_GOLD_RGB = '255,188,56', SNC_DARK_RGB = '230,28,70', SNC_VIOLET_RGB = '168,52,255', SNC_CLOAK_RGB = '210,42,56';
const SNC_GOLD_ARR = [255, 188, 56], SNC_DARK_ARR = [230, 28, 70], SNC_VIOLET_ARR = [168, 52, 255];

Object.assign(PROJ_SFX, {
  sncBolt: 'sncMandala', sncPortalBeam: 'sncWhip', sncRiftWave: 'sncHeavy', sncRealSeal: 'sncRealOpen',
});
Object.assign(MVFX_SFX, {
  sncArcFx: ['sncMandala', 0.42], sncGlintFx: ['sncMandala', 0.28], sncWhipFx: ['sncWhip', 0.52],
  sncShieldFx: ['sncMandala', 0.48], sncPortalCastFx: ['sncPortal', 0.6], sncCloakSnapFx: ['sncCloak', 0.45],
  sncLiftFx: ['sncCloak', 0.55], sncAbyssFx: ['sncHeavy', 0.65],
  sncDarkCallFx: ['sncDarkToll', 0.78], sncDarkBurstFx: ['sncDarkHit', 0.85],
});
Object.assign(ELEMENT_SFX, {
  sncMandala: 'sncMandala', sncWhip: 'sncWhip', sncHeavy: 'sncHeavy', sncCloak: 'sncCloak',
  sncPortal: 'sncPortal', sncDarkToll: 'sncDarkToll', sncDarkHit: 'sncDarkHit',
  sncRealOpen: 'sncRealOpen', sncRealSlash: 'sncRealSlash', sncRealFinal: 'sncRealFinal',
});

const sncFxPal = dark => (dark ? SNC_PAL_DARK : SNC_PAL_GOLD);
const sncFxRgb = F => (F && F.sncDarkT > 0 ? SNC_DARK_RGB : SNC_GOLD_RGB);

// ---------- Anel de Portal Místico (reutilizado no palco, travessia e combos) ----------
function sncDrawPortalRing(ctx, x, y, rx, ry, t, dark, alpha = 1) {
  const pal = sncFxPal(dark);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  sncGlow(ctx, 0, 0, Math.max(rx, ry) * 1.45, pal.rgb, 0.38 * alpha);
  if (dark) sncGlow(ctx, 0, 0, Math.max(rx, ry) * 1.2, SNC_VIOLET_RGB, 0.25 * alpha);

  // Vórtice dimensional escuro no interior do portal
  const vg = ctx.createRadialGradient(0, 0, rx * 0.12, 0, 0, Math.max(rx, ry));
  vg.addColorStop(0, dark ? 'rgba(32,4,22,0.86)' : 'rgba(26,18,46,0.78)');
  vg.addColorStop(0.75, dark ? 'rgba(130,12,56,0.52)' : 'rgba(180,96,12,0.38)');
  vg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = vg;
  ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.92, ry * 0.92, 0, 0, TAU); ctx.fill();

  // Contorno de tinta e anel flamejante giratório de faíscas
  ctx.strokeStyle = '#121018';
  ctx.lineWidth = 7.5;
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = pal.main;
  ctx.lineWidth = 4.2;
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = pal.hi;
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.94, ry * 0.94, 0, 0, TAU); ctx.stroke();

  // Faíscas tangenciais girando rápido ao redor da borda do portal!
  ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const a = t * 5.2 + i * TAU / 14;
    const px = Math.cos(a) * rx, py = Math.sin(a) * ry;
    const tx = -Math.sin(a) * 12, ty = Math.cos(a) * 12;
    ctx.strokeStyle = i % 3 === 0 ? '#ffffff' : pal.main;
    ctx.lineWidth = i % 2 ? 2.4 : 1.6;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + tx, py + ty); ctx.stroke();
  }
  ctx.restore();
}

// ---------- Peça persistente que desenha os Portais Místicos ativos (F.sncPortals) no palco ----------
FXD.sncPortalField = {
  layer: 'back', life: 12,
  draw(ctx, e, age, env) {
    const F = env.M && env.M.fighters ? env.M.fighters[e.slot] : null;
    if (!F || !F.sncPortals || !F.sncPortals.length) {
      e.life = Math.min(e.life, age + 0.05);
      return;
    }
    e.life = age + 0.5;
    const t = env.time || age, dark = F.sncDarkT > 0;
    const list = F.sncPortals;

    // Linha tênue de ligação quando os 2 portais estão pareados
    if (list.length === 2) {
      const [a, b] = list;
      ctx.save();
      ctx.globalAlpha = 0.28 + Math.sin(t * 7) * 0.1;
      ctx.strokeStyle = dark ? '#d44cff' : '#ffd264';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([12, 10]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      const fade = Math.min(1, p.t / 25);
      const pulse = 1 + Math.sin(t * 6 + i * 2) * 0.05;
      sncDrawPortalRing(ctx, p.x, p.y, 34 * pulse, 58 * pulse, t + i * 1.4, dark, fade * 0.94);
    }
  },
};

// ---------- FXD: faíscas arcanas, arcos de mandala, chicote, manto e rótulos ----------
FXD.sncSparks = {
  layer: 'front', life: 0.55,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 10, g = 880;
    const dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread || 360) * DEG;
    const rgb = e.rgb || SNC_GOLD_RGB;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * spread, sp = (e.speed || 420) * (0.4 + rr() * 0.65);
      const sz = (e.size || 3.4) * (0.7 + rr() * 0.6);
      const vx = Math.cos(a) * sp, vy = Math.sin(a) * sp;
      const x = e.x + vx * age, y = e.y + vy * age + 0.5 * g * age * age;
      const cvy = vy + g * age, sv = Math.hypot(vx, cvy) || 1, tail = Math.min(20, sv * 0.025);
      ctx.globalAlpha = clamp((e.life - age) / 0.22, 0, 1);
      ctx.strokeStyle = '#121018'; ctx.lineWidth = sz * 1.4;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx / sv * tail, y - cvy / sv * tail); ctx.stroke();
      ctx.strokeStyle = `rgba(${rgb},0.96)`; ctx.lineWidth = sz * 0.9;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx / sv * tail, y - cvy / sv * tail); ctx.stroke();
    }
  },
};

FXD.sncMandalaBurst = {
  layer: 'front', life: 0.32,
  draw(ctx, e, age) {
    const k = age / e.life, R = lerp(e.r0 || 16, e.r1 || 96, Ease.o(k));
    drawSncMandala(ctx, e.x, e.y, R, (e.rot || 0) + k * 2.8, sncFxPal(e.dark), 1 - k * k, e.dark ? 1 : 0);
  },
};

FXD.sncEldritchArc = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 105, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -80) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 50) * DEG;
    const u = Ease.o(Math.min(1, k * 2.4));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.58 - k * 0.24));
    const pal = sncFxPal(e.dark), W = (e.w || 15) * (1 - k * 0.45);
    const inner = [], outer = [], spine = [];
    for (let i = 0; i <= 12; i++) {
      const v = i / 12, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.1));
      inner.push([x + Math.cos(a) * (R - w * 0.5) * f, y + Math.sin(a) * (R - w * 0.5)]);
      outer.push([x + Math.cos(a) * (R + w * 0.5) * f, y + Math.sin(a) * (R + w * 0.5)]);
      spine.push([x + Math.cos(a) * R * f, y + Math.sin(a) * R]);
    }
    ctx.globalAlpha = 1 - k * k;
    sncFill(ctx, inner.concat(outer.slice().reverse()), pal.main, pal.ink, 2.0);
    ctx.strokeStyle = pal.hi; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    poly(ctx, spine.slice(2)); ctx.stroke();
  },
};

FXD.sncPortalFlash = {
  layer: 'front', life: 0.36,
  draw(ctx, e, age) {
    const k = age / e.life, s = 0.6 + Ease.o(k) * 0.6;
    sncDrawPortalRing(ctx, e.x, e.y, (e.rx || 36) * s, (e.ry || 62) * s, age * 8, e.dark, 1 - k);
  },
};

FXD.sncFloorRing = {
  layer: 'back', life: 0.42,
  draw(ctx, e, age) {
    const k = age / e.life, r = lerp(e.r0 || 18, e.r1 || 140, Ease.o(k));
    const pal = sncFxPal(e.dark);
    ctx.save();
    ctx.globalAlpha = (1 - k) * 0.92;
    ctx.translate(e.x, 2); ctx.scale(1, 0.22);
    ctx.lineWidth = (e.w || 8) * (1 - k * 0.4) + 3; ctx.strokeStyle = '#121018';
    circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth = (e.w || 8) * (1 - k * 0.4); ctx.strokeStyle = pal.main;
    circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth *= 0.4; ctx.strokeStyle = pal.hi;
    circle(ctx, 0, 0, r); ctx.stroke();
    ctx.restore();
  },
};

FXD.sncTag = {
  life: 1.0,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 24}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = '#121018';
    ctx.strokeText(e.text, x, y - Ease.o(k) * 28);
    ctx.fillStyle = e.color || '#ffe38a';
    ctx.fillText(e.text, x, y - Ease.o(k) * 28);
  },
};

const sncSparks = (x, y, n, o = {}) => Effects.spawn('sncSparks', Object.assign({ x, y, n, life: 0.55 }, o));
const sncTag = (x, y, text, color, size = 24) => Effects.spawn('sncTag', { p: [x, y], text, color, size, life: 1.0 });

// ---------- Desenho dos projéteis ----------
PROJ.sncBolt.draw = (ctx, P, env) => {
  const t = env.time || 0, pal = sncFxPal(P.dark);
  const ang = Math.atan2(P.vy, P.vx);
  ctx.save();
  ctx.translate(P.x, P.y);
  ctx.rotate(ang);
  sncGlow(ctx, 0, 0, 38, pal.rgb, 0.42);
  // Cauda de faíscas
  sncFill(ctx, [[-48, 0], [-14, -12], [16, 0], [-14, 12]], pal.main, pal.ink, 2.0);
  sncFill(ctx, [[-30, 0], [-8, -6], [10, 0], [-8, 6]], pal.hi, null);
  ctx.restore();
  drawSncMandala(ctx, P.x, P.y, 24, t * 7 * P.face, pal, 0.96, P.dark ? 1 : 0);
};

PROJ.sncPortalBeam.draw = (ctx, P, env) => {
  const t = env.time || 0, pal = sncFxPal(P.dark), f = P.face || 1;
  ctx.save();
  ctx.translate(P.x, P.y);
  sncGlow(ctx, 0, 0, 52, pal.rgb, 0.55);
  sncFill(ctx, [[-56 * f, -10], [44 * f, -18], [62 * f, 0], [44 * f, 18], [-56 * f, 10]], pal.main, pal.ink, 2.4);
  sncFill(ctx, [[-44 * f, -4], [38 * f, -8], [52 * f, 0], [38 * f, 8], [-44 * f, 4]], pal.hi, null);
  ctx.restore();
  drawSncMandala(ctx, P.x + f * 24, P.y, 26, t * 9 * f, pal, 0.92, P.dark ? 1 : 0);
};

PROJ.sncRiftWave.draw = (ctx, P, env) => {
  const r = P.r || 44, pal = sncFxPal(P.dark), a = clamp(1 - P.t / 18, 0.15, 1);
  ctx.save();
  ctx.globalAlpha = a;
  sncFill(ctx, [[P.x - r, 0], [P.x - r * 0.72, -48], [P.x, -30], [P.x + r * 0.72, -48], [P.x + r, 0]], pal.main, pal.ink, 2.4);
  sncFill(ctx, [[P.x - r * 0.78, 0], [P.x - r * 0.55, -28], [P.x, -16], [P.x + r * 0.55, -28], [P.x + r * 0.78, 0]], pal.hi, null);
  ctx.restore();
  void env;
};

PROJ.sncRealSeal.draw = (ctx, P, env) => {
  const t = env.time || 0;
  drawSncMandala(ctx, P.x, P.y, 180 + P.t * 28, t * 4, SNC_PAL_DARK, 0.85, 1);
};

// ---------- Tipos de impacto ----------
function sncHitCore(x, y, dir, big, dark, cloak) {
  const rgb = cloak ? SNC_CLOAK_RGB : dark ? SNC_DARK_RGB : SNC_GOLD_RGB;
  const r1 = big >= 2 ? 128 : big >= 1 ? 92 : 60;
  Effects.spawn('sncMandalaBurst', { x, y, r0: 14, r1, dark: !!dark, life: big >= 1 ? 0.34 : 0.24 });
  sncSparks(x, y, big >= 2 ? 18 : big >= 1 ? 12 : 7, { dir: dir > 0 ? -15 : -165, spread: 140, speed: big >= 1 ? 540 : 380, rgb });
  if (dark) sncSparks(x, y, 6, { spread: 360, speed: 340, rgb: SNC_VIOLET_RGB });
  if (sncK4() && big >= 1) {
    Kairos.wave(x, y, { amp: big >= 2 ? 26 : 14, r: big >= 2 ? 320 : 190, life: 0.28 });
    Kairos.light(x, y, dark ? SNC_DARK_ARR : SNC_GOLD_ARR, 260, 0.26, 0.72);
  }
}

Object.assign(FXP.hitTypes, {
  sncGold: (x, y, dir, big) => sncHitCore(x, y, dir, big || 0, false, false),
  sncGoldBig: (x, y, dir, big) => sncHitCore(x, y, dir, Math.max(1, big || 1), false, false),
  sncDark: (x, y, dir, big) => sncHitCore(x, y, dir, big || 0, true, false),
  sncDarkBig: (x, y, dir, big) => sncHitCore(x, y, dir, Math.max(1, big || 1), true, false),
  sncCloak: (x, y, dir, big) => sncHitCore(x, y, dir, big || 0, false, true),
  sncPortalFx: (x, y, dir, big) => {
    Effects.spawn('sncPortalFlash', { x, y, rx: 30, ry: 54, dark: false, life: 0.3 });
    sncHitCore(x, y, dir, Math.max(1, big || 1), false, false);
  },
});

// ---------- Efeitos de movimento ----------
Object.assign(FXP.moves, {
  'land.sanctum'(F, view, e) {
    const v = (e && e.v) || 550;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 850) Effects.spawn('sncFloorRing', { x: F.x, r1: 86, w: 4.5, dark: F.sncDarkT > 0, life: 0.3 });
  },
  'jump.sanctum'(F) {
    Effects.spawn('sncFloorRing', { x: F.x, r0: 14, r1: 62, w: 4, dark: F.sncDarkT > 0, life: 0.26 });
  },
  'dash.sanctum'(F) {
    sncSparks(F.x - F.face * 18, F.y - 80, 7, { dir: F.face > 0 ? 180 : 0, spread: 50, speed: 320, rgb: sncFxRgb(F) });
  },
  sncArcFx(F, view) {
    const c = view && view.S ? view.S.sh.slice() : [F.x, F.y - 110];
    Effects.spawn('sncEldritchArc', { p: c, r: 96, face: F.face, a0: -78, a1: 42, w: 14, dark: F.sncDarkT > 0, life: 0.2 });
  },
  sncGlintFx(F, view) {
    const p = view && view.S && view.S.sigil ? view.S.sigil.slice() : [F.x + F.face * 60, F.y - 105];
    Effects.spawn('sncMandalaBurst', { x: p[0], y: p[1], r0: 42, r1: 14, dark: F.sncDarkT > 0, life: 0.16 });
  },
  sncWhipFx(F, view) {
    const c = view && view.S ? view.S.sh.slice() : [F.x, F.y - 110];
    Effects.spawn('sncEldritchArc', { p: c, r: 148, face: F.face, a0: -98, a1: 48, w: 18, dark: F.sncDarkT > 0, life: 0.24 });
    sncSparks(F.x + F.face * 100, F.y - 100, 10, { spread: 180, speed: 420, rgb: sncFxRgb(F) });
  },
  sncShieldFx(F) {
    Effects.spawn('sncMandalaBurst', { x: F.x + F.face * 68, y: F.y - 104, r0: 18, r1: 88, dark: F.sncDarkT > 0, life: 0.3 });
  },
  sncPortalCastFx(F) {
    Effects.spawn('sncPortalFlash', { x: F.x + F.face * 78, y: F.y - 106, rx: 32, ry: 56, dark: F.sncDarkT > 0, life: 0.34 });
  },
  sncCloakSnapFx(F, view) {
    if (view && view.extra) view.extra.cloakSnap = 1;
    Effects.spawn('sncEldritchArc', { p: [F.x, F.y - 100], r: 108, face: F.face, a0: -60, a1: 60, w: 16, dark: F.sncDarkT > 0, life: 0.2 });
  },
  sncLiftFx(F, view) {
    if (view && view.extra) view.extra.cloakFlare = 1;
    Effects.spawn('sncFloorRing', { x: F.x, r1: 115, w: 6, dark: F.sncDarkT > 0, life: 0.32 });
    Effects.spawn('sncMandalaBurst', { x: F.x + F.face * 36, y: F.y - 130, r0: 20, r1: 96, dark: F.sncDarkT > 0, life: 0.32 });
  },
  sncAbyssFx(F, view, e) {
    const r = (e && e.o && e.o.r) || 120, x = F.x + F.face * 74;
    Effects.spawn('sncFloorRing', { x, r1: r * 1.6, w: 8, dark: F.sncDarkT > 0, life: 0.42 });
    sncSparks(x, -6, 14, { dir: -90, spread: 140, speed: 520, rgb: sncFxRgb(F) });
    Decals.crack(x, 56, 5, 2);
    Camera.shake(7, 0.2);
    void view;
  },
  sncDarkCallFx(F) {
    Effects.spawn('sncMandalaBurst', { x: F.x, y: F.y - 120, r0: 150, r1: 24, dark: true, life: 0.42 });
    sncSparks(F.x, F.y - 110, 16, { spread: 360, speed: 360, rgb: SNC_DARK_RGB });
    sncSparks(F.x, F.y - 110, 10, { spread: 360, speed: 300, rgb: SNC_VIOLET_RGB });
  },
  sncDarkBurstFx(F) {
    Effects.spawn('sncMandalaBurst', { x: F.x, y: F.y - 110, r0: 22, r1: 220, dark: true, life: 0.44 });
    Effects.spawn('sncFloorRing', { x: F.x, r1: 260, w: 10, dark: true, life: 0.48 });
    Camera.shake(11, 0.28);
  },
});

// ---------- Eventos da simulação ----------
Object.assign(FXP.events, {
  sncPortalOpen(e, G) {
    const hasField = Effects.list && Effects.list.some(fx => fx.type === 'sncPortalField' && fx.slot === e.slot);
    if (!hasField) Effects.spawn('sncPortalField', { slot: e.slot, life: 12 });
    Effects.spawn('sncPortalFlash', { x: e.x, y: e.y, rx: 38, ry: 64, dark: !!e.dark, life: 0.34 });
    sncSparks(e.x, e.y, 10, { spread: 360, speed: 300, rgb: e.dark ? SNC_DARK_RGB : SNC_GOLD_RGB });
    Sound.sfx('sncPortal', 0.72);
    void G;
  },
  sncPortalClose(e) {
    Effects.spawn('sncPortalFlash', { x: e.x, y: e.y, rx: 28, ry: 48, dark: !!e.dark, life: 0.22 });
  },
  sncPortalStep(e) {
    Effects.spawn('sncPortalFlash', { x: e.x0, y: e.y0, rx: 34, ry: 60, dark: !!e.dark, life: 0.34 });
    Effects.spawn('sncPortalFlash', { x: e.x1, y: e.y1, rx: 38, ry: 66, dark: !!e.dark, life: 0.38 });
    sncSparks(e.x1, e.y1, 14, { spread: 360, speed: 380, rgb: e.dark ? SNC_DARK_RGB : SNC_GOLD_RGB });
    Sound.sfx('sncPortalStep', 0.85);
  },
  sncPortalHit(e) {
    Effects.spawn('sncPortalFlash', { x: e.ax, y: e.ay, rx: 36, ry: 62, dark: !!e.dark, life: 0.3 });
    Effects.spawn('sncPortalFlash', { x: e.bx, y: e.by, rx: 42, ry: 72, dark: !!e.dark, life: 0.36 });
    sncSparks(e.bx, e.by, 12, { spread: 360, speed: 420, rgb: e.dark ? SNC_DARK_RGB : SNC_GOLD_RGB });
    Sound.sfx('sncPortalStep', 0.65);
  },
  sncDarkOn(e, G) {
    const F = G.M.fighters[e.slot];
    sncTag(F.x, F.y - 252, 'O DARKHOLD!', '#ff5c84', 28);
    Effects.spawn('sncMandalaBurst', { x: F.x, y: F.y - 110, r0: 24, r1: 210, dark: true, life: 0.45 });
    sncSparks(F.x, F.y - 110, 22, { spread: 360, speed: 480, rgb: SNC_DARK_RGB });
    sncSparks(F.x, F.y - 110, 14, { spread: 360, speed: 420, rgb: SNC_VIOLET_RGB });
    if (sncK4()) {
      Kairos.wave(F.x, F.y - 110, { amp: 28, r: 420, life: 0.42 });
      Kairos.light(F.x, F.y - 110, SNC_DARK_ARR, 380, 0.5, 0.85);
    }
    Sound.sfx('sncDarkToll', 0.95);
  },
  sncDarkEnd(e, G) {
    const F = G.M.fighters[e.slot];
    sncSparks(F.x, F.y - 110, 10, { spread: 360, speed: 280, rgb: SNC_VIOLET_RGB });
    Sound.sfx('sncDarkEnd', 0.72);
  },
  sncDarkCharge(e, G) {
    const F = G.M.fighters[e.slot];
    if (e.first) {
      sncTag(F.x, F.y - 256, 'RUPTURA PRONTA! (ULT)', '#ffe478', 26);
      Effects.spawn('sncMandalaBurst', { x: F.x, y: F.y - 110, r0: 18, r1: 150, dark: true, life: 0.36 });
      Sound.sfx('sncDarkReady', 0.9);
    } else {
      sncSparks(F.x, F.y - 110, 6, { spread: 360, speed: 260, rgb: SNC_VIOLET_RGB });
    }
  },
  sncCloakWard(e) {
    Effects.spawn('sncMandalaBurst', { x: e.px, y: e.py, r0: 16, r1: 92, dark: !!e.dark, life: 0.28 });
    sncSparks(e.px, e.py, 10, { spread: 240, speed: 380, rgb: SNC_CLOAK_RGB });
    Sound.sfx('sncCloak', 0.85);
  },
  sncRiftLand(e) {
    Effects.spawn('sncFloorRing', { x: e.px, r1: 190, w: 8.5, dark: !!e.dark, life: 0.42 });
    sncSparks(e.px, -8, 14, { dir: -90, spread: 160, speed: 500, rgb: e.dark ? SNC_DARK_RGB : SNC_GOLD_RGB });
    Sound.sfx('sncHeavy', 0.78);
  },
});
