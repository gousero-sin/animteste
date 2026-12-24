// Tiamara: impactos, peças de efeito e os eventos da ninhada. Linguagem: ÁGUA PESADA. Nada de respingo fino: a onda é uma
// lâmina grossa com contorno de tinta e espuma em bolas, a bofetada abre uma palma de água, a garra risca quatro sulcos de
// coral e a mordida é uma mordida: duas fileiras de dentes que se fecham no ponto, na cor de quem mordeu. Cada cabeça tem o
// seu rastro (cristal, bolha funda, gota de veneno, raio, coral).
// Efeitos dos golpes e combos: levi-combo.js. Supremo: levi-cine.js. Hidra 3D: levi-extra.js.
'use strict';

const LVT_FX_INK = '#0B1118', LVT_FX_SEA = '44,150,160', LVT_FX_HI = '150,240,220', LVT_FX_FOAM = '240,255,248', LVT_FX_CORAL = '228,87,61';
// [cor cheia, cor clara] de cada cabeça
const LVT_FX_HEAD = [['159,211,238', '255,255,255'], ['38,84,160', '110,245,245'], ['104,170,60', '205,120,255'], ['246,200,50', '255,250,190'], ['228,87,61', '255,205,170']];
const lvtK4 = () => typeof Kairos !== 'undefined';
const lvtFoeOf = (G, slot) => G.M.fighters[1 - slot];

Object.assign(ELEMENT_SFX, { lvtBite0: 'lvtBite', lvtBite1: 'lvtBite', lvtBite2: 'lvtBite', lvtBite3: 'lvtBite', lvtBite4: 'lvtBite', lvtWaveHit: 'lvtCrash' });

// ---------- peças ----------
// a lâmina de água: crescente grosso com miolo claro e espuma na borda de fora
FXD.lvtWave = {
  layer: 'front', life: 0.24,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face || 1, R = e.r || 70, u = Ease.o(Math.min(1, k * 2.2)), a0 = e.a0 * DEG, a1 = e.a1 * DEG, end = lerp(a0, a1, u), st = lerp(a0, a1, Math.max(0, u - 0.75 - k * 0.25)), W = (e.w || 16) * 1.5 * (1 - k * 0.5), I = [], O = [], M = [], n = 14;
    for (let i = 0; i <= n; i++) { const v = i / n, a = lerp(st, end, v), w = W * Math.sin(Math.PI * Math.pow(v, 1.3)), c = Math.cos(a) * f, s = Math.sin(a) * (e.sq || 1); I.push([x + c * (R - w), y + s * (R - w)]); M.push([x + c * (R - w * 0.1), y + s * (R - w * 0.1)]); O.push([x + c * (R + w * 0.55), y + s * (R + w * 0.55)]); }
    ctx.globalAlpha = 1 - k * k; ctx.lineJoin = 'round';
    poly(ctx, I.concat(O.slice().reverse())); ctx.closePath(); ctx.fillStyle = `rgba(${e.color || LVT_FX_SEA},0.95)`; ctx.fill(); ctx.strokeStyle = LVT_FX_INK; ctx.lineWidth = 2.4; ctx.stroke();
    poly(ctx, M.concat(O.slice().reverse())); ctx.closePath(); ctx.fillStyle = `rgba(${e.hi || LVT_FX_HI},0.95)`; ctx.fill();
    // a crista: a espuma se junta na ponta que vai na frente, em cacho
    ctx.strokeStyle = LVT_FX_INK; ctx.lineWidth = 3.4; const F = [[8, 0.18], [9, 0.3], [10, 0.24], [11, 0.4], [12, 0.33], [13, 0.22]];
    for (const [i, r] of F) { circle(ctx, O[i][0], O[i][1], W * r); ctx.stroke(); }
    ctx.fillStyle = `rgb(${LVT_FX_FOAM})`; for (const [i, r] of F) { circle(ctx, O[i][0], O[i][1], W * r); ctx.fill(); }
  },
};
// gotas gordas com tinta, em voo balístico; caem e somem no chão
FXD.lvtDrops = {
  layer: 'front', life: 0.62,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 7;
    ctx.globalAlpha = k > 0.65 ? (1 - k) / 0.35 : 1;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir === undefined ? -90 : e.dir) + (rr() - 0.5) * (e.spread || 120)) * DEG, sp = (e.speed || 420) * (0.45 + rr() * 0.75), q = (1 - Math.exp(-age * 3)) / 3, vx = Math.cos(a) * sp * Math.exp(-age * 3), vy = Math.sin(a) * sp * Math.exp(-age * 3) + 1500 * age * 0.6;
      const x = e.x + Math.cos(a) * sp * q, y = Math.min(-2, e.y + Math.sin(a) * sp * q + 450 * age * age), r = (e.size || 5) * (0.55 + rr() * 0.8) * (1 - k * 0.5), t = Math.atan2(vy, vx), L = 1 + Math.min(1.1, Math.hypot(vx, vy) / 700);
      ctx.save(); ctx.translate(x, y); ctx.rotate(t); ctx.beginPath(); ctx.ellipse(0, 0, r * L, r / Math.sqrt(L), 0, 0, TAU); ctx.fillStyle = `rgb(${i % 3 ? e.color || LVT_FX_SEA : e.hi || LVT_FX_HI})`; ctx.fill(); ctx.strokeStyle = LVT_FX_INK; ctx.lineWidth = 1.7; ctx.stroke(); ctx.restore();
    }
  },
};
// a mordida: duas fileiras de dentes que se fecham no ponto e um aro partido na cor da cabeça
FXD.lvtJaws = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), r = e.r || 46, shut = Ease.i2(Math.min(1, k * 3.4)), gap = lerp(r * 0.9, r * 0.05, shut), n = e.n || 5, C = LVT_FX_HEAD[e.k || 0];
    ctx.save(); ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1; ctx.translate(x, y); ctx.rotate(e.rot || 0); ctx.lineJoin = 'round';
    for (const s of [-1, 1]) {
      const T = [[-r * 1.1, s * (gap + r * 0.34)]];
      for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, L = r * (0.62 - 0.26 * u * u) * (1 + (i % 2) * 0.24), b = s * (gap + r * 0.2 * u * u); T.push([(u - 0.8 / n) * r, b], [u * r, b - s * L], [(u + 0.8 / n) * r, b]); }
      T.push([r * 1.1, s * (gap + r * 0.34)], [r * 0.7, s * (gap + r * 0.6)], [0, s * (gap + r * 0.74)], [-r * 0.7, s * (gap + r * 0.6)]);
      poly(ctx, T); ctx.closePath(); ctx.fillStyle = `rgb(${C[1]})`; ctx.fill(); ctx.strokeStyle = LVT_FX_INK; ctx.lineWidth = 2.8; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * 0.95, s * (gap + r * 0.48)); ctx.quadraticCurveTo(0, s * (gap + r * 0.86), r * 0.95, s * (gap + r * 0.48)); ctx.strokeStyle = `rgb(${C[0]})`; ctx.lineWidth = r * 0.2; ctx.lineCap = 'round'; ctx.stroke();
    }
    ctx.restore();
  },
};
// quatro sulcos de garra
FXD.lvtRake = {
  layer: 'front', life: 0.26,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), L = e.r || 60, u = Ease.o(Math.min(1, k * 2.8)), f = e.face || 1;
    ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.translate(x, y); ctx.scale(f, 1); ctx.rotate((e.rot || 0) * DEG); ctx.lineJoin = 'round';
    for (let i = 0; i < 4; i++) { const o = (i - 1.5) * L * 0.24, l = L * (1 - Math.abs(i - 1.3) * 0.14), w = L * 0.075 * (1 - k * 0.6), b = L * 0.16; ctx.beginPath(); ctx.moveTo(-l, o); ctx.quadraticCurveTo(-l * 0.1, o - b - w, lerp(-l, l, u), o); ctx.quadraticCurveTo(-l * 0.1, o - b + w, -l, o); ctx.closePath(); ctx.fillStyle = i % 2 ? '#FFB08E' : '#E4573D'; ctx.fill(); ctx.strokeStyle = LVT_FX_INK; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
  },
};
// a palma: a bofetada estampada em água, cinco dedos abertos
FXD.lvtPalm = {
  layer: 'front', life: 0.24,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), r = (e.r || 26) * (0.55 + 0.75 * Ease.o(Math.min(1, k * 2.6)));
    ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.translate(x, y); ctx.scale(e.face || 1, 1); ctx.rotate(-0.35 + (e.rot || 0)); ctx.lineCap = 'round';
    const F = [[-0.95, 0.9], [-0.42, 1.5], [-0.12, 1.66], [0.18, 1.58], [0.48, 1.32]];
    for (const [c, g] of [[LVT_FX_INK, 5], [`rgb(${e.color || LVT_FX_HI})`, 0]]) { ctx.strokeStyle = ctx.fillStyle = c; for (const [a, l] of F) { ctx.lineWidth = r * 0.34 + g; ctx.beginPath(); ctx.moveTo(Math.sin(a) * r * 0.3, -Math.cos(a) * r * 0.3); ctx.lineTo(Math.sin(a) * r * l, -Math.cos(a) * r * l); ctx.stroke(); } ctx.beginPath(); ctx.ellipse(0, 0, r * 0.62 + g / 2, r * 0.68 + g / 2, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = `rgb(${LVT_FX_FOAM})`; ctx.beginPath(); ctx.ellipse(-r * 0.1, r * 0.05, r * 0.32, r * 0.36, 0, 0, TAU); ctx.fill();
    ctx.restore();
  },
};
// a coroa de respingo no chão: colunas curvas que abrem para fora
FXD.lvtCrown = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age) {
    const k = age / e.life, n = e.n || 7, R = (e.r || 70) * Ease.o(Math.min(1, k * 2)), h = (e.h || 74) * Math.sin(Math.PI * Math.min(1, k * 1.12)), y = e.y === undefined ? -2 : e.y;
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, x = e.x + u * R * 0.62, H = h * (1 - 0.5 * u * u) * (i % 2 ? 0.72 : 1), w = R * 0.17, tx = x + u * R * 0.5; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w * 0.2, y - H * 0.6, tx, y - H); ctx.quadraticCurveTo(x + w * 0.9, y - H * 0.5, x + w, y); ctx.closePath(); ctx.fillStyle = `rgb(${i % 2 ? e.hi || LVT_FX_HI : e.color || LVT_FX_SEA})`; ctx.fill(); ctx.strokeStyle = LVT_FX_INK; ctx.lineWidth = 2.2; ctx.stroke(); ctx.fillStyle = `rgb(${LVT_FX_FOAM})`; circle(ctx, tx, y - H, 3.4 * (1 - k * 0.6)); ctx.fill(); ctx.stroke(); }
  },
};
// raio de verdade: quebra em vários pontos, muda de forma a cada dois quadros
FXD.lvtBoltFx = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng((e.seed || 1) + Math.floor(age * 30) * 97), n = 7, dx = e.b[0] - e.a[0], dy = e.b[1] - e.a[1], d = Math.hypot(dx, dy) || 1, P = [];
    for (let i = 0; i <= n; i++) { const u = i / n, o = i && i < n ? (rr() - 0.5) * d * 0.24 : 0; P.push([e.a[0] + dx * u - dy / d * o, e.a[1] + dy * u + dx / d * o]); }
    ctx.globalAlpha = 1 - k * k; ctx.lineJoin = 'miter'; ctx.lineCap = 'round';
    for (const [c, w] of [[LVT_FX_INK, 11], ['#F6C832', 7], ['#FFFDE0', 3]]) { ctx.strokeStyle = c; ctx.lineWidth = w * (e.w || 1) * (1 - k * 0.5); poly(ctx, P); ctx.stroke(); }
  },
};
// o chiado: arcos que saem da boca
FXD.lvtHiss = {
  layer: 'front', life: 0.34,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.lineCap = 'round'; ctx.globalAlpha = 1 - k;
    for (let i = 0; i < 3; i++) { const r = (e.r || 40) * (0.4 + i * 0.34 + k * 0.9), a = e.rot || 0; for (const [c, w] of [[LVT_FX_INK, 6], [`rgb(${e.color || LVT_FX_HI})`, 3]]) { ctx.strokeStyle = c; ctx.lineWidth = w * (1 - k * 0.5); ctx.beginPath(); ctx.arc(x, y, r, a - 0.55, a + 0.55); ctx.stroke(); } }
  },
};
// o lugar do bote: alvo de dentes no chão (ou no ar) que se fecha até a hora da mordida; lê sem cor e sem som
FXD.lvtAim = {
  layer: 'back', life: 0.4,
  draw(ctx, e, age, env) {
    const k = Math.min(1, age / e.life), [x, y] = fxPos(e, env), R = (e.r || 64) * lerp(1.7, 0.8, Ease.i2(k)), C = LVT_FX_HEAD[e.k || 0], flat = e.flat ? 0.3 : 1, n = 10;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, flat); ctx.globalAlpha = 0.45 + 0.55 * k; ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) { const a = i / n * TAU + k * 0.5, w = 0.2, L = R * (0.3 + 0.2 * k); poly(ctx, [[Math.cos(a - w) * R, Math.sin(a - w) * R], [Math.cos(a) * (R - L), Math.sin(a) * (R - L)], [Math.cos(a + w) * R, Math.sin(a + w) * R]]); ctx.closePath(); ctx.fillStyle = `rgb(${C[1]})`; ctx.fill(); ctx.strokeStyle = LVT_FX_INK; ctx.lineWidth = 2.4; ctx.stroke(); }
    ctx.strokeStyle = LVT_FX_INK; ctx.lineWidth = 9; circle(ctx, 0, 0, R); ctx.stroke(); ctx.strokeStyle = `rgb(${C[0]})`; ctx.lineWidth = 5; ctx.stroke();
    ctx.restore();
  },
};
FXD.lvtTag = {
  life: 0.95,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 9);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = LVT_FX_INK; ctx.strokeText(e.text, x, y - k * 20); ctx.fillStyle = e.color || '#fff0b0'; ctx.fillText(e.text, x, y - k * 20);
  },
};

// ---------- atalhos ----------
function lvtTag(x, y, text, color, size = 22) {
  const now = Effects.time;
  for (const e of Effects.list) if (e.type === 'lvtTag' && Math.abs(e.p[0] - x) < 130 && Math.abs(e.p[1] - y) < 36) e.life = Math.min(e.life, now - e.t0);
  Effects.spawn('lvtTag', { p: [x, y], text, color, size });
}
const lvtWaveAt = (x, y, face, r, a0, a1, w = 16, o = {}) => Effects.spawn('lvtWave', Object.assign({ p: [x, y], face, r, a0, a1, w }, o));
const lvtDropsAt = (x, y, n, dir = -90, speed = 420, spread = 120, o = {}) => Effects.spawn('lvtDrops', Object.assign({ x, y, n, dir, speed, spread }, o));
const lvtCrownAt = (x, r = 70, h = 74, o = {}) => Effects.spawn('lvtCrown', Object.assign({ x, r, h }, o));
const lvtDustAt = (x, n = 5, dir = 0, y = -3) => Particles.burst(PT.DUST, x, y, n, { dir: dir > 0 ? 0 : dir < 0 ? 180 : -90, spread: dir ? 50 : 140, speed: 150, size: 10, life: 0.42, alpha: 0.3, grow: 1.4, drag: 3.6, rgb: [176, 210, 206] });
const lvtShards = (x, y, n, dir, rgb, speed = 420) => Particles.burst(PT.SHARD, x, y, n, { dir: dir > 0 ? -28 : 208, spread: 110, speed, size: 7, life: 0.6, alpha: 1, grav: 1500, spin: 12, rgb });
const lvtRgbOf = s => s.split(',').map(Number);

// o miolo de todo impacto dela
function lvtHitCore(x, y, dir, dmg, s, big) {
  Effects.spawn('impact', { p: [x, y], size: (20 + dmg * 0.14) * s, color: LVT_FX_FOAM, spikeColor: LVT_FX_HI, spikes: 5, dir: dir > 0 ? 0 : 180, spread: 110 });
  lvtDropsAt(x, y, Math.round(4 + dmg / 15), dir > 0 ? -38 : -142, 330 + dmg * 2.6);
  if (big >= 2) {
    Effects.spawn('ring', { p: [x, y], r0: 12, r1: 190, w: 7, color: LVT_FX_HI, life: 0.28 });
    if (lvtK4()) { Kairos.impactFrame(2, { ink: [11, 17, 24], paper: [214, 246, 236] }); Kairos.shot('slam', { dir }); }
    Camera.shake(12, 0.3);
  }
}
// a mordida de cada cabeça: os mesmos dentes, um acabamento para cada uma
function lvtBiteHit(k) {
  return (x, y, dir, big, dmg) => {
    const C = LVT_FX_HEAD[k], r = 24 + dmg * 0.2;
    Effects.spawn('impact', { p: [x, y], size: 22 + dmg * 0.16, color: C[1], spikeColor: C[0], spikes: 6, dir: dir > 0 ? 0 : 180, spread: 150 });
    Effects.spawn('lvtJaws', { p: [x, y], k, r, n: [7, 6, 4, 8, 5][k], rot: [-0.2, 0.5, 0.15, -0.6, 0][k] * dir, life: 0.22 });
    if (k === LVT_SAL) lvtShards(x, y, 9, dir, [214, 240, 252], 520);
    if (k === LVT_ABISMO) { lvtDropsAt(x, y, 9, -90, 380, 340, { color: '20,50,110', hi: '79,240,240', size: 6.5 }); Effects.spawn('ring', { p: [x, y], r0: 60, r1: 14, w: 6, color: '79,240,240', life: 0.2 }); }
    if (k === LVT_VENENO) lvtDropsAt(x, y, 11, dir > 0 ? -30 : -150, 420, 130, { color: '104,170,60', hi: '180,92,255', size: 6 });
    if (k === LVT_TROVAO) for (let i = 0; i < 3; i++) { const a = (i * 2.1 + dir) , L = 70 + dmg * 0.5; Effects.spawn('lvtBoltFx', { a: [x, y], b: [x + Math.cos(a) * L, y + Math.sin(a) * L], w: 0.8, life: 0.18 }); }
    if (k === LVT_CORAL) { lvtShards(x, y, 8, dir, [255, 123, 92], 460); Effects.spawn('ring', { p: [x, y], r0: 14, r1: 110 + dmg, w: 7, color: LVT_FX_CORAL, life: 0.24 }); }
    if (typeof MatrixView !== 'undefined') MatrixView.flash(x, y, 60, lvtRgbOf(C[1]), 0.8, 0.2);
    Camera.shake(4 + big * 3 + dmg * 0.03, 0.16);
  };
}

Object.assign(FXP.hitTypes, {
  // a bofetada: palma de água estampada
  lvtSlap: (x, y, dir, big, dmg) => { lvtHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big); Effects.spawn('lvtPalm', { p: [x, y], face: dir, r: 19 + dmg * 0.16 + big * 5 }); Camera.shake(2 + big * 3, 0.12); },
  // o pisão e o chute
  lvtKick: (x, y, dir, big, dmg) => { lvtHitCore(x, y, dir, dmg, 1.05 + big * 0.2, big); lvtWaveAt(x - dir * 34, y, dir, 48 + dmg * 0.14, 64, -56, 15 + dmg * 0.05); Camera.shake(3 + big * 2, 0.13); },
  // a garra
  lvtClaw: (x, y, dir, big, dmg) => { lvtHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big); Effects.spawn('lvtRake', { p: [x, y], face: dir, r: 34 + dmg * 0.24, rot: -24 }); lvtShards(x, y, 3 + big * 2, dir, [228, 87, 61], 380); Camera.shake(3 + big * 2, 0.12); },
  // a água que bate
  lvtWaveHit: (x, y, dir, big, dmg) => { lvtHitCore(x, y, dir, dmg, 1.15 + big * 0.2, big); lvtWaveAt(x - dir * 52, y + 10, dir, 66 + dmg * 0.16, 80, -70, 20 + dmg * 0.06, { life: 0.28 }); lvtDropsAt(x, y, 10, -90, 520, 220, { size: 6 }); Camera.shake(5 + big * 3, 0.18); },
  // o dedo na testa
  lvtPoke: (x, y, dir, big, dmg) => { lvtHitCore(x, y, dir, dmg, 0.7, big); Effects.spawn('ring', { p: [x, y], r0: 4, r1: 34, w: 4, color: LVT_FX_FOAM, life: 0.14 }); },
  // o cristal de sal estilhaça
  lvtSalt: (x, y, dir, big, dmg) => { lvtHitCore(x, y, dir, dmg, 0.8, big); lvtShards(x, y, 9, dir, [200, 232, 248], 480); Effects.spawn('ring', { p: [x, y], r0: 6, r1: 70, w: 4, color: '191,233,255', life: 0.18 }); },
  lvtBite0: lvtBiteHit(0), lvtBite1: lvtBiteHit(1), lvtBite2: lvtBiteHit(2), lvtBite3: lvtBiteHit(3), lvtBite4: lvtBiteHit(4),
});

// ---------- os eventos da ninhada ----------
const LVT_NAMES = ['SAL', 'ABISMO', 'VENENO', 'TROVÃO', 'CORAL'], LVT_NAME_RGB = ['#dff4ff', '#6ff5f5', '#c9f07a', '#ffe97a', '#ffb08e'];
const LVT_VOICE = [1.35, 0.55, 1.1, 1.7, 0.78];
Object.assign(FXP.events, {
  lvtWake(e, G) {
    const F = G.M.fighters[e.slot], p = lvtSpot(F, e.k);
    if (e.was) return;
    Sound.sfx('lvtVoice' + e.k, 0.75);
    lvtDropsAt(F.x - F.face * 20, F.y - 110, 7, F.face > 0 ? -130 : -50, 380, 110, { color: LVT_FX_HEAD[e.k][0], hi: LVT_FX_HEAD[e.k][1], size: 6 });
    lvtTag(p[0], p[1] - 66, LVT_NAMES[e.k] + ' ACORDOU', LVT_NAME_RGB[e.k], 21);
  },
  lvtSleep(e, G) {
    const why = e.why;
    if (why === 'fome') return;
    Sound.sfx('lvtYawn', 0.35, { pitch: LVT_VOICE[e.k] });
    if (why === 'apanhou') { lvtTag(e.px, e.py - 40, LVT_NAMES[e.k] + ' FUGIU', '#d8cdb6', 20); lvtDropsAt(e.px, e.py, 8, -90, 420, 260, { color: LVT_FX_HEAD[e.k][0], hi: LVT_FX_HEAD[e.k][1] }); }
    void G;
  },
  // o efeito que cada cabeça deixa no rival
  lvtEffect(e, G) {
    const D = G.M.fighters[e.target];
    lvtTag(D.x, D.y - 214, ['LENTO', 'ARRASTADO', 'ENVENENADO', 'CHOQUE', 'CASCA'][e.k], LVT_NAME_RGB[e.k], 19);
    if (e.k === LVT_VENENO) Sound.sfx('lvtSizzle', 0.5);
  },
  lvtDrip(e, G) { const D = G.M.fighters[e.target]; lvtDropsAt(D.x, D.y - 120, 2, -90, 160, 120, { color: '104,170,60', hi: '180,92,255', size: 4.4 }); },
  // o aviso: chiado na boca e o alvo de dentes onde ela vai morder
  lvtWarn(e, G) {
    const life = Math.max(8, e.n || 14) / 60, D = lvtFoeOf(G, e.slot), air = e.py < -60;
    if (e.mode === 'eco' || e.mode === 'fome') Effects.spawn('lvtAim', { follow: () => [D.x, D.y - 90], k: e.k, r: 54, life, layer: 'back' });
    else Effects.spawn('lvtAim', { p: [e.px, air ? e.py : -3], k: e.k, r: e.mode === 'sal' ? 34 : 78, flat: !air, life });
    Sound.sfx('lvtHiss', e.mode === 'eco' ? 0.4 : 0.6, { pitch: LVT_VOICE[e.k] });
  },
  lvtHeadHurt(e) { Effects.spawn('impact', { p: [e.px, e.py], size: 24, color: LVT_FX_HEAD[e.k][1], spikes: 6, dir: e.dir > 0 ? 0 : 180, spread: 140 }); lvtShards(e.px, e.py, 6, e.dir, lvtRgbOf(LVT_FX_HEAD[e.k][0])); Sound.sfx('lvtYelp', 0.8, { pitch: LVT_VOICE[e.k] }); },
  lvtEcho(e, G) { const F = G.M.fighters[e.slot]; Sound.sfx('lvtVoice' + e.k, 0.55, { pitch: 1.12 }); lvtTag(F.x, F.y - 236, LVT_NAMES[e.k] + ' MORDE JUNTO', LVT_NAME_RGB[e.k], 22); },
  lvtSpit(e) {
    Sound.sfx('lvtSpit', 0.8);
    for (let i = 0; i < 6; i++) { const u = i / 6; lvtDropsAt(lerp(e.px, e.tx, u), lerp(e.py, -20, u * u), 2, 90, 120, 200, { color: '104,170,60', hi: '180,92,255', size: 7, life: 0.3 + u * 0.2 }); }
    lvtCrownAt(e.tx, 74, 62, { color: '104,170,60', hi: '205,240,110', life: 0.5 });
  },
  lvtBolt(e) { Sound.sfx('lvtZap', 0.6); Effects.spawn('lvtBoltFx', { a: [e.px, e.py - 20], b: [e.px + 40, e.py + 90], w: 1, life: 0.16 }); if (typeof MatrixView !== 'undefined') MatrixView.flash(e.px, e.py, 40, [255, 240, 130], 1, 0.16); },
  lvtNest(e) { Sound.sfx('lvtCoral', 0.8); Effects.spawn('ring', { p: [e.px, e.py], r0: 30, r1: 150, w: 9, color: LVT_FX_CORAL, life: 0.3 }); lvtShards(e.px, e.py, 12, 1, [255, 123, 92], 420); lvtTag(e.px, e.py - 120, e.k >= 0 ? LVT_NAMES[e.k] + ' SEGUROU' : 'NINHO', '#ffb08e', 23); if (lvtK4()) Kairos.impactFrame(1, { ink: [34, 10, 12], paper: [255, 227, 190] }); },
  lvtFeast(e, G) { const F = G.M.fighters[e.slot]; Sound.sfx('lvtFeast', 1); lvtTag(F.x + F.face * 40, F.y - 316, ['', 'HORA DE COMER', 'DUAS BOCAS', 'NINHADA À MESA'][Math.min(3, e.n)], '#fff0b0', 24 + e.n * 2); if (lvtK4()) Kairos.shot('final', { dir: F.face }); },
});
