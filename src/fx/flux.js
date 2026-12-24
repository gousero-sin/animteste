// Flux: impactos em LUZ SOLAR (estrela de lente, arco de plasma, grãos de ouro, anel de calor, raios, coluna). Sem
// sangue. Sóis em fx/flux-extra.js, combos em fx/flux-combo.js, supremo em fx/flux-cine.js.
'use strict';

const flxK4 = () => typeof Kairos !== 'undefined';
const FLX_FX_GOLD = '255,206,110', FLX_FX_HOT = '255,150,60', FLX_FX_WHITE = '255,250,225', FLX_FX_SILVER = '200,225,255';
const FLX_FX_GOLD_ARR = [255, 206, 110], FLX_FX_HOT_ARR = [255, 150, 60];

Object.assign(MVFX_SFX, {
  flxPalmFx: ['flxPalm', 0.35], flxRingFx: ['flxRing', 0.45], flxPlasmaFx: ['flxPlasma', 0.55], flxArcFx: ['flxPalm', 0.4],
  flxFanFx: ['flxFlare', 0.45], flxRiseFx: ['flxRise', 0.55], flxKickFx: ['flxKick', 0.22], flxLowFx: ['flxSweep', 0.35],
  flxSweepFx: ['flxSweep', 0.45], flxStepFx: ['flxStep', 0.3], flxGatherFx: ['flxGather', 0.3], flxSeedFx: ['flxSeed', 0.6],
  flxWellFx: ['flxWell', 0.6], flxZenFx: ['flxZenith', 0.6], flxConvFx: ['flxConverge', 0.8], flxDiscFx: ['flxRing', 0.55],
  flxMirrorFx: ['flxMirror', 0.6], flxMirrorBurstFx: ['flxMirror', 0.9], flxCrownFx: ['flxCrown', 0.6], flxCrownWaveFx: ['flxPulse', 0.7],
  flxCoronaFx: ['flxFlare', 0.6], flxDiveFx: ['flxDive', 0.7], flxNoonFx: ['flxRise', 0.7], flxNoonRingFx: ['flxPulse', 0.8],
  flxPulseFx: ['flxPulse', 0.6],
});
// o som do acerto vem do h.sfx de cada golpe (sem ELEMENT_SFX, que dobraria o som)

// ---------- peças de efeito ----------
// a estrela de lente: quatro raios longos em cruz e quatro curtos, miolo branco, halo colorido (aditiva)
FXD.flxStar = {
  layer: 'front', life: 0.26,
  draw(ctx, e, age, env) {
    const k = age / e.life, p = fxPos(e, env);
    if (!p) return;
    const [x, y] = p, R = (e.r || 40) * (0.55 + 0.6 * Ease.o(Math.min(1, k * 3))), a = 1 - k * k, rot = (e.rot || 0) + k * 0.25, rgb = e.rgb || FLX_FX_GOLD;
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, R * 1.2);
    g.addColorStop(0, `rgba(255,255,248,${0.95 * a})`); g.addColorStop(0.25, `rgba(${rgb},${0.7 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; circle(ctx, x, y, R * 1.2); ctx.fill();
    for (let i = 0; i < 8; i++) {
      const ang = rot + i * Math.PI / 4, L = R * (i % 2 ? 1.1 : 2.6) * (1 - k * 0.3), w = R * (i % 2 ? 0.07 : 0.1) * (1 - k * 0.6);
      const c = Math.cos(ang), s = Math.sin(ang);
      ctx.fillStyle = i % 2 ? `rgba(${rgb},${0.8 * a})` : `rgba(255,252,236,${a})`;
      ctx.beginPath(); ctx.moveTo(x - s * w, y + c * w); ctx.lineTo(x + c * L, y + s * L); ctx.lineTo(x + s * w, y - c * w); ctx.lineTo(x - c * w * 2, y - s * w * 2); ctx.closePath(); ctx.fill();
    }
  },
};
// o arco de plasma: crescente de ouro com miolo de chama no caminho da mão ou do pé (a0 → a1 em graus)
FXD.flxArc = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, p = fxPos(e, env);
    if (!p) return;
    const [x, y] = p, R = e.r || 70, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -70) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 60) * DEG, u = Ease.o(Math.min(1, k * 2.6));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.6 - k * 0.3));
    const W = (e.w || 14) * (1 - k * 0.45), inner = [], outer = [];
    for (let i = 0; i <= 16; i++) {
      const v = i / 16, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.1));
      inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]);
      outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
    }
    const sh = inner.concat(outer.slice().reverse());
    ctx.globalAlpha = 1 - k * k;
    poly(ctx, sh); ctx.closePath();
    ctx.fillStyle = e.silver ? 'rgba(170,200,240,0.85)' : 'rgba(255,140,40,0.85)'; ctx.fill();
    ctx.strokeStyle = 'rgba(40,16,6,0.8)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = e.silver ? 'rgba(230,242,255,0.95)' : 'rgba(255,236,170,0.95)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; poly(ctx, outer.slice(4)); ctx.stroke();
    ctx.strokeStyle = `rgba(${e.silver ? FLX_FX_SILVER : FLX_FX_GOLD},0.35)`; ctx.lineWidth = W * 1.6; poly(ctx, outer.slice(6)); ctx.stroke();
  },
};
// os grãos de ouro: saem do ponto, freiam e sobem cintilando
FXD.flxMotes = {
  layer: 'front', life: 0.8,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 10, rgb = e.rgb || FLX_FX_GOLD;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 220)) * DEG, sp = (e.speed || 260) * (0.35 + rr() * 0.65);
      const t = 1 - Math.exp(-age * 5), x = e.x + Math.cos(a) * sp * t / 5 + Math.sin(age * 7 + i) * 3, y = e.y + Math.sin(a) * sp * t / 5 - age * age * 90 * (0.5 + rr());
      const tw = 0.5 + 0.5 * Math.sin(age * 30 + i * 2.3), s = (e.size || 2.2) * (0.6 + rr() * 0.8);
      ctx.globalAlpha = (1 - k) * (0.5 + 0.5 * tw);
      ctx.fillStyle = i % 4 ? `rgba(${rgb},1)` : 'rgba(255,255,240,1)';
      ctx.beginPath(); ctx.moveTo(x, y - s * 2); ctx.lineTo(x + s * 0.6, y); ctx.lineTo(x, y + s * 2); ctx.lineTo(x - s * 0.6, y); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - s * 2, y); ctx.lineTo(x, y + s * 0.6); ctx.lineTo(x + s * 2, y); ctx.lineTo(x, y - s * 0.6); ctx.closePath(); ctx.fill();
    }
  },
};
// o anel de calor: dois aros finos (ouro e branco) que abrem juntos
FXD.flxHeat = {
  layer: 'front', life: 0.32,
  draw(ctx, e, age, env) {
    const k = age / e.life, p = fxPos(e, env);
    if (!p) return;
    const R = lerp(e.r0 || 10, e.r1 || 110, Ease.o(k)), sq = e.squash || 1, rgb = e.rgb || FLX_FX_GOLD;
    ctx.globalCompositeOperation = 'lighter';
    for (const [m, w, c] of [[1, 3.2, rgb], [0.86, 1.4, FLX_FX_WHITE]]) {
      ctx.strokeStyle = `rgba(${c},${0.85 * (1 - k)})`; ctx.lineWidth = w * (1 - k * 0.6);
      ctx.beginPath(); ctx.ellipse(p[0], p[1], R * m, R * m * sq, 0, 0, TAU); ctx.stroke();
    }
  },
};
// a coroa: línguas de fogo que saem em volta de um ponto (a Coroa de Plasma, o Leque, a explosão)
FXD.flxCorona = {
  layer: 'front', life: 0.36,
  draw(ctx, e, age, env) {
    const k = age / e.life, p = fxPos(e, env);
    if (!p) return;
    const [x, y] = p, rr = rng(e.seed), n = e.n || 12, R = (e.r || 50) * (0.5 + 0.7 * Ease.o(Math.min(1, k * 2.2))), sp = (e.spread || 360) * DEG, base = (e.dir || 0) * DEG;
    ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < n; i++) {
      const a = sp >= TAU - 0.01 ? i / n * TAU + rr() * 0.2 : base + (i / (n - 1) - 0.5) * sp, L = R * (0.8 + rr() * 0.7), w = R * 0.16 * (1 - k * 0.5);
      const c = Math.cos(a), s = Math.sin(a), bx = x + c * R * 0.35, by = y + s * R * 0.35, tx = x + c * (R * 0.35 + L), ty = y + s * (R * 0.35 + L) - k * 12;
      const mx = (bx + tx) / 2 - s * w * (rr() - 0.5) * 2, my = (by + ty) / 2 + c * w * (rr() - 0.5) * 2;
      ctx.beginPath(); ctx.moveTo(bx - s * w, by + c * w); ctx.quadraticCurveTo(mx - s * w * 0.6, my + c * w * 0.6, tx, ty); ctx.quadraticCurveTo(mx + s * w * 0.6, my - c * w * 0.6, bx + s * w, by - c * w); ctx.closePath();
      ctx.fillStyle = 'rgba(255,120,30,0.9)'; ctx.fill(); ctx.strokeStyle = 'rgba(60,14,4,0.7)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,240,180,0.9)'; ctx.lineWidth = w * 0.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(mx, my, lerp(bx, tx, 0.8), lerp(by, ty, 0.8)); ctx.stroke(); ctx.restore();
    }
  },
};
// o feixe de luz: sai do ponto na direção dir (±1), miolo branco e bordas de ouro
FXD.flxBeam = {
  layer: 'front', life: 0.24,
  draw(ctx, e, age, env) {
    const k = age / e.life, p = fxPos(e, env);
    if (!p) return;
    const [x, y] = p, d = e.dir || 1, L = (e.L || 260) * Ease.o(Math.min(1, k * 4)), W = (e.w || 18) * (1 - k * 0.8), ang = (e.ang || 0) * DEG;
    const c = Math.cos(ang) * d, s = Math.sin(ang);
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (const [m, col] of [[1.8, `rgba(${e.rgb || FLX_FX_HOT},0.35)`], [1, `rgba(${FLX_FX_GOLD},0.8)`], [0.4, 'rgba(255,255,245,0.95)']]) {
      ctx.strokeStyle = col; ctx.lineWidth = W * m; ctx.globalAlpha = 1 - k;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + c * L, y + s * L); ctx.stroke();
    }
  },
};
// a coluna de luz: do chão (ou de y0) para o alto
FXD.flxPillar = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, x = e.x, y0 = e.y0 !== undefined ? e.y0 : 0, H = e.h || 420, W = (e.w || 40) * (k < 0.2 ? Ease.o(k / 0.2) : 1 - (k - 0.2) / 0.8 * 0.7);
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(x, y0, x, y0 - H);
    g.addColorStop(0, `rgba(${e.rgb || FLX_FX_GOLD},${0.6 * (1 - k)})`); g.addColorStop(1, `rgba(${e.rgb || FLX_FX_GOLD},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - W, y0 - H, W * 2, H);
    ctx.fillStyle = `rgba(255,252,236,${0.7 * (1 - k)})`; ctx.fillRect(x - W * 0.22, y0 - H * 0.9, W * 0.44, H * 0.9);
  },
};
// o leque de raios (o Leque de Corona, o Raio de Coroa): setor de raios finos para a frente
FXD.flxFan = {
  layer: 'front', life: 0.26,
  draw(ctx, e, age, env) {
    const k = age / e.life, p = fxPos(e, env);
    if (!p) return;
    const [x, y] = p, f = e.face || 1, n = e.n || 9, R = (e.r || 140) * Ease.o(Math.min(1, k * 3)), sp = (e.spread || 70) * DEG, base = (e.dir || 0) * DEG;
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.globalAlpha = 1 - k;
    for (let i = 0; i < n; i++) {
      const a = base + (i / (n - 1) - 0.5) * sp, c = Math.cos(a) * f, s = Math.sin(a), L = R * (i % 2 ? 0.75 : 1);
      ctx.strokeStyle = i % 2 ? `rgba(${FLX_FX_HOT},0.7)` : 'rgba(255,246,210,0.95)'; ctx.lineWidth = (i % 2 ? 4 : 2.4) * (1 - k * 0.5);
      ctx.beginPath(); ctx.moveTo(x + c * R * 0.2, y + s * R * 0.2); ctx.lineTo(x + c * L, y + s * L); ctx.stroke();
    }
  },
};
// texto no mundo (SUPERNOVA, TACADA, OFUSCADO, REFLETIDO)
FXD.flxTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = '#18110c'; ctx.strokeText(e.text, x, y - k * 22);
    ctx.fillStyle = e.color || '#ffd86b'; ctx.fillText(e.text, x, y - k * 22);
  },
};
function flxTag(x, y, text, color, size = 22) {
  if (typeof Effects === 'undefined') return;
  const now = Effects.time, near = Effects.list.filter(e => e.type === 'flxTag' && now - e.t0 < 0.5 && Math.abs(e.p[0] - x) < 200);
  if (near.some(e => e.text === text)) return;
  Effects.spawn('flxTag', { p: [x, y - near.length * 24], text, color, size, life: 1 });
}
const flxMotesAt = (x, y, n, dir = -90, speed = 260, rgb, spread = 220) => Effects.spawn('flxMotes', { x, y, n, dir, speed, rgb, spread, life: 0.8 });
const flxArcAt = (x, y, dir, r, a0, a1, w, life = 0.22, silver = false) => Effects.spawn('flxArc', { p: [x, y], r, face: dir, a0, a1, w, life, silver });
const flxGoldSparks = (x, y, n, dir, speed = 520) => Particles.burst(PT.SPARK, x, y, n, { dir, spread: 140, speed, size: 3, life: 0.4, drag: 2, grav: 300, rgb: FLX_FX_GOLD_ARR });

// o acerto de luz: o clarão dourado, a estrela de lente, os grãos de ouro e as centelhas
function flxHitCore(x, y, dir, dmg, s, big, rgb = FLX_FX_GOLD) {
  Effects.spawn('impact', { p: [x, y], size: (22 + dmg * 0.15) * s, color: rgb, spikeColor: '255,248,220', spikes: 6, dir: dir > 0 ? 0 : 180, spread: 140 });
  Effects.spawn('flxStar', { p: [x, y], r: (22 + dmg * 0.22) * s, rgb, rot: (dir > 0 ? 0.1 : -0.1), life: 0.22 + big * 0.05 });
  flxMotesAt(x, y, Math.round(6 + dmg / 10), dir > 0 ? -30 : -150, 240 + dmg * 2, rgb);
  flxGoldSparks(x, y, 4 + big * 3, dir > 0 ? 0 : 180, 460 + dmg * 3);
  if (big >= 2) {
    if (flxK4()) { Kairos.impactFrame(2, { ink: [24, 17, 12], paper: [255, 236, 190] }); Kairos.shot('slam', { dir }); Kairos.light(x, y, FLX_FX_GOLD_ARR, 260, 0.3, 0.6); }
    Effects.spawn('flxHeat', { p: [x, y], r0: 14, r1: 170, life: 0.3 });
    Camera.shake(10, 0.28);
  }
}
Object.assign(FXP.hitTypes, {
  // a palma: o clarão curto de luz e o arco que fecha na frente
  flxSpark: (x, y, dir, big, dmg) => {
    flxHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big);
    flxArcAt(x - dir * 42, y + 6, dir, 46, 50, -30, 10 + dmg * 0.08, 0.18);
  },
  // o golpe pesado: a coroa de plasma no ponto, o anel de calor e o tranco
  flxFlare: (x, y, dir, big, dmg) => {
    flxHitCore(x, y, dir, dmg, 1.2 + big * 0.25, big);
    Effects.spawn('flxCorona', { p: [x, y], r: 34 + dmg * 0.2, n: 10, dir: dir > 0 ? 0 : 180, spread: 200, life: 0.32 });
    Effects.spawn('flxHeat', { p: [x, y], r0: 12, r1: 110 + dmg, life: 0.28 });
    Camera.shake(4 + big * 2, 0.16);
    if (flxK4() && big) Kairos.light(x, y, FLX_FX_HOT_ARR, 220, 0.25, 0.5);
  },
  // o que lança para o alto: o arco que sobe e a coluna curta
  flxUp: (x, y, dir, big, dmg) => {
    flxHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big);
    flxArcAt(x - dir * 26, y + 44, dir, 66, 110, -70, 16 + dmg * 0.06, 0.24);
    Effects.spawn('flxPillar', { x, y0: y + 40, h: 260, w: 26, life: 0.36 });
    flxMotesAt(x, y, 12, -90, 420);
    Camera.shake(3 + big * 2, 0.14);
  },
  // o pé: o arco que vem de baixo e as centelhas rente
  flxKick: (x, y, dir, big, dmg) => {
    flxHitCore(x, y, dir, dmg, 1 + big * 0.2, big);
    flxArcAt(x - dir * 56, y - 4, dir, 60, 80, -30, 13 + dmg * 0.08);
    if (dmg >= 40) Camera.shake(3, 0.12);
  },
  // o Sol que acerta: plasma que estoura (laranja), o crepitar e o anel de calor
  flxSun: (x, y, dir, big, dmg) => {
    flxHitCore(x, y, dir, dmg, 1.15 + big * 0.2, big, FLX_FX_HOT);
    Effects.spawn('flxCorona', { p: [x, y], r: 40, n: 12, life: 0.3 });
    Effects.spawn('flxHeat', { p: [x, y], r0: 18, r1: 120, rgb: FLX_FX_HOT, life: 0.28 });
    Particles.burst(PT.EMBER, x, y, 10, { dir: dir > 0 ? -20 : -160, spread: 160, speed: 380, size: 4, life: 0.6, drag: 2, grav: -60, alpha: 1, rgb: [255, 170, 70] });
    Camera.shake(5 + big * 2, 0.16);
  },
  // o Sol Branco rebatido: branco-quente, o anel largo e as linhas de velocidade
  flxWhite: (x, y, dir, big, dmg) => {
    flxHitCore(x, y, dir, dmg, 1.35 + big * 0.2, big, FLX_FX_WHITE);
    Effects.spawn('flxHeat', { p: [x, y], r0: 20, r1: 180, rgb: FLX_FX_WHITE, life: 0.3 });
    Effects.spawn('speedlines', { dir, life: 0.16, n: 6, alpha: 0.25 });
    Camera.shake(7 + big * 2, 0.2);
  },
  // a Supernova acerta (a explosão em si é desenhada pelo evento da Fusão)
  flxNova: (x, y, dir, big, dmg) => { flxHitCore(x, y, dir, dmg, 1.5, Math.max(big, 2), FLX_FX_HOT); },
  flxHyper: (x, y, dir, big, dmg) => {
    flxHitCore(x, y, dir, dmg, 1.8, 2, FLX_FX_WHITE);
    ScreenFX.doFlash(0.35, '255,240,200');
    Effects.spawn('flxCorona', { p: [x, y], r: 80, n: 16, life: 0.45 });
  },
  // o Espelho da Irmã: a prata da gêmea devolve o golpe (cacos de luz fria e a estrela prateada)
  flxMirror: (x, y, dir, big, dmg) => {
    flxHitCore(x, y, dir, dmg, 1.2, big, FLX_FX_SILVER);
    Particles.burst(PT.SHARD, x, y, 10, { dir: dir > 0 ? 0 : 180, spread: 160, speed: 520, size: 6, life: 0.6, drag: 1.2, grav: 900, spin: 18, rgb: [210, 230, 255] });
    flxArcAt(x - dir * 40, y, dir, 52, -60, 60, 12, 0.2, true);
  },
  // a prata da Ikra no supremo
  flxSilver: (x, y, dir, big, dmg) => { flxHitCore(x, y, dir, dmg, 1.2, big, FLX_FX_SILVER); },
  // a Coroa de Doze Raios: doze raios em volta do rival e o anel de ouro
  flxCrown: (x, y, dir, big, dmg) => {
    flxHitCore(x, y, dir, dmg, 1.4, Math.max(1, big));
    Effects.spawn('flxFan', { p: [x, y], face: 1, n: 12, r: 120, spread: 360, dir: 0, life: 0.32 });
    Effects.spawn('flxHeat', { p: [x, y], r0: 30, r1: 150, life: 0.32 });
    Camera.shake(6, 0.2);
  },
  // o golpe final do supremo (o resto da explosão é do fx/flux-cine.js)
  flxXFinal: (x, y, dir, big, dmg) => {
    flxHitCore(x, y, dir, dmg, 2.2, 2, FLX_FX_WHITE);
    Effects.spawn('flxCorona', { p: [x, y], r: 120, n: 20, life: 0.6 });
  },
});

// as estrelinhas do Ofuscado: três cruzes de luz que giram em volta da cabeça do rival
FXD.flxDazzle = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age, env) {
    const p = fxPos(e, env);
    if (!p) return;
    const k = age / e.life, a0 = (e.i || 0) * 1.3 + age * 5;
    ctx.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 3; j++) {
      const a = a0 + j * TAU / 3, x = p[0] + Math.cos(a) * 30, y = p[1] - 30 + Math.sin(a) * 8, s = 5 * Math.sin(Math.PI * k);
      ctx.fillStyle = `rgba(255,240,190,${0.9 * Math.sin(Math.PI * k)})`;
      ctx.beginPath(); ctx.moveTo(x, y - s * 2); ctx.lineTo(x + s * 0.5, y); ctx.lineTo(x, y + s * 2); ctx.lineTo(x - s * 0.5, y); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - s * 2, y); ctx.lineTo(x, y + s * 0.5); ctx.lineTo(x + s * 2, y); ctx.lineTo(x, y - s * 0.5); ctx.closePath(); ctx.fill();
    }
  },
};
const flxFoeView = F => (typeof G !== 'undefined' && G && G.views ? G.views[1 - F.slot] : null);

// ---------- movimento e golpes ----------
const flxHandOf = (view, back) => { const S = view && view.S; return S ? (back ? S.hB : S.hF).slice() : [0, -120]; };
const flxFootOf = (view, back) => { const S = view && view.S; return S ? (back ? S.fB : S.fF).slice() : [0, 0]; };
// a mão do golpe: as palmas de trás (L2 e as segundas etapas) saem da mão de trás
const FLX_BACK_HAND = new Set(['L2', 'LF2', 'LD2', 'LU2', 'LB2', 'LB']);
const FLX_BACK_FOOT = new Set(['KB', 'KB2', 'K2']);
Object.assign(FXP.moves, {
  'frame.flux'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra, t = ex ? ex.t : 0;
    // correndo: a sandália deixa uma faísca de ouro a cada passada
    if (F.st === 'run' && t % 8 === 0) { const p = flxFootOf(view, (t >> 3) % 2); flxMotesAt(p[0], -4, 3, -90, 120); }
    // a entrada: o halo acende em três pulsos
    if (F.anim === 'intro' && (F.af === 20 || F.af === 44 || F.af === 70)) {
      Effects.spawn('flxHeat', { p: view.S.head.slice(), r0: 30, r1: 140, life: 0.4 });
      flxMotesAt(view.S.head[0], view.S.head[1], 12, -90, 200);
      Sound.sfx(F.af === 70 ? 'flxCrown' : 'flxRing', 0.6);
    }
    // Ofuscado (o rival vê estrelas de luz em volta da cabeça enquanto o bônus dela vale)
    if (F.flxDazeT > 0 && t % 14 === 0) {
      const dv = flxFoeView(F);
      if (dv && dv.S) Effects.spawn('flxDazzle', { follow: () => (dv.S ? dv.S.head : null), i: (t / 14) | 0, life: 0.5 });
    }
  },
  'land.flux'(F, view, e) {
    const v = (e && e.v) || 0;
    if (view.extra) view.extra.land(v);
    if (v > 600) { Effects.spawn('flxHeat', { p: [F.x, -3], r0: 10, r1: 90, squash: 0.22, life: 0.3 }); flxMotesAt(F.x, -6, 6, -90, 140); }
  },
  'jump.flux'(F) { Effects.spawn('flxHeat', { p: [F.x, -3], r0: 8, r1: 70, squash: 0.22, life: 0.26 }); },
  'dash.flux'(F, view) { Effects.spawn('flxBeam', { p: [F.x, F.y - 100], dir: -F.face, L: 120, w: 10, life: 0.18 }); if (view.extra) view.extra.cape.kick(-F.face * 300, -60); },
  // o preparo: a luz se junta na mão (os grãos convergem)
  flxGatherFx(F, view) {
    const h = flxHandOf(view, FLX_BACK_HAND.has(F.mv));
    Effects.spawn('flxHeat', { p: h, r0: 46, r1: 8, life: 0.2 });
  },
  flxPalmFx(F, view) { const h = flxHandOf(view, FLX_BACK_HAND.has(F.mv)); flxArcAt(h[0] - F.face * 30, h[1], F.face, 34, -60, 40, 9, 0.16); flxMotesAt(h[0], h[1], 4, F.face > 0 ? 0 : 180, 160); },
  flxRingFx(F, view) { const h = flxHandOf(view, FLX_BACK_HAND.has(F.mv)); Effects.spawn('flxHeat', { p: h, r0: 8, r1: 56, squash: 0.5, life: 0.22 }); },
  flxPlasmaFx(F, view) { const h = flxHandOf(view); Effects.spawn('flxCorona', { p: h, r: 30, n: 9, dir: F.face > 0 ? 0 : 180, spread: 220, life: 0.3 }); },
  flxArcFx(F, view) { const S = view.S; flxArcAt(S.sh[0], S.sh[1], F.face, 74, -120, 50, 16, 0.26); },
  flxFanFx(F, view) { const h = flxHandOf(view); Effects.spawn('flxFan', { p: h, face: F.face, n: 9, r: 150, spread: 70, life: 0.26 }); },
  flxRiseFx(F, view) { const S = view.S; flxArcAt(S.hip[0] + F.face * 20, S.hip[1], F.face, 80, 100, -80, 16, 0.28); Effects.spawn('flxPillar', { x: F.x + F.face * 40, h: 300, w: 22, life: 0.32 }); },
  flxKickFx(F, view) { const p = flxFootOf(view, FLX_BACK_FOOT.has(F.mv)), S = view.S; flxArcAt(S.hip[0], S.hip[1], F.face, Math.max(40, Math.hypot(p[0] - S.hip[0], p[1] - S.hip[1])), 80, -20, 11, 0.18); },
  flxLowFx(F) { Effects.spawn('flxBeam', { p: [F.x, -8], dir: F.face, L: 150, w: 8, life: 0.2 }); flxMotesAt(F.x + F.face * 80, -6, 5, -90, 160); },
  flxSweepFx(F, view) { const p = flxFootOf(view); flxArcAt(F.x, -10, F.face, Math.max(50, Math.abs(p[0] - F.x)), 175, 10, 10, 0.22); Particles.burst(PT.DUST, F.x + F.face * 60, -4, 5, { dir: F.face > 0 ? 0 : 180, spread: 60, speed: 220, size: 10, life: 0.4, alpha: 0.3, grow: 1.4, drag: 3.5, rgb: [210, 170, 110] }); },
  flxStepFx(F, view) { const p = flxFootOf(view); Effects.spawn('flxHeat', { p: [p[0], -2], r0: 6, r1: 46, squash: 0.25, life: 0.24 }); },
  // os Sóis nascem na mão: o clarão de ignição (o Sol em si é desenhado pelo gerente)
  flxSeedFx(F, view) { const h = flxHandOf(view); Effects.spawn('flxStar', { p: h, r: 30, life: 0.2 }); },
  flxWellFx(F) { Effects.spawn('flxPillar', { x: F.x + F.face * 120, h: 220, w: 30, life: 0.5 }); },
  flxZenFx(F, view) { const h = flxHandOf(view); Effects.spawn('flxPillar', { x: h[0], y0: h[1], h: 520, w: 18, life: 0.45 }); },
  // a Convergência: o anel que fecha em volta dela e as linhas de força para dentro
  flxConvFx(F, view) {
    const c = [F.x, F.y - 110];
    Effects.spawn('flxHeat', { p: c, r0: 260, r1: 20, life: 0.4 });
    Effects.spawn('flxHeat', { p: c, r0: 180, r1: 10, life: 0.32, rgb: FLX_FX_HOT });
    Effects.spawn('flxFan', { p: c, face: 1, n: 16, r: 200, spread: 360, life: 0.3 });
    if (view.extra) view.extra.cape.flare(0.2);
  },
  flxDiscFx(F, view) { const h = flxHandOf(view); Effects.spawn('flxHeat', { p: h, r0: 6, r1: 70, squash: 0.35, life: 0.26 }); Effects.spawn('flxStar', { p: h, r: 26, life: 0.18 }); },
  // o Espelho da Irmã: a placa de prata aparece na frente dela; ao estourar, os cacos
  flxMirrorFx(F) { Effects.spawn('flxMirrorPane', { p: [F.x + F.face * 60, F.y - 110], face: F.face, life: 0.5 }); },
  flxMirrorBurstFx(F) {
    const p = [F.x + F.face * 60, F.y - 110];
    Particles.burst(PT.SHARD, p[0], p[1], 16, { dir: F.face > 0 ? 0 : 180, spread: 200, speed: 600, size: 7, life: 0.7, drag: 1, grav: 1000, spin: 20, rgb: [210, 230, 255] });
    Effects.spawn('flxStar', { p, r: 50, rgb: FLX_FX_SILVER, life: 0.26 });
  },
  flxCrownFx(F, view) { Effects.spawn('flxHeat', { follow: () => view.S.head, r0: 14, r1: 80, squash: 0.3, life: 0.3 }); flxMotesAt(view.S.head[0], view.S.head[1] - 20, 8, -90, 160); },
  flxCrownWaveFx(F) { Effects.spawn('flxHeat', { p: [F.x, -3], r0: 20, r1: 200, squash: 0.2, life: 0.4 }); Effects.spawn('flxCorona', { p: [F.x, -4], r: 50, n: 9, dir: -90, spread: 160, life: 0.32 }); Camera.shake(6, 0.2); },
  flxCoronaFx(F, view) { const S = view.S; Effects.spawn('flxCorona', { p: [S.sh[0], S.sh[1]], r: 60, n: 14, life: 0.36 }); },
  flxDiveFx(F, view) { Effects.spawn('flxBeam', { follow: () => view.S.hip, dir: -F.face, ang: -35, L: 160, w: 14, life: 0.3 }); },
  flxNoonFx(F) { Effects.spawn('flxPillar', { x: F.x, y0: 0, h: 700, w: 46, life: 0.5 }); },
  flxNoonRingFx(F) {
    Effects.spawn('flxHeat', { p: [F.x, -3], r0: 20, r1: 170, squash: 0.18, life: 0.4 });
    for (const d of [-1, 1]) Effects.spawn('flxBeam', { p: [F.x, -10], dir: d, L: 160, w: 12, life: 0.3 });
    Camera.shake(7, 0.22);
  },
  flxPulseFx(F, view) { const h = flxHandOf(view); Effects.spawn('flxHeat', { p: h, r0: 10, r1: 90, life: 0.3 }); },
});
// a placa de prata do Espelho da Irmã: um losango alto de vidro frio com a borda de ouro (a gêmea por trás do vidro)
FXD.flxMirrorPane = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), a = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85, H = 70, W = 26 * (k < 0.15 ? Ease.o(k / 0.15) : 1);
    ctx.globalAlpha = a;
    const pts = [[x, y - H], [x + W, y], [x, y + H], [x - W, y]];
    poly(ctx, pts); ctx.closePath();
    const g = ctx.createLinearGradient(x - W, y - H, x + W, y + H);
    g.addColorStop(0, 'rgba(220,236,255,0.55)'); g.addColorStop(0.5, 'rgba(150,180,230,0.35)'); g.addColorStop(1, 'rgba(230,240,255,0.6)');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#18110c'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#f3c45a'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
    poly(ctx, [[x - W * 0.4, y - H * 0.4], [x + W * 0.1, y - H * 0.75]]); ctx.stroke();
  },
};
