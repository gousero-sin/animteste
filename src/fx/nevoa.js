// Monge da Névoa — impactos, projéteis e os eventos da mecânica (o Ciclo da Névoa).
// Linguagem: GOTA EM PAPEL OLEADO (o pingo: gota que estala e espirra em coroa pequena), VAPOR (fiapos que sobem e se
// abrem; escaldante em Fervura, com brasa âmbar), NÉVOA (bolhas anil translúcidas com contorno de tinta) e CHUVA (riscos
// finos e gotas penduradas). Nada fica no chão: gota, garoa e anel d'água somem com respingo (poça é da Iara).
// Combos fluidos em fx/nevoa-combo.js; o supremo em fx/nevoa-cine.js.
'use strict';

const nvoK4 = () => typeof Kairos !== 'undefined';
const NVO_STEAM_RGB = '232,236,246', NVO_SCALD_RGB = '255,190,140';

Object.assign(PROJ_SFX, { nvoSpray: 'nvoSpray', nvoPour: 'nvoDrip' });
Object.assign(MVFX_SFX, {
  nvoTipFx: ['nvoDrip', 0.25], nvoShakeFx: ['nvoShut', 0.3], nvoSwingFx: ['nvoMist', 0.35], nvoSlideFx: ['nvoMist', 0.3], nvoGeyserFx: ['nvoHiss', 0.6],
  nvoOpenFx: ['nvoOpen', 0.7], nvoShutFx: ['nvoShut', 0.7], nvoMistStep: ['nvoMist', 0.7], nvoSteamPuff: ['nvoHiss', 0.35], nvoBoilUp: ['nvoBoil', 0.6],
  nvoBurstFx: ['nvoHiss', 0.8], nvoAscendFx: ['nvoVapor', 0.6], nvoSitFx: ['nvoTummo', 0.8], nvoSteamPalmFx: ['nvoHiss', 0.7], nvoStoneFx: ['nvoDrip', 0.5],
  nvoPourFx: ['nvoGutter', 0.5], nvoXCall: ['nvoOpen', 0.6], nvoAnkleFx: ['nvoDrip', 0.3], nvoTwirlFx: ['nvoMist', 0.4], nvoGutterFx: ['nvoGutter', 0.5],
  nvoGutterLand: ['nvoDrop', 0.8], nvoVaporFx: ['nvoVapor', 0.9], nvoCondenseFx: ['nvoCondense', 0.9], nvoScreenOpen: ['nvoOpen', 0.8], nvoSereneFx: ['nvoMist', 0.5],
  nvoKickArc: ['nvoMist', 0.25], nvoSweepFx: ['nvoMist', 0.35], nvoFloorTouch: ['nvoDrip', 0.2],
});
Object.assign(ELEMENT_SFX, { nvoTap: 'nvoDrip', nvoHeavy: 'nvoDrop', nvoSteam: 'nvoHiss', nvoRain: 'nvoDrip', nvoSpray: 'nvoDrip', nvoCold: 'nvoCold', nvoXHit: 'nvoXPalm' });

// ---------- peças ----------
// gotas que voam e caem: lágrima d'água com brilho; ao tocar o chão viram um anelzinho e somem (nunca poça)
FXD.nvoDrops = {
  layer: 'front', life: 0.8,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 8, g = e.grav !== undefined ? e.grav : 1500, dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread || 120) * DEG;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * spread, sp = (e.speed || 400) * (0.35 + rr() * 0.65), sz = (e.size || 4) * (0.6 + rr() * 0.8);
      const vx = Math.cos(a) * sp, vy = Math.sin(a) * sp, x = e.x + vx * age, y = e.y + vy * age + 0.5 * g * age * age;
      if (y >= 0) {
        const tg = (-vy + Math.sqrt(Math.max(0, vy * vy - 2 * g * e.y))) / g, ta = age - (tg > 0 ? tg : age);
        if (ta < 0.12) { ctx.strokeStyle = `rgba(${e.rgb || NVO_ANIL_RGB},${0.6 * (1 - ta / 0.12)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(e.x + vx * (age - ta), 1, sz * (1 + ta * 30), sz * 0.3, 0, 0, TAU); ctx.stroke(); }
        continue;
      }
      const cvy = vy + g * age, sv = Math.hypot(vx, cvy) || 1, tail = Math.min(16, sv * 0.02) * (sz / 4);
      ctx.globalAlpha = Math.min(1, (e.life - age) / 0.2);
      ctx.strokeStyle = 'rgba(13,16,19,0.7)'; ctx.lineWidth = sz * 0.9 + 1.6;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx / sv * tail, y - cvy / sv * tail); ctx.stroke();
      ctx.strokeStyle = `rgba(${e.rgb || NVO_ANIL_RGB},0.95)`; ctx.lineWidth = sz * 0.9;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx / sv * tail, y - cvy / sv * tail); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; circle(ctx, x, y, sz * 0.25); ctx.fill();
    }
  },
};
// névoa: bolhas anil que crescem e somem (contorno de tinta fino para ler no claro)
FXD.nvoMist = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 6, R = e.r || 40, rgb = e.rgb || NVO_MIST_RGB;
    for (let i = 0; i < n; i++) {
      const a = rr() * TAU, d = R * (0.2 + rr() * 0.8) * (0.6 + k * 0.8), r = R * (0.3 + rr() * 0.35) * (0.6 + Ease.o(k) * 0.9);
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.6 - k * (e.rise || 30);
      ctx.globalAlpha = (1 - k) * (e.alpha || 0.6);
      ctx.fillStyle = `rgba(${rgb},0.8)`; circle(ctx, px, py, r); ctx.fill();
      ctx.strokeStyle = 'rgba(13,16,19,0.25)'; ctx.lineWidth = 1; ctx.stroke();
    }
  },
};
// vapor que sobe (escaldante em Fervura): fiapos ondulados
FXD.nvoSteam = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 5, H = e.h || 120;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const ox = (rr() - 0.5) * (e.w || 60), ph = rr() * TAU, top = y - H * Ease.o(Math.min(1, k * 1.4)) * (0.6 + rr() * 0.4);
      ctx.globalAlpha = (1 - k) * 0.85;
      ctx.strokeStyle = `rgba(${e.hot ? NVO_SCALD_RGB : NVO_STEAM_RGB},0.8)`; ctx.lineWidth = (e.lw || 7) * (1 - k * 0.5);
      ctx.beginPath(); ctx.moveTo(x + ox, y);
      for (let s = 1; s <= 6; s++) { const v = s / 6; ctx.lineTo(x + ox + Math.sin(ph + v * 5 + age * 6) * 10 * v, lerp(y, top, v)); }
      ctx.stroke();
    }
  },
};
// anel d'água: achatado no chão (ou de pé no ar), cresce e some — nunca vira poça
FXD.nvoRingW = {
  layer: 'back', life: 0.45,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r0 || 10) + ((e.r1 || 110) - (e.r0 || 10)) * Ease.o(k);
    ctx.globalAlpha = (1 - k) * (e.alpha || 1);
    ctx.translate(e.x, e.y !== undefined ? e.y : 3); ctx.scale(1, e.squash || 0.18);
    for (let i = 0; i < (e.rings || 2); i++) {
      const rr = r * (1 - i * 0.28);
      ctx.lineWidth = (e.w || 6) * (1 - k * 0.5); ctx.strokeStyle = 'rgba(13,16,19,0.75)'; circle(ctx, 0, 0, rr + 1); ctx.stroke();
      ctx.lineWidth *= 0.6; ctx.strokeStyle = `rgba(${NVO_ANIL_RGB},0.95)`; circle(ctx, 0, 0, rr); ctx.stroke();
    }
  },
};
// coroa de respingo: dedos d'água que sobem e caem do ponto
FXD.nvoCrown = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), n = e.n || 8, R = (e.r || 50) * (0.4 + 0.8 * Ease.o(Math.min(1, k * 2))), rr = rng(e.seed);
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = (e.dir !== undefined ? e.dir : -90) * DEG + (i / (n - 1) - 0.5) * (e.spread || 150) * DEG, L = R * (0.7 + rr() * 0.6);
      const tip = [x + Math.cos(a) * L, y + Math.sin(a) * L + k * k * 40], mid = [x + Math.cos(a) * L * 0.55, y + Math.sin(a) * L * 0.55];
      ctx.strokeStyle = `rgba(${NVO_ANIL_RGB},0.85)`; ctx.lineWidth = 5 * (1 - k * 0.6);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(mid[0], mid[1] - 6, tip[0], tip[1]); ctx.stroke();
      ctx.fillStyle = 'rgba(240,245,255,0.95)'; circle(ctx, tip[0], tip[1], 3 * (1 - k * 0.5)); ctx.fill();
    }
  },
};
// arco d'água do golpe (a haste e o pé que passam)
FXD.nvoArc = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 90, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -70) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 60) * DEG, u = Ease.o(Math.min(1, k * 2.4));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.6 - k * 0.3));
    const W = (e.w || 14) * (1 - k * 0.5), inner = [], outer = [];
    for (let i = 0; i <= 12; i++) {
      const v = i / 12, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.15));
      inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]);
      outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
    }
    ctx.globalAlpha = 1 - k * k;
    poly(ctx, inner.concat(outer.slice().reverse())); ctx.closePath();
    ctx.fillStyle = `rgba(${e.rgb || NVO_ANIL_RGB},0.6)`; ctx.fill();
    ctx.strokeStyle = 'rgba(13,16,19,0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; poly(ctx, outer.slice(4)); ctx.stroke();
  },
};
// texto no mundo (FERVURA, CORPO FRIO, DISSIPADO, +calor)
FXD.nvoTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = NVO_INK; ctx.strokeText(e.text, x, y - k * 24);
    ctx.fillStyle = e.color || '#dfe4ea'; ctx.fillText(e.text, x, y - k * 24);
  },
};
// uma gota grossa que cai de um ponto até o chão e respinga (entrada, ciclo completo)
FXD.nvoFallDrop = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const y = e.y + (e.v || 700) * age + 900 * age * age, x = e.x;
    if (y >= 0) return;
    ctx.globalAlpha = Math.min(1, (e.life - age) / 0.1);
    nvoTear(ctx, x, y, e.r || 6, 1);
  },
};

const nvoHeadOf = (F, view) => (view && view.S ? view.S.head : [F.x, F.y - 170]);
const nvoHandOf = view => (view.S.tip || view.extra && view.extra.dTip || view.S.hF);
function nvoDropsFx(x, y, n, o = {}) { Effects.spawn('nvoDrops', Object.assign({ x, y, n, seed: (x * 7 + y * 3 + n) | 0 }, o)); }
function nvoMistFx(x, y, r, o = {}) { Effects.spawn('nvoMist', Object.assign({ p: [x, y], r, seed: (x * 5 + y) | 0 }, o)); }
function nvoTagFx(x, y, text, color, size) { Effects.spawn('nvoTag', { p: [x, y], text, color, size, life: 1 }); }

// ---------- impactos ----------
function nvoHitCore(x, y, dir, dmg, s, big) {
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 34)), dir);
  nvoDropsFx(x, y, Math.round(4 + s * 5), { dir: dir > 0 ? -40 : -140, spread: 110, speed: 400 * s, size: 3.4 + s });
  if (big >= 2) {
    if (nvoK4()) { Kairos.impactFrame(2, { ink: [13, 16, 19], paper: [214, 222, 246] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 16, r: 280, life: 0.3 }); }
    Effects.spawn('nvoCrown', { p: [x, y], r: 80, n: 11, dir: dir > 0 ? -60 : -120 });
    Camera.shake(10, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  nvoTap: (x, y, dir, big, dmg) => { nvoHitCore(x, y, dir, dmg, 0.7, big); Effects.spawn('nvoCrown', { p: [x, y], r: 26, n: 6, dir: dir > 0 ? -20 : -160, spread: 110, life: 0.25 }); },
  nvoSplash: (x, y, dir, big, dmg) => { nvoHitCore(x, y, dir, dmg, 1 + big * 0.2, big); Effects.spawn('nvoArc', { p: [x - dir * 40, y], r: 60, face: dir, a0: -70, a1: 60, w: 12 }); },
  nvoHeavy: (x, y, dir, big, dmg) => {
    nvoHitCore(x, y, dir, dmg, 1.2 + big * 0.3, big);
    Effects.spawn('nvoCrown', { p: [x, y], r: 60 + big * 20, n: 9, dir: dir > 0 ? -50 : -130, spread: 140 });
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 80 + big * 30, w: 4, color: NVO_ANIL_RGB, life: 0.2 });
    if (nvoK4() && big) { Kairos.light(x, y, [143, 162, 230], 220, 0.22, 0.5); Kairos.debris('drop', x, y, 3 + big, { speed: 480, size: 7, spread: 220, color: 0x8fa2e6, life: 1 }); }
    if (big) Camera.shake(5 + big * 3, 0.2);
  },
  nvoSteam: (x, y, dir, big, dmg) => {
    nvoHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big);
    Effects.spawn('nvoSteam', { p: [x, y + 20], n: 5, h: 110, w: 60, hot: true, seed: (x | 0) });
    nvoMistFx(x, y, 40, { rgb: NVO_STEAM_RGB, alpha: 0.5 });
  },
  nvoRain: (x, y, dir, big, dmg) => { nvoHitCore(x, y, dir, dmg, 0.6, big); Effects.spawn('nvoCrown', { p: [x, y - 10], r: 34, n: 7, life: 0.3 }); },
  nvoSpray: (x, y, dir, big, dmg) => { nvoHitCore(x, y, dir, dmg, 0.7, big); nvoDropsFx(x, y, 6, { dir: dir > 0 ? -20 : -160, spread: 70, speed: 300, size: 3 }); },
  nvoCold: (x, y, dir, big, dmg) => {
    nvoHitCore(x, y, dir, dmg, 0.6, big);
    nvoMistFx(x, y, 34, { rgb: NVO_COLD_RGB, alpha: 0.45, rise: 6 });
  },
  nvoPourHit: (x, y, dir, big, dmg) => {
    nvoHitCore(x, y, dir, dmg, 1.4, Math.max(2, big));
    nvoDropsFx(x, y - 100, 24, { dir: 90, spread: 70, speed: 500, size: 5, life: 0.9 });
  },
  nvoBead: (x, y, dir, big, dmg) => { nvoHitCore(x, y, dir, dmg, 0.6, big); Effects.spawn('ring', { p: [x, y], r0: 4, r1: 34, w: 3, color: NVO_AMBER_RGB, life: 0.16 }); },
  nvoBurst: (x, y, dir, big, dmg) => { nvoHitCore(x, y, dir, dmg, 1.3, Math.max(2, big)); nvoDropsFx(x, y, 18, { spread: 360, speed: 520, size: 4.4 }); },
  nvoDew: (x, y, dir, big, dmg) => { nvoHitCore(x, y, dir, dmg, 0.6, big); nvoDropsFx(x, y, 5, { dir: 90, spread: 60, speed: 120, size: 3 }); },
  nvoRing: (x, y, dir, big, dmg) => { nvoHitCore(x, y, dir, dmg, 0.9, big); Effects.spawn('nvoCrown', { p: [x, -6], r: 40, n: 8 }); },
  nvoRingBig: (x, y, dir, big, dmg) => { nvoHitCore(x, y, dir, dmg, 1.3, Math.max(2, big)); Effects.spawn('nvoCrown', { p: [x, -6], r: 90, n: 12, spread: 170 }); },
  nvoHairMist: (x, y, dir, big, dmg) => { nvoHitCore(x, y, dir, dmg, 0.5, big); nvoMistFx(x, y, 56, { rgb: NVO_SILVER_RGB, alpha: 0.7, rise: 10 }); },
});

// ---------- projéteis ----------
// a gota da trilha que cai: lágrima com rastro vertical
PROJ.nvoDrop.draw = (ctx, P, x, y) => {
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(13,16,19,0.55)'; ctx.lineWidth = 6; poly(ctx, [[x, y - 34], [x, y - 6]]); ctx.stroke();
  ctx.strokeStyle = `rgba(${NVO_ANIL_RGB},0.7)`; ctx.lineWidth = 3.4; poly(ctx, [[x, y - 34], [x, y - 6]]); ctx.stroke();
  nvoTear(ctx, x, y, 7, 1, P.noHeat ? '#b8c4ee' : NVO_ANIL);
  ctx.restore();
};
// a gota da borda da copa (Sacudir) e a do despejo (Pancada de Chuva)
function nvoFlyDrop(ctx, P, x, y, r) {
  const vx = P.vx || 0, vy = P.vy || 0, v = Math.hypot(vx, vy) || 1, L = Math.min(26, v * 0.03);
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(13,16,19,0.6)'; ctx.lineWidth = r * 1.4 + 2; poly(ctx, [[x, y], [x - vx / v * L, y - vy / v * L]]); ctx.stroke();
  ctx.strokeStyle = `rgba(${NVO_ANIL_RGB},0.95)`; ctx.lineWidth = r * 1.4; poly(ctx, [[x, y], [x - vx / v * L, y - vy / v * L]]); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; circle(ctx, x, y, r * 0.35); ctx.fill();
  ctx.restore();
}
PROJ.nvoSpray.draw = (ctx, P, x, y) => nvoFlyDrop(ctx, P, x, y, 6);
PROJ.nvoPour.draw = (ctx, P, x, y) => nvoFlyDrop(ctx, P, x, y, 5);

// ---------- locomoção, entrada e vitória ----------
Object.assign(FXP.moves, {
  'frame.nevoa'(F, view) {
    if (!view || !view.S) return;
    const S = view.S, ex = view.extra, t = ex ? ex.t : 0;
    // Fervura: vapor do corpo; Corpo Frio: o hálito embaça no véu
    if (ex && ex.boil > 0.5 && ex.cloud < 0.5 && t % 9 === 0) Effects.spawn('nvoSteam', { p: [S.neck[0], S.neck[1] + 20], n: 2, h: 70, w: 40, hot: true, life: 0.7, seed: t });
    if (ex && ex.cloud > 0.5 && t % 5 === 0) nvoMistFx(F.x - F.vx * 0.05, F.y - 70, 26, { alpha: 0.35, rise: 10, life: 0.6 });
    if (F.st === 'run' && t % 7 === 0) nvoMistFx(F.x - F.face * 20, -10, 18, { alpha: 0.3, life: 0.5 });
    if (F.anim === 'intro') {
      // a garoa fina cai num ponto e as gotas se juntam nele
      if (F.af < 40 && F.af % 2 === 0) Effects.spawn('nvoFallDrop', { x: F.x + Math.sin(F.af * 2.3) * 30, y: -360 - (F.af % 7) * 20, r: 3.4, v: 300, life: 0.6 });
      if (F.af === 40) { nvoMistFx(F.x, -90, 70, { alpha: 0.7, life: 0.9 }); Effects.spawn('nvoRingW', { x: F.x, r1: 140, w: 5, rings: 3 }); }
      if (F.af === 96) nvoDropsFx(S.hB[0], S.hB[1] + 10, 6, { dir: 90, spread: 30, speed: 80, size: 3 });
    }
    if (F.anim === 'victory') {
      // a chuva para em volta dele e o 霧 se escreve nas gotas da borda da copa
      if (F.af === 24) { Effects.spawn('nvoVictoryRain', { slot: F.slot, x: F.x, life: 4 }); }
    }
    if (F.anim === 'fid.nvoWring' && (F.af === 14 || F.af === 26)) nvoDropsFx(S.hB[0], S.hB[1] + 6, 4, { dir: 90, spread: 30, speed: 60, size: 3 });
    if (F.anim === 'fid.nvoBeads' && F.af % 8 === 0 && F.af > 0 && ex && ex.bead) ex.bead();
  },
  'land.nevoa'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) Effects.spawn('nvoRingW', { x: F.x, r1: 80, w: 4, life: 0.35 });
  },
  'jump.nevoa'(F) { nvoMistFx(F.x, -10, 24, { alpha: 0.35, life: 0.45 }); Sound.sfx('nvoMist', 0.3, { pitch: 1.3 }); },
  'dash.nevoa'(F) { nvoMistFx(F.x - F.face * 30, -60, 30, { alpha: 0.45, life: 0.45 }); },
});
// a vitória: a chuva cai em volta, mas não nele; o 霧 se forma nas gotas
FXD.nvoVictoryRain = {
  layer: 'front', life: 4,
  draw(ctx, e, age) {
    const k = Math.min(1, age * 2) * Math.min(1, (e.life - age) * 2), rr = rng(7), x0 = e.x;
    ctx.lineCap = 'round';
    for (let i = 0; i < 60; i++) {
      const ox = (rr() - 0.5) * 900, sp = 900 + rr() * 400, ph = rr();
      if (Math.abs(ox) < 90) continue;
      const y = -700 + ((age * sp + ph * 700) % 700);
      ctx.strokeStyle = `rgba(${NVO_ANIL_RGB},${0.5 * k})`; ctx.lineWidth = 1.6;
      poly(ctx, [[x0 + ox, y], [x0 + ox - 4, y + 22]]); ctx.stroke();
    }
    // o glifo nas gotas: pontos que se juntam no desenho do 霧
    const w = Math.min(1, Math.max(0, age - 0.6) * 1.2);
    if (w > 0) {
      ctx.globalAlpha = k * w;
      ctx.font = '700 64px "Noto Serif JP", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(13,16,19,0.8)'; ctx.strokeText('霧', x0, -300);
      ctx.fillStyle = 'rgba(190,205,250,0.95)'; ctx.fillText('霧', x0, -300);
    }
  },
};

// ---------- golpes de base ----------
Object.assign(FXP.moves, {
  nvoTipFx(F, view) { const p = nvoHandOf(view); Effects.spawn('nvoCrown', { p: p.slice(), r: 22, n: 5, dir: F.face > 0 ? 0 : 180, spread: 90, life: 0.2 }); },
  nvoShakeFx(F, view) { const p = view.S.hF; nvoDropsFx(p[0], p[1] - 20, 5, { speed: 200, spread: 200, size: 2.6 }); },
  nvoSwingFx(F, view) { Effects.spawn('nvoArc', { p: view.S.sh.slice(), r: 120, face: F.face, a0: -120, a1: 40, w: 16, life: 0.2 }); },
  nvoSlideFx(F) { nvoMistFx(F.x - F.face * 30, -14, 26, { alpha: 0.45, life: 0.5 }); },
  nvoFloorTouch(F, view) { const p = nvoHandOf(view); Effects.spawn('nvoRingW', { x: p[0], r1: 46, w: 3, life: 0.3 }); },
  nvoGeyserFx(F) { Effects.spawn('nvoSteam', { p: [F.x + F.face * 40, -10], n: 6, h: 260, w: 50, life: 0.7, seed: F.x | 0 }); nvoDropsFx(F.x + F.face * 40, -20, 8, { speed: 520, spread: 40, size: 3.4 }); },
  nvoKickArc(F, view) { Effects.spawn('nvoArc', { p: view.S.hip.slice(), r: 90, face: F.face, a0: 70, a1: -60, w: 11, life: 0.16 }); },
  nvoSweepFx(F) { Effects.spawn('nvoArc', { p: [F.x, -30], r: 100, face: F.face, a0: 170, a1: 10, w: 14, life: 0.2 }); nvoMistFx(F.x + F.face * 70, -10, 30, { alpha: 0.5 }); },
  nvoOpenFx(F, view) {
    const ex = view.extra;
    if (ex && ex.ribs) for (let i = 0; i < NVO_RIB_N; i++) ex.ribs.kick(i, i % 2 ? 120 : -120);
    const p = nvoHandOf(view); nvoDropsFx(p[0], p[1], 6, { speed: 260, spread: 220, size: 2.8 });
  },
  nvoShutFx(F, view) { const p = nvoHandOf(view); Effects.spawn('ring', { p: p.slice(), r0: 36, r1: 6, w: 3, color: NVO_ANIL_RGB, life: 0.14 }); },
  nvoMistStep(F, view) { nvoMistFx(view.S.hip[0], view.S.hip[1] - 30, 50, { alpha: 0.7, life: 0.55, rise: 10 }); Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 6, alpha: 0.25 }); },
  nvoSteamPuff(F, view) { const p = view.S.hB; Effects.spawn('nvoSteam', { p: p.slice(), n: 3, h: 70, w: 30, hot: !!F.nvoBoil, life: 0.6, seed: p[0] | 0 }); },
  nvoBoilUp(F, view) { Effects.spawn('nvoSteam', { p: [view.S.hip[0], view.S.hip[1]], n: 6, h: 140, w: 70, hot: true, life: 0.6, seed: F.x | 0 }); },
  nvoBurstFx(F) {
    nvoMistFx(F.x, F.y - 100, 90, { rgb: F.nvoHot ? NVO_STEAM_RGB : NVO_COLD_RGB, alpha: 0.8, life: 0.6 });
    Effects.spawn('ring', { p: [F.x, F.y - 100], r0: 20, r1: 110, w: 6, color: F.nvoHot ? NVO_SCALD_RGB : NVO_COLD_RGB, life: 0.25 });
    if (nvoK4() && F.nvoHot) Kairos.wave(F.x, F.y - 100, { amp: 12, r: 200, life: 0.25 });
  },
  nvoAscendFx(F) { Effects.spawn('nvoSteam', { p: [F.x, -6], n: 7, h: 300, w: 40, hot: !!F.nvoHot, life: 0.7, seed: F.x | 0 }); },
  nvoSitFx(F) { Effects.spawn('nvoRingW', { x: F.x, r1: 120, w: 4, rings: 3, life: 0.6 }); },
  nvoSteamPalmFx(F, view) {
    const p = view.S.hB;
    Effects.spawn('nvoSteam', { p: [p[0] + F.face * 20, p[1] + 30], n: 8, h: 120, w: 60, hot: true, life: 0.7, seed: p[0] | 0 });
    if (nvoK4()) Kairos.light(p[0], p[1], [255, 170, 110], 240, 0.3, 0.6);
  },
  nvoStoneFx(F, view) { const p = nvoHandOf(view); Effects.spawn('nvoCrown', { p: p.slice(), r: 40, n: 9, life: 0.3 }); },
  nvoPourFx(F) { nvoDropsFx(F.x + F.face * 30, F.y - 60, 10, { dir: 90, spread: 50, speed: 300, size: 3.6 }); },
  nvoAnkleFx(F, view) { const p = nvoHandOf(view); nvoDropsFx(p[0], p[1], 4, { dir: -90, spread: 100, speed: 200, size: 2.6 }); },
  nvoTwirlFx(F, view) { Effects.spawn('nvoArc', { p: view.S.hF.slice(), r: 70, face: F.face, a0: -160, a1: 160, w: 9, life: 0.22 }); },
  nvoGutterFx(F, view) { const p = nvoHandOf(view); nvoDropsFx(p[0], p[1] - 60, 6, { dir: -90, spread: 30, speed: 200, size: 3 }); },
  // o Vapor: o corpo vira a nuvem num sopro
  nvoVaporFx(F, view) { nvoMistFx(F.x, F.y - 90, 70, { alpha: 0.85, life: 0.6 }); if (view.extra) view.extra.pulse = 1; },
  // condensar: a nuvem se fecha numa gota (anel que encolhe)
  nvoCondenseFx(F) { Effects.spawn('ring', { p: [F.x, F.y - 90], r0: 80, r1: 8, w: 4, color: NVO_ANIL_RGB, life: 0.18 }); nvoMistFx(F.x, F.y - 90, 50, { alpha: 0.6, life: 0.4, rise: -20 }); },
  // a Garoa pousa e abre a copa de lado: a chuva da trilha bate no papel
  nvoScreenOpen(F, view) {
    const ex = view.extra; if (ex && ex.ribs) for (let i = 0; i < NVO_RIB_N; i++) ex.ribs.kick(i, i % 2 ? 160 : -160);
    Effects.spawn('nvoRingW', { x: F.x, r1: 110, w: 4, rings: 2, life: 0.4 });
  },
  nvoSereneFx(F) { nvoMistFx(F.x, F.y - 90, 60, { alpha: 0.6, life: 0.8, rise: -10 }); },
  nvoGutterLand(F, view, e) {
    const r = e && e.o && e.o.r ? e.o.r : 90;
    Effects.spawn('nvoCrown', { p: [F.x + F.face * 30, -6], r: r * 0.9, n: 11, spread: 160 });
    Effects.spawn('nvoRingW', { x: F.x + F.face * 30, r1: r * 1.8, w: 6, rings: 3 });
    Camera.shake(6, 0.2);
  },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  nvoBoilOn(e, G) {
    const F = G.M.fighters[e.slot];
    nvoTagFx(F.x, F.y - 250, 'FERVURA', '#ffb877', 26);
    Effects.spawn('nvoSteam', { p: [F.x, F.y - 60], n: 8, h: 200, w: 80, hot: true, life: 0.9, seed: e.slot + 3 });
    if (nvoK4()) Kairos.light(F.x, F.y - 120, [255, 150, 72], 260, 0.5, 0.6);
    Sound.sfx('nvoBoil', 0.8);
  },
  nvoBoilOff(e, G) { const F = G.M.fighters[e.slot]; nvoMistFx(F.x, F.y - 140, 40, { alpha: 0.4 }); },
  nvoKettle(e, G) {
    const v = G.views[e.slot], ex = v && v.extra, P = ex && ex.kettle.ready ? ex.kettle.pts[ex.kettle.pts.length - 1] : [G.M.fighters[e.slot].x, -60];
    Effects.spawn('nvoSteam', { p: [P[0], P[1] + 4], n: 4, h: 90, w: 20, hot: true, life: 0.8, seed: 11 });
    Sound.sfx('nvoKettle', 0.9);
  },
  // esfriou: o rótulo sai, a não ser que o mesmo quadro o dissipe (o DISSIPADO fala por ele, sem rótulos empilhados)
  nvoColdOn(e, G) {
    const F = G.M.fighters[e.slot];
    if (F.nvoHeat <= 0) return;
    nvoTagFx(F.x, F.y - 240, 'CORPO FRIO', '#9fb0e0', 22); Sound.sfx('nvoCold', 0.7);
  },
  nvoVaporIn(e, G) {
    const F = G.M.fighters[e.slot];
    nvoMistFx(F.x, F.y - 80, 80, { alpha: 0.8, life: 0.7 });
    Effects.spawn('nvoSteam', { p: [F.x, F.y - 20], n: 8, h: 220, w: 80, hot: true, life: 0.8, seed: 5 });
    if (nvoK4()) Kairos.wave(F.x, F.y - 80, { amp: 10, r: 180, life: 0.25 });
  },
  nvoTrailPt(e) { Effects.spawn('ring', { p: [e.px, e.py], r0: 16, r1: 4, w: 2, color: NVO_ANIL_RGB, life: 0.2 }); Sound.sfx('nvoDrip', 0.15, { pitch: 1.4 }); },
  nvoAbsorb(e, G) {
    nvoMistFx(e.px, e.py, 40, { alpha: 0.7, life: 0.45 });
    nvoTagFx(e.px, e.py - 60, '−' + (e.proj ? 14 : 10), '#b8c4ee', 20);
    Sound.sfx('nvoAbsorb', 0.8);
    void G;
  },
  nvoDissipate(e, G) {
    const F = G.M.fighters[e.slot];
    nvoMistFx(e.px, e.py, 90, { alpha: 0.6, life: 1, rise: 60 });
    // o CORPO FRIO que ainda flutua sai de cena: o DISSIPADO fala por ele (sem rótulos empilhados)
    const L = Effects.list;
    for (let i = L.length - 1; i >= 0; i--) if (L[i].type === 'nvoTag' && L[i].text === 'CORPO FRIO') L.splice(i, 1);
    nvoTagFx(F.x, F.y - 200, 'DISSIPADO', '#b8c4ee', 26);
    Sound.sfx('nvoCold', 1, { pitch: 0.8 });
  },
  nvoForced(e) { nvoMistFx(e.px, e.py, 70, { alpha: 0.8, life: 0.5 }); Sound.sfx('nvoCondense', 0.8); },
  nvoCondense(e, G) {
    const F = G.M.fighters[e.slot];
    nvoMistFx(e.px, e.py, 60, { alpha: 0.7, life: 0.45, rise: -20 });
    if (e.n) nvoTagFx(F.x, F.y - 220, '+' + e.n * 2, '#ffb877', 20);
  },
  nvoSerene(e, G) { const F = G.M.fighters[e.slot]; nvoTagFx(F.x, F.y - 220, 'SERENO', '#b8c4ee', 20); },
  nvoSplash(e) {
    Effects.spawn('nvoCrown', { p: [e.px, -4], r: 22, n: 6, life: 0.25 });
    Effects.spawn('nvoRingW', { x: e.px, r1: 30, w: 2, life: 0.25 });
    Sound.sfx('nvoDrip', 0.2, { pitch: 1.2 });
  },
  nvoShieldDrink(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('nvoCrown', { p: [e.px, e.py], r: 40, n: 9, dir: F.face > 0 ? 180 : 0, spread: 160 });
    nvoTagFx(F.x, F.y - 240, '+10', '#ffb877', 22);
    Sound.sfx('nvoOpen', 0.8, { pitch: 1.2 });
  },
  nvoStone(e, G) { const F = G.M.fighters[e.slot]; nvoTagFx(F.x, F.y - 240, '+8', '#ffb877', 20); },
  nvoTummo(e, G) {
    const F = G.M.fighters[e.slot];
    nvoTagFx(F.x, F.y - 200, '+30', '#ffb877', 26);
    Effects.spawn('ring', { p: [F.x, F.y - 60], r0: 90, r1: 10, w: 5, color: NVO_AMBER_RGB, life: 0.35 });
    if (nvoK4()) Kairos.light(F.x, F.y - 60, [255, 150, 72], 220, 0.5, 0.8);
  },
  nvoCross(e) { nvoMistFx(e.x0, -100, 50, { alpha: 0.6 }); nvoMistFx(e.x1, -100, 50, { alpha: 0.6 }); Sound.sfx('nvoMist', 0.7); },
});
