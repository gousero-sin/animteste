// Efeitos de Destiny: a linguagem dos impactos é sempre a mesma peça em duas cores. Ankhs de ouro e sol na forma dourada; ankhs
// vermelhas e gotas opacas no Lado Vermelho. Tudo opaco, com contorno de tinta, para ler em palco claro; os brilhos só por cima.
// Aqui ficam os golpes (`mvfx`), os impactos e os eventos das mecânicas. Feitiços maiores em destiny-spells.js; as duas
// cinemáticas em destiny-cine.js.
'use strict';

const DTN_GOLD_HEX = 0xffc93a, DTN_GOLD2_HEX = 0xfff0b0, DTN_BLOOD_HEX = 0xd8152c, DTN_BLOOD2_HEX = 0x4a0509, DTN_SAND_HEX = 0xd9b064;
const DTN_INK_GOLD = [58, 34, 4], DTN_PAPER_GOLD = [255, 226, 120], DTN_INK_RED = [18, 2, 5], DTN_PAPER_RED = [232, 28, 44];

Kairos.defineKind('dtnScarab', T => {
  const s = new T.Shape();
  s.moveTo(0, 0.95); s.quadraticCurveTo(0.76, 0.7, 0.72, -0.1); s.quadraticCurveTo(0.66, -0.78, 0.22, -0.92); s.lineTo(0.24, -1.2); s.lineTo(-0.24, -1.2); s.lineTo(-0.22, -0.92); s.quadraticCurveTo(-0.66, -0.78, -0.72, -0.1); s.quadraticCurveTo(-0.76, 0.7, 0, 0.95);
  return new T.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: false, curveSegments: 6 });
});

Object.assign(PROJ_SFX, { dtnAnkhShot: 'dtnBell', dtnColumn: 'dtnChantS', dtnDisc: 'dtnSunS', dtnScarabs: 'dtnScarabS', dtnSandWave: 'dtnSandS', dtnFurySeal: 'dtnGong' });
Object.assign(MVFX_SFX, {
  dtnSwish: ['dtnWhoosh', 0.4], dtnGather: ['dtnChantS', 0.35], dtnMonSlam: ['dtnWhoosh', 0.9], dtnSunLance: ['dtnSunS', 0.6], dtnWingBeat: ['dtnWhoosh', 0.8],
  dtnCapeSnap: ['dtnWhoosh', 0.4], dtnSandSweep: ['dtnSandS', 0.4], dtnCastFx: ['dtnBell', 0.5], dtnSandGather: ['dtnSandS', 0.7], dtnGroundFx: ['dtnColumnS', 0.5],
  dtnDiscFx: ['dtnSunS', 0.5], dtnChant: ['dtnChantS', 0.8], dtnPrint: ['dtnBell', 0.22], dtnFeathers: ['dtnWhoosh', 0.5], dtnEyeOpen: ['dtnBell', 0.7], dtnScarabBurst: ['dtnScarabS', 0.9],
  dtnOffer: ['dtnBell', 0.6], dtnTombSand: ['dtnSandS', 0.7], dtnTombLid: ['dtnColumnS', 0.6], dtnBark: ['dtnSunS', 0.4], dtnScarabWings: ['dtnScarabS', 0.6], dtnLionClaw: ['dtnWhoosh', 1], dtnFalconWings: ['dtnWhoosh', 0.8],
});

const dtnPalOf = F => dtnPal(F && F.dtnRedT > 0 ? 1 : 0);
const dtnHexOf = red => (red ? [DTN_BLOOD_HEX, DTN_BLOOD_HEX, DTN_BLOOD2_HEX] : [DTN_GOLD_HEX, DTN_GOLD_HEX, DTN_GOLD2_HEX]);
const dtnRgbOf = red => (red ? [235, 40, 55] : [255, 205, 80]);

// faíscas e grãos: ouro que flutua, sangue que cai
function dtnMotes(x, y, n, dir, red, sp = 420, spread = 170) {
  if (red) Particles.burst(PT.BLOOD, x, y, n, { dir, spread, speed: sp, size: 5, life: 0.6, drag: 0.8, grav: 1400, rgb: [200, 18, 40] });
  else Particles.burst(PT.SPARK, x, y, n, { dir, spread, speed: sp, size: 2.6, life: 0.65, drag: 2, grav: 200, rgb: [255, 214, 110] });
}
function dtnSand(x, y, n, dir, sp = 300, spread = 150, red = false) {
  Particles.burst(PT.DUST, x, y, n, { dir, spread, speed: sp, size: 15, life: 0.55, alpha: 0.5, grow: 1.5, drag: 3.2, rgb: red ? [120, 24, 30] : [214, 172, 96] });
  Particles.burst(PT.DEBRIS, x, y, Math.ceil(n / 2), { dir, spread, speed: sp * 1.4, size: 3, life: 0.8, drag: 0.8, grav: 1200, spin: 8, rgb: red ? [90, 12, 18] : [176, 132, 62] });
}

// ---------- formas ----------
// estrela de impacto opaca: tinta por baixo, cor, miolo claro; é a mesma peça nas duas formas
FXD.dtnStar = {
  life: 0.2, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, age / 0.05)), rr = rng(e.seed), n = e.n || 11, R = e.r * grow * (1 + k * 0.2), a0 = e.rot !== undefined ? e.rot : rr() * TAU, pal = dtnPal(e.red ? 1 : 0);
    ctx.translate(e.x, e.y);
    const lens = Array.from({ length: n }, () => 0.62 + rr() * 0.8);
    const star = (q, inner) => {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const a = a0 + i / n * TAU, b = a + Math.PI / n, r = R * lens[i] * q;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.lineTo(Math.cos(b) * R * inner * q, Math.sin(b) * R * inner * q);
      }
      ctx.closePath(); ctx.fill();
    };
    ctx.globalAlpha = Math.min(1, (1 - k) * 2.5);
    ctx.fillStyle = pal.ankhInk; star(1.14, 0.4);
    ctx.fillStyle = pal.ankh; star(1, 0.36);
    ctx.fillStyle = pal.ankhHi; star(0.62 * (1 - k * 0.4), 0.42);
    ctx.fillStyle = '#ffffff'; star(0.3 * (1 - k * 0.6), 0.5);
  },
};
// anel opaco com contorno, deitável no chão
FXD.dtnRing = {
  life: 0.3, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, r = lerp(e.r0, e.r1, Ease.o(k)), pal = dtnPal(e.red ? 1 : 0), w = (e.w || 6) * (1 - k * 0.7);
    ctx.translate(e.x, e.y); ctx.scale(1, e.squash || 1);
    ctx.globalAlpha = Math.min(1, (1 - k) * 2);
    for (const [lw, col] of [[w * 1.8, pal.ankhInk], [w, pal.ankh], [w * 0.34, pal.ankhHi]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
  },
};
// ankhs soltas que saem do ponto do impacto: movimento calculado pela idade, cada uma com sua rotação
FXD.dtnBits = {
  life: 0.7, layer: 'front',
  draw(ctx, e, age) {
    const rr = rng(e.seed), k = age / e.life, dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread !== undefined ? e.spread : 360) * DEG, sp = e.speed || 420, grav = e.grav !== undefined ? e.grav : 700, pal = dtnPal(e.red ? 1 : 0);
    for (let i = 0; i < e.n; i++) {
      const a = dir + (rr() - 0.5) * spread, v = sp * (0.45 + rr() * 0.75), drag = 2.4 + rr(), spin = (rr() - 0.5) * 12, s = (e.size || 9) * (0.7 + rr() * 0.6);
      const q = (1 - Math.exp(-drag * age)) / drag, x = e.x + Math.cos(a) * v * q, y = e.y + Math.sin(a) * v * q + grav * age * age * 0.5;
      ctx.globalAlpha = Math.min(1, (1 - k) * 2.4);
      drawDtnAnkhPal(ctx, x, y, s * (1 - k * 0.3), spin * age, pal);
    }
  },
};
// gotas opacas (magia de sangue): caem pesadas
FXD.dtnDrops = {
  life: 0.7, layer: 'front',
  draw(ctx, e, age) {
    const rr = rng(e.seed), k = age / e.life, dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread !== undefined ? e.spread : 200) * DEG, sp = e.speed || 520;
    for (let i = 0; i < e.n; i++) {
      const a = dir + (rr() - 0.5) * spread, v = sp * (0.4 + rr() * 0.8), s = (e.size || 6) * (0.6 + rr() * 0.8), vx = Math.cos(a) * v, vy = Math.sin(a) * v + 1500 * age;
      const x = e.x + Math.cos(a) * v * age, y = Math.min(-2, e.y + Math.sin(a) * v * age + 750 * age * age), rot = Math.atan2(vy, vx);
      ctx.globalAlpha = Math.min(1, (1 - k) * 3);
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.fillStyle = '#2a0408'; ctx.beginPath(); ctx.ellipse(0, 0, s * 1.7, s * 0.95, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#d8152c'; ctx.beginPath(); ctx.ellipse(0, 0, s * 1.4, s * 0.66, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ff8a7a'; ctx.beginPath(); ctx.ellipse(s * 0.4, -s * 0.2, s * 0.4, s * 0.16, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
  },
};
// a ankh gravada no chão: acende e some devagar
FXD.dtnFloorAnkh = {
  life: 1.3, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, inn = Ease.back(Math.min(1, age / 0.14)), a = Math.min(1, (1 - k) * 2.2), pal = dtnPal(e.red ? 1 : 0), s = (e.size || 26) * inn;
    ctx.translate(e.x, -3); ctx.scale(1, 0.3);
    ctx.globalAlpha = a;
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 2);
    g.addColorStop(0, `rgba(${pal.rgb},0.5)`); g.addColorStop(1, `rgba(${pal.rgb},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, s * 2, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    drawDtnAnkhPal(ctx, 0, 0, s, Math.PI / 2 * (e.flip || 1), pal);
  },
};
// penas de ouro: planam
FXD.dtnPlumes = {
  life: 1, layer: 'front',
  draw(ctx, e, age) {
    const rr = rng(e.seed), k = age / e.life, pal = dtnPal(e.red ? 1 : 0);
    for (let i = 0; i < e.n; i++) {
      const a = (e.dir !== undefined ? e.dir : -90) * DEG + (rr() - 0.5) * 2.2, v = (e.speed || 320) * (0.4 + rr() * 0.8), drag = 3 + rr(), ph = rr() * TAU, q = (1 - Math.exp(-drag * age)) / drag;
      const x = e.x + Math.cos(a) * v * q + Math.sin(age * 4 + ph) * 12 * k, y = e.y + Math.sin(a) * v * q + 110 * age * age;
      ctx.globalAlpha = Math.min(1, (1 - k) * 2.2);
      ctx.save(); ctx.translate(x, y); ctx.rotate(ph + Math.sin(age * 3 + ph) * 0.8);
      drawDtnFeather(ctx, 0, 0, (e.size || 10) * (0.8 + rr() * 0.5), pal);
      ctx.restore();
    }
  },
};

// ---------- impactos ----------
function dtnHitAnkh(red, x, y, dir, big, scale) {
  Effects.spawn('dtnStar', { x, y, r: 46 * scale, red, n: 9 + Math.round(scale * 3), rot: dir > 0 ? 0.2 : 2.9 });
  Effects.spawn('dtnRing', { x, y, r0: 10 * scale, r1: 82 * scale, w: 5 + scale * 2, red, life: 0.28 });
  Effects.spawn('dtnBits', { x, y, n: Math.round(3 + scale * 4), dir: dir > 0 ? -35 : 215, spread: 170, speed: 320 + scale * 160, size: 8 + scale * 3, red });
  dtnMotes(x, y, Math.round(6 + scale * 8), dir > 0 ? -30 : 210, red, 500 * scale);
  if (red) {
    Effects.spawn('dtnDrops', { x, y, n: Math.round(6 + scale * 8), dir: dir > 0 ? -35 : 215, spread: 150, speed: 420 + scale * 200, size: 4 + scale * 2 });
    bloodSpray(x, y, Math.round(6 + scale * 8), dir, 620);
  } else bloodSpray(x, y, Math.round(2 + scale * 2), dir, 460);
}
const dtnHitFamily = (red) => ({
  fx(x, y, dir, big) { dtnHitAnkh(red, x, y, dir, big, 1); },
  big(x, y, dir, big) {
    dtnHitAnkh(red, x, y, dir, big, 1.5);
    Kairos.debris('ankh', x, y, 7, { dir: dir > 0 ? -40 : 220, spread: 150, speed: 680, size: 13, colors: dtnHexOf(red), life: 1.5, vz: 460 });
  },
  huge(x, y, dir, big) {
    dtnHitAnkh(red, x, y, dir, big, 2.3);
    Effects.spawn('dtnRing', { x, y, r0: 26, r1: 300, w: 11, red, life: 0.42 });
    Kairos.debris('ankh', x, y, 16, { spread: 300, speed: 900, size: 17, colors: dtnHexOf(red), life: 1.8, vz: 620 });
    if (red) Kairos.debris('drop', x, y, 10, { spread: 280, speed: 760, size: 8, color: DTN_BLOOD_HEX, life: 1 });
    Kairos.light(x, y, red ? [255, 40, 50] : [255, 210, 110], 460, 0.45, 0.8);
    Decals.crack(x, 90, 8, 4);
  },
});
const dtnFamG = dtnHitFamily(false), dtnFamR = dtnHitFamily(true);
function dtnSandImpact(red, x, y, dir, big) {
  dtnSand(x, y, 12 + big * 6, dir > 0 ? -30 : 210, 420, 170, red);
  Effects.spawn('dtnStar', { x, y, r: 40 + big * 10, red, n: 8 });
  Effects.spawn('dtnBits', { x, y, n: 3, dir: -90, spread: 200, speed: 300, size: 8, red });
  Kairos.debris('rock', x, y, 5 + big * 3, { speed: 460, size: 7, color: red ? 0x6a1218 : DTN_SAND_HEX, life: 1.1 });
  bloodSpray(x, y, red ? 8 : 2, dir, 460);
}
function dtnBootImpact(red, x, y, dir, big) {
  Effects.spawn('dtnStar', { x, y, r: 42 + big * 10, red, n: 7, rot: dir > 0 ? 0 : Math.PI });
  Effects.spawn('dtnRing', { x, y, r0: 8, r1: 66, w: 5, red, squash: 0.6, life: 0.22 });
  dtnMotes(x, y, 8, dir > 0 ? -20 : 200, red, 480);
  bloodSpray(x, y, red ? 8 : 3, dir, 520);
}
function dtnScarabImpact(red, x, y, dir) {
  Effects.spawn('dtnStar', { x, y, r: 30, red, n: 6 });
  Kairos.debris('dtnScarab', x, y, 5, { spread: 240, speed: 520, size: 8, color: red ? 0x7a0a18 : 0x1e5cb8, life: 1 });
  bloodSpray(x, y, red ? 6 : 2, dir, 420);
}
function dtnEyeImpact(red, x, y, dir, big) {
  Effects.spawn('dtnEyeFlash', { x, y, r: 62, red });
  Effects.spawn('dtnRing', { x, y, r0: 16, r1: 130, w: 6, red, life: 0.34 });
  bloodSpray(x, y, red ? 6 : 2, dir, 420);
  void big;
}
function dtnSunImpact(red, x, y, dir, big) {
  dtnHitAnkh(red, x, y, dir, big, 1.4);
  Kairos.light(x, y, red ? [255, 50, 50] : [255, 225, 130], 340, 0.3, 0.7);
  Effects.spawn('dtnRays', { x, y, r: 120, red, life: 0.24 });
}
Object.assign(FXP.hitTypes, {
  dtnAnkhFx: dtnFamG.fx, dtnAnkhBig: dtnFamG.big, dtnAnkhHuge: dtnFamG.huge,
  dtnBloodFx: dtnFamR.fx, dtnBloodBig: dtnFamR.big, dtnBloodHuge: dtnFamR.huge,
  dtnSandFx: (x, y, d, b) => dtnSandImpact(false, x, y, d, b), dtnBloodSand: (x, y, d, b) => dtnSandImpact(true, x, y, d, b),
  dtnBootFx: (x, y, d, b) => dtnBootImpact(false, x, y, d, b), dtnBootRed: (x, y, d, b) => dtnBootImpact(true, x, y, d, b),
  dtnScarabFx: (x, y, d) => dtnScarabImpact(false, x, y, d), dtnScarabRed: (x, y, d) => dtnScarabImpact(true, x, y, d),
  dtnEyeFx: (x, y, d, b) => dtnEyeImpact(false, x, y, d, b), dtnEyeRed: (x, y, d, b) => dtnEyeImpact(true, x, y, d, b),
  dtnSunFx: (x, y, d, b) => dtnSunImpact(false, x, y, d, b), dtnSunRed: (x, y, d, b) => dtnSunImpact(true, x, y, d, b),
});

// ---------- gestos dos golpes ----------
const dtnEx = (view, key, v) => { if (view.extra) view.extra[key] = Math.max(view.extra[key] || 0, v); };
const dtnRed = F => F.dtnRedT > 0;
FXP.moves.dtnSwish = (F, view) => { dtnEx(view, 'snap', 0.3); };
FXP.moves.dtnCapeSnap = (F, view) => { dtnEx(view, 'snap', 1); };
FXP.moves.dtnGather = (F, view) => {
  Effects.spawn('charge', { follow: () => view.S.hF, life: 0.3, r: 90, n: 16, color: dtnPalOf(F).rgb });
  dtnEx(view, 'flare', 0.25);
};
FXP.moves.dtnCastFx = (F, view) => {
  const S = view.S;
  Effects.spawn('dtnRing', { x: S.hF[0], y: S.hF[1], r0: 8, r1: 54, w: 4, red: dtnRed(F), life: 0.2 });
  dtnMotes(S.hF[0], S.hF[1], 7, F.face > 0 ? 0 : 180, dtnRed(F), 360, 60);
  if (view.extra) view.extra.swarm.kick(S.hF[0], S.hF[1], 240);
};
FXP.moves.dtnMonSlam = (F, view) => {
  dtnEx(view, 'flare', 0.5);
  dtnEx(view, 'snap', 0.6);
  Kairos.gust(F.x, 500, 400);
  const x = F.x + F.face * 90;
  Particles.burst(PT.DUST, x, -4, 8, { dir: -90, spread: 170, speed: 220, size: 15, life: 0.5, alpha: 0.4, grow: 1.5, drag: 3.2, rgb: DUST_RGB });
};
FXP.moves.dtnSunLance = (F, view) => {
  dtnEx(view, 'snap', 1);
  const S = view.S;
  Kairos.light(S.hF[0] + F.face * 120, S.hF[1], dtnRgbOf(dtnRed(F)), 320, 0.3, 0.6);
  Effects.spawn('dtnBits', { x: S.hF[0], y: S.hF[1], n: 5, dir: F.face > 0 ? 0 : 180, spread: 60, speed: 620, size: 9, red: dtnRed(F), grav: 300 });
};
FXP.moves.dtnWingBeat = (F, view) => {
  dtnEx(view, 'flare', 0.8);
  Effects.spawn('dtnWing', { F, view, life: 0.36, side: 1, red: dtnRed(F), up: true });
  Effects.spawn('dtnPlumes', { x: F.x + F.face * 60, y: F.y - 100, n: 7, red: dtnRed(F), speed: 420 });
};
FXP.moves.dtnSandSweep = (F) => { dtnSand(F.x + F.face * 60, -6, 8, -90, 300, 170, dtnRed(F)); };
FXP.moves.dtnPrint = (F) => {
  Effects.spawn('dtnFloorAnkh', { x: F.x + F.face * 10, red: dtnRed(F), size: 20 });
  dtnSand(F.x, -3, 3, F.face > 0 ? 180 : 0, 180, 40, dtnRed(F));
};
FXP.moves.dtnFeathers = (F, view) => {
  const S = view.S;
  Effects.spawn('dtnPlumes', { x: S.hip[0], y: S.hip[1] - 20, n: 6, red: dtnRed(F), speed: 340 });
};
FXP.moves.dtnSandGather = (F) => {
  dtnSand(F.x, F.y - 60, 10, -90, 240, 300, dtnRed(F));
  Effects.spawn('dtnBits', { x: F.x, y: F.y - 90, n: 4, speed: 200, size: 7, red: dtnRed(F), grav: 200 });
};
FXP.moves.dtnGroundFx = (F, view) => {
  const S = view.S, x = S.hF[0];
  Effects.spawn('dtnRing', { x, y: -3, r0: 14, r1: 110, w: 6, squash: 0.24, red: dtnRed(F), life: 0.3 });
  dtnSand(x, -5, 10, -90, 360, 150, dtnRed(F));
  Decals.crack(x, 60, 6, 2);
};
FXP.moves.dtnDiscFx = (F, view) => {
  dtnEx(view, 'flare', 0.6);
  const S = view.S;
  Effects.spawn('dtnRays', { x: S.hF[0], y: S.hF[1] - 40, r: 110, red: dtnRed(F), life: 0.26 });
};
FXP.moves.dtnChant = (F, view) => {
  Effects.spawn('charge', { follow: () => view.S.neck, life: 0.26, r: 110, n: 14, color: dtnPalOf(F).rgb });
};
FXP.moves.dtnEyeOpen = (F, view) => {
  const S = view.S, x = S.sigil ? S.sigil[0] : S.hF[0], y = S.sigil ? S.sigil[1] : S.hF[1];
  Effects.spawn('dtnEyeFlash', { x, y, r: 78, red: dtnRed(F), life: 0.42 });
  Kairos.light(x, y, dtnRgbOf(dtnRed(F)), 280, 0.3, 0.5);
};
FXP.moves.dtnScarabBurst = (F) => {
  const x = F.x + F.face * 80;
  Kairos.debris('dtnScarab', x, -10, 8, { dir: F.face > 0 ? -30 : 210, spread: 110, speed: 620, size: 8, color: dtnRed(F) ? 0x7a0a18 : 0x1e5cb8, life: 1 });
  dtnSand(x, -6, 8, -90, 280, 140, dtnRed(F));
};

// ---------- eventos das mecânicas ----------
FXP.events.dtnAnkhGain = (e, G) => {
  const v = G.views[e.slot], ex = v && v.extra;
  if (ex) ex.litPop = 1;
  const c = v.S.neck;
  Effects.spawn('dtnBits', { x: c[0], y: c[1], n: 2, speed: 140, size: 8, grav: 0, life: 0.4 });
  Sound.sfx('dtnBell', e.full ? 0.8 : 0.28);
  if (e.full) Effects.spawn('popText', { p: [c[0], c[1] - 120], text: 'SEIS ANKHS', color: '255,226,120', size: 30, life: 0.9 });
};
FXP.events.dtnAnkhLost = (e, G) => {
  const F = G.M.fighters[e.slot];
  Kairos.debris('ankh', F.x, F.y - 110, 1, { speed: 520, size: 14, color: DTN_GOLD_HEX, life: 1.6, vz: 180 });
  Effects.spawn('dtnBits', { x: F.x, y: F.y - 110, n: 1, speed: 340, size: 11 });
  Sound.sfx('dtnBell', 0.2);
};
FXP.events.dtnStack = (e, G) => {
  const v = G.views[e.slot], ex = v && v.extra, c = v.S.neck;
  if (ex) ex.litPop = 1;
  Effects.spawn('dtnRing', { x: c[0], y: c[1], r0: 8, r1: 56, w: 4, red: true, life: 0.22 });
  Sound.sfx('dtnHeartS', e.full ? 1 : 0.36);
  if (e.full) {
    Effects.spawn('popText', { p: [c[0], c[1] - 120], text: 'FÚRIA PRONTA', color: '255,190,120', size: 34, life: 1.2 });
    Kairos.grade('blood', 0.5, 0.6);
    Kairos.wave(c[0], c[1], { amp: 12, r: 260, life: 0.4 });
    ScreenFX.doFlash(0.14, '255,120,110');
  }
};
FXP.events.dtnBleed = (e, G) => {
  const v = G.views[e.slot], h = v.S.hF;
  Effects.spawn('dtnDrops', { x: h[0], y: h[1], n: 4, dir: 90, spread: 80, speed: 140, size: 3.4 });
  Sound.sfx('dtnBloodS', 0.22);
};
FXP.events.dtnEyeOn = (e, G) => {
  const v = G.views[e.slot];
  Effects.spawn('dtnEyeMark', { O: G.M.fighters[e.slot], view: v, red: e.red });
};
FXP.events.dtnPinEnd = () => { Sound.sfx('dtnSandS', 0.3); };
FXP.events.dtnScaleOn = (e, G) => {
  const v = G.views[e.slot], F = G.M.fighters[e.slot];
  if (v.extra) v.extra.flare = 0.5;
  Effects.spawn('dtnRing', { x: F.x, y: F.y - 96, r0: 30, r1: 150, w: 5, red: e.red, life: 0.28 });
  Sound.sfx('dtnScaleS', 0.8);
};
FXP.events.dtnScaleHit = (e, G) => {
  const v = G.views[e.slot];
  if (v.extra) v.extra.scaleHit = 1;
  Effects.spawn('dtnStar', { x: e.px, y: e.py, r: 34, red: e.red, n: 7 });
  Effects.spawn('dtnBits', { x: e.px, y: e.py, n: 3, speed: 260, size: 8, red: e.red });
  Sound.sfx('dtnScaleS', 0.9);
  Camera.shake(4, 0.14);
};
FXP.events.dtnScaleEnd = (e) => { if (e.why === 'broke') Sound.sfx('dtnGong', 0.5); };
FXP.events.dtnSandLand = (e) => {
  Effects.spawn('dtnSandBand', { x: e.px, red: e.red, life: 0.32 });
  dtnSand(e.px, -6, 14, -90, 460, 170, e.red);
  Decals.crack(e.px, 80, 6, 3);
  Camera.shake(7, 0.2);
  Sound.sfx('dtnColumnS', 0.6);
};

// ---------- locomoção com assinatura ----------
FXP.moves['jump.destiny'] = (F, view, e) => {
  if (e.n === 2) {
    Effects.spawn('dtnFloorAnkh', { x: F.x, red: dtnRed(F), size: 24, life: 0.6 });
    Effects.spawn('dtnRing', { x: F.x, y: F.y - 6, r0: 10, r1: 58, w: 4, squash: 0.3, red: dtnRed(F), life: 0.26 });
  }
};
FXP.moves['land.destiny'] = (F, view, e) => {
  if ((e.v || 0) > 900) Effects.spawn('dtnFloorAnkh', { x: F.x, red: dtnRed(F), size: 30 });
};
FXP.moves['dash.destiny'] = (F) => { dtnSand(F.x, -3, 8, F.face > 0 ? 180 : 0, 300, 50, dtnRed(F)); };
// correndo, cada passada deixa uma ankh no chão; no sangue, gotas. A entrada e a vitória têm o sol nascendo atrás
FXP.moves['frame.destiny'] = (F, view) => {
  const ex = view.extra;
  if (!ex || G.M.hitstop > 0) return;
  if (F.st === 'run' && (ex.printT = (ex.printT || 0) + 1) % 11 === 0) Effects.spawn('dtnFloorAnkh', { x: F.x, red: F.dtnRedT > 0, size: 15, life: 0.8 });
  if (F.dtnRedT > 0 && ex.t % 8 === 0) {
    const S = view.S;
    Particles.burst(PT.BLOOD, S.hF[0], S.hF[1], 1, { dir: 90, spread: 30, speed: 40, size: 4, life: 0.5, grav: 1300, rgb: [190, 16, 36] });
    Particles.burst(PT.SMOKE, S.hip[0], S.hip[1], 1, { dir: -90, spread: 60, speed: 60, size: 22, life: 0.5, alpha: 0.24, grow: 1.4, rgb: [40, 6, 10], w: 40, h: 90 });
  }
  if ((F.st === 'intro' || F.st === 'victory') && F.sf === 80) Effects.spawn('dtnRiseSun', { F, x: F.x, y: F.y - 150, red: F.dtnRedT > 0 });
};
