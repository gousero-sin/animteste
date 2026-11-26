// The Cosmos Upgrade — BlackHoly, o Santo do Vazio: impactos, eventos, projéteis e o Horizonte desenhado no chão.
// Linguagem: TINTA preta com borda de brasa e ouro; o impacto primeiro AFUNDA (anéis que fecham para dentro, poeira que
// cai em espiral para o ponto) e só depois cospe (um anel quente que abre). O Horizonte é uma elipse rente ao chão em
// volta dele, fraca sempre, acesa quando o oponente está dentro. Combos fluidos em fx/holy-combo.js; o supremo em
// fx/holy-cine.js.
'use strict';

const bhK4 = () => typeof Kairos !== 'undefined';
const BH_DUST_RGB = [168, 150, 176];

Object.assign(PROJ_SFX, { bhJet: 'bhJet', bhJetDown: 'bhJet', bhHawk: 'bhHawking', bhCrater: 'bhFall', bhTide: 'bhSpag' });
Object.assign(MVFX_SFX, {
  bhCollapseFx: ['bhHeavy', 0.5], bhGather: ['bhAccrete', 0.35], bhPoleOpen: ['bhJet', 0.3], bhTipFx: ['bhFall', 0.5],
  bhAccreteFx: ['bhAccrete', 0.7], bhEruptFx: ['bhErupt', 0.6], bhHawkCharge: ['bhAccrete', 0.6], bhDropFx: ['bhFall', 0.5],
  bhXCallFx: ['bhHalo', 0.8], bhSpagFx: ['bhSpag', 0.5], bhSinkFx: ['bhHeavy', 0.4], bhCraterFx: ['bhFall', 0.8], bhHardLand: ['bhHeavy', 0.6],
});
Object.assign(ELEMENT_SFX, { bhHuge: 'bhErupt', bhHawk: 'bhHawking', bhSpiral: 'bhSpag' });

// ---------- peças ----------
// anel achatado no chão; `inward` faz o anel fechar (afundar) em vez de abrir
FXD.bhGroundRing = {
  layer: 'back', life: 0.45,
  draw(ctx, e, age) {
    const k = age / e.life, u = e.inward ? 1 - Ease.o(k) : Ease.o(k);
    const r = (e.r0 || 12) + ((e.r1 || 120) - (e.r0 || 12)) * u;
    ctx.globalAlpha = 1 - k * k;
    ctx.translate(e.x, 4); ctx.scale(1, 0.16);
    ctx.lineWidth = (e.w || 8) * (1 - k * 0.5);
    ctx.strokeStyle = BH_INK; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth *= 0.5; ctx.strokeStyle = `rgb(${e.gold ? BH_GOLD_RGB : BH_EMBER_RGB})`; circle(ctx, 0, 0, r); ctx.stroke();
  },
};
// a estrela de impacto em tinta: miolo negro, anel de fótons, espinhos de brasa
FXD.bhStar = {
  life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.spikes || 8;
    const R = e.size * (0.6 + 0.5 * Ease.o(Math.min(1, k * 3))) * (k > 0.6 ? 1 - (k - 0.6) * 1.8 : 1);
    const pts = [];
    for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU + rr() * 0.2, d = i % 2 ? R * 0.36 : R * (0.7 + rr() * 0.45); pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); }
    poly(ctx, pts); ctx.closePath(); ctx.fillStyle = BH_INK; ctx.fill();
    poly(ctx, pts.map(p => [lerp(x, p[0], 0.78), lerp(y, p[1], 0.78)])); ctx.closePath(); ctx.fillStyle = `rgb(${BH_EMBER_RGB})`; ctx.fill();
    ctx.fillStyle = BH_INK; circle(ctx, x, y, R * 0.26); ctx.fill();
    ctx.strokeStyle = BH_RIM; ctx.lineWidth = 1.8; circle(ctx, x, y, R * 0.3); ctx.stroke();
  },
};
// o ar que cai para dentro: traços curtos em espiral que fecham num ponto
FXD.bhInfall = {
  life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 10, R = e.r || 90;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a0 = rr() * TAU, d = R * (0.5 + rr() * 0.6) * (1 - Ease.i2(k)), a = a0 + k * 2.2;
      const p0 = [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7], p1 = [x + Math.cos(a + 0.35) * d * 0.72, y + Math.sin(a + 0.35) * d * 0.5];
      ctx.globalAlpha = (1 - k) * 0.9;
      ctx.strokeStyle = BH_INK; ctx.lineWidth = 4; poly(ctx, [p0, p1]); ctx.stroke();
      ctx.strokeStyle = `rgb(${i % 3 ? BH_EMBER_RGB : BH_GOLD_RGB})`; ctx.lineWidth = 1.8; poly(ctx, [p0, p1]); ctx.stroke();
    }
  },
};
// texto no mundo (SEM MASSA, +MASSA, ESPAGUETIFICADO)
FXD.bhTag = {
  life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    // o texto também afunda: desce e encolhe um pouco no fim
    const sz = (e.size || 22) * (1 - Math.max(0, k - 0.6) * 0.5);
    ctx.font = `700 ${sz}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = BH_INK; ctx.strokeText(e.text, x, y + k * 18);
    ctx.fillStyle = e.color || BH_GOLD; ctx.fillText(e.text, x, y + k * 18);
  },
};
// o pó que cai em espiral (a poeira do palco sendo engolida), andando no passo da simulação
FXD.bhSpiralDust = {
  layer: 'front', life: 0.9,
  step(e, age) {
    if (e.a === undefined) { e.a = e.a0 || 0; e.d = e.d0 || 120; }
    e.a += (e.spin || 6) * DT * (1 + age * 2); e.d *= 1 - (e.pull || 2.6) * DT;
  },
  draw(ctx, e, age) {
    if (e.a === undefined) return;
    const k = age / e.life, x = e.cx + Math.cos(e.a) * e.d, y = e.cy + Math.sin(e.a) * e.d * (e.flat || 0.4);
    ctx.globalAlpha = Math.min(1, (1 - k) * 2) * 0.85;
    ctx.fillStyle = e.hot ? `rgb(${BH_GOLD_RGB})` : `rgb(${BH_DUST_RGB.join(',')})`;
    circle(ctx, x, y, (e.r || 3) * (1 - k * 0.6)); ctx.fill();
  },
};
function bhSwirl(cx, cy, n, R = 140, o = {}) {
  for (let i = 0; i < n; i++) {
    const s = (cx * 13 + i * 97) % 1000;
    Effects.spawn('bhSpiralDust', Object.assign({ cx, cy, a0: i / n * TAU + s * 0.01, d0: R * (0.6 + (s % 40) / 100), r: 2 + (i % 3), hot: i % 4 === 0, life: 0.6 + (i % 5) * 0.08 }, o));
  }
}
function bhDust(x, n = 6, speed = 240) {
  Particles.burst(PT.DUST, x, -3, n, { dir: -90, spread: 170, speed, size: 14, flat: 0.3, rise: 4, life: 0.6, alpha: 0.3, grow: 1.6, drag: 3.6, rgb: BH_DUST_RGB });
}
function bhEmbers(x, y, n, speed = 420, dir = -90, spread = 360) {
  Particles.burst(PT.EMBER, x, y, n, { dir, spread, speed, size: 3.4, life: 0.55, drag: 2, grav: -60, alpha: 1, rgb: [255, 150, 60] });
}
// afunda e cospe: anéis que fecham no ponto, depois um anel quente que abre
function bhSink(x, y, s = 1) {
  for (let i = 0; i < 2; i++) Effects.spawn('ring', { p: [x, y], r0: (90 - i * 30) * s, r1: 6, w: 3 - i, color: BH_RIM_RGB, life: 0.16 + i * 0.05, alpha: 0.7 });
  Effects.spawn('bhInfall', { p: [x, y], r: 80 * s, n: Math.round(6 + s * 4), life: 0.3 });
}
const bhHandOf = view => (view && view.S && view.S.hF ? view.S.hF.slice() : [0, -100]);
const bhCoreOf = (F, view) => (view && view.extra && view.extra.core ? view.extra.core.slice() : [F.x, F.y - 130]);

// ---------- o Horizonte no chão: uma elipse só por lutador, viva enquanto ele estiver em cena ----------
FXD.bhHorizon = {
  layer: 'back', life: 1e9,
  draw(ctx, e, age, env) {
    const M = env && env.M, F = M ? M.fighters[e.slot] : e.F;
    if (!F || F.char !== 'holy' || F.hp <= 0 || (M && M.cine)) return;
    const m = bhMassOf(F), r = bhR(m), on = F.bhIn ? 1 : 0;
    e.on = (e.on || 0) + (on - (e.on || 0)) * 0.12;
    e.r = e.r ? e.r + (r - e.r) * 0.15 : r;
    const t = age, R = e.r, glow = 0.18 + e.on * 0.5 + (F.bhEvap ? Math.sin(t * 12) * 0.08 : 0);
    ctx.translate(F.x, 3); ctx.scale(1, 0.12);
    // a sombra: o chão mais escuro dentro do Horizonte
    const g = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R);
    g.addColorStop(0, `rgba(7,6,10,${0.16 + e.on * 0.18})`); g.addColorStop(1, 'rgba(7,6,10,0)');
    ctx.fillStyle = g; circle(ctx, 0, 0, R); ctx.fill();
    // a borda: tracejada que gira para dentro; acesa, vira um anel contínuo de brasa
    ctx.lineWidth = 10; ctx.strokeStyle = `rgba(7,6,10,${0.4 + e.on * 0.3})`; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.setLineDash(e.on > 0.5 ? [] : [18, 22]); ctx.lineDashOffset = -t * 60;
    ctx.lineWidth = 4 + e.on * 3; ctx.strokeStyle = `rgba(${BH_EMBER_RGB},${glow})`; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.setLineDash([]);
    if (e.on > 0.05) { ctx.lineWidth = 2; ctx.strokeStyle = `rgba(${BH_GOLD_RGB},${e.on * 0.6})`; circle(ctx, 0, 0, R * (0.92 - ((t * 0.4) % 0.3))); ctx.stroke(); }
  },
};

// ---------- impactos ----------
function bhHitCore(x, y, dir, dmg, s, spikes) {
  Effects.spawn('bhStar', { p: [x, y], size: 36 * s, spikes });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 16)), dir);
  // a poeira do golpe cai para o ponto em vez de espalhar
  Particles.burst(PT.DUST, x, y, 4, { dir: 90, spread: 80, speed: 110 * s, size: 12, life: 0.45, alpha: 0.28, grow: 1.4, drag: 3, rgb: BH_DUST_RGB });
}
Object.assign(FXP.hitTypes, {
  bhTap: (x, y, dir, big, dmg) => { bhHitCore(x, y, dir, dmg, 0.8 + big * 0.2, 6); Effects.spawn('ring', { p: [x, y], r0: 48, r1: 4, w: 2, color: BH_RIM_RGB, life: 0.12, alpha: 0.8 }); },
  bhPalm: (x, y, dir, big, dmg) => { bhHitCore(x, y, dir, dmg, 1 + big * 0.2, 7); Effects.spawn('ring', { p: [x, y], r0: 70, r1: 6, w: 3, color: BH_EMBER_RGB, life: 0.15, alpha: 0.85 }); },
  bhKick: (x, y, dir, big, dmg) => {
    bhHitCore(x, y, dir, dmg, 1.1 + big * 0.2, 7);
    Effects.spawn('slash', { p: [x, y], r: 58, face: dir, a0: -40, a1: 30, color: BH_GOLD_RGB, life: 0.1 });
  },
  bhUp: (x, y, dir, big, dmg) => {
    bhHitCore(x, y, dir, dmg, 1.2 + big * 0.2, 8);
    // o disco de pé: brasa que sobe em coluna fina
    bhEmbers(x, y + 30, 8, 620, -90, 24);
  },
  bhHeavy: (x, y, dir, big, dmg) => {
    bhSink(x, y, 1.1);
    bhHitCore(x, y, dir, dmg, 1.5 + big * 0.2, 10);
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 120, w: 5, color: BH_EMBER_RGB, life: 0.24 });
    if (bhK4()) { Kairos.wave(x, y, { amp: -14, r: 260, life: 0.3 }); Kairos.light(x, y, [255, 138, 42], 260, 0.3, 0.6); }
    Camera.shake(8, 0.24);
  },
  bhJet: (x, y, dir, big, dmg) => {
    bhHitCore(x, y, dir, dmg, 1.1, 6);
    Particles.burst(PT.STREAK, x, y, 10, { dir: dir > 0 ? 0 : 180, spread: 26, speed: 900, size: 2.4, life: 0.24, drag: 1, alpha: 0.9, rgb: [255, 233, 196] });
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 70, w: 3, color: BH_RIM_RGB, life: 0.14 });
  },
  bhHawk: (x, y, dir, big, dmg) => {
    bhHitCore(x, y, dir, dmg, 1.4 + big * 0.3, 10);
    bhEmbers(x, y, 14, 700, dir > 0 ? 0 : 180, 90);
    if (bhK4()) { Kairos.chroma(0.4, 0.25); Kairos.light(x, y, [255, 233, 196], 320, 0.3, 0.7); }
    Camera.shake(10, 0.28);
  },
  bhSpiral: (x, y, dir, big, dmg) => {
    bhSink(x, y, 1.2);
    bhHitCore(x, y, dir, dmg, 1.2 + big * 0.2, 9);
    bhSwirl(x, y, 8, 110, { flat: 0.6, life: 0.5 });
    if (bhK4()) Kairos.wave(x, y, { amp: -20, r: 300, life: 0.35 });
  },
  bhHuge: (x, y, dir, big, dmg) => {
    if (bhK4()) { Kairos.impactFrame(2, { ink: [7, 6, 10], paper: [255, 222, 170] }); Kairos.wave(x, y, { amp: -26, r: 460, life: 0.4 }); Kairos.shot('slam', { dir }); }
    bhSink(x, y, 1.8);
    bhHitCore(x, y, dir, dmg, 2.3, 12);
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 220, w: 8, color: BH_GOLD_RGB, life: 0.3 });
    Effects.spawn('speedlines', { dir, life: 0.3, n: 18, alpha: 0.5 });
    Camera.shake(13, 0.34);
  },
});

// ---------- projéteis ----------
// jato: um feixe fino e reto que sai do polo; vivo nos 6 primeiros quadros, depois apaga de fora para dentro
// O projétil some no quadro em que acerta (hits: 1); por isso o feixe é desenhado pelo efeito `bhBeam`, que o evento
// bhJetFx solta no mesmo quadro e vive o mesmo tempo com ou sem acerto.
PROJ.bhJet.draw = () => {};
FXD.bhBeam = {
  life: 16 / 60,
  draw(ctx, e, age) { bhBeamDraw(ctx, { t: age * 60, face: e.face, len: e.len }, e.x, e.y); },
};
function bhBeamDraw(ctx, P, x, y) {
  const on = P.t <= 6, k = on ? Math.min(1, Math.max(0.5, P.t / 2)) : Math.max(0, 1 - (P.t - 6) / 10), f = P.face || 1, L = P.len * (on ? Ease.o(k) : 1);
  const x0 = x, x1 = x + f * L, tail = on ? 0 : (1 - k) * L;
  ctx.save(); ctx.lineCap = 'round';
  ctx.globalAlpha = k;
  ctx.strokeStyle = BH_INK; ctx.lineWidth = 22 * k + 6; poly(ctx, [[x0 + f * tail, y], [x1, y]]); ctx.stroke();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(${BH_EMBER_RGB},0.8)`; ctx.lineWidth = 14 * k + 2; poly(ctx, [[x0 + f * tail, y], [x1, y]]); ctx.stroke();
  ctx.strokeStyle = '#fff4dc'; ctx.lineWidth = 4 * k + 1; poly(ctx, [[x0 + f * tail, y], [x1, y]]); ctx.stroke();
  // os anéis de choque ao longo do feixe
  for (let i = 1; i < 6; i++) { const px = x0 + f * L * i / 6; ctx.strokeStyle = `rgba(${BH_GOLD_RGB},${0.5 * k})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(px, y, 5, 18 * k, 0, 0, TAU); ctx.stroke(); }
  ctx.restore();
};
PROJ.bhJetDown.draw = (ctx, P, x, y) => {
  const x0 = P.x0 !== undefined ? P.x0 : x, y0 = P.y0 !== undefined ? P.y0 : y;
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = BH_INK; ctx.lineWidth = 18; poly(ctx, [[x0, y0], [x, y]]); ctx.stroke();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(${BH_EMBER_RGB},0.8)`; ctx.lineWidth = 11; poly(ctx, [[x0, y0], [x, y]]); ctx.stroke();
  ctx.strokeStyle = '#fff4dc'; ctx.lineWidth = 3.5; poly(ctx, [[x0, y0], [x, y]]); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = BH_INK; circle(ctx, x, y, 9); ctx.fill();
  ctx.strokeStyle = BH_RIM; ctx.lineWidth = 2; circle(ctx, x, y, 10); ctx.stroke();
};
// radiação hawking: a casca que estoura para os dois lados; o tamanho vem da Massa gasta
PROJ.bhHawk.draw = (ctx, P, x, y) => {
  const r = 120 + P.t * 9, k = P.t / 12, s = 0.7 + Math.min(1, (P.spent || 0) / 80) * 0.6;
  ctx.save();
  ctx.globalAlpha = 1 - k;
  ctx.lineWidth = 16 * s * (1 - k) + 2; ctx.strokeStyle = BH_INK; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.8, 0, 0, TAU); ctx.stroke();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineWidth = 8 * s * (1 - k) + 1; ctx.strokeStyle = `rgba(${BH_EMBER_RGB},0.9)`; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.8, 0, 0, TAU); ctx.stroke();
  ctx.lineWidth = 2.4; ctx.strokeStyle = '#fff4dc'; ctx.beginPath(); ctx.ellipse(x, y, r * 0.96, r * 0.77, 0, 0, TAU); ctx.stroke();
  // raios curtos: as partículas que escaparam
  const rr = rng(P.id * 31 + 7);
  for (let i = 0; i < 14; i++) { const a = rr() * TAU, d0 = r * (0.7 + rr() * 0.2), d1 = d0 + 30 + rr() * 40 * s; poly(ctx, [[x + Math.cos(a) * d0, y + Math.sin(a) * d0 * 0.8], [x + Math.cos(a) * d1, y + Math.sin(a) * d1 * 0.8]]); ctx.stroke(); }
  ctx.restore();
};
PROJ.bhCrater.draw = (ctx, P) => {
  const r = P.r0 + P.t * 12, k = P.t / (P.life || 12);
  ctx.globalAlpha = 1 - k;
  ctx.strokeStyle = BH_INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(P.x, 0, r, r * 0.16, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = `rgb(${BH_EMBER_RGB})`; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.ellipse(P.x, 0, r, r * 0.16, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = `rgb(${BH_GOLD_RGB})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(P.x, 0, r * 0.9, r * 0.13, 0, 0, TAU); ctx.stroke();
  ctx.globalAlpha = 1;
};
// a maré: duas faixas que esticam o oponente na vertical (puxado para cima e para baixo ao mesmo tempo)
PROJ.bhTide.draw = (ctx, P, x, y) => {
  const k = Math.min(1, P.t / 6), out = Math.max(0, (P.t - 10) / 12), a = (1 - out) * 0.9;
  if (a <= 0.02) return;
  ctx.save(); ctx.lineCap = 'round';
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 4; i++) {
      const ox = (i - 1.5) * 18, L = (60 + i * 14) * k;
      const p0 = [x + ox, y + side * 30], p1 = [x + ox * 0.4, y + side * (30 + L)];
      ctx.globalAlpha = a; ctx.strokeStyle = BH_INK; ctx.lineWidth = 6; poly(ctx, [p0, p1]); ctx.stroke();
      ctx.strokeStyle = i % 2 ? `rgb(${BH_EMBER_RGB})` : BH_RIM; ctx.lineWidth = 2.4; poly(ctx, [p0, p1]); ctx.stroke();
    }
  }
  ctx.globalAlpha = a * 0.7; ctx.strokeStyle = `rgb(${BH_GOLD_RGB})`; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y, 54 * (1 - k * 0.4), 110 * (0.6 + k * 0.6), 0, 0, TAU); ctx.stroke();
  ctx.restore();
};

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: garante o Horizonte no chão, o rastro de brasa da mão de golpe, a entrada e a vitória
  'frame.holy'(F, view) {
    if (!view) return;
    if (!view.bhHz || !Effects.list.includes(view.bhHz)) view.bhHz = Effects.spawn('bhHorizon', { slot: F.slot, F, life: 1e9 });
    const S = view.S;
    if (S && F.st === 'attack' && F.mf % 2 === 0 && view.Sprev && view.Sprev.hF) {
      const P = view.Sprev, dx = S.hF[0] - P.hF[0] - (S.hip[0] - P.hip[0]), dy = S.hF[1] - P.hF[1] - (S.hip[1] - P.hip[1]);
      if (Math.hypot(dx, dy) >= 14 && Math.hypot(S.hF[0] - P.hF[0], S.hF[1] - P.hF[1]) <= 120) {
        Effects.spawn('ring', { p: S.hF.slice(), r0: 30, r1: 4, w: 2, color: BH_EMBER_RGB, life: 0.14, alpha: 0.5, layer: 'mid' + F.slot });
      }
    }
    // evaporando: brasa solta sobe do núcleo
    if (F.bhEvap && S && (view.extra ? view.extra.t : 0) % 10 === 0) bhEmbers(bhCoreOf(F, view)[0], bhCoreOf(F, view)[1], 1, 90);
    if (F.anim === 'intro') {
      if (F.af === 1) { Sound.sfx('bhHalo', 0.6); bhSwirl(F.x, -60, 14, 260, { life: 1.1 }); }
      if (F.af === 70) { bhSink(F.x, -40, 1.4); Effects.spawn('bhGroundRing', { x: F.x, r0: 240, r1: 20, w: 9, inward: true, life: 0.6 }); bhDust(F.x, 10, 300); Camera.shake(8, 0.3); Sound.sfx('bhHeavy', 0.9); }
    }
    if (F.anim === 'victory' && F.af === 30) { Sound.sfx('bhHalo', 0.8); Effects.spawn('ring', { p: bhCoreOf(F, view), r0: 140, r1: 6, w: 3, color: BH_GOLD_RGB, life: 0.5 }); }
  },
  'land.holy'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) { Effects.spawn('bhGroundRing', { x: F.x, r0: 90, r1: 10, w: 5, inward: true, life: 0.3 }); bhDust(F.x, 5, 200); }
  },
  'jump.holy'(F) { Effects.spawn('bhGroundRing', { x: F.x, r1: 70, w: 4, life: 0.3 }); },
  'dash.holy'(F) { bhDust(F.x - F.face * 20, 4, 200); Particles.burst(PT.STREAK, F.x, -90, 4, { dir: F.face > 0 ? 180 : 0, spread: 16, speed: 420, size: 2, life: 0.2, drag: 1, alpha: 0.6, rgb: [255, 210, 122] }); },

  bhTapFx(F, view) { Effects.spawn('ring', { p: bhHandOf(view), r0: 36, r1: 4, w: 2, color: BH_RIM_RGB, life: 0.1 }); },
  bhCurveFx(F, view) { Effects.spawn('slash', { p: view.S.sh ? view.S.sh.slice() : bhHandOf(view), r: 72, face: F.face, a0: 60, a1: -40, color: BH_EMBER_RGB, life: 0.12 }); },
  // junta: o ar cai para dentro do peito antes do colapso
  bhGather(F, view) { const c = bhCoreOf(F, view); Effects.spawn('bhInfall', { p: c, r: 120, n: 12, life: 0.35 }); if (view.extra) view.extra.pulse = 1; },
  bhCollapseFx(F, view) {
    const p = view.S.sh ? view.S.sh.slice() : bhHandOf(view);
    bhSink(p[0], p[1], 0.9); Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 10, alpha: 0.35 });
  },
  bhCenterFx(F, view) { const c = bhCoreOf(F, view); Effects.spawn('ring', { p: c, r0: 120, r1: 8, w: 4, color: BH_GOLD_RGB, life: 0.22 }); if (bhK4()) Kairos.wave(c[0], c[1], { amp: -12, r: 220, life: 0.25 }); },
  bhFloorTouch(F, view) { const x = view.S.hF[0]; Effects.spawn('bhGroundRing', { x, r0: 80, r1: 6, w: 5, inward: true, life: 0.3 }); bhDust(x, 3, 140); },
  bhArcFx(F, view) { Effects.spawn('slash', { p: view.S.sh ? view.S.sh.slice() : bhHandOf(view), r: 104, face: F.face, a0: 70, a1: -110, color: BH_GOLD_RGB, life: 0.16 }); },
  bhOrbitArc(F, view) { Effects.spawn('slash', { p: view.S.hip.slice(), r: 88, face: F.face, a0: 60, a1: -60, color: BH_EMBER_RGB, life: 0.12 }); },
  bhSweepFx(F) { const x = F.x + F.face * 80; bhDust(x, 6, 240); Effects.spawn('bhGroundRing', { x, r1: 80, w: 5, life: 0.3 }); },
  // especiais
  bhPoleOpen(F, view) { const p = bhHandOf(view); Effects.spawn('bhInfall', { p, r: 70, n: 8, life: 0.25 }); if (view.extra) view.extra.pulse = 1; },
  bhJetFx(F, view) {
    const p = bhHandOf(view);
    // o mesmo ponto de saída do PROJ.bhJet (moves/holy-special.js)
    if (F.mv === 'SN') Effects.spawn('bhBeam', { x: F.x + F.face * 70, y: F.y - 128, face: F.face, len: 600, life: 16 / 60 });
    Effects.spawn('ring', { p, r0: 10, r1: 90, w: 5, color: BH_RIM_RGB, life: 0.18 });
    if (bhK4()) { Kairos.light(p[0], p[1], [255, 233, 196], 360, 0.25, 0.8); Kairos.gust(p[0], F.face * 500, 300); }
    Camera.shake(5, 0.15);
  },
  bhTipFx(F) { Effects.spawn('speedlines', { dir: F.face, life: 0.22, n: 10, alpha: 0.35 }); },
  bhFallFx(F) {
    const x = F.x + F.face * 70;
    bhSink(x, -30, 1.2); bhDust(x, 10, 360); Decals.crack(x, 50, 5, 2);
    if (bhK4()) Kairos.wave(x, -20, { amp: -16, r: 280, life: 0.3 });
    Camera.shake(10, 0.26);
  },
  // acreção: o pó do palco espirala para o núcleo enquanto ele segura
  bhAccreteFx(F, view) { const c = bhCoreOf(F, view); bhSwirl(c[0], c[1], 16, 240, { life: 0.8, flat: 0.35 }); if (view.extra) view.extra.pulse = 1; },
  bhEruptFx(F, view) {
    const x = F.x + F.face * 40;
    bhEmbers(x, -20, 18, 900, -90, 26);
    Effects.spawn('bhGroundRing', { x, r1: 110, w: 6, gold: true });
    if (bhK4()) Kairos.light(x, -120, [255, 138, 42], 320, 0.35, 0.7);
    void view;
  },
  bhHawkCharge(F, view) { const c = bhCoreOf(F, view); for (let i = 0; i < 3; i++) Effects.spawn('ring', { p: c, r0: 160 - i * 40, r1: 6, w: 3, color: BH_RIM_RGB, life: 0.2 + i * 0.05 }); if (view.extra) view.extra.pulse = 1; },
  bhHawkFx(F, view) { const c = bhCoreOf(F, view); ScreenFX.doFlash(0.18, '255,233,196'); if (bhK4()) Kairos.bloom(0.6, 0.3); void c; },
  bhDropFx(F) { Effects.spawn('bhInfall', { p: [F.x, F.y - 60], r: 90, n: 10 }); },
  bhCraterFx(F, view, e) {
    const r = e && e.o && e.o.r ? e.o.r : 140;
    bhSink(F.x, -20, r / 100); bhDust(F.x, 14, 480); Decals.crack(F.x, r * 0.6, 8, 4);
    Effects.spawn('bhGroundRing', { x: F.x, r0: r * 1.6, r1: 10, w: 9, inward: true, life: 0.4 });
    if (bhK4()) { Kairos.wave(F.x, -10, { amp: -22, r: r * 2.4, life: 0.4 }); Kairos.shot('slam', { dir: F.face }); }
    Camera.shake(13, 0.3);
  },
  bhHardLand(F) { Effects.spawn('bhGroundRing', { x: F.x, r0: 140, r1: 10, w: 7, inward: true, life: 0.35 }); bhDust(F.x, 10, 380); Decals.crack(F.x, 60, 6, 3); Camera.shake(9, 0.24); },
  bhXCallFx(F, view) { const c = bhCoreOf(F, view); Effects.spawn('bhInfall', { p: c, r: 200, n: 18, life: 0.5 }); if (view.extra) view.extra.pulse = 1; },
  bhXGrabFx(F, view) { const c = bhCoreOf(F, view); Effects.spawn('ring', { p: c, r0: 300, r1: 10, w: 6, color: BH_GOLD_RGB, life: 0.3 }); },
  // plus
  bhSlideDust(F) { bhDust(F.x, 4, 180); Decals.skid(F.x, 50, F.face); },
  bhDriftFx(F) { Particles.burst(PT.STREAK, F.x, -60, 6, { dir: F.face > 0 ? 180 : 0, spread: 20, speed: 480, size: 2, life: 0.22, drag: 1, alpha: 0.7, rgb: [255, 210, 122] }); },
  bhSpagFx(F, view) { const p = bhHandOf(view); Effects.spawn('bhInfall', { p, r: 110, n: 12, life: 0.3 }); Effects.spawn('ring', { p, r0: 10, r1: 70, w: 3, color: BH_EMBER_RGB, life: 0.16 }); },
  bhHookArc(F, view) { Effects.spawn('slash', { p: view.S.sh ? view.S.sh.slice() : bhHandOf(view), r: 92, face: F.face, a0: -60, a1: 120, color: BH_EMBER_RGB, life: 0.14 }); },
  bhSinkFx(F, view) { const p = bhHandOf(view); bhSink(p[0], p[1], 0.8); },
  bhReleaseFx(F, view) { const p = bhHandOf(view); Effects.spawn('ring', { p, r0: 10, r1: 110, w: 4, color: BH_GOLD_RGB, life: 0.2 }); },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  bhGain(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot];
    if (v && v.extra) v.extra.pulse = Math.min(1, v.extra.pulse + 0.4);
    if (e.why === 'accrete') return;
    const c = bhCoreOf(F, v);
    Effects.spawn('ring', { p: c, r0: 50, r1: 4, w: 2, color: BH_GOLD_RGB, life: 0.18, alpha: 0.7 });
    if (Math.floor(e.mass / 25) > Math.floor((e.mass - e.n) / 25)) Effects.spawn('bhTag', { p: [F.x, F.y - 240], text: `MASSA ${Math.floor(e.mass)}`, size: 22, life: 0.7 });
  },
  bhSpend(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot];
    if (!e.n) return;
    const c = bhCoreOf(F, v);
    Effects.spawn('ring', { p: c, r0: 6, r1: 40 + e.n * 2, w: 3, color: BH_EMBER_RGB, life: 0.22 });
    if (v && v.extra) v.extra.pulse = 1;
  },
  bhHorizonIn(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('bhGroundRing', { x: F.x, r0: (e.r || 160) * 1.15, r1: e.r || 160, w: 6, inward: true, life: 0.3 });
    Sound.sfx('bhHorizonIn', 0.5);
  },
  bhHorizonOut(e, G) { Sound.sfx('bhHorizonOut', 0.35); void G; },
  // bloqueou dentro do Horizonte: o pé do oponente é segurado no chão
  bhHold(e, G) { Effects.spawn('bhGroundRing', { x: e.px, r0: 50, r1: 6, w: 4, inward: true, life: 0.22 }); void G; },
  bhDry(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('bhTag', { p: [F.x, F.y - 230], text: 'SEM MASSA', color: '#ffb36a', size: 26, life: 0.9 });
    Effects.spawn('ring', { p: bhCoreOf(F, G.views[e.slot]), r0: 8, r1: 30, w: 2, color: BH_RIM_RGB, life: 0.2, alpha: 0.5 });
    Sound.sfx('bhDry', 0.6);
  },
  bhSpagMiss(e) { Effects.spawn('bhInfall', { p: [e.px, -110], r: 60, n: 6, life: 0.25 }); },
  bhTideOn(e, G) {
    Effects.spawn('bhTag', { p: [e.px, e.py - 150], text: 'ESPAGUETIFICADO', color: '#ffd27a', size: 28, life: 0.9 });
    if (bhK4()) Kairos.wave(e.px, e.py, { amp: -18, r: 240, life: 0.35 });
    void G;
  },
  bhJetLand(e) { bhDust(e.px, 6, 300); Effects.spawn('bhGroundRing', { x: e.px, r1: 90, w: 5, gold: true, life: 0.3 }); Decals.scorch(e.px, 40, '40,20,10', 0.4); },
  bhHawkBurst(e) {
    const s = 0.8 + Math.min(1, (e.spent || 0) / 80);
    bhEmbers(e.px, e.py, Math.round(14 * s), 700);
    if (bhK4()) { Kairos.wave(e.px, e.py, { amp: 20 * s, r: 380, life: 0.35 }); Kairos.light(e.px, e.py, [255, 233, 196], 420, 0.35, 0.9); }
    Camera.shake(8 * s, 0.26);
    if (e.spent >= 40) Effects.spawn('bhTag', { p: [e.px, e.py - 150], text: `−${Math.round(e.spent)} MASSA`, color: '#ffe9c4', size: 24, life: 0.8 });
  },
});
