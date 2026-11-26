// The Ember Crucible — Pirra, a Ferreira da Têmpera: impactos, fagulhas de bigorna, arcos chanfrados e eventos da Têmpera.
// Artes sólidas de especiais e golpes carregados em src/fx/pirra-spells.js; 10 peças FXD únicas dos combos em src/fx/pirra-combo.js;
// catedral subterrânea e Colosso Ferreiro do supremo em src/fx/pirra-cine.js.
'use strict';

const pirK4 = () => typeof Kairos !== 'undefined';
const PIR_EMBER_ARR = [255, 123, 36], PIR_WHITE_ARR = [255, 243, 196], PIR_CYAN_ARR = [107, 226, 245], PIR_STEAM_ARR = [225, 250, 255];

if (pirK4()) {
  Kairos.defineKind('pirIngot', T => {
    const g = new T.BoxGeometry(0.95, 0.28, 0.45);
    return g;
  });
}

Object.assign(PROJ_SFX, { pirSpark: 'pirSpark', pirSparkTemp: 'pirChime', pirGrandSpark: 'pirGrandSpark', pirCinder: 'pirSpark' });
Object.assign(MVFX_SFX, {
  pirSwingFx: ['pirClang', 0.28], pirGlintFx: ['pirChime', 0.28], pirSlamFx: ['pirHeavy', 0.58],
  pirStepDust: ['pirBoot', 0.25], pirThrustFx: ['pirClang', 0.45], pirUpperFx: ['pirClang', 0.42],
  pirBootFx: ['pirBoot', 0.34], pirSweepFx: ['pirBoot', 0.36], pirPlungeFx: ['pirHeavy', 0.52],
  pirAnvilFloorFx: ['pirHeavy', 0.72], pirTongsGrabFx: ['pirClang', 0.52], pirXCall: ['pirXAnvil', 0.7],
});
Object.assign(ELEMENT_SFX, {
  pirClang: 'pirClang', pirSlash: 'pirHeavy', pirHeavy: 'pirHeavy', pirColossusHit: 'pirColossusHit',
  pirBoot: 'pirBoot', pirFlame: 'pirBellows', pirSteam: 'pirQuench', pirXFinal: 'pirXFinal',
});

// Preenchimento opaco com contorno grosso #121014 (tinta de forja visível em qualquer cenário)
function pirInkFill(ctx, pts, fill, lw = 3.0) {
  pirFill(ctx, pts, fill, PIR_INK, lw);
}

// Fagulhas de bigorna: traços incandescentes (ou ciano-cristalinos) que ricocheteiam uma vez no chão e apagam limpos
FXD.pirSparks = {
  layer: 'front', life: 0.68,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 9, g = e.grav !== undefined ? e.grav : 1650;
    const dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread || 130) * DEG;
    const rgb = e.rgb || PIR_EMBER_RGB;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * spread, sp = (e.speed || 460) * (0.4 + rr() * 0.65);
      const sz = (e.size || 3.6) * (0.65 + rr() * 0.7);
      const vx = Math.cos(a) * sp, vy = Math.sin(a) * sp;
      let x = e.x + vx * age, y = e.y + vy * age + 0.5 * g * age * age, cvy = vy + g * age;
      if (y >= -1) {
        const disc = Math.max(0, vy * vy - 2 * g * (e.y + 1));
        const tg = clamp((-vy + Math.sqrt(disc)) / g, 0, age);
        const dt = age - tg, bvy = -Math.abs(vy + g * tg) * 0.42;
        x = e.x + vx * tg + vx * 0.6 * dt;
        y = -1 + bvy * dt + 0.5 * g * dt * dt;
        cvy = bvy + g * dt;
        if (y > 0) continue;
      }
      const sv = Math.hypot(vx, cvy) || 1, tail = Math.min(24, sv * 0.028) * (sz / 3.4);
      ctx.globalAlpha = Math.min(1, (e.life - age) / 0.22);
      ctx.strokeStyle = PIR_INK;
      ctx.lineWidth = sz * 1.45;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx / sv * tail, y - cvy / sv * tail); ctx.stroke();
      ctx.strokeStyle = `rgba(${rgb},0.98)`;
      ctx.lineWidth = sz * 0.95;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx / sv * tail, y - cvy / sv * tail); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      circle(ctx, x, y, sz * 0.45);
      ctx.fill();
    }
  },
};

// Arco sólido chanfrado de corte de metal incandescente / temperado
FXD.pirArc = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 96, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -80) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 50) * DEG;
    const u = Ease.o(Math.min(1, k * 2.5));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.6 - k * 0.26));
    const W = (e.w || 17) * (1 - k * 0.45), inner = [], outer = [], spine = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.12));
      inner.push([x + Math.cos(a) * (R - w * 0.55) * f, y + Math.sin(a) * (R - w * 0.55)]);
      outer.push([x + Math.cos(a) * (R + w * 0.55) * f, y + Math.sin(a) * (R + w * 0.55)]);
      spine.push([x + Math.cos(a) * R * f, y + Math.sin(a) * R]);
    }
    ctx.globalAlpha = 1 - k * k;
    pirInkFill(ctx, inner.concat(outer.slice().reverse()), `rgba(${e.rgb || PIR_EMBER_RGB},0.9)`, 2.2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    poly(ctx, spine.slice(3));
    ctx.stroke();
  },
};

// Nuvem sólida de vapor de têmpera com contorno de tinta
FXD.pirSteamPuff = {
  layer: 'front', life: 0.58,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 10;
    for (let i = 0; i < n; i++) {
      const a = (rr() - 0.5) * Math.PI * 1.45 - Math.PI / 2;
      const d = (18 + rr() * (e.r || 98)) * Ease.o(k);
      const x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d * 0.7 - age * 75;
      const rad = (14 + rr() * 20) * (0.65 + k * 0.75);
      ctx.globalAlpha = (1 - k) * 0.75;
      ctx.fillStyle = PIR_INK;
      circle(ctx, x, y, rad + 2.2);
      ctx.fill();
      ctx.fillStyle = i % 2 ? '#e4fcff' : PIR_CYAN;
      circle(ctx, x, y, rad);
      ctx.fill();
    }
  },
};

// Anel de ferradura/choque na bigorna ou chão
FXD.pirAnvilRing = {
  layer: 'back', life: 0.44,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r0 || 14) + ((e.r1 || 135) - (e.r0 || 14)) * Ease.o(k);
    ctx.globalAlpha = (1 - k) * 0.92;
    ctx.translate(e.x, 3);
    ctx.scale(1, 0.2);
    ctx.lineWidth = (e.w || 8) * (1 - k * 0.45) + 3;
    ctx.strokeStyle = PIR_INK;
    circle(ctx, 0, 0, r);
    ctx.stroke();
    ctx.lineWidth = (e.w || 8) * (1 - k * 0.45);
    ctx.strokeStyle = `rgba(${e.rgb || PIR_EMBER_RGB},0.95)`;
    circle(ctx, 0, 0, r);
    ctx.stroke();
    ctx.lineWidth *= 0.42;
    ctx.strokeStyle = '#ffffff';
    circle(ctx, 0, 0, r);
    ctx.stroke();
  },
};

// Rótulo flutuante no mundo (RUBRO!, BRANCO!, AÇO TEMPERADO, ESCÓRIA!)
FXD.pirTag = {
  life: 0.95,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 23}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = PIR_INK;
    ctx.strokeText(e.text, x, y - Ease.o(k) * 28);
    ctx.fillStyle = e.color || PIR_WHITE;
    ctx.fillText(e.text, x, y - Ease.o(k) * 28);
  },
};

// ---------- ajudas globais ----------
const pirSparks = (x, y, n, o = {}) => Effects.spawn('pirSparks', Object.assign({ x, y, n, life: 0.68 }, o));
const pirTag = (x, y, text, color, size = 24) => Effects.spawn('pirTag', { p: [x, y], text, color, size, life: 0.95 });
const pirTipOf = (F, view) => (view && view.S && view.S.tip ? view.S.tip.slice() : [F.x + F.face * 95, F.y - 95]);
const pirRgbOf = F => (F && F.pirTemp > 0 ? PIR_CYAN_RGB : F && F.pirHeat >= 80 ? PIR_WHITE_RGB : PIR_EMBER_RGB);
const pirHexOf = F => (F && F.pirTemp > 0 ? PIR_CYAN : F && F.pirHeat >= 80 ? PIR_WHITE : PIR_EMBER);

function pirHitCore(x, y, dir, dmg, s, big = 0, rgb = PIR_EMBER_RGB) {
  Effects.spawn('impact', { p: [x, y], size: 36 * s, color: rgb, spikeColor: '255,248,230', spikes: 8 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 20)), dir);
  pirSparks(x, y, Math.round(7 + s * 6), { dir: dir > 0 ? -35 : -145, spread: 125, speed: 480 * s, size: 3.6 + s * 0.8, rgb });
  if (big >= 2) {
    if (pirK4()) {
      Kairos.impactFrame(2, { ink: [18, 16, 20], paper: [255, 243, 196] });
      Kairos.shot('slam', { dir });
      Kairos.wave(x, y, { amp: 22, r: 330, life: 0.32 });
    }
    Camera.shake(12, 0.28);
  }
}

// ---------- impactos ----------
Object.assign(FXP.hitTypes, {
  pirClang: (x, y, dir, big, dmg) => {
    pirHitCore(x, y, dir, dmg, 0.88 + big * 0.2, big);
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 62, w: 3.5, color: PIR_WHITE_RGB, life: 0.15 });
  },
  pirSlash: (x, y, dir, big, dmg) => {
    pirHitCore(x, y, dir, dmg, 1.08 + big * 0.25, big);
    Effects.spawn('pirArc', { p: [x - dir * 42, y + 8], r: 82, face: dir, a0: 75, a1: -65, w: 18, life: 0.22 });
  },
  pirHeavy: (x, y, dir, big, dmg) => {
    pirHitCore(x, y, dir, dmg, 1.28 + big * 0.3, big);
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 104 + big * 30, w: 5, color: PIR_EMBER_RGB, life: 0.24 });
    if (pirK4() && big) {
      Kairos.light(x, y, [255, 150, 60], 280, 0.26, 0.6);
      Kairos.debris('pirIngot', x, y, 4 + big, { speed: 540, size: 8.5, spread: 210, color: 0xff7b24, life: 1.0 });
    }
    if (big) Camera.shake(6 + big * 3, 0.24);
  },
  pirColossusHit: (x, y, dir, big, dmg) => {
    pirHitCore(x, y, dir, dmg, 1.75, 2, PIR_WHITE_RGB);
    Effects.spawn('pirAnvilRing', { x, r1: 240, w: 10, rgb: PIR_EMBER_RGB, life: 0.5 });
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 195, w: 8, color: PIR_WHITE_RGB, life: 0.3 });
    pirSparks(x, y, 22, { spread: 280, speed: 680, size: 4.5, rgb: PIR_EMBER_RGB });
    if (pirK4()) {
      Kairos.impactFrame(3, { ink: [18, 14, 16], paper: [255, 236, 180] });
      Kairos.wave(x, y, { amp: 30, r: 420, life: 0.38 });
      Kairos.debris('pirIngot', x, y, 8, { speed: 680, size: 10, spread: 240, color: 0xff9a36, life: 1.2 });
    }
    Camera.shake(15, 0.35);
  },
  pirBoot: (x, y, dir, big, dmg) => {
    pirHitCore(x, y, dir, dmg, 0.92 + big * 0.2, big, '235,165,90');
    Particles.burst(PT.DUST, x, y, 5, { dir: dir > 0 ? 0 : 180, spread: 90, speed: 230, size: 13, life: 0.4, alpha: 0.32, rgb: [120, 105, 95] });
  },
  pirFlame: (x, y, dir, big, dmg) => {
    pirHitCore(x, y, dir, dmg, 1.08, big, PIR_EMBER_RGB);
    Particles.burst(PT.DUST, x, y, 8, { dir: dir > 0 ? -15 : -165, spread: 75, speed: 320, size: 17, life: 0.45, alpha: 0.45, grow: 1.5, rgb: PIR_EMBER_ARR });
  },
  pirSteam: (x, y, dir, big, dmg) => {
    pirHitCore(x, y, dir, dmg, 1.0, big, PIR_CYAN_RGB);
    Effects.spawn('pirSteamPuff', { x, y, r: 105, n: 12, life: 0.55 });
  },
});

// ---------- efeitos de movimento e normais ----------
Object.assign(FXP.moves, {
  'frame.pirra'(F, view) {
    if (!view || !view.S) return;
    const tip = pirTipOf(F, view), ex = view.extra, t = ex ? ex.t : 0;
    // Ao iniciar carga (H, HF, HD, SN), ergue o Fole & Crisol Runado vivo sob/atrás de Pirra!
    if (F.st === 'attack' && F.chargeT === 1 && !F.chargeDone && FXD.pirChargeCrucible) {
      Effects.spawn('pirChargeCrucible', { slot: F.slot, mv: F.mv });
    }
    // Em SN carregado, duas marteladas reais no lingote (quadros 10 e 24 da carga)
    if (F.st === 'attack' && F.mv === 'SN' && !F.chargeDone && (F.chargeT === 10 || F.chargeT === 24)) {
      pirSparks(tip[0], tip[1], 10, { dir: -80, spread: 150, speed: 460, rgb: pirRgbOf(F) });
      Effects.spawn('ring', { p: tip, r0: 6, r1: 58, w: 3.5, color: PIR_WHITE_RGB, life: 0.16 });
      Sound.sfx('pirClang', 0.65, { pitch: F.chargeT === 24 ? 1.18 : 1.0 });
    }
    if (F.pirTemp > 0 && t % 8 === 0) {
      Particles.burst(PT.DUST, tip[0], tip[1], 1, { dir: -90, spread: 60, speed: 70, size: 9, life: 0.4, alpha: 0.25, grow: 1.4, rgb: PIR_STEAM_ARR });
    } else if (F.pirHeat >= 80 && t % 7 === 0) {
      pirSparks(tip[0], tip[1], 2, { dir: -90, spread: 80, speed: 180, size: 2.5, life: 0.4 });
    }
    if (F.anim === 'intro' && (F.af === 20 || F.af === 36)) {
      pirSparks(tip[0], tip[1], 10, { speed: 420, spread: 150 });
      Sound.sfx('pirClang', 0.55, { pitch: F.af === 36 ? 1.15 : 1 });
    }
    if (F.anim === 'victory' && F.af === 20) {
      pirSparks(tip[0], tip[1], 12, { speed: 460, spread: 160, rgb: PIR_CYAN_RGB });
    }
  },
  'land.pirra'(F, view, e) {
    const v = e && e.v ? e.v : 650;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) Effects.spawn('pirAnvilRing', { x: F.x, r1: 88, w: 4.5, rgb: pirRgbOf(F), life: 0.34 });
  },
  'jump.pirra'(F) {
    Particles.burst(PT.DUST, F.x, -4, 4, { dir: -90, spread: 130, speed: 180, size: 12, life: 0.35, alpha: 0.28, rgb: [130, 115, 105] });
  },
  'dash.pirra'(F) {
    pirSparks(F.x - F.face * 18, -8, 6, { dir: F.face > 0 ? -150 : -30, spread: 45, speed: 340, size: 3.0, rgb: pirRgbOf(F) });
  },

  pirSwingFx(F, view) {
    const c = view && view.S ? view.S.sh.slice() : [F.x, F.y - 110];
    Effects.spawn('pirArc', { p: c, r: 98, face: F.face, a0: -78, a1: 38, w: 14, rgb: pirRgbOf(F), life: 0.18 });
  },
  pirGlintFx(F, view) {
    const tip = pirTipOf(F, view);
    Effects.spawn('ring', { p: tip, r0: 32, r1: 4, w: 3, color: pirRgbOf(F), life: 0.15 });
    if (view && view.extra) view.extra.pulse = 1;
  },
  pirSlamFx(F, view) {
    const c = view && view.S ? view.S.sh.slice() : [F.x, F.y - 110];
    const big = F.chargeLv === 2 ? 1.35 : 1;
    Effects.spawn('pirArc', { p: c, r: 114 * big, face: F.face, a0: -126, a1: 38, w: 20 * big, rgb: pirRgbOf(F), life: 0.24 });
    const tip = pirTipOf(F, view);
    pirSparks(tip[0], tip[1], F.chargeLv === 2 ? 16 : 9, { speed: 460 * big, spread: 150, rgb: pirRgbOf(F) });
  },
  pirStepDust(F) {
    Particles.burst(PT.DUST, F.x - F.face * 20, -4, 4, { dir: F.face > 0 ? 180 : 0, spread: 45, speed: 220, size: 13, life: 0.4, alpha: 0.32, rgb: [120, 105, 95] });
    Decals.skid(F.x, 38, F.face);
  },
  pirThrustFx(F, view) {
    const tip = pirTipOf(F, view), big = F.chargeLv === 2 ? 1.4 : 1;
    pirSparks(tip[0], tip[1], F.chargeLv === 2 ? 15 : 8, { dir: F.face > 0 ? -10 : -170, spread: 55, speed: 520 * big, rgb: pirRgbOf(F) });
    Effects.spawn('speedlines', { dir: F.face, life: 0.18 * big, n: F.chargeLv === 2 ? 14 : 7, alpha: 0.34 });
  },
  pirUpperFx(F, view) {
    const c = view && view.S ? view.S.hip.slice() : [F.x, F.y - 80];
    Effects.spawn('pirArc', { p: c, r: 116, face: F.face, a0: 68, a1: -98, w: 18, rgb: pirRgbOf(F), life: 0.22 });
  },
  pirBootFx(F, view) {
    const f = view && view.S && view.S.fF ? view.S.fF : [F.x + F.face * 60, F.y - 40];
    pirSparks(f[0], f[1], 5, { dir: F.face > 0 ? -25 : -155, spread: 60, speed: 320, size: 2.8 });
  },
  pirSweepFx(F) {
    pirSparks(F.x + F.face * 74, -6, 8, { dir: F.face > 0 ? -30 : -150, spread: 70, speed: 380, rgb: pirRgbOf(F) });
    Decals.skid(F.x + F.face * 30, 52, F.face);
  },
  pirPlungeFx(F, view) {
    const tip = pirTipOf(F, view);
    pirSparks(tip[0], tip[1], 8, { dir: -90, spread: 70, speed: 360, rgb: pirRgbOf(F) });
  },
  pirAnvilFloorFx(F, view, e) {
    const r = e && e.o && e.o.r ? e.o.r : 95;
    const x = F.x + F.face * 64;
    Effects.spawn('pirAnvilRing', { x, r1: r * 1.75, w: 7.5, rgb: pirRgbOf(F), life: 0.44 });
    pirSparks(x, -6, 14, { dir: -90, spread: 145, speed: 540, rgb: pirRgbOf(F) });
    Decals.crack(x, 54, 5, 2);
    if (pirK4()) Kairos.wave(x, -8, { amp: 15, r: 230, life: 0.26 });
    Camera.shake(7, 0.2);
    void view;
  },
  pirTongsGrabFx(F, view) {
    const tip = pirTipOf(F, view);
    if (FXD.pirGiantTongs) Effects.spawn('pirGiantTongs', { x: tip[0], y: tip[1], face: F.face, rgb: pirRgbOf(F), hex: pirHexOf(F), scale: 0.85, life: 0.34 });
    pirSparks(tip[0], tip[1], 7, { speed: 360, spread: 180, rgb: pirRgbOf(F) });
  },
});

// ---------- eventos da simulação ----------
Object.assign(FXP.events, {
  pirZoneUp(e, G) {
    const F = G.M.fighters[e.slot];
    pirTag(F.x, F.y - 235, e.zone === 2 ? 'BRANCO!' : 'RUBRO!', e.zone === 2 ? PIR_WHITE : PIR_EMBER, e.zone === 2 ? 26 : 22);
    pirSparks(F.x + F.face * 40, F.y - 105, e.zone === 2 ? 12 : 7, { spread: 240, speed: 380, rgb: e.zone === 2 ? PIR_WHITE_RGB : PIR_EMBER_RGB });
    Sound.sfx('pirSpark', 0.65, { pitch: e.zone === 2 ? 1.25 : 1 });
  },
  pirBellows(e, G) {
    const F = G.M.fighters[e.slot];
    pirTag(F.x, F.y - 225, '+24°', PIR_EMBER, 21);
  },
  pirChargeColossus(e, G) {
    const F = G.M.fighters[e.slot];
    if (e.lv === 2) {
      if (FXD.pirPhantomAnvil) Effects.spawn('pirPhantomAnvil', { slot: F.slot, mv: e.mv, face: F.face, x: F.x + F.face * 92, y: F.y, temp: F.pirTemp > 0 });
      if (F.pirTemp === 0 && F.pirSlag === 0) pirTag(F.x, F.y - 245, '+12° FORJA MÁXIMA!', PIR_WHITE, 23);
      if (pirK4()) {
        Kairos.wave(F.x + F.face * 64, F.y - 80, { amp: 26, r: 380, life: 0.38 });
        Kairos.impactFrame(2, { ink: [18, 14, 16], paper: F.pirTemp > 0 ? [210, 250, 255] : [255, 240, 190] });
      }
      Sound.sfx('pirColossusHit', 0.85);
      Camera.shake(10, 0.26);
    } else {
      pirSparks(F.x + F.face * 60, F.y - 95, 10, { spread: 160, speed: 440, rgb: pirRgbOf(F) });
      Sound.sfx('pirHeavy', 0.65);
    }
  },
  pirQuench(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot];
    pirTag(F.x, F.y - 248, 'AÇO TEMPERADO', PIR_CYAN_HI, 27);
    Effects.spawn('pirSteamPuff', { x: F.x + F.face * 24, y: F.y - 100, r: 150, n: 18, life: 0.65 });
    Effects.spawn('ring', { p: [F.x, F.y - 105], r0: 18, r1: 190, w: 7, color: PIR_CYAN_RGB, life: 0.36 });
    if (pirK4()) {
      Kairos.wave(F.x, F.y - 105, { amp: 22, r: 340, life: 0.34 });
      Kairos.light(F.x, F.y - 110, PIR_CYAN_ARR, 340, 0.45, 0.78);
    }
    if (v && v.extra) v.extra.pulse = 1;
    Sound.sfx('pirQuench', 0.95);
  },
  pirChime(e) {
    pirSparks(e.px, e.py, 8, { spread: 360, speed: 440, size: 3.4, rgb: PIR_CYAN_RGB });
    Effects.spawn('ring', { p: [e.px, e.py], r0: 6, r1: 72, w: 3.5, color: PIR_CYAN_RGB, life: 0.18 });
    Sound.sfx('pirChime', 0.78);
  },
  pirOverheat(e, G) {
    const F = G.M.fighters[e.slot];
    pirTag(F.x, F.y - 245, 'ESCÓRIA!', '#b8adb2', 26);
    Particles.burst(PT.DEBRIS, F.x + F.face * 52, F.y - 100, 9, { dir: -90, spread: 160, speed: 350, size: 5.8, life: 0.75, grav: 1500, rgb: [72, 62, 66] });
    Particles.burst(PT.DUST, F.x + F.face * 48, F.y - 100, 7, { dir: -90, spread: 120, speed: 160, size: 15, life: 0.55, alpha: 0.42, rgb: [90, 82, 86] });
    if (pirK4()) Kairos.debris('pirIngot', F.x + F.face * 52, F.y - 100, 5, { speed: 390, size: 7.5, spread: 180, color: 0x3a3538, life: 0.9 });
    Sound.sfx('pirOverheat', 0.95);
  },
  pirTempEnd(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('pirSteamPuff', { x: F.x + F.face * 30, y: F.y - 100, r: 72, n: 6, life: 0.4 });
    Sound.sfx('pirTempEnd', 0.55);
  },
  pirSlagEnd(e, G) {
    const F = G.M.fighters[e.slot];
    pirSparks(F.x + F.face * 45, F.y - 100, 5, { spread: 180, speed: 260 });
  },
  pirCinderLand(e) {
    if (FXD.pirMagmaCrack) Effects.spawn('pirMagmaCrack', { x: e.px, r: 44, temp: !!e.tempered, life: 0.5 });
    pirSparks(e.px, -4, 7, { dir: -90, spread: 130, speed: 340, size: 3.2, rgb: e.tempered ? PIR_CYAN_RGB : PIR_EMBER_RGB });
  },
});
