// The Ocean Dawn — Koi, a Carpa que Sobe a Cachoeira: impactos, projéteis e os eventos da mecânica.
// Linguagem: ÁGUA QUE BATE E VOLTA PARA O AR (tapa molhado: leque de gotas; cauda: arco d'água com borda de espuma;
// pesado: coroa de respingo), ESCAMAS DE LUZ (ouro) e as CARPAS que passam como sombra d'água. Nenhuma gota fica no chão:
// a água dele está no corpo e no golpe (quem conserva água no palco é a Iara) — as gotas daqui somem num anelzinho ao
// tocar o chão, sem mancha. Combos fluidos em fx/koi-combo.js; o supremo em fx/koi-cine.js.
'use strict';

const koiK4 = () => typeof Kairos !== 'undefined';
const KOI_WATER_ARR = [95, 182, 217], KOI_FOAM_ARR = [230, 246, 252], KOI_GOLD_ARR = [242, 182, 60], KOI_RED_ARR = [216, 64, 44];
// escama do Kairos: um disco achatado, um pouco curvo (as escamas de luz e as que voam no supremo)
if (koiK4()) Kairos.defineKind('koiScale', T => { const g = new T.CylinderGeometry(0.62, 0.62, 0.08, 7, 1); g.scale(1, 1, 0.7); return g; });

Object.assign(PROJ_SFX, { koiSquirt: 'koiSquirt', koiJet: 'koiSquirt', koiTailHit: 'koiTail', koiArcBody: 'koiTail' });
Object.assign(MVFX_SFX, {
  koiStrokeFx: ['koiSlap', 0.25], koiFinFx: ['koiSplash', 0.3], koiRushFx: ['koiRush', 0.6], koiRunStart: ['koiSplash', 0.25], koiLeapFx: ['koiSplash', 0.5],
  koiCupFx: ['koiSplash', 0.3], koiSquirtFx: ['koiSquirt', 0.6], koiBodyFx: ['koiTail', 0.6], koiWhirlFx: ['koiSweep', 0.6], koiClimbFx: ['koiClimb', 0.6],
  koiSpiralFx: ['koiSplash', 0.4], koiBraceFx: ['koiBrace', 0.7], koiBellyFx: ['koiHeavy', 0.7], koiPlungeFx: ['koiRush', 0.5], koiBounceFx: ['koiSplash', 0.6],
  koiXCall: ['koiFormUp', 0.6], koiTailUpFx: ['koiTail', 0.4], koiSweepFx: ['koiSweep', 0.4], koiGeyserFx: ['koiClimb', 0.5], koiSchoolFx: ['koiCarp', 0.6],
  koiScaleFx: ['koiCarp', 0.3], koiBarbelFx: ['koiSplash', 0.25],
});
Object.assign(ELEMENT_SFX, { koiSlap: 'koiSlap', koiTail: 'koiTail', koiHeavy: 'koiHeavy', koiSplash: 'koiSplash', koiDragonLash: 'koiTail', koiXHit: 'koiXDive' });

// ---------- peças ----------
// gotas que voam e caem: lágrima d'água com brilho; ao tocar o chão viram um anel pequeno e somem (não deixam poça)
FXD.koiDrops = {
  layer: 'front', life: 0.8,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 8, g = e.grav !== undefined ? e.grav : 1500, dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread || 120) * DEG;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * spread, sp = (e.speed || 400) * (0.35 + rr() * 0.65), sz = (e.size || 4) * (0.6 + rr() * 0.8), delay = rr() * (e.stagger || 0);
      const t = age - delay;
      if (t <= 0) continue;
      const vx = Math.cos(a) * sp, vy = Math.sin(a) * sp, x = e.x + vx * t, y = e.y + vy * t + 0.5 * g * t * t;
      if (y >= 0) {
        // tocou o chão: o anelzinho e acabou
        const tg = (-vy + Math.sqrt(Math.max(0, vy * vy - 2 * g * e.y))) / g, ta = t - (tg > 0 ? tg : t);
        if (ta < 0.12) { ctx.strokeStyle = `rgba(${e.rgb || KOI_WATER_RGB},${0.6 * (1 - ta / 0.12)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(e.x + vx * (t - ta), 1, sz * (1 + ta * 30), sz * 0.3, 0, 0, TAU); ctx.stroke(); }
        continue;
      }
      const cvy = vy + g * t, sv = Math.hypot(vx, cvy) || 1, tail = Math.min(18, sv * 0.02) * (sz / 4);
      ctx.globalAlpha = Math.min(1, (e.life - age) / 0.2);
      ctx.strokeStyle = `rgba(${e.rgb || KOI_WATER_RGB},0.9)`; ctx.lineWidth = sz * 0.9;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx / sv * tail, y - cvy / sv * tail); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; circle(ctx, x - vx / sv * sz * 0.2, y - cvy / sv * sz * 0.2, sz * 0.28); ctx.fill();
    }
  },
};
// arco d'água: meia-lua com borda de espuma e gotas soltas na ponta (o tapa, a cauda)
FXD.koiArc = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 90, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -70) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 60) * DEG, u = Ease.o(Math.min(1, k * 2.4));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.6 - k * 0.3));
    const W = (e.w || 16) * (1 - k * 0.5), inner = [], outer = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.15));
      inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]);
      outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
    }
    ctx.globalAlpha = 1 - k * k;
    poly(ctx, inner.concat(outer.slice().reverse())); ctx.closePath();
    ctx.fillStyle = `rgba(${e.rgb || KOI_WATER_RGB},0.78)`; ctx.fill();
    ctx.strokeStyle = 'rgba(42,111,147,0.7)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; poly(ctx, outer.slice(5)); ctx.stroke();
    const tip = outer[outer.length - 1];
    ctx.fillStyle = `rgba(${e.rgb || KOI_WATER_RGB},0.85)`;
    for (let i = 0; i < 4; i++) { const d = (i + 1) * 7 * u; circle(ctx, tip[0] + Math.cos(end + 1.4) * d * f, tip[1] + Math.sin(end + 1.4) * d + i * 3, 2.6 - i * 0.4); ctx.fill(); }
  },
};
// coroa de respingo: dedos d'água que sobem e caem do ponto do impacto
FXD.koiCrown = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), n = e.n || 9, R = (e.r || 60) * (0.4 + 0.8 * Ease.o(Math.min(1, k * 2))), rr = rng(e.seed);
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = (e.dir !== undefined ? e.dir : -90) * DEG + (i / (n - 1) - 0.5) * (e.spread || 150) * DEG, L = R * (0.7 + rr() * 0.6);
      const tip = [x + Math.cos(a) * L, y + Math.sin(a) * L + k * k * 40], mid = [x + Math.cos(a) * L * 0.55, y + Math.sin(a) * L * 0.55];
      ctx.strokeStyle = `rgba(${KOI_WATER_RGB},0.85)`; ctx.lineWidth = 6 * (1 - k * 0.6);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(mid[0], mid[1] - 6, tip[0], tip[1]); ctx.stroke();
      ctx.fillStyle = 'rgba(240,250,255,0.95)'; circle(ctx, tip[0], tip[1], 3.4 * (1 - k * 0.5)); ctx.fill();
    }
    ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - k)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, R * 0.6, R * 0.22, 0, 0, TAU); ctx.stroke();
  },
};
// texto no mundo (CARPA DOURADA, DRAGÃO, RECUOU, ATRAVESSOU)
FXD.koiTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    // sobe nadando: um balanço de lado como peixe
    const dx = Math.sin(k * 9) * 6;
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = KOI_INK; ctx.strokeText(e.text, x + dx, y - k * 26);
    ctx.fillStyle = e.color || KOI_WHITE; ctx.fillText(e.text, x + dx, y - k * 26);
  },
};
// anel d'água achatado no chão (pouso, entrada, mergulho)
FXD.koiRipple = {
  layer: 'back', life: 0.45,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r0 || 10) + ((e.r1 || 110) - (e.r0 || 10)) * Ease.o(k);
    ctx.globalAlpha = (1 - k) * (e.alpha || 1);
    ctx.translate(e.x, 3); ctx.scale(1, 0.16);
    for (let i = 0; i < (e.rings || 2); i++) {
      const rr = r * (1 - i * 0.28);
      ctx.lineWidth = (e.w || 6) * (1 - k * 0.5); ctx.strokeStyle = 'rgba(42,111,147,0.8)'; circle(ctx, 0, 0, rr); ctx.stroke();
      ctx.lineWidth *= 0.5; ctx.strokeStyle = 'rgba(214,241,251,0.95)'; circle(ctx, 0, 0, rr); ctx.stroke();
    }
  },
};
// uma carpa de sombra d'água que passa de A a B (o cardume, a carpa que atravessa o braço)
FXD.koiGhostCarp = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, u = Ease.io(Math.min(1, k * 1.4)), x = lerp(e.a[0], e.b[0], u), y = lerp(e.a[1], e.b[1], u) - Math.sin(Math.PI * u) * (e.arc || 20);
    const dir = Math.sign(e.b[0] - e.a[0]) || 1;
    ctx.globalAlpha = 1 - k * k;
    for (let i = 1; i <= 4; i++) {
      const v = Math.max(0, u - i * 0.06), px = lerp(e.a[0], e.b[0], v), py = lerp(e.a[1], e.b[1], v) - Math.sin(Math.PI * v) * (e.arc || 20);
      ctx.fillStyle = `rgba(${e.light ? KOI_WATER_RGB : KOI_DEEP_RGB},${0.3 - i * 0.06})`; circle(ctx, px, py, 7 - i); ctx.fill();
    }
    koiCarpShape(ctx, x, y, dir, e.s || 1.3, e.light !== false, 1, age * 60);
  },
};
// coluna d'água vertical (o jato que sobe)
FXD.koiColumn = {
  layer: 'back', life: 0.7,
  draw(ctx, e, age, env) {
    const k = age / e.life, x = e.follow ? fxPos(e, env)[0] : e.x, H = (e.h || 420) * Ease.o(Math.min(1, k * 3)), W = (e.w || 70) * (1 - k * 0.4);
    ctx.globalAlpha = (1 - k) * 0.85;
    const g = ctx.createLinearGradient(0, 0, 0, -H);
    g.addColorStop(0, 'rgba(95,182,217,0.85)'); g.addColorStop(0.8, 'rgba(214,241,251,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x - W / 2, 0);
    for (let i = 0; i <= 12; i++) { const v = i / 12; ctx.lineTo(x - W / 2 * (1 - v * 0.4) + Math.sin(v * 9 + age * 30) * 6, -H * v); }
    for (let i = 12; i >= 0; i--) { const v = i / 12; ctx.lineTo(x + W / 2 * (1 - v * 0.4) + Math.sin(v * 9 + age * 30 + 2) * 6, -H * v); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
    for (let j = 0; j < 3; j++) { const sx = x + (j - 1) * W * 0.22; ctx.beginPath(); ctx.moveTo(sx, -((age * 900 + j * 120) % H)); ctx.lineTo(sx, -((age * 900 + j * 120) % H) - 40); ctx.stroke(); }
  },
};
// escamas de luz: losangos dourados que giram e brilham
FXD.koiScales = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 7;
    for (let i = 0; i < n; i++) {
      const a = (e.dir !== undefined ? e.dir : -90) * DEG + (rr() - 0.5) * (e.spread || 200) * DEG, sp = (e.speed || 320) * (0.4 + rr() * 0.6);
      const t = age, x = e.x + Math.cos(a) * sp * t, y = e.y + Math.sin(a) * sp * t + 400 * t * t, spin = rr() * TAU + t * 14;
      const k = t / e.life, sz = (e.size || 6) * (1 - k * 0.5);
      ctx.save(); ctx.translate(x, y); ctx.rotate(spin); ctx.scale(1, Math.abs(Math.cos(spin * 1.3)) * 0.8 + 0.2);
      ctx.globalAlpha = 1 - k;
      koiFill(ctx, [[0, -sz], [sz * 0.8, 0], [0, sz], [-sz * 0.8, 0]], i % 2 ? KOI_GOLD_C : KOI_GOLD_HI, KOI_INK, 1);
      ctx.restore();
    }
  },
};

// ---------- ajudas ----------
const koiDrops = (x, y, n, o = {}) => Effects.spawn('koiDrops', Object.assign({ x, y, n, life: 0.8 }, o));
function koiMist(x, y, n = 5, speed = 200) {
  Particles.burst(PT.DUST, x, y, n, { dir: -90, spread: 160, speed, size: 14, flat: 0.4, rise: 3, life: 0.5, alpha: 0.28, grow: 1.6, drag: 3.4, rgb: KOI_FOAM_ARR });
}
function koiSparkle(x, y, n = 6, rgb = KOI_GOLD_ARR) {
  Particles.burst(PT.STREAK, x, y, n, { spread: 360, speed: 380, size: 2, life: 0.3, drag: 2, alpha: 0.9, rgb });
}
const koiHandOf = view => (view && view.S && view.S.hF ? view.S.hF.slice() : [0, -100]);
const koiHeadOf = (F, view) => (view && view.S && view.S.head ? view.S.head.slice() : [F.x, F.y - 160]);
const koiFootOf = view => (view && view.S && view.S.fF ? view.S.fF.slice() : [0, -40]);
const koiTag = (x, y, text, color, size = 24) => Effects.spawn('koiTag', { p: [x, y], text, color, size, life: 1 });

// ---------- impactos ----------
function koiHitCore(x, y, dir, dmg, s, big = 0) {
  Effects.spawn('impact', { p: [x, y], size: 34 * s, color: KOI_WATER_RGB, spikeColor: '230,246,252', spikes: 7 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 20)), dir);
  koiDrops(x, y, Math.round(5 + s * 5), { dir: dir > 0 ? -40 : -140, spread: 110, speed: 420 * s, size: 3.6 + s });
  // fim de combo fluido: dois quadros em tinta e espuma, e o arco d'água atravessa
  if (big >= 2) {
    if (koiK4()) { Kairos.impactFrame(2, { ink: [12, 30, 44], paper: [236, 248, 252] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 18, r: 300, life: 0.3 }); }
    Effects.spawn('koiCrown', { p: [x, y], r: 90, n: 11, dir: dir > 0 ? -60 : -120 });
    Camera.shake(11, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  koiSlap: (x, y, dir, big, dmg) => {
    koiHitCore(x, y, dir, dmg, 0.8 + big * 0.2, big);
    Effects.spawn('koiArc', { p: [x - dir * 30, y], r: 50, face: dir, a0: -80, a1: 50, w: 10, life: 0.16 });
  },
  koiTail: (x, y, dir, big, dmg) => {
    koiHitCore(x, y, dir, dmg, 1 + big * 0.25, big);
    Effects.spawn('koiArc', { p: [x - dir * 50, y + 10], r: 80, face: dir, a0: 80, a1: -60, w: 16, life: 0.2 });
  },
  koiHeavy: (x, y, dir, big, dmg) => {
    koiHitCore(x, y, dir, dmg, 1.2 + big * 0.3, big);
    Effects.spawn('koiCrown', { p: [x, y], r: 70 + big * 20, n: 9, dir: dir > 0 ? -50 : -130, spread: 140 });
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 90 + big * 30, w: 4, color: KOI_WATER_RGB, life: 0.2 });
    if (koiK4() && big) { Kairos.light(x, y, [150, 210, 235], 240, 0.22, 0.5); Kairos.debris('drop', x, y, 3 + big, { speed: 520, size: 8, spread: 220, color: 0x5fb6d9, life: 1 }); }
    if (big) Camera.shake(5 + big * 3, 0.2);
  },
  koiSplash: (x, y, dir, big, dmg) => {
    koiHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big);
    koiMist(x, y, 4, 220);
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 70, w: 3, color: '214,241,251', life: 0.16 });
  },
  koiScale: (x, y, dir, big, dmg) => {
    koiHitCore(x, y, dir, dmg, 1 + big * 0.25, big);
    Effects.spawn('koiScales', { x, y, n: 6 + big * 3, dir: dir > 0 ? -30 : -150, spread: 120, speed: 380 });
    if (koiK4() && big) Kairos.debris('koiScale', x, y, 3, { speed: 460, size: 7, spread: 200, color: 0xf2b63c, life: 1 });
  },
  // o salto d'água da Dourada: a água continua o golpe, um pouco mais longe
  koiLeapHit: (x, y, dir) => {
    koiDrops(x, y, 7, { dir: dir > 0 ? -20 : -160, spread: 70, speed: 520, size: 4 });
    Effects.spawn('koiArc', { p: [x - dir * 40, y], r: 70, face: dir, a0: -40, a1: 40, w: 14, rgb: '242,214,140', life: 0.18 });
    koiSparkle(x, y, 5);
  },
  koiCarpHit: (x, y, dir, big, dmg) => {
    koiHitCore(x, y, dir, dmg, 0.85, big);
    Effects.spawn('koiGhostCarp', { a: [x - dir * 90, y - 30], b: [x + dir * 60, y + 10], light: (dmg % 2) === 0, s: 1.2, life: 0.22 });
  },
  koiCarpBurst: (x, y, dir, big, dmg) => {
    koiHitCore(x, y, dir, dmg, 1.4, Math.max(2, big));
    for (let i = 0; i < 2; i++) Effects.spawn('koiGhostCarp', { a: [x, y], b: [x + dir * (160 + i * 60), y - 80 + i * 120], light: i === 0, s: 1.4, arc: 50, life: 0.36 });
  },
  // o corpo d'água do Dragão: o lanho comprido de água azul
  koiDragonLash: (x, y, dir, big, dmg) => {
    koiHitCore(x, y, dir, dmg, 1.3, big);
    Effects.spawn('koiArc', { p: [x, y], r: 120, face: dir, a0: -150, a1: 70, w: 26, life: 0.28 });
    Effects.spawn('koiCrown', { p: [x, y], r: 80, n: 7, spread: 220 });
    if (koiK4()) { Kairos.wave(x, y, { amp: 14, r: 260, life: 0.26 }); Kairos.chroma(0.2, 0.14); }
  },
  koiStone: (x, y, dir, big, dmg) => {
    koiHitCore(x, y, dir, dmg, 1.3, big);
    Particles.burst(PT.DEBRIS, x, -6, 6, { dir: -90, spread: 120, speed: 380, size: 6, life: 0.8, drag: 0.6, grav: 1500, rgb: [120, 116, 104] });
    Effects.spawn('koiRipple', { x, r1: 160, w: 7, rings: 3, life: 0.5 });
    Decals.crack(x, 50, 5, 2);
  },
});

// ---------- projéteis ----------
// esguicho: um ARCO D'ÁGUA curto — a fita d'água que segue o caminho do próprio arco (sobe um pouco e cai no fim), grossa
// e redonda na frente, afinando atrás até virar gotas; borda funda, espuma branca por cima, a superfície ondulando. Nada
// de facetas nem pontas: é água jogada, não gelo (a água congelada é da Glacial)
const KOI_SQUIRT_LEN = 120, KOI_SQUIRT_N = 14;
function koiSquirtPath(P, x, y) {
  const f = Math.sign(P.vx || 1), R = P.range || 300, run = Math.abs(P.x - (P.x0 === undefined ? P.x : P.x0));
  const yAt = u => -Math.sin(Math.PI * u) * 34 + u * u * 46, uh = clamp(run / R, 0, 1), L = Math.min(KOI_SQUIRT_LEN, 30 + run * 0.9);
  const pts = [];
  for (let i = 0; i <= KOI_SQUIRT_N; i++) {
    const v = i / KOI_SQUIRT_N, d = v * L, u = clamp((run - d) / R, 0, 1);
    // o arco: a fita se curva para cima no meio, como a água jogada com a mão em concha
    pts.push([x - f * d, y + yAt(u) - yAt(uh) - Math.sin(Math.PI * v) * 14 + Math.sin((P.t || 0) * 0.8 + v * 7) * 3.2 * v]);
  }
  return { pts, f };
}
PROJ.koiSquirt.draw = (ctx, P, x, y) => {
  const { pts, f } = koiSquirtPath(P, x, y), top = [], bot = [];
  for (let i = 0; i < pts.length; i++) {
    const v = i / (pts.length - 1), a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let tx = a[0] - b[0], ty = a[1] - b[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    // grossa na frente (a "cabeça" do arco), afinando até a ponta de trás
    const w = 15 * Math.pow(1 - v, 0.75) + 1.2 + (i === 0 ? 0 : Math.sin((P.t || 0) * 0.6 + i) * 1.2 * (1 - v));
    top.push([pts[i][0] - ty * w * f, pts[i][1] + tx * w * f]); bot.push([pts[i][0] + ty * w * f, pts[i][1] - tx * w * f]);
  }
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // corpo: fita d'água fechada por uma cabeça redonda
  const head = pts[0];
  ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]);
  for (let i = 1; i < top.length; i++) ctx.lineTo(top[i][0], top[i][1]);
  for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
  ctx.closePath();
  const g = ctx.createLinearGradient(pts[pts.length - 1][0], 0, head[0], 0);
  g.addColorStop(0, 'rgba(95,182,217,0.25)'); g.addColorStop(0.55, 'rgba(95,182,217,0.85)'); g.addColorStop(1, 'rgba(150,212,236,0.97)');
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = KOI_WATER_DEEP; ctx.lineWidth = 2.2; ctx.stroke();
  // a cabeça redonda cobre a emenda da fita; a borda funda só na metade da frente
  ctx.fillStyle = 'rgba(150,212,236,0.97)'; circle(ctx, head[0], head[1], 17); ctx.fill();
  ctx.beginPath(); ctx.arc(head[0], head[1], 17, f > 0 ? -Math.PI / 2 : Math.PI / 2, f > 0 ? Math.PI / 2 : Math.PI * 1.5); ctx.stroke();
  // o miolo mais fundo e a espuma por cima (a luz que corre pela crista)
  ctx.strokeStyle = 'rgba(42,111,147,0.45)'; ctx.lineWidth = 5; poly(ctx, pts.slice(2, 10).map((p, i) => [p[0], p[1] + 4 - i * 0.3])); ctx.stroke();
  const upper = top[2][1] < bot[2][1] ? top : bot;
  ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 3; poly(ctx, upper.slice(1, 9).map((p, i) => [p[0], p[1] + 3.5 + i * 0.2])); ctx.stroke();
  ctx.fillStyle = '#ffffff'; circle(ctx, head[0] + f * 4, head[1] - 7, 3.6); ctx.fill();
  // a frente: a espuma que contorna a cabeça e o borrifo em leque (gotas soltas, não riscos)
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(head[0], head[1], 12, f > 0 ? -1.1 : Math.PI - 0.5, f > 0 ? 0.5 : Math.PI + 1.1); ctx.stroke();
  ctx.fillStyle = 'rgba(214,241,251,0.95)';
  for (let k = 0; k < 6; k++) {
    const ph = ((P.t || 0) * 0.3 + k / 6) % 1, a = (-0.9 + k * 0.36), r = 18 + ph * 22;
    circle(ctx, head[0] + f * Math.cos(a) * r, head[1] + Math.sin(a) * r + ph * ph * 8, 2.6 * (1 - ph * 0.5)); ctx.fill();
  }
  // as gotas que se soltam da ponta de trás e caem
  ctx.fillStyle = `rgba(${KOI_WATER_RGB},0.85)`;
  const tail = pts[pts.length - 1];
  for (let i = 0; i < 6; i++) {
    const ph = ((P.t || 0) * 0.25 + i / 6) % 1, dx = -f * (6 + i * 9 + ph * 18), dy = ph * ph * 26 + Math.sin(i * 2.3) * 7;
    circle(ctx, tail[0] + dx, tail[1] + dy, 3.4 * (1 - ph * 0.6)); ctx.fill();
  }
  ctx.restore();
};
// jato do Dragão: o feixe que ondula, da palma até a ponta (o último quadro que soltou gotas fica fora do projétil)
const KOI_JET_SEEN = new WeakMap();
PROJ.koiJet.draw = (ctx, P, x, y) => {
  const f = P.face || 1, x0 = P.hx, L = P.len || 1;
  ctx.save(); ctx.lineCap = 'round';
  for (const [w, col] of [[30, KOI_WATER_DEEP], [22, KOI_WATER_C], [8, '#ffffff']]) {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
    for (let i = 0; i <= 16; i++) { const v = i / 16, px = x0 + f * L * v, py = y + Math.sin(v * 10 - P.t * 0.9) * 5 * v; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
    ctx.stroke();
  }
  ctx.restore();
  // as gotas da ponta: um respingo a cada 3 quadros do projétil (uma vez por quadro de simulação)
  if (KOI_JET_SEEN.get(P) !== P.t && P.t % 3 === 0) { KOI_JET_SEEN.set(P, P.t); koiDrops(x0 + f * L, y, 3, { dir: f > 0 ? -30 : -150, spread: 80, speed: 380, size: 3, life: 0.5 }); }
};
// o corpo d'água do Dragão no fim do combo: uma volta de cauda em volta do rival
PROJ.koiTailHit.draw = (ctx, P, x, y) => {
  const k = Math.min(1, P.t / 9), f = P.face || 1;
  ctx.save(); ctx.globalAlpha = 1 - k * 0.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, 70, Math.PI * (0.9 - k), Math.PI * (2.1 - k * 0.5)); ctx.strokeStyle = KOI_WATER_DEEP; ctx.lineWidth = 26; ctx.stroke();
  ctx.strokeStyle = KOI_WATER_C; ctx.lineWidth = 18; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; ctx.stroke();
  void f;
  ctx.restore();
};
// o corpo d'água que fica no arco do Salto do Peixe
PROJ.koiArcBody.draw = (ctx, P, x, y) => {
  const k = P.t / PROJ.koiArcBody.life, f = P.face || 1;
  ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - f * 70, y + 40); ctx.quadraticCurveTo(x, y - 60, x + f * 70, y + 30);
  ctx.strokeStyle = KOI_WATER_DEEP; ctx.lineWidth = 24; ctx.stroke(); ctx.strokeStyle = KOI_WATER_C; ctx.lineWidth = 16; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
};

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: gotas do Dragão, o brilho da Dourada, a espuma da corrida, a entrada e a vitória
  'frame.koi'(F, view) {
    if (!view || !view.S) return;
    const S = view.S, ex = view.extra, t = ex ? ex.t : 0;
    if (ex && ex.drW > 0.5 && t % 7 === 0) koiDrops(S.hip[0] - F.face * 30, S.hip[1] - 20, 2, { dir: 90, spread: 60, speed: 60, size: 3, life: 0.6 });
    if (ex && ex.goldW > 0.5 && ex.drW < 0.5 && t % 23 === 0) koiSparkle(S.neck[0], S.neck[1], 2);
    if (F.st === 'run' && t % 6 === 0) koiMist(F.x - F.face * 20, -6, 2, 160);
    if (F.anim === 'intro') {
      if (F.af === 2) { koiDrops(F.x - 170, -10, 16, { speed: 640, spread: 70, size: 5 }); Effects.spawn('koiRipple', { x: F.x - 170, r1: 150, w: 7, rings: 3 }); }
      if (F.af === 44) { Effects.spawn('koiCrown', { p: [F.x, -10], r: 80, n: 11 }); Effects.spawn('koiRipple', { x: F.x, r1: 170, w: 7, rings: 3 }); Camera.shake(6, 0.2); }
      if (F.af === 68 || F.af === 72) koiDrops(S.hF[0], S.hF[1], 6, { dir: F.face > 0 ? -10 : -170, spread: 50, speed: 380, size: 3 });
    }
    if (F.anim === 'victory' && F.af === 24) { Effects.spawn('koiColumn', { x: F.x, h: 520, w: 90, life: 0.9 }); koiSparkle(S.head[0], S.head[1], 10); }
  },
  'land.koi'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) Effects.spawn('koiRipple', { x: F.x, r1: 80, w: 4, life: 0.35 });
  },
  'jump.koi'(F) { Effects.spawn('koiRipple', { x: F.x, r1: 60, w: 3, life: 0.3 }); koiDrops(F.x, -8, 5, { speed: 300, size: 3 }); Sound.sfx('koiSplash', 0.3, { pitch: 1.3 }); },
  'dash.koi'(F, view) {
    koiMist(F.x - F.face * 20, -6, 3, 200);
    const h = koiHeadOf(F, view);
    Effects.spawn('koiArc', { p: [h[0] - F.face * 40, h[1] + 30], r: 60, face: F.face, a0: 120, a1: 200, w: 10, life: 0.2 });
  },

  koiStrokeFx(F, view) { const p = koiHandOf(view); Effects.spawn('koiArc', { p: view.S.sh.slice(), r: Math.hypot(p[0] - view.S.sh[0], p[1] - view.S.sh[1]) || 60, face: F.face, a0: -110, a1: 20, w: 9, life: 0.16 }); },
  koiFinFx(F, view) { koiDrops(view.S.sh[0], view.S.sh[1], 6, { speed: 260, spread: 200, size: 3 }); if (view.extra) view.extra.pulse = 1; },
  koiSplashFx(F, view) { const h = koiHeadOf(F, view); Effects.spawn('koiCrown', { p: [h[0] + F.face * 30, h[1] + 20], r: 60, n: 8, dir: F.face > 0 ? -40 : -140 }); },
  koiRushFx(F, view) {
    const h = koiHeadOf(F, view);
    // a onda de proa na frente da cabeça e as linhas de água para trás
    Effects.spawn('koiArc', { p: [h[0] + F.face * 20, h[1] + 30], r: 70, face: F.face, a0: -60, a1: 70, w: 18, life: 0.24 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 8, alpha: 0.3 });
    koiDrops(h[0], h[1] + 40, 6, { dir: F.face > 0 ? -150 : -30, spread: 50, speed: 340, size: 3.4 });
  },
  koiRunStart(F) { koiMist(F.x - F.face * 24, -6, 4, 240); koiDrops(F.x - F.face * 20, -6, 4, { dir: F.face > 0 ? -130 : -50, spread: 40, speed: 300, size: 3 }); },
  koiFloorTouch(F, view) { const x = view.S.hF[0]; Effects.spawn('koiRipple', { x, r1: 50, w: 3, life: 0.3 }); },
  koiKickArc(F, view) { Effects.spawn('koiArc', { p: view.S.hip.slice(), r: 96, face: F.face, a0: 70, a1: -70, w: 13, life: 0.16 }); },
  koiTailUpFx(F, view) {
    const p = view.S.hip.slice();
    Effects.spawn('koiArc', { p, r: 120, face: F.face, a0: 110, a1: -100, w: 18, life: 0.22 });
    koiDrops(p[0] + F.face * 40, p[1] - 60, 8, { dir: -90, spread: 50, speed: 460, size: 4 });
  },
  koiSweepFx(F) { const x = F.x + F.face * 70; Effects.spawn('koiArc', { p: [F.x, -30], r: 100, face: F.face, a0: 170, a1: 10, w: 14, life: 0.2 }); koiMist(x, -6, 5, 260); },
  koiLeapFx(F, view) {
    const p = koiHandOf(view);
    Effects.spawn('koiArc', { p: [p[0] - F.face * 40, p[1]], r: 90, face: F.face, a0: -60, a1: 30, w: 16, rgb: '242,214,140', life: 0.22 });
    koiSparkle(p[0], p[1], 4);
  },
  koiCupFx(F, view) { const p = koiHandOf(view); Effects.spawn('ring', { p, r0: 40, r1: 6, w: 3, color: KOI_WATER_RGB, life: 0.14 }); },
  koiSquirtFx(F, view) { const p = koiHandOf(view); koiDrops(p[0], p[1], 7, { dir: F.face > 0 ? -15 : -165, spread: 40, speed: 520, size: 3.6 }); },
  koiBodyFx(F, view) {
    const h = view.S.hip;
    Effects.spawn('koiArc', { p: [h[0] - F.face * 40, h[1] - 30], r: 130, face: F.face, a0: 200, a1: 330, w: 24, life: 0.3 });
  },
  koiWhirlFx(F) {
    Effects.spawn('koiArc', { p: [F.x, -40], r: 130, face: F.face, a0: 170, a1: 10, w: 22, life: 0.24 });
    if (F.koiForm === 2) Effects.spawn('koiArc', { p: [F.x, -40], r: 130, face: -F.face, a0: 170, a1: 10, w: 22, life: 0.24 });
    koiMist(F.x + F.face * 90, -6, 6, 300);
  },
  koiClimbFx(F) { Effects.spawn('koiColumn', { x: F.x, h: F.koiForm === 2 ? 720 : 460, w: 80, life: 0.7 }); Effects.spawn('koiRipple', { x: F.x, r1: 120, w: 6, rings: 3 }); },
  koiSpiralFx(F, view) {
    if (!(F.koiForm >= 1)) return;
    const h = koiHeadOf(F, view);
    Effects.spawn('koiArc', { p: h, r: 80, face: F.face, a0: -180, a1: 160, w: 16, rgb: F.koiForm === 2 ? KOI_WATER_RGB : '242,214,140', life: 0.24 });
    Effects.spawn('koiScales', { x: h[0], y: h[1], n: 5, speed: 300 });
  },
  koiBraceFx(F, view) {
    const c = view.S.neck;
    Effects.spawn('ring', { p: [c[0] + F.face * 30, c[1] + 40], r0: 30, r1: 110, w: 6, squash: 1.4, rot: 0, color: KOI_WATER_RGB, life: 0.3 });
    koiDrops(F.x, -8, 8, { speed: 300, spread: 160, size: 3 });
    Decals.skid(F.x, 30, F.face);
  },
  koiBellyFx(F, view, e) {
    const r = e && e.o && e.o.r ? e.o.r : 90;
    Effects.spawn('koiCrown', { p: [F.x, -6], r: r * 1.2, n: 13, spread: 170 });
    Effects.spawn('koiRipple', { x: F.x, r1: r * 2, w: 8, rings: 3 });
    if (koiK4()) Kairos.wave(F.x, -10, { amp: 16, r: r * 2.6, life: 0.3 });
    Camera.shake(8, 0.22);
  },
  koiPlungeFx(F, view) { const h = koiHeadOf(F, view); Effects.spawn('koiArc', { p: [h[0], h[1] - 60], r: 60, face: F.face, a0: -100, a1: 80, w: 14, life: 0.22 }); },
  koiBounceFx(F) {
    Effects.spawn('koiCrown', { p: [F.x, -6], r: 80, n: 11, spread: 160 });
    Effects.spawn('koiRipple', { x: F.x, r1: 150, w: 7, rings: 3 });
    if (koiK4()) Kairos.wave(F.x, -10, { amp: 14, r: 220, life: 0.28 });
    Camera.shake(7, 0.2);
  },
  koiBarbelFx(F, view) { const p = koiHandOf(view); koiDrops(p[0], p[1], 4, { dir: F.face > 0 ? -30 : -150, spread: 50, speed: 260, size: 2.6 }); },
  koiGeyserFx(F) { Effects.spawn('koiColumn', { x: F.x + F.face * 40, h: 360, w: 70, life: 0.55 }); koiDrops(F.x + F.face * 40, -20, 12, { speed: 600, spread: 50, size: 4 }); },
  koiScaleFx(F, view) { const p = view.S.fB ? view.S.fB : koiFootOf(view); Effects.spawn('koiScales', { x: p[0], y: p[1], n: 7, dir: F.face > 0 ? -40 : -140, spread: 140, speed: 360 }); },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // a forma sobe: a Dourada acende as escamas; o Dragão nasce num anel d'água com o rugido da flauta
  koiFormUp(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], h = koiHeadOf(F, v);
    if (e.form === 2) {
      koiTag(F.x, F.y - 260, 'DRAGÃO', KOI_WATER_HI, 30);
      Effects.spawn('koiColumn', { x: F.x, h: 560, w: 110, life: 0.8 });
      Effects.spawn('ring', { p: [F.x, F.y - 110], r0: 20, r1: 220, w: 8, color: KOI_WATER_RGB, life: 0.4 });
      if (koiK4()) { Kairos.wave(F.x, F.y - 110, { amp: 22, r: 360, life: 0.35 }); Kairos.light(F.x, F.y - 120, [95, 182, 217], 360, 0.5, 0.8); Kairos.grade({ sat: 1.15, tint: [0.9, 1.02, 1.12], contrast: 1.08 }, 0.6, 0.5); }
      Sound.sfx('koiDragon', 1);
    } else {
      koiTag(F.x, F.y - 250, 'CARPA DOURADA', KOI_GOLD_HI, 26);
      Effects.spawn('koiScales', { x: h[0], y: h[1] + 30, n: 12, spread: 360, speed: 340 });
      Effects.spawn('ring', { p: [F.x, F.y - 110], r0: 20, r1: 160, w: 6, color: KOI_GOLD_RGB, life: 0.35 });
      if (koiK4()) Kairos.light(F.x, F.y - 120, [242, 182, 60], 280, 0.4, 0.7);
      Sound.sfx('koiFormUp', 0.9);
    }
    if (v && v.extra) v.extra.pulse = 1;
  },
  // a forma cai: a água escorre do corpo e as escamas apagam
  koiFormDown(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], h = koiHeadOf(F, v);
    koiTag(F.x, F.y - 240, e.form === 1 ? 'CARPA DOURADA' : 'CARPA', e.form === 1 ? KOI_GOLD_C : '#c9c4b8', 20);
    koiDrops(h[0], h[1] + 40, 14, { dir: 90, spread: 140, speed: 160, size: 4, life: 0.7 });
    Sound.sfx('koiFormDown', 0.8);
  },
  // o recuo rápido: RECUOU sobre a cabeça
  koiYield(e, G) {
    const F = G.M.fighters[e.slot];
    koiTag(F.x, F.y - 230, 'RECUOU', '#ffb36a', 22);
    Sound.sfx('koiFormDown', 0.35, { pitch: 1.4 });
  },
  // Firmar as Nadadeiras aguentou: a água abre em leque na frente dele
  koiBraceHold(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], c = v && v.S ? v.S.neck : [F.x, F.y - 120];
    Effects.spawn('koiCrown', { p: [c[0] + F.face * 30, c[1] + 30], r: 90, n: 11, dir: F.face > 0 ? 0 : 180, spread: 160 });
    Effects.spawn('ring', { p: [c[0] + F.face * 30, c[1] + 30], r0: 20, r1: 130, w: 6, color: KOI_GOLD_RGB, life: 0.3 });
    koiTag(F.x, F.y - 250, '+' + KOI_BRACE_GAIN, KOI_GOLD_HI, 24);
    if (koiK4()) Kairos.shot('tap', { dir: F.face });
    Sound.sfx('koiBrace', 1, { pitch: 1.2 });
  },
  // o projétil atravessado: a carpa salta por cima dele (o projétil se desfaz em água)
  koiLeap(e, G) {
    const F = G.M.fighters[e.slot];
    koiDrops(e.px, e.py, 10, { speed: 360, spread: 260, size: 3.6 });
    Effects.spawn('koiGhostCarp', { a: [e.px - F.face * 60, e.py + 20], b: [e.px + F.face * 80, e.py - 10], light: true, arc: 60, s: 1.3, life: 0.3 });
    koiSparkle(e.px, e.py, 6);
    Sound.sfx('koiLeap', 0.8);
  },
  koiSquirtEnd(e) { koiDrops(e.px, e.py, 6, { dir: 90, spread: 120, speed: 160, size: 3.4, life: 0.6 }); },
});
